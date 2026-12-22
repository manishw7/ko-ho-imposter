// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import type { GameState } from '../engine/types'
import { createGame, flipRevealCard, hideRevealCardAndAdvance } from '../engine/game'
import { BUILT_IN_CATEGORIES } from '../data/categories'
import { createRng } from '../engine/rng'
import { defaultSettings } from '../lib/defaults'
import { Reveal } from './Reveal'

afterEach(cleanup)

function makeGame(role: 'crew' | 'imposter'): GameState {
  const settings = defaultSettings()
  settings.players = Array.from({ length: 5 }, (_, i) => ({
    id: `p${i + 1}`,
    name: `Player ${i + 1}`,
  }))
  settings.imposterCount = 1
  const game = createGame(settings, BUILT_IN_CATEGORIES, {}, createRng(42))
  const target = game.revealOrder[0]
  return {
    ...game,
    secretWord: 'Testword',
    secretWordNe: 'परीक्षण',
    players: game.players.map((p) => (p.id === target ? { ...p, role } : p)),
    hintsByPlayer:
      role === 'imposter'
        ? {
            [target]: {
              playerId: target,
              mode: 'category',
              categoryName: 'Fruits',
              categoryNameNe: 'फलफूल',
            },
          }
        : {},
  }
}

function Harness({ initial }: { initial: GameState }) {
  const [game, setGame] = useState(initial)
  return (
    <Reveal
      game={game}
      onFlip={() => setGame(flipRevealCard)}
      onHide={() => setGame(hideRevealCardAndAdvance)}
      onRestart={() => setGame((g) => ({ ...g, revealIndex: 0, revealFlipped: false }))}
      onStartDiscussion={() => {}}
    />
  )
}

describe('Reveal privacy', () => {
  it('keeps a crew card hidden until tapped and forgets it after passing', () => {
    const { container } = render(<Harness initial={makeGame('crew')} />)
    expect(screen.queryByText('Testword')).toBeNull()
    expect(container.querySelector('.role-content')).toBeNull()

    fireEvent.click(container.querySelector('.flip-card')!)
    expect(screen.getByText('Testword')).toBeTruthy()
    expect(screen.getByText('CREW MEMBER')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Hide & Pass/ }))
    expect(screen.queryByText('Testword')).toBeNull()
    expect(container.querySelector('.role-content')).toBeNull()
    expect(container.querySelectorAll('.role-content')).toHaveLength(0)
  })

  it('never shows the secret word on an imposter card', () => {
    const { container } = render(<Harness initial={makeGame('imposter')} />)
    expect(screen.queryByText('Testword')).toBeNull()

    fireEvent.click(container.querySelector('.flip-card')!)
    expect(screen.getByText('IMPOSTER')).toBeTruthy()
    expect(screen.getByText('Fruits')).toBeTruthy()
    expect(screen.queryByText('Testword')).toBeNull()
  })
})
