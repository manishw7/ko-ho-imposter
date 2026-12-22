import type { Category, WordEntry } from '../engine/types'
import type { Language } from './language'
import { GROUP_NE } from '../data/nepali'

export function categoryName(category: Pick<Category, 'name' | 'nameNe'>, lang: Language): string {
  return lang === 'ne' ? (category.nameNe ?? category.name) : category.name
}

export function categoryGroup(
  category: Pick<Category, 'group' | 'groupNe'>,
  lang: Language,
): string {
  return lang === 'ne' ? (category.groupNe ?? GROUP_NE[category.group] ?? category.group) : category.group
}

export function groupLabel(group: string, lang: Language): string {
  return lang === 'ne' ? (GROUP_NE[group] ?? group) : group
}

/** A harmless hint for the whole table. Never contains the secret word. */
export function groupHint(category: Category, lang: Language): string {
  const name = categoryName(category, lang)
  return lang === 'ne'
    ? `गोप्य शब्द “${name}” वर्गको हो। संकेत छोटो, इमानदार र अलिकति चलाख राख्नुहोस्।`
    : `The secret word comes from “${name}”. Keep clues short, honest and a little sneaky.`
}

export function wordLabel(
  word: Pick<WordEntry, 'word' | 'ne'> | string,
  lang: Language,
): string {
  if (typeof word === 'string') return word
  return lang === 'ne' ? (word.ne ?? word.word) : word.word
}

/** Main label plus a small secondary line (English under Nepali, for bilingual families). */
export function wordPrimarySecondary(
  entry: { word: string; ne?: string },
  lang: Language,
): { main: string; sub: string | null } {
  if (lang === 'ne' && entry.ne) return { main: entry.ne, sub: entry.word }
  return { main: entry.word, sub: null }
}
