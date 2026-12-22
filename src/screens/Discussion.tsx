import { useEffect, useRef, useState } from 'react'
import type { GameState } from '../engine/types'
import { currentPlayerId, getNextPlayer, playerById } from '../engine/game'
import { formatTime } from '../lib/utils'
import { haptic, playSfx } from '../audio/sfx'
import { ConfirmDialog, Modal } from '../components/ui'
import { cx } from '../lib/utils'
import { groupHint } from '../i18n/display'
import { formatCount, useLanguage } from '../i18n/language'

const en = {
  clueRound: (n: string) => `Clue round ${n}`,
  cluesComplete: 'Clues complete!',
  turnOf: (name: string) => `${name}'s turn`,
  playersIn: (n: string) => `${n} players in`,
  orderAria: 'Player order',
  nowClue: 'Now giving a clue',
  instruction: "Say one short clue about the secret word. Don't say the word itself!",
  nextUp: 'Next up:',
  completeBanner: '🎉 Everyone has given their clues. Time to vote!',
  previous: '← Previous',
  next: 'Next player →',
  groupEyebrow: 'Group hint',
  revealGroup: '💡 Reveal the group hint',
  neverReveals: 'It never reveals the secret word.',
  proceed: 'Proceed to Voting',
  reminder: '📖 Quick reminder',
  restart: 'Restart round',
  endGame: 'End game',
  reminderTitle: 'While you give clues',
  reminderRules: [
    'Say one short clue that describes the secret word.',
    'Never say the word, part of it, or spell it.',
    'Too obvious helps imposters. Too vague looks suspicious.',
    'Imposters: listen, blend in, and try to work out the word.',
    'After the clues, vote for the most suspicious player.',
  ],
  gotIt: 'Got it',
  proceedTitle: 'Vote before everyone gave a clue?',
  proceedMsg: 'Not everyone has had a turn in this clue round. You can still go back and finish the clues.',
  proceedConfirm: 'Vote anyway',
  proceedCancel: 'Keep playing',
  resetTitle: 'Restart this round?',
  resetMsg: 'Clues and votes from this round will be cleared. Roles and the secret word stay the same.',
  resetConfirm: 'Restart round',
  endTitle: 'End the game?',
  endMsg: 'No winner will be declared and the secret word will be revealed on the results screen.',
  endConfirm: 'End game',
  timeUp: "Time's up!",
  start: '▶ Start',
  pause: '⏸ Pause',
  resetTimer: '↺ Reset',
  autoNext: 'Auto next',
  autoStarts: 'The timer starts by itself each turn.',
  skip: 'Skip',
  skipped: 'Timer skipped for this turn.',
  bringBack: 'Bring it back',
}

type Copy = typeof en

const ne: Copy = {
  clueRound: (n: string) => `संकेत राउन्ड ${n}`,
  cluesComplete: 'संकेत पूरा भयो!',
  turnOf: (name: string) => `${name} को पालो`,
  playersIn: (n: string) => `${n} खेलाडी`,
  orderAria: 'खेलाडीको क्रम',
  nowClue: 'अहिले संकेत दिँदै',
  instruction: 'गोप्य शब्दबारे एउटा छोटो संकेत दिनुहोस्। शब्द आफैं नभन्नुहोस्!',
  nextUp: 'अर्को:',
  completeBanner: '🎉 सबैले संकेत दिइसके। अब मतदानको समय!',
  previous: '← अघिल्लो',
  next: 'अर्को खेलाडी →',
  groupEyebrow: 'समूह संकेत',
  revealGroup: '💡 समूह संकेत खोल्नुहोस्',
  neverReveals: 'यसले गोप्य शब्द कहिल्यै खोल्दैन।',
  proceed: 'मतदानमा जानुहोस्',
  reminder: '📖 छिटो सम्झना',
  restart: 'राउन्ड फेरि सुरु',
  endGame: 'खेल अन्त्य',
  reminderTitle: 'संकेत दिँदा ध्यान दिनुहोस्',
  reminderRules: [
    'गोप्य शब्द वर्णन गर्ने एउटा छोटो संकेत दिनुहोस्।',
    'शब्द, शब्दको अंश वा हिज्जे कहिल्यै नभन्नुहोस्।',
    'धेरै स्पष्ट भयो भने इम्पोस्टरलाई फाइदा हुन्छ। धेरै अस्पष्ट भयो भने शंका लाग्छ।',
    'इम्पोस्टरहरू: ध्यान दिएर सुन्नुहोस्, घुलमिल हुनुहोस् र शब्द पत्ता लगाउने प्रयास गर्नुहोस्।',
    'संकेतपछि सबैभन्दा शंकास्पद खेलाडीलाई मत दिनुहोस्।',
  ],
  gotIt: 'बुझें',
  proceedTitle: 'सबैले संकेत नदिई मतदान गर्ने?',
  proceedMsg: 'यो राउन्डमा सबैको पालो आइसकेको छैन। तपाईं फर्केर संकेत पूरा गर्न सक्नुहुन्छ।',
  proceedConfirm: 'जे भए पनि मतदान',
  proceedCancel: 'खेल जारी राख्नुहोस्',
  resetTitle: 'यो राउन्ड फेरि सुरु गर्ने?',
  resetMsg: 'यो राउन्डका संकेत र मतहरू मेटिनेछन्। भूमिका र गोप्य शब्द उही रहनेछ।',
  resetConfirm: 'राउन्ड फेरि सुरु',
  endTitle: 'खेल अन्त्य गर्ने?',
  endMsg: 'कुनै विजेता घोषणा हुँदैन र गोप्य शब्द नतिजा स्क्रिनमा खुल्नेछ।',
  endConfirm: 'खेल अन्त्य',
  timeUp: 'समय सकियो!',
  start: '▶ सुरु',
  pause: '⏸ रोक्नुहोस्',
  resetTimer: '↺ रिसेट',
  autoNext: 'स्वतः अर्को',
  autoStarts: 'टाइमर हरेक पालोमा आफैं सुरु हुन्छ।',
  skip: 'छोड्नुहोस्',
  skipped: 'यो पालोको टाइमर छोडियो।',
  bringBack: 'फेरि देखाउनुहोस्',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Discussion({
  game,
  onNext,
  onPrev,
  onProceed,
  onResetRound,
  onEndGame,
}: {
  game: GameState
  onNext: () => void
  onPrev: () => void
  onProceed: () => void
  onResetRound: () => void
  onEndGame: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [confirmProceed, setConfirmProceed] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [publicHintShown, setPublicHintShown] = useState(false)

  const currentId = currentPlayerId(game)
  const current = currentId ? playerById(game, currentId) : undefined
  const nextId = getNextPlayer(game)
  const next = nextId ? playerById(game, nextId) : undefined
  const activeCount = game.players.filter((p) => !p.eliminated).length

  useEffect(() => {
    setPublicHintShown(false)
  }, [game.round])

  function handleNext() {
    haptic(8)
    playSfx('tap')
    onNext()
  }

  function handleProceed() {
    if (!game.cluesComplete) {
      setConfirmProceed(true)
      return
    }
    playSfx('vote')
    onProceed()
  }

  return (
    <div className="discussion">
      <div className="round-banner">
        <div>
          <span className="eyebrow">{c.clueRound(formatCount(game.clueRound, lang))}</span>
          <h2>
            {game.cluesComplete
              ? c.cluesComplete
              : c.turnOf(current?.name ?? (lang === 'ne' ? 'खेलाडी' : 'Someone'))}
          </h2>
        </div>
        <div className="round-banner-right">
          <span className="muted small">{c.playersIn(formatCount(activeCount, lang))}</span>
        </div>
      </div>

      <div className="turn-order" aria-label={c.orderAria}>
        {game.turnOrder.map((id, i) => {
          const p = playerById(game, id)
          if (!p) return null
          return (
            <div
              key={id}
              className={cx('turn-chip', id === currentId && 'current', p.eliminated && 'eliminated')}
              aria-current={id === currentId ? 'step' : undefined}
            >
              <span className="turn-chip-index">
                {p.eliminated ? '✕' : formatCount(i + 1, lang)}
              </span>
              <span className="turn-chip-name">{p.name}</span>
            </div>
          )
        })}
      </div>

      <div className="turn-hero">
        <span className="eyebrow">{c.nowClue}</span>
        <h2 className="turn-name">{current?.name ?? (lang === 'ne' ? 'खेलाडी' : 'Player')}</h2>
        <p className="turn-instruction">{c.instruction}</p>
        {next && (
          <p className="muted small">
            {c.nextUp} <strong>{next.name}</strong>
          </p>
        )}
        {game.cluesComplete && <div className="clue-complete-banner">{c.completeBanner}</div>}
      </div>

      {game.config.timerSeconds > 0 && (
        <TurnTimer
          seconds={game.config.timerSeconds}
          resetKey={`${game.round}-${game.turnIndex}`}
          onNext={handleNext}
          autoAdvance={!game.cluesComplete}
        />
      )}

      <div className="turn-actions">
        <button className="btn btn-ghost" onClick={onPrev} disabled={game.turnHistory.length === 0}>
          {c.previous}
        </button>
        <button className="btn btn-primary" onClick={handleNext}>
          {c.next}
        </button>
      </div>

      {game.config.publicHint && (
        <div className="public-hint-card">
          {publicHintShown ? (
            <>
              <span className="eyebrow">{c.groupEyebrow}</span>
              <p>{groupHint(game.category, lang)}</p>
            </>
          ) : (
            <button className="btn btn-soft btn-block" onClick={() => setPublicHintShown(true)}>
              {c.revealGroup}
            </button>
          )}
          <p className="muted small">{c.neverReveals}</p>
        </div>
      )}

      <div className="discussion-footer">
        <button className="btn btn-primary btn-xl btn-block" onClick={handleProceed}>
          {c.proceed} <span aria-hidden>→</span>
        </button>
        <div className="discussion-links">
          <button className="link-btn" onClick={() => setRulesOpen(true)}>
            {c.reminder}
          </button>
          <span aria-hidden>·</span>
          <button className="link-btn" onClick={() => setConfirmReset(true)}>
            {c.restart}
          </button>
          <span aria-hidden>·</span>
          <button className="link-btn link-danger" onClick={() => setConfirmEnd(true)}>
            {c.endGame}
          </button>
        </div>
      </div>

      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title={c.reminderTitle}
        footer={
          <button className="btn btn-primary" onClick={() => setRulesOpen(false)}>
            {c.gotIt}
          </button>
        }
      >
        <ul className="rules-list">
          {c.reminderRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Modal>

      <ConfirmDialog
        open={confirmProceed}
        title={c.proceedTitle}
        message={c.proceedMsg}
        confirmLabel={c.proceedConfirm}
        cancelLabel={c.proceedCancel}
        onCancel={() => setConfirmProceed(false)}
        onConfirm={() => {
          setConfirmProceed(false)
          onProceed()
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        title={c.resetTitle}
        message={c.resetMsg}
        confirmLabel={c.resetConfirm}
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false)
          onResetRound()
        }}
      />
      <ConfirmDialog
        open={confirmEnd}
        title={c.endTitle}
        message={c.endMsg}
        confirmLabel={c.endConfirm}
        danger
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false)
          onEndGame()
        }}
      />
    </div>
  )
}

function TurnTimer({
  seconds,
  resetKey,
  onNext,
  autoAdvance,
}: {
  seconds: number
  resetKey: string
  onNext: () => void
  autoAdvance: boolean
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(seconds > 0)
  const [skipped, setSkipped] = useState(false)
  const [autoNext, setAutoNext] = useState(true)
  const lastTick = useRef<number | null>(null)
  const firedRef = useRef(false)
  const advanceTimer = useRef<number | null>(null)
  const onNextRef = useRef(onNext)
  onNextRef.current = onNext

  useEffect(() => {
    // A new turn invalidates any pending auto-advance from the previous one.
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
    setRemaining(seconds)
    // The countdown starts by itself for every player, no extra tap needed.
    setRunning(seconds > 0)
    setSkipped(false)
    lastTick.current = null
    firedRef.current = false
  }, [seconds, resetKey])

  useEffect(
    () => () => {
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (!running) return
    if (remaining <= 0) {
      setRunning(false)
      playSfx('error')
      haptic([20, 40, 20])
      if (autoNext && autoAdvance && !firedRef.current) {
        firedRef.current = true
        advanceTimer.current = window.setTimeout(() => onNextRef.current(), 1000)
      }
      return
    }
    const t = window.setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => window.clearTimeout(t)
  }, [running, remaining, autoNext, autoAdvance])

  useEffect(() => {
    if (!running || remaining > 5 || remaining <= 0) return
    if (lastTick.current === remaining) return
    lastTick.current = remaining
    playSfx('tick')
  }, [remaining, running])

  if (skipped) {
    return (
      <div className="timer-skipped">
        <span>{c.skipped}</span>
        <button className="link-btn" onClick={() => setSkipped(false)}>
          {c.bringBack}
        </button>
      </div>
    )
  }

  const pct = seconds > 0 ? remaining / seconds : 0
  const circumference = 2 * Math.PI * 42
  const done = remaining <= 0
  const urgent = remaining <= 10 && remaining > 0

  return (
    <div className={cx('timer-card', urgent && 'urgent', done && 'done')}>
      <div className="timer-ring-wrap" aria-live="polite">
        <svg viewBox="0 0 100 100" className="timer-ring" aria-hidden>
          <circle cx="50" cy="50" r="42" className="timer-track" />
          <circle
            cx="50"
            cy="50"
            r="42"
            className="timer-progress"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct)}
          />
        </svg>
        <span className="timer-time">{done ? c.timeUp : formatTime(remaining)}</span>
      </div>
      <div className="timer-controls">
        <button
          className="btn btn-soft"
          onClick={() => {
            playSfx('tap')
            setRunning((r) => !r)
          }}
          disabled={done}
        >
          {running ? c.pause : c.start}
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            setRunning(false)
            setRemaining(seconds)
            firedRef.current = false
          }}
        >
          {c.resetTimer}
        </button>
        <button
          className={cx('chip-btn', autoNext && 'active')}
          aria-pressed={autoNext}
          onClick={() => setAutoNext((v) => !v)}
        >
          {c.autoNext}
        </button>
        <button className="link-btn" onClick={() => setSkipped(true)}>
          {c.skip}
        </button>
      </div>
      <p className="timer-note">{c.autoStarts}</p>
    </div>
  )
}
