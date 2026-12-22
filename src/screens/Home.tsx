import { formatCount, useLanguage } from '../i18n/language'
import { LanguageToggle } from '../components/ui'

const en = {
  badge: '🎉 Family party game',
  title: 'Imposter',
  tagline1: 'One secret word. A few sneaky imposters.',
  tagline2: 'Can the crew sniff them out?',
  start: 'Start a Game',
  quick: '⚡ Quick Play',
  categories: 'categories',
  words: 'words',
  players: '3–20 players',
  device: '1 device',
  howTo: 'How to Play',
  howToSub: 'Rules, roles and good clue ideas',
  custom: 'Custom Categories',
  customSub: 'Inside jokes, family words, school stuff',
  scores: 'Scoreboard',
  scoresSub: 'Family tournament standings',
  settings: 'Settings',
  settingsSub: 'Theme, sound, scoring and data',
  footnote: 'Pass one phone around. Everyone sees only their own role. 🤫',
  themeLabel: 'Toggle theme',
  soundOn: 'Mute sound',
  soundOff: 'Unmute sound',
  moreNav: 'More',
}

type Copy = typeof en

const ne: Copy = {
  badge: '🎉 पारिवारिक पार्टी खेल',
  title: 'इम्पोस्टर',
  tagline1: 'एउटा गोप्य शब्द। केही चतुर इम्पोस्टर।',
  tagline2: 'के समूहले उनीहरूलाई पहिचान गर्न सक्छ?',
  start: 'खेल सुरु गर्नुहोस्',
  quick: '⚡ छिटो खेल्नुहोस्',
  categories: 'वर्गहरू',
  words: 'शब्दहरू',
  players: '३–२० खेलाडी',
  device: '१ उपकरण',
  howTo: 'कसरी खेल्ने',
  howToSub: 'नियम, भूमिका र राम्रो संकेतका उदाहरण',
  custom: 'आफ्नै वर्गहरू',
  customSub: 'पारिवारिक शब्द, जोक र मनपर्ने कुराहरू',
  scores: 'स्कोरबोर्ड',
  scoresSub: 'पारिवारिक प्रतियोगिताको अङ्क',
  settings: 'सेटिङ',
  settingsSub: 'थिम, आवाज, अङ्क र डाटा',
  footnote: 'एउटै फोन सबैतिर घुमाउनुहोस्। सबैले आफ्नो भूमिका मात्र देख्छन्। 🤫',
  themeLabel: 'थिम बदल्नुहोस्',
  soundOn: 'आवाज बन्द गर्नुहोस्',
  soundOff: 'आवाज खोल्नुहोस्',
  moreNav: 'अन्य',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Home({
  categoryCount,
  wordCount,
  theme,
  sound,
  onToggleTheme,
  onToggleSound,
  onPlay,
  onQuickPlay,
  onTutorial,
  onCustom,
  onScores,
  onSettings,
}: {
  categoryCount: number
  wordCount: number
  theme: 'dark' | 'light'
  sound: boolean
  onToggleTheme: () => void
  onToggleSound: () => void
  onPlay: () => void
  onQuickPlay: () => void
  onTutorial: () => void
  onCustom: () => void
  onScores: () => void
  onSettings: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]

  return (
    <div className="home">
      <div className="home-controls">
        <LanguageToggle />
        <button className="icon-btn" onClick={onToggleTheme} aria-label={c.themeLabel}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button
          className="icon-btn"
          onClick={onToggleSound}
          aria-label={sound ? c.soundOn : c.soundOff}
        >
          {sound ? '🔊' : '🔇'}
        </button>
      </div>
      <section className="hero">
        <div className="hero-glow" aria-hidden />
        <div className="hero-cards" aria-hidden>
          <span className="hero-card hc-1">🕵️</span>
          <span className="hero-card hc-2">🍕</span>
          <span className="hero-card hc-3">🤫</span>
          <span className="hero-card hc-4">🎭</span>
          <span className="hero-card hc-5">🐘</span>
        </div>
        <div className="hero-badge">{c.badge}</div>
        <h1 className="hero-title">
          {c.title}
          <span className="hero-bang">!</span>
        </h1>
        <p className="hero-tagline">
          {c.tagline1}
          <br />
          {c.tagline2}
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary btn-xl" onClick={onPlay}>
            {c.start} <span aria-hidden>→</span>
          </button>
          <button className="btn btn-soft btn-lg" onClick={onQuickPlay}>
            {c.quick}
          </button>
        </div>
        <div className="hero-stats">
          <span>
            <strong>{formatCount(categoryCount, lang)}</strong> {c.categories}
          </span>
          <span className="dot-sep" aria-hidden>
            ·
          </span>
          <span>
            <strong>{formatCount(wordCount, lang)}</strong> {c.words}
          </span>
          <span className="dot-sep" aria-hidden>
            ·
          </span>
          <span>{c.players}</span>
          <span className="dot-sep" aria-hidden>
            ·
          </span>
          <span>{c.device}</span>
        </div>
      </section>

      <nav className="home-grid" aria-label={c.moreNav}>
        <button className="menu-card" onClick={onTutorial}>
          <span className="menu-emoji" aria-hidden>
            📖
          </span>
          <span className="menu-title">{c.howTo}</span>
          <span className="menu-sub">{c.howToSub}</span>
        </button>
        <button className="menu-card" onClick={onCustom}>
          <span className="menu-emoji" aria-hidden>
            ✏️
          </span>
          <span className="menu-title">{c.custom}</span>
          <span className="menu-sub">{c.customSub}</span>
        </button>
        <button className="menu-card" onClick={onScores}>
          <span className="menu-emoji" aria-hidden>
            🏆
          </span>
          <span className="menu-title">{c.scores}</span>
          <span className="menu-sub">{c.scoresSub}</span>
        </button>
        <button className="menu-card" onClick={onSettings}>
          <span className="menu-emoji" aria-hidden>
            ⚙️
          </span>
          <span className="menu-title">{c.settings}</span>
          <span className="menu-sub">{c.settingsSub}</span>
        </button>
      </nav>

      <p className="home-footnote">{c.footnote}</p>
    </div>
  )
}
