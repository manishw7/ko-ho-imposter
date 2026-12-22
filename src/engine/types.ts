/**
 * Shared domain types for the Imposter game engine.
 * The engine is intentionally UI-agnostic: no React, no DOM, no storage.
 */

export type WordLevel = 'easy' | 'normal'

export interface WordEntry {
  word: string
  level: WordLevel
  /** Nepali label shown when the app language is Nepali. */
  ne?: string
}

export type RawWord = string | WordEntry

export interface Category {
  id: string
  name: string
  group: string
  emoji: string
  words: WordEntry[]
  /** Localized metadata for built-in categories. Custom categories use `name`. */
  nameNe?: string
  groupNe?: string
  /** Custom categories created by the family. */
  custom?: boolean
  description?: string
}

export interface CategoryGroup {
  name: string
  categories: Category[]
}

export type Difficulty = 'easy' | 'normal' | 'mixed'
export type HintMode = 'none' | 'category' | 'vague' | 'random'
export type ResolvedHintMode = Exclude<HintMode, 'random'>
export type CategoryMode = 'selected' | 'random-all' | 'random-group'
export type StartingMode = 'random' | 'manual' | 'first' | 'rotate' | 'random-crew'
export type PlayOrder = 'normal' | 'reverse' | 'random'
export type ClueRounds = 1 | 2 | 'unlimited'
export type VotingMode = 'open' | 'secret'
export type PicksPerVoter = 'one' | 'imposters' | 'any'
export type GameMode = 'elimination' | 'one-round'
export type Team = 'crew' | 'imposters'
export type Role = 'crew' | 'imposter'
export type TieResolution = 'revote' | 'host' | 'random'

export type Phase =
  | 'SETUP'
  | 'ROLE_DISTRIBUTION'
  | 'DISCUSSION'
  | 'VOTING'
  | 'VOTE_RESULTS'
  | 'FINAL_GUESS'
  | 'ROUND_RESULTS'
  | 'GAME_OVER'

export interface PlayerSetup {
  id: string
  name: string
}

export interface GameSettings {
  players: PlayerSetup[]
  /** Number of imposters, or 'random' to let the engine decide. */
  imposterCount: number | 'random'
  categoryMode: CategoryMode
  selectedCategoryIds: string[]
  difficulty: Difficulty
  hintMode: HintMode
  /** Show a harmless category-based hint to everyone during discussion. */
  publicHint: boolean
  startingMode: StartingMode
  startingPlayerId: string | null
  playOrder: PlayOrder
  clueRounds: ClueRounds
  /** 0 = timer off. */
  timerSeconds: number
  votingMode: VotingMode
  picksPerVoter: PicksPerVoter
  allowSelfVote: boolean
  gameMode: GameMode
  finalGuess: boolean
  scoring: boolean
  excludeRecentCategories: boolean
}

export interface Player {
  id: string
  name: string
  role: Role
  eliminated: boolean
  finalGuessUsed: boolean
  finalGuessCorrect: boolean | null
}

export interface ImposterHint {
  playerId: string
  mode: ResolvedHintMode
  categoryName?: string
  categoryNameNe?: string
  extraHint?: string
  extraHintNe?: string
}

export interface Ballot {
  voterId: string
  targets: string[]
}

export interface VoteResults {
  counts: Record<string, number>
  totalVotes: number
  topVoted: string[]
  tie: boolean
  /** Set when a tie was resolved explicitly. */
  resolvedBy?: TieResolution
}

export interface RoundRecord {
  round: number
  eliminatedId?: string
  eliminatedRole?: Role
  voteCounts: Record<string, number>
  finalGuess?: { playerId: string; guess: string; correct: boolean }
  note?: string
}

export interface ResolvedConfig {
  playerCount: number
  imposterCount: number
  category: Category
  difficulty: Difficulty
  hintMode: ResolvedHintMode
  requestedHintMode: HintMode
  publicHint: boolean
  startingMode: StartingMode
  playOrder: PlayOrder
  clueRounds: ClueRounds
  timerSeconds: number
  votingMode: VotingMode
  picksPerVoter: PicksPerVoter
  allowSelfVote: boolean
  gameMode: GameMode
  finalGuess: boolean
  scoring: boolean
  excludeRecentCategories: boolean
  categoryMode: CategoryMode
}

export interface VotingState {
  counts: Record<string, number>
  ballots: Ballot[]
  /** Index of the next secret voter. */
  voterIndex: number
  /** Current, not-yet-submitted secret ballot. */
  ballotPicks: string[]
  completed: boolean
  /** When set, only these players may be voted for (tie-break revote). */
  candidates: string[] | null
  isRevote: boolean
}

export interface GameState {
  id: string
  phase: Phase
  config: ResolvedConfig
  secretWord: string
  /** Nepali label of the secret word, when the library has one. */
  secretWordNe: string | null
  category: Category
  players: Player[]
  /** Everyone, in play order (the starting player first). */
  turnOrder: string[]
  /** Independent, shuffled order used for the private role handout. */
  revealOrder: string[]
  startingPlayerId: string
  hintsByPlayer: Record<string, ImposterHint>
  /** ROLE_DISTRIBUTION: index into turnOrder, length = done. */
  revealIndex: number
  revealFlipped: boolean
  round: number
  clueRound: number
  turnIndex: number
  turnHistory: { turnIndex: number; clueRound: number }[]
  cluesComplete: boolean
  voting: VotingState
  voteResult: VoteResults | null
  /** Player chosen by the vote, awaiting role reveal. */
  pendingElimination: string | null
  lastElimination: { playerId: string; role: Role } | null
  pendingGuess: string | null
  lastGuess: { playerId: string; guess: string; correct: boolean } | null
  winner: Team | null
  endReason: string | null
  roundsPlayed: number
  history: RoundRecord[]
  createdAt: number
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  issues: ValidationIssue[]
}

export type ValidationCode =
  | 'minPlayers'
  | 'maxPlayers'
  | 'nameRequired'
  | 'nameTooLong'
  | 'namesUnique'
  | 'playerIdsUnique'
  | 'libraryEmpty'
  | 'selectCategory'
  | 'minImposter'
  | 'maxImposter'
  | 'chooseStarter'
  | 'timerNegative'
  | 'timerTooLong'
  | 'clueRounds'

export interface ValidationIssue {
  code: ValidationCode
  min?: number
  max?: number
  count?: number
}

/** Optional history passed into game creation to keep words/categories fresh. */
export interface GameContext {
  wordHistory?: string[]
  recentCategoryIds?: string[]
}

export interface ScoreEntry {
  name: string
  points: number
  games: number
  wins: number
  imposterGames: number
  imposterWins: number
}

export type Scoreboard = Record<string, ScoreEntry>

export interface ScoringRules {
  crewWin: number
  imposterWin: number
  guessBonus: number
}

export const DEFAULT_SCORING: ScoringRules = {
  crewWin: 1,
  imposterWin: 2,
  guessBonus: 1,
}

export type Rng = () => number
