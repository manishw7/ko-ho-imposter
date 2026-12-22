import { useEffect, useState } from 'react'
import type { Preferences } from '../lib/defaults'
import { ConfirmDialog, ScreenHeader, Segmented, Stepper, Toggle } from '../components/ui'
import { playSfx, setSoundEnabled, startMusic, stopMusic } from '../audio/sfx'
import { useLanguage } from '../i18n/language'

const en = {
  title: 'Settings',
  subtitle: 'Saved automatically on this device.',
  appearance: '🎨 Appearance',
  theme: 'Theme',
  dark: 'Dark',
  light: 'Light',
  language: 'Language',
  languageHint: 'Changes the whole interface, category names and word labels.',
  fullscreen: 'Fullscreen',
  fullscreenDesc: 'Hide the browser chrome for game night.',
  exitFullscreen: 'Exit fullscreen',
  goFullscreen: 'Go fullscreen',
  sound: '🔊 Sound & feel',
  soundFx: 'Sound effects',
  soundFxDesc: 'Card flips, votes, wins - all synthesized, no downloads.',
  music: 'Background music',
  musicDesc: 'A gentle generated ambient loop. Off by default.',
  haptics: 'Haptic feedback',
  hapticsDesc: 'Little vibrations on supported phones.',
  scoring: '🏆 Scoring values',
  scoringNote: 'Used when a game has “Track scores” turned on. Changes apply to future games.',
  crewWin: 'Crew win (surviving crew)',
  imposterWin: 'Imposter win (each imposter)',
  guessBonus: 'Correct final guess bonus',
  data: '🗄️ Data',
  scoreboard: 'Scoreboard',
  scoreboardDesc: 'Points, wins and imposter stats for the family.',
  resetScores: 'Reset scores',
  wordHistory: 'Word history',
  wordHistoryDesc: 'Keeps recent words from repeating. Clearing allows repeats again.',
  clearHistory: 'Clear history',
  resetAll: 'Reset everything',
  resetAllDesc: 'Settings, scores, custom categories and history.',
  resetAllBtn: 'Reset all',
  about: '🕵️ About Imposter!',
  aboutText:
    'A premium party game for one shared device. Everything runs locally - no account, no server, no internet needed once loaded.',
  privacyText:
    'Private role cards live only in memory during a game. Nothing secret is written to storage, and the word never appears in the discussion screen.',
  version: 'Version 1.1 · Made for family game night.',
  scoresTitle: 'Reset the scoreboard?',
  scoresMsg: 'All saved points and statistics will be deleted.',
  scoresConfirm: 'Reset scores',
  historyTitle: 'Clear word history?',
  historyMsg: 'Recently used words may appear again in the next games.',
  historyConfirm: 'Clear history',
  allTitle: 'Reset everything?',
  allMsg:
    'This wipes settings, scores, custom categories and word history from this device. It cannot be undone.',
  allConfirm: 'Reset everything',
}

type Copy = typeof en

const ne: Copy = {
  title: 'सेटिङ',
  subtitle: 'यही उपकरणमा स्वतः सुरक्षित हुन्छ।',
  appearance: '🎨 देखावट',
  theme: 'थिम',
  dark: 'गाढा',
  light: 'उज्यालो',
  language: 'भाषा',
  languageHint: 'पूरै इन्टरफेस, वर्गका नाम र शब्दका लेबल बदलिन्छ।',
  fullscreen: 'फुलस्क्रिन',
  fullscreenDesc: 'खेलको समयमा ब्राउजरको झ्याल लुकाउनुहोस्।',
  exitFullscreen: 'फुलस्क्रिनबाट निस्कनुहोस्',
  goFullscreen: 'फुलस्क्रिन गर्नुहोस्',
  sound: '🔊 आवाज र अनुभव',
  soundFx: 'आवाजका प्रभाव',
  soundFxDesc: 'कार्ड पल्टने, मतदान, जित - सबै यहीँ बनेका, डाउनलोड चाहिँदैन।',
  music: 'पृष्ठभूमि संगीत',
  musicDesc: 'हल्का सिर्जित धुन। सुरुमा बन्द।',
  haptics: 'कम्पन प्रतिक्रिया',
  hapticsDesc: 'समर्थित फोनमा सानो कम्पन।',
  scoring: '🏆 अङ्कका मान',
  scoringNote: 'खेलमा “अङ्क राख्ने” खुला हुँदा प्रयोग हुन्छ। परिवर्तन भावी खेलमा लागू हुन्छ।',
  crewWin: 'समूह जित (बाँचेका समूह सदस्य)',
  imposterWin: 'इम्पोस्टर जित (हरेक इम्पोस्टर)',
  guessBonus: 'सही अन्तिम अनुमानको बोनस',
  data: '🗄️ डाटा',
  scoreboard: 'स्कोरबोर्ड',
  scoreboardDesc: 'परिवारका अङ्क, जित र इम्पोस्टर तथ्याङ्क।',
  resetScores: 'अङ्क रिसेट',
  wordHistory: 'शब्द इतिहास',
  wordHistoryDesc: 'हालैका शब्द दोहोरिनबाट रोक्छ। मेट्दा फेरि दोहोरिन सक्छन्।',
  clearHistory: 'इतिहास मेट्नुहोस्',
  resetAll: 'सबै रिसेट',
  resetAllDesc: 'सेटिङ, अङ्क, कस्टम वर्ग र इतिहास।',
  resetAllBtn: 'सबै रिसेट',
  about: '🕵️ इम्पोस्टरबारे',
  aboutText:
    'एउटै साझा उपकरणका लागि बनेको रमाइलो पार्टी खेल। सबै कुरा यहीँ चल्छ - खाता, सर्भर वा इन्टरनेट चाहिँदैन।',
  privacyText:
    'गोप्य भूमिका कार्ड खेलभरि मेमोरीमा मात्र रहन्छ। गोप्य कुरा स्टोरेजमा लेखिँदैन र शब्द छलफल स्क्रिनमा कहिल्यै देखिँदैन।',
  version: 'संस्करण १.१ · पारिवारिक खेल साँझका लागि।',
  scoresTitle: 'स्कोरबोर्ड रिसेट गर्ने?',
  scoresMsg: 'सबै सुरक्षित अङ्क र तथ्याङ्क मेटिनेछन्।',
  scoresConfirm: 'अङ्क रिसेट',
  historyTitle: 'शब्द इतिहास मेट्ने?',
  historyMsg: 'हालै प्रयोग भएका शब्द अर्को खेलमा फेरि आउन सक्छन्।',
  historyConfirm: 'इतिहास मेट्नुहोस्',
  allTitle: 'सबै रिसेट गर्ने?',
  allMsg: 'यसले यो उपकरणबाट सेटिङ, अङ्क, कस्टम वर्ग र शब्द इतिहास मेट्छ। यो फिर्ता गर्न सकिँदैन।',
  allConfirm: 'सबै रिसेट',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Settings({
  prefs,
  onChange,
  onBack,
  onResetScores,
  onClearHistory,
  onResetEverything,
}: {
  prefs: Preferences
  onChange: (next: Preferences) => void
  onBack: () => void
  onResetScores: () => void
  onClearHistory: () => void
  onResetEverything: () => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [confirmAction, setConfirmAction] = useState<'scores' | 'history' | 'all' | null>(null)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(Boolean(document.fullscreenElement))

  useEffect(() => {
    const handle = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', handle)
    return () => document.removeEventListener('fullscreenchange', handle)
  }, [])

  const patch = (next: Partial<Preferences>) => onChange({ ...prefs, ...next })

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // Not supported or blocked - no harm.
    }
  }

  return (
    <div className="screen settings-screen">
      <ScreenHeader title={c.title} subtitle={c.subtitle} onBack={onBack} />

      <section className="settings-card">
        <h3>{c.appearance}</h3>
        <Segmented
          label={c.theme}
          value={prefs.theme}
          onChange={(v) => patch({ theme: v })}
          options={[
            { value: 'dark', label: c.dark, icon: '🌙' },
            { value: 'light', label: c.light, icon: '☀️' },
          ]}
        />
        <Segmented
          label={c.language}
          hint={c.languageHint}
          value={prefs.language}
          onChange={(v) => patch({ language: v })}
          options={[
            { value: 'en', label: 'English', icon: '🇬🇧' },
            { value: 'ne', label: 'नेपाली', icon: '🇳🇵' },
          ]}
        />
        <div className="settings-row">
          <div>
            <div className="toggle-label">{c.fullscreen}</div>
            <div className="toggle-desc">{c.fullscreenDesc}</div>
          </div>
          <button className="btn btn-soft" onClick={toggleFullscreen}>
            {isFullscreen ? c.exitFullscreen : c.goFullscreen}
          </button>
        </div>
      </section>

      <section className="settings-card">
        <h3>{c.sound}</h3>
        <Toggle
          label={c.soundFx}
          description={c.soundFxDesc}
          checked={prefs.sound}
          onChange={(v) => {
            setSoundEnabled(v)
            patch({ sound: v })
            if (v) playSfx('success')
          }}
        />
        <Toggle
          label={c.music}
          description={c.musicDesc}
          checked={prefs.music}
          onChange={(v) => {
            patch({ music: v })
            if (v) startMusic()
            else stopMusic()
          }}
        />
        <Toggle
          label={c.haptics}
          description={c.hapticsDesc}
          checked={prefs.haptics}
          onChange={(v) => patch({ haptics: v })}
        />
      </section>

      <section className="settings-card">
        <h3>{c.scoring}</h3>
        <p className="muted small">{c.scoringNote}</p>
        <Stepper
          label={c.crewWin}
          value={prefs.scoring.crewWin}
          min={0}
          max={10}
          onChange={(v) => patch({ scoring: { ...prefs.scoring, crewWin: v } })}
        />
        <Stepper
          label={c.imposterWin}
          value={prefs.scoring.imposterWin}
          min={0}
          max={10}
          onChange={(v) => patch({ scoring: { ...prefs.scoring, imposterWin: v } })}
        />
        <Stepper
          label={c.guessBonus}
          value={prefs.scoring.guessBonus}
          min={0}
          max={5}
          onChange={(v) => patch({ scoring: { ...prefs.scoring, guessBonus: v } })}
        />
      </section>

      <section className="settings-card">
        <h3>{c.data}</h3>
        <div className="settings-row">
          <div>
            <div className="toggle-label">{c.scoreboard}</div>
            <div className="toggle-desc">{c.scoreboardDesc}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => setConfirmAction('scores')}>
            {c.resetScores}
          </button>
        </div>
        <div className="settings-row">
          <div>
            <div className="toggle-label">{c.wordHistory}</div>
            <div className="toggle-desc">{c.wordHistoryDesc}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => setConfirmAction('history')}>
            {c.clearHistory}
          </button>
        </div>
        <div className="settings-row danger-row">
          <div>
            <div className="toggle-label">{c.resetAll}</div>
            <div className="toggle-desc">{c.resetAllDesc}</div>
          </div>
          <button className="btn btn-danger" onClick={() => setConfirmAction('all')}>
            {c.resetAllBtn}
          </button>
        </div>
      </section>

      <section className="settings-card about-card">
        <h3>{c.about}</h3>
        <p className="muted small">{c.aboutText}</p>
        <p className="muted small">{c.privacyText}</p>
        <p className="muted small">{c.version}</p>
      </section>

      <ConfirmDialog
        open={confirmAction === 'scores'}
        title={c.scoresTitle}
        message={c.scoresMsg}
        confirmLabel={c.scoresConfirm}
        danger
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null)
          onResetScores()
        }}
      />
      <ConfirmDialog
        open={confirmAction === 'history'}
        title={c.historyTitle}
        message={c.historyMsg}
        confirmLabel={c.historyConfirm}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null)
          onClearHistory()
        }}
      />
      <ConfirmDialog
        open={confirmAction === 'all'}
        title={c.allTitle}
        message={c.allMsg}
        confirmLabel={c.allConfirm}
        danger
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          setConfirmAction(null)
          onResetEverything()
        }}
      />
    </div>
  )
}
