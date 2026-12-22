import { useMemo, useState } from 'react'
import type { Category, GameSettings, HintMode, ResolvedConfig } from '../engine/types'
import {
  generateGameConfiguration,
  imposterRange,
  maxImpostersFor,
  randomImposterCount,
  validateSettings,
} from '../engine/game'
import { groupCategories } from '../engine/library'
import { shuffle } from '../engine/rng'
import { cx, uid } from '../lib/utils'
import { Field, LanguageToggle, Modal, Segmented, Toggle } from '../components/ui'
import { categoryName, groupLabel } from '../i18n/display'
import { formatCount, useLanguage } from '../i18n/language'
import { issueMessage } from '../i18n/validation'

export type SetupStep = 'players' | 'categories' | 'rules' | 'review'

const STEP_IDS: SetupStep[] = ['players', 'categories', 'rules', 'review']

const en = {
  newGame: 'New Game',
  newGameSub: 'Set the vibe, then pass the phone.',
  quickRules: 'Quick rules',
  backToHome: 'Back to home',
  stepsAria: 'Setup steps',
  steps: { players: 'Players', categories: 'Categories', rules: 'Rules', review: 'Review' },
  players: {
    title: "Who's playing?",
    sub: "3–20 players. Give everyone a name they'll recognize.",
    placeholder: (n: string) => `Player ${n}`,
    nameAria: (n: string) => `Name of player ${n}`,
    removeAria: (name: string) => `Remove ${name}`,
    add: '+ Add player',
    shuffle: '🔀 Shuffle order',
    tip: 'Tip: the player order is the order of turns. Shuffle it for a little chaos.',
    min: 'Add at least 3 players.',
    max: 'At most 20 players.',
    empty: 'Every player needs a name.',
    duplicate: 'Player names must be unique.',
  },
  categories: {
    title: 'Pick your word world',
    sub: 'Choose categories, or let the game surprise you.',
    modes: {
      selected: {
        title: 'From my picks',
        desc: 'A random category from the ones you select',
      },
      'random-all': {
        title: 'Fully random',
        desc: 'Anything from the entire word library',
      },
      'random-group': {
        title: 'Random group',
        desc: 'Picks a group, then a category inside it',
      },
    },
    selected: 'selected',
    allSelectedNote: (n: string) => `The category will be picked from all ${n} categories.`,
    groupNote: 'A random group and category will be picked at start.',
    noneSelected: 'No categories selected yet.',
    more: (n: string) => `+${n} more`,
    selectAll: 'Select all',
    clear: 'Clear',
    pick8: '🎲 Pick 8',
    surprise: '✨ Surprise me',
    manage: (n: number) => `✏️ Manage your ${n} custom ${n === 1 ? 'category' : 'categories'}`,
    difficulty: 'Word difficulty',
    difficultyHint: 'Easy uses the most familiar words. Mixed mixes everything.',
    easy: 'Easy',
    normal: 'Normal',
    mixed: 'Mixed',
  },
  rules: {
    title: 'House rules',
    sub: 'Everything is optional. Sensible defaults are already set.',
    imposters: '🕵️ Imposters',
    fewer: 'Fewer imposters',
    more: 'More imposters',
    random: '🎲 Random',
    imposterHint: (n: number, max: number, rec: number) =>
      `With ${n} players: up to ${max} imposters, ${rec} recommended.`,
    hints: '🔍 Imposter hints',
    hintModes: { none: 'None', category: 'Category', vague: 'Vague', random: 'Random' },
    hintExplanations: {
      none: 'Imposters only know they are imposters.',
      category: 'Imposters see the category, not the word.',
      vague: 'Imposters see the category, the first letter and the word length.',
      random: 'The game secretly picks between no hint, category and vague hint.',
    },
    groupHint: 'Group hint during discussion',
    groupHintDesc: 'Shows a harmless category hint to everyone before voting.',
    turnOrder: '🎯 Turn order',
    startingPlayer: 'Starting player',
    whoStarts: 'Who starts?',
    choosePlayer: 'Choose a player…',
    playOrder: 'Play order',
    orderNormal: 'Normal',
    orderReverse: 'Reverse',
    orderShuffle: 'Shuffle',
    startModes: {
      random: 'Random player',
      manual: 'Host picks',
      first: 'First in list',
      rotate: 'Rotate each round',
      'random-crew': 'Random non-imposter',
    },
    cluesTitle: '💬 Clues & timer',
    clueRounds: 'Clue rounds',
    clue1: '1 each',
    clue2: '2 each',
    clueUnlimited: 'Unlimited',
    timer: 'Discussion timer',
    timerHint: 'Countdown per turn. Off by default.',
    off: 'Off',
    minutes: (n: number) => `${n}m`,
    secondsShort: (n: number) => `${n}s`,
    sec: 'sec',
    timerAria: 'Custom timer seconds',
    votingTitle: '🗳️ Voting',
    votingStyle: 'Voting style',
    openVotes: 'Open votes',
    secretVotes: 'Secret votes',
    openHint: 'The host tallies raised hands on one screen.',
    secretHint: 'Everyone votes privately, passing the device. Totals reveal at the end.',
    eachPicks: 'Each voter picks',
    pickOne: 'One suspect',
    pickImposters: 'One per imposter',
    pickAny: 'Any number',
    allowSelf: 'Allow voting for yourself',
    allowSelfDesc: 'Off means suspects must be someone else.',
    gameRules: '🏁 Game rules',
    gameMode: 'Game mode',
    elimination: 'Elimination',
    oneRound: 'One round',
    eliminationHint: 'Vote someone out, reveal their role, keep going until a team wins.',
    oneRoundHint: 'One clue round, one vote, reveal everyone, declare a winner.',
    finalGuess: 'Caught imposter gets a final guess',
    finalGuessDesc: 'They get one shot at the secret word before leaving.',
    scoring: 'Track scores across games',
    scoringDesc: 'Adds points and wins to the family scoreboard.',
    avoidRecent: 'Avoid recent categories',
    avoidRecentDesc: 'Skips the last few categories used on this device.',
  },
  review: {
    title: 'Ready to play?',
    sub: 'Double-check the setup, then hand out the roles.',
    almost: 'Almost there',
    lucky: '✨ Lucky preview',
    luckySub: 'The exact category, imposter count and hint below will be used.',
    players: 'Players',
    category: 'Category',
    imposters: 'Imposters',
    hint: 'Hint',
    starts: 'Starts',
    order: 'Order',
    clues: 'Clues',
    voting: 'Voting',
    mode: 'Mode',
    difficulty: 'Difficulty',
    selectedPicked: (n: number) => `${n} selected · one will be picked`,
    randomRange: (max: number) => `Random (1–${max})`,
    perPlayer: (n: number) => `${n} per player`,
    timerSuffix: (s: number) => ` · ${s}s timer`,
    open: 'Open',
    secret: 'Secret',
    pickOneShort: 'one pick',
    pickImpostersShort: 'one pick per imposter',
    pickAnyShort: 'any picks',
    finalGuessSuffix: ' · final guess',
    scoringSuffix: ' · scoring',
    randomize: '🎲 Randomize All',
    quickRules: '📖 Quick rules',
    start: 'Start Game',
    nextNote: 'Next: everyone privately checks their role. No peeking!',
  },
  footer: { back: 'Back', next: (label: string) => `Next: ${label}` },
  quick: {
    title: 'Quick rules',
    gotIt: 'Got it',
    fullGuide: 'Full guide →',
    rules: [
      'Everyone secretly checks their role on the shared device.',
      'The crew knows the secret word. Imposters get a hint (or not).',
      'Take turns giving one short clue about the word. Never say it.',
      'Discuss, then vote for the most suspicious player.',
      'The crew wins by removing every imposter. Imposters win at parity or with a final guess.',
    ],
  },
}

type Copy = typeof en

const ne: Copy = {
  newGame: 'नयाँ खेल',
  newGameSub: 'माहोल बनाउनुहोस्, अनि फोन घुमाउनुहोस्।',
  quickRules: 'छिटो नियम',
  backToHome: 'गृहपृष्ठमा फर्कनुहोस्',
  stepsAria: 'सेटअप चरणहरू',
  steps: { players: 'खेलाडी', categories: 'वर्गहरू', rules: 'नियम', review: 'समीक्षा' },
  players: {
    title: 'को खेल्दैछ?',
    sub: '३–२० जना खेलाडी। सबैलाई चिन्ने नाम दिनुहोस्।',
    placeholder: (n: string) => `खेलाडी ${n}`,
    nameAria: (n: string) => `खेलाडी ${n} को नाम`,
    removeAria: (name: string) => `${name} हटाउनुहोस्`,
    add: '+ खेलाडी थप्नुहोस्',
    shuffle: '🔀 क्रम मिसाउनुहोस्',
    tip: 'सुझाव: खेलाडीको क्रम अनुसार पालो आउँछ। अलिकति रमाइलोका लागि मिसाउनुहोस्।',
    min: 'कम्तीमा ३ जना खेलाडी थप्नुहोस्।',
    max: 'बढीमा २० जना खेलाडी।',
    empty: 'हरेक खेलाडीको नाम आवश्यक छ।',
    duplicate: 'खेलाडीका नाम फरक-फरक हुनुपर्छ।',
  },
  categories: {
    title: 'तपाईंको शब्द-संसार छान्नुहोस्',
    sub: 'वर्गहरू छान्नुहोस्, वा खेललाई आश्चर्य गर्न दिनुहोस्।',
    modes: {
      selected: {
        title: 'मेरा छनोटबाट',
        desc: 'तपाईंले छानेका वर्गमध्ये एउटा अनियमित वर्ग',
      },
      'random-all': {
        title: 'पूर्ण अनियमित',
        desc: 'सम्पूर्ण शब्द संग्रहबाट जे पनि',
      },
      'random-group': {
        title: 'अनियमित समूह',
        desc: 'एउटा समूह छान्छ, त्यसभित्रको वर्ग छान्छ',
      },
    },
    selected: 'छानिएका',
    allSelectedNote: (n: string) => `सबै ${n} वर्गमध्येबाट शब्द छानिनेछ।`,
    groupNote: 'सुरुमा अनियमित समूह र वर्ग छानिनेछ।',
    noneSelected: 'अहिलेसम्म कुनै वर्ग छानिएको छैन।',
    more: (n: string) => `+${n} थप`,
    selectAll: 'सबै छान्नुहोस्',
    clear: 'हटाउनुहोस्',
    pick8: '🎲 ८ वटा छान्नुहोस्',
    surprise: '✨ आश्चर्य गर्नुहोस्',
    manage: (n: number) => `✏️ आफ्ना ${n} कस्टम वर्ग व्यवस्थापन गर्नुहोस्`,
    difficulty: 'शब्दको कठिनाई',
    difficultyHint: 'सजिलोमा सबैभन्दा परिचित शब्दहरू आउँछन्। मिश्रितमा सबै मिसिन्छ।',
    easy: 'सजिलो',
    normal: 'सामान्य',
    mixed: 'मिश्रित',
  },
  rules: {
    title: 'घरका नियम',
    sub: 'सबै विकल्प स्वैच्छिक हुन्। राम्रा पूर्वनिर्धारित मानहरू पहिले नै सेट छन्।',
    imposters: '🕵️ इम्पोस्टरहरू',
    fewer: 'इम्पोस्टर घटाउनुहोस्',
    more: 'इम्पोस्टर बढाउनुहोस्',
    random: '🎲 अनियमित',
    imposterHint: (n: number, max: number, rec: number) =>
      `${n} खेलाडी हुँदा: बढीमा ${max} जना इम्पोस्टर, ${rec} जना सिफारिस।`,
    hints: '🔍 इम्पोस्टरका संकेत',
    hintModes: { none: 'कुनै छैन', category: 'वर्ग', vague: 'अस्पष्ट', random: 'अनियमित' },
    hintExplanations: {
      none: 'इम्पोस्टरलाई आफू इम्पोस्टर भएको मात्र थाहा हुन्छ।',
      category: 'इम्पोस्टरले वर्ग देख्छ, शब्द देख्दैन।',
      vague: 'इम्पोस्टरले वर्ग, पहिलो अक्षर र शब्दको लम्बाइ देख्छ।',
      random: 'खेलले कुनै संकेत, वर्ग वा अस्पष्ट संकेतमध्ये गोप्य रूपमा एक छान्छ।',
    },
    groupHint: 'छलफलमा समूहलाई संकेत',
    groupHintDesc: 'मतदानअघि सबैलाई हानिरहित वर्ग-संकेत देखाउँछ।',
    turnOrder: '🎯 पालोको क्रम',
    startingPlayer: 'पहिलो खेलाडी',
    whoStarts: 'को सुरु गर्छ?',
    choosePlayer: 'खेलाडी छान्नुहोस्…',
    playOrder: 'खेल्ने क्रम',
    orderNormal: 'सामान्य',
    orderReverse: 'उल्टो',
    orderShuffle: 'मिसाउने',
    startModes: {
      random: 'अनियमित खेलाडी',
      manual: 'होस्टले छान्ने',
      first: 'सूचीको पहिलो',
      rotate: 'प्रत्येक राउन्डमा घुमाउने',
      'random-crew': 'अनियमित गैर-इम्पोस्टर',
    },
    cluesTitle: '💬 संकेत र टाइमर',
    clueRounds: 'संकेत राउन्ड',
    clue1: 'प्रत्येकलाई १',
    clue2: 'प्रत्येकलाई २',
    clueUnlimited: 'असीमित',
    timer: 'छलफल टाइमर',
    timerHint: 'प्रत्येक पालोमा उल्टो गणना। सुरुमा बन्द।',
    off: 'बन्द',
    minutes: (n: number) => `${n} मिनेट`,
    secondsShort: (n: number) => `${n} से.`,
    sec: 'सेकेन्ड',
    timerAria: 'टाइमरको सेकेन्ड',
    votingTitle: '🗳️ मतदान',
    votingStyle: 'मतदानको तरिका',
    openVotes: 'खुला मत',
    secretVotes: 'गोप्य मत',
    openHint: 'होस्टले एउटै स्क्रिनमा उठेका हात गन्छ।',
    secretHint: 'सबैले उपकरण घुमाउँदै गोप्य मत दिन्छन्। अन्त्यमा जम्मा नतिजा खुल्छ।',
    eachPicks: 'प्रत्येक मतदाताले छान्ने',
    pickOne: 'एक शंकास्पद',
    pickImposters: 'प्रत्येक इम्पोस्टरको एक',
    pickAny: 'जति पनि',
    allowSelf: 'आफूलाई पनि मत दिन पाइने',
    allowSelfDesc: 'बन्द हुँदा अरूलाई मात्र मत दिनुपर्छ।',
    gameRules: '🏁 खेलका नियम',
    gameMode: 'खेलको मोड',
    elimination: 'निकाला',
    oneRound: 'एक राउन्ड',
    eliminationHint: 'कसैलाई मतदानबाट निकाल्नुहोस्, भूमिका खोल्नुहोस्, कुनै टोली जित्नेसम्म जारी राख्नुहोस्।',
    oneRoundHint: 'एक संकेत राउन्ड, एक मतदान, सबैको भूमिका खोलेर विजेता घोषणा।',
    finalGuess: 'पक्रिएको इम्पोस्टरले अन्तिम अनुमान गर्न पाउने',
    finalGuessDesc: 'जानुअघि गोप्य शब्दमा उसको एक मात्र प्रयास।',
    scoring: 'खेलहरूमा अङ्क राख्ने',
    scoringDesc: 'पारिवारिक स्कोरबोर्डमा अङ्क र जित थप्छ।',
    avoidRecent: 'हालैका वर्ग नदोहोर्याउने',
    avoidRecentDesc: 'यो उपकरणमा हालै प्रयोग भएका वर्गहरू छाड्छ।',
  },
  review: {
    title: 'खेल्न तयार?',
    sub: 'सेटअप एकपटक जाँच्नुहोस्, अनि भूमिका बाँड्नुहोस्।',
    almost: 'अझ अलिकति बाँकी',
    lucky: '✨ भाग्यको पूर्वावलोकन',
    luckySub: 'तलको वर्ग, इम्पोस्टर संख्या र संकेत नै प्रयोग हुनेछ।',
    players: 'खेलाडी',
    category: 'वर्ग',
    imposters: 'इम्पोस्टर',
    hint: 'संकेत',
    starts: 'सुरु',
    order: 'क्रम',
    clues: 'संकेत',
    voting: 'मतदान',
    mode: 'मोड',
    difficulty: 'कठिनाई',
    selectedPicked: (n: number) => `${n} छानिएको · एउटा छानिनेछ`,
    randomRange: (max: number) => `अनियमित (१–${max})`,
    perPlayer: (n: number) => `प्रत्येकलाई ${n}`,
    timerSuffix: (s: number) => ` · ${s} सेकेन्ड टाइमर`,
    open: 'खुला',
    secret: 'गोप्य',
    pickOneShort: 'एक मत',
    pickImpostersShort: 'प्रत्येक इम्पोस्टरको एक',
    pickAnyShort: 'जति पनि',
    finalGuessSuffix: ' · अन्तिम अनुमान',
    scoringSuffix: ' · अङ्क',
    randomize: '🎲 सबै अनियमित बनाउनुहोस्',
    quickRules: '📖 छिटो नियम',
    start: 'खेल सुरु गर्नुहोस्',
    nextNote: 'अब सबैले आफ्नो भूमिका गोप्य रूपमा हेर्नेछन्। कसैले नछल्नुहोस्!',
  },
  footer: { back: 'पछाडि', next: (label: string) => `अर्को: ${label}` },
  quick: {
    title: 'छिटो नियम',
    gotIt: 'बुझें',
    fullGuide: 'पूरा गाइड →',
    rules: [
      'सबैले एउटै उपकरणमा आफ्नो भूमिका गोप्य रूपमा हेर्छन्।',
      'समूहले गोप्य शब्द जान्छ। इम्पोस्टरलाई संकेत मिल्छ (वा मिल्दैन)।',
      'पालैपालो शब्दबारे एउटा छोटो संकेत दिनुहोस्। शब्द कहिल्यै नभन्नुहोस्।',
      'छलफल गरेर सबैभन्दा शंकास्पद खेलाडीलाई मत दिनुहोस्।',
      'सबै इम्पोस्टर निकालिए समूह जित्छ। बराबरी वा अन्तिम अनुमानमा इम्पोस्टर जित्छ।',
    ],
  },
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Setup({
  settings,
  onChange,
  library,
  customCount,
  onManageCustom,
  onOpenTutorial,
  onStart,
  onBack,
  step,
  onStepChange,
}: {
  settings: GameSettings
  onChange: (next: GameSettings) => void
  library: Category[]
  customCount: number
  onManageCustom: () => void
  onOpenTutorial: () => void
  onStart: (preview?: ResolvedConfig) => void
  onBack: () => void
  step: SetupStep
  onStepChange: (step: SetupStep) => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [preview, setPreview] = useState<ResolvedConfig | null>(null)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set())

  const grouped = useMemo(() => groupCategories(library), [library])
  const validation = useMemo(() => validateSettings(settings, library), [settings, library])
  const selectedIds = new Set(settings.selectedCategoryIds)
  const selectedCategories = library.filter((c) => selectedIds.has(c.id))
  const { max, recommended } = imposterRange(settings.players.length)

  const playerNameIssues = (() => {
    const names = settings.players.map((p) => p.name.trim().toLowerCase())
    const issues: string[] = []
    if (settings.players.length < 3) issues.push(c.players.min)
    if (settings.players.length > 20) issues.push(c.players.max)
    if (names.some((n) => !n)) issues.push(c.players.empty)
    if (new Set(names).size !== names.length) issues.push(c.players.duplicate)
    return issues
  })()

  function update(patch: Partial<GameSettings>) {
    setPreview(null)
    onChange({ ...settings, ...patch })
  }

  function updatePlayers(players: GameSettings['players']) {
    const nextMax = maxImpostersFor(players.length)
    const imposterCount =
      settings.imposterCount === 'random'
        ? ('random' as const)
        : Math.min(Math.max(1, settings.imposterCount), nextMax)
    setPreview(null)
    onChange({
      ...settings,
      players,
      imposterCount,
      startingPlayerId: players.some((p) => p.id === settings.startingPlayerId)
        ? settings.startingPlayerId
        : null,
    })
  }

  function addPlayer() {
    if (settings.players.length >= 20) return
    const prefix = lang === 'ne' ? 'खेलाडी' : 'Player'
    let n = settings.players.length + 1
    const used = new Set(settings.players.map((p) => p.name.trim().toLowerCase()))
    while (used.has(`${prefix} ${n}`.toLowerCase())) n++
    updatePlayers([...settings.players, { id: uid('player'), name: `${prefix} ${n}` }])
  }

  function removePlayer(id: string) {
    if (settings.players.length <= 3) return
    updatePlayers(settings.players.filter((p) => p.id !== id))
  }

  function renamePlayer(id: string, name: string) {
    updatePlayers(settings.players.map((p) => (p.id === id ? { ...p, name } : p)))
  }

  function shufflePlayers() {
    updatePlayers(shuffle(settings.players, Math.random))
  }

  function toggleCategory(id: string) {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    update({ selectedCategoryIds: Array.from(next) })
  }

  function toggleGroup(groupName: string) {
    const ids = grouped.find((g) => g.name === groupName)?.categories.map((c) => c.id) ?? []
    const allSelected = ids.every((id) => selectedIds.has(id))
    const next = new Set(selectedIds)
    for (const id of ids) {
      if (allSelected) next.delete(id)
      else next.add(id)
    }
    update({ selectedCategoryIds: Array.from(next) })
  }

  function toggleGroupOpen(name: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  function selectRandomCategories() {
    const n = Math.min(8, library.length)
    const ids = shuffle(library.map((c) => c.id), Math.random).slice(0, n)
    update({ selectedCategoryIds: ids })
  }

  function surpriseMe() {
    const next: GameSettings = {
      ...settings,
      categoryMode: 'random-all',
      difficulty: (['easy', 'normal', 'mixed'] as const)[Math.floor(Math.random() * 3)],
    }
    onChange(next)
    setPreview(generateGameConfiguration(next, library, {}, Math.random))
    onStepChange('review')
  }

  function randomizeAll() {
    const next: GameSettings = {
      ...settings,
      imposterCount: randomImposterCount(settings.players.length, Math.random),
      startingMode: 'random',
      startingPlayerId: null,
      playOrder: 'random',
    }
    onChange(next)
    setPreview(generateGameConfiguration(next, library, {}, Math.random))
  }

  function hintLabel(mode: HintMode): string {
    return c.rules.hintModes[mode]
  }

  function difficultyLabel(d: GameSettings['difficulty']): string {
    return d === 'easy' ? c.categories.easy : d === 'normal' ? c.categories.normal : c.categories.mixed
  }

  const stepIndex = STEP_IDS.indexOf(step)
  const goNext = () => {
    if (step === 'players' && playerNameIssues.length > 0) return
    if (stepIndex < STEP_IDS.length - 1) onStepChange(STEP_IDS[stepIndex + 1])
  }
  const goBack = () => {
    if (stepIndex === 0) onBack()
    else onStepChange(STEP_IDS[stepIndex - 1])
  }

  const manualStartName = settings.players.find((p) => p.id === settings.startingPlayerId)?.name
  const nextStep = STEP_IDS[stepIndex + 1] ?? 'review'
  const startModes = ['random', 'manual', 'first', 'rotate', 'random-crew'] as const

  return (
    <div className="setup">
      <div className="setup-head">
        <button className="icon-btn" onClick={onBack} aria-label={c.backToHome}>
          ←
        </button>
        <div className="setup-title">
          <h2>{c.newGame}</h2>
          <p>{c.newGameSub}</p>
        </div>
        <div className="setup-head-tools">
          <LanguageToggle compact />
          <button className="chip-btn" onClick={() => setRulesOpen(true)}>
            {c.quickRules}
          </button>
        </div>
      </div>

      <div className="setup-steps" role="tablist" aria-label={c.stepsAria}>
        {STEP_IDS.map((id, i) => (
          <button
            key={id}
            role="tab"
            aria-selected={step === id}
            className={cx('setup-step', step === id && 'active', i < stepIndex && 'done')}
            onClick={() => onStepChange(id)}
          >
            <span className="setup-step-dot">{i < stepIndex ? '✓' : i + 1}</span>
            <span className="setup-step-label">{c.steps[id]}</span>
          </button>
        ))}
      </div>

      <div className="setup-body">
        {step === 'players' && (
          <div className="setup-panel">
            <div className="panel-intro">
              <h3>{c.players.title}</h3>
              <p>{c.players.sub}</p>
            </div>

            <div className="player-list">
              {settings.players.map((p, i) => (
                <div className="player-row" key={p.id}>
                  <span className={cx('avatar', `tone-${i % 5}`)} aria-hidden>
                    {p.name.trim().charAt(0).toUpperCase() || '?'}
                  </span>
                  <input
                    className="input player-input"
                    value={p.name}
                    maxLength={24}
                    placeholder={c.players.placeholder(formatCount(i + 1, lang))}
                    aria-label={c.players.nameAria(formatCount(i + 1, lang))}
                    onChange={(e) => renamePlayer(p.id, e.target.value)}
                  />
                  <button
                    className="icon-btn"
                    onClick={() => removePlayer(p.id)}
                    disabled={settings.players.length <= 3}
                    aria-label={c.players.removeAria(
                      p.name || c.players.placeholder(formatCount(i + 1, lang)),
                    )}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {playerNameIssues.length > 0 && (
              <ul className="inline-errors">
                {playerNameIssues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            )}

            <div className="player-actions">
              <button
                className="btn btn-soft"
                onClick={addPlayer}
                disabled={settings.players.length >= 20}
              >
                {c.players.add}
              </button>
              <button className="btn btn-ghost" onClick={shufflePlayers}>
                {c.players.shuffle}
              </button>
            </div>

            <div className="tip-card">
              <span aria-hidden>💡</span>
              <p>{c.players.tip}</p>
            </div>
          </div>
        )}

        {step === 'categories' && (
          <div className="setup-panel">
            <div className="panel-intro">
              <h3>{c.categories.title}</h3>
              <p>{c.categories.sub}</p>
            </div>

            <div className="mode-cards">
              {(
                [
                  { value: 'selected', icon: '🎯' },
                  { value: 'random-all', icon: '🌍' },
                  { value: 'random-group', icon: '🎲' },
                ] as const
              ).map((m) => (
                <button
                  key={m.value}
                  className={cx('mode-card', settings.categoryMode === m.value && 'active')}
                  aria-pressed={settings.categoryMode === m.value}
                  onClick={() => update({ categoryMode: m.value })}
                >
                  <span className="mode-icon" aria-hidden>
                    {m.icon}
                  </span>
                  <span className="mode-title">{c.categories.modes[m.value].title}</span>
                  <span className="mode-desc">{c.categories.modes[m.value].desc}</span>
                </button>
              ))}
            </div>

            <div className="category-toolbar">
              <span className="selection-count">
                <strong>{formatCount(selectedCategories.length, lang)}</strong>{' '}
                {c.categories.selected}
              </span>
              <div className="toolbar-buttons">
                <button
                  className="chip-btn"
                  onClick={() => update({ selectedCategoryIds: library.map((c) => c.id) })}
                >
                  {c.categories.selectAll}
                </button>
                <button className="chip-btn" onClick={() => update({ selectedCategoryIds: [] })}>
                  {c.categories.clear}
                </button>
                <button className="chip-btn" onClick={selectRandomCategories}>
                  {c.categories.pick8}
                </button>
                <button className="chip-btn chip-btn-accent" onClick={surpriseMe}>
                  {c.categories.surprise}
                </button>
              </div>
            </div>

            <div className="selected-preview" aria-live="polite">
              {settings.categoryMode !== 'selected' ? (
                <span className="muted">
                  {settings.categoryMode === 'random-all'
                    ? c.categories.allSelectedNote(formatCount(library.length, lang))
                    : c.categories.groupNote}
                </span>
              ) : selectedCategories.length === 0 ? (
                <span className="muted">{c.categories.noneSelected}</span>
              ) : (
                <>
                  {selectedCategories.slice(0, 8).map((cat) => (
                    <span className="mini-chip" key={cat.id}>
                      {cat.emoji} {categoryName(cat, lang)}
                    </span>
                  ))}
                  {selectedCategories.length > 8 && (
                    <span className="mini-chip">
                      {c.categories.more(formatCount(selectedCategories.length - 8, lang))}
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="category-groups">
              {grouped.map((group) => {
                const open = openGroups.has(group.name)
                const ids = group.categories.map((cat) => cat.id)
                const selectedInGroup = ids.filter((id) => selectedIds.has(id)).length
                return (
                  <div className="group" key={group.name}>
                    <div className="group-head">
                      <button
                        className="group-toggle"
                        onClick={() => toggleGroupOpen(group.name)}
                        aria-expanded={open}
                      >
                        <span className="group-chevron" aria-hidden>
                          {open ? '▾' : '▸'}
                        </span>
                        <span className="group-name">{groupLabel(group.name, lang)}</span>
                        <span className="group-meta">
                          {formatCount(selectedInGroup, lang)}/
                          {formatCount(group.categories.length, lang)}
                        </span>
                      </button>
                      <button className="chip-btn chip-btn-sm" onClick={() => toggleGroup(group.name)}>
                        {selectedInGroup === group.categories.length
                          ? c.categories.clear
                          : c.categories.selectAll}
                      </button>
                    </div>
                    {open && (
                      <div className="cat-grid">
                        {group.categories.map((cat) => (
                          <button
                            key={cat.id}
                            className={cx('cat-chip', selectedIds.has(cat.id) && 'selected')}
                            aria-pressed={selectedIds.has(cat.id)}
                            onClick={() => toggleCategory(cat.id)}
                          >
                            <span className="cat-emoji" aria-hidden>
                              {cat.emoji}
                            </span>
                            <span className="cat-name">{categoryName(cat, lang)}</span>
                            <span className="cat-count">{formatCount(cat.words.length, lang)}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {customCount > 0 && (
              <button className="link-btn" onClick={onManageCustom}>
                {c.categories.manage(customCount)}
              </button>
            )}

            <Segmented
              label={c.categories.difficulty}
              value={settings.difficulty}
              onChange={(v) => update({ difficulty: v })}
              options={[
                { value: 'easy', label: c.categories.easy, icon: '🍎' },
                { value: 'normal', label: c.categories.normal, icon: '🍋' },
                { value: 'mixed', label: c.categories.mixed, icon: '🌈' },
              ]}
              hint={c.categories.difficultyHint}
            />
          </div>
        )}

        {step === 'rules' && (
          <div className="setup-panel">
            <div className="panel-intro">
              <h3>{c.rules.title}</h3>
              <p>{c.rules.sub}</p>
            </div>

            <section className="rule-card">
              <h4>{c.rules.imposters}</h4>
              <div className="stepper-row">
                <div className="stepper">
                  <button
                    className="stepper-btn"
                    aria-label={c.rules.fewer}
                    disabled={settings.imposterCount === 'random' || settings.imposterCount <= 1}
                    onClick={() =>
                      typeof settings.imposterCount === 'number' &&
                      update({ imposterCount: Math.max(1, settings.imposterCount - 1) })
                    }
                  >
                    −
                  </button>
                  <span className="stepper-value">
                    {settings.imposterCount === 'random'
                      ? '🎲'
                      : formatCount(settings.imposterCount, lang)}
                  </span>
                  <button
                    className="stepper-btn"
                    aria-label={c.rules.more}
                    disabled={settings.imposterCount === 'random' || settings.imposterCount >= max}
                    onClick={() =>
                      typeof settings.imposterCount === 'number' &&
                      update({ imposterCount: Math.min(max, settings.imposterCount + 1) })
                    }
                  >
                    +
                  </button>
                </div>
                <button
                  className={cx('pill-toggle', settings.imposterCount === 'random' && 'active')}
                  aria-pressed={settings.imposterCount === 'random'}
                  onClick={() =>
                    update({ imposterCount: settings.imposterCount === 'random' ? 1 : 'random' })
                  }
                >
                  {c.rules.random}
                </button>
              </div>
              <p className="field-hint">
                {c.rules.imposterHint(settings.players.length, max, recommended)}
              </p>
            </section>

            <section className="rule-card">
              <h4>{c.rules.hints}</h4>
              <Segmented
                value={settings.hintMode}
                onChange={(v) => update({ hintMode: v })}
                options={[
                  { value: 'none', label: c.rules.hintModes.none, icon: '🙈' },
                  { value: 'category', label: c.rules.hintModes.category, icon: '🗂️' },
                  { value: 'vague', label: c.rules.hintModes.vague, icon: '❓' },
                  { value: 'random', label: c.rules.hintModes.random, icon: '🎲' },
                ]}
                hint={c.rules.hintExplanations[settings.hintMode]}
              />
              <Toggle
                label={c.rules.groupHint}
                description={c.rules.groupHintDesc}
                checked={settings.publicHint}
                onChange={(v) => update({ publicHint: v })}
              />
            </section>

            <section className="rule-card">
              <h4>{c.rules.turnOrder}</h4>
              <Field label={c.rules.startingPlayer}>
                <select
                  className="select"
                  value={settings.startingMode}
                  onChange={(e) =>
                    update({ startingMode: e.target.value as GameSettings['startingMode'] })
                  }
                >
                  {startModes.map((m) => (
                    <option key={m} value={m}>
                      {c.rules.startModes[m]}
                    </option>
                  ))}
                </select>
              </Field>
              {settings.startingMode === 'manual' && (
                <Field label={c.rules.whoStarts}>
                  <select
                    className="select"
                    value={settings.startingPlayerId ?? ''}
                    onChange={(e) => update({ startingPlayerId: e.target.value || null })}
                  >
                    <option value="">{c.rules.choosePlayer}</option>
                    {settings.players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Segmented
                label={c.rules.playOrder}
                value={settings.playOrder}
                onChange={(v) => update({ playOrder: v })}
                options={[
                  { value: 'normal', label: c.rules.orderNormal, icon: '➡️' },
                  { value: 'reverse', label: c.rules.orderReverse, icon: '⬅️' },
                  { value: 'random', label: c.rules.orderShuffle, icon: '🔀' },
                ]}
              />
            </section>

            <section className="rule-card">
              <h4>{c.rules.cluesTitle}</h4>
              <Segmented
                label={c.rules.clueRounds}
                value={String(settings.clueRounds)}
                onChange={(v) =>
                  update({ clueRounds: v === 'unlimited' ? 'unlimited' : (Number(v) as 1 | 2) })
                }
                options={[
                  { value: '1', label: c.rules.clue1 },
                  { value: '2', label: c.rules.clue2 },
                  { value: 'unlimited', label: c.rules.clueUnlimited },
                ]}
              />
              <Field label={c.rules.timer} hint={c.rules.timerHint}>
                <div className="timer-row">
                  {[0, 30, 60, 90, 120].map((t) => (
                    <button
                      key={t}
                      className={cx('chip-btn', settings.timerSeconds === t && 'active')}
                      aria-pressed={settings.timerSeconds === t}
                      onClick={() => update({ timerSeconds: t })}
                    >
                      {t === 0
                        ? c.rules.off
                        : t < 60
                          ? c.rules.secondsShort(t)
                          : c.rules.minutes(t / 60)}
                    </button>
                  ))}
                  <input
                    className="input input-inline"
                    type="number"
                    min={0}
                    max={3600}
                    step={15}
                    value={settings.timerSeconds}
                    aria-label={c.rules.timerAria}
                    onChange={(e) =>
                      update({
                        timerSeconds: Math.max(0, Math.min(3600, Number(e.target.value) || 0)),
                      })
                    }
                  />
                  <span className="muted small">{c.rules.sec}</span>
                </div>
              </Field>
            </section>

            <section className="rule-card">
              <h4>{c.rules.votingTitle}</h4>
              <Segmented
                label={c.rules.votingStyle}
                value={settings.votingMode}
                onChange={(v) => update({ votingMode: v })}
                options={[
                  { value: 'open', label: c.rules.openVotes, icon: '🙌' },
                  { value: 'secret', label: c.rules.secretVotes, icon: '🤫' },
                ]}
                hint={
                  settings.votingMode === 'open' ? c.rules.openHint : c.rules.secretHint
                }
              />
              <Segmented
                label={c.rules.eachPicks}
                value={settings.picksPerVoter}
                onChange={(v) => update({ picksPerVoter: v })}
                options={[
                  { value: 'one', label: c.rules.pickOne },
                  { value: 'imposters', label: c.rules.pickImposters },
                  { value: 'any', label: c.rules.pickAny },
                ]}
              />
              <Toggle
                label={c.rules.allowSelf}
                description={c.rules.allowSelfDesc}
                checked={settings.allowSelfVote}
                onChange={(v) => update({ allowSelfVote: v })}
              />
            </section>

            <section className="rule-card">
              <h4>{c.rules.gameRules}</h4>
              <Segmented
                label={c.rules.gameMode}
                value={settings.gameMode}
                onChange={(v) => update({ gameMode: v })}
                options={[
                  { value: 'elimination', label: c.rules.elimination, icon: '🧨' },
                  { value: 'one-round', label: c.rules.oneRound, icon: '⚡' },
                ]}
                hint={
                  settings.gameMode === 'elimination'
                    ? c.rules.eliminationHint
                    : c.rules.oneRoundHint
                }
              />
              <Toggle
                label={c.rules.finalGuess}
                description={c.rules.finalGuessDesc}
                checked={settings.finalGuess}
                onChange={(v) => update({ finalGuess: v })}
                disabled={settings.gameMode === 'one-round'}
              />
              <Toggle
                label={c.rules.scoring}
                description={c.rules.scoringDesc}
                checked={settings.scoring}
                onChange={(v) => update({ scoring: v })}
              />
              <Toggle
                label={c.rules.avoidRecent}
                description={c.rules.avoidRecentDesc}
                checked={settings.excludeRecentCategories}
                onChange={(v) => update({ excludeRecentCategories: v })}
              />
            </section>
          </div>
        )}

        {step === 'review' && (
          <div className="setup-panel">
            <div className="panel-intro">
              <h3>{c.review.title}</h3>
              <p>{c.review.sub}</p>
            </div>

            {!validation.valid && (
              <div className="error-card">
                <strong>{c.review.almost}</strong>
                <ul>
                  {validation.issues.map((issue, i) => (
                    <li key={`${issue.code}-${i}`}>{issueMessage(issue, lang)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="summary-card">
              {preview && (
                <div className="lucky-badge">
                  {c.review.lucky}
                  <span>{c.review.luckySub}</span>
                </div>
              )}
              <SummaryRow
                icon="👥"
                label={c.review.players}
                value={`${formatCount(settings.players.length, lang)} · ${settings.players
                  .map((p) => p.name.trim() || '?')
                  .join(', ')}`}
              />
              <SummaryRow
                icon="🗂️"
                label={c.review.category}
                value={
                  preview
                    ? `${preview.category.emoji} ${categoryName(preview.category, lang)} (${c.categories.modes[settings.categoryMode].title})`
                    : settings.categoryMode === 'selected'
                      ? c.review.selectedPicked(selectedCategories.length)
                      : c.categories.modes[settings.categoryMode].title
                }
              />
              <SummaryRow
                icon="🕵️"
                label={c.review.imposters}
                value={
                  preview
                    ? formatCount(preview.imposterCount, lang)
                    : settings.imposterCount === 'random'
                      ? c.review.randomRange(max)
                      : formatCount(settings.imposterCount, lang)
                }
              />
              <SummaryRow
                icon="🔍"
                label={c.review.hint}
                value={hintLabel(preview ? preview.hintMode : settings.hintMode)}
              />
              <SummaryRow
                icon="🎯"
                label={c.review.starts}
                value={
                  settings.startingMode === 'manual' && manualStartName
                    ? manualStartName
                    : c.rules.startModes[settings.startingMode]
                }
              />
              <SummaryRow
                icon="🔁"
                label={c.review.order}
                value={
                  settings.playOrder === 'normal'
                    ? c.rules.orderNormal
                    : settings.playOrder === 'reverse'
                      ? c.rules.orderReverse
                      : c.rules.orderShuffle
                }
              />
              <SummaryRow
                icon="💬"
                label={c.review.clues}
                value={`${
                  settings.clueRounds === 'unlimited'
                    ? c.rules.clueUnlimited
                    : c.review.perPlayer(settings.clueRounds)
                }${settings.timerSeconds > 0 ? c.review.timerSuffix(settings.timerSeconds) : ''}`}
              />
              <SummaryRow
                icon="🗳️"
                label={c.review.voting}
                value={`${
                  settings.votingMode === 'open' ? c.review.open : c.review.secret
                } · ${
                  settings.picksPerVoter === 'one'
                    ? c.review.pickOneShort
                    : settings.picksPerVoter === 'imposters'
                      ? c.review.pickImpostersShort
                      : c.review.pickAnyShort
                }`}
              />
              <SummaryRow
                icon="🏁"
                label={c.review.mode}
                value={`${
                  settings.gameMode === 'elimination' ? c.rules.elimination : c.rules.oneRound
                }${
                  settings.gameMode === 'elimination' && settings.finalGuess
                    ? c.review.finalGuessSuffix
                    : ''
                }${settings.scoring ? c.review.scoringSuffix : ''}`}
              />
              <SummaryRow
                icon="🎚️"
                label={c.review.difficulty}
                value={difficultyLabel(settings.difficulty)}
              />
            </div>

            <div className="review-actions">
              <button className="btn btn-soft" onClick={randomizeAll}>
                {c.review.randomize}
              </button>
              <button className="btn btn-ghost" onClick={() => setRulesOpen(true)}>
                {c.review.quickRules}
              </button>
            </div>

            <button
              className="btn btn-primary btn-xl btn-block"
              disabled={!validation.valid}
              onClick={() => onStart(preview ?? undefined)}
            >
              {c.review.start} <span aria-hidden>→</span>
            </button>
            <p className="muted small center">{c.review.nextNote}</p>
          </div>
        )}
      </div>

      {step !== 'review' && (
        <div className="setup-footer">
          <button className="btn btn-ghost" onClick={goBack}>
            {c.footer.back}
          </button>
          <button
            className="btn btn-primary"
            onClick={goNext}
            disabled={step === 'players' && playerNameIssues.length > 0}
          >
            {c.footer.next(c.steps[nextStep])}
          </button>
        </div>
      )}

      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title={c.quick.title}
        footer={
          <button className="btn btn-primary" onClick={() => setRulesOpen(false)}>
            {c.quick.gotIt}
          </button>
        }
      >
        <div className="rules-modal">
          <ol>
            {c.quick.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
          <button className="link-btn" onClick={onOpenTutorial}>
            {c.quick.fullGuide}
          </button>
        </div>
      </Modal>
    </div>
  )
}

function SummaryRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="summary-row">
      <span className="summary-icon" aria-hidden>
        {icon}
      </span>
      <span className="summary-label">{label}</span>
      <span className="summary-value">{value}</span>
    </div>
  )
}
