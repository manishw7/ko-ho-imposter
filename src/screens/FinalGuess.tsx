import { useState } from 'react'
import type { GameState } from '../engine/types'
import { playerById } from '../engine/game'
import { useLanguage } from '../i18n/language'

const en = {
  caught: 'Caught!',
  privateNote: 'Take the device somewhere private - nobody else should see your final guess.',
  letMeGuess: (name: string) => `I'm ${name} - let me guess`,
  oneShot: 'You only get one shot at the secret word.',
  finalChance: 'Final chance',
  caughtTitle: "You've been caught!",
  canGuess: 'Can you still guess the secret word?',
  category: 'Category',
  vagueHint: 'Vague hint',
  yourGuess: 'Your guess',
  placeholder: 'Type the secret word…',
  lock: 'Lock in my guess',
  footnote: "One guess. Case and punctuation don't matter.",
}

type Copy = typeof en

const ne: Copy = {
  caught: 'पक्रियो!',
  privateNote: 'उपकरण एकान्तमा लैजानुहोस् - तपाईंको अन्तिम अनुमान अरू कसैले नदेखोस्।',
  letMeGuess: (name: string) => `म ${name} हुँ - अनुमान गर्न दिनुहोस्`,
  oneShot: 'गोप्य शब्दका लागि तपाईंसँग एक मात्र प्रयास छ।',
  finalChance: 'अन्तिम मौका',
  caughtTitle: 'तपाईं पक्रिनुभयो!',
  canGuess: 'के तपाईं अझै गोप्य शब्द अनुमान गर्न सक्नुहुन्छ?',
  category: 'वर्ग',
  vagueHint: 'अस्पष्ट संकेत',
  yourGuess: 'तपाईंको अनुमान',
  placeholder: 'गोप्य शब्द लेख्नुहोस्…',
  lock: 'मेरो अनुमान लक गर्नुहोस्',
  footnote: 'एक अनुमान। ठूला-साना अक्षर र विरामचिन्हले फरक पार्दैन।',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function FinalGuess({
  game,
  onSubmit,
}: {
  game: GameState
  onSubmit: (guess: string) => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [ready, setReady] = useState(false)
  const [guess, setGuess] = useState('')
  const player = game.pendingGuess ? playerById(game, game.pendingGuess) : undefined
  const hint = player ? game.hintsByPlayer[player.id] : undefined
  if (!player) return null

  if (!ready) {
    return (
      <div className="final-guess">
        <div className="ballot-pass">
          <div className="ballot-pass-emoji" aria-hidden>
            🚨
          </div>
          <span className="eyebrow">{c.caught}</span>
          <h2 className="reveal-name">{player.name}</h2>
          <p className="muted">{c.privateNote}</p>
          <button className="btn btn-primary btn-xl btn-block" onClick={() => setReady(true)}>
            {c.letMeGuess(player.name)}
          </button>
          <p className="muted small">{c.oneShot}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="final-guess">
      <form
        className="guess-card"
        onSubmit={(e) => {
          e.preventDefault()
          if (guess.trim()) onSubmit(guess)
        }}
      >
        <span className="eyebrow">{c.finalChance}</span>
        <h2>{c.caughtTitle}</h2>
        <p className="muted">{c.canGuess}</p>

        {hint && hint.mode !== 'none' && (
          <div className="guess-hints">
            <div className="hint-line">
              <span>{c.category}</span>
              <strong>
                {lang === 'ne'
                  ? (hint.categoryNameNe ?? hint.categoryName)
                  : hint.categoryName}
              </strong>
            </div>
            {hint.mode === 'vague' && (hint.extraHint || hint.extraHintNe) && (
              <div className="hint-line">
                <span>{c.vagueHint}</span>
                <strong>
                  {lang === 'ne' ? (hint.extraHintNe ?? hint.extraHint) : hint.extraHint}
                </strong>
              </div>
            )}
          </div>
        )}

        <label className="field-label" htmlFor="final-guess-input">
          {c.yourGuess}
        </label>
        <input
          id="final-guess-input"
          className="input input-lg"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={c.placeholder}
          autoFocus
        />
        <button className="btn btn-primary btn-xl btn-block" type="submit" disabled={!guess.trim()}>
          {c.lock}
        </button>
        <p className="muted small center">{c.footnote}</p>
      </form>
    </div>
  )
}
