import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  Category,
  GameSettings,
  GameState,
  ResolvedConfig,
  Scoreboard as ScoreboardData,
} from './engine/types'
import {
  addOpenVote,
  advanceTurn,
  calculateScores,
  createGame,
  eliminatePlayer,
  endGameEarly,
  finishOneRound,
  flipRevealCard,
  hideRevealCardAndAdvance,
  lockOpenVotes,
  nextRound,
  phaseLabel,
  previousTurn,
  proceedToVoting,
  resetRound,
  resolveTie,
  restartDistribution,
  showFinalResults,
  startDiscussion,
  submitFinalGuess,
  submitSecretBallot,
  toggleBallotPick,
  validateSettings,
} from './engine/game'
import { mergeLibrary } from './engine/library'
import { BUILT_IN_CATEGORIES } from './data/categories'
import { STORAGE_KEYS, usePersistentState } from './storage/persistence'
import { defaultPreferences, defaultSettings, localizeDefaultNames, normalizePreferences, normalizeSettings, type Preferences } from './lib/defaults'
import { ConfirmDialog, GameTopBar, Toast } from './components/ui'
import { LanguageContext, LanguageSetterContext, type Language } from './i18n/language'
import { issueMessage } from './i18n/validation'
import {
  haptic,
  playSfx,
  setHapticsEnabled,
  setSoundEnabled,
  startMusic,
  stopMusic,
} from './audio/sfx'
import { Home } from './screens/Home'
import { Setup, type SetupStep } from './screens/Setup'
import { Reveal } from './screens/Reveal'
import { Discussion } from './screens/Discussion'
import { Voting, VoteResults } from './screens/Voting'
import { FinalGuess } from './screens/FinalGuess'
import { GameOver, RoundResults } from './screens/Results'
import { Scoreboard } from './screens/Scoreboard'
import { CustomCategories } from './screens/CustomCategories'
import { Settings } from './screens/Settings'
import { Tutorial } from './screens/Tutorial'

type View = 'home' | 'setup' | 'game' | 'scoreboard' | 'custom' | 'settings' | 'tutorial'

const PHASE_NE: Record<GameState['phase'], string> = {
  SETUP: 'सेटअप',
  ROLE_DISTRIBUTION: 'गोप्य भूमिका',
  DISCUSSION: 'संकेत र छलफल',
  VOTING: 'मतदान',
  VOTE_RESULTS: 'मतको नतिजा',
  FINAL_GUESS: 'अन्तिम अनुमान',
  ROUND_RESULTS: 'राउन्ड नतिजा',
  GAME_OVER: 'खेल सकियो',
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [storedSettings, setSettings] = usePersistentState<GameSettings>(
    STORAGE_KEYS.settings,
    defaultSettings(),
  )
  const [customCategories, setCustomCategories] = usePersistentState<Category[]>(
    STORAGE_KEYS.customCategories,
    [],
  )
  const [scoreboard, setScoreboard] = usePersistentState<ScoreboardData>(STORAGE_KEYS.scores, {})
  const [storedPrefs, setPrefs] = usePersistentState<Preferences>(
    STORAGE_KEYS.preferences,
    defaultPreferences(),
  )
  const [wordHistory, setWordHistory] = usePersistentState<string[]>(
    STORAGE_KEYS.wordHistory,
    [],
  )
  const [recentCategoryIds, setRecentCategoryIds] = usePersistentState<string[]>(
    STORAGE_KEYS.recentCategories,
    [],
  )

  // Merge with defaults so data saved by older versions keeps working.
  const settings = useMemo(() => normalizeSettings(storedSettings), [storedSettings])
  const prefs = useMemo(() => normalizePreferences(storedPrefs), [storedPrefs])

  const [game, setGame] = useState<GameState | null>(null)
  const [setupStep, setSetupStep] = useState<SetupStep>('players')
  const [customReturn, setCustomReturn] = useState<View>('home')
  const [tutorialReturn, setTutorialReturn] = useState<View>('home')
  const [toast, setToast] = useState<string | null>(null)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [pendingNav, setPendingNav] = useState<(() => void) | null>(null)
  const scoredGameRef = useRef<string | null>(null)

  const library = useMemo(
    () => mergeLibrary(BUILT_IN_CATEGORIES, customCategories),
    [customCategories],
  )
  const totalWords = useMemo(() => library.reduce((n, c) => n + c.words.length, 0), [library])

  const notify = useCallback((message: string) => setToast(message), [])
  const go = useCallback((next: View) => {
    setView(next)
    window.scrollTo(0, 0)
  }, [])
  const setLanguage = useCallback(
    (language: Language) => setPrefs((p) => ({ ...p, language })),
    [setPrefs],
  )

  // Drop selected category ids that no longer exist (e.g. a deleted custom category).
  useEffect(() => {
    setSettings((prev) => {
      const ids = new Set(library.map((c) => c.id))
      const selected = prev.selectedCategoryIds.filter((id) => ids.has(id))
      if (selected.length === prev.selectedCategoryIds.length) return prev
      return { ...prev, selectedCategoryIds: selected }
    })
  }, [library, setSettings])

  // ── Preferences side effects ──────────────────────────────────────────
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
    document.documentElement.lang = prefs.language === 'ne' ? 'ne' : 'en'
    document.title =
      prefs.language === 'ne'
        ? 'इम्पोस्टर! · पारिवारिक पार्टी खेल'
        : 'Imposter! · Family Party Game'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', prefs.theme === 'dark' ? '#0b0a14' : '#f7f5ff')
  }, [prefs.theme, prefs.language])

  // Default names ("Player 1") follow the interface language; custom names never change.
  useEffect(() => {
    setSettings((prev) => {
      const nextPlayers = localizeDefaultNames(prev.players, prefs.language)
      if (nextPlayers === prev.players) return prev
      return { ...prev, players: nextPlayers }
    })
  }, [prefs.language, setSettings])

  useEffect(() => setSoundEnabled(prefs.sound), [prefs.sound])
  useEffect(() => setHapticsEnabled(prefs.haptics), [prefs.haptics])

  useEffect(() => {
    if (!prefs.music) {
      stopMusic()
      return
    }
    const activation = (
      navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }
    ).userActivation
    if (!activation || activation.hasBeenActive) startMusic()
    return () => stopMusic()
  }, [prefs.music])

  // Warn before a refresh closes an active game.
  const gameInProgress = game !== null && game.phase !== 'GAME_OVER'
  useEffect(() => {
    if (!gameInProgress) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [gameInProgress])

  // Toasts disappear on their own.
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3400)
    return () => window.clearTimeout(t)
  }, [toast])

  // Save scores exactly once per finished game.
  useEffect(() => {
    if (!game || game.phase !== 'GAME_OVER' || !game.winner || !game.config.scoring) return
    if (scoredGameRef.current === game.id) return
    scoredGameRef.current = game.id
    setScoreboard((prev) => calculateScores(game, prev, prefs.scoring))
  }, [game, prefs.scoring, setScoreboard])

  // ── Starting and leaving games ────────────────────────────────────────
  const beginGame = useCallback(
    (preview?: ResolvedConfig) => {
      const validation = validateSettings(settings, library)
      if (!validation.valid) {
        const issue = validation.issues[0]
        notify(issue ? issueMessage(issue, prefs.language) : validation.errors[0])
        setSetupStep('players')
        go('setup')
        return
      }
      try {
        const g = createGame(
          settings,
          library,
          { wordHistory, recentCategoryIds },
          Math.random,
          preview,
        )
        setGame(g)
        setWordHistory((prev) =>
          [...prev.filter((w) => w !== g.secretWord.toLowerCase()), g.secretWord.toLowerCase()].slice(
            -300,
          ),
        )
        setRecentCategoryIds((prev) =>
          [g.category.id, ...prev.filter((id) => id !== g.category.id)].slice(0, 8),
        )
        playSfx('success')
        go('game')
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not start the game.')
      }
    },
    [
      settings,
      library,
      wordHistory,
      recentCategoryIds,
      setWordHistory,
      setRecentCategoryIds,
      notify,
      go,
      prefs.language,
    ],
  )

  const requestNav = useCallback(
    (action: () => void) => {
      if (game && game.phase !== 'GAME_OVER') {
        setPendingNav(() => action)
        setConfirmLeave(true)
      } else {
        action()
      }
    },
    [game],
  )

  const goHome = useCallback(() => {
    requestNav(() => {
      setGame(null)
      go('home')
    })
  }, [requestNav, go])

  const updateGame = useCallback((fn: (g: GameState) => GameState) => {
    setGame((g) => (g ? fn(g) : g))
  }, [])

  const playAgain = useCallback(() => {
    if (!game) return
    beginGame({ ...game.config })
  }, [game, beginGame])

  const resetEverything = useCallback(() => {
    setSettings(defaultSettings())
    setCustomCategories([])
    setScoreboard({})
    setPrefs({ ...defaultPreferences(), language: prefs.language })
    setWordHistory([])
    setRecentCategoryIds([])
    setGame(null)
    notify(prefs.language === 'ne' ? 'सबै रिसेट भयो। नयाँ सुरुवात!' : 'Everything reset. Fresh start!')
    go('home')
  }, [
    setSettings,
    setCustomCategories,
    setScoreboard,
    setPrefs,
    setWordHistory,
    setRecentCategoryIds,
    notify,
    go,
    prefs.language,
  ])

  function renderGame() {
    if (!game) return null
    switch (game.phase) {
      case 'ROLE_DISTRIBUTION':
        return (
          <Reveal
            game={game}
            onFlip={() => updateGame(flipRevealCard)}
            onHide={() => updateGame(hideRevealCardAndAdvance)}
            onRestart={() => updateGame(restartDistribution)}
            onStartDiscussion={() => updateGame(startDiscussion)}
          />
        )
      case 'DISCUSSION':
        return (
          <Discussion
            game={game}
            onNext={() => updateGame(advanceTurn)}
            onPrev={() => updateGame(previousTurn)}
            onProceed={() => updateGame(proceedToVoting)}
            onResetRound={() => updateGame(resetRound)}
            onEndGame={() => updateGame(endGameEarly)}
          />
        )
      case 'VOTING':
        return (
          <Voting
            game={game}
            onOpenVote={(targetId, delta) => updateGame((g) => addOpenVote(g, targetId, delta))}
            onLockOpen={() => updateGame(lockOpenVotes)}
            onTogglePick={(targetId) => updateGame((g) => toggleBallotPick(g, targetId))}
            onSubmitBallot={() => updateGame(submitSecretBallot)}
            onResetRound={() => updateGame(resetRound)}
          />
        )
      case 'VOTE_RESULTS':
        return (
          <VoteResults
            game={game}
            onResolveTie={(method, hostPick) =>
              updateGame((g) => resolveTie(g, method, hostPick, Math.random))
            }
            onEliminate={(id) => updateGame((g) => eliminatePlayer(g, id))}
            onFinishOneRound={() => updateGame(finishOneRound)}
          />
        )
      case 'FINAL_GUESS':
        return (
          <FinalGuess
            game={game}
            onSubmit={(guess) => updateGame((g) => submitFinalGuess(g, guess))}
          />
        )
      case 'ROUND_RESULTS':
        return (
          <RoundResults
            game={game}
            onNextRound={() => updateGame((g) => nextRound(g, Math.random))}
            onShowFinalResults={() => updateGame(showFinalResults)}
          />
        )
      case 'GAME_OVER':
        return (
          <GameOver
            game={game}
            onPlayAgain={playAgain}
            onNewGame={() => {
              setGame(null)
              setSetupStep('players')
              go('setup')
            }}
            onChangeSettings={() => {
              setGame(null)
              setSetupStep('rules')
              go('setup')
            }}
            onHome={() => {
              setGame(null)
              go('home')
            }}
            onScores={() => go('scoreboard')}
          />
        )
      default:
        return null
    }
  }

  const content = (
    <div className="app">
      <div className="bg-fx" aria-hidden>
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
      </div>

      <main className="app-main">
        {view === 'home' && (
          <Home
            categoryCount={library.length}
            wordCount={totalWords}
            theme={prefs.theme}
            sound={prefs.sound}
            onToggleTheme={() =>
              setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
            }
            onToggleSound={() => {
              setPrefs((p) => ({ ...p, sound: !p.sound }))
              haptic(8)
            }}
            onPlay={() => {
              setSetupStep('players')
              go('setup')
            }}
            onQuickPlay={() => beginGame()}
            onTutorial={() => {
              setTutorialReturn('home')
              go('tutorial')
            }}
            onCustom={() => {
              setCustomReturn('home')
              go('custom')
            }}
            onScores={() => go('scoreboard')}
            onSettings={() => go('settings')}
          />
        )}

        {view === 'setup' && (
          <Setup
            settings={settings}
            onChange={setSettings}
            library={library}
            customCount={customCategories.length}
            onManageCustom={() => {
              setCustomReturn('setup')
              go('custom')
            }}
            onOpenTutorial={() => {
              setTutorialReturn('setup')
              go('tutorial')
            }}
            onStart={beginGame}
            onBack={() => go('home')}
            step={setupStep}
            onStepChange={setSetupStep}
          />
        )}

        {view === 'game' && game && (
          <div className="game-view">
            {game.phase !== 'GAME_OVER' && (
              <GameTopBar
                phase={prefs.language === 'ne' ? PHASE_NE[game.phase] : phaseLabel(game.phase)}
                round={
                  ['DISCUSSION', 'VOTING', 'VOTE_RESULTS', 'FINAL_GUESS', 'ROUND_RESULTS'].includes(
                    game.phase,
                  )
                    ? game.round
                    : undefined
                }
                onExit={goHome}
                soundOn={prefs.sound}
                onToggleSound={() => setPrefs((p) => ({ ...p, sound: !p.sound }))}
              />
            )}
            {renderGame()}
          </div>
        )}

        {view === 'scoreboard' && (
          <Scoreboard
            scoreboard={scoreboard}
            onBack={() => go(game ? 'game' : 'home')}
            onReset={() => {
              setScoreboard({})
              notify(prefs.language === 'ne' ? 'स्कोरबोर्ड रिसेट भयो।' : 'Scoreboard reset.')
            }}
          />
        )}

        {view === 'custom' && (
          <CustomCategories
            categories={customCategories}
            onChange={setCustomCategories}
            onBack={() => go(customReturn)}
            notify={notify}
          />
        )}

        {view === 'settings' && (
          <Settings
            prefs={prefs}
            onChange={setPrefs}
            onBack={() => go('home')}
            onResetScores={() => {
              setScoreboard({})
              notify(prefs.language === 'ne' ? 'अङ्क रिसेट भए।' : 'Scores reset.')
            }}
            onClearHistory={() => {
              setWordHistory([])
              setRecentCategoryIds([])
              notify(prefs.language === 'ne' ? 'शब्द इतिहास मेटियो।' : 'Word history cleared.')
            }}
            onResetEverything={resetEverything}
          />
        )}

        {view === 'tutorial' && (
          <Tutorial
            onBack={() => go(tutorialReturn)}
            onPlay={() => {
              setSetupStep('players')
              go('setup')
            }}
          />
        )}
      </main>

      <Toast message={toast} />
      <ConfirmDialog
        open={confirmLeave}
        title={prefs.language === 'ne' ? 'यो खेल छाड्ने?' : 'Leave this game?'}
        message={
          prefs.language === 'ne'
            ? 'अहिलेका भूमिका, शब्द र मतहरू हट्नेछन्। तपाईं जहिल्यै नयाँ खेल सुरु गर्न सक्नुहुन्छ।'
            : 'The current roles, word and votes will be discarded. You can start a fresh game any time.'
        }
        confirmLabel={prefs.language === 'ne' ? 'खेल छाड्नुहोस्' : 'Leave game'}
        danger
        onCancel={() => {
          setConfirmLeave(false)
          setPendingNav(null)
        }}
        onConfirm={() => {
          setConfirmLeave(false)
          pendingNav?.()
          setPendingNav(null)
        }}
      />
    </div>
  )

  return (
    <LanguageContext.Provider value={prefs.language}>
      <LanguageSetterContext.Provider value={setLanguage}>{content}</LanguageSetterContext.Provider>
    </LanguageContext.Provider>
  )
}
