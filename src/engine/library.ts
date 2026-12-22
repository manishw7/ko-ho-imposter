import type { Category, CategoryGroup, Difficulty, WordEntry } from './types'

/** Merge built-in categories with the family's custom ones (custom ids never shadow built-ins). */
export function mergeLibrary(builtIn: Category[], custom: Category[]): Category[] {
  const ids = new Set(builtIn.map((c) => c.id))
  return [...builtIn, ...custom.filter((c) => !ids.has(c.id))]
}

export function groupCategories(categories: Category[]): CategoryGroup[] {
  const map = new Map<string, Category[]>()
  for (const c of categories) {
    const list = map.get(c.group) ?? []
    list.push(c)
    map.set(c.group, list)
  }
  return Array.from(map, ([name, cats]) => ({ name, categories: cats }))
}

/**
 * Three word pools per category.
 *
 * Words are listed roughly from most familiar to least familiar, and words
 * explicitly tagged as "normal" get pushed towards the harder pool. This keeps
 * Easy genuinely easy while Normal gets more variety and Mixed uses everything.
 */
export function difficultyPools(category: Category): Record<Difficulty, WordEntry[]> {
  const n = category.words.length
  const scored = category.words.map((w, i) => ({
    w,
    score: (n <= 1 ? 0 : i / (n - 1)) + (w.level === 'normal' ? 0.4 : 0),
  }))

  const easy = scored.filter((s) => s.score < 0.45).map((s) => s.w)
  const normal = scored.filter((s) => s.score >= 0.3).map((s) => s.w)

  return {
    easy: easy.length >= 5 ? easy : category.words.slice(0, Math.ceil(n / 2)),
    normal: normal.length >= 5 ? normal : category.words.slice(Math.floor(n / 2)),
    mixed: category.words,
  }
}

export function wordPoolForDifficulty(category: Category, difficulty: Difficulty): WordEntry[] {
  const pool = difficultyPools(category)[difficulty]
  return pool.length > 0 ? pool : category.words
}

/** Normalised key used for duplicate checks, history, and name matching. */
export function wordKey(word: string): string {
  return word.trim().toLowerCase()
}
