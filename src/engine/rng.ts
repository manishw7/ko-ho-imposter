import type { Rng } from './types'

/** Deterministic PRNG (mulberry32) so game logic is reproducible in tests. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 0xffffffff)
}

export function pick<T>(items: readonly T[], rng: Rng): T {
  if (items.length === 0) throw new Error('Cannot pick from an empty list')
  return items[Math.floor(rng() * items.length)]
}

/** Fisher–Yates shuffle; does not mutate the input. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Inclusive integer range. */
export function randomInt(min: number, max: number, rng: Rng): number {
  if (max < min) throw new Error('Invalid random range')
  return min + Math.floor(rng() * (max - min + 1))
}

export function weightedPick<T>(entries: readonly { value: T; weight: number }[], rng: Rng): T {
  const total = entries.reduce((sum, e) => sum + e.weight, 0)
  let roll = rng() * total
  for (const entry of entries) {
    roll -= entry.weight
    if (roll <= 0) return entry.value
  }
  return entries[entries.length - 1].value
}

/** Rotate an array so that it starts at index. */
export function rotate<T>(items: readonly T[], index: number): T[] {
  if (items.length === 0) return []
  const i = ((index % items.length) + items.length) % items.length
  return [...items.slice(i), ...items.slice(0, i)]
}
