import { useEffect, useRef, useState } from 'react'
import type { GameState } from '../engine/types'
import { playerById, revealPlayer } from '../engine/game'
import { playSfx, haptic } from '../audio/sfx'
import { ConfirmDialog } from '../components/ui'
import { cx } from '../lib/utils'
import { categoryName, wordPrimarySecondary } from '../i18n/display'
import { formatCount, useLanguage } from '../i18n/language'

const en = {
  allSeen: 'All roles seen',
  allSeenSub: 'Everyone has privately checked their card. Put the phone in the middle of the table.',
  startClues: 'Start the Clues',
  handOutAgain: 'Hand out roles again',
  confirmTitle: 'Hand out roles again?',
  confirmMsg: 'Every player will see their card again, in order, with the same roles and word.',
  confirmStart: 'Start over',
  progress: (i: string, n: string) => `${i} of ${n}`,
  passTo: 'Pass the device to',
  tapReveal: 'Tap to reveal',
  yourSecretRole: 'your secret role',
  nobodyLooking: 'Make sure nobody else is looking!',
  crewBadge: 'CREW MEMBER',
  imposterBadge: 'IMPOSTER',
  crewFoot: 'Give a clue that proves you know it - without saying it.',
  noHint: 'No hints for you. Blend in, listen closely, and steal the word.',
  category: 'Category',
  vagueHint: 'Vague hint',
  imposterFoot: "Keep your cool. Nobody knows it's you.",
  hidePass: 'Hide & Pass',
  next: (name: string) => `next: ${name}`,
  lastPlayer: 'last player',
  tapReady: "👆 Tap the card when you're ready",
  privacy: 'Your card disappears the moment you pass it on. The next player starts fresh.',
  wrongLink: 'Something wrong? Start the handout over',
  flipAria: 'Tap to reveal your role',
  flippedAria: 'Your role is revealed',
}

type Copy = typeof en

const ne: Copy = {
  allSeen: 'सबै भूमिका देखिए',
  allSeenSub: 'सबैले आफ्नो कार्ड गोप्य रूपमा हेरिसके। फोन टेबलको बीचमा राख्नुहोस्।',
  startClues: 'संकेत सुरु गर्नुहोस्',
  handOutAgain: 'भूमिका फेरि बाँड्नुहोस्',
  confirmTitle: 'भूमिका फेरि बाँड्ने?',
  confirmMsg: 'हरेक खेलाडीले उही भूमिका र शब्दसहित क्रममा फेरि आफ्नो कार्ड देख्नेछन्।',
  confirmStart: 'फेरि सुरु गर्नुहोस्',
  progress: (i: string, n: string) => `${i} / ${n}`,
  passTo: 'उपकरण यसलाई दिनुहोस्',
  tapReveal: 'हेर्न ट्याप गर्नुहोस्',
  yourSecretRole: 'तपाईंको गोप्य भूमिका',
  nobodyLooking: 'अरू कसैले नहेरेको पक्का गर्नुहोस्!',
  crewBadge: 'समूह सदस्य',
  imposterBadge: 'इम्पोस्टर',
  crewFoot: 'आफूलाई शब्द थाहा छ भनेर देखाउने संकेत दिनुहोस् - तर शब्द नभन्नुहोस्।',
  noHint: 'तपाईंलाई संकेत छैन। घुलमिल हुनुहोस्, ध्यान दिएर सुन्नुहोस् र शब्द चोर्ने प्रयास गर्नुहोस्।',
  category: 'वर्ग',
  vagueHint: 'अस्पष्ट संकेत',
  imposterFoot: 'शान्त रहनुहोस्। कसैलाई तपाईं इम्पोस्टर हुनुहुन्छ भन्ने पत्तो छैन।',
  hidePass: 'लुकाएर अर्कोलाई दिनुहोस्',
  next: (name: string) => `अर्को: ${name}`,
  lastPlayer: 'अन्तिम खेलाडी',
  tapReady: '👆 तयार हुँदा कार्डमा ट्याप गर्नुहोस्',
  privacy: 'दिनेबित्तिकै तपाईंको कार्ड हराउँछ। अर्को खेलाडी नयाँबाट सुरु गर्छ।',
  wrongLink: 'केही गडबड भयो? बाँड्ने काम फेरि सुरु गर्नुहोस्',
  flipAria: 'आफ्नो भूमिका हेर्न ट्याप गर्नुहोस्',
  flippedAria: 'तपाईंको भूमिका खुल्यो',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Reveal({
  game,
  onFlip,
  onHide,
  onRestart,
  onStartDiscussion,
}: {
  game: GameState
  onFlip: () => void
  onHide: () => void
  onRestart: () => void
  onStartDiscussion: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [confirmRestart, setConfirmRestart] = useState(false)
  const revealSound = useRef<number | null>(null)
  const player = revealPlayer(game)
  const done = game.revealIndex >= game.revealOrder.length
  const nextPlayer = done
    ? null
    : (playerById(game, game.revealOrder[game.revealIndex + 1] ?? '') ?? null)

  useEffect(
    () => () => {
      if (revealSound.current !== null) window.clearTimeout(revealSound.current)
    },
    [],
  )

  function handleFlip() {
    if (!player || game.revealFlipped) return
    haptic(12)
    playSfx('flip')
    onFlip()
    revealSound.current = window.setTimeout(() => {
      playSfx(player.role === 'imposter' ? 'imposter' : 'reveal')
    }, 260)
  }

  function handleHide() {
    if (revealSound.current !== null) {
      window.clearTimeout(revealSound.current)
      revealSound.current = null
    }
    haptic(8)
    playSfx('tap')
    onHide()
  }

  if (done) {
    return (
      <div className="reveal-screen reveal-done">
        <div className="done-burst" aria-hidden>
          ✅
        </div>
        <h2>{c.allSeen}</h2>
        <p className="muted">{c.allSeenSub}</p>
        <div className="done-players">
          {game.revealOrder.map((id) => {
            const p = playerById(game, id)
            return p ? (
              <span className="mini-chip" key={id}>
                ✓ {p.name}
              </span>
            ) : null
          })}
        </div>
        <button
          className="btn btn-primary btn-xl btn-block"
          onClick={() => {
            playSfx('success')
            onStartDiscussion()
          }}
        >
          {c.startClues} <span aria-hidden>→</span>
        </button>
        <button className="link-btn" onClick={() => setConfirmRestart(true)}>
          {c.handOutAgain}
        </button>
        <ConfirmDialog
          open={confirmRestart}
          title={c.confirmTitle}
          message={c.confirmMsg}
          confirmLabel={c.confirmStart}
          onCancel={() => setConfirmRestart(false)}
          onConfirm={() => {
            setConfirmRestart(false)
            onRestart()
          }}
        />
      </div>
    )
  }

  if (!player) return null
  const hint = game.hintsByPlayer[player.id]
  const isImposter = player.role === 'imposter'
  const wordDisplay = isImposter
    ? null
    : wordPrimarySecondary(
        { word: game.secretWord, ne: game.secretWordNe ?? undefined },
        lang,
      )

  return (
    <div className="reveal-screen">
      <div className="reveal-progress">
        <div className="reveal-progress-bar">
          <span style={{ width: `${(game.revealIndex / game.revealOrder.length) * 100}%` }} />
        </div>
        <span className="reveal-progress-text">
          {c.progress(
            formatCount(game.revealIndex + 1, lang),
            formatCount(game.revealOrder.length, lang),
          )}
        </span>
      </div>

      <div className="reveal-pass-label">{c.passTo}</div>
      <h2 className="reveal-name">{player.name}</h2>

      <div className="flip-wrap">
        <div
          className={cx('flip-card', game.revealFlipped && 'flipped')}
          role="button"
          tabIndex={game.revealFlipped ? -1 : 0}
          aria-label={game.revealFlipped ? c.flippedAria : c.flipAria}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleFlip()
            }
          }}
        >
          <div className="flip-inner">
            <div className="flip-face flip-front">
              <span className="front-lock" aria-hidden>
                🔒
              </span>
              <span className="front-title">{c.tapReveal}</span>
              <span className="front-sub">{c.yourSecretRole}</span>
              <span className="front-warn">{c.nobodyLooking}</span>
            </div>
            <div className={cx('flip-face flip-back', isImposter ? 'back-imposter' : 'back-crew')}>
              {game.revealFlipped && (
                <div className="role-content">
                  {isImposter ? (
                    <>
                      <span className="role-badge">{c.imposterBadge}</span>
                      <span className="role-emoji" aria-hidden>
                        🕵️
                      </span>
                      {hint?.mode === 'none' || !hint ? (
                        <p className="role-hint">{c.noHint}</p>
                      ) : (
                        <div className="role-hints">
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
                                {lang === 'ne'
                                  ? (hint.extraHintNe ?? hint.extraHint)
                                  : hint.extraHint}
                              </strong>
                            </div>
                          )}
                        </div>
                      )}
                      <p className="role-foot">{c.imposterFoot}</p>
                    </>
                  ) : (
                    <>
                      <span className="role-badge">{c.crewBadge}</span>
                      <span className="role-word">{wordDisplay?.main}</span>
                      {wordDisplay?.sub && <span className="role-word-sub">{wordDisplay.sub}</span>}
                      <span className="role-category">
                        {game.category.emoji} {categoryName(game.category, lang)}
                      </span>
                      <p className="role-foot">{c.crewFoot}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {game.revealFlipped ? (
        <button className="btn btn-primary btn-xl btn-block" onClick={handleHide}>
          {c.hidePass}
          <span className="btn-sub">
            {nextPlayer ? c.next(nextPlayer.name) : c.lastPlayer}
          </span>
        </button>
      ) : (
        <button className="btn btn-soft btn-block" onClick={handleFlip}>
          {c.tapReady}
        </button>
      )}

      <p className="reveal-privacy">{c.privacy}</p>

      <button className="link-btn" onClick={() => setConfirmRestart(true)}>
        {c.wrongLink}
      </button>

      <ConfirmDialog
        open={confirmRestart}
        title={c.confirmTitle}
        message={c.confirmMsg}
        confirmLabel={c.confirmStart}
        onCancel={() => setConfirmRestart(false)}
        onConfirm={() => {
          setConfirmRestart(false)
          onRestart()
        }}
      />
    </div>
  )
}
