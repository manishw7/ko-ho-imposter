import type { GameState } from '../engine/types'
import { playerById } from '../engine/game'
import { cx } from '../lib/utils'
import { Badge, Confetti, LanguageToggle } from '../components/ui'
import { categoryName } from '../i18n/display'
import { formatCount, useLanguage } from '../i18n/language'

const en = {
  roundEyebrow: (n: string) => `Round ${n} results`,
  crewWins: 'Crew wins! 🎉',
  impostersWin: 'Imposters win! 🕵️',
  roundOver: 'Round over',
  votedOut: (name: string) => `${name} was voted out`,
  imposterBadge: 'IMPOSTER',
  crewBadge: 'CREW MEMBER',
  caughtSneaky: 'A sneaky one, caught!',
  innocent: 'An innocent player - the imposters are grinning.',
  finalGuess: 'Final guess',
  correct: '✅ Correct!',
  notQuite: '❌ Not quite',
  guessRight: 'The imposters steal the win with that guess.',
  guessWrong: 'That imposter used their one guess - and is out.',
  stayHidden: 'The secret word stays hidden until the game ends. Keep going!',
  nextRound: 'Next Round →',
  finalResults: 'See Final Results →',
  crewReason: 'The crew sniffed out every imposter.',
  imposterReason: 'The imposters took over the game.',
  guessReason: (name: string) => `${name} guessed the secret word. The imposters win!`,
  endedEarly: 'The host ended this game early.',
  oneRoundGame: 'One-round game',
  roundsPlayed: (n: string) => `${n} round${n === '1' ? '' : 's'} played`,
  crewWinTitle: 'The Crew Wins!',
  imposterWinTitle: 'The Imposters Win!',
  endedTitle: 'Game Ended',
  secretWordWas: 'The secret word was',
  roundByRound: 'Round by round',
  votedOutShort: (name: string) => `${name} voted out`,
  noElimination: 'No elimination',
  imposter: 'imposter',
  crew: 'crew',
  guessTick: 'guess ✓',
  guessCross: 'guess ✗',
  votedOutTag: 'voted out',
  guessTag: (ok: boolean) => `guess ${ok ? '✓' : '✗'}`,
  noVotes: 'No votes recorded.',
  roundShort: (n: number) => `R${n}`,
  playAgain: '🔁 Play Again',
  newGame: 'New Game',
  changeSettings: 'Change Settings',
  viewScores: '🏆 View Scores',
  home: '🏠 Home',
}

type Copy = typeof en

const ne: Copy = {
  roundEyebrow: (n: string) => `राउन्ड ${n} को नतिजा`,
  crewWins: 'समूह जित्यो! 🎉',
  impostersWin: 'इम्पोस्टरहरू जिते! 🕵️',
  roundOver: 'राउन्ड समाप्त',
  votedOut: (name: string) => `${name} मतदानबाट निकालियो`,
  imposterBadge: 'इम्पोस्टर',
  crewBadge: 'समूह सदस्य',
  caughtSneaky: 'चतुर एउटा पक्रियो!',
  innocent: 'निर्दोष खेलाडी - इम्पोस्टरहरू मुस्कुराइरहेका छन्।',
  finalGuess: 'अन्तिम अनुमान',
  correct: '✅ सही!',
  notQuite: '❌ मिलेन',
  guessRight: 'त्यो अनुमानले इम्पोस्टरहरूले जित लिन्छन्।',
  guessWrong: 'त्यो इम्पोस्टरले आफ्नो एक मात्र अनुमान प्रयोग गर्‍यो - र खेलबाट बाहिरियो।',
  stayHidden: 'गोप्य शब्द खेल सकिएपछि मात्र खुल्नेछ। अगाडि बढ्नुहोस्!',
  nextRound: 'अर्को राउन्ड →',
  finalResults: 'अन्तिम नतिजा हेर्नुहोस् →',
  crewReason: 'समूहले सबै इम्पोस्टर पहिचान गर्‍यो।',
  imposterReason: 'इम्पोस्टरहरूले खेल कब्जा गरे।',
  guessReason: (name: string) => `${name} ले गोप्य शब्द अनुमान गर्‍यो। इम्पोस्टरहरू जिते!`,
  endedEarly: 'होस्टले यो खेल चाँडै अन्त्य गर्नुभयो।',
  oneRoundGame: 'एक राउन्डको खेल',
  roundsPlayed: (n: string) => `${n} राउन्ड खेलियो`,
  crewWinTitle: 'समूह जित्यो!',
  imposterWinTitle: 'इम्पोस्टरहरू जिते!',
  endedTitle: 'खेल समाप्त',
  secretWordWas: 'गोप्य शब्द थियो',
  roundByRound: 'राउन्ड अनुसार',
  votedOutShort: (name: string) => `${name} निकालियो`,
  noElimination: 'कुनै निकासा भएन',
  imposter: 'इम्पोस्टर',
  crew: 'समूह',
  guessTick: 'अनुमान ✓',
  guessCross: 'अनुमान ✗',
  votedOutTag: 'निकालियो',
  guessTag: (ok: boolean) => `अनुमान ${ok ? '✓' : '✗'}`,
  noVotes: 'कुनै मत रेकर्ड भएन।',
  roundShort: (n: number) => `रा${n}`,
  playAgain: '🔁 फेरि खेल्नुहोस्',
  newGame: 'नयाँ खेल',
  changeSettings: 'सेटिङ बदल्नुहोस्',
  viewScores: '🏆 स्कोर हेर्नुहोस्',
  home: '🏠 गृहपृष्ठ',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

// ─── Round results ────────────────────────────────────────────────────────

export function RoundResults({
  game,
  onNextRound,
  onShowFinalResults,
}: {
  game: GameState
  onNextRound: () => void
  onShowFinalResults: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const eliminated = game.lastElimination ? playerById(game, game.lastElimination.playerId) : null
  const role = game.lastElimination?.role
  const guess = game.lastGuess
  const winner = game.winner

  const reason = winner
    ? winner === 'imposters' && guess?.correct
      ? c.guessReason(eliminated?.name ?? '')
      : winner === 'crew'
        ? c.crewReason
        : c.imposterReason
    : ''

  return (
    <div className="round-results">
      {winner && <Confetti count={50} />}
      <div className="round-banner">
        <div>
          <span className="eyebrow">{c.roundEyebrow(formatCount(game.round, lang))}</span>
          <h2>
            {winner === 'crew'
              ? c.crewWins
              : winner === 'imposters'
                ? c.impostersWin
                : c.roundOver}
          </h2>
        </div>
        <span className="category-pill">
          {game.category.emoji} {categoryName(game.category, lang)}
        </span>
      </div>

      {eliminated && role && (
        <div className={cx('elim-card', role === 'imposter' ? 'elim-imposter' : 'elim-crew')}>
          <span className="elim-emoji" aria-hidden>
            {role === 'imposter' ? '🕵️' : '😇'}
          </span>
          <h3>{c.votedOut(eliminated.name)}</h3>
          <Badge tone={role === 'imposter' ? 'imposter' : 'crew'}>
            {role === 'imposter' ? c.imposterBadge : c.crewBadge}
          </Badge>
          <p className="muted">{role === 'imposter' ? c.caughtSneaky : c.innocent}</p>
        </div>
      )}

      {guess && (
        <div className={cx('guess-result', guess.correct ? 'correct' : 'wrong')}>
          <span className="eyebrow">{c.finalGuess}</span>
          <h3>{guess.correct ? c.correct : c.notQuite}</h3>
          <p className="guess-text">“{guess.guess}”</p>
          <p className="muted">{guess.correct ? c.guessRight : c.guessWrong}</p>
        </div>
      )}

      {winner && reason && <div className="winner-note">{reason}</div>}
      {!winner && <p className="muted center">{c.stayHidden}</p>}

      <button
        className="btn btn-primary btn-xl btn-block"
        onClick={winner ? onShowFinalResults : onNextRound}
      >
        {winner ? c.finalResults : c.nextRound}
      </button>
    </div>
  )
}

// ─── Final results ────────────────────────────────────────────────────────

export function GameOver({
  game,
  onPlayAgain,
  onNewGame,
  onChangeSettings,
  onHome,
  onScores,
}: {
  game: GameState
  onPlayAgain: () => void
  onNewGame: () => void
  onChangeSettings: () => void
  onHome: () => void
  onScores: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const winner = game.winner
  const title =
    winner === 'crew'
      ? c.crewWinTitle
      : winner === 'imposters'
        ? c.imposterWinTitle
        : c.endedTitle
  const emoji = winner === 'crew' ? '🎉' : winner === 'imposters' ? '🕵️' : '🫥'
  const reason =
    winner === 'crew'
      ? c.crewReason
      : winner === 'imposters'
        ? game.lastGuess?.correct
          ? c.guessReason(playerById(game, game.lastGuess.playerId)?.name ?? '')
          : c.imposterReason
        : c.endedEarly

  const roundsLabel =
    game.config.gameMode === 'one-round'
      ? c.oneRoundGame
      : c.roundsPlayed(formatCount(game.roundsPlayed || game.round, lang))

  return (
    <div className="gameover">
      {winner && <Confetti />}
      <div className="gameover-top">
        <LanguageToggle />
      </div>
      <div className={cx('gameover-hero', winner ?? 'none')}>
        <div className="gameover-emoji" aria-hidden>
          {emoji}
        </div>
        <span className="eyebrow">{roundsLabel}</span>
        <h1>{title}</h1>
        <p className="muted">{reason}</p>
      </div>

      <div className="word-reveal-card">
        <span className="eyebrow">{c.secretWordWas}</span>
        <div className="word-big">
          {lang === 'ne' ? (game.secretWordNe ?? game.secretWord) : game.secretWord}
        </div>
        {lang === 'ne' && game.secretWordNe && (
          <div className="word-big-sub">{game.secretWord}</div>
        )}
        <span className="category-pill">
          {game.category.emoji} {categoryName(game.category, lang)}
        </span>
      </div>

      <div className="roles-grid">
        {game.turnOrder.map((id) => {
          const p = playerById(game, id)
          if (!p) return null
          return (
            <div key={id} className={cx('role-tile', p.role, p.eliminated && 'out')}>
              <span className="avatar" aria-hidden>
                {p.name.charAt(0).toUpperCase()}
              </span>
              <span className="role-tile-name">{p.name}</span>
              <Badge tone={p.role === 'imposter' ? 'imposter' : 'crew'}>
                {p.role === 'imposter' ? c.imposter : c.crew}
              </Badge>
              <span className="role-tile-tags">
                {p.eliminated && <span className="mini-tag">{c.votedOutTag}</span>}
                {p.finalGuessUsed && (
                  <span className={cx('mini-tag', p.finalGuessCorrect ? 'good' : 'bad')}>
                    {c.guessTag(Boolean(p.finalGuessCorrect))}
                  </span>
                )}
              </span>
            </div>
          )
        })}
      </div>

      {game.history.length > 0 && (
        <div className="history-card">
          <h2>{c.roundByRound}</h2>
          {game.history.map((h, i) => {
            const p = h.eliminatedId ? playerById(game, h.eliminatedId) : null
            const counts = Object.entries(h.voteCounts)
              .filter(([, n]) => n > 0)
              .sort((a, b) => b[1] - a[1])
            return (
              <details className="history-row" key={`${h.round}-${i}`}>
                <summary>
                  <span className="history-round">{c.roundShort(h.round)}</span>
                  <span className="history-main">
                    {p ? c.votedOutShort(p.name) : (h.note ?? c.noElimination)}
                  </span>
                  {h.eliminatedRole && (
                    <Badge tone={h.eliminatedRole === 'imposter' ? 'imposter' : 'crew'}>
                      {h.eliminatedRole === 'imposter' ? c.imposter : c.crew}
                    </Badge>
                  )}
                  {h.finalGuess && (
                    <span className={cx('mini-tag', h.finalGuess.correct ? 'good' : 'bad')}>
                      {c.guessTag(h.finalGuess.correct)}
                    </span>
                  )}
                </summary>
                <div className="history-detail">
                  {counts.length === 0 ? (
                    <span className="muted">{c.noVotes}</span>
                  ) : (
                    counts.map(([id, n]) => (
                      <span className="mini-chip" key={id}>
                        {playerById(game, id)?.name ?? ''} · {formatCount(n, lang)}
                      </span>
                    ))
                  )}
                  {h.note && <p className="muted small">{h.note}</p>}
                </div>
              </details>
            )
          })}
        </div>
      )}

      <div className="gameover-actions">
        <button className="btn btn-primary btn-xl btn-block" onClick={onPlayAgain}>
          {c.playAgain}
        </button>
        <div className="gameover-actions-grid">
          <button className="btn btn-soft" onClick={onNewGame}>
            {c.newGame}
          </button>
          <button className="btn btn-ghost" onClick={onChangeSettings}>
            {c.changeSettings}
          </button>
          <button className="btn btn-ghost" onClick={onScores}>
            {c.viewScores}
          </button>
          <button className="btn btn-ghost" onClick={onHome}>
            {c.home}
          </button>
        </div>
      </div>
    </div>
  )
}
