import type {
  Ballot,
  Category,
  ClueRounds,
  Difficulty,
  GameContext,
  GameSettings,
  GameState,
  HintMode,
  ImposterHint,
  PicksPerVoter,
  Player,
  PlayerSetup,
  ResolvedConfig,
  ResolvedHintMode,
  Role,
  Rng,
  Scoreboard,
  ScoringRules,
  Team,
  TieResolution,
  ValidationCode,
  ValidationIssue,
  ValidationResult,
  VoteResults,
  VotingState,
} from './types'
import { DEFAULT_SCORING } from './types'
import { pick, randomInt, rotate, shuffle, weightedPick } from './rng'
import { difficultyPools, wordKey } from './library'

export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 20

/** Upper bound that always keeps at least one more crew member than imposters. */
export function maxImpostersFor(playerCount: number): number {
  return Math.max(1, Math.floor((playerCount - 1) / 2))
}

export function recommendedImpostersFor(playerCount: number): number {
  return Math.min(maxImpostersFor(playerCount), Math.max(1, Math.round(playerCount / 4)))
}

export function randomImposterCount(playerCount: number, rng: Rng): number {
  const max = maxImpostersFor(playerCount)
  if (max === 1) return 1
  const rec = recommendedImpostersFor(playerCount)
  // Usually the balanced number, sometimes a spicier (still valid) one.
  return rng() < 0.65 ? rec : randomInt(1, max, rng)
}

export function resolveHintMode(mode: HintMode, rng: Rng): ResolvedHintMode {
  if (mode !== 'random') return mode
  return weightedPick<ResolvedHintMode>(
    [
      { value: 'none', weight: 2 },
      { value: 'category', weight: 5 },
      { value: 'vague', weight: 3 },
    ],
    rng,
  )
}

// ─── Validation ──────────────────────────────────────────────────────────────

export function validateSettings(settings: GameSettings, library: Category[]): ValidationResult {
  const errors: string[] = []
  const issues: ValidationIssue[] = []
  const players = settings.players
  const add = (
    code: ValidationCode,
    message: string,
    extra: { min?: number; max?: number; count?: number } = {},
  ) => {
    errors.push(message)
    issues.push({ code, ...extra })
  }

  if (players.length < MIN_PLAYERS)
    add('minPlayers', `Add at least ${MIN_PLAYERS} players.`, { min: MIN_PLAYERS })
  if (players.length > MAX_PLAYERS)
    add('maxPlayers', `At most ${MAX_PLAYERS} players can play on one device.`, {
      max: MAX_PLAYERS,
    })

  const names = players.map((p) => p.name.trim())
  if (names.some((n) => n.length === 0)) add('nameRequired', 'Every player needs a name.')
  if (names.some((n) => n.length > 24))
    add('nameTooLong', 'Player names must be 24 characters or fewer.', { max: 24 })
  const lower = names.map((n) => n.toLowerCase())
  if (new Set(lower).size !== lower.length)
    add('namesUnique', 'Player names must be unique.')
  if (new Set(players.map((p) => p.id)).size !== players.length)
    add('playerIdsUnique', 'Player ids must be unique.')

  if (library.length === 0) add('libraryEmpty', 'The word library is empty.')

  if (settings.categoryMode === 'selected') {
    const selected = library.filter((c) => settings.selectedCategoryIds.includes(c.id))
    if (selected.length === 0)
      add('selectCategory', 'Select at least one category, or use a random mode.')
  }

  const max = maxImpostersFor(players.length)
  if (settings.imposterCount !== 'random') {
    if (!Number.isInteger(settings.imposterCount) || settings.imposterCount < 1)
      add('minImposter', 'There must be at least one imposter.', { min: 1 })
    else if (settings.imposterCount > max)
      add(
        'maxImposter',
        `With ${players.length} players, at most ${max} can be imposters.`,
        { max, count: players.length },
      )
  }

  if (settings.startingMode === 'manual') {
    if (!settings.startingPlayerId || !players.some((p) => p.id === settings.startingPlayerId))
      add('chooseStarter', 'Choose the player who starts.')
  }

  if (!Number.isFinite(settings.timerSeconds) || settings.timerSeconds < 0)
    add('timerNegative', 'The discussion timer must be 0 or more seconds.')
  if (settings.timerSeconds > 3600)
    add('timerTooLong', 'The discussion timer is too long.', { max: 3600 })

  if (![1, 2, 'unlimited'].includes(settings.clueRounds))
    add('clueRounds', 'Choose a valid number of clue rounds.')

  return { valid: errors.length === 0, errors, issues }
}

// ─── Configuration & content selection ──────────────────────────────────────

export function selectCategory(
  mode: GameSettings['categoryMode'],
  selectedIds: string[],
  library: Category[],
  ctx: GameContext,
  rng: Rng,
): Category {
  if (library.length === 0) throw new Error('The word library is empty.')

  let pool: Category[]
  if (mode === 'random-group') {
    const groups = new Map<string, Category[]>()
    for (const c of library) {
      const list = groups.get(c.group) ?? []
      list.push(c)
      groups.set(c.group, list)
    }
    const group = pick(Array.from(groups.values()), rng)
    pool = group
  } else if (mode === 'selected') {
    pool = library.filter((c) => selectedIds.includes(c.id))
    if (pool.length === 0) pool = library
  } else {
    pool = library
  }

  if (ctx.recentCategoryIds && ctx.recentCategoryIds.length > 0) {
    const recent = new Set(ctx.recentCategoryIds)
    const fresh = pool.filter((c) => !recent.has(c.id))
    if (fresh.length > 0) pool = fresh
  }

  return pick(pool, rng)
}

export function selectSecretWord(
  category: Category,
  difficulty: Difficulty,
  history: string[],
  rng: Rng,
): string {
  const pool = difficultyPools(category)[difficulty]
  const words = pool.length > 0 ? pool : category.words
  if (words.length === 0) throw new Error(`Category ${category.name} has no words.`)

  const used = new Set(history.map(wordKey))
  const fresh = words.filter((w) => !used.has(wordKey(w.word)))
  return pick(fresh.length > 0 ? fresh : words, rng).word
}

export function generateGameConfiguration(
  settings: GameSettings,
  library: Category[],
  ctx: GameContext = {},
  rng: Rng = Math.random,
): ResolvedConfig {
  const playerCount = settings.players.length
  const imposterCount =
    settings.imposterCount === 'random'
      ? randomImposterCount(playerCount, rng)
      : Math.min(maxImpostersFor(playerCount), Math.max(1, settings.imposterCount))

  const category = selectCategory(
    settings.categoryMode,
    settings.selectedCategoryIds,
    library,
    settings.excludeRecentCategories ? ctx : { wordHistory: ctx.wordHistory },
    rng,
  )

  return {
    playerCount,
    imposterCount,
    category,
    difficulty: settings.difficulty,
    hintMode: resolveHintMode(settings.hintMode, rng),
    requestedHintMode: settings.hintMode,
    publicHint: settings.publicHint,
    startingMode: settings.startingMode,
    playOrder: settings.playOrder,
    clueRounds: settings.clueRounds,
    timerSeconds: settings.timerSeconds,
    votingMode: settings.votingMode,
    picksPerVoter: settings.picksPerVoter,
    allowSelfVote: settings.allowSelfVote,
    gameMode: settings.gameMode,
    finalGuess: settings.finalGuess,
    scoring: settings.scoring,
    excludeRecentCategories: settings.excludeRecentCategories,
    categoryMode: settings.categoryMode,
  }
}

/** A preview only makes sense while its category still exists and its counts are legal. */
export function isPreviewUsable(
  preview: ResolvedConfig,
  settings: GameSettings,
  library: Category[],
): boolean {
  if (!library.some((c) => c.id === preview.category.id)) return false
  if (preview.playerCount !== settings.players.length) return false
  if (preview.imposterCount < 1 || preview.imposterCount > maxImpostersFor(settings.players.length))
    return false
  return true
}

// ─── Roles, order and hints ──────────────────────────────────────────────────

export function assignImposters(playerIds: string[], count: number, rng: Rng): string[] {
  if (count < 1 || count > playerIds.length - 1)
    throw new Error('Imposter count must leave at least one regular player.')
  return shuffle(playerIds, rng).slice(0, count)
}

export function assignRoles(players: PlayerSetup[], imposterIds: string[]): Player[] {
  const set = new Set(imposterIds)
  return players.map((p) => ({
    id: p.id,
    name: p.name.trim(),
    role: set.has(p.id) ? 'imposter' : 'crew',
    eliminated: false,
    finalGuessUsed: false,
    finalGuessCorrect: null,
  }))
}

export function generateHints(
  imposterIds: string[],
  category: Category,
  mode: ResolvedHintMode,
): Record<string, ImposterHint> {
  const hints: Record<string, ImposterHint> = {}
  for (const id of imposterIds) {
    hints[id] = {
      playerId: id,
      mode,
      categoryName: mode === 'none' ? undefined : category.name,
      categoryNameNe: mode === 'none' ? undefined : category.nameNe,
      extraHint: mode === 'vague' ? 'Your first letter will appear on your card.' : undefined,
    }
  }
  return hints
}

export function hintForImposter(
  hint: ImposterHint,
  secretWord: string,
  secretWordNe?: string | null,
): ImposterHint {
  if (hint.mode !== 'vague') return hint
  const letter = secretWord.trim().charAt(0).toUpperCase()
  const ne = secretWordNe?.trim()
  return {
    ...hint,
    extraHint: `Starts with “${letter}” · ${secretWord.replace(/\s/g, '').length} letters`,
    extraHintNe: ne ? `पहिलो अक्षर “${ne.charAt(0)}”` : undefined,
  }
}

export function buildBaseOrder(
  players: Player[],
  playOrder: GameSettings['playOrder'],
  rng: Rng,
): string[] {
  const ids = players.map((p) => p.id)
  if (playOrder === 'reverse') return [...ids].reverse()
  if (playOrder === 'random') return shuffle(ids, rng)
  return ids
}

/**
 * The private handout order is shuffled independently of the clue order, so
 * the first player to see a card is never a giveaway for who speaks first.
 */
export function shuffledRevealOrder(playerIds: string[], turnOrder: string[], rng: Rng): string[] {
  const revealOrder = shuffle(playerIds, rng)
  if (revealOrder.length > 1 && revealOrder.every((id, i) => id === turnOrder[i])) {
    return rotate(revealOrder, 1)
  }
  return revealOrder
}

export function selectStartingPlayer(opts: {
  players: Player[]
  baseOrder: string[]
  mode: GameSettings['startingMode']
  manualId?: string | null
  lastStartingId?: string | null
  rng: Rng
}): string {
  const { players, baseOrder, mode, manualId, lastStartingId, rng } = opts
  const active = players.filter((p) => !p.eliminated)
  const activeInOrder = baseOrder.filter((id) => active.some((p) => p.id === id))
  if (activeInOrder.length === 0) throw new Error('No active players.')

  switch (mode) {
    case 'manual':
      return manualId && activeInOrder.includes(manualId) ? manualId : activeInOrder[0]
    case 'first':
      return activeInOrder[0]
    case 'random-crew': {
      const crew = activeInOrder.filter((id) => active.find((p) => p.id === id)?.role === 'crew')
      return crew.length > 0 ? pick(crew, rng) : activeInOrder[0]
    }
    case 'rotate': {
      if (!lastStartingId) return activeInOrder[0]
      const idx = baseOrder.indexOf(lastStartingId)
      for (let step = 1; step <= baseOrder.length; step++) {
        const candidate = baseOrder[(idx + step) % baseOrder.length]
        if (activeInOrder.includes(candidate)) return candidate
      }
      return activeInOrder[0]
    }
    case 'random':
    default:
      return pick(activeInOrder, rng)
  }
}

// ─── Game creation ──────────────────────────────────────────────────────────

function emptyVoting(): VotingState {
  return {
    counts: {},
    ballots: [],
    voterIndex: 0,
    ballotPicks: [],
    completed: false,
    candidates: null,
    isRevote: false,
  }
}

export function createGame(
  settings: GameSettings,
  library: Category[],
  ctx: GameContext = {},
  rng: Rng = Math.random,
  preview?: ResolvedConfig,
): GameState {
  const validation = validateSettings(settings, library)
  if (!validation.valid) throw new Error(validation.errors[0])

  const config =
    preview && isPreviewUsable(preview, settings, library)
      ? preview
      : generateGameConfiguration(settings, library, ctx, rng)

  const secretWord = selectSecretWord(
    config.category,
    config.difficulty,
    ctx.wordHistory ?? [],
    rng,
  )
  const secretWordNe =
    config.category.words.find((w) => w.word === secretWord)?.ne ?? null
  const playerIds = settings.players.map((p) => p.id)
  const imposterIds = assignImposters(playerIds, config.imposterCount, rng)
  const players = assignRoles(settings.players, imposterIds)
  const baseOrder = buildBaseOrder(players, settings.playOrder, rng)
  const startingPlayerId = selectStartingPlayer({
    players,
    baseOrder,
    mode: settings.startingMode,
    manualId: settings.startingPlayerId,
    rng,
  })
  const turnOrder = rotate(baseOrder, baseOrder.indexOf(startingPlayerId))
  const revealOrder = shuffledRevealOrder(playerIds, turnOrder, rng)
  const rawHints = generateHints(imposterIds, config.category, config.hintMode)
  const hintsByPlayer: Record<string, ImposterHint> = {}
  for (const [id, hint] of Object.entries(rawHints)) {
    hintsByPlayer[id] = hintForImposter(hint, secretWord, secretWordNe)
  }

  return {
    id:
      typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : `game-${Date.now()}-${Math.floor(rng() * 1e9)}`,
    phase: 'ROLE_DISTRIBUTION',
    config,
    secretWord,
    secretWordNe,
    category: config.category,
    players,
    turnOrder,
    revealOrder,
    startingPlayerId,
    hintsByPlayer,
    revealIndex: 0,
    revealFlipped: false,
    round: 1,
    clueRound: 1,
    turnIndex: 0,
    turnHistory: [],
    cluesComplete: false,
    voting: emptyVoting(),
    voteResult: null,
    pendingElimination: null,
    lastElimination: null,
    pendingGuess: null,
    lastGuess: null,
    winner: null,
    endReason: null,
    roundsPlayed: 0,
    history: [],
    createdAt: Date.now(),
  }
}

export function startNewGame(
  settings: GameSettings,
  library: Category[],
  ctx: GameContext = {},
  rng: Rng = Math.random,
): GameState {
  return createGame(settings, library, ctx, rng)
}

// ─── Lookups ────────────────────────────────────────────────────────────────

export function playerById(state: GameState, id: string): Player | undefined {
  return state.players.find((p) => p.id === id)
}

export function activePlayers(state: GameState): Player[] {
  return state.players.filter((p) => !p.eliminated)
}

export function activeVoterIds(state: GameState): string[] {
  return state.turnOrder.filter((id) => !playerById(state, id)?.eliminated)
}

export function currentPlayerId(state: GameState): string | null {
  return state.turnOrder[state.turnIndex] ?? null
}

export function revealPlayer(state: GameState): Player | null {
  if (state.revealIndex >= state.revealOrder.length) return null
  return playerById(state, state.revealOrder[state.revealIndex]) ?? null
}

export function getNextPlayer(state: GameState): string | null {
  const current = currentPlayerId(state)
  const active = state.players.filter((p) => !p.eliminated)
  if (active.length === 0) return null
  if (active.length === 1) return active[0].id
  for (let step = 1; step <= state.turnOrder.length; step++) {
    const candidate = state.turnOrder[(state.turnIndex + step) % state.turnOrder.length]
    const player = playerById(state, candidate)
    if (player && !player.eliminated && candidate !== current) return candidate
  }
  return active[0].id
}

export function publicHintFor(category: Category): string {
  return `The secret word comes from “${category.name}”. Keep clues short, honest and a little sneaky.`
}

export function normalizeGuess(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function guessMatches(guess: string, state: GameState): boolean {
  const g = normalizeGuess(guess)
  if (!g) return false
  if (g === normalizeGuess(state.secretWord)) return true
  return state.secretWordNe ? g === normalizeGuess(state.secretWordNe) : false
}

// ─── Phase: role distribution ───────────────────────────────────────────────

export function flipRevealCard(state: GameState): GameState {
  if (state.phase !== 'ROLE_DISTRIBUTION' || state.revealFlipped) return state
  if (state.revealIndex >= state.revealOrder.length) return state
  return { ...state, revealFlipped: true }
}

export function hideRevealCardAndAdvance(state: GameState): GameState {
  if (state.phase !== 'ROLE_DISTRIBUTION' || !state.revealFlipped) return state
  return {
    ...state,
    revealFlipped: false,
    revealIndex: Math.min(state.revealIndex + 1, state.revealOrder.length),
  }
}

export function restartDistribution(state: GameState): GameState {
  if (state.phase !== 'ROLE_DISTRIBUTION') return state
  return { ...state, revealIndex: 0, revealFlipped: false }
}

export function startDiscussion(state: GameState): GameState {
  if (state.phase !== 'ROLE_DISTRIBUTION' || state.revealIndex < state.revealOrder.length)
    return state
  return {
    ...state,
    phase: 'DISCUSSION',
    clueRound: 1,
    turnIndex: 0,
    turnHistory: [],
    cluesComplete: false,
  }
}

// ─── Phase: discussion ──────────────────────────────────────────────────────

export function advanceTurn(state: GameState): GameState {
  if (state.phase !== 'DISCUSSION') return state
  const next = getNextPlayer(state)
  if (!next) return state
  const nextIndex = state.turnOrder.indexOf(next)
  if (nextIndex === -1 || nextIndex === state.turnIndex) return state
  const wrapped = nextIndex <= state.turnIndex
  const clueRound = wrapped ? state.clueRound + 1 : state.clueRound
  const cluesComplete =
    state.config.clueRounds !== 'unlimited' && clueRound > state.config.clueRounds
  return {
    ...state,
    turnHistory: [...state.turnHistory, { turnIndex: state.turnIndex, clueRound: state.clueRound }],
    turnIndex: nextIndex,
    clueRound,
    cluesComplete,
  }
}

export function previousTurn(state: GameState): GameState {
  if (state.phase !== 'DISCUSSION') return state
  const last = state.turnHistory[state.turnHistory.length - 1]
  if (!last) return state
  return {
    ...state,
    turnIndex: last.turnIndex,
    clueRound: last.clueRound,
    cluesComplete: false,
    turnHistory: state.turnHistory.slice(0, -1),
  }
}

export function proceedToVoting(state: GameState): GameState {
  if (state.phase !== 'DISCUSSION') return state
  const voters = activeVoterIds(state)
  const counts: Record<string, number> = {}
  for (const id of voters) counts[id] = 0
  return {
    ...state,
    phase: 'VOTING',
    voting: { ...emptyVoting(), counts },
    voteResult: null,
  }
}

/** Restart the current round before anything irreversible happened. */
export function resetRound(state: GameState): GameState {
  const allowed = ['DISCUSSION', 'VOTING', 'VOTE_RESULTS'] as const
  if (!allowed.includes(state.phase as (typeof allowed)[number])) return state
  if (state.lastElimination) return state
  const voters = activeVoterIds(state)
  const counts: Record<string, number> = {}
  for (const id of voters) counts[id] = 0
  return {
    ...state,
    phase: 'DISCUSSION',
    clueRound: 1,
    turnIndex: 0,
    turnHistory: [],
    cluesComplete: false,
    voting: { ...emptyVoting(), counts },
    voteResult: null,
    pendingElimination: null,
  }
}

// ─── Phase: voting ──────────────────────────────────────────────────────────

export function maxPicksForVoter(state: GameState): number {
  if (state.voting.isRevote || state.voting.candidates) return 1
  const eligible = Math.max(
    1,
    activeVoterIds(state).length - (state.config.allowSelfVote ? 0 : 1),
  )
  const rule: PicksPerVoter = state.config.picksPerVoter
  if (rule === 'one') return 1
  if (rule === 'imposters') return Math.min(state.config.imposterCount, eligible)
  return eligible
}

export function isVotableTarget(state: GameState, targetId: string, voterId?: string): boolean {
  const target = playerById(state, targetId)
  if (!target || target.eliminated) return false
  if (state.voting.candidates && !state.voting.candidates.includes(targetId)) return false
  if (voterId && voterId === targetId && !state.config.allowSelfVote) return false
  return true
}

export function addOpenVote(state: GameState, targetId: string, delta: number): GameState {
  if (state.phase !== 'VOTING' || state.config.votingMode !== 'open' || state.voting.completed)
    return state
  if (!isVotableTarget(state, targetId)) return state
  const voters = activeVoterIds(state).length
  const totalVotes = Object.values(state.voting.counts).reduce((a, b) => a + b, 0)
  const maxTotal = voters * maxPicksForVoter(state)
  const current = state.voting.counts[targetId] ?? 0
  if (delta > 0 && totalVotes >= maxTotal) return state
  const next = Math.max(0, Math.min(voters, current + delta))
  if (next === current) return state
  return {
    ...state,
    voting: { ...state.voting, counts: { ...state.voting.counts, [targetId]: next } },
  }
}

export function lockOpenVotes(state: GameState): GameState {
  if (state.phase !== 'VOTING' || state.config.votingMode !== 'open') return state
  const total = Object.values(state.voting.counts).reduce((a, b) => a + b, 0)
  if (total === 0) return state
  const result = calculateVotingResults(state.voting.counts)
  return {
    ...state,
    phase: 'VOTE_RESULTS',
    voteResult: result,
    voting: { ...state.voting, completed: true },
  }
}

export function toggleBallotPick(state: GameState, targetId: string): GameState {
  if (state.phase !== 'VOTING' || state.config.votingMode !== 'secret' || state.voting.completed)
    return state
  const voterId = activeVoterIds(state)[state.voting.voterIndex]
  if (!voterId) return state
  if (!isVotableTarget(state, targetId, voterId)) return state

  const picks = state.voting.ballotPicks
  if (picks.includes(targetId)) {
    return { ...state, voting: { ...state.voting, ballotPicks: picks.filter((id) => id !== targetId) } }
  }
  if (picks.length >= maxPicksForVoter(state)) return state
  return { ...state, voting: { ...state.voting, ballotPicks: [...picks, targetId] } }
}

export function submitSecretBallot(state: GameState): GameState {
  if (state.phase !== 'VOTING' || state.config.votingMode !== 'secret' || state.voting.completed)
    return state
  const voters = activeVoterIds(state)
  const voterId = voters[state.voting.voterIndex]
  if (!voterId || state.voting.ballotPicks.length === 0) return state

  const ballots: Ballot[] = [
    ...state.voting.ballots,
    { voterId, targets: [...state.voting.ballotPicks] },
  ]
  const nextIndex = state.voting.voterIndex + 1
  if (nextIndex < voters.length) {
    return {
      ...state,
      voting: { ...state.voting, ballots, voterIndex: nextIndex, ballotPicks: [] },
    }
  }

  const counts: Record<string, number> = {}
  for (const id of voters) counts[id] = 0
  for (const id of state.voting.candidates ?? []) counts[id] = counts[id] ?? 0
  for (const b of ballots) for (const t of b.targets) counts[t] = (counts[t] ?? 0) + 1
  const result = calculateVotingResults(counts)
  return {
    ...state,
    phase: 'VOTE_RESULTS',
    voteResult: result,
    voting: { ...state.voting, ballots, ballotPicks: [], completed: true },
  }
}

export function calculateVotingResults(counts: Record<string, number>): VoteResults {
  const totalVotes = Object.values(counts).reduce((a, b) => a + b, 0)
  const max = Math.max(0, ...Object.values(counts))
  const topVoted =
    max > 0
      ? Object.entries(counts)
          .filter(([, v]) => v === max)
          .map(([id]) => id)
      : []
  return {
    counts: { ...counts },
    totalVotes,
    topVoted,
    tie: topVoted.length > 1,
  }
}

export function resolveTie(
  state: GameState,
  method: TieResolution,
  hostPick?: string,
  rng: Rng = Math.random,
): GameState {
  if (state.phase !== 'VOTE_RESULTS' || !state.voteResult?.tie) return state

  if (method === 'revote') {
    const candidates = state.voteResult.topVoted
    const counts: Record<string, number> = {}
    for (const id of candidates) counts[id] = 0
    return {
      ...state,
      phase: 'VOTING',
      voteResult: null,
      voting: {
        ...emptyVoting(),
        counts,
        candidates,
        isRevote: true,
        ballotPicks: [],
        voterIndex: 0,
        ballots: [],
        completed: false,
      },
    }
  }

  if (method === 'host') {
    if (!hostPick || !state.voteResult.topVoted.includes(hostPick)) return state
    return {
      ...state,
      voteResult: {
        ...state.voteResult,
        topVoted: [hostPick],
        tie: false,
        resolvedBy: 'host',
      },
    }
  }

  const chosen = pick(state.voteResult.topVoted, rng)
  return {
    ...state,
    voteResult: { ...state.voteResult, topVoted: [chosen], tie: false, resolvedBy: 'random' },
  }
}

// ─── Elimination, win conditions, final guess ───────────────────────────────

export function evaluateWinCondition(state: GameState): Team | null {
  const alive = state.players.filter((p) => !p.eliminated)
  const imposters = alive.filter((p) => p.role === 'imposter').length
  const crew = alive.filter((p) => p.role === 'crew').length
  if (imposters === 0) return 'crew'
  if (imposters >= crew) return 'imposters'
  return null
}

function describeWinner(winner: Team): string {
  return winner === 'crew'
    ? 'The crew sniffed out every imposter.'
    : 'The imposters took over the game.'
}

export function eliminatePlayer(state: GameState, playerId: string): GameState {
  if (state.phase !== 'VOTE_RESULTS' || state.config.gameMode !== 'elimination') return state
  const player = playerById(state, playerId)
  if (!player || player.eliminated) return state
  const result = state.voteResult
  // Only the single top-voted player may be eliminated; ties must be resolved first.
  if (!result || result.tie || result.topVoted.length !== 1 || result.topVoted[0] !== playerId)
    return state

  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, eliminated: true } : p,
  )
  const record = {
    round: state.round,
    eliminatedId: playerId,
    eliminatedRole: player.role,
    voteCounts: { ...(state.voteResult?.counts ?? {}) },
  }
  const base: GameState = {
    ...state,
    players,
    lastElimination: { playerId, role: player.role },
    pendingElimination: null,
    history: [...state.history, record],
  }

  if (player.role === 'imposter' && state.config.finalGuess && !player.finalGuessUsed) {
    return { ...base, phase: 'FINAL_GUESS', pendingGuess: playerId }
  }

  const winner = evaluateWinCondition(base)
  return {
    ...base,
    winner,
    endReason: winner ? describeWinner(winner) : base.endReason,
    roundsPlayed: state.round,
    phase: 'ROUND_RESULTS',
  }
}

export function submitFinalGuess(state: GameState, guess: string): GameState {
  if (state.phase !== 'FINAL_GUESS' || !state.pendingGuess) return state
  const playerId = state.pendingGuess
  const player = playerById(state, playerId)
  if (!player || player.finalGuessUsed) return state

  const trimmed = guess.trim()
  if (trimmed.length === 0) return state
  const correct = guessMatches(trimmed, state)

  const players = state.players.map((p) =>
    p.id === playerId
      ? { ...p, finalGuessUsed: true, finalGuessCorrect: correct }
      : p,
  )
  const lastGuess = { playerId, guess: trimmed, correct }
  const history = state.history.map((h, i) =>
    i === state.history.length - 1 ? { ...h, finalGuess: lastGuess } : h,
  )

  if (correct) {
    return {
      ...state,
      players,
      lastGuess,
      history,
      pendingGuess: null,
      winner: 'imposters',
      endReason: `${player.name} guessed the secret word. The imposters win!`,
      roundsPlayed: state.round,
      phase: 'ROUND_RESULTS',
    }
  }

  const withoutGuess = { ...state, players, history, pendingGuess: null }
  const winner = evaluateWinCondition(withoutGuess)
  return {
    ...withoutGuess,
    lastGuess,
    winner,
    endReason: winner ? describeWinner(winner) : withoutGuess.endReason,
    roundsPlayed: state.round,
    phase: 'ROUND_RESULTS',
  }
}

export function finishOneRound(state: GameState): GameState {
  if (state.phase !== 'VOTE_RESULTS' || state.config.gameMode !== 'one-round') return state
  const result = state.voteResult
  if (!result) return state
  if (state.config.picksPerVoter === 'one' && result.topVoted.length !== 1) return state

  const imposters = state.players.filter((p) => p.role === 'imposter').map((p) => p.id)
  const crewWon =
    state.config.picksPerVoter === 'one'
      ? playerById(state, result.topVoted[0])?.role === 'imposter'
      : imposters.every((id) => result.topVoted.includes(id)) &&
        result.topVoted.every((id) => imposters.includes(id))

  const winner: Team = crewWon ? 'crew' : 'imposters'
  const notes =
    state.config.picksPerVoter === 'one'
      ? crewWon
        ? 'The group voted out an imposter.'
        : 'The group voted for an innocent player.'
      : crewWon
        ? 'The group found every imposter.'
        : 'The group missed at least one imposter.'

  return {
    ...state,
    winner,
    endReason: notes,
    roundsPlayed: 1,
    phase: 'GAME_OVER',
    history: [
      ...state.history,
      { round: 1, voteCounts: { ...result.counts }, note: notes },
    ],
  }
}

export function showFinalResults(state: GameState): GameState {
  if (state.phase !== 'ROUND_RESULTS' || !state.winner) return state
  return { ...state, phase: 'GAME_OVER' }
}

export function nextRound(state: GameState, rng: Rng = Math.random): GameState {
  if (state.phase !== 'ROUND_RESULTS' || state.winner) return state

  const baseOrder = buildBaseOrder(state.players, state.config.playOrder, rng)
  const startingPlayerId = selectStartingPlayer({
    players: state.players,
    baseOrder,
    mode: state.config.startingMode,
    manualId: null,
    lastStartingId: state.startingPlayerId,
    rng,
  })
  const turnOrder = rotate(baseOrder, baseOrder.indexOf(startingPlayerId))
  const voters = turnOrder.filter((id) => !playerById(state, id)?.eliminated)
  const counts: Record<string, number> = {}
  for (const id of voters) counts[id] = 0

  return {
    ...state,
    phase: 'DISCUSSION',
    round: state.round + 1,
    startingPlayerId,
    turnOrder,
    turnIndex: 0,
    clueRound: 1,
    turnHistory: [],
    cluesComplete: false,
    voting: { ...emptyVoting(), counts },
    voteResult: null,
    pendingElimination: null,
    lastElimination: null,
    pendingGuess: null,
    lastGuess: null,
  }
}

export function endGameEarly(state: GameState): GameState {
  if (state.phase === 'GAME_OVER') return state
  return {
    ...state,
    phase: 'GAME_OVER',
    winner: null,
    endReason: 'The host ended this game early.',
    roundsPlayed: Math.max(state.roundsPlayed, state.round),
  }
}

// ─── Scores ─────────────────────────────────────────────────────────────────

export function calculateScores(
  state: GameState,
  scoreboard: Scoreboard,
  rules: ScoringRules = DEFAULT_SCORING,
): Scoreboard {
  if (!state.winner) return scoreboard
  const next: Scoreboard = { ...scoreboard }
  const getEntry = (name: string) => {
    const key = name.trim().toLowerCase()
    return (
      next[key] ?? {
        name: name.trim(),
        points: 0,
        games: 0,
        wins: 0,
        imposterGames: 0,
        imposterWins: 0,
      }
    )
  }

  for (const player of state.players) {
    const key = player.name.trim().toLowerCase()
    const entry = getEntry(player.name)
    entry.games += 1
    if (player.role === 'imposter') {
      entry.imposterGames += 1
      if (state.winner === 'imposters') {
        entry.imposterWins += 1
        entry.wins += 1
        entry.points += rules.imposterWin
      }
    } else if (state.winner === 'crew' && !player.eliminated) {
      entry.wins += 1
      entry.points += rules.crewWin
    }
    if (state.lastGuess?.correct && state.lastGuess.playerId === player.id) {
      entry.points += rules.guessBonus
    }
    next[key] = entry
  }
  return next
}

// ─── Small UI-facing helpers ────────────────────────────────────────────────

export function teamOf(player: Player): Team {
  return player.role === 'imposter' ? 'imposters' : 'crew'
}

export function phaseLabel(phase: GameState['phase']): string {
  switch (phase) {
    case 'ROLE_DISTRIBUTION':
      return 'Secret roles'
    case 'DISCUSSION':
      return 'Clues & discussion'
    case 'VOTING':
      return 'Voting'
    case 'VOTE_RESULTS':
      return 'Vote results'
    case 'FINAL_GUESS':
      return 'Final guess'
    case 'ROUND_RESULTS':
      return 'Round results'
    case 'GAME_OVER':
      return 'Game over'
    default:
      return 'Setup'
  }
}

export function roleLabel(role: Role): string {
  return role === 'imposter' ? 'Imposter' : 'Crew'
}

export function clueProgress(state: GameState): { round: number; total: ClueRounds } {
  return { round: state.clueRound, total: state.config.clueRounds }
}

/** Convenience for the setup screen: a summary of the imposter rules. */
export function imposterRange(playerCount: number): { max: number; recommended: number } {
  return {
    max: maxImpostersFor(playerCount),
    recommended: recommendedImpostersFor(playerCount),
  }
}
