import { createContext, useContext } from 'react'

export type Language = 'en' | 'ne'

export const LANGUAGE_LABEL: Record<Language, string> = {
  en: 'English',
  ne: 'नेपाली',
}

export const LanguageContext = createContext<Language>('en')

/** Lets any screen switch the language without prop drilling. */
export const LanguageSetterContext = createContext<(lang: Language) => void>(() => {})

export function useLanguage(): Language {
  return useContext(LanguageContext)
}

export function useLanguageSetter(): (lang: Language) => void {
  return useContext(LanguageSetterContext)
}

const NE_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

/** Render a number with Devanagari digits in Nepali. */
export function formatCount(value: number | string, lang: Language): string {
  const text = String(value)
  return lang === 'ne' ? text.replace(/[0-9]/g, (d) => NE_DIGITS[Number(d)]) : text
}

/** Pick the value for the active language from a pair. */
export function localized<T>(lang: Language, en: T, ne: T): T {
  return lang === 'ne' ? ne : en
}
