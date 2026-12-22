import { useEffect, useState } from 'react'
import type { GameState, TieResolution } from '../engine/types'
import { activeVoterIds, maxPicksForVoter, playerById } from '../engine/game'
import { cx } from '../lib/utils'
import { haptic, playSfx } from '../audio/sfx'
import { ConfirmDialog } from '../components/ui'
import { formatCount, useLanguage } from '../i18n/language'

// ─── Copy ──────────────────────────────────────────────────────────────────

const en = {
  revoteEyebrow: 'Tie-breaker vote',
  votingEyebrow: (n: string) => `Voting · Round ${n}`,
  revoteTitle: 'Revote!',
  voteTitle: 'Who is the imposter?',
  secretPill: '🤫 Secret votes',
  openPill: '🙌 Open votes',
  revoteNotice:
    'It was a tie. This revote only includes the tied players, and each voter gets one pick.',
  privateBallot: 'Private ballot',
  passTo: (name: string) => name,
  ballotIntro: 'Take the device, check nobody is peeking, then open your ballot.',
  openBallot: (name: string) => `I'm ${name} - show my ballot`,
  voterOf: (i: string, n: string) => `Voter ${i} of ${n}`,
  ballot: 'Ballot',
  pickOne: 'Pick 1 suspect. Nobody sees this.',
  pickMany: (n: number) => `Pick up to ${n} suspects. Nobody sees this.`,
  you: 'you',
  lockVote: 'Lock in my vote → Pass device',
  voteDisappears: 'Your pick disappears as soon as you pass the device.',
  openHelp:
    'Discuss out loud. Every time a hand goes up for someone, tap + on their card.',
  votesCounted: (n: string) => `${n} votes counted`,
  lockVotes: 'Lock Votes & See Results',
  removeVote: (name: string) => `Remove a vote for ${name}`,
  addVote: (name: string) => `Add a vote for ${name}`,
  backToClues: 'Back to clues / restart round',
  backTitle: 'Back to the clues?',
  backMsg: 'The votes in this round will be cleared and everyone returns to the clue phase.',
  backConfirm: 'Back to clues',
  voteResults: 'Vote results',
  tieTitle: "It's a tie!",
  spoken: 'The group has spoken',
  resolvedBy: (how: string) => `Resolved by ${how}`,
  host: 'host',
  random: 'random',
  top: 'top',
  votes: (n: string) => `${n} votes`,
  vote: (n: string) => `${n} vote`,
  tieBetween: (names: string) => `🤝 Tie between ${names}`,
  tieExplain: 'No one is eliminated automatically. Pick how to break the tie.',
  revoteBtn: '🔁 Revote among tied',
  hostBtn: '👑 Host decides',
  randomBtn: '🎲 Random tie-break',
  choose: (name: string) => `Choose ${name}`,
  cancel: 'cancel',
  randomTitle: 'Pick a random tied player?',
  randomMsg:
    'The game will visibly roll the dice between the tied players. This only happens because you asked for it.',
  randomConfirm: 'Roll the dice',
  revealAll: "Reveal Everyone's Roles 🎭",
  groupVotedFor: 'The group voted for',
  revealRole: (name: string) => `Reveal ${name}'s role`,
}

type Copy = typeof en

const ne: Copy = {
  revoteEyebrow: 'बराबरीको पुनः मतदान',
  votingEyebrow: (n: string) => `मतदान · राउन्ड ${n}`,
  revoteTitle: 'फेरि मतदान!',
  voteTitle: 'इम्पोस्टर को हो?',
  secretPill: '🤫 गोप्य मत',
  openPill: '🙌 खुला मत',
  revoteNotice:
    'मत बराबर भयो। यो पुनः मतदानमा बराबरीमा परेका खेलाडी मात्र छन्, र प्रत्येक मतदाताले एक मत दिन्छ।',
  privateBallot: 'गोप्य मतपत्र',
  passTo: (name: string) => name,
  ballotIntro: 'उपकरण लिनुहोस्, कसैले नहेरेको पक्का गर्नुहोस्, अनि मतपत्र खोल्नुहोस्।',
  openBallot: (name: string) => `म ${name} हुँ - मेरो मतपत्र देखाउनुहोस्`,
  voterOf: (i: string, n: string) => `मतदाता ${i} / ${n}`,
  ballot: 'मतपत्र',
  pickOne: '१ शंकास्पद छान्नुहोस्। यो कसैले देख्दैन।',
  pickMany: (n: number) => `बढीमा ${n} शंकास्पद छान्नुहोस्। यो कसैले देख्दैन।`,
  you: 'तपाईं',
  lockVote: 'मत लक गरेर अर्कोलाई दिनुहोस्',
  voteDisappears: 'उपकरण दिनेबित्तिकै तपाईंको छनोट हराउँछ।',
  openHelp: 'ठूलो स्वरमा छलफल गर्नुहोस्। कसैको पक्षमा हात उठ्दा उसको कार्डमा + थिच्नुहोस्।',
  votesCounted: (n: string) => `${n} मत गनियो`,
  lockVotes: 'मत लक गरी नतिजा हेर्नुहोस्',
  removeVote: (name: string) => `${name} को एक मत हटाउनुहोस्`,
  addVote: (name: string) => `${name} लाई एक मत थप्नुहोस्`,
  backToClues: 'संकेतमा फर्क / राउन्ड फेरि सुरु',
  backTitle: 'संकेतमा फर्कने?',
  backMsg: 'यो राउन्डका मतहरू मेटिनेछन् र सबै संकेत चरणमा फर्कनेछन्।',
  backConfirm: 'संकेतमा फर्क',
  voteResults: 'मतको नतिजा',
  tieTitle: 'बराबरी भयो!',
  spoken: 'समूहको निर्णय तयार छ',
  resolvedBy: (how: string) => `${how} द्वारा टुङ्गो`,
  host: 'होस्ट',
  random: 'अनियमित',
  top: 'शीर्ष',
  votes: (n: string) => `${n} मत`,
  vote: (n: string) => `${n} मत`,
  tieBetween: (names: string) => `🤝 ${names} बीच बराबरी`,
  tieExplain: 'कसैलाई स्वतः निकालिँदैन। बराबरी कसरी टुङ्गो लगाउने छान्नुहोस्।',
  revoteBtn: '🔁 बराबरी भएकाहरूमा फेरि मतदान',
  hostBtn: '👑 होस्टले निर्णय गर्ने',
  randomBtn: '🎲 अनियमित छनोट',
  choose: (name: string) => `${name} छान्नुहोस्`,
  cancel: 'रद्द',
  randomTitle: 'बराबरीमध्ये अनियमित खेलाडी छान्ने?',
  randomMsg: 'खेलले बराबरीमा परेकाहरूबीच देखिने गरी पासा फाल्नेछ। यो तपाईंले मागेकाले मात्र हुन्छ।',
  randomConfirm: 'पासा फाल्नुहोस्',
  revealAll: 'सबैको भूमिका खोल्नुहोस् 🎭',
  groupVotedFor: 'समूहले मत दियो',
  revealRole: (name: string) => `${name} को भूमिका खोल्नुहोस्`,
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

// ─── Voting ────────────────────────────────────────────────────────────────

export function Voting({
  game,
  onOpenVote,
  onLockOpen,
  onTogglePick,
  onSubmitBallot,
  onResetRound,
}: {
  game: GameState
  onOpenVote: (targetId: string, delta: number) => void
  onLockOpen: () => void
  onTogglePick: (targetId: string) => void
  onSubmitBallot: () => void
  onResetRound: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [ballotReady, setBallotReady] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const isSecret = game.config.votingMode === 'secret'
  const voters = activeVoterIds(game)
  const voterId = voters[game.voting.voterIndex]
  const voter = voterId ? playerById(game, voterId) : undefined
  const maxPicks = maxPicksForVoter(game)
  const picks = game.voting.ballotPicks

  useEffect(() => {
    setBallotReady(false)
  }, [game.voting.voterIndex, game.voting.isRevote, game.round])

  const candidateIds = game.voting.candidates ?? game.turnOrder
  const targets = candidateIds.filter((id) => {
    const p = playerById(game, id)
    return p && !p.eliminated
  })
  const totalVotes = Object.values(game.voting.counts).reduce((a, b) => a + b, 0)

  return (
    <div className="voting-screen">
      <div className="round-banner">
        <div>
          <span className="eyebrow">
            {game.voting.isRevote ? c.revoteEyebrow : c.votingEyebrow(formatCount(game.round, lang))}
          </span>
          <h2>{game.voting.isRevote ? c.revoteTitle : c.voteTitle}</h2>
        </div>
        <span className="category-pill">{isSecret ? c.secretPill : c.openPill}</span>
      </div>

      {game.voting.isRevote && <div className="notice-card">{c.revoteNotice}</div>}

      {isSecret ? (
        !ballotReady ? (
          <div className="ballot-pass">
            <div className="ballot-pass-emoji" aria-hidden>
              🗳️
            </div>
            <span className="eyebrow">{c.privateBallot}</span>
            <h2 className="reveal-name">{voter?.name}</h2>
            <p className="muted">{c.ballotIntro}</p>
            <button
              className="btn btn-primary btn-xl btn-block"
              onClick={() => {
                haptic(10)
                playSfx('tap')
                setBallotReady(true)
              }}
            >
              {c.openBallot(voter?.name ?? '')}
            </button>
            <p className="muted small">
              {c.voterOf(formatCount(game.voting.voterIndex + 1, lang), formatCount(voters.length, lang))}
            </p>
          </div>
        ) : (
          <div className="ballot">
            <div className="ballot-head">
              <span className="eyebrow">{c.ballot}</span>
              <h3>{voter?.name}</h3>
              <p className="muted small">
                {maxPicks === 1 ? c.pickOne : c.pickMany(maxPicks)}
              </p>
            </div>
            <div className="ballot-grid">
              {targets.map((id, index) => {
                const p = playerById(game, id)
                if (!p) return null
                const selected = picks.includes(id)
                const isSelf = id === voterId
                const disabled =
                  (isSelf && !game.config.allowSelfVote) ||
                  (!selected && picks.length >= maxPicks)
                return (
                  <button
                    key={id}
                    className={cx('ballot-option', selected && 'selected')}
                    aria-pressed={selected}
                    disabled={disabled}
                    onClick={() => {
                      haptic(6)
                      playSfx('vote')
                      onTogglePick(id)
                    }}
                  >
                    <span className={`avatar tone-${index % 5}`} aria-hidden>
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="ballot-name">{p.name}</span>
                    {isSelf && <span className="ballot-tag">{c.you}</span>}
                    <span className="ballot-check" aria-hidden>
                      {selected ? '✓' : ''}
                    </span>
                  </button>
                )
              })}
            </div>
            <button
              className="btn btn-primary btn-xl btn-block"
              disabled={picks.length === 0}
              onClick={() => {
                haptic(12)
                playSfx('success')
                onSubmitBallot()
              }}
            >
              {c.lockVote}
            </button>
            <p className="muted small center">{c.voteDisappears}</p>
          </div>
        )
      ) : (
        <>
          <p className="muted vote-help">{c.openHelp}</p>
          <div className="vote-board">
            {targets.map((id, index) => {
              const p = playerById(game, id)
              if (!p) return null
              const count = game.voting.counts[id] ?? 0
              return (
                <div key={id} className={cx('vote-row', count > 0 && 'has-votes')}>
                  <span className={`avatar tone-${index % 5}`} aria-hidden>
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="vote-row-main">
                    <span className="vote-name">{p.name}</span>
                    <div className="vote-bar">
                      <span
                        style={{
                          width: `${Math.min(100, (count / Math.max(1, voters.length)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="vote-count" aria-live="polite">
                    {formatCount(count, lang)}
                  </span>
                  <div className="vote-buttons">
                    <button
                      className="stepper-btn"
                      aria-label={c.removeVote(p.name)}
                      disabled={count === 0}
                      onClick={() => {
                        playSfx('tap')
                        onOpenVote(id, -1)
                      }}
                    >
                      −
                    </button>
                    <button
                      className="stepper-btn"
                      aria-label={c.addVote(p.name)}
                      onClick={() => {
                        haptic(6)
                        playSfx('vote')
                        onOpenVote(id, 1)
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="vote-total">{c.votesCounted(formatCount(totalVotes, lang))}</div>
          <button
            className="btn btn-primary btn-xl btn-block"
            disabled={totalVotes === 0}
            onClick={() => {
              playSfx('success')
              onLockOpen()
            }}
          >
            {c.lockVotes}
          </button>
        </>
      )}

      <div className="discussion-links">
        <button className="link-btn" onClick={() => setConfirmReset(true)}>
          {c.backToClues}
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title={c.backTitle}
        message={c.backMsg}
        confirmLabel={c.backConfirm}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false)
          onResetRound()
        }}
      />
    </div>
  )
}

// ─── Vote results ─────────────────────────────────────────────────────────

export function VoteResults({
  game,
  onResolveTie,
  onEliminate,
  onFinishOneRound,
}: {
  game: GameState
  onResolveTie: (method: TieResolution, hostPick?: string) => void
  onEliminate: (playerId: string) => void
  onFinishOneRound: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [hostPicking, setHostPicking] = useState(false)
  const [confirmRandom, setConfirmRandom] = useState(false)
  const result = game.voteResult
  if (!result) return null

  const entries = Object.entries(result.counts).sort((a, b) => b[1] - a[1])
  const max = Math.max(1, ...Object.values(result.counts))
  const oneRound = game.config.gameMode === 'one-round'
  const singleTieBlocked = oneRound && game.config.picksPerVoter === 'one' && result.tie
  const target = result.topVoted.length === 1 ? playerById(game, result.topVoted[0]) : undefined

  return (
    <div className="vote-results">
      <div className="round-banner">
        <div>
          <span className="eyebrow">{c.voteResults}</span>
          <h2>{result.tie ? c.tieTitle : c.spoken}</h2>
        </div>
        {result.resolvedBy && (
          <span className="category-pill">
            {c.resolvedBy(
              result.resolvedBy === 'host'
                ? c.host
                : result.resolvedBy === 'random'
                  ? c.random
                  : result.resolvedBy,
            )}
          </span>
        )}
      </div>

      <div className="results-board">
        {entries.map(([id, count], index) => {
          const p = playerById(game, id)
          if (!p) return null
          const top = result.topVoted.includes(id) && count > 0
          return (
            <div key={id} className={cx('result-row', top && 'top')}>
              <span className={`avatar tone-${index % 5}`} aria-hidden>
                {p.name.charAt(0).toUpperCase()}
              </span>
              <div className="result-main">
                <span className="result-name">
                  {p.name} {top && <span className="top-flag">{c.top}</span>}
                </span>
                <div className="result-bar">
                  <span style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </div>
              <span className="result-count">
                {count === 1 ? c.vote(formatCount(count, lang)) : c.votes(formatCount(count, lang))}
              </span>
            </div>
          )
        })}
      </div>

      {result.tie ? (
        <div className="tie-card">
          <h3>
            {c.tieBetween(
              result.topVoted.map((id) => playerById(game, id)?.name ?? '').join(' & '),
            )}
          </h3>
          <p className="muted">{c.tieExplain}</p>
          {hostPicking ? (
            <div className="tie-picks">
              {result.topVoted.map((id) => {
                const p = playerById(game, id)
                return p ? (
                  <button
                    key={id}
                    className="btn btn-soft"
                    onClick={() => {
                      setHostPicking(false)
                      onResolveTie('host', id)
                    }}
                  >
                    {c.choose(p.name)}
                  </button>
                ) : null
              })}
              <button className="link-btn" onClick={() => setHostPicking(false)}>
                {c.cancel}
              </button>
            </div>
          ) : (
            <div className="tie-actions">
              <button className="btn btn-primary" onClick={() => onResolveTie('revote')}>
                {c.revoteBtn}
              </button>
              <button className="btn btn-soft" onClick={() => setHostPicking(true)}>
                {c.hostBtn}
              </button>
              <button className="btn btn-ghost" onClick={() => setConfirmRandom(true)}>
                {c.randomBtn}
              </button>
            </div>
          )}
          <ConfirmDialog
            open={confirmRandom}
            title={c.randomTitle}
            message={c.randomMsg}
            confirmLabel={c.randomConfirm}
            onCancel={() => setConfirmRandom(false)}
            onConfirm={() => {
              setConfirmRandom(false)
              onResolveTie('random')
            }}
          />
        </div>
      ) : oneRound ? (
        <button
          className="btn btn-primary btn-xl btn-block"
          disabled={singleTieBlocked}
          onClick={() => {
            playSfx('win')
            onFinishOneRound()
          }}
        >
          {c.revealAll}
        </button>
      ) : (
        target && (
          <div className="eliminate-card">
            <p className="muted">{c.groupVotedFor}</p>
            <h3>{target.name}</h3>
            <button
              className="btn btn-danger btn-xl btn-block"
              onClick={() => {
                haptic([30, 40, 30])
                playSfx('vote')
                onEliminate(target.id)
              }}
            >
              {c.revealRole(target.name)}
            </button>
          </div>
        )
      )}

      {result.tie && oneRound && !singleTieBlocked && (
        <button
          className="btn btn-primary btn-xl btn-block"
          onClick={() => {
            playSfx('win')
            onFinishOneRound()
          }}
        >
          {c.revealAll}
        </button>
      )}
    </div>
  )
}
