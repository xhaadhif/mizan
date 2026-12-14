// Mīzān — Bespoke Visual Craft: 175+ Handcrafted SVG Icons, Precision Gear,
// Unified 7 Celestial Prayer Icons, 3D Animated Celestial Observatory (Arc + 24h Orbit),
// Moon Phase, Physical 33-Bead Misbaḥah Ring & Acoustic Sound Engine
(function () {
  'use strict';

  const ICONS = {
    // Primary Navigation
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3.2 2"/><path d="M17.5 3.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="currentColor" stroke="none"/></svg>',
    habits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V8"/><path d="M12 13c-3.8 0-6.5-2.6-6.5-6.5 3.8 0 6.5 2.6 6.5 6.5z"/><path d="M12 10c3.2 0 5.5-2.2 5.5-5.5-3.2 0-5.5 2.2-5.5 5.5z"/><path d="M7 20h10"/></svg>',
    deeds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.5" stroke-dasharray="2.5 3.2"/><circle cx="12" cy="4.5" r="1.4" fill="currentColor" stroke="none"/><path d="M9.2 12.2l2 2 3.8-4.2"/></svg>',
    reflect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.3A8.2 8.2 0 1 1 9.7 3.8a6.4 6.4 0 0 0 10.5 10.5z"/><path d="M16 5.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor" stroke="none"/></svg>',
    progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 19.5h17"/><path d="M6.5 19.5v-5a2 2 0 0 1 4 0v5"/><path d="M10.5 19.5v-9a2 2 0 0 1 4 0v9"/><path d="M14.5 19.5v-12a2 2 0 0 1 4 0v12"/></svg>',
    // Precision 8-Tooth Mechanical Settings Gear!
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',

    // Dedicated Prayer Status Icons (Jamāʿah Green · Alone Yellow · Late Copper · Missed Rose · Excused Lavender)
    status_jamaah: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="6.2" r="2.2"/><circle cx="4.8" cy="8" r="1.7"/><circle cx="15.2" cy="8" r="1.7"/><path d="M6.2 15.8a3.8 3.8 0 0 1 7.6 0"/><path d="M2.2 15.8a2.8 2.8 0 0 1 3.5-2.6"/><path d="M17.8 15.8a2.8 2.8 0 0 0-3.5-2.6"/></svg>',
    status_alone: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="6.5" r="2.7"/><path d="M5 16.2a5 5 0 0 1 10 0"/></svg>',
    status_late: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="6.8"/><path d="M10 6.2V10l2.6 1.7"/></svg>',
    status_missed: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10" cy="10" r="6.8"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/></svg>',
    status_excused: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.8l5.8 2.4v4.5c0 3.6-2.4 6.6-5.8 7.7-3.4-1.1-5.8-4.1-5.8-7.7V5.2L10 2.8z"/><path d="M7.5 10h5"/></svg>',
    more: '<svg viewBox="0 0 20 20" fill="currentColor"><circle cx="5" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="15" cy="10" r="1.4"/></svg>',

    // UI Controls
    chevLeft: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 5L7.5 10l5 5"/></svg>',
    chevRight: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 5l5 5-5 5"/></svg>',
    chevDown: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 7.75L10 12.25l4.5-4.5"/></svg>',
    palette: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3a7 7 0 1 0 0 14c1.3 0 2-.7 2-1.6 0-.6-.6-1.4-.6-2.1 0-.7.6-1.2 1.4-1.2h1.6c1.5 0 2.6-1.1 2.6-2.6A6.5 6.5 0 0 0 10 3z"/><circle cx="6.8" cy="8.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="9.6" cy="6.4" r="0.9" fill="currentColor" stroke="none"/><circle cx="13" cy="7.8" r="0.9" fill="currentColor" stroke="none"/></svg>',
    layout: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="14" height="13" rx="2.2"/><path d="M3 8h14M9 8v8.5"/></svg>',
    plus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 4.5v11M4.5 10h11"/></svg>',
    edit: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13.8 3.8l2.4 2.4L6.8 15.6l-3.2.8.8-3.2z"/></svg>',
    trash: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6h11M8 6V4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V6m-5.5 0l.6 9.5a1.2 1.2 0 0 0 1.2 1.1h3.4a1.2 1.2 0 0 0 1.2-1.1L13.5 6"/></svg>',
    close: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path class="chk-path" d="M3.2 8.4L6.4 11.6L12.8 4.8"/></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.4"/></svg>',
    cross: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.8 4.8l6.4 6.4M11.2 4.8l-6.4 6.4"/></svg>',
    dash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4.2 8h7.6"/></svg>',
    sync: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 10a6 6 0 0 1-10.3 4.2L4 12.5"/><path d="M4 10a6 6 0 0 1 10.3-4.2L16 7.5"/><path d="M16 4v3.5h-3.5M4 16v-3.5h3.5"/></svg>',
    breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="3 3"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/></svg>',
    shield: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5l6 2.5v4.8c0 3.7-2.5 6.8-6 7.9-3.5-1.1-6-4.2-6-7.9V5l6-2.5z"/><path d="M7.5 10l1.8 1.8 3.4-3.6"/></svg>',
    flame: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5c.6 2.7-1.6 4.2-1.6 6.2 0 1.1.8 1.9 1.9 1.9 1.3 0 2.2-1.1 2.2-2.7 1.8 1.6 2.7 3.5 2.7 5.4a5.7 5.7 0 1 1-11.4 0c0-3.3 2.7-6.8 6.2-10.8z"/></svg>',
    eye: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z"/><circle cx="10" cy="10" r="2.2"/></svg>',
    eyeOff: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10s2.7-4.8 7-4.8c1.4 0 2.6.4 3.7 1.1M17 10s-2.7 4.8-7 4.8c-1.4 0-2.7-.4-3.8-1.1"/><path d="M3.5 3.5l13 13"/></svg>',
    lock: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="9" width="11" height="8" rx="2"/><path d="M7 9V6.8a3 3 0 0 1 6 0V9"/></svg>',
    calendar: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="14" height="12.5" rx="2.2"/><path d="M3 8.5h14M7 2.8v3M13 2.8v3"/></svg>',
    pin: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17s5.5-4.7 5.5-9a5.5 5.5 0 1 0-11 0c0 4.3 5.5 9 5.5 9z"/><circle cx="10" cy="8" r="1.8"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3l.6 1.7L21.3 5.3 19.6 5.9 19 7.6l-.6-1.7-1.7-.6 1.7-.6z" fill="currentColor" stroke="none"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17"/><path d="M12 14v5M8.5 19h7"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 20h10M5 8h14"/><path d="M5 8l-2.2 5.5a2.5 2.5 0 0 0 4.4 0L5 8z"/><path d="M19 8l-2.2 5.5a2.5 2.5 0 0 0 4.4 0L19 8z"/></svg>',
    volume: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8h3l4-3.5v11L6.5 12h-3V8z"/><path d="M13.5 7.5a3.5 3.5 0 0 1 0 5M15.8 5.5a6.5 6.5 0 0 1 0 9"/></svg>',
    upload: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V4.5M6.5 8L10 4.5 13.5 8"/><path d="M4 14.5v1a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1"/></svg>',
    display: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12.5" rx="2.2"/><path d="M8.5 20h7M12 17v3"/><path d="M9 10.7h6M12 8.2v2.5" opacity="0.85"/></svg>',
    hilal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9h17M8 2.8v3M16 2.8v3"/><path d="M13.8 14.8a3.2 3.2 0 1 1-2.8-3.2 2.5 2.5 0 0 0 2.8 3.2z"/></svg>',
    qiblah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M16.2 7.8l-2.6 6-6 2.6 2.6-6 6-2.6z"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15.5H6l1.5-2.2V10a4.5 4.5 0 0 1 9 0v3.3l1.5 2.2z"/><path d="M10 18.5a2 2 0 0 0 4 0"/></svg>',
    dnd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/></svg>',
    fullscreen: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5v-4h4M16.5 7.5v-4h-4M3.5 12.5v4h4M16.5 12.5v4h-4"/></svg>',
    search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 18h10.8a4.2 4.2 0 0 0 .6-8.3A5.8 5.8 0 0 0 6.8 8.2 4.4 4.4 0 0 0 6.5 18z"/></svg>',
    folder: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6a1.5 1.5 0 0 1 1.5-1.5h3.8l1.6 1.8h5.6A1.5 1.5 0 0 1 17 7.8v7.2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15V6z"/></svg>',
    arrowUp: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15V5M6 9l4-4 4 4"/></svg>',
    arrowDown: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5v10M6 11l4 4 4-4"/></svg>',
    grip: '<svg viewBox="0 0 20 20" fill="currentColor"><circle cx="7.2" cy="5.5" r="1.25"/><circle cx="12.8" cy="5.5" r="1.25"/><circle cx="7.2" cy="10" r="1.25"/><circle cx="12.8" cy="10" r="1.25"/><circle cx="7.2" cy="14.5" r="1.25"/><circle cx="12.8" cy="14.5" r="1.25"/></svg>',
    restore: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 10a5.8 5.8 0 1 0 1.7-4.1L4 7.8"/><path d="M4 4v3.8h3.8"/></svg>',

    // Unified Celestial Prayer Icons (24×24 · stroke-width="1.75" · shared y=18.5 horizon baseline)
    // Fajr: Pre-dawn twilight dome emerging at y=18.5 beneath 3 delicate rays & a morning star
    prayer_fajr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M7.4 18.5a4.6 4.6 0 0 1 9.2 0"/><path d="M12 10.6V8.6M6.9 12.6l-1.4-1.4M17.1 12.6l1.4-1.4" opacity="0.86"/><path d="M18.2 4.4l.5 1.25 1.25.5-1.25.5-.5 1.25-.5-1.25-1.25-.5 1.25-.5z" fill="currentColor" stroke="none"/></svg>',
    // Sunrise (Shurūq): Ascending sun dome on y=18.5 with crisp upward arrow & balanced diagonal rays
    prayer_sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M7.4 18.5a4.6 4.6 0 0 1 9.2 0"/><path d="M12 5.2v5.2M9.6 7.6L12 5.2l2.4 2.4"/><path d="M5.6 12.1l1.4 1.4M18.4 12.1l-1.4 1.4"/></svg>',
    // Ẓuhr: Centered radiant zenith sun with 8 symmetrical rays
    prayer_dhuhr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.78 5.78l1.42 1.42M16.8 16.8l1.42 1.42M18.22 5.78L16.8 7.2M7.2 16.8l-1.42 1.42"/></svg>',
    // Jumuʿah: Balanced Friday Mosque dome & twin minarets on shared y=18.5 horizon baseline
    prayer_jumuah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M7 18.5v-5.4c0-3 5-5.4 5-5.4s5 2.4 5 5.4v5.4"/><path d="M4.5 18.5v-8.5M19.5 18.5v-8.5"/><path d="M12 3.5v4.2"/><path d="M10.1 18.5v-3a1.9 1.9 0 0 1 3.8 0v3"/></svg>',
    // ʿAṣr: Warm afternoon sun slightly left-of-center with 5 short rays & trailing afternoon cloud resting on y=18.5
    prayer_asr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M12.9 11a3.4 3.4 0 1 0-4.3 2.6"/><path d="M9.6 4.4v1.4M5.3 6.1l1 1M3.6 10.4H5M5.3 14.7l1-1M13.9 6.1l-1 1"/><path d="M10.8 18.5h8a2.5 2.5 0 0 0 .2-4.9 3.4 3.4 0 0 0-6.2-1.1 3.2 3.2 0 0 0-2 6z"/></svg>',
    // Maghrib: Setting sun resting cleanly on y=18.5 with gentle downward arrow & twilight shimmer below
    prayer_maghrib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M7.4 18.5a4.6 4.6 0 0 1 9.2 0"/><path d="M12 10.6V5.4M9.6 8.2L12 10.6l2.4-2.4"/><path d="M7.5 21.2h9" opacity="0.68"/></svg>',
    // ʿIshāʾ: Balanced nocturnal crescent moon with 4-point star & tiny companion star
    prayer_isha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.4 14.6A7.2 7.2 0 1 1 9.4 5.6a5.6 5.6 0 0 0 9 9z"/><path d="M17.2 4.8l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55z" fill="currentColor" stroke="none"/><circle cx="20.2" cy="9.8" r="0.9" fill="currentColor" stroke="none"/></svg>',

    // Nafl Prayers
    nafl_witr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1z"/><circle cx="18.5" cy="5.5" r="1" fill="currentColor" stroke="none"/></svg>',
    nafl_duha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="3.6"/><path d="M12 3.5V5M5.5 10H7M17 10h1.5M7.4 5.4l1.1 1.1M16.6 5.4l-1.1 1.1M4 18h16"/></svg>',
    nafl_tahajjud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 13.5A5.8 5.8 0 1 1 9.5 5.2a4.6 4.6 0 0 0 7 8.3z"/><path d="M16.5 4.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/><path d="M4 19.5h16" opacity="0.55"/></svg>',
    nafl_tahiyyat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6.5 20v-5.5c0-3 5.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5V20"/><path d="M12 5v4"/><path d="M4.5 20v-8.5M19.5 20v-8.5"/><path d="M10 20v-3a2 2 0 0 1 4 0v3"/></svg>',

    // =========================================================================
    // 175 HANDCRAFTED DEED, HABIT & REWARD ICONS
    // =========================================================================
    // 1. Worship & Islamic (24)
    deed_quran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5c3-1.2 6.5-.8 9 1.5 2.5-2.3 6-2.7 9-1.5v11c-3-1.2-6.5-.8-9 1.5-2.5-2.3-6-2.7-9-1.5v-11z"/><path d="M12 8v11"/></svg>',
    deed_hifz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-3.8L5 20V5a1 1 0 0 1 1-1z"/><path d="M9.5 9.5h5M9.5 12.5h3.5"/></svg>',
    deed_adhkar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="6.8" stroke-dasharray="2.1 2.9"/><circle cx="12" cy="4.2" r="1.5" fill="currentColor" stroke="none"/><path d="M12 17.8v3.2"/></svg>',
    deed_night_adhkar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14.5A6.5 6.5 0 1 1 9.5 5a5 5 0 0 0 7.5 9.5z"/><circle cx="16.5" cy="5.5" r="1.1" fill="currentColor" stroke="none"/><path d="M19.5 9l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor" stroke="none"/><path d="M5 19.5h14" opacity="0.55"/></svg>',
    deed_masjid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6.5 20v-5.5c0-3 5.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5V20"/><path d="M12 4.5v4.5"/><path d="M4.5 20v-9M19.5 20v-9"/><path d="M10 20v-3.2a2 2 0 0 1 4 0V20"/></svg>',
    deed_kaabah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l8 4v9l-8 4-8-4v-9l8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/><path d="M5.5 10.5l6.5 3.2 6.5-3.2" opacity="0.65"/></svg>',
    deed_dua: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 14.5l3-4.5c.8-1.2 2.2-.8 2.8.5l1.2 3v5.5H6.8c-1.5 0-2.8-1.3-2.3-4.5z"/><path d="M19.5 14.5l-3-4.5c-.8-1.2-2.2-.8-2.8.5l-1.2 3v5.5h4.7c1.5 0 2.8-1.3 2.3-4.5z"/><path d="M12 4v3M9 5.5l1 1.5M15 5.5l-1 1.5" opacity="0.7"/></svg>',
    deed_fast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 13.8A6.5 6.5 0 1 1 9.8 4.8a5 5 0 0 0 7.7 9z"/><path d="M16.5 5.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/><path d="M4 19.5h16" opacity="0.6"/></svg>',
    deed_sadaqah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="7" r="3.2"/><path d="M13 5.8v2.4"/><path d="M4 16.5h4l2.5 1.8c1 .7 2.2.7 3.2.1l5.3-3.1c.9-.5.7-1.9-.4-2.1l-4.6-.4-2.2-1.5H7.5c-1.4 0-2.5.8-3.5 2.2v3z"/></svg>',
    deed_mulk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.5-3 8.1-7 9.5-4-1.4-7-5-7-9.5V6l7-3z"/><path d="M14.2 12.6a3 3 0 1 1-3.4-3.4 2.4 2.4 0 0 0 3.4 3.4z"/></svg>',
    deed_kahf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2M9 5h6"/><path d="M8.5 7.5L12 5l3.5 2.5"/><path d="M8 7.5h8l-1 10.5H9L8 7.5z"/><path d="M7.5 18h9M9.5 20.5h5"/><path d="M12 10.5v4" opacity="0.8"/></svg>',
    deed_salawat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.3 5.2L20 9.5l-4.2 3.8 1.2 5.7L12 16l-5 3 1.2-5.7L4 9.5l5.7-1.3z"/></svg>',
    deed_wudu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 15c2.5-1.8 5.5-1.8 8 0s5.5 1.8 8 0"/><path d="M4 19c2.5-1.8 5.5-1.8 8 0s5.5 1.8 8 0" opacity="0.55"/><path d="M12 4c-2 2.5-3 4.1-3 5.6a3 3 0 0 0 6 0C15 8.1 14 6.5 12 4z"/></svg>',
    deed_siwak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19l9.5-9.5"/><path d="M14.5 9.5l3.5-5.5M14.5 9.5l5.2-3.2M14.5 9.5l5.5-.5"/><path d="M4.2 19.8l2-2" stroke-width="2.5"/></svg>',
    deed_qiyam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 14.5A6.8 6.8 0 1 1 9.5 5.2a5.2 5.2 0 0 0 9 9.3z"/><path d="M16 4.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/></svg>',
    deed_sajdah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3.5" width="12" height="17" rx="1.8"/><path d="M8.5 18V11c0-2.2 3.5-4.2 3.5-4.2s3.5 2 3.5 4.2v7"/><path d="M7 2.2v1.3M10 2.2v1.3M14 2.2v1.3M17 2.2v1.3M7 20.5v1.3M10 20.5v1.3M14 20.5v1.3M17 20.5v1.3" opacity="0.6"/></svg>',
    deed_istighfar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19.5s-6.5-4.1-6.5-8.6A3.7 3.7 0 0 1 12 8.2a3.7 3.7 0 0 1 6.5 2.7c0 4.5-6.5 8.6-6.5 8.6z"/><path d="M12 3v2M7.5 4.2l1 1.5M16.5 4.2l-1 1.5" opacity="0.7"/></svg>',
    deed_tawbah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 7.5V12h4.5"/><path d="M12 8.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="currentColor" stroke="none"/></svg>',
    deed_knowledge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12A2.5 2.5 0 0 1 6.5 3z"/><path d="M9 8h7M9 12h5"/></svg>',
    deed_qiblah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3 5.3-2.3z"/></svg>',
    deed_dawn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/><path d="M12 5v4M6.5 9.5l2 2M17.5 9.5l-2 2"/></svg>',
    deed_scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M18 7h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2M8 9h6M8 13h6M8 17h4"/></svg>',
    deed_khutbah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20h12M8 20v-7h8v7"/><path d="M9 13V8a3 3 0 0 1 6 0v5"/><path d="M12 3v2"/></svg>',
    deed_hilal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 13.5A7.5 7.5 0 1 1 10.5 5a6 6 0 0 0 8.5 8.5z"/><path d="M16.5 5.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" stroke="none"/></svg>',

    // 2. Heart, Family & Character (12)
    deed_parents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3.5l9 7"/><path d="M5.5 9.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M12 16.5s-3-1.9-3-3.9a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 2-3 3.9-3 3.9z"/></svg>',
    deed_family: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="2.8"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M4 19a5 5 0 0 1 10 0"/><path d="M14.5 19a4 4 0 0 1 5.5-3.7"/></svg>',
    deed_smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.8 14.2c.9 1.3 2 2 3.2 2s2.3-.7 3.2-2"/><circle cx="9.2" cy="10" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10" r="0.9" fill="currentColor" stroke="none"/></svg>',
    deed_tongue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11a7 7 0 0 1 14 0v1a7 7 0 0 1-7 7H6l1.5-2.8A7 7 0 0 1 5 12v-1z"/><path d="M9.5 11.5h5"/></svg>',
    deed_gaze: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12s3.5-5.5 9-5.5S21 12 21 12s-3.5 5.5-9 5.5S3 12 3 12z"/><path d="M4 4l16 16"/></svg>',
    deed_sabr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="6" r="2.3"/><path d="M12 8.3V20M8 11.5h8M5.5 14.5a6.5 6.5 0 0 0 13 0"/></svg>',
    deed_shukr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.8"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>',
    deed_peace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17c4 0 6-2 8-5 1.5-2.2 3.5-4.5 7-5-1 3.5-2.5 6-5.5 8 1.5.8 3 1 5 .5-2.5 2.5-6.5 3.5-10.5 3.5-2 0-3.2-.8-4-2z"/><path d="M11 9.5C9.5 7 7 5.5 4.5 5.5c.8 2.5 2.3 4.5 4.5 5.8"/></svg>',
    deed_community: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="2.4"/><circle cx="6" cy="9.5" r="1.9"/><circle cx="18" cy="9.5" r="1.9"/><path d="M7.5 19a4.5 4.5 0 0 1 9 0"/><path d="M2.5 19a3.5 3.5 0 0 1 4.5-3.3M21.5 19a3.5 3.5 0 0 0-4.5-3.3"/></svg>',
    deed_call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.7a2 2 0 0 1 2-2.2z"/></svg>',
    deed_teach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="11.5" rx="2"/><path d="M8 20l4-4 4 4M8 9.5h8M8 12.5h5"/></svg>',
    deed_crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 17.5L5.5 8l4.5 4 2-6 2 6 4.5-4 2 9.5h-17z"/><path d="M5 20h14"/></svg>',

    // 3. Health, Body & Mind (16)
    deed_water: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12l-1.5 15a1.5 1.5 0 0 1-1.5 1.3H9a1.5 1.5 0 0 1-1.5-1.3L6 4z"/><path d="M7 11c2 1 4-1 5 0s3 1 5 0"/></svg>',
    deed_walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 13c-1.4 0-2.5-1.5-2.5-4s1.1-4.5 2.5-4.5S11 6.5 11 9s-1.1 4-2.5 4z"/><path d="M7.5 15.8c0 1 .7 1.7 1.5 1.7s1.5-.7 1.5-1.7H7.5z"/><path d="M15.5 16.5c-1.4 0-2.5-1.5-2.5-4s1.1-4.5 2.5-4.5 2.5 2 2.5 4.5-1.1 4-2.5 4z"/><path d="M14.5 19.3c0 1 .7 1.7 1.5 1.7s1.5-.7 1.5-1.7h-3z"/></svg>',
    deed_run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="5.5" r="2"/><path d="M9 9.5l3.5-1 2.5 2.5 3.5.5"/><path d="M12.5 8.5l-2 5.5 4 2.5-1.5 4M10.5 14l-4 3"/></svg>',
    deed_workout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8.5v7M17.5 8.5v7M4 10v4M20 10v4M6.5 12h11"/></svg>',
    deed_bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="16" r="3.5"/><circle cx="17.5" cy="16" r="3.5"/><path d="M6.5 16l4-7h4l3 7M10.5 9l1.5 7M13.5 6.5h3"/></svg>',
    deed_swim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="7.5" r="2"/><path d="M5 13l5-3 3.5 2.5 3-1"/><path d="M3 16.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" opacity="0.6"/></svg>',
    deed_stretch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2"/><path d="M5 10.5l7 1.5 7-1.5M12 12v4.5l-3.5 3.5M12 16.5l3.5 3.5"/></svg>',
    deed_sleep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5.5h5l-5 5.5h5"/><path d="M13 18.5A7 7 0 1 1 8.5 5.8a5.4 5.4 0 0 0 4.5 12.7z"/></svg>',
    deed_focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 21h12"/><path d="M7.5 3v4.5L12 12l4.5-4.5V3"/><path d="M7.5 21v-4.5L12 12l4.5 4.5V21"/></svg>',
    deed_journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h3.5"/></svg>',
    deed_phone_off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 4l16 16"/><circle cx="12" cy="17.5" r="0.8" fill="currentColor" stroke="none"/></svg>',
    deed_breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="3 3"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"/></svg>',
    deed_nutrition: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.5c-2.5-1.5-6-.5-6 3.8 0 3.8 2.2 7.2 4.5 7.2 1 0 1.3-.5 1.5-.5s.5.5 1.5.5c2.3 0 4.5-3.4 4.5-7.2 0-4.3-3.5-5.3-6-3.8z"/><path d="M12 8.5c0-2 1.2-3.5 3-4"/></svg>',
    deed_nosugar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7h8l-1 12.5H9L8 7z"/><path d="M12 7V4l3-1"/><path d="M4 4l16 16"/></svg>',
    deed_health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h3.5l2-5 3.5 10 2.2-5H20"/></svg>',
    deed_fresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/><path d="M10 4.5l2 2 2-2M10 19.5l2-2 2 2" opacity="0.7"/></svg>',

    // 4. Study, Work, Creativity & Rewards (20)
    deed_book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H7a2 2 0 0 0-2 2V4z"/><path d="M5 18a2 2 0 0 1 2-2h12"/></svg>',
    deed_code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13"/></svg>',
    deed_language: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M9 4v2c0 5-2 8-5 10"/><path d="M6.5 10c1.3 2.2 3.3 4 5.5 5"/><path d="M14 19l3.2-9L20.5 19M15.1 16h4.3"/></svg>',
    deed_money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c0-1.1-1.1-2-2.5-2s-2.5.9-2.5 2c0 1.4 1.2 1.8 2.5 2.2 1.4.4 2.5.9 2.5 2.3s-1.1 2.1-2.5 2.1-2.5-.9-2.5-2.1M12 5.5v13"/></svg>',
    deed_nature: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6.5-10L15 17l2.5-3.5L21 19H3z"/><circle cx="17.5" cy="6.5" r="2"/></svg>',
    deed_clean: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M5 17l.8 2.2L8 20l-2.2.8L5 23l-.8-2.2L2 20l2.2-.8z" opacity="0.65"/></svg>',
    deed_write: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 4.5c-4.5 0-9 2.5-11.5 8L5.5 19l6.5-2.5c5.5-2.5 8-7 7.5-12z"/><path d="M5.5 19l6.5-6.5"/></svg>',
    deed_notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h11M8 12h11M8 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none"/></svg>',
    deed_target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    deed_alarm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.4 1.6M5 5.5L7.5 3.5M19 5.5L16.5 3.5"/></svg>',
    deed_laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="5" width="15" height="10.5" rx="1.6"/><path d="M2.5 18.5h19"/></svg>',
    deed_art: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2.5-.9 2.5-2s-.8-1.8-.8-2.6c0-.8.7-1.4 1.7-1.4h2c1.8 0 3.1-1.3 3.1-3.1A7.9 7.9 0 0 0 12 3.5z"/><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="11.5" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor" stroke="none"/></svg>',
    deed_audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="3.5" height="6" rx="1.5"/><rect x="17" y="13.5" width="3.5" height="6" rx="1.5"/></svg>',
    deed_camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h3l1.5-2.5h7L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V10A1.5 1.5 0 0 1 4 8.5z"/><circle cx="12" cy="14" r="3.2"/></svg>',
    deed_travel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a13 13 0 0 1 0 17M12 3.5a13 13 0 0 0 0 17"/></svg>',
    deed_coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M8 5.5c0-1 .8-1.5.8-2.2M12 5.5c0-1 .8-1.5.8-2.2" opacity="0.7"/></svg>',
    deed_game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="5"/><path d="M7.5 12h3M9 10.5v3"/><circle cx="15.5" cy="11" r="0.9" fill="currentColor" stroke="none"/><circle cx="17.2" cy="13" r="0.9" fill="currentColor" stroke="none"/></svg>',
    deed_gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11"/><path d="M12 9H8.8a2.3 2.3 0 1 1 0-4.6C11 4.4 12 9 12 9zm0 0h3.2a2.3 2.3 0 1 0 0-4.6C13 4.4 12 9 12 9z"/></svg>',
    deed_meal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M8 20h8M8.5 7.5c0-1.2.8-1.8.8-2.8M12 7.5c0-1.2.8-1.8.8-2.8M15.5 7.5c0-1.2.8-1.8.8-2.8" opacity="0.7"/></svg>',
    deed_default: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="6.5" y="6.5" width="11" height="11" rx="1.5" transform="rotate(45 12 12)"/></svg>',

    // 5. Additional Practical Islamic, Health, Study & Daily-Life Icons (+32 => 104 Total!)
    deed_tajwid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/></svg>',
    deed_adhan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5h3.5l8-4.5v12l-8-4.5H4.5a1.5 1.5 0 0 1-1.5-1.5v0a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M19 9a4.2 4.2 0 0 1 0 6M7.5 13.5l1 5h2.2l-.7-5"/></svg>',
    deed_tafsir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5c2.5-1 5.5-.6 8 1.2 2.5-1.8 5.5-2.2 8-1.2v11c-2.5-1-5.5-.6-8 1.2-2.5-1.8-5.5-2.2-8-1.2v-11z"/><circle cx="16.5" cy="10.5" r="2.2"/><path d="M18.1 12.1L20 14"/></svg>',
    deed_hadith: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/><path d="M3 7h2M3 12h2M3 17h2"/></svg>',
    deed_zakat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="17" height="12.5" rx="2.2"/><path d="M3.5 11.5h17"/><path d="M12 3.5v5.5M9.8 6.8L12 9l2.2-2.2"/></svg>',
    deed_umrah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="12" height="12" rx="1.2"/><path d="M6 11h12M12 7v12"/><path d="M3.5 19.5h17M9.5 4.2a2.5 2.5 0 0 1 5 0"/></svg>',
    deed_jumuah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M7 20v-6c0-3.2 5-5.5 5-5.5s5 2.3 5 5.5v6"/><path d="M12 3.5v5M5 20v-8.5M19 20v-8.5"/><circle cx="12" cy="13.5" r="1.4"/></svg>',
    deed_nikah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.2" cy="13" r="4.5"/><circle cx="14.8" cy="13" r="4.5"/><path d="M12 5.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="currentColor" stroke="none"/></svg>',
    deed_forgive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.8a4.1 4.1 0 0 1 7 2.8c0 5-7 9.4-7 9.4z"/><path d="M9.2 12.2l2 2 3.8-3.8"/></svg>',
    deed_neighbor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l5-4.5L13 11v8H3v-8z"/><path d="M13 13l4-3.5L21 13v6h-8"/><path d="M6.8 19v-3.5h2.4V19"/></svg>',
    deed_charity_box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-9z"/><path d="M8.5 10h7"/><circle cx="12" cy="5.5" r="2.2"/><path d="M12 13.5v3.5M10.2 15.2h3.6"/></svg>',
    deed_gratitude: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5l1.6 3.8 4.1.4-3.1 2.7.9 4-3.5-2.1-3.5 2.1.9-4-3.1-2.7 4.1-.4z"/><path d="M6 20h12"/></svg>',
    deed_vitamins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 15.8l7.6-7.6a3.8 3.8 0 0 1 5.4 5.4l-7.6 7.6a3.8 3.8 0 0 1-5.4-5.4z"/><path d="M11.6 12.4l4.2 4.2"/></svg>',
    deed_posture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v8m0 0l-3 5m3-5l3 5M8.5 10.5h7"/></svg>',
    deed_sunlight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></svg>',
    deed_skincare: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c-3.2 4.2-5 7.2-5 10a5 5 0 0 0 10 0c0-2.8-1.8-5.8-5-10z"/><path d="M9.8 14.2a2.5 2.5 0 0 0 2.4 2.2"/></svg>',
    deed_teeth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 4.5c-2.2 0-3.5 1.8-3.5 4.2 0 3 1.4 5.5 2 9.8.2 1.2 1.6 1.5 2.3.5l1.7-3.2a2.3 2.3 0 0 1 4 0l1.7 3.2c.7 1 2.1.7 2.3-.5.6-4.3 2-6.8 2-9.8 0-2.4-1.3-4.2-3.5-4.2-1.7 0-2.8 1-4.5 1s-2.8-1-4.5-1z"/></svg>',
    deed_cold_shower: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a7 7 0 0 1 14 0H5z"/><path d="M12 3v0"/><path d="M8 14v2M12 14v3M16 14v2M9.5 19v1.5M14.5 19v1.5"/></svg>',
    deed_meds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8v8M8 12h8"/></svg>',
    deed_weights: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/><path d="M6 10.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2l1 7a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17.5l1-7z"/></svg>',
    deed_math: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M7.5 9h3M9 7.5v3M13.5 9h3M13.5 15h3M13.5 17h3M7.8 14.8l2.4 2.4M10.2 14.8l-2.4 2.4"/></svg>',
    deed_science: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.5h6M10.5 3.5V9L5.5 18a1.8 1.8 0 0 0 1.6 2.5h9.8a1.8 1.8 0 0 0 1.6-2.5L13.5 9V3.5"/><path d="M7.5 15.5h9"/></svg>',
    deed_exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z"/><path d="M6.5 11.5v5.2c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8v-5.2"/><path d="M20.5 10v5.5"/></svg>',
    deed_email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/></svg>',
    deed_budget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11z"/><path d="M15.5 13h5M17.5 13h.01"/></svg>',
    deed_laundry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4.5L4 7.5 6 11l2.5-1.2V19.5h7V9.8L18 11l2-3.5-4.5-3a3.5 3.5 0 0 1-7 0z"/></svg>',
    deed_cook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v7a3 3 0 0 0 3 3v6M9 4v4M12 4v7a3 3 0 0 1-3 3M17 4v16M17 4a3.5 3.5 0 0 1 0 7"/></svg>',
    deed_garden: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-9"/><path d="M12 12c-4.2 0-7-2.6-7-6.5 4.2 0 7 2.6 7 6.5z"/><path d="M12 10c3.6 0 6.5-2.2 6.5-5.5-3.6 0-6.5 2.2-6.5 5.5z"/><path d="M6 20h12"/></svg>',
    deed_commute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l1.8-5h10.4L19 12v6h-2v-1.5H7V18H5v-6z"/><circle cx="7.5" cy="14" r="1" fill="currentColor" stroke="none"/><circle cx="16.5" cy="14" r="1" fill="currentColor" stroke="none"/></svg>',
    deed_chess: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 20h11M8 20l1-6h6l1 6M9 14l-1.5-4.5L10 6.5l2 2 2-2 2.5 3L15 14"/><circle cx="12" cy="4.2" r="1.2"/></svg>',
    deed_music_off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V7l10-2v9"/><circle cx="7" cy="17.5" r="2.2"/><circle cx="17" cy="15.5" r="2.2"/><path d="M3.5 3.5l17 17"/></svg>',
    deed_pet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="8.5" r="1.5"/><circle cx="12" cy="6.8" r="1.5"/><circle cx="16.5" cy="8.5" r="1.5"/><path d="M8 16.5c0-2.3 1.8-4 4-4s4 1.7 4 4a2.2 2.2 0 0 1-2.2 2.2h-3.6A2.2 2.2 0 0 1 8 16.5z"/></svg>',

    // 6. Expanded v1.0 Cohesive Handcrafted Icon Set (+71 => 175 Total Catalog Icons!)
    // Worship & Islamic (+16)
    deed_tasbih_hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 13V6.5a1.5 1.5 0 0 1 3 0V11M11.5 11V5.8a1.5 1.5 0 0 1 3 0V11M14.5 11V7.5a1.5 1.5 0 0 1 3 0v6.5a5 5 0 0 1-5 5h-1.8a5 5 0 0 1-4.5-2.8L4.8 13a1.5 1.5 0 0 1 2.4-1.7L8.5 13"/><circle cx="19.5" cy="5.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="20.5" cy="9.5" r="1" fill="currentColor" stroke="none"/></svg>',
    deed_minaret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20.5h10"/><path d="M9.5 20.5V11h5v9.5"/><path d="M8 11h8M9.5 11V8.2L12 5.2l2.5 3V11"/><path d="M12 2.8v2.4"/><path d="M11.2 15.5h1.6"/></svg>',
    deed_mihrab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 20.5h15"/><path d="M6.5 20.5v-9.2C6.5 7 12 3.8 12 3.8s5.5 3.2 5.5 7.5v9.2"/><path d="M9.2 20.5v-7.5c0-2.4 2.8-4.2 2.8-4.2s2.8 1.8 2.8 4.2v7.5"/><path d="M12 8.8v3.2"/><circle cx="12" cy="13.2" r="1.1" fill="currentColor" stroke="none"/></svg>',
    deed_lantern_glow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v2M9 5.5h6l-1.2 2h-3.6L9 5.5z"/><path d="M8.8 7.5h6.4l1.1 8.5H7.7l1.1-8.5z"/><path d="M8.5 16h7l-1.5 3h-4l-1.5-3zM12 10.5v2.5"/><path d="M4 11.5h1.5M18.5 11.5H20M5.2 7.2l1.1.9M18.8 7.2l-1.1.9" opacity="0.72"/></svg>',
    deed_sunnah_book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.2h12.5a1.8 1.8 0 0 1 1.8 1.8v13.8H6.8A1.8 1.8 0 0 0 5 21.5V4.2z"/><path d="M5 19.8a1.8 1.8 0 0 1 1.8-1.8h12.5"/><path d="M14.2 12.2a2.6 2.6 0 1 1-2.5-3.3 2 2 0 0 0 2.5 3.3z"/></svg>',
    deed_arabic_pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.8 4.2l1 1-9.2 9.2-4.6 1.4 1.4-4.6 9.2-9.2 1 1z"/><path d="M14.2 6.8l3 3"/><path d="M4.5 19.5c2.2-1 4.2-1 6.5 0s4.3 1 8.5-1"/></svg>',
    deed_madinah_dome: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19.5h18"/><path d="M5.5 19.5V14c0-4.2 6.5-7.5 6.5-7.5s6.5 3.3 6.5 7.5v5.5"/><path d="M12 3.2v3.3"/><path d="M8.5 19.5v-3a3.5 3.5 0 0 1 7 0v3"/></svg>',
    deed_quran_stand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5L12 13l7.5-6.5"/><path d="M6.5 19.5L12 13l5.5 6.5"/><path d="M5.5 5.2L12 10.6l6.5-5.4"/></svg>',
    deed_dates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="9.2" cy="14" rx="3.4" ry="5.2" transform="rotate(-24 9.2 14)"/><ellipse cx="15.2" cy="12.2" rx="3.2" ry="4.8" transform="rotate(20 15.2 12.2)"/><path d="M12 4.5c.8 1.4.8 2.8 0 4"/></svg>',
    deed_olive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19.5C9 15 13.5 10.5 19.5 4.5"/><path d="M11 13.5c-2.8-1-4.8-3-4.8-5.5 2.5 0 4.5 2 4.8 5.5z"/><path d="M14.5 10c1 2.8 3 4.8 5.5 4.8 0-2.5-2-4.5-5.5-4.8z"/><circle cx="10.2" cy="17.2" r="2.2"/></svg>',
    deed_iftar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5h16a8 8 0 0 1-16 0z"/><path d="M8.5 20.2h7"/><path d="M14.4 8.6a3.1 3.1 0 1 1-3.2-4.1 2.4 2.4 0 0 0 3.2 4.1z"/></svg>',
    deed_zamzam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4h5l-.8 3.2c2.5 1.3 4.1 3.8 4.1 6.6A5.8 5.8 0 0 1 12 19.6a5.8 5.8 0 0 1-5.8-5.8c0-2.8 1.6-5.3 4.1-6.6L9.5 4z"/><path d="M17.2 8.2h1.6a2 2 0 0 1 2 2v1.6a2 2 0 0 1-2 2h-1.2"/></svg>',
    deed_hijab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5a6.5 6.5 0 0 0-6.5 6.5c0 4.2 1.8 7.5 6.5 10.5 4.7-3 6.5-6.3 6.5-10.5A6.5 6.5 0 0 0 12 3.5z"/><circle cx="12" cy="10" r="3"/></svg>',
    deed_eid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 15.2a6.4 6.4 0 1 1-7.2-8.7 5 5 0 0 0 7.2 8.7z"/><path d="M17.5 4.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" stroke="none"/><path d="M5 19.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor" stroke="none"/></svg>',
    deed_dhikr_ring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v4.5M12 15.5V20M4 12h4.5M15.5 12H20"/></svg>',
    deed_masjid_key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="12" r="4.2"/><path d="M12.2 12h8.3M17.5 12v3M20.5 12v2.2"/></svg>',

    // Heart, Family & Character (+14)
    deed_call_family: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 4.8h2.8l1.4 3.6-1.8 1.4a10.2 10.2 0 0 0 4.6 4.6l1.4-1.8 3.6 1.4v2.8a1.8 1.8 0 0 1-2 1.8A14.2 14.2 0 0 1 4.4 6.8a1.8 1.8 0 0 1 1.8-2z"/><path d="M15.5 5.2a3.5 3.5 0 0 1 3.3 3.3M15.5 2.5a6.2 6.2 0 0 1 6 6"/></svg>',
    deed_handshake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5l3.5-3.5h4l2 2 2-2h3l3.5 3.5-4.5 5a2 2 0 0 1-2.8 0l-1.7-1.7-1.7 1.7a2 2 0 0 1-2.8 0L3 11.5z"/><path d="M9.5 14l2.5 2.5M12 12.5l2.5 2.5"/></svg>',
    deed_baby: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.5" r="7.2"/><path d="M12 5.3c0-1.6 1.4-2.5 2.6-1.8"/><path d="M9.6 14.6c.7.9 1.5 1.4 2.4 1.4s1.7-.5 2.4-1.4"/><circle cx="9.5" cy="11.5" r="0.85" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11.5" r="0.85" fill="currentColor" stroke="none"/></svg>',
    deed_elder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 20V8a3.2 3.2 0 0 0-6.4 0v1"/><path d="M6.5 16.5s-3-1.9-3-3.8a1.8 1.8 0 0 1 3-1.2 1.8 1.8 0 0 1 3 1.2c0 1.9-3 3.8-3 3.8z"/></svg>',
    deed_hospitality: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10.5h10v4a5 5 0 0 1-10 0v-4z"/><path d="M16 11.5h2a2 2 0 0 1 0 4h-2M6 12.5L3.5 11"/><path d="M8.5 7.5h5M11 5.5v2M5 19.5h14"/></svg>',
    deed_letter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 5.5L20 7"/><path d="M12 15.8s-2-1.2-2-2.5a1.1 1.1 0 0 1 2-.7 1.1 1.1 0 0 1 2 .7c0 1.3-2 2.5-2 2.5z"/></svg>',
    deed_ear_listen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10.5a5.5 5.5 0 1 1 11 0c0 3.2-2.2 4.3-3 5.8-.5 1-.7 2.2-2 2.9a2.5 2.5 0 0 1-3.5-1.4"/><path d="M10 10.5a2.2 2.2 0 1 1 4.4 0c0 1.2-.8 1.8-1.4 2.6"/></svg>',
    deed_humility: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5v15M6 19.5h12M4.5 9h15"/><path d="M4.5 9L3 13.5a2 2 0 0 0 3 0L4.5 9zM19.5 9L18 13.5a2 2 0 0 0 3 0L19.5 9z"/></svg>',
    deed_truth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 2.2 3.1-.4.9 3 2.7 1.6-.9 3 1.2 2.9-2.4 2-.5 3.1-3.1.2-2.2 2.2-2.2-2.2-3.1-.2-.5-3.1-2.4-2 1.2-2.9-.9-3 2.7-1.6.9-3 3.1.4z" opacity="0.25"/><circle cx="12" cy="12" r="8.2"/><path d="M8.6 12.2l2.3 2.3 4.6-4.8"/></svg>',
    deed_anger_cool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5c2.5-2 5.5-2 8 0s5.5 2 8 0"/><path d="M4 14.5c2.5-2 5.5-2 8 0s5.5 2 8 0"/><path d="M7 19c2-1.2 4-1.2 6 0s4 1.2 6 0" opacity="0.65"/></svg>',
    deed_orphan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8l7.5 5.2v9.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V9L12 3.8z"/><path d="M12 16s-3-1.9-3-3.7a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 1.8-3 3.7-3 3.7z"/></svg>',
    deed_visiting_sick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.8a4.1 4.1 0 0 1 7 2.8c0 5-7 9.4-7 9.4z"/><path d="M12 9.8v4.4M9.8 12h4.4"/></svg>',
    deed_dua_parents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="7.5" r="2.5"/><circle cx="15.5" cy="7.5" r="2.5"/><path d="M4 17.5a4.5 4.5 0 0 1 9 0M11 17.5a4.5 4.5 0 0 1 9 0"/><path d="M12 19.8s-1.8-1.1-1.8-2.3a1 1 0 0 1 1.8-.6 1 1 0 0 1 1.8.6c0 1.2-1.8 2.3-1.8 2.3z"/></svg>',
    deed_mentor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3.5a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3.5z"/></svg>',

    // Health, Body, Fitness & Mind (+16)
    deed_water_bottle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5v2.5h-5V3z"/><path d="M8.5 5.5h7l1.2 3v11a1.5 1.5 0 0 1-1.5 1.5H8.8a1.5 1.5 0 0 1-1.5-1.5v-11l1.2-3z"/><path d="M7.5 12.5h9M7.5 16h9" opacity="0.6"/></svg>',
    deed_running: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.2" cy="5.2" r="1.9"/><path d="M8 9.2l3.8-1 2.4 2.4 3.6.6"/><path d="M12.2 8.2l-2 5.4 3.8 2.4-1.2 4.2M10.2 13.6L6 17M4 20h4.5"/></svg>',
    deed_cycling: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.2" cy="16.5" r="3.4"/><circle cx="17.8" cy="16.5" r="3.4"/><path d="M6.2 16.5l4.2-6.5h4.2l3.2 6.5M10.4 10l1.6 6.5M14 6.5h3.2"/><circle cx="12.5" cy="5.2" r="1.2" fill="currentColor" stroke="none"/></svg>',
    deed_sleep_early: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16.2 15.8a6.8 6.8 0 1 1-7.4-9.5 5.2 5.2 0 0 0 7.4 9.5z"/><path d="M15.2 4.5h4.2l-4.2 4.6h4.2"/></svg>',
    deed_apple: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.2c-2.6-1.4-6.2-.4-6.2 3.9 0 3.8 2.3 7.4 4.7 7.4.9 0 1.2-.5 1.5-.5s.6.5 1.5.5c2.4 0 4.7-3.6 4.7-7.4 0-4.3-3.6-5.3-6.2-3.9z"/><path d="M12 8.2V5.5M12 6.2c1.4-1.6 3-2 4.2-1.8-.4 1.6-1.6 2.8-4.2 1.8z"/></svg>',
    deed_salad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5h16a8 8 0 0 1-16 0z"/><path d="M8.5 12.5c0-2.5 1.5-4.5 3.5-5.5 2 1 3.5 3 3.5 5.5"/><path d="M6.5 12.5c-.5-1.8.4-3.4 2-4M17.5 12.5c.5-1.8-.4-3.4-2-4"/></svg>',
    deed_tea_cup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10h11.5v4.5a5 5 0 0 1-5 5H9.5a5 5 0 0 1-5-5V10z"/><path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16"/><path d="M10.2 10V6.5M8.8 12.5h2.8v2.8H8.8z"/><path d="M4 19.8h13"/></svg>',
    deed_nap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 17.5h17M5 17.5v-3.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3.5"/><path d="M5 12V8.5M19 12v-1.5"/><path d="M10.5 6h3.5l-3.5 3.8H14"/></svg>',
    deed_steps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16.5h16v2.2a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 18.7v-2.2z"/><path d="M5 16.5l1.5-6.5 3.5 1.8c1.5.7 3 .2 4-1l1.2 2.2 3.8 1.5v2"/></svg>',
    deed_heart_rate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.8A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.8c0 5.2-7.5 9.8-7.5 9.8z"/><path d="M6.5 12h3l1.3-2.6 2.2 4.8 1.4-2.2h3.1"/></svg>',
    deed_eye_rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11.5c2.2 3.2 5 4.8 8.5 4.8s6.3-1.6 8.5-4.8"/><path d="M6.5 14.8l-1.5 2M12 16.3v2.4M17.5 14.8l1.5 2"/></svg>',
    deed_honey: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5h8v2.5H8V5z"/><path d="M7 7.5h10l1.2 3.5v7a2.5 2.5 0 0 1-2.5 2.5H8.3A2.5 2.5 0 0 1 5.8 18v-7L7 7.5z"/><path d="M12 11.2l2 1.2v2.3l-2 1.2-2-1.2v-2.3l2-1.2z"/></svg>',
    deed_scale_weight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10.5a4 4 0 0 1 8 0"/><path d="M12 10.5l1.6-2.2"/></svg>',
    deed_no_caffeine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.5h10.5v4.5a4.5 4.5 0 0 1-4.5 4.5H9.5A4.5 4.5 0 0 1 5 14V9.5z"/><path d="M15.5 10.5h1.8a2 2 0 0 1 0 4h-1.8"/><path d="M3.5 3.5l17 17"/></svg>',
    deed_martial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M15.5 8.5L20 4M20 4h-3.5M20 4v3.5"/></svg>',
    deed_mind_clear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18.5c-4.5 0-8-2.5-8-6.5 2.5 0 4.8 1.2 6.2 3C9.6 11.2 10.6 7.5 12 5c1.4 2.5 2.4 6.2 1.8 10 1.4-1.8 3.7-3 6.2-3 0 4-3.5 6.5-8 6.5z"/></svg>',

    // Life, Work, Study, Home, Finance, Nature & Travel (+25)
    deed_deep_work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 19.5h7M12 19.5v-4.2"/><path d="M7.5 15.3h9L14.8 7H9.2l-1.7 8.3z"/><path d="M12 3.5V7"/></svg>',
    deed_graduation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9.5L12 4.8l9.5 4.7L12 14.2 2.5 9.5z"/><path d="M6.5 11.8v4.8c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.8"/><path d="M21 10v5.5"/></svg>',
    deed_flashcards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="14" height="11.5" rx="2"/><path d="M7.5 7V5.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H17.5"/><path d="M7.5 12h6M7.5 15h4"/></svg>',
    deed_podcast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="2.2"/><path d="M8.5 14.5a5 5 0 1 1 7 0"/><path d="M6 17a8.5 8.5 0 1 1 12 0"/><path d="M12 13.2V20.5M9.5 20.5h5"/></svg>',
    deed_calendar_check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.8" width="17" height="15.7" rx="2.2"/><path d="M3.5 9.2h17M8 3v3.2M16 3v3.2"/><path d="M9 14.5l2 2 4-4.2"/></svg>',
    deed_inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 13.5l2.2-8h11.2l2.2 8v5a1.8 1.8 0 0 1-1.8 1.8H6a1.8 1.8 0 0 1-1.8-1.8v-5z"/><path d="M4.2 13.5h4.3l1.3 2.2h4.4l1.3-2.2h4.3"/></svg>',
    deed_timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.2"/><path d="M9.5 3.5h5M12 3.5v2.8M12 13.5l2.6-2.6M17.8 7.6l1.3-1.3"/></svg>',
    deed_broom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 4.2l-7.2 7.2"/><path d="M9.5 10l4.5 4.5-6.2 5.3-3.6-3.6L9.5 10z"/><path d="M7.2 16.8l2-2"/></svg>',
    deed_cooking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10.5h15v6.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-6.5z"/><path d="M3 10.5h18M9.5 10.5V8.5a2.5 2.5 0 0 1 5 0v2"/><path d="M8.5 5.8V4.2M15.5 5.8V4.2" opacity="0.7"/></svg>',
    deed_grocery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5h16l-1.5 8.5a1.5 1.5 0 0 1-1.5 1.2H7a1.5 1.5 0 0 1-1.5-1.2L4 10.5z"/><path d="M8.5 10.5l2-5.5M15.5 10.5l-2-5.5M9.5 14.5v2.5M14.5 14.5v2.5"/></svg>',
    deed_plant_care: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 14.5h9l-1.2 5.5H8.7l-1.2-5.5z"/><path d="M12 14.5V8.5"/><path d="M12 11c-3.2 0-5.2-2-5.2-5 3.2 0 5.2 2 5.2 5z"/><path d="M12 9.5c2.8 0 4.8-1.8 4.8-4.5-2.8 0-4.8 1.8-4.8 4.5z"/></svg>',
    deed_savings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6.5h8v2H8v-2z"/><path d="M7 8.5h10l1.2 3.2v6.8a2 2 0 0 1-2 2H7.8a2 2 0 0 1-2-2v-6.8L7 8.5z"/><path d="M12 11.8v5.2M10.2 13.4c0-.8.8-1.3 1.8-1.3s1.8.5 1.8 1.3-.8 1.1-1.8 1.4-1.8.6-1.8 1.4.8 1.3 1.8 1.3 1.8-.5 1.8-1.3"/></svg>',
    deed_invest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5h16"/><path d="M5.5 15.5l4.2-4.2 3.2 3.2 5.6-6.5"/><path d="M14.5 8h4v4"/></svg>',
    deed_receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.8h12v16.4l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4V3.8z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/></svg>',
    deed_mountain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19.2L9.5 7.5l4.5 7 2.8-4.2 4.2 8.9H3z"/><path d="M7.3 11.5l2.2 1.2 2.2-1.2"/></svg>',
    deed_ocean: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0"/><path d="M3 14.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0"/><path d="M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" opacity="0.65"/></svg>',
    deed_tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5v-5.5M9 20.5h6"/><path d="M12 3.5l5.5 6.5h-2.5l3.5 5H5.5l3.5-5H6.5L12 3.5z"/></svg>',
    deed_sunrise_walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5h18"/><path d="M7.5 18.5a4.5 4.5 0 0 1 9 0"/><path d="M12 5v2.2M6.2 8.2l1.5 1.5M17.8 8.2l-1.5 1.5"/><path d="M8.5 21.2h7" opacity="0.65"/></svg>',
    deed_compass_star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 5.5l1.7 4.8L18.5 12l-4.8 1.7L12 18.5l-1.7-4.8L5.5 12l4.8-1.7z"/></svg>',
    deed_paint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 4.2a2 2 0 0 1 2.8 2.8l-8.5 8.5-3.2.4.4-3.2 8.5-8.5z"/><path d="M9.6 15.9c-1.5-.3-3 .5-3.5 2-.4 1.1-1.3 1.8-2.3 1.8 1.5 1.4 4.2 1.4 5.7-.1.9-.9 1.1-2.4.1-3.7z"/></svg>',
    deed_plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 4.5l-5.2 15-2.6-6-6-2.6 13.8-6.4z"/><path d="M11.7 13.5l7.8-9"/></svg>',
    deed_car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l1.8-4.8A1.8 1.8 0 0 1 8 6.5h8a1.8 1.8 0 0 1 1.7 1.2l1.8 4.8v5.2h-2v-1.5h-11v1.5h-2v-5.2z"/><circle cx="7.5" cy="14.2" r="1" fill="currentColor" stroke="none"/><circle cx="16.5" cy="14.2" r="1" fill="currentColor" stroke="none"/></svg>',
    deed_bicycle_commute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.2" cy="16.2" r="3.2"/><circle cx="17.8" cy="16.2" r="3.2"/><path d="M6.2 16.2l3.8-6.2h4.2l3.6 6.2M10 10l1.8 6.2M14.2 6.8h3.2M5.5 7.5h3.5"/></svg>',
    deed_umbrella: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5a8 8 0 0 1 16 0H4z"/><path d="M12 4.5V3M12 12.5v6a2 2 0 0 1-4 0"/></svg>',
    deed_key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="12" r="4"/><path d="M12.5 12h7.5M16.8 12v2.8M20 12v2.2"/></svg>',

    // UI Utility Icons
    keyboard: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M5.5 8.5h1M8.5 8.5h1M11.5 8.5h1M14.5 8.5h0.5M6.5 11.8h7"/></svg>',
    sliders: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3.5 6h13M3.5 14h13"/><circle cx="7.5" cy="6" r="2" fill="var(--bg-card)"/><circle cx="13" cy="14" r="2" fill="var(--bg-card)"/></svg>',
    grid: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="5.2" height="5.2" rx="1.2"/><rect x="11.3" y="3.5" width="5.2" height="5.2" rx="1.2"/><rect x="3.5" y="11.3" width="5.2" height="5.2" rx="1.2"/><rect x="11.3" y="11.3" width="5.2" height="5.2" rx="1.2"/></svg>',
    play: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="6.5,4.5 15.5,10 6.5,15.5"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="13" rx="2.2"/><path d="M8 20.5h8M12 17.5v3"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.6 2.6 0 0 1 5.1.8c0 1.7-2.5 2.2-2.5 3.6"/><circle cx="12" cy="16.8" r="0.85" fill="currentColor" stroke="none"/></svg>',
    grid4: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.5" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1" fill="currentColor" stroke="none"/></svg>',
    columns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2.2"/><path d="M12 4v16"/></svg>',
    moonStar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18.4 14.6A7.2 7.2 0 1 1 9.4 5.6a5.6 5.6 0 0 0 9 9z"/><path d="M17.2 4.8l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55z" fill="currentColor" stroke="none"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2a13.2 13.2 0 0 1 0 17.6M12 3.2a13.2 13.2 0 0 0 0 17.6"/></svg>',
    sunCloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12.9 10.6a3.4 3.4 0 1 0-4.3 2.6"/><path d="M9.6 4.2v1.4M5.3 5.9l1 1M3.6 10.2H5M13.9 5.9l-1 1"/><path d="M8.5 18.5h10a2.8 2.8 0 0 0 .2-5.5 3.8 3.8 0 0 0-7.1-1.1 3.1 3.1 0 0 0-3.1 6.6z"/></svg>',

    // Mood Icons
    mood_peace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 13c2.5-2 5.5-2 8 0s5.5 2 10 0"/><path d="M5 17c2-1.5 4.5-1.5 6.5 0s4.5 1.5 7.5 0" opacity="0.65"/><circle cx="12" cy="7.5" r="2.2"/></svg>',
    mood_grateful: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/></svg>',
    mood_steady: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M12 5v14"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/></svg>',
    mood_distracted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 9c3-2 6 2 9 0s4-2 7 0"/><path d="M4 14c3-2 6 2 9 0s4-2 7 0" opacity="0.7"/><path d="M7 18.5h10" opacity="0.45"/></svg>',
    mood_anxious: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6.5 16.5h11a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.3 8.1 3.8 3.8 0 0 0 6.5 16.5z"/></svg>',
    mood_heavy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M19 14.2A7.5 7.5 0 1 1 9.8 5a5.8 5.8 0 0 0 9.2 9.2z"/></svg>',
  };

  // Visual Icon Picker Catalog (175 cohesive handcrafted icons with rich search tags!)
  const DEED_ICON_CATALOG = [
    // Islamic & Worship (48)
    { id: 'deed_quran', label: 'Qurʾān', group: 'Islamic', tags: 'quran koran mushaf recitation tilawah book surah ayah read worship islamic' },
    { id: 'deed_hifz', label: 'Ḥifẓ', group: 'Islamic', tags: 'hifz memorize memorization quran bookmark revision surah islamic' },
    { id: 'deed_adhkar', label: 'Adhkār', group: 'Islamic', tags: 'adhkar dhikr tasbih beads misbahah remembrance sabah masa islamic' },
    { id: 'deed_night_adhkar', label: 'Night Dhikr', group: 'Islamic', tags: 'night adhkar sleep moon nawm bedtime stars dhikr islamic' },
    { id: 'deed_masjid', label: 'Masjid', group: 'Islamic', tags: 'masjid mosque jamaah congregation salah prayer dome islamic' },
    { id: 'deed_kaabah', label: 'Kaʿbah', group: 'Islamic', tags: 'kaabah kaaba makkah mecca hajj umrah qiblah cube islamic' },
    { id: 'deed_dua', label: 'Duʿāʾ', group: 'Islamic', tags: 'dua supplication prayer hands ask worship islamic' },
    { id: 'deed_fast', label: 'Ṣiyām', group: 'Islamic', tags: 'siyam fast fasting sawm ramadan sunnah moon white days islamic' },
    { id: 'deed_sadaqah', label: 'Ṣadaqah', group: 'Islamic', tags: 'sadaqah charity giving coin money help poor generosity islamic' },
    { id: 'deed_mulk', label: 'Shield', group: 'Islamic', tags: 'mulk surah protection shield moon kursi guard night islamic' },
    { id: 'deed_kahf', label: 'Lantern', group: 'Islamic', tags: 'kahf friday jumuah light lamp fanus lantern nur islamic' },
    { id: 'deed_salawat', label: 'Ṣalawāt', group: 'Islamic', tags: 'salawat durood prophet blessing star dhikr islamic' },
    { id: 'deed_wudu', label: 'Wuḍūʾ', group: 'Islamic', tags: 'wudu ablution water purity taharah clean wash islamic' },
    { id: 'deed_siwak', label: 'Miswāk', group: 'Islamic', tags: 'miswak siwak teeth brush sunnah oral clean islamic' },
    { id: 'deed_qiyam', label: 'Qiyām', group: 'Islamic', tags: 'qiyam tahajjud night prayer moon stars witr worship islamic' },
    { id: 'deed_sajdah', label: 'Sajdah', group: 'Islamic', tags: 'sajdah rug mat musalla prayer salah prostration islamic' },
    { id: 'deed_istighfar', label: 'Istighfār', group: 'Islamic', tags: 'istighfar forgiveness astaghfirullah heart mercy repentance islamic' },
    { id: 'deed_tawbah', label: 'Tawbah', group: 'Islamic', tags: 'tawbah repent return reset renew forgiveness islamic' },
    { id: 'deed_knowledge', label: 'ʿIlm', group: 'Islamic', tags: 'ilm knowledge study fiqh shafii book learning islamic' },
    { id: 'deed_qiblah', label: 'Qiblah', group: 'Islamic', tags: 'qiblah compass direction makkah prayer islamic' },
    { id: 'deed_dawn', label: 'Dawn', group: 'Islamic', tags: 'dawn fajr sunrise morning duha early sun islamic' },
    { id: 'deed_scroll', label: 'Fiqh', group: 'Islamic', tags: 'fiqh scroll manuscript shafii fatwa study text islamic' },
    { id: 'deed_khutbah', label: 'Minbar', group: 'Islamic', tags: 'minbar khutbah sermon jumuah friday lecture mosque islamic' },
    { id: 'deed_hilal', label: 'Hilāl', group: 'Islamic', tags: 'hilal crescent moon hijri calendar ramadan shawwal islamic' },
    { id: 'deed_tajwid', label: 'Tajwīd', group: 'Islamic', tags: 'tajwid recitation voice mic quran pronunciation islamic' },
    { id: 'deed_adhan', label: 'Adhān', group: 'Islamic', tags: 'adhan azan call prayer iqamah speaker masjid islamic' },
    { id: 'deed_tafsir', label: 'Tafsīr', group: 'Islamic', tags: 'tafsir exegesis quran meaning search study commentary islamic' },
    { id: 'deed_hadith', label: 'Ḥadīth', group: 'Islamic', tags: 'hadith sunnah bukhari muslim narrations book study islamic' },
    { id: 'deed_zakat', label: 'Zakāh', group: 'Islamic', tags: 'zakat zakah charity wealth money finance purify islamic' },
    { id: 'deed_umrah', label: 'ʿUmrah', group: 'Islamic', tags: 'umrah hajj makkah pilgrimage kaabah travel islamic' },
    { id: 'deed_jumuah', label: 'Jumuʿah', group: 'Islamic', tags: 'jumuah friday mosque prayer gathering masjid islamic' },
    { id: 'deed_nikah', label: 'Nikāḥ', group: 'Islamic', tags: 'nikah marriage rings spouse family love sunnah islamic' },
    { id: 'deed_tasbih_hand', label: 'Finger Dhikr', group: 'Islamic', tags: 'tasbih hand fingers count dhikr adhkar sunnah tally islamic' },
    { id: 'deed_minaret', label: 'Minaret', group: 'Islamic', tags: 'minaret tower mosque masjid adhan architecture islamic' },
    { id: 'deed_mihrab', label: 'Miḥrāb', group: 'Islamic', tags: 'mihrab niche arch mosque qiblah prayer sanctuary islamic' },
    { id: 'deed_lantern_glow', label: 'Fanūs', group: 'Islamic', tags: 'fanus lantern glow ramadan light night lamp islamic' },
    { id: 'deed_sunnah_book', label: 'Sunnah Book', group: 'Islamic', tags: 'sunnah book hadith seerah biography read study islamic' },
    { id: 'deed_arabic_pen', label: 'Qalam', group: 'Islamic', tags: 'qalam pen arabic calligraphy writing script journal islamic' },
    { id: 'deed_madinah_dome', label: 'Madīnah', group: 'Islamic', tags: 'madinah green dome nabawi mosque prophet salawat islamic' },
    { id: 'deed_quran_stand', label: 'Rehal', group: 'Islamic', tags: 'rehal stand quran reading desk holder mushaf islamic' },
    { id: 'deed_dates', label: 'Dates', group: 'Islamic', tags: 'dates tamr iftar suhur sunnah ramadan food fast islamic' },
    { id: 'deed_olive', label: 'Olive', group: 'Islamic', tags: 'olive zaytun branch blessed peace sunnah nature islamic' },
    { id: 'deed_iftar', label: 'Ifṭār', group: 'Islamic', tags: 'iftar suhur fast ramadan meal moon bowl sunset islamic' },
    { id: 'deed_zamzam', label: 'Zamzam', group: 'Islamic', tags: 'zamzam water pitcher blessed makkah drink hydration islamic' },
    { id: 'deed_hijab', label: 'Modesty', group: 'Islamic', tags: 'hijab haya modesty shield dignity character islamic' },
    { id: 'deed_eid', label: 'ʿĪd', group: 'Islamic', tags: 'eid moon crescent celebration joy stars holiday islamic' },
    { id: 'deed_dhikr_ring', label: 'Ḥalaqah', group: 'Islamic', tags: 'halaqah circle study dhikr gathering community islamic' },
    { id: 'deed_masjid_key', label: 'Sanctuary Key', group: 'Islamic', tags: 'key masjid sanctuary open guidance prayer islamic' },

    // Heart & Family (30)
    { id: 'deed_parents', label: 'Parents', group: 'Heart', tags: 'parents mother father birr walidayn home family love heart' },
    { id: 'deed_family', label: 'Kinship', group: 'Heart', tags: 'family kinship silat rahim relatives siblings people heart' },
    { id: 'deed_smile', label: 'Iḥsān', group: 'Heart', tags: 'smile ihsan kindness happy cheerful sadaqah face heart' },
    { id: 'deed_tongue', label: 'Speech', group: 'Heart', tags: 'speech tongue silence guard words no backbiting ghibah heart' },
    { id: 'deed_gaze', label: 'Gaze', group: 'Heart', tags: 'gaze lower eye modesty guard purity heart' },
    { id: 'deed_sabr', label: 'Ṣabr', group: 'Heart', tags: 'sabr patience anchor steadfast endurance calm heart' },
    { id: 'deed_shukr', label: 'Shukr', group: 'Heart', tags: 'shukr gratitude thankful sun joy praise alhamdulillah heart' },
    { id: 'deed_peace', label: 'Peace', group: 'Heart', tags: 'peace salam dove calm sakinah tranquility heart' },
    { id: 'deed_community', label: 'Ummah', group: 'Heart', tags: 'ummah community group friends brotherhood mosque people heart' },
    { id: 'deed_call', label: 'Check-In', group: 'Heart', tags: 'call phone contact check in friend family talk heart' },
    { id: 'deed_teach', label: 'Teach', group: 'Heart', tags: 'teach share dawah board class mentor help heart' },
    { id: 'deed_crown', label: 'Honor', group: 'Heart', tags: 'honor crown excellence character dignity noble heart' },
    { id: 'deed_forgive', label: 'Forgive', group: 'Heart', tags: 'forgive pardon mercy afw love heart check' },
    { id: 'deed_neighbor', label: 'Neighbor', group: 'Heart', tags: 'neighbor house home kindness community help heart' },
    { id: 'deed_charity_box', label: 'Charity', group: 'Heart', tags: 'charity sadaqah donation box money giving generosity heart' },
    { id: 'deed_gratitude', label: 'Grateful', group: 'Heart', tags: 'grateful shukr star thankfulness appreciation heart' },
    { id: 'deed_call_family', label: 'Call Family', group: 'Heart', tags: 'call family parents ring phone connect talk relatives heart' },
    { id: 'deed_handshake', label: 'Brotherhood', group: 'Heart', tags: 'handshake agreement trust promise brotherhood deal peace heart' },
    { id: 'deed_baby', label: 'Children', group: 'Heart', tags: 'baby child kids parenting care family love heart' },
    { id: 'deed_elder', label: 'Elders', group: 'Heart', tags: 'elder seniors grandparents respect care help heart' },
    { id: 'deed_hospitality', label: 'Hospitality', group: 'Heart', tags: 'hospitality guest hosting tea generosity welcome home heart' },
    { id: 'deed_letter', label: 'Kind Note', group: 'Heart', tags: 'letter note message appreciation thank you write mail heart' },
    { id: 'deed_ear_listen', label: 'Listening', group: 'Heart', tags: 'ear listen empathy patience attend care heart' },
    { id: 'deed_humility', label: 'Humility', group: 'Heart', tags: 'humility tawadu balance scale justice fair mizan heart' },
    { id: 'deed_truth', label: 'Honesty', group: 'Heart', tags: 'truth sidq honesty integrity check badge character heart' },
    { id: 'deed_anger_cool', label: 'Calm Anger', group: 'Heart', tags: 'anger calm cool waves restrain patience sabr emotion heart' },
    { id: 'deed_orphan', label: 'Orphan Care', group: 'Heart', tags: 'orphan care shelter charity home mercy love heart' },
    { id: 'deed_visiting_sick', label: 'Visit Sick', group: 'Heart', tags: 'visit sick healing care hospital shifa heart sunnah' },
    { id: 'deed_dua_parents', label: 'Parents Duʿāʾ', group: 'Heart', tags: 'dua parents mom dad love care family heart' },
    { id: 'deed_mentor', label: 'Guidance', group: 'Heart', tags: 'mentor guide lamp idea wisdom advise inspire heart' },

    // Health & Mind (40)
    { id: 'deed_water', label: 'Water', group: 'Health', tags: 'water drink glass hydration thirst health' },
    { id: 'deed_walk', label: 'Walking', group: 'Health', tags: 'walk steps footprints stroll exercise cardio health' },
    { id: 'deed_run', label: 'Running', group: 'Health', tags: 'run jog sprint cardio fitness exercise health' },
    { id: 'deed_workout', label: 'Exercise', group: 'Health', tags: 'workout gym dumbbell fitness strength training lift health' },
    { id: 'deed_weights', label: 'Strength', group: 'Health', tags: 'weights kettlebell gym strength muscle workout lift health' },
    { id: 'deed_bike', label: 'Cycling', group: 'Health', tags: 'bike bicycle cycle ride cardio exercise health' },
    { id: 'deed_swim', label: 'Swim', group: 'Health', tags: 'swim pool water sunnah cardio exercise sport health' },
    { id: 'deed_stretch', label: 'Stretch', group: 'Health', tags: 'stretch mobility flexibility yoga warmup posture health' },
    { id: 'deed_sleep', label: 'Sleep', group: 'Health', tags: 'sleep rest moon night bedtime nap recovery health' },
    { id: 'deed_focus', label: 'Focus', group: 'Health', tags: 'focus hourglass timer deep work concentration mind health' },
    { id: 'deed_journal', label: 'Journal', group: 'Health', tags: 'journal diary reflection muhasabah notes notebook write mind' },
    { id: 'deed_phone_off', label: 'Detox', group: 'Health', tags: 'phone off digital detox no screen scrolling limit mind health' },
    { id: 'deed_breath', label: 'Sakīnah', group: 'Health', tags: 'breath sakinah calm inhale exhale anxiety mindfulness health' },
    { id: 'deed_nutrition', label: 'Diet', group: 'Health', tags: 'nutrition food diet healthy fruit eat meal sunnah health' },
    { id: 'deed_nosugar', label: 'No Sugar', group: 'Health', tags: 'no sugar soda junk food fast clean diet health' },
    { id: 'deed_health', label: 'Vitality', group: 'Health', tags: 'health pulse ecg vitality fitness wellness body' },
    { id: 'deed_fresh', label: 'Fresh', group: 'Health', tags: 'fresh cold cool air ice crisp energy health' },
    { id: 'deed_vitamins', label: 'Vitamins', group: 'Health', tags: 'vitamins supplement pill capsule medicine health' },
    { id: 'deed_posture', label: 'Posture', group: 'Health', tags: 'posture spine stand back ergonomic body health' },
    { id: 'deed_sunlight', label: 'Sunlight', group: 'Health', tags: 'sunlight sun vitamin d morning outdoors day health' },
    { id: 'deed_skincare', label: 'Skincare', group: 'Health', tags: 'skincare drop moisture glow wash care health' },
    { id: 'deed_teeth', label: 'Dental', group: 'Health', tags: 'teeth brush floss dental oral clean hygiene health' },
    { id: 'deed_cold_shower', label: 'Shower', group: 'Health', tags: 'shower ghusl cold bath wash clean hygiene health' },
    { id: 'deed_meds', label: 'Medicine', group: 'Health', tags: 'medicine meds medical first aid treatment care health' },
    { id: 'deed_water_bottle', label: 'Hydrate', group: 'Health', tags: 'water bottle flask hydrate drink gym fitness health' },
    { id: 'deed_running', label: 'Cardio Run', group: 'Health', tags: 'running track cardio jog sprint fitness gym health' },
    { id: 'deed_cycling', label: 'Bike Ride', group: 'Health', tags: 'cycling bicycle ride spin cardio fitness gym health' },
    { id: 'deed_sleep_early', label: 'Early Sleep', group: 'Health', tags: 'sleep early night moon zzz rest bedtime fajr health' },
    { id: 'deed_apple', label: 'Whole Fruit', group: 'Health', tags: 'apple fruit snack healthy diet food organic health' },
    { id: 'deed_salad', label: 'Greens', group: 'Health', tags: 'salad greens vegetables bowl diet healthy meal health' },
    { id: 'deed_tea_cup', label: 'Herbal Tea', group: 'Health', tags: 'tea cup herbal chamomile mint calm warm drink health' },
    { id: 'deed_nap', label: 'Qaylūlah', group: 'Health', tags: 'nap qaylulah midday rest sunnah bed sleep energy health' },
    { id: 'deed_steps', label: 'Daily Steps', group: 'Health', tags: 'steps shoe walk 10000 trail cardio fitness health' },
    { id: 'deed_heart_rate', label: 'Heart Beat', group: 'Health', tags: 'heart rate cardio pulse workout health fitness' },
    { id: 'deed_eye_rest', label: 'Eye Break', group: 'Health', tags: 'eye rest blink screen break relax vision health' },
    { id: 'deed_honey', label: 'Sunnah Honey', group: 'Health', tags: 'honey shifa black seed sunnah natural jar food health' },
    { id: 'deed_scale_weight', label: 'Body Scale', group: 'Health', tags: 'scale weight body fitness measure health gym' },
    { id: 'deed_no_caffeine', label: 'No Caffeine', group: 'Health', tags: 'no caffeine coffee cut sleep calm detox health' },
    { id: 'deed_martial', label: 'Archery', group: 'Health', tags: 'archery martial arts target focus sunnah sport fitness health' },
    { id: 'deed_mind_clear', label: 'Clear Mind', group: 'Health', tags: 'mind clear calm lotus focus peace rest mental health' },

    // Life, Study, Work, Home, Finance, Nature & Rewards (57)
    { id: 'deed_book', label: 'Reading', group: 'Life & Rewards', tags: 'book reading literature study library pages learn' },
    { id: 'deed_code', label: 'Coding', group: 'Life & Rewards', tags: 'code programming software dev tech computer work study' },
    { id: 'deed_language', label: 'Arabic', group: 'Life & Rewards', tags: 'language arabic translate study vocabulary speak learn' },
    { id: 'deed_math', label: 'Math', group: 'Life & Rewards', tags: 'math numbers calculate study stem algebra problem' },
    { id: 'deed_science', label: 'Science', group: 'Life & Rewards', tags: 'science flask lab chemistry research study learn' },
    { id: 'deed_exam', label: 'Study', group: 'Life & Rewards', tags: 'exam study cap school university college test degree' },
    { id: 'deed_email', label: 'Email', group: 'Life & Rewards', tags: 'email mail inbox reply work message admin' },
    { id: 'deed_money', label: 'Finance', group: 'Life & Rewards', tags: 'money finance coin income halal earn wealth budget' },
    { id: 'deed_budget', label: 'Wallet', group: 'Life & Rewards', tags: 'budget wallet money spend finance track savings' },
    { id: 'deed_nature', label: 'Nature', group: 'Life & Rewards', tags: 'nature outdoors mountains sun hike reflection scenery' },
    { id: 'deed_garden', label: 'Garden', group: 'Life & Rewards', tags: 'garden plant sprout grow nature home yard' },
    { id: 'deed_clean', label: 'Tidy', group: 'Life & Rewards', tags: 'clean tidy sparkles declutter room home chore' },
    { id: 'deed_laundry', label: 'Laundry', group: 'Life & Rewards', tags: 'laundry clothes shirt wash fold home chore clean' },
    { id: 'deed_cook', label: 'Dining', group: 'Life & Rewards', tags: 'cook utensils kitchen food prepare meal home' },
    { id: 'deed_write', label: 'Writing', group: 'Life & Rewards', tags: 'write quill feather essay blog notes author creative' },
    { id: 'deed_notes', label: 'Checklist', group: 'Life & Rewards', tags: 'notes list checklist tasks plan work organize' },
    { id: 'deed_target', label: 'Goal', group: 'Life & Rewards', tags: 'target goal aim bullseye focus achievement work' },
    { id: 'deed_alarm', label: 'Early Rise', group: 'Life & Rewards', tags: 'alarm clock wake early fajr morning schedule time' },
    { id: 'deed_laptop', label: 'Laptop', group: 'Life & Rewards', tags: 'laptop computer work study desk remote tech' },
    { id: 'deed_commute', label: 'Drive', group: 'Life & Rewards', tags: 'commute drive car vehicle travel road' },
    { id: 'deed_art', label: 'Creative', group: 'Life & Rewards', tags: 'art palette design draw creative craft hobby' },
    { id: 'deed_audio', label: 'Audio', group: 'Life & Rewards', tags: 'audio headphones listen lecture quran audiobook' },
    { id: 'deed_music_off', label: 'No Music', group: 'Life & Rewards', tags: 'no music mute quiet guard ears focus islam' },
    { id: 'deed_camera', label: 'Photo', group: 'Life & Rewards', tags: 'camera photo photography capture memory creative' },
    { id: 'deed_travel', label: 'Journey', group: 'Life & Rewards', tags: 'travel globe world trip journey explore' },
    { id: 'deed_chess', label: 'Strategy', group: 'Life & Rewards', tags: 'chess strategy board game mind think leisure' },
    { id: 'deed_pet', label: 'Pet Care', group: 'Life & Rewards', tags: 'pet cat paw animal mercy feed care home' },
    { id: 'deed_coffee', label: 'Café', group: 'Life & Rewards', tags: 'coffee cafe break reward tea drink treat' },
    { id: 'deed_game', label: 'Leisure', group: 'Life & Rewards', tags: 'game controller gaming play hobby reward leisure' },
    { id: 'deed_gift', label: 'Reward', group: 'Life & Rewards', tags: 'gift present reward surprise celebrate charity' },
    { id: 'deed_meal', label: 'Meal', group: 'Life & Rewards', tags: 'meal bowl food dinner lunch hot reward' },
    { id: 'deed_default', label: 'Star', group: 'Life & Rewards', tags: 'star rub el hizb geometric islamic default emblem' },
    { id: 'deed_deep_work', label: 'Deep Work', group: 'Life & Rewards', tags: 'deep work desk lamp focus study productivity office' },
    { id: 'deed_graduation', label: 'Degree', group: 'Life & Rewards', tags: 'graduation degree diploma university study academic' },
    { id: 'deed_flashcards', label: 'Flashcards', group: 'Life & Rewards', tags: 'flashcards anki review memory study cards learn' },
    { id: 'deed_podcast', label: 'Podcast', group: 'Life & Rewards', tags: 'podcast lecture broadcast mic talk audio learn' },
    { id: 'deed_calendar_check', label: 'Plan Day', group: 'Life & Rewards', tags: 'calendar check schedule plan day routine work' },
    { id: 'deed_inbox', label: 'Inbox Zero', group: 'Life & Rewards', tags: 'inbox zero tray email clean tasks productivity work' },
    { id: 'deed_timer', label: 'Timer', group: 'Life & Rewards', tags: 'timer pomodoro stopwatch time sprint work focus' },
    { id: 'deed_broom', label: 'Sweep', group: 'Life & Rewards', tags: 'broom sweep clean floor house home chore tidy' },
    { id: 'deed_cooking', label: 'Cook Meal', group: 'Life & Rewards', tags: 'cooking pot kitchen recipe home food dinner' },
    { id: 'deed_grocery', label: 'Groceries', group: 'Life & Rewards', tags: 'grocery shopping basket market food errand home' },
    { id: 'deed_plant_care', label: 'Plants', group: 'Life & Rewards', tags: 'plant care pot water green indoor nature home' },
    { id: 'deed_savings', label: 'Savings', group: 'Life & Rewards', tags: 'savings jar money reserve finance barakah wealth' },
    { id: 'deed_invest', label: 'Halal Grow', group: 'Life & Rewards', tags: 'invest chart growth halal finance wealth money work' },
    { id: 'deed_receipt', label: 'Expenses', group: 'Life & Rewards', tags: 'receipt expense track bill budget finance money' },
    { id: 'deed_mountain', label: 'Mountain', group: 'Life & Rewards', tags: 'mountain peak hike climb nature outdoors travel' },
    { id: 'deed_ocean', label: 'Ocean', group: 'Life & Rewards', tags: 'ocean sea waves beach reflect nature travel' },
    { id: 'deed_tree', label: 'Tree', group: 'Life & Rewards', tags: 'tree forest shade plant charity nature outdoors' },
    { id: 'deed_sunrise_walk', label: 'Dawn Walk', group: 'Life & Rewards', tags: 'sunrise walk morning fajr outdoors fresh nature' },
    { id: 'deed_compass_star', label: 'Direction', group: 'Life & Rewards', tags: 'compass star explore navigate direction travel goal' },
    { id: 'deed_paint', label: 'Paint', group: 'Life & Rewards', tags: 'paint brush art draw craft creative hobby' },
    { id: 'deed_plane', label: 'Flight', group: 'Life & Rewards', tags: 'plane flight airport travel journey trip' },
    { id: 'deed_car', label: 'Car Care', group: 'Life & Rewards', tags: 'car drive vehicle road errand commute travel' },
    { id: 'deed_bicycle_commute', label: 'Eco Bike', group: 'Life & Rewards', tags: 'bicycle commute ride cycle green eco travel' },
    { id: 'deed_umbrella', label: 'Rain Ready', group: 'Life & Rewards', tags: 'umbrella rain weather shelter prepare nature' },
    { id: 'deed_key', label: 'Home Key', group: 'Life & Rewards', tags: 'key lock security home night routine safety' },
  ];
  const ITEM_ICON_CATALOG = DEED_ICON_CATALOG;

  // One-Tap Preset Deeds Library (now includes Night Adhkār & Post-Ṣalāh Adhkār!)
  const PRESET_DEEDS = [
    { group: 'Adhkār & Sunnah', title: 'Night Adhkār (Before Sleep)', arabic: 'أَذْكَارُ النَّوْم', icon: 'deed_night_adhkar', category: 'Dīn', mode: 'check', target: 1, unit: 'night', quickSteps: [1], note: 'Āyat al-Kursī, last 2 āyahs of al-Baqarah, 3 Quls 3× & Tasbīḥ Fāṭimah' },
    { group: 'Adhkār & Sunnah', title: 'Post-Ṣalāh Adhkār (33/33/34)', arabic: 'أَذْكَارُ بَعْدَ الصَّلَاة', icon: 'deed_adhkar', category: 'Dīn', mode: 'counter', target: 5, step: 1, unit: 'prayers', quickSteps: [1, 2], note: 'SubḥānAllāh 33×, Alḥamdulillāh 33×, Allāhu Akbar 34× after Farḍ' },
    { group: 'Adhkār & Sunnah', title: 'SubḥānAllāhi wa bi-Ḥamdihi', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', icon: 'deed_adhkar', category: 'Dīn', mode: 'counter', target: 100, step: 10, unit: '×', quickSteps: [10, 33, 100], note: '100× morning & evening' },
    { group: 'Adhkār & Sunnah', title: 'Stay in State of Wuḍūʾ', arabic: 'المُحَافَظَةُ عَلَى الوُضُوء', icon: 'deed_wudu', category: 'Dīn', mode: 'check', target: 1, unit: 'day', quickSteps: [1], note: 'Renew wuḍūʾ throughout the day' },
    { group: 'Adhkār & Sunnah', title: 'Use Miswāk · Oral Sunnah', arabic: 'السِّوَاك', icon: 'deed_siwak', category: 'Dīn', mode: 'counter', target: 5, step: 1, unit: '×', quickSteps: [1, 2], note: 'Before wuḍūʾ & prayers' },
    { group: 'Adhkār & Sunnah', title: 'Ṣalawāt upon the Prophet ﷺ', arabic: 'الصَّلَاةُ عَلَى النَّبِيّ ﷺ', icon: 'deed_salawat', category: 'Dīn', mode: 'counter', target: 100, step: 10, unit: '×', quickSteps: [10, 33, 100], note: 'Brings relief from worry & anxiety' },
    { group: 'Worship & Qurʾān', title: 'Qurʾān Memorization (Ḥifẓ)', arabic: 'حِفْظُ القُرْآن', icon: 'deed_hifz', category: 'Dīn', mode: 'counter', target: 5, step: 1, unit: 'āyahs', quickSteps: [1, 3, 5], note: 'New āyahs or steady revision' },
    { group: 'Worship & Qurʾān', title: 'Pray in Masjid (Jamāʿah)', arabic: 'صَلَاةُ الجَمَاعَة', icon: 'deed_masjid', category: 'Dīn', mode: 'counter', target: 3, step: 1, unit: 'prayers', quickSteps: [1, 2], note: 'Walk to the masjid for congregation' },
    { group: 'Worship & Qurʾān', title: 'Āyat al-Kursī after Farḍ', arabic: 'آيَةُ الكُرْسِيّ', icon: 'deed_mulk', category: 'Dīn', mode: 'counter', target: 5, step: 1, unit: '×', quickSteps: [1, 2], note: 'Recited calmly after each obligatory prayer' },
    { group: 'Worship & Qurʾān', title: 'Sūrat al-Wāqiʿah', arabic: 'سُورَةُ الوَاقِعَة', icon: 'deed_quran', category: 'Dīn', mode: 'check', target: 1, unit: 'sūrah', quickSteps: [1], note: 'Evening recitation' },
    { group: 'Worship & Qurʾān', title: 'Dedicated Duʿāʾ Moment', arabic: 'الدُّعَاء', icon: 'deed_dua', category: 'Dīn', mode: 'counter', target: 10, step: 5, unit: 'min', quickSteps: [5, 10, 15], note: 'Between Adhān & Iqāmah or before dawn' },
    { group: 'Character & Family', title: 'Birr al-Wālidayn (Parents)', arabic: 'بِرُّ الوَالِدَيْن', icon: 'deed_parents', category: 'Family', mode: 'check', target: 1, unit: 'act', quickSteps: [1], note: 'Check in warmly or serve without being asked' },
    { group: 'Character & Family', title: 'Ṣilat al-Raḥim (Kinship)', arabic: 'صِلَةُ الرَّحِم', icon: 'deed_family', category: 'Family', mode: 'counter', target: 1, step: 1, unit: 'calls', quickSteps: [1, 2], note: 'Check on relatives & friends' },
    { group: 'Character & Family', title: 'Intentional Kindness · Smile', arabic: 'تَبَسُّمُكَ صَدَقَة', icon: 'deed_smile', category: 'Character', mode: 'counter', target: 3, step: 1, unit: 'acts', quickSteps: [1, 2], note: 'Gentle words, patience, or helping someone' },
    { group: 'Mind & Health', title: 'Hydration (Water)', arabic: '', icon: 'deed_water', category: 'Health', mode: 'counter', target: 8, step: 1, unit: 'glasses', quickSteps: [1, 2], note: 'Drink seated, in three calm sips' },
    { group: 'Mind & Health', title: 'Brisk Walk / Run', arabic: '', icon: 'deed_walk', category: 'Health', mode: 'counter', target: 3, step: 1, unit: 'km', quickSteps: [1, 2, 5], note: 'Fresh air & sunlight to clear the mind' },
    { group: 'Mind & Health', title: 'Strength / Exercise', arabic: '', icon: 'deed_workout', category: 'Health', mode: 'counter', target: 30, step: 10, unit: 'min', quickSteps: [10, 15, 30], note: 'Care for the amānah of your body' },
    { group: 'Mind & Health', title: 'Sunnah Mindful Eating', arabic: '', icon: 'deed_nutrition', category: 'Health', mode: 'check', target: 1, unit: 'day', quickSteps: [1], note: '1/3 food, 1/3 water, 1/3 breath — avoid overeating' },
    { group: 'Mind & Health', title: 'Screen-Free Wind Down', arabic: '', icon: 'deed_phone_off', category: 'Mind', mode: 'counter', target: 30, step: 10, unit: 'min', quickSteps: [15, 30, 60], note: 'No phone before sleep for deep rest' },
    { group: 'Study & Craft', title: 'Deep Work / Study Session', arabic: '', icon: 'deed_focus', category: 'Work / Study', mode: 'counter', target: 90, step: 15, unit: 'min', quickSteps: [15, 30, 60], note: 'Distraction-free blocks beginning with Bismillāh' },
    { group: 'Study & Craft', title: 'Learn Arabic & Shāfiʿī Fiqh', arabic: 'تَعَلُّمُ العَرَبِيَّةِ وَالفِقْه', icon: 'deed_language', category: 'Knowledge', mode: 'counter', target: 15, step: 5, unit: 'min', quickSteps: [5, 15, 30], note: 'Steady daily study builds lasting mastery' },
    { group: 'Study & Craft', title: 'Read Books', arabic: '', icon: 'deed_book', category: 'Personal', mode: 'counter', target: 15, step: 5, unit: 'pages', quickSteps: [5, 10, 20], note: 'Replace scrolling with reading' },
  ];

  // 28 Authentic Prophetic Ḥadīth (abuaminaelias.com / Ṣaḥīḥayn) & Sayings of the Salaf (sayingsofthesalaf.net)
  // Every mention of the Prophet Muḥammad ﷺ properly carries ﷺ.
  const WISDOM_QUOTES = [
    { text: 'The Prophet ﷺ said: "The most beloved of deeds to Allāh are those that are most consistent, even if they are small."', source: 'Ṣaḥīḥ al-Bukhārī 6464 · Muslim 783' },
    { text: 'Verily, in the remembrance of Allāh do hearts find rest.', source: 'Qurʾān · Sūrat al-Raʿd 13:28' },
    { text: 'Your soul, if you do not occupy it with truth, will occupy you with falsehood.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'The Messenger of Allāh ﷺ said: "The two rakʿahs before Fajr are better than the world and all that is in it."', source: 'Ṣaḥīḥ Muslim 725' },
    { text: 'Cure your heart, for Allāh the Exalted desires from His servants a sound and peaceful heart.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'The Prophet ﷺ said: "Whoever prays the two cool prayers (Fajr and ʿAṣr) will enter Paradise."', source: 'Ṣaḥīḥ al-Bukhārī 574 · Muslim 635' },
    { text: 'Faith is not wishful thinking nor outward adornment; rather, it is what settles in the heart and is confirmed by deeds.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'The Messenger of Allāh ﷺ said: "The five daily prayers are like a flowing river at your door in which you wash five times a day — no impurity remains."', source: 'Ṣaḥīḥ al-Bukhārī 528 · Muslim 667' },
    { text: 'Hold yourselves to account before you are held to account, and weigh your deeds before they are weighed for you.', source: 'ʿUmar ibn al-Khaṭṭāb (raḍiyAllāhu ʿanhu)' },
    { text: 'The Prophet ﷺ said: "Take advantage of five before five: your youth before old age, health before sickness, wealth before poverty, free time before busyness, and life before death."', source: 'al-Ḥākim · Ṣaḥīḥ al-Jāmiʿ 1077' },
    { text: 'Nothing I ever treated was harder for me to rectify than my own intention, for it constantly turns over within me.', source: 'Sufyān al-Thawrī (raḥimahullāh)' },
    { text: 'The Prophet ﷺ said: "Whoever prays ʿIshāʾ in congregation, it is as if he stood for half the night; and whoever prays Fajr in congregation, it is as if he prayed the entire night."', source: 'Ṣaḥīḥ Muslim 656' },
    { text: 'I never regretted anything more than a day whose sun set, decreasing my lifespan while my good deeds did not increase.', source: 'ʿAbdullāh ibn Masʿūd (raḍiyAllāhu ʿanhu)' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever persists in seeking forgiveness, Allāh will make for him a way out of every distress, a relief from every anxiety, and provide for him from where he does not expect."', source: 'Sunan Abī Dāwūd 1518' },
    { text: 'Do not look at the smallness of the sin, rather look at the greatness of the One whom you have disobeyed.', source: 'Bilāl ibn Saʿd (raḥimahullāh)' },
    { text: 'The Prophet ﷺ said: "Do not belittle any good deed, even meeting your brother with a cheerful face."', source: 'Ṣaḥīḥ Muslim 2626' },
    { text: 'Whoever rectifies what is between himself and Allāh in secret, Allāh will rectify what is between him and the people in public.', source: 'Sufyān ibn ʿUyaynah (raḥimahullāh)' },
    { text: 'The Messenger of Allāh ﷺ said: "Ṣalāt al-Ḍuḥā suffices as charity for every single joint in your body."', source: 'Ṣaḥīḥ Muslim 720' },
    { text: 'O son of Ādam, you are nothing but a number of days — whenever a day passes, a part of you has passed.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'The Prophet ﷺ said: "Every son of Ādam errs, and the best of those who err are those who constantly repent."', source: 'Sunan al-Tirmidhī 2499' },
    { text: 'Knowledge is not what is memorized; knowledge is what brings benefit and transforms action.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'The Messenger of Allāh ﷺ said: "Wondrous is the affair of the believer — all of it is good: if ease comes he is grateful, and if hardship comes he is patient."', source: 'Ṣaḥīḥ Muslim 2999' },
    { text: 'Seek your heart in three places: when listening to the Qurʾān, in gatherings of remembrance, and in quiet solitude — if you do not find it, ask Allāh to grant you a heart.', source: 'ʿAbdullāh ibn Masʿūd (raḍiyAllāhu ʿanhu)' },
    { text: 'The Prophet ﷺ said: "Whoever prays twelve voluntary rakʿahs in a day and night, a house will be built for him in Paradise."', source: 'Ṣaḥīḥ Muslim 728' },
    { text: 'When overwhelmed, guard the five Farḍ, Witr, and the two rakʿahs before Fajr — steadiness beats burnout.', source: 'Shāfiʿī Practical Guidance' },
    { text: 'Patience is of two kinds: patience upon what you dislike, and patience in restraining yourself from what you desire.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'The Prophet ﷺ said: "Cleanliness is half of faith, Alḥamdulillāh fills the scale (al-Mīzān), and prayer is light."', source: 'Ṣaḥīḥ Muslim 223' },
    { text: 'He who has no patience has no tranquility in his religion, and the heart finds peace only when it submits to Allāh’s decree.', source: 'Imām al-Nawawī (raḥimahullāh)' },
    { text: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.', source: 'Qurʾān · Sūrat al-Baqarah 2:152' },
    { text: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.', source: 'Qurʾān · Sūrat al-Sharḥ 94:5–6' },
    { text: 'And whoever relies upon Allāh — then He is sufficient for him.', source: 'Qurʾān · Sūrat al-Ṭalāq 65:3' },
    { text: 'The Prophet ﷺ said: "The closest a servant comes to his Lord is while he is in prostration, so increase in supplication."', source: 'Ṣaḥīḥ Muslim 482' },
    { text: 'The Prophet ﷺ said: "Whoever treads a path seeking knowledge, Allāh will make easy for him a path to Paradise."', source: 'Ṣaḥīḥ Muslim 2699' },
    { text: 'The Messenger of Allāh ﷺ said: "Speak good or remain silent."', source: 'Ṣaḥīḥ al-Bukhārī 6018 · Muslim 47' },
    { text: 'The Prophet ﷺ said: "The strong believer is better and more beloved to Allāh than the weak believer, while there is good in both."', source: 'Ṣaḥīḥ Muslim 2664' },
    { text: 'The Messenger of Allāh ﷺ said: "Part of the perfection of a person’s Islām is leaving that which does not concern him."', source: 'Sunan al-Tirmidhī 2317' },
    { text: 'The Prophet ﷺ said: "Charity does not decrease wealth, and Allāh only increases a servant in honor when he forgives."', source: 'Ṣaḥīḥ Muslim 2588' },
    { text: 'The Prophet ﷺ said: "The best among you are those who learn the Qurʾān and teach it."', source: 'Ṣaḥīḥ al-Bukhārī 5027' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever loves to meet Allāh, Allāh loves to meet him."', source: 'Ṣaḥīḥ al-Bukhārī 6507 · Muslim 2683' },
    { text: 'The Prophet ﷺ said: "Be mindful of Allāh and He will protect you; be mindful of Allāh and you will find Him before you."', source: 'Sunan al-Tirmidhī 2516' },
    { text: 'The Messenger of Allāh ﷺ said: "A gentle word is charity, and every step you take toward prayer is charity."', source: 'Ṣaḥīḥ al-Bukhārī 2989 · Muslim 1009' },
    { text: 'The Prophet ﷺ said: "Allāh is Gentle and loves gentleness in all matters."', source: 'Ṣaḥīḥ al-Bukhārī 6927 · Muslim 2165' },
    { text: 'The Messenger of Allāh ﷺ said: "Two words are light on the tongue, heavy on the Scale, and beloved to the Most Merciful: SubḥānAllāhi wa bi-ḥamdihi, SubḥānAllāhi-l-ʿAẓīm."', source: 'Ṣaḥīḥ al-Bukhārī 6406 · Muslim 2694' },
    { text: 'The Prophet ﷺ said: "The one who is skillful with the Qurʾān will be with the noble, obedient angels; and the one who struggles with it receives a double reward."', source: 'Ṣaḥīḥ al-Bukhārī 4937 · Muslim 798' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever prays Fajr is under the protection of Allāh."', source: 'Ṣaḥīḥ Muslim 657' },
    { text: 'The Prophet ﷺ said: "True richness is not an abundance of possessions; rather, true richness is the richness of the soul."', source: 'Ṣaḥīḥ al-Bukhārī 6446 · Muslim 1051' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever does not show mercy will not be shown mercy."', source: 'Ṣaḥīḥ al-Bukhārī 5997 · Muslim 2318' },
    { text: 'The Prophet ﷺ said: "Make things easy and do not make them difficult; give glad tidings and do not drive people away."', source: 'Ṣaḥīḥ al-Bukhārī 69 · Muslim 1734' },
    { text: 'The Messenger of Allāh ﷺ said: "Allāh does not look at your outward appearance or wealth, rather He looks at your hearts and your deeds."', source: 'Ṣaḥīḥ Muslim 2564' },
    { text: 'The Prophet ﷺ said: "There are two blessings which many people lose: good health and free time."', source: 'Ṣaḥīḥ al-Bukhārī 6412' },
    { text: 'The Messenger of Allāh ﷺ said: "The most complete of the believers in faith are those with the best character."', source: 'Sunan Abī Dāwūd 4682 · al-Tirmidhī 1162' },
    { text: 'The Prophet ﷺ said: "Whoever sends one blessing upon me, Allāh sends ten blessings upon him."', source: 'Ṣaḥīḥ Muslim 408' },
    { text: 'The Messenger of Allāh ﷺ said: "None of you truly believes until he loves for his brother what he loves for himself."', source: 'Ṣaḥīḥ al-Bukhārī 13 · Muslim 45' },
    { text: 'The Prophet ﷺ said: "Fear Allāh wherever you are, follow a bad deed with a good deed to erase it, and treat people with good character."', source: 'Sunan al-Tirmidhī 1987' },
    { text: 'The Messenger of Allāh ﷺ said: "The best of people are those who are most beneficial to others."', source: 'al-Muʿjam al-Awsaṭ · Ṣaḥīḥ al-Jāmiʿ 3289' },
    { text: 'The Prophet ﷺ said: "A believer is not stung from the same hole twice."', source: 'Ṣaḥīḥ al-Bukhārī 6133 · Muslim 2998' },
    { text: 'The Messenger of Allāh ﷺ said: "Modesty brings nothing except good."', source: 'Ṣaḥīḥ al-Bukhārī 6117 · Muslim 37' },
    { text: 'The Prophet ﷺ said: "The strong person is not the one who overcomes others in wrestling, but the one who controls himself when angry."', source: 'Ṣaḥīḥ al-Bukhārī 6114 · Muslim 2609' },
    { text: 'The Messenger of Allāh ﷺ said: "Supplication is the very essence of worship."', source: 'Sunan al-Tirmidhī 3372' },
    { text: 'The Prophet ﷺ said: "Keep your tongue moist with the remembrance of Allāh."', source: 'Sunan al-Tirmidhī 3375 · Ibn Mājah 3793' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever relieves a believer’s distress in this world, Allāh will relieve his distress on the Day of Resurrection."', source: 'Ṣaḥīḥ Muslim 2699' },
    { text: 'The Prophet ﷺ said: "He who does not thank people does not thank Allāh."', source: 'Sunan Abī Dāwūd 4811 · al-Tirmidhī 1954' },
    { text: 'The Messenger of Allāh ﷺ said: "Tie your camel first, then place your trust in Allāh."', source: 'Sunan al-Tirmidhī 2517' },
    { text: 'The Prophet ﷺ said: "Read the Qurʾān, for it will come as an intercessor for its companions on the Day of Resurrection."', source: 'Ṣaḥīḥ Muslim 804' },
    { text: 'The Messenger of Allāh ﷺ said: "Give glad tidings to those who walk to the mosques in darkness of complete light on the Day of Resurrection."', source: 'Sunan Abī Dāwūd 561 · al-Tirmidhī 223' },
    { text: 'The Prophet ﷺ said: "Every deed of the son of Ādam is multiplied, except fasting — for it is Mine and I Myself reward it."', source: 'Ṣaḥīḥ al-Bukhārī 1904 · Muslim 1151' },
    { text: 'The Messenger of Allāh ﷺ said: "Look at those beneath you and do not look at those above you, lest you belittle the favors of Allāh upon you."', source: 'Ṣaḥīḥ Muslim 2963' },
    { text: 'The Prophet ﷺ said: "Verily, actions are judged only by intentions, and every person shall have only what they intended."', source: 'Ṣaḥīḥ al-Bukhārī 1 · Muslim 1907' },
    { text: 'The Messenger of Allāh ﷺ said: "No fatigue, illness, anxiety, sorrow, or harm befalls a believer — even the prick of a thorn — except that Allāh expiates his sins by it."', source: 'Ṣaḥīḥ al-Bukhārī 5641 · Muslim 2573' },
    { text: 'The Prophet ﷺ said: "He who conceals the faults of a Muslim, Allāh will conceal his faults in this world and the Hereafter."', source: 'Ṣaḥīḥ Muslim 2699' },
    { text: 'The Messenger of Allāh ﷺ said: "Whoever wakes up safely in his home, healthy in his body, and has his food for the day — it is as if the whole world was given to him."', source: 'Sunan al-Tirmidhī 2346' },
    { text: 'The Prophet ﷺ said: "Be in this world as though you were a stranger or a traveler passing through."', source: 'Ṣaḥīḥ al-Bukhārī 6416' },
    { text: 'The Messenger of Allāh ﷺ said: "Indeed, Allāh loves that when one of you does a deed, he perfects it with excellence (Iḥsān)."', source: 'Shuʿab al-Īmān · al-Ṭabarānī' },
    { text: 'The Prophet ﷺ said: "Whoever guards what is between his jaws and what is between his legs, I guarantee him Paradise."', source: 'Ṣaḥīḥ al-Bukhārī 6474' },
    { text: 'The Messenger of Allāh ﷺ said: "The Lord descends in the last third of every night and asks: Who is calling upon Me that I may answer him?"', source: 'Ṣaḥīḥ al-Bukhārī 1145 · Muslim 758' },
    { text: 'The Prophet ﷺ said: "A single step toward the masjid raises a servant one degree and removes one sin."', source: 'Ṣaḥīḥ Muslim 666' },
    { text: 'The Messenger of Allāh ﷺ said: "Do not envy one another, do not hate one another, and be servants of Allāh as brothers."', source: 'Ṣaḥīḥ Muslim 2564' },
    { text: 'The Prophet ﷺ said: "Your Lord is Shy and Generous; He is shy to turn away empty the hands of a servant raised to Him in supplication."', source: 'Sunan Abī Dāwūd 1488 · al-Tirmidhī 3556' },
    { text: 'The Messenger of Allāh ﷺ said: "Smiling in the face of your brother is an act of charity."', source: 'Sunan al-Tirmidhī 1956' },
    { text: 'The Prophet ﷺ said: "Whoever fasts one day for the sake of Allāh, Allāh will distance his face from the Fire by seventy autumns."', source: 'Ṣaḥīḥ al-Bukhārī 2840 · Muslim 1153' },
    { text: 'The Messenger of Allāh ﷺ said: "When Allāh wills good for a servant, He grants him deep understanding of the religion."', source: 'Ṣaḥīḥ al-Bukhārī 71 · Muslim 1037' },
    { text: 'Allāh does not burden a soul beyond what it can bear.', source: 'Qurʾān · Sūrat al-Baqarah 2:286' },
    { text: 'If you are grateful, I will surely increase you in favor.', source: 'Qurʾān · Sūrat Ibrāhīm 14:7' },
    { text: 'And My mercy encompasses all things.', source: 'Qurʾān · Sūrat al-Aʿrāf 7:156' },
    { text: 'Indeed, good deeds erase bad deeds — that is a reminder for those who remember.', source: 'Qurʾān · Sūrat Hūd 11:114' },
    { text: 'And seek help through patience and prayer; truly it is heavy except for the humbly submissive.', source: 'Qurʾān · Sūrat al-Baqarah 2:45' },
    { text: 'Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allāh.', source: 'Qurʾān · Sūrat al-Zumar 39:53' },
    { text: 'Indeed, Allāh is with the patient.', source: 'Qurʾān · Sūrat al-Baqarah 2:153' },
    { text: 'And He is with you wherever you are.', source: 'Qurʾān · Sūrat al-Ḥadīd 57:4' },
    { text: 'Call upon Me; I will respond to you.', source: 'Qurʾān · Sūrat Ghāfir 40:60' },
    { text: 'Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allāh is greater.', source: 'Qurʾān · Sūrat al-ʿAnkabūt 29:45' },
    { text: 'Is the reward for goodness anything other than goodness?', source: 'Qurʾān · Sūrat al-Raḥmān 55:60' },
    { text: 'My Lord, increase me in knowledge.', source: 'Qurʾān · Sūrat Ṭā-Hā 20:114' },
    { text: 'And your Lord is going to give you, and you will be satisfied.', source: 'Qurʾān · Sūrat al-Ḍuḥā 93:5' },
    { text: 'Whoever fears Allāh — He will make for him a way out, and provide for him from where he does not expect.', source: 'Qurʾān · Sūrat al-Ṭalāq 65:2–3' },
    { text: 'The heart was created to love Allāh alone; when it attaches to anything else, it grows restless until it returns to Him.', source: 'Ibn al-Qayyim (raḥimahullāh)' },
    { text: 'In the heart there is a loneliness that cannot be removed except by intimacy with Allāh.', source: 'Ibn al-Qayyim (raḥimahullāh)' },
    { text: 'Leave a deed only out of sincerity, and perform a deed only for Allāh — for both showing off and abandoning good for people’s eyes are traps.', source: 'al-Fuḍayl ibn ʿIyāḍ (raḥimahullāh)' },
    { text: 'The believer wakes up concerned about his prayer and sleeps concerned about his heart.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'Indeed, Allāh is with those who are patient.', source: 'Qurʾān · Sūrah al-Baqarah 2:153' },
    { text: 'Allāh intends for you ease and does not intend for you hardship.', source: 'Qurʾān · Sūrah al-Baqarah 2:185' },
    { text: 'And when My servants ask you concerning Me — indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.', source: 'Qurʾān · Sūrah al-Baqarah 2:186' },
    { text: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good, and protect us from the punishment of the Fire.', source: 'Qurʾān · Sūrah al-Baqarah 2:201' },
    { text: 'And whatever good you put forward for yourselves — you will find it with Allāh.', source: 'Qurʾān · Sūrah al-Baqarah 2:110' },
    { text: 'Indeed, Allāh loves those who are constantly repentant and loves those who purify themselves.', source: 'Qurʾān · Sūrah al-Baqarah 2:222' },
    { text: 'Guard strictly the prayers, especially the middle prayer, and stand before Allāh devoutly obedient.', source: 'Qurʾān · Sūrah al-Baqarah 2:238' },
    { text: 'Allāh is the ally of those who believe. He brings them out from darknesses into the light.', source: 'Qurʾān · Sūrah al-Baqarah 2:257' },
    { text: 'Kind speech and forgiveness are better than charity followed by injury.', source: 'Qurʾān · Sūrah al-Baqarah 2:263' },
    { text: 'He gives wisdom to whom He wills, and whoever has been given wisdom has certainly been given much good.', source: 'Qurʾān · Sūrah al-Baqarah 2:269' },
    { text: 'Our Lord, let not our hearts deviate after You have guided us, and grant us from Yourself mercy.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:8' },
    { text: 'Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:190' },
    { text: 'Hold firmly to the rope of Allāh all together and do not become divided.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:103' },
    { text: 'And hasten to forgiveness from your Lord and a garden as wide as the heavens and earth, prepared for the righteous.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:133' },
    { text: 'Those who restrain anger and who pardon the people — and Allāh loves the doers of good.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:134' },
    { text: 'So do not weaken and do not grieve, and you will be superior if you are believers.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:139' },
    { text: 'And when you have decided, then rely upon Allāh. Indeed, Allāh loves those who rely upon Him.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:159' },
    { text: 'Sufficient for us is Allāh, and He is the best Disposer of affairs.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:173' },
    { text: 'O you who have believed, persevere and endure and remain stationed and fear Allāh that you may be successful.', source: 'Qurʾān · Sūrah Āl ʿImrān 3:200' },
    { text: 'And whoever does a wrong or wrongs himself but then seeks forgiveness of Allāh will find Allāh Forgiving and Merciful.', source: 'Qurʾān · Sūrah al-Nisāʾ 4:110' },
    { text: 'Indeed, prayer has been decreed upon the believers a decree of specified times.', source: 'Qurʾān · Sūrah al-Nisāʾ 4:103' },
    { text: 'And Allāh wants to lighten for you your difficulties; and mankind was created weak.', source: 'Qurʾān · Sūrah al-Nisāʾ 4:28' },
    { text: 'Cooperate in righteousness and piety, but do not cooperate in sin and aggression.', source: 'Qurʾān · Sūrah al-Māʾidah 5:2' },
    { text: 'O you who have believed, be persistently standing firm for Allāh, witnesses in justice.', source: 'Qurʾān · Sūrah al-Māʾidah 5:8' },
    { text: 'And if Allāh should touch you with adversity, there is no remover of it except Him; and if He touches you with good — then He is over all things competent.', source: 'Qurʾān · Sūrah al-Anʿām 6:17' },
    { text: 'Say, indeed my prayer, my rites of sacrifice, my living and my dying are for Allāh, Lord of the worlds.', source: 'Qurʾān · Sūrah al-Anʿām 6:162' },
    { text: 'Whoever comes with a good deed will have ten times the like thereof to his credit.', source: 'Qurʾān · Sūrah al-Anʿām 6:160' },
    { text: 'My mercy encompasses all things.', source: 'Qurʾān · Sūrah al-Aʿrāf 7:156' },
    { text: 'Call upon your Lord in humility and privately; indeed, He does not like transgressors.', source: 'Qurʾān · Sūrah al-Aʿrāf 7:55' },
    { text: 'And remember your Lord within yourself in humility and in fear without being apparent in speech — in the mornings and the evenings.', source: 'Qurʾān · Sūrah al-Aʿrāf 7:205' },
    { text: 'So when the Qurʾān is recited, then listen to it and pay attention that you may receive mercy.', source: 'Qurʾān · Sūrah al-Aʿrāf 7:204' },
    { text: 'Take what is given freely, enjoin what is good, and turn away from the ignorant.', source: 'Qurʾān · Sūrah al-Aʿrāf 7:199' },
    { text: 'Indeed, Allāh will not change the condition of a people until they change what is in themselves.', source: 'Qurʾān · Sūrah al-Raʿd 13:11' },
    { text: 'Say: Never will we be struck except by what Allāh has decreed for us; He is our protector.', source: 'Qurʾān · Sūrah al-Tawbah 9:51' },
    { text: 'Do not grieve; indeed Allāh is with us.', source: 'Qurʾān · Sūrah al-Tawbah 9:40' },
    { text: 'O you who have believed, fear Allāh and be with those who are true.', source: 'Qurʾān · Sūrah al-Tawbah 9:119' },
    { text: 'Unquestionably, for the allies of Allāh there will be no fear concerning them, nor will they grieve.', source: 'Qurʾān · Sūrah Yūnus 10:62' },
    { text: 'O mankind, there has come to you instruction from your Lord and healing for what is in the breasts and guidance and mercy for the believers.', source: 'Qurʾān · Sūrah Yūnus 10:57' },
    { text: 'And establish prayer at the two ends of the day and at the approach of the night. Indeed, good deeds do away with misdeeds.', source: 'Qurʾān · Sūrah Hūd 11:114' },
    { text: 'And be patient, for indeed Allāh does not allow to be lost the reward of those who do good.', source: 'Qurʾān · Sūrah Hūd 11:115' },
    { text: 'My success is not but through Allāh. Upon Him I have relied, and to Him I return.', source: 'Qurʾān · Sūrah Hūd 11:88' },
    { text: 'So remain on a right course as you have been commanded.', source: 'Qurʾān · Sūrah Hūd 11:112' },
    { text: 'I only complain of my suffering and my grief to Allāh, and I know from Allāh that which you do not know.', source: 'Qurʾān · Sūrah Yūsuf 12:86' },
    { text: 'Indeed, no one despairs of relief from Allāh except the disbelieving people.', source: 'Qurʾān · Sūrah Yūsuf 12:87' },
    { text: 'Indeed, he who fears Allāh and is patient, then indeed Allāh does not allow to be lost the reward of those who do good.', source: 'Qurʾān · Sūrah Yūsuf 12:90' },
    { text: 'Allāh is the best guardian, and He is the most merciful of the merciful.', source: 'Qurʾān · Sūrah Yūsuf 12:64' },
    { text: 'Peace be upon you for what you patiently endured. And excellent is the final home.', source: 'Qurʾān · Sūrah al-Raʿd 13:24' },
    { text: 'My Lord, make me an establisher of prayer, and many from my descendants. Our Lord, and accept my supplication.', source: 'Qurʾān · Sūrah Ibrāhīm 14:40' },
    { text: 'And if you should count the favors of Allāh, you could not enumerate them. Indeed, Allāh is Forgiving and Merciful.', source: 'Qurʾān · Sūrah al-Naḥl 16:18' },
    { text: 'Indeed, Allāh is with those who fear Him and those who are doers of good.', source: 'Qurʾān · Sūrah al-Naḥl 16:128' },
    { text: 'Whoever does righteousness, whether male or female, while a believer — We will surely cause him to live a good life.', source: 'Qurʾān · Sūrah al-Naḥl 16:97' },
    { text: 'Invite to the way of your Lord with wisdom and good instruction, and argue with them in a way that is best.', source: 'Qurʾān · Sūrah al-Naḥl 16:125' },
    { text: 'And whatever you have of favor — it is from Allāh.', source: 'Qurʾān · Sūrah al-Naḥl 16:53' },
    { text: 'Indeed, this Qurʾān guides to that which is most suitable and gives good tidings to the believers who do righteous deeds.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:9' },
    { text: 'And lower to your parents the wing of humility out of mercy and say: My Lord, have mercy upon them as they brought me up when I was small.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:24' },
    { text: 'And tell My servants to say that which is best.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:53' },
    { text: 'Establish prayer at the decline of the sun until the darkness of the night and also the Qurʾān of dawn. Indeed, the recitation of dawn is ever witnessed.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:78' },
    { text: 'And from part of the night, pray with it as additional worship for you; it is expected that your Lord will resurrect you to a praised station.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:79' },
    { text: 'And We send down of the Qurʾān that which is healing and mercy for the believers.', source: 'Qurʾān · Sūrah al-Isrāʾ 17:82' },
    { text: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.', source: 'Qurʾān · Sūrah al-Kahf 18:10' },
    { text: 'And keep yourself patient by being with those who call upon their Lord in the morning and the evening, seeking His countenance.', source: 'Qurʾān · Sūrah al-Kahf 18:28' },
    { text: 'Wealth and children are but adornment of the worldly life. But the enduring good deeds are better to your Lord for reward and better for one\'s hope.', source: 'Qurʾān · Sūrah al-Kahf 18:46' },
    { text: 'Indeed, those who have believed and done righteous deeds — indeed, We will not allow to be lost the reward of any who did well in deeds.', source: 'Qurʾān · Sūrah al-Kahf 18:30' },
    { text: 'Indeed, those who have believed and done righteous deeds — the Most Merciful will appoint for them affection.', source: 'Qurʾān · Sūrah Maryam 19:96' },
    { text: 'My Lord, expand for me my breast, and ease for me my task.', source: 'Qurʾān · Sūrah Ṭā-Hā 20:25–26' },
    { text: 'Fear not. Indeed, I am with you both; I hear and I see.', source: 'Qurʾān · Sūrah Ṭā-Hā 20:46' },
    { text: 'Say: My Lord, increase me in knowledge.', source: 'Qurʾān · Sūrah Ṭā-Hā 20:114' },
    { text: 'And enjoin prayer upon your family and be steadfast therein. We ask you not for provision; We provide for you, and the best outcome is for righteousness.', source: 'Qurʾān · Sūrah Ṭā-Hā 20:132' },
    { text: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.', source: 'Qurʾān · Sūrah al-Anbiyāʾ 21:87' },
    { text: 'And We have not sent you, O Muḥammad ﷺ, except as a mercy to the worlds.', source: 'Qurʾān · Sūrah al-Anbiyāʾ 21:107' },
    { text: 'Indeed, those who reverence the symbols of Allāh — indeed, it is from the piety of hearts.', source: 'Qurʾān · Sūrah al-Ḥajj 22:32' },
    { text: 'Certainly will the believers have succeeded: they who are during their prayer humbly submissive.', source: 'Qurʾān · Sūrah al-Muʾminūn 23:1–2' },
    { text: 'And they who carefully maintain their prayers — those are the inheritors.', source: 'Qurʾān · Sūrah al-Muʾminūn 23:9–10' },
    { text: 'And say: My Lord, forgive and have mercy, and You are the best of the merciful.', source: 'Qurʾān · Sūrah al-Muʾminūn 23:118' },
    { text: 'Allāh is the Light of the heavens and the earth.', source: 'Qurʾān · Sūrah al-Nūr 24:35' },
    { text: 'Let them pardon and overlook. Would you not like that Allāh should forgive you?', source: 'Qurʾān · Sūrah al-Nūr 24:22' },
    { text: 'And the servants of the Most Merciful are those who walk upon the earth easily, and when the ignorant address them harshly, they say words of peace.', source: 'Qurʾān · Sūrah al-Furqān 25:63' },
    { text: 'And those who spend part of the night to their Lord prostrating and standing in prayer.', source: 'Qurʾān · Sūrah al-Furqān 25:64' },
    { text: 'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.', source: 'Qurʾān · Sūrah al-Furqān 25:74' },
    { text: 'And when I am ill, it is He who cures me.', source: 'Qurʾān · Sūrah al-Shuʿarāʾ 26:80' },
    { text: 'The Day when there will not benefit anyone wealth or children — but only one who comes to Allāh with a sound heart.', source: 'Qurʾān · Sūrah al-Shuʿarāʾ 26:88–89' },
    { text: 'No! Indeed, with me is my Lord; He will guide me.', source: 'Qurʾān · Sūrah al-Shuʿarāʾ 26:62' },
    { text: 'Is He not best who responds to the desperate one when he calls upon Him and removes evil?', source: 'Qurʾān · Sūrah al-Naml 27:62' },
    { text: 'My Lord, indeed I am, for whatever good You would send down to me, in need.', source: 'Qurʾān · Sūrah al-Qaṣaṣ 28:24' },
    { text: 'And seek, through that which Allāh has given you, the home of the Hereafter; and do not forget your share of the world. And do good as Allāh has done good to you.', source: 'Qurʾān · Sūrah al-Qaṣaṣ 28:77' },
    { text: 'And those who strive for Us — We will surely guide them to Our ways. And indeed, Allāh is with the doers of good.', source: 'Qurʾān · Sūrah al-ʿAnkabūt 29:69' },
    { text: 'So be patient. Indeed, the promise of Allāh is truth.', source: 'Qurʾān · Sūrah al-Rūm 30:60' },
    { text: 'Establish prayer, enjoin what is right, forbid what is wrong, and be patient over what befalls you. Indeed, that is of the matters requiring determination.', source: 'Qurʾān · Sūrah Luqmān 31:17' },
    { text: 'And be moderate in your pace and lower your voice.', source: 'Qurʾān · Sūrah Luqmān 31:19' },
    { text: 'Their sides forsake their beds, invoking their Lord in fear and aspiration, and from what We have provided them, they spend.', source: 'Qurʾān · Sūrah al-Sajdah 32:16' },
    { text: 'And no soul knows what has been hidden for them of comfort for eyes as reward for what they used to do.', source: 'Qurʾān · Sūrah al-Sajdah 32:17' },
    { text: 'Indeed, Allāh confers blessing upon the Prophet ﷺ, and His angels as well. O you who have believed, ask Allāh to confer blessing upon him and ask for peace.', source: 'Qurʾān · Sūrah al-Aḥzāb 33:56' },
    { text: 'O you who have believed, remember Allāh with much remembrance, and exalt Him morning and afternoon.', source: 'Qurʾān · Sūrah al-Aḥzāb 33:41–42' },
    { text: 'O you who have believed, fear Allāh and speak words of appropriate justice; He will amend for you your deeds and forgive you your sins.', source: 'Qurʾān · Sūrah al-Aḥzāb 33:70–71' },
    { text: 'Whatever you spend in His cause, He will compensate it; and He is the best of providers.', source: 'Qurʾān · Sūrah Sabaʾ 34:39' },
    { text: 'Whatever Allāh grants to people of mercy — none can withhold it.', source: 'Qurʾān · Sūrah Fāṭir 35:2' },
    { text: 'Indeed, those who recite the Book of Allāh and establish prayer and spend out of what We have provided for them, secretly and publicly, can expect a commerce that will never perish.', source: 'Qurʾān · Sūrah Fāṭir 35:29' },
    { text: 'Indeed, the patient will be given their reward without account.', source: 'Qurʾān · Sūrah al-Zumar 39:10' },
    { text: 'Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allāh. Indeed, Allāh forgives all sins.', source: 'Qurʾān · Sūrah al-Zumar 39:53' },
    { text: 'Is not Allāh sufficient for His servant?', source: 'Qurʾān · Sūrah al-Zumar 39:36' },
    { text: 'And your Lord says: Call upon Me; I will respond to you.', source: 'Qurʾān · Sūrah Ghāfir 40:60' },
    { text: 'And I entrust my affair to Allāh. Indeed, Allāh is Seeing of His servants.', source: 'Qurʾān · Sūrah Ghāfir 40:44' },
    { text: 'Indeed, those who have said: Our Lord is Allāh, and then remained on a right course — the angels will descend upon them, saying: Do not fear and do not grieve.', source: 'Qurʾān · Sūrah Fuṣṣilat 41:30' },
    { text: 'Repel evil by that which is better; and thereupon the one whom between you and him is enmity will become as though he was a devoted friend.', source: 'Qurʾān · Sūrah Fuṣṣilat 41:34' },
    { text: 'And whoever pardons and makes reconciliation — his reward is due from Allāh.', source: 'Qurʾān · Sūrah al-Shūrā 42:40' },
    { text: 'And whoever is patient and forgives — indeed, that is of the matters requiring resolve.', source: 'Qurʾān · Sūrah al-Shūrā 42:43' },
    { text: 'Allāh is Subtle with His servants; He gives provision to whom He wills.', source: 'Qurʾān · Sūrah al-Shūrā 42:19' },
    { text: 'And those who are guided — He increases them in guidance and gives them their righteousness.', source: 'Qurʾān · Sūrah Muḥammad 47:17' },
    { text: 'It is He who sent down tranquility (Sakīnah) into the hearts of the believers that they would increase in faith along with their faith.', source: 'Qurʾān · Sūrah al-Fatḥ 48:4' },
    { text: 'O you who have believed, avoid much suspicion. Indeed, some suspicion is sin. And do not spy or backbite each other.', source: 'Qurʾān · Sūrah al-Ḥujurāt 49:12' },
    { text: 'Indeed, the most noble of you in the sight of Allāh is the most righteous of you.', source: 'Qurʾān · Sūrah al-Ḥujurāt 49:13' },
    { text: 'And exalt the praise of your Lord before the rising of the sun and before its setting.', source: 'Qurʾān · Sūrah Qāf 50:39' },
    { text: 'And in the hours before dawn they would ask forgiveness.', source: 'Qurʾān · Sūrah al-Dhāriyāt 51:18' },
    { text: 'And remind, for indeed the reminder benefits the believers.', source: 'Qurʾān · Sūrah al-Dhāriyāt 51:55' },
    { text: 'So flee to Allāh. Indeed, I am to you from Him a clear warner.', source: 'Qurʾān · Sūrah al-Dhāriyāt 51:50' },
    { text: 'And be patient for the decision of your Lord, for indeed you are in Our eyes.', source: 'Qurʾān · Sūrah al-Ṭūr 52:48' },
    { text: 'And that there is not for man except that good for which he strives, and that his effort is going to be seen.', source: 'Qurʾān · Sūrah al-Najm 53:39–40' },
    { text: 'And We have certainly made the Qurʾān easy for remembrance, so is there any who will remember?', source: 'Qurʾān · Sūrah al-Qamar 54:17' },
    { text: 'Is the reward for good anything but good?', source: 'Qurʾān · Sūrah al-Raḥmān 55:60' },
    { text: 'He is with you wherever you are. And Allāh, of what you do, is Seeing.', source: 'Qurʾān · Sūrah al-Ḥadīd 57:4' },
    { text: 'Has the time not come for those who have believed that their hearts should become humbly submissive at the remembrance of Allāh?', source: 'Qurʾān · Sūrah al-Ḥadīd 57:16' },
    { text: 'O you who have believed, fear Allāh. And let every soul look to what it has put forth for tomorrow.', source: 'Qurʾān · Sūrah al-Ḥashr 59:18' },
    { text: 'And whoever is protected from the stinginess of his soul — it is those who will be the successful.', source: 'Qurʾān · Sūrah al-Ḥashr 59:9' },
    { text: 'No disaster strikes except by permission of Allāh. And whoever believes in Allāh — He will guide his heart.', source: 'Qurʾān · Sūrah al-Taghābun 64:11' },
    { text: 'So fear Allāh as much as you are able and listen and obey and spend; it is better for your selves.', source: 'Qurʾān · Sūrah al-Taghābun 64:16' },
    { text: 'And whoever fears Allāh — He will make for him a way out, and will provide for him from where he does not expect.', source: 'Qurʾān · Sūrah al-Ṭalāq 65:2–3' },
    { text: 'Allāh will bring about, after hardship, ease.', source: 'Qurʾān · Sūrah al-Ṭalāq 65:7' },
    { text: 'He who created death and life to test you as to which of you is best in deed.', source: 'Qurʾān · Sūrah al-Mulk 67:2' },
    { text: 'And indeed, you are of a great moral character.', source: 'Qurʾān · Sūrah al-Qalam 68:4' },
    { text: 'So be patient with gracious patience.', source: 'Qurʾān · Sūrah al-Maʿārij 70:5' },
    { text: 'Ask forgiveness of your Lord. Indeed, He is ever a Perpetual Forgiver.', source: 'Qurʾān · Sūrah Nūḥ 71:10' },
    { text: 'Indeed, the hours of the night are more effective for concurrence of heart and tongue and more suitable for words.', source: 'Qurʾān · Sūrah al-Muzzammil 73:6' },
    { text: 'And recite the Qurʾān with measured recitation.', source: 'Qurʾān · Sūrah al-Muzzammil 73:4' },
    { text: 'And remember the name of your Lord and devote yourself to Him with complete devotion.', source: 'Qurʾān · Sūrah al-Muzzammil 73:8' },
    { text: 'Indeed, We feed you only for the countenance of Allāh. We wish not from you reward or gratitude.', source: 'Qurʾān · Sūrah al-Insān 76:9' },
    { text: 'He has certainly succeeded who purifies himself, and mentions the name of his Lord and prays.', source: 'Qurʾān · Sūrah al-Aʿlā 87:14–15' },
    { text: 'Your Lord has not taken leave of you, nor has He detested you. And the Hereafter is better for you than the first life.', source: 'Qurʾān · Sūrah al-Ḍuḥā 93:3–4' },
    { text: 'So when you have finished your duties, then stand up for worship, and to your Lord direct your longing.', source: 'Qurʾān · Sūrah al-Sharḥ 94:7–8' },
    { text: 'Prostrate and draw near to Allāh.', source: 'Qurʾān · Sūrah al-ʿAlaq 96:19' },
    { text: 'So whoever does an atom\'s weight of good will see it.', source: 'Qurʾān · Sūrah al-Zalzalah 99:7' },
    { text: 'By time, indeed mankind is in loss — except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.', source: 'Qurʾān · Sūrah al-ʿAṣr 103:1–3' },
    { text: 'Actions are judged only by intentions, and every person shall have only that which they intended.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 1' },
    { text: 'The most beloved of deeds to Allāh are those that are most consistent, even if they are small.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6464' },
    { text: 'Take on only as much as you can do of good deeds, for the best of deeds is that which is done consistently, even if it is little.', source: 'Prophet Muḥammad ﷺ · Sunan Ibn Mājah 4240 (Ṣaḥīḥ)' },
    { text: 'None of you truly believes until he loves for his brother what he loves for himself.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 13' },
    { text: 'Whoever believes in Allāh and the Last Day, let him speak good or remain silent.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6018' },
    { text: 'Cleanliness is half of faith, and Alḥamdulillāh fills the scales (Mīzān).', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 223' },
    { text: 'Charity does not decrease wealth, and Allāh does not increase a servant who forgives except in honor.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2588' },
    { text: 'Whoever humbles himself for the sake of Allāh, Allāh will raise him in status.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2588' },
    { text: 'The strong person is not the one who overcomes others in wrestling; rather, the strong person is the one who controls himself when angry.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6114' },
    { text: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 69' },
    { text: 'Richness is not having many possessions, but richness is contentment of the soul.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6446' },
    { text: 'How wonderful is the affair of the believer, for his affairs are all good: if something good happens, he is grateful and that is good for him; if hardship strikes, he is patient and that is good for him.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2999' },
    { text: 'There are two blessings that many people lose out on: health and free time.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6412' },
    { text: 'The best among you are those who learn the Qurʾān and teach it.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 5027' },
    { text: 'Read the Qurʾān, for it will come as an intercessor for its companions on the Day of Resurrection.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 804' },
    { text: 'The one who recites the Qurʾān skillfully will be with the noble and obedient angels; and the one who reads it with difficulty will have a double reward.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 798' },
    { text: 'Two words are light on the tongue, heavy on the Scale (Mīzān), and beloved to the Most Merciful: SubḥānAllāhi wa bi-ḥamdihi, SubḥānAllāhi-l-ʿAẓīm.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6406' },
    { text: 'The likeness of the one who remembers his Lord and the one who does not is like the living and the dead.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6407' },
    { text: 'The closest a servant comes to his Lord is when he is in prostration, so make abundant duʿāʾ therein.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 482' },
    { text: 'Whoever prays the two cool prayers (Fajr and ʿAṣr) will enter Paradise.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 574' },
    { text: 'The two rakʿahs before Fajr are better than the world and everything in it.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 725' },
    { text: 'Prayer in congregation (Jamāʿah) is twenty-seven degrees superior to praying alone.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 645' },
    { text: 'Whoever prays twelve voluntary rakʿahs (Rawātib) during the day and night, a house will be built for him in Paradise.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 728' },
    { text: 'Whoever prays ʿIshāʾ in congregation, it is as if he stood half the night; and whoever prays Fajr in congregation, it is as if he prayed the entire night.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 656' },
    { text: 'The five daily prayers and from one Jumuʿah to the next are expiation for whatever sins lie between them, so long as major sins are avoided.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 233' },
    { text: 'Our Lord descends every night during the last third of the night and says: Who is calling upon Me that I may answer him? Who is asking My forgiveness that I may forgive him?', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 1145' },
    { text: 'The best fasting after Ramaḍān is Allāh\'s month of al-Muḥarram, and the best prayer after the obligatory prayers is the night prayer (Qiyām al-Layl).', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 1163' },
    { text: 'Whoever fasts one day in the cause of Allāh, Allāh will distance his face from the Fire by seventy years.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 2840' },
    { text: 'Fasting three days of every month (Ayyām al-Bīḍ) is like fasting a lifetime.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 1979' },
    { text: 'Deeds are presented on Mondays and Thursdays, and I love for my deeds to be presented while I am fasting.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 747 (Ṣaḥīḥ)' },
    { text: 'Every joint of a person must give charity each day the sun rises — and two rakʿahs of Ḍuḥā suffice for all of that.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 720' },
    { text: 'Whoever sends blessings (Ṣalawāt) upon me once, Allāh sends blessings upon him tenfold.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 408' },
    { text: 'Be mindful of Allāh and He will protect you. Be mindful of Allāh and you will find Him before you.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2516 (Ṣaḥīḥ)' },
    { text: 'Know that victory comes with patience, relief comes with affliction, and with hardship comes ease.', source: 'Prophet Muḥammad ﷺ · Musnad Aḥmad 2803 (Ṣaḥīḥ)' },
    { text: 'Fear Allāh wherever you are, follow a bad deed with a good deed and it will erase it, and treat people with good character.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 1987 (Ḥasan Ṣaḥīḥ)' },
    { text: 'Part of the perfection of a person\'s Islām is leaving that which does not concern him.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2317 (Ḥasan)' },
    { text: 'Do not belittle any good deed, even meeting your brother with a cheerful face.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2626' },
    { text: 'Your smiling in the face of your brother is an act of charity.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 1956 (Ṣaḥīḥ)' },
    { text: 'Removing a harmful object from the road is charity.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 2989' },
    { text: 'A good word is charity.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 2989' },
    { text: 'Every step you take toward the prayer is charity.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 2989' },
    { text: 'The most beloved of people to Allāh are those who are most beneficial to people.', source: 'Prophet Muḥammad ﷺ · al-Muʿjam al-Awsaṭ (Ḥasan)' },
    { text: 'Whoever relieves a believer\'s distress in this world, Allāh will relieve his distress on the Day of Resurrection.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2699' },
    { text: 'Allāh helps the servant as long as the servant helps his brother.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2699' },
    { text: 'Whoever treads a path seeking knowledge, Allāh will make easy for him a path to Paradise.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2699' },
    { text: 'The merciful are shown mercy by the Most Merciful. Be merciful to those on the earth, and the One above the heavens will have mercy upon you.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 4941 (Ṣaḥīḥ)' },
    { text: 'Allāh is gentle and loves gentleness in all matters.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6927' },
    { text: 'Whenever gentleness is in something, it adorns it; and whenever it is removed from something, it disgraces it.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2594' },
    { text: 'Modesty (Ḥayāʾ) brings nothing except good.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6117' },
    { text: 'Nothing is heavier on the believer\'s Scale (Mīzān) on the Day of Resurrection than good character.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2002 (Ṣaḥīḥ)' },
    { text: 'The best of you are those who have the best manners and character.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 3559' },
    { text: 'The believers most complete in faith are those with the best character and those kindest to their families.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 1162 (Ṣaḥīḥ)' },
    { text: 'Truthfulness leads to righteousness, and righteousness leads to Paradise.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6094' },
    { text: 'Look at those who have less than you, and do not look at those above you; that is more likely to keep you from belittling Allāh\'s favors upon you.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2963' },
    { text: 'Verily Allāh does not look at your outward appearance or your wealth, but He looks at your hearts and your deeds.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2564' },
    { text: 'Beware of envy, for envy devours good deeds just as fire devours firewood.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 4903' },
    { text: 'Every son of Ādam sins, and the best of those who sin are those who constantly repent.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2499 (Ḥasan)' },
    { text: 'By Allāh, I seek the forgiveness of Allāh and turn to Him in repentance more than seventy times each day.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6307' },
    { text: 'Allāh is more pleased with the repentance of His servant than a traveler who lost his mount in a barren desert and then suddenly finds it again.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2747' },
    { text: 'Allāh says: I am as My servant expects of Me, and I am with him when he remembers Me.', source: 'Ḥadīth Qudsī · Ṣaḥīḥ al-Bukhārī 7405' },
    { text: 'Allāh says: If My servant draws near to Me by a handspan, I draw near to him by an arm\'s length; and if he comes to Me walking, I go to him at speed.', source: 'Ḥadīth Qudsī · Ṣaḥīḥ al-Bukhārī 7405' },
    { text: 'Allāh says: My mercy prevails over My wrath.', source: 'Ḥadīth Qudsī · Ṣaḥīḥ al-Bukhārī 3194' },
    { text: 'Allāh says: O son of Ādam, were your sins to reach the clouds of the sky and were you then to ask forgiveness of Me, I would forgive you.', source: 'Ḥadīth Qudsī · Jāmiʿ al-Tirmidhī 3540 (Ḥasan)' },
    { text: 'No fatigue, illness, anxiety, sorrow, harm, or grief befalls a believer — even the prick of a thorn — except that Allāh expiates some of his sins by it.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 5641' },
    { text: 'When Allāh wills good for someone, He grants him deep understanding (Fiqh) of the religion.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 71' },
    { text: 'Whoever wakes up safe in his home, healthy in his body, and possessing his food for the day — it is as though the entire world has been gathered for him.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2346 (Ḥasan)' },
    { text: 'Supplication (Duʿāʾ) is the very essence of worship.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 1479 (Ṣaḥīḥ)' },
    { text: 'Nothing is more honorable in the sight of Allāh than supplication (Duʿāʾ).', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 3370 (Ḥasan)' },
    { text: 'The duʿāʾ of a Muslim for his brother in his absence is readily accepted, and an angel says: Āmīn, and for you the same.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2733' },
    { text: 'Give glad tidings to those who walk to the masjids in the darkness of night of complete light on the Day of Resurrection.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 561 (Ṣaḥīḥ)' },
    { text: 'When a person performs wuḍūʾ well and goes to the masjid solely for prayer, every step raises him a degree and erases a sin.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 647' },
    { text: 'Whoever recites Āyat al-Kursī after every obligatory prayer, nothing prevents him from entering Paradise except death.', source: 'Prophet Muḥammad ﷺ · al-Sunan al-Kubrā al-Nasāʾī 9928 (Ṣaḥīḥ)' },
    { text: 'Whoever recites the last two āyahs of Sūrah al-Baqarah at night, they will suffice him.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 5009' },
    { text: 'Whoever recites Sūrah al-Kahf on Friday will have a light shining for him between the two Fridays.', source: 'Prophet Muḥammad ﷺ · al-Mustadrak (Ṣaḥīḥ)' },
    { text: 'There is a sūrah in the Qurʾān of thirty āyahs (Sūrah al-Mulk) that intercedes for its reciter until he is forgiven.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2891 (Ḥasan)' },
    { text: 'The miswāk is a purification for the mouth and a means of pleasing the Lord.', source: 'Prophet Muḥammad ﷺ · Sunan al-Nasāʾī 5 (Ṣaḥīḥ)' },
    { text: 'Whoever conceals the faults of a Muslim, Allāh will conceal his faults in this world and the Hereafter.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2699' },
    { text: 'The one who does not thank people has not thanked Allāh.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 4811 (Ṣaḥīḥ)' },
    { text: 'Be in this world as though you were a stranger or a traveler passing through.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6416' },
    { text: 'Take advantage of five before five: your youth before old age, health before sickness, wealth before poverty, free time before busyness, and life before death.', source: 'Prophet Muḥammad ﷺ · al-Mustadrak (Ṣaḥīḥ)' },
    { text: 'When a person dies, all their deeds end except three: ongoing charity (Ṣadaqah Jāriyah), beneficial knowledge, or a righteous child who prays for them.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 1631' },
    { text: 'No father gives his child anything better than good manners and upbringing.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 1952' },
    { text: 'The pleasure of the Lord lies in the pleasure of the parents.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 1899 (Ṣaḥīḥ)' },
    { text: 'Whoever would love to have his provision expanded and his lifespan blessed, let him uphold the ties of kinship.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 5986' },
    { text: 'A believer to another believer is like a structure whose bricks strengthen one another.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 481' },
    { text: 'A person will be with those whom he loves.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6168' },
    { text: 'The strong believer is better and more beloved to Allāh than the weak believer, while there is good in both. Strive for what benefits you and seek Allāh\'s help.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ Muslim 2664' },
    { text: 'If the Hour comes while one of you has a sapling in his hand, let him plant it if he is able.', source: 'Prophet Muḥammad ﷺ · Musnad Aḥmad 12902 (Ṣaḥīḥ)' },
    { text: 'Indeed, Allāh loves that when one of you does a task, he performs it with excellence (Iḥsān).', source: 'Prophet Muḥammad ﷺ · Shuʿab al-Īmān al-Bayhaqī (Ḥasan)' },
    { text: 'O Allāh, I seek refuge in You from anxiety and grief, from weakness and laziness, and from cowardice and miserliness.', source: 'Prophet Muḥammad ﷺ · Ṣaḥīḥ al-Bukhārī 6369' },
    { text: 'O Turners of Hearts, keep my heart steadfast upon Your religion.', source: 'Prophet Muḥammad ﷺ · Jāmiʿ al-Tirmidhī 2140 (Ṣaḥīḥ)' },
    { text: 'O Allāh, help me to remember You, to give thanks to You, and to worship You in the best manner.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 1522 (Ṣaḥīḥ)' },
    { text: 'O Allāh, I ask You for beneficial knowledge, good provision, and deeds that are accepted.', source: 'Prophet Muḥammad ﷺ · Sunan Ibn Mājah 925 (Ṣaḥīḥ)' },
    { text: 'O Allāh, bless my ummah in its early mornings.', source: 'Prophet Muḥammad ﷺ · Sunan Abī Dāwūd 2606 (Ṣaḥīḥ)' },
    { text: 'Sit with those who repent, for they have the softest of hearts.', source: 'ʿUmar ibn al-Khaṭṭāb (raḍiyAllāhu ʿanhu)' },
    { text: 'We were the most humiliated people on earth, and Allāh gave us honor through Islām.', source: 'ʿUmar ibn al-Khaṭṭāb (raḍiyAllāhu ʿanhu)' },
    { text: 'Never worry about what is in Allāh\'s hands; worry rather about fulfilling what He placed in yours.', source: 'ʿUmar ibn al-Khaṭṭāb (raḍiyAllāhu ʿanhu)' },
    { text: 'If our hearts were truly pure, we would never have enough of reciting the words of our Lord.', source: 'ʿUthmān ibn ʿAffān (raḍiyAllāhu ʿanhu)' },
    { text: 'Worry about the Dunyā is darkness in the heart, while concern for the Ākhirah is light in the heart.', source: 'ʿUthmān ibn ʿAffān (raḍiyAllāhu ʿanhu)' },
    { text: 'Knowledge is better than wealth: knowledge guards you, whereas you have to guard wealth.', source: 'ʿAlī ibn Abī Ṭālib (raḍiyAllāhu ʿanhu)' },
    { text: 'Do not let your difficulties fill you with anxiety; after all, it is only in the darkest nights that the stars shine most brightly.', source: 'ʿAlī ibn Abī Ṭālib (raḍiyAllāhu ʿanhu)' },
    { text: 'A person\'s true worth is measured by the good he does.', source: 'ʿAlī ibn Abī Ṭālib (raḍiyAllāhu ʿanhu)' },
    { text: 'Speak gently, for a kind tongue opens doors that force can never move.', source: 'Abū Bakr al-Ṣiddīq (raḍiyAllāhu ʿanhu)' },
    { text: 'Without knowledge action is useless, and knowledge without action is futile.', source: 'Abū Bakr al-Ṣiddīq (raḍiyAllāhu ʿanhu)' },
    { text: 'Take heed of your quiet hours, for what a person nurtures in solitude shapes his public character.', source: 'Abū al-Dardāʾ (raḍiyAllāhu ʿanhu)' },
    { text: 'I never regretted anything as much as a day whose sun set, decreasing my lifespan without increasing my good deeds.', source: 'ʿAbdullāh ibn Masʿūd (raḍiyAllāhu ʿanhu)' },
    { text: 'Seek your heart in three places: when listening to the Qurʾān, in gatherings of remembrance, and in moments of solitude.', source: 'ʿAbdullāh ibn Masʿūd (raḍiyAllāhu ʿanhu)' },
    { text: 'Knowledge is not the abundance of narration; rather, knowledge is deep awe and reverence of Allāh.', source: 'ʿAbdullāh ibn Masʿūd (raḍiyAllāhu ʿanhu)' },
    { text: 'Good deeds bring brightness to the face, light to the heart, strength to the body, abundance in provision, and love in people\'s hearts.', source: 'ʿAbdullāh ibn ʿAbbās (raḍiyAllāhu ʿanhumā)' },
    { text: 'Son of Ādam, you are nothing but a collection of days; whenever a day passes, a part of you has passed.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'The believer combines doing good deeds with humility and awe.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'Seek sweetness in three things: in prayer, in the Qurʾān, and in remembrance of Allāh.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'When a servant guards his prayer, Allāh guards all of his affairs.', source: 'al-Ḥasan al-Baṣrī (raḥimahullāh)' },
    { text: 'I have never known anything more nourishing to the soul or more protective of peace than remembering Allāh.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'Knowledge is not what is merely memorized; knowledge is what benefits.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'If you do not occupy your soul with truth, it will occupy you with falsehood.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'Contentment is an inexhaustible treasure; whoever carries it walks like a king.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'Let the days do what they will, and keep your soul calm when the decree arrives.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'Seek knowledge with humility, guard it with action, and share it with mercy.', source: 'Imām al-Shāfiʿī (raḥimahullāh)' },
    { text: 'Sincerity is that your private deeds and your public deeds are equal before Allāh.', source: 'Imām al-Nawawī (raḥimahullāh)' },
    { text: 'Whoever preserves his morning and evening adhkār wraps his entire day in quiet protection.', source: 'Imām al-Nawawī (raḥimahullāh)' },
    { text: 'The key to every noble character trait is guarding the tongue and softening the heart.', source: 'Imām al-Nawawī (raḥimahullāh)' },
    { text: 'Knowledge is a light that Allāh places in the heart of whom He wills.', source: 'Imām Mālik ibn Anas (raḥimahullāh)' },
    { text: 'Learn manners before you learn knowledge.', source: 'Imām Mālik ibn Anas (raḥimahullāh)' },
    { text: 'This world is a place of action, and the Hereafter is the abode of rest.', source: 'Imām Aḥmad ibn Ḥanbal (raḥimahullāh)' },
  ];

  function icon(name, cls) {
    const svg = ICONS[name] || ICONS.deed_default;
    return `<span class="ico ${cls || ''}" aria-hidden="true">${svg}</span>`;
  }

  function deedIconName(deed) {
    if (deed && deed.icon && ICONS[deed.icon]) return deed.icon;
    const id = ((deed && deed.id) || '').toLowerCase();
    const t = ((deed && deed.title) || '').toLowerCase();
    if (id.includes('night') || t.includes('before sleep') || t.includes('nawm')) return 'deed_night_adhkar';
    if (id.includes('hifz') || t.includes('memor')) return 'deed_hifz';
    if (id.includes('quran') || t.includes('qur')) return 'deed_quran';
    if (id.includes('fast') || t.includes('fast') || t.includes('ṣiyām')) return 'deed_fast';
    if (id.includes('sadaqah') || t.includes('sadaq') || t.includes('charity')) return 'deed_sadaqah';
    if (id.includes('mulk') || t.includes('mulk') || t.includes('kursi')) return 'deed_mulk';
    if (id.includes('knowledge') || t.includes('study') || t.includes('fiqh')) return 'deed_knowledge';
    if (id.includes('sabah') || id.includes('masa') || id.includes('istighfar') || t.includes('adhk') || t.includes('dhikr')) return 'deed_adhkar';
    if (t.includes('salawat') || t.includes('ṣalaw')) return 'deed_salawat';
    if (t.includes('parent') || t.includes('mom') || t.includes('dad')) return 'deed_parents';
    if (t.includes('water') || t.includes('hydrat')) return 'deed_water';
    if (t.includes('walk')) return 'deed_walk';
    if (t.includes('run')) return 'deed_run';
    if (t.includes('gym') || t.includes('exercis') || t.includes('workout')) return 'deed_workout';
    if (t.includes('sleep') || t.includes('wind down')) return 'deed_sleep';
    if (t.includes('scroll') || t.includes('phone') || t.includes('screen')) return 'deed_phone_off';
    if (t.includes('masjid') || t.includes('mosque')) return 'deed_masjid';
    if (t.includes('read') || t.includes('book')) return 'deed_book';
    if (t.includes('tongue') || t.includes('backbit') || t.includes('anger')) return 'deed_tongue';
    if (t.includes('gaze')) return 'deed_gaze';
    if (t.includes('wudu') || t.includes('wuḍ')) return 'deed_wudu';
    return 'deed_default';
  }

  function renderItemIcon(item, cls) {
    if (item && item.customImage && String(item.customImage).startsWith('data:image/')) {
      return `<span class="ico custom-img-ico ${cls || ''}" aria-hidden="true"><img src="${item.customImage}" alt="" /></span>`;
    }
    if (item && item.customSymbol && String(item.customSymbol).trim()) {
      const sym = String(item.customSymbol).trim().slice(0, 4).replace(/</g, '&lt;');
      return `<span class="ico custom-sym-ico ${cls || ''}" aria-hidden="true">${sym}</span>`;
    }
    return icon(deedIconName(item), cls);
  }

  function getMoonInfo(hijriDay) {
    const d = Math.max(1, Math.min(30, Number(hijriDay) || 14));
    const p = (d - 0.5) / 29.53;
    const illum = Math.round(((1 - Math.cos(p * 2 * Math.PI)) / 2) * 100);
    let phaseName = 'Waxing Crescent';
    let arabic = 'هِلَالٌ مُتَزَايِد';
    if (d <= 2) { phaseName = 'Hilāl (New Crescent)'; arabic = 'هِلَال'; }
    else if (d <= 5) { phaseName = 'Waxing Crescent'; arabic = 'هِلَالٌ مُتَزَايِد'; }
    else if (d <= 8) { phaseName = 'First Quarter'; arabic = 'التَّرْبِيعُ الأَوَّل'; }
    else if (d <= 12) { phaseName = 'Waxing Gibbous'; arabic = 'أَحْدَبُ مُتَزَايِد'; }
    else if (d >= 13 && d <= 15) { phaseName = 'Full Moon (Ayyām al-Bīḍ)'; arabic = 'البَدْر · أَيَّامُ البِيض'; }
    else if (d <= 20) { phaseName = 'Waning Gibbous'; arabic = 'أَحْدَبُ مُتَنَاقِص'; }
    else if (d <= 23) { phaseName = 'Last Quarter'; arabic = 'التَّرْبِيعُ الأَخِير'; }
    else if (d <= 28) { phaseName = 'Waning Crescent'; arabic = 'هِلَالُ آخِرِ الشَّهْر'; }
    else { phaseName = 'Dark Moon (Muḥāq)'; arabic = 'المُحَاق'; }
    const daysToFull = d <= 14 ? (14 - d) : (30 - d + 14);
    const daysToNew = 30 - d;
    return { day: d, illum, name: phaseName, phaseName, arabic, isWhiteDay: d >= 13 && d <= 15, daysToFull, daysToNew };
  }

  function renderLunarShowcaseSVG(hijriDay, size) {
    const sz = size || 148;
    const d = Math.max(1, Math.min(30, Number(hijriDay) || 14));
    const p = (d - 0.5) / 29.53;
    const r = 52;
    const cx = 74;
    const cy = 74;
    const k = Math.cos(p * 2 * Math.PI);
    const rx = Math.abs(k) * r;
    const waxing = p < 0.5;

    let litPath = '';
    if (d <= 1 || d >= 30) {
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${(r * 0.90).toFixed(2)} ${r} 0 1 0 ${cx} ${cy - r} Z`;
    } else if (waxing) {
      const sweepInner = k > 0 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    } else {
      const sweepInner = k > 0 ? 1 : 0;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    }

    const isWhiteDay = d >= 13 && d <= 15;
    const uid = `lm_${d}_${sz}`;
    const illum = (1 - Math.cos(p * 2 * Math.PI)) / 2; // 0 (new) .. 1 (full)
    // Real near-side maria, placed in units of the radius as seen from the northern hemisphere
    const P = (u, v) => [(cx + u * r).toFixed(1), (cy + v * r).toFixed(1)];
    const mare = (u, v, a, b, rot, tone) => {
      const [x, y] = P(u, v);
      return `<ellipse cx="${x}" cy="${y}" rx="${(a * r).toFixed(1)}" ry="${(b * r).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="${tone}"/>`;
    };
    const mariaSvg = [
      mare(-0.50, 0.05, 0.26, 0.44, 12, '#6B7286'),  // Oceanus Procellarum
      mare(-0.33, -0.36, 0.27, 0.22, -8, '#5F6679'), // Imbrium
      mare(0.13, -0.33, 0.16, 0.15, 0, '#5C6376'),   // Serenitatis
      mare(0.30, -0.04, 0.20, 0.16, 18, '#646B7F'),  // Tranquillitatis
      mare(0.66, -0.25, 0.11, 0.09, 0, '#5A6174'),   // Crisium
      mare(0.55, 0.17, 0.12, 0.17, -14, '#6A7184'),  // Fecunditatis
      mare(0.33, 0.33, 0.08, 0.08, 0, '#686F82'),    // Nectaris
      mare(-0.20, 0.40, 0.17, 0.11, 8, '#6D7488'),   // Nubium
      mare(-0.52, 0.40, 0.09, 0.09, 0, '#666D80'),   // Humorum
      mare(-0.02, -0.64, 0.36, 0.06, 0, '#6E7589'),  // Frigoris
      mare(0.02, 0.06, 0.08, 0.06, 0, '#70778A'),    // Vaporum / Sinus Medii
    ].join('');
    const [tyX, tyY] = P(-0.15, 0.72);
    const [coX, coY] = P(-0.31, -0.03);
    const [kpX, kpY] = P(-0.62, -0.02);
    const rays = [0, 28, 62, 104, 150, 196, 232, 270, 312, 340].map((ang, i) => {
      const len = (i % 3 === 0 ? 0.62 : 0.4) * r;
      const ex = Number(tyX) + Math.cos(ang * Math.PI / 180) * len;
      const ey = Number(tyY) + Math.sin(ang * Math.PI / 180) * len;
      return `<line x1="${tyX}" y1="${tyY}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/>`;
    }).join('');
    const haloOp = (0.10 + illum * (isWhiteDay ? 0.34 : 0.24)).toFixed(3);
    return `
      <svg class="lunar-showcase-svg ${isWhiteDay ? 'is-badr' : ''}" viewBox="0 0 148 148" width="${sz}" height="${sz}">
        <defs>
          <radialGradient id="${uid}_halo" cx="50%" cy="50%" r="50%">
            <stop offset="34%" stop-color="${isWhiteDay ? '#FFF1CF' : '#D6E4FF'}" stop-opacity="${haloOp}"/>
            <stop offset="62%" stop-color="${isWhiteDay ? '#F1D79E' : '#9DB8EC'}" stop-opacity="${(haloOp * 0.32).toFixed(3)}"/>
            <stop offset="100%" stop-color="#8BAEE8" stop-opacity="0"/>
          </radialGradient>
          <!-- Lit hemisphere: bright centre, limb darkening toward the edge -->
          <radialGradient id="${uid}_lit" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${isWhiteDay ? '#FFFDF7' : '#F7F8FB'}"/>
            <stop offset="62%" stop-color="${isWhiteDay ? '#EEEBE3' : '#E4E7EE'}"/>
            <stop offset="90%" stop-color="${isWhiteDay ? '#CFCBC0' : '#C3C9D6'}"/>
            <stop offset="100%" stop-color="${isWhiteDay ? '#A9A598' : '#9CA4B6'}"/>
          </radialGradient>
          <!-- Earthshine: the unlit side is never quite black -->
          <radialGradient id="${uid}_dark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#171E2E"/>
            <stop offset="80%" stop-color="#121828"/>
            <stop offset="100%" stop-color="#0C1120"/>
          </radialGradient>
          <filter id="${uid}_soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.5"/></filter>
          <filter id="${uid}_mare" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>
          <!-- Regolith grain + mottled highlands -->
          <filter id="${uid}_grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="fine"/>
            <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="3" result="coarse"/>
            <feBlend in="fine" in2="coarse" mode="multiply" result="mix"/>
            <feColorMatrix in="mix" type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.26  0 0 0 0 0.32  0 0 0 -1.6 1.15"/>
          </filter>
          <clipPath id="${uid}_clip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
          <mask id="${uid}_litMask" maskUnits="userSpaceOnUse" x="0" y="0" width="148" height="148">
            <path d="${litPath}" fill="#fff" filter="url(#${uid}_soft)"/>
          </mask>
        </defs>
        <!-- Moonlight aura, brighter as more of the face is lit -->
        <circle cx="${cx}" cy="${cy}" r="74" fill="url(#${uid}_halo)"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="0.6" stroke-dasharray="1.2 5"/>
        <g clip-path="url(#${uid}_clip)">
          <!-- Unlit disc with faint earthshine maria -->
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}_dark)"/>
          <g filter="url(#${uid}_mare)" opacity="0.07">${mariaSvg}</g>
          <!-- Sunlit face, feathered at the terminator -->
          <g mask="url(#${uid}_litMask)">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}_lit)"/>
            <rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" filter="url(#${uid}_grain)" opacity="0.2"/>
            <g filter="url(#${uid}_mare)" opacity="0.36">${mariaSvg}</g>
            <g stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round" opacity="0.3" filter="url(#${uid}_soft)">${rays}</g>
            <circle cx="${tyX}" cy="${tyY}" r="1.5" fill="#FFFFFF" opacity="0.7"/>
            <circle cx="${coX}" cy="${coY}" r="1.1" fill="#FFFFFF" opacity="0.45"/>
            <circle cx="${kpX}" cy="${kpY}" r="0.9" fill="#FFFFFF" opacity="0.35"/>
          </g>
        </g>
        <!-- Soft rim light on the lit limb only; the dark limb dissolves into the sky -->
        <circle cx="${cx}" cy="${cy}" r="${r - 0.4}" fill="none" stroke="${isWhiteDay ? 'rgba(255,244,214,0.55)' : 'rgba(232,240,255,0.42)'}" stroke-width="0.8" mask="url(#${uid}_litMask)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(150,175,225,0.10)" stroke-width="0.6"/>
      </svg>
    `;
  }

  function getDailyWisdom(dateStr, shift) {
    const dt = window.MizanIslamic.parseDateStr(dateStr);
    const start = new Date(dt.getFullYear(), 0, 0);
    const doy = Math.floor((dt - start) / 86400000);
    const n = WISDOM_QUOTES.length;
    const idx = (((Math.abs(doy) + (Number(shift) || 0)) % n) + n) % n;
    return Object.assign({ index: idx + 1, total: n }, WISDOM_QUOTES[idx]);
  }

  function renderMoonPhaseSVG(hijriDay, size) {
    const sz = size || 40;
    const d = Math.max(1, Math.min(30, Number(hijriDay) || 14));
    const p = (d - 0.5) / 29.53;
    const r = 14;
    const cx = 18;
    const cy = 18;
    const k = Math.cos(p * 2 * Math.PI);
    const rx = Math.abs(k) * r;
    const waxing = p < 0.5;

    let litPath = '';
    if (d <= 1 || d >= 30) {
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r * 0.88} ${r} 0 1 0 ${cx} ${cy - r} Z`;
    } else if (waxing) {
      const sweepInner = k > 0 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    } else {
      const sweepInner = k > 0 ? 1 : 0;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    }

    const isWhiteDay = d === 13 || d === 14 || d === 15;
    const mInfo = getMoonInfo(d);
    return `
      <svg class="moon-svg ${isWhiteDay ? 'moon-full-glow' : ''}" viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-label="${mInfo.phaseName}" title="Hijri Day ${d} · ${mInfo.phaseName} (${mInfo.illum}% illuminated)">
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--accent-bright)" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="var(--accent-bright)" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="${cx}" cy="${cy}" r="17.5" fill="url(#moonGlow)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1"/>
        <path d="${litPath}" fill="${isWhiteDay ? '#F5E7CE' : 'var(--accent-bright)'}" opacity="${isWhiteDay ? '0.96' : '0.92'}"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-border)" stroke-width="0.9" opacity="0.6"/>
      </svg>
    `;
  }

  // =========================================================================
  // 3D ANIMATED CELESTIAL OBSERVATORY DOME (Live Sun / Moon Position & Phase)
  // =========================================================================
  function getCelestialState(times, nowDate) {
    const now = nowDate || new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    if (!times) return { skyClass: 'night', body: 'moon', label: 'Nocturnal Watch', pct: 50, isDaylight: false };

    const daySpan = Math.max(1, times.maghrib - times.sunrise);
    const nightSpan = Math.max(1, (1440 - times.maghrib) + times.sunrise);

    if (curMin >= times.sunrise && curMin <= times.maghrib) {
      const dayPct = Math.round(((curMin - times.sunrise) / daySpan) * 100);
      if (curMin < times.duhaStart + 60) return { skyClass: 'morning', body: 'sun', label: 'Morning · Ḍuḥā Rising', pct: dayPct, isDaylight: true };
      if (curMin < times.dhuhr) return { skyClass: 'day', body: 'sun', label: 'Forenoon · Ḍuḥā Sun', pct: dayPct, isDaylight: true };
      if (curMin < times.asr) return { skyClass: 'zenith', body: 'sun', label: 'Solar Zenith · Ẓuhr', pct: dayPct, isDaylight: true };
      if (curMin < times.maghrib - 35) return { skyClass: 'golden', body: 'sun', label: 'Golden Hour · ʿAṣr', pct: dayPct, isDaylight: true };
      return { skyClass: 'sunset', body: 'sun', label: 'Approaching Maghrib', pct: dayPct, isDaylight: true };
    }

    // Night cycle from Maghrib -> Fajr -> Sunrise
    const elapsedNight = curMin >= times.maghrib ? (curMin - times.maghrib) : ((1440 - times.maghrib) + curMin);
    const nightPct = Math.round((elapsedNight / nightSpan) * 100);
    if (curMin >= times.maghrib && curMin < times.isha) {
      return { skyClass: 'dusk', body: 'moon', label: 'Twilight Dusk · Maghrib', pct: nightPct, isDaylight: false };
    }
    if (curMin >= times.fajr && curMin < times.sunrise) {
      return { skyClass: 'dawn', body: 'moon', label: 'Pre-Dawn Glow · Fajr', pct: nightPct, isDaylight: false };
    }
    if (curMin >= times.lastThirdStart || curMin < times.fajr) {
      return { skyClass: 'tahajjud', body: 'moon', label: 'Last Third · Tahajjud Watch', pct: nightPct, isDaylight: false };
    }
    return { skyClass: 'night', body: 'moon', label: 'Nocturnal Watch · ʿIshāʾ', pct: nightPct, isDaylight: false };
  }

  function renderAstrolabeArc(times, nextInfo, isToday, use24h, isFriday, fardLogs, skyMode, showShine) {
    if (!times) return '';
    const mode = skyMode === 'orbital' ? 'orbital' : 'arc';
    const shineEnabled = showShine !== false;
    const W = 580;
    const H = mode === 'orbital' ? 228 : 162;
    const padX = 40;
    const horizonY = 122;
    const peakY = 30;

    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const cel = getCelestialState(times, now);
    const isDaylight = cel.isDaylight;
    const fmt = (m) => (window.MizanIslamic ? window.MizanIslamic.formatMinutes(m, use24h) : '');
    const lastThirdMin = times.lastThirdStart != null ? times.lastThirdStart : 90;

    const starGlint = (x, y, sz, op, delay) =>
      `<path d="M ${x} ${(y - sz).toFixed(1)} L ${(x + sz * 0.24).toFixed(1)} ${(y - sz * 0.24).toFixed(1)} L ${(x + sz).toFixed(1)} ${y} L ${(x + sz * 0.24).toFixed(1)} ${(y + sz * 0.24).toFixed(1)} L ${x} ${(y + sz).toFixed(1)} L ${(x - sz * 0.24).toFixed(1)} ${(y + sz * 0.24).toFixed(1)} L ${(x - sz).toFixed(1)} ${y} L ${(x - sz * 0.24).toFixed(1)} ${(y - sz * 0.24).toFixed(1)} Z" fill="#FFFDF5" opacity="${op}" class="sky-star sky-star-glint" style="animation-delay:${delay}s"/>`;

    // Extra stars for the widened viewBox on wide cards (mirrored subsets so it never looks tiled)
    const widenStars = (coords) => coords.concat(
      coords.filter((_, i) => i % 2 === 0).map(([x, y, r, o, c]) => [x - 560, y * 0.94 + 7, r * 0.92, o * 0.85, c]),
      coords.filter((_, i) => i % 2 === 1).map(([x, y, r, o, c]) => [x + 560, y * 0.9 + 4, r * 0.92, o * 0.85, c])
    );

    const orbStarCoords = [
      [42, 26, 0.95, 0.72, '#FFFFFF'], [74, 58, 0.65, 0.50, '#D8E8FF'], [112, 18, 0.85, 0.66, '#FFFFFF'],
      [156, 36, 1.15, 0.82, '#FFF3D4'], [204, 15, 0.72, 0.54, '#D8E8FF'], [248, 22, 1.05, 0.74, '#FFFFFF'],
      [334, 17, 0.80, 0.62, '#FFFFFF'], [386, 26, 1.25, 0.84, '#FFF2CE'], [432, 16, 0.75, 0.56, '#D6E6FF'],
      [474, 30, 1.00, 0.76, '#FFFFFF'], [526, 22, 1.15, 0.80, '#FFFFFF'], [552, 54, 0.70, 0.52, '#D8E8FF'],
      [54, 164, 0.88, 0.66, '#FFFFFF'], [96, 198, 1.10, 0.78, '#FFF3D4'], [142, 210, 0.72, 0.54, '#D8E8FF'],
      [188, 196, 0.92, 0.68, '#FFFFFF'], [238, 212, 0.68, 0.48, '#FFFFFF'], [348, 210, 0.82, 0.60, '#D8E8FF'],
      [404, 198, 1.08, 0.76, '#FFFFFF'], [452, 206, 0.76, 0.58, '#FFF2CE'], [506, 184, 1.15, 0.80, '#FFFFFF'],
      [546, 162, 0.82, 0.62, '#D8E8FF'],
    ];

    const arcStarCoords = [
      [34, 28, 0.75, 0.58, '#D8E8FF'], [62, 18, 1.05, 0.76, '#FFFFFF'], [94, 48, 0.68, 0.50, '#FFFFFF'],
      [122, 16, 0.82, 0.62, '#FFF3D4'], [162, 36, 1.20, 0.82, '#FFFFFF'], [198, 14, 0.70, 0.54, '#D8E8FF'],
      [232, 22, 0.95, 0.70, '#FFFFFF'], [266, 13, 0.65, 0.48, '#FFFFFF'], [302, 19, 1.12, 0.78, '#FFF2CE'],
      [336, 38, 0.72, 0.50, '#D8E8FF'], [364, 14, 0.88, 0.66, '#FFFFFF'], [402, 28, 1.22, 0.84, '#FFFFFF'],
      [438, 15, 0.74, 0.56, '#D8E8FF'], [468, 42, 0.92, 0.68, '#FFF3D4'], [496, 18, 1.05, 0.74, '#FFFFFF'],
      [526, 32, 0.85, 0.64, '#FFFFFF'], [550, 56, 0.68, 0.48, '#D8E8FF'], [48, 72, 0.65, 0.44, '#FFFFFF'],
      [114, 78, 0.70, 0.46, '#D8E8FF'], [512, 74, 0.74, 0.50, '#FFFFFF'],
    ];

    // =========================================================================
    // MODE B: FULL 24-HOUR ORBITAL EARTH OBSERVATORY (Includes Midnight & Tahajjud!)
    // =========================================================================
    if (mode === 'orbital') {
      const cx = W / 2;
      const cy = 114;
      const rx = 186;
      const ry = 76;
      const earthR = 34;
      const dhuhrRef = times.dhuhr || 720;

      const orbitPos = (min) => {
        const norm = (((min - dhuhrRef) % 1440) + 1440) % 1440;
        const ang = (norm / 1440) * Math.PI * 2 - Math.PI / 2;
        return {
          x: cx + Math.cos(ang) * rx,
          y: cy + Math.sin(ang) * ry,
          ang,
          deg: (ang * 180) / Math.PI,
        };
      };

      const sunP = orbitPos(curMin);
      const moonP = orbitPos((curMin + 720) % 1440);
      const shadowRot = (sunP.deg + 180).toFixed(1);

      // Glowing 6-hour wake trailing the Sun (same shape the live controller animates, so the
      // first paint and the interactive state match exactly)
      const wakeStart = orbitPos(curMin - 360);
      const orbitTrailD = `M ${wakeStart.x.toFixed(1)} ${wakeStart.y.toFixed(1)} A ${rx} ${ry} 0 0 1 ${sunP.x.toFixed(1)} ${sunP.y.toFixed(1)}`;

      const orbitNodes = [
        { id: 'dhuhr', label: isFriday ? 'Jumuʿah' : 'Ẓuhr', min: times.dhuhr },
        { id: 'asr', label: 'ʿAṣr', min: times.asr },
        { id: 'maghrib', label: 'Maghrib', min: times.maghrib },
        { id: 'isha', label: 'ʿIshāʾ', min: times.isha },
        { id: 'midnight', label: '00:00', min: 0, subtle: true },
        { id: 'tahajjud', label: 'Tahajjud', min: lastThirdMin, special: true },
        { id: 'fajr', label: 'Fajr', min: times.fajr },
        { id: 'sunrise', label: 'Sunrise', min: times.sunrise, subtle: true },
      ];

      // Labels sit just outside the ring along its outward normal, anchored away from the
      // orbit, so they never cross the track or each other. The label's visual centre is kept
      // in data-lx/ly so the live controller can fade any label the Sun or Moon passes over.
      const LBL_GAP = 12;
      const labelFor = (p) => {
        let nx = Math.cos(p.ang) / rx;
        let ny = Math.sin(p.ang) / ry;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        const bx = p.x + nx * LBL_GAP;
        const by = p.y + ny * LBL_GAP;
        const anchor = nx > 0.42 ? 'start' : nx < -0.42 ? 'end' : 'middle';
        const y = ny > 0.42 ? by + 8.5 : ny < -0.42 ? by - 1 : by + 3.4;
        const cxl = anchor === 'start' ? bx + 16 : anchor === 'end' ? bx - 16 : bx;
        return { x: bx, y, anchor, cx: cxl, cy: y - 3.4 };
      };

      const orbitNodesSvg = orbitNodes.map(n => {
        const p = orbitPos(n.min);
        const log = fardLogs && fardLogs[n.id];
        const st = log ? log.status : '';
        const isNext = isToday && nextInfo && nextInfo.next.id === n.id && !nextInfo.next.tomorrow;
        const r = n.subtle ? 3.3 : n.special ? 4.4 : isNext ? 5.6 : 4.5;
        let fill = n.special ? 'rgba(168, 198, 255, 0.25)' : 'var(--bg-subtle)';
        let stroke = n.special ? '#B9D2FF' : 'var(--border-strong)';
        if (st === 'jamaah') { fill = '#22C574'; stroke = '#22C574'; }
        else if (st === 'ontime') { fill = '#F0B429'; stroke = '#F0B429'; }
        else if (st === 'late') { fill = '#E08A3C'; stroke = '#E08A3C'; }
        else if (st === 'excused') { fill = '#8E8CF0'; stroke = '#8E8CF0'; }
        else if (isNext) { fill = 'var(--bg-card)'; stroke = 'var(--accent-bright)'; }
        const L = labelFor(p);
        const sunD = Math.hypot(L.cx - sunP.x, L.cy - sunP.y);
        const moonD = Math.hypot(L.cx - moonP.x, L.cy - moonP.y);
        const occluded = sunD < 24 || moonD < 17;
        return `
          <g class="arc-node is-interactive ${isNext ? 'is-next' : ''} ${st ? 'is-done' : ''} ${n.subtle ? 'is-subtle' : ''} ${occluded ? 'is-occluded' : ''}"
            data-cel-node="${n.id}" data-cel-min="${n.min}" data-cel-name="${n.label}" data-cel-time="${fmt(n.min)}"
            data-lx="${L.cx.toFixed(1)}" data-ly="${L.cy.toFixed(1)}" style="cursor:pointer;">
            <title>${n.label} · ${fmt(n.min)}</title>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="15" fill="transparent"/>
            ${isNext ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11" fill="var(--accent-soft)" class="arc-pulse"/>` : ''}
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isNext ? '2' : '1.4'}"/>
            <text x="${L.x.toFixed(1)}" y="${L.y.toFixed(1)}" text-anchor="${L.anchor}" class="arc-lbl orbit-lbl ${isNext ? 'active' : ''}">${n.label}</text>
          </g>
        `;
      }).join('');

      // Refinements: 24 hour ticks (every 6th longer), a warm daylight arc (sunrise -> Maghrib)
      // laid over the cool night orbit, and a faint "now" marker ring that follows the Sun.
      const tickSvg = [];
      for (let h = 0; h < 24; h++) {
        const p = orbitPos(h * 60);
        const major = h % 6 === 0;
        const a = p.ang;
        const k0 = major ? 7 : 3.5;
        const x1 = cx + Math.cos(a) * (rx - k0);
        const y1 = cy + Math.sin(a) * (ry - k0 * (ry / rx) * 1.6);
        const x2 = cx + Math.cos(a) * (rx + k0);
        const y2 = cy + Math.sin(a) * (ry + k0 * (ry / rx) * 1.6);
        tickSvg.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,${major ? 0.42 : 0.2})" stroke-width="${major ? 1.1 : 0.7}" stroke-linecap="round"/>`);
      }
      const dayStart = times.sunrise != null ? times.sunrise : 360;
      const dayEnd = times.maghrib != null ? times.maghrib : 1080;
      const daySpan = Math.max(30, (((dayEnd - dayStart) % 1440) + 1440) % 1440);
      const dayPts = [];
      for (let i = 0; i <= 56; i++) dayPts.push(orbitPos((dayStart + (daySpan * i) / 56) % 1440));
      const dayD = dayPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const orbitRefineSvg = `
              <g class="orbit-refine" style="pointer-events:none;">
                ${tickSvg.join('')}
                <path d="${dayD}" fill="none" stroke="rgba(255,213,128,0.40)" stroke-width="1.7" stroke-linecap="round"/>
              </g>`;

      const starsOrbSvg = widenStars(orbStarCoords).map(([sx, sy, sr, op, col], idx) =>
        `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${col}" opacity="${op}" class="sky-star" style="animation-delay:${(idx * 0.34).toFixed(2)}s"/>`
      ).join('')
        + starGlint(82, 34, 4.4, 0.86, '0.30')
        + starGlint(496, 46, 4.0, 0.82, '1.15')
        + starGlint(462, 192, 3.6, 0.76, '2.05');

      // Soft atmospheric bloom around the Sun's position (no hard-edged glass slab)
      const orbitalShineSvg = shineEnabled ? `
              <g id="celAtmosphericShine" class="cel-atmospheric-shine" style="pointer-events:none;">
                <ellipse cx="${cx}" cy="${cy}" rx="${rx + 70}" ry="${ry + 34}" fill="url(#orbSkyVeilGrad)" opacity="${isDaylight ? '0.55' : '0.38'}"/>
              </g>
      ` : '';

      return `
        <div class="celestial-dome-stage is-orbital-mode sky-${cel.skyClass}" id="celestialDomeStage"
          data-sky-mode="orbital" data-shine="${shineEnabled ? 'on' : 'off'}"
          data-fajr="${times.fajr}" data-sunrise="${times.sunrise}" data-dhuhr="${times.dhuhr}"
          data-asr="${times.asr}" data-maghrib="${times.maghrib}" data-isha="${times.isha}"
          data-tahajjud="${lastThirdMin}" data-use24h="${use24h ? '1' : '0'}" data-live-min="${curMin}"
          title="Drag around the 24-hour Earth orbit to inspect every prayer & Tahajjud">
          <div class="celestial-dome-hud">
            <span class="celestial-pill" id="celHudPhase">
              <span class="celestial-dot ${isDaylight ? 'is-sun' : 'is-moon'}" id="celHudDot"></span>
              <span id="celHudLabel">${cel.label}</span>
            </span>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
              <span class="celestial-pill subtle tabular" id="celHudStat">${fmt(curMin)} · 24h Orbit</span>
              <button type="button" class="celestial-pill action-pill" data-action="open-lunar-showcase" title="Open interactive 30-day Moon Phase Observatory">☾ Phases</button>
              <button type="button" class="celestial-pill reset-pill" id="celResetBtn" style="display:none;">↺ Live</button>
            </div>
          </div>
          <div class="celestial-canvas-wrap">
            <svg class="astrolabe-svg orbital-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <defs>
                <radialGradient id="orbSkyVeilGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="${isDaylight ? '#BFE4FF' : '#9EC0FF'}" stop-opacity="0.10"/>
                  <stop offset="55%" stop-color="${isDaylight ? '#9FD2FF' : '#7FA4F0'}" stop-opacity="0.04"/>
                  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="orbBezelShineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
                  <stop offset="28%" stop-color="#FFFFFF" stop-opacity="0.24"/>
                  <stop offset="62%" stop-color="${isDaylight ? '#FFF3D2' : '#D4E6FF'}" stop-opacity="0.12"/>
                  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                </linearGradient>
                <linearGradient id="orbitTrailGrad" gradientUnits="userSpaceOnUse" x1="${cx - rx}" y1="${cy}" x2="${cx + rx}" y2="${cy}">
                  <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.34"/>
                  <stop offset="50%" stop-color="var(--accent-bright)" stop-opacity="0.92"/>
                  <stop offset="100%" stop-color="#FFF2C4" stop-opacity="0.96"/>
                </linearGradient>
                <radialGradient id="earthOcean" cx="35%" cy="30%" r="74%">
                  <stop offset="0%" stop-color="#5CC6F8"/>
                  <stop offset="30%" stop-color="#257FC4"/>
                  <stop offset="62%" stop-color="#0F437E"/>
                  <stop offset="86%" stop-color="#062048"/>
                  <stop offset="100%" stop-color="#031026"/>
                </radialGradient>
                <radialGradient id="earthShallowGlow" cx="56%" cy="54%" r="36%">
                  <stop offset="0%" stop-color="#3CD4DE" stop-opacity="0.24"/>
                  <stop offset="58%" stop-color="#2298C8" stop-opacity="0.09"/>
                  <stop offset="100%" stop-color="#0F437E" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="earthSpecular" cx="30%" cy="26%" r="44%">
                  <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.46"/>
                  <stop offset="42%" stop-color="#C8F0FF" stop-opacity="0.16"/>
                  <stop offset="100%" stop-color="#76D6FF" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="earthFresnel" cx="50%" cy="50%" r="50%">
                  <stop offset="66%" stop-color="#7CE4FF" stop-opacity="0"/>
                  <stop offset="86%" stop-color="#7CE4FF" stop-opacity="0.26"/>
                  <stop offset="100%" stop-color="#C2F5FF" stop-opacity="0.54"/>
                </radialGradient>
                <radialGradient id="earthAtmo" cx="50%" cy="50%" r="50%">
                  <stop offset="62%" stop-color="#76D6FF" stop-opacity="0"/>
                  <stop offset="82%" stop-color="#76D6FF" stop-opacity="0.36"/>
                  <stop offset="100%" stop-color="#76D6FF" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="earthNightGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stop-color="#020714" stop-opacity="0"/>
                  <stop offset="44%" stop-color="#040B1C" stop-opacity="0.05"/>
                  <stop offset="55%" stop-color="#0A1B3E" stop-opacity="0.40"/>
                  <stop offset="68%" stop-color="#03091B" stop-opacity="0.72"/>
                  <stop offset="100%" stop-color="#020612" stop-opacity="0.90"/>
                </linearGradient>
                <radialGradient id="sunOuterRayleigh" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#FFF4C8" stop-opacity="0.48"/>
                  <stop offset="46%" stop-color="#F6BA56" stop-opacity="0.17"/>
                  <stop offset="100%" stop-color="#F6BA56" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="sunInnerCorona" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#FFFDF4" stop-opacity="0.98"/>
                  <stop offset="56%" stop-color="#FFE094" stop-opacity="0.46"/>
                  <stop offset="100%" stop-color="#F6B84C" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="sunPhotosphere" cx="44%" cy="40%" r="65%">
                  <stop offset="0%" stop-color="#FFFFFF"/>
                  <stop offset="62%" stop-color="#FFF4CF"/>
                  <stop offset="100%" stop-color="#F5C368"/>
                </radialGradient>
                <radialGradient id="moonOuterAura" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#DCE8FF" stop-opacity="0.36"/>
                  <stop offset="52%" stop-color="#9BB9F2" stop-opacity="0.12"/>
                  <stop offset="100%" stop-color="#9BB9F2" stop-opacity="0"/>
                </radialGradient>
                <radialGradient id="moonPearlLit" cx="35%" cy="35%" r="72%">
                  <stop offset="0%" stop-color="#FFFFFF"/>
                  <stop offset="65%" stop-color="#E6EEFF"/>
                  <stop offset="100%" stop-color="#B6C9EE"/>
                </radialGradient>
                <clipPath id="earthSphereClip"><circle cx="${cx}" cy="${cy}" r="${earthR}"/></clipPath>
              </defs>

              <!-- Ambient Celestial Starfield (22 varied stars + 3 4-point starlight glints) -->
              <g id="celStarsLayer" style="opacity:${isDaylight ? '0.28' : '0.94'};transition:opacity 420ms ease;">
                ${starsOrbSvg}
              </g>

              ${orbitalShineSvg}

              <!-- Subtle Daylight / Night Horizon Axis (labels tucked inside the ring, clear of Sunrise) -->
              <line x1="${-W}" y1="${cy}" x2="${W * 2}" y2="${cy}" stroke="rgba(255,255,255,0.10)" stroke-width="0.8" stroke-dasharray="3 5"/>
              <text x="${cx - rx + 22}" y="${cy - 5}" text-anchor="start" class="arc-lbl orbit-axis-lbl">DAY</text>
              <text x="${cx - rx + 22}" y="${cy + 12}" text-anchor="start" class="arc-lbl orbit-axis-lbl">NIGHT</text>

              <!-- Outer Horology Degree Ring + Main 24-Hour Ecliptic Orbit + Glowing Elapsed Trail -->
              <ellipse cx="${cx}" cy="${cy}" rx="${rx + 12}" ry="${ry + 8}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="0.7" stroke-dasharray="1.5 6"/>
              <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.35"/>
              ${orbitRefineSvg}
              <!-- Soft wide under-stroke stands in for a blur filter (no per-frame filter repaint) -->
              <path id="celOrbitTrailGlow" class="orbit-trail-underglow" d="${orbitTrailD}" fill="none" stroke="url(#orbitTrailGrad)" stroke-width="7" stroke-linecap="round" opacity="0.22"/>
              <path id="celOrbitTrail" class="orbit-trail-glow" d="${orbitTrailD}" fill="none" stroke="url(#orbitTrailGrad)" stroke-width="2.4" stroke-linecap="round"/>

              <!-- Luminous Solar Beam Connecting Sun to Earth -->
              <line id="celOrbitRay" class="orbit-ray-beam" x1="${cx}" y1="${cy}" x2="${sunP.x.toFixed(1)}" y2="${sunP.y.toFixed(1)}"
                stroke="rgba(255,236,178,0.34)" stroke-width="1.25" stroke-dasharray="2.5 4.5"/>

              <!-- Detailed Miniature Earth Globe (Arabia · Red Sea · Persian Gulf · Africa · India · Sri Lanka · Malay Edge) -->
              <!-- Breathing atmosphere halo: an opacity-only loop (cheap) instead of an animated filter -->
              <circle class="cel-earth-halo" cx="${cx}" cy="${cy}" r="${earthR + 16}" fill="url(#earthAtmo)" style="pointer-events:none;"/>
              <g class="cel-earth-globe">
                <circle cx="${cx}" cy="${cy}" r="${earthR + 12}" fill="url(#earthAtmo)"/>
                <circle cx="${cx}" cy="${cy}" r="${earthR}" fill="url(#earthOcean)"/>
                <g clip-path="url(#earthSphereClip)">
                  <!-- Subtle Tropical Shallow-Sea Turquoise Bloom (Arabian Sea & Bay of Bengal) -->
                  <circle cx="${cx + 5}" cy="${cy + 4}" r="${earthR * 0.72}" fill="url(#earthShallowGlow)"/>

                  <!-- Delicate Curved Spherical Latitude & Longitude Celestial Graticule -->
                  <g fill="none" stroke="#BCE8FF" stroke-width="0.44" opacity="0.13">
                    <path d="M 256 123 Q 290 128.5 324 123"/>
                    <path d="M 258 104.5 Q 290 109.2 322 104.5"/>
                    <path d="M 263 137.5 Q 290 141.5 317 137.5"/>
                    <path d="M 290 80 Q 290.8 114 290 148"/>
                    <path d="M 281 81 Q 271.5 114 281 147"/>
                    <path d="M 299 81 Q 308.5 114 299 147"/>
                  </g>

                  <!-- Northern Polar Ice Cap Glint -->
                  <path d="M 270 82.5 Q 290 78.8 310 82.5 Q 300 86.2 290 85.4 Q 280 86.2 270 82.5 Z" fill="#EDF8FF" opacity="0.48"/>

                  <g class="earth-land">
                  <!-- North & East Africa (Warm Sahara Sand + Horn of Africa + Nile Valley Green + Madagascar) -->
                  <path d="M 254 96 C 260 95 265.2 96.4 267.4 99.6 C 269.2 104.2 270.4 109.8 271.8 114.6 C 274.2 115.6 276.8 116.4 277.6 117.6 C 276.4 120.4 273.8 122.4 271.8 125.6 C 269.4 129.6 267.6 135.2 264.6 141.4 C 261.2 144.8 256.8 143.4 254 138.6 Z" fill="#C9A86C" opacity="0.88"/>
                  <path d="M 255.5 99.2 C 260.4 98.4 264.8 100.4 266.8 104.8 C 267.6 109.2 264.2 113.2 259.6 113.8 C 256.4 112.4 255 105.6 255.5 99.2 Z" fill="#B28C54" opacity="0.54"/>
                  <path d="M 258.5 116.4 C 263.4 115.2 268.8 116.8 272.2 119.6 C 270.8 124.8 267.8 131.6 264.2 138.2 C 260.4 136.8 257.8 129.4 257.4 122.2 Z" fill="#3FA76C" opacity="0.72"/>
                  <path d="M 264.2 96.8 Q 266.2 104.5 265.2 113.8" fill="none" stroke="#62D48C" stroke-width="1.05" stroke-linecap="round" opacity="0.80"/>
                  <path d="M 272.2 135.6 C 274.1 136.2 274.4 140.4 272.4 142.8 C 270.6 141.6 270.5 137.4 272.2 135.6 Z" fill="#46B67A" opacity="0.78"/>

                  <!-- Iranian Plateau, Levant & Central Asia (North of Persian Gulf) -->
                  <path d="M 271.2 86.2 C 282.4 82.6 296.4 83.2 308.4 88.2 C 313.2 91.0 314.0 95.0 310.2 97.4 C 304.2 96.8 297.2 95.2 292.2 97.6 C 289.4 99.0 286.8 98.2 284.4 97.0 C 282.0 96.0 279.2 96.4 276.8 97.0 C 273.8 95.2 271.4 91.4 271.2 86.2 Z" fill="#78A770" opacity="0.74"/>
                  <path d="M 280.4 89.2 C 287.2 87.2 295.4 88.4 300.6 92.2 C 296.8 95.2 288.6 95.4 282.4 93.4 Z" fill="#C4AB72" opacity="0.42"/>

                  <!-- Arabian Peninsula (Warm Golden Sand + Lush Hejaz/Yemen Tint · Clear Red Sea & Persian Gulf!) -->
                  <path d="M 270.6 98.4 C 273.8 96.4 278.6 97.0 281.6 100.4 C 283.0 102.2 284.6 103.8 286.8 104.2 C 288.4 105.8 286.8 109.4 283.6 111.6 C 280.2 113.8 276.6 114.6 274.8 113.6 C 273.0 110.2 271.2 104.8 270.6 98.4 Z" fill="#E0C180" opacity="0.92"/>
                  <path d="M 274.2 101.6 C 277.6 100.8 281.8 102.6 283.8 106.2 C 282.4 109.4 278.6 111.0 275.8 109.2 C 274.2 106.8 273.6 103.6 274.2 101.6 Z" fill="#CAA05D" opacity="0.52"/>
                  <path d="M 271.4 100.6 C 272.6 105.4 274.2 110.4 276.2 113.2 C 278.4 112.8 278.8 111.0 277.2 109.2 C 275.4 106.0 273.8 102.4 272.4 100.0 Z" fill="#5AC284" opacity="0.60"/>

                  <!-- Indian Subcontinent + Verdant Deccan + Crisp Himalayan Frost Edge -->
                  <path d="M 290.8 97.4 C 296.6 94.2 305.4 94.6 312.8 99.2 C 313.8 103.6 310.2 106.6 307.2 110.4 C 304.6 114.0 302.6 119.6 299.8 123.8 C 297.2 121.2 295.0 115.6 293.8 110.2 C 292.4 108.4 290.2 107.6 290.6 105.0 C 291.2 102.6 290.2 99.8 290.8 97.4 Z" fill="#4AC17F" opacity="0.90"/>
                  <path d="M 294.6 108.2 C 296.4 114.4 298.0 119.6 299.6 122.6 C 302.0 119.2 303.6 114.2 305.4 109.8 C 302.2 107.4 297.4 106.6 294.6 108.2 Z" fill="#2A935C" opacity="0.70"/>
                  <path d="M 291.8 100.8 C 294.4 99.4 297.4 100.8 297.8 103.8 C 296.4 105.6 293.4 105.4 291.8 103.4 Z" fill="#C8B272" opacity="0.44"/>
                  <path d="M 293.4 95.8 Q 302.8 93.2 313.4 99.0" fill="none" stroke="#F2FBFF" stroke-width="1.55" stroke-linecap="round" opacity="0.70"/>

                  <!-- Glowing Emerald Sri Lanka Jewel -->
                  <circle cx="303.0" cy="127.4" r="4.8" fill="#6FF2AA" opacity="0.22"/>
                  <path d="M 302.9 124.1 C 304.7 125.0 305.3 127.9 303.8 130.1 C 302.2 130.7 300.8 129.0 301.2 126.6 C 301.5 125.1 302.2 124.3 302.9 124.1 Z" fill="#7DF7B3" opacity="0.98"/>
                  <circle cx="302.6" cy="126.5" r="0.88" fill="#F0FFF6" opacity="0.96"/>

                  <!-- Southeast Asia · Malay Peninsula & Sumatra Archipelago Edge -->
                  <path d="M 314.6 104.4 C 318.0 106.2 320.4 111.6 320.8 118.0 C 320.2 121.6 318.2 122.4 316.8 119.8 C 315.8 116.2 315.4 111.2 313.6 107.2 Z" fill="#3AB272" opacity="0.82"/>
                  <path d="M 314.8 122.4 C 317.6 124.6 320.8 129.4 321.6 133.4 C 319.4 134.4 316.4 130.2 314.2 125.4 Z" fill="#48C582" opacity="0.84"/>

                  </g>
                  <!-- Layered Translucent Swirling Atmospheric Cloud Wisps -->
                  <g class="earth-cloud-drift" fill="none" stroke-linecap="round">
                    <path d="M 259 102 Q 277 96.5 296 103 T 321 100.5" stroke="#FFFFFF" stroke-width="2.1" opacity="0.24"/>
                    <path d="M 263 116.5 Q 281 112 299 118.5 Q 310 121.5 320 118" stroke="#EAF8FF" stroke-width="1.5" opacity="0.21"/>
                    <path d="M 266 132.5 Q 288 127 312 134.5" stroke="#FFFFFF" stroke-width="1.9" opacity="0.22"/>
                    <path d="M 274 89.5 Q 292 85.8 310 91.5" stroke="#FFFFFF" stroke-width="1.3" opacity="0.18"/>
                    <path d="M 281 124.5 C 287 121.5 294 123 297 127" stroke="#F0FAFF" stroke-width="1.05" opacity="0.22"/>
                  </g>

                  <!-- Crisp Ocean Specular Sun-Glint & Soft Cyan Fresnel Inner Limb -->
                  <circle cx="${cx}" cy="${cy}" r="${earthR}" fill="url(#earthSpecular)"/>
                  <circle cx="${cx}" cy="${cy}" r="${earthR}" fill="url(#earthFresnel)"/>

                  <!-- Smooth Rotating Day/Night Shadow Terminator -->
                  <g id="celEarthShadowGroup" transform="rotate(${shadowRot} ${cx} ${cy})">
                    <rect x="${cx - earthR - 4}" y="${cy - earthR - 4}" width="${(earthR + 4) * 2}" height="${(earthR + 4) * 2}" fill="url(#earthNightGrad)"/>
                  </g>
                </g>
                <!-- Crisp Cyan Fresnel Atmospheric Limb Ring -->
                <circle cx="${cx}" cy="${cy}" r="${earthR}" fill="none" stroke="rgba(148,232,255,0.64)" stroke-width="1.05"/>
              </g>

              <!-- 24-Hour Prayer & Tahajjud Orbital Nodes -->
              ${orbitNodesSvg}

              <!-- Orbiting Silver Crescent Moon -->
              <g id="celOrbitMoon" transform="translate(${moonP.x.toFixed(1)}, ${moonP.y.toFixed(1)})" style="pointer-events:none;">
                <circle r="24" fill="url(#moonOuterAura)"/>
                <circle r="11" fill="none" stroke="rgba(210,228,255,0.22)" stroke-width="0.6"/>
                <circle r="7.6" fill="#131A2D" stroke="rgba(218,232,255,0.48)" stroke-width="0.7"/>
                <path d="M 1.0 -7.4 A 7.4 7.4 0 1 0 1.0 7.4 A 4.4 7.4 0 1 1 1.0 -7.4 Z" fill="url(#moonPearlLit)"/>
              </g>

              <!-- Orbiting Rayleigh-Scattered Sun -->
              <g id="celOrbitSun" transform="translate(${sunP.x.toFixed(1)}, ${sunP.y.toFixed(1)})" style="pointer-events:none;">
                <circle r="34" fill="url(#sunOuterRayleigh)"/>
                <circle r="17" fill="url(#sunInnerCorona)"/>
                <circle r="11.8" fill="none" stroke="rgba(255,244,205,0.38)" stroke-width="0.65"/>
                <circle r="8.4" fill="url(#sunPhotosphere)" stroke="rgba(255,252,235,0.95)" stroke-width="0.75"/>
              </g>
            </svg>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // MODE A: DEFAULT HORIZON ARC OBSERVATORY (Edge-to-Edge Feathered + Natural Shine)
    // =========================================================================
    const tStart = times.fajr - 35;
    const tEnd = times.isha + 45;
    const span = Math.max(1, tEnd - tStart);
    const pxSpan = W - padX * 2;

    // Clamped node / orb mapping (matches interactive scrubber coordinates)
    const posForMin = (min) => {
      const u = Math.max(0, Math.min(1, (min - tStart) / span));
      const x = padX + u * pxSpan;
      const sunSpan = Math.max(1, times.maghrib - times.sunrise);
      let y;
      if (min >= times.sunrise && min <= times.maghrib) {
        const su = (min - times.sunrise) / sunSpan;
        y = horizonY - Math.sin(su * Math.PI) * (horizonY - peakY);
      } else if (min < times.sunrise) {
        const pre = (times.sunrise - min) / Math.max(1, times.sunrise - tStart);
        y = horizonY + Math.sin(Math.min(1, pre) * Math.PI * 0.5) * 14;
      } else {
        const post = (min - times.maghrib) / Math.max(1, tEnd - times.maghrib);
        y = horizonY + Math.sin(Math.min(1, post) * Math.PI * 0.5) * 14;
      }
      return { x, y };
    };

    // Seamless unclamped curve helper extending gracefully to x=0 and x=580
    const edgeMinPad = (padX / pxSpan) * span;
    const mEdgeLeft = tStart - span * 1.1;
    const mEdgeRight = tEnd + span * 1.1;
    const posForCurveMin = (min) => {
      const u = (min - tStart) / span;
      const x = padX + u * pxSpan;
      const sunSpan = Math.max(1, times.maghrib - times.sunrise);
      let y;
      if (min >= times.sunrise && min <= times.maghrib) {
        const su = (min - times.sunrise) / sunSpan;
        y = horizonY - Math.sin(su * Math.PI) * (horizonY - peakY);
      } else if (min < times.sunrise) {
        if (min >= tStart) {
          const pre = (times.sunrise - min) / Math.max(1, times.sunrise - tStart);
          y = horizonY + Math.sin(Math.min(1, pre) * Math.PI * 0.5) * 14;
        } else {
          const tail = Math.min(1, (tStart - min) / Math.max(1, edgeMinPad));
          y = horizonY + 14 + Math.sin(tail * Math.PI * 0.5) * 2.5;
        }
      } else {
        if (min <= tEnd) {
          const post = (min - times.maghrib) / Math.max(1, tEnd - times.maghrib);
          y = horizonY + Math.sin(Math.min(1, post) * Math.PI * 0.5) * 14;
        } else {
          const tail = Math.min(1, (min - tEnd) / Math.max(1, edgeMinPad));
          y = horizonY + 14 + Math.sin(tail * Math.PI * 0.5) * 2.5;
        }
      }
      return { x, y };
    };

    // During Nighttime, float the 3D Moon gracefully along its elevated nocturnal dome arc so it's dazzling & clear!
    let bodyPos;
    if (isDaylight) {
      bodyPos = posForMin(curMin);
    } else {
      const uNight = Math.max(0.06, Math.min(0.94, cel.pct / 100));
      bodyPos = {
        x: padX + uNight * pxSpan,
        y: horizonY - Math.sin(uNight * Math.PI) * (horizonY - peakY - 8) - 8,
      };
    }

    // Full edge-to-edge arc path (x=0 .. x=580)
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const m = mEdgeLeft + ((mEdgeRight - mEdgeLeft) * i) / 140;
      pts.push(posForCurveMin(m));
    }
    const curveD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    // Pure daylight dome wash arch strictly above the horizon (Sunrise -> Maghrib)
    const domePts = [];
    const sunSpanVal = Math.max(1, times.maghrib - times.sunrise);
    for (let i = 0; i <= 36; i++) {
      domePts.push(posForMin(times.sunrise + (sunSpanVal * i) / 36));
    }
    const srPos = domePts[0];
    const mgPos = domePts[domePts.length - 1];
    const domeWashD = `${domePts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} L ${mgPos.x.toFixed(1)},${horizonY} L ${srPos.x.toFixed(1)},${horizonY} Z`;

    // Active elapsed progress path starting seamlessly from the left edge (x=0) up to current time
    const progPts = [];
    if (isToday) {
      const clampedNow = Math.max(tStart, Math.min(tEnd, curMin));
      for (let i = 0; i <= 48; i++) {
        const m = (tStart - edgeMinPad) + ((clampedNow - (tStart - edgeMinPad)) * i) / 48;
        progPts.push(posForCurveMin(m));
      }
    }
    const progD = progPts.length > 1
      ? progPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
      : '';

    const nodes = [
      { id: 'fajr', label: 'Fajr', min: times.fajr },
      { id: 'sunrise', label: 'Sunrise', min: times.sunrise, subtle: true },
      { id: 'dhuhr', label: isFriday ? 'Jumuʿah' : 'Ẓuhr', min: times.dhuhr },
      { id: 'asr', label: 'ʿAṣr', min: times.asr },
      { id: 'maghrib', label: 'Maghrib', min: times.maghrib },
      { id: 'isha', label: 'ʿIshāʾ', min: times.isha },
    ];

    const nodesSvg = nodes.map(n => {
      const p = posForMin(n.min);
      const log = fardLogs && fardLogs[n.id];
      const st = log ? log.status : '';
      const isNext = isToday && nextInfo && nextInfo.next.id === n.id && !nextInfo.next.tomorrow;
      const r = n.subtle ? 3.5 : isNext ? 6 : 4.8;
      let fill = 'var(--bg-subtle)';
      let stroke = 'var(--border-strong)';
      if (st === 'jamaah') { fill = '#22C574'; stroke = '#22C574'; }
      else if (st === 'ontime') { fill = '#F0B429'; stroke = '#F0B429'; }
      else if (st === 'late') { fill = '#E08A3C'; stroke = '#E08A3C'; }
      else if (st === 'excused') { fill = '#8E8CF0'; stroke = '#8E8CF0'; }
      else if (isNext) { fill = 'var(--bg-card)'; stroke = 'var(--accent-bright)'; }
      const lblX = n.id === 'maghrib' ? p.x - 10 : n.id === 'isha' ? p.x + 8 : n.id === 'fajr' ? p.x - 4 : n.id === 'sunrise' ? p.x + 6 : p.x;
      const tFmt = window.MizanIslamic ? window.MizanIslamic.formatMinutes(n.min, use24h) : '';
      return `
        <g class="arc-node is-interactive ${isNext ? 'is-next' : ''} ${st ? 'is-done' : ''}"
          data-cel-node="${n.id}" data-cel-min="${n.min}" data-cel-name="${n.label}" data-cel-time="${tFmt}" style="cursor:pointer;">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="15" fill="transparent"/>
          ${isNext ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11.5" fill="var(--accent-soft)" class="arc-pulse"/>` : ''}
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isNext ? '2.1' : '1.5'}"/>
          <text x="${lblX.toFixed(1)}" y="${(horizonY + 26).toFixed(1)}" text-anchor="middle" class="arc-lbl ${isNext ? 'active' : ''}">${n.label}</text>
        </g>
      `;
    }).join('');

    const starsSvg = widenStars(arcStarCoords).map(([sx, sy, sr, op, col], idx) =>
      `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${col}" opacity="${op}" class="sky-star" style="animation-delay:${(idx * 0.38).toFixed(2)}s"/>`
    ).join('')
      + starGlint(142, 26, 4.3, 0.86, '0.45')
      + starGlint(446, 24, 3.9, 0.82, '1.65');

    // Sky-aware cloud tint & atmospheric horizon mist
    let cloudTint = '#FFFFFF';
    let cloudOpacity = 0.34;
    let hazeColor = '#E6F2FF';
    let hazeOpacity = 0.20;
    if (cel.skyClass === 'golden' || cel.skyClass === 'sunset') {
      cloudTint = '#FFD0A0';
      cloudOpacity = 0.44;
      hazeColor = '#FFBA7A';
      hazeOpacity = 0.28;
    } else if (cel.skyClass === 'dawn' || cel.skyClass === 'dusk') {
      cloudTint = '#E8C6EC';
      cloudOpacity = 0.30;
      hazeColor = '#E8A8C8';
      hazeOpacity = 0.24;
    } else if (!isDaylight) {
      cloudTint = '#B6CEF5';
      cloudOpacity = 0.16;
      hazeColor = '#7BA2E6';
      hazeOpacity = 0.16;
    } else if (cel.skyClass === 'morning') {
      cloudTint = '#FFF3E0';
      cloudOpacity = 0.36;
      hazeColor = '#FFE2B8';
      hazeOpacity = 0.24;
    }

    // Organic, directional natural atmospheric light-sheen (replaces bright oval blotch; cleanly disableable!)
    const atmosphericShineSvg = shineEnabled ? `
              <g id="celAtmosphericShine" class="cel-atmospheric-shine" style="pointer-events:none;">
                ${isToday ? `<!-- Ultra-soft feathered Rayleigh atmospheric horizon scatter (follows orb smoothly without looking circular) -->
                <ellipse id="celHorizonCast" cx="${bodyPos.x.toFixed(1)}" cy="${(horizonY - 6).toFixed(1)}" rx="210" ry="44"
                  fill="url(#celHorizonCastGrad)" style="opacity:${isDaylight ? '0.68' : '0.42'};transition:opacity 320ms ease;pointer-events:none;"/>` : ''}
              </g>
    ` : '';

    // Swiss-Horology Astronomical Celestial Body (Dual-layer Sun + Crescent Moon with smooth opacity crossfade)
    const celestialBodySvg = isToday ? `
      <g class="celestial-body-root" id="celestialBodyNode" transform="translate(${bodyPos.x.toFixed(1)}, ${bodyPos.y.toFixed(1)})">
        <!-- SOLAR PHOTOSPHERE (Rayleigh scattering aura + pure ivory-gold solar disc + hairline reticle) -->
        <g id="celSunOrb" style="opacity:${isDaylight ? '1' : '0'};transition:opacity 320ms ease;">
          <circle r="40" fill="url(#sunOuterRayleigh)"/>
          <circle r="20" fill="url(#sunInnerCorona)"/>
          <circle r="14" fill="none" stroke="rgba(255,244,205,0.38)" stroke-width="0.7"/>
          <path d="M 0 -16.5 V -14.2 M 0 14.2 V 16.5 M -16.5 0 H -14.2 M 14.2 0 H 16.5" stroke="rgba(255,246,216,0.48)" stroke-width="0.7" stroke-linecap="round"/>
          <circle r="9.4" fill="url(#sunPhotosphere)" stroke="rgba(255,252,235,0.94)" stroke-width="0.75"/>
        </g>

        <!-- LUNAR ORB (Silver-pearl luminous crescent + soft moonlight halo) -->
        <g id="celMoonOrb" style="opacity:${isDaylight ? '0' : '1'};transition:opacity 320ms ease;">
          <circle r="36" fill="url(#moonOuterAura)"/>
          <circle r="14" fill="none" stroke="rgba(210,228,255,0.28)" stroke-width="0.65"/>
          <circle r="9.6" fill="#131A2D" stroke="rgba(218,232,255,0.46)" stroke-width="0.72"/>
          <path d="M 1.2 -9.4 A 9.4 9.4 0 1 0 1.2 9.4 A 5.6 9.4 0 1 1 1.2 -9.4 Z" fill="url(#moonPearlLit)"/>
        </g>
      </g>
    ` : '';

    return `
      <div class="celestial-dome-stage sky-${cel.skyClass}" id="celestialDomeStage"
        data-sky-mode="arc" data-shine="${shineEnabled ? 'on' : 'off'}"
        data-fajr="${times.fajr}" data-sunrise="${times.sunrise}" data-dhuhr="${times.dhuhr}"
        data-asr="${times.asr}" data-maghrib="${times.maghrib}" data-isha="${times.isha}"
        data-tahajjud="${lastThirdMin}" data-use24h="${use24h ? '1' : '0'}" data-live-min="${curMin}"
        title="Drag smoothly along the horizon to preview prayer windows · Tap any prayer node">
        <div class="celestial-dome-hud">
          <span class="celestial-pill" id="celHudPhase">
            <span class="celestial-dot ${isDaylight ? 'is-sun' : 'is-moon'}" id="celHudDot"></span>
            <span id="celHudLabel">${cel.label}</span>
          </span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
            <span class="celestial-pill subtle tabular" id="celHudStat">${isDaylight ? `Sun · ${cel.pct}% across sky` : `Moon · ${cel.pct}% of night`}</span>
            <button type="button" class="celestial-pill action-pill" data-action="open-lunar-showcase" title="Open interactive 30-day Moon Phase Observatory">
              ☾ Phases
            </button>
            <button type="button" class="celestial-pill reset-pill" id="celResetBtn" style="display:none;">↺ Live</button>
          </div>
        </div>
        <div class="celestial-canvas-wrap">
          <svg class="astrolabe-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <linearGradient id="arcEdgeFadeGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
                <stop offset="9%" stop-color="#FFFFFF" stop-opacity="1"/>
                <stop offset="91%" stop-color="#FFFFFF" stop-opacity="1"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
              </linearGradient>
              <mask id="arcEdgeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
                <rect x="0" y="0" width="${W}" height="${H}" fill="url(#arcEdgeFadeGrad)"/>
              </mask>
              <linearGradient id="arcGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
                <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.48"/>
                <stop offset="50%" stop-color="var(--accent-bright)" stop-opacity="0.96"/>
                <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.68"/>
              </linearGradient>
              <linearGradient id="domeWash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${isDaylight ? '#FFE4A8' : '#8EB4FF'}" stop-opacity="${isDaylight ? '0.14' : '0.11'}"/>
                <stop offset="100%" stop-color="var(--accent-bright)" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="arcHorizonHazeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${hazeColor}" stop-opacity="0"/>
                <stop offset="58%" stop-color="${hazeColor}" stop-opacity="${hazeOpacity}"/>
                <stop offset="84%" stop-color="${hazeColor}" stop-opacity="${Math.min(0.36, hazeOpacity * 1.15).toFixed(2)}"/>
                <stop offset="100%" stop-color="${hazeColor}" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="celSkySpecularGrad" x1="0%" y1="0%" x2="86%" y2="100%">
                <stop offset="0%" stop-color="${isDaylight ? '#FFF8E6' : '#DCEAFF'}" stop-opacity="0.12"/>
                <stop offset="44%" stop-color="${isDaylight ? '#FFF2D4' : '#B8D4FF'}" stop-opacity="0.04"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="celBezelHairlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
                <stop offset="26%" stop-color="#FFFFFF" stop-opacity="0.26"/>
                <stop offset="62%" stop-color="${isDaylight ? '#FFF4D8' : '#D4E6FF'}" stop-opacity="0.11"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
              </linearGradient>
              <radialGradient id="celHorizonCastGrad" cx="50%" cy="55%" r="50%">
                <stop offset="0%" stop-color="${isDaylight ? '#FFE9B2' : '#C4DCFF'}" stop-opacity="${isDaylight ? '0.20' : '0.14'}"/>
                <stop offset="42%" stop-color="${isDaylight ? '#F5C474' : '#8EB4FF'}" stop-opacity="${isDaylight ? '0.08' : '0.05'}"/>
                <stop offset="76%" stop-color="${isDaylight ? '#F5C474' : '#8EB4FF'}" stop-opacity="0.02"/>
                <stop offset="100%" stop-color="${isDaylight ? '#F5C474' : '#8EB4FF'}" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="sunOuterRayleigh" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FFF4C8" stop-opacity="0.44"/>
                <stop offset="44%" stop-color="#F6BA56" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="#F6BA56" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="sunInnerCorona" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FFFDF4" stop-opacity="0.98"/>
                <stop offset="56%" stop-color="#FFE094" stop-opacity="0.46"/>
                <stop offset="100%" stop-color="#F6B84C" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="sunPhotosphere" cx="44%" cy="40%" r="65%">
                <stop offset="0%" stop-color="#FFFFFF"/>
                <stop offset="62%" stop-color="#FFF4CF"/>
                <stop offset="100%" stop-color="#F5C368"/>
              </radialGradient>
              <radialGradient id="moonOuterAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#DCE8FF" stop-opacity="0.38"/>
                <stop offset="50%" stop-color="#9BB9F2" stop-opacity="0.14"/>
                <stop offset="100%" stop-color="#9BB9F2" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="moonPearlLit" cx="35%" cy="35%" r="72%">
                <stop offset="0%" stop-color="#FFFFFF"/>
                <stop offset="65%" stop-color="#E6EEFF"/>
                <stop offset="100%" stop-color="#B6C9EE"/>
              </radialGradient>
            </defs>

            <!-- Starfield layer (20 varied stars + 2 4-point starlight glints, smoothly visible at dusk/night) -->
            <g id="celStarsLayer" style="opacity:${isDaylight ? '0' : '1'};transition:opacity 420ms ease;">
              ${starsSvg}
            </g>

            <!-- Edge-Feathered Horizon, Sky Arc, Haze, Clouds & Atmospheric Sheen (Zero Hard Side Cut-Off!) -->
            <g>
              <!-- Atmospheric Horizon Mist Gradient (Full 0..580) -->
              <rect id="arcHorizonHaze" x="${-W * 2}" y="${horizonY - 38}" width="${W * 5}" height="48" fill="url(#arcHorizonHazeGrad)" style="pointer-events:none;"/>

              <!-- Multi-Layered Translucent Drifting SVG Clouds (Warm Golden / Twilight Rose / Nocturnal Silver) -->
              <g class="arc-cloud-layer" id="celCloudsLayer" style="color:${cloudTint};opacity:${cloudOpacity};transition:opacity 420ms ease, color 420ms ease;pointer-events:none;">
                <g class="arc-cloud-a">
                  <path d="M 64 58 C 64 51, 72 47, 81 48 C 86 40, 99 38, 108 43 C 115 38, 129 41, 132 49 C 141 49, 147 54, 147 60 C 147 63, 144 65, 139 65 L 70 65 C 66 65, 64 62, 64 58 Z" fill="currentColor" opacity="0.54"/>
                  <path d="M 52 63 C 62 58, 78 58, 92 61 C 106 58, 126 58, 156 63 C 146 67, 118 68, 96 67 C 75 68, 58 66, 52 63 Z" fill="currentColor" opacity="0.34"/>
                </g>
                <g class="arc-cloud-b">
                  <path d="M 392 49 C 392 43, 400 39, 408 40 C 414 32, 428 31, 437 37 C 445 33, 458 36, 461 44 C 469 44, 476 48, 476 53 C 476 56, 472 58, 468 58 L 398 58 C 394 58, 392 54, 392 49 Z" fill="currentColor" opacity="0.48"/>
                  <path d="M 378 56 C 392 52, 412 52, 432 54 C 450 52, 470 53, 490 57 C 476 60, 452 61, 430 60 C 406 61, 386 59, 378 56 Z" fill="currentColor" opacity="0.30"/>
                </g>
                <g class="arc-cloud-b">
                  <path d="M ${-212} 70 C ${-212} 65, ${-205} 62, ${-198} 63 C ${-193} 57, ${-182} 56, ${-175} 61 C ${-169} 58, ${-158} 60, ${-156} 66 C ${-150} 66, ${-145} 69, ${-145} 73 C ${-145} 75, ${-148} 76, ${-151} 76 L ${-207} 76 C ${-210} 76, ${-212} 73, ${-212} 70 Z" fill="currentColor" opacity="0.40"/>
                </g>
                <g class="arc-cloud-a">
                  <path d="M 668 64 C 668 58, 676 54, 684 55 C 690 48, 703 47, 711 52 C 718 48, 731 50, 734 58 C 742 58, 748 62, 748 67 C 748 70, 745 72, 741 72 L 674 72 C 670 72, 668 69, 668 64 Z" fill="currentColor" opacity="0.42"/>
                </g>
                <g class="arc-cloud-c">
                  <path d="M 218 82 C 224 76, 236 74, 246 77 C 254 72, 270 72, 278 77 C 288 76, 300 79, 306 84 C 296 87, 274 88, 258 87 C 240 88, 224 86, 218 82 Z" fill="currentColor" opacity="0.38"/>
                </g>
              </g>

              <!-- Precision Celestial Meridian Hairlines -->
              <ellipse cx="${W / 2}" cy="${horizonY}" rx="276" ry="20" fill="none" stroke="var(--border)" stroke-width="0.75" opacity="0.44"/>
              <path d="M 96 ${horizonY} A 194 106 0 0 1 484 ${horizonY}" fill="none" stroke="var(--border)" stroke-width="0.7" stroke-dasharray="2 5" opacity="0.40"/>

              <!-- Illuminated Sky Dome Area + Seamless Full-Width Horizon Baseline -->
              <path d="${domeWashD}" fill="url(#domeWash)"/>
              <line x1="${-W * 2}" y1="${horizonY}" x2="${W * 3}" y2="${horizonY}" stroke="var(--border-strong)" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.6"/>

              <!-- Natural Atmospheric Sky Shine & Feathered Horizon Scatter (Disableable) -->
              ${atmosphericShineSvg}

              <!-- Seamless Edge-to-Edge Orbital Track & Active Progress Path -->
              <path d="${curveD}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
              ${progD ? `<path d="${progD}" fill="none" stroke="url(#arcGrad)" stroke-width="2.4" stroke-linecap="round"/>` : ''}
            </g>

            <!-- Prayer Window Nodes -->
            ${nodesSvg}

            <!-- Astronomical Sun / Moon Orb -->
            ${celestialBodySvg}
          </svg>
        </div>
      </div>
    `;
  }

  // Tasteful minimalist vector illustrations for calm empty states
  function renderEmptyIllustration(kind) {
    const map = {
      tasks: '<svg viewBox="0 0 80 56" width="68" height="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="8" width="48" height="40" rx="8" opacity="0.45"/><path d="M26 22h28M26 30h20M26 38h14" opacity="0.55"/><circle cx="56" cy="36" r="10" fill="var(--bg-card)" stroke="var(--accent-bright)"/><path d="M52 36l2.6 2.6L60 33.2" stroke="var(--accent-bright)" stroke-width="1.8"/></svg>',
      reflect: '<svg viewBox="0 0 80 56" width="68" height="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M46 34a14 14 0 1 1-13-19.5A11 11 0 0 0 46 34z" stroke="var(--accent-bright)"/><circle cx="54" cy="14" r="1.5" fill="var(--accent-bright)" stroke="none"/><circle cx="62" cy="22" r="1" fill="currentColor" stroke="none" opacity="0.55"/><path d="M18 46h44" opacity="0.35"/></svg>',
      habits: '<svg viewBox="0 0 80 56" width="68" height="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 46V20" stroke="var(--accent-bright)"/><path d="M40 30c-9 0-15-5.5-15-14 9 0 15 5.5 15 14z" fill="var(--accent-soft)" stroke="var(--accent-bright)"/><path d="M40 24c8 0 13-5 13-12-8 0-13 5-13 12z" opacity="0.7"/><path d="M24 46h32" opacity="0.4"/></svg>',
      tabs: '<svg viewBox="0 0 80 56" width="68" height="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="10" width="24" height="16" rx="4" opacity="0.55"/><rect x="44" y="10" width="24" height="16" rx="4" stroke="var(--accent-bright)" fill="var(--accent-soft)"/><rect x="12" y="32" width="56" height="14" rx="4" opacity="0.45"/><path d="M56 15v6M53 18h6" stroke="var(--accent-bright)"/></svg>',
      backups: '<svg viewBox="0 0 80 56" width="68" height="48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 38h33a10 10 0 0 0 1.4-19.8A13.5 13.5 0 0 0 32.5 15 10.5 10.5 0 0 0 24 38z" opacity="0.55"/><path d="M40 23v14M35.5 27.5L40 23l4.5 4.5" stroke="var(--accent-bright)" stroke-width="1.7"/></svg>',
    };
    return `<div class="empty-illus" aria-hidden="true">${map[kind] || map.tasks}</div>`;
  }

  function renderTasbihBeadRing(count, target) {
    const totalBeads = target <= 34 ? target : 33;
    const filledBeads = target <= 34
      ? (count > 0 && count % target === 0 ? totalBeads : count % target)
      : Math.round(((count % target) / target) * totalBeads);
    const completedCycles = target > 0 ? Math.floor(count / target) : 0;

    const cx = 110;
    const cy = 110;
    const R = 88;
    const beads = [];
    for (let i = 0; i < totalBeads; i++) {
      const ang = -Math.PI / 2 + (i / totalBeads) * Math.PI * 2;
      const x = cx + Math.cos(ang) * R;
      const y = cy + Math.sin(ang) * R;
      const isLit = i < filledBeads;
      const isHead = i === ((filledBeads - 1 + totalBeads) % totalBeads) && count > 0;
      const r = isHead ? 5.7 : isLit ? 4.3 : 3.2;
      beads.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="tasbih-bead ${isLit ? 'lit' : ''} ${isHead ? 'head' : ''}" />`);
    }

    return `
      <div class="tasbih-stage">
        <svg class="tasbih-ring-svg" viewBox="0 0 220 220" width="220" height="220" aria-hidden="true">
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="2 3"/>
          <circle cx="${cx}" cy="${cy}" r="66" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.4"/>
          ${beads.join('')}
        </svg>
        <button class="tasbih-core" data-action="tap-tasbih" aria-label="Tap to count dhikr">
          <span class="tasbih-num" id="tasbihNum">${count}</span>
          <span class="tasbih-target">/ ${target}</span>
          ${completedCycles > 0 ? `<span class="tasbih-cycle">${completedCycles}× complete</span>` : `<span class="tasbih-hint">Tap / Space</span>`}
        </button>
      </div>
    `;
  }

  function triggerSparkBurst(el) {
    if (!el || !el.getBoundingClientRect) return;
    if (document.documentElement.getAttribute('data-motion') === 'reduced') return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const host = document.createElement('div');
    host.className = 'spark-burst';
    host.style.left = `${cx}px`;
    host.style.top = `${cy}px`;

    let html = '<span class="spark-ring"></span>';
    for (let i = 0; i < 6; i++) {
      const deg = i * 60 + 15;
      html += `<span class="spark-ray" style="--ang:${deg}deg;"></span>`;
    }
    host.innerHTML = html;
    document.body.appendChild(host);
    setTimeout(() => host.remove(), 580);
  }

  // Subtle Acoustic Web Audio Sound Engine (Zero external MP3s)
  let audioCtx = null;
  function getAudioCtx() {
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (_) { return null; }
    return audioCtx;
  }

  function playSoundNow(kind) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;

      const tone = (freq, startOffset, dur, vol, type) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.02);
      };

      if (kind === 'bead') {
        tone(340, 0, 0.055, 0.045, 'triangle');
        tone(680, 0, 0.032, 0.02, 'sine');
      } else if (kind === 'check') {
        tone(523.25, 0, 0.14, 0.04, 'sine');
        tone(659.25, 0.06, 0.19, 0.04, 'sine');
      } else if (kind === 'jamaah') {
        // Uplifting emerald triad for Jamāʿah congregation
        tone(440.0, 0, 0.18, 0.038, 'sine');
        tone(554.37, 0.05, 0.22, 0.038, 'sine');
        tone(659.25, 0.10, 0.30, 0.042, 'sine');
      } else if (kind === 'celebrate') {
        tone(523.25, 0, 0.34, 0.042, 'sine');
        tone(659.25, 0.07, 0.36, 0.038, 'sine');
        tone(783.99, 0.14, 0.48, 0.042, 'sine');
      } else if (kind === 'reward') {
        tone(587.33, 0, 0.18, 0.04, 'sine');
        tone(880.0, 0.08, 0.32, 0.042, 'sine');
      }
    } catch (_) {}
  }

  function playSound(kind) {
    try {
      const s = window.MizanStore && window.MizanStore.getSettings ? window.MizanStore.getSettings() : {};
      if (s.soundEnabled === false) return;
      // Never block the user's first tap with synchronous cold AudioContext hardware creation (~250ms on mobile!)
      if (!audioCtx) {
        setTimeout(() => playSoundNow(kind), 0);
        return;
      }
      playSoundNow(kind);
    } catch (_) {}
  }

  window.MizanArt = {
    ICONS,
    DEED_ICON_CATALOG,
    ITEM_ICON_CATALOG,
    PRESET_DEEDS,
    WISDOM_QUOTES,
    icon,
    deedIconName,
    renderItemIcon,
    getMoonInfo,
    getDailyWisdom,
    getCelestialState,
    renderMoonPhaseSVG,
    renderLunarShowcaseSVG,
    renderAstrolabeArc,
    renderTasbihBeadRing,
    renderEmptyIllustration,
    triggerSparkBurst,
    playSound,
  };
})();
