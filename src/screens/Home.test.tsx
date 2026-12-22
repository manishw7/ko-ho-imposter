// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { Home } from './Home'
import { LanguageContext, LanguageSetterContext, type Language } from '../i18n/language'

afterEach(cleanup)

function Harness() {
  const [lang, setLang] = useState<Language>('en')
  return (
    <LanguageContext.Provider value={lang}>
      <LanguageSetterContext.Provider value={setLang}>
        <Home
          categoryCount={35}
          wordCount={890}
          theme="dark"
          sound
          onToggleTheme={() => {}}
          onToggleSound={() => {}}
          onPlay={() => {}}
          onQuickPlay={() => {}}
          onTutorial={() => {}}
          onCustom={() => {}}
          onScores={() => {}}
          onSettings={() => {}}
        />
      </LanguageSetterContext.Provider>
    </LanguageContext.Provider>
  )
}

describe('language switching', () => {
  it('switches the whole home screen live and back', () => {
    render(<Harness />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Imposter')
    expect(screen.getByRole('button', { name: /Start a Game/ })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'नेपाली' }))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('इम्पोस्टर')
    expect(screen.getByRole('button', { name: /खेल सुरु गर्नुहोस्/ })).toBeTruthy()
    expect(screen.getByText('कसरी खेल्ने')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Imposter')
    expect(screen.getByText('How to Play')).toBeTruthy()
  })
})
