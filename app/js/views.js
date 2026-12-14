// Mizan — Bespoke Views (Celestial Sanctuary, Quantified Deeds, Rewards & Stakes,
// Physical Misbaha, Habit Mastery, Muhasabah, Progress & Full Theme Studio)
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // Perf: Date#toLocaleDateString(locale, opts) builds a brand-new Intl formatter on EVERY call,
  // which made 30/90/365-day Stats & Calendar loops very slow on phones. Reuse one formatter per option set.
  const gbFmtCache = new Map();
  function gbFmt(dt, opts) {
    const key = JSON.stringify(opts || {});
    let f = gbFmtCache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat('en-GB', opts || {});
      gbFmtCache.set(key, f);
    }
    return f.format(dt);
  }

  let cachedMasjidBaseHtml = '';
  let cachedQrPairStr = '';
  let cachedQrSvg = '';

  const MOODS = [
    { id: 'peace', icon: 'mood_peace', label: 'At Peace', sub: 'Calm & grounded' },
    { id: 'grateful', icon: 'mood_grateful', label: 'Grateful', sub: 'Alḥamdulillāh' },
    { id: 'steady', icon: 'mood_steady', label: 'Steady', sub: 'Balanced day' },
    { id: 'distracted', icon: 'mood_distracted', label: 'Distracted', sub: 'Scattered focus' },
    { id: 'anxious', icon: 'mood_anxious', label: 'Anxious', sub: 'Seeking sakīnah' },
    { id: 'heavy', icon: 'mood_heavy', label: 'Heavy · Tired', sub: 'Need gentle rest' },
  ];

  const REFLECT_PROMPTS = [
    {
      id: 'khushu',
      title: 'Khushūʿ in Ṣalāh',
      arabic: 'الخُشُوع',
      icon: 'deed_sajdah',
      field: 'gratitude',
      question: 'Which prayer today felt closest to Allāh, and what helped my heart stay present?',
    },
    {
      id: 'tongue',
      title: 'Guarding the Tongue',
      arabic: 'حِفْظُ اللِّسَان',
      icon: 'deed_tongue',
      field: 'improve',
      question: 'Did I guard my speech from haste, harshness, or backbiting today — and where can I soften tomorrow?',
    },
    {
      id: 'sadaqah',
      title: 'Hidden Ṣadaqah',
      arabic: 'صَدَقَةُ السِّرّ',
      icon: 'deed_sadaqah',
      field: 'improve',
      question: 'What small hidden kindness or charity can I offer tomorrow solely for Allāh’s pleasure?',
    },
    {
      id: 'parents',
      title: 'Honoring Parents & Family',
      arabic: 'بِرُّ الوَالِدَيْن',
      icon: 'deed_parents',
      field: 'gratitude',
      question: 'How did I bring warmth, service, or duʿāʾ to my parents and family today?',
    },
    {
      id: 'gratitude',
      title: 'Gratitude in Difficulty',
      arabic: 'الشُّكْرُ فِي الشِّدَّة',
      icon: 'deed_shukr',
      field: 'gratitude',
      question: 'Even in today’s tiring or challenging moment, what quiet mercy from Allāh can I recognize?',
    },
    {
      id: 'niyyah',
      title: 'Sincerity of Niyyah',
      arabic: 'إِخْلَاصُ النِّيَّة',
      icon: 'deed_dua',
      field: 'dua',
      question: 'Yā Allāh, purify my intention in my worship, work, and rest, and forgive where I fell short.',
    },
  ];

  const SLEEP_SUNNAHS = [
    { key: 'wudu', title: 'Wuḍūʾ before sleep', arabic: 'الوُضُوءُ قَبْلَ النَّوْم', icon: 'deed_wudu', note: 'Rest in a state of ritual purity' },
    { key: 'kursi', title: 'Āyat al-Kursī (2:255)', arabic: 'آيَةُ الكُرْسِيّ', icon: 'deed_mulk', note: 'Guardian angel appointed until morning' },
    { key: 'baqarah', title: 'Last 2 Āyahs of Sūrah al-Baqarah', arabic: 'آخِرُ آيَتَيْنِ مِنَ البَقَرَة', icon: 'deed_quran', note: 'Sufficiency and protection through the night' },
    { key: 'quls', title: 'Sūrah al-Ikhlāṣ, al-Falaq & al-Nās (3×)', arabic: 'المُعَوِّذَاتُ ثَلَاثًا', icon: 'deed_night_adhkar', note: 'Recite into palms and wipe gently over body' },
    { key: 'tasbih', title: '33× SubḥānAllāh · 33× Alḥamdulillāh · 34× Allāhu Akbar', arabic: 'تَسْبِيحُ فَاطِمَة', icon: 'deed_adhkar', note: 'Prophetic bedtime dhikr (Tasbīḥ Fāṭimah)' },
    { key: 'forgive', title: 'Clear heart & forgive others', arabic: 'سَلَامَةُ الصَّدْر', icon: 'deed_forgive', note: 'Release resentment and sleep with sakīnah' },
  ];

  function getGreeting(isToday, userName) {
    const nm = (userName || '').trim();
    const salam = nm ? `As-Salāmu ʿAlaykum, ${nm}` : 'As-Salāmu ʿAlaykum';
    if (!isToday) return nm ? `${nm}'s Sanctuary` : 'Daily Sanctuary';
    const h = new Date().getHours();
    if (h < 5) return `${salam} · Pre-Dawn Qiyām`;
    if (h < 11) return `${salam} · Ṣabāḥ al-Khayr`;
    if (h < 15) return `${salam} · Midday Peace`;
    if (h < 18) return `${salam} · Calm Afternoon`;
    if (h < 21) return `${salam} · Blessed Evening`;
    return `${salam} · Night of Rest`;
  }

  function formatGregorian(dateStr, settings) {
    const I = window.MizanIslamic;
    const dt = I.parseDateStr(dateStr);
    const todayInfo = I.getActiveTodayInfo(settings);
    const today = todayInfo.activeToday;
    const yest = I.addDays(today, -1);
    const tom = I.addDays(today, 1);
    const dayStr = gbFmt(dt, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    if (dateStr === today) return todayInfo.isMaghribEve ? `Today (Eve) · ${dayStr}` : `Today · ${dayStr}`;
    if (dateStr === yest) return `Yesterday · ${dayStr}`;
    if (dateStr === tom) return `Tomorrow · ${dayStr}`;
    return dayStr;
  }

  function formatRelTime(ts) {
    if (!ts) return 'Never';
    const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (sec < 10) return 'Just now';
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return gbFmt(new Date(ts), { day: 'numeric', month: 'short' });
  }

  function formatNumber(n) {
    const num = Number(n) || 0;
    if (Number.isInteger(num)) return num.toLocaleString('en-US');
    return num.toFixed(1);
  }

  function getQuickSteps(deed) {
    if (Array.isArray(deed.quickSteps) && deed.quickSteps.length) return deed.quickSteps;
    const target = Number(deed.target) || 1;
    const unit = (deed.unit || '').toLowerCase();
    if (unit === 'lkr' || unit === 'rs') return [50, 100, 500];
    if (unit === 'min' || unit === 'minutes') return [5, 15, 30];
    if (unit === '×' || target >= 90) return [10, 33, 100];
    if (target >= 20) return [5, 10, 20];
    if (target >= 4) return [1, 2, 5];
    return [1, 2];
  }

  function extraUnitInsight(deed, total) {
    const u = (deed.unit || '').toLowerCase();
    if ((u === 'pages' || u === 'page') && ((deed.id || '').includes('quran') || (deed.title || '').toLowerCase().includes('qur'))) {
      return `≈ ${(total / 20).toFixed(1)} Juz`;
    }
    if ((u === 'min' || u === 'minutes') && total >= 60) {
      return `≈ ${(total / 60).toFixed(1)} hrs`;
    }
    return '';
  }

  function computeDayScore(dateStr) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    let earned = 0;
    let total = 0;

    for (const p of I.FARD_PRAYERS) {
      total += 2;
      const log = S.getFard(dateStr, p.id);
      if (log) {
        if (log.status === 'jamaah' || log.status === 'ontime' || log.status === 'excused') earned += 2;
        else if (log.status === 'late') earned += 1.2;
      }
    }

    const settings = S.getSettings();
    const hijri = I.getHijriDate(dateStr, settings.hijriOffset);
    const deeds = S.getDeeds().filter(d => I.isDeedScheduledOn(d, dateStr, hijri));
    for (const d of deeds) {
      total += 1;
      const log = S.getDeedLog(dateStr, d.id);
      if (log) {
        if (d.mode === 'counter') earned += Math.min(1, (Number(log.count) || 0) / Math.max(1, d.target || 1));
        else if (log.done) earned += 1;
      }
    }

    const tasks = S.getTasksForDate(dateStr);
    for (const t of tasks) {
      total += 0.5;
      if (S.isTaskDoneOn(t, dateStr)) earned += 0.5;
    }

    const ratio = total > 0 ? Math.min(1, earned / total) : 0;
    return { earned, total, ratio, pct: Math.round(ratio * 100) };
  }

  function getActiveMasjidInfo(settings) {
    const s = settings || {};
    const M = window.MizanMasjids;
    if (!M) return { id: 'custom', name: (s.customMasjidName || '').trim(), area: '', address: '' };
    if (!s.masjidId || s.masjidId === 'custom') {
      return { id: 'custom', name: (s.customMasjidName || '').trim(), area: 'Custom Masjid', address: '' };
    }
    return M.getById(s.masjidId);
  }

  function formatClockNow(use24h, showSeconds) {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const sec = String(now.getSeconds()).padStart(2, '0');
    if (use24h) {
      return showSeconds ? `${String(h).padStart(2, '0')}:${m}:${sec}` : `${String(h).padStart(2, '0')}:${m}`;
    }
    const ap = h < 12 ? 'AM' : 'PM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return showSeconds ? `${h12}:${m}:${sec} ${ap}` : `${h12}:${m} ${ap}`;
  }

  const WIDGET_CATALOG = [
    { id: 'today_hero', name: 'Hero & ACJU Prayer Times Card', group: 'Today', icon: 'today', desc: 'Date, Hijri moon orb, celestial arc, countdown & 6-slot ACJU strip', usesDate: true },
    { id: 'prayer_clock', name: 'Live Prayer Clock & Countdown', group: 'Prayer Display', icon: 'display', desc: 'Large live digital clock, Hijri date & next Adhān/Iqāmah banner', usesDate: false },
    { id: 'prayer_grid', name: '5-Prayer Adhān & Iqāmah Grid', group: 'Prayer Display', icon: 'deed_masjid', desc: 'Compact 5-card Adhān & Iqāmah timetable grid', usesDate: false },
    { id: 'wisdom_sakina', name: 'Daily Wisdom & Sakīnah Bar', group: 'Today', icon: 'breath', desc: 'Authentic Prophetic ḥadīth & salaf wisdom pager + Sakīnah breath', usesDate: true },
    { id: 'fard_tracker', name: 'Obligatory Farḍ & Rawātib Tracker', group: 'Today', icon: 'prayer_dhuhr', desc: 'Track all 5 Farḍ prayers (Alone / Jamāʿah) & Shāfiʿī Rawātib', usesDate: true },
    { id: 'nafl_prayers', name: 'Independent Nafl Prayers', group: 'Today', icon: 'nafl_tahajjud', desc: 'Witr, Ṣalāt al-Ḍuḥā, Tahajjud & Taḥiyyat al-Masjid rakʿahs', usesDate: true },
    { id: 'daily_deeds', name: 'Daily Deeds & Adhkār', group: 'Today', icon: 'deed_quran', desc: 'Morning/Evening/Night Adhkār, Qurʾān, Istighfār & custom deeds', usesDate: true },
    { id: 'tasks_schedule', name: 'Tasks & Life Schedule', group: 'Today', icon: 'deed_notes', desc: 'Quick-add daily tasks, errands & repeating schedule', usesDate: true },
    { id: 'good_habits', name: 'Good Habits to Build', group: 'Habits', icon: 'habits', desc: 'Daily check-ins, 30-day consistency & 14-day dot streaks', usesDate: true },
    { id: 'bad_habits', name: 'Bad Habits & Recovery', group: 'Habits', icon: 'shield', desc: 'Clean streaks, urge victories, Sakīnah rescue & privacy blur', usesDate: true },
    { id: 'stakes_vault', name: 'Rewards & Accountability Vault', group: 'Deeds & Stakes', icon: 'scale', desc: 'Active rewards, Muʿāqabah queue & Personal Reward Shop', usesDate: false },
    { id: 'misbahah', name: 'Physical 33-Bead Misbaḥah Ring', group: 'Deeds & Stakes', icon: 'deed_adhkar', desc: 'Tactile interactive Dhikr bead ring with sound & logging', usesDate: false },
    { id: 'qada_queue', name: 'Qaḍāʾ Make-Up Prayer Queue', group: 'Deeds & Stakes', icon: 'clock', desc: 'Steady make-up counter for all 5 obligatory prayers', usesDate: false },
    { id: 'hilal_calendar', name: 'Hilāl Lunar Calendar', group: 'Hilāl & Qiblah', icon: 'hilal', desc: 'Monthly Hijri & Gregorian grid with Ayyām al-Bīḍ & milestones', usesDate: false },
    { id: 'qiblah_compass', name: 'Qiblah Compass Finder', group: 'Hilāl & Qiblah', icon: 'qiblah', desc: 'Live Kaʿbah bearing compass & distance to Makkah', usesDate: false },
    { id: 'reflect_muhasabah', name: 'Evening Muḥāsabah Reflection', group: 'Reflect', icon: 'reflect', desc: 'State of heart, gratitude, gentle adjustment & duʿāʾ', usesDate: true },
    { id: 'progress_overview', name: 'Devotion Observatory Overview', group: 'Progress', icon: 'progress', desc: 'Dual-ring Farḍ/Deeds dial, Jamāʿah stats & consistency KPIs', usesDate: false },
    { id: 'fard_ledger', name: 'Day-by-Day Farḍ Prayer Log', group: 'Progress', icon: 'calendar', desc: 'Interactive 7-day history grid to view or update any past prayer', usesDate: false },
  ];

  const TAB_SECTION_DEFS = {
    habits: [
      { id: 'good_habits', name: 'Good Habits to Build', icon: 'habits' },
      { id: 'bad_habits', name: 'Bad Habits & Recovery', icon: 'shield' },
    ],
    deeds: [
      { id: 'stakes', name: 'Rewards & Accountability Vault', icon: 'scale' },
      { id: 'misbahah', name: 'Physical Misbaḥah · Dhikr Ring', icon: 'deed_adhkar' },
      { id: 'qada', name: 'Qaḍāʾ Make-Up Prayer Queue', icon: 'clock' },
      { id: 'presets', name: 'One-Tap Preset Deeds Library', icon: 'sparkles' },
      { id: 'manage_deeds', name: 'Your Active & Custom Deeds', icon: 'deeds' },
    ],
    calendar: [
      { id: 'lunar_banner', name: 'Lunar Phase Showcase', icon: 'hilal' },
      { id: 'hilal_cal', name: 'Monthly Hilāl Calendar', icon: 'calendar' },
      { id: 'day_inspector', name: 'Selected Day Prayer Inspector', icon: 'clock' },
      { id: 'upcoming_events', name: 'Upcoming Islamic Milestones', icon: 'sparkles' },
    ],
    reflect: [
      { id: 'evening_card', name: 'Evening Muḥāsabah Card', icon: 'reflect' },
      { id: 'guided_prompts', name: 'Guided Muḥāsabah Prompts', icon: 'sparkles' },
      { id: 'sunnah_sleep', name: 'Sunnah Before Sleep', icon: 'moonStar' },
      { id: 'mood_trends', name: '7-Day Heart & Mood Rhythm', icon: 'progress' },
      { id: 'past_reflections', name: 'Recent Reflections Journal', icon: 'deed_notes' },
    ],
    progress: [
      { id: 'hero', name: 'Observatory Dial Hero', icon: 'progress' },
      { id: 'ledger', name: 'Day-by-Day Farḍ Log', icon: 'calendar' },
      { id: 'pillars', name: 'Five Pillars Breakdown', icon: 'deed_masjid' },
      { id: 'deeds', name: 'Every Daily Deed Progress', icon: 'deeds' },
      { id: 'habits', name: 'Every Habit Progress', icon: 'habits' },
      { id: 'mosaic', name: 'Illuminated Devotion Mosaic', icon: 'sparkles' },
      { id: 'reasons', name: 'Delay Reasons Awareness', icon: 'shield' },
    ],
  };

  function formatOrd(idx) {
    return String(idx + 1).padStart(2, '0');
  }

  function renderEditableSecTitle(secId, fallbackName, fallbackIcon, badgeHtml) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const meta = S.getSectionMeta(secId, fallbackName, fallbackIcon || '');
    const hasIcon = Boolean(meta.customImage || meta.customSymbol || meta.icon);
    const icoHtml = hasIcon ? `<span class="editable-sec-ico">${A.renderItemIcon(meta, 'sm')}</span>` : '';
    return `
      <div class="section-title">
        <button type="button" class="editable-sec-trigger" data-action="edit-section-meta"
          data-sec-id="${esc(secId)}" data-def-name="${esc(fallbackName)}" data-def-icon="${esc(fallbackIcon || '')}"
          title="Click to customize section name or icon">
          ${icoHtml}<span class="editable-sec-name">${esc(meta.name)}</span>
        </button>
        ${badgeHtml || ''}
      </div>
    `;
  }

  function renderTabCustomizeDrawer(tabKey, heading, extraHtml) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const defs = TAB_SECTION_DEFS[tabKey] || [];
    const list = S.getTabSections(tabKey, defs.map(d => d.id));
    return `
      <div class="today-customize-drawer" id="tabCustomizeDrawer_${esc(tabKey)}" style="margin-bottom:16px;">
        <div class="today-cust-head">
          <div>
            <strong>${esc(heading)}</strong>
            <span>Show, hide, reorder safely with ↑ / ↓, or click any name/icon to customize it</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="btn ghost xs" data-action="reset-tab-sections" data-tkey="${esc(tabKey)}">Reset</button>
            <button class="icon-btn sm" data-action="toggle-tab-customize" data-tkey="${esc(tabKey)}" title="Done">${A.icon('close', 'sm')}</button>
          </div>
        </div>
        <div class="today-order-list" style="grid-template-columns:1fr;">
          ${list.map((it, idx) => {
            const def = defs.find(d => d.id === it.id) || { id: it.id, name: it.id, icon: 'grid' };
            const secKey = `${tabKey}_${it.id}`;
            const meta = S.getSectionMeta(secKey, def.name, def.icon);
            return `
              <div class="today-order-row ${it.enabled ? '' : 'is-off'}">
                <span class="clean-order-idx tabular">${formatOrd(idx)}</span>
                <button type="button" class="editable-sec-trigger is-inline-row" data-action="edit-section-meta"
                  data-sec-id="${esc(secKey)}" data-def-name="${esc(def.name)}" data-def-icon="${esc(def.icon)}"
                  title="Click to customize icon or name">
                  <span class="editable-sec-ico">${A.renderItemIcon(meta, 'sm')}</span>
                  <span class="editable-sec-name">${esc(meta.name)}</span>
                </button>
                <button class="switch sm" role="switch" aria-checked="${it.enabled ? 'true' : 'false'}"
                  data-action="toggle-tab-section" data-tkey="${esc(tabKey)}" data-sec="${esc(it.id)}"
                  title="Show or hide ${esc(meta.name)}"></button>
                <div class="reorder-btns">
                  <button class="icon-btn bordered sm" data-action="move-tab-section" data-tkey="${esc(tabKey)}" data-sec="${esc(it.id)}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                  <button class="icon-btn bordered sm" data-action="move-tab-section" data-tkey="${esc(tabKey)}" data-sec="${esc(it.id)}" data-dir="1" ${idx === list.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${extraHtml || ''}
      </div>
    `;
  }

  // =========================================================================
  // FINE DETAILS STUDIO (v1.5) — one schema drives the Settings UI AND the CSS.
  // Each entry only takes effect once the user moves it off its default; main.js
  // turns the stored values into one small generated <style> block.
  //   type: 'range' (min/max/step/unit) | 'toggle' (on = rule applies)
  //   def:  the app's current look, shown as the starting point
  //   rule: (v) => [selector, declarations]
  // =========================================================================
  const CARD_SEL = '.card, .prayer-card, .deed-card, .habit-card, .nafl-card, .stat-card, .settings-group, .check-row, .qada-card, .reward-shop-card, .settings-fold';
  const FINE_TUNE_GROUPS = [
    { id: 'text', name: 'Text', icon: 'deed_arabic_pen', items: [
      { id: 'lineHeight', label: 'Line spacing', hint: 'Space between lines of body text', type: 'range', min: 1.2, max: 2.1, step: 0.05, unit: '', def: 1.5, rule: v => ['body, .habit-desc, .page-sub, .setting-info span, .check-sub', `line-height:${v}`] },
      { id: 'letterSpacing', label: 'Letter spacing', hint: 'Tracking of all body text', type: 'range', min: -0.03, max: 0.12, step: 0.005, unit: 'em', def: 0, rule: v => ['body', `letter-spacing:${v}em`] },
      { id: 'titleSize', label: 'Page title size', hint: 'The big title at the top of each tab', type: 'range', min: 16, max: 42, step: 1, unit: 'px', def: 24, rule: v => ['.page-title', `font-size:calc(${v}px * var(--text-scale, 1))`] },
      { id: 'headingWeight', label: 'Heading weight', hint: 'Boldness of titles & headings', type: 'range', min: 300, max: 900, step: 50, unit: '', def: 650, rule: v => ['.page-title, h1, h2, h3, .modal-title, .date-greg', `font-weight:${v}`] },
      { id: 'sectionLabelSize', label: 'Section label size', hint: 'Small uppercase labels above each section', type: 'range', min: 9, max: 16, step: 0.5, unit: 'px', def: 11.4, rule: v => ['.section-title', `font-size:calc(${v}px * var(--text-scale, 1))`] },
      { id: 'sectionLabelTracking', label: 'Section label spacing', hint: 'Letter spacing of those labels', type: 'range', min: 0, max: 0.3, step: 0.01, unit: 'em', def: 0.085, rule: v => ['.section-title, .cust-sub-lbl, .stat-label', `letter-spacing:${v}em`] },
      { id: 'sectionLabelCase', label: 'Section labels in normal case', hint: 'Turn off the ALL-CAPS on section labels', type: 'toggle', def: false, rule: () => ['.section-title, .cust-sub-lbl, .stat-label', 'text-transform:none'] },
      { id: 'mutedText', label: 'Secondary text strength', hint: 'How faint descriptions & hints are', type: 'range', min: 35, max: 100, step: 1, unit: '%', def: 60, rule: v => [':root', `--text-3:color-mix(in srgb, var(--text) ${v}%, transparent)`] },
      { id: 'arabicLineHeight', label: 'Arabic line spacing', hint: 'Room for harakāt above & below Arabic', type: 'range', min: 1.1, max: 2.6, step: 0.05, unit: '', def: 1.5, rule: v => ['[data-arabic], .deed-ar', `line-height:${v}`] },
      { id: 'tabularNums', label: 'Even-width numbers', hint: 'Times & counts line up in columns everywhere', type: 'toggle', def: false, rule: () => ['body', 'font-variant-numeric:tabular-nums'] },
    ] },
    { id: 'cards', name: 'Cards', icon: 'grid', items: [
      { id: 'cardRadius', label: 'Corner roundness', hint: 'Rounding of every card & panel', type: 'range', min: 0, max: 32, step: 1, unit: 'px', def: 14, rule: v => [CARD_SEL, `border-radius:${v}px`] },
      { id: 'cardPadding', label: 'Inner padding', hint: 'Space inside cards', type: 'range', min: 6, max: 30, step: 1, unit: 'px', def: 14, rule: v => ['.card, .habit-card, .stat-card, .nafl-card, .settings-group, .qada-card, .reward-shop-card', `padding:${v}px`] },
      { id: 'cardBorder', label: 'Border thickness', hint: 'Outline width of cards', type: 'range', min: 0, max: 3, step: 0.5, unit: 'px', def: 1, rule: v => [CARD_SEL, `border-width:${v}px`] },
      { id: 'cardBorderStrength', label: 'Border strength', hint: 'How visible card outlines are', type: 'range', min: 0, max: 100, step: 1, unit: '%', def: 40, rule: v => [CARD_SEL, `border-color:color-mix(in srgb, var(--border-strong) ${v}%, transparent)`] },
      { id: 'cardShadow', label: 'Shadow depth', hint: 'Lift of cards off the page (0 = flat)', type: 'range', min: 0, max: 30, step: 1, unit: 'px', def: 10, rule: v => [CARD_SEL, `box-shadow:0 ${v}px ${(v * 2.4).toFixed(1)}px ${(-v * 0.9).toFixed(1)}px rgba(0,0,0,0.55)`] },
      { id: 'cardGap', label: 'Gap between cards', hint: 'Spacing in card lists & grids', type: 'range', min: 2, max: 28, step: 1, unit: 'px', def: 10, rule: v => ['.habit-grid, .nafl-grid, .item-list, .deed-list, .stats-grid, .prayer-list', `gap:${v}px`] },
      { id: 'sectionSpacing', label: 'Space between sections', hint: 'Breathing room above each section heading', type: 'range', min: 6, max: 56, step: 1, unit: 'px', def: 26, rule: v => ['.section-head', `margin-top:${v}px`] },
      { id: 'contentWidth', label: 'Page width', hint: 'Maximum width of the main column (desktop)', type: 'range', min: 640, max: 1400, step: 10, unit: 'px', def: 960, rule: v => ['.view-container', `max-width:${v}px`] },
    ] },
    { id: 'controls', name: 'Buttons', icon: 'sliders', items: [
      { id: 'btnRadius', label: 'Button roundness', hint: 'Corner rounding of buttons (30 = fully round)', type: 'range', min: 0, max: 30, step: 1, unit: 'px', def: 30, rule: v => ['.btn', `border-radius:${v}px`] },
      { id: 'btnHeight', label: 'Button height', hint: 'Minimum height of regular buttons', type: 'range', min: 24, max: 52, step: 1, unit: 'px', def: 34, rule: v => ['.btn:not(.xs):not(.sm)', `min-height:${v}px`] },
      { id: 'btnWeight', label: 'Button text weight', hint: 'Boldness of button labels', type: 'range', min: 400, max: 800, step: 50, unit: '', def: 600, rule: v => ['.btn, .seg-btn, .chip', `font-weight:${v}`] },
      { id: 'chipRadius', label: 'Chip & tab-pill roundness', hint: 'Category chips and segmented controls', type: 'range', min: 0, max: 24, step: 1, unit: 'px', def: 12, rule: v => ['.chip, .seg-tabs, .seg-btn, .seg-slider', `border-radius:${v}px`] },
      { id: 'iconBtnSize', label: 'Icon button size', hint: 'Round/square buttons that hold only an icon', type: 'range', min: 26, max: 48, step: 1, unit: 'px', def: 34, rule: v => ['.icon-btn:not(.sm)', `width:${v}px;height:${v}px`] },
      { id: 'checkboxSize', label: 'Checkbox size', hint: 'Tick boxes on deeds, prayers & Sunnah', type: 'range', min: 16, max: 34, step: 1, unit: 'px', def: 22, rule: v => ['.checkbox', `width:${v}px;height:${v}px`] },
      { id: 'switchScale', label: 'Toggle size', hint: 'On/off switches', type: 'range', min: 70, max: 150, step: 5, unit: '%', def: 100, rule: v => ['.switch', `zoom:${v / 100}`] },
      { id: 'focusRing', label: 'Keyboard focus ring', hint: 'Outline when moving around with Tab', type: 'range', min: 1, max: 5, step: 0.5, unit: 'px', def: 2, rule: v => [':focus-visible', `outline:${v}px solid var(--accent-bright) !important;outline-offset:2px`] },
      { id: 'pressDepth', label: 'Press feedback', hint: 'How much buttons shrink when pressed', type: 'range', min: 85, max: 100, step: 1, unit: '%', def: 96, rule: v => ['.btn:active, .icon-btn:active, .chip:active', `transform:scale(${v / 100})`] },
    ] },
    { id: 'icons', name: 'Icons', icon: 'sparkles', items: [
      { id: 'iconStroke', label: 'Line thickness', hint: 'Stroke width of outline icons', type: 'range', min: 1, max: 2.8, step: 0.1, unit: '', def: 1.75, rule: v => ['.ico svg [stroke], .ico svg[stroke] *, .nav-icon svg [stroke], .nav-icon svg[stroke] *', `stroke-width:${v}`] },
      { id: 'navIconSize', label: 'Menu icon size', hint: 'Icons in the sidebar & bottom bar', type: 'range', min: 14, max: 30, step: 1, unit: 'px', def: 18, rule: v => ['.nav-icon svg, .nav-icon .ico, .nav-icon img', `width:${v}px;height:${v}px`] },
      { id: 'glyphRadius', label: 'Icon tile roundness', hint: 'The small tiles behind deed & prayer icons', type: 'range', min: 0, max: 20, step: 1, unit: 'px', def: 10, rule: v => ['.deed-glyph, .nafl-ico, .prayer-ico', `border-radius:${v}px`] },
      { id: 'iconTint', label: 'Colour icons with accent', hint: 'Tint every icon tile in your accent colour', type: 'toggle', def: false, rule: () => ['.deed-glyph, .nafl-ico, .prayer-ico', 'color:var(--accent-bright)'] },
    ] },
    { id: 'nav', name: 'Menus', icon: 'today', items: [
      { id: 'sidebarWidth', label: 'Sidebar width', hint: 'Desktop side menu', type: 'range', min: 190, max: 340, step: 2, unit: 'px', def: 236, rule: v => ['.sidebar', `width:${v}px`] },
      { id: 'navItemHeight', label: 'Menu item height', hint: 'Height of each sidebar entry', type: 'range', min: 30, max: 54, step: 1, unit: 'px', def: 40, rule: v => ['.side-nav .nav-item, .sidebar-footer .nav-item', `min-height:${v}px;padding-top:0;padding-bottom:0`] },
      { id: 'navItemRadius', label: 'Menu item roundness', hint: 'Corner rounding of sidebar entries', type: 'range', min: 0, max: 22, step: 1, unit: 'px', def: 10, rule: v => ['.nav-item', `border-radius:${v}px`] },
      { id: 'navLabelSize', label: 'Menu text size', hint: 'Sidebar labels', type: 'range', min: 11, max: 17, step: 0.1, unit: 'px', def: 13.8, rule: v => ['.side-nav .nav-item, .sidebar-footer .nav-item', `font-size:calc(${v}px * var(--text-scale, 1))`] },
      { id: 'bnavLabelSize', label: 'Bottom bar text size', hint: 'Labels under the phone bottom-bar icons', type: 'range', min: 8, max: 13, step: 0.5, unit: 'px', def: 10.5, rule: v => ['.bnav-item', `font-size:calc(${v}px * var(--text-scale, 1))`] },
      { id: 'bnavLabelsOff', label: 'Hide bottom bar labels', hint: 'Icons only on the phone bottom bar', type: 'toggle', def: false, rule: () => ['.bnav-item > span:last-child', 'display:none'] },
      { id: 'menuRadius', label: 'Pop-up menu roundness', hint: 'Right-click / long-press menus & editors', type: 'range', min: 4, max: 26, step: 1, unit: 'px', def: 14, rule: v => ['.float-panel', `border-radius:${v}px`] },
    ] },
    { id: 'motion', name: 'Feel', icon: 'breath', items: [
      { id: 'hoverLift', label: 'Hover lift', hint: 'Cards rise slightly under the mouse (0 = none)', type: 'range', min: 0, max: 6, step: 0.5, unit: 'px', def: 0, rule: v => ['.card:hover, .deed-card:hover, .habit-card:hover, .nafl-card:hover, .stat-card:hover', `transform:translateY(-${v}px)`] },
      { id: 'tabGlide', label: 'Page switch distance', hint: 'How far a new tab slides in', type: 'range', min: 0, max: 24, step: 1, unit: 'px', def: 8, rule: v => [':root', `--ft-tab-glide:${v}px`] },
      { id: 'toastPos', label: 'Notifications at the top', hint: 'Show the small confirmation toasts at the top', type: 'toggle', def: false, rule: () => ['.toast', 'top:calc(16px + env(safe-area-inset-top, 0px));bottom:auto'] },
    ] },
    { id: 'sky', name: 'Sky', icon: 'hilal', items: [
      { id: 'orbitLabelSize', label: 'Orbit label size', hint: 'Prayer names around the 24h orbit', type: 'range', min: 7, max: 15, step: 0.5, unit: 'px', def: 9.8, rule: v => ['.celestial-dome-stage .orbit-lbl', `font-size:calc(${v}px * var(--text-scale, 1)) !important`] },
      { id: 'orbitRing', label: 'Orbit ring strength', hint: 'Visibility of the orbit track', type: 'range', min: 0, max: 100, step: 1, unit: '%', def: 100, rule: v => ['.orbital-svg > ellipse', `opacity:${v / 100}`] },
      { id: 'orbitTicks', label: 'Hide hour ticks', hint: 'Remove the 24 hour marks on the orbit', type: 'toggle', def: false, rule: () => ['.orbit-refine line', 'display:none'] },
      { id: 'orbitAxis', label: 'Hide DAY / NIGHT line', hint: 'Remove the horizon line & its labels', type: 'toggle', def: false, rule: () => ['.orbit-axis-lbl, .orbital-svg > line:not(.orbit-ray-beam)', 'display:none'] },
      { id: 'skyStars', label: 'Star brightness', hint: 'Stars in both sky previews', type: 'range', min: 0, max: 100, step: 1, unit: '%', def: 100, rule: v => ['.astrolabe-svg .sky-star', `fill-opacity:${v / 100}`] },
      { id: 'skyRadius', label: 'Sky card roundness', hint: 'Corners of the sky preview', type: 'range', min: 0, max: 30, step: 1, unit: 'px', def: 16, rule: v => ['.celestial-dome-stage', `border-radius:${v}px`] },
    ] },
    { id: 'habits', name: 'Habits', icon: 'habits', items: [
      { id: 'guardSize', label: 'Guardrail line size', hint: 'Sunnah / Action and Muʿāqabah lines', type: 'range', min: 10, max: 16, step: 0.5, unit: 'px', def: 12.2, rule: v => ['.hg-line', `font-size:calc(${v}px * var(--text-scale, 1))`] },
      { id: 'guardWeight', label: 'Guardrail label weight', hint: 'Boldness of the coloured label', type: 'range', min: 400, max: 800, step: 50, unit: '', def: 650, rule: v => ['.hg-tag', `font-weight:${v}`] },
      { id: 'guardTint', label: 'Guardrail text tint', hint: 'How much of the label colour the text after it picks up', type: 'range', min: 0, max: 100, step: 1, unit: '%', def: 26, rule: v => ['.hg-line:not(.is-match)', `color:color-mix(in srgb, var(--hg-col) ${v}%, var(--text-2))`] },
      { id: 'dotSize', label: '14-day dots size', hint: 'The little history dots on habit cards', type: 'range', min: 4, max: 18, step: 1, unit: 'px', def: 8, rule: v => ['.mini-dot', `height:${v}px`] },
    ] },
  ];

  function fineTuneItems() {
    const out = [];
    for (const g of FINE_TUNE_GROUPS) for (const it of g.items) out.push(Object.assign({ group: g.id }, it));
    return out;
  }

  function fmtFineVal(it, v) {
    if (it.type === 'toggle') return v ? 'On' : 'Off';
    const dec = String(it.step).includes('.') ? String(it.step).split('.')[1].length : 0;
    return `${Number(v).toFixed(dec)}${it.unit}`;
  }

  function renderFineDetailsStudio(settings, ctx) {
    const A = window.MizanArt;
    const ft = settings.fineTune || {};
    const activeGroup = (ctx && ctx.fineGroup) || 'text';
    const changedIn = (g) => g.items.filter(it => ft[it.id] !== undefined).length;
    const totalChanged = Object.keys(ft).filter(k => fineTuneItems().some(it => it.id === k)).length;
    const row = (it) => {
      const isSet = ft[it.id] !== undefined;
      const v = isSet ? ft[it.id] : it.def;
      const ctrl = it.type === 'toggle'
        ? `<button class="switch sm" role="switch" aria-checked="${v ? 'true' : 'false'}" data-action="fine-toggle" data-ft="${it.id}" aria-label="${esc(it.label)}"></button>`
        : `<input type="range" class="ft-range" data-ft-range="${it.id}" min="${it.min}" max="${it.max}" step="${it.step}" value="${v}" aria-label="${esc(it.label)}" />
           <output class="ft-val tabular" data-ft-out="${it.id}">${esc(fmtFineVal(it, v))}</output>`;
      return `
        <div class="ft-row setting-search-item ${isSet ? 'is-set' : ''}" data-ft-row="${it.id}" data-stags="fine detail ${esc(it.label.toLowerCase())} ${esc(it.hint.toLowerCase())} ${it.group}">
          <div class="ft-info"><strong>${esc(it.label)}</strong><span>${esc(it.hint)}</span></div>
          <div class="ft-ctrl">${ctrl}</div>
          <button type="button" class="ft-reset" data-action="fine-reset" data-ft="${it.id}" title="Back to default (${esc(fmtFineVal(it, it.def))})" aria-label="Reset ${esc(it.label)}" ${isSet ? '' : 'disabled'}>↺</button>
        </div>`;
    };
    return `
      <section class="settings-group ft-studio" data-scat="details">
        <h3>${A.icon('sliders')} Fine Details Studio</h3>
        <p class="ft-intro">Every small visual detail in one place. Changes apply instantly; ↺ returns a control to the app's default.
          ${totalChanged ? `<button type="button" class="btn ghost xs" data-action="fine-reset-all">Reset all ${totalChanged}</button>` : ''}</p>
        <div class="ft-group-tabs" role="tablist" aria-label="Detail groups">
          ${FINE_TUNE_GROUPS.map(g => {
            const n = changedIn(g);
            return `<button type="button" role="tab" class="ft-group-tab ${g.id === activeGroup ? 'is-active' : ''}" data-action="fine-group" data-group="${g.id}" aria-selected="${g.id === activeGroup ? 'true' : 'false'}">
              ${A.icon(g.icon, 'sm')}<span>${g.name}</span>${n ? `<span class="ft-dot tabular">${n}</span>` : ''}</button>`;
          }).join('')}
        </div>
        ${FINE_TUNE_GROUPS.map(g => `
          <div class="ft-panel ${g.id === activeGroup ? 'is-active' : ''}" data-ft-panel="${g.id}" role="tabpanel">
            <div class="ft-panel-head"><span>${g.name}</span>${changedIn(g) ? `<button type="button" class="btn ghost xs" data-action="fine-reset-group" data-group="${g.id}">Reset ${g.name.toLowerCase()}</button>` : ''}</div>
            ${g.items.map(it => row(Object.assign({ group: g.id }, it))).join('')}
            ${g.id === 'nav' ? `
              <div class="ft-row setting-search-item" data-stags="undo redo buttons history mobile phone">
                <div class="ft-info"><strong>Undo / Redo buttons</strong><span>Floating ↶ ↷ buttons · phones only, everywhere, or hidden</span></div>
                <div class="ft-ctrl">
                  <div class="seg-tabs" data-seg-key="history-btns">
                    ${[['auto', 'Phones'], ['always', 'Always'], ['off', 'Off']].map(([v, l]) => `<button class="seg-btn ${(settings.historyButtons || 'auto') === v ? 'active' : ''}" data-action="set-history-btns" data-val="${v}">${l}</button>`).join('')}
                  </div>
                </div>
                <span class="ft-reset-spacer"></span>
              </div>` : ''}
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderGuardrailColorControls(settingKey, curColor, disabled) {
    const rawCol = String(curColor || '').trim();
    const isMatch = rawCol === 'match';
    const cleanCol = isMatch ? '' : rawCol;
    const isRepl = settingKey === 'habitReplacementColor';
    const swatches = isRepl
      ? [
          ['#1FA371', 'Madīnah Emerald'],
          ['#2898FF', 'Samarkand Cobalt'],
          ['#D8A648', 'Burnished Gold'],
          ['#9D6BFF', 'Sakīnah Violet'],
        ]
      : [
          ['#E06D53', 'Alhambra Clay'],
          ['#D99B38', 'Qayrawan Amber'],
          ['#E11D48', 'Garnet Crimson'],
          ['#9D6BFF', 'Sakīnah Violet'],
        ];
    const fallbackHex = isRepl ? '#1FA371' : '#E06D53';
    const disAttr = disabled ? 'disabled' : '';
    return `
      <div class="guardrail-color-controls ${disabled ? 'is-disabled' : ''}">
        ${swatches.map(([hex, name]) => `
          <button type="button" class="guardrail-swatch-dot ${cleanCol.toLowerCase() === hex.toLowerCase() ? 'active' : ''}"
            style="--sw:${hex};" data-action="set-guardrail-color" data-key="${settingKey}" data-hex="${hex}"
            title="Set label color: ${name}" aria-label="Set color ${name}" ${disAttr}></button>
        `).join('')}
        <input type="color" class="guardrail-color-input" data-guardrail-color="${settingKey}"
          value="${esc(cleanCol || fallbackHex)}" title="Pick custom label color" aria-label="Custom label color" ${disAttr} />
        <button type="button" class="btn ghost xs guardrail-color-match ${isMatch ? 'active' : ''}" data-action="set-guardrail-color"
          data-key="${settingKey}" data-hex="match" title="Use the same colour as the rest of the text" ${disabled ? 'disabled' : ''}>${isMatch ? '✓ ' : ''}Match text</button>
        <button type="button" class="btn ghost xs guardrail-color-reset" data-action="set-guardrail-color"
          data-key="${settingKey}" data-hex="" title="Reset to default theme color" ${disabled ? 'disabled' : ''}
          ${(!cleanCol && !isMatch) ? 'style="opacity:0.45;"' : ''}>Reset</button>
      </div>
    `;
  }

  // =========================================================================
  // VIEW 1: TODAY (Modular Section Builders shared with Custom Tabs!)
  // =========================================================================
  function buildTodayParts(ctx, forceShowAll) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayInfo = I.getActiveTodayInfo(settings);
    const todayStr = todayInfo.activeToday;
    const dateStr = ctx.selectedDate || todayStr;
    const isToday = dateStr === todayStr;
    const dt = I.parseDateStr(dateStr);
    const dow = dt.getDay();
    const isFriday = dow === 5;

    const times = I.getACJUTimes(dateStr, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
    const iqamah = I.getIqamahTimes(times, settings);
    const masjidInfo = getActiveMasjidInfo(settings);
    const liveTimes = isToday ? (todayInfo.civilTimes || times) : times;
    const nextInfo = isToday ? I.getNextPrayerInfo(liveTimes, new Date()) : null;
    const hijri = I.getHijriDate(dateStr, settings.hijriOffset);
    const fastInfo = I.getFastingInfo(dateStr, hijri);
    const badges = I.getIslamicDayBadges(dateStr, hijri);
    const score = computeDayScore(dateStr);
    const wisdom = A.getDailyWisdom(dateStr, ctx.wisdomShift || 0);

    const fardLogs = {};
    let fardDone = 0;
    for (const p of I.FARD_PRAYERS) {
      const f = S.getFard(dateStr, p.id);
      fardLogs[p.id] = f;
      if (f && (f.status === 'jamaah' || f.status === 'ontime' || f.status === 'late' || f.status === 'excused')) fardDone++;
    }

    let muakkadahDoneRakahs = 0;
    let totalMuakkadahRakahs = 0;
    let allRawatibDoneRakahs = 0;
    let totalAllRawatibRakahs = 0;
    for (const r of I.SHAFI_RAWATIB) {
      totalAllRawatibRakahs += r.rakahs;
      if (r.emphasis === 'muakkadah') totalMuakkadahRakahs += r.rakahs;
      const sl = S.getSunnah(dateStr, r.id);
      if (sl && sl.done) {
        allRawatibDoneRakahs += r.rakahs;
        if (r.emphasis === 'muakkadah') muakkadahDoneRakahs += r.rakahs;
      }
    }
    const rawatibMode = settings.rawatibMode || 'all';
    const heroRingSubText = rawatibMode === 'compact'
      ? `${fardDone}/5 Farḍ`
      : rawatibMode === 'muakkadah'
      ? `${fardDone}/5 Farḍ · ${muakkadahDoneRakahs}/${totalMuakkadahRakahs} Sunnah`
      : `${fardDone}/5 Farḍ · ${allRawatibDoneRakahs}/${totalAllRawatibRakahs} Sunnah`;

    const rad = 19;
    const circ = 2 * Math.PI * rad;
    const offset = circ * (1 - score.ratio);

    const heroTimesSize = ['compact', 'balanced', 'large'].includes(settings.heroPrayerTimesSize)
      ? settings.heroPrayerTimesSize
      : 'balanced';
    let acjuSlotsHtml = '';
    if (times) {
      const slotDefs = [
        { id: 'fajr', name: 'Fajr', min: times.fajr, iq: iqamah ? iqamah.fajr : null, ico: 'prayer_fajr' },
        { id: 'sunrise', name: 'Sunrise', min: times.sunrise, iq: null, ico: 'prayer_sunrise' },
        { id: 'dhuhr', name: isFriday ? 'Jumuʿah' : 'Ẓuhr', min: times.dhuhr, iq: iqamah ? iqamah.dhuhr : null, ico: isFriday ? 'prayer_jumuah' : 'prayer_dhuhr' },
        { id: 'asr', name: 'ʿAṣr', min: times.asr, iq: iqamah ? iqamah.asr : null, ico: 'prayer_asr' },
        { id: 'maghrib', name: 'Maghrib', min: times.maghrib, iq: iqamah ? iqamah.maghrib : null, ico: 'prayer_maghrib' },
        { id: 'isha', name: 'ʿIshāʾ', min: times.isha, iq: iqamah ? iqamah.isha : null, ico: 'prayer_isha' },
      ];
      acjuSlotsHtml = `
        <div class="acju-grid times-size-${heroTimesSize}">
          ${slotDefs.map(s => {
            const isNext = isToday && nextInfo && nextInfo.next.id === s.id && !nextInfo.next.tomorrow;
            const log = fardLogs[s.id];
            const st = log ? log.status : '';
            const slotStatusCls = st === 'jamaah' ? 'is-jamaah' : st === 'ontime' ? 'is-alone' : st === 'late' ? 'is-late' : '';
            return `
              <div class="acju-slot ${isNext ? 'is-next' : ''} ${slotStatusCls}">
                <div class="acju-slot-ico">${A.icon(s.ico)}</div>
                <span class="acju-slot-name">${esc(s.name)}</span>
                <span class="acju-slot-time">${I.formatMinutes(s.min, settings.use24h)}</span>
                ${s.iq != null ? `<span class="acju-slot-iq">Iq. ${I.formatMinutes(s.iq, settings.use24h)}</span>` : `<span class="acju-slot-iq acju-slot-iq-sub">Shurūq</span>`}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const showHeroCard = forceShowAll || settings.showHeroCard !== false;
    const showFardSection = forceShowAll || settings.showFardSection !== false;
    const showDeedsSection = forceShowAll || settings.showDeedsSection !== false;
    const showStakesBanner = forceShowAll || settings.showStakesBanner !== false;
    const showJumuahSection = forceShowAll || settings.showJumuahSection !== false;
    const showGreeting = settings.showGreeting !== false;
    const showMoonOrb = settings.showMoonOrb !== false;
    const showLocationRow = settings.showLocationRow !== false;
    const showProgressRing = settings.showProgressRing !== false;
    const showAstrolabe = settings.showAstrolabe !== false;
    const showCountdownBar = settings.showCountdownBar !== false;
    const showSunnahTimes = settings.showSunnahTimes !== false;
    const showPrayerStrip = settings.showPrayerStrip !== false;
    const showIslamicBadges = settings.showIslamicBadges !== false;
    const showWisdomBar = forceShowAll || settings.showWisdomBar !== false;
    const showNafl = forceShowAll || Boolean(settings.showNaflSection);
    const showTasks = forceShowAll || settings.showTasksSection !== false;

    const heroDetailDefs = [
      ['showGreeting', 'Greeting'],
      ['showMoonOrb', 'Moon Orb'],
      ['showLocationRow', 'Zone & Masjid'],
      ['showProgressRing', 'Progress Ring'],
      ['showAstrolabe', 'Celestial Arc'],
      ['showCelestialShine', 'Sky Shine'],
      ['heroShine', 'Hero Shine'],
      ['showCountdownBar', 'Next Countdown'],
      ['showSunnahTimes', 'Saḥar · Ḍuḥā · Last ⅓'],
      ['showPrayerStrip', '6-Slot Times Strip'],
      ['showIslamicBadges', 'Day Badges'],
      ['showStakesBanner', 'Stakes Banner'],
      ['showJumuahSection', 'Jumuʿah Sunnahs'],
      ['showArabic', 'Arabic Script'],
    ];

    const sectionMeta = {
      hero: { label: 'Hero & Prayer Times Card', toggleKey: 'showHeroCard' },
      wisdom: { label: 'Daily Wisdom & Sakīnah Bar', toggleKey: 'showWisdomBar' },
      prayers: { label: 'Obligatory Farḍ & Rawātib Tracker', toggleKey: 'showFardSection' },
      nafl: { label: 'Independent Nafl Prayers', toggleKey: 'showNaflSection' },
      deeds: { label: 'Daily Deeds & Adhkār', toggleKey: 'showDeedsSection' },
      tasks: { label: 'Tasks & Life Schedule', toggleKey: 'showTasksSection' },
    };
    const secOrder = settings.todaySectionOrder || ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks'];
    const fb = Object.assign({
      style: 'buttons', showAlone: true, showJamaah: true, showLate: false, showMissed: false, showExcused: false, showLog: true,
    }, settings.fardButtons || {});
    const deedStyle = settings.deedCardStyle || 'classic';
    const activeLayoutPreset = settings.layoutPreset || 'sanctuary';

    const quickPresetChips = [
      { id: 'sanctuary', label: 'Sanctuary' },
      { id: 'daily-deeds', label: 'Daily Deeds' },
      { id: 'bento-studio', label: 'Bento' },
      { id: 'editorial-journal', label: 'Editorial' },
      { id: 'monastic-zen', label: 'Zen' },
      { id: 'masjid-hub', label: 'Masjid' },
    ];

    const todayCustomizeHtml = ctx.todayCustomizeOpen ? `
      <div class="today-customize-drawer" id="todayCustomizeDrawer">
        <div class="today-cust-head">
          <div>
            <strong>Customize Today Layouts, Cards &amp; Order</strong>
            <span>Switch Prayer &amp; Deed card UIs, apply full Layout Presets, or reorder cards safely</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <div class="seg-tabs">
              <button class="seg-btn" data-action="apply-today-preset" data-preset="minimal">Minimal</button>
              <button class="seg-btn" data-action="apply-today-preset" data-preset="balanced">Balanced</button>
              <button class="seg-btn" data-action="apply-today-preset" data-preset="full">Full</button>
            </div>
            <button class="btn soft xs" data-action="open-custom-tab-modal" title="Create your own modular widget tab">${A.icon('plus', 'sm')} Custom Tab</button>
            <button class="icon-btn sm" data-action="toggle-today-customize" title="Close customizer">${A.icon('close', 'sm')}</button>
          </div>
        </div>

        <div class="today-order-box" style="margin-top:0;padding-top:0;border-top:none;">
          <span class="cust-sub-lbl" style="display:block;margin-bottom:8px;">One-Tap Layout Presets</span>
          <div class="chip-wrap" style="margin:0 0 12px;">
            ${quickPresetChips.map(lp => `
              <button class="chip ${activeLayoutPreset === lp.id ? 'active' : ''}" data-action="apply-layout-preset" data-preset="${lp.id}">
                ${activeLayoutPreset === lp.id ? '✓ ' : ''}${esc(lp.label)}
              </button>
            `).join('')}
          </div>

          <div class="today-ui-pickers">
            <div class="today-ui-picker-row">
              <span class="cust-sub-lbl">Prayer Checker UI</span>
              <div class="seg-tabs">
                <button class="seg-btn ${fb.style === 'buttons' || !['wing', 'compact-bar', 'cards-grid'].includes(fb.style) ? 'active' : ''}" data-action="set-fard-style" data-val="buttons">Classic</button>
                <button class="seg-btn ${fb.style === 'wing' ? 'active' : ''}" data-action="set-fard-style" data-val="wing">Wing</button>
                <button class="seg-btn ${fb.style === 'compact-bar' ? 'active' : ''}" data-action="set-fard-style" data-val="compact-bar">Compact</button>
                <button class="seg-btn ${fb.style === 'cards-grid' ? 'active' : ''}" data-action="set-fard-style" data-val="cards-grid">Bento</button>
              </div>
            </div>
            <div class="today-ui-picker-row">
              <span class="cust-sub-lbl">Deeds UI</span>
              <div class="seg-tabs">
                <button class="seg-btn ${deedStyle === 'classic' || !['daily-deeds', 'bento', 'minimal-list'].includes(deedStyle) ? 'active' : ''}" data-action="set-deed-style" data-val="classic">Classic</button>
                <button class="seg-btn ${deedStyle === 'daily-deeds' ? 'active' : ''}" data-action="set-deed-style" data-val="daily-deeds">Wing</button>
                <button class="seg-btn ${deedStyle === 'bento' ? 'active' : ''}" data-action="set-deed-style" data-val="bento">Bento</button>
                <button class="seg-btn ${deedStyle === 'minimal-list' ? 'active' : ''}" data-action="set-deed-style" data-val="minimal-list">Minimal</button>
              </div>
            </div>
            <div class="today-ui-picker-row">
              <span class="cust-sub-lbl">Sky Preview</span>
              <div class="seg-tabs">
                <button class="seg-btn ${(settings.skyPreviewMode || 'arc') !== 'orbital' ? 'active' : ''}" data-action="set-sky-mode" data-mode="arc">Horizon Arc</button>
                <button class="seg-btn ${settings.skyPreviewMode === 'orbital' ? 'active' : ''}" data-action="set-sky-mode" data-mode="orbital">24h Earth Orbit</button>
              </div>
            </div>
            <div class="today-ui-picker-row">
              <span class="cust-sub-lbl">Prayer Times Strip</span>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                <button class="switch sm" role="switch" aria-checked="${showPrayerStrip ? 'true' : 'false'}" data-action="toggle-setting" data-key="showPrayerStrip" title="Show or hide 6-slot prayer times strip"></button>
                <div class="seg-tabs">
                  <button class="seg-btn ${heroTimesSize === 'compact' ? 'active' : ''}" data-action="set-hero-times-size" data-val="compact">Compact</button>
                  <button class="seg-btn ${heroTimesSize === 'balanced' ? 'active' : ''}" data-action="set-hero-times-size" data-val="balanced">Balanced</button>
                  <button class="seg-btn ${heroTimesSize === 'large' ? 'active' : ''}" data-action="set-hero-times-size" data-val="large">Large</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="today-order-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <span class="cust-sub-lbl">Main Page Cards (Toggle ON/OFF &amp; Reorder ↑ / ↓)</span>
            <button class="btn ghost xs" data-action="reset-today-order">Reset Order</button>
          </div>
          <div class="today-order-list">
            ${secOrder.map((sid, idx) => {
              const sm = sectionMeta[sid] || { label: sid, toggleKey: '' };
              const isOn = sm.toggleKey === 'showNaflSection' ? Boolean(settings[sm.toggleKey]) : (settings[sm.toggleKey] !== false);
              return `
                <div class="today-order-row ${isOn ? '' : 'is-off'}" data-sec-row="${sid}">
                  <span class="clean-order-idx tabular">${formatOrd(idx)}</span>
                  <span class="today-order-lbl">${esc(sm.label)}</span>
                  <button class="switch sm" role="switch" aria-checked="${isOn ? 'true' : 'false'}" data-action="toggle-setting" data-key="${sm.toggleKey}" title="Show or hide ${esc(sm.label)}"></button>
                  <div class="reorder-btns">
                    <button class="icon-btn bordered sm" data-action="move-today-section" data-sec="${sid}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                    <button class="icon-btn bordered sm" data-action="move-today-section" data-sec="${sid}" data-dir="1" ${idx === secOrder.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="today-order-box">
          <span class="cust-sub-lbl" style="display:block;margin-bottom:8px;">Hero &amp; Detail Elements</span>
          <div class="chip-wrap" style="margin:0;">
            ${heroDetailDefs.map(([key, lbl]) => {
              const on = settings[key] !== false;
              return `
                <button class="chip ${on ? 'active' : ''}" data-action="toggle-setting" data-key="${key}">
                  ${on ? '✓ ' : ''}${lbl}
                </button>
              `;
            }).join('')}
            <button class="chip ${settings.showPrayerSubtasks !== false ? 'active' : ''}" data-action="toggle-setting" data-key="showPrayerSubtasks">
              ${settings.showPrayerSubtasks !== false ? '✓ ' : ''}Farḍ Subtasks
            </button>
          </div>
        </div>
      </div>
    ` : '';

    // First-Run Friend-Ready Quick Setup Welcome Card
    const hasLoggedActivity = S.getAllRecords().some(r => !r.deleted && (r.type === 'fard' || r.type === 'deed_log'));
    const showWelcomeCard = !forceShowAll && !settings.welcomeDismissed && !hasLoggedActivity;
    const welcomeThemePicks = [
      { id: 'crimson-minimal', label: 'Crimson' },
      { id: 'liquid-glass', label: 'Liquid Glass' },
      { id: 'frutiger-aero', label: 'Frutiger Aero' },
      { id: 'qayrawan-amber', label: 'Qayrawan Amber' },
      { id: 'sage-courtyard', label: 'Sage Courtyard' },
    ];
    const welcomeLayoutPicks = [
      { id: 'sanctuary', label: 'Sanctuary' },
      { id: 'daily-deeds', label: 'Daily Deeds' },
      { id: 'bento-studio', label: 'Bento Studio' },
    ];
    const welcomeCardHtml = showWelcomeCard ? `
      <section class="card welcome-setup-card" id="welcomeSetupCard">
        <div class="welcome-setup-head">
          <div>
            <div class="welcome-kicker">${A.icon('sparkles', 'sm')} Welcome Home</div>
            <h2 class="welcome-title">As-Salāmu ʿAlaykum — Welcome to Mīzān <span class="deed-ar" data-arabic>مِيزَان</span></h2>
            <p class="welcome-sub">Your quiet, offline daily sanctuary for Ṣalāh, Adhkār, and habits. Everything is customizable whenever you like.</p>
          </div>
          <button class="icon-btn sm" data-action="dismiss-welcome" title="Dismiss welcome card" aria-label="Dismiss welcome card">${A.icon('close', 'sm')}</button>
        </div>

        <div class="welcome-setup-grid">
          <div class="welcome-step">
            <span class="welcome-step-lbl">1 · Location</span>
            <div class="seg-tabs">
              <button class="seg-btn ${settings.locationMode !== 'world' ? 'active' : ''}" data-action="set-location-mode" data-mode="sri-lanka">Sri Lanka (ACJU)</button>
              <button class="seg-btn ${settings.locationMode === 'world' ? 'active' : ''}" data-action="set-location-mode" data-mode="world">Worldwide</button>
            </div>
          </div>

          <div class="welcome-step">
            <span class="welcome-step-lbl">2 · Look &amp; Feel</span>
            <div class="chip-wrap" style="margin:0;">
              ${welcomeThemePicks.map(tp => {
                const isAct = tp.id === 'liquid-glass' ? settings.surface === 'liquid-glass' : settings.themePreset === tp.id;
                return `<button class="chip ${isAct ? 'active' : ''}" data-action="apply-preset" data-preset="${tp.id}">${isAct ? '✓ ' : ''}${esc(tp.label)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="welcome-step">
            <span class="welcome-step-lbl">3 · Layout</span>
            <div class="chip-wrap" style="margin:0;">
              ${welcomeLayoutPicks.map(lp => `
                <button class="chip ${activeLayoutPreset === lp.id ? 'active' : ''}" data-action="apply-layout-preset" data-preset="${lp.id}">
                  ${activeLayoutPreset === lp.id ? '✓ ' : ''}${esc(lp.label)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="welcome-step">
            <span class="welcome-step-lbl">4 · Experience</span>
            <div class="seg-tabs">
              <button class="seg-btn ${!settings.simpleMode ? 'active' : ''}" data-action="welcome-set" data-key="simpleMode" data-value="false" title="Every tab, widget and customisation">Full Studio</button>
              <button class="seg-btn ${settings.simpleMode ? 'active' : ''}" data-action="welcome-set" data-key="simpleMode" data-value="true" title="Just Ṣalāh, deeds and progress">Simple</button>
            </div>
          </div>

          <div class="welcome-step">
            <span class="welcome-step-lbl">5 · Points &amp; Stakes</span>
            <div class="seg-tabs">
              <button class="seg-btn ${settings.enableStakes === false ? 'active' : ''}" data-action="welcome-set" data-key="enableStakes" data-value="false" title="Track deeds quietly, no points">Quiet</button>
              <button class="seg-btn ${settings.enableStakes !== false ? 'active' : ''}" data-action="welcome-set" data-key="enableStakes" data-value="true" title="Earn Mīzān points, rewards &amp; self-set penalties">Points On</button>
            </div>
          </div>
        </div>

        <div class="welcome-setup-foot">
          <span style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);">No rush — adjust anything anytime in Settings, or press <kbd class="settings-kbd">?</kbd> for shortcuts.</span>
          <button class="btn primary sm" data-action="dismiss-welcome">Enter Your Sanctuary →</button>
        </div>
      </section>
    ` : '';

    const miniBarHtml = `
      <div class="today-mini-bar">
        <div class="today-mini-left">
          <button class="date-main" data-action="pick-date" title="Jump to any date">
            <span class="today-mini-date">${esc(formatGregorian(dateStr, settings))}</span>
          </button>
          <span class="today-mini-hijri">${esc(hijri.short)}</span>
        </div>
        <div class="today-mini-right">
          <div class="date-arrows">
            <button class="icon-btn bordered sm" data-action="shift-date" data-delta="-1" aria-label="Previous day">${A.icon('chevLeft', 'sm')}</button>
            ${!isToday ? `<button class="btn soft xs" data-action="jump-today">Today</button>` : ''}
            <button class="icon-btn bordered sm" data-action="shift-date" data-delta="1" aria-label="Next day">${A.icon('chevRight', 'sm')}</button>
          </div>
          <button class="btn ${ctx.todayCustomizeOpen ? 'primary' : 'btn-pill-glass'} xs" data-action="toggle-today-customize" title="Show, hide or reorder Today cards">
            ${A.icon('sliders', 'sm')} Customize
          </button>
        </div>
      </div>
    `;

    const rawGreeting = getGreeting(isToday, settings.userName);
    const greetParts = rawGreeting.split(' · ');
    const greetHtml = greetParts.length >= 2
      ? `<span>${esc(greetParts[0])}</span><span class="greet-sep">·</span><span class="greet-watch">${esc(greetParts.slice(1).join(' · '))}</span>`
      : `<span>${esc(rawGreeting)}</span>`;

    const heroHtml = showHeroCard ? `
      <section class="sanctuary-hero ${fardDone === 5 ? 'all-fard-complete' : ''}">
        <svg class="hero-ornament" viewBox="0 0 100 100" aria-hidden="true">
          <g transform="translate(50 50)" fill="none" stroke="currentColor" stroke-width="1.2">
            <rect x="-32" y="-32" width="64" height="64"/>
            <rect x="-32" y="-32" width="64" height="64" transform="rotate(45)"/>
            <circle r="18"/>
            <circle r="38" stroke-dasharray="2 4"/>
          </g>
        </svg>

        <div class="hero-top">
          <div class="hero-left">
            <div class="hero-title-cluster">
              ${showMoonOrb ? `
                <button class="hero-moon-btn" data-action="show-moon-info" data-hijri-day="${hijri.day}" title="Tap for lunar phase details">
                  ${A.renderMoonPhaseSVG(hijri.day, 42)}
                </button>
              ` : ''}
              <div class="hero-head-text">
                ${showGreeting ? `<div class="hero-greeting">${greetHtml}</div>` : ''}
                <button class="date-main" data-action="pick-date" title="Jump to any date">
                  <span class="date-greg">${esc(formatGregorian(dateStr, settings))}</span>
                </button>
              </div>
            </div>
            <div class="hero-sub-meta">
              <div class="date-hijri-row">
                <span class="date-hijri-en">${esc(hijri.formatted)}${isToday && todayInfo.isMaghribEve ? ' · New Islamic Day' : ''}</span>
                <span class="hijri-ar-tag" data-arabic>${esc(hijri.formattedArabic)}</span>
              </div>
              ${showLocationRow && (times || (masjidInfo && masjidInfo.name)) ? `
                <div class="hero-loc-row">
                  ${times ? `<span class="zone-tag">${A.icon('pin', 'sm')} ${esc(times.district.name)} · ${esc(times.district.zone)}</span>` : ''}
                  ${masjidInfo && masjidInfo.name ? `<span class="zone-tag masjid-tag">${A.icon('deed_masjid', 'sm')} ${esc(masjidInfo.name)}</span>` : ''}
                </div>
              ` : ''}
            </div>
          </div>

          <div class="hero-right">
            <div class="hero-controls-row">
              ${!forceShowAll ? `
                <button class="btn ${ctx.todayCustomizeOpen ? 'primary' : 'btn-pill-glass'} xs" data-action="toggle-today-customize" title="Show, hide or reorder any Today widget">
                  ${A.icon('sliders', 'sm')} Customize
                </button>
              ` : ''}
              <div class="date-arrows">
                <button class="icon-btn bordered" data-action="shift-date" data-delta="-1" aria-label="Previous day">${A.icon('chevLeft', 'sm')}</button>
                ${!isToday ? `<button class="btn soft sm" data-action="jump-today">Today</button>` : ''}
                <button class="icon-btn bordered" data-action="shift-date" data-delta="1" aria-label="Next day">${A.icon('chevRight', 'sm')}</button>
              </div>
            </div>
            ${showProgressRing ? `
              <div class="ring-wrap">
                <div class="ring-meta tabular">
                  <strong>${score.pct}%</strong>
                  <span>${heroRingSubText}</span>
                </div>
                <svg class="progress-ring" viewBox="0 0 46 46" aria-label="Daily progress ${score.pct}%">
                  <circle class="ring-bg" cx="23" cy="23" r="${rad}" />
                  <circle class="ring-fg" cx="23" cy="23" r="${rad}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" />
                </svg>
              </div>
            ` : ''}
          </div>
        </div>

        ${times && showAstrolabe ? A.renderAstrolabeArc(times, nextInfo, isToday, settings.use24h, isFriday, fardLogs, settings.skyPreviewMode || 'arc', settings.showCelestialShine !== false) : ''}

        ${times && (showCountdownBar || showSunnahTimes) ? `
          <div class="hero-countdown-bar">
            ${showCountdownBar ? `
              <div class="next-prayer-info">
                ${isToday && nextInfo ? `
                  <span class="next-label">Next</span>
                  <span class="next-name">${esc(nextInfo.next.name)}</span>
                  <span class="next-countdown" id="liveCountdown">in ${esc(nextInfo.countdown)}</span>
                ` : `
                  <span class="next-label">ACJU Timetable</span>
                  <span class="next-name">${esc(times.district.name)} (${esc(times.district.zone)})</span>
                `}
              </div>
            ` : '<div></div>'}
            ${showSunnahTimes ? `
              <div class="acju-meta-pills tabular">
                <span>Saḥar ${I.formatMinutes(times.saharEnd, settings.use24h)}</span>
                <span>·</span>
                <span>Ḍuḥā ${I.formatMinutes(times.duhaStart, settings.use24h)}</span>
                <span>·</span>
                <span>Last ⅓ ${I.formatMinutes(times.lastThirdStart, settings.use24h)}</span>
                ${settings.highRiseTier !== '0' ? `<span>· Elev ±${settings.highRiseTier}m</span>` : ''}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${times && showPrayerStrip ? acjuSlotsHtml : ''}
      </section>
    ` : '';

    // Pending Stakes Banner
    let stakesBannerHtml = '';
    if (settings.enableStakes !== false && showStakesBanner) {
      const pendingRewards = S.getStakeEvents('reward', 'pending');
      const pendingPenalties = S.getStakeEvents('penalty', 'pending');
      if (pendingRewards.length || pendingPenalties.length) {
        stakesBannerHtml = `
          <div class="stakes-banner ${pendingPenalties.length ? 'has-penalty' : 'has-reward'}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              ${renderEditableSecTitle('today_stakes', 'Active Rewards & Accountability', 'scale')}
              <button class="btn ghost xs" data-tab="deeds">Manage Stakes</button>
            </div>
            ${pendingRewards.slice(0, 3).map(ev => `
              <div class="stake-row is-reward">
                <div style="min-width:0;">
                  <div style="font-size:calc(12.6px * var(--text-scale, 1));font-weight:600;color:var(--brass);">Reward Unlocked · ${esc(ev.sourceTitle)}</div>
                  <div style="font-size:calc(12.2px * var(--text-scale, 1));color:var(--text);">${esc(ev.text)}</div>
                </div>
                <button class="btn brass xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="completed" style="flex-shrink:0;">Claim ✓</button>
              </div>
            `).join('')}
            ${pendingPenalties.slice(0, 3).map(ev => `
              <div class="stake-row is-penalty">
                <div style="min-width:0;">
                  <div style="font-size:calc(12.6px * var(--text-scale, 1));font-weight:600;color:var(--warn);">Accountability (Muʿāqabah) · ${esc(ev.sourceTitle)}</div>
                  <div style="font-size:calc(12.2px * var(--text-scale, 1));color:var(--text);">${esc(ev.text)}</div>
                </div>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                  <button class="btn soft xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="completed">Fulfilled ✓</button>
                  <button class="btn ghost xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="dismissed" title="Dismiss">×</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }
    }

    const allBadges = badges.slice();
    if (fardDone === 5) {
      allBadges.unshift({ id: 'fard5', label: 'All 5 Farḍ Completed — Alḥamdulillāh', ok: true });
    }

    // 5 Farḍ Prayers + Shāfiʿī Rawātib (4 Distinct UI Styles: buttons | wing | compact-bar | cards-grid)
    const prayerMetaList = I.FARD_PRAYERS.map(p => {
      const log = fardLogs[p.id];
      const status = log ? log.status : '';
      const dispName = (isFriday && p.fridayName) ? p.fridayName : p.name;
      const dispAr = (isFriday && p.fridayArabic) ? p.fridayArabic : p.arabic;
      const rakahs = (isFriday && p.fridayRakahs) ? p.fridayRakahs : p.rakahs;
      const timeMin = times ? times[p.id] : null;
      const iqMin = iqamah ? iqamah[p.id] : null;
      const timeTxt = timeMin != null ? I.formatMinutes(timeMin, settings.use24h) : '';
      const iqTxt = iqMin != null ? I.formatMinutes(iqMin, settings.use24h) : '';
      const glyphKey = (isFriday && p.id === 'dhuhr') ? 'prayer_jumuah' : `prayer_${p.id}`;
      const isCurWindow = isToday && nextInfo && nextInfo.current && nextInfo.current.id === p.id;

      const isAlone = status === 'ontime';
      const isJamaah = status === 'jamaah';
      const isLate = status === 'late';
      const isMissed = status === 'missed';
      const isExcused = status === 'excused';
      const isOther = isLate || isMissed || isExcused;
      const statusDef = I.PRAYER_STATUSES.find(x => x.id === status);
      const logBtnIcon = isOther && statusDef ? A.icon(statusDef.icon, 'sm') : A.icon('more', 'sm');
      const logBtnLabel = isOther && statusDef ? statusDef.short : 'Log';

      const rawatibList = settings.rawatibMode !== 'compact'
        ? I.SHAFI_RAWATIB.filter(r => r.prayer === p.id && (settings.rawatibMode === 'all' || r.emphasis === 'muakkadah'))
        : [];
      const rawatibHtml = rawatibList.length ? `
        <div class="rawatib-row">
          ${rawatibList.map(r => {
            const sl = S.getSunnah(dateStr, r.id);
            const done = Boolean(sl && sl.done);
            return `
              <button class="sunnah-pill ${r.emphasis} ${done ? 'done' : ''}"
                data-action="toggle-sunnah" data-key="${r.id}" data-rakahs="${r.rakahs}"
                title="${esc(r.label)} (${r.emphasis === 'muakkadah' ? 'Shāfiʿī Muʾakkadah' : 'Ghayr Muʾakkadah'})">
                ${done ? A.icon('check', 'sm') : '<span class="jewel-dot"></span>'}
                <span>${esc(r.short)}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : '';

      // Daily-Resetting Farḍ Prayer Subtasks / Checklist with Quiet `+` Trigger
      const showPSubs = settings.showPrayerSubtasks !== false;
      const pSubs = showPSubs ? S.getPrayerSubtasks(p.id) : [];
      const pSubDoneCount = pSubs.filter(sub => S.isPrayerSubtaskDone(dateStr, p.id, sub.id)).length;
      const isAddingPSub = showPSubs && ctx && ctx.addingPrayerSubFor === p.id;
      const isPSubCollapsed = Boolean(ctx && ctx.collapsedPrayerSubs && ctx.collapsedPrayerSubs[p.id]) && !isAddingPSub;
      const showPSubPanel = showPSubs && ((pSubs.length > 0 && !isPSubCollapsed) || isAddingPSub);
      const pSubPct = pSubs.length ? Math.round((pSubDoneCount / pSubs.length) * 100) : 0;
      const prayerSubBtnHtml = showPSubs ? `
        <button class="btn-sub-plus ${pSubs.length ? 'has-steps' : ''}" data-action="open-inline-prayer-sub" data-prayer="${p.id}"
          title="Add subtask for ${esc(dispName)} (resets daily)" aria-label="Add subtask for ${esc(dispName)}">
          ${A.icon('plus', 'sm')}${pSubs.length ? `<span class="sub-plus-cnt tabular">${pSubDoneCount}/${pSubs.length}</span>` : ''}
        </button>
      ` : '';
      const prayerSubsBlockHtml = showPSubPanel ? `
        <div class="prayer-subtasks-wrap">
          ${pSubs.length ? `<div class="subtask-mini-bar" style="margin-bottom:7px;"><div class="subtask-mini-fill" style="width:${pSubPct}%;"></div></div>` : ''}
          <div class="subtask-list is-prayer-subs">
            ${pSubs.map(sub => {
              const sDone = S.isPrayerSubtaskDone(dateStr, p.id, sub.id);
              return `
                <div class="subtask-row ${sDone ? 'done' : ''}">
                  <button type="button" class="subtask-check-trigger" data-action="toggle-prayer-sub" data-prayer="${p.id}" data-sub="${esc(sub.id)}">
                    <span class="subtask-box ${sDone ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                    <span class="subtask-title">${esc(sub.title)}</span>
                  </button>
                  <button type="button" class="icon-btn subtask-del-btn" data-action="delete-prayer-sub" data-prayer="${p.id}" data-sub="${esc(sub.id)}" title="Remove subtask">${A.icon('close', 'sm')}</button>
                </div>
              `;
            }).join('')}
            ${isAddingPSub ? `
              <form class="subtask-quick-form" data-prayer-sub-form="${p.id}">
                <span class="subtask-box is-ghost" aria-hidden="true"></span>
                <input class="subtask-quick-input" id="inlinePrayerSubInput" type="text" maxlength="100" placeholder="Add subtask for ${esc(dispName)}… (e.g. Miswāk & Wuḍūʾ, Āyat al-Kursī)" autocomplete="off" />
                <button class="btn soft xs" type="submit">Add</button>
                <button class="icon-btn sm" type="button" data-action="close-inline-prayer-sub" title="Close">${A.icon('close', 'sm')}</button>
              </form>
            ` : `
              <button type="button" class="subtask-inline-add-link" data-action="open-inline-prayer-sub" data-prayer="${p.id}">
                ${A.icon('plus', 'sm')} Add subtask…
              </button>
            `}
          </div>
        </div>
      ` : '';

      return {
        p, log, status, dispName, dispAr, rakahs, timeTxt, iqTxt, glyphKey, isCurWindow,
        isAlone, isJamaah, isLate, isMissed, isExcused, isOther, statusDef, logBtnIcon, logBtnLabel,
        rawatibList, rawatibHtml, showPSubs, pSubs, pSubDoneCount, showPSubPanel, prayerSubBtnHtml, prayerSubsBlockHtml,
      };
    });

    let prayersContainerHtml = '';
    if (fb.style === 'compact-bar') {
      const dockRawatibGroups = prayerMetaList.filter(m => m.rawatibList.length > 0);
      const dockSubGroups = prayerMetaList.filter(m => m.showPSubPanel);
      prayersContainerHtml = `
        <div class="prayer-compact-dock">
          <div class="prayer-dock-strip">
            ${prayerMetaList.map(m => {
              const dockStatusIco = m.statusDef ? A.icon(m.statusDef.icon, 'sm') : A.icon('check', 'sm');
              const dockStatusLbl = m.statusDef ? m.statusDef.short : 'Tap';
              return `
                <div class="prayer-dock-tile ${m.status ? 'status-' + m.status : ''} ${m.isCurWindow && !m.status ? 'is-current-window' : ''}">
                  <div class="prayer-dock-corner">
                    ${m.prayerSubBtnHtml}
                    <button class="icon-btn sm prayer-dock-log-btn" data-action="open-fard-modal" data-prayer="${m.p.id}" title="Full ${esc(m.dispName)} log">${A.icon('more', 'sm')}</button>
                  </div>
                  <button type="button" class="prayer-dock-tap" data-action="cycle-fard-wing" data-prayer="${m.p.id}" title="Tap to cycle ${esc(m.dispName)} status">
                    <div class="prayer-glyph ${m.status ? 'is-' + m.status : ''}">${A.icon(m.glyphKey, 'lg')}</div>
                    <div class="prayer-dock-name">${esc(m.dispName)}</div>
                    <div class="prayer-dock-time tabular">${m.timeTxt}</div>
                    ${m.iqTxt ? `<div class="prayer-dock-iq tabular">Iq. ${m.iqTxt}</div>` : ''}
                    <span class="prayer-dock-pill ${m.status ? 'is-' + m.status : 'is-empty'}">
                      ${dockStatusIco}<span>${esc(dockStatusLbl)}</span>
                    </span>
                  </button>
                </div>
              `;
            }).join('')}
          </div>
          ${dockRawatibGroups.length ? `
            <div class="prayer-dock-rawatib">
              ${dockRawatibGroups.map(m => `
                <div class="prayer-dock-rawatib-grp">
                  <span class="prayer-dock-rawatib-lbl">${esc(m.dispName)}</span>
                  ${m.rawatibHtml}
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${dockSubGroups.length ? `
            <div class="prayer-dock-subtasks">
              ${dockSubGroups.map(m => `
                <div class="prayer-dock-sub-grp">
                  <div class="prayer-dock-sub-head">${A.icon(m.glyphKey, 'sm')} <strong>${esc(m.dispName)}</strong></div>
                  ${m.prayerSubsBlockHtml}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    } else if (fb.style === 'cards-grid') {
      prayersContainerHtml = `
        <div class="prayer-bento-grid">
          ${prayerMetaList.map(m => `
            <div class="prayer-bento-tile ${m.status ? 'status-' + m.status : ''} ${m.isCurWindow && !m.status ? 'is-current-window' : ''}">
              <div class="prayer-bento-head">
                <button type="button" class="prayer-bento-glyph ${m.status ? 'is-' + m.status : ''}" data-action="cycle-fard-wing" data-prayer="${m.p.id}"
                  title="Tap to cycle ${esc(m.dispName)} status">
                  ${m.statusDef ? A.icon(m.statusDef.icon, 'lg') : A.icon(m.glyphKey, 'lg')}
                </button>
                <div class="prayer-bento-title-col" data-action="open-fard-modal" data-prayer="${m.p.id}" style="cursor:pointer;">
                  <div class="prayer-name-row">
                    <span class="prayer-name">${esc(m.dispName)}</span>
                    ${m.isCurWindow && !m.status ? `<span class="badge accent" style="padding:1px 6px;font-size:calc(9.8px * var(--text-scale, 1));">Now</span>` : ''}
                  </div>
                  <div class="prayer-ar" data-arabic>${esc(m.dispAr)}</div>
                </div>
                <div class="prayer-bento-tools">
                  ${m.prayerSubBtnHtml}
                  <button class="icon-btn sm" data-action="open-fard-modal" data-prayer="${m.p.id}" title="Full ${esc(m.dispName)} log">${m.logBtnIcon}</button>
                </div>
              </div>
              <div class="prayer-bento-times tabular">
                <span class="prayer-bento-adhan">${A.icon(m.glyphKey, 'sm')} ${m.timeTxt}</span>
                ${m.iqTxt ? `<span class="iqamah-inline-pill">Iq. ${m.iqTxt}</span>` : ''}
              </div>
              <div class="prayer-bento-actions">
                <button class="fard-quick-btn is-alone ${m.isAlone ? 'active' : ''}" data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="ontime" aria-pressed="${m.isAlone ? 'true' : 'false'}">
                  ${A.icon('status_alone', 'sm')}<span>Alone</span>
                </button>
                <button class="fard-quick-btn is-jamaah ${m.isJamaah ? 'active' : ''}" data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="jamaah" aria-pressed="${m.isJamaah ? 'true' : 'false'}">
                  ${A.icon('status_jamaah', 'sm')}<span>Jamāʿah</span>
                </button>
                ${m.isOther && m.statusDef ? `
                  <button class="status-chip ${m.status}" data-action="open-fard-modal" data-prayer="${m.p.id}">
                    ${m.logBtnIcon}<span>${esc(m.logBtnLabel)}</span>
                  </button>
                ` : ''}
              </div>
              ${m.rawatibHtml}
              ${m.prayerSubsBlockHtml}
            </div>
          `).join('')}
        </div>
      `;
    } else if (fb.style === 'wing') {
      prayersContainerHtml = `
        <div class="prayer-list style-wing">
          ${prayerMetaList.map(m => {
            const wingIco = m.statusDef ? A.icon(m.statusDef.icon, 'lg') : A.icon('check', 'sm');
            const wingLbl = m.statusDef ? m.statusDef.short : 'Tap';
            return `
              <div class="prayer-card is-wing-card ${m.status ? 'status-' + m.status : ''} ${m.isCurWindow && !m.status ? 'is-current-window' : ''}">
                <div class="prayer-wing-main">
                  <div class="prayer-left" data-action="open-fard-modal" data-prayer="${m.p.id}" style="cursor:pointer;padding:12px 14px;">
                    <div class="prayer-glyph ${m.status ? 'is-' + m.status : ''}">${A.icon(m.glyphKey, 'lg')}</div>
                    <div class="prayer-title-wrap">
                      <div class="prayer-name-row">
                        <span class="prayer-name">${esc(m.dispName)}</span>
                        <span class="prayer-ar" data-arabic>${esc(m.dispAr)}</span>
                        ${m.isCurWindow && !m.status ? `<span class="badge accent" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">Now</span>` : ''}
                      </div>
                      <div class="prayer-meta tabular">
                        <span>${m.timeTxt}</span>
                        ${m.iqTxt ? `<span>·</span><span class="iqamah-inline-pill">Iqāmah ${m.iqTxt}</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <button class="dd-status-wing ${m.status ? 'is-' + m.status : 'is-empty'}" data-action="cycle-fard-wing" data-prayer="${m.p.id}"
                    title="Tap to cycle status · Tap prayer name for full log">
                    ${wingIco}
                    <span>${esc(wingLbl)}</span>
                  </button>
                </div>
                ${m.rawatibHtml || m.showPSubs ? `<div style="padding:0 14px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">${m.rawatibHtml || '<span></span>'}${m.prayerSubBtnHtml}</div>` : ''}
                ${m.prayerSubsBlockHtml ? `<div style="padding:0 14px 12px;">${m.prayerSubsBlockHtml}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      prayersContainerHtml = `
        <div class="prayer-list style-buttons">
          ${prayerMetaList.map(m => {
            const btnsHtml = [
              fb.showAlone !== false ? `
                <button class="fard-quick-btn is-alone ${m.isAlone ? 'active' : ''}"
                  data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="ontime"
                  title="Mark ${esc(m.dispName)} prayed Alone (On Time)" aria-pressed="${m.isAlone ? 'true' : 'false'}">
                  ${A.icon('status_alone', 'sm')}<span>Alone</span>
                </button>` : '',
              fb.showJamaah !== false ? `
                <button class="fard-quick-btn is-jamaah ${m.isJamaah ? 'active' : ''}"
                  data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="jamaah"
                  title="Mark ${esc(m.dispName)} prayed in Jamāʿah" aria-pressed="${m.isJamaah ? 'true' : 'false'}">
                  ${A.icon('status_jamaah', 'sm')}<span>Jamāʿah</span>
                </button>` : '',
              fb.showLate ? `
                <button class="fard-quick-btn is-late ${m.isLate ? 'active' : ''}"
                  data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="late"
                  title="Mark ${esc(m.dispName)} Late / Qaḍāʾ" aria-pressed="${m.isLate ? 'true' : 'false'}">
                  ${A.icon('status_late', 'sm')}<span>Late</span>
                </button>` : '',
              fb.showMissed ? `
                <button class="fard-quick-btn is-missed ${m.isMissed ? 'active' : ''}"
                  data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="missed"
                  title="Mark ${esc(m.dispName)} Missed" aria-pressed="${m.isMissed ? 'true' : 'false'}">
                  ${A.icon('status_missed', 'sm')}<span>Missed</span>
                </button>` : '',
              fb.showExcused ? `
                <button class="fard-quick-btn is-excused ${m.isExcused ? 'active' : ''}"
                  data-action="quick-fard-status" data-prayer="${m.p.id}" data-status="excused"
                  title="Mark ${esc(m.dispName)} Excused" aria-pressed="${m.isExcused ? 'true' : 'false'}">
                  ${A.icon('status_excused', 'sm')}<span>Excused</span>
                </button>` : '',
              m.prayerSubBtnHtml,
              fb.showLog !== false ? `
                <button class="status-chip ${m.isOther ? m.status : ''}"
                  data-action="open-fard-modal" data-prayer="${m.p.id}"
                  title="Log Late / Qaḍāʾ, Missed, Excused, prayer subtasks, or notes">
                  ${m.logBtnIcon}<span>${esc(m.logBtnLabel)}</span>
                </button>` : '',
            ].filter(Boolean).join('');

            return `
              <div class="prayer-card ${m.status ? 'status-' + m.status : ''} ${m.isCurWindow && !m.status ? 'is-current-window' : ''}">
                <div class="prayer-main">
                  <div class="prayer-left">
                    <div class="prayer-glyph ${m.status ? 'is-' + m.status : ''}" data-action="open-fard-modal" data-prayer="${m.p.id}" style="cursor:pointer;" title="Open full ${esc(m.dispName)} log">
                      ${A.icon(m.glyphKey, 'lg')}
                    </div>
                    <div class="prayer-title-wrap" data-action="open-fard-modal" data-prayer="${m.p.id}" style="cursor:pointer;">
                      <div class="prayer-name-row">
                        <span class="prayer-name">${esc(m.dispName)}</span>
                        <span class="prayer-ar" data-arabic>${esc(m.dispAr)}</span>
                        ${m.isCurWindow && !m.status ? `<span class="badge accent" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">Now</span>` : ''}
                      </div>
                      <div class="prayer-meta tabular">
                        <span>${m.timeTxt}</span>
                        ${m.iqTxt ? `<span>·</span><span class="iqamah-inline-pill">Iqāmah ${m.iqTxt}</span>` : ''}
                        <span>·</span>
                        <span>${m.rakahs} rakʿahs</span>
                        ${m.log && m.log.reason ? `<span class="prayer-reason-chip">${esc(m.log.reason)}</span>` : ''}
                        ${m.log && m.log.note ? `<span class="prayer-reason-chip">${esc(m.log.note.slice(0, 28))}${m.log.note.length > 28 ? '…' : ''}</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <div class="prayer-right prayer-dual-actions">${btnsHtml}</div>
                </div>
                ${m.rawatibHtml}
                ${m.prayerSubsBlockHtml}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    // Independent Nafl (Each Prayer & Stepper Individually Customisable!)
    const naflCfg = Object.assign({ witr: true, duha: true, tahajjud: true, tahiyyat: true, showStepper: true }, settings.naflConfig || {});
    const visibleNafl = I.INDEPENDENT_NAFL.filter(n => naflCfg[n.id] !== false);
    const naflHtml = (showNafl && visibleNafl.length) ? `
      <div class="section-head">
        ${renderEditableSecTitle('today_nafl', 'Sunnah & Night Prayers', 'nafl_tahajjud', '<span class="count-pill">Shāfiʿī Nafl</span>')}
      </div>
      <div class="nafl-grid">
        ${visibleNafl.map(n => {
          const sl = S.getSunnah(dateStr, `nafl_${n.id}`);
          const done = Boolean(sl && sl.done);
          const rk = (sl && sl.rakahs) ? sl.rakahs : n.defaultRakahs;
          return `
            <div class="nafl-card ${done ? 'done' : ''}">
              <div class="nafl-top">
                <div class="nafl-head-left">
                  <div class="nafl-ico">${A.icon('nafl_' + n.id)}</div>
                  <div class="nafl-title-col">
                    <div class="nafl-name-line">
                      <span class="nafl-name">${esc(n.name)}</span>
                      <span class="deed-ar" data-arabic>${esc(n.arabic)}</span>
                    </div>
                    <div class="nafl-sub">${esc(n.emphasis)}</div>
                  </div>
                </div>
                <button class="checkbox ${done ? 'checked' : ''}" data-action="toggle-nafl" data-nafl="${n.id}" data-default-rk="${n.defaultRakahs}" aria-label="Toggle ${esc(n.name)}">
                  ${A.icon('check', 'sm')}
                </button>
              </div>
              ${naflCfg.showStepper !== false ? `
                <div class="nafl-controls">
                  <span class="nafl-sub tabular">${rk} rakʿahs</span>
                  <div class="stepper">
                    <button class="step-btn" data-action="step-nafl" data-nafl="${n.id}" data-delta="-${n.step}" data-min="${n.min}" data-max="${n.max}">−</button>
                    <span class="step-val">${rk}</span>
                    <button class="step-btn" data-action="step-nafl" data-nafl="${n.id}" data-delta="${n.step}" data-min="${n.min}" data-max="${n.max}">+</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    const jumuahHtml = (isFriday && showJumuahSection) ? `
      <div class="section-head" style="margin-top:22px;">
        ${renderEditableSecTitle('today_jumuah', 'Jumuʿah Sunnahs', 'prayer_jumuah', '<span class="count-pill">Blessed Friday</span>')}
      </div>
      <div class="item-list">
        ${I.JUMUAH_SUNNAHS.map(j => {
          const sl = S.getSunnah(dateStr, `jumuah_${j.id}`);
          const done = Boolean(sl && sl.done);
          return `
            <div class="check-row ${done ? 'done' : ''}">
              <div class="check-left" data-action="toggle-sunnah" data-key="jumuah_${j.id}" style="cursor:pointer;">
                <button class="checkbox ${done ? 'checked' : ''}">${A.icon('check', 'sm')}</button>
                <div class="deed-glyph">${A.icon('deed_kahf', 'sm')}</div>
                <div class="row-text">
                  <div class="row-title">
                    <span>${esc(j.title)}</span>
                    <span class="deed-ar" data-arabic>${esc(j.arabic)}</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    // Scheduled Daily Deeds & Adhkār (4 Distinct UI Styles + Color-Coding + Daily-Resetting Subtasks!)
    const activeDeeds = S.getDeeds().filter(d => I.isDeedScheduledOn(d, dateStr, hijri));
    const ptsBal = S.getPointsBalance();
    const reorderMode = Boolean(ctx.todayDeedReorder);
    const deedListCls = deedStyle === 'bento'
      ? 'deed-list-bento'
      : deedStyle === 'minimal-list'
      ? 'deed-list-minimal'
      : deedStyle === 'daily-deeds'
      ? 'item-list deed-list-wing'
      : 'item-list deed-list-classic';

    const deedsHtml = showDeedsSection ? `
      <div class="section-head">
        ${renderEditableSecTitle('today_deeds', 'Daily Deeds & Adhkār', 'deed_quran', `<span class="count-pill">${activeDeeds.length}</span>`)}
        <div class="section-actions">
          ${settings.enableStakes !== false ? `<button class="points-pill" data-tab="deeds" title="Open Reward Shop &amp; Stakes">${A.icon('trophy', 'sm')} ${ptsBal} pts</button>` : ''}
          <button class="btn ${reorderMode ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-today-reorder" title="Reorder your daily deeds">${A.icon('grip', 'sm')} ${reorderMode ? 'Done' : 'Reorder'}</button>
          <button class="btn sm" data-action="open-deed-modal">${A.icon('plus', 'sm')} Custom Deed</button>
        </div>
      </div>
      <div class="${deedListCls}" id="todayDeedsList">
        ${activeDeeds.length ? activeDeeds.map((d, dIdx) => {
          const log = S.getDeedLog(dateStr, d.id);
          const life = S.getDeedTotals(d.id, null, todayStr);
          const itemColor = S.resolveItemColor(d);
          const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';
          const colorCls = itemColor ? 'has-item-color' : '';
          const hasStake = settings.enableStakes !== false && d.stake && d.stake.enabled;
          const stakeChip = hasStake
            ? `<span class="stake-badge-inline" title="Staked deed${d.stake.rewardText ? ' · Reward: ' + esc(d.stake.rewardText) : ''}${d.stake.penaltyText ? ' · Penalty: ' + esc(d.stake.penaltyText) : ''}">+${d.stake.points || 0} pts</span>`
            : '';
          const reorderBtns = reorderMode ? `
            <div class="reorder-btns">
              <button class="icon-btn bordered sm" data-action="move-deed" data-deed="${d.id}" data-dir="-1" ${dIdx === 0 ? 'disabled style="opacity:0.35;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
              <button class="icon-btn bordered sm" data-action="move-deed" data-deed="${d.id}" data-dir="1" ${dIdx === activeDeeds.length - 1 ? 'disabled style="opacity:0.35;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
            </div>
          ` : '';

          const isCounter = d.mode === 'counter';
          const count = log ? (Number(log.count) || 0) : 0;
          const target = Math.max(1, Number(d.target) || 1);
          const pct = isCounter ? Math.min(100, Math.round((count / target) * 100)) : (log && log.done ? 100 : 0);
          const done = isCounter ? count >= target : Boolean(log && log.done);
          const partial = isCounter && count > 0 && !done;
          const unitTxt = d.unit || '';
          const steps = isCounter ? getQuickSteps(d) : [1];
          const insight = isCounter && life.total > 0 ? extraUnitInsight(d, life.total) : '';
          const dynamicSub = !isCounter && (d.fastType === 'ramadan' || d.fastType === 'sunnah' || d.id === 'deed_fast' || d.id === 'deed_ramadan_fast') && fastInfo.reasonLabel
            ? fastInfo.reasonLabel
            : (d.note || '');

          // Daily-Resetting Deed Subtasks with Quiet `+` Trigger
          const dSubs = S.getDeedSubtasks(d.id);
          const dSubDoneCount = dSubs.filter(sub => S.isDeedSubtaskDone(dateStr, d.id, sub.id)).length;
          const isAddingDSub = Boolean(ctx && ctx.addingDeedSubFor === d.id);
          const isDSubCollapsed = Boolean(ctx && ctx.collapsedDeedSubs && ctx.collapsedDeedSubs[d.id]) && !isAddingDSub;
          const showDSubPanel = (dSubs.length > 0 && !isDSubCollapsed) || isAddingDSub;
          const dSubPct = dSubs.length ? Math.round((dSubDoneCount / dSubs.length) * 100) : 0;
          const deedSubBtnHtml = `
            <button class="btn-sub-plus ${dSubs.length ? 'has-steps' : ''}" data-action="open-inline-deed-sub" data-deed="${d.id}"
              title="Add subtask (resets daily)" aria-label="Add subtask for ${esc(d.title)}">
              ${A.icon('plus', 'sm')}${dSubs.length ? `<span class="sub-plus-cnt tabular">${dSubDoneCount}/${dSubs.length}</span>` : ''}
            </button>
          `;
          const deedSubsBlockHtml = showDSubPanel ? `
            <div class="deed-subtasks-wrap">
              ${dSubs.length ? `<div class="subtask-mini-bar" style="margin-bottom:7px;"><div class="subtask-mini-fill" style="width:${dSubPct}%;"></div></div>` : ''}
              <div class="subtask-list is-deed-subs">
                ${dSubs.map(sub => {
                  const sDone = S.isDeedSubtaskDone(dateStr, d.id, sub.id);
                  return `
                    <div class="subtask-row ${sDone ? 'done' : ''}">
                      <button type="button" class="subtask-check-trigger" data-action="toggle-deed-sub" data-deed="${d.id}" data-sub="${esc(sub.id)}">
                        <span class="subtask-box ${sDone ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                        <span class="subtask-title">${esc(sub.title)}</span>
                      </button>
                      <button type="button" class="icon-btn subtask-del-btn" data-action="delete-deed-sub" data-deed="${d.id}" data-sub="${esc(sub.id)}" title="Remove subtask">${A.icon('close', 'sm')}</button>
                    </div>
                  `;
                }).join('')}
                ${isAddingDSub ? `
                  <form class="subtask-quick-form" data-deed-sub-form="${d.id}">
                    <span class="subtask-box is-ghost" aria-hidden="true"></span>
                    <input class="subtask-quick-input" id="inlineDeedSubInput" type="text" maxlength="100" placeholder="Add subtask for ${esc(d.title)}… (resets daily)" autocomplete="off" />
                    <button class="btn soft xs" type="submit">Add</button>
                    <button class="icon-btn sm" type="button" data-action="close-inline-deed-sub" title="Close">${A.icon('close', 'sm')}</button>
                  </form>
                ` : `
                  <button type="button" class="subtask-inline-add-link" data-action="open-inline-deed-sub" data-deed="${d.id}">
                    ${A.icon('plus', 'sm')} Add subtask…
                  </button>
                `}
              </div>
            </div>
          ` : '';

          // STYLE 2: Daily Deeds Slanted Wing Deed Card
          if (deedStyle === 'daily-deeds') {
            const wingCls = done ? 'is-jamaah' : partial ? 'is-ontime' : 'is-empty';
            return `
              <div class="deed-card deed-wing-card ${done ? 'done' : ''} ${colorCls} ${reorderMode ? 'is-reordering' : ''}" data-deed-row="${d.id}" ${reorderMode ? 'draggable="true"' : ''}${colorAttr}>
                <div class="deed-wing-main">
                  <div class="deed-wing-left">
                    <div class="check-left" data-action="${isCounter ? 'open-deed-amount' : 'toggle-deed'}" data-deed="${d.id}" style="cursor:pointer;">
                      ${reorderMode ? `<span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>` : ''}
                      <div class="deed-glyph">${A.renderItemIcon(d)}</div>
                      <div class="row-text">
                        <div class="row-title">
                          <span>${esc(d.title)}</span>
                          ${d.arabic ? `<span class="deed-ar" data-arabic>${esc(d.arabic)}</span>` : ''}
                          ${stakeChip}
                        </div>
                        <div class="row-sub tabular">
                          ${isCounter ? `<span>Goal: ${formatNumber(target)}${unitTxt ? ' ' + esc(unitTxt) : ''}</span>` : (dynamicSub ? `<span>${esc(dynamicSub)}</span>` : `<span>${esc(d.category || 'Dīn')}</span>`)}
                          ${isCounter && life.total > 0 ? `<span>·</span><span>${formatNumber(life.total)} ${esc(unitTxt)} total</span>` : ''}
                          ${!isCounter && life.activeDays > 0 ? `<span>· ${life.activeDays}d logged</span>` : ''}
                        </div>
                      </div>
                    </div>
                    <div class="deed-wing-tools">
                      ${reorderBtns}
                      ${deedSubBtnHtml}
                      <button class="icon-btn sm" data-action="edit-deed" data-deed="${d.id}" title="Edit deed, color, icon or stakes">${A.icon('edit', 'sm')}</button>
                    </div>
                  </div>
                  <button class="dd-status-wing ${wingCls}" data-action="${isCounter ? 'open-deed-amount' : 'toggle-deed'}" data-deed="${d.id}" title="${isCounter ? 'Enter amount' : 'Toggle completed'}">
                    ${done ? A.icon('check', 'lg') : partial ? A.icon('clock', 'sm') : A.icon('plus', 'sm')}
                    <span class="tabular">${isCounter ? `${formatNumber(count)}/${formatNumber(target)}` : (done ? 'Done' : 'Tap')}</span>
                  </button>
                </div>
                ${isCounter ? `<div class="deed-fill-bar" style="margin:0 14px 10px;"><div class="deed-fill-inner" style="width:${pct}%;"></div></div>` : ''}
                ${deedSubsBlockHtml ? `<div style="padding:0 14px 12px;">${deedSubsBlockHtml}</div>` : ''}
              </div>
            `;
          }

          // STYLE 3: Bento 2-Column Jewel Tiles
          if (deedStyle === 'bento') {
            return `
              <div class="deed-bento-card ${done ? 'done' : ''} ${colorCls} ${reorderMode ? 'is-reordering' : ''}" data-deed-row="${d.id}" ${reorderMode ? 'draggable="true"' : ''}${colorAttr}>
                <div class="deed-bento-head">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    ${reorderMode ? `<span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>` : ''}
                    <button class="checkbox ${done ? 'checked' : ''}" data-action="${isCounter ? 'complete-deed-counter' : 'toggle-deed'}" data-deed="${d.id}" ${isCounter ? `data-target="${target}"` : ''} aria-label="Toggle ${esc(d.title)}">
                      ${A.icon('check', 'sm')}
                    </button>
                    <div class="deed-glyph">${A.renderItemIcon(d)}</div>
                  </div>
                  <div class="deed-bento-tools">
                    ${reorderBtns}
                    ${deedSubBtnHtml}
                    <button class="icon-btn sm" data-action="edit-deed" data-deed="${d.id}" title="Edit deed">${A.icon('edit', 'sm')}</button>
                  </div>
                </div>
                <div class="deed-bento-body" data-action="${isCounter ? 'open-deed-amount' : 'toggle-deed'}" data-deed="${d.id}" style="cursor:pointer;">
                  <div class="deed-bento-title">
                    <span>${esc(d.title)}</span>
                    ${stakeChip}
                  </div>
                  ${d.arabic ? `<div class="deed-ar" data-arabic style="font-size:calc(15px * var(--text-scale, 1));">${esc(d.arabic)}</div>` : ''}
                  <div class="deed-bento-sub tabular">
                    ${isCounter
                      ? `<strong>${formatNumber(count)}</strong> / ${formatNumber(target)}${unitTxt ? ' ' + esc(unitTxt) : ''} · ${pct}%`
                      : (dynamicSub ? esc(dynamicSub) : esc(d.category || 'Dīn'))}
                  </div>
                </div>
                ${isCounter ? `
                  <div class="deed-bento-foot">
                    <div class="quick-chips">
                      ${steps.slice(0, 2).map(st => `
                        <button class="qchip" data-action="step-deed" data-deed="${d.id}" data-delta="${st}">+${st}</button>
                      `).join('')}
                      <button class="qchip" data-action="open-deed-amount" data-deed="${d.id}" style="color:var(--text-3);">…</button>
                    </div>
                  </div>
                  <div class="deed-fill-bar"><div class="deed-fill-inner" style="width:${pct}%;"></div></div>
                ` : ''}
                ${deedSubsBlockHtml}
              </div>
            `;
          }

          // STYLE 4: Minimal Editorial Journal Checklist
          if (deedStyle === 'minimal-list') {
            return `
              <div class="deed-min-row ${done ? 'done' : ''} ${colorCls} ${reorderMode ? 'is-reordering' : ''}" data-deed-row="${d.id}" ${reorderMode ? 'draggable="true"' : ''}${colorAttr}>
                <div class="deed-min-main">
                  <div class="check-left" data-action="${isCounter ? 'complete-deed-counter' : 'toggle-deed'}" data-deed="${d.id}" ${isCounter ? `data-target="${target}"` : ''} style="cursor:pointer;">
                    ${reorderMode ? `<span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>` : ''}
                    <button class="checkbox ${done ? 'checked' : ''}">${A.icon('check', 'sm')}</button>
                    <span class="deed-min-ico">${A.renderItemIcon(d, 'sm')}</span>
                    <div class="row-text">
                      <div class="row-title">
                        <span>${esc(d.title)}</span>
                        ${d.arabic ? `<span class="deed-ar" data-arabic>${esc(d.arabic)}</span>` : ''}
                        ${stakeChip}
                      </div>
                    </div>
                  </div>
                  <div class="row-right">
                    ${reorderBtns}
                    ${isCounter ? `
                      <button class="qchip" data-action="step-deed" data-deed="${d.id}" data-delta="${steps[0]}" title="Add ${steps[0]}">+${steps[0]}</button>
                      <button class="qty-pill-btn is-compact" data-action="open-deed-amount" data-deed="${d.id}" title="Tap to enter exact amount">
                        <strong>${formatNumber(count)}</strong><span>/${formatNumber(target)}${unitTxt ? ' ' + esc(unitTxt) : ''}</span>
                      </button>
                    ` : ''}
                    ${deedSubBtnHtml}
                    <button class="icon-btn sm" data-action="edit-deed" data-deed="${d.id}" title="Edit deed">${A.icon('edit', 'sm')}</button>
                  </div>
                </div>
                ${deedSubsBlockHtml ? `<div class="deed-min-subs">${deedSubsBlockHtml}</div>` : ''}
              </div>
            `;
          }

          // STYLE 1: Classic Rich Sanctuary Deed Cards
          if (isCounter) {
            return `
              <div class="deed-card ${done ? 'done' : ''} ${colorCls} ${reorderMode ? 'is-reordering' : ''}" data-deed-row="${d.id}" ${reorderMode ? 'draggable="true"' : ''}${colorAttr}>
                <div class="deed-row-top">
                  <div class="check-left">
                    ${reorderMode ? `<span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>` : ''}
                    <button class="checkbox ${done ? 'checked' : ''}" data-action="complete-deed-counter" data-deed="${d.id}" data-target="${target}" aria-label="Complete ${esc(d.title)}">
                      ${A.icon('check', 'sm')}
                    </button>
                    <div class="deed-glyph">${A.renderItemIcon(d)}</div>
                    <div class="row-text">
                      <div class="row-title">
                        <span>${esc(d.title)}</span>
                        ${d.arabic ? `<span class="deed-ar" data-arabic>${esc(d.arabic)}</span>` : ''}
                        ${stakeChip}
                      </div>
                      <div class="row-sub">
                        ${d.note ? `<span>${esc(d.note)}</span>` : `<span>${esc(d.category || 'Dīn')}</span>`}
                        ${life.total > 0 ? `<span>·</span><span class="tabular" style="color:var(--text-2);">${formatNumber(life.total)} ${esc(unitTxt)} total${insight ? ' (' + insight + ')' : ''}</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <div class="row-right">
                    ${reorderBtns}
                    <button class="qty-pill-btn" data-action="open-deed-amount" data-deed="${d.id}" title="Tap to enter exact amount">
                      <strong>${formatNumber(count)}</strong>
                      <span>/ ${formatNumber(target)}${unitTxt ? ' ' + esc(unitTxt) : ''}</span>
                    </button>
                    ${deedSubBtnHtml}
                    <button class="icon-btn" data-action="edit-deed" data-deed="${d.id}" title="Edit icon, color, unit or stakes">${A.icon('edit', 'sm')}</button>
                  </div>
                </div>

                <div class="deed-qty-bar">
                  <div class="quick-chips">
                    <button class="qchip" data-action="step-deed" data-deed="${d.id}" data-delta="-${steps[0]}" title="Subtract ${steps[0]}">−${steps[0]}</button>
                    ${steps.map(st => `
                      <button class="qchip" data-action="step-deed" data-deed="${d.id}" data-delta="${st}">+${st}${unitTxt === 'LKR' || unitTxt === 'min' || unitTxt === 'km' ? ' ' + esc(unitTxt) : ''}</button>
                    `).join('')}
                    <button class="qchip" data-action="open-deed-amount" data-deed="${d.id}" style="color:var(--text-3);">Exact…</button>
                  </div>
                  <span class="tabular" style="font-size:calc(11.4px * var(--text-scale, 1));color:${done ? (itemColor || 'var(--accent-bright)') : 'var(--text-3)'};font-weight:600;">${pct}%</span>
                </div>

                <div class="deed-fill-bar"><div class="deed-fill-inner" style="width:${pct}%;"></div></div>
                ${deedSubsBlockHtml}
              </div>
            `;
          }

          return `
            <div class="deed-card ${done ? 'done' : ''} ${colorCls} ${reorderMode ? 'is-reordering' : ''}" data-deed-row="${d.id}" ${reorderMode ? 'draggable="true"' : ''}${colorAttr}>
              <div class="deed-row-top">
                <div class="check-left" data-action="toggle-deed" data-deed="${d.id}" style="cursor:pointer;">
                  ${reorderMode ? `<span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>` : ''}
                  <button class="checkbox ${done ? 'checked' : ''}">${A.icon('check', 'sm')}</button>
                  <div class="deed-glyph">${A.renderItemIcon(d)}</div>
                  <div class="row-text">
                    <div class="row-title">
                      <span>${esc(d.title)}</span>
                      ${d.arabic ? `<span class="deed-ar" data-arabic>${esc(d.arabic)}</span>` : ''}
                      ${stakeChip}
                    </div>
                    <div class="row-sub">
                      ${dynamicSub ? `<span>${esc(dynamicSub)}</span>` : ''}
                      ${life.activeDays > 0 ? `<span>· ${life.activeDays}d logged</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="row-right">
                  ${reorderBtns}
                  ${deedSubBtnHtml}
                  <button class="icon-btn" data-action="edit-deed" data-deed="${d.id}" title="Edit deed, color, icon or stakes">${A.icon('edit', 'sm')}</button>
                </div>
              </div>
              ${deedSubsBlockHtml}
            </div>
          `;
        }).join('') : '<div class="empty-note">No deeds scheduled for this day. Add presets or create a custom deed.</div>'}
      </div>
    ` : '';

    // Today's Tasks & Life Schedule
    const tasks = S.getTasksForDate(dateStr);
    const yestStr = I.addDays(dateStr, -1);
    const carryable = isToday ? S.getTasksForDate(yestStr).filter(t => (!t.recurrence || t.recurrence === 'none') && !t.done) : [];

    const tasksHtml = showTasks ? `
      <div class="section-head">
        ${renderEditableSecTitle('today_tasks', 'Tasks & Schedule', 'deed_notes', `<span class="count-pill">${tasks.filter(t => S.isTaskDoneOn(t, dateStr)).length}/${tasks.length}</span>`)}
        <div class="section-actions">
          ${carryable.length ? `<button class="btn ghost sm" data-action="carry-tasks">Bring ${carryable.length} from yesterday</button>` : ''}
          <button class="btn sm" data-action="open-task-modal">${A.icon('plus', 'sm')} Detailed</button>
        </div>
      </div>
      <form class="quick-add" id="quickTaskForm">
        <input class="input" id="quickTaskInput" type="text" placeholder="Quick add a task, errand, study block, or reminder…" autocomplete="off" />
        <button class="btn primary" type="submit">Add</button>
      </form>
      <div class="item-list">
        ${tasks.length ? tasks.map(t => {
          const done = S.isTaskDoneOn(t, dateStr);
          const tCol = t.color || S.getCategoryColor(t.category || '');
          const tColorAttr = tCol ? ` style="--item-color:${esc(tCol)};"` : '';
          const tColorCls = tCol ? 'has-item-color' : '';
          const catFallbackIcon = {
            Work: 'deed_work', 'Work / Study': 'deed_work', Study: 'deed_study', Family: 'deed_family',
            Health: 'deed_exercise', Masjid: 'deed_masjid', 'Dīn': 'deed_masjid',
            Errand: 'deed_errand', Errands: 'deed_errand', Finance: 'deed_finance',
          }[t.category] || 'deed_focus';
          const iconSrc = (t.icon || t.customSymbol || t.iconImg) ? t : { icon: catFallbackIcon };
          const subtasks = Array.isArray(t.subtasks) ? t.subtasks : [];
          const subDoneCount = subtasks.filter(sub => S.isSubtaskDoneOn(t, sub, dateStr)).length;
          const isAddingSub = ctx && ctx.addingSubtaskFor === t.id;
          const isSubCollapsed = Boolean(ctx && ctx.collapsedTasks && ctx.collapsedTasks[t.id]) && !isAddingSub;
          const showSubPanel = (subtasks.length > 0 && !isSubCollapsed) || isAddingSub;
          const subPct = subtasks.length ? Math.round((subDoneCount / subtasks.length) * 100) : 0;
          return `
            <div class="check-row task-card-row ${done ? 'done' : ''} ${tColorCls} ${subtasks.length ? 'has-subtasks' : ''}"${tColorAttr}>
              <div class="task-card-main">
                <div class="check-left" data-action="toggle-task" data-task="${t.id}" style="cursor:pointer;">
                  <button class="checkbox ${done ? 'checked' : ''}">${A.icon('check', 'sm')}</button>
                  <div class="deed-glyph task-glyph">${A.renderItemIcon(iconSrc)}</div>
                  <div class="row-text">
                    <div class="row-title"><span>${esc(t.title)}</span></div>
                    <div class="row-sub tabular">
                      ${t.time ? `<span>${esc(t.time)}</span><span>·</span>` : ''}
                      <span>${esc(t.category || 'Personal')}</span>
                      ${t.recurrence && t.recurrence !== 'none' ? `<span>·</span><span>${esc(t.recurrence)}</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="row-right">
                  ${subtasks.length ? `
                    <button class="icon-btn subtask-toggle-btn ${isSubCollapsed ? 'is-collapsed' : ''}" data-action="toggle-task-subtasks" data-task="${t.id}" title="${isSubCollapsed ? 'Show subtasks' : 'Hide subtasks'}">
                      ${A.icon('chevDown', 'sm')}
                    </button>
                  ` : ''}
                  <button class="btn-sub-plus ${subtasks.length ? 'has-steps' : ''}" data-action="open-inline-subtask" data-task="${t.id}" title="Add subtask" aria-label="Add subtask">
                    ${A.icon('plus', 'sm')}${subtasks.length ? `<span class="sub-plus-cnt tabular">${subDoneCount}/${subtasks.length}</span>` : ''}
                  </button>
                  <button class="icon-btn" data-action="edit-task" data-task="${t.id}" title="Edit task, subtasks, icon &amp; color">${A.icon('edit', 'sm')}</button>
                  <button class="icon-btn" data-action="delete-task" data-task="${t.id}" title="Delete task">${A.icon('trash', 'sm')}</button>
                </div>
              </div>
              ${subtasks.length ? `<div class="subtask-mini-bar"><div class="subtask-mini-fill" style="width:${subPct}%;"></div></div>` : ''}
              ${showSubPanel ? `
                <div class="subtask-list">
                  ${subtasks.map(sub => {
                    const sDone = S.isSubtaskDoneOn(t, sub, dateStr);
                    return `
                      <div class="subtask-row ${sDone ? 'done' : ''}">
                        <button type="button" class="subtask-check-trigger" data-action="toggle-subtask" data-task="${t.id}" data-sub="${esc(sub.id)}">
                          <span class="subtask-box ${sDone ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                          <span class="subtask-title">${esc(sub.title)}</span>
                        </button>
                        <button type="button" class="icon-btn subtask-del-btn" data-action="delete-subtask" data-task="${t.id}" data-sub="${esc(sub.id)}" title="Remove subtask">${A.icon('close', 'sm')}</button>
                      </div>
                    `;
                  }).join('')}
                  ${isAddingSub ? `
                    <form class="subtask-quick-form" data-subtask-form="${t.id}">
                      <span class="subtask-box is-ghost" aria-hidden="true"></span>
                      <input class="subtask-quick-input" id="inlineSubtaskInput" type="text" maxlength="120" placeholder="Add subtask… (Enter to save, Esc to close)" autocomplete="off" />
                      <button class="btn soft xs" type="submit">Add</button>
                      <button class="icon-btn sm" type="button" data-action="close-inline-subtask" title="Close">${A.icon('close', 'sm')}</button>
                    </form>
                  ` : `
                    <button type="button" class="subtask-inline-add-link" data-action="open-inline-subtask" data-task="${t.id}">
                      ${A.icon('plus', 'sm')} Add subtask…
                    </button>
                  `}
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : `
          <div class="empty-note empty-illus-box">
            ${A.renderEmptyIllustration('tasks')}
            <div><strong>Clear schedule today</strong><span>Add a task, errand, study block, or reminder calmly above.</span></div>
          </div>
        `}
      </div>
    ` : '';

    const wisdomBlockHtml = showWisdomBar ? `
      <div class="wisdom-bar">
        <div class="wisdom-text">
          <em>${wisdom.text.includes('"') || wisdom.text.includes('“') ? esc(wisdom.text) : `&ldquo;${esc(wisdom.text)}&rdquo;`}</em>
          <span class="wisdom-source">— ${esc(wisdom.source)}</span>
        </div>
        <div class="wisdom-actions">
          <div class="wisdom-pager" aria-label="Cycle daily wisdom">
            <button class="icon-btn bordered sm" data-action="cycle-wisdom" data-delta="-1" title="Previous wisdom">${A.icon('chevLeft', 'sm')}</button>
            <span class="wisdom-idx tabular">${wisdom.index}/${wisdom.total}</span>
            <button class="icon-btn bordered sm" data-action="cycle-wisdom" data-delta="1" title="Next wisdom">${A.icon('chevRight', 'sm')}</button>
          </div>
          <button class="btn soft xs" data-action="open-sakina" style="flex-shrink:0;">
            ${A.icon('breath', 'sm')} Sakīnah
          </button>
        </div>
      </div>
    ` : '';

    const prayersBlockHtml = showFardSection ? `
      <div class="section-head">
        ${renderEditableSecTitle('today_prayers', 'Obligatory & Rawātib', 'prayer_dhuhr', `<span class="count-pill">${fardDone}/5 Farḍ</span>`)}
        <div class="seg-tabs">
          <button class="seg-btn ${settings.rawatibMode === 'compact' ? 'active' : ''}" data-action="set-rawatib-mode" data-mode="compact">Farḍ</button>
          <button class="seg-btn ${settings.rawatibMode === 'muakkadah' ? 'active' : ''}" data-action="set-rawatib-mode" data-mode="muakkadah">10 Muʾakkadah</button>
          <button class="seg-btn ${settings.rawatibMode === 'all' ? 'active' : ''}" data-action="set-rawatib-mode" data-mode="all">All Shāfiʿī</button>
        </div>
      </div>
      ${prayersContainerHtml}
    ` : '';

    const badgesBlockHtml = showIslamicBadges && allBadges.length ? `
      <div class="badges-row">
        ${allBadges.map(b => `<span class="badge ${b.ok ? 'ok' : b.accent ? 'accent' : b.fast ? 'fast' : ''}">${esc(b.label)}</span>`).join('')}
      </div>
    ` : '';

    return {
      settings,
      secOrder,
      showHeroCard,
      miniBarHtml,
      todayCustomizeHtml,
      welcomeCardHtml,
      heroHtml,
      stakesBannerHtml,
      badgesBlockHtml,
      wisdomBlockHtml,
      prayersBlockHtml,
      jumuahHtml,
      naflHtml,
      deedsHtml,
      tasksHtml,
    };
  }

  function renderSimpleToday(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayInfo = I.getActiveTodayInfo(settings);
    const todayStr = todayInfo.activeToday;
    const dateStr = ctx.selectedDate || todayStr;
    const dt = I.parseDateStr(dateStr);
    const isFriday = dt.getDay() === 5;
    const hijri = I.getHijriDate(dateStr, settings.hijriOffset);
    const times = I.getACJUTimes(dateStr, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
    const iqamah = I.getIqamahTimes(times, settings);
    const activeDeeds = S.getDeeds().filter(d => I.isDeedScheduledOn(d, dateStr, hijri));

    // 9-day clean horizontal date strip centered on selectedDate / today
    const stripDays = [];
    for (let off = -6; off <= 2; off++) {
      const ds = I.addDays(todayStr, off);
      const dObj = I.parseDateStr(ds);
      stripDays.push({
        ds,
        dow: gbFmt(dObj, { weekday: 'short' }).toUpperCase(),
        num: dObj.getDate(),
        isSelected: ds === dateStr,
        isToday: ds === todayStr,
      });
    }

    return `
      <div class="simple-mode-wrap" id="simpleTodayRoot">
        <div class="simple-top-header">
          <div style="width:42px;"></div>
          <div class="simple-date-center" data-action="pick-date" style="cursor:pointer;" title="Jump to any date">
            <h1>${esc(formatGregorian(dateStr, settings))}</h1>
            <p>${esc(hijri.formatted)}</p>
          </div>
          <button class="simple-add-fab" data-action="open-deed-modal" title="Add Custom Deed">${A.icon('plus', 'sm')}</button>
        </div>

        <div class="simple-date-strip" role="tablist" aria-label="Select date">
          ${stripDays.map(d => `
            <button class="simple-day-pill ${d.isSelected ? 'active' : ''} ${d.isToday ? 'is-today' : ''}" data-action="jump-date" data-date="${d.ds}">
              <span>${d.dow}</span>
              <strong class="tabular">${d.num}</strong>
            </button>
          `).join('')}
        </div>

        <div class="simple-sec-lbl">PRAYERS</div>
        <div class="simple-card-list">
          ${I.FARD_PRAYERS.map(p => {
            const log = S.getFard(dateStr, p.id);
            const st = log ? log.status : '';
            const dispName = (isFriday && p.fridayName) ? p.fridayName : p.name;
            const glyphKey = (isFriday && p.id === 'dhuhr') ? 'prayer_jumuah' : `prayer_${p.id}`;
            const statusDef = I.PRAYER_STATUSES.find(x => x.id === st);
            const timeTxt = times ? I.formatMinutes(times[p.id], settings.use24h) : '';
            const iqTxt = iqamah ? I.formatMinutes(iqamah[p.id], settings.use24h) : '';
            return `
              <div class="simple-row-card ${st ? 'status-' + st : ''}">
                <div class="simple-row-left" data-action="open-fard-modal" data-prayer="${p.id}" style="cursor:pointer;">
                  <div class="simple-row-ico">${A.icon(glyphKey, 'lg')}</div>
                  <div>
                    <div class="simple-row-name">${esc(dispName)}</div>
                    ${timeTxt ? `<div class="simple-row-sub tabular">${timeTxt}${iqTxt ? ` · Iqāmah ${iqTxt}` : ''}</div>` : ''}
                  </div>
                </div>
                <button class="dd-status-wing ${st ? 'is-' + st : 'is-empty'}" data-action="cycle-fard-wing" data-prayer="${p.id}" title="Tap to cycle status · Tap prayer for all options">
                  ${statusDef ? A.icon(statusDef.icon, 'lg') : A.icon('check', 'sm')}
                  <span>${esc(statusDef ? statusDef.short : 'Tap')}</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="simple-sec-lbl" style="margin-top:22px;">CUSTOM DEEDS</div>
        <div class="simple-card-list">
          ${activeDeeds.length ? activeDeeds.map(d => {
            const log = S.getDeedLog(dateStr, d.id);
            const itemColor = S.resolveItemColor(d);
            const isCounter = d.mode === 'counter';
            const count = log ? (Number(log.count) || 0) : 0;
            const target = Math.max(1, Number(d.target) || 1);
            const done = isCounter ? count >= target : Boolean(log && log.done);
            const partial = isCounter && count > 0 && !done;
            const wingCls = done ? 'is-jamaah' : partial ? 'is-ontime' : 'is-empty';
            return `
              <div class="simple-row-card ${itemColor ? 'has-item-color' : ''}" style="${itemColor ? `--item-color:${esc(itemColor)};` : ''}">
                <div class="simple-row-left" data-action="${isCounter ? 'open-deed-amount' : 'toggle-deed'}" data-deed="${d.id}" style="cursor:pointer;">
                  <div class="simple-row-ico">${A.renderItemIcon(d, 'lg')}</div>
                  <div style="min-width:0;">
                    <div class="simple-row-name">${esc(d.title)}</div>
                    <div class="simple-row-sub tabular">${isCounter ? `Goal: ${formatNumber(target)} ${esc(d.unit || '')}` : esc(d.category || 'Dīn')}</div>
                  </div>
                </div>
                <button class="dd-status-wing ${wingCls}" data-action="${isCounter ? 'open-deed-amount' : 'toggle-deed'}" data-deed="${d.id}" title="${isCounter ? 'Enter amount' : 'Toggle completed'}">
                  ${done ? A.icon('check', 'lg') : partial ? A.icon('clock', 'sm') : A.icon('plus', 'sm')}
                  <span class="tabular">${isCounter ? `${formatNumber(count)}${d.unit ? ' ' + esc(d.unit) : ''}` : (done ? 'Done' : 'Tap')}</span>
                </button>
              </div>
            `;
          }).join('') : '<div class="empty-note">Tap + above to add your daily deeds.</div>'}
        </div>

        <div style="display:flex;justify-content:center;margin-top:22px;">
          <button class="btn ghost xs" data-action="toggle-setting" data-key="simpleMode" title="Switch back to Full Mīzān Sanctuary">
            ${A.icon('sparkles', 'sm')} Switch to Full Sanctuary Mode
          </button>
        </div>
      </div>
    `;
  }

  function renderToday(ctx) {
    const settings = window.MizanStore.getSettings();
    if (settings.simpleMode) return renderSimpleToday(ctx);

    const p = buildTodayParts(ctx, false);
    const A = window.MizanArt;
    const secMap = {
      hero: (p.heroHtml + p.stakesBannerHtml + p.badgesBlockHtml).trim(),
      wisdom: p.wisdomBlockHtml.trim(),
      prayers: (p.prayersBlockHtml + p.jumuahHtml).trim(),
      nafl: p.naflHtml.trim(),
      deeds: p.deedsHtml.trim(),
      tasks: p.tasksHtml.trim(),
    };
    const renderedSections = p.secOrder
      .map(sid => secMap[sid] ? `<div class="today-sec-block" data-today-sec="${sid}">${secMap[sid]}</div>` : '')
      .filter(Boolean);

    const emptyAllHtml = !renderedSections.length ? `
      <div class="card" style="text-align:center;padding:28px 20px;">
        <div style="font-size:calc(15px * var(--text-scale, 1));font-weight:600;margin-bottom:6px;">All Today cards are hidden</div>
        <div style="font-size:calc(12.6px * var(--text-scale, 1));color:var(--text-3);margin-bottom:14px;">Re-enable any card anytime from Customize.</div>
        <button class="btn primary sm" data-action="toggle-today-customize">${A.icon('sparkles', 'sm')} Open Customize</button>
      </div>
    ` : '';

    return `
      <div id="todaySectionsRoot">
        ${!p.showHeroCard ? p.miniBarHtml : ''}
        ${p.todayCustomizeHtml}
        ${p.welcomeCardHtml}
        ${renderedSections.join('') || emptyAllHtml}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 1B: COMPACT PRAYER TIMES DISPLAY + MASJID TV MODE
  // =========================================================================
  function formatHMS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatMS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function computeMasjidTvState(times, iqamah, settings, ctx, nowDate) {
    const I = window.MizanIslamic;
    const now = nowDate || new Date();
    const isFriday = now.getDay() === 5;
    const curSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const dc = Object.assign({ tvShowIqamahCountdown: true, showIqamah: true }, (settings && settings.displayConfig) || {});

    if (!times) {
      return {
        iqamahActive: false,
        isPreview: false,
        iqPrayerId: null,
        iqPrayerName: '',
        iqPrayerAr: '',
        iqRemainingSec: 0,
        iqTotalSec: 1,
        iqElapsedPct: 0,
        iqClockStr: '00:00',
        nextSlot: { id: 'fajr', name: 'Fajr', arabic: 'الفَجْر', min: 300 },
        nextDiffSec: 0,
        nextCountdownStr: '00:00:00',
        nextAdhanTxt: '',
        nextIqTxt: '',
      };
    }

    const slots = [
      { id: 'fajr', name: 'Fajr', arabic: 'الفَجْر', min: times.fajr },
      { id: 'sunrise', name: 'Sunrise', arabic: 'الشُّرُوق', min: times.sunrise, isWindow: true },
      { id: 'dhuhr', name: isFriday ? 'Jumuʿah' : 'Ẓuhr', arabic: isFriday ? 'الجُمُعَة' : 'الظُّهْر', min: times.dhuhr },
      { id: 'asr', name: 'ʿAṣr', arabic: 'العَصْر', min: times.asr },
      { id: 'maghrib', name: 'Maghrib', arabic: 'المَغْرِب', min: times.maghrib },
      { id: 'isha', name: 'ʿIshāʾ', arabic: 'العِشَاء', min: times.isha },
    ];

    let nextSlot = null;
    let nextDiffSec = 0;
    for (let i = 0; i < slots.length; i++) {
      if (slots[i].min * 60 > curSec) {
        nextSlot = slots[i];
        nextDiffSec = slots[i].min * 60 - curSec;
        break;
      }
    }
    if (!nextSlot) {
      nextSlot = Object.assign({}, slots[0], { tomorrow: true });
      nextDiffSec = (86400 - curSec) + slots[0].min * 60;
    }

    let iqamahActive = false;
    let isPreview = false;
    let iqPrayer = null;
    let iqRemainingSec = 0;
    let iqTotalSec = 1;

    if (iqamah && dc.tvShowIqamahCountdown !== false) {
      for (const p of I.FARD_PRAYERS) {
        const adhanSec = times[p.id] * 60;
        const iqSec = iqamah[p.id] * 60;
        if (iqSec > adhanSec && curSec >= adhanSec && curSec < iqSec) {
          iqamahActive = true;
          iqPrayer = p;
          iqRemainingSec = iqSec - curSec;
          iqTotalSec = Math.max(1, iqSec - adhanSec);
          break;
        }
        if (iqSec < adhanSec) {
          const adjIq = iqSec + 86400;
          const adjCur = curSec < adhanSec ? curSec + 86400 : curSec;
          if ((adjIq - adhanSec) <= 5400 && adjCur >= adhanSec && adjCur < adjIq) {
            iqamahActive = true;
            iqPrayer = p;
            iqRemainingSec = adjIq - adjCur;
            iqTotalSec = Math.max(1, adjIq - adhanSec);
            break;
          }
        }
      }
    }

    if (!iqamahActive && Boolean(ctx && ctx.previewIqamahActive)) {
      const fardMatch = I.FARD_PRAYERS.find(p => p.id === nextSlot.id) || I.FARD_PRAYERS[1] || I.FARD_PRAYERS[0];
      iqPrayer = fardMatch;
      const iqCfg = (settings && settings.iqamah && settings.iqamah[iqPrayer.id]) || {};
      const defaultSec = Math.max(300, Math.min(1800, (Number(iqCfg.offset) || 15) * 60));
      if (ctx && Number.isFinite(ctx.previewIqamahEndsAt)) {
        iqRemainingSec = Math.max(0, Math.ceil((ctx.previewIqamahEndsAt - now.getTime()) / 1000));
        iqTotalSec = Math.max(1, Number(ctx.previewIqamahTotalSec) || defaultSec);
      } else {
        iqTotalSec = defaultSec;
        iqRemainingSec = Math.max(60, Math.round(defaultSec * 0.72));
      }
      iqamahActive = true;
      isPreview = true;
    }

    const iqPrayerName = iqPrayer ? ((isFriday && iqPrayer.fridayName) ? iqPrayer.fridayName : iqPrayer.name) : '';
    const iqPrayerAr = iqPrayer ? ((isFriday && iqPrayer.fridayArabic) ? iqPrayer.fridayArabic : iqPrayer.arabic) : '';
    const iqElapsedPct = iqamahActive
      ? Math.min(100, Math.max(0, Math.round(((iqTotalSec - iqRemainingSec) / Math.max(1, iqTotalSec)) * 100)))
      : 0;
    const nextAdhanTxt = I.formatMinutes(nextSlot.min, settings && settings.use24h);
    const nextIqTxt = (iqamah && iqamah[nextSlot.id] != null) ? I.formatMinutes(iqamah[nextSlot.id], settings && settings.use24h) : '';

    return {
      iqamahActive,
      isPreview,
      iqPrayerId: iqPrayer ? iqPrayer.id : null,
      iqPrayerName,
      iqPrayerAr,
      iqRemainingSec,
      iqTotalSec,
      iqElapsedPct,
      iqClockStr: formatMS(iqRemainingSec),
      nextSlot,
      nextDiffSec,
      nextCountdownStr: formatHMS(nextDiffSec),
      nextAdhanTxt,
      nextIqTxt,
    };
  }

  function renderDisplay(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const dc = Object.assign({
      layout: 'compact-grid',
      scale: 'compact',
      clockFont: 'serif',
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
    }, settings.displayConfig || {});

    const now = new Date();
    const todayInfo = I.getActiveTodayInfo(settings, now);
    const civilDateStr = todayInfo.civilToday;
    const activeDateStr = todayInfo.activeToday;
    const times = todayInfo.civilTimes || I.getACJUTimes(civilDateStr, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
    const iqamah = I.getIqamahTimes(times, settings);
    const nextInfo = I.getNextPrayerInfo(times, now);
    const hijri = I.getHijriDate(activeDateStr, settings.hijriOffset);
    const masjid = getActiveMasjidInfo(settings);
    const isFriday = now.getDay() === 5;
    const gregFull = gbFmt(now, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const clockStr = formatClockNow(settings.use24h, dc.showSeconds !== false);
    const tvState = computeMasjidTvState(times, iqamah, settings, ctx, now);

    const nextKey = nextInfo && nextInfo.next ? nextInfo.next.id : 'fajr';
    const nextIqMin = (iqamah && nextKey && iqamah[nextKey] != null) ? iqamah[nextKey] : null;
    const hadithKey = (nextKey === 'dhuhr' && isFriday) ? 'jumuah' : (I.SALAH_HADITHS[nextKey] ? nextKey : 'fajr');
    const activeHadith = I.SALAH_HADITHS[hadithKey];

    const layout = dc.layout || 'compact-grid';
    const isMasjidTv = layout === 'masjid-tv';
    const scale = dc.scale || 'compact';
    const clockFont = dc.clockFont || 'serif';

    const fardItems = times ? I.FARD_PRAYERS.map(p => {
      const dispName = (isFriday && p.fridayName) ? p.fridayName : p.name;
      const dispAr = (isFriday && p.fridayArabic) ? p.fridayArabic : p.arabic;
      const glyphKey = (isFriday && p.id === 'dhuhr') ? 'prayer_jumuah' : `prayer_${p.id}`;
      const isNext = nextInfo && nextInfo.next && nextInfo.next.id === p.id && !nextInfo.next.tomorrow;
      const isCur = nextInfo && nextInfo.current && nextInfo.current.id === p.id;
      const isIqNow = tvState.iqamahActive && tvState.iqPrayerId === p.id;
      const adhanTxt = I.formatMinutes(times[p.id], settings.use24h);
      const iqTxt = iqamah ? I.formatMinutes(iqamah[p.id], settings.use24h) : '';
      return { p, dispName, dispAr, glyphKey, isNext, isCur, isIqNow, adhanTxt, iqTxt };
    }) : [];

    const fardHtml = (layout === 'compact-grid' || isMasjidTv)
      ? `
        <div class="disp-fard-grid">
          ${fardItems.map(it => `
            <div class="disp-tile ${it.isNext ? 'is-next' : ''} ${it.isCur ? 'is-current' : ''}">
              <div class="disp-tile-top">
                <div class="disp-ico sm">${A.icon(it.glyphKey)}</div>
                ${it.isNext ? '<span class="disp-next-tag">Next</span>' : it.isCur ? '<span class="disp-cur-tag">Now</span>' : ''}
              </div>
              <div class="disp-tile-name">${esc(it.dispName)}</div>
              <div class="disp-tile-ar" data-arabic>${esc(it.dispAr)}</div>
              <div class="disp-tile-times tabular">
                <div>
                  <span class="disp-time-lbl">Adhān</span>
                  <strong class="disp-adhan-val">${it.adhanTxt}</strong>
                </div>
                ${dc.showIqamah ? `
                  <div class="disp-tile-iq">
                    <span class="disp-time-lbl">Iqāmah</span>
                    <strong class="disp-iq-val">${it.iqTxt}</strong>
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `
      : `
        <div class="disp-fard-list">
          ${fardItems.map(it => `
            <div class="disp-row ${it.isNext ? 'is-next' : ''} ${it.isCur ? 'is-current' : ''}">
              <div class="disp-row-left">
                <div class="disp-ico">${A.icon(it.glyphKey)}</div>
                <div class="disp-name-group">
                  <div class="disp-name">${esc(it.dispName)} ${it.isNext ? '<span class="disp-next-tag">Next</span>' : it.isCur ? '<span class="disp-cur-tag">Now</span>' : ''}</div>
                  <div class="disp-ar" data-arabic>${esc(it.dispAr)}</div>
                </div>
              </div>
              <div class="disp-times tabular">
                <div class="disp-time-col">
                  <span class="disp-time-lbl">Adhān</span>
                  <strong class="disp-adhan-val">${it.adhanTxt}</strong>
                </div>
                ${dc.showIqamah ? `
                  <div class="disp-time-col is-iq">
                    <span class="disp-time-lbl">Iqāmah</span>
                    <strong class="disp-iq-val">${it.iqTxt}</strong>
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;

    const extras = [];
    if (times) {
      if (dc.showSahar) extras.push({ icon: 'prayer_fajr', label: 'Saḥar Ends', ar: 'السَّحَر', time: I.formatMinutes(times.saharEnd, settings.use24h) });
      if (dc.showSunrise) extras.push({ icon: 'prayer_sunrise', label: 'Sunrise', ar: 'الشُّرُوق', time: I.formatMinutes(times.sunrise, settings.use24h) });
      if (dc.showDuha) extras.push({ icon: 'nafl_duha', label: 'Ṣalāt al-Ḍuḥā', ar: 'الضُّحَى', time: `${I.formatMinutes(times.duhaStart, settings.use24h)} – ${I.formatMinutes(times.duhaEnd, settings.use24h)}` });
      if (dc.showTahajjud) extras.push({ icon: 'nafl_tahajjud', label: 'Tahajjud · Last ⅓', ar: 'التَّهَجُّد', time: I.formatMinutes(times.lastThirdStart, settings.use24h) });
      if (dc.showTaraweeh && iqamah) extras.push({ icon: 'deed_qiyam', label: 'Tarāwīḥ', ar: 'التَّرَاوِيح', time: I.formatMinutes(iqamah.taraweeh, settings.use24h) });
    }

    const optChips = [
      ['showIqamah', 'Iqāmah Times'],
      ['showSeconds', 'Clock Seconds'],
      ['showMasjid', 'Masjid Name'],
      ['showSunrise', 'Sunrise'],
      ['showSahar', 'Saḥar Ends'],
      ['showDuha', 'Ṣalāt al-Ḍuḥā'],
      ['showTahajjud', 'Tahajjud (Last ⅓)'],
      ['showTaraweeh', 'Tarāwīḥ'],
      ['showHadith', 'Connected Ḥadīth'],
      ['tvShowIqamahCountdown', 'TV Iqāmah Countdown'],
      ['tvShowSunnahStrip', 'TV Sunnah Bar'],
      ['tvHijriLarge', 'Large Hijri Crest'],
    ];

    const clockCardHtml = `
      <section class="sanctuary-hero disp-clock-card">
        <div class="disp-clock tabular font-${clockFont}" id="displayClock">${esc(clockStr)}</div>
        <div class="disp-date-line">
          <span style="color:var(--accent-text);font-weight:700;">${esc(hijri.formatted)}</span>
          <span class="hijri-ar-tag" data-arabic>${esc(hijri.formattedArabic)}</span>
          <span class="disp-dot">·</span>
          <span>${esc(gregFull)}</span>
        </div>
        ${nextInfo ? `
          <div class="disp-next-banner tabular" id="displayNextPill">
            <span class="disp-next-kicker">Upcoming</span>
            <strong>${esc(nextInfo.next.name)}</strong>
            <span class="disp-next-cd" id="displayCountdown">in ${esc(nextInfo.countdown)}</span>
            <span>· Adhān ${I.formatMinutes(nextInfo.next.min, settings.use24h)}</span>
            ${dc.showIqamah && nextIqMin != null ? `<span>· Iqāmah ${I.formatMinutes(nextIqMin, settings.use24h)}</span>` : ''}
          </div>
        ` : ''}
      </section>
    `;

    if (ctx && ctx._embeddedPart === 'clock') return clockCardHtml;
    if (ctx && ctx._embeddedPart === 'grid') {
      return `
        <div>
          <div class="section-head">
            <div class="section-title">5-Prayer Adhān &amp; Iqāmah <span class="count-pill">${times ? esc(times.district.name) : ''}</span></div>
            <button class="btn ghost xs" data-tab="display">Full Display →</button>
          </div>
          ${fardHtml}
        </div>
      `;
    }

    const tvTitle = (dc.showMasjid && masjid && masjid.name)
      ? masjid.name
      : (times ? `${times.district.name} · ${times.district.zone}` : 'Mīzān Sanctuary');
    const tvSubTitle = (dc.showMasjid && masjid && masjid.name && times)
      ? `${times.district.name} · ${times.district.zone}`
      : (settings.locationMode === 'world' ? 'Worldwide Astronomical Timetable' : 'ACJU Shāfiʿī Timetable');

    const tvSunnahItems = times ? [
      { label: 'Saḥar', time: I.formatMinutes(times.saharEnd, settings.use24h), icon: 'prayer_fajr' },
      { label: 'Sunrise', time: I.formatMinutes(times.sunrise, settings.use24h), icon: 'prayer_sunrise' },
      { label: 'Ḍuḥā', time: I.formatMinutes(times.duhaStart, settings.use24h), icon: 'nafl_duha' },
      { label: 'Tahajjud', time: I.formatMinutes(times.lastThirdStart, settings.use24h), icon: 'nafl_tahajjud' },
      ...(dc.showTaraweeh && iqamah ? [{ label: 'Tarāwīḥ', time: I.formatMinutes(iqamah.taraweeh, settings.use24h), icon: 'deed_qiyam' }] : []),
    ] : [];

    const masjidTvStageHtml = `
      <div class="disp-tv-stage ${tvState.iqamahActive ? 'is-iqamah-mode' : ''}" id="masjidTvStage">
        <header class="tv-crest-bar">
          <div class="tv-crest-brand">
            <div class="tv-masjid-name">${A.icon('deed_masjid', 'sm')} <span>${esc(tvTitle)}</span></div>
            <div class="tv-masjid-sub">${esc(tvSubTitle)}</div>
          </div>
          <div class="tv-crest-dates ${dc.tvHijriLarge !== false ? 'is-large' : ''}">
            <div class="tv-hijri-row">
              <span class="tv-hijri-en">${esc(hijri.formatted)}</span>
              <span class="tv-hijri-ar" data-arabic>${esc(hijri.formattedArabic)}</span>
            </div>
            <div class="tv-greg-date">${esc(gregFull)}</div>
          </div>
          <div class="tv-crest-clock">
            <div class="tv-clock-val tabular font-${clockFont}" id="dispLiveClock">${esc(clockStr)}</div>
          </div>
        </header>

        <div class="tv-hero-stage">
          ${tvState.iqamahActive ? `
            <section class="tv-iqamah-hero ${tvState.isPreview ? 'is-preview' : ''}" id="tvIqamahHero" data-iq-prayer="${esc(tvState.iqPrayerId || '')}">
              <div class="tv-iqamah-ar" data-arabic>أَقِيمُوا الصَّلَاة</div>
              <div class="tv-iqamah-kicker">
                <span>IQĀMAH FOR ${esc(tvState.iqPrayerName.toUpperCase())}</span>
                ${tvState.isPreview ? '<span class="badge accent" style="font-size:calc(10.5px * var(--text-scale, 1));padding:2px 8px;">Preview</span>' : ''}
              </div>
              <div class="tv-iqamah-clock tabular" id="tvIqamahClock">${esc(tvState.iqClockStr)}</div>
              <div class="tv-iqamah-track">
                <div class="tv-iqamah-bar" id="tvIqamahBar" style="width:${tvState.iqElapsedPct}%;"></div>
              </div>
              <div class="tv-iqamah-reminder">Straighten the rows · Silence mobile phones</div>
            </section>
          ` : `
            <section class="tv-next-hero" id="tvNextHero">
              <div class="tv-next-kicker">
                <span>NEXT: ${esc(tvState.nextSlot.name.toUpperCase())}</span>
                ${tvState.nextSlot.arabic ? `<span class="deed-ar" data-arabic style="font-size:calc(20px * var(--text-scale, 1));">${esc(tvState.nextSlot.arabic)}</span>` : ''}
              </div>
              <div class="tv-next-countdown tabular" id="tvNextCountdown">${esc(tvState.nextCountdownStr)}</div>
              <div class="tv-next-times tabular">
                <span>${tvState.nextSlot.id === 'sunrise' ? 'Shurūq' : 'Adhān'} <strong>${esc(tvState.nextAdhanTxt)}</strong></span>
                ${dc.showIqamah && tvState.nextIqTxt ? `<span class="tv-sep">·</span><span>Iqāmah <strong class="is-accent">${esc(tvState.nextIqTxt)}</strong></span>` : ''}
              </div>
            </section>
          `}
        </div>

        <div class="tv-prayer-strip">
          ${fardItems.map(it => `
            <div class="tv-prayer-card ${it.isIqNow ? 'is-iqamah-active' : ''} ${it.isNext ? 'is-next' : ''} ${it.isCur ? 'is-current' : ''}">
              <div class="tv-prayer-top">
                <span class="tv-prayer-ico">${A.icon(it.glyphKey)}</span>
                ${it.isIqNow ? '<span class="disp-cur-tag">Iqāmah</span>' : it.isNext ? '<span class="disp-next-tag">Next</span>' : it.isCur ? '<span class="disp-cur-tag">Now</span>' : ''}
              </div>
              <div class="tv-prayer-name">${esc(it.dispName)}</div>
              <div class="tv-prayer-ar" data-arabic>${esc(it.dispAr)}</div>
              <div class="tv-prayer-times tabular">
                <div class="tv-time-pair">
                  <span class="disp-time-lbl">Adhān</span>
                  <strong class="tv-adhan-val">${it.adhanTxt}</strong>
                </div>
                ${dc.showIqamah !== false ? `
                  <div class="tv-time-pair is-iq">
                    <span class="disp-time-lbl">Iqāmah</span>
                    <strong class="tv-iq-val">${it.iqTxt}</strong>
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        ${dc.tvShowSunnahStrip !== false && tvSunnahItems.length ? `
          <footer class="tv-sunnah-bar tabular">
            ${tvSunnahItems.map(su => `
              <div class="tv-sunnah-item">
                <span class="tv-sunnah-ico">${A.icon(su.icon, 'sm')}</span>
                <span class="tv-sunnah-lbl">${esc(su.label)}</span>
                <strong class="tv-sunnah-val">${esc(su.time)}</strong>
              </div>
            `).join('')}
          </footer>
        ` : ''}
      </div>
    `;

    const isPreviewActive = Boolean(ctx && ctx.previewIqamahActive);

    return `
      <div class="display-shell layout-${layout} scale-${scale}" id="prayerDisplayRoot">
        <div class="disp-topbar">
          <div class="disp-loc-pills">
            ${times ? `<span class="badge">${A.icon('pin', 'sm')} ${esc(times.district.name)} · ${esc(times.district.zone)}</span>` : ''}
            ${dc.showMasjid && masjid && masjid.name ? `<span class="badge accent">${A.icon('deed_masjid', 'sm')} ${esc(masjid.name)}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
            <button class="btn ${isMasjidTv ? 'primary' : 'btn-pill-glass'} sm" data-action="set-display-val" data-key="layout" data-val="${isMasjidTv ? 'compact-grid' : 'masjid-tv'}" title="Toggle 16:9 Masjid TV Wall Display">
              ${A.icon('tv', 'sm')} TV Mode
            </button>
            <button class="btn ${isPreviewActive ? 'primary' : 'soft'} sm" data-action="toggle-preview-iqamah" title="Preview live Masjid Iqāmah countdown screen">
              ${A.icon('clock', 'sm')} ${isPreviewActive ? 'Stop Iqāmah' : 'Preview Iqāmah'}
            </button>
            <button class="btn ${ctx.displayCustomizeOpen ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-display-customize">
              ${A.icon('sliders', 'sm')} Layout &amp; Times
            </button>
            <button class="btn sm" data-action="toggle-fullscreen" title="Toggle Fullscreen Display (F11)">
              ${A.icon('fullscreen', 'sm')} Fullscreen
            </button>
          </div>
        </div>

        ${ctx.displayCustomizeOpen ? `
          <div class="card disp-customize-panel">
            <div class="disp-cust-row">
              <span class="disp-cust-lbl">Layout Style</span>
              <div class="seg-tabs">
                <button class="seg-btn ${layout === 'compact-grid' ? 'active' : ''}" data-action="set-display-val" data-key="layout" data-val="compact-grid">Compact Grid</button>
                <button class="seg-btn ${layout === 'classic-list' ? 'active' : ''}" data-action="set-display-val" data-key="layout" data-val="classic-list">Compact List</button>
                <button class="seg-btn ${layout === 'split-studio' ? 'active' : ''}" data-action="set-display-val" data-key="layout" data-val="split-studio">Split Studio</button>
                <button class="seg-btn ${layout === 'masjid-tv' ? 'active' : ''}" data-action="set-display-val" data-key="layout" data-val="masjid-tv">Masjid TV</button>
              </div>
            </div>
            <div class="disp-cust-row">
              <span class="disp-cust-lbl">Size &amp; Clock</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <div class="seg-tabs">
                  <button class="seg-btn ${scale === 'compact' ? 'active' : ''}" data-action="set-display-val" data-key="scale" data-val="compact">Compact</button>
                  <button class="seg-btn ${scale === 'balanced' ? 'active' : ''}" data-action="set-display-val" data-key="scale" data-val="balanced">Balanced</button>
                  <button class="seg-btn ${scale === 'wall' ? 'active' : ''}" data-action="set-display-val" data-key="scale" data-val="wall">Wall</button>
                </div>
                <div class="seg-tabs">
                  <button class="seg-btn ${clockFont !== 'sans' ? 'active' : ''}" data-action="set-display-val" data-key="clockFont" data-val="serif">Serif</button>
                  <button class="seg-btn ${clockFont === 'sans' ? 'active' : ''}" data-action="set-display-val" data-key="clockFont" data-val="sans">Sans</button>
                </div>
              </div>
            </div>
            <div class="divider" style="margin:8px 0;"></div>
            <div class="chip-wrap" style="margin-bottom:${dc.showTaraweeh ? '8px' : '0'};">
              ${optChips.map(([key, lbl]) => `
                <button class="chip ${dc[key] ? 'active' : ''}" data-action="toggle-display-opt" data-key="${key}">
                  ${dc[key] ? '✓ ' : ''}${lbl}
                </button>
              `).join('')}
            </div>
            ${dc.showTaraweeh ? `
              <div class="disp-cust-row" style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border);">
                <span class="disp-cust-lbl">Tarāwīḥ after ʿIshāʾ Iqāmah</span>
                <div class="seg-tabs">
                  ${[10, 15, 20, 30].map(m => `
                    <button class="seg-btn ${Number(dc.taraweehOffsetMin || 15) === m ? 'active' : ''}" data-action="set-display-taraweeh" data-val="${m}">+${m}m</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${isMasjidTv ? masjidTvStageHtml : `
          <div class="disp-main-body">
            ${clockCardHtml}
            ${fardHtml}
          </div>

          ${extras.length ? `
            <div class="disp-extras-grid">
              ${extras.map(ex => `
                <div class="disp-extra-card">
                  <div class="disp-extra-top">
                    <span class="disp-extra-ico">${A.icon(ex.icon, 'sm')}</span>
                    <span class="disp-extra-lbl">${esc(ex.label)}</span>
                    <span class="disp-extra-ar" data-arabic>${esc(ex.ar)}</span>
                  </div>
                  <div class="disp-extra-time tabular">${esc(ex.time)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        `}

        ${dc.showHadith && activeHadith ? `
          <div class="card disp-hadith-card">
            <div class="disp-hadith-text">${esc(activeHadith.text)}</div>
            <div class="disp-hadith-src">— ${esc(activeHadith.source)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 1C: HILĀL CALENDAR & QIBLAH FINDER
  // =========================================================================
  function renderCalendar(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const sub = ctx.calSub || 'hilal';

    const headerHtml = (ctx && ctx._embeddedWidget) ? '' : `
      <div class="page-header">
        <div>
          <h1 class="page-title">${sub === 'qiblah' ? 'Qiblah Compass Finder' : 'Hilāl Lunar Calendar'} <span class="deed-ar" data-arabic style="font-size:calc(21px * var(--text-scale, 1));margin-left:8px;color:var(--accent-text);">${sub === 'qiblah' ? 'القِبْلَة' : 'الهِلَال'}</span></h1>
          <p class="page-sub">${sub === 'qiblah' ? 'Great-Circle bearing to the Holy Kaʿbah with live magnetometer compass & haptic alignment.' : 'ACJU Hijri calendar with Ayyām al-Bīḍ, Sunnah fasts, Ramaḍān, ʿĪd & daily prayer overview.'}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${sub !== 'qiblah' ? `
            <button class="btn ${ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.calendar ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-tab-customize" data-tkey="calendar" title="Customize Hilāl Calendar sections">
              ${A.icon('sliders', 'sm')} Customize
            </button>
          ` : ''}
          <div class="seg-tabs">
            <button class="seg-btn ${sub !== 'qiblah' ? 'active' : ''}" data-action="set-cal-sub" data-sub="hilal">${A.icon('hilal', 'sm')} Hilāl Calendar</button>
            <button class="seg-btn ${sub === 'qiblah' ? 'active' : ''}" data-action="set-cal-sub" data-sub="qiblah">${A.icon('qiblah', 'sm')} Qiblah Finder</button>
          </div>
        </div>
      </div>
    `;

    if (sub === 'qiblah') {
      const [lat, lng] = I.getDistrictCoords(settings.districtId, settings);
      const qInfo = I.getQiblahInfo(lat, lng);
      const acju = window.ACJU_DATA;
      const distObj = settings.locationMode === 'world'
        ? { name: settings.worldCityName || 'Custom Location', zone: 'Worldwide' }
        : (acju && acju.districts ? (acju.districts.find(d => d.id === settings.districtId) || acju.districts[0]) : { name: 'Colombo', zone: 'Zone 01' });
      const heading = Number.isFinite(ctx.compassHeading) ? ctx.compassHeading : 0;
      const diff = (((qInfo.bearing - heading) + 540) % 360) - 180;
      const aligned = Math.abs(diff) <= 4;
      const hasNativeSensor = Boolean(window.MizanAndroid && typeof window.MizanAndroid.hasCompass === 'function' && window.MizanAndroid.hasCompass());
      const isLive = Boolean(ctx.compassLive);

      const guideText = aligned
        ? 'Aligned with the Holy Kaʿbah ✓'
        : diff > 0
        ? `Turn right ${Math.round(Math.abs(diff))}° toward Qiblah`
        : `Turn left ${Math.round(Math.abs(diff))}° toward Qiblah`;

      // Generate compass tick marks around 360°
      let ticksSvg = '';
      for (let deg = 0; deg < 360; deg += 15) {
        const major = deg % 90 === 0;
        const med = deg % 45 === 0 && !major;
        const r1 = major ? 102 : med ? 107 : 112;
        const r2 = 120;
        const rad = (deg - 90) * Math.PI / 180;
        const x1 = 135 + r1 * Math.cos(rad);
        const y1 = 135 + r1 * Math.sin(rad);
        const x2 = 135 + r2 * Math.cos(rad);
        const y2 = 135 + r2 * Math.sin(rad);
        ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${major ? 'var(--text)' : 'var(--border-strong)'}" stroke-width="${major ? 2.2 : 1.1}" opacity="${major ? 0.9 : 0.65}" />`;
      }

      return `
        <div>
          ${headerHtml}
          <section class="sanctuary-hero qiblah-hero ${aligned ? 'is-aligned' : ''}" id="qiblahHero">
            <div class="qiblah-status-pill ${aligned ? 'is-aligned' : ''}" id="qiblahStatus">
              ${A.icon('qiblah', 'sm')} <span>${esc(guideText)}</span>
            </div>

            <div class="qiblah-stage">
              <div class="qiblah-top-caret" aria-hidden="true">▲</div>
              <div class="qiblah-dial-shell">
                <svg class="qiblah-rose" id="qiblahRose" viewBox="0 0 270 270" width="270" height="270" style="transform: rotate(${(-heading).toFixed(1)}deg);">
                  <defs>
                    <linearGradient id="kaabahArmGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#F6D365"/>
                      <stop offset="100%" stop-color="#D49724"/>
                    </linearGradient>
                  </defs>
                  <circle cx="135" cy="135" r="124" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
                  <circle cx="135" cy="135" r="92" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 4"/>
                  <circle cx="135" cy="135" r="56" fill="none" stroke="var(--border)" stroke-width="0.9" opacity="0.7"/>
                  ${ticksSvg}
                  <text x="135" y="47" text-anchor="middle" class="qiblah-cardinal is-north">N</text>
                  <text x="225" y="140" text-anchor="middle" class="qiblah-cardinal">E</text>
                  <text x="135" y="233" text-anchor="middle" class="qiblah-cardinal">S</text>
                  <text x="45" y="140" text-anchor="middle" class="qiblah-cardinal">W</text>

                  <!-- Golden Qiblah Bearing Needle fixed at exact bearing from True North -->
                  <g transform="rotate(${qInfo.bearing} 135 135)">
                    <line x1="135" y1="135" x2="135" y2="30" stroke="#F6D365" stroke-width="3.6" stroke-linecap="round"/>
                    <polygon points="135,16 127,34 143,34" fill="#F6D365"/>
                    <!-- Miniature Kaʿbah Icon at Qiblah Tip -->
                    <rect x="126.5" y="38" width="17" height="17" rx="3" fill="#141216" stroke="#F6D365" stroke-width="1.6"/>
                    <line x1="127" y1="43.5" x2="143" y2="43.5" stroke="#F6D365" stroke-width="2"/>
                  </g>
                  <circle cx="135" cy="135" r="9" fill="var(--bg-card)" stroke="var(--accent-bright)" stroke-width="2.5"/>
                  <circle cx="135" cy="135" r="3" fill="var(--accent-bright)"/>
                </svg>
              </div>
            </div>

            <div class="qiblah-metrics tabular">
              <div class="qiblah-metric">
                <span>Qiblah Bearing</span>
                <strong>${qInfo.bearing}° ${qInfo.cardinal}</strong>
              </div>
              <div class="qiblah-metric">
                <span>Phone Heading</span>
                <strong id="qiblahDeg">${Math.round(heading)}°</strong>
              </div>
              <div class="qiblah-metric">
                <span>Distance to Makkah</span>
                <strong>${qInfo.distKm.toLocaleString('en-US')} km</strong>
              </div>
              <div class="qiblah-metric">
                <span>District</span>
                <strong>${esc(distObj.name)}</strong>
              </div>
            </div>

            <div class="qiblah-controls">
              ${hasNativeSensor || isLive ? `
                <div class="badge ok">${A.icon('check', 'sm')} Live Magnetometer Active · Hold phone flat &amp; wave in figure-8 to calibrate</div>
              ` : `
                <div style="width:100%;max-width:400px;margin:0 auto;">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:calc(11.8px * var(--text-scale, 1));color:var(--text-3);margin-bottom:6px;">
                    <span>Compass Preview (Live sensor activates automatically on Android)</span>
                    <button class="btn soft xs" data-action="align-qiblah-sim" data-bearing="${qInfo.bearing}">Align to Qiblah</button>
                  </div>
                  <input type="range" id="qiblahSimSlider" min="0" max="359" value="${Math.round(heading)}" style="width:100%;accent-color:var(--accent-bright);" />
                </div>
              `}
            </div>
          </section>
        </div>
      `;
    }

    // HILĀL CALENDAR SUB-VIEW
    const todayDt = I.parseDateStr(todayStr);
    const calYear = ctx.calYear != null ? ctx.calYear : todayDt.getFullYear();
    const calMonth = ctx.calMonth != null ? ctx.calMonth : todayDt.getMonth();
    const cal = I.getMonthCalendar(calYear, calMonth, settings);
    const pickedDate = ctx.calPickedDate || todayStr;
    const pickedHijri = I.getHijriDate(pickedDate, settings.hijriOffset);
    const pickedTimes = I.getACJUTimes(pickedDate, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
    const pickedIqamah = I.getIqamahTimes(pickedTimes, settings);
    const pickedBadges = I.getIslamicDayBadges(pickedDate, pickedHijri);
    const milestones = I.getUpcomingMilestones(todayStr, settings);
    const monthTitle = gbFmt(new Date(calYear, calMonth, 1), { month: 'long', year: 'numeric' });
    const monthShort = gbFmt(new Date(calYear, calMonth, 1), { month: 'short' });
    const firstValidCell = cal.cells.find(Boolean);
    const lastValidCell = cal.cells[cal.cells.length - 1];
    const hijriArRange = firstValidCell && lastValidCell
      ? (firstValidCell.hijri.month === lastValidCell.hijri.month
        ? `${firstValidCell.hijri.monthArabic} ${I.toArabicDigits(firstValidCell.hijri.year)} هـ`
        : `${firstValidCell.hijri.monthArabic} – ${lastValidCell.hijri.monthArabic}`)
      : '';
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayHijriNow = I.getHijriDate(todayStr, settings.hijriOffset);
    const lunarNow = A.getMoonInfo(todayHijriNow.day);

    const lunarBannerHtml = `
        <!-- Interactive Lunar Phase Showcase Strip -->
        <div class="card lunar-banner-card" data-action="open-lunar-showcase" data-hijri-day="${todayHijriNow.day}" style="margin-bottom:14px;cursor:pointer;" title="Click to open interactive 30-day lunar phase observatory">
          <div class="lunar-banner-left">
            <div class="lunar-banner-orb">${A.renderLunarShowcaseSVG(todayHijriNow.day, 68)}</div>
            <div style="min-width:0;">
              <div class="lunar-banner-kicker">
                <span>${esc(lunarNow.name)}</span>
                <span class="deed-ar" data-arabic style="font-size:calc(16px * var(--text-scale, 1));color:var(--accent-text);">${esc(lunarNow.arabic)}</span>
                ${lunarNow.isWhiteDay ? '<span class="badge fast" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">Ayyām al-Bīḍ</span>' : ''}
              </div>
              <div class="lunar-banner-title tabular">${esc(todayHijriNow.formatted)} · ${lunarNow.illum}% Illuminated</div>
              <div class="lunar-banner-sub">
                Day ${todayHijriNow.day} of lunar cycle · ${lunarNow.daysToFull === 0 ? 'Full Badr Moon tonight' : `${lunarNow.daysToFull}d to Full Badr`} · ${lunarNow.daysToNew}d to next Hilāl
              </div>
            </div>
          </div>
          <button class="btn soft sm" type="button" data-action="open-lunar-showcase" data-hijri-day="${todayHijriNow.day}">
            ${A.icon('sparkles', 'sm')} Explore 30-Day Phases
          </button>
        </div>
    `;

    const hilalCalCardHtml = `
        <div class="card hilal-cal-card" style="margin-bottom:14px;">
          <div class="hilal-cal-head">
            <div class="hilal-cal-title-col">
              <div class="hilal-month-title">
                <span class="hilal-hijri-range-txt">${esc(cal.hijriRange)}</span>
                ${hijriArRange ? `<span class="deed-ar hilal-hijri-ar" data-arabic>${esc(hijriArRange)}</span>` : ''}
              </div>
              <div class="hilal-greg-sub">${esc(monthTitle)} · Hilāl Offset ${settings.hijriOffset >= 0 ? '+' : ''}${settings.hijriOffset}d</div>
            </div>
            <div class="hilal-nav-fixed">
              <button class="icon-btn bordered" data-action="shift-cal-month" data-delta="-1" aria-label="Previous month">${A.icon('chevLeft', 'sm')}</button>
              <button class="btn soft sm" data-action="cal-today">Today</button>
              <button class="icon-btn bordered" data-action="shift-cal-month" data-delta="1" aria-label="Next month">${A.icon('chevRight', 'sm')}</button>
            </div>
          </div>

          <div class="hilal-weekdays">
            ${weekdays.map((w, idx) => `<div class="${idx === 5 ? 'is-fri' : ''}">${w}</div>`).join('')}
          </div>

          <div class="hilal-grid">
            ${cal.cells.map(c => {
              if (!c) return '<div class="hilal-cell is-empty"></div>';
              const isToday = c.dateStr === todayStr;
              const isPicked = c.dateStr === pickedDate;
              const f = c.fast;
              const isWhite = !f.isForbidden && !f.isRamadan && (c.hijri.day === 13 || c.hijri.day === 14 || c.hijri.day === 15);
              const isSpecial = f.isEidFitr || f.isEidAdha || (c.hijri.month === 12 && c.hijri.day === 9) || (c.hijri.month === 1 && c.hijri.day === 10);

              let fardCount = 0;
              for (const p of I.FARD_PRAYERS) {
                const lg = S.getFard(c.dateStr, p.id);
                if (lg && (lg.status === 'jamaah' || lg.status === 'ontime' || lg.status === 'late' || lg.status === 'excused')) fardCount++;
              }

              const tagCls = f.isRamadan ? 'is-ramadan' : isSpecial ? 'is-special' : isWhite ? 'is-white' : f.isSunnahFast ? 'is-fast' : '';
              const showGregPill = c.gregDay === 1;
              return `
                <button class="hilal-cell ${isToday ? 'is-today' : ''} ${isPicked ? 'is-picked' : ''} ${c.isFriday ? 'is-fri' : ''} ${c.hijri.day === 1 ? 'is-new-hijri' : ''} ${tagCls}"
                  data-action="pick-cal-day" data-date="${c.dateStr}" title="Hilāl: ${esc(c.hijri.formatted)} | Gregorian: ${c.gregDay} ${esc(monthTitle)}">
                  <div class="hilal-cell-top">
                    <span class="hilal-greg-num ${showGregPill ? 'is-pill' : ''} tabular">${c.gregDay}${showGregPill ? ' ' + esc(monthShort) : ''}</span>
                    <span class="hilal-hday-ar" data-arabic>${c.hijriDayAr}</span>
                  </div>
                  <div class="hilal-hday tabular">
                    <span>${c.hijri.day}</span>
                  </div>
                  <div class="hilal-cell-foot">
                    ${c.hijri.day === 1 ? `<span class="hilal-mtag">${esc(c.hijri.monthName.slice(0, 3))}</span>` : ''}
                    <div class="hilal-dots">
                      ${f.isRamadan ? '<span class="hdot ramadan" title="Ramaḍān"></span>' : ''}
                      ${isWhite ? '<span class="hdot white" title="Ayyām al-Bīḍ"></span>' : ''}
                      ${!isWhite && f.isSunnahFast ? '<span class="hdot fast" title="Sunnah Fast"></span>' : ''}
                      ${isSpecial ? '<span class="hdot special" title="Special Islamic Day"></span>' : ''}
                      ${fardCount > 0 ? `<span class="hdot logged" title="${fardCount}/5 Farḍ logged"></span>` : ''}
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="hilal-legend">
            <span><i class="hdot ramadan"></i> Ramaḍān</span>
            <span><i class="hdot white"></i> Ayyām al-Bīḍ (13–15)</span>
            <span><i class="hdot fast"></i> Sunnah Fast</span>
            <span><i class="hdot special"></i> ʿĪd / ʿArafah / ʿĀshūrāʾ</span>
            <span><i class="hdot logged"></i> Prayers Logged</span>
          </div>
        </div>
    `;

    const dayInspectorHtml = `
        <!-- Selected Day Inspector -->
        <div class="card hilal-inspector" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:11px;">
              <button class="moon-orb-btn" data-action="open-lunar-showcase" data-hijri-day="${pickedHijri.day}" title="Explore moon phase for day ${pickedHijri.day}">
                ${A.renderMoonPhaseSVG(pickedHijri.day, 42)}
              </button>
              <div>
                <div style="font-size:calc(15px * var(--text-scale, 1));font-weight:700;">${esc(formatGregorian(pickedDate, settings))}</div>
                <div style="font-size:calc(12.4px * var(--text-scale, 1));color:var(--text-2);display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <span>${esc(pickedHijri.formatted)}</span>
                  <span class="hijri-ar-tag" data-arabic>${esc(pickedHijri.formattedArabic)}</span>
                </div>
              </div>
            </div>
            <button class="btn primary sm" data-action="jump-date" data-date="${pickedDate}">Open in Today →</button>
          </div>

          ${pickedBadges.length ? `
            <div class="badges-row" style="margin-bottom:10px;">
              ${pickedBadges.map(b => `<span class="badge ${b.accent ? 'accent' : b.fast ? 'fast' : ''}">${esc(b.label)}</span>`).join('')}
            </div>
          ` : ''}

          ${pickedTimes ? `
            <div class="acju-grid">
              ${[
                ['Fajr', pickedTimes.fajr, pickedIqamah && pickedIqamah.fajr, 'prayer_fajr'],
                ['Sunrise', pickedTimes.sunrise, null, 'prayer_sunrise'],
                ['Ẓuhr', pickedTimes.dhuhr, pickedIqamah && pickedIqamah.dhuhr, 'prayer_dhuhr'],
                ['ʿAṣr', pickedTimes.asr, pickedIqamah && pickedIqamah.asr, 'prayer_asr'],
                ['Maghrib', pickedTimes.maghrib, pickedIqamah && pickedIqamah.maghrib, 'prayer_maghrib'],
                ['ʿIshāʾ', pickedTimes.isha, pickedIqamah && pickedIqamah.isha, 'prayer_isha'],
              ].map(([nm, tm, iq, ico]) => `
                <div class="acju-slot">
                  <div class="acju-slot-ico">${A.icon(ico)}</div>
                  <span class="acju-slot-name">${nm}</span>
                  <span class="acju-slot-time">${I.formatMinutes(tm, settings.use24h)}</span>
                  ${iq != null ? `<span class="acju-slot-iq">Iq. ${I.formatMinutes(iq, settings.use24h)}</span>` : '<span class="acju-slot-iq acju-slot-iq-sub">Shurūq</span>'}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
    `;

    const upcomingEventsHtml = `
        <!-- Upcoming Islamic Milestones -->
        <div class="card" style="margin-bottom:14px;">
          <div style="margin-bottom:11px;">${renderEditableSecTitle('calendar_upcoming_events', 'Upcoming Islamic Milestones', 'hilal')}</div>
          <div class="milestone-list">
            ${milestones.map(ms => `
              <div class="milestone-row" data-action="pick-cal-day" data-date="${ms.dateStr}" style="cursor:pointer;">
                <div style="min-width:0;">
                  <div style="font-size:calc(13.2px * var(--text-scale, 1));font-weight:600;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span>${esc(ms.title)}</span>
                    <span class="deed-ar" data-arabic style="font-size:calc(16px * var(--text-scale, 1));">${esc(ms.ar)}</span>
                  </div>
                  <div style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);">${esc(ms.hijri.formatted)} · ${esc(ms.dateStr)}</div>
                </div>
                <span class="badge ${ms.daysAway === 0 ? 'ok' : ms.badge === 'ʿĪd' || ms.badge === 'Obligatory' ? 'accent' : 'fast'} tabular" style="flex-shrink:0;">
                  ${ms.daysAway === 0 ? 'Today' : ms.daysAway === 1 ? 'Tomorrow' : `In ${ms.daysAway}d`}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
    `;

    const calSectionsMap = {
      lunar_banner: lunarBannerHtml,
      hilal_cal: hilalCalCardHtml,
      day_inspector: dayInspectorHtml,
      upcoming_events: upcomingEventsHtml,
    };
    const calOrder = (ctx && ctx._embeddedWidget)
      ? TAB_SECTION_DEFS.calendar.map(d => ({ id: d.id, enabled: true }))
      : S.getTabSections('calendar', TAB_SECTION_DEFS.calendar.map(d => d.id));
    const calCustDrawer = (!(ctx && ctx._embeddedWidget) && ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.calendar)
      ? renderTabCustomizeDrawer('calendar', 'Customize Hilāl Calendar Sections')
      : '';

    return `
      <div>
        ${headerHtml}
        ${calCustDrawer}
        ${calOrder.filter(it => it.enabled).map(it => calSectionsMap[it.id] || '').join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 2: HABITS
  // =========================================================================
  function computeGoodHabitStats(habit, todayStr) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    let done30 = 0;
    let weekDone = 0;
    let streak = 0;
    let streakOpen = true;
    const dots14 = [];

    for (let i = 0; i < 30; i++) {
      const d = I.addDays(todayStr, -i);
      const log = S.getHabitLog(d, habit.id);
      const done = Boolean(log && log.done);
      if (done) done30++;
      if (i < 7 && done) weekDone++;
      if (i < 14) dots14.unshift({ date: d, cls: done ? 'good' : '' });
      if (streakOpen) {
        if (done) streak++;
        else if (i > 0) streakOpen = false;
      }
    }
    return { done30, rate30: Math.round((done30 / 30) * 100), weekDone, streak, dots14 };
  }

  function computeBadHabitStats(habit, todayStr) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    let slipDays30 = 0;
    let urges30 = 0;
    let cleanStreak = 0;
    let counting = true;
    const dots14 = [];
    const created = habit.createdDate || todayStr;

    for (let i = 0; i < 30; i++) {
      const d = I.addDays(todayStr, -i);
      const log = S.getHabitLog(d, habit.id);
      const slips = (log && Array.isArray(log.slips)) ? log.slips.length : 0;
      const urges = (log && Number(log.urgesResisted)) || 0;
      urges30 += urges;
      if (slips > 0) slipDays30++;
      if (i < 14) {
        if (slips > 0) dots14.unshift({ date: d, cls: 'slip' });
        else if (d >= created) dots14.unshift({ date: d, cls: 'clean' });
        else dots14.unshift({ date: d, cls: '' });
      }
      if (counting) {
        if (slips > 0) counting = false;
        else if (d >= created) cleanStreak++;
        else counting = false;
      }
    }
    const trackedDays = Math.max(1, Math.min(30, Math.floor((I.parseDateStr(todayStr) - I.parseDateStr(created)) / 86400000) + 1));
    const cleanRate = Math.max(0, Math.round(((trackedDays - slipDays30) / trackedDays) * 100));
    return { cleanStreak, cleanRate, urges30, slipDays30, dots14 };
  }

  function renderHabits(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayStr = ctx.selectedDate || I.getActiveTodayStr(settings);
    const goodHabitsAll = S.getHabits('good');
    const badHabitsAll = S.getHabits('bad');
    const habitCats = S.getHabitCategories();
    const activeCat = ctx.habitCategory || 'All';
    const goodHabits = activeCat === 'All' ? goodHabitsAll : goodHabitsAll.filter(h => (h.category || 'Personal') === activeCat);
    const badHabits = activeCat === 'All' ? badHabitsAll : badHabitsAll.filter(h => (h.category || 'Recovery') === activeCat);
    const subTab = ctx.habitSubTab || 'all';

    const buildHabitSubParts = (h, blurCls) => {
      const hSubs = S.getHabitSubtasks(h.id);
      const hSubDoneCount = hSubs.filter(sub => S.isHabitSubtaskDone(todayStr, h.id, sub.id)).length;
      const isAddingHSub = Boolean(ctx && ctx.addingHabitSubFor === h.id);
      const isHSubCollapsed = Boolean(ctx && ctx.collapsedHabitSubs && ctx.collapsedHabitSubs[h.id]) && !isAddingHSub;
      const showHSubPanel = (hSubs.length > 0 && !isHSubCollapsed) || isAddingHSub;
      const hSubPct = hSubs.length ? Math.round((hSubDoneCount / hSubs.length) * 100) : 0;
      const btnHtml = `
        <button class="btn-sub-plus ${hSubs.length ? 'has-steps' : ''}" data-action="open-inline-habit-sub" data-habit="${h.id}"
          title="Add subtask (resets daily)" aria-label="Add subtask for ${esc(h.title)}">
          ${A.icon('plus', 'sm')}${hSubs.length ? `<span class="sub-plus-cnt tabular">${hSubDoneCount}/${hSubs.length}</span>` : ''}
        </button>
      `;
      const blockHtml = showHSubPanel ? `
        <div class="habit-subtasks-wrap ${blurCls || ''}">
          ${hSubs.length ? `<div class="subtask-mini-bar" style="margin-bottom:7px;"><div class="subtask-mini-fill" style="width:${hSubPct}%;"></div></div>` : ''}
          <div class="subtask-list is-habit-subs">
            ${hSubs.map(sub => {
              const sDone = S.isHabitSubtaskDone(todayStr, h.id, sub.id);
              return `
                <div class="subtask-row ${sDone ? 'done' : ''}">
                  <button type="button" class="subtask-check-trigger" data-action="toggle-habit-sub" data-habit="${h.id}" data-sub="${esc(sub.id)}">
                    <span class="subtask-box ${sDone ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                    <span class="subtask-title">${esc(sub.title)}</span>
                  </button>
                  <button type="button" class="icon-btn subtask-del-btn" data-action="delete-habit-sub" data-habit="${h.id}" data-sub="${esc(sub.id)}" title="Remove subtask">${A.icon('close', 'sm')}</button>
                </div>
              `;
            }).join('')}
            ${isAddingHSub ? `
              <form class="subtask-quick-form" data-habit-sub-form="${h.id}">
                <span class="subtask-box is-ghost" aria-hidden="true"></span>
                <input class="subtask-quick-input" id="inlineHabitSubInput" type="text" maxlength="100" placeholder="Add subtask for ${esc(h.title)}… (resets daily)" autocomplete="off" />
                <button class="btn soft xs" type="submit">Add</button>
                <button class="icon-btn sm" type="button" data-action="close-inline-habit-sub" title="Close">${A.icon('close', 'sm')}</button>
              </form>
            ` : `
              <button type="button" class="subtask-inline-add-link" data-action="open-inline-habit-sub" data-habit="${h.id}">
                ${A.icon('plus', 'sm')} Add subtask…
              </button>
            `}
          </div>
        </div>
      ` : '';
      return { btnHtml, blockHtml };
    };

    const renderGoodCard = (h) => {
      const log = S.getHabitLog(todayStr, h.id);
      const done = Boolean(log && log.done);
      const st = computeGoodHabitStats(h, todayStr);
      const itemColor = S.resolveItemColor(h);
      const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';
      const colorCls = itemColor ? 'has-item-color' : '';
      const subParts = buildHabitSubParts(h, '');
      return `
        <div class="habit-card ${done ? 'is-done-today' : ''} ${colorCls}"${colorAttr}>
          <div class="habit-top">
            <div style="display:flex;gap:11px;align-items:flex-start;min-width:0;">
              <div class="deed-glyph" style="${done && !itemColor ? 'background:var(--accent-soft);border-color:var(--accent-border);color:var(--accent-bright);' : ''}">${A.renderItemIcon(h)}</div>
              <div>
                <div class="habit-title">
                  <span>${esc(h.title)}</span>
                  <span class="prayer-reason-chip">${itemColor ? `<span class="cat-color-dot" style="background:${esc(itemColor)};"></span>` : ''}${esc(h.category || 'Habit')}</span>
                </div>
                ${h.motivation ? `<div class="habit-desc">${esc(h.motivation)}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
              <button class="btn ${done ? 'primary' : ''} sm" data-action="toggle-good-habit" data-habit="${h.id}">
                ${done ? A.icon('check', 'sm') + ' Done' : 'Mark Done'}
              </button>
              ${subParts.btnHtml}
              <button class="icon-btn" data-action="edit-habit" data-habit="${h.id}" title="Edit habit &amp; color">${A.icon('edit', 'sm')}</button>
            </div>
          </div>
          <div class="habit-stats tabular">
            <span><strong>${st.rate30}%</strong> 30-day consistency</span>
            <span><strong>${st.weekDone}/${h.targetPerWeek || 7}</strong> last 7 days</span>
            <span>${A.icon('flame', 'sm')} <strong>${st.streak}d</strong> streak</span>
          </div>
          <div class="mini-dots" title="Past 14 days">
            ${st.dots14.map(d => `<div class="mini-dot ${d.cls}" title="${d.date}"></div>`).join('')}
          </div>
          ${subParts.blockHtml}
        </div>
      `;
    };

    const showRepl = settings.showHabitReplacement !== false;
    const replLabel = String(settings.habitReplacementLabel || 'Sunnah / Action').trim() || 'Sunnah / Action';
    const replCol = String(settings.habitReplacementColor || '').trim();
    const showPen = settings.showHabitPenalty !== false;
    const penLabel = String(settings.habitPenaltyLabel || 'Muʿāqabah').trim() || 'Muʿāqabah';
    const penCol = String(settings.habitPenaltyColor || '').trim();

    // Recovery-card guardrail line: a quiet tinted label (tap/click to rename or recolour it
    // in place) followed by the habit's own text in a softened version of the same tint.
    // Colour is per habit (h.replColor / h.penColor); empty = follow the all-habits colour.
    const guardLine = (kind, label, globalCol, text, blurCls, h) => {
      const own = String((kind === 'repl' ? h.replColor : h.penColor) || '').trim();
      const col = own || globalCol;
      const colVar = col === 'match' ? 'var(--text-2)' : (col ? esc(col) : (kind === 'repl' ? 'var(--accent-text)' : 'var(--warn)'));
      return `<div class="habit-desc hg-line ${blurCls} ${col === 'match' ? 'is-match' : ''} ${own ? 'has-own-col' : ''}" data-hg="${kind}" data-habit-id="${esc(h.id)}" style="--hg-col:${colVar};">`
        + `<button type="button" class="hg-tag" data-kind="${kind}" data-habit-id="${esc(h.id)}" title="Rename or recolour this label" aria-label="Edit label: ${esc(label)}">${esc(label)}</button>`
        + `<span class="hg-text">${esc(text)}</span></div>`;
    };

    const renderBadCard = (h) => {
      const log = S.getHabitLog(todayStr, h.id) || {};
      const slipsToday = Array.isArray(log.slips) ? log.slips.length : 0;
      const urgesToday = Number(log.urgesResisted) || 0;
      const st = computeBadHabitStats(h, todayStr);
      const isMasked = Boolean(settings.privacyBlur || h.private);
      const isRevealed = Boolean(ctx.revealedHabits && ctx.revealedHabits[h.id]);
      const blurCls = (isMasked && !isRevealed) ? 'habit-blur' : '';
      const itemColor = S.resolveItemColor(h);
      const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';
      const colorCls = itemColor ? 'has-item-color' : '';
      const subParts = buildHabitSubParts(h, blurCls);
      return `
        <div class="habit-card ${isMasked ? 'is-masked' : ''} ${isRevealed ? 'is-revealed' : ''} ${colorCls}"${colorAttr}>
          <div class="habit-top">
            <div style="display:flex;gap:11px;align-items:flex-start;min-width:0;">
              <div class="deed-glyph">${A.renderItemIcon(h)}</div>
              <div>
                <div class="habit-title">
                  <span class="${blurCls}">${esc(h.title)}</span>
                  <span class="prayer-reason-chip">${itemColor ? `<span class="cat-color-dot" style="background:${esc(itemColor)};"></span>` : ''}${esc(h.category || 'Recovery')}</span>
                  ${h.private ? `<span class="privacy-chip">${A.icon('lock', 'sm')} Private</span>` : ''}
                </div>
                ${h.motivation ? `<div class="habit-desc ${blurCls}">${esc(h.motivation)}</div>` : ''}
                ${showRepl && h.replacement ? guardLine('repl', replLabel, replCol, h.replacement, blurCls, h) : ''}
                ${showPen && settings.enableStakes !== false && h.slipPenalty ? guardLine('pen', penLabel, penCol, h.slipPenalty, blurCls, h) : ''}
              </div>
            </div>
            <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
              ${isMasked ? `
                <button class="icon-btn ${isRevealed ? 'subtle-accent' : ''}" data-action="toggle-peek-habit" data-habit="${h.id}" title="${isRevealed ? 'Re-blur habit' : 'Peek / Reveal habit'}">
                  ${A.icon(isRevealed ? 'eyeOff' : 'eye', 'sm')}
                </button>
              ` : ''}
              ${subParts.btnHtml}
              <button class="icon-btn" data-action="edit-habit" data-habit="${h.id}" title="Edit habit &amp; color">${A.icon('edit', 'sm')}</button>
            </div>
          </div>
          <div class="habit-stats tabular ${blurCls}">
            <span>${A.icon('shield', 'sm')} <strong>${st.cleanStreak}d</strong> clean</span>
            <span><strong>${st.cleanRate}%</strong> clean rate</span>
            <span><strong>${st.urges30}</strong> urges resisted (30d)</span>
            ${slipsToday > 0 ? `<span style="color:var(--muted-red);"><strong>${slipsToday}</strong> slip logged today</span>` : `<span style="color:var(--ok);">Clean today</span>`}
          </div>
          <div class="mini-dots ${blurCls}" title="Past 14 days">
            ${st.dots14.map(d => `<div class="mini-dot ${d.cls}" title="${d.date}"></div>`).join('')}
          </div>
          ${subParts.blockHtml}
          <div class="habit-actions">
            <button class="btn soft sm" data-action="resist-urge" data-habit="${h.id}">
              ${A.icon('shield', 'sm')} +1 Urge Resisted ${urgesToday ? `(${urgesToday})` : ''}
            </button>
            <button class="btn brass sm" data-action="open-sakina">
              ${A.icon('breath', 'sm')} Ride Out Urge
            </button>
            <button class="btn sm" data-action="open-slip-modal" data-habit="${h.id}">
              Log Slip &amp; Reset
            </button>
          </div>
        </div>
      `;
    };

    if (ctx && ctx._embeddedPart === 'good') {
      return `
        <div>
          <div class="section-head">
            ${renderEditableSecTitle('habits_good_habits', 'Good Habits to Build', 'habits', `<span class="count-pill">${goodHabitsAll.length}</span>`)}
            <button class="btn sm" data-action="open-habit-modal">${A.icon('plus', 'sm')} New Habit</button>
          </div>
          <div class="habit-grid">
            ${goodHabitsAll.length ? goodHabitsAll.map(renderGoodCard).join('') : '<div class="empty-note">Add your first good habit to start building steady daily momentum.</div>'}
          </div>
        </div>
      `;
    }
    if (ctx && ctx._embeddedPart === 'bad') {
      return `
        <div>
          <div class="section-head">
            ${renderEditableSecTitle('habits_bad_habits', 'Bad Habits & Recovery', 'shield', `<span class="count-pill">${badHabitsAll.length}</span>`)}
            <div class="section-actions">
              <button class="btn sm ${settings.privacyBlur ? 'soft' : ''}" data-action="toggle-privacy-blur">
                ${A.icon(settings.privacyBlur ? 'eyeOff' : 'eye', 'sm')} ${settings.privacyBlur ? 'Blur: On' : 'Blur'}
              </button>
              <button class="btn sm" data-action="open-habit-modal">${A.icon('plus', 'sm')} New</button>
            </div>
          </div>
          <div class="habit-grid">
            ${badHabitsAll.length ? badHabitsAll.map(renderBadCard).join('') : '<div class="empty-note">Track habits you want to leave — with urge victories, Sakīnah breathing, and accountability.</div>'}
          </div>
        </div>
      `;
    }

    const habitExtraCustHtml = `
      <div class="today-order-box">
        <span class="cust-sub-lbl" style="display:block;margin-bottom:4px;">Recovery Card Labels &amp; Colors (Rename, Tint, or Toggle Off)</span>
        <span class="cust-hint">Tip: you can also tap a label right on any recovery card to edit it there.</span>
        <div class="habit-label-cust-grid">
          <div class="habit-label-cust-row">
            <button class="switch sm" role="switch" aria-checked="${showRepl ? 'true' : 'false'}" data-action="toggle-setting" data-key="showHabitReplacement" title="Show or hide replacement action line"></button>
            <input class="input sm-input" id="habitReplLabelInput" data-setting-text="habitReplacementLabel" type="text" maxlength="32" value="${esc(replLabel)}" placeholder="Sunnah / Action" ${showRepl ? '' : 'disabled style="opacity:0.45;"'} />
            ${renderGuardrailColorControls('habitReplacementColor', replCol, !showRepl)}
          </div>
          <div class="habit-label-cust-row">
            <button class="switch sm" role="switch" aria-checked="${showPen ? 'true' : 'false'}" data-action="toggle-setting" data-key="showHabitPenalty" title="Show or hide accountability penalty line"></button>
            <input class="input sm-input" id="habitPenLabelInput" data-setting-text="habitPenaltyLabel" type="text" maxlength="32" value="${esc(penLabel)}" placeholder="Muʿāqabah" ${showPen ? '' : 'disabled style="opacity:0.45;"'} />
            ${renderGuardrailColorControls('habitPenaltyColor', penCol, !showPen)}
          </div>
        </div>
      </div>
    `;

    const habitSecOrder = S.getTabSections('habits', TAB_SECTION_DEFS.habits.map(d => d.id));
    const habitGoodSecHtml = (subTab === 'all' || subTab === 'good') ? `
      <div class="section-head">
        ${renderEditableSecTitle('habits_good_habits', 'Good Habits to Build', 'habits', `<span class="count-pill">${goodHabits.length}</span>`)}
      </div>
      <div class="habit-grid">
        ${goodHabits.length ? goodHabits.map(renderGoodCard).join('') : `<div class="empty-note empty-illus-box">${A.renderEmptyIllustration('habits')}<div><strong>No good habits yet</strong><span>Add your first good habit to build steady daily momentum.</span></div></div>`}
      </div>
    ` : '';
    const habitBadSecHtml = (subTab === 'all' || subTab === 'bad') ? `
      <div class="section-head">
        ${renderEditableSecTitle('habits_bad_habits', 'Bad Habits to Leave (Tawbah & Recovery)', 'shield', `<span class="count-pill">${badHabits.length}</span>`)}
      </div>
      <div class="habit-grid">
        ${badHabits.length ? badHabits.map(renderBadCard).join('') : `<div class="empty-note empty-illus-box">${A.renderEmptyIllustration('habits')}<div><strong>Clean slate</strong><span>Track habits you want to leave — with urge victories, Sakīnah breathing, and constructive accountability.</span></div></div>`}
      </div>
    ` : '';
    const habitSecMap = { good_habits: habitGoodSecHtml, bad_habits: habitBadSecHtml };

    return `
      <div>
        <div class="page-header">
          <div>
            <h1 class="page-title">Habits &amp; Self-Mastery</h1>
            <p class="page-sub">Steady consistency over perfection. Build what brings light, gently leave what drains peace.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.habits ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-tab-customize" data-tkey="habits" title="Customize sections &amp; card labels">
              ${A.icon('sliders', 'sm')} Customize
            </button>
            <button class="btn sm ${settings.privacyBlur ? 'soft' : ''}" data-action="toggle-privacy-blur" title="Blur all bad habit details instantly">
              ${A.icon(settings.privacyBlur ? 'eyeOff' : 'eye', 'sm')} ${settings.privacyBlur ? 'Privacy Blur: On' : 'Privacy Blur'}
            </button>
            <button class="btn primary sm" data-action="open-habit-modal">${A.icon('plus', 'sm')} New Habit</button>
          </div>
        </div>

        ${(ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.habits) ? renderTabCustomizeDrawer('habits', 'Customize Habits Tab & Guardrail Labels', habitExtraCustHtml) : ''}

        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div class="seg-tabs">
            <button class="seg-btn ${subTab === 'all' ? 'active' : ''}" data-action="set-habit-tab" data-sub="all">All (${goodHabits.length + badHabits.length})</button>
            <button class="seg-btn ${subTab === 'good' ? 'active' : ''}" data-action="set-habit-tab" data-sub="good">Build Good (${goodHabits.length})</button>
            <button class="seg-btn ${subTab === 'bad' ? 'active' : ''}" data-action="set-habit-tab" data-sub="bad">Leave Bad (${badHabits.length})</button>
          </div>
          <button class="btn soft sm" data-action="open-category-modal" data-kind="habit" title="Add, color-code, or delete habit categories">${A.icon('palette', 'sm')} Manage Categories</button>
        </div>

        <div class="chip-wrap" style="margin-bottom:14px;">
          <button class="chip ${activeCat === 'All' ? 'active' : ''}" data-action="set-habit-cat" data-cat="All">All Categories</button>
          ${habitCats.map(c => {
            const cCol = S.getCategoryColor(c);
            return `
              <button class="chip ${activeCat === c ? 'active' : ''}" data-action="set-habit-cat" data-cat="${esc(c)}" style="${cCol ? `--chip-col:${esc(cCol)};` : ''}">
                ${cCol ? `<span class="cat-color-dot" style="background:${esc(cCol)};"></span>` : ''}${esc(c)}
              </button>
            `;
          }).join('')}
        </div>

        ${habitSecOrder.filter(it => it.enabled).map(it => habitSecMap[it.id] || '').join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 3: DEEDS, REWARDS & STAKES, PRESETS, QADA & PHYSICAL MISBAHA
  // =========================================================================
  function renderDeeds(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const deeds = S.getDeeds();
    const qada = S.getQadaCounts();
    const totalQada = Object.values(qada).reduce((a, b) => a + b, 0);
    const todayStr = I.getActiveTodayStr(settings);

    const allTasbihPresets = S.getAllTasbihPresets();
    const customAdhkar = S.getCustomAdhkar();
    const tasbihPreset = allTasbihPresets.find(p => p.id === ctx.tasbihId) || allTasbihPresets[0];
    const tCount = ctx.tasbihCount || 0;
    const dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const presetGroups = ['All', ...Array.from(new Set(A.PRESET_DEEDS.map(p => p.group)))];
    const activeGroup = ctx.presetGroup || 'All';
    const existingTitles = new Set(deeds.map(d => (d.title || '').toLowerCase()));
    const filteredPresets = A.PRESET_DEEDS.filter(p => activeGroup === 'All' || p.group === activeGroup);

    const pts = S.getPointsBalance();
    const shop = S.getRewardShop();
    const pendingRewards = S.getStakeEvents('reward', 'pending');
    const pendingPenalties = S.getStakeEvents('penalty', 'pending');

    const stakesSectionHtml = (settings.enableStakes !== false || (ctx && ctx._embeddedPart === 'stakes')) ? `
          <div class="section-head">
            ${renderEditableSecTitle('deeds_stakes', 'Rewards & Accountability Vault', 'scale')}
            <button class="btn soft sm" data-action="open-reward-modal">${A.icon('plus', 'sm')} Add Reward</button>
          </div>
          <div class="card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <div>
                <div style="font-size:calc(13.5px * var(--text-scale, 1));font-weight:600;">Personal Stakes &amp; Self-Accountability (Muʿāqabah)</div>
                <div style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-3);">Attach rewards or constructive penalties (extra Ṣadaqah, 2 rakʿahs Nafl, Istighfār) to any deed via its edit icon.</div>
              </div>
              <span class="points-pill">${A.icon('trophy', 'sm')} ${pts} pts available</span>
            </div>

            ${pendingRewards.length ? `
              <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
                ${pendingRewards.map(ev => `
                  <div class="stake-row is-reward">
                    <div>
                      <div style="font-size:calc(12px * var(--text-scale, 1));font-weight:600;color:var(--brass);">Unlocked Reward · ${esc(ev.sourceTitle)}</div>
                      <div style="font-size:calc(12.8px * var(--text-scale, 1));">${esc(ev.text)}</div>
                    </div>
                    <button class="btn brass xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="completed">Claim ✓</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${pendingPenalties.length ? `
              <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
                ${pendingPenalties.map(ev => `
                  <div class="stake-row is-penalty">
                    <div>
                      <div style="font-size:calc(12px * var(--text-scale, 1));font-weight:600;color:var(--warn);">Pending Accountability · ${esc(ev.sourceTitle)}</div>
                      <div style="font-size:calc(12.8px * var(--text-scale, 1));">${esc(ev.text)}</div>
                    </div>
                    <div style="display:flex;gap:5px;">
                      <button class="btn soft xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="completed">Fulfilled ✓</button>
                      <button class="btn ghost xs" data-action="resolve-stake" data-stake-id="${esc(ev.id)}" data-resolution="dismissed">×</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="font-size:calc(12.2px * var(--text-scale, 1));color:var(--ok);margin-bottom:12px;">No pending penalties — clean slate!</div>
            `}

            <div class="section-title" style="margin-bottom:9px;">Personal Reward Shop</div>
            <div class="reward-shop-grid">
              ${shop.map(rw => {
                const canAfford = pts >= (Number(rw.cost) || 0);
                return `
                  <div class="reward-shop-card">
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                      <div style="display:flex;gap:9px;align-items:center;min-width:0;">
                        <div class="deed-glyph">${A.renderItemIcon(rw)}</div>
                        <div style="min-width:0;">
                          <div style="font-size:calc(13px * var(--text-scale, 1));font-weight:600;line-height:1.25;">${esc(rw.title)}</div>
                          <div style="font-size:calc(11px * var(--text-scale, 1));color:var(--text-3);">${esc(rw.note || '')}${rw.claimedCount ? ` · Claimed ${rw.claimedCount}×` : ''}</div>
                        </div>
                      </div>
                      <div style="display:flex;gap:2px;flex-shrink:0;">
                        <button class="icon-btn" data-action="open-reward-modal" data-reward-id="${esc(rw.id)}" title="Edit reward &amp; icon">${A.icon('edit', 'sm')}</button>
                        <button class="icon-btn" data-action="delete-reward" data-reward-id="${esc(rw.id)}" title="Remove">${A.icon('trash', 'sm')}</button>
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="stake-badge-inline">${rw.cost} pts</span>
                      <button class="btn ${canAfford ? 'primary' : ''} xs" data-action="claim-shop-reward" data-reward-id="${esc(rw.id)}" ${canAfford ? '' : 'disabled style="opacity:0.48;"'}>
                        ${canAfford ? 'Redeem' : `Need ${rw.cost - pts} more`}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : '';

    const misbahahSectionHtml = `
        <div class="section-head">
          ${renderEditableSecTitle('deeds_misbahah', 'Physical Misbaḥah · Dhikr Ring', 'deed_adhkar')}
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
            <select class="select" id="tasbihSelect" style="width:auto;max-width:260px;padding:5px 32px 5px 10px;font-size:calc(12.5px * var(--text-scale, 1));">
              ${customAdhkar.length ? `
                <optgroup label="My Custom Adhkār">
                  ${customAdhkar.map(p => `<option value="${esc(p.id)}" ${p.id === tasbihPreset.id ? 'selected' : ''}>★ ${esc(p.title)} (${p.target}×)</option>`).join('')}
                </optgroup>
              ` : ''}
              <optgroup label="Prophetic Adhkār">
                ${I.TASBIH_PRESETS.map(p => `<option value="${p.id}" ${p.id === tasbihPreset.id ? 'selected' : ''}>${esc(p.group)}: ${esc(p.title)} (${p.target}×)</option>`).join('')}
              </optgroup>
            </select>
            <button class="btn soft sm" data-action="open-dhikr-modal" title="Add your own custom dhikr to the Misbaḥah">
              ${A.icon('plus', 'sm')} Add Dhikr
            </button>
          </div>
        </div>
        <div class="tasbih-box">
          ${tasbihPreset.isCustom ? `
            <div class="tasbih-custom-bar">
              <span class="badge accent" style="font-size:calc(10.5px * var(--text-scale, 1));">My Custom Dhikr · ${esc(tasbihPreset.group || 'Personal')}</span>
              <div style="display:flex;gap:4px;">
                <button class="icon-btn bordered sm" data-action="open-dhikr-modal" data-dhikr-id="${esc(tasbihPreset.id)}" title="Edit this custom dhikr">${A.icon('edit', 'sm')}</button>
                <button class="icon-btn bordered sm" data-action="delete-custom-dhikr" data-dhikr-id="${esc(tasbihPreset.id)}" title="Delete this custom dhikr">${A.icon('trash', 'sm')}</button>
              </div>
            </div>
          ` : ''}
          ${tasbihPreset.arabic ? `<div class="tasbih-ar" data-arabic>${esc(tasbihPreset.arabic)}</div>` : ''}
          <div class="tasbih-en">${esc(tasbihPreset.title)}</div>
          <div id="tasbihRingHost">${A.renderTasbihBeadRing(tCount, tasbihPreset.target)}</div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button class="btn sm" data-action="reset-tasbih">Reset</button>
            <button class="btn soft sm" data-action="log-tasbih-to-today">
              ${A.icon('check', 'sm')} Log +${tCount || tasbihPreset.target}× to Today's Dhikr
            </button>
          </div>
        </div>
    `;

    const qadaSectionHtml = `
        <div class="section-head">
          ${renderEditableSecTitle('deeds_qada', 'Qaḍāʾ (Make-Up Prayer Queue)', 'clock', `<span class="count-pill">${totalQada} remaining</span>`)}
          <button class="btn ghost sm" data-action="open-qada-bulk">Set Past Counts</button>
        </div>
        <div class="qada-grid">
          ${I.FARD_PRAYERS.map(p => {
            const c = qada[p.id] || 0;
            return `
              <div class="qada-card">
                <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-weight:600;font-size:calc(13.2px * var(--text-scale, 1));">
                  <span style="color:var(--accent-bright);">${A.icon('prayer_' + p.id, 'sm')}</span>
                  <span>${esc(p.name)}</span>
                </div>
                <div class="qada-count">${c}</div>
                <div style="display:flex;justify-content:center;gap:6px;">
                  <button class="btn soft sm" data-action="adjust-qada" data-prayer="${p.id}" data-delta="-1" ${c <= 0 ? 'disabled style="opacity:0.4;"' : ''}>−1 Prayed</button>
                  <button class="btn sm" data-action="adjust-qada" data-prayer="${p.id}" data-delta="1">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
    `;

    if (ctx && ctx._embeddedPart === 'stakes') return `<div>${stakesSectionHtml}</div>`;
    if (ctx && ctx._embeddedPart === 'misbahah') return `<div>${misbahahSectionHtml}</div>`;
    if (ctx && ctx._embeddedPart === 'qada') return `<div>${qadaSectionHtml}</div>`;

    const presetsSectionHtml = `
        <div class="section-head">
          ${renderEditableSecTitle('deeds_presets', 'One-Tap Preset Deeds Library', 'sparkles', `<span class="count-pill">${A.PRESET_DEEDS.length} presets</span>`)}
        </div>
        <div class="chip-wrap" style="margin-bottom:10px;">
          ${presetGroups.map(g => `
            <button class="chip ${activeGroup === g ? 'active' : ''}" data-action="set-preset-group" data-group="${esc(g)}">${esc(g)}</button>
          `).join('')}
        </div>
        <div class="preset-grid">
          ${filteredPresets.map(p => {
            const added = existingTitles.has(p.title.toLowerCase());
            const pIdx = A.PRESET_DEEDS.indexOf(p);
            return `
              <div class="preset-card">
                <div class="preset-left">
                  <div class="preset-ico">${A.icon(p.icon)}</div>
                  <div style="min-width:0;">
                    <div class="preset-title">${esc(p.title)}</div>
                    ${p.arabic ? `<div class="deed-ar" data-arabic style="font-size:calc(15px * var(--text-scale, 1));">${esc(p.arabic)}</div>` : ''}
                    <div class="preset-sub">
                      ${p.mode === 'counter' ? `${p.target} ${esc(p.unit)}/day` : 'Daily check'} · ${esc(p.category)}
                    </div>
                  </div>
                </div>
                <button class="btn ${added ? 'ghost' : 'soft'} xs" data-action="add-preset-deed" data-preset-idx="${pIdx}" ${added ? 'disabled style="opacity:0.55;"' : ''}>
                  ${added ? 'Added' : '+ Add'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
    `;

    const manageDeedsSectionHtml = (() => {
      const deedCats = S.getDeedCategories();
      const activeDeedCat = ctx.deedCategory || 'All';
      const visibleDeeds = activeDeedCat === 'All' ? deeds : deeds.filter(d => (d.category || 'Dīn') === activeDeedCat);
      return `
        <div class="section-head">
          ${renderEditableSecTitle('deeds_manage_deeds', 'Your Active & Custom Deeds', 'deeds', `<span class="count-pill">${visibleDeeds.length}/${deeds.length}</span>`)}
          <button class="btn soft sm" data-action="open-category-modal" data-kind="deed" title="Add, color-code, or delete deed categories">${A.icon('palette', 'sm')} Manage Categories</button>
        </div>
        <div class="chip-wrap" style="margin-bottom:10px;">
          <button class="chip ${activeDeedCat === 'All' ? 'active' : ''}" data-action="set-deed-cat" data-cat="All">All Categories</button>
          ${deedCats.map(c => {
            const cCol = S.getCategoryColor(c);
            return `
              <button class="chip ${activeDeedCat === c ? 'active' : ''}" data-action="set-deed-cat" data-cat="${esc(c)}" style="${cCol ? `--chip-col:${esc(cCol)};` : ''}">
                ${cCol ? `<span class="cat-color-dot" style="background:${esc(cCol)};"></span>` : ''}${esc(c)}
              </button>
            `;
          }).join('')}
        </div>
        <div style="font-size:calc(11.4px * var(--text-scale, 1));color:var(--text-3);margin-bottom:8px;">
          Use <strong>↑ / ↓</strong> or drag the handle to reorder how deeds appear on Today.
        </div>
        <div class="item-list" id="manageDeedsList">
          ${visibleDeeds.length ? visibleDeeds.map((d, dIdx) => {
            const daysTxt = d.fastType === 'ramadan'
              ? 'Ramaḍān only (Month 9)'
              : d.fastType === 'sunnah'
              ? 'Valid Sunnah fast dates only'
              : (d.days && d.days.length === 7)
              ? 'Every day'
              : (d.days || []).map(i => dayLabels[i]).join(', ') + (d.whiteDays ? ' + White Days' : '');
            const life = S.getDeedTotals(d.id, null, todayStr);
            const hasStake = settings.enableStakes !== false && d.stake && d.stake.enabled;
            const itemColor = S.resolveItemColor(d);
            const colorCls = itemColor ? 'has-item-color' : '';
            const rowStyle = `${d.enabled ? '' : 'opacity:0.52;'}${itemColor ? `--item-color:${esc(itemColor)};` : ''}`;
            return `
              <div class="check-row ${colorCls}" data-deed-row="${d.id}" draggable="true" style="${rowStyle}">
                <div class="check-left">
                  <span class="drag-handle" title="Drag to reorder">${A.icon('grip', 'sm')}</span>
                  <button class="switch" role="switch" aria-checked="${d.enabled ? 'true' : 'false'}" data-action="toggle-deed-enabled" data-deed="${d.id}" title="Show/hide in Today"></button>
                  <div class="deed-glyph">${A.renderItemIcon(d)}</div>
                  <div class="row-text">
                    <div class="row-title">
                      <span>${esc(d.title)}</span>
                      ${d.arabic ? `<span class="deed-ar" data-arabic>${esc(d.arabic)}</span>` : ''}
                      ${hasStake ? `<span class="stake-badge-inline">+${d.stake.points || 0} pts</span>` : ''}
                    </div>
                    <div class="row-sub">
                      <span style="display:inline-flex;align-items:center;gap:4px;">${itemColor ? `<span class="cat-color-dot" style="background:${esc(itemColor)};"></span>` : ''}${esc(d.category || 'Dīn')}</span>
                      <span>·</span>
                      <span>${d.mode === 'counter' ? `${d.target} ${esc(d.unit || '')}/day` : 'Daily tick'}</span>
                      <span>·</span>
                      <span>${esc(daysTxt)}</span>
                      ${life.total > 0 ? `<span>·</span><span style="color:var(--accent-bright);">${formatNumber(life.total)} ${esc(d.unit || '×')} total</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="row-right">
                  <div class="reorder-btns">
                    <button class="icon-btn bordered sm" data-action="move-deed" data-deed="${d.id}" data-dir="-1" ${dIdx === 0 ? 'disabled style="opacity:0.35;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                    <button class="icon-btn bordered sm" data-action="move-deed" data-deed="${d.id}" data-dir="1" ${dIdx === visibleDeeds.length - 1 ? 'disabled style="opacity:0.35;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                  </div>
                  ${hasStake && d.stake.penaltyText ? `<button class="btn ghost xs" data-action="trigger-deed-penalty" data-deed="${d.id}" title="Log missed stake penalty now">Missed?</button>` : ''}
                  <button class="icon-btn" data-action="edit-deed" data-deed="${d.id}" title="Edit icon, color, unit &amp; stakes">${A.icon('edit', 'sm')}</button>
                  <button class="icon-btn" data-action="delete-deed" data-deed="${d.id}" title="Delete">${A.icon('trash', 'sm')}</button>
                </div>
              </div>
            `;
          }).join('') : '<div class="empty-note">No deeds in this category yet. Create one or switch to All Categories.</div>'}
        </div>
      `;
    })();

    const deedsSecOrder = S.getTabSections('deeds', TAB_SECTION_DEFS.deeds.map(d => d.id));
    const deedsSecMap = {
      stakes: stakesSectionHtml,
      misbahah: misbahahSectionHtml,
      qada: qadaSectionHtml,
      presets: presetsSectionHtml,
      manage_deeds: manageDeedsSectionHtml,
    };

    return `
      <div>
        <div class="page-header">
          <div>
            <h1 class="page-title">Deeds, Stakes &amp; Misbaḥah</h1>
            <p class="page-sub">Quantified custom deeds, rewards &amp; accountability, Qaḍāʾ ledger, and physical Tasbīḥ ring.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${settings.enableStakes !== false ? `<span class="points-pill">${A.icon('trophy', 'sm')} ${pts} Mīzān pts</span>` : ''}
            <button class="btn ${ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.deeds ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-tab-customize" data-tkey="deeds" title="Customize Deeds &amp; Stakes sections">
              ${A.icon('sliders', 'sm')} Customize
            </button>
            <button class="btn primary sm" data-action="open-deed-modal">${A.icon('plus', 'sm')} Custom Deed</button>
          </div>
        </div>

        ${(ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.deeds) ? renderTabCustomizeDrawer('deeds', 'Customize Deeds & Stakes Sections', `
          <div class="today-order-box" style="margin-top:12px;">
            <div class="habit-label-cust-row" style="align-items:center;">
              <button class="switch sm" role="switch" aria-checked="${settings.enableStakes !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="enableStakes" title="Turn the points, rewards &amp; self-penalty (stakes) system on or off"></button>
              <div class="setting-info" style="min-width:0;">
                <strong>Stakes system</strong>
                <span>Points, reward shop &amp; self-set penalties. Off = deeds are tracked quietly, with no points or penalties anywhere in the app. Your data is kept.</span>
              </div>
            </div>
          </div>`) : ''}

        ${deedsSecOrder.filter(it => it.enabled).map(it => deedsSecMap[it.id] || '').join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 4: REFLECT (Expanded Muḥāsabah, Prompts, Sleep Sunnahs & Mood Rhythm)
  // =========================================================================
  function renderReflect(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const dateStr = ctx.selectedDate || todayStr;
    const ref = S.getReflection(dateStr) || { mood: '', gratitude: '', improve: '', dua: '' };

    const allReflections = S.listByType('reflect')
      .filter(r => r.gratitude || r.improve || r.dua || r.mood)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const reflectQuery = String((ctx && ctx.reflectSearch) || '').trim();
    const qLower = reflectQuery.toLowerCase();
    const pastReflections = (qLower
      ? allReflections.filter(r => {
          const moodObj = MOODS.find(m => m.id === r.mood);
          const hay = `${r.date || ''} ${r.gratitude || ''} ${r.improve || ''} ${r.dua || ''} ${moodObj ? moodObj.label : ''}`.toLowerCase();
          return hay.includes(qLower);
        })
      : allReflections).slice(0, 18);

    // 7-Day Heart & Mood Rhythm + Reflection Streak
    const rhythmDays = [];
    for (let i = 6; i >= 0; i--) {
      const ds = I.addDays(dateStr, -i);
      const dObj = I.parseDateStr(ds);
      const rLog = S.getReflection(ds);
      const hasEntry = Boolean(rLog && (rLog.mood || rLog.gratitude || rLog.improve || rLog.dua));
      const moodObj = rLog && rLog.mood ? MOODS.find(m => m.id === rLog.mood) : null;
      rhythmDays.push({
        ds,
        dow: gbFmt(dObj, { weekday: 'short' }),
        num: dObj.getDate(),
        isSelected: ds === dateStr,
        hasEntry,
        moodObj,
      });
    }
    let reflectStreak = 0;
    for (let i = 0; i < 365; i++) {
      const ds = I.addDays(todayStr, -i);
      const rLog = S.getReflection(ds);
      const hasAny = Boolean(rLog && (rLog.mood || rLog.gratitude || rLog.improve || rLog.dua));
      if (hasAny) reflectStreak++;
      else if (i > 0) break;
    }

    // Sunnah Before Sleep daily progress
    const sleepDoneCount = SLEEP_SUNNAHS.filter(item => S.isReflectSleepDone(dateStr, item.key)).length;
    const sleepPct = Math.round((sleepDoneCount / SLEEP_SUNNAHS.length) * 100);

    const reflectCardHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px;flex-wrap:wrap;">
            ${renderEditableSecTitle('reflect_evening_card', 'Evening Muḥāsabah · State of Heart', 'reflect')}
            <span style="font-size:calc(11.2px * var(--text-scale, 1));color:var(--text-3);">Tap again to deselect</span>
          </div>
          <div class="mood-grid">
            ${MOODS.map(m => `
              <button class="mood-btn ${ref.mood === m.id ? 'active' : ''}" data-action="set-mood" data-mood="${m.id}">
                ${A.icon(m.icon)}
                <div>
                  <strong>${esc(m.label)}</strong>
                  <span>${esc(m.sub)}</span>
                </div>
              </button>
            `).join('')}
          </div>

          <form id="reflectForm">
            <div class="field">
              <label for="refGratitude">Alḥamdulillāh — One blessing, mercy, or quiet win today</label>
              <textarea class="textarea" id="refGratitude" placeholder="Even small blessings count: a peaceful prayer, health, patience in a hard moment…">${esc(ref.gratitude || '')}</textarea>
            </div>
            <div class="field">
              <label for="refImprove">Muḥāsabah — One gentle adjustment for tomorrow</label>
              <textarea class="textarea" id="refImprove" placeholder="No harsh guilt — just one clear, kind refinement…">${esc(ref.improve || '')}</textarea>
            </div>
            <div class="field">
              <label for="refDua">Duʿāʾ &amp; Niyyah (Intention) before sleep</label>
              <textarea class="textarea" id="refDua" placeholder="Yā Allāh, grant me ease, sincerity, and wake me peacefully for Fajr…">${esc(ref.dua || '')}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="btn primary" type="submit">Save Reflection</button>
            </div>
          </form>
        </div>
    `;
    if (ctx && ctx._embeddedWidget) return reflectCardHtml;

    const guidedPromptsHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px;flex-wrap:wrap;">
            ${renderEditableSecTitle('reflect_guided_prompts', 'Guided Muḥāsabah Prompts', 'sparkles', `<span class="count-pill">${REFLECT_PROMPTS.length} Prompts</span>`)}
            <span style="font-size:calc(11.4px * var(--text-scale, 1));color:var(--text-3);">Click any prompt to insert into your reflection</span>
          </div>
          <div class="reflect-prompts-grid">
            ${REFLECT_PROMPTS.map(pr => `
              <button type="button" class="reflect-prompt-card" data-action="use-reflect-prompt"
                data-prompt-id="${esc(pr.id)}" data-target-field="${esc(pr.field)}" data-prompt-text="${esc(pr.question)}">
                <div class="reflect-prompt-top">
                  <span class="reflect-prompt-ico">${A.icon(pr.icon, 'sm')}</span>
                  <strong>${esc(pr.title)}</strong>
                  <span class="deed-ar" data-arabic style="font-size:calc(14px * var(--text-scale, 1));color:var(--accent-text);margin-left:auto;">${esc(pr.arabic)}</span>
                </div>
                <p class="reflect-prompt-q">${esc(pr.question)}</p>
              </button>
            `).join('')}
          </div>
        </div>
    `;

    const sunnahSleepHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            ${renderEditableSecTitle('reflect_sunnah_sleep', 'Sunnah Before Sleep', 'moonStar', `<span class="count-pill tabular">${sleepDoneCount}/${SLEEP_SUNNAHS.length}</span>`)}
            <span style="font-size:calc(11.4px * var(--text-scale, 1));color:${sleepDoneCount === SLEEP_SUNNAHS.length ? 'var(--ok)' : 'var(--text-3)'};">
              ${sleepDoneCount === SLEEP_SUNNAHS.length ? 'All bedtime Sunnahs complete · Alḥamdulillāh ✓' : 'Prophetic nightly routine · Resets daily'}
            </span>
          </div>
          <div class="subtask-mini-bar" style="margin-bottom:11px;"><div class="subtask-mini-fill" style="width:${sleepPct}%;"></div></div>
          <div class="sleep-sunnah-grid">
            ${SLEEP_SUNNAHS.map(item => {
              const done = S.isReflectSleepDone(dateStr, item.key);
              return `
                <button type="button" class="sleep-sunnah-item ${done ? 'done' : ''}" data-action="toggle-reflect-sleep" data-key="${esc(item.key)}" aria-pressed="${done ? 'true' : 'false'}">
                  <span class="checkbox ${done ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                  <span class="sleep-sunnah-ico">${A.icon(item.icon, 'sm')}</span>
                  <span class="sleep-sunnah-text">
                    <span class="sleep-sunnah-title">
                      <span>${esc(item.title)}</span>
                      <span class="deed-ar" data-arabic style="font-size:calc(14.5px * var(--text-scale, 1));color:var(--text-3);">${esc(item.arabic)}</span>
                    </span>
                    <span class="sleep-sunnah-note">${esc(item.note)}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
    `;

    const moodTrendsHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px;flex-wrap:wrap;">
            ${renderEditableSecTitle('reflect_mood_trends', '7-Day Heart & Mood Rhythm', 'progress')}
            <span class="badge ${reflectStreak > 0 ? 'accent' : ''} tabular">
              ${A.icon('flame', 'sm')} ${reflectStreak > 0 ? `${reflectStreak}d Reflection Streak` : 'Begin Streak Tonight'}
            </span>
          </div>
          <div class="mood-rhythm-strip">
            ${rhythmDays.map(d => `
              <div class="mood-rhythm-day ${d.isSelected ? 'is-selected' : ''} ${d.moodObj ? 'has-mood' : d.hasEntry ? 'has-entry' : ''}" title="${esc(d.ds)}${d.moodObj ? ' · ' + esc(d.moodObj.label) : ''}">
                <span class="mood-rhythm-dow">${esc(d.dow)}</span>
                <span class="mood-rhythm-ico">${d.moodObj ? A.icon(d.moodObj.icon) : d.hasEntry ? A.icon('check', 'sm') : '<span class="mood-rhythm-dot"></span>'}</span>
                <strong class="mood-rhythm-lbl">${d.moodObj ? esc(d.moodObj.label) : d.hasEntry ? 'Logged' : '—'}</strong>
                <span class="mood-rhythm-num tabular">${d.num}</span>
              </div>
            `).join('')}
          </div>
        </div>
    `;

    const pastReflectionsHtml = `
        <div class="section-head" style="margin-top:6px;">
          ${renderEditableSecTitle('reflect_past_reflections', 'Recent Reflections', 'deed_notes', `<span class="count-pill">${pastReflections.length}</span>`)}
          <div class="reflect-search-wrap">
            <span class="reflect-search-ico" aria-hidden="true">${A.icon('search', 'sm')}</span>
            <input class="input reflect-search-input" id="reflectSearchInput" type="search" value="${esc(reflectQuery)}" placeholder="Search gratitude, duʿāʾ or mood…" autocomplete="off" />
          </div>
        </div>
        <div class="habit-grid" id="pastReflectionsList">
          ${pastReflections.length ? pastReflections.map(r => {
            const moodObj = MOODS.find(m => m.id === r.mood);
            const searchHay = `${r.date || ''} ${r.gratitude || ''} ${r.improve || ''} ${r.dua || ''} ${moodObj ? moodObj.label : ''}`.toLowerCase();
            return `
              <div class="card" data-reflect-entry data-rsearch="${esc(searchHay)}" style="padding:14px 16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:calc(13.2px * var(--text-scale, 1));">${esc(formatGregorian(r.date, settings))}</strong>
                  ${moodObj ? `<span class="badge accent">${A.icon(moodObj.icon, 'sm')} ${esc(moodObj.label)}</span>` : ''}
                </div>
                ${r.gratitude ? `<div style="font-size:calc(13px * var(--text-scale, 1));margin-bottom:5px;"><span style="color:var(--text-3);">Alḥamdulillāh:</span> ${esc(r.gratitude)}</div>` : ''}
                ${r.improve ? `<div style="font-size:calc(13px * var(--text-scale, 1));margin-bottom:5px;"><span style="color:var(--text-3);">Tomorrow:</span> ${esc(r.improve)}</div>` : ''}
                ${r.dua ? `<div class="serif" style="font-size:calc(13.5px * var(--text-scale, 1));color:var(--text-2);font-style:italic;margin-top:4px;">"${esc(r.dua)}"</div>` : ''}
              </div>
            `;
          }).join('') : `<div class="empty-note empty-illus-box">${A.renderEmptyIllustration('reflect')}<div><strong>${qLower ? 'No matching reflections' : 'Your nightly journal awaits'}</strong><span>${qLower ? 'Try another search word or clear the filter.' : 'Reflections will gather here so you can witness Allāh’s mercy across your journey.'}</span></div></div>`}
        </div>
    `;

    const reflectSecOrder = S.getTabSections('reflect', TAB_SECTION_DEFS.reflect.map(d => d.id));
    const reflectSecMap = {
      evening_card: reflectCardHtml,
      guided_prompts: guidedPromptsHtml,
      sunnah_sleep: sunnahSleepHtml,
      mood_trends: moodTrendsHtml,
      past_reflections: pastReflectionsHtml,
    };

    return `
      <div>
        <div class="page-header">
          <div>
            <h1 class="page-title">Evening Muḥāsabah <span class="deed-ar" data-arabic style="font-size:calc(21px * var(--text-scale, 1));margin-left:8px;color:var(--accent-bright);">مُحَاسَبَة</span></h1>
            <p class="page-sub">Release the weight of the day, recognize Allāh’s mercy, and enter sleep with a quiet heart.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button class="btn ${ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.reflect ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-tab-customize" data-tkey="reflect" title="Customize Reflect sections">
              ${A.icon('sliders', 'sm')} Customize
            </button>
            <button class="btn soft sm" data-action="open-sakina">${A.icon('breath', 'sm')} Sakīnah Breath</button>
            <div class="date-arrows">
              <button class="icon-btn bordered" data-action="shift-date" data-delta="-1" aria-label="Previous day">${A.icon('chevLeft', 'sm')}</button>
              <span class="prayer-reason-chip" style="padding:6px 11px;font-size:calc(12px * var(--text-scale, 1));">${esc(formatGregorian(dateStr, settings))}</span>
              <button class="icon-btn bordered" data-action="shift-date" data-delta="1" aria-label="Next day">${A.icon('chevRight', 'sm')}</button>
            </div>
          </div>
        </div>

        ${(ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.reflect) ? renderTabCustomizeDrawer('reflect', 'Customize Reflect Sections') : ''}

        ${reflectSecOrder.filter(it => it.enabled).map(it => reflectSecMap[it.id] || '').join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 5: PROGRESS (Illuminated Devotion Observatory · Week / Month / 90d / Year)
  // =========================================================================
  function computeGoodHabitPeriod(habit, todayStr, days) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const created = habit.createdDate || todayStr;
    const span = Math.max(1, Math.min(days, Math.floor((I.parseDateStr(todayStr) - I.parseDateStr(created)) / 86400000) + 1));
    let doneCount = 0;
    let streak = 0;
    let streakOpen = true;
    const dots14 = [];

    for (let i = 0; i < days; i++) {
      const d = I.addDays(todayStr, -i);
      const log = S.getHabitLog(d, habit.id);
      const done = Boolean(log && log.done);
      if (done) doneCount++;
      if (i < 14) dots14.unshift({ date: d, cls: done ? 'good' : '' });
      if (streakOpen) {
        if (done) streak++;
        else if (i > 0) streakOpen = false;
      }
    }
    const rate = Math.min(100, Math.round((doneCount / span) * 100));
    return { doneCount, span, rate, streak, dots14 };
  }

  function computeBadHabitPeriod(habit, todayStr, days) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const created = habit.createdDate || todayStr;
    const span = Math.max(1, Math.min(days, Math.floor((I.parseDateStr(todayStr) - I.parseDateStr(created)) / 86400000) + 1));
    let slipDays = 0;
    let urges = 0;
    let cleanStreak = 0;
    let counting = true;
    const dots14 = [];

    for (let i = 0; i < days; i++) {
      const d = I.addDays(todayStr, -i);
      const log = S.getHabitLog(d, habit.id);
      const slips = (log && Array.isArray(log.slips)) ? log.slips.length : 0;
      const u = (log && Number(log.urgesResisted)) || 0;
      urges += u;
      if (slips > 0) slipDays++;
      if (i < 14) {
        if (slips > 0) dots14.unshift({ date: d, cls: 'slip' });
        else if (d >= created) dots14.unshift({ date: d, cls: 'clean' });
        else dots14.unshift({ date: d, cls: '' });
      }
      if (counting) {
        if (slips > 0) counting = false;
        else if (d >= created) cleanStreak++;
        else counting = false;
      }
    }
    const cleanRate = Math.max(0, Math.round(((span - slipDays) / span) * 100));
    return { cleanStreak, cleanRate, urges, slipDays, span, dots14 };
  }

  function renderDailyDeedsProgress(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const earliest = S.getEarliestActivityDate(todayStr);
    const allDaysSpan = Math.max(1, Math.min(3650, Math.floor((I.parseDateStr(todayStr) - I.parseDateStr(earliest)) / 86400000) + 1));
    const rangeKey = ctx.ddRange || 'all';
    const rangeDays = rangeKey === 'week' ? 7 : rangeKey === 'month' ? 30 : rangeKey === 'year' ? 365 : allDaysSpan;
    const focus = ctx.ddStatsFocus || null;

    const styleToggleHtml = !settings.simpleMode ? `
      <div class="seg-tabs">
        <button class="seg-btn" data-action="set-progress-style" data-style="observatory">Observatory</button>
        <button class="seg-btn active" data-action="set-progress-style" data-style="daily-deeds">Daily Deeds</button>
      </div>
    ` : '';

    // ── DRILL-DOWN 1: FARḌ PRAYERS SUMMARY ──
    if (focus === 'fard') {
      const prayerRows = I.FARD_PRAYERS.map(p => {
        const c = { jamaah: 0, ontime: 0, late: 0, missed: 0, excused: 0, total: 0 };
        for (let i = 0; i < rangeDays; i++) {
          const ds = I.addDays(todayStr, -i);
          const lg = S.getFard(ds, p.id);
          if (lg && lg.status) {
            c[lg.status] = (c[lg.status] || 0) + 1;
            c.total++;
          }
        }
        const pct = (n) => c.total ? Math.round((n / c.total) * 100) : 0;
        return { p, c, pct };
      });

      return `
        <div class="dd-stats-wrap" id="ddStatsRoot">
          <div class="dd-sub-header">
            <button class="icon-btn bordered" data-action="set-dd-focus" data-focus="" aria-label="Back to Stats">${A.icon('chevLeft', 'sm')}</button>
            <h1 class="dd-sub-title">Farḍ Prayers</h1>
            <div style="width:36px;"></div>
          </div>

          <div class="dd-range-tabs" role="tablist">
            ${[['week', 'Weeks'], ['month', 'Months'], ['year', 'Years'], ['all', 'All time']].map(([k, lbl]) => `
              <button class="dd-range-btn ${rangeKey === k ? 'active' : ''}" data-action="set-dd-range" data-range="${k}">${lbl}</button>
            `).join('')}
          </div>

          <div class="dd-sec-heading">PRAYER SUMMARY</div>
          <div class="dd-prayer-cards">
            ${prayerRows.map(({ p, c, pct }) => {
              const pJ = pct(c.jamaah), pO = pct(c.ontime), pL = pct(c.late), pM = pct(c.missed), pE = pct(c.excused);
              return `
                <div class="dd-prayer-card">
                  <div class="dd-prayer-card-top">
                    <span class="dd-prayer-ico">${A.icon('prayer_' + p.id)}</span>
                    <strong>${esc(p.name)}</strong>
                    <span class="deed-ar" data-arabic style="font-size:calc(16px * var(--text-scale, 1));color:var(--text-3);">${esc(p.arabic)}</span>
                    <span class="dd-prayer-cnt tabular">${c.total} logged</span>
                  </div>
                  <div class="dd-seg-bar">
                    ${c.total ? `
                      ${pJ ? `<div class="dd-seg is-jamaah" style="width:${pJ}%;"></div>` : ''}
                      ${pO ? `<div class="dd-seg is-ontime" style="width:${pO}%;"></div>` : ''}
                      ${pL ? `<div class="dd-seg is-late" style="width:${pL}%;"></div>` : ''}
                      ${pM ? `<div class="dd-seg is-missed" style="width:${pM}%;"></div>` : ''}
                      ${pE ? `<div class="dd-seg is-excused" style="width:${pE}%;"></div>` : ''}
                    ` : '<div class="dd-seg is-empty" style="width:100%;"></div>'}
                  </div>
                  <div class="dd-prayer-legend tabular">
                    <span><i class="dd-dot is-jamaah"></i> In Jamāʿah <strong>${pJ}%</strong> <small>(${c.jamaah})</small></span>
                    <span><i class="dd-dot is-ontime"></i> On time <strong>${pO}%</strong> <small>(${c.ontime})</small></span>
                    <span><i class="dd-dot is-late"></i> Late <strong>${pL}%</strong> <small>(${c.late})</small></span>
                    <span><i class="dd-dot is-missed"></i> Not prayed <strong>${pM}%</strong> <small>(${c.missed})</small></span>
                    ${c.excused ? `<span><i class="dd-dot is-excused"></i> Excused <strong>${pE}%</strong></span>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // ── DRILL-DOWN 2: INDIVIDUAL CUSTOM DEED OR HABIT ANALYTICS ──
    if (focus && (focus.startsWith('deed:') || focus.startsWith('habit:'))) {
      const isHabit = focus.startsWith('habit:');
      const itemId = focus.slice(focus.indexOf(':') + 1);
      const item = isHabit
        ? S.getHabits().find(x => x.id === itemId)
        : S.getDeeds().find(x => x.id === itemId);

      if (item) {
        const isCounter = !isHabit && item.mode === 'counter';
        const target = isCounter ? Math.max(1, Number(item.target) || 1) : 1;
        const unit = isCounter ? (item.unit || '') : 'day';
        const bars10 = [];
        let sumVal = 0;
        let activeDays = 0;
        let exceeded = 0, completed = 0, partial = 0, missed = 0;
        const spanCheck = Math.max(1, Math.min(rangeDays, allDaysSpan));

        for (let i = 0; i < spanCheck; i++) {
          const ds = I.addDays(todayStr, -i);
          let val = 0;
          if (isHabit) {
            const hl = S.getHabitLog(ds, item.id);
            if (item.kind === 'bad') {
              const slips = hl && Array.isArray(hl.slips) ? hl.slips.length : 0;
              val = slips === 0 ? 1 : 0;
            } else {
              val = hl && hl.done ? 1 : 0;
            }
          } else {
            const dl = S.getDeedLog(ds, item.id);
            val = dl ? (isCounter ? (Number(dl.count) || 0) : (dl.done ? 1 : 0)) : 0;
          }
          sumVal += val;
          if (val > 0) activeDays++;
          if (isCounter && val > target) exceeded++;
          else if (val >= target) completed++;
          else if (val > 0) partial++;
          else missed++;
        }

        let maxBar = target;
        for (let k = 9; k >= 0; k--) {
          const ds = I.addDays(todayStr, -k);
          const dObj = I.parseDateStr(ds);
          let val = 0;
          if (isHabit) {
            const hl = S.getHabitLog(ds, item.id);
            val = item.kind === 'bad' ? ((hl && Array.isArray(hl.slips) && hl.slips.length > 0) ? 0 : 1) : (hl && hl.done ? 1 : 0);
          } else {
            const dl = S.getDeedLog(ds, item.id);
            val = dl ? (isCounter ? (Number(dl.count) || 0) : (dl.done ? 1 : 0)) : 0;
          }
          if (val > maxBar) maxBar = val;
          bars10.push({ ds, dayNum: dObj.getDate(), val });
        }
        const chartMax = Math.max(target * 1.15, maxBar * 1.1, 1);
        const goalLineBottom = Math.min(96, Math.round((target / chartMax) * 100));
        const dailyAvg = spanCheck ? (sumVal / spanCheck) : 0;
        const avgDisplay = isCounter ? Math.round(dailyAvg) : `${Math.round(dailyAvg * 100)}%`;

        // Semi-circular arc segments (radius 86, half-circumference ~270.18)
        const loggedOrTracked = exceeded + completed + partial + missed;
        const nonZeroCount = exceeded + completed + partial;
        const rArc = 86;
        const semiLen = Math.PI * rArc;
        const segVals = [
          { id: 'exceeded', label: 'Exceeded', cnt: exceeded, color: '#9B6BFF', icon: 'sparkles' },
          { id: 'completed', label: 'Completed', cnt: completed, color: '#24B47E', icon: 'check' },
          { id: 'partial', label: 'Partially completed', cnt: partial, color: '#F0B834', icon: 'clock' },
          { id: 'missed', label: 'Missed', cnt: missed, color: '#E05263', icon: 'close' },
        ];
        let cumFrac = 0;
        const arcPaths = segVals.map(seg => {
          const frac = loggedOrTracked ? (seg.cnt / loggedOrTracked) : 0;
          const segLen = frac * semiLen;
          const offset = -(cumFrac * semiLen);
          cumFrac += frac;
          if (seg.cnt <= 0) return '';
          return `<path d="M 24 114 A ${rArc} ${rArc} 0 0 1 196 114" fill="none" stroke="${seg.color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.max(1, segLen - 2).toFixed(1)} ${semiLen.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>`;
        }).join('');

        return `
          <div class="dd-stats-wrap" id="ddStatsRoot">
            <div class="dd-sub-header">
              <button class="icon-btn bordered" data-action="set-dd-focus" data-focus="" aria-label="Back to Stats">${A.icon('chevLeft', 'sm')}</button>
              <h1 class="dd-sub-title">${esc(item.title)}</h1>
              <div style="width:36px;"></div>
            </div>

            <div class="card dd-detail-chart-card">
              <div class="dd-avg-row">
                <div>
                  <span class="dd-avg-lbl">Daily average</span>
                  <strong class="dd-avg-val tabular">${esc(String(avgDisplay))}${isCounter && unit ? ' ' + esc(unit) : ''}</strong>
                </div>
                <div>
                  <span class="dd-avg-lbl">Goal</span>
                  <strong class="dd-avg-val tabular">${isCounter ? `${formatNumber(target)}${unit ? ' ' + esc(unit) : ''}` : 'Daily'}</strong>
                </div>
              </div>

              <div class="dd-barchart-shell">
                <div class="dd-barchart-area">
                  <div class="dd-goal-line" style="bottom:${goalLineBottom}%;">
                    <span>Goal</span>
                  </div>
                  <div class="dd-bars-row">
                    ${bars10.map(b => {
                      const hPct = Math.max(b.val > 0 ? 5 : 0, Math.round((b.val / chartMax) * 100));
                      const barCls = isCounter && b.val > target ? 'is-exceeded' : b.val >= target ? 'is-done' : b.val > 0 ? 'is-partial' : '';
                      return `
                        <div class="dd-bar-col" title="${b.ds}: ${formatNumber(b.val)} ${esc(unit)}">
                          <div class="dd-bar-track">
                            ${hPct > 0 ? `<div class="dd-bar-fill ${barCls}" style="height:${hPct}%;"></div>` : ''}
                          </div>
                          <span class="dd-bar-day tabular">${b.dayNum}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
                <div class="dd-barchart-yaxis tabular">
                  <span>${formatNumber(Math.round(chartMax))}</span>
                  <span>${formatNumber(Math.round(chartMax / 2))}</span>
                  <span>0</span>
                </div>
              </div>
            </div>

            <div class="dd-sec-heading">STATUS SUMMARY</div>
            <div class="card dd-gauge-card">
              <div class="dd-semi-gauge">
                <svg viewBox="0 0 220 130" width="220" height="130" aria-label="${nonZeroCount} times logged">
                  <path d="M 24 114 A ${rArc} ${rArc} 0 0 1 196 114" fill="none" stroke="var(--border-strong)" stroke-width="14" stroke-linecap="round" opacity="0.45"/>
                  ${arcPaths}
                </svg>
                <div class="dd-gauge-center">
                  <strong class="tabular">${nonZeroCount} ${nonZeroCount === 1 ? 'Time' : 'Times'}</strong>
                  <span>since starting the ${isHabit ? 'habit' : 'deed'}</span>
                </div>
              </div>

              <div class="dd-gauge-rows">
                ${segVals.map(seg => {
                  const pct = loggedOrTracked ? Math.round((seg.cnt / loggedOrTracked) * 100) : 0;
                  return `
                    <div class="dd-gauge-row">
                      <span class="dd-gauge-lbl">
                        <span class="dd-gauge-ico" style="color:${seg.color};border-color:${seg.color};">${A.icon(seg.icon, 'sm')}</span>
                        ${esc(seg.label)}
                      </span>
                      <span class="dd-gauge-val tabular"><strong>${pct}%</strong> (${seg.cnt} times)</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;
      }
    }

    // ── OVERVIEW: 14-DAY 5-PRAYER MATRIX + 2×2 STATUS SUMMARY + STATS BY DEEDS ──
    const matrixCols = [];
    for (let k = 13; k >= 0; k--) {
      const ds = I.addDays(todayStr, -k);
      const dObj = I.parseDateStr(ds);
      const statuses = I.FARD_PRAYERS.map(p => {
        const lg = S.getFard(ds, p.id);
        return { pid: p.id, name: p.name, status: (lg && lg.status) ? lg.status : '' };
      });
      matrixCols.push({ ds, dayNum: dObj.getDate(), isToday: ds === todayStr, statuses });
    }

    // Current period & previous period stats for delta
    const tallyRange = (startOff, countDays) => {
      const totals = { jamaah: 0, ontime: 0, late: 0, missed: 0, excused: 0, logged: 0 };
      const perPrayer = {};
      for (const p of I.FARD_PRAYERS) perPrayer[p.id] = { jamaah: 0, ontime: 0, late: 0, missed: 0, logged: 0 };
      for (let i = 0; i < countDays; i++) {
        const ds = I.addDays(todayStr, -(startOff + i));
        for (const p of I.FARD_PRAYERS) {
          const lg = S.getFard(ds, p.id);
          if (lg && lg.status) {
            totals[lg.status] = (totals[lg.status] || 0) + 1;
            totals.logged++;
            if (perPrayer[p.id][lg.status] != null) perPrayer[p.id][lg.status]++;
            perPrayer[p.id].logged++;
          }
        }
      }
      return { totals, perPrayer };
    };

    const cur = tallyRange(0, rangeDays);
    const prev = rangeKey !== 'all' ? tallyRange(rangeDays, rangeDays) : null;
    const statusCards = [
      { key: 'jamaah', label: 'In Jamāʿah', color: 'var(--jamaah)', icon: 'status_jamaah' },
      { key: 'ontime', label: 'On time', color: 'var(--alone)', icon: 'status_alone' },
      { key: 'late', label: 'Late', color: 'var(--late)', icon: 'status_late' },
      { key: 'missed', label: 'Not prayed', color: 'var(--muted-red)', icon: 'status_missed' },
    ];
    const enabledDeeds = S.getDeeds().filter(d => d.enabled);
    const allHabits = S.getHabits();

    return `
      <div class="dd-stats-wrap" id="ddStatsRoot">
        <div class="page-header" style="margin-bottom:14px;">
          <div>
            <h1 class="page-title">Stats <span class="deed-ar" data-arabic style="font-size:calc(20px * var(--text-scale, 1));margin-left:8px;color:var(--accent-text);">الإِحْصَاء</span></h1>
            <p class="page-sub">Daily Deeds–style clarity across prayers, custom deeds &amp; habits.</p>
          </div>
          ${styleToggleHtml}
        </div>

        <!-- 14-Day 5-Prayer Color Matrix + Right Prayer Icon Rail -->
        <div class="card dd-matrix-card">
          <div class="dd-matrix-scroll">
            <div class="dd-matrix-cols">
              ${matrixCols.map(col => `
                <div class="dd-matrix-col ${col.isToday ? 'is-today' : ''}">
                  <div class="dd-matrix-day tabular">${col.dayNum}</div>
                  ${col.statuses.map(st => `
                    <button class="dd-sq ${st.status ? 'is-' + st.status : 'is-empty'}"
                      data-action="edit-history-fard" data-date="${col.ds}" data-prayer="${st.pid}"
                      title="${esc(st.name)} (${col.ds}): ${st.status || 'Not logged'} — tap to edit"></button>
                  `).join('')}
                </div>
              `).join('')}
            </div>
          </div>
          <div class="dd-matrix-rail" aria-hidden="true">
            <div class="dd-matrix-day" style="opacity:0;">·</div>
            ${I.FARD_PRAYERS.map(p => `<div class="dd-rail-ico" title="${esc(p.name)}">${A.icon('prayer_' + p.id, 'sm')}</div>`).join('')}
          </div>
        </div>

        <!-- Timeframe Segmented Strip -->
        <div class="dd-range-tabs" role="tablist">
          ${[['week', 'Weeks'], ['month', 'Months'], ['year', 'Years'], ['all', 'All time']].map(([k, lbl]) => `
            <button class="dd-range-btn ${rangeKey === k ? 'active' : ''}" data-action="set-dd-range" data-range="${k}">${lbl}</button>
          `).join('')}
        </div>

        <!-- 2x2 STATUS SUMMARY Cards with 5 Horizontal Per-Prayer Mini-Bars -->
        <div class="dd-sec-heading">STATUS SUMMARY</div>
        <div class="dd-summary-grid">
          ${statusCards.map(sc => {
            const cnt = cur.totals[sc.key] || 0;
            const pct = cur.totals.logged ? Math.round((cnt / cur.totals.logged) * 100) : 0;
            let deltaHtml = '<span class="dd-delta-muted">— Not applicable</span>';
            if (prev && prev.totals.logged > 0) {
              const prevPct = Math.round(((prev.totals[sc.key] || 0) / prev.totals.logged) * 100);
              const diff = pct - prevPct;
              const sign = diff > 0 ? '+' : '';
              deltaHtml = `<span class="dd-delta ${diff > 0 ? 'is-up' : diff < 0 ? 'is-down' : ''}">${sign}${diff}% vs previous</span>`;
            }
            return `
              <button class="dd-summary-card" data-action="set-dd-focus" data-focus="fard" title="Tap for Farḍ prayer breakdown">
                <div class="dd-summary-main">
                  <div class="dd-summary-head">
                    <span style="color:${sc.color};">${A.icon(sc.icon, 'sm')}</span>
                    <span>${esc(sc.label)}</span>
                  </div>
                  <div class="dd-summary-pct tabular">${pct}%</div>
                  <div class="dd-summary-cnt tabular">${cnt} ${cnt === 1 ? 'time' : 'times'}</div>
                  <div class="dd-summary-delta">${deltaHtml}</div>
                </div>
                <div class="dd-mini-bars" aria-hidden="true">
                  ${I.FARD_PRAYERS.map(p => {
                    const pr = cur.perPrayer[p.id];
                    const wPct = pr.logged ? Math.max(18, Math.round((pr[sc.key] / pr.logged) * 100)) : 22;
                    return `<span class="dd-mini-bar" style="width:${wPct}%;background:${sc.color};opacity:${pr[sc.key] ? 1 : 0.32};"></span>`;
                  }).join('')}
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <!-- STATS BY DEEDS Drill-Down List -->
        <div class="dd-sec-heading">STATS BY DEEDS</div>
        <div class="dd-deeds-list">
          <button class="dd-deed-row" data-action="set-dd-focus" data-focus="fard">
            <div class="dd-deed-ico" style="color:var(--accent-bright);">${A.icon('status_jamaah', 'lg')}</div>
            <div class="dd-deed-info">
              <strong>Farḍ Prayers</strong>
              <span>Prayers · ${cur.totals.logged} logged</span>
            </div>
            <span class="dd-deed-chev">${A.icon('chevRight', 'sm')}</span>
          </button>

          ${enabledDeeds.map(d => {
            const itemColor = S.resolveItemColor(d);
            const life = S.getDeedTotals(d.id, null, todayStr);
            return `
              <button class="dd-deed-row" data-action="set-dd-focus" data-focus="deed:${esc(d.id)}" style="${itemColor ? `--item-color:${esc(itemColor)};` : ''}">
                <div class="dd-deed-ico" style="${itemColor ? `color:${esc(itemColor)};` : ''}">${A.renderItemIcon(d, 'lg')}</div>
                <div class="dd-deed-info">
                  <strong>${esc(d.title)}</strong>
                  <span>${esc(d.category || 'Dīn')} · ${d.mode === 'counter' ? `${formatNumber(life.total)} ${esc(d.unit || '')} total` : `${life.activeDays}d logged`}</span>
                </div>
                <span class="dd-deed-chev">${A.icon('chevRight', 'sm')}</span>
              </button>
            `;
          }).join('')}

          ${allHabits.map(h => {
            const itemColor = S.resolveItemColor(h);
            const isMasked = Boolean(settings.privacyBlur || h.private);
            return `
              <button class="dd-deed-row" data-action="set-dd-focus" data-focus="habit:${esc(h.id)}" style="${itemColor ? `--item-color:${esc(itemColor)};` : ''}">
                <div class="dd-deed-ico" style="${itemColor ? `color:${esc(itemColor)};` : ''}">${A.renderItemIcon(h, 'lg')}</div>
                <div class="dd-deed-info">
                  <strong class="${isMasked ? 'habit-blur' : ''}">${esc(h.title)}</strong>
                  <span>${h.kind === 'bad' ? 'Recovery Habit' : 'Good Habit'} · ${esc(h.category || 'Personal')}</span>
                </div>
                <span class="dd-deed-chev">${A.icon('chevRight', 'sm')}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderProgress(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const settings = S.getSettings();
    const isEmbedded = Boolean(ctx && ctx._embeddedPart);
    if (!isEmbedded && (settings.simpleMode || settings.progressStyle === 'daily-deeds')) {
      return renderDailyDeedsProgress(ctx);
    }
    const pw = Object.assign({
      hero: true, ledger: true, pillars: true, deeds: true, habits: true, mosaic: true, reasons: true,
    }, settings.progressWidgets || {});
    const days = ctx.progressDays || 30;
    const periodLabel = days === 7 ? 'Past Week' : days === 30 ? 'Past Month' : days === 90 ? 'Past 90 Days' : 'Past Year';
    const todayStr = I.getActiveTodayStr(settings);
    const earliest = S.getEarliestActivityDate(todayStr);
    const activeSpan = Math.max(1, Math.min(days, Math.floor((I.parseDateStr(todayStr) - I.parseDateStr(earliest)) / 86400000) + 1));

    const hijriCache = {};
    const getHijriCached = (ds) => {
      if (!hijriCache[ds]) hijriCache[ds] = I.getHijriDate(ds, settings.hijriOffset);
      return hijriCache[ds];
    };

    const allEnabledDeeds = S.getDeeds().filter(d => d.enabled);
    const counts = { jamaah: 0, ontime: 0, late: 0, missed: 0, excused: 0, unlogged: 0 };
    const byPrayer = {};
    for (const p of I.FARD_PRAYERS) byPrayer[p.id] = { jamaah: 0, ontime: 0, late: 0, good: 0, logged: 0 };
    const reasonsMap = {};
    let muakkadahTotal = 0;
    let deedsDoneTotal = 0;
    let deedsExpectedTotal = 0;
    let overallScoreSum = 0;

    // Per-deed period accumulators (for EVERY active deed!)
    const deedStats = {};
    for (const deed of allEnabledDeeds) {
      deedStats[deed.id] = { scheduled: 0, completedDays: 0, totalVal: 0, dots14: [] };
    }

    for (let i = 0; i < days; i++) {
      const d = I.addDays(todayStr, -i);
      let dayFardEarned = 0;
      for (const p of I.FARD_PRAYERS) {
        const f = S.getFard(d, p.id);
        if (!f || !f.status) {
          counts.unlogged++;
        } else {
          counts[f.status] = (counts[f.status] || 0) + 1;
          byPrayer[p.id].logged++;
          if (f.status === 'jamaah') { byPrayer[p.id].jamaah++; byPrayer[p.id].good++; dayFardEarned += 2; }
          else if (f.status === 'ontime') { byPrayer[p.id].ontime++; byPrayer[p.id].good++; dayFardEarned += 2; }
          else if (f.status === 'excused') { byPrayer[p.id].good++; dayFardEarned += 2; }
          else if (f.status === 'late') { byPrayer[p.id].late++; dayFardEarned += 1.2; }
          if (f.reason) reasonsMap[f.reason] = (reasonsMap[f.reason] || 0) + 1;
        }
      }
      for (const r of I.SHAFI_RAWATIB) {
        if (r.emphasis === 'muakkadah') {
          const sl = S.getSunnah(d, r.id);
          if (sl && sl.done) muakkadahTotal += r.rakahs;
        }
      }

      const hijriD = i < Math.max(activeSpan, 14) ? getHijriCached(d) : null;
      let dayDeedsEarned = 0;
      let dayDeedsTotal = 0;
      for (const deed of allEnabledDeeds) {
        const ds = deedStats[deed.id];
        const dl = S.getDeedLog(d, deed.id);
        const target = Math.max(1, Number(deed.target) || 1);
        const val = dl ? (deed.mode === 'counter' ? (Number(dl.count) || 0) : (dl.done ? 1 : 0)) : 0;
        const isDone = deed.mode === 'counter' ? val >= target : Boolean(dl && dl.done);
        if (val > 0) ds.totalVal += val;
        if (isDone) ds.completedDays++;

        const isSched = hijriD ? I.isDeedScheduledOn(deed, d, hijriD) : true;
        if (i < activeSpan && isSched) {
          ds.scheduled++;
          deedsExpectedTotal++;
          dayDeedsTotal++;
          if (isDone) deedsDoneTotal++;
          dayDeedsEarned += deed.mode === 'counter' ? Math.min(1, val / target) : (isDone ? 1 : 0);
        }
        if (i < 14) {
          const cls = isDone ? 'good' : val > 0 ? 'partial' : '';
          ds.dots14.unshift({ date: d, cls });
        }
      }
      if (i < activeSpan) {
        const denom = 10 + dayDeedsTotal;
        overallScoreSum += denom > 0 ? (dayFardEarned + dayDeedsEarned) / denom : 0;
      }
    }

    const loggedTotal = counts.jamaah + counts.ontime + counts.late + counts.missed + counts.excused;
    const onTimeTotal = counts.jamaah + counts.ontime + counts.excused;
    const onTimePct = loggedTotal ? Math.round((onTimeTotal / loggedTotal) * 100) : 0;
    const deedsPct = deedsExpectedTotal ? Math.round((deedsDoneTotal / deedsExpectedTotal) * 100) : 0;
    const jamaahPct = loggedTotal ? Math.round((counts.jamaah / loggedTotal) * 100) : 0;
    const overallPct = Math.round((overallScoreSum / Math.max(1, activeSpan)) * 100);
    const ptsBal = S.getPointsBalance();

    // Compute current 5/5 Fard prayer streak
    let fardStreak = 0;
    for (let i = 0; i < 365; i++) {
      const d = I.addDays(todayStr, -i);
      let ok = 0;
      for (const p of I.FARD_PRAYERS) {
        const f = S.getFard(d, p.id);
        if (f && (f.status === 'jamaah' || f.status === 'ontime' || f.status === 'late' || f.status === 'excused')) ok++;
      }
      if (ok === 5) fardStreak++;
      else if (i > 0) break;
    }

    // Good & Bad Habits over selected timeframe
    const goodHabits = S.getHabits('good');
    const badHabits = S.getHabits('bad');
    const goodHabitRows = goodHabits.map(h => ({ h, st: computeGoodHabitPeriod(h, todayStr, days) }));
    const badHabitRows = badHabits.map(h => ({ h, st: computeBadHabitPeriod(h, todayStr, days) }));
    const avgGoodRate = goodHabitRows.length
      ? Math.round(goodHabitRows.reduce((s, r) => s + r.st.rate, 0) / goodHabitRows.length)
      : 0;
    const avgCleanRate = badHabitRows.length
      ? Math.round(badHabitRows.reduce((s, r) => s + r.st.cleanRate, 0) / badHabitRows.length)
      : 100;

    // Day-by-Day Farḍ Prayer Log Ledger (paginated 7 days per page, cycle freely!)
    const pageSize = 7;
    const maxPages = Math.max(1, Math.ceil(Math.max(days, 30) / pageSize));
    const page = Math.max(0, Math.min(maxPages - 1, ctx.prayerLogPage || 0));
    const startOffset = page * pageSize;
    const dayLogRows = [];
    for (let k = 0; k < pageSize; k++) {
      const ds = I.addDays(todayStr, -(startOffset + k));
      const dt = I.parseDateStr(ds);
      const isFri = dt.getDay() === 5;
      const hj = getHijriCached(ds);
      let dayDone = 0;
      const pills = I.FARD_PRAYERS.map(p => {
        const lg = S.getFard(ds, p.id);
        const st = lg && lg.status ? lg.status : '';
        if (st === 'jamaah' || st === 'ontime' || st === 'late' || st === 'excused') dayDone++;
        const lbl = (isFri && p.id === 'dhuhr') ? 'Jumuʿah' : p.name;
        const stObj = I.PRAYER_STATUSES.find(x => x.id === st);
        const shortMode = st === 'jamaah' ? 'Jamāʿah'
          : st === 'ontime' ? 'Alone'
          : st === 'late' ? 'Late'
          : st === 'missed' ? 'Missed'
          : st === 'excused' ? 'Excused'
          : '—';
        const icoKey = stObj ? stObj.icon : 'more';
        return `
          <button class="day-log-pill ${st ? 'is-' + st : 'is-empty'}"
            data-action="edit-history-fard" data-date="${ds}" data-prayer="${p.id}"
            title="${esc(lbl)} on ${ds}: ${esc(stObj ? stObj.label : 'Not logged')} (tap to log or edit)">
            <span class="day-log-pill-name">${esc(lbl)}</span>
            <span class="day-log-pill-st">${st ? A.icon(icoKey, 'sm') : ''} ${esc(shortMode)}</span>
          </button>
        `;
      }).join('');
      const datePretty = ds === todayStr
        ? 'Today'
        : ds === I.addDays(todayStr, -1)
        ? 'Yesterday'
        : gbFmt(dt, { weekday: 'short', day: 'numeric', month: 'short' });
      dayLogRows.push(`
        <div class="day-log-row ${dayDone === 5 ? 'is-complete' : ''}">
          <div class="day-log-date-col">
            <button class="day-log-date-btn" data-action="jump-date" data-date="${ds}" title="Open ${ds} in Today">
              <strong>${esc(datePretty)}</strong>
              <span>${esc(hj.short)}</span>
            </button>
            <span class="day-log-tally tabular ${dayDone === 5 ? 'is-full' : ''}">${dayDone}/5</span>
          </div>
          <div class="day-log-pills">${pills}</div>
        </div>
      `);
    }
    const rangeStartDs = I.addDays(todayStr, -(startOffset + pageSize - 1));
    const rangeEndDs = I.addDays(todayStr, -startOffset);
    const fmtShortD = (ds) => gbFmt(I.parseDateStr(ds), { day: 'numeric', month: 'short' });

    // Flagship Illuminated Devotion Mosaic (91d = 13w, or 126d = 18w for Year · 7-row Sun–Sat)
    const mosaicDays = days >= 365 ? 126 : 91;
    const mosaicEvalDays = Math.max(1, Math.min(mosaicDays, activeSpan));
    const mosaicList = [];
    const mosaicDayMap = {};
    let mosaicActiveDays = 0;
    let mosaicCrownDays = 0;
    let mosaicBestStreak = 0;
    let runStreak = 0;
    let mosaicEvalSum = 0;

    for (let i = mosaicDays - 1; i >= 0; i--) {
      const ds = I.addDays(todayStr, -i);
      const dtM = I.parseDateStr(ds);
      const sc = computeDayScore(ds);
      let fardOnTime = 0;
      let fardDone = 0;
      for (const p of I.FARD_PRAYERS) {
        const lg = S.getFard(ds, p.id);
        if (lg && lg.status) {
          if (lg.status === 'jamaah' || lg.status === 'ontime') { fardOnTime++; fardDone++; }
          else if (lg.status === 'late' || lg.status === 'excused') { fardDone++; }
        }
      }
      let lvl = 0;
      if (sc.pct >= 85) lvl = 4;
      else if (sc.pct >= 60) lvl = 3;
      else if (sc.pct >= 35) lvl = 2;
      else if (sc.pct > 0) lvl = 1;
      const isCrown = fardOnTime === 5;
      if (sc.pct > 0) {
        mosaicActiveDays++;
        runStreak++;
        if (runStreak > mosaicBestStreak) mosaicBestStreak = runStreak;
      } else {
        runStreak = 0;
      }
      if (isCrown) mosaicCrownDays++;
      if (i < mosaicEvalDays) mosaicEvalSum += sc.pct;

      const cellObj = {
        date: ds,
        gregDay: dtM.getDate(),
        monthIdx: dtM.getMonth(),
        monthShort: gbFmt(dtM, { month: 'short' }),
        shortGreg: gbFmt(dtM, { weekday: 'short', day: 'numeric', month: 'short' }),
        pct: sc.pct,
        lvl,
        fardOnTime,
        fardDone,
        isCrown,
      };
      mosaicList.push(cellObj);
      mosaicDayMap[ds] = cellObj;
    }

    let mosaicCurStreak = 0;
    for (let idx = mosaicList.length - 1; idx >= 0; idx--) {
      if (mosaicList[idx].pct > 0) mosaicCurStreak++;
      else if (idx < mosaicList.length - 1) break;
    }
    if (mosaicCurStreak > mosaicBestStreak) mosaicBestStreak = mosaicCurStreak;
    const mosaicAvgPct = Math.round(mosaicEvalSum / mosaicEvalDays);

    // Align into 7-row (Sun..Sat) week columns
    const startDow = I.parseDateStr(mosaicList[0].date).getDay();
    const paddedMosaic = [];
    for (let p = 0; p < startDow; p++) paddedMosaic.push(null);
    for (const c of mosaicList) paddedMosaic.push(c);
    while (paddedMosaic.length % 7 !== 0) paddedMosaic.push(null);

    const mosaicWeeks = [];
    for (let w = 0; w < paddedMosaic.length; w += 7) {
      mosaicWeeks.push(paddedMosaic.slice(w, w + 7));
    }
    const mosaicMonthLabels = mosaicWeeks.map((week, wIdx) => {
      const firstOfMonth = week.find(c => c && c.gregDay === 1);
      if (firstOfMonth) return firstOfMonth.monthShort;
      if (wIdx === 0) {
        const nextHasFirst = mosaicWeeks[1] && mosaicWeeks[1].some(c => c && c.gregDay === 1);
        const firstReal = week.find(Boolean);
        return (!nextHasFirst && firstReal) ? firstReal.monthShort : '';
      }
      return '';
    });

    const pickedMosaicDate = (ctx && ctx.mosaicPickedDate && mosaicDayMap[ctx.mosaicPickedDate])
      ? ctx.mosaicPickedDate
      : todayStr;
    const pickedMosaicCell = mosaicDayMap[pickedMosaicDate] || mosaicList[mosaicList.length - 1];
    const pickedMosaicDt = I.parseDateStr(pickedMosaicDate);
    const pickedMosaicIsFri = pickedMosaicDt.getDay() === 5;
    const pickedMosaicHijri = getHijriCached(pickedMosaicDate);
    const pickedSchedDeeds = S.getDeeds().filter(d => I.isDeedScheduledOn(d, pickedMosaicDate, pickedMosaicHijri));
    let pickedDeedsDone = 0;
    for (const d of pickedSchedDeeds) {
      const dl = S.getDeedLog(pickedMosaicDate, d.id);
      if (dl && (d.mode === 'counter' ? (Number(dl.count) || 0) >= Math.max(1, Number(d.target) || 1) : Boolean(dl.done))) {
        pickedDeedsDone++;
      }
    }
    const pickedFardPillsHtml = I.FARD_PRAYERS.map(p => {
      const lg = S.getFard(pickedMosaicDate, p.id);
      const st = lg && lg.status ? lg.status : '';
      const pLbl = (pickedMosaicIsFri && p.id === 'dhuhr') ? 'Jumuʿah' : p.name;
      const stObj = I.PRAYER_STATUSES.find(x => x.id === st);
      const stShort = st === 'jamaah' ? 'Jamāʿah'
        : st === 'ontime' ? 'Alone'
        : st === 'late' ? 'Late'
        : st === 'missed' ? 'Missed'
        : st === 'excused' ? 'Excused'
        : '—';
      return `
        <button type="button" class="mosaic-fard-pill ${st ? 'is-' + st : 'is-empty'}"
          data-action="edit-history-fard" data-date="${pickedMosaicDate}" data-prayer="${p.id}"
          title="${esc(pLbl)} (${pickedMosaicDate}): ${esc(stObj ? stObj.label : 'Not logged')} — click to edit">
          <span class="mosaic-fard-dot"></span>
          <span class="mosaic-fard-name">${esc(pLbl)}</span>
          <span class="mosaic-fard-st">${esc(stShort)}</span>
        </button>
      `;
    }).join('');

    // EVERY Active Daily Deed Progress Cards (Counter AND Check deeds!)
    const allDeedsProgressHtml = allEnabledDeeds.map(d => {
      const ds = deedStats[d.id] || { scheduled: activeSpan, completedDays: 0, totalVal: 0, dots14: [] };
      const life = S.getDeedTotals(d.id, null, todayStr);
      const hasSched = ds.scheduled > 0;
      const sched = hasSched ? ds.scheduled : 0;
      const isCounter = d.mode === 'counter';
      const target = Math.max(1, Number(d.target) || 1);
      const pct = !hasSched
        ? 0
        : isCounter
        ? Math.min(100, Math.round((ds.totalVal / Math.max(1, target * sched)) * 100))
        : Math.min(100, Math.round((ds.completedDays / sched) * 100));
      const insight = isCounter ? extraUnitInsight(d, ds.totalVal) : '';
      const itemColor = S.resolveItemColor(d);
      const colorCls = itemColor ? 'has-item-color' : '';
      const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';

      return `
        <button class="entity-prog-card ${colorCls}" data-action="inspect-deed-progress" data-deed="${d.id}" title="Tap for detailed ${esc(d.title)} history"${colorAttr}>
          <div class="entity-prog-head">
            <span class="ledger-ico">${A.renderItemIcon(d)}</span>
            <div style="min-width:0;flex:1;text-align:left;">
              <div class="ledger-title">${esc(d.title)}</div>
              ${d.arabic ? `<div class="deed-ar" data-arabic style="font-size:calc(14.5px * var(--text-scale, 1));">${esc(d.arabic)}</div>` : ''}
            </div>
            <strong class="entity-prog-pct tabular">${hasSched ? pct + '%' : '—'}</strong>
          </div>
          <div class="entity-prog-val tabular">
            ${isCounter
              ? `${formatNumber(ds.totalVal)} <span class="ledger-unit">${esc(d.unit || '')}</span>`
              : hasSched
              ? `${ds.completedDays}<span class="ledger-unit">/${sched} days</span>`
              : `<span class="ledger-unit" style="font-size:calc(13px * var(--text-scale, 1));">Seasonal · not in window</span>`
            }
          </div>
          <div class="deed-fill-bar is-inline-prog"><div class="deed-fill-inner" style="width:${pct}%;"></div></div>
          <div class="mini-dots" style="margin:6px 0;">
            ${ds.dots14.map(dot => `<div class="mini-dot ${dot.cls}" title="${dot.date}"></div>`).join('')}
          </div>
          <div class="ledger-sub tabular" style="text-align:left;">
            ${isCounter
              ? `${days}d${insight ? ` (${insight})` : ''} · <strong>${formatNumber(life.total)} ${esc(d.unit || '')}</strong> all-time`
              : `${ds.completedDays}d in ${days}d · <strong>${life.activeDays}d</strong> all-time`
            }
          </div>
        </button>
      `;
    }).join('');

    // EVERY Good & Bad Habit Progress Cards (respecting Privacy Blur + Color Coding!)
    const allHabitsProgressHtml = [
      ...goodHabitRows.map(({ h, st }) => {
        const itemColor = S.resolveItemColor(h);
        const colorCls = itemColor ? 'has-item-color' : '';
        const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';
        return `
          <button class="entity-prog-card ${colorCls}" data-action="inspect-habit-progress" data-habit="${h.id}" title="Tap for ${esc(h.title)} history"${colorAttr}>
            <div class="entity-prog-head">
              <span class="ledger-ico">${A.renderItemIcon(h)}</span>
              <div style="min-width:0;flex:1;text-align:left;">
                <div class="ledger-title">${esc(h.title)}</div>
                <div style="font-size:calc(10.8px * var(--text-scale, 1));color:var(--ok);font-weight:600;">Good Habit · ${st.streak}d streak</div>
              </div>
              <strong class="entity-prog-pct tabular" style="color:var(--ok);">${st.rate}%</strong>
            </div>
            <div class="deed-fill-bar is-inline-prog"><div class="deed-fill-inner" style="width:${st.rate}%;${itemColor ? '' : 'background:var(--jamaah);'}"></div></div>
            <div class="mini-dots" style="margin:6px 0;">
              ${st.dots14.map(dot => `<div class="mini-dot ${dot.cls}" title="${dot.date}"></div>`).join('')}
            </div>
            <div class="ledger-sub tabular" style="text-align:left;">
              <strong>${st.doneCount}/${st.span}</strong> days completed (${days}d)
            </div>
          </button>
        `;
      }),
      ...badHabitRows.map(({ h, st }) => {
        const isMasked = Boolean(settings.privacyBlur || h.private);
        const isRevealed = Boolean(ctx.revealedHabits && ctx.revealedHabits[h.id]);
        const blurCls = (isMasked && !isRevealed) ? 'habit-blur' : '';
        const itemColor = S.resolveItemColor(h);
        const colorCls = itemColor ? 'has-item-color' : '';
        const colorAttr = itemColor ? ` style="--item-color:${esc(itemColor)};"` : '';
        return `
          <button class="entity-prog-card ${colorCls}" data-action="inspect-habit-progress" data-habit="${h.id}" title="Tap for habit details"${colorAttr}>
            <div class="entity-prog-head">
              <span class="ledger-ico">${A.renderItemIcon(h)}</span>
              <div style="min-width:0;flex:1;text-align:left;">
                <div class="ledger-title ${blurCls}">${esc(h.title)}</div>
                <div style="font-size:calc(10.8px * var(--text-scale, 1));color:var(--accent-text);font-weight:600;" class="${blurCls}">Recovery · ${st.cleanStreak}d clean</div>
              </div>
              <strong class="entity-prog-pct tabular ${blurCls}" style="color:var(--jamaah);">${st.cleanRate}%</strong>
            </div>
            <div class="deed-fill-bar is-inline-prog ${blurCls}"><div class="deed-fill-inner" style="width:${st.cleanRate}%;${itemColor ? '' : 'background:var(--jamaah);'}"></div></div>
            <div class="mini-dots ${blurCls}" style="margin:6px 0;">
              ${st.dots14.map(dot => `<div class="mini-dot ${dot.cls}" title="${dot.date}"></div>`).join('')}
            </div>
            <div class="ledger-sub tabular ${blurCls}" style="text-align:left;">
              <strong>${st.urges}</strong> urges resisted · ${st.slipDays} slip day(s) (${days}d)
            </div>
          </button>
        `;
      }),
    ].join('');

    const topReasons = Object.entries(reasonsMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxReasonCnt = topReasons.length ? topReasons[0][1] : 1;
    const pctSeg = (n) => loggedTotal ? ((n / loggedTotal) * 100).toFixed(1) : 0;

    // Realigned Dual-Ring Devotion Dial geometry (148×148 with generous 85px center cavity!)
    const outerR = 62;
    const outerC = 2 * Math.PI * outerR;
    const outerOff = outerC * (1 - onTimePct / 100);
    const innerR = 49;
    const innerC = 2 * Math.PI * innerR;
    const innerOff = innerC * (1 - deedsPct / 100);

    const observatoryHeroHtml = `
        <section class="sanctuary-hero progress-hero">
          <svg class="hero-ornament" viewBox="0 0 100 100" aria-hidden="true">
            <g transform="translate(50 50)" fill="none" stroke="currentColor" stroke-width="1.2">
              <rect x="-32" y="-32" width="64" height="64"/>
              <rect x="-32" y="-32" width="64" height="64" transform="rotate(45)"/>
              <circle r="18"/>
            </g>
          </svg>
          <div class="progress-hero-grid">
            <div class="dual-dial-wrap">
              <svg class="dual-dial-svg" viewBox="0 0 148 148" width="148" height="148" aria-label="Farḍ ${onTimePct}%, Deeds ${deedsPct}%">
                <circle cx="74" cy="74" r="${outerR}" class="dial-track"/>
                <circle cx="74" cy="74" r="${outerR}" class="dial-outer" stroke-dasharray="${outerC.toFixed(1)}" stroke-dashoffset="${outerOff.toFixed(1)}"/>
                <circle cx="74" cy="74" r="${innerR}" class="dial-track"/>
                <circle cx="74" cy="74" r="${innerR}" class="dial-inner" stroke-dasharray="${innerC.toFixed(1)}" stroke-dashoffset="${innerOff.toFixed(1)}"/>
              </svg>
              <div class="dual-dial-center tabular">
                <strong>${onTimePct}%</strong>
                <span>Farḍ<br/>On-Time</span>
              </div>
            </div>

            <div class="progress-hero-metrics">
              <div class="progress-hero-badges">
                <span class="status-pill-mini is-overall">${A.icon('scale', 'sm')} ${overallPct}% Overall (${days}d)</span>
                <span class="status-pill-mini is-jamaah">${A.icon('status_jamaah', 'sm')} ${counts.jamaah} Jamāʿah (${jamaahPct}%)</span>
                <span class="status-pill-mini is-alone">${A.icon('status_alone', 'sm')} ${counts.ontime} Alone</span>
                ${fardStreak > 0 ? `<span class="status-pill-mini is-streak">${A.icon('flame', 'sm')} ${fardStreak}d 5/5 Streak</span>` : ''}
                ${settings.enableStakes !== false ? `<span class="points-pill">${A.icon('trophy', 'sm')} ${ptsBal} pts</span>` : ''}
              </div>

              <div class="progress-kpi-grid">
                <div class="progress-kpi">
                  <span class="progress-kpi-lbl">Daily Deeds (${activeSpan} active d)</span>
                  <strong class="tabular" style="color:var(--accent-text);">${deedsPct}%</strong>
                  <small class="tabular">${deedsDoneTotal} of ${deedsExpectedTotal} completed</small>
                </div>
                <div class="progress-kpi">
                  <span class="progress-kpi-lbl">Rawātib Muʾakkadah</span>
                  <strong class="tabular">${muakkadahTotal}</strong>
                  <small>Sunnah rakʿahs in ${days}d</small>
                </div>
                <div class="progress-kpi">
                  <span class="progress-kpi-lbl">Habits Overview</span>
                  <strong class="tabular" style="color:var(--jamaah);">${goodHabits.length ? avgGoodRate + '%' : avgCleanRate + '%'}</strong>
                  <small>${goodHabits.length} good · ${badHabits.length} recovery (${avgCleanRate}% clean)</small>
                </div>
              </div>
            </div>
          </div>
        </section>
    `;

    const fardLedgerCardHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div class="day-log-header">
            <div>
              ${renderEditableSecTitle('progress_ledger', 'Daily Farḍ Prayer Log', 'calendar', `<span class="count-pill tabular">${esc(fmtShortD(rangeStartDs))} – ${esc(fmtShortD(rangeEndDs))}</span>`)}
              <div style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);margin-top:2px;">Tap any prayer pill to log or update how it was prayed · Tap a date to open it</div>
            </div>
            <div class="day-log-pager">
              <button class="btn sm" data-action="shift-prayer-log-page" data-delta="1" ${page >= maxPages - 1 ? 'disabled style="opacity:0.42;"' : ''}>${A.icon('chevLeft', 'sm')} Earlier</button>
              <button class="btn soft sm" data-action="shift-prayer-log-page" data-delta="reset" ${page === 0 ? 'disabled style="opacity:0.42;"' : ''}>Latest</button>
              <button class="btn sm" data-action="shift-prayer-log-page" data-delta="-1" ${page === 0 ? 'disabled style="opacity:0.42;"' : ''}>Newer ${A.icon('chevRight', 'sm')}</button>
            </div>
          </div>
          <div class="day-log-list">${dayLogRows.join('')}</div>
        </div>
    `;

    if (ctx && ctx._embeddedPart === 'overview') {
      return `
        <div>
          <div class="section-head">
            <div class="section-title">Devotion Observatory <span class="count-pill">${periodLabel}</span></div>
            <div class="seg-tabs">
              <button class="seg-btn ${days === 7 ? 'active' : ''}" data-action="set-progress-days" data-days="7">Week</button>
              <button class="seg-btn ${days === 30 ? 'active' : ''}" data-action="set-progress-days" data-days="30">Month</button>
              <button class="seg-btn ${days === 90 ? 'active' : ''}" data-action="set-progress-days" data-days="90">90d</button>
              <button class="seg-btn ${days === 365 ? 'active' : ''}" data-action="set-progress-days" data-days="365">Year</button>
            </div>
          </div>
          ${observatoryHeroHtml}
        </div>
      `;
    }
    if (ctx && ctx._embeddedPart === 'ledger') return fardLedgerCardHtml;

    const pillarsCardHtml = `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            ${renderEditableSecTitle('progress_pillars', 'Five Pillars of Your Day', 'deed_masjid', `<span class="count-pill">${periodLabel} · ${loggedTotal} Logged</span>`)}
            <span style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);">Green = Jamāʿah · Yellow = Alone</span>
          </div>

          <div class="stacked-bar">
            <div class="bar-seg" style="width:${pctSeg(counts.jamaah)}%;background:var(--jamaah);"></div>
            <div class="bar-seg" style="width:${pctSeg(counts.ontime)}%;background:var(--alone);"></div>
            <div class="bar-seg" style="width:${pctSeg(counts.late)}%;background:var(--late);"></div>
            <div class="bar-seg" style="width:${pctSeg(counts.missed)}%;background:var(--muted-red);"></div>
            <div class="bar-seg" style="width:${pctSeg(counts.excused)}%;background:var(--excused);"></div>
          </div>

          <div class="bar-legend tabular">
            <span class="legend-chip"><span class="legend-dot" style="background:var(--jamaah);"></span>${A.icon('status_jamaah', 'sm')} Jamāʿah: <strong>${counts.jamaah}</strong></span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--alone);"></span>${A.icon('status_alone', 'sm')} Alone: <strong>${counts.ontime}</strong></span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--late);"></span>${A.icon('status_late', 'sm')} Late: <strong>${counts.late}</strong></span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--muted-red);"></span>${A.icon('status_missed', 'sm')} Missed: <strong>${counts.missed}</strong></span>
            <span class="legend-chip"><span class="legend-dot" style="background:var(--excused);"></span>${A.icon('status_excused', 'sm')} Excused: <strong>${counts.excused}</strong></span>
          </div>

          <div class="divider"></div>
          <div class="pillar-grid">
            ${I.FARD_PRAYERS.map(p => {
              const st = byPrayer[p.id];
              const pct = st.logged ? Math.round((st.good / st.logged) * 100) : 0;
              const jH = st.logged ? Math.round((st.jamaah / st.logged) * 100) : 0;
              const aH = st.logged ? Math.round((st.ontime / st.logged) * 100) : 0;
              const lH = st.logged ? Math.round((st.late / st.logged) * 100) : 0;
              return `
                <div class="pillar-col">
                  <div class="pillar-pct tabular">${st.logged ? pct + '%' : '—'}</div>
                  <div class="pillar-track" title="${esc(p.name)}: ${st.jamaah} Jamāʿah, ${st.ontime} Alone, ${st.late} Late (${st.logged} logged)">
                    <div class="pillar-stack">
                      ${lH > 0 ? `<div class="pillar-seg is-late" style="height:${lH}%;"></div>` : ''}
                      ${aH > 0 ? `<div class="pillar-seg is-alone" style="height:${aH}%;"></div>` : ''}
                      ${jH > 0 ? `<div class="pillar-seg is-jamaah" style="height:${jH}%;"></div>` : ''}
                    </div>
                  </div>
                  <div class="pillar-ico">${A.icon('prayer_' + p.id)}</div>
                  <div class="pillar-lbl">${esc(p.name)}</div>
                  <div class="pillar-ar" data-arabic>${esc(p.arabic)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
    `;

    const deedsProgCardHtml = allEnabledDeeds.length ? `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            ${renderEditableSecTitle('progress_deeds', 'Every Daily Deed Progress', 'deeds', `<span class="count-pill">${allEnabledDeeds.length} Deeds · ${periodLabel}</span>`)}
            <span style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);">Tap any deed to inspect history</span>
          </div>
          <div class="entity-prog-grid">${allDeedsProgressHtml}</div>
        </div>
    ` : '';

    const habitsProgCardHtml = (goodHabits.length || badHabits.length) ? `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            ${renderEditableSecTitle('progress_habits', 'Every Habit Progress', 'habits', `<span class="count-pill">${goodHabits.length + badHabits.length} Habits · ${periodLabel}</span>`)}
            <span style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);">Tap any habit for 30-day log</span>
          </div>
          <div class="entity-prog-grid">${allHabitsProgressHtml}</div>
        </div>
    ` : '';

    const mosaicCardHtml = `
        <div class="card mosaic-flagship-card" style="margin-bottom:14px;">
          <div class="mosaic-card-head">
            ${renderEditableSecTitle('progress_mosaic', 'Illuminated Devotion Mosaic', 'sparkles', `<span class="count-pill tabular">${mosaicDays} Days</span>`)}
            <div class="mosaic-scale">
              <span>Less</span>
              <i class="heat-cell" data-level="0"></i>
              <i class="heat-cell" data-level="1"></i>
              <i class="heat-cell" data-level="2"></i>
              <i class="heat-cell" data-level="3"></i>
              <i class="heat-cell" data-level="4"></i>
              <span>More</span>
              <span class="mosaic-scale-sep">·</span>
              <i class="heat-cell mosaic-tile is-crown" data-level="4" aria-hidden="true"></i>
              <span>5/5 On-Time</span>
            </div>
          </div>

          <div class="mosaic-kpi-strip tabular">
            <div class="mosaic-kpi-pill">
              <span>Active Days</span>
              <strong>${mosaicActiveDays}<small>/${mosaicDays}</small></strong>
            </div>
            <div class="mosaic-kpi-pill is-crown-kpi">
              <span>5/5 Perfect Days</span>
              <strong>${mosaicCrownDays}</strong>
            </div>
            <div class="mosaic-kpi-pill">
              <span>Current Streak</span>
              <strong>${mosaicCurStreak}d</strong>
            </div>
            <div class="mosaic-kpi-pill">
              <span>Best Streak</span>
              <strong>${mosaicBestStreak}d</strong>
            </div>
            <div class="mosaic-kpi-pill">
              <span>Avg Devotion</span>
              <strong>${mosaicAvgPct}%</strong>
            </div>
          </div>

          <div class="mosaic-grid-pro" style="--mosaic-weeks:${mosaicWeeks.length};">
            <div class="mosaic-month-row">
              <span class="mosaic-rail-spacer" aria-hidden="true"></span>
              <div class="mosaic-months-track">
                ${mosaicMonthLabels.map(ml => `<span class="mosaic-month-lbl">${esc(ml)}</span>`).join('')}
              </div>
            </div>
            <div class="mosaic-body-row">
              <div class="mosaic-weekday-rail" aria-hidden="true">
                <span></span>
                <span>Mon</span>
                <span></span>
                <span>Wed</span>
                <span></span>
                <span>Fri</span>
                <span></span>
              </div>
              <div class="mosaic-weeks-grid">
                ${mosaicWeeks.map(week => `
                  <div class="mosaic-week-col">
                    ${week.map(c => {
                      if (!c) return '<span class="mosaic-tile is-pad" aria-hidden="true"></span>';
                      const isPicked = c.date === pickedMosaicDate;
                      const isTod = c.date === todayStr;
                      return `
                        <button type="button"
                          class="heat-cell mosaic-tile ${c.isCrown ? 'is-crown' : ''} ${isPicked ? 'is-picked' : ''} ${isTod ? 'is-today' : ''}"
                          data-action="pick-mosaic-day"
                          data-date="${c.date}"
                          data-level="${c.lvl}"
                          aria-label="${esc(c.date)}: ${c.pct}% devotion, ${c.fardOnTime}/5 Farḍ on-time"
                          title="${esc(c.shortGreg)} · ${c.pct}% · ${c.fardDone}/5 Farḍ${c.isCrown ? ' ★ 5/5 On-Time' : ''}">
                        </button>
                      `;
                    }).join('')}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="mosaic-inspector-bar" id="mosaicInspectorBar">
            <div class="mosaic-insp-top">
              <div class="mosaic-insp-date">
                <strong>${esc(formatGregorian(pickedMosaicDate, settings))}</strong>
                <span class="mosaic-insp-hijri">${esc(pickedMosaicHijri.formatted)}</span>
                ${pickedMosaicCell.isCrown ? '<span class="badge ok" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">★ 5/5 On-Time</span>' : ''}
              </div>
              <div class="mosaic-insp-actions tabular">
                <span class="mosaic-insp-score" data-level="${pickedMosaicCell.lvl}">${pickedMosaicCell.pct}%</span>
                <span class="mosaic-insp-deeds">${pickedDeedsDone}/${pickedSchedDeeds.length} deeds</span>
                <button type="button" class="btn soft xs" data-action="jump-date" data-date="${pickedMosaicDate}">Open in Today →</button>
              </div>
            </div>
            <div class="mosaic-insp-prayers">
              ${pickedFardPillsHtml}
            </div>
          </div>
        </div>
    `;

    const reasonsCardHtml = topReasons.length ? `
        <div class="card">
          <div style="margin-bottom:12px;">
            ${renderEditableSecTitle('progress_reasons', 'Why Prayers Were Delayed / Missed', 'shield', '<span class="count-pill">Gentle Awareness</span>')}
          </div>
          <div class="reason-bars">
            ${topReasons.map(([reason, cnt]) => `
              <div class="reason-bar-row">
                <div class="reason-bar-head">
                  <span>${esc(reason)}</span>
                  <strong class="tabular">${cnt}×</strong>
                </div>
                <div class="reason-bar-track">
                  <div class="reason-bar-fill" style="width:${Math.round((cnt / maxReasonCnt) * 100)}%;"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
    ` : '';

    const hasCustomProgSecs = Boolean(settings.tabSections && Array.isArray(settings.tabSections.progress) && settings.tabSections.progress.length);
    const progSecOrder = S.getTabSections('progress', TAB_SECTION_DEFS.progress.map(d => d.id))
      .map(it => (!hasCustomProgSecs && pw[it.id] === false) ? { id: it.id, enabled: false } : it);
    const progSecMap = {
      hero: observatoryHeroHtml,
      ledger: fardLedgerCardHtml,
      pillars: pillarsCardHtml,
      deeds: deedsProgCardHtml,
      habits: habitsProgCardHtml,
      mosaic: mosaicCardHtml,
      reasons: reasonsCardHtml,
    };

    const isProgCustOpen = Boolean(ctx && ctx.tabCustomizeOpen && ctx.tabCustomizeOpen.progress);
    const progressCustHtml = isProgCustOpen
      ? renderTabCustomizeDrawer('progress', 'Customize Devotion Observatory')
      : '';

    return `
      <div>
        <div class="page-header">
          <div>
            <h1 class="page-title">Devotion Observatory <span class="deed-ar" data-arabic style="font-size:calc(21px * var(--text-scale, 1));margin-left:8px;color:var(--accent-text);">المِيزَان</span></h1>
            <p class="page-sub">Overall devotion across the ${periodLabel.toLowerCase()} — every prayer, deed &amp; habit in quiet clarity.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <div class="seg-tabs">
              <button class="seg-btn active" data-action="set-progress-style" data-style="observatory">Observatory</button>
              <button class="seg-btn" data-action="set-progress-style" data-style="daily-deeds">Daily Deeds</button>
            </div>
            <button class="btn ${isProgCustOpen ? 'primary' : 'btn-pill-glass'} sm" data-action="toggle-tab-customize" data-tkey="progress" title="Customize Observatory sections &amp; order">
              ${A.icon('sliders', 'sm')} Customize
            </button>
            <div class="seg-tabs">
              <button class="seg-btn ${days === 7 ? 'active' : ''}" data-action="set-progress-days" data-days="7">Week</button>
              <button class="seg-btn ${days === 30 ? 'active' : ''}" data-action="set-progress-days" data-days="30">Month</button>
              <button class="seg-btn ${days === 90 ? 'active' : ''}" data-action="set-progress-days" data-days="90">90d</button>
              <button class="seg-btn ${days === 365 ? 'active' : ''}" data-action="set-progress-days" data-days="365">Year</button>
            </div>
          </div>
        </div>

        ${progressCustHtml}

        ${progSecOrder.filter(it => it.enabled).map(it => progSecMap[it.id] || '').join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 6: NEAT SEARCHABLE SETTINGS STUDIO, CLOUD AUTO-BACKUP & WI-FI SYNC
  // =========================================================================
  function renderSettings(ctx) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const Sync = window.MizanSync;
    const settings = S.getSettings();
    const meta = S.getDeviceMeta();
    const acju = window.ACJU_DATA;
    const todayStr = I.getActiveTodayStr(settings);
    const hijriNow = I.getHijriDate(todayStr, settings.hijriOffset);
    const todayTimes = I.getACJUTimes(todayStr, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
    const todayIqamah = I.getIqamahTimes(todayTimes, settings);
    const prayerOffsets = settings.prayerOffsets || {};
    const iqCfg = settings.iqamah || {};
    const notif = settings.notifications || {};
    const dnd = settings.autoSilent || {};
    const dndDurs = Object.assign({ fajr: 20, dhuhr: 15, asr: 15, maghrib: 15, isha: 20 }, dnd.durations || {});
    const isAndroid = Boolean(window.MizanAndroid);
    const hasNotifPerm = isAndroid && typeof window.MizanAndroid.hasNotificationPermission === 'function'
      ? window.MizanAndroid.hasNotificationPermission() : true;
    const hasDndPerm = isAndroid && typeof window.MizanAndroid.hasDndPermission === 'function'
      ? window.MizanAndroid.hasDndPermission() : false;

    const activeCat = (ctx && ctx.settingsCat) || 'all';
    const showCat = (catId) => activeCat === 'all' || activeCat === catId;
    const searchQ = (ctx && ctx.settingsQuery) || '';
    const searchOpen = Boolean((ctx && ctx.settingsSearchOpen) || searchQ);

    const masjidList = (window.MizanMasjids && window.MizanMasjids.LIST) ? window.MizanMasjids.LIST : [];
    const activeMasjid = getActiveMasjidInfo(settings);

    const buildMasjidOptionsHtml = (selectedId) => {
      const selKey = String(selectedId || 'custom');
      if (!cachedMasjidBaseHtml && masjidList.length) {
        const groups = {};
        for (const m of masjidList) {
          if (!groups[m.area]) groups[m.area] = [];
          groups[m.area].push(m);
        }
        cachedMasjidBaseHtml = Object.entries(groups).map(([area, list]) =>
          `<optgroup label="${esc(area)}">${list.map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</optgroup>`
        ).join('');
      }
      const base = cachedMasjidBaseHtml || '';
      const needle = `<option value="${esc(selKey)}">`;
      return base.replace(needle, `<option value="${esc(selKey)}" selected>`);
    };

    const zoneGroups = {};
    if (acju && acju.districts) {
      for (const d of acju.districts) {
        if (!zoneGroups[d.zone]) zoneGroups[d.zone] = [];
        zoneGroups[d.zone].push(d);
      }
    }

    const accentSwatches = [
      { hex: '#B01E3C', name: 'Crimson Sanctuary' },
      { hex: '#D12649', name: 'Liquid Ruby' },
      { hex: '#0088D1', name: 'Aero Azure' },
      { hex: '#14A45B', name: 'Aero Meadow' },
      { hex: '#1E8262', name: 'Mosque Emerald' },
      { hex: '#1E8C93', name: 'Bosphorus Teal' },
      { hex: '#3B82F6', name: 'Crystal Blue' },
      { hex: '#7B61FF', name: 'Sakīnah Violet' },
      { hex: '#C09240', name: 'Manuscript Gold' },
      { hex: '#D47A42', name: 'Desert Amber' },
      { hex: '#C25A7C', name: 'Sakura Rose' },
      { hex: '#7A1931', name: 'Ottoman Wine' },
    ];
    const activeThemePresetObj = S.THEME_PRESETS.find(p => p.id === settings.themePreset) || S.THEME_PRESETS[0];
    const themeDefaultAccentHex = (activeThemePresetObj && activeThemePresetObj.accent) || '#B01E3C';

    // Backup Status (from PC server /api/backups/status or Android native snapshots)
    const bkState = (ctx && ctx.backupStatus) || {};
    const bkCfg = Object.assign({}, settings.backupConfig || {}, bkState.config || {});
    const detectedClouds = Array.isArray(bkState.detectedClouds) ? bkState.detectedClouds : [];
    const savedBackups = Array.isArray(bkState.backups) ? bkState.backups : [];
    const dayOpts = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    let syncBodyHtml = '';
    if (Sync.state.isPcLocal) {
      const info = Sync.state.pcInfo;
      let qrSvg = '';
      if (info && info.pairString && window.MizanQR) {
        if (cachedQrPairStr !== info.pairString) {
          cachedQrPairStr = info.pairString;
          cachedQrSvg = window.MizanQR.toSVG(info.pairString, 152);
        }
        qrSvg = cachedQrSvg;
      }
      syncBodyHtml = info ? `
        <div class="sync-pair-grid">
          <div class="qr-frame">${qrSvg}</div>
          <div>
            <div style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);text-transform:uppercase;letter-spacing:0.08em;">6-Digit Pair PIN</div>
            <div class="pin-display">${esc((info.pairCode || '').replace(/(\d{3})(\d{3})/, '$1-$2'))}</div>
            <div style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-2);margin-bottom:6px;">Enter this URL + PIN in Android Mīzān → Settings (⚙):</div>
            <div class="code-line">${esc(info.primaryUrl)}</div>
            ${info.lanIps && info.lanIps.length > 1 ? `
              <div style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);margin-top:6px;">Other LAN IPs: ${info.lanIps.slice(1).map(ip => esc(`http://${ip}:${info.port}`)).join(', ')}</div>
            ` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
              <button class="btn soft sm" data-action="copy-text" data-copy="${esc(info.pairString)}">Copy Pair Code</button>
              <button class="btn sm" data-action="trigger-sync">${A.icon('sync', 'sm')} Sync Now</button>
              <button class="btn ghost sm" data-action="regen-pin">New PIN</button>
            </div>
          </div>
        </div>
        <div class="divider"></div>
        <div style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-3);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <span>Local SQLite: ${info.recordCount} active records · Private local-first</span>
          <span>Run <code>Allow-WiFi-Sync.bat</code> once if Windows Firewall blocks port ${info.port}.</span>
        </div>
        ${info.recentSyncs && info.recentSyncs.length ? `
          <div style="margin-top:10px;font-size:calc(12px * var(--text-scale, 1));color:var(--text-2);">
            <strong>Recent Mobile Syncs:</strong>
            ${info.recentSyncs.slice(0, 3).map(s => `
              <div style="color:var(--text-3);margin-top:2px;">
                ${esc(s.device_name)} (${esc(s.client_ip)}) · ${formatRelTime(s.synced_at)} · ↓${s.received_count} ↑${s.sent_count}
              </div>
            `).join('')}
          </div>
        ` : ''}
      ` : `<div class="empty-note">Connecting to local PC sync server…</div>`;
    } else {
      syncBodyHtml = `
        <form id="pairForm">
          <div class="field">
            <label for="syncUrlInput">PC Local Wi-Fi URL (or paste full <code>mizan://...</code> pair string)</label>
            <input class="input" id="syncUrlInput" type="text" value="${esc(meta.syncUrl)}" placeholder="e.g. http://192.168.1.12:8765" />
          </div>
          <div class="field">
            <label for="syncTokenInput">6-Digit Pair PIN (shown in PC Mīzān → Settings &amp; Sync)</label>
            <input class="input tabular" id="syncTokenInput" type="text" inputmode="numeric" value="${esc(meta.syncToken)}" placeholder="e.g. 482917" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button class="btn primary sm" type="submit">${A.icon('sync', 'sm')} Pair &amp; Sync Now</button>
            <button class="btn sm" type="button" data-action="force-full-sync">Full Resync</button>
            <span style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-3);">Last sync: ${formatRelTime(meta.lastSyncAt)}</span>
          </div>
        </form>
        <div class="setting-row" style="margin-top:12px;">
          <div class="setting-info">
            <strong>Auto-Sync on Home Wi-Fi</strong>
            <span>Quietly merges changes whenever your PC is on the same Wi-Fi</span>
          </div>
          <button class="switch" role="switch" aria-checked="${meta.autoSync ? 'true' : 'false'}" data-action="toggle-autosync"></button>
        </div>
        ${Sync.state.lastError ? `<div style="margin-top:8px;font-size:calc(12px * var(--text-scale, 1));color:var(--warn);">${esc(Sync.state.lastError)}</div>` : ''}
      `;
    }

    const catPills = [
      ['all', 'All', 'grid'],
      ['prayer', 'Prayer', 'deed_masjid'],
      ['appearance', 'Theme', 'palette'],
      ['typography', 'Text & Icons', 'deed_arabic_pen'],
      ['layout', 'Layout', 'sliders'],
      ['motion', 'Motion', 'sparkles'],
      ['alerts', 'Alerts & Audio', 'bell'],
      ['sync', 'Presets & Sync', 'cloud'],
      ['details', 'Fine Details', 'sliders'],
    ];

    const isChapterCollapsed = (catId) => {
      if (searchQ && searchQ.trim()) return false;
      return Boolean(ctx && ctx.collapsedChapters && ctx.collapsedChapters[catId]);
    };

    const chapterDivider = (num, title, ar, catId) => {
      const collapsed = isChapterCollapsed(catId);
      return `
        <button type="button" class="settings-chapter-divider ${collapsed ? 'is-collapsed' : ''}" data-action="toggle-settings-chapter" data-chapter="${catId}" aria-expanded="${collapsed ? 'false' : 'true'}" title="Click to ${collapsed ? 'expand' : 'collapse'} ${title}">
          <span class="chapter-num tabular">${num}</span>
          <span class="chapter-title">${title}</span>
          <span class="chapter-ar" data-arabic>${ar}</span>
          <span class="chapter-rule" aria-hidden="true"></span>
          <span class="chapter-chev" aria-hidden="true">${A.icon('chevDown', 'sm')}</span>
        </button>
      `;
    };

    const isFoldOpen = (foldId, fallback) => {
      if (ctx && ctx.openFolds && Object.prototype.hasOwnProperty.call(ctx.openFolds, foldId)) {
        return Boolean(ctx.openFolds[foldId]);
      }
      return Boolean(fallback);
    };

    const lazyFold = (foldId, fallback, renderBodyFn) => {
      if ((searchQ && searchQ.trim()) || isFoldOpen(foldId, fallback)) {
        return `<div class="settings-fold-body">${renderBodyFn()}</div>`;
      }
      return `<div class="settings-fold-body" data-lazy-fold="${foldId}"></div>`;
    };

    const foldSummary = (title, sub, badgeHtml) => `
      <summary class="settings-fold-sum">
        <div class="fold-head-text">
          <strong>${title}</strong>
          <span>${sub}</span>
        </div>
        <div class="fold-right">
          ${badgeHtml || ''}
          <span class="fold-chev" aria-hidden="true">${A.icon('chevDown', 'sm')}</span>
        </div>
      </summary>
    `;

    const activeOffsetCount = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(k => (parseInt(prayerOffsets[k], 10) || 0) !== 0).length;
    const customTabs = S.getCustomTabs();
    const savedPresets = typeof S.getSavedSettingsPresets === 'function' ? S.getSavedSettingsPresets() : [];
    const surfaceNameMap = {
      dark: 'Obsidian Dark',
      'liquid-glass': 'Liquid Glass',
      'frutiger-aero': 'Frutiger Aero',
      samarkand: 'Samarkand Cobalt',
      bosphorus: 'Bosphorus Teal',
      abyssal: 'Abyssal Ink',
      twilight: 'Sakīnah Twilight',
      cordoba: 'Cordoba Velvet',
      'madinah-night': 'Madīnah Night',
      'cedar-slate': 'Cedar & Slate',
      'matcha-kuro': 'Matcha Kuro',
      oled: 'Pure OLED Black',
      alhambra: 'Alhambra Clay',
      'desert-dawn': 'Desert Dawn',
      'damask-mocha': 'Damask Mocha',
      qayrawan: 'Qayrawan Amber',
      'sage-light': 'Sage Courtyard',
      parchment: 'Andalusian Paper',
      'quds-limestone': 'Quds Limestone',
      'sakura-mist': 'Sakura Mist',
    };
    const curTextSize = ['xs', 'sm', 'default', 'lg', 'xl'].includes(settings.textSize) ? settings.textSize : 'default';
    const curIconSize = ['compact', 'balanced', 'large'].includes(settings.itemIconSize) ? settings.itemIconSize : 'balanced';
    const curHeroTimesSize = ['compact', 'balanced', 'large'].includes(settings.heroPrayerTimesSize) ? settings.heroPrayerTimesSize : 'balanced';
    const replColSet = String(settings.habitReplacementColor || '').trim();
    const penColSet = String(settings.habitPenaltyColor || '').trim();

    return `
      <div id="settingsPageRoot">
        <div class="page-header" style="margin-bottom:14px;">
          <div>
            <h1 class="page-title">Settings Studio <span class="deed-ar" data-arabic style="font-size:calc(21px * var(--text-scale, 1));margin-left:8px;color:var(--accent-text);">الإِعْدَادَات</span></h1>
            <p class="page-sub">Warm, calm essentials up front — open any collapsible drawer whenever you want deep customisation.</p>
          </div>
        </div>

        <!-- Sticky Top Settings Bar (Slim While Scrolling · Expands Cleanly on Click to Search!) -->
        <div class="settings-nav-bar ${searchOpen ? 'is-search-open' : ''}" id="settingsNavBar">
          <div class="settings-bar-row">
            <button type="button" class="settings-search-trigger" id="settingsSearchTrigger" data-action="expand-settings-search" title="Click to search all settings (or press /)">
              ${A.icon('search', 'sm')}
              <span class="search-lbl">Search</span>
              <kbd class="settings-kbd">/</kbd>
            </button>
            <div class="settings-search-wrap" id="settingsSearchWrap">
              <span class="settings-search-ico">${A.icon('search', 'sm')}</span>
              <input class="input settings-search-input" id="settingsSearchInput" type="search" value="${esc(searchQ)}"
                placeholder="Search any setting… (Masjid, Iqāmah, Text Size, Icons, Preset, Zero-Lag, DND, Backup)" autocomplete="off" />
              <span class="settings-match-badge" id="settingsMatchBadge" style="display:none;"></span>
              <button type="button" class="icon-btn sm" id="clearSettingsSearchBtn" data-action="clear-settings-search" title="Clear &amp; close search">${A.icon('close', 'sm')}</button>
            </div>
            <div class="settings-cat-strip" role="tablist" aria-label="Settings categories">
              ${catPills.map(([cid, lbl, ico]) => `
                <button class="chip settings-cat-chip ${activeCat === cid ? 'active' : ''}" data-action="set-settings-cat" data-cat="${cid}" title="${lbl}">
                  <span class="cat-chip-ico" aria-hidden="true">${A.icon(ico, 'sm')}</span>
                  <span>${lbl}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div id="settingsNoMatches" class="empty-note" style="display:none;margin-bottom:14px;">
          No settings matched your search. Try "Masjid", "Iqāmah", "Text Size", "Preset", "Zero-Lag", "DND", "Liquid Glass", or "Backup".
        </div>

        <!-- ================================================================
             01 · PRAYER & HILĀL
             ================================================================ -->
        ${showCat('prayer') ? `
          ${chapterDivider('01', 'Prayer &amp; Hilāl', 'الصَّلَاة', 'prayer')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('prayer') ? 'is-collapsed' : ''}" data-chapter-body="prayer"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="prayer">
            <h3>${A.icon('pin')} Prayer Timetable, Location &amp; Hilāl Date</h3>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="location mode sri lanka acju worldwide global city gps international">
              <div class="setting-info">
                <strong>Prayer Timetable Region</strong>
                <span>Official 13-Zone ACJU Sri Lanka timetable or offline Worldwide astronomical engine</span>
              </div>
              <div class="seg-tabs">
                <button class="seg-btn ${settings.locationMode !== 'world' ? 'active' : ''}" data-action="set-location-mode" data-mode="sri-lanka">Sri Lanka (ACJU)</button>
                <button class="seg-btn ${settings.locationMode === 'world' ? 'active' : ''}" data-action="set-location-mode" data-mode="world">Worldwide</button>
              </div>
            </div>

            ${settings.locationMode === 'world' ? `
              <div class="world-engine-panel">
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="world city global location london makkah madinah dubai kuala lumpur singapore new york toronto gps">
                  <div class="setting-info">
                    <strong>Global City / GPS Location</strong>
                    <span>${esc(settings.worldCityName || 'Custom Coordinates')} (${Number(settings.worldLat || 0).toFixed(2)}°, ${Number(settings.worldLng || 0).toFixed(2)}° · UTC${Number(settings.worldTz || 0) >= 0 ? '+' : ''}${settings.worldTz || 0})</span>
                  </div>
                  <div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center;">
                    <select class="select" id="worldCitySelect" style="width:auto;min-width:190px;">
                      <option value="custom" ${!settings.worldCityId || settings.worldCityId === 'custom' ? 'selected' : ''}>Custom Coordinates</option>
                      ${(I.WORLD_CITIES || []).map(c => `<option value="${esc(c.id)}" ${settings.worldCityId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                    </select>
                    <button class="btn soft sm" data-action="detect-gps-location" title="Auto-detect latitude, longitude &amp; timezone">${A.icon('pin', 'sm')} GPS</button>
                  </div>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="calculation method mwl isna umm al qura egyptian karachi muis jakim custom fajr isha angle">
                  <div class="setting-info">
                    <strong>Calculation Method</strong>
                    <span>Fajr &amp; ʿIshāʾ twilight convention for your region</span>
                  </div>
                  <select class="select settings-select" id="worldMethodSelect">
                    ${Object.entries(I.WORLD_CALC_METHODS || {}).map(([mid, mObj]) => `
                      <option value="${esc(mid)}" ${(settings.worldMethod || 'mwl') === mid ? 'selected' : ''}>${esc(mObj.name)}</option>
                    `).join('')}
                  </select>
                </div>

                ${settings.worldMethod === 'custom' ? `
                  <div class="setting-row is-stack-mobile setting-search-item" data-stags="custom fajr angle isha angle degrees">
                    <div class="setting-info">
                      <strong>Custom Twilight Angles (°)</strong>
                      <span>Fine-tune Fajr &amp; ʿIshāʾ solar depression angles</span>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <label style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);">Fajr <input class="input tabular" id="worldCustomFajr" type="number" step="0.5" min="10" max="22" value="${Number(settings.worldCustomFajr || 18)}" style="width:72px;padding:6px 8px;display:inline-block;" /></label>
                      <label style="font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);">ʿIshāʾ <input class="input tabular" id="worldCustomIsha" type="number" step="0.5" min="10" max="22" value="${Number(settings.worldCustomIsha || 17)}" style="width:72px;padding:6px 8px;display:inline-block;" /></label>
                    </div>
                  </div>
                ` : ''}

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="asr shadow shafii hanafi madhhab juristic">
                  <div class="setting-info">
                    <strong>ʿAṣr Juristic Method</strong>
                    <span>Shāfiʿī / Mālikī / Ḥanbalī (1× shadow) or Ḥanafī (2× shadow)</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn ${Number(settings.asrShadow) !== 2 ? 'active' : ''}" data-action="set-asr-shadow" data-val="1">Shāfiʿī (1×)</button>
                    <button class="seg-btn ${Number(settings.asrShadow) === 2 ? 'active' : ''}" data-action="set-asr-shadow" data-val="2">Ḥanafī (2×)</button>
                  </div>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="latitude longitude timezone coordinates custom">
                  <div class="setting-info">
                    <strong>Exact Coordinates &amp; UTC Offset</strong>
                    <span>Automatically syncs with Qiblah Compass &amp; Prayer Display</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                    <input class="input tabular" id="worldLatInput" type="number" step="0.001" value="${Number(settings.worldLat || 51.5074)}" placeholder="Lat" title="Latitude" style="width:86px;padding:6px 8px;font-size:calc(12px * var(--text-scale, 1));" />
                    <input class="input tabular" id="worldLngInput" type="number" step="0.001" value="${Number(settings.worldLng || -0.1278)}" placeholder="Lng" title="Longitude" style="width:86px;padding:6px 8px;font-size:calc(12px * var(--text-scale, 1));" />
                    <input class="input tabular" id="worldTzInput" type="number" step="0.5" value="${Number(settings.worldTz || 0)}" placeholder="UTC" title="UTC Offset Hours" style="width:74px;padding:6px 8px;font-size:calc(12px * var(--text-scale, 1));" />
                  </div>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="custom masjid name local mosque">
                  <div class="setting-info">
                    <strong>Local Masjid Name (optional)</strong>
                    <span>Displayed neatly in Today &amp; Prayer Display</span>
                  </div>
                  <input class="input settings-select" id="customMasjidInput" type="text" value="${esc(settings.customMasjidName || '')}" placeholder="e.g. East London Mosque…" />
                </div>
              </div>
            ` : `
              <div class="setting-row is-stack-mobile setting-search-item" data-stags="acju sri lanka district zone location prayer timetable">
                <div class="setting-info">
                  <strong>District / ACJU Zone</strong>
                  <span>Official 13-zone ACJU Shāfiʿī timetable — 100% offline</span>
                </div>
                <select class="select settings-select" id="acjuDistrictSelect">
                  ${Object.entries(zoneGroups).map(([zone, list]) => `
                    <optgroup label="${esc(zone)}">
                      ${list.map(d => `<option value="${esc(d.id)}" ${d.id === settings.districtId ? 'selected' : ''}>${esc(d.name)} (${esc(zone)})</option>`).join('')}
                    </optgroup>
                  `).join('')}
                </select>
              </div>

              <div class="setting-row is-stack-mobile setting-search-item" data-stags="sri lanka colombo slave island badriya kandy galle matara beruwala kattankudy kalmunai negombo puttalam kurunegala mawanella badulla jaffna mannar masjid mosque selector directory">
                <div class="setting-info">
                  <strong>Sri Lanka Masjid Directory (${masjidList.length - 1} Masjids)</strong>
                  <span>${activeMasjid && activeMasjid.address ? esc(activeMasjid.address) : 'Filter by district or search any town / masjid across Sri Lanka'}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;width:100%;max-width:330px;">
                  <div style="display:flex;gap:7px;">
                    <select class="select" id="masjidRegionFilter" style="width:134px;flex-shrink:0;padding:7px 28px 7px 9px;font-size:calc(12px * var(--text-scale, 1));">
                      <option value="ALL">All Districts</option>
                      ${(window.MizanMasjids && window.MizanMasjids.getRegions ? window.MizanMasjids.getRegions() : []).map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}
                    </select>
                    <input class="input" id="masjidFilterInput" type="search" placeholder="Search masjid or town…" style="flex:1;min-width:0;padding:7px 10px;font-size:calc(12.2px * var(--text-scale, 1));" />
                  </div>
                  <select class="select" id="masjidSelect">
                    ${buildMasjidOptionsHtml(settings.masjidId || 'custom')}
                  </select>
                </div>
              </div>

              ${(settings.masjidId || 'custom') === 'custom' ? `
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="custom masjid name local mosque">
                  <div class="setting-info">
                    <strong>Custom Masjid Name (optional)</strong>
                    <span>Shown cleanly in Today &amp; Prayer Display</span>
                  </div>
                  <input class="input settings-select" id="customMasjidInput" type="text" value="${esc(settings.customMasjidName || '')}" placeholder="e.g. Local Jummah Masjid…" />
                </div>
              ` : ''}
            `}

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="hijri hilal date offset moon calendar adjustment acju online">
              <div class="setting-info">
                <strong>Hijri Hilāl Offset</strong>
                <span>Today: <strong style="display:inline;color:var(--accent-bright);">${esc(hijriNow.formatted)}</strong></span>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                <div class="seg-tabs">
                  ${[-2, -1, 0, 1, 2].map(v => `
                    <button class="seg-btn ${settings.hijriOffset === v ? 'active' : ''}" data-action="set-hijri-offset" data-val="${v}">${v > 0 ? '+' + v : v}</button>
                  `).join('')}
                </div>
                <button class="btn soft sm" data-action="check-acju-hilal" title="Sync official offset from acju.lk">Check acju.lk</button>
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="24 hour time format clock am pm">
              <div class="setting-info">
                <strong>24-Hour Time Format</strong>
                <span>Switch between 4:43 AM and 04:43</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.use24h ? 'true' : 'false'}" data-action="toggle-setting" data-key="use24h"></button>
            </div>

            <!-- Collapsible Dropdown Drawer: Prayer Timing Rules (Elevation & Maghrib Rollover) -->
            <details class="settings-fold" data-fold-id="fold-prayer-rules" ${isFoldOpen('fold-prayer-rules', false) ? 'open' : ''}>
              ${foldSummary('Prayer Timing Rules', 'High-rise apartment elevation adjustment &amp; Maghrib Islamic day rollover', `<span class="badge">${String(settings.highRiseTier || '0') !== '0' ? `Elev ±${settings.highRiseTier}m` : 'Standard'}</span>`)}
              <div class="settings-fold-body">
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="high rise elevation apartment floor adjustment prayer timing rules">
                  <div class="setting-info">
                    <strong>High-Rise Elevation Adjustment</strong>
                    <span>Official ACJU rule for multi-story apartments</span>
                  </div>
                  <div class="seg-tabs" id="highRisePills" role="radiogroup" aria-label="High-rise floor tier">
                    <button class="seg-btn ${String(settings.highRiseTier || '0') === '0' ? 'active' : ''}" data-action="set-high-rise" data-val="0">0–5F <small style="opacity:0.75;">(0m)</small></button>
                    <button class="seg-btn ${String(settings.highRiseTier) === '1' ? 'active' : ''}" data-action="set-high-rise" data-val="1">6–35F <small style="opacity:0.75;">(±1m)</small></button>
                    <button class="seg-btn ${String(settings.highRiseTier) === '2' ? 'active' : ''}" data-action="set-high-rise" data-val="2">35–87F <small style="opacity:0.75;">(±2m)</small></button>
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="maghrib islamic day sunset rollover hijri timing rules">
                  <div class="setting-info">
                    <strong>New Islamic Day Begins at Maghrib</strong>
                    <span>Hijri date &amp; Islamic day advance automatically at Maghrib sunset</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${settings.hijriMaghribShift !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="hijriMaghribShift"></button>
                </div>
              </div>
            </details>

            <!-- Collapsible Dropdown Drawer: Manual Iqāmah Time Editor -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-iqamah" ${isFoldOpen('fold-iqamah', false) ? 'open' : ''} data-stags="manual iqamah time selector offset fixed clock fajr dhuhr asr maghrib isha">
              ${foldSummary('Manual Iqāmah Time Editor', 'Set +minutes after Adhān or fixed clock time (HH:MM) per prayer', '<span class="badge">5 Prayers</span>')}
              ${lazyFold('fold-iqamah', false, () => `
                <div class="iqamah-editor-list">
                  ${I.FARD_PRAYERS.map(p => {
                    const pc = Object.assign({ mode: 'offset', offset: 15, fixed: '12:30' }, iqCfg[p.id] || {});
                    const adhanTxt = todayTimes ? I.formatMinutes(todayTimes[p.id], settings.use24h) : '';
                    const iqTxt = todayIqamah ? I.formatMinutes(todayIqamah[p.id], settings.use24h) : '';
                    return `
                      <div class="iqamah-editor-row">
                        <div class="iqamah-ed-left">
                          <span class="iqamah-ed-ico">${A.icon('prayer_' + p.id, 'sm')}</span>
                          <div>
                            <strong>${esc(p.name)}</strong>
                            <small class="tabular">Adhān ${adhanTxt} → <b style="color:var(--accent-text);">Iqāmah ${iqTxt}</b></small>
                          </div>
                        </div>
                        <div class="iqamah-ed-controls">
                          <div class="seg-tabs">
                            <button class="seg-btn ${pc.mode !== 'fixed' ? 'active' : ''}" data-action="set-iqamah-mode" data-prayer="${p.id}" data-mode="offset">+Min</button>
                            <button class="seg-btn ${pc.mode === 'fixed' ? 'active' : ''}" data-action="set-iqamah-mode" data-prayer="${p.id}" data-mode="fixed">Fixed</button>
                          </div>
                          ${pc.mode === 'fixed' ? `
                            <input type="time" class="input iqamah-time-input tabular" data-iqamah-fixed="${p.id}" value="${esc(pc.fixed || '12:30')}" />
                          ` : `
                            <div class="stepper">
                              <button class="step-btn" data-action="step-iqamah-offset" data-prayer="${p.id}" data-delta="-1">−</button>
                              <span class="step-val tabular">+${pc.offset}m</span>
                              <button class="step-btn" data-action="step-iqamah-offset" data-prayer="${p.id}" data-delta="1">+</button>
                            </div>
                          `}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `)}
            </details>

            <!-- Collapsible Dropdown Drawer: Prayer Time Offset Manager -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-offsets" ${isFoldOpen('fold-offsets', false) ? 'open' : ''} data-stags="prayer time offset manager minutes fajr sunrise dhuhr zuhr asr maghrib isha">
              ${foldSummary('Prayer Time Offset Manager (± Minutes)', 'Fine-tune any individual ACJU time by ±1–30 minutes', `<span class="badge ${activeOffsetCount ? 'accent' : ''}">${activeOffsetCount ? `${activeOffsetCount} adjusted` : 'All 0m'}</span>`)}
              ${lazyFold('fold-offsets', false, () => `
                <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
                  <button class="btn ghost xs" data-action="reset-prayer-offsets">Reset All Offsets to 0m</button>
                </div>
                <div class="offset-mgr-grid">
                  ${[
                    ['fajr', 'Fajr'],
                    ['sunrise', 'Sunrise'],
                    ['dhuhr', 'Ẓuhr'],
                    ['asr', 'ʿAṣr'],
                    ['maghrib', 'Maghrib'],
                    ['isha', 'ʿIshāʾ'],
                  ].map(([pid, lbl]) => {
                    const ov = parseInt(prayerOffsets[pid], 10) || 0;
                    const tmTxt = todayTimes ? I.formatMinutes(todayTimes[pid], settings.use24h) : '';
                    return `
                      <div class="offset-mgr-cell">
                        <div class="offset-mgr-head">
                          <span>${lbl}</span>
                          <small class="tabular">${tmTxt}</small>
                        </div>
                        <div class="stepper" style="width:100%;justify-content:space-between;">
                          <button class="step-btn" data-action="step-prayer-offset" data-prayer="${pid}" data-delta="-1">−</button>
                          <span class="step-val tabular" style="color:${ov !== 0 ? 'var(--accent-text)' : 'var(--text-2)'};">${ov > 0 ? '+' + ov : ov}m</span>
                          <button class="step-btn" data-action="step-prayer-offset" data-prayer="${pid}" data-delta="1">+</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `)}
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             02 · THEME & ATMOSPHERE
             ================================================================ -->
        ${showCat('appearance') ? `
          ${chapterDivider('02', 'Theme &amp; Atmosphere', 'الجَمَال', 'appearance')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('appearance') ? 'is-collapsed' : ''}" data-chapter-body="appearance"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="appearance">
            <h3>${A.icon('sparkles')} Theme Studio &amp; Atmosphere <span class="count-pill">${S.THEME_PRESETS.length} Themes</span></h3>
            <div class="setting-search-item" data-stags="theme preset liquid glass frutiger aero madinah twilight desert oled oxblood paper ivory crimson bosphorus abyssal cordoba cedar matcha damask qayrawan amber quds sakura">
              <div class="theme-grid">
                ${S.THEME_PRESETS.map(p => {
                  const barColor = p.adaptiveAccent ? settings.accent : p.accent;
                  const active = p.adaptiveAccent
                    ? settings.surface === 'liquid-glass'
                    : settings.themePreset === p.id;
                  return `
                    <button class="theme-card ${active ? 'active' : ''}" data-action="apply-preset" data-preset="${p.id}">
                      <div class="theme-mini" style="background:${p.previewBg};">
                        <div class="theme-mini-bar" style="background:${barColor};"></div>
                        <div class="theme-mini-row" style="background:${p.previewCard};">
                          <span class="theme-mini-dot" style="background:${barColor};"></span>
                          <span class="theme-mini-line"></span>
                        </div>
                      </div>
                      <strong style="display:block;font-size:calc(12.6px * var(--text-scale, 1));">${esc(p.name)}</strong>
                      <span style="font-size:calc(10.8px * var(--text-scale, 1));color:var(--text-3);">${esc(p.desc)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="accent color colour swatch custom hex liquid glass">
              <div class="setting-info">
                <strong>Accent Color</strong>
                <span>Instantly tints Liquid Glass, buttons, active tabs &amp; highlights</span>
              </div>
              <div class="color-swatch-row settings-accent-grid">
                <button type="button" class="color-default-btn ${settings.accent.toLowerCase() === themeDefaultAccentHex.toLowerCase() ? 'active' : ''}"
                  data-action="set-accent" data-hex="${esc(themeDefaultAccentHex)}" title="Use active theme's default accent">Theme Accent</button>
                ${accentSwatches.slice(0, 6).map(sw => `
                  <button type="button" class="color-dot-btn ${settings.accent.toLowerCase() === sw.hex.toLowerCase() ? 'active' : ''}"
                    style="--sw:${sw.hex};" title="${esc(sw.name)}"
                    data-action="set-accent" data-hex="${sw.hex}"></button>
                `).join('')}
                ${accentSwatches.slice(6, 12).map(sw => `
                  <button type="button" class="color-dot-btn ${settings.accent.toLowerCase() === sw.hex.toLowerCase() ? 'active' : ''}"
                    style="--sw:${sw.hex};" title="${esc(sw.name)}"
                    data-action="set-accent" data-hex="${sw.hex}"></button>
                `).join('')}
                <label class="color-custom-btn" title="Pick any custom accent color">
                  <span class="color-custom-preview" style="background:${esc(settings.accent)};"></span>
                  <span>Custom</span>
                  <input type="color" id="customColorPicker" value="${esc(settings.accent)}" />
                </label>
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="pure liquid glass background effects aurora orbs clean backdrop">
              <div class="setting-info">
                <strong>Background Effects &amp; Aurora Orbs</strong>
                <span>Turn off for a calm, clean backdrop with only your accent color</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.ambientBackdrop !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="ambientBackdrop"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="sky atmospheric shine sheen horizon shimmer celestial arc refraction glow toggle">
              <div class="setting-info">
                <strong>Sky Atmospheric Shine</strong>
                <span>Soft natural horizon sheen &amp; sky refraction on Today’s celestial observatory</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.showCelestialShine !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showCelestialShine" aria-label="Sky atmospheric shine"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="hero card shine sheen sweep shimmer gleam main card light reflection toggle">
              <div class="setting-info">
                <strong>Hero Card Shine</strong>
                <span>The soft light sheen that drifts across Today’s main card now and then</span>
              </div>
              <button class="switch" role="switch" aria-label="Hero card shine" aria-checked="${settings.heroShine !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="heroShine"></button>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="liquid glass glow size radius pointer specular compact balanced wide hover halo">
              <div class="setting-info">
                <strong>Liquid Glass Glow Size</strong>
                <span>Adjust subtle glass light-catch radius across cards &amp; widgets</span>
              </div>
              <div class="seg-tabs">
                ${[
                  ['compact', 'Compact'],
                  ['balanced', 'Balanced'],
                  ['wide', 'Wide'],
                ].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.glassGlowSize || 'balanced') === val ? 'active' : ''}" data-action="set-glow-size" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <!-- Fold: Surface, Sky & Glass Craft -->
            <details class="settings-fold" data-fold-id="fold-surface-craft" ${isFoldOpen('fold-surface-craft', false) ? 'open' : ''}>
              ${foldSummary('Surface, Sky &amp; Glass Craft', 'Surface material, Sky Preview (Arc / 24h Orbit), glass blur, borders, card depth, ambient glow &amp; Zellige ornament', '<span class="badge">Fine-Tune</span>')}
              ${lazyFold('fold-surface-craft', false, () => `
                <div class="setting-row setting-search-item" data-stags="surface material obsidian liquid glass frutiger aero madinah twilight desert oled oxblood ivory paper bosphorus abyssal cordoba cedar matcha damask qayrawan amber quds sakura">
                  <div class="setting-info">
                    <strong>Surface Material</strong>
                    <span>Pair any glass, stone, or velvet surface with your accent color</span>
                  </div>
                  <select class="select settings-select" id="surfaceSelect">
                    ${[
                      ['dark', 'Obsidian Dark'],
                      ['liquid-glass', 'Liquid Glass'],
                      ['frutiger-aero', 'Frutiger Aero'],
                      ['samarkand', 'Samarkand Cobalt'],
                      ['bosphorus', 'Bosphorus Teal'],
                      ['abyssal', 'Abyssal Ink'],
                      ['twilight', 'Sakīnah Twilight'],
                      ['cordoba', 'Cordoba Velvet'],
                      ['madinah-night', 'Madīnah Night'],
                      ['cedar-slate', 'Cedar & Slate'],
                      ['matcha-kuro', 'Matcha Kuro'],
                      ['oled', 'Pure OLED Black'],
                      ['alhambra', 'Alhambra Clay'],
                      ['desert-dawn', 'Desert Dawn'],
                      ['damask-mocha', 'Damask Mocha'],
                      ['qayrawan', 'Qayrawan Amber'],
                      ['sage-light', 'Sage Courtyard (Light)'],
                      ['parchment', 'Andalusian Paper (Light)'],
                      ['quds-limestone', 'Quds Limestone (Light)'],
                      ['sakura-mist', 'Sakura Mist (Light)'],
                    ].map(([id, lbl]) => `<option value="${id}" ${settings.surface === id ? 'selected' : ''}>${lbl}</option>`).join('')}
                  </select>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="sky preview style horizon arc 24h earth orbit globe tahajjud astrolabe">
                  <div class="setting-info">
                    <strong>Sky Preview Style</strong>
                    <span>Switch Today’s celestial header between the Horizon Arc and interactive 24h Earth Orbit</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn ${(settings.skyPreviewMode || 'arc') !== 'orbital' ? 'active' : ''}" data-action="set-sky-mode" data-mode="arc">Horizon Arc</button>
                    <button class="seg-btn ${settings.skyPreviewMode === 'orbital' ? 'active' : ''}" data-action="set-sky-mode" data-mode="orbital">24h Earth Orbit</button>
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="glass blur intensity frosted subtle balanced backdrop translucency">
                  <div class="setting-info">
                    <strong>Glass Blur Intensity</strong>
                    <span>Control backdrop frost depth on Liquid Glass, Frutiger Aero &amp; translucent surfaces</span>
                  </div>
                  <select class="select settings-select" data-style-select="glassBlur">
                    <option value="subtle" ${settings.glassBlur === 'subtle' ? 'selected' : ''}>Subtle Air</option>
                    <option value="balanced" ${(settings.glassBlur || 'balanced') === 'balanced' ? 'selected' : ''}>Balanced Frosted</option>
                    <option value="frosted" ${settings.glassBlur === 'frosted' ? 'selected' : ''}>Deep Frosted</option>
                  </select>
                </div>

                <div class="setting-row setting-search-item" data-stags="card border crispness hairline balanced defined edge stroke">
                  <div class="setting-info">
                    <strong>Card Border Crispness</strong>
                    <span>Adjust card &amp; button outline contrast from airy hairline to crisp defined edges</span>
                  </div>
                  <select class="select settings-select" data-style-select="borderCrispness">
                    <option value="hairline" ${settings.borderCrispness === 'hairline' ? 'selected' : ''}>Hairline Whisper</option>
                    <option value="balanced" ${(settings.borderCrispness || 'balanced') === 'balanced' ? 'selected' : ''}>Balanced Edge</option>
                    <option value="defined" ${settings.borderCrispness === 'defined' ? 'selected' : ''}>Defined Crisp</option>
                  </select>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="card shadow depth flat subtle elevated elevation drop shadow">
                  <div class="setting-info">
                    <strong>Card Shadow Depth</strong>
                    <span>Tune card elevation from flat architectural surfaces to deep tactile shadows</span>
                  </div>
                  <div class="seg-tabs">
                    ${[
                      ['flat', 'Flat'],
                      ['subtle', 'Subtle'],
                      ['elevated', 'Elevated'],
                    ].map(([val, lbl]) => `
                      <button class="seg-btn ${(settings.cardDepth || 'subtle') === val ? 'active' : ''}" data-action="set-card-depth" data-val="${val}">${lbl}</button>
                    `).join('')}
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="corner geometry radius sharp balanced pillowy roundness">
                  <div class="setting-info">
                    <strong>Corner Geometry</strong>
                    <span>Card &amp; button curvature style</span>
                  </div>
                  <select class="select settings-select" data-style-select="radiusStyle">
                    <option value="sharp" ${settings.radiusStyle === 'sharp' ? 'selected' : ''}>Architectural Sharp</option>
                    <option value="balanced" ${settings.radiusStyle === 'balanced' ? 'selected' : ''}>Balanced Luxury</option>
                    <option value="pillowy" ${settings.radiusStyle === 'pillowy' ? 'selected' : ''}>Pillowy Soft</option>
                  </select>
                </div>

                <div class="setting-row setting-search-item" data-stags="ambient glow intensity luminous">
                  <div class="setting-info">
                    <strong>Ambient Glow</strong>
                    <span>Luminous halo intensity on cards &amp; active indicators</span>
                  </div>
                  <select class="select settings-select" data-style-select="glowLevel">
                    <option value="off" ${settings.glowLevel === 'off' ? 'selected' : ''}>Off (Flat)</option>
                    <option value="subtle" ${settings.glowLevel === 'subtle' ? 'selected' : ''}>Subtle Glow</option>
                    <option value="rich" ${settings.glowLevel === 'rich' ? 'selected' : ''}>Rich Luminous</option>
                  </select>
                </div>

                <div class="setting-row setting-search-item" data-stags="ornament zellige geometric islamic pattern minimal flat">
                  <div class="setting-info">
                    <strong>Zellige Ornament</strong>
                    <span>Subtle Islamic geometric watermark across hero &amp; backdrop</span>
                  </div>
                  <select class="select settings-select" data-style-select="ornamentMode">
                    <option value="subtle" ${settings.ornamentMode !== 'minimal' ? 'selected' : ''}>Zellige Geometry</option>
                    <option value="minimal" ${settings.ornamentMode === 'minimal' ? 'selected' : ''}>Minimal Flat</option>
                  </select>
                </div>
              `)}
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             03 · TYPOGRAPHY & SCALE
             ================================================================ -->
        ${showCat('typography') ? `
          ${chapterDivider('03', 'Typography &amp; Scale', 'الخَطّ', 'typography')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('typography') ? 'is-collapsed' : ''}" data-chapter-body="typography"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="typography">
            <h3>${A.icon('deed_arabic_pen')} Reading Comfort, Fonts &amp; Icon Sizing</h3>

            ${(() => {
              const opt = (key, list, cur) => list.map(([group, items]) => `<optgroup label="${esc(group)}">${items.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>`).join('');
              const bodyFonts = [
                ['System (no download)', [['sans', 'Modern Clean Sans'], ['editorial', 'Editorial Serif'], ['rounded', 'Soft Rounded'], ['humanist', 'Classic Humanist'], ['literary', 'Classical Literary Serif'], ['geometric', 'Architectural Geometric'], ['elegant', 'Luxury Display Serif'], ['mono', 'Precision Studio Mono']]],
                ['Bundled · Clean', [['inter', 'Inter'], ['outfit', 'Outfit (geometric)'], ['nunito', 'Nunito (rounded)'], ['readable', 'Atkinson Hyperlegible (easiest to read)']]],
                ['Bundled · Serif', [['lora', 'Lora'], ['playfair', 'Playfair Display']]],
                ['Bundled · Code & Pixel', [['jetbrains', 'JetBrains Mono'], ['pixel', 'Pixelify Sans (pixel)'], ['silkscreen', 'Silkscreen (pixel caps)'], ['terminal', 'VT323 (retro terminal)']]],
              ];
              const headFonts = [['Same as body', [['match', 'Match body font']]]].concat(bodyFonts, [['Headings only', [['arcade', 'Press Start 2P (8-bit arcade)']]]]);
              const arFonts = [
                ['System', [['system', 'Default (Amiri if installed, else system)']]],
                ['Naskh · classic & fully vocalised', [['amiri', 'Amiri'], ['scheherazade', 'Scheherazade New'], ['naskh', 'Noto Naskh Arabic'], ['lateef', 'Lateef']]],
                ['Kufi & modern', [['kufi', 'Noto Kufi Arabic'], ['reemkufi', 'Reem Kufi'], ['cairo', 'Cairo'], ['messiri', 'El Messiri']]],
                ['Calligraphic', [['ruqaa', 'Aref Ruqaa']]],
              ];
              return `
                <div class="setting-row setting-search-item" data-stags="typography font body text editorial serif sans rounded humanist literary geometric elegant mono pixel inter lora nunito outfit playfair jetbrains atkinson readable silkscreen vt323 terminal">
                  <div class="setting-info">
                    <strong>Body Font</strong>
                    <span>The font for all regular text · bundled fonts work offline</span>
                  </div>
                  <select class="select settings-select" data-style-select="fontStyle">${opt('fontStyle', bodyFonts, settings.fontStyle || 'sans')}</select>
                </div>
                <div class="setting-row setting-search-item" data-stags="typography font heading title headline display arcade press start">
                  <div class="setting-info">
                    <strong>Heading Font</strong>
                    <span>Titles &amp; headings can use a different font from the body</span>
                  </div>
                  <select class="select settings-select" data-style-select="headingFont">${opt('headingFont', headFonts, settings.headingFont || 'match')}</select>
                </div>
                <div class="setting-row setting-search-item" data-stags="arabic font script calligraphy naskh kufi amiri scheherazade lateef cairo messiri ruqaa reem noto">
                  <div class="setting-info">
                    <strong>Arabic Font</strong>
                    <span>Used for every Arabic word, duʿāʾ &amp; title</span>
                  </div>
                  <select class="select settings-select" data-style-select="arabicFont">${opt('arabicFont', arFonts, settings.arabicFont || 'system')}</select>
                </div>
                <div class="font-preview setting-search-item" data-stags="font preview sample">
                  <div class="font-preview-head">Mīzān · Daily Deeds &amp; Sanctuary</div>
                  <div class="font-preview-body">Ṣalāh at its time is the most beloved of deeds — 4:51 AM · 12 rakʿahs</div>
                  <div class="font-preview-ar" data-arabic>بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
                </div>
              `;
            })()}

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="text size font size reading readability xs sm default lg xl larger smaller">
              <div class="setting-info">
                <strong>Text Size</strong>
                <span>Adjust reading comfort smoothly across titles, cards &amp; labels</span>
              </div>
              <div class="seg-tabs">
                ${[
                  ['xs', 'XS'],
                  ['sm', 'S'],
                  ['default', 'Default'],
                  ['lg', 'L'],
                  ['xl', 'XL'],
                ].map(([val, lbl]) => `
                  <button class="seg-btn ${curTextSize === val ? 'active' : ''}" data-action="set-text-size" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="deeds habits icon size compact balanced large glyph scale icons">
              <div class="setting-info">
                <strong>Deeds &amp; Habits Icon Size</strong>
                <span>Scale artwork icons on Daily Deeds and Habit cards cleanly</span>
              </div>
              <div class="seg-tabs">
                ${[
                  ['compact', 'Compact'],
                  ['balanced', 'Balanced'],
                  ['large', 'Large'],
                ].map(([val, lbl]) => `
                  <button class="seg-btn ${curIconSize === val ? 'active' : ''}" data-action="set-item-icon-size" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="arabic script scale calligraphy size zoom 90 100 115 130">
              <div class="setting-info">
                <strong>Arabic Script Scale</strong>
                <span>Resize vocalized Arabic calligraphy independently across prayers, adhkār &amp; headers</span>
              </div>
              <div class="seg-tabs">
                ${[90, 100, 115, 130].map(sc => `
                  <button class="seg-btn ${Number(settings.arabicScale || 100) === sc ? 'active' : ''}" data-action="set-arabic-scale" data-val="${sc}">${sc}%</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="ui scale interface zoom percentage compact large 88 95 100 108 116">
              <div class="setting-info">
                <strong>Interface Scale</strong>
                <span>Adjust overall UI sizing cleanly across desktop &amp; mobile</span>
              </div>
              <div class="seg-tabs">
                ${[88, 95, 100, 108, 116].map(sc => `
                  <button class="seg-btn ${Number(settings.uiScale || 100) === sc ? 'active' : ''}" data-action="set-ui-scale" data-val="${sc}">${sc}%</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="zoom indicator percent badge ctrl scroll show hide">
              <div class="setting-info">
                <strong>Zoom Indicator</strong>
                <span>A small % badge that fades out after you zoom in or out (Ctrl +/−/0 or Ctrl + scroll)</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.zoomIndicator !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="zoomIndicator"></button>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="zoom indicator position corner top bottom center">
              <div class="setting-info">
                <strong>Zoom Indicator Position</strong>
                <span>Where the zoom badge appears</span>
              </div>
              <div class="seg-tabs">
                ${[['top-right', 'Top right'], ['top-center', 'Top'], ['bottom-center', 'Bottom'], ['bottom-right', 'Bottom right']].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.zoomIndicatorPos || 'top-right') === val ? 'active' : ''}" data-action="set-zoom-pos" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="zoom indicator duration fade time linger">
              <div class="setting-info">
                <strong>Zoom Indicator Fade</strong>
                <span>How long the badge lingers before fading</span>
              </div>
              <div class="seg-tabs">
                ${[['quick', 'Quick'], ['normal', 'Normal'], ['long', 'Long']].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.zoomIndicatorTime || 'quick') === val ? 'active' : ''}" data-action="set-zoom-time" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="zoom glow lag smooth performance cursor light saver">
              <div class="setting-info">
                <strong>Smooth Glow When Zoomed</strong>
                <span>Keeps the cursor glow light and lag-free while the window is zoomed in (shrinks it and trims its repaint work)</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.zoomGlowSaver !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="zoomGlowSaver"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="show arabic script calligraphy labels toggle">
              <div class="setting-info">
                <strong>Show Arabic Script Labels</strong>
                <span>Display refined vocalized Arabic calligraphy alongside prayers &amp; adhkār</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.showArabic ? 'true' : 'false'}" data-action="toggle-setting" data-key="showArabic"></button>
            </div>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             04 · LAYOUT & WORKSPACE
             ================================================================ -->
        ${showCat('layout') ? `
          ${chapterDivider('04', 'Layout &amp; Workspace', 'التَّنْسِيق', 'layout')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('layout') ? 'is-collapsed' : ''}" data-chapter-body="layout"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="layout">
            <h3>${A.icon('scale')} Layout Studio &amp; Personalisation</h3>

            <div class="setting-search-item" data-stags="layout preset blueprint sanctuary daily deeds bento studio editorial manuscript monastic zen masjid command hub" style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px;flex-wrap:wrap;">
                <div>
                  <strong style="display:block;font-size:calc(13.4px * var(--text-scale, 1));">Pre-Built Layout Presets</strong>
                  <span style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);">Transform Today’s prayer cards, deeds layout, chrome &amp; spacing in one tap</span>
                </div>
                <span class="count-pill">${(S.LAYOUT_PRESETS || []).length} Blueprints</span>
              </div>
              <div class="layout-preset-grid">
                ${(S.LAYOUT_PRESETS || []).map(lp => {
                  const isAct = (settings.layoutPreset || 'sanctuary') === lp.id;
                  return `
                    <button type="button" class="layout-preset-card ${isAct ? 'active' : ''}" data-action="apply-layout-preset" data-preset="${esc(lp.id)}">
                      <div class="layout-preset-top">
                        <span class="layout-preset-ico">${A.icon(lp.icon || 'grid4', 'sm')}</span>
                        <span class="badge ${isAct ? 'accent' : ''}" style="font-size:calc(10px * var(--text-scale, 1));padding:1px 7px;">${esc(lp.badge || 'Preset')}</span>
                      </div>
                      <strong class="layout-preset-name">${esc(lp.name)}</strong>
                      <span class="layout-preset-desc">${esc(lp.desc)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            ${(() => {
              const fbSet = Object.assign({ style: 'buttons' }, settings.fardButtons || {});
              const dStyle = settings.deedCardStyle || 'classic';
              return `
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="prayer checker ui style fard buttons wing slanted compact bar horology dock bento cards grid">
                  <div class="setting-info">
                    <strong>Prayer Checker Style</strong>
                    <span>Choose Classic buttons, Daily Deeds slanted wing, Compact horology dock, or Bento grid</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn ${fbSet.style === 'buttons' || !['wing', 'compact-bar', 'cards-grid'].includes(fbSet.style) ? 'active' : ''}" data-action="set-fard-style" data-val="buttons">Classic</button>
                    <button class="seg-btn ${fbSet.style === 'wing' ? 'active' : ''}" data-action="set-fard-style" data-val="wing">Wing</button>
                    <button class="seg-btn ${fbSet.style === 'compact-bar' ? 'active' : ''}" data-action="set-fard-style" data-val="compact-bar">Compact</button>
                    <button class="seg-btn ${fbSet.style === 'cards-grid' ? 'active' : ''}" data-action="set-fard-style" data-val="cards-grid">Bento</button>
                  </div>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="deeds card ui style classic daily deeds slanted wing bento tiles minimal list editorial checklist">
                  <div class="setting-info">
                    <strong>Deeds Card Style</strong>
                    <span>Switch Daily Deeds between Classic cards, Slanted Wing, 2-Column Bento, or Minimal Checklist</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn ${dStyle === 'classic' || !['daily-deeds', 'bento', 'minimal-list'].includes(dStyle) ? 'active' : ''}" data-action="set-deed-style" data-val="classic">Classic</button>
                    <button class="seg-btn ${dStyle === 'daily-deeds' ? 'active' : ''}" data-action="set-deed-style" data-val="daily-deeds">Wing</button>
                    <button class="seg-btn ${dStyle === 'bento' ? 'active' : ''}" data-action="set-deed-style" data-val="bento">Bento</button>
                    <button class="seg-btn ${dStyle === 'minimal-list' ? 'active' : ''}" data-action="set-deed-style" data-val="minimal-list">Minimal</button>
                  </div>
                </div>
              `;
            })()}

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="hero prayer times strip visibility size compact balanced large 6 slot acju timetable">
              <div class="setting-info">
                <strong>Hero Prayer Times Strip</strong>
                <span>Show or hide the 6-slot timetable strip on Today and choose its display size</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end;">
                <button class="switch" role="switch" aria-checked="${settings.showPrayerStrip !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showPrayerStrip" title="Show or hide 6-slot prayer times strip"></button>
                <div class="seg-tabs">
                  ${[
                    ['compact', 'Compact'],
                    ['balanced', 'Balanced'],
                    ['large', 'Large'],
                  ].map(([val, lbl]) => `
                    <button class="seg-btn ${curHeroTimesSize === val ? 'active' : ''}" data-action="set-hero-times-size" data-val="${val}">${lbl}</button>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="hide side dock sidebar collapse toggle navigation rail menu shortcut">
              <div class="setting-info">
                <strong>Hide Side Dock</strong>
                <span>Tuck away the desktop navigation rail for extra room — restore anytime via the Menu handle or <code>[</code></span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.sideDockHidden ? 'true' : 'false'}" data-action="toggle-side-dock"></button>
            </div>

            <div class="simple-mode-banner-row setting-search-item" data-stags="simple mode barebones minimal clean daily deeds focus">
              <div class="setting-info">
                <strong>Simple Mode (Calm Barebones Sanctuary)</strong>
                <span>Strips Mīzān down to just Today (slanted prayer &amp; deed cards), Daily Deeds Stats &amp; Settings — effortless &amp; clutter-free</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.simpleMode ? 'true' : 'false'}" data-action="toggle-setting" data-key="simpleMode"></button>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="simple mode exit toggle pill dot button off switch back">
              <div class="setting-info">
                <strong>Simple Mode Exit Control</strong>
                <span>A quiet switch that sits in a corner only while Simple Mode is on, so you can always turn it off</span>
              </div>
              <div class="seg-tabs">
                ${[['pill', 'Pill'], ['dot', 'Dot'], ['off', 'Hidden']].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.simpleToggle || 'pill') === val ? 'active' : ''}" data-action="set-simple-toggle" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="simple mode exit toggle position corner">
              <div class="setting-info">
                <strong>Exit Control Position</strong>
                <span>Which corner the Simple Mode switch sits in</span>
              </div>
              <div class="seg-tabs">
                ${[['bottom-right', 'Bottom right'], ['bottom-left', 'Bottom left'], ['top-right', 'Top right'], ['top-left', 'Top left']].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.simpleTogglePos || 'bottom-right') === val ? 'active' : ''}" data-action="set-simple-pos" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row is-stack-mobile setting-search-item" data-stags="simple mode exit toggle visibility faint clear opacity">
              <div class="setting-info">
                <strong>Exit Control Visibility</strong>
                <span>Faint stays out of the way until you hover it; Clear is always easy to spot</span>
              </div>
              <div class="seg-tabs">
                ${[['faint', 'Faint'], ['clear', 'Clear']].map(([val, lbl]) => `
                  <button class="seg-btn ${(settings.simpleToggleFade || 'faint') === val ? 'active' : ''}" data-action="set-simple-fade" data-val="${val}">${lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="user name greeting salam header">
              <div class="setting-info">
                <strong>Your Name (Personal Salām Greeting)</strong>
                <span>Displayed gently in your daily sanctuary header</span>
              </div>
              <input class="input settings-select" id="userNameInput" type="text" value="${esc(settings.userName || '')}" placeholder="Optional name…" />
            </div>

            <!-- Fold 1: Workspace Chrome & Preferences -->
            <details class="settings-fold" data-fold-id="fold-workspace-chrome" ${isFoldOpen('fold-workspace-chrome', false) ? 'open' : ''}>
              ${foldSummary('Workspace Chrome &amp; Preferences', 'Sidebar style, content width, spacing density, Sanctuary Title, Progress style &amp; Stakes', `<span class="badge">${esc(settings.sidebarStyle || 'docked')} · ${esc(settings.contentWidth || 'balanced')}</span>`)}
              ${lazyFold('fold-workspace-chrome', false, () => `
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="sidebar style docked compact floating rail navigation workspace chrome">
                  <div class="setting-info">
                    <strong>Desktop Sidebar Style</strong>
                    <span>Choose full Docked sidebar, slim Compact icon rail, or Floating glass dock</span>
                  </div>
                  <div class="seg-tabs">
                    ${[
                      ['docked', 'Docked'],
                      ['compact', 'Compact'],
                      ['floating', 'Floating'],
                    ].map(([val, lbl]) => `
                      <button class="seg-btn ${(settings.sidebarStyle || 'docked') === val ? 'active' : ''}" data-action="set-sidebar-style" data-val="${val}">${lbl}</button>
                    `).join('')}
                  </div>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="content width column focused balanced wide max width workspace chrome">
                  <div class="setting-info">
                    <strong>Content Column Width</strong>
                    <span>Set Focused reading width, Balanced sanctuary, or Wide multi-column workspace</span>
                  </div>
                  <div class="seg-tabs">
                    ${[
                      ['focused', 'Focused'],
                      ['balanced', 'Balanced'],
                      ['wide', 'Wide'],
                    ].map(([val, lbl]) => `
                      <button class="seg-btn ${(settings.contentWidth || 'balanced') === val ? 'active' : ''}" data-action="set-content-width" data-val="${val}">${lbl}</button>
                    `).join('')}
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="layout density calm airy compact spacing rows">
                  <div class="setting-info">
                    <strong>Spacing Density</strong>
                    <span>Choose serene airy breathing room or tighter compact rows</span>
                  </div>
                  <select class="select settings-select" data-style-select="density">
                    <option value="calm" ${settings.density === 'calm' ? 'selected' : ''}>Calm Airy</option>
                    <option value="compact" ${settings.density === 'compact' ? 'selected' : ''}>Compact</option>
                  </select>
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="app title brand name sanctuary custom rename">
                  <div class="setting-info">
                    <strong>Sanctuary Title</strong>
                    <span>Personalize the app header title (default: Mīzān)</span>
                  </div>
                  <input class="input settings-select" id="appTitleInput" type="text" value="${esc(settings.appTitle || 'Mīzān')}" placeholder="Mīzān" />
                </div>

                <div class="setting-row is-stack-mobile setting-search-item" data-stags="progress screen style observatory daily deeds stats analytics">
                  <div class="setting-info">
                    <strong>Progress Screen Style</strong>
                    <span>Choose Observatory (default) or Daily Deeds Stats matrix &amp; breakdown</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn ${settings.progressStyle !== 'daily-deeds' ? 'active' : ''}" data-action="set-progress-style" data-style="observatory">Observatory</button>
                    <button class="seg-btn ${settings.progressStyle === 'daily-deeds' ? 'active' : ''}" data-action="set-progress-style" data-style="daily-deeds">Daily Deeds</button>
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="rewards accountability stakes points shop muaqabah">
                  <div class="setting-info">
                    <strong>Rewards &amp; Accountability (Stakes) System</strong>
                    <span>Enable Mīzān Points, Reward Shop, and constructive Muʿāqabah penalties</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${settings.enableStakes !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="enableStakes"></button>
                </div>

                <div class="setting-row setting-search-item" data-stags="streak badges flame counters habits deeds">
                  <div class="setting-info">
                    <strong>Show Streak Badges</strong>
                    <span>Display streak counters across habits and devotion views</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${settings.showStreakBadges !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showStreakBadges"></button>
                </div>
              `)}
            </details>

            <!-- Fold 2: Today Widgets & Section Order -->
            <details class="settings-fold" data-fold-id="fold-today-order" ${isFoldOpen('fold-today-order', false) ? 'open' : ''}>
              ${foldSummary('Today Widgets &amp; Section Order', 'Toggle individual Today elements, Farḍ subtasks, presets &amp; section order (Safe ↑ / ↓)', '<span class="badge">6 Sections</span>')}
              ${lazyFold('fold-today-order', false, () => `
                <div class="setting-row is-stack-mobile setting-search-item" style="border-top:none;padding-top:0;" data-stags="today widgets customizer minimal balanced full hero greeting moon location ring countdown strip badges">
                  <div class="setting-info">
                    <strong>Today Density Preset</strong>
                    <span>Quickly show minimal, balanced, or all Today hero &amp; page widgets</span>
                  </div>
                  <div class="seg-tabs">
                    <button class="seg-btn" data-action="apply-today-preset" data-preset="minimal">Minimal</button>
                    <button class="seg-btn" data-action="apply-today-preset" data-preset="balanced">Balanced</button>
                    <button class="seg-btn" data-action="apply-today-preset" data-preset="full">Full</button>
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="fard prayer subtasks checklist steps daily reset wudu miswak ayat al kursi">
                  <div class="setting-info">
                    <strong>Farḍ Prayer Subtasks &amp; Checklists</strong>
                    <span>Show daily-resetting preparation &amp; post-prayer subtasks (e.g. Miswāk, Āyat al-Kursī) on Farḍ cards</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${settings.showPrayerSubtasks !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showPrayerSubtasks"></button>
                </div>

                <div class="setting-search-item" data-stags="hero fard deeds stakes jumuah greeting moon orb location masjid progress ring celestial astrolabe sky shine countdown sahar duha prayer strip badges wisdom nafl tasks subtasks widgets" style="padding:10px 0;">
                  <div style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);margin-bottom:7px;text-transform:uppercase;letter-spacing:0.06em;">Individual Today Elements</div>
                  <div class="chip-wrap" style="margin:0;">
                    ${[
                      ['showHeroCard', 'Hero & Prayer Card'],
                      ['showFardSection', 'Farḍ Tracker'],
                      ['showPrayerSubtasks', 'Farḍ Subtasks'],
                      ['showDeedsSection', 'Daily Deeds'],
                      ['showNaflSection', 'Nafl Prayers'],
                      ['showTasksSection', 'Tasks & Schedule'],
                      ['showWisdomBar', 'Daily Wisdom'],
                      ['showStakesBanner', 'Stakes Banner'],
                      ['showJumuahSection', 'Jumuʿah Sunnahs'],
                      ['showGreeting', 'Greeting'],
                      ['showMoonOrb', 'Moon Orb'],
                      ['showLocationRow', 'Zone & Masjid'],
                      ['showProgressRing', 'Progress Ring'],
                      ['showAstrolabe', 'Celestial Arc'],
                      ['showCelestialShine', 'Sky Shine'],
      ['heroShine', 'Hero Shine'],
                      ['showCountdownBar', 'Next Countdown'],
                      ['showSunnahTimes', 'Saḥar · Ḍuḥā · Last ⅓'],
                      ['showPrayerStrip', '6-Slot Times Strip'],
                      ['showIslamicBadges', 'Day Badges'],
                    ].map(([key, lbl]) => {
                      const on = key === 'showNaflSection' ? Boolean(settings[key]) : (settings[key] !== false);
                      return `
                        <button class="chip ${on ? 'active' : ''}" data-action="toggle-setting" data-key="${key}">
                          ${on ? '✓ ' : ''}${lbl}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                ${(() => {
                  const sMeta = {
                    hero: { label: 'Hero & Prayer Times Card', key: 'showHeroCard' },
                    wisdom: { label: 'Daily Wisdom & Sakīnah Bar', key: 'showWisdomBar' },
                    prayers: { label: 'Obligatory Farḍ & Rawātib Tracker', key: 'showFardSection' },
                    nafl: { label: 'Independent Nafl Prayers', key: 'showNaflSection' },
                    deeds: { label: 'Daily Deeds & Adhkār', key: 'showDeedsSection' },
                    tasks: { label: 'Tasks & Life Schedule', key: 'showTasksSection' },
                  };
                  const sOrd = settings.todaySectionOrder || ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks'];
                  return `
                    <div class="setting-search-item" data-stags="reorder sections widgets today order hero prayers deeds tasks wisdom nafl toggle hide" style="border-top:1px solid var(--border);padding-top:10px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <span style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.06em;">Today Section Order</span>
                        <button class="btn ghost xs" data-action="reset-today-order">Reset Order</button>
                      </div>
                      <div class="today-order-list">
                        ${sOrd.map((sid, idx) => {
                          const metaObj = sMeta[sid] || { label: sid, key: '' };
                          const isOn = metaObj.key === 'showNaflSection' ? Boolean(settings[metaObj.key]) : (settings[metaObj.key] !== false);
                          return `
                            <div class="today-order-row ${isOn ? '' : 'is-off'}" data-sec-row="${sid}">
                              <span class="clean-order-idx tabular">${formatOrd(idx)}</span>
                              <span class="today-order-lbl">${esc(metaObj.label)}</span>
                              <button class="switch sm" role="switch" aria-checked="${isOn ? 'true' : 'false'}" data-action="toggle-setting" data-key="${metaObj.key}" title="Show or hide ${esc(metaObj.label)}"></button>
                              <div class="reorder-btns">
                                <button class="icon-btn bordered sm" data-action="move-today-section" data-sec="${sid}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                                <button class="icon-btn bordered sm" data-action="move-today-section" data-sec="${sid}" data-dir="1" ${idx === sOrd.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                              </div>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `;
                })()}
              `)}
            </details>

            <!-- Fold 3: Farḍ & Nafl Button Details -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-prayer-buttons" ${isFoldOpen('fold-prayer-buttons', false) ? 'open' : ''} data-stags="fard nafl prayer tracker buttons alone jamaah late missed excused wing witr duha tahajjud tahiyyat stepper custom">
              ${foldSummary('Farḍ &amp; Nafl Button Details', 'Choose exact buttons shown on Classic Farḍ cards and which Independent Nafl cards appear', '<span class="badge">Minute Detail</span>')}
              <div class="settings-fold-body">
                ${(() => {
                  const fb = Object.assign({ style: 'buttons', showAlone: true, showJamaah: true, showLate: false, showMissed: false, showExcused: false, showLog: true }, settings.fardButtons || {});
                  const nc = Object.assign({ witr: true, duha: true, tahajjud: true, tahiyyat: true, showStepper: true }, settings.naflConfig || {});
                  return `
                    <div style="margin:0 0 12px;">
                      <div style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">Buttons Shown on Classic Farḍ Prayer Cards</div>
                      <div class="chip-wrap" style="margin:0;">
                        ${[
                          ['showAlone', 'Alone'],
                          ['showJamaah', 'Jamāʿah'],
                          ['showLate', 'Late'],
                          ['showMissed', 'Missed'],
                          ['showExcused', 'Excused'],
                          ['showLog', 'Log / More (⋯)'],
                        ].map(([k, lbl]) => `
                          <button class="chip ${fb[k] ? 'active' : ''}" data-action="toggle-fard-btn" data-key="${k}">
                            ${fb[k] ? '✓ ' : ''}${lbl}
                          </button>
                        `).join('')}
                      </div>
                    </div>
                    <div style="border-top:1px solid var(--border);padding-top:10px;">
                      <div style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">Independent Nafl Cards &amp; Stepper</div>
                      <div class="chip-wrap" style="margin:0;">
                        ${[
                          ['witr', 'Witr'],
                          ['duha', 'Ṣalāt al-Ḍuḥā'],
                          ['tahajjud', 'Tahajjud'],
                          ['tahiyyat', 'Taḥiyyat al-Masjid'],
                          ['showStepper', 'Rakʿah (− / +) Stepper'],
                        ].map(([k, lbl]) => `
                          <button class="chip ${nc[k] !== false ? 'active' : ''}" data-action="toggle-nafl-opt" data-key="${k}">
                            ${nc[k] !== false ? '✓ ' : ''}${lbl}
                          </button>
                        `).join('')}
                      </div>
                    </div>
                  `;
                })()}
              </div>
            </details>

            <!-- Fold 4: Habit Guardrail Labels & Colors -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-habit-labels" ${isFoldOpen('fold-habit-labels', false) ? 'open' : ''} data-stags="habit guardrail labels color colour tint sunnah action replacement muaqabah penalty rename toggle recovery">
              ${foldSummary('Habit Guardrail Labels &amp; Colors', 'Toggle, rename, or color-tint the Sunnah/Action and Muʿāqabah lines on Recovery cards', '<span class="badge">Habits</span>')}
              <div class="settings-fold-body">
                <div class="habit-label-cust-grid" style="width:100%;">
                  <div class="habit-label-cust-row">
                    <button class="switch sm" role="switch" aria-checked="${settings.showHabitReplacement !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showHabitReplacement" title="Show or hide replacement action line"></button>
                    <input class="input sm-input" id="settingsHabitReplLabel" data-setting-text="habitReplacementLabel" type="text" maxlength="32" value="${esc(settings.habitReplacementLabel || 'Sunnah / Action')}" placeholder="Sunnah / Action" ${settings.showHabitReplacement !== false ? '' : 'disabled style="opacity:0.45;"'} />
                    ${renderGuardrailColorControls('habitReplacementColor', replColSet, settings.showHabitReplacement === false)}
                  </div>
                  <div class="habit-label-cust-row">
                    <button class="switch sm" role="switch" aria-checked="${settings.showHabitPenalty !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showHabitPenalty" title="Show or hide accountability penalty line"></button>
                    <input class="input sm-input" id="settingsHabitPenLabel" data-setting-text="habitPenaltyLabel" type="text" maxlength="32" value="${esc(settings.habitPenaltyLabel || 'Muʿāqabah')}" placeholder="Muʿāqabah" ${settings.showHabitPenalty !== false ? '' : 'disabled style="opacity:0.45;"'} />
                    ${renderGuardrailColorControls('habitPenaltyColor', penColSet, settings.showHabitPenalty === false)}
                  </div>
                </div>
              </div>
            </details>

            <!-- Fold 5: Navigation Tabs (Remove / Re-add / Rename) -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-visible-tabs" ${isFoldOpen('fold-visible-tabs', false) ? 'open' : ''} data-stags="visible tabs navigation sidebar bottom bar mobile compact icons autohide hide show remove readd restore rename icon today display calendar habits deeds reflect progress">
              ${foldSummary('Navigation Tabs (Remove / Re-add / Rename)', 'Rename/change icon of any built-in tab, reorder safely, remove &amp; re-add tabs, or size mobile bar', '<span class="badge">Navigation</span>')}
              ${lazyFold('fold-visible-tabs', false, () => `
                <div class="setting-row is-stack-mobile" style="border-top:none;padding-top:0;margin-bottom:10px;">
                  <div class="setting-info">
                    <strong>Mobile Bottom Bar Size</strong>
                    <span>Shrink to slim/icons-only, auto-hide on scroll, or hide completely</span>
                  </div>
                  <div class="seg-tabs">
                    ${[
                      ['compact', 'Slim'],
                      ['icons', 'Icons'],
                      ['autohide', 'Auto-Hide'],
                      ['hidden', 'Hide'],
                      ['standard', 'Full'],
                    ].map(([val, lbl]) => `
                      <button class="seg-btn ${(settings.bottomNavStyle || 'compact') === val ? 'active' : ''}" data-action="set-bottom-nav-style" data-val="${val}">${lbl}</button>
                    `).join('')}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                  <span style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.06em;">Active Built-in Tabs — Click Name/Icon to Edit · Reorder ↑ / ↓ · Remove</span>
                  <button class="btn ghost xs" data-action="reset-nav-order">Reset Order</button>
                </div>
                <span class="cust-hint" style="margin-bottom:10px;">Tip: right-click any tab in the menu (long-press on a phone) to move or remove it right there.</span>
                ${(() => {
                  const vt = Object.assign({ today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true }, settings.visibleTabs || {});
                  const metaMap = {
                    today: ['Today', 'today'],
                    display: ['Prayer Display', 'display'],
                    calendar: ['Hilāl & Qiblah', 'hilal'],
                    habits: ['Habits', 'habits'],
                    deeds: ['Deeds & Stakes', 'deeds'],
                    reflect: ['Reflect', 'reflect'],
                    progress: ['Progress', 'progress'],
                  };
                  const order = S.getTabOrder();
                  const activeTabs = order.filter(tid => vt[tid] !== false);
                  const removedTabs = order.filter(tid => vt[tid] === false);
                  return `
                    <div class="today-order-list" style="grid-template-columns:1fr;">
                      ${activeTabs.length ? activeTabs.map((tid, idx) => {
                        const [defName, defIcon] = metaMap[tid] || [tid, 'grid'];
                        const tMeta = S.getTabMeta(tid, defName, defIcon);
                        return `
                          <div class="today-order-row">
                            <span class="clean-order-idx tabular">${formatOrd(idx)}</span>
                            <button type="button" class="editable-sec-trigger is-inline-row"
                              data-action="edit-tab-meta" data-tab-id="${tid}" data-def-name="${esc(defName)}" data-def-icon="${esc(defIcon)}"
                              title="Click to customize ${esc(tMeta.name)} name or icon">
                              <span class="editable-sec-ico">${A.renderItemIcon(tMeta, 'sm')}</span>
                              <span class="editable-sec-name">${esc(tMeta.name)}</span>
                            </button>
                            <div class="reorder-btns">
                              <button class="icon-btn bordered sm" data-action="move-nav-tab" data-tab-id="${tid}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                              <button class="icon-btn bordered sm" data-action="move-nav-tab" data-tab-id="${tid}" data-dir="1" ${idx === activeTabs.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                              <button class="btn ghost xs" data-action="remove-builtin-tab" data-tab-id="${tid}" title="Remove ${esc(tMeta.name)} from navigation (re-add anytime)">${A.icon('close', 'sm')} Remove</button>
                            </div>
                          </div>
                        `;
                      }).join('') : '<div class="empty-note" style="padding:10px;">All built-in tabs are currently hidden. Re-add any below.</div>'}
                    </div>
                    ${removedTabs.length ? `
                      <div class="removed-tabs-shelf">
                        <div class="removed-tabs-head">
                          <span>Removed Built-in Tabs — Click to Re-add</span>
                          <button type="button" class="btn ghost xs" data-action="restore-all-tabs">Restore All Tabs</button>
                        </div>
                        <div class="removed-tabs-pills">
                          ${removedTabs.map(tid => {
                            const [defName, defIcon] = metaMap[tid] || [tid, 'grid'];
                            const tMeta = S.getTabMeta(tid, defName, defIcon);
                            return `
                              <button type="button" class="removed-tab-pill" data-action="readd-builtin-tab" data-tab-id="${tid}" title="Re-add ${esc(tMeta.name)} to navigation">
                                <span class="editable-sec-ico">${A.renderItemIcon(tMeta, 'sm')}</span>
                                <span>${esc(tMeta.name)}</span>
                                <span class="readd-tag">+ Re-add</span>
                              </button>
                            `;
                          }).join('')}
                        </div>
                      </div>
                    ` : ''}
                  `;
                })()}
              `)}
            </details>

            <!-- Fold 6: Custom Tabs -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-custom-tabs" ${isFoldOpen('fold-custom-tabs', false) ? 'open' : ''} data-stags="custom tabs spaces widgets sidebar mobile builder create tab">
              ${foldSummary('Custom Tabs', 'Create your own tabs with custom name, icon &amp; any widgets from across Mīzān', `<span class="badge ${customTabs.length ? 'accent' : ''}">${customTabs.length} ${customTabs.length === 1 ? 'Tab' : 'Tabs'}</span>`)}
              <div class="settings-fold-body">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                  <span style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-3);">Appears in both Desktop sidebar &amp; Mobile quick tabs bar.</span>
                  <button class="btn primary xs" data-action="open-custom-tab-modal">${A.icon('plus', 'sm')} New Custom Tab</button>
                </div>
                ${customTabs.length ? `
                  <div class="custom-tabs-mgr-list">
                    ${customTabs.map((ct, idx) => `
                      <div class="today-order-row" style="${ct.color ? `--item-color:${esc(ct.color)};` : ''}">
                        <span class="deed-glyph" style="width:28px;height:28px;${ct.color ? `color:${esc(ct.color)};border-color:color-mix(in srgb, ${esc(ct.color)} 40%, transparent);background:color-mix(in srgb, ${esc(ct.color)} 14%, transparent);` : ''}">${A.renderItemIcon(ct)}</span>
                        <div style="flex:1;min-width:0;">
                          <div style="font-size:calc(12.6px * var(--text-scale, 1));font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ct.name)}</div>
                          <div style="font-size:calc(11px * var(--text-scale, 1));color:var(--text-3);">${(ct.widgets || []).filter(w => w.enabled !== false).length} active widget(s)</div>
                        </div>
                        <div class="reorder-btns">
                          <button class="btn ghost xs" data-tab="custom:${esc(ct.id)}">Open</button>
                          <button class="icon-btn bordered sm" data-action="move-custom-tab" data-ctab="${esc(ct.id)}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                          <button class="icon-btn bordered sm" data-action="move-custom-tab" data-ctab="${esc(ct.id)}" data-dir="1" ${idx === customTabs.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                          <button class="icon-btn bordered sm" data-action="edit-custom-tab" data-ctab="${esc(ct.id)}" title="Edit tab">${A.icon('edit', 'sm')}</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : '<div class="empty-note" style="padding:12px;">No custom tabs yet. Create one like "Morning Sanctuary", "Night Worship", or "Focus Dashboard"!</div>'}
              </div>
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             05 · MOTION & PERFORMANCE
             ================================================================ -->
        ${showCat('motion') ? `
          ${chapterDivider('05', 'Motion &amp; Performance', 'الحَرَكَة', 'motion')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('motion') ? 'is-collapsed' : ''}" data-chapter-body="motion"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="motion">
            <h3>${A.icon('sparkles')} Smoothness, Optimisation &amp; Entrance</h3>

            <div class="setting-row setting-search-item" data-stags="optimisation performance mode zero lag fast fps battery disable blur specular glow">
              <div class="setting-info">
                <strong>Optimisation Mode (Zero-Lag)</strong>
                <span>Disables heavy blur, ambient drift &amp; specular glow for maximum speed on any device</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.perfMode ? 'true' : 'false'}" data-action="toggle-setting" data-key="perfMode"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="smart reduced motion animation stillness calm drift sparkles">
              <div class="setting-info">
                <strong>Smart Reduced Motion</strong>
                <span>Calms background drift &amp; sparkles while keeping bootup &amp; loading bars smooth</span>
              </div>
              <button class="switch" role="switch" aria-label="Smart Reduced Motion" aria-checked="${settings.reducedMotion ? 'true' : 'false'}" data-action="toggle-setting" data-key="reducedMotion"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="follow system reduce motion accessibility os animation">
              <div class="setting-info">
                <strong>Follow System “Reduce Motion”</strong>
                <span>Automatically calms motion when your device’s accessibility setting asks for less animation</span>
              </div>
              <button class="switch" role="switch" aria-label="Follow system reduce motion" aria-checked="${settings.followSystemMotion !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="followSystemMotion"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="animation pacing speed snappy balanced lush transitions motion">
              <div class="setting-info">
                <strong>Animation Pacing</strong>
                <span>Tune hover, switch, card &amp; view transition responsiveness</span>
              </div>
              <select class="select settings-select" data-style-select="animSpeed">
                <option value="snappy" ${settings.animSpeed === 'snappy' ? 'selected' : ''}>Snappy &amp; Swift</option>
                <option value="balanced" ${(settings.animSpeed || 'balanced') === 'balanced' ? 'selected' : ''}>Balanced Fluid</option>
                <option value="lush" ${settings.animSpeed === 'lush' ? 'selected' : ''}>Lush &amp; Serene</option>
              </select>
            </div>

            <!-- Fold: Bootup Splash Studio (7 Animations) -->
            <details class="settings-fold" data-fold-id="fold-bootup-studio" ${isFoldOpen('fold-bootup-studio', false) ? 'open' : ''}>
              ${foldSummary('Bootup Splash Studio (7 Animations)', 'Preview and customize your entrance emblem, animation style &amp; pacing', `<span class="badge ${settings.showBootAnim !== false ? 'accent' : ''}">${settings.showBootAnim !== false ? '7 Styles' : 'Off'}</span>`)}
              <div class="settings-fold-body">
                <div class="setting-row is-stack-mobile setting-search-item" data-stags="bootup splash startup animation intro speed style disable preview">
                  <div class="setting-info">
                    <strong>Bootup Splash Animation</strong>
                    <span>Silky entrance animation when opening Mīzān · works smoothly even with Smart Reduced Motion</span>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                    <button class="btn soft xs" data-action="preview-boot-anim" title="Preview bootup animation right now">${A.icon('play', 'sm')} Preview</button>
                    <button class="switch" role="switch" aria-checked="${settings.showBootAnim !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="showBootAnim"></button>
                  </div>
                </div>

                ${settings.showBootAnim !== false ? `
                  <div class="setting-row is-stack-mobile setting-search-item" data-stags="bootup animation style scales crescent zellige minimal astrolabe mihrab calligraphy mizan seal">
                    <div class="setting-info">
                      <strong>Bootup Style (7 Handcrafted Emblems)</strong>
                      <span>Pick your preferred entrance emblem &amp; motion choreography</span>
                    </div>
                    <div class="chip-wrap" style="margin:0;justify-content:flex-end;">
                      ${[
                        ['scales', 'Scales'],
                        ['crescent', 'Crescent'],
                        ['zellige', 'Zellige'],
                        ['minimal', 'Minimal'],
                        ['astrolabe', 'Astrolabe'],
                        ['mihrab', 'Miḥrāb'],
                        ['calligraphy', 'Mīzān Seal'],
                      ].map(([id, lbl]) => `
                        <button class="chip ${(settings.bootAnimStyle || 'scales') === id ? 'active' : ''}" data-action="set-boot-style" data-val="${id}">
                          ${(settings.bootAnimStyle || 'scales') === id ? '✓ ' : ''}${lbl}
                        </button>
                      `).join('')}
                    </div>
                  </div>
                  <div class="setting-row is-stack-mobile setting-search-item" data-stags="bootup animation speed fast balanced serene slow pacing">
                    <div class="setting-info">
                      <strong>Bootup Pacing</strong>
                      <span>Adjust how quickly the entrance settles into Today</span>
                    </div>
                    <div class="seg-tabs">
                      ${[
                        ['fast', 'Swift (1s)'],
                        ['balanced', 'Balanced (1.6s)'],
                        ['serene', 'Serene (2.3s)'],
                      ].map(([id, lbl]) => `
                        <button class="seg-btn ${(settings.bootAnimSpeed || 'balanced') === id ? 'active' : ''}" data-action="set-boot-speed" data-val="${id}">${lbl}</button>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             06 · ṢALĀH, ALERTS & AUDIO
             ================================================================ -->
        ${showCat('alerts') ? `
          ${chapterDivider('06', 'Ṣalāh, Alerts &amp; Audio', 'التَّنْبِيهَات', 'alerts')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('alerts') ? 'is-collapsed' : ''}" data-chapter-body="alerts"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="alerts">
            <h3>${A.icon('bell')} Ṣalāh Prayer Notifications &amp; Gentle Audio</h3>

            <div class="setting-row setting-search-item" data-stags="salah prayer notification alert hadith adhan pc windows macos linux android desktop">
              <div class="setting-info">
                <strong>Enable Ṣalāh Prayer Notifications</strong>
                <span>Works natively on Windows/macOS/Linux PC &amp; Android — delivers a Prophetic ḥadīth at each toggled Farḍ prayer</span>
              </div>
              <button class="switch" role="switch" aria-checked="${notif.enabled ? 'true' : 'false'}" data-action="toggle-notif-master"></button>
            </div>

            <div class="setting-row setting-search-item" data-stags="prayers notify fajr dhuhr asr maghrib isha notification">
              <div class="setting-info">
                <strong>Prayers to Notify</strong>
                <span>Toggle individual Farḍ prayers independently</span>
              </div>
              <div class="chip-wrap" style="margin:0;justify-content:flex-end;">
                ${I.FARD_PRAYERS.map(p => `
                  <button class="chip ${notif[p.id] !== false ? 'active' : ''}" data-action="toggle-notif-prayer" data-prayer="${p.id}">
                    ${notif[p.id] !== false ? '✓ ' : ''}${esc(p.name)}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="reminder lead time before adhan notification">
              <div class="setting-info">
                <strong>Reminder Lead Time</strong>
                <span>Notify right at Adhān or a few minutes before</span>
              </div>
              <select class="select settings-select" id="notifPreSelect">
                <option value="0" ${Number(notif.preMinutes || 0) === 0 ? 'selected' : ''}>Right at Adhān (0m)</option>
                <option value="5" ${Number(notif.preMinutes || 0) === 5 ? 'selected' : ''}>5 minutes before Adhān</option>
                <option value="10" ${Number(notif.preMinutes || 0) === 10 ? 'selected' : ''}>10 minutes before Adhān</option>
              </select>
            </div>

            <div class="setting-row setting-search-item" data-stags="test notification permission hadith alert desktop pc android">
              <div class="setting-info">
                <strong>Notification Access &amp; Test</strong>
                <span>${isAndroid ? (hasNotifPerm ? 'Android notification permission granted ✓' : 'Grant Android notification permission to receive alerts') : 'Sends native Windows / macOS / Linux desktop alerts &amp; browser notifications — test below'}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                ${isAndroid && !hasNotifPerm ? `<button class="btn primary sm" data-action="grant-notif-perm">Allow Notifications</button>` : ''}
                <button class="btn soft sm" data-action="test-prayer-notif">${A.icon('bell', 'sm')} Test Ḥadīth Alert</button>
              </div>
            </div>

            <div class="setting-row setting-search-item" data-stags="sound acoustic audio misbahah chime bead feedback">
              <div class="setting-info">
                <strong>Subtle Acoustic Feedback</strong>
                <span>Soft wooden Misbaḥah bead click &amp; gentle completion chimes</span>
              </div>
              <button class="switch" role="switch" aria-checked="${settings.soundEnabled !== false ? 'true' : 'false'}" data-action="toggle-setting" data-key="soundEnabled"></button>
            </div>

            <!-- Fold: Auto-Silent (Do Not Disturb) After Iqāmah -->
            <details class="settings-fold" data-fold-id="fold-auto-silent-dnd" ${isFoldOpen('fold-auto-silent-dnd', false) ? 'open' : ''}>
              ${foldSummary('Auto-Silent (Do Not Disturb) After Iqāmah', 'Automatically silence Android at Iqāmah and restore DND per prayer duration', `<span class="badge ${dnd.enabled ? 'accent' : ''}">${dnd.enabled ? 'Active' : 'Off'}</span>`)}
              ${lazyFold('fold-auto-silent-dnd', false, () => `
                <div class="setting-row setting-search-item" style="border-top:none;padding-top:0;" data-stags="auto silent dnd do not disturb iqamah quiet mode">
                  <div class="setting-info">
                    <strong>Enable Auto-Silent (DND)</strong>
                    <span>Optional on Android: silences phone at Iqāmah and restores DND automatically after each prayer's duration</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${dnd.enabled ? 'true' : 'false'}" data-action="toggle-dnd-master"></button>
                </div>

                <div class="setting-row setting-search-item" data-stags="dnd start timing before iqamah">
                  <div class="setting-info">
                    <strong>DND Start Timing</strong>
                    <span>When to silence your phone around Iqāmah</span>
                  </div>
                  <select class="select settings-select" id="dndStartSelect">
                    <option value="0" ${Number(dnd.startBeforeMin || 0) === 0 ? 'selected' : ''}>Right at Iqāmah</option>
                    <option value="2" ${Number(dnd.startBeforeMin || 0) === 2 ? 'selected' : ''}>2 minutes before Iqāmah</option>
                    <option value="5" ${Number(dnd.startBeforeMin || 0) === 5 ? 'selected' : ''}>5 minutes before Iqāmah</option>
                  </select>
                </div>

                <div class="setting-search-item" data-stags="dnd duration per prayer fajr dhuhr asr maghrib isha turn off silent minutes" style="padding:10px 0;">
                  <div style="font-size:calc(11.2px * var(--text-scale, 1));font-weight:700;color:var(--text-3);margin-bottom:8px;text-transform:uppercase;letter-spacing:0.06em;">Per-Prayer DND Toggle &amp; Turn-Off Duration</div>
                  <div class="iqamah-editor-list">
                    ${I.FARD_PRAYERS.map(p => {
                      const enabledP = dnd[p.id] !== false;
                      const durP = Number(dndDurs[p.id] != null ? dndDurs[p.id] : (dnd.durationMin || 15));
                      const iqMin = todayIqamah ? todayIqamah[p.id] : null;
                      const offTxt = iqMin != null ? I.formatMinutes(iqMin + durP, settings.use24h) : '';
                      return `
                        <div class="iqamah-editor-row" style="${enabledP ? '' : 'opacity:0.55;'}">
                          <div class="iqamah-ed-left">
                            <button class="switch" role="switch" aria-checked="${enabledP ? 'true' : 'false'}" data-action="toggle-dnd-prayer" data-prayer="${p.id}"></button>
                            <div>
                              <strong>${esc(p.name)}</strong>
                              <small class="tabular">${enabledP ? `DND off +${durP}m after Iqāmah${offTxt ? ` (${offTxt})` : ''}` : 'Auto-Silent skipped'}</small>
                            </div>
                          </div>
                          <div class="stepper">
                            <button class="step-btn" data-action="step-dnd-prayer-dur" data-prayer="${p.id}" data-delta="-5" ${!enabledP ? 'disabled' : ''}>−5</button>
                            <button class="step-btn" data-action="step-dnd-prayer-dur" data-prayer="${p.id}" data-delta="-1" ${!enabledP ? 'disabled' : ''}>−</button>
                            <span class="step-val tabular">${durP}m</span>
                            <button class="step-btn" data-action="step-dnd-prayer-dur" data-prayer="${p.id}" data-delta="1" ${!enabledP ? 'disabled' : ''}>+</button>
                            <button class="step-btn" data-action="step-dnd-prayer-dur" data-prayer="${p.id}" data-delta="5" ${!enabledP ? 'disabled' : ''}>+5</button>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>

                <div class="setting-row setting-search-item" data-stags="android dnd policy access permission">
                  <div class="setting-info">
                    <strong>Android Do Not Disturb Policy Access</strong>
                    <span>${isAndroid ? (hasDndPerm ? 'Granted ✓ — Auto-Silent is ready for Iqāmah' : 'Required by Android so Mīzān can toggle DND on &amp; off cleanly') : 'Syncs to your Android phone automatically over Local Wi-Fi'}</span>
                  </div>
                  ${isAndroid ? `
                    <button class="btn ${hasDndPerm ? 'soft' : 'primary'} sm" data-action="grant-dnd-perm">
                      ${hasDndPerm ? 'DND Access Granted ✓' : 'Grant DND Access'}
                    </button>
                  ` : `<span class="badge">Android Feature</span>`}
                </div>
              `)}
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             07 · PRESETS, BACKUP & SYNC
             ================================================================ -->
        ${showCat('sync') ? `
          ${chapterDivider('07', 'Presets, Backup &amp; Sync', 'الحِفْظ', 'sync')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('sync') ? 'is-collapsed' : ''}" data-chapter-body="sync"><div class="settings-chapter-inner">

          <section class="settings-group" data-scat="sync">
            <h3>${A.icon('sparkles')} Saved Settings Presets Studio <span class="count-pill">${savedPresets.length} Saved</span></h3>

            <div class="setting-search-item" data-stags="saved settings presets snapshot save load apply overwrite delete setup theme layout profile">
              <p style="font-size:calc(12.2px * var(--text-scale, 1));color:var(--text-3);margin:0 0 10px;">
                Save your current theme, layout, typography &amp; widget setup so you can switch moods in one click — your prayers, deeds, and habits are never touched.
              </p>

              <form class="preset-save-form" id="savePresetForm">
                <input class="input" id="presetNameInput" type="text" maxlength="42" placeholder="Name this setup… (e.g. Ramadan Night, Minimal Study)" autocomplete="off" />
                <button class="btn primary sm" type="submit">${A.icon('plus', 'sm')} Save Current Setup</button>
              </form>

              <div class="saved-presets-list">
                ${savedPresets.length ? savedPresets.map(pr => {
                  const prDate = pr.savedAt
                    ? gbFmt(new Date(pr.savedAt), { day: 'numeric', month: 'short', year: 'numeric' })
                    : '';
                  const surfLabel = surfaceNameMap[pr.surface] || pr.surface || 'Custom';
                  return `
                    <div class="saved-preset-row">
                      <div class="saved-preset-info">
                        <span class="saved-preset-dot" style="background:${esc(pr.accent || 'var(--accent)')};" aria-hidden="true"></span>
                        <div style="min-width:0;">
                          <div class="saved-preset-name-line">
                            <strong class="saved-preset-name">${esc(pr.name)}</strong>
                            <span class="badge" style="font-size:calc(10px * var(--text-scale, 1));padding:1px 7px;">${esc(surfLabel)}</span>
                          </div>
                          ${prDate ? `<div class="saved-preset-meta tabular">Saved ${esc(prDate)}</div>` : ''}
                        </div>
                      </div>
                      <div class="saved-preset-actions">
                        <button type="button" class="btn soft xs" data-action="apply-settings-preset" data-preset-id="${esc(pr.id)}">Apply</button>
                        <button type="button" class="btn ghost xs" data-action="overwrite-settings-preset" data-preset-id="${esc(pr.id)}" title="Update this preset with your current settings">Update</button>
                        <button type="button" class="icon-btn sm" data-action="delete-settings-preset" data-preset-id="${esc(pr.id)}" title="Delete preset" aria-label="Delete ${esc(pr.name)}">${A.icon('trash', 'sm')}</button>
                      </div>
                    </div>
                  `;
                }).join('') : `
                  <div class="empty-note" style="padding:12px;">
                    No saved setups yet — give your current configuration a name above and click <strong>Save Current Setup</strong>.
                  </div>
                `}
              </div>
            </div>

            <!-- Fold 1: Cloud & Scheduled Auto-Backup -->
            <details class="settings-fold" data-fold-id="fold-cloud-backup" ${isFoldOpen('fold-cloud-backup', false) ? 'open' : ''}>
              ${foldSummary('Cloud &amp; Scheduled Auto-Backup', 'Google Drive, MEGA, OneDrive, WebDAV, scheduled snapshots &amp; JSON export/import', `<span class="badge ${savedBackups.length ? 'accent' : ''}">${savedBackups.length} ${savedBackups.length === 1 ? 'Snapshot' : 'Snapshots'}</span>`)}
              <div class="settings-fold-body">
                <div class="setting-row setting-search-item" style="border-top:none;padding-top:0;" data-stags="backup schedule auto daily weekly time frequency">
                  <div class="setting-info">
                    <strong>Auto-Backup Schedule</strong>
                    <span>Saves a lightweight (~20 KB) snapshot of all settings &amp; progress automatically</span>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                    <select class="select" id="backupFreqSelect" style="width:auto;min-width:104px;">
                      <option value="off" ${bkCfg.frequency === 'off' ? 'selected' : ''}>Off</option>
                      <option value="daily" ${bkCfg.frequency === 'daily' ? 'selected' : ''}>Daily</option>
                      <option value="weekly" ${bkCfg.frequency === 'weekly' ? 'selected' : ''}>Weekly</option>
                    </select>
                    ${bkCfg.frequency !== 'off' ? `
                      <input type="time" class="input tabular" id="backupTimeInput" value="${esc(bkCfg.time || '22:00')}" style="width:108px;padding:6px 8px;font-size:calc(12.4px * var(--text-scale, 1));" />
                    ` : ''}
                    ${bkCfg.frequency === 'weekly' ? `
                      <select class="select" id="backupWeeklyDaySelect" style="width:auto;padding:6px 10px;font-size:calc(12.4px * var(--text-scale, 1));">
                        ${dayOpts.map((nm, idx) => `<option value="${idx}" ${Number(bkCfg.weeklyDay != null ? bkCfg.weeklyDay : 5) === idx ? 'selected' : ''}>${nm}</option>`).join('')}
                      </select>
                    ` : ''}
                  </div>
                </div>

                ${Sync.state.isPcLocal ? `
                  <div class="setting-search-item" data-stags="google drive mega onedrive dropbox cloud folder sync storage webdav">
                    <div class="setting-row">
                      <div class="setting-info">
                        <strong>Connected Cloud Storage (Google Drive / MEGA / OneDrive / Any Folder)</strong>
                        <span>
                          ${bkCfg.cloudProvider === 'webdav' && bkCfg.webdavUrl
                            ? `WebDAV Connected: <code>${esc(bkCfg.webdavUrl)}</code>`
                            : bkCfg.cloudFolderPath
                            ? `Saving to: <code>${esc(bkCfg.cloudFolderPath)}\\Mizan Backups</code>`
                            : 'Pick your Google Drive, MEGA, OneDrive, Dropbox, or any local synced folder'}
                        </span>
                      </div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                        <button class="btn soft sm" data-action="pick-cloud-folder">${A.icon('folder', 'sm')} Pick Cloud Folder</button>
                        ${bkCfg.cloudFolderPath || bkCfg.cloudProvider === 'webdav' ? `<button class="btn ghost sm" data-action="disconnect-cloud">Disconnect</button>` : ''}
                      </div>
                    </div>

                    ${detectedClouds.length ? `
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 8px;">
                        <span style="font-size:calc(11.4px * var(--text-scale, 1));color:var(--text-3);">Detected on PC:</span>
                        ${detectedClouds.map(c => `
                          <button class="chip ${bkCfg.cloudFolderPath === c.path ? 'active' : ''}"
                            data-action="connect-detected-cloud" data-provider="${esc(c.provider)}" data-path="${esc(c.path)}">
                            ${A.icon('cloud', 'sm')} ${esc(c.label)}
                          </button>
                        `).join('')}
                      </div>
                    ` : ''}

                    <details class="webdav-details" data-fold-id="fold-webdav" ${isFoldOpen('fold-webdav', bkCfg.cloudProvider === 'webdav') ? 'open' : ''}>
                      <summary>Advanced: Connect via WebDAV (MEGA CMD / Nextcloud / Koofr / pCloud)</summary>
                      <div class="field-row" style="margin-top:9px;">
                        <div class="field" style="margin:0;">
                          <label for="webdavUrlInput">WebDAV Folder URL</label>
                          <input class="input" id="webdavUrlInput" type="url" value="${esc(bkCfg.webdavUrl || '')}" placeholder="https://cloud.example.com/remote.php/dav/files/user/Mizan" />
                        </div>
                      </div>
                      <div class="field-row" style="margin-top:8px;">
                        <div class="field" style="margin:0;">
                          <label for="webdavUserInput">Username</label>
                          <input class="input" id="webdavUserInput" type="text" value="${esc(bkCfg.webdavUser || '')}" placeholder="username / email" />
                        </div>
                        <div class="field" style="margin:0;">
                          <label for="webdavPassInput">App Password</label>
                          <input class="input" id="webdavPassInput" type="password" value="${esc(bkCfg.webdavPass || '')}" placeholder="app password" />
                        </div>
                      </div>
                      <div style="margin-top:8px;display:flex;justify-content:flex-end;">
                        <button class="btn soft sm" data-action="save-webdav-config">Save WebDAV Cloud</button>
                      </div>
                    </details>
                  </div>
                ` : `
                  <div class="setting-row setting-search-item" data-stags="google drive mega cloud save android">
                    <div class="setting-info">
                      <strong>Save Backup to Google Drive / MEGA / Cloud</strong>
                      <span>Opens Android's system picker so you can save directly into Google Drive, MEGA, or OneDrive</span>
                    </div>
                    <button class="btn soft sm" data-action="android-save-cloud">${A.icon('cloud', 'sm')} Save to Cloud</button>
                  </div>
                `}

                <div class="setting-row setting-search-item" data-stags="clear old backups past week 7 days prune cleanup">
                  <div class="setting-info">
                    <strong>Auto-Clear Backups Older Than 7 Days</strong>
                    <span>Automatically keeps only the past week's snapshots to stay lightweight</span>
                  </div>
                  <button class="switch" role="switch" aria-checked="${bkCfg.autoPruneOlderThanWeek ? 'true' : 'false'}" data-action="toggle-backup-autoprune"></button>
                </div>

                <div class="setting-row setting-search-item" data-stags="backup now manual export import clear past week">
                  <div class="setting-info">
                    <strong>Manual Backup &amp; Cleanup</strong>
                    <span>${bkCfg.lastBackupAt ? `Last backup: ${formatRelTime(bkCfg.lastBackupAt)}` : 'Create a lightweight snapshot right now or prune older files'}</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                    <button class="btn primary sm" data-action="run-backup-now">${A.icon('cloud', 'sm')} Backup Now</button>
                    <button class="btn sm" data-action="prune-old-backups">Clear Before Past Week</button>
                    <button class="btn ghost sm" data-action="export-backup">Download JSON</button>
                    <label class="btn ghost sm" style="cursor:pointer;">
                      Import File
                      <input type="file" id="importBackupInput" accept="application/json,.json" hidden />
                    </label>
                  </div>
                </div>

                <div class="setting-search-item" data-stags="load restore saved backups list snapshots history">
                  <div class="divider"></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                    <strong style="font-size:calc(13px * var(--text-scale, 1));">Saved Backups — Load Directly Inside Mīzān <span class="count-pill">${savedBackups.length}</span></strong>
                    <button class="btn ghost xs" data-action="refresh-backups">${A.icon('sync', 'sm')} Refresh</button>
                  </div>
                  <div class="backup-snap-list">
                    ${savedBackups.length ? savedBackups.slice(0, 15).map(b => {
                      const dtTxt = b.mtimeMs ? new Date(b.mtimeMs).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : b.filename;
                      return `
                        <div class="backup-snap-row">
                          <div style="min-width:0;">
                            <div style="font-size:calc(12.6px * var(--text-scale, 1));font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                              <span>${esc(dtTxt)}</span>
                              ${b.inCloud ? `<span class="badge accent" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">Cloud ✓</span>` : ''}
                              ${b.inLocal ? `<span class="badge" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">Local</span>` : ''}
                              ${b.ageDays > 7 ? `<span class="badge fast" style="padding:1px 7px;font-size:calc(10px * var(--text-scale, 1));">&gt;7d old</span>` : ''}
                            </div>
                            <div style="font-size:calc(11.2px * var(--text-scale, 1));color:var(--text-3);" class="tabular">
                              ${esc(b.filename)} · ${b.sizeKB} KB${b.recordCount ? ` · ${b.recordCount} records` : ''}
                            </div>
                          </div>
                          <div style="display:flex;gap:5px;flex-shrink:0;">
                            <button class="btn soft xs" data-action="restore-snapshot" data-file="${esc(b.filename)}">${A.icon('restore', 'sm')} Load</button>
                            <button class="icon-btn" data-action="delete-snapshot" data-file="${esc(b.filename)}" title="Delete backup">${A.icon('trash', 'sm')}</button>
                          </div>
                        </div>
                      `;
                    }).join('') : `<div class="empty-note empty-illus-box" style="padding:14px;">${A.renderEmptyIllustration('backups')}<div><strong>No snapshots yet</strong><span>Click <strong>Backup Now</strong> above to create your first lightweight snapshot.</span></div></div>`}
                  </div>
                </div>
              </div>
            </details>

            <!-- Fold 2: Private Local Wi-Fi Sync -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-wifi-sync" ${isFoldOpen('fold-wifi-sync', false) ? 'open' : ''} data-stags="wifi sync pin qr pair pc android local lan">
              ${foldSummary(`Private Local Wi-Fi Sync (${Sync.state.isPcLocal ? 'PC Host' : 'Mobile / Client'})`, 'Sync privately between PC &amp; Android over home Wi-Fi with zero cloud accounts', `<span class="badge">${Sync.state.isPcLocal ? 'PC Host' : 'Mobile'}</span>`)}
              <div class="settings-fold-body">
                ${syncBodyHtml}
              </div>
            </details>

            <!-- Fold 3: Keyboard Shortcuts Studio -->
            <details class="settings-fold setting-search-item" data-fold-id="fold-keybinds" ${isFoldOpen('fold-keybinds', false) ? 'open' : ''} data-stags="keybinds keyboard shortcuts cheatsheet help rebind unbind shift click 3 key combo hotkeys back forward r t undo redo ctrl z y side dock">
              ${foldSummary('Keyboard Shortcuts Studio', 'Customize up to 3-key shortcuts or open the quick ? cheatsheet modal', '<span class="badge">Rebindable</span>')}
              ${lazyFold('fold-keybinds', false, () => {
                const kb = Object.assign({}, S.DEFAULT_KEYBINDS || {}, settings.keybinds || {});
                const kbList = [
                  ['navBack', 'Previous Visited Tab (Back)'],
                  ['navForward', 'Next Visited Tab (Forward)'],
                  ['undo', 'Undo Last Action'],
                  ['redo', 'Redo Action'],
                  ['redoAlt', 'Redo Action (Alternate)'],
                  ['tabToday', 'Jump to Today'],
                  ['tabDisplay', 'Jump to Prayer Display'],
                  ['tabCalendar', 'Jump to Hilāl & Qiblah'],
                  ['tabHabits', 'Jump to Habits'],
                  ['tabDeeds', 'Jump to Deeds & Stakes'],
                  ['tabReflect', 'Jump to Reflect'],
                  ['tabProgress', 'Jump to Progress'],
                  ['tabSettings', 'Jump to Settings'],
                  ['prevDay', 'Previous Calendar Day'],
                  ['nextDay', 'Next Calendar Day'],
                  ['openSakina', 'Open Sakīnah Breath'],
                  ['searchSettings', 'Focus Settings Search'],
                  ['fullscreen', 'Toggle Fullscreen Display'],
                ];
                return `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                    <span style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);">Click any shortcut keycap, then press up to 3 keys (Esc cancels) · <strong>Shift+Click</strong> to unbind · Press <code>[</code> anytime to toggle Side Dock.</span>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <button class="btn soft xs" data-action="open-shortcuts-modal" title="Open Keyboard Shortcuts Cheatsheet (?)">${A.icon('keyboard', 'sm')} View Cheatsheet (?)</button>
                      <button class="btn ghost xs" data-action="reset-keybinds">Reset Defaults</button>
                    </div>
                  </div>
                  <div class="keybind-grid">
                    ${kbList.map(([act, lbl]) => {
                      const isCap = ctx.capturingKeybind === act;
                      return `
                        <div class="keybind-row">
                          <span class="keybind-lbl">${esc(lbl)}</span>
                          <button class="keycap-btn ${isCap ? 'is-capturing' : ''}" data-action="start-rebind-key" data-kb="${act}" title="Click to rebind (up to 3 keys) · Shift+Click to unbind">
                            ${isCap ? esc(ctx.capturingPreview || 'Press up to 3 keys…') : esc(kb[act] || 'Unbound')}
                          </button>
                        </div>
                      `;
                    }).join('')}
                  </div>
                `;
              })}
            </details>

            <!-- Fold 4: Reset Settings & Factory Reset -->
            <details class="settings-fold" data-fold-id="fold-reset-options" ${isFoldOpen('fold-reset-options', false) ? 'open' : ''}>
              ${foldSummary('Reset Settings &amp; Factory Reset', 'Restore default preferences safely or wipe all data back to a clean slate', '<span class="badge">Safety</span>')}
              <div class="settings-fold-body">
                <div class="setting-row setting-search-item" style="border-top:none;padding-top:0;" data-stags="reset settings defaults preferences">
                  <div class="setting-info">
                    <strong>Reset Settings to Defaults</strong>
                    <span>Resets theme, offsets, Iqāmah, widgets &amp; alerts — keeps ALL prayers, deeds, habits &amp; reflections safe</span>
                  </div>
                  <button class="btn sm" data-action="open-reset-settings">${A.icon('restore', 'sm')} Reset Settings</button>
                </div>
                <div class="setting-row factory-reset-row setting-search-item" data-stags="full reset factory wipe erase clear all data fresh start">
                  <div class="setting-info">
                    <strong>Factory Reset</strong>
                    <span>Erase all prayers, deeds, habits, tasks, reflections &amp; settings back to a clean start</span>
                  </div>
                  <button class="btn btn-factory-clean sm" data-action="open-factory-reset">${A.icon('trash', 'sm')} Erase All Data…</button>
                </div>
              </div>
            </details>
          </section>
          </div></div>
        ` : ''}

        <!-- ================================================================
             08 · FINE DETAILS
             ================================================================ -->
        ${showCat('details') ? `
          ${chapterDivider('08', 'Fine Details', 'التَّفَاصِيل', 'details')}
          <div class="settings-chapter-collapse ${isChapterCollapsed('details') ? 'is-collapsed' : ''}" data-chapter-body="details"><div class="settings-chapter-inner">
            ${renderFineDetailsStudio(settings, ctx)}
          </div></div>
        ` : ''}

        <div style="text-align:center;font-size:calc(11.5px * var(--text-scale, 1));color:var(--text-3);padding:10px 0 20px;">
          Mīzān مِيزَان v1.5 · Offline Sunni Shāfiʿī Sanctuary (Windows · macOS · Linux · Android)
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW 7: CUSTOM USER TABS (Modular Widget Spaces — Full PC & Mobile Parity!)
  // =========================================================================
  function renderWidgetInstance(widgetId, ctx, todayCache) {
    const getToday = () => todayCache.val || (todayCache.val = buildTodayParts(ctx, true));
    switch (widgetId) {
      case 'today_hero': return getToday().heroHtml;
      case 'wisdom_sakina': return getToday().wisdomBlockHtml;
      case 'fard_tracker': return getToday().prayersBlockHtml;
      case 'nafl_prayers': return getToday().naflHtml;
      case 'daily_deeds': return getToday().deedsHtml;
      case 'tasks_schedule': return getToday().tasksHtml;
      case 'prayer_clock': return renderDisplay(Object.assign({}, ctx, { _embeddedPart: 'clock' }));
      case 'prayer_grid': return renderDisplay(Object.assign({}, ctx, { _embeddedPart: 'grid' }));
      case 'good_habits': return renderHabits(Object.assign({}, ctx, { _embeddedPart: 'good' }));
      case 'bad_habits': return renderHabits(Object.assign({}, ctx, { _embeddedPart: 'bad' }));
      case 'stakes_vault': return renderDeeds(Object.assign({}, ctx, { _embeddedPart: 'stakes' }));
      case 'misbahah': return renderDeeds(Object.assign({}, ctx, { _embeddedPart: 'misbahah' }));
      case 'qada_queue': return renderDeeds(Object.assign({}, ctx, { _embeddedPart: 'qada' }));
      case 'hilal_calendar': return renderCalendar(Object.assign({}, ctx, { calSub: 'hilal', _embeddedWidget: true }));
      case 'qiblah_compass': return renderCalendar(Object.assign({}, ctx, { calSub: 'qiblah', _embeddedWidget: true }));
      case 'reflect_muhasabah': return renderReflect(Object.assign({}, ctx, { _embeddedWidget: true }));
      case 'progress_overview': return renderProgress(Object.assign({}, ctx, { _embeddedPart: 'overview' }));
      case 'fard_ledger': return renderProgress(Object.assign({}, ctx, { _embeddedPart: 'ledger' }));
      default: return '';
    }
  }

  function renderCustomTab(ctx, tabObj) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    if (!tabObj) {
      return `
        <div class="card" style="text-align:center;padding:30px 20px;">
          <div style="font-size:calc(15px * var(--text-scale, 1));font-weight:600;margin-bottom:8px;">This custom tab was removed</div>
          <button class="btn primary sm" data-tab="today">Return to Today</button>
        </div>
      `;
    }
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const dateStr = ctx.selectedDate || todayStr;
    const isToday = dateStr === todayStr;
    const widgets = Array.isArray(tabObj.widgets) ? tabObj.widgets : [];
    const activeWidgets = widgets.filter(w => w.enabled !== false);
    const usesDate = activeWidgets.some(w => {
      const def = WIDGET_CATALOG.find(x => x.id === w.id);
      return def && def.usesDate;
    });
    const addedIds = new Set(widgets.map(w => w.id));
    const catalogGroups = Array.from(new Set(WIDGET_CATALOG.map(w => w.group)));
    const todayCache = { val: null };
    const tabTint = tabObj.color || '';

    const editorHtml = ctx.customTabEditOpen ? `
      <div class="today-customize-drawer custom-tab-editor" id="customTabEditorDrawer">
        <div class="today-cust-head">
          <div>
            <strong>Customize "${esc(tabObj.name)}" Widgets</strong>
            <span>Toggle ON/OFF, safely reorder with ↑ / ↓, or add any widget from across Mīzān</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="btn soft xs" data-action="edit-custom-tab" data-ctab="${esc(tabObj.id)}">${A.icon('edit', 'sm')} Name &amp; Icon</button>
            <button class="icon-btn sm" data-action="toggle-custom-tab-edit" title="Done editing">${A.icon('close', 'sm')}</button>
          </div>
        </div>

        <div class="today-order-box" style="margin-top:0;padding-top:0;border-top:none;">
          <span class="cust-sub-lbl" style="display:block;margin-bottom:8px;">Widgets in This Tab (${widgets.length})</span>
          ${widgets.length ? `
            <div class="today-order-list" style="grid-template-columns:1fr;">
              ${widgets.map((w, idx) => {
                const def = WIDGET_CATALOG.find(x => x.id === w.id) || { name: w.id, group: '' };
                const isOn = w.enabled !== false;
                return `
                  <div class="today-order-row ${isOn ? '' : 'is-off'}">
                    <span class="clean-order-idx tabular">${formatOrd(idx)}</span>
                    <div style="flex:1;min-width:0;">
                      <div class="today-order-lbl">${esc(def.name)}</div>
                      ${def.group ? `<div style="font-size:calc(10.6px * var(--text-scale, 1));color:var(--text-3);">From ${esc(def.group)}</div>` : ''}
                    </div>
                    <button class="switch sm" role="switch" aria-checked="${isOn ? 'true' : 'false'}" data-action="toggle-custom-tab-widget" data-ctab="${esc(tabObj.id)}" data-wid="${esc(w.id)}" title="Show or hide widget"></button>
                    <div class="reorder-btns">
                      <button class="icon-btn bordered sm" data-action="move-custom-tab-widget" data-ctab="${esc(tabObj.id)}" data-wid="${esc(w.id)}" data-dir="-1" ${idx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                      <button class="icon-btn bordered sm" data-action="move-custom-tab-widget" data-ctab="${esc(tabObj.id)}" data-wid="${esc(w.id)}" data-dir="1" ${idx === widgets.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                      <button class="icon-btn sm" data-action="remove-custom-tab-widget" data-ctab="${esc(tabObj.id)}" data-wid="${esc(w.id)}" title="Remove widget">${A.icon('trash', 'sm')}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : '<div class="empty-note" style="padding:12px;">No widgets added yet — pick any below to build your sanctuary!</div>'}
        </div>

        <div class="today-order-box">
          <span class="cust-sub-lbl" style="display:block;margin-bottom:8px;">Add Widgets from Any Tab</span>
          ${catalogGroups.map(grp => {
            const list = WIDGET_CATALOG.filter(x => x.group === grp);
            return `
              <div style="margin-bottom:10px;">
                <div style="font-size:calc(10.8px * var(--text-scale, 1));font-weight:700;color:var(--text-3);margin-bottom:6px;letter-spacing:0.06em;text-transform:uppercase;">${esc(grp)}</div>
                <div class="chip-wrap" style="margin:0;">
                  ${list.map(it => {
                    const has = addedIds.has(it.id);
                    return `
                      <button class="chip ${has ? 'active' : ''}" data-action="${has ? 'remove-custom-tab-widget' : 'add-custom-tab-widget'}" data-ctab="${esc(tabObj.id)}" data-wid="${esc(it.id)}" title="${esc(it.desc)}">
                        ${has ? '✓ ' : '+ '}${esc(it.name)}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const renderedWidgets = activeWidgets.map(w => {
      const inner = renderWidgetInstance(w.id, ctx, todayCache);
      return inner ? `<div class="today-sec-block custom-widget-slot" data-widget-slot="${esc(w.id)}">${inner}</div>` : '';
    }).filter(Boolean);

    return `
      <div id="customTabRoot" data-custom-tab-id="${esc(tabObj.id)}" style="${tabTint ? `--item-color:${esc(tabTint)};` : ''}">
        <div class="page-header custom-tab-header">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;">
            <div class="custom-tab-badge-ico" style="${tabTint ? `color:${esc(tabTint)};background:color-mix(in srgb, ${esc(tabTint)} 16%, transparent);border-color:color-mix(in srgb, ${esc(tabTint)} 42%, transparent);` : ''}">
              ${A.renderItemIcon(tabObj)}
            </div>
            <div style="min-width:0;">
              <h1 class="page-title">${esc(tabObj.name)}</h1>
              <p class="page-sub">${activeWidgets.length} active widget${activeWidgets.length === 1 ? '' : 's'}${usesDate ? ` · ${esc(formatGregorian(dateStr, settings))}` : ''}</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${usesDate ? `
              <div class="date-arrows">
                <button class="icon-btn bordered sm" data-action="shift-date" data-delta="-1" aria-label="Previous day">${A.icon('chevLeft', 'sm')}</button>
                ${!isToday ? `<button class="btn soft xs" data-action="jump-today">Today</button>` : ''}
                <button class="icon-btn bordered sm" data-action="shift-date" data-delta="1" aria-label="Next day">${A.icon('chevRight', 'sm')}</button>
              </div>
            ` : ''}
            <button class="btn ${ctx.customTabEditOpen ? 'primary' : 'soft'} sm" data-action="toggle-custom-tab-edit">
              ${A.icon('sparkles', 'sm')} ${ctx.customTabEditOpen ? 'Done' : 'Edit Widgets'}
            </button>
            <button class="icon-btn bordered" data-action="edit-custom-tab" data-ctab="${esc(tabObj.id)}" title="Rename, change icon/color, or delete tab">
              ${A.icon('edit', 'sm')}
            </button>
          </div>
        </div>

        ${editorHtml}

        ${renderedWidgets.length ? renderedWidgets.join('') : `
          <div class="card empty-illus-box" style="flex-direction:column;text-align:center;padding:30px 20px;">
            ${A.renderEmptyIllustration('tabs')}
            <div style="font-size:calc(15px * var(--text-scale, 1));font-weight:600;margin-bottom:6px;">Your custom tab is ready</div>
            <div style="font-size:calc(12.6px * var(--text-scale, 1));color:var(--text-3);margin-bottom:14px;">Pick any widgets from Today, Prayer Display, Habits, Misbaḥah, Calendar, Reflect, or Progress.</div>
            <button class="btn primary sm" data-action="toggle-custom-tab-edit">${A.icon('plus', 'sm')} Add Widgets</button>
          </div>
        `}
      </div>
    `;
  }

  window.MizanViews = {
    FINE_TUNE_GROUPS,
    fineTuneItems,
    fmtFineVal,
    MOODS,
    REFLECT_PROMPTS,
    SLEEP_SUNNAHS,
    WIDGET_CATALOG,
    TAB_SECTION_DEFS,
    esc,
    getActiveMasjidInfo,
    formatClockNow,
    computeMasjidTvState,
    computeGoodHabitStats,
    computeBadHabitStats,
    computeGoodHabitPeriod,
    computeBadHabitPeriod,
    renderToday,
    renderDisplay,
    renderCalendar,
    renderHabits,
    renderDeeds,
    renderReflect,
    renderProgress,
    renderSettings,
    renderCustomTab,
  };
})();
