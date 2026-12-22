import { DEFAULT_SCORING, type GameSettings, type PlayerSetup, type ScoringRules } from '../engine/types'
import { uid } from './utils'

export interface Preferences {
  theme: 'dark' | 'light'
  language: 'en' | 'ne'
  sound: boolean
  music: boolean
  haptics: boolean
  scoring: ScoringRules
}

export const defaultPreferences = (): Preferences => ({
  theme: 'dark',
  language:
    typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ne')
      ? 'ne'
      : 'en',
  sound: true,
  music: false,
  haptics: true,
  scoring: { ...DEFAULT_SCORING },
})

export const defaultPlayerNames = (count = 5): { id: string; name: string }[] =>
  Array.from({ length: count }, (_, i) => ({ id: uid('player'), name: `Player ${i + 1}` }))

/** Fill in fields added by newer versions of the app. */
export function normalizePreferences(raw: Partial<Preferences> | null | undefined): Preferences {
  const base = defaultPreferences()
  if (!raw) return base
  return {
    ...base,
    ...raw,
    language: raw.language === 'ne' || raw.language === 'en' ? raw.language : base.language,
    theme: raw.theme === 'light' ? 'light' : 'dark',
    scoring: { ...base.scoring, ...(raw.scoring ?? {}) },
  }
}

/** Fill in fields added by newer versions of the app. */
export function normalizeSettings(raw: Partial<GameSettings> | null | undefined): GameSettings {
  const base = defaultSettings()
  if (!raw) return base
  return {
    ...base,
    ...raw,
    players:
      Array.isArray(raw.players) && raw.players.length > 0 ? raw.players : base.players,
    selectedCategoryIds: Array.isArray(raw.selectedCategoryIds)
      ? raw.selectedCategoryIds
      : base.selectedCategoryIds,
  }
}

export const defaultSettings = (): GameSettings => ({  players: defaultPlayerNames(5),
  imposterCount: 1,
  categoryMode: 'random-all',
  selectedCategoryIds: [
    'fruits',
    'animals',
    'household-items',
    'movies',
    'nepali-food',
    'professions',
  ],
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
})

/**
 * Keep default player names in the active language, without touching names the
 * family typed themselves. Returns the same array when nothing changed.
 */
export function localizeDefaultNames(players: PlayerSetup[], lang: 'en' | 'ne'): PlayerSetup[] {
  let changed = false
  const next = players.map((p) => {
    const name = p.name.trim()
    const enMatch = name.match(/^Player (\d+)$/)
    const neMatch = name.match(/^खेलाडी (\d+)$/)
    if (lang === 'ne' && enMatch) {
      changed = true
      return { ...p, name: `खेलाडी ${enMatch[1]}` }
    }
    if (lang === 'en' && neMatch) {
      changed = true
      return { ...p, name: `Player ${neMatch[1]}` }
    }
    return p
  })
  return changed ? next : players
}
