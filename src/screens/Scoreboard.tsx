import { useState } from 'react'
import type { Scoreboard as ScoreboardData } from '../engine/types'
import { ConfirmDialog, LanguageToggle, ScreenHeader } from '../components/ui'
import { cx } from '../lib/utils'
import { formatCount, useLanguage } from '../i18n/language'

const en = {
  title: 'Scoreboard',
  subtitle: 'Family tournament standings, saved on this device.',
  reset: 'Reset',
  emptyTitle: 'No scores yet',
  emptyText:
    'Turn on “Track scores” in the game rules and finish a game to start the family tournament.',
  back: 'Back',
  champion: 'Reigning champion',
  championMeta: (points: number, wins: number, games: number) =>
    `${points} points · ${wins} wins · ${games} games`,
  meta: (games: number, wins: number, imposterGames: number, imposterWins: number) =>
    `${games} games · ${wins} wins · ${imposterGames}× imposter · ${imposterWins} imposter wins`,
  pts: 'pts',
  footnote:
    'Crew wins score surviving crew. Imposter wins score the imposter team. A correct final guess adds a bonus. Point values can be changed in Settings.',
  confirmTitle: 'Reset the scoreboard?',
  confirmMsg: 'All points, wins and statistics will be wiped. This cannot be undone.',
  confirmLabel: 'Reset scores',
}

type Copy = typeof en

const ne: Copy = {
  title: 'स्कोरबोर्ड',
  subtitle: 'पारिवारिक प्रतियोगिताको अङ्क, यही उपकरणमा सुरक्षित।',
  reset: 'रिसेट',
  emptyTitle: 'अहिलेसम्म कुनै अङ्क छैन',
  emptyText:
    'खेलका नियममा “अङ्क राख्ने” खोलेर एउटा खेल पूरा गर्नुहोस्, अनि पारिवारिक प्रतियोगिता सुरु हुन्छ।',
  back: 'पछाडि',
  champion: 'हालको विजेता',
  championMeta: (points: number, wins: number, games: number) =>
    `${points} अङ्क · ${wins} जित · ${games} खेल`,
  meta: (games: number, wins: number, imposterGames: number, imposterWins: number) =>
    `${games} खेल · ${wins} जित · ${imposterGames}× इम्पोस्टर · ${imposterWins} इम्पोस्टर जित`,
  pts: 'अङ्क',
  footnote:
    'समूह जित्दा बाँचेका समूह सदस्यले अङ्क पाउँछन्। इम्पोस्टर जित्दा इम्पोस्टर टोलीले अङ्क पाउँछ। सही अन्तिम अनुमानमा बोनस थपिन्छ। अङ्कको मान सेटिङमा बदल्न सकिन्छ।',
  confirmTitle: 'स्कोरबोर्ड रिसेट गर्ने?',
  confirmMsg: 'सबै अङ्क, जित र तथ्याङ्क मेटिनेछन्। यो फिर्ता गर्न सकिँदैन।',
  confirmLabel: 'अङ्क रिसेट',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Scoreboard({
  scoreboard,
  onBack,
  onReset,
}: {
  scoreboard: ScoreboardData
  onBack: () => void
  onReset: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [confirm, setConfirm] = useState(false)
  const entries = Object.values(scoreboard).sort(
    (a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name),
  )
  const champion = entries[0]

  return (
    <div className="screen scoreboard">
      <ScreenHeader
        title={c.title}
        subtitle={c.subtitle}
        onBack={onBack}
        actions={
          <div className="header-tools">
            <LanguageToggle compact />
            <button
              className="chip-btn"
              onClick={() => setConfirm(true)}
              disabled={entries.length === 0}
            >
              {c.reset}
            </button>
          </div>
        }
      />

      {entries.length === 0 ? (
        <div className="empty-card">
          <span className="empty-emoji" aria-hidden>
            🏆
          </span>
          <h3>{c.emptyTitle}</h3>
          <p className="muted">{c.emptyText}</p>
          <button className="btn btn-soft" onClick={onBack}>
            {c.back}
          </button>
        </div>
      ) : (
        <>
          {champion && (
            <div className="champion-card">
              <span className="champion-crown" aria-hidden>
                👑
              </span>
              <div>
                <span className="eyebrow">{c.champion}</span>
                <h2>{champion.name}</h2>
                <p className="muted">
                  {c.championMeta(champion.points, champion.wins, champion.games)}
                </p>
              </div>
            </div>
          )}

          <div className="score-list">
            {entries.map((e, i) => (
              <div className={cx('score-row', i === 0 && 'leader')} key={e.name}>
                <span className="score-rank">{formatCount(i + 1, lang)}</span>
                <div className="score-main">
                  <span className="score-name">{e.name}</span>
                  <span className="score-meta">
                    {c.meta(e.games, e.wins, e.imposterGames, e.imposterWins)}
                  </span>
                </div>
                <span className="score-points">
                  {e.points}
                  <small>{c.pts}</small>
                </span>
              </div>
            ))}
          </div>

          <p className="muted small center">{c.footnote}</p>
        </>
      )}

      <ConfirmDialog
        open={confirm}
        title={c.confirmTitle}
        message={c.confirmMsg}
        confirmLabel={c.confirmLabel}
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onReset()
        }}
      />
    </div>
  )
}
