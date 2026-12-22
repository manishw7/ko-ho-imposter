import { describe, expect, it } from 'vitest'
import { BUILT_IN_CATEGORIES, CATEGORY_GROUPS } from '../data/categories'
import { difficultyPools } from './library'
import { createRng, shuffle } from './rng'
import {
  addOpenVote,
  advanceTurn,
  assignImposters,
  calculateScores,
  calculateVotingResults,
  createGame,
  eliminatePlayer,
  evaluateWinCondition,
  finishOneRound,
  flipRevealCard,
  generateGameConfiguration,
  getNextPlayer,
  hideRevealCardAndAdvance,
  imposterRange,
  isPreviewUsable,
  lockOpenVotes,
  maxImpostersFor,
  nextRound,
  normalizeGuess,
  previousTurn,
  proceedToVoting,
  publicHintFor,
  randomImposterCount,
  recommendedImpostersFor,
  resolveTie,
  restartDistribution,
  selectSecretWord,
  startDiscussion,
  startNewGame,
  submitFinalGuess,
  submitSecretBallot,
  toggleBallotPick,
  validateSettings,
  activeVoterIds,
} from './game'
import type { GameSettings, GameState, PlayerSetup, Scoreboard } from './types'

// ─── Fixtures & helpers ─────────────────────────────────────────────────────

function players(n: number): PlayerSetup[] {
  return Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Player ${i + 1}` }))
}

function settings(over: Partial<GameSettings> = {}): GameSettings {
  return {
    players: players(5),
    imposterCount: 1,
    categoryMode: 'random-all',
    selectedCategoryIds: [],
    difficulty: 'easy',
    hintMode: 'category',
    publicHint: false,
    startingMode: 'random',
    startingPlayerId: null,
    playOrder: 'normal',
    clueRounds: 1,
    timerSeconds: 0,
    votingMode: 'open',
    picksPerVoter: 'one',
    allowSelfVote: false,
    gameMode: 'elimination',
    finalGuess: true,
    scoring: false,
    excludeRecentCategories: false,
    ...over,
  }
}

const seed = (n: number) => createRng(n)

function revealEveryone(state: GameState): GameState {
  let s = state
  for (let i = 0; i < s.turnOrder.length; i++) {
    s = flipRevealCard(s)
    s = hideRevealCardAndAdvance(s)
  }
  return s
}

/** Force a vote result so we can test elimination flows quickly. */
function forceVote(state: GameState, targetId: string, extra?: Record<string, number>): GameState {
  const counts: Record<string, number> = {}
  for (const id of activeVoterIds(state)) counts[id] = 0
  counts[targetId] = 1
  for (const [id, n] of Object.entries(extra ?? {})) counts[id] = n
  return {
    ...state,
    phase: 'VOTE_RESULTS',
    voteResult: calculateVotingResults(counts),
    voting: { ...state.voting, counts, completed: true },
  }
}

function forceEliminate(state: GameState, targetId: string): GameState {
  return eliminatePlayer(forceVote(state, targetId), targetId)
}

function imposterIds(state: GameState): string[] {
  return state.players.filter((p) => p.role === 'imposter').map((p) => p.id)
}

function crewIds(state: GameState): string[] {
  return state.players.filter((p) => p.role === 'crew').map((p) => p.id)
}

// ─── Word library integrity ────────────────────────────────────────────────

describe('word library', () => {
  it('ships at least 25 categories across several groups', () => {
    expect(BUILT_IN_CATEGORIES.length).toBeGreaterThanOrEqual(25)
    expect(CATEGORY_GROUPS.length).toBeGreaterThanOrEqual(5)
    for (const group of CATEGORY_GROUPS) {
      expect(BUILT_IN_CATEGORIES.filter((c) => c.group === group).length).toBeGreaterThan(0)
    }
  })

  it('has at least 25 words in every category without duplicates', () => {
    for (const category of BUILT_IN_CATEGORIES) {
      expect(category.words.length, category.name).toBeGreaterThanOrEqual(25)
      const words = category.words.map((w) => w.word.trim().toLowerCase())
      expect(words.every((w) => w.length > 0), category.name).toBe(true)
      expect(new Set(words).size, `${category.name} has duplicates`).toBe(words.length)
    }
  })

  it('has unique category ids and enough words for every difficulty', () => {
    const ids = BUILT_IN_CATEGORIES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const category of BUILT_IN_CATEGORIES) {
      const pools = difficultyPools(category)
      expect(pools.easy.length, `${category.name} easy`).toBeGreaterThanOrEqual(5)
      expect(pools.normal.length, `${category.name} normal`).toBeGreaterThanOrEqual(5)
      expect(pools.mixed.length, `${category.name} mixed`).toBeGreaterThanOrEqual(25)
    }
  })

  it('holds a large word library', () => {
    const total = BUILT_IN_CATEGORIES.reduce((sum, c) => sum + c.words.length, 0)
    expect(total).toBeGreaterThanOrEqual(700)
  })

  it('has Nepali labels for every built-in category and word', () => {
    for (const category of BUILT_IN_CATEGORIES) {
      expect(category.nameNe, category.name).toBeTruthy()
      for (const word of category.words) {
        expect(word.ne, `${category.name}: ${word.word}`).toBeTruthy()
      }
    }
  })
})

// ─── Setup validation ──────────────────────────────────────────────────────

describe('validateSettings', () => {
  it('accepts the minimum and maximum player counts', () => {
    expect(validateSettings(settings({ players: players(3) }), BUILT_IN_CATEGORIES).valid).toBe(true)
    expect(validateSettings(settings({ players: players(20) }), BUILT_IN_CATEGORIES).valid).toBe(true)
  })

  it('rejects fewer than 3 and more than 20 players', () => {
    expect(validateSettings(settings({ players: players(2) }), BUILT_IN_CATEGORIES).valid).toBe(false)
    expect(validateSettings(settings({ players: players(21) }), BUILT_IN_CATEGORIES).valid).toBe(false)
  })

  it('rejects duplicate, empty and overlong names', () => {
    const dup = players(3)
    dup[1].name = dup[0].name.toUpperCase()
    expect(validateSettings(settings({ players: dup }), BUILT_IN_CATEGORIES).valid).toBe(false)

    const empty = players(3)
    empty[0].name = '   '
    expect(validateSettings(settings({ players: empty }), BUILT_IN_CATEGORIES).valid).toBe(false)

    const long = players(3)
    long[0].name = 'x'.repeat(25)
    expect(validateSettings(settings({ players: long }), BUILT_IN_CATEGORIES).valid).toBe(false)
  })

  it('rejects invalid imposter counts but accepts random', () => {
    expect(
      validateSettings(settings({ players: players(3), imposterCount: 2 }), BUILT_IN_CATEGORIES)
        .valid,
    ).toBe(false)
    expect(
      validateSettings(settings({ players: players(3), imposterCount: 0 }), BUILT_IN_CATEGORIES)
        .valid,
    ).toBe(false)
    expect(
      validateSettings(settings({ players: players(3), imposterCount: 'random' }), BUILT_IN_CATEGORIES)
        .valid,
    ).toBe(true)
  })

  it('rejects an empty selected-category pool and a missing manual starter', () => {
    expect(
      validateSettings(settings({ categoryMode: 'selected', selectedCategoryIds: [] }), BUILT_IN_CATEGORIES)
        .valid,
    ).toBe(false)
    expect(
      validateSettings(settings({ startingMode: 'manual', startingPlayerId: null }), BUILT_IN_CATEGORIES)
        .valid,
    ).toBe(false)
  })
})

// ─── Imposter counts & configuration ────────────────────────────────────────

describe('imposter counts', () => {
  it('never allows more imposters than the crew can survive', () => {
    expect(maxImpostersFor(3)).toBe(1)
    expect(maxImpostersFor(4)).toBe(1)
    expect(maxImpostersFor(5)).toBe(2)
    expect(maxImpostersFor(8)).toBe(3)
    expect(maxImpostersFor(20)).toBe(9)
    for (let n = 3; n <= 20; n++) {
      expect(recommendedImpostersFor(n)).toBeLessThanOrEqual(maxImpostersFor(n))
      expect(recommendedImpostersFor(n)).toBeGreaterThanOrEqual(1)
    }
  })

  it('produces random imposter counts inside the legal range', () => {
    for (let n = 3; n <= 20; n++) {
      for (let s = 0; s < 30; s++) {
        const count = randomImposterCount(n, seed(n * 100 + s))
        expect(count).toBeGreaterThanOrEqual(1)
        expect(count).toBeLessThanOrEqual(maxImpostersFor(n))
      }
    }
  })

  it('generates a configuration respecting player count and category mode', () => {
    const selected = [BUILT_IN_CATEGORIES[0].id, BUILT_IN_CATEGORIES[3].id]
    const cfg = generateGameConfiguration(
      settings({
        players: players(8),
        imposterCount: 'random',
        categoryMode: 'selected',
        selectedCategoryIds: selected,
      }),
      BUILT_IN_CATEGORIES,
      {},
      seed(7),
    )
    expect(selected).toContain(cfg.category.id)
    expect(cfg.imposterCount).toBeGreaterThanOrEqual(1)
    expect(cfg.imposterCount).toBeLessThanOrEqual(maxImpostersFor(8))
    expect(cfg.playerCount).toBe(8)
  })

  it('keeps a usable preview but rejects one whose category is gone', () => {
    const s = settings()
    const cfg = generateGameConfiguration(s, BUILT_IN_CATEGORIES, {}, seed(1))
    expect(isPreviewUsable(cfg, s, BUILT_IN_CATEGORIES)).toBe(true)
    expect(isPreviewUsable(cfg, s, BUILT_IN_CATEGORIES.filter((c) => c.id !== cfg.category.id))).toBe(false)
    expect(isPreviewUsable({ ...cfg, imposterCount: 99 }, s, BUILT_IN_CATEGORIES)).toBe(false)
  })
})

// ─── Role assignment ──────────────────────────────────────────────────────

describe('role assignment', () => {
  it('assigns exactly the requested number of imposters, each role once', () => {
    for (const [n, count] of [
      [3, 1],
      [5, 1],
      [8, 2],
      [8, 3],
      [20, 9],
    ] as const) {
      const s = createGame(settings({ players: players(n), imposterCount: count }), BUILT_IN_CATEGORIES, {}, seed(n + count))
      expect(s.players).toHaveLength(n)
      expect(imposterIds(s)).toHaveLength(count)
      expect(new Set(s.players.map((p) => p.id)).size).toBe(n)
      expect(s.players.every((p) => p.role === 'crew' || p.role === 'imposter')).toBe(true)
      expect(s.phase).toBe('ROLE_DISTRIBUTION')
    }
  })

  it('is fair across many shuffles', () => {
    const seen = new Set<string>()
    for (let s = 0; s < 300; s++) {
      const game = createGame(settings({ players: players(5) }), BUILT_IN_CATEGORIES, {}, seed(s + 1))
      for (const id of imposterIds(game)) seen.add(id)
    }
    expect(seen.size).toBe(5)
  })

  it('refuses to make everyone an imposter', () => {
    expect(() => assignImposters(['a', 'b', 'c'], 3, seed(1))).toThrow()
    expect(() => assignImposters(['a', 'b', 'c'], 0, seed(1))).toThrow()
    expect(assignImposters(['a', 'b', 'c'], 2, seed(1))).toHaveLength(2)
  })

  it('assigns a secret word from the chosen category', () => {
    const category = BUILT_IN_CATEGORIES[10]
    const game = createGame(
      settings({ categoryMode: 'selected', selectedCategoryIds: [category.id] }),
      BUILT_IN_CATEGORIES,
      {},
      seed(3),
    )
    expect(game.category.id).toBe(category.id)
    expect(category.words.map((w) => w.word)).toContain(game.secretWord)
  })
})

// ─── Word selection ───────────────────────────────────────────────────────

describe('word selection', () => {
  it('avoids recently used words when possible', () => {
    const category = BUILT_IN_CATEGORIES[0]
    const kept = category.words[0].word
    const history = category.words.slice(1).map((w) => w.word)
    const word = selectSecretWord(category, 'mixed', history, seed(5))
    expect(word).toBe(kept)
  })

  it('can still produce a word when the whole pool was used', () => {
    const category = BUILT_IN_CATEGORIES[1]
    const history = category.words.map((w) => w.word)
    const word = selectSecretWord(category, 'mixed', history, seed(5))
    expect(category.words.map((w) => w.word)).toContain(word)
  })

  it('respects difficulty pools', () => {
    const category = BUILT_IN_CATEGORIES[2]
    const easyPool = new Set(difficultyPools(category).easy.map((w) => w.word))
    for (let s = 0; s < 40; s++) {
      expect(easyPool.has(selectSecretWord(category, 'easy', [], seed(s)))).toBe(true)
    }
  })

  it('never includes the secret word in an imposter hint', () => {
    for (let s = 0; s < 40; s++) {
      const game = createGame(settings({ hintMode: 'random' }), BUILT_IN_CATEGORIES, {}, seed(s))
      for (const id of imposterIds(game)) {
        const hint = game.hintsByPlayer[id]
        expect(hint.extraHint?.toLowerCase() ?? '').not.toContain(game.secretWord.toLowerCase())
        if (hint.mode === 'none') expect(hint.categoryName).toBeUndefined()
        if (hint.mode === 'category') expect(hint.categoryName).toBe(game.category.name)
        if (hint.mode === 'vague') {
          expect(hint.categoryName).toBe(game.category.name)
          expect(hint.extraHint).toContain(game.secretWord.charAt(0).toUpperCase())
        }
      }
    }
  })

  it('does not leak the word in the public hint', () => {
    for (const category of BUILT_IN_CATEGORIES) {
      const hint = publicHintFor(category).toLowerCase()
      for (const w of category.words) expect(hint).not.toContain(w.word.toLowerCase())
    }
  })

  it('avoids recently used categories when asked', () => {
    const selected = [0, 1, 2].map((i) => BUILT_IN_CATEGORIES[i])
    const recent = [selected[0].id, selected[1].id]
    for (let s = 0; s < 20; s++) {
      const game = createGame(
        settings({
          categoryMode: 'selected',
          selectedCategoryIds: selected.map((c) => c.id),
          excludeRecentCategories: true,
        }),
        BUILT_IN_CATEGORIES,
        { recentCategoryIds: recent },
        seed(s),
      )
      expect(game.category.id).toBe(selected[2].id)
    }
  })
})

// ─── Turn order & starting player ─────────────────────────────────────────

describe('player order and starting player', () => {
  it('puts the starting player first and keeps everyone in the order', () => {
    for (let s = 0; s < 20; s++) {
      const game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(s))
      expect(game.turnOrder[0]).toBe(game.startingPlayerId)
      expect(new Set(game.turnOrder).size).toBe(5)
    }
  })

  it('supports first, manual, reverse and random order', () => {
    const first = createGame(
      settings({ startingMode: 'first', playOrder: 'reverse' }),
      BUILT_IN_CATEGORIES,
      {},
      seed(1),
    )
    expect(first.startingPlayerId).toBe('p5')
    expect(first.turnOrder).toEqual(['p5', 'p4', 'p3', 'p2', 'p1'])

    const manual = createGame(
      settings({ startingMode: 'manual', startingPlayerId: 'p3' }),
      BUILT_IN_CATEGORIES,
      {},
      seed(1),
    )
    expect(manual.startingPlayerId).toBe('p3')
    expect(manual.turnOrder[0]).toBe('p3')

    const randomOrder = createGame(settings({ playOrder: 'random' }), BUILT_IN_CATEGORIES, {}, seed(2))
    expect(new Set(randomOrder.turnOrder)).toEqual(new Set(['p1', 'p2', 'p3', 'p4', 'p5']))
  })

  it('can always start with a non-imposter', () => {
    for (let s = 0; s < 40; s++) {
      const game = createGame(
        settings({ players: players(6), imposterCount: 2, startingMode: 'random-crew' }),
        BUILT_IN_CATEGORIES,
        {},
        seed(s),
      )
      expect(imposterIds(game)).not.toContain(game.startingPlayerId)
    }
  })

  it('rotates the starting player between rounds', () => {
    let game = createGame(
      settings({ startingMode: 'rotate', imposterCount: 1, finalGuess: false }),
      BUILT_IN_CATEGORIES,
      {},
      seed(1),
    )
    const firstStart = game.startingPlayerId
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceVote(game, crewIds(game)[0])
    game = eliminatePlayer(game, crewIds(game)[0])
    game = nextRound(game, seed(2))
    expect(game.startingPlayerId).not.toBe(firstStart)
    expect(game.phase).toBe('DISCUSSION')
  })

  it('skips eliminated players when advancing turns', () => {
    let game = createGame(settings({ finalGuess: false }), BUILT_IN_CATEGORIES, {}, seed(3))
    game = revealEveryone(game)
    game = startDiscussion(game)
    const eliminated = game.turnOrder[1]
    game = {
      ...game,
      players: game.players.map((p) => (p.id === eliminated ? { ...p, eliminated: true } : p)),
    }
    game = advanceTurn(game)
    expect(game.turnOrder[game.turnIndex]).not.toBe(eliminated)
    expect(getNextPlayer(game)).not.toBe(eliminated)
  })
})

// ─── Reveal & discussion phases ───────────────────────────────────────────

describe('reveal and discussion', () => {
  it('flips one card, hides it, then advances to exactly one next player', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    expect(game.revealFlipped).toBe(false)
    game = flipRevealCard(game)
    expect(game.revealFlipped).toBe(true)
    expect(game.revealIndex).toBe(0)
    game = hideRevealCardAndAdvance(game)
    expect(game.revealFlipped).toBe(false)
    expect(game.revealIndex).toBe(1)
  })

  it('cannot start the discussion before everyone has revealed', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    expect(startDiscussion(game).phase).toBe('ROLE_DISTRIBUTION')
    game = revealEveryone(game)
    expect(game.revealIndex).toBe(5)
    expect(startDiscussion(game).phase).toBe('DISCUSSION')
  })

  it('can restart distribution before discussion', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    game = flipRevealCard(game)
    game = hideRevealCardAndAdvance(game)
    game = restartDistribution(game)
    expect(game.revealIndex).toBe(0)
    expect(game.revealFlipped).toBe(false)
  })

  it('advances a clue round after everyone had a turn and tracks undo', () => {
    let game = createGame(settings({ players: players(4), clueRounds: 1 }), BUILT_IN_CATEGORIES, {}, seed(1))
    game = revealEveryone(game)
    game = startDiscussion(game)
    for (let i = 0; i < 4; i++) game = advanceTurn(game)
    expect(game.clueRound).toBe(2)
    expect(game.cluesComplete).toBe(true)
    game = previousTurn(game)
    expect(game.clueRound).toBe(1)
    expect(game.cluesComplete).toBe(false)
  })

  it('moves to voting with one empty counter per active player', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    expect(game.phase).toBe('VOTING')
    expect(Object.keys(game.voting.counts)).toHaveLength(5)
    expect(Object.values(game.voting.counts).every((v) => v === 0)).toBe(true)
  })
})

// ─── Voting ──────────────────────────────────────────────────────────────

describe('voting', () => {
  function votingGame(over: Partial<GameSettings> = {}): GameState {
    let game = createGame(settings(over), BUILT_IN_CATEGORIES, {}, seed(4))
    game = revealEveryone(game)
    game = startDiscussion(game)
    return proceedToVoting(game)
  }

  it('tallies open votes and computes results', () => {
    let game = votingGame()
    const target = game.turnOrder[0]
    game = addOpenVote(game, target, 1)
    game = addOpenVote(game, target, 1)
    expect(game.voting.counts[target]).toBe(2)
    game = addOpenVote(game, target, -1)
    expect(game.voting.counts[target]).toBe(1)
    game = lockOpenVotes(game)
    expect(game.phase).toBe('VOTE_RESULTS')
    expect(game.voteResult?.topVoted).toEqual([target])
    expect(game.voteResult?.totalVotes).toBe(1)
  })

  it('will not lock an empty vote', () => {
    const game = votingGame()
    expect(lockOpenVotes(game).phase).toBe('VOTING')
  })

  it('detects ties instead of silently picking a winner', () => {
    let game = votingGame()
    const [a, b] = game.turnOrder
    game = addOpenVote(game, a, 1)
    game = addOpenVote(game, b, 1)
    game = lockOpenVotes(game)
    expect(game.voteResult?.tie).toBe(true)
    expect(game.voteResult?.topVoted.sort()).toEqual([a, b].sort())
    expect(eliminatePlayer(game, a)).toBe(game)

    const resolved = resolveTie(game, 'host', b)
    expect(resolved.voteResult?.topVoted).toEqual([b])
    expect(resolved.voteResult?.tie).toBe(false)
  })

  it('supports a revote among tied players', () => {
    let game = votingGame()
    const [a, b] = game.turnOrder
    game = addOpenVote(game, a, 1)
    game = addOpenVote(game, b, 1)
    game = lockOpenVotes(game)
    game = resolveTie(game, 'revote')
    expect(game.phase).toBe('VOTING')
    expect(game.voting.candidates?.sort()).toEqual([a, b].sort())
    expect(Object.keys(game.voting.counts).sort()).toEqual([a, b].sort())
    game = addOpenVote(game, b, 1)
    game = lockOpenVotes(game)
    expect(game.voteResult?.topVoted).toEqual([b])
  })

  it('can resolve a tie randomly, but only on request', () => {
    let game = votingGame()
    const [a, b] = game.turnOrder
    game = addOpenVote(game, a, 1)
    game = addOpenVote(game, b, 1)
    game = lockOpenVotes(game)
    const resolved = resolveTie(game, 'random', undefined, seed(1))
    expect([a, b]).toContain(resolved.voteResult?.topVoted[0])
    expect(resolved.voteResult?.resolvedBy).toBe('random')
  })

  it('runs secret ballots without leaking running totals', () => {
    let game = votingGame({ votingMode: 'secret' })
    const voters = activeVoterIds(game)
    expect(game.voteResult).toBeNull()
    for (let i = 0; i < voters.length; i++) {
      const voter = voters[i]
      const target = game.turnOrder.find((id) => id !== voter)!
      game = toggleBallotPick(game, target)
      expect(game.voting.ballotPicks).toEqual([target])
      game = submitSecretBallot(game)
      if (i < voters.length - 1) {
        expect(game.voteResult).toBeNull()
        expect(game.voting.ballots).toHaveLength(i + 1)
      }
    }
    expect(game.phase).toBe('VOTE_RESULTS')
    expect(game.voteResult?.totalVotes).toBe(voters.length)
    expect(Object.values(game.voteResult!.counts).reduce((a, b) => a + b, 0)).toBe(voters.length)
  })

  it('prevents self-voting when configured and respects pick limits', () => {
    let game = votingGame({ votingMode: 'secret', picksPerVoter: 'one' })
    const voter = activeVoterIds(game)[0]
    game = toggleBallotPick(game, voter)
    expect(game.voting.ballotPicks).toEqual([])
    game = toggleBallotPick(game, game.turnOrder.find((id) => id !== voter)!)
    const second = game.turnOrder.find(
      (id) => id !== voter && !game.voting.ballotPicks.includes(id),
    )!
    game = toggleBallotPick(game, second)
    expect(game.voting.ballotPicks).toHaveLength(1)
  })

  it('allows multiple picks when the rule says so', () => {
    let game = votingGame({ votingMode: 'secret', picksPerVoter: 'any' })
    const voter = activeVoterIds(game)[0]
    for (const id of game.turnOrder.filter((x) => x !== voter).slice(0, 2)) {
      game = toggleBallotPick(game, id)
    }
    expect(game.voting.ballotPicks).toHaveLength(2)
  })
})

// ─── Elimination & win conditions ────────────────────────────────────────

describe('elimination and win conditions', () => {
  it('reveals an eliminated crew member and continues when parity is safe', () => {
    let game = createGame(settings({ finalGuess: false }), BUILT_IN_CATEGORIES, {}, seed(6))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const crew = crewIds(game)[0]
    game = forceEliminate(game, crew)
    expect(game.phase).toBe('ROUND_RESULTS')
    expect(game.lastElimination?.role).toBe('crew')
    expect(game.winner).toBeNull()
  })

  it('sends a caught imposter to a final guess when enabled', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(7))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceEliminate(game, imposterIds(game)[0])
    expect(game.phase).toBe('FINAL_GUESS')
    expect(game.pendingGuess).toBe(imposterIds(game)[0])
  })

  it('skips the final guess when disabled and ends with a crew win', () => {
    let game = createGame(settings({ finalGuess: false }), BUILT_IN_CATEGORIES, {}, seed(7))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceEliminate(game, imposterIds(game)[0])
    expect(game.phase).toBe('ROUND_RESULTS')
    expect(game.winner).toBe('crew')
  })

  it('imposters win immediately on a correct final guess', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(8))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceEliminate(game, imposterIds(game)[0])
    const word = game.secretWord
    game = submitFinalGuess(game, `  ${word.toUpperCase()}!  `)
    expect(game.winner).toBe('imposters')
    expect(game.lastGuess?.correct).toBe(true)
    expect(game.phase).toBe('ROUND_RESULTS')
  })

  it('eliminates the imposter on a wrong guess and continues or ends properly', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(9))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const imposter = imposterIds(game)[0]
    game = forceEliminate(game, imposter)
    game = submitFinalGuess(game, 'definitely-not-the-word')
    expect(game.winner).toBe('crew')
    expect(game.players.find((p) => p.id === imposter)?.eliminated).toBe(true)
    expect(game.players.find((p) => p.id === imposter)?.finalGuessCorrect).toBe(false)
  })

  it('supports multiple imposters: one falls, the game continues, then the other falls', () => {
    let game = createGame(
      settings({ players: players(8), imposterCount: 2, votingMode: 'secret' }),
      BUILT_IN_CATEGORIES,
      {},
      seed(10),
    )
    const imposters = imposterIds(game)
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceEliminate(game, imposters[0])
    expect(game.phase).toBe('FINAL_GUESS')
    game = submitFinalGuess(game, 'nope')
    expect(game.winner).toBeNull()
    expect(game.phase).toBe('ROUND_RESULTS')

    game = nextRound(game, seed(11))
    game = proceedToVoting(game)
    game = forceEliminate(game, imposters[1])
    expect(game.phase).toBe('FINAL_GUESS')
    game = submitFinalGuess(game, 'still-nope')
    expect(game.winner).toBe('crew')
  })

  it('hands the imposters the win at parity', () => {
    let game = createGame(
      settings({ players: players(6), imposterCount: 2, finalGuess: false }),
      BUILT_IN_CATEGORIES,
      {},
      seed(12),
    )
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const activeCrew = () => game.players.find((p) => p.role === 'crew' && !p.eliminated)!.id
    game = forceEliminate(game, activeCrew())
    expect(game.winner).toBeNull()
    game = forceEliminate(game, activeCrew())
    expect(game.winner).toBe('imposters')
    expect(evaluateWinCondition(game)).toBe('imposters')
  })

  it('only eliminates the player the group actually voted for', () => {
    let game = createGame(settings({ finalGuess: false }), BUILT_IN_CATEGORIES, {}, seed(5))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const [top, other] = game.turnOrder
    game = forceVote(game, top)
    expect(eliminatePlayer(game, other)).toBe(game)
    const after = eliminatePlayer(game, top)
    expect(after).not.toBe(game)
    expect(after.players.find((p) => p.id === top)?.eliminated).toBe(true)
  })

  it('blocks invalid phase transitions', () => {
    const game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    expect(proceedToVoting(game)).toBe(game)
    expect(nextRound(game, seed(1))).toBe(game)
    expect(eliminatePlayer(game, 'p1')).toBe(game)
  })
})

// ─── One-round mode ─────────────────────────────────────────────────────

describe('one-round mode', () => {
  function oneRoundGame(over: Partial<GameSettings> = {}): GameState {
    let game = createGame(settings({ gameMode: 'one-round', ...over }), BUILT_IN_CATEGORIES, {}, seed(20))
    game = revealEveryone(game)
    game = startDiscussion(game)
    return proceedToVoting(game)
  }

  it('declares a crew win when the top-voted player is an imposter', () => {
    let game = oneRoundGame()
    const imposter = imposterIds(game)[0]
    game = forceVote(game, imposter)
    game = finishOneRound(game)
    expect(game.phase).toBe('GAME_OVER')
    expect(game.winner).toBe('crew')
  })

  it('declares an imposter win when an innocent is top-voted', () => {
    let game = oneRoundGame()
    game = forceVote(game, crewIds(game)[0])
    game = finishOneRound(game)
    expect(game.winner).toBe('imposters')
  })

  it('requires a tie to be resolved for single-pick voting', () => {
    let game = oneRoundGame()
    const imp = imposterIds(game)[0]
    const crew = crewIds(game)[0]
    game = addOpenVote(game, imp, 1)
    game = addOpenVote(game, crew, 1)
    game = lockOpenVotes(game)
    expect(finishOneRound(game)).toBe(game)
    game = resolveTie(game, 'host', imp)
    game = finishOneRound(game)
    expect(game.winner).toBe('crew')
  })

  it('requires every imposter in the top set when multiple picks are allowed', () => {
    let game = oneRoundGame({ players: players(8), imposterCount: 2, picksPerVoter: 'imposters' })
    const [imp1, imp2] = imposterIds(game)
    game = forceVote(game, imp1, { [imp2]: 1 })
    game = finishOneRound(game)
    expect(game.winner).toBe('crew')

    let game2 = oneRoundGame({ players: players(8), imposterCount: 2, picksPerVoter: 'imposters' })
    game2 = forceVote(game2, imposterIds(game2)[0], { [crewIds(game2)[0]]: 1 })
    game2 = finishOneRound(game2)
    expect(game2.winner).toBe('imposters')
  })
})

// ─── Scores & replay ─────────────────────────────────────────────────────

describe('scores and replay', () => {
  it('awards surviving crew a point and imposters nothing on a crew win', () => {
    let game = createGame(settings({ finalGuess: false, scoring: true }), BUILT_IN_CATEGORIES, {}, seed(30))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const crew = crewIds(game)
    game = forceEliminate(game, crew[0])
    game = forceEliminate(game, imposterIds(game)[0])
    expect(game.winner).toBe('crew')
    const board: Scoreboard = {}
    const scored = calculateScores(game, board)
    const nameOf = (id: string) => game.players.find((p) => p.id === id)!.name.toLowerCase()
    expect(scored[nameOf(crew[0])].points).toBe(0)
    for (const c of crew.slice(1)) expect(scored[nameOf(c)].points).toBe(1)
    for (const imp of imposterIds(game)) expect(scored[nameOf(imp)].points).toBe(0)
    expect(Object.values(scored).every((e) => e.games === 1)).toBe(true)
  })

  it('awards imposters 2 points and a guess bonus', () => {
    let game = createGame(settings({ scoring: true }), BUILT_IN_CATEGORIES, {}, seed(31))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    const imp = imposterIds(game)[0]
    game = forceEliminate(game, imp)
    game = submitFinalGuess(game, game.secretWord)
    expect(game.winner).toBe('imposters')
    const scored = calculateScores(game, {})
    const name = game.players.find((p) => p.id === imp)!.name.toLowerCase()
    expect(scored[name].points).toBe(3)
    expect(scored[name].imposterWins).toBe(1)
    expect(scored[name].wins).toBe(1)
  })

  it('does not score an unfinished game', () => {
    const game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(2))
    expect(calculateScores(game, {})).toEqual({})
  })

  it('starts a fresh game with new roles and a fresh word', () => {
    const first = createGame(
      settings({ categoryMode: 'selected', selectedCategoryIds: [BUILT_IN_CATEGORIES[0].id] }),
      BUILT_IN_CATEGORIES,
      {},
      seed(40),
    )
    const second = startNewGame(
      settings({ categoryMode: 'selected', selectedCategoryIds: [BUILT_IN_CATEGORIES[0].id] }),
      BUILT_IN_CATEGORIES,
      { wordHistory: [first.secretWord] },
      seed(40),
    )
    expect(second.id).not.toBe(first.id)
    expect(second.secretWord).not.toBe(first.secretWord)
    expect(second.players.every((p) => !p.eliminated)).toBe(true)
    expect(second.phase).toBe('ROLE_DISTRIBUTION')
  })
})

// ─── Guess normalisation ────────────────────────────────────────────────

describe('guess normalisation', () => {
  it('ignores case, punctuation, accents and extra spaces', () => {
    expect(normalizeGuess('  Ice-Cream! ')).toBe('ice cream')
    expect(normalizeGuess('CRÈME   brûlée')).toBe('creme brulee')
    expect(normalizeGuess('hot dog')).toBe(normalizeGuess('HOT   DOG!!'))
  })
})

// ─── Nepali support ──────────────────────────────────────────────────────

describe('Nepali support', () => {
  it('keeps the Nepali label of the secret word', () => {
    const game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(60))
    const entry = game.category.words.find((w) => w.word === game.secretWord)
    expect(game.secretWordNe).toBe(entry?.ne)
    expect(game.secretWordNe).toBeTruthy()
  })

  it('builds the vague hint from the Nepali word as well', () => {
    let game = createGame(settings({ hintMode: 'vague' }), BUILT_IN_CATEGORIES, {}, seed(61))
    for (const id of imposterIds(game)) {
      const hint = game.hintsByPlayer[id]
      expect(hint.extraHintNe).toContain(game.secretWordNe!.charAt(0))
      expect(hint.extraHintNe).not.toContain(game.secretWordNe)
      expect(hint.categoryNameNe).toBe(game.category.nameNe)
    }
    game = createGame(settings({ hintMode: 'none' }), BUILT_IN_CATEGORIES, {}, seed(62))
    for (const id of imposterIds(game)) {
      expect(game.hintsByPlayer[id].categoryNameNe).toBeUndefined()
    }
  })

  it('accepts the Nepali secret word in the final guess', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(63))
    game = revealEveryone(game)
    game = startDiscussion(game)
    game = proceedToVoting(game)
    game = forceEliminate(game, imposterIds(game)[0])
    expect(game.secretWordNe).toBeTruthy()
    game = submitFinalGuess(game, ` ${game.secretWordNe} `)
    expect(game.lastGuess?.correct).toBe(true)
    expect(game.winner).toBe('imposters')
  })

  it('normalises Devanagari guesses without stripping them', () => {
    expect(normalizeGuess(' मम! ')).toBe('मम')
    expect(normalizeGuess('दाल   भात')).toBe('दाल भात')
    expect(normalizeGuess('दाल भात')).toBe(normalizeGuess('दाल भात।'))
  })
})

// ─── Extra invariants ───────────────────────────────────────────────────

describe('invariants', () => {
  it('keeps the player list complete for 20 players', () => {
    const game = createGame(
      settings({ players: players(20), imposterCount: 9 }),
      BUILT_IN_CATEGORIES,
      {},
      seed(50),
    )
    expect(game.players).toHaveLength(20)
    expect(imposterIds(game)).toHaveLength(9)
    expect(crewIds(game)).toHaveLength(11)
  })

  it('never shows a role list through the reveal helpers', () => {
    let game = createGame(settings(), BUILT_IN_CATEGORIES, {}, seed(1))
    const revealed: string[] = []
    for (let i = 0; i < game.revealOrder.length; i++) {
      game = flipRevealCard(game)
      revealed.push(game.revealOrder[game.revealIndex])
      game = hideRevealCardAndAdvance(game)
    }
    expect(new Set(revealed).size).toBe(game.revealOrder.length)
    expect(startDiscussion(game).phase).toBe('DISCUSSION')
  })

  it('hands out roles in an order independent from the clue order', () => {
    let differs = 0
    const permutations = new Set<string>()
    for (let s = 0; s < 25; s++) {
      const game = createGame(
        settings({ startingMode: 'first', playOrder: 'normal' }),
        BUILT_IN_CATEGORIES,
        {},
        seed(s),
      )
      expect(new Set(game.revealOrder)).toEqual(new Set(game.turnOrder))
      expect(game.revealOrder).toHaveLength(5)
      permutations.add(game.revealOrder.join(','))
      if (game.revealOrder.join(',') !== game.turnOrder.join(',')) differs++
    }
    expect(permutations.size).toBeGreaterThan(1)
    expect(differs).toBe(25)
  })

  it('shuffles without losing entries', () => {
    const input = Array.from({ length: 30 }, (_, i) => i)
    const out = shuffle(input, seed(3))
    expect(out).toHaveLength(30)
    expect(new Set(out)).toEqual(new Set(input))
    expect(input[0]).toBe(0)
  })

  it('exposes a helpful imposter range', () => {
    expect(imposterRange(3)).toEqual({ max: 1, recommended: 1 })
    expect(imposterRange(8)).toEqual({ max: 3, recommended: 2 })
  })
})
