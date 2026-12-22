import { describe, expect, it } from 'vitest'
import { BUILT_IN_CATEGORIES } from '../data/categories'
import { categoryName, groupHint } from './display'

describe('localized display helpers', () => {
  it('never leaks a secret word in the group hint, in either language', () => {
    for (const category of BUILT_IN_CATEGORIES) {
      for (const lang of ['en', 'ne'] as const) {
        const hint = groupHint(category, lang).toLowerCase()
        for (const w of category.words) {
          const label = (lang === 'ne' ? (w.ne ?? w.word) : w.word).toLowerCase()
          expect(hint, `${category.name}/${lang}: ${label}`).not.toContain(label)
        }
      }
    }
  })

  it('falls back to English names when a Nepali name is missing', () => {
    expect(categoryName({ name: 'Custom' }, 'ne')).toBe('Custom')
    expect(categoryName({ name: 'Fruits', nameNe: 'फलफूल' }, 'ne')).toBe('फलफूल')
    expect(categoryName({ name: 'Fruits', nameNe: 'फलफूल' }, 'en')).toBe('Fruits')
  })
})
