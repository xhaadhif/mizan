// Mizan — Offline-First Atomic Record Store (IndexedDB + LWW Sync + Stakes/Rewards Ledger)
(function () {
  'use strict';

  const DB_NAME = 'MizanDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'records';
  const META_KEY = 'mizan_device_meta_v1';

  const THEME_PRESETS = [
    // 1. Signature & Special Materials (3)
    {
      id: 'crimson-minimal',
      name: 'Crimson Sanctuary',
      desc: 'Obsidian lacquer & deep garnet red',
      surface: 'dark',
      accent: '#B01E3C',
      previewBg: '#09080B',
      previewCard: '#151219',
    },
    {
      id: 'liquid-glass',
      name: 'Liquid Glass',
      desc: 'Refractive crystal glass · adapts to any accent',
      surface: 'liquid-glass',
      accent: null,
      adaptiveAccent: true,
      previewBg: 'linear-gradient(135deg,#1A1026 0%,#0B1328 52%,#220D1B 100%)',
      previewCard: 'rgba(255,255,255,0.16)',
    },
    {
      id: 'frutiger-aero',
      name: 'Frutiger Aero',
      desc: 'Sunlit aqua sky, glossy gel glass & meadow bubbles',
      surface: 'frutiger-aero',
      accent: '#0088D1',
      previewBg: 'linear-gradient(180deg,#25B2FA 0%,#C8F3FF 58%,#9EEFA8 100%)',
      previewCard: 'rgba(255,255,255,0.82)',
    },

    // 2. Cool & Jewel Nocturnal Darks (6)
    {
      id: 'madinah-night',
      name: 'Madīnah Night',
      desc: 'Velvet mosque emerald night & gilded brass',
      surface: 'madinah-night',
      accent: '#1FA371',
      previewBg: 'radial-gradient(circle at 30% 20%,#0D382B,#040E0C 75%)',
      previewCard: '#0B1D18',
    },
    {
      id: 'bosphorus-teal',
      name: 'Bosphorus Teal',
      desc: 'Istanbul midnight strait & seafoam turquoise',
      surface: 'bosphorus',
      accent: '#18B8A8',
      previewBg: 'linear-gradient(145deg,#08282D 0%,#041317 64%,#0A2C2A 100%)',
      previewCard: '#0B2226',
    },
    {
      id: 'samarkand-cobalt',
      name: 'Samarkand Cobalt',
      desc: 'Silk Road lapis lazuli & turquoise dome glow',
      surface: 'samarkand',
      accent: '#2898FF',
      previewBg: 'linear-gradient(145deg,#092044 0%,#061126 60%,#0B2D3E 100%)',
      previewCard: '#0C1E3C',
    },
    {
      id: 'abyssal-ink',
      name: 'Abyssal Ink',
      desc: 'Deep ocean graphite & crisp electric cyan',
      surface: 'abyssal',
      accent: '#22C7E8',
      previewBg: 'linear-gradient(145deg,#0B141E 0%,#05090F 68%,#0D1C28 100%)',
      previewCard: '#0F1A26',
    },
    {
      id: 'sakinah-twilight',
      name: 'Sakīnah Twilight',
      desc: 'Starlit dusk indigo & serene amethyst aurora',
      surface: 'twilight',
      accent: '#9D6BFF',
      previewBg: 'linear-gradient(145deg,#181038 0%,#0B0A1A 65%,#281230 100%)',
      previewCard: 'rgba(175,155,255,0.12)',
    },
    {
      id: 'cordoba-velvet',
      name: 'Cordoba Velvet',
      desc: 'Deep Andalusian plum & antique damask rose',
      surface: 'cordoba',
      accent: '#D95B8A',
      previewBg: 'linear-gradient(145deg,#250E1E 0%,#100710 68%,#2C1224 100%)',
      previewCard: '#1D0E1B',
    },

    // 3. Architectural & Organic Darks (3)
    {
      id: 'cedar-slate',
      name: 'Cedar & Slate',
      desc: 'Architectural charcoal stone & cool pine sage',
      surface: 'cedar-slate',
      accent: '#59A985',
      previewBg: 'linear-gradient(145deg,#1B2124 0%,#101417 68%,#1A2320 100%)',
      previewCard: '#191F23',
    },
    {
      id: 'matcha-kuro',
      name: 'Matcha Kuro',
      desc: 'Calm inkstone dark & serene botanical matcha',
      surface: 'matcha-kuro',
      accent: '#82B954',
      previewBg: 'linear-gradient(145deg,#182016 0%,#0C100B 68%,#1D2518 100%)',
      previewCard: '#161C14',
    },
    {
      id: 'makkah-gold',
      name: 'Makkah Obsidian & Gold',
      desc: 'Pure pitch-black AMOLED & Kiswah burnished gold',
      surface: 'oled',
      accent: '#D8A648',
      previewBg: '#000000',
      previewCard: '#0D0B08',
    },

    // 4. Warm Nocturnals (3)
    {
      id: 'desert-dawn',
      name: 'Desert Dawn',
      desc: 'Warm obsidian sandstone & saffron sunrise',
      surface: 'desert-dawn',
      accent: '#D97B29',
      previewBg: 'linear-gradient(145deg,#2D1710 0%,#140D0A 68%,#382012 100%)',
      previewCard: '#201511',
    },
    {
      id: 'alhambra-terracotta',
      name: 'Alhambra Clay',
      desc: 'Nocturnal cedarwood & Moorish rose-terracotta',
      surface: 'alhambra',
      accent: '#E06D53',
      previewBg: 'linear-gradient(145deg,#271519 0%,#150C10 68%,#33191D 100%)',
      previewCard: '#241418',
    },
    {
      id: 'damask-mocha',
      name: 'Damask Mocha',
      desc: 'Roasted Arabian espresso & burnished copper',
      surface: 'damask-mocha',
      accent: '#C98A55',
      previewBg: 'linear-gradient(145deg,#261A14 0%,#120C09 68%,#2C1E16 100%)',
      previewCard: '#1E1510',
    },
    {
      id: 'qayrawan-amber',
      name: 'Qayrawan Amber',
      desc: 'Smoked basalt sanctuary & burnished golden amber',
      surface: 'qayrawan',
      accent: '#D99B38',
      previewBg: 'linear-gradient(145deg,#1F1912 0%,#0E0C09 68%,#2B2113 100%)',
      previewCard: '#19140E',
    },

    // 5. Luminous Daylight & Paper Lights (4)
    {
      id: 'sage-courtyard',
      name: 'Sage Courtyard',
      desc: 'Serene botanical alabaster & olive-emerald garden',
      surface: 'sage-light',
      accent: '#1B7D5A',
      previewBg: 'linear-gradient(180deg,#EAF3EC 0%,#F5F8F4 100%)',
      previewCard: '#FCFDFB',
    },
    {
      id: 'warm-parchment',
      name: 'Andalusian Paper',
      desc: 'Illuminated vellum cream & heritage ink',
      surface: 'parchment',
      accent: '#8E2034',
      previewBg: '#F4EDE1',
      previewCard: '#FBF7F0',
    },
    {
      id: 'quds-limestone',
      name: 'Quds Limestone',
      desc: 'Sunlit Jerusalem sandstone & olive gold',
      surface: 'quds-limestone',
      accent: '#9C7321',
      previewBg: 'linear-gradient(180deg,#F5EFE2 0%,#FAF6EC 100%)',
      previewCard: '#FFFDF8',
    },
    {
      id: 'sakura-mist',
      name: 'Sakura Mist',
      desc: 'Soft porcelain pearl & muted rose-plum ink',
      surface: 'sakura-mist',
      accent: '#B83B68',
      previewBg: 'linear-gradient(180deg,#FAF0F4 0%,#FDF7F9 100%)',
      previewCard: '#FFFFFF',
    },
  ];

  const UNIT_PRESETS = [
    { id: 'pages', label: 'Pages', short: 'pages', defaultTarget: 4, steps: [1, 2, 5] },
    { id: 'ayahs', label: 'Āyahs', short: 'āyahs', defaultTarget: 20, steps: [5, 10, 20] },
    { id: 'minutes', label: 'Minutes', short: 'min', defaultTarget: 20, steps: [5, 15, 30] },
    { id: 'times', label: 'Times (×)', short: '×', defaultTarget: 100, steps: [10, 33, 100] },
    { id: 'rakahs', label: 'Rakʿahs', short: 'rakʿahs', defaultTarget: 4, steps: [2, 4] },
    { id: 'lkr', label: 'LKR (Ṣadaqah)', short: 'LKR', defaultTarget: 500, steps: [100, 500, 1000] },
    { id: 'glasses', label: 'Glasses (Water)', short: 'glasses', defaultTarget: 8, steps: [1, 2] },
    { id: 'km', label: 'Kilometres', short: 'km', defaultTarget: 3, steps: [1, 2, 5] },
    { id: 'sessions', label: 'Sessions', short: 'sessions', defaultTarget: 2, steps: [1, 2] },
    { id: 'acts', label: 'Acts', short: 'acts', defaultTarget: 1, steps: [1, 2] },
  ];

  // Constructive Islamic & self-discipline accountability presets (Muʿāqabah)
  const PENALTY_PRESETS = [
    'Give LKR 200 extra Ṣadaqah',
    'Pray 2 extra rakʿahs Nafl / Tawbah',
    'Recite 100× Astaghfirullāh calmly',
    'Read 2 extra pages of Qurʾān',
    '20 pushups or 15-min brisk walk',
    'No social media / YouTube next evening',
    'Put phone outside bedroom tonight',
  ];

  const REWARD_PRESETS = [
    'Guilt-free 30 min hobby / gaming',
    'Enjoy a favorite tea or coffee',
    'Relax with a book or episode',
    'Take a peaceful walk outside',
  ];

  const ITEM_COLOR_PALETTE = [
    { hex: '#1FA371', name: 'Madīnah Emerald' },
    { hex: '#2898FF', name: 'Samarkand Cobalt' },
    { hex: '#D8A648', name: 'Burnished Gold' },
    { hex: '#9D6BFF', name: 'Sakīnah Amethyst' },
    { hex: '#E06D53', name: 'Alhambra Clay' },
    { hex: '#E11D48', name: 'Garnet Crimson' },
    { hex: '#14B8A6', name: 'Bosphorus Teal' },
    { hex: '#F59E0B', name: 'Saffron Amber' },
    { hex: '#6366F1', name: 'Indigo Night' },
    { hex: '#EC4899', name: 'Damask Rose' },
    { hex: '#84CC16', name: 'Sage Olive' },
    { hex: '#0EA5E9', name: 'Sky Azure' },
  ];

  // 6 Vastly Different Pre-Built Layout Blueprints (v1.0 Multi-Layout Studio)
  const LAYOUT_PRESETS = [
    {
      id: 'sanctuary',
      name: 'Mīzān Sanctuary',
      badge: 'Signature',
      icon: 'scale',
      desc: 'Balanced observatory hero, classic prayer rows & full worship suite',
      patch: {
        layoutPreset: 'sanctuary',
        simpleMode: false,
        fardButtons: { style: 'buttons' },
        deedCardStyle: 'classic',
        sidebarStyle: 'docked',
        contentWidth: 'balanced',
        cardDepth: 'subtle',
        density: 'calm',
        radiusStyle: 'balanced',
        progressStyle: 'observatory',
        skyPreviewMode: 'arc',
        showHeroCard: true,
        showAstrolabe: true,
        showWisdomBar: true,
        showNaflSection: true,
        showTasksSection: true,
        showCountdownBar: true,
        showPrayerStrip: true,
        showSunnahTimes: true,
        showIslamicBadges: true,
        showStreakBadges: true,
        ornamentMode: 'subtle',
        todaySectionOrder: ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks'],
      },
    },
    {
      id: 'daily-deeds',
      name: 'Daily Deeds Focus',
      badge: 'Tactile',
      icon: 'deeds',
      desc: 'Single-tap slanted wing prayer & deed cards in a sleek focused column',
      patch: {
        layoutPreset: 'daily-deeds',
        simpleMode: false,
        fardButtons: { style: 'wing' },
        deedCardStyle: 'daily-deeds',
        sidebarStyle: 'compact',
        contentWidth: 'focused',
        cardDepth: 'elevated',
        density: 'calm',
        radiusStyle: 'pillowy',
        progressStyle: 'daily-deeds',
        skyPreviewMode: 'arc',
        showHeroCard: true,
        showAstrolabe: false,
        showWisdomBar: false,
        showNaflSection: true,
        showTasksSection: false,
        showCountdownBar: true,
        showPrayerStrip: false,
        showSunnahTimes: false,
        showIslamicBadges: true,
        showStreakBadges: true,
        ornamentMode: 'minimal',
        todaySectionOrder: ['hero', 'prayers', 'deeds', 'nafl', 'tasks', 'wisdom'],
      },
    },
    {
      id: 'bento-studio',
      name: 'Bento Studio',
      badge: 'Modular',
      icon: 'grid4',
      desc: 'Wide Bento prayer grid, 2-column deed jewel tiles & floating navigation rail',
      patch: {
        layoutPreset: 'bento-studio',
        simpleMode: false,
        fardButtons: { style: 'cards-grid' },
        deedCardStyle: 'bento',
        sidebarStyle: 'floating',
        contentWidth: 'wide',
        cardDepth: 'elevated',
        density: 'compact',
        radiusStyle: 'pillowy',
        progressStyle: 'observatory',
        skyPreviewMode: 'orbital',
        showHeroCard: true,
        showAstrolabe: true,
        showWisdomBar: true,
        showNaflSection: true,
        showTasksSection: true,
        showCountdownBar: true,
        showPrayerStrip: true,
        showSunnahTimes: true,
        showIslamicBadges: true,
        showStreakBadges: true,
        ornamentMode: 'subtle',
        todaySectionOrder: ['hero', 'prayers', 'deeds', 'nafl', 'tasks', 'wisdom'],
      },
    },
    {
      id: 'editorial-journal',
      name: 'Editorial Manuscript',
      badge: 'Editorial',
      icon: 'deed_write',
      desc: 'Focused reading column, minimalist horology dock & hairline journal checklist',
      patch: {
        layoutPreset: 'editorial-journal',
        simpleMode: false,
        fardButtons: { style: 'compact-bar' },
        deedCardStyle: 'minimal-list',
        sidebarStyle: 'docked',
        contentWidth: 'focused',
        cardDepth: 'flat',
        density: 'calm',
        radiusStyle: 'sharp',
        progressStyle: 'observatory',
        skyPreviewMode: 'arc',
        showHeroCard: true,
        showAstrolabe: false,
        showWisdomBar: true,
        showNaflSection: true,
        showTasksSection: true,
        showCountdownBar: true,
        showPrayerStrip: true,
        showSunnahTimes: true,
        showIslamicBadges: true,
        showStreakBadges: false,
        ornamentMode: 'minimal',
        todaySectionOrder: ['wisdom', 'hero', 'prayers', 'deeds', 'tasks', 'nafl'],
      },
    },
    {
      id: 'monastic-zen',
      name: 'Monastic Zen',
      badge: 'Minimal',
      icon: 'moonStar',
      desc: 'Ultra-quiet distraction-free sanctuary: horology prayer strip & pure checklist',
      patch: {
        layoutPreset: 'monastic-zen',
        simpleMode: false,
        fardButtons: { style: 'compact-bar' },
        deedCardStyle: 'minimal-list',
        sidebarStyle: 'compact',
        contentWidth: 'focused',
        cardDepth: 'flat',
        density: 'calm',
        radiusStyle: 'balanced',
        progressStyle: 'daily-deeds',
        skyPreviewMode: 'arc',
        showHeroCard: true,
        showAstrolabe: false,
        showWisdomBar: false,
        showNaflSection: false,
        showTasksSection: false,
        showCountdownBar: true,
        showPrayerStrip: false,
        showSunnahTimes: false,
        showIslamicBadges: false,
        showStreakBadges: false,
        ornamentMode: 'minimal',
        todaySectionOrder: ['hero', 'prayers', 'deeds', 'nafl', 'tasks', 'wisdom'],
      },
    },
    {
      id: 'masjid-hub',
      name: 'Masjid Command',
      badge: 'Wall + Desk',
      icon: 'tv',
      desc: 'Wide command layout with 24h Earth Orbit, Bento prayers & Masjid TV Display ready',
      patch: {
        layoutPreset: 'masjid-hub',
        simpleMode: false,
        fardButtons: { style: 'cards-grid' },
        deedCardStyle: 'classic',
        sidebarStyle: 'docked',
        contentWidth: 'wide',
        cardDepth: 'subtle',
        density: 'compact',
        radiusStyle: 'balanced',
        progressStyle: 'observatory',
        skyPreviewMode: 'orbital',
        displayConfig: {
          layout: 'masjid-tv',
          scale: 'wall',
          showIqamah: true,
          tvShowIqamahCountdown: true,
          tvShowSunnahStrip: true,
          tvHijriLarge: true,
        },
        showHeroCard: true,
        showAstrolabe: true,
        showWisdomBar: true,
        showNaflSection: true,
        showTasksSection: true,
        showCountdownBar: true,
        showPrayerStrip: true,
        showSunnahTimes: true,
        showIslamicBadges: true,
        showStreakBadges: true,
        ornamentMode: 'subtle',
        todaySectionOrder: ['hero', 'prayers', 'nafl', 'deeds', 'wisdom', 'tasks'],
      },
    },
  ];

  const DEFAULT_KEYBINDS = {
    navBack: 'r',
    navForward: 't',
    undo: 'Ctrl+Z',
    redo: 'Ctrl+Y',
    redoAlt: 'Ctrl+Shift+Z',
    searchSettings: '/',
    openSakina: 'b',
    tabToday: '1',
    tabHabits: '2',
    tabDeeds: '3',
    tabReflect: '4',
    tabProgress: '5',
    tabDisplay: 'd',
    tabCalendar: 'c',
    tabSettings: 's',
    prevDay: 'ArrowLeft',
    nextDay: 'ArrowRight',
    fullscreen: 'F11',
    tasbihTap: 'Space',
  };

  const DEFAULT_SETTINGS = {
    locationMode: 'acju',     // 'acju' (Sri Lanka 13-Zone) | 'world' (Worldwide Astronomical)
    districtId: 'colombo',
    worldCityId: 'london',
    worldCityName: 'London',
    worldLat: 51.5074,
    worldLng: -0.1278,
    worldTz: 0,
    worldMethod: 'mwl',
    worldCustomFajr: 18,
    worldCustomIsha: 17,
    asrShadow: 1,             // 1 = Shāfiʿī/Mālikī/Ḥanbalī | 2 = Ḥanafī
    highRiseTier: '0',
    hijriOffset: -1,
    hijriMaghribShift: true,
    use24h: false,
    simpleMode: false,        // One-toggle calm barebones mode inspired by Daily Deeds
    simpleToggle: 'pill',     // 'pill' | 'dot' | 'off' — quiet exit control shown only while Simple Mode is on
    simpleTogglePos: 'bottom-right', // 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
    simpleToggleFade: 'faint', // 'faint' | 'clear' — how visible the exit control is until hovered
    zoomIndicator: true,      // show a fading % badge when the window is zoomed in/out
    zoomIndicatorPos: 'top-right', // 'top-right' | 'top-center' | 'bottom-center' | 'bottom-right'
    zoomIndicatorTime: 'quick', // 'quick' (0.9s) | 'normal' (1.5s) | 'long' (2.4s)
    zoomGlowSaver: true,      // keep the cursor glow light & smooth while zoomed in
    bottomNavStyle: 'compact', // 'compact' | 'icons' | 'autohide' | 'hidden' | 'standard'
    appTitle: 'Mīzān',
    uiScale: 100,             // 88 | 95 | 100 | 108 | 116
    textSize: 'default',      // 'xs' | 'sm' | 'default' | 'lg' | 'xl'
    itemIconSize: 'balanced', // 'compact' | 'balanced' | 'large'
    heroPrayerTimesSize: 'balanced', // 'compact' | 'balanced' | 'large'
    showBootAnim: true,
    bootAnimStyle: 'scales',   // 'scales' | 'crescent' | 'zellige' | 'minimal' | 'astrolabe' | 'mihrab' | 'calligraphy'
    bootAnimSpeed: 'balanced', // 'fast' | 'balanced' | 'serene'
    layoutPreset: 'sanctuary', // 'sanctuary' | 'daily-deeds' | 'bento-studio' | 'editorial-journal' | 'monastic-zen' | 'masjid-hub'
    deedCardStyle: 'classic',  // 'classic' | 'daily-deeds' | 'bento' | 'minimal-list'
    sidebarStyle: 'docked',    // 'docked' | 'compact' | 'floating'
    sideDockHidden: false,     // Temporarily hide desktop side dock (easy 1-click reveal handle)
    contentWidth: 'balanced',  // 'focused' | 'balanced' | 'wide'
    glassGlowSize: 'balanced', // 'compact' | 'balanced' | 'wide'
    cardDepth: 'subtle',       // 'flat' | 'subtle' | 'elevated'
    showCelestialShine: true,  // Toggle delicate natural sky atmospheric sheen on Observatory
    perfMode: false,           // Optimisation / Performance Mode (zero-lag flat glass)
    showStreakBadges: true,
    welcomeDismissed: false,
    followSystemMotion: true,
    heroShine: true,
    progressStyle: 'observatory', // 'observatory' (default) | 'daily-deeds'
    progressWidgets: {
      matrix: true,
      statusSummary: true,
      observatoryHero: true,
      fardLog: true,
      fivePillars: true,
      heatmap: true,
      deedCards: true,
      habitCards: true,
    },
    fardButtons: {
      style: 'buttons',       // 'buttons' | 'wing' | 'compact-bar' | 'cards-grid'
      showAlone: true,
      showJamaah: true,
      showLate: false,
      showMissed: false,
      showExcused: false,
      showLog: true,
    },
    naflConfig: {
      witr: true,
      duha: true,
      tahajjud: true,
      tahiyyat: true,
      showStepper: true,
    },
    visibleTabs: {
      today: true,
      display: true,
      calendar: true,
      habits: true,
      deeds: true,
      reflect: true,
      progress: true,
    },
    keybinds: Object.assign({}, DEFAULT_KEYBINDS),
    rawatibMode: 'all',
    showArabic: true,
    showHeroCard: true,
    showFardSection: true,
    showDeedsSection: true,
    showStakesBanner: true,
    showJumuahSection: true,
    showGreeting: true,
    showMoonOrb: true,
    showLocationRow: true,
    showProgressRing: true,
    showAstrolabe: true,
    skyPreviewMode: 'arc',    // 'arc' (Horizon Arc) | 'orbital' (Full 24h Earth Globe Orbit)
    showCountdownBar: true,
    showSunnahTimes: true,
    showPrayerStrip: true,
    showIslamicBadges: true,
    showNaflSection: true,
    showWisdomBar: true,
    showTasksSection: true,
    showPrayerSubtasks: true,
    showHabitReplacement: true,
    habitReplacementLabel: 'Sunnah / Action',
    habitReplacementColor: '',
    showHabitPenalty: true,
    habitPenaltyLabel: 'Muʿāqabah',
    habitPenaltyColor: '',
    prayerSubtasks: {
      fajr: [],
      dhuhr: [],
      asr: [],
      maghrib: [],
      isha: [],
    },
    tabMeta: {},
    sectionMeta: {},
    tabSections: {},
    todaySectionOrder: ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks'],
    enableStakes: false,
    ornamentMode: 'subtle',   // 'subtle' | 'minimal'
    ambientBackdrop: true,    // false = Pure Liquid Glass / Clean Backdrop (only accent colors, zero background orbs!)
    fontStyle: 'sans',        // system styles + bundled: inter outfit nunito readable lora playfair jetbrains pixel silkscreen terminal
    headingFont: 'match',     // 'match' (= body) or any fontStyle value, plus 'arcade'
    arabicFont: 'system',     // 'system' | amiri scheherazade naskh lateef kufi reemkufi cairo messiri ruqaa
    fineTune: {},             // Fine Details Studio overrides { id: value } (see views.js FINE_TUNE_GROUPS)
    historyButtons: 'auto',   // Undo/Redo buttons: 'auto' (phones) | 'always' | 'off'
    arabicScale: 100,         // 90 | 100 | 115 | 130
    radiusStyle: 'balanced',  // 'sharp' | 'balanced' | 'pillowy'
    glassBlur: 'balanced',    // 'subtle' | 'balanced' | 'frosted'
    borderCrispness: 'balanced', // 'hairline' | 'balanced' | 'defined'
    animSpeed: 'balanced',    // 'snappy' | 'balanced' | 'lush'
    glowLevel: 'subtle',      // 'off' | 'subtle' | 'rich'
    soundEnabled: true,
    reducedMotion: false,
    themePreset: 'crimson-minimal',
    surface: 'dark',
    accent: '#B01E3C',
    density: 'calm',          // 'calm' | 'compact'
    privacyBlur: false,
    userName: '',
    lastAcjuHilalCheck: 0,
    prayerOffsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    masjidId: 'custom',
    customMasjidName: '',
    iqamah: {
      fajr: { mode: 'offset', offset: 20, fixed: '05:10' },
      dhuhr: { mode: 'offset', offset: 15, fixed: '12:30' },
      asr: { mode: 'offset', offset: 15, fixed: '15:45' },
      maghrib: { mode: 'offset', offset: 8, fixed: '18:05' },
      isha: { mode: 'offset', offset: 15, fixed: '19:30' },
    },
    notifications: {
      enabled: false,
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
      preMinutes: 0,
    },
    autoSilent: {
      enabled: false,
      startBeforeMin: 0,
      durationMin: 20,
      durations: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 15, isha: 20 },
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    },
    displayConfig: {
      layout: 'compact-grid',   // 'compact-grid' | 'classic-list' | 'split-studio' | 'masjid-tv'
      scale: 'compact',         // 'compact' | 'balanced' | 'wall'
      clockFont: 'serif',       // 'serif' | 'sans'
      showSeconds: true,
      showIqamah: true,
      showSahar: false,
      showSunrise: true,
      showDuha: true,
      showTahajjud: true,
      showTaraweeh: false,
      taraweehOffsetMin: 15,
      showMasjid: true,
      showHadith: false,
      tvShowIqamahCountdown: true,
      tvShowSunnahStrip: true,
      tvHijriLarge: true,
    },
    backupConfig: {
      enabled: true,
      frequency: 'daily',       // 'off' | 'daily' | 'weekly'
      time: '22:00',
      weeklyDay: 5,
      autoPruneOlderThanWeek: false,
      cloudProvider: 'none',    // 'none' | 'gdrive-folder' | 'mega-folder' | 'onedrive-folder' | 'dropbox-folder' | 'custom-folder' | 'webdav'
      cloudFolderPath: '',
      webdavUrl: '',
      webdavUser: '',
      webdavPass: '',
      lastAutoBackupAt: 0,
    },
    habitCategories: ['Dīn', 'Mind', 'Health', 'Character', 'Personal', 'Work / Study'],
    deedCategories: ['Dīn', 'Family', 'Knowledge', 'Mind', 'Health', 'Character', 'Personal', 'Work / Study'],
    categoryColors: {},
    tabOrder: ['today', 'display', 'calendar', 'habits', 'deeds', 'reflect', 'progress'],
    customTabs: [],
  };

  const DEFAULT_DEEDS = [
    {
      id: 'deed_sabah',
      title: 'Morning Adhkār',
      arabic: 'أَذْكَارُ الصَّبَاح',
      icon: 'deed_adhkar',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'set',
      quickSteps: [1],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 1,
      note: 'After Fajr until Sunrise · Ḍuḥā',
      stake: { enabled: true, points: 10, rewardText: '', penaltyText: 'Recite 100× Astaghfirullāh calmly' },
    },
    {
      id: 'deed_masa',
      title: 'Evening Adhkār',
      arabic: 'أَذْكَارُ المَسَاء',
      icon: 'deed_adhkar',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'set',
      quickSteps: [1],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 2,
      note: 'After ʿAṣr · Maghrib',
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_night_adhkar',
      title: 'Night Adhkār (Before Sleep)',
      arabic: 'أَذْكَارُ النَّوْم',
      icon: 'deed_night_adhkar',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'night',
      quickSteps: [1],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 2.5,
      note: 'Āyat al-Kursī, last 2 āyahs of al-Baqarah, 3 Quls 3× & Tasbīḥ Fāṭimah',
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_quran',
      title: 'Qurʾān Recitation',
      arabic: 'تِلَاوَةُ القُرْآن',
      icon: 'deed_quran',
      category: 'Dīn',
      mode: 'counter',
      target: 4,
      step: 1,
      unit: 'pages',
      quickSteps: [1, 2, 5],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 3,
      note: 'Even 2–4 steady pages daily completes the Muṣḥaf smoothly',
      stake: { enabled: true, points: 15, rewardText: 'Guilt-free 30 min hobby / gaming', penaltyText: 'Read 2 extra pages of Qurʾān' },
    },
    {
      id: 'deed_istighfar',
      title: 'Daily Istighfār & Ṣalawāt',
      arabic: 'الِاسْتِغْفَارُ وَالصَّلَاةُ عَلَى النَّبِيّ ﷺ',
      icon: 'deed_istighfar',
      category: 'Dīn',
      mode: 'counter',
      target: 100,
      step: 10,
      unit: '×',
      quickSteps: [10, 33, 100],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 4,
      note: 'Softens the heart & brings sakīnah',
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_knowledge',
      title: 'Beneficial Reading · Ṭalab al-ʿIlm',
      arabic: 'طَلَبُ العِلْم',
      icon: 'deed_knowledge',
      category: 'Knowledge',
      mode: 'counter',
      target: 20,
      step: 5,
      unit: 'min',
      quickSteps: [5, 15, 30],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 5,
      note: 'Shāfiʿī fiqh, tafsīr, books, or focused study',
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_mulk',
      title: 'Sūrat al-Mulk before Sleep',
      arabic: 'سُورَةُ المُلْك',
      icon: 'deed_mulk',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'sūrah',
      quickSteps: [1],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 6,
      note: 'Nightly protection before rest',
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_fast',
      title: 'Ṣiyām al-Sunnah (Fast)',
      arabic: 'صِيَامُ السُّنَّة',
      icon: 'deed_fast',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'day',
      quickSteps: [1],
      days: [1, 4],
      whiteDays: true,
      fastType: 'sunnah',
      enabled: true,
      order: 7,
      note: 'Mon, Thu, Ayyām al-Bīḍ, ʿArafah & ʿĀshūrāʾ (valid Sunnah dates only)',
      stake: { enabled: false, points: 25, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_ramadan_fast',
      title: 'Ramaḍān Obligatory Fast',
      arabic: 'صِيَامُ رَمَضَان',
      icon: 'deed_fast',
      category: 'Dīn',
      mode: 'check',
      target: 1,
      unit: 'day',
      quickSteps: [1],
      days: [0, 1, 2, 3, 4, 5, 6],
      whiteDays: false,
      fastType: 'ramadan',
      enabled: true,
      order: 7.5,
      note: 'Automatically appears only during the blessed month of Ramaḍān',
      stake: { enabled: false, points: 30, rewardText: '', penaltyText: '' },
    },
    {
      id: 'deed_sadaqah',
      title: 'Ṣadaqah · Charity',
      arabic: 'صَدَقَةٌ وَإِحْسَان',
      icon: 'deed_sadaqah',
      category: 'Dīn',
      mode: 'counter',
      target: 100,
      step: 50,
      unit: 'LKR',
      quickSteps: [50, 100, 500],
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      order: 8,
      note: 'Track daily LKR given, or edit to simple check / acts',
      stake: { enabled: false, points: 15, rewardText: '', penaltyText: '' },
    },
  ];

  const DEFAULT_HABITS = [
    {
      id: 'hab_walk',
      kind: 'good',
      icon: 'deed_walk',
      title: 'Move / Walk 20 min',
      category: 'Health',
      targetPerWeek: 5,
      motivation: 'A strong, energized body supports worship & focus',
      private: false,
      archived: false,
      order: 1,
    },
    {
      id: 'hab_sleep',
      kind: 'good',
      icon: 'deed_sleep',
      title: 'Wind down before 11:00 PM',
      category: 'Mind',
      targetPerWeek: 6,
      motivation: 'Makes waking peacefully for Fajr effortless',
      private: false,
      archived: false,
      order: 2,
    },
    {
      id: 'hab_learn',
      kind: 'good',
      icon: 'deed_focus',
      title: 'Focused Study / Deep Work Block',
      category: 'Personal',
      targetPerWeek: 5,
      motivation: 'Excellence (Iḥsān) in daily responsibilities',
      private: false,
      archived: false,
      order: 3,
    },
    {
      id: 'hab_bad_scroll',
      kind: 'bad',
      icon: 'deed_phone_off',
      title: 'Mindless Doomscrolling',
      category: 'Mind',
      motivation: 'Protects peace of mind, time, and khushūʿ in Ṣalāh',
      replacement: 'Put phone down, open Sakīnah Breath for 60s or 10× Istighfār',
      slipPenalty: 'Give LKR 200 extra Ṣadaqah',
      private: false,
      archived: false,
      order: 1,
    },
    {
      id: 'hab_bad_delay',
      kind: 'bad',
      icon: 'deed_masjid',
      title: 'Delaying Ṣalāh to Last Minutes',
      category: 'Dīn',
      motivation: 'Answering the Adhān promptly brings barakah into the whole day',
      replacement: 'Make wuḍūʾ immediately when Adhān enters',
      slipPenalty: 'Pray 2 extra rakʿahs Nafl / Tawbah',
      private: false,
      archived: false,
      order: 2,
    },
    {
      id: 'hab_bad_tongue',
      kind: 'bad',
      icon: 'deed_tongue',
      title: 'Harsh Words / Backbiting / Anger',
      category: 'Character',
      motivation: 'Speak good or remain silent — guards the heart',
      replacement: 'Pause, say Aʿūdhu billāh, change posture or drink water',
      slipPenalty: 'Recite 100× Astaghfirullāh calmly',
      private: false,
      archived: false,
      order: 3,
    },
  ];

  const DEFAULT_REWARD_SHOP = [
    { id: 'rew_coffee', title: 'Specialty Coffee / Tea Treat', cost: 40, icon: 'deed_coffee', note: 'Slow break with gratitude' },
    { id: 'rew_leisure', title: '1 Hour Guilt-Free Leisure / Gaming', cost: 60, icon: 'deed_game', note: 'Earned with discipline' },
    { id: 'rew_book', title: 'Buy a New Book or Tool', cost: 150, icon: 'deed_book', note: 'Invest in growth & enjoyment' },
    { id: 'rew_meal', title: 'Favorite Meal Outing', cost: 200, icon: 'deed_meal', note: 'Celebrate steady consistency' },
  ];

  let idb = null;
  // Record cache. Any write to a settings record bumps settingsVersion so the
  // assembled settings object can be memoised (getSettings is called very often).
  let settingsVersion = 0;
  const isSettingsId = (k) => typeof k === 'string' && (k === 'settings:main' || k.startsWith('setting:'));
  class RecordCache extends Map {
    set(k, v) { if (isSettingsId(k)) settingsVersion++; return super.set(k, v); }
    delete(k) { if (isSettingsId(k)) settingsVersion++; return super.delete(k); }
    clear() { settingsVersion++; return super.clear(); }
  }
  let cache = new RecordCache();

  // Clock offset (ms) between this device and the paired PC server, learned on each sync.
  // Record timestamps use server-aligned time so a fast/slow device clock can't win every merge.
  let clockOffset = 0;
  try { clockOffset = Number(JSON.parse(localStorage.getItem('mizan_device_meta_v1') || '{}').clockOffset) || 0; } catch (_) {}
  function nowTs() { return Date.now() + clockOffset; }
  function setClockOffset(ms) {
    const v = Math.round(Number(ms) || 0);
    if (!Number.isFinite(v) || Math.abs(v) > 7 * 24 * 3600 * 1000) return clockOffset;
    clockOffset = Math.abs(v) < 250 ? 0 : v;
    setDeviceMeta({ clockOffset });
    return clockOffset;
  }

  // Settings are stored one record per key ("setting:<key>") so edits made on
  // different devices merge per setting instead of overwriting each other.
  // Device-specific keys (cloud backup folder, WebDAV credentials) never sync.
  const SETTING_PREFIX = 'setting:';
  const LOCAL_ONLY_SETTING_KEYS = ['backupConfig'];
  const LOCAL_SETTINGS_KEY = 'mizan_local_settings';
  function getLocalSettings() {
    try { return JSON.parse(localStorage.getItem(LOCAL_SETTINGS_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function setLocalSettings(patch) {
    const next = Object.assign({}, getLocalSettings(), patch);
    try { localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(next)); } catch (_) {}
    settingsVersion++;
    return next;
  }
  let savedSettingsMemo = null;
  let savedSettingsMemoVersion = -1;
  // Raw saved settings: per key, the newer of the per-key record and the legacy
  // settings:main record (legacy main is still honoured for restores of old backups
  // and for devices that have not been updated yet).
  function getSavedSettingsRaw() {
    if (savedSettingsMemo && savedSettingsMemoVersion === settingsVersion) return savedSettingsMemo;
    const legacyRec = cache.get('settings:main');
    const legacy = legacyRec && !legacyRec.deleted && legacyRec.data ? legacyRec.data : {};
    const legacyTs = legacyRec ? Number(legacyRec.updatedAt) || 0 : 0;
    const out = Object.assign({}, legacy);
    for (const r of cache.values()) {
      if (r.deleted || typeof r.id !== 'string' || !r.id.startsWith(SETTING_PREFIX) || !r.data) continue;
      const k = r.id.slice(SETTING_PREFIX.length);
      if (Object.prototype.hasOwnProperty.call(legacy, k) && legacyTs > (Number(r.updatedAt) || 0)) continue;
      out[k] = r.data.v;
    }
    const local = getLocalSettings();
    for (const k of LOCAL_ONLY_SETTING_KEYS) {
      if (local[k] !== undefined) out[k] = local[k];
      else if (out[k] && typeof out[k] === 'object') out[k] = Object.assign({}, out[k], { webdavPass: '' });
    }
    savedSettingsMemo = out;
    savedSettingsMemoVersion = settingsVersion;
    return out;
  }
  let listeners = new Set();
  const MAX_UNDO = 60;
  let undoStack = [];
  let redoStack = [];
  let isReplayingHistory = false;
  let lastHistoryTxTime = 0;

  function cloneRec(rec) {
    return rec ? JSON.parse(JSON.stringify(rec)) : null;
  }

  function normalizeCatName(c) {
    const s = String(c || '').trim();
    return s.toLowerCase() === 'deen' ? 'Dīn' : s;
  }

  function recordHistoryEntry(id, beforeRec, afterRec) {
    if (isReplayingHistory) return;
    const now = Date.now();
    const top = undoStack[undoStack.length - 1];
    if (top && (now - lastHistoryTxTime) <= 180) {
      if (!top.changes[id]) {
        top.changes[id] = { before: cloneRec(beforeRec), after: cloneRec(afterRec) };
      } else {
        top.changes[id].after = cloneRec(afterRec);
      }
      lastHistoryTxTime = now;
    } else {
      undoStack.push({
        ts: now,
        changes: { [id]: { before: cloneRec(beforeRec), after: cloneRec(afterRec) } },
      });
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      lastHistoryTxTime = now;
    }
    redoStack = [];
  }

  function idbClearAll() {
    if (pendingWriteTimer) {
      clearTimeout(pendingWriteTimer);
      pendingWriteTimer = null;
    }
    pendingWriteMap.clear();
    return new Promise((resolve) => {
      if (!idb) {
        try { localStorage.removeItem('mizan_fallback_records'); } catch (_) {}
        resolve();
        return;
      }
      const tx = idb.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  function openIDB() {
    return new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        resolve(val);
      };
      const guard = setTimeout(() => done(null), 2500);
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          try {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
              store.createIndex('type', 'type', { unique: false });
              store.createIndex('updatedAt', 'updatedAt', { unique: false });
            }
          } catch (_) {}
        };
        req.onsuccess = () => done(req.result);
        req.onerror = () => done(null);
        req.onblocked = () => done(null);
      } catch (_) {
        done(null);
      }
    });
  }

  function idbGetAll() {
    return new Promise((resolve) => {
      if (!idb) {
        try {
          const raw = localStorage.getItem('mizan_fallback_records');
          resolve(raw ? JSON.parse(raw) : []);
        } catch (_) {
          resolve([]);
        }
        return;
      }
      const tx = idb.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  let pendingWriteMap = new Map();
  let pendingWriteTimer = null;

  function flushPendingWrites() {
    if (pendingWriteTimer) {
      clearTimeout(pendingWriteTimer);
      pendingWriteTimer = null;
    }
    if (!pendingWriteMap.size) return Promise.resolve();
    const batch = Array.from(pendingWriteMap.values());
    pendingWriteMap.clear();
    return idbPutBatch(batch);
  }

  function scheduleIdbWrite(rec) {
    if (!rec || !rec.id) return;
    pendingWriteMap.set(rec.id, rec);
    if (!pendingWriteTimer) {
      pendingWriteTimer = setTimeout(() => {
        flushPendingWrites();
      }, 60);
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => { flushPendingWrites(); });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) flushPendingWrites();
      });
    }
  }

  function idbPutBatch(records) {
    return new Promise((resolve) => {
      if (!records.length) {
        resolve();
        return;
      }
      if (!idb) {
        try {
          localStorage.setItem('mizan_fallback_records', JSON.stringify(Array.from(cache.values())));
        } catch (_) {}
        resolve();
        return;
      }
      try {
        const tx = idb.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const r of records) store.put(r);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  }

  function getDeviceMeta() {
    try {
      const parsed = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      return Object.assign({}, parsed, {
        syncUrl: parsed.syncUrl || '',
        syncToken: parsed.syncToken || '',
        autoSync: parsed.autoSync !== false,
        lastSyncAt: parsed.lastSyncAt || 0,
        lastSyncServerTime: parsed.lastSyncServerTime || 0,
        seeded: Boolean(parsed.seeded),
        seededRewards: Boolean(parsed.seededRewards),
        deviceName: parsed.deviceName || (window.MizanAndroid ? safeCall(() => window.MizanAndroid.getDeviceName(), 'Android Phone') : 'PC Desktop'),
      });
    } catch (_) {
      return {
        syncUrl: '',
        syncToken: '',
        autoSync: true,
        lastSyncAt: 0,
        lastSyncServerTime: 0,
        seeded: false,
        seededRewards: false,
        deviceName: 'Device',
      };
    }
  }

  function setDeviceMeta(patch) {
    const cur = getDeviceMeta();
    const next = Object.assign({}, cur, patch);
    try {
      localStorage.setItem(META_KEY, JSON.stringify(next));
    } catch (_) {}
    return next;
  }

  function safeCall(fn, fallback) {
    try {
      return fn() || fallback;
    } catch (_) {
      return fallback;
    }
  }

  function notify(source) {
    for (const fn of listeners) {
      try {
        fn(source);
      } catch (e) {
        console.error('Store listener error', e);
      }
    }
  }

  function uid(prefix) {
    const rnd = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now().toString(36)}_${rnd}`;
  }

  async function init() {
    try {
      idb = await openIDB();
    } catch (_) {
      idb = null;
    }
    const existing = await idbGetAll();
    cache.clear();
    for (const r of existing) cache.set(r.id, r);

    const meta = getDeviceMeta();
    const seedTs = 1000;
    const batch = [];

    if (cache.size === 0 && !meta.seeded) {
      for (const d of DEFAULT_DEEDS) {
        batch.push({
          id: `deed_def:${d.id}`,
          type: 'deed_def',
          data: Object.assign({}, d),
          updatedAt: seedTs,
          deleted: false,
        });
      }
      for (const h of DEFAULT_HABITS) {
        batch.push({
          id: `habit_def:${h.id}`,
          type: 'habit_def',
          data: Object.assign({}, h, { createdDate: window.MizanIslamic.toDateStr(new Date()) }),
          updatedAt: seedTs,
          deleted: false,
        });
      }
      for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
        batch.push({
          id: `qada:${p}`,
          type: 'qada',
          data: { prayer: p, count: 0 },
          updatedAt: seedTs,
          deleted: false,
        });
      }
      setDeviceMeta({ seeded: true });
    }

    // Ensure Ramaḍān Fast deed & Sunnah fastType upgrade cleanly on existing DBs
    const existingFast = cache.get('deed_def:deed_fast');
    if (existingFast && !existingFast.deleted && existingFast.data && !existingFast.data.fastType) {
      const upgradedFast = Object.assign({}, existingFast, {
        data: Object.assign({}, existingFast.data, { fastType: 'sunnah' }),
      });
      batch.push(upgradedFast);
    }
    if (!cache.has('deed_def:deed_ramadan_fast')) {
      const ramDef = DEFAULT_DEEDS.find(d => d.id === 'deed_ramadan_fast');
      if (ramDef) {
        batch.push({
          id: 'deed_def:deed_ramadan_fast',
          type: 'deed_def',
          data: Object.assign({}, ramDef),
          updatedAt: seedTs,
          deleted: false,
        });
      }
    }

    // Ensure Night Adhkār is automatically placed right under Evening Adhkār (no need to add from Presets!)
    const hasNightAdhkar = Array.from(cache.values()).some(r =>
      r.type === 'deed_def' && !r.deleted && r.data &&
      (r.id === 'deed_def:deed_night_adhkar' || String(r.data.title || '').toLowerCase().includes('night adhk'))
    );
    if (!hasNightAdhkar && !meta.seededNightAdhkar) {
      const nightDef = DEFAULT_DEEDS.find(d => d.id === 'deed_night_adhkar');
      if (nightDef) {
        const masaRec = cache.get('deed_def:deed_masa');
        const masaOrder = (masaRec && masaRec.data && Number.isFinite(masaRec.data.order)) ? masaRec.data.order : 2;
        batch.push({
          id: 'deed_def:deed_night_adhkar',
          type: 'deed_def',
          data: Object.assign({}, nightDef, { order: masaOrder + 0.5 }),
          updatedAt: nowTs(),
          deleted: false,
        });
        setDeviceMeta({ seededNightAdhkar: true });
      }
    }

    // Seed Reward Shop smoothly on both fresh installs and upgrades from v1.0/v1.1!
    const hasRewards = Array.from(cache.values()).some(r => r.type === 'reward_item');
    if (!hasRewards && !meta.seededRewards) {
      for (const rw of DEFAULT_REWARD_SHOP) {
        batch.push({
          id: `reward_item:${rw.id}`,
          type: 'reward_item',
          data: Object.assign({ claimedCount: 0 }, rw),
          updatedAt: seedTs,
          deleted: false,
        });
      }
      setDeviceMeta({ seededRewards: true });
    }

    if (batch.length) {
      for (const rec of batch) cache.set(rec.id, rec);
      await idbPutBatch(batch);
    }

    // One-time migration: split legacy settings:main into per-key records and move
    // device-specific backup config (incl. WebDAV password) out of synced data.
    const legacySettings = cache.get('settings:main');
    if (legacySettings && !legacySettings.deleted && legacySettings.data && !getDeviceMeta().settingsSplitV1) {
      const lts = Number(legacySettings.updatedAt) || seedTs;
      const mig = [];
      for (const [k, v] of Object.entries(legacySettings.data)) {
        if (LOCAL_ONLY_SETTING_KEYS.includes(k)) continue;
        const sid = SETTING_PREFIX + k;
        const ex = cache.get(sid);
        if (ex && Number(ex.updatedAt) >= lts) continue;
        mig.push({ id: sid, type: 'setting', data: { k, v }, updatedAt: lts, deleted: false });
      }
      const legacyBk = legacySettings.data.backupConfig;
      if (legacyBk && typeof legacyBk === 'object') {
        if (!getLocalSettings().backupConfig) setLocalSettings({ backupConfig: legacyBk });
        const scrubbedData = Object.assign({}, legacySettings.data);
        delete scrubbedData.backupConfig;
        mig.push(Object.assign({}, legacySettings, { data: scrubbedData, updatedAt: lts + 1 }));
      }
      for (const rec of mig) cache.set(rec.id, rec);
      if (mig.length) await idbPutBatch(mig);
      setDeviceMeta({ settingsSplitV1: true });
    }

    // One-time / ongoing cleanup: normalize any legacy 'Deen' category to 'Dīn' so duplicates never appear!
    const normBatch = [];
    for (const rec of cache.values()) {
      if (rec.deleted || !rec.data) continue;
      if ((rec.type === 'deed_def' || rec.type === 'habit_def' || rec.type === 'task') &&
          typeof rec.data.category === 'string' && rec.data.category.trim().toLowerCase() === 'deen') {
        const fixed = Object.assign({}, rec, {
          data: Object.assign({}, rec.data, { category: 'Dīn' }),
          updatedAt: Math.max(nowTs(), Number(rec.updatedAt || 0) + 1),
        });
        cache.set(rec.id, fixed);
        normBatch.push(fixed);
      } else if (rec.id === 'setting:habitCategories' || rec.id === 'setting:deedCategories') {
        const arr = rec.data.v;
        if (Array.isArray(arr)) {
          const out = [];
          const seen = new Set();
          for (const raw of arr) {
            const nm = normalizeCatName(raw);
            if (!nm || seen.has(nm.toLowerCase())) continue;
            seen.add(nm.toLowerCase());
            out.push(nm);
          }
          if (JSON.stringify(out) !== JSON.stringify(arr)) {
            const fixed = Object.assign({}, rec, { data: { k: rec.data.k, v: out }, updatedAt: Math.max(nowTs(), Number(rec.updatedAt || 0) + 1) });
            cache.set(rec.id, fixed);
            normBatch.push(fixed);
          }
        }
      } else if (rec.id === 'settings:main') {
        let changed = false;
        const cleanArr = (arr) => {
          if (!Array.isArray(arr)) return arr;
          const out = [];
          const seen = new Set();
          for (const raw of arr) {
            const nm = normalizeCatName(raw);
            if (!nm) continue;
            const k = nm.toLowerCase();
            if (!seen.has(k)) { seen.add(k); out.push(nm); }
            if (nm !== raw) changed = true;
          }
          if (out.length !== arr.length) changed = true;
          return out;
        };
        const nextH = cleanArr(rec.data.habitCategories);
        const nextD = cleanArr(rec.data.deedCategories);
        if (changed) {
          const fixed = Object.assign({}, rec, {
            data: Object.assign({}, rec.data, { habitCategories: nextH, deedCategories: nextD }),
            updatedAt: Math.max(nowTs(), Number(rec.updatedAt || 0) + 1),
          });
          cache.set(rec.id, fixed);
          normBatch.push(fixed);
        }
      }
    }
    if (normBatch.length) {
      await idbPutBatch(normBatch);
    }
  }

  function put(id, type, data, deleted) {
    const prev = cache.get(id) || null;
    const prevTs = prev ? (Number(prev.updatedAt) || 0) : 0;
    const rec = {
      id,
      type,
      data: data || {},
      updatedAt: Math.max(nowTs(), prevTs + 1),
      deleted: Boolean(deleted),
    };
    recordHistoryEntry(id, prev, rec);
    cache.set(id, rec);
    scheduleIdbWrite(rec);
    notify('local');
    return rec;
  }

  function remove(id) {
    const cur = cache.get(id);
    if (!cur) return;
    return put(id, cur.type, cur.data, true);
  }

  function undo() {
    if (!undoStack.length) return { ok: false };
    const tx = undoStack.pop();
    const batch = [];
    let baseTs = nowTs();
    isReplayingHistory = true;
    try {
      for (const [id, entry] of Object.entries(tx.changes)) {
        const cur = cache.get(id);
        const curTs = cur ? (Number(cur.updatedAt) || 0) : 0;
        const nextTs = Math.max(baseTs, curTs + 1);
        baseTs = nextTs + 1;
        if (entry.before) {
          const restored = Object.assign(cloneRec(entry.before), { updatedAt: nextTs });
          cache.set(id, restored);
          batch.push(restored);
        } else if (entry.after) {
          const tomb = Object.assign(cloneRec(entry.after), { deleted: true, updatedAt: nextTs });
          cache.set(id, tomb);
          batch.push(tomb);
        }
      }
      redoStack.push(tx);
      lastHistoryTxTime = 0;
      if (batch.length) {
        idbPutBatch(batch);
        notify('local');
      }
    } finally {
      isReplayingHistory = false;
    }
    return { ok: true, count: batch.length };
  }

  function redo() {
    if (!redoStack.length) return { ok: false };
    const tx = redoStack.pop();
    const batch = [];
    let baseTs = nowTs();
    isReplayingHistory = true;
    try {
      for (const [id, entry] of Object.entries(tx.changes)) {
        const cur = cache.get(id);
        const curTs = cur ? (Number(cur.updatedAt) || 0) : 0;
        const nextTs = Math.max(baseTs, curTs + 1);
        baseTs = nextTs + 1;
        if (entry.after) {
          const reapplied = Object.assign(cloneRec(entry.after), { updatedAt: nextTs });
          cache.set(id, reapplied);
          batch.push(reapplied);
        }
      }
      undoStack.push(tx);
      lastHistoryTxTime = 0;
      if (batch.length) {
        idbPutBatch(batch);
        notify('local');
      }
    } finally {
      isReplayingHistory = false;
    }
    return { ok: true, count: batch.length };
  }

  function canUndo() { return undoStack.length > 0; }
  function canRedo() { return redoStack.length > 0; }

  async function factoryResetAll() {
    clockOffset = 0;
    cache.clear();
    undoStack = [];
    redoStack = [];
    await idbClearAll();
    try {
      localStorage.removeItem(META_KEY);
      localStorage.removeItem('mizan_fallback_records');
      localStorage.removeItem(LOCAL_SETTINGS_KEY);
    } catch (_) {}
    await init();
    notify('local');
    return true;
  }

  function get(id) {
    const r = cache.get(id);
    if (!r || r.deleted) return null;
    return r.data;
  }

  function getRaw(id) {
    return cache.get(id) || null;
  }

  function listByType(type) {
    const out = [];
    for (const r of cache.values()) {
      if (r.type === type && !r.deleted) {
        out.push(Object.assign({ _id: r.id, _updatedAt: r.updatedAt }, r.data));
      }
    }
    return out;
  }

  function getSettings() {
    const saved = getSavedSettingsRaw();
    const mergedIq = {};
    for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      mergedIq[p] = Object.assign({}, DEFAULT_SETTINGS.iqamah[p], (saved.iqamah && saved.iqamah[p]) || {});
    }
    const habitCats = Array.isArray(saved.habitCategories) && saved.habitCategories.length
      ? saved.habitCategories.slice()
      : DEFAULT_SETTINGS.habitCategories.slice();
    const deedCats = Array.isArray(saved.deedCategories) && saved.deedCategories.length
      ? saved.deedCategories.slice()
      : DEFAULT_SETTINGS.deedCategories.slice();
    const defSecOrder = DEFAULT_SETTINGS.todaySectionOrder;
    const savedOrder = Array.isArray(saved.todaySectionOrder) ? saved.todaySectionOrder.filter(k => defSecOrder.includes(k)) : [];
    const mergedOrder = [...savedOrder, ...defSecOrder.filter(k => !savedOrder.includes(k))];
    const mergedPrayerSubs = {};
    for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const arr = saved.prayerSubtasks && Array.isArray(saved.prayerSubtasks[p]) ? saved.prayerSubtasks[p] : [];
      mergedPrayerSubs[p] = arr.map(s => Object.assign({}, s));
    }
    return Object.assign({}, DEFAULT_SETTINGS, saved, {
      deedCardStyle: saved.deedCardStyle || DEFAULT_SETTINGS.deedCardStyle,
      layoutPreset: saved.layoutPreset || DEFAULT_SETTINGS.layoutPreset,
      sidebarStyle: saved.sidebarStyle || DEFAULT_SETTINGS.sidebarStyle,
      sideDockHidden: saved.sideDockHidden !== undefined ? Boolean(saved.sideDockHidden) : DEFAULT_SETTINGS.sideDockHidden,
      contentWidth: saved.contentWidth || DEFAULT_SETTINGS.contentWidth,
      glassGlowSize: saved.glassGlowSize || DEFAULT_SETTINGS.glassGlowSize,
      cardDepth: saved.cardDepth || DEFAULT_SETTINGS.cardDepth,
      showCelestialShine: saved.showCelestialShine !== undefined ? Boolean(saved.showCelestialShine) : DEFAULT_SETTINGS.showCelestialShine,
      perfMode: saved.perfMode !== undefined ? Boolean(saved.perfMode) : DEFAULT_SETTINGS.perfMode,
      habitReplacementColor: typeof saved.habitReplacementColor === 'string' ? saved.habitReplacementColor : DEFAULT_SETTINGS.habitReplacementColor,
      habitPenaltyColor: typeof saved.habitPenaltyColor === 'string' ? saved.habitPenaltyColor : DEFAULT_SETTINGS.habitPenaltyColor,
      itemIconSize: ['compact', 'balanced', 'large'].includes(saved.itemIconSize) ? saved.itemIconSize : DEFAULT_SETTINGS.itemIconSize,
      heroPrayerTimesSize: ['compact', 'balanced', 'large'].includes(saved.heroPrayerTimesSize) ? saved.heroPrayerTimesSize : DEFAULT_SETTINGS.heroPrayerTimesSize,
      textSize: ['xs', 'sm', 'default', 'lg', 'xl'].includes(saved.textSize) ? saved.textSize : DEFAULT_SETTINGS.textSize,
      showStreakBadges: saved.showStreakBadges !== undefined ? Boolean(saved.showStreakBadges) : DEFAULT_SETTINGS.showStreakBadges,
      welcomeDismissed: saved.welcomeDismissed !== undefined ? Boolean(saved.welcomeDismissed) : DEFAULT_SETTINGS.welcomeDismissed,
      todaySectionOrder: mergedOrder,
      prayerOffsets: Object.assign({}, DEFAULT_SETTINGS.prayerOffsets, saved.prayerOffsets || {}),
      iqamah: mergedIq,
      notifications: Object.assign({}, DEFAULT_SETTINGS.notifications, saved.notifications || {}),
      autoSilent: Object.assign({}, DEFAULT_SETTINGS.autoSilent, saved.autoSilent || {}, {
        durations: Object.assign({}, DEFAULT_SETTINGS.autoSilent.durations, (saved.autoSilent && saved.autoSilent.durations) || {}),
      }),
      displayConfig: Object.assign({}, DEFAULT_SETTINGS.displayConfig, saved.displayConfig || {}),
      backupConfig: Object.assign({}, DEFAULT_SETTINGS.backupConfig, saved.backupConfig || {}),
      progressWidgets: Object.assign({}, DEFAULT_SETTINGS.progressWidgets, saved.progressWidgets || {}),
      fardButtons: Object.assign({}, DEFAULT_SETTINGS.fardButtons, saved.fardButtons || {}),
      naflConfig: Object.assign({}, DEFAULT_SETTINGS.naflConfig, saved.naflConfig || {}),
      visibleTabs: Object.assign({}, DEFAULT_SETTINGS.visibleTabs, saved.visibleTabs || {}),
      keybinds: Object.assign({}, DEFAULT_KEYBINDS, saved.keybinds || {}),
      prayerSubtasks: mergedPrayerSubs,
      tabMeta: Object.assign({}, (saved.tabMeta && typeof saved.tabMeta === 'object') ? saved.tabMeta : {}),
      sectionMeta: Object.assign({}, (saved.sectionMeta && typeof saved.sectionMeta === 'object') ? saved.sectionMeta : {}),
      tabSections: Object.assign({}, (saved.tabSections && typeof saved.tabSections === 'object') ? saved.tabSections : {}),
      habitCategories: habitCats,
      deedCategories: deedCats,
      categoryColors: Object.assign({}, (saved.categoryColors && typeof saved.categoryColors === 'object') ? saved.categoryColors : {}),
      customTabs: Array.isArray(saved.customTabs) ? saved.customTabs.map(t => Object.assign({}, t, {
        widgets: Array.isArray(t.widgets) ? t.widgets.map(w => Object.assign({}, w)) : [],
      })) : [],
    });
  }

  function updateSettings(patch) {
    const cur = getSettings();
    const next = Object.assign({}, cur, patch);
    const localPatch = {};
    for (const k of Object.keys(patch || {})) {
      const v = patch[k];
      if (v === undefined) continue;
      if (LOCAL_ONLY_SETTING_KEYS.includes(k)) { localPatch[k] = v; continue; }
      // Compare against the effective value (which may come from a newer legacy record)
      if (JSON.stringify(cur[k]) === JSON.stringify(v)) continue;
      const id = SETTING_PREFIX + k;
      const prev = cache.get(id) || null;
      const legacyRec = cache.get('settings:main');
      const legacyTs = legacyRec && legacyRec.data && Object.prototype.hasOwnProperty.call(legacyRec.data, k) ? Number(legacyRec.updatedAt) || 0 : 0;
      const rec = {
        id,
        type: 'setting',
        data: { k, v: JSON.parse(JSON.stringify(v)) },
        // must be newer than both the old per-key record and any legacy record it overrides
        updatedAt: Math.max(nowTs(), (prev ? Number(prev.updatedAt) || 0 : 0) + 1, legacyTs + 1),
        deleted: false,
      };
      recordHistoryEntry(id, prev, rec);
      cache.set(id, rec);
      scheduleIdbWrite(rec);
      notify('local');
    }
    if (Object.keys(localPatch).length) setLocalSettings(localPatch);
    return next;
  }

  function resetSettingsToDefault() {
    const cur = getSettings();
    const fresh = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    if (cur.userName) fresh.userName = cur.userName;
    updateSettings(fresh);
    return fresh;
  }

  function applyLayoutPreset(presetId) {
    const preset = LAYOUT_PRESETS.find(p => p.id === presetId);
    if (!preset) return null;
    const cur = getSettings();
    const p = preset.patch || {};
    const nextPatch = Object.assign({}, p);
    if (p.fardButtons) {
      nextPatch.fardButtons = Object.assign({}, cur.fardButtons, p.fardButtons);
    }
    if (p.displayConfig) {
      nextPatch.displayConfig = Object.assign({}, cur.displayConfig, p.displayConfig);
    }
    if (Array.isArray(p.todaySectionOrder)) {
      nextPatch.todaySectionOrder = p.todaySectionOrder.slice();
    }
    return updateSettings(nextPatch);
  }

  // Saved Settings Presets CRUD (Synced & backed up via 'settings_preset' records!)
  // Captures all visual, typography, layout, widget, sky, glow, motion & perf settings
  // while NEVER touching personal prayer location, offsets, masjid, userName, backups or prayerSubtasks.
  const PRESET_CAPTURE_KEYS = [
    // Theme & Atmosphere
    'themePreset', 'surface', 'accent', 'ambientBackdrop', 'ornamentMode',
    'radiusStyle', 'glassBlur', 'borderCrispness', 'glowLevel', 'glassGlowSize',
    'cardDepth', 'showCelestialShine', 'skyPreviewMode', 'privacyBlur',
    // Typography & Scale
    'fontStyle', 'headingFont', 'arabicFont', 'fineTune', 'historyButtons',
    'textSize', 'uiScale', 'arabicScale', 'showArabic',
    'itemIconSize', 'density',
    // Motion, Performance & Audio
    'perfMode', 'reducedMotion', 'animSpeed', 'showBootAnim', 'bootAnimStyle',
    'bootAnimSpeed', 'soundEnabled',
    // Layout & Workspace
    'layoutPreset', 'simpleMode', 'simpleToggle', 'simpleTogglePos', 'simpleToggleFade',
    'zoomIndicator', 'zoomIndicatorPos', 'zoomIndicatorTime', 'zoomGlowSaver', 'deedCardStyle', 'sidebarStyle', 'sideDockHidden',
    'contentWidth', 'bottomNavStyle', 'heroPrayerTimesSize', 'use24h',
    'progressStyle', 'rawatibMode',
    // Today & Widget Visibility / Labels / Order
    'showHeroCard', 'showFardSection', 'showDeedsSection', 'showStakesBanner',
    'showJumuahSection', 'showGreeting', 'showMoonOrb', 'showLocationRow',
    'showProgressRing', 'showAstrolabe', 'showCountdownBar', 'showSunnahTimes',
    'showPrayerStrip', 'showIslamicBadges', 'showNaflSection', 'showWisdomBar',
    'showTasksSection', 'showPrayerSubtasks', 'showStreakBadges', 'enableStakes',
    'showHabitReplacement', 'habitReplacementLabel', 'habitReplacementColor',
    'showHabitPenalty', 'habitPenaltyLabel', 'habitPenaltyColor',
    'todaySectionOrder', 'tabOrder',
    // Nested Visual / Widget Configs
    'fardButtons', 'naflConfig', 'displayConfig', 'progressWidgets',
    'visibleTabs', 'tabSections',
  ];

  function getSavedSettingsPresets() {
    return listByType('settings_preset').sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  }

  function saveSettingsPreset(rawName, existingId) {
    const cleanExisting = existingId ? String(existingId).replace(/^settings_preset:/, '').trim() : '';
    const existing = cleanExisting ? get(`settings_preset:${cleanExisting}`) : null;
    const cleanName = String(rawName || '').trim().slice(0, 42) || (existing && existing.name) || 'My Preset';
    const cur = getSettings();
    const snapshot = {};
    for (const k of PRESET_CAPTURE_KEYS) {
      if (cur[k] !== undefined) {
        snapshot[k] = JSON.parse(JSON.stringify(cur[k]));
      }
    }
    const id = cleanExisting || uid('preset');
    const prevMaxSavedAt = getSavedSettingsPresets().reduce((mx, p) => Math.max(mx, Number(p.savedAt) || 0), 0);
    const record = {
      id,
      name: cleanName,
      savedAt: Math.max(Date.now(), prevMaxSavedAt + 1),
      surface: cur.surface,
      accent: cur.accent,
      layoutPreset: cur.layoutPreset,
      themePreset: cur.themePreset,
      snapshot,
    };
    put(`settings_preset:${id}`, 'settings_preset', record, false);
    return record;
  }

  function applySavedSettingsPreset(presetId) {
    const cleanId = String(presetId || '').replace(/^settings_preset:/, '').trim();
    if (!cleanId) return null;
    const preset = get(`settings_preset:${cleanId}`);
    if (!preset || !preset.snapshot || typeof preset.snapshot !== 'object') return null;
    const cur = getSettings();
    const snap = preset.snapshot;
    const patch = {};
    const nestedMergeKeys = ['fardButtons', 'naflConfig', 'displayConfig', 'progressWidgets', 'visibleTabs'];
    for (const k of PRESET_CAPTURE_KEYS) {
      if (snap[k] === undefined) continue;
      if (nestedMergeKeys.includes(k)) {
        if (snap[k] && typeof snap[k] === 'object' && !Array.isArray(snap[k])) {
          patch[k] = Object.assign({}, DEFAULT_SETTINGS[k] || {}, cur[k] || {}, JSON.parse(JSON.stringify(snap[k])));
        }
      } else if (k === 'tabSections') {
        if (snap.tabSections && typeof snap.tabSections === 'object' && !Array.isArray(snap.tabSections)) {
          patch.tabSections = JSON.parse(JSON.stringify(snap.tabSections));
        }
      } else if (Array.isArray(snap[k])) {
        patch[k] = snap[k].slice();
      } else {
        patch[k] = snap[k];
      }
    }
    updateSettings(patch);
    return preset;
  }

  function deleteSavedSettingsPreset(presetId) {
    const cleanId = String(presetId || '').replace(/^settings_preset:/, '').trim();
    if (!cleanId) return false;
    remove(`settings_preset:${cleanId}`);
    return true;
  }

  function getHabitCategories() {
    const base = getSettings().habitCategories;
    const out = [];
    const seen = new Set();
    const pushNorm = (raw) => {
      const nm = normalizeCatName(raw);
      if (!nm) return;
      const k = nm.toLowerCase();
      if (!seen.has(k)) { seen.add(k); out.push(nm); }
    };
    for (const c of base) pushNorm(c);
    for (const h of listByType('habit_def')) {
      if (h.category && !h.archived) pushNorm(h.category);
    }
    return out;
  }

  function addHabitCategory(rawName) {
    const name = normalizeCatName(String(rawName || '').trim().slice(0, 32));
    if (!name) return null;
    const cur = getSettings().habitCategories;
    if (!cur.some(c => normalizeCatName(c).toLowerCase() === name.toLowerCase())) {
      updateSettings({ habitCategories: [...cur, name] });
    }
    return name;
  }

  function removeHabitCategory(name) {
    const targetNorm = normalizeCatName(name).toLowerCase();
    const allCats = getHabitCategories();
    const next = allCats.filter(c => normalizeCatName(c).toLowerCase() !== targetNorm);
    if (!next.length) return { ok: false, reason: 'Keep at least one category' };
    const fallback = next[0];
    let reassigned = 0;
    const now = nowTs();
    const batch = [];
    for (const rec of cache.values()) {
      if (rec.deleted || rec.type !== 'habit_def' || !rec.data) continue;
      if (normalizeCatName(rec.data.category || '').toLowerCase() === targetNorm) {
        const prev = cloneRec(rec);
        const updated = {
          id: rec.id,
          type: rec.type,
          data: Object.assign({}, rec.data, { category: fallback }),
          updatedAt: now + reassigned + 1,
          deleted: false,
        };
        recordHistoryEntry(rec.id, prev, updated);
        cache.set(rec.id, updated);
        batch.push(updated);
        reassigned++;
      }
    }
    if (batch.length) idbPutBatch(batch);
    updateSettings({ habitCategories: next });
    return { ok: true, fallback, reassigned };
  }

  function getDeedCategories() {
    const base = getSettings().deedCategories;
    const out = [];
    const seen = new Set();
    const pushNorm = (raw) => {
      const nm = normalizeCatName(raw);
      if (!nm) return;
      const k = nm.toLowerCase();
      if (!seen.has(k)) { seen.add(k); out.push(nm); }
    };
    for (const c of base) pushNorm(c);
    for (const d of listByType('deed_def')) {
      if (d.category) pushNorm(d.category);
    }
    return out;
  }

  function addDeedCategory(rawName) {
    const name = normalizeCatName(String(rawName || '').trim().slice(0, 32));
    if (!name) return null;
    const cur = getSettings().deedCategories;
    if (!cur.some(c => normalizeCatName(c).toLowerCase() === name.toLowerCase())) {
      updateSettings({ deedCategories: [...cur, name] });
    }
    return name;
  }

  function removeDeedCategory(name) {
    const targetNorm = normalizeCatName(name).toLowerCase();
    const allCats = getDeedCategories();
    const next = allCats.filter(c => normalizeCatName(c).toLowerCase() !== targetNorm);
    if (!next.length) return { ok: false, reason: 'Keep at least one category' };
    const fallback = next[0];
    let reassigned = 0;
    const now = nowTs();
    const batch = [];
    for (const rec of cache.values()) {
      if (rec.deleted || rec.type !== 'deed_def' || !rec.data) continue;
      if (normalizeCatName(rec.data.category || '').toLowerCase() === targetNorm) {
        const prev = cloneRec(rec);
        const updated = {
          id: rec.id,
          type: rec.type,
          data: Object.assign({}, rec.data, { category: fallback }),
          updatedAt: now + reassigned + 1,
          deleted: false,
        };
        recordHistoryEntry(rec.id, prev, updated);
        cache.set(rec.id, updated);
        batch.push(updated);
        reassigned++;
      }
    }
    if (batch.length) idbPutBatch(batch);
    updateSettings({ deedCategories: next });
    return { ok: true, fallback, reassigned };
  }

  // Category & Per-Item Color-Coding Helpers
  function getCategoryColor(catName) {
    if (!catName) return '';
    const map = getSettings().categoryColors || {};
    const nm = normalizeCatName(catName);
    if (map[nm]) return map[nm];
    const low = nm.toLowerCase();
    for (const [k, v] of Object.entries(map)) {
      if (normalizeCatName(k).toLowerCase() === low && v) return v;
    }
    return '';
  }

  function setCategoryColor(catName, hex) {
    const nm = normalizeCatName(catName);
    if (!nm) return;
    const nextMap = Object.assign({}, getSettings().categoryColors || {});
    if (!hex) delete nextMap[nm];
    else nextMap[nm] = String(hex).trim();
    updateSettings({ categoryColors: nextMap });
  }

  function resolveItemColor(item) {
    if (!item) return '';
    if (item.color && typeof item.color === 'string' && item.color.trim()) return item.color.trim();
    return getCategoryColor(item.category || '');
  }

  // Custom User Tabs (Modular Widget Spaces — Syncs via settings:main!)
  function getCustomTabs() {
    return getSettings().customTabs || [];
  }

  function getCustomTabById(tabId) {
    const cleanId = String(tabId || '').replace(/^custom:/, '');
    return getCustomTabs().find(t => t.id === cleanId) || null;
  }

  function saveCustomTab(tabObj) {
    if (!tabObj || !tabObj.name) return null;
    const tabs = getCustomTabs().slice();
    const id = tabObj.id || uid('ctab');
    const clean = {
      id,
      name: String(tabObj.name).trim().slice(0, 26),
      icon: tabObj.icon || 'sparkles',
      customSymbol: String(tabObj.customSymbol || '').trim().slice(0, 4),
      customImage: tabObj.customImage || '',
      color: String(tabObj.color || '').trim(),
      widgets: Array.isArray(tabObj.widgets)
        ? tabObj.widgets.map(w => ({ id: String(w.id), enabled: w.enabled !== false }))
        : [],
    };
    const idx = tabs.findIndex(t => t.id === id);
    if (idx >= 0) tabs[idx] = clean;
    else tabs.push(clean);
    updateSettings({ customTabs: tabs });
    return clean;
  }

  function deleteCustomTab(tabId) {
    const cleanId = String(tabId || '').replace(/^custom:/, '');
    const tabs = getCustomTabs().filter(t => t.id !== cleanId);
    updateSettings({ customTabs: tabs });
  }

  function moveCustomTab(tabId, dir) {
    const cleanId = String(tabId || '').replace(/^custom:/, '');
    const tabs = getCustomTabs().slice();
    const idx = tabs.findIndex(t => t.id === cleanId);
    const target = idx + (parseInt(dir, 10) || 0);
    if (idx === -1 || target < 0 || target >= tabs.length) return;
    const [item] = tabs.splice(idx, 1);
    tabs.splice(target, 0, item);
    updateSettings({ customTabs: tabs });
  }

  const DEFAULT_TAB_ORDER = ['today', 'display', 'calendar', 'habits', 'deeds', 'reflect', 'progress'];

  function getTabOrder() {
    const raw = getSettings().tabOrder;
    const base = Array.isArray(raw) ? raw.filter(id => DEFAULT_TAB_ORDER.includes(id)) : [];
    for (const id of DEFAULT_TAB_ORDER) {
      if (!base.includes(id)) base.push(id);
    }
    return base;
  }

  function moveNavTab(tabId, dir) {
    const order = getTabOrder().slice();
    const idx = order.indexOf(tabId);
    const target = idx + (parseInt(dir, 10) || 0);
    if (idx === -1 || target < 0 || target >= order.length) return;
    const [item] = order.splice(idx, 1);
    order.splice(target, 0, item);
    updateSettings({ tabOrder: order });
  }

  function resetNavTabOrder() {
    updateSettings({ tabOrder: DEFAULT_TAB_ORDER.slice() });
  }

  // Built-in Tab Remove / Re-add (guards against removing the very last tab!)
  function setBuiltInTabVisible(tabId, isVisible) {
    if (!DEFAULT_TAB_ORDER.includes(tabId)) return { ok: false, reason: 'Unknown tab' };
    const s = getSettings();
    const curVis = Object.assign({}, s.visibleTabs || {});
    for (const id of DEFAULT_TAB_ORDER) {
      if (curVis[id] === undefined) curVis[id] = true;
    }
    if (!isVisible) {
      const visibleCount = DEFAULT_TAB_ORDER.filter(id => curVis[id] !== false).length + (s.customTabs || []).length;
      if (visibleCount <= 1) {
        return { ok: false, reason: 'Keep at least one active tab in the navigation bar' };
      }
    }
    curVis[tabId] = Boolean(isVisible);
    updateSettings({ visibleTabs: curVis });
    return { ok: true, visibleTabs: curVis };
  }

  function restoreAllBuiltInTabs() {
    const next = {};
    for (const id of DEFAULT_TAB_ORDER) next[id] = true;
    updateSettings({ visibleTabs: next });
    return next;
  }

  // Custom Tab & Section Names / Icons (Click-to-Customize Studio)
  function getTabMeta(tabId, fallbackName, fallbackIcon) {
    const map = getSettings().tabMeta || {};
    const m = map[tabId];
    return {
      name: (m && typeof m.name === 'string' && m.name.trim()) ? m.name.trim() : fallbackName,
      icon: (m && m.icon) ? m.icon : fallbackIcon,
      customSymbol: (m && m.customSymbol) ? m.customSymbol : '',
      customImage: (m && m.customImage) ? m.customImage : '',
      isCustomized: Boolean(m && (m.name || m.icon || m.customSymbol || m.customImage)),
    };
  }

  function setTabMeta(tabId, patch) {
    const next = Object.assign({}, getSettings().tabMeta || {});
    if (!patch) {
      delete next[tabId];
    } else {
      next[tabId] = {
        name: String(patch.name || '').trim().slice(0, 28),
        icon: String(patch.icon || '').trim(),
        customSymbol: String(patch.customSymbol || '').trim().slice(0, 4),
        customImage: patch.customImage || '',
      };
    }
    updateSettings({ tabMeta: next });
  }

  function getSectionMeta(secId, fallbackName, fallbackIcon) {
    const map = getSettings().sectionMeta || {};
    const m = map[secId];
    return {
      name: (m && typeof m.name === 'string' && m.name.trim()) ? m.name.trim() : fallbackName,
      icon: (m && m.icon) ? m.icon : fallbackIcon,
      customSymbol: (m && m.customSymbol) ? m.customSymbol : '',
      customImage: (m && m.customImage) ? m.customImage : '',
      isCustomized: Boolean(m && (m.name || m.icon || m.customSymbol || m.customImage)),
    };
  }

  function setSectionMeta(secId, patch) {
    const next = Object.assign({}, getSettings().sectionMeta || {});
    if (!patch) {
      delete next[secId];
    } else {
      next[secId] = {
        name: String(patch.name || '').trim().slice(0, 36),
        icon: String(patch.icon || '').trim(),
        customSymbol: String(patch.customSymbol || '').trim().slice(0, 4),
        customImage: patch.customImage || '',
      };
    }
    updateSettings({ sectionMeta: next });
  }

  // Per-Tab Section Ordering & Visibility (Habits, Deeds, Calendar, Reflect, Progress)
  function getTabSections(tabKey, defaultIds) {
    const savedMap = getSettings().tabSections || {};
    const raw = Array.isArray(savedMap[tabKey]) ? savedMap[tabKey] : [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      if (!item || !defaultIds.includes(item.id) || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push({ id: item.id, enabled: item.enabled !== false });
    }
    for (const id of defaultIds) {
      if (!seen.has(id)) out.push({ id, enabled: true });
    }
    return out;
  }

  function toggleTabSection(tabKey, defaultIds, secId) {
    const list = getTabSections(tabKey, defaultIds).map(it =>
      it.id === secId ? { id: it.id, enabled: !it.enabled } : it
    );
    const nextMap = Object.assign({}, getSettings().tabSections || {}, { [tabKey]: list });
    updateSettings({ tabSections: nextMap });
    return list;
  }

  function moveTabSection(tabKey, defaultIds, secId, dir) {
    const list = getTabSections(tabKey, defaultIds).slice();
    const idx = list.findIndex(it => it.id === secId);
    const target = idx + (parseInt(dir, 10) || 0);
    if (idx === -1 || target < 0 || target >= list.length) return list;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    const nextMap = Object.assign({}, getSettings().tabSections || {}, { [tabKey]: list });
    updateSettings({ tabSections: nextMap });
    return list;
  }

  function resetTabSections(tabKey) {
    const nextMap = Object.assign({}, getSettings().tabSections || {});
    delete nextMap[tabKey];
    updateSettings({ tabSections: nextMap });
  }

  // Farḍ Prayer Subtasks (Persistent checklist definitions + daily resetting checkmarks!)
  function getPrayerSubtasks(prayerId) {
    const map = getSettings().prayerSubtasks || {};
    return Array.isArray(map[prayerId]) ? map[prayerId].slice() : [];
  }

  function addPrayerSubtask(prayerId, title) {
    const clean = String(title || '').trim().slice(0, 100);
    if (!clean || !['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].includes(prayerId)) return null;
    const s = getSettings();
    const map = Object.assign({}, s.prayerSubtasks || {});
    const cur = Array.isArray(map[prayerId]) ? map[prayerId].slice() : [];
    const sub = { id: uid('psub'), title: clean };
    cur.push(sub);
    map[prayerId] = cur;
    updateSettings({ prayerSubtasks: map });
    return sub;
  }

  function removePrayerSubtask(prayerId, subId) {
    const s = getSettings();
    const map = Object.assign({}, s.prayerSubtasks || {});
    const cur = Array.isArray(map[prayerId]) ? map[prayerId] : [];
    map[prayerId] = cur.filter(x => x.id !== subId);
    updateSettings({ prayerSubtasks: map });
    return true;
  }

  function isPrayerSubtaskDone(dateStr, prayerId, subId) {
    const rec = get(`prayer_sub_log:${dateStr}:${prayerId}`);
    return Boolean(rec && rec.doneMap && rec.doneMap[subId]);
  }

  function togglePrayerSubtask(dateStr, prayerId, subId) {
    const rec = get(`prayer_sub_log:${dateStr}:${prayerId}`) || { date: dateStr, prayer: prayerId, doneMap: {} };
    const doneMap = Object.assign({}, rec.doneMap || {});
    const nextVal = !doneMap[subId];
    doneMap[subId] = nextVal;
    put(`prayer_sub_log:${dateStr}:${prayerId}`, 'prayer_sub_log', {
      date: dateStr,
      prayer: prayerId,
      doneMap,
    }, false);
    return nextVal;
  }

  // Daily Deed Subtasks (Stored on deed_def.subtasks + daily resetting checkmarks in deed_sub_log:${dateStr}:${deedId})
  function getDeedSubtasks(deedId) {
    if (!deedId) return [];
    const deed = get(`deed_def:${deedId}`);
    return deed && Array.isArray(deed.subtasks) ? deed.subtasks.map(s => Object.assign({}, s)) : [];
  }

  function addDeedSubtask(deedId, title) {
    if (!deedId) return null;
    const deed = get(`deed_def:${deedId}`);
    const clean = String(title || '').trim().slice(0, 120);
    if (!deed || !clean) return null;
    const sub = { id: uid('dsub'), title: clean };
    const nextSubs = Array.isArray(deed.subtasks) ? [...deed.subtasks, sub] : [sub];
    const nextDeed = Object.assign({}, deed, { subtasks: nextSubs });
    delete nextDeed._id;
    delete nextDeed._updatedAt;
    put(`deed_def:${deedId}`, 'deed_def', nextDeed, false);
    return sub;
  }

  function removeDeedSubtask(deedId, subId) {
    if (!deedId || !subId) return false;
    const deed = get(`deed_def:${deedId}`);
    if (!deed || !Array.isArray(deed.subtasks)) return false;
    const nextSubs = deed.subtasks.filter(s => s.id !== subId);
    const nextDeed = Object.assign({}, deed, { subtasks: nextSubs });
    delete nextDeed._id;
    delete nextDeed._updatedAt;
    put(`deed_def:${deedId}`, 'deed_def', nextDeed, false);
    return true;
  }

  function isDeedSubtaskDone(dateStr, deedId, subId) {
    if (!dateStr || !deedId || !subId) return false;
    const rec = get(`deed_sub_log:${dateStr}:${deedId}`);
    return Boolean(rec && rec.doneMap && rec.doneMap[subId]);
  }

  function toggleDeedSubtask(dateStr, deedId, subId) {
    if (!dateStr || !deedId || !subId) return false;
    const rec = get(`deed_sub_log:${dateStr}:${deedId}`) || { date: dateStr, deedId, doneMap: {} };
    const doneMap = Object.assign({}, rec.doneMap || {});
    const nextVal = !doneMap[subId];
    doneMap[subId] = nextVal;
    put(`deed_sub_log:${dateStr}:${deedId}`, 'deed_sub_log', {
      date: dateStr,
      deedId,
      doneMap,
    }, false);
    return nextVal;
  }

  // Habit Subtasks (Stored on habit_def.subtasks + daily resetting checkmarks in habit_sub_log:${dateStr}:${habitId})
  function getHabitSubtasks(habitId) {
    if (!habitId) return [];
    const habit = get(`habit_def:${habitId}`);
    return habit && Array.isArray(habit.subtasks) ? habit.subtasks.map(s => Object.assign({}, s)) : [];
  }

  function addHabitSubtask(habitId, title) {
    if (!habitId) return null;
    const habit = get(`habit_def:${habitId}`);
    const clean = String(title || '').trim().slice(0, 120);
    if (!habit || !clean) return null;
    const sub = { id: uid('hsub'), title: clean };
    const nextSubs = Array.isArray(habit.subtasks) ? [...habit.subtasks, sub] : [sub];
    const nextHabit = Object.assign({}, habit, { subtasks: nextSubs });
    delete nextHabit._id;
    delete nextHabit._updatedAt;
    put(`habit_def:${habitId}`, 'habit_def', nextHabit, false);
    return sub;
  }

  function removeHabitSubtask(habitId, subId) {
    if (!habitId || !subId) return false;
    const habit = get(`habit_def:${habitId}`);
    if (!habit || !Array.isArray(habit.subtasks)) return false;
    const nextSubs = habit.subtasks.filter(s => s.id !== subId);
    const nextHabit = Object.assign({}, habit, { subtasks: nextSubs });
    delete nextHabit._id;
    delete nextHabit._updatedAt;
    put(`habit_def:${habitId}`, 'habit_def', nextHabit, false);
    return true;
  }

  function isHabitSubtaskDone(dateStr, habitId, subId) {
    if (!dateStr || !habitId || !subId) return false;
    const rec = get(`habit_sub_log:${dateStr}:${habitId}`);
    return Boolean(rec && rec.doneMap && rec.doneMap[subId]);
  }

  function toggleHabitSubtask(dateStr, habitId, subId) {
    if (!dateStr || !habitId || !subId) return false;
    const rec = get(`habit_sub_log:${dateStr}:${habitId}`) || { date: dateStr, habitId, doneMap: {} };
    const doneMap = Object.assign({}, rec.doneMap || {});
    const nextVal = !doneMap[subId];
    doneMap[subId] = nextVal;
    put(`habit_sub_log:${dateStr}:${habitId}`, 'habit_sub_log', {
      date: dateStr,
      habitId,
      doneMap,
    }, false);
    return nextVal;
  }

  // Reflect — Sunnah Before Sleep Daily Checklist (Stored in reflect_sleep:${dateStr})
  function isReflectSleepDone(dateStr, key) {
    if (!dateStr || !key) return false;
    const rec = get(`reflect_sleep:${dateStr}`);
    return Boolean(rec && rec.doneMap && rec.doneMap[key]);
  }

  function toggleReflectSleep(dateStr, key) {
    if (!dateStr || !key) return false;
    const rec = get(`reflect_sleep:${dateStr}`) || { date: dateStr, doneMap: {} };
    const doneMap = Object.assign({}, rec.doneMap || {});
    const nextVal = !doneMap[key];
    doneMap[key] = nextVal;
    put(`reflect_sleep:${dateStr}`, 'reflect_sleep', {
      date: dateStr,
      doneMap,
    }, false);
    return nextVal;
  }

  function reorderDeeds(orderedIds) {
    if (!Array.isArray(orderedIds) || !orderedIds.length) return;
    const now = nowTs();
    const batch = [];
    orderedIds.forEach((did, idx) => {
      const rec = cache.get(`deed_def:${did}`);
      if (!rec || rec.deleted) return;
      const prev = cloneRec(rec);
      const nextRec = {
        id: rec.id,
        type: rec.type,
        data: Object.assign({}, rec.data, { order: idx + 1 }),
        updatedAt: now + idx,
        deleted: false,
      };
      recordHistoryEntry(rec.id, prev, nextRec);
      cache.set(rec.id, nextRec);
      batch.push(nextRec);
    });
    if (batch.length) {
      idbPutBatch(batch);
      notify('local');
    }
  }

  async function restoreBackupRecords(backupRecords) {
    if (!Array.isArray(backupRecords) || !backupRecords.length) return 0;
    const now = nowTs();
    const batch = [];
    let count = 0;
    for (let i = 0; i < backupRecords.length; i++) {
      const r = backupRecords[i];
      if (!r || !r.id || !r.type) continue;
      const rec = {
        id: String(r.id),
        type: String(r.type),
        data: r.data || {},
        updatedAt: now + i,
        deleted: Boolean(r.deleted),
      };
      cache.set(rec.id, rec);
      batch.push(rec);
      count++;
    }
    if (batch.length) {
      await idbPutBatch(batch);
      notify('local');
    }
    return count;
  }

  function getAllRecords() {
    return Array.from(cache.values());
  }

  function getModifiedSince(sinceMs) {
    const out = [];
    for (const r of cache.values()) {
      if (r.updatedAt > sinceMs) out.push(r);
    }
    return out;
  }

  async function mergeRemoteRecords(remoteRecords) {
    if (!Array.isArray(remoteRecords) || !remoteRecords.length) return 0;
    const toWrite = [];
    for (const rec of remoteRecords) {
      if (!rec || !rec.id) continue;
      const local = cache.get(rec.id);
      if (!local || Number(rec.updatedAt) > Number(local.updatedAt)) {
        const cleanData = Object.assign({}, rec.data || {});
        if ((rec.type === 'deed_def' || rec.type === 'habit_def' || rec.type === 'task') && typeof cleanData.category === 'string') {
          cleanData.category = normalizeCatName(cleanData.category);
        }
        const normalized = {
          id: rec.id,
          type: rec.type || 'misc',
          data: cleanData,
          updatedAt: Number(rec.updatedAt) || nowTs(),
          deleted: Boolean(rec.deleted),
        };
        cache.set(rec.id, normalized);
        toWrite.push(normalized);
      }
    }
    if (toWrite.length) {
      await idbPutBatch(toWrite);
      notify('remote');
    }
    return toWrite.length;
  }

  function getFard(dateStr, prayerId) {
    return get(`fard:${dateStr}:${prayerId}`);
  }

  function setFard(dateStr, prayerId, payload) {
    const prev = getFard(dateStr, prayerId);
    const prevWasMissed = prev && prev.status === 'missed';
    const nextIsMissed = payload && payload.status === 'missed';

    if (!payload) {
      remove(`fard:${dateStr}:${prayerId}`);
      if (prevWasMissed) adjustQada(prayerId, -1);
      return;
    }

    put(`fard:${dateStr}:${prayerId}`, 'fard', Object.assign({ date: dateStr, prayer: prayerId }, payload), false);

    if (!prevWasMissed && nextIsMissed) adjustQada(prayerId, 1);
    else if (prevWasMissed && !nextIsMissed) adjustQada(prayerId, -1);
  }

  function getSunnah(dateStr, key) {
    return get(`sunnah:${dateStr}:${key}`);
  }

  function setSunnah(dateStr, key, data) {
    put(`sunnah:${dateStr}:${key}`, 'sunnah', Object.assign({ date: dateStr, key }, data), false);
  }

  function getDeedLog(dateStr, deedId) {
    return get(`deed_log:${dateStr}:${deedId}`);
  }

  function setDeedLog(dateStr, deedId, data) {
    put(`deed_log:${dateStr}:${deedId}`, 'deed_log', Object.assign({ date: dateStr, deedId }, data), false);
  }

  function getDeedTotals(deedId, daysWindow, todayStr) {
    let total = 0;
    let activeDays = 0;
    const cutoff = daysWindow ? window.MizanIslamic.addDays(todayStr || window.MizanIslamic.toDateStr(new Date()), -(daysWindow - 1)) : null;
    for (const r of cache.values()) {
      if (r.deleted || r.type !== 'deed_log') continue;
      const d = r.data;
      if (!d || d.deedId !== deedId) continue;
      if (cutoff && d.date && d.date < cutoff) continue;
      const val = Number(d.count) || (d.done ? 1 : 0);
      if (val > 0) {
        total += val;
        activeDays++;
      }
    }
    return { total, activeDays };
  }

  // Earliest logged date across prayers/deeds so Progress % never penalizes days before install!
  function getEarliestActivityDate(todayStr) {
    let earliest = todayStr;
    for (const r of cache.values()) {
      if (r.deleted) continue;
      if (r.type === 'fard' || r.type === 'deed_log' || r.type === 'sunnah') {
        const dt = r.data && r.data.date;
        if (dt && dt < earliest) earliest = dt;
      }
    }
    return earliest;
  }

  // =========================================================================
  // REWARDS & ACCOUNTABILITY (STAKES / MU'AQABAH) LEDGER
  // =========================================================================
  function getPointsBalance() {
    let sum = 0;
    for (const r of cache.values()) {
      if (r.deleted || r.type !== 'points_tx') continue;
      sum += Number(r.data && r.data.delta) || 0;
    }
    return Math.max(0, sum);
  }

  function setPointsTx(txId, delta, reason, dateStr) {
    if (!delta) {
      remove(`points_tx:${txId}`);
      return;
    }
    put(`points_tx:${txId}`, 'points_tx', {
      id: txId,
      delta: Number(delta),
      reason: reason || '',
      date: dateStr || window.MizanIslamic.toDateStr(new Date()),
    }, false);
  }

  function getRewardShop() {
    return listByType('reward_item').sort((a, b) => (Number(a.cost) || 0) - (Number(b.cost) || 0));
  }

  function getStakeEvents(kind, statusFilter) {
    return listByType('stake_event')
      .filter(ev => (!kind || ev.kind === kind) && (!statusFilter || ev.status === statusFilter))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function upsertStakeEvent(id, payload) {
    const existing = get(`stake_event:${id}`);
    if (existing && existing.status === 'completed') return existing;
    const next = Object.assign({
      id,
      status: 'pending',
      createdAt: Date.now(),
    }, existing || {}, payload);
    put(`stake_event:${id}`, 'stake_event', next, false);
    return next;
  }

  function resolveStakeEvent(id, nextStatus) {
    const cur = get(`stake_event:${id}`);
    if (!cur) return;
    put(`stake_event:${id}`, 'stake_event', Object.assign({}, cur, {
      status: nextStatus,
      resolvedAt: Date.now(),
    }), false);
  }

  // Sync a deed's completion status with its configured Reward & Points cleanly (idempotent!)
  function syncDeedStakeOutcome(dateStr, deedDef, isCompleted) {
    const settings = getSettings();
    if (!settings.enableStakes || !deedDef || !deedDef.stake || !deedDef.stake.enabled) return null;
    const pts = Math.max(0, Number(deedDef.stake.points) || 0);
    const txKey = `deed_${dateStr}_${deedDef.id}`;
    const rewKey = `rew_${dateStr}_${deedDef.id}`;

    if (isCompleted) {
      if (pts > 0 && !get(`points_tx:${txKey}`)) {
        setPointsTx(txKey, pts, `Completed: ${deedDef.title}`, dateStr);
      }
      if (deedDef.stake.rewardText && !get(`stake_event:${rewKey}`)) {
        upsertStakeEvent(rewKey, {
          kind: 'reward',
          sourceId: deedDef.id,
          sourceTitle: deedDef.title,
          text: deedDef.stake.rewardText,
          date: dateStr,
        });
      }
      return { pts, rewardText: deedDef.stake.rewardText || '' };
    } else {
      if (get(`points_tx:${txKey}`)) remove(`points_tx:${txKey}`);
      const rew = get(`stake_event:${rewKey}`);
      if (rew && rew.status === 'pending') remove(`stake_event:${rewKey}`);
      return null;
    }
  }

  // Gently check yesterday's missed staked deeds once per day (only if user has prior activity!)
  function evaluateYesterdayMissedStakes(todayStr) {
    const settings = getSettings();
    if (!settings.enableStakes) return 0;
    const yest = window.MizanIslamic.addDays(todayStr, -1);
    const earliest = getEarliestActivityDate(todayStr);
    // Only evaluate yesterday if user was already active on or before yesterday
    if (earliest > yest) return 0;

    const hijriYest = window.MizanIslamic.getHijriDate(yest, settings.hijriOffset);
    let created = 0;
    for (const d of getDeeds()) {
      if (!d.enabled || !d.stake || !d.stake.enabled || !d.stake.penaltyText) continue;
      if (!window.MizanIslamic.isDeedScheduledOn(d, yest, hijriYest)) continue;
      const log = getDeedLog(yest, d.id);
      const completed = log && (d.mode === 'counter' ? (Number(log.count) || 0) >= (Number(d.target) || 1) : Boolean(log.done));
      if (completed) continue;

      const penId = `pen_${yest}_${d.id}`;
      if (!getRaw(`stake_event:${penId}`)) {
        upsertStakeEvent(penId, {
          kind: 'penalty',
          sourceId: d.id,
          sourceTitle: `${d.title} (${yest})`,
          text: d.stake.penaltyText,
          date: yest,
        });
        created++;
      }
    }
    return created;
  }

  function getHabitLog(dateStr, habitId) {
    return get(`habit_log:${dateStr}:${habitId}`);
  }

  function setHabitLog(dateStr, habitId, data) {
    put(`habit_log:${dateStr}:${habitId}`, 'habit_log', Object.assign({ date: dateStr, habitId }, data), false);
  }

  function getQadaCounts() {
    const out = {};
    for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const r = get(`qada:${p}`);
      out[p] = r ? Math.max(0, Number(r.count) || 0) : 0;
    }
    return out;
  }

  function adjustQada(prayerId, delta) {
    const cur = get(`qada:${prayerId}`);
    const val = Math.max(0, (cur ? Number(cur.count) || 0 : 0) + delta);
    put(`qada:${prayerId}`, 'qada', { prayer: prayerId, count: val }, false);
    return val;
  }

  function setQadaCount(prayerId, value) {
    const val = Math.max(0, parseInt(value, 10) || 0);
    put(`qada:${prayerId}`, 'qada', { prayer: prayerId, count: val }, false);
    return val;
  }

  function getReflection(dateStr) {
    return get(`reflect:${dateStr}`);
  }

  function setReflection(dateStr, data) {
    put(`reflect:${dateStr}`, 'reflect', Object.assign({ date: dateStr }, data), false);
  }

  function getDeeds() {
    return listByType('deed_def').sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function getHabits(kind) {
    return listByType('habit_def')
      .filter(h => !h.archived && (!kind || h.kind === kind))
      .sort((a, b) => (a.order || 99) - (b.order || 99));
  }

  function getTasksForDate(dateStr) {
    const dt = window.MizanIslamic.parseDateStr(dateStr);
    const dow = dt.getDay();
    return listByType('task')
      .filter(t => {
        if (t.date === dateStr) return true;
        if (t.recurrence === 'daily' && t.date <= dateStr) return true;
        if (t.recurrence === 'weekdays' && dow >= 1 && dow <= 5 && t.date <= dateStr) return true;
        if (t.recurrence === 'weekends' && (dow === 0 || dow === 6) && t.date <= dateStr) return true;
        return false;
      })
      .sort((a, b) => {
        const ad = isTaskDoneOn(a, dateStr) ? 1 : 0;
        const bd = isTaskDoneOn(b, dateStr) ? 1 : 0;
        if (ad !== bd) return ad - bd;
        return (a.time || '99:99').localeCompare(b.time || '99:99');
      });
  }

  function isTaskDoneOn(task, dateStr) {
    if (!task.recurrence || task.recurrence === 'none') return Boolean(task.done);
    const log = get(`task_done:${dateStr}:${task.id}`);
    return Boolean(log && log.done);
  }

  function toggleTaskDone(task, dateStr) {
    if (!task.recurrence || task.recurrence === 'none') {
      const next = Object.assign({}, task, { done: !task.done });
      delete next._id;
      delete next._updatedAt;
      put(`task:${task.id}`, 'task', next, false);
      return next.done;
    }
    const existingLog = get(`task_done:${dateStr}:${task.id}`) || {};
    const cur = Boolean(existingLog.done);
    put(`task_done:${dateStr}:${task.id}`, 'task_done', {
      date: dateStr,
      taskId: task.id,
      done: !cur,
      subDone: Object.assign({}, existingLog.subDone || {}),
    }, false);
    return !cur;
  }

  function isSubtaskDoneOn(task, sub, dateStr) {
    if (!task || !sub) return false;
    if (!task.recurrence || task.recurrence === 'none') return Boolean(sub.done);
    const log = get(`task_done:${dateStr}:${task.id}`);
    return Boolean(log && log.subDone && log.subDone[sub.id]);
  }

  function toggleSubtaskDone(taskId, subId, dateStr) {
    const task = get(`task:${taskId}`);
    if (!task || !Array.isArray(task.subtasks)) return false;
    if (!task.recurrence || task.recurrence === 'none') {
      let nextVal = false;
      const nextSubs = task.subtasks.map(s => {
        if (s.id !== subId) return s;
        nextVal = !s.done;
        return Object.assign({}, s, { done: nextVal });
      });
      const nextTask = Object.assign({}, task, { subtasks: nextSubs });
      delete nextTask._id;
      delete nextTask._updatedAt;
      put(`task:${task.id}`, 'task', nextTask, false);
      return nextVal;
    }
    const log = get(`task_done:${dateStr}:${task.id}`) || { date: dateStr, taskId: task.id, done: false, subDone: {} };
    const subDone = Object.assign({}, log.subDone || {});
    const nextVal = !subDone[subId];
    subDone[subId] = nextVal;
    put(`task_done:${dateStr}:${task.id}`, 'task_done', {
      date: dateStr,
      taskId: task.id,
      done: Boolean(log.done),
      subDone,
    }, false);
    return nextVal;
  }

  function addSubtask(taskId, title) {
    const task = get(`task:${taskId}`);
    const cleanTitle = String(title || '').trim();
    if (!task || !cleanTitle) return null;
    const sub = { id: uid('sub'), title: cleanTitle.slice(0, 120), done: false };
    const nextSubs = Array.isArray(task.subtasks) ? [...task.subtasks, sub] : [sub];
    const nextTask = Object.assign({}, task, { subtasks: nextSubs });
    delete nextTask._id;
    delete nextTask._updatedAt;
    put(`task:${task.id}`, 'task', nextTask, false);
    return sub;
  }

  function removeSubtask(taskId, subId) {
    const task = get(`task:${taskId}`);
    if (!task || !Array.isArray(task.subtasks)) return false;
    const nextSubs = task.subtasks.filter(s => s.id !== subId);
    const nextTask = Object.assign({}, task, { subtasks: nextSubs });
    delete nextTask._id;
    delete nextTask._updatedAt;
    put(`task:${task.id}`, 'task', nextTask, false);
    return true;
  }

  function getCustomAdhkar() {
    return listByType('custom_dhikr').sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function saveCustomDhikr(item) {
    if (!item || !item.title) return null;
    const id = item.id || uid('dhk');
    const clean = {
      id,
      group: (item.group || 'My Adhkār').trim() || 'My Adhkār',
      title: String(item.title).trim(),
      arabic: String(item.arabic || '').trim(),
      target: Math.max(1, Math.min(10000, parseInt(item.target, 10) || 33)),
      order: item.order != null ? item.order : (getCustomAdhkar().length + 1),
      isCustom: true,
    };
    put(`custom_dhikr:${id}`, 'custom_dhikr', clean, false);
    return clean;
  }

  function deleteCustomDhikr(id) {
    if (!id) return false;
    remove(`custom_dhikr:${id}`);
    return true;
  }

  function getAllTasbihPresets() {
    const builtIn = (window.MizanIslamic && Array.isArray(window.MizanIslamic.TASBIH_PRESETS))
      ? window.MizanIslamic.TASBIH_PRESETS
      : [];
    return [...getCustomAdhkar(), ...builtIn];
  }

  window.MizanStore = {
    THEME_PRESETS,
    LAYOUT_PRESETS,
    UNIT_PRESETS,
    PENALTY_PRESETS,
    REWARD_PRESETS,
    ITEM_COLOR_PALETTE,
    DEFAULT_KEYBINDS,
    DEFAULT_SETTINGS,
    PRESET_CAPTURE_KEYS,
    init,
    uid,
    put,
    remove,
    undo,
    redo,
    canUndo,
    canRedo,
    factoryResetAll,
    get,
    getRaw,
    listByType,
    getSettings,
    updateSettings,
    setClockOffset,
    nowTs,
    resetSettingsToDefault,
    applyLayoutPreset,
    getSavedSettingsPresets,
    saveSettingsPreset,
    applySavedSettingsPreset,
    deleteSavedSettingsPreset,
    getHabitCategories,
    addHabitCategory,
    removeHabitCategory,
    getDeedCategories,
    addDeedCategory,
    removeDeedCategory,
    getCategoryColor,
    setCategoryColor,
    resolveItemColor,
    getCustomTabs,
    getCustomTabById,
    saveCustomTab,
    deleteCustomTab,
    moveCustomTab,
    getTabOrder,
    moveNavTab,
    resetNavTabOrder,
    setBuiltInTabVisible,
    restoreAllBuiltInTabs,
    getTabMeta,
    setTabMeta,
    getSectionMeta,
    setSectionMeta,
    getTabSections,
    toggleTabSection,
    moveTabSection,
    resetTabSections,
    getPrayerSubtasks,
    addPrayerSubtask,
    removePrayerSubtask,
    isPrayerSubtaskDone,
    togglePrayerSubtask,
    getDeedSubtasks,
    addDeedSubtask,
    removeDeedSubtask,
    isDeedSubtaskDone,
    toggleDeedSubtask,
    getHabitSubtasks,
    addHabitSubtask,
    removeHabitSubtask,
    isHabitSubtaskDone,
    toggleHabitSubtask,
    isReflectSleepDone,
    toggleReflectSleep,
    getCustomAdhkar,
    saveCustomDhikr,
    deleteCustomDhikr,
    getAllTasbihPresets,
    reorderDeeds,
    restoreBackupRecords,
    getDeviceMeta,
    setDeviceMeta,
    getAllRecords,
    getModifiedSince,
    mergeRemoteRecords,
    getFard,
    setFard,
    getSunnah,
    setSunnah,
    getDeedLog,
    setDeedLog,
    getDeedTotals,
    getEarliestActivityDate,
    getPointsBalance,
    setPointsTx,
    getRewardShop,
    getStakeEvents,
    upsertStakeEvent,
    resolveStakeEvent,
    syncDeedStakeOutcome,
    evaluateYesterdayMissedStakes,
    getHabitLog,
    setHabitLog,
    getQadaCounts,
    adjustQada,
    setQadaCount,
    getReflection,
    setReflection,
    getDeeds,
    getHabits,
    getTasksForDate,
    isTaskDoneOn,
    toggleTaskDone,
    isSubtaskDoneOn,
    toggleSubtaskDone,
    addSubtask,
    removeSubtask,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
})();
