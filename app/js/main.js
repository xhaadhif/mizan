// Mizan — App Controller, Live Theme Engine (Liquid Glass / Frutiger Aero / Crimson),
// Stakes & Rewards Engine, Custom Icon Uploader, Pointer Specular Glint & Acoustics
(function () {
  'use strict';

  const ctx = {
    tab: 'today',
    navBack: [],
    navForward: [],
    selectedDate: window.MizanIslamic.toDateStr(new Date()),
    lastKnownToday: window.MizanIslamic.toDateStr(new Date()),
    wisdomShift: 0,
    calSub: 'hilal',
    calYear: null,
    calMonth: null,
    calPickedDate: null,
    prayerLogPage: 0,
    displayCustomizeOpen: false,
    todayCustomizeOpen: false,
    progressCustomizeOpen: false,
    ddRange: 'all',
    ddStatsFocus: '',
    capturingKeybind: null,
    capturingPreview: '',
    compassHeading: 0,
    compassLive: false,
    wasAligned: false,
    habitSubTab: 'all',
    habitCategory: 'All',
    deedCategory: 'All',
    todayDeedReorder: false,
    settingsCat: 'all',
    settingsQuery: '',
    settingsSearchOpen: false,
    openFolds: {},
    collapsedChapters: {},
    collapsedTasks: {},
    addingSubtaskFor: null,
    addingPrayerSubFor: null,
    collapsedPrayerSubs: {},
    addingDeedSubFor: null,
    collapsedDeedSubs: {},
    addingHabitSubFor: null,
    collapsedHabitSubs: {},
    previewIqamahActive: false,
    previewIqamahEndsAt: 0,
    previewIqamahTotalSec: 90,
    reflectSearch: '',
    lastTvIqamahActive: false,
    tabCustomizeOpen: {},
    mosaicPickedDate: '',
    customTabEditOpen: false,
    backupStatus: null,
    revealedHabits: {},
    progressDays: 30,
    presetGroup: 'All',
    tasbihId: 'post_subhan',
    tasbihCount: 0,
    modalOpen: false,
  };

  let lastRenderedTab = null;
  let lastThemeSig = '';
  let lastColorSig = '';
  let lastNavSig = '';
  let lastAppliedUiScale = 0;
  const lastRootAttrs = Object.create(null);
  const boundNodes = new WeakSet();
  let toastTimer = null;
  let sakinaTimer = null;
  let settingsSearchAnimTimer = null;
  let lastSettingsPointerDownAt = 0;
  let webCompassBound = false;
  let invalidateGlowCache = () => {};
  let zoomSettingsChanged = () => {};   // replaced by bindZoomHud()
  const getZoomFactor = () => window.__mizanZoom || 1;
  let clearSpecularGlowNow = () => {};
  const segPrevRects = new Map();
  // group element -> { btn, sig, gen } of where its slider was last placed (skips re-measuring)
  const segPlaced = new WeakMap();
  // Bumped whenever anything that can move segmented buttons changes (resize, fonts, theme metrics)
  let segLayoutGen = 0;
  let activeAnimatedSegKey = '';
  let pendingNavTab = null;
  let activeAnimatedSegAt = 0;

  function scrollToInstant(y) {
    const targetY = Math.max(0, Number(y) || 0);
    try {
      window.scrollTo(0, targetY);
    } catch (_) {}
  }

  function keepAnchoredUnderThumb(el, fn) {
    const beforeTop = (el && el.isConnected && typeof el.getBoundingClientRect === 'function')
      ? el.getBoundingClientRect().top : null;
    fn();
    if (beforeTop != null && el && el.isConnected) {
      const afterTop = el.getBoundingClientRect().top;
      const diff = afterTop - beforeTop;
      if (Math.abs(diff) > 1) {
        try { window.scrollBy(0, diff); } catch (_) {}
      }
    }
  }

  function onceBind(el, fn) {
    if (!el || boundNodes.has(el)) return false;
    boundNodes.add(el);
    fn(el);
    return true;
  }

  function getSegGroupKey(group) {
    if (!group) return '';
    if (group.id) return `id:${group.id}`;
    const explicitKey = group.getAttribute('data-seg-key');
    if (explicitKey) return `dk:${explicitKey}`;
    const btns = Array.from(group.querySelectorAll(':scope > .seg-btn'));
    const sig = btns.map(b => [
      b.getAttribute('data-action') || '',
      b.getAttribute('data-key') || '',
      b.getAttribute('data-mode') || b.getAttribute('data-val') || b.getAttribute('data-sub')
        || b.getAttribute('data-days') || b.getAttribute('data-range') || b.getAttribute('data-style')
        || b.getAttribute('data-pick-kind') || b.getAttribute('data-pick-mode')
        || b.textContent.trim().slice(0, 14),
    ].join(':')).join('|');
    const host = group.closest('[data-fold-id], [data-scat], .setting-row, .disp-cust-row, .modal-sec-head, .today-customize-drawer, .page-header, .section-head, form');
    const hostSig = host
      ? (host.id || host.getAttribute('data-fold-id') || host.getAttribute('data-scat') || (host.className ? String(host.className).trim().split(/\s+/)[0] : ''))
      : '';
    return `${ctx.tab}:${hostSig}:${sig}`;
  }

  function measureSegBtn(group, btn) {
    if (!group || !btn) return null;
    const width = btn.offsetWidth;
    if (width <= 0) return null;
    const left = btn.offsetParent === group
      ? btn.offsetLeft
      : Math.max(0, Math.round(btn.getBoundingClientRect().left - group.getBoundingClientRect().left));
    return { left, width };
  }

  function captureSegRectFromBtn(btn) {
    const group = btn && btn.closest ? btn.closest('.seg-tabs') : null;
    if (!group) return;
    const activeBtn = group.querySelector(':scope > .seg-btn.active');
    const key = getSegGroupKey(group);
    if (!key) return;
    activeAnimatedSegKey = key;
    activeAnimatedSegAt = Date.now();
    if (!activeBtn) return;
    const m = measureSegBtn(group, activeBtn);
    if (m) segPrevRects.set(key, m);
  }

  function glideSingleSegGroup(group, activeBtn) {
    if (!group || !activeBtn) return;
    const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
    let slider = group.querySelector(':scope > .seg-slider');
    if (!slider) {
      slider = document.createElement('span');
      slider.className = 'seg-slider';
      slider.setAttribute('aria-hidden', 'true');
      group.insertBefore(slider, group.firstChild);
    }
    group.classList.add('has-slider');
    const next = measureSegBtn(group, activeBtn);
    if (!next) return;
    const key = getSegGroupKey(group);
    if (reduced) {
      slider.style.transition = 'none';
      slider.style.transform = `translate3d(${next.left}px, 0, 0)`;
      slider.style.width = `${next.width}px`;
    } else {
      const prevRect = key ? segPrevRects.get(key) : null;
      const moved = !prevRect || Math.abs(prevRect.left - next.left) > 0.5 || Math.abs(prevRect.width - next.width) > 0.5;
      slider.style.transition = '';
      slider.style.transform = `translate3d(${next.left}px, 0, 0)`;
      slider.style.width = `${next.width}px`;
      if (moved) {
        pulseSegSlider(slider, prevRect ? (next.left > prevRect.left ? 1 : -1) : 1);
        pulseSegLabel(activeBtn);
      }
    }
    if (key) segPrevRects.set(key, next);
    segPlaced.set(group, { btn: activeBtn, sig: group.textContent, gen: segLayoutGen });
  }

  // Liquid "stretch & settle" on the gliding pill + a small pop on the newly selected label.
  function pulseSegSlider(slider, dir) {
    if (!slider || document.documentElement.getAttribute('data-motion') === 'reduced') return;
    slider.style.transformOrigin = dir < 0 ? 'right center' : 'left center';
    slider.classList.remove('is-gliding');
    void slider.offsetWidth;
    slider.classList.add('is-gliding');
  }
  function pulseSegLabel(btn) {
    if (!btn || document.documentElement.getAttribute('data-motion') === 'reduced') return;
    btn.classList.remove('seg-pop');
    void btn.offsetWidth;
    btn.classList.add('seg-pop');
  }

  const canCheckCv = typeof Element !== 'undefined' && typeof Element.prototype.checkVisibility === 'function';

  // Zero-Layout-Thrash 2-Phase Read-Then-Write Segmented Slider Sync:
  // ONLY animates the exact .seg-tabs group the user just clicked (never causes unrelated sliders to jump!)
  function syncSegSliders(scopeEl) {
    const root = scopeEl && scopeEl.querySelectorAll ? scopeEl : document;
    const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
    const allowAnimateKey = (Date.now() - activeAnimatedSegAt < 450) ? activeAnimatedSegKey : '';
    activeAnimatedSegKey = '';

    const groups = Array.from(root.querySelectorAll('.seg-tabs'));
    if (!groups.length) return;

    // Phase 1: Pure DOM read batch (1 single layout pass, ZERO interleaved writes!)
    // Perf: groups whose slider already sits under the same active button (same labels, same layout
    // generation) are skipped WITHOUT touching layout, so a tap no longer forces a sync reflow of every
    // segmented control on the page.
    const measured = [];
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      // Perf: don't force layout inside off-screen `content-visibility: auto` cards (Settings);
      // they are synced by the contentvisibilityautostatechange listener when they come into view.
      if (canCheckCv && !group.checkVisibility({ contentVisibilityAuto: true })) continue;
      const placed = segPlaced.get(group);
      if (placed && placed.gen === segLayoutGen && group.classList.contains('has-slider')) {
        const curActive = group.querySelector(':scope > .seg-btn.active');
        const sliderEl = group.querySelector(':scope > .seg-slider');
        if (sliderEl && curActive === placed.btn && group.textContent === placed.sig) continue;
      }
      const gw = group.offsetWidth;
      if (gw <= 0) continue;
      const activeBtn = group.querySelector(':scope > .seg-btn.active');
      if (!activeBtn) {
        measured.push({ group, activeBtn: null });
        continue;
      }
      const next = measureSegBtn(group, activeBtn);
      if (!next) continue;
      const key = getSegGroupKey(group);
      measured.push({ group, activeBtn, next, key });
    }

    // Phase 2: Pure DOM write batch
    const pendingGlides = [];
    for (let i = 0; i < measured.length; i++) {
      const item = measured[i];
      const { group, activeBtn, next, key } = item;
      if (!activeBtn) {
        group.classList.remove('has-slider');
        continue;
      }

      let slider = group.querySelector(':scope > .seg-slider');
      const existed = Boolean(slider);
      if (!slider) {
        slider = document.createElement('span');
        slider.className = 'seg-slider';
        slider.setAttribute('aria-hidden', 'true');
        group.insertBefore(slider, group.firstChild);
      }
      group.classList.add('has-slider');

      const prev = key ? segPrevRects.get(key) : null;
      const shouldAnimate = Boolean(
        !reduced &&
        key &&
        key === allowAnimateKey &&
        prev &&
        (Math.abs(prev.left - next.left) > 0.5 || Math.abs(prev.width - next.width) > 0.5)
      );

      if (shouldAnimate) {
        if (existed) {
          // Slider survived DOM morphing — pure single-frame GPU glide!
          slider.style.transition = '';
          slider.style.transform = `translate3d(${next.left}px, 0, 0)`;
          slider.style.width = `${next.width}px`;
          pulseSegSlider(slider, next.left > prev.left ? 1 : -1);
          pulseSegLabel(activeBtn);
        } else {
          slider.style.transition = 'none';
          slider.style.transform = `translate3d(${prev.left}px, 0, 0)`;
          slider.style.width = `${prev.width}px`;
          pendingGlides.push({ slider, next });
        }
      } else {
        slider.style.transition = 'none';
        slider.style.transform = `translate3d(${next.left}px, 0, 0)`;
        slider.style.width = `${next.width}px`;
      }
      if (key) segPrevRects.set(key, next);
      segPlaced.set(group, { btn: activeBtn, sig: group.textContent, gen: segLayoutGen });
    }

    if (pendingGlides.length) {
      void document.documentElement.offsetWidth;
      requestAnimationFrame(() => {
        for (let i = 0; i < pendingGlides.length; i++) {
          const { slider, next } = pendingGlides[i];
          if (!slider.isConnected) continue;
          slider.style.transition = '';
          slider.style.transform = `translate3d(${next.left}px, 0, 0)`;
          slider.style.width = `${next.width}px`;
          pulseSegSlider(slider, 1);
          pulseSegLabel(slider.parentElement && slider.parentElement.querySelector(':scope > .seg-btn.active'));
        }
      });
    }
  }

  // =========================================================================
  // LIGHTWEIGHT IN-PLACE DOM MORPHER (ZERO FULL-PAGE NUKE ON SAME-TAB CLICKS)
  // Preserves scroll position, touch momentum, <details>, inputs, SVGs & sliders!
  // =========================================================================
  function getMorphKey(node) {
    if (!node || node.nodeType !== 1) return '';
    if (node.id) return `#${node.id}`;
    const tsec = node.getAttribute('data-today-sec');
    if (tsec) return `ts:${tsec}`;
    const wslot = node.getAttribute('data-widget-slot');
    if (wslot) return `ws:${wslot}`;
    const fid = node.getAttribute('data-fold-id');
    if (fid) return `f:${fid}`;
    const ch = node.getAttribute('data-chapter-body');
    if (ch) return `cb:${ch}`;
    const chBtn = node.getAttribute('data-chapter');
    if (chBtn) return `cd:${chBtn}`;
    const scat = node.getAttribute('data-scat');
    if (scat) return `sc:${scat}`;
    const deedRow = node.getAttribute('data-deed-row');
    if (deedRow) return `dr:${deedRow}`;
    const secRow = node.getAttribute('data-sec-row');
    if (secRow) return `sr:${secRow}`;
    const prId = node.getAttribute('data-preset-id');
    if (prId && node.tagName !== 'BUTTON') return `ps:${prId}`;
    return '';
  }

  function syncElementAttrs(from, to) {
    const tag = from.tagName;
    const isSegTabs = from.classList && from.classList.contains('seg-tabs');
    const keepHasSlider = isSegTabs && from.classList.contains('has-slider');
    const isSettingsNav = from.id === 'settingsNavBar';
    const keepIsStuck = isSettingsNav && from.classList.contains('is-stuck');

    // Remove stale attributes
    const fromAttrs = from.attributes;
    for (let i = fromAttrs.length - 1; i >= 0; i--) {
      const name = fromAttrs[i].name;
      if (tag === 'DETAILS' && name === 'open') continue;
      if (!to.hasAttribute(name)) {
        from.removeAttribute(name);
      }
    }

    // Set/update attributes only when actually changed
    const toAttrs = to.attributes;
    for (let i = 0; i < toAttrs.length; i++) {
      const attr = toAttrs[i];
      if (tag === 'DETAILS' && attr.name === 'open') continue;
      if (from.getAttribute(attr.name) !== attr.value) {
        from.setAttribute(attr.name, attr.value);
      }
    }

    if (keepHasSlider) from.classList.add('has-slider');
    if (keepIsStuck) from.classList.add('is-stuck');

    if (tag === 'DETAILS') {
      const wantOpen = to.hasAttribute('open');
      if (from.open !== wantOpen) from.open = wantOpen;
    } else if (tag === 'INPUT' || tag === 'TEXTAREA') {
      const isFocused = document.activeElement === from;
      if (!isFocused) {
        if (from.type === 'checkbox' || from.type === 'radio') {
          const wantChk = to.hasAttribute('checked');
          if (from.checked !== wantChk) from.checked = wantChk;
        } else {
          const wantVal = to.value;
          if (from.value !== wantVal) from.value = wantVal;
        }
      }
    }
  }

  function morphNode(from, to) {
    if (!from || !to) return;
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) {
      from.parentNode.replaceChild(to, from);
      return;
    }
    if (from.nodeType === 3 || from.nodeType === 8) {
      if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
      return;
    }
    if (from.nodeType !== 1) return;

    // Perf fast path: identical subtree (native C++ deep compare, no serialization) → nothing to do.
    // On a typical tap only 1–2 sections of a ~1000-node tab actually change, so this skips ~90% of the diff.
    // Inputs/selects keep whatever the user typed, since only attributes (not live .value) are compared.
    if (from.isEqualNode(to)) return;

    const tag = from.tagName;
    // SVG subtrees are swapped atomically when they differ (already known to differ here)
    if (tag === 'svg' || tag === 'SVG') {
      from.parentNode.replaceChild(to, from);
      return;
    }

    // Fast path for huge 250-option Masjid <select> — avoid diffing 250 options when unchanged!
    if (tag === 'SELECT' && from.id === 'masjidSelect') {
      syncElementAttrs(from, to);
      const filtInp = document.getElementById('masjidFilterInput');
      const regSel = document.getElementById('masjidRegionFilter');
      const userFiltering = Boolean((filtInp && filtInp.value.trim()) || (regSel && regSel.value !== 'ALL'));
      if (!userFiltering && from.options.length === to.options.length) {
        if (from.value !== to.value) from.value = to.value;
        return;
      }
      if (userFiltering) return;
    }

    syncElementAttrs(from, to);
    morphChildren(from, to);

    if (tag === 'SELECT') {
      const desired = to.value;
      if (from.value !== desired) from.value = desired;
    }
  }

  function morphChildren(fromParent, toParent) {
    const isSegTabs = fromParent.nodeType === 1 && fromParent.classList && fromParent.classList.contains('seg-tabs');
    const oldAll = Array.from(fromParent.childNodes);
    const preservedSliders = [];
    const oldList = [];
    for (let i = 0; i < oldAll.length; i++) {
      const n = oldAll[i];
      if (isSegTabs && n.nodeType === 1 && n.classList.contains('seg-slider')) {
        preservedSliders.push(n);
      } else {
        oldList.push(n);
      }
    }
    const newList = Array.from(toParent.childNodes);

    // Map unique keys among old children
    const keyMap = new Map();
    const dupKeys = new Set();
    for (let i = 0; i < oldList.length; i++) {
      const k = getMorphKey(oldList[i]);
      if (!k) continue;
      if (keyMap.has(k)) dupKeys.add(k);
      else keyMap.set(k, oldList[i]);
    }
    for (const dk of dupKeys) keyMap.delete(dk);

    const usedOld = new Set();
    let oldCursor = 0;

    for (let i = 0; i < newList.length; i++) {
      const newChild = newList[i];
      const key = getMorphKey(newChild);
      let match = null;

      if (key && keyMap.has(key)) {
        const cand = keyMap.get(key);
        if (!usedOld.has(cand)) match = cand;
      }
      if (!match) {
        while (oldCursor < oldList.length && usedOld.has(oldList[oldCursor])) oldCursor++;
        if (oldCursor < oldList.length) {
          const cand = oldList[oldCursor];
          const candKey = getMorphKey(cand);
          if (!candKey || candKey === key) {
            match = cand;
            oldCursor++;
          }
        }
      }

      const refNode = fromParent.childNodes[i + preservedSliders.length] || null;
      if (match) {
        usedOld.add(match);
        if (match !== refNode) {
          fromParent.insertBefore(match, refNode);
        }
        morphNode(match, newChild);
      } else {
        fromParent.insertBefore(newChild, refNode);
      }
    }

    for (let i = 0; i < oldList.length; i++) {
      const oldNode = oldList[i];
      if (!usedOld.has(oldNode) && oldNode.parentNode === fromParent) {
        fromParent.removeChild(oldNode);
      }
    }
  }

  // Tier-1 Ultra-Fast (<1ms) In-Place Settings DOM Sync (avoids building 137KB HTML on simple clicks!)
  function syncSettingsControlsInPlace(clickedEl) {
    if (ctx.tab !== 'settings') return false;
    const root = document.getElementById('settingsPageRoot');
    if (!root) return false;
    const S = window.MizanStore;
    const s = S.getSettings();

    // 1. Sync toggle-setting switches, chips & today-order-row dimming
    root.querySelectorAll('[data-action="toggle-setting"][data-key]').forEach(el => {
      const k = el.getAttribute('data-key');
      if (!k) return;
      const isDefaultTrue = !['perfMode', 'reducedMotion', 'simpleMode', 'use24h', 'showNaflSection', 'privacyBlur', 'sideDockHidden'].includes(k);
      const on = isDefaultTrue ? (s[k] !== false) : Boolean(s[k]);
      if (el.getAttribute('role') === 'switch') {
        if (el.getAttribute('aria-checked') !== String(on)) el.setAttribute('aria-checked', on ? 'true' : 'false');
      } else if (el.classList.contains('chip')) {
        el.classList.toggle('active', on);
        const raw = el.textContent.replace(/^\s*✓\s*/, '').trim();
        const want = on ? `✓ ${raw}` : raw;
        if (el.textContent.trim() !== want) el.textContent = want;
      }
      const ordRow = el.closest('.today-order-row');
      if (ordRow) ordRow.classList.toggle('is-off', !on);
    });

    // 2. Sync side-dock switch
    root.querySelectorAll('[data-action="toggle-side-dock"]').forEach(el => {
      if (el.getAttribute('role') === 'switch') {
        el.setAttribute('aria-checked', s.sideDockHidden ? 'true' : 'false');
      }
    });

    // 3. Sync autosync switch
    const meta = S.getDeviceMeta();
    root.querySelectorAll('[data-action="toggle-autosync"]').forEach(el => {
      if (el.getAttribute('role') === 'switch') {
        el.setAttribute('aria-checked', meta.autoSync ? 'true' : 'false');
      }
    });

    // 4. Sync segmented groups across Settings
    const fb = Object.assign({ style: 'buttons', showAlone: true, showJamaah: true, showLate: false, showMissed: false, showExcused: false, showLog: true }, s.fardButtons || {});
    const nc = Object.assign({ witr: true, duha: true, tahajjud: true, tahiyyat: true, showStepper: true }, s.naflConfig || {});
    const notif = s.notifications || {};
    const dnd = s.autoSilent || {};
    const segMatchers = {
      'set-text-size': String(s.textSize || 'default'),
      'set-item-icon-size': String(s.itemIconSize || 'balanced'),
      'set-hero-times-size': String(s.heroPrayerTimesSize || 'balanced'),
      'set-arabic-scale': String(Number(s.arabicScale || 100)),
      'set-ui-scale': String(Number(s.uiScale || 100)),
      'set-glow-size': String(s.glassGlowSize || 'balanced'),
      'set-zoom-pos': String(s.zoomIndicatorPos || 'top-right'),
      'set-zoom-time': String(s.zoomIndicatorTime || 'quick'),
      'set-simple-toggle': String(s.simpleToggle || 'pill'),
      'set-simple-pos': String(s.simpleTogglePos || 'bottom-right'),
      'set-simple-fade': String(s.simpleToggleFade || 'faint'),
      'set-sidebar-style': String(s.sidebarStyle || 'docked'),
      'set-content-width': String(s.contentWidth || 'balanced'),
      'set-card-depth': String(s.cardDepth || 'subtle'),
      'set-bottom-nav-style': String(s.bottomNavStyle || 'compact'),
      'set-sky-mode': String(s.skyPreviewMode === 'orbital' ? 'orbital' : 'arc'),
      'set-fard-style': String(fb.style || 'buttons'),
      'set-deed-style': String(s.deedCardStyle || 'classic'),
      'set-progress-style': String(s.progressStyle === 'daily-deeds' ? 'daily-deeds' : 'observatory'),
      'set-boot-speed': String(s.bootAnimSpeed || 'balanced'),
      'set-high-rise': String(s.highRiseTier || '0'),
      'set-asr-shadow': String(Number(s.asrShadow) === 2 ? 2 : 1),
      'set-notif-pre': String(Number(notif.preMinutes) || 0),
      'set-dnd-start': String(Number(dnd.startBeforeMin) || 0),
      'set-dnd-dur': String(Number(dnd.durationMin) || 20),
    };

    const clickedGroup = clickedEl && clickedEl.closest ? clickedEl.closest('.seg-tabs') : null;
    const clickedAct = clickedEl && clickedEl.getAttribute ? (clickedEl.getAttribute('data-action') || clickedEl.getAttribute('data-style-select') || '') : '';
    const metricsChanged = ['set-text-size', 'set-ui-scale', 'apply-layout-preset', 'apply-preset', 'fontStyle', 'density'].includes(clickedAct);

    root.querySelectorAll('.seg-tabs').forEach(group => {
      const firstBtn = group.querySelector(':scope > .seg-btn[data-action]');
      if (!firstBtn) return;
      const act = firstBtn.getAttribute('data-action');
      if (!Object.prototype.hasOwnProperty.call(segMatchers, act)) return;
      const targetVal = segMatchers[act];
      let nextActiveBtn = null;
      group.querySelectorAll(':scope > .seg-btn').forEach(b => {
        const bv = b.getAttribute('data-val') || b.getAttribute('data-mode') || b.getAttribute('data-style') || '';
        const isAct = bv === targetVal;
        b.classList.toggle('active', isAct);
        if (isAct) nextActiveBtn = b;
      });
      if (nextActiveBtn && group === clickedGroup) {
        glideSingleSegGroup(group, nextActiveBtn);
      }
    });

    // If font/textSize/uiScale changed, resnap other sliders cleanly AFTER paint (ZERO forced sync layout on click!)
    if (metricsChanged) {
      requestAnimationFrame(() => {
        const curRoot = document.getElementById('settingsPageRoot');
        if (curRoot) syncSegSliders(curRoot);
      });
    }

    // 5. Sync boot-style, fard-btn, nafl-opt, notif-prayer, dnd-prayer chips
    root.querySelectorAll('[data-action="set-boot-style"]').forEach(b => {
      const on = (b.getAttribute('data-val') || 'scales') === (s.bootAnimStyle || 'scales');
      b.classList.toggle('active', on);
      const raw = b.textContent.replace(/^\s*✓\s*/, '').trim();
      b.textContent = on ? `✓ ${raw}` : raw;
    });
    root.querySelectorAll('[data-action="toggle-fard-btn"]').forEach(b => {
      const k = b.getAttribute('data-key');
      const on = Boolean(fb[k]);
      b.classList.toggle('active', on);
      const raw = b.textContent.replace(/^\s*✓\s*/, '').trim();
      b.textContent = on ? `✓ ${raw}` : raw;
    });
    root.querySelectorAll('[data-action="toggle-nafl-opt"]').forEach(b => {
      const k = b.getAttribute('data-key');
      const on = nc[k] !== false;
      b.classList.toggle('active', on);
      const raw = b.textContent.replace(/^\s*✓\s*/, '').trim();
      b.textContent = on ? `✓ ${raw}` : raw;
    });
    root.querySelectorAll('[data-action="toggle-notif-prayer"]').forEach(b => {
      const p = b.getAttribute('data-prayer');
      const on = notif[p] !== false;
      b.classList.toggle('active', on);
      const raw = b.textContent.replace(/^\s*✓\s*/, '').trim();
      b.textContent = on ? `✓ ${raw}` : raw;
    });
    root.querySelectorAll('[data-action="toggle-dnd-prayer"]').forEach(b => {
      const p = b.getAttribute('data-prayer');
      const on = dnd[p] !== false;
      b.classList.toggle('active', on);
      const raw = b.textContent.replace(/^\s*✓\s*/, '').trim();
      b.textContent = on ? `✓ ${raw}` : raw;
    });

    // 6. Sync Theme cards, Accent dots, Layout preset cards, and <select> dropdowns
    const curAccLow = String(s.accent || '#B01E3C').toLowerCase();
    const curPresetObj = S.THEME_PRESETS.find(p => p.id === s.themePreset) || S.THEME_PRESETS.find(p => p.surface === s.surface) || S.THEME_PRESETS[0];
    const defAccHex = (curPresetObj && curPresetObj.accent ? curPresetObj.accent : '#B01E3C').toLowerCase();

    root.querySelectorAll('.theme-card[data-preset]').forEach(card => {
      const pid = card.getAttribute('data-preset');
      const p = S.THEME_PRESETS.find(x => x.id === pid);
      if (!p) return;
      const isAct = p.adaptiveAccent ? (s.surface === 'liquid-glass') : (s.themePreset === p.id);
      card.classList.toggle('active', isAct);
      if (p.adaptiveAccent) {
        const bar = card.querySelector('.theme-mini-bar');
        const dot = card.querySelector('.theme-mini-dot');
        if (bar) bar.style.background = s.accent;
        if (dot) dot.style.background = s.accent;
      }
    });
    root.querySelectorAll('[data-action="set-accent"]').forEach(btn => {
      if (btn.classList.contains('color-default-btn')) {
        btn.setAttribute('data-hex', curPresetObj && curPresetObj.accent ? curPresetObj.accent : '#B01E3C');
        btn.classList.toggle('active', curAccLow === defAccHex);
      } else {
        const hx = String(btn.getAttribute('data-hex') || '').toLowerCase();
        btn.classList.toggle('active', hx === curAccLow);
      }
    });
    const cPick = document.getElementById('customColorPicker');
    if (cPick && cPick.value.toLowerCase() !== curAccLow) cPick.value = s.accent || '#B01E3C';
    const cPrev = root.querySelector('.color-custom-preview');
    if (cPrev) cPrev.style.background = s.accent || '#B01E3C';

    const surfSel = document.getElementById('surfaceSelect');
    if (surfSel && surfSel.value !== (s.surface || 'dark')) surfSel.value = s.surface || 'dark';

    root.querySelectorAll('[data-style-select]').forEach(sel => {
      const k = sel.getAttribute('data-style-select');
      if (k && s[k] != null && sel.value !== String(s[k])) sel.value = String(s[k]);
    });

    root.querySelectorAll('.layout-preset-card[data-preset]').forEach(card => {
      const isAct = card.getAttribute('data-preset') === (s.layoutPreset || 'sanctuary');
      card.classList.toggle('active', isAct);
      const badge = card.querySelector('.badge');
      if (badge) badge.classList.toggle('accent', isAct);
    });

    // 7. Update small dynamic fold badges (Workspace Chrome & Elevation)
    const wcBadge = root.querySelector('[data-fold-id="fold-workspace-chrome"] .fold-right .badge');
    if (wcBadge) wcBadge.textContent = `${s.sidebarStyle || 'docked'} · ${s.contentWidth || 'balanced'}`;
    const prBadge = root.querySelector('[data-fold-id="fold-prayer-rules"] .fold-right .badge');
    if (prBadge) prBadge.textContent = String(s.highRiseTier || '0') !== '0' ? `Elev ±${s.highRiseTier}m` : 'Standard';

    invalidateGlowCache();
    return true;
  }

  function haptic(kind) {
    try {
      if (window.MizanAndroid && typeof window.MizanAndroid.haptic === 'function') {
        window.MizanAndroid.haptic(kind || 'light');
      } else if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
        navigator.vibrate(kind === 'done' ? 18 : 8);
      }
    } catch (_) {}
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2700);
  }

  function hexToRgb(hex) {
    const clean = (hex || '#B01E3C').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return { r: 176, g: 30, b: 60 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function mixRgb(rgb, target, amount) {
    const t = Math.max(0, Math.min(1, amount));
    return {
      r: Math.round(rgb.r + (target.r - rgb.r) * t),
      g: Math.round(rgb.g + (target.g - rgb.g) * t),
      b: Math.round(rgb.b + (target.b - rgb.b) * t),
    };
  }

  function rgbCss(c) {
    return `rgb(${c.r}, ${c.g}, ${c.b})`;
  }

  function relLuminance(c) {
    const ch = [c.r, c.g, c.b].map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function contrastRatio(c1, c2) {
    const l1 = relLuminance(c1);
    const l2 = relLuminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function ensureReadableAccent(rgb, isLight) {
    const bgRef = isLight ? { r: 245, g: 249, b: 252 } : { r: 22, g: 20, b: 28 };
    const dirTarget = isLight ? { r: 10, g: 16, b: 28 } : { r: 255, g: 255, b: 255 };
    let cur = rgb;
    if (contrastRatio(cur, bgRef) >= 4.8) return cur;
    for (let step = 0.08; step <= 0.96; step += 0.08) {
      cur = mixRgb(rgb, dirTarget, step);
      if (contrastRatio(cur, bgRef) >= 4.8) return cur;
    }
    return cur;
  }

  // Follows the OS "Reduce motion" accessibility setting unless the user opts out.
  const osReduceMotionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function isMotionReduced(s) {
    return Boolean(s.reducedMotion || (osReduceMotionMq && osReduceMotionMq.matches && s.followSystemMotion !== false));
  }

  function applyTheme(force) {
    const s = window.MizanStore.getSettings();
    const motionReduced = isMotionReduced(s);
    const ambientState = s.ambientBackdrop === false ? 'off' : 'on';
    const perfState = s.perfMode ? 'on' : 'off';
    const celShineState = s.showCelestialShine === false ? 'off' : 'on';
    const heroShineState = s.heroShine === false ? 'off' : 'on';
    const textSizeVal = s.textSize || 'default';
    const iconSizeVal = s.itemIconSize || 'balanced';
    const heroTimesVal = s.heroPrayerTimesSize || 'balanced';
    const sideDockVal = s.sideDockHidden ? 'true' : 'false';

    const sig = [
      s.surface || 'dark',
      s.accent || '#B01E3C',
      s.density || 'calm',
      s.ornamentMode || 'subtle',
      ambientState,
      s.fontStyle || 'sans',
      s.radiusStyle || 'balanced',
      s.glowLevel || 'subtle',
      s.glassBlur || 'balanced',
      s.borderCrispness || 'balanced',
      s.animSpeed || 'balanced',
      String(s.arabicScale || 100),
      motionReduced ? '1' : '0',
      s.showArabic === false ? '0' : '1',
      s.simpleMode ? '1' : '0',
      s.bottomNavStyle || 'compact',
      s.sidebarStyle || 'docked',
      s.contentWidth || 'balanced',
      s.cardDepth || 'subtle',
      s.glassGlowSize || 'balanced',
      String(s.uiScale || 100),
      s.appTitle || 'Mīzān',
      perfState,
      textSizeVal,
      iconSizeVal,
      heroTimesVal,
      sideDockVal,
      celShineState,
      heroShineState,
      s.simpleToggle || 'pill',
      s.simpleTogglePos || 'bottom-right',
      s.simpleToggleFade || 'faint',
      s.zoomIndicator === false ? '0' : '1',
      s.zoomIndicatorPos || 'top-right',
      s.zoomGlowSaver === false ? '0' : '1',
      s.headingFont || 'match',
      s.arabicFont || 'system',
      s.historyButtons || 'auto',
      JSON.stringify(s.fineTune || {}),
    ].join('|');
    if (!force && sig === lastThemeSig) return;
    lastThemeSig = sig;
    segLayoutGen++;

    const root = document.documentElement;
    const setRootAttr = (k, v) => {
      if (force || lastRootAttrs[k] !== v) {
        root.setAttribute(k, v);
        lastRootAttrs[k] = v;
      }
    };
    setRootAttr('data-surface', s.surface || 'dark');
    setRootAttr('data-density', s.density || 'calm');
    setRootAttr('data-ornament', s.ornamentMode || 'subtle');
    setRootAttr('data-ambient', ambientState);
    setRootAttr('data-font', s.fontStyle || 'sans');
    setRootAttr('data-font-head', s.headingFont || 'match');
    setRootAttr('data-font-ar', s.arabicFont || 'system');
    setRootAttr('data-history-btns', s.historyButtons || 'auto');
    applyFineTune(s.fineTune);
    setRootAttr('data-radius', s.radiusStyle || 'balanced');
    setRootAttr('data-glow', s.glowLevel || 'subtle');
    setRootAttr('data-blur', s.glassBlur || 'balanced');
    setRootAttr('data-border', s.borderCrispness || 'balanced');
    setRootAttr('data-anim-speed', s.animSpeed || 'balanced');
    setRootAttr('data-arabic-scale', String(s.arabicScale || 100));
    setRootAttr('data-motion', motionReduced ? 'reduced' : 'full');
    setRootAttr('data-arabic-hidden', s.showArabic === false ? 'true' : 'false');
    setRootAttr('data-simple-mode', s.simpleMode ? 'true' : 'false');
    setRootAttr('data-bnav', s.bottomNavStyle || 'compact');
    setRootAttr('data-sidebar', s.sidebarStyle || 'docked');
    setRootAttr('data-width', s.contentWidth || 'balanced');
    setRootAttr('data-card-depth', s.cardDepth || 'subtle');
    setRootAttr('data-glow-size', s.glassGlowSize || 'balanced');
    setRootAttr('data-perf-mode', perfState);
    setRootAttr('data-text-size', textSizeVal);
    setRootAttr('data-icon-size', iconSizeVal);
    setRootAttr('data-hero-times-size', heroTimesVal);
    setRootAttr('data-side-dock-hidden', sideDockVal);
    setRootAttr('data-cel-shine', celShineState);
    setRootAttr('data-hero-shine', heroShineState);
    setRootAttr('data-simple-toggle', s.simpleToggle || 'pill');
    setRootAttr('data-simple-toggle-pos', s.simpleTogglePos || 'bottom-right');
    setRootAttr('data-simple-toggle-fade', s.simpleToggleFade || 'faint');
    setRootAttr('data-zoom-hud-pos', s.zoomIndicatorPos || 'top-right');
    setRootAttr('data-glow-saver', s.zoomGlowSaver === false ? 'off' : 'on');
    zoomSettingsChanged();

    if (perfState === 'on') {
      clearSpecularGlowNow();
    }

    const uiScale = Math.max(85, Math.min(120, Number(s.uiScale) || 100));
    if (force || uiScale !== lastAppliedUiScale) {
      lastAppliedUiScale = uiScale;
      setRootAttr('data-scale', String(uiScale));
      root.style.setProperty('--ui-scale', String(uiScale / 100));
      root.style.fontSize = `${(16 * uiScale / 100).toFixed(2)}px`;
    }

    const titleText = (s.appTitle || 'Mīzān').trim() || 'Mīzān';
    const bName = document.getElementById('brandNameText');
    const mTitle = document.getElementById('mobileBrandTitle');
    if (bName && bName.textContent !== titleText) bName.textContent = titleText;
    if (mTitle && mTitle.textContent !== titleText) mTitle.textContent = titleText;
    const nextDocTitle = `${titleText} مِيزَان — Daily Deeds & Sanctuary`;
    if (document.title !== nextDocTitle) document.title = nextDocTitle;

    // Fast-path: skip heavy WCAG contrast recomputation & native status-bar IPC when palette/surface did not change!
    const colorSig = [s.surface || 'dark', s.accent || '#B01E3C', s.glowLevel || 'subtle', ambientState].join('|');
    if (!force && colorSig === lastColorSig) return;
    lastColorSig = colorSig;

    const isLight = s.surface === 'light'
      || s.surface === 'parchment'
      || s.surface === 'frutiger-aero'
      || s.surface === 'nordic-frost'
      || s.surface === 'sage-light'
      || s.surface === 'quds-limestone'
      || s.surface === 'sakura-mist';
    const rgb = hexToRgb(s.accent || '#B01E3C');
    const accentLum = relLuminance(rgb);

    // WCAG-guaranteed readable ink on filled primary buttons & checkboxes (never blends into bright accents!)
    const accentOn = accentLum > 0.34 ? '#0B1018' : '#FFF9FA';

    // WCAG-guaranteed readable accent text for .btn.soft, chips, links & Rawātib pills on dark OR light surfaces!
    const safeTextRgb = ensureReadableAccent(rgb, isLight);
    const brightRgb = isLight ? safeTextRgb : mixRgb(rgb, { r: 255, g: 255, b: 255 }, accentLum < 0.14 ? 0.34 : 0.20);
    const btnTopRgb = mixRgb(rgb, { r: 255, g: 255, b: 255 }, s.surface === 'frutiger-aero' ? 0.30 : 0.16);
    const btnBotRgb = mixRgb(rgb, { r: 0, g: 0, b: 0 }, s.surface === 'frutiger-aero' ? 0.20 : 0.14);

    root.style.setProperty('--accent', s.accent || '#B01E3C');
    root.style.setProperty('--accent-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--accent-bright', rgbCss(brightRgb));
    root.style.setProperty('--accent-text', rgbCss(safeTextRgb));
    root.style.setProperty('--accent-on', accentOn);
    root.style.setProperty('--accent-btn-top', rgbCss(btnTopRgb));
    root.style.setProperty('--accent-btn-bot', rgbCss(btnBotRgb));
    root.style.setProperty('--accent-soft', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.13 : 0.16})`);
    root.style.setProperty('--accent-soft-strong', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.22 : 0.28})`);
    root.style.setProperty('--accent-border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isLight ? 0.42 : 0.48})`);
    root.style.setProperty('--accent-glow', s.glowLevel === 'off' ? 'transparent' : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${s.glowLevel === 'rich' ? 0.42 : isLight ? 0.24 : 0.28})`);

    const bgHex = s.surface === 'oled' ? '#000000'
      : s.surface === 'espresso' ? '#110C0D'
      : s.surface === 'liquid-glass' ? (ambientState === 'off' ? '#090A0F' : '#070914')
      : s.surface === 'madinah-night' ? '#04100E'
      : s.surface === 'samarkand' ? '#061126'
      : s.surface === 'bosphorus' ? '#041216'
      : s.surface === 'abyssal' ? '#050812'
      : s.surface === 'twilight' ? '#09081B'
      : s.surface === 'cordoba' ? '#120714'
      : s.surface === 'cedar-slate' ? '#0A100F'
      : s.surface === 'matcha-kuro' ? '#09100B'
      : s.surface === 'desert-dawn' ? '#140D0A'
      : s.surface === 'alhambra' ? '#150C10'
      : s.surface === 'damask-mocha' ? '#120C0A'
      : s.surface === 'qayrawan' ? '#0E0C09'
      : s.surface === 'frutiger-aero' ? '#4AC0F9'
      : s.surface === 'nordic-frost' ? '#EEF4FA'
      : s.surface === 'sage-light' ? '#F1F6F1'
      : s.surface === 'quds-limestone' ? '#F5EFE4'
      : s.surface === 'sakura-mist' ? '#FBF3F6'
      : s.surface === 'light' ? '#F8F6F4'
      : s.surface === 'parchment' ? '#F3ECE0'
      : '#09080B';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', bgHex);

    if (window.MizanAndroid && typeof window.MizanAndroid.setStatusBarColor === 'function') {
      try {
        window.MizanAndroid.setStatusBarColor(bgHex, isLight);
      } catch (_) {}
    }

    if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {
      try {
        const winBg = s.surface === 'frutiger-aero' ? '#A2F0BA' : bgHex;
        window.chrome.webview.postMessage(JSON.stringify({ type: 'theme-bg', hex: winBg, isLight }));
      } catch (_) {}
    }
  }

  function updateQiblahDom(deg) {
    const I = window.MizanIslamic;
    const S = window.MizanStore;
    ctx.compassHeading = ((Number(deg) || 0) % 360 + 360) % 360;
    const rose = document.getElementById('qiblahRose');
    const degEl = document.getElementById('qiblahDeg');
    const statusEl = document.getElementById('qiblahStatus');
    const heroEl = document.getElementById('qiblahHero');
    if (!rose) return;

    const settings = S.getSettings();
    const [lat, lng] = I.getDistrictCoords(settings.districtId, settings);
    const qInfo = I.getQiblahInfo(lat, lng);
    const diff = (((qInfo.bearing - ctx.compassHeading) + 540) % 360) - 180;
    const aligned = Math.abs(diff) <= 4;

    rose.style.transform = `rotate(${(-ctx.compassHeading).toFixed(1)}deg)`;
    if (degEl) degEl.textContent = `${Math.round(ctx.compassHeading)}°`;
    if (heroEl) heroEl.classList.toggle('is-aligned', aligned);
    if (statusEl) {
      statusEl.classList.toggle('is-aligned', aligned);
      const sp = statusEl.querySelector('span:last-child');
      if (sp) {
        sp.textContent = aligned
          ? 'Aligned with the Holy Kaʿbah ✓'
          : diff > 0
          ? `Turn right ${Math.round(Math.abs(diff))}° toward Qiblah`
          : `Turn left ${Math.round(Math.abs(diff))}° toward Qiblah`;
      }
    }
    if (aligned && !ctx.wasAligned) {
      ctx.wasAligned = true;
      haptic('done');
    } else if (!aligned) {
      ctx.wasAligned = false;
    }
  }

  window.onMizanCompass = function (deg) {
    ctx.compassLive = true;
    updateQiblahDom(deg);
  };

  function handleWebOrientation(ev) {
    if (!document.getElementById('qiblahRose')) return;
    let heading = null;
    if (typeof ev.webkitCompassHeading === 'number') heading = ev.webkitCompassHeading;
    else if (typeof ev.alpha === 'number') heading = (360 - ev.alpha) % 360;
    if (heading != null && !Number.isNaN(heading)) {
      ctx.compassLive = true;
      updateQiblahDom(heading);
    }
  }

  function syncCompassLifecycle() {
    const wantCompass = Boolean(document.getElementById('qiblahRose'));
    if (window.MizanAndroid && typeof window.MizanAndroid.startCompass === 'function') {
      try {
        if (wantCompass) window.MizanAndroid.startCompass();
        else window.MizanAndroid.stopCompass();
      } catch (_) {}
    } else {
      if (wantCompass && !webCompassBound) {
        webCompassBound = true;
        window.addEventListener('deviceorientationabsolute', handleWebOrientation, true);
        window.addEventListener('deviceorientation', handleWebOrientation, true);
      } else if (!wantCompass && webCompassBound) {
        webCompassBound = false;
        window.removeEventListener('deviceorientationabsolute', handleWebOrientation, true);
        window.removeEventListener('deviceorientation', handleWebOrientation, true);
      }
    }
  }

  function syncAndroidPrayerAlarms() {
    if (!window.MizanAndroid || typeof window.MizanAndroid.schedulePrayerAlarms !== 'function') return 0;
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const settings = S.getSettings();
    const notif = settings.notifications || {};
    const dnd = settings.autoSilent || {};
    const events = [];

    if (notif.enabled || dnd.enabled) {
      const now = new Date();
      const baseStr = I.toDateStr(now);
      const masjid = window.MizanViews.getActiveMasjidInfo(settings);
      const masjidSuffix = masjid && masjid.name ? ` · ${masjid.name}` : '';

      for (let dayOff = 0; dayOff < 2; dayOff++) {
        const ds = I.addDays(baseStr, dayOff);
        const dt = I.parseDateStr(ds);
        const isFri = dt.getDay() === 5;
        const times = I.getACJUTimes(ds, settings.districtId, settings.highRiseTier, settings.prayerOffsets);
        const iqamah = I.getIqamahTimes(times, settings);
        if (!times || !iqamah) continue;

        const dayMidnightMs = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0).getTime();

        for (const p of I.FARD_PRAYERS) {
          if (notif.enabled && notif[p.id] !== false) {
            const pre = Math.max(0, Math.min(30, parseInt(notif.preMinutes, 10) || 0));
            const atMs = dayMidnightMs + (times[p.id] - pre) * 60000;
            if (atMs > Date.now() + 5000) {
              const hKey = (isFri && p.id === 'dhuhr') ? 'jumuah' : p.id;
              const hd = I.SALAH_HADITHS[hKey] || I.SALAH_HADITHS.fajr;
              const title = pre > 0
                ? `${hd.title} in ${pre} min${masjidSuffix}`
                : `${hd.title} · ${I.formatMinutes(times[p.id], settings.use24h)}${masjidSuffix}`;
              const body = `${hd.text} (${hd.source})`;
              events.push({ kind: 'notify', atMs, title, body });
            }
          }

          if (dnd.enabled && dnd[p.id] !== false) {
            const startBefore = Math.max(0, Math.min(15, parseInt(dnd.startBeforeMin, 10) || 0));
            const perDurs = dnd.durations || {};
            const rawDur = perDurs[p.id] != null ? perDurs[p.id] : dnd.durationMin;
            const dur = Math.max(5, Math.min(90, parseInt(rawDur, 10) || 15));
            const iqMin = iqamah[p.id];
            const onMs = dayMidnightMs + (iqMin - startBefore) * 60000;
            const offMs = dayMidnightMs + (iqMin + dur) * 60000;
            if (onMs > Date.now() + 5000) {
              events.push({ kind: 'dnd_on', atMs: onMs, title: `${p.name} Quiet Mode`, body: '' });
            }
            if (offMs > Date.now() + 5000) {
              events.push({ kind: 'dnd_off', atMs: offMs, title: `${p.name} Quiet Mode Off`, body: '' });
            }
          }
        }
      }
    }

    events.sort((a, b) => a.atMs - b.atMs);
    try {
      return window.MizanAndroid.schedulePrayerAlarms(JSON.stringify(events));
    } catch (_) {
      return 0;
    }
  }

  async function sendDesktopNotification(title, body, subtitle) {
    const cleanTitle = String(title || 'Mīzān Ṣalāh Reminder');
    const cleanBody = String(body || '');
    const cleanSub = String(subtitle || '');
    const isPcLocal = Boolean(window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal);
    let sentNative = false;
    if (isPcLocal) {
      try {
        const res = await fetch('/api/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: cleanTitle, body: cleanBody, subtitle: cleanSub }),
        });
        if (res && res.ok) {
          const data = await res.json().catch(() => null);
          sentNative = Boolean(data && data.ok);
        }
      } catch (_) {}
    }
    // Use native PC /api/notify primarily on local server to avoid duplicate alerts; fall back to Web Notification API otherwise!
    if (!sentNative && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(cleanTitle, {
          body: cleanSub ? `${cleanSub} — ${cleanBody}` : cleanBody,
          icon: 'icon.svg',
          silent: false,
        });
        return true;
      } catch (_) {}
    }
    return sentNative;
  }

  function getPcNotifiedSet(todayStr) {
    try {
      const raw = localStorage.getItem('mizan_pc_notified_day');
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (parsed && parsed.day === todayStr && Array.isArray(parsed.keys)) {
        return new Set(parsed.keys);
      }
    } catch (_) {}
    return new Set();
  }

  function markPcNotified(todayStr, key) {
    const set = getPcNotifiedSet(todayStr);
    set.add(key);
    try {
      localStorage.setItem('mizan_pc_notified_day', JSON.stringify({ day: todayStr, keys: Array.from(set) }));
    } catch (_) {}
  }

  async function refreshBackupStatus(shouldRender) {
    try {
      if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
        const res = await fetch('/api/backups/status', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            ctx.backupStatus = data;
            if (shouldRender && ctx.tab === 'settings') render();
            return data;
          }
        }
      } else if (window.MizanAndroid && typeof window.MizanAndroid.listBackupSnapshots === 'function') {
        const list = JSON.parse(window.MizanAndroid.listBackupSnapshots() || '[]');
        ctx.backupStatus = {
          ok: true,
          config: window.MizanStore.getSettings().backupConfig || {},
          detectedClouds: [],
          backups: Array.isArray(list) ? list : [],
        };
        if (shouldRender && ctx.tab === 'settings') render();
        return ctx.backupStatus;
      }
    } catch (_) {}
    return ctx.backupStatus;
  }

  async function syncBackupConfig(patch) {
    const S = window.MizanStore;
    const cur = Object.assign({}, S.getSettings().backupConfig || {}, patch);
    S.updateSettings({ backupConfig: cur });
    if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
      try {
        const res = await fetch('/api/backups/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cur),
        });
        if (res.ok) {
          const data = await res.json();
          if (ctx.backupStatus && data.config) ctx.backupStatus.config = data.config;
        }
      } catch (_) {}
    }
    return cur;
  }

  function buildLightweightBackupPayload(label) {
    const S = window.MizanStore;
    const recs = S.getAllRecords();
    return JSON.stringify({
      app: 'Mizan',
      version: '2.1',
      kind: label || 'manual',
      exportedAt: Date.now(),
      recordCount: recs.length,
      records: recs,
    });
  }

  function makeBackupFilename(label) {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
    return `mizan-backup-${stamp}-${label || 'manual'}.json`;
  }

  async function runBackupSnapshotNow(label) {
    const S = window.MizanStore;
    if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
      const res = await fetch('/api/backups/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: S.getAllRecords(), label: label || 'manual' }),
      });
      const data = await res.json();
      if (data && data.ok) {
        await refreshBackupStatus(false);
        return data;
      }
      return { ok: false, error: (data && data.error) || 'Backup failed' };
    }
    if (window.MizanAndroid && typeof window.MizanAndroid.saveBackupFile === 'function') {
      const fname = makeBackupFilename(label);
      const payload = buildLightweightBackupPayload(label);
      const saved = window.MizanAndroid.saveBackupFile(fname, payload);
      const bk = Object.assign({}, S.getSettings().backupConfig || {}, { lastAutoBackupAt: Date.now() });
      S.updateSettings({ backupConfig: bk });
      if (bk.autoPruneOlderThanWeek && typeof window.MizanAndroid.pruneOldBackups === 'function') {
        window.MizanAndroid.pruneOldBackups(7);
      }
      await refreshBackupStatus(false);
      return { ok: Boolean(saved), filename: fname, sizeKB: Math.round((payload.length / 1024) * 10) / 10, cloudSaved: false };
    }
    // Plain browser fallback: download file
    const fname = makeBackupFilename(label);
    const payload = buildLightweightBackupPayload(label);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, filename: fname, sizeKB: Math.round((payload.length / 1024) * 10) / 10, cloudSaved: false };
  }

  function updateSyncPills(syncState) {
    const labelMap = {
      synced: syncState.isPcLocal ? 'PC Saved' : 'Synced',
      syncing: 'Syncing…',
      offline: 'Offline',
      unpaired: 'Pair PC',
      error: 'Sync Error',
    };
    const text = labelMap[syncState.status] || 'Offline';
    for (const id of ['sidebarSyncPill', 'mobileSyncPill']) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.setAttribute('data-status', syncState.status);
      const lbl = el.querySelector('.sync-label');
      if (lbl) lbl.textContent = text;
    }
  }

  function renderIcons() {
    const A = window.MizanArt;
    document.querySelectorAll('[data-icon]').forEach(el => {
      const key = el.getAttribute('data-icon');
      if (A.ICONS[key]) el.innerHTML = A.ICONS[key];
    });
  }

  const BUILTIN_TAB_META = {
    today: { name: 'Today', mobileName: 'Today', icon: 'today' },
    display: { name: 'Prayer Display', mobileName: 'Display', icon: 'display' },
    calendar: { name: 'Hilāl & Qiblah', mobileName: 'Hilāl', icon: 'hilal' },
    habits: { name: 'Habits', mobileName: 'Habits', icon: 'habits' },
    deeds: { name: 'Deeds & Stakes', mobileName: 'Deeds', icon: 'deeds' },
    reflect: { name: 'Reflect', mobileName: 'Reflect', icon: 'reflect' },
    progress: { name: 'Progress', mobileName: 'Stats', icon: 'progress' },
  };

  function getFirstVisibleTab() {
    const S = window.MizanStore;
    const settings = S.getSettings();
    if (settings.simpleMode) return 'today';
    const vt = Object.assign({ today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true }, settings.visibleTabs || {});
    const order = S.getTabOrder ? S.getTabOrder() : ['today', 'display', 'calendar', 'habits', 'deeds', 'reflect', 'progress'];
    for (const tid of order) {
      if (vt[tid] !== false) return tid;
    }
    const cTabs = S.getCustomTabs ? S.getCustomTabs() : [];
    if (cTabs.length) return `custom:${cTabs[0].id}`;
    return 'settings';
  }

  function getTabDisplayName(tabId) {
    if (BUILTIN_TAB_META[tabId]) {
      const def = BUILTIN_TAB_META[tabId];
      const meta = window.MizanStore.getTabMeta
        ? window.MizanStore.getTabMeta(tabId, def.name, def.icon)
        : { name: def.name };
      return meta.name || def.name;
    }
    if (tabId === 'settings') return 'Settings';
    if (tabId && tabId.startsWith('custom:')) {
      const ct = window.MizanStore.getCustomTabById(tabId);
      return ct ? ct.name : 'Custom Tab';
    }
    return tabId || 'Today';
  }

  function captureNavSnapshot() {
    return {
      tab: ctx.tab,
      scrollY: window.scrollY || 0,
      selectedDate: ctx.selectedDate,
      settingsCat: ctx.settingsCat,
      calSub: ctx.calSub,
      habitSubTab: ctx.habitSubTab,
      habitCategory: ctx.habitCategory,
      deedCategory: ctx.deedCategory,
      progressDays: ctx.progressDays,
      ddStatsFocus: ctx.ddStatsFocus,
      mosaicPickedDate: ctx.mosaicPickedDate,
    };
  }

  function applyNavSnapshot(rawEntry) {
    const snap = (typeof rawEntry === 'string') ? { tab: rawEntry, scrollY: 0 } : (rawEntry || { tab: 'today', scrollY: 0 });
    ctx.customTabEditOpen = false;
    ctx.capturingKeybind = null;
    ctx.capturingPreview = '';
    ctx.tab = snap.tab || 'today';
    if (snap.selectedDate !== undefined) ctx.selectedDate = snap.selectedDate;
    if (snap.settingsCat !== undefined) ctx.settingsCat = snap.settingsCat;
    if (snap.calSub !== undefined) ctx.calSub = snap.calSub;
    if (snap.habitSubTab !== undefined) ctx.habitSubTab = snap.habitSubTab;
    if (snap.habitCategory !== undefined) ctx.habitCategory = snap.habitCategory;
    if (snap.deedCategory !== undefined) ctx.deedCategory = snap.deedCategory;
    if (snap.progressDays !== undefined) ctx.progressDays = snap.progressDays;
    ctx.ddStatsFocus = snap.ddStatsFocus !== undefined ? snap.ddStatsFocus : '';
    if (snap.mosaicPickedDate !== undefined) ctx.mosaicPickedDate = snap.mosaicPickedDate;
    return snap;
  }

  function navigateTab(nextTab, opts) {
    if (!nextTab) return;
    const o = opts || {};
    if (nextTab === ctx.tab) {
      if (ctx.tab === 'progress' && ctx.ddStatsFocus) {
        ctx.ddStatsFocus = '';
        render();
      }
      return;
    }
    if (!o.skipHistory && ctx.tab) {
      ctx.navBack.push(captureNavSnapshot());
      if (ctx.navBack.length > 40) ctx.navBack.shift();
      ctx.navForward = [];
    }
    ctx.customTabEditOpen = false;
    ctx.ddStatsFocus = '';
    ctx.capturingKeybind = null;
    ctx.capturingPreview = '';
    ctx.tab = nextTab;
    if (ctx.tab === 'settings') refreshBackupStatus(true);
    render();
    scrollToInstant(0);
  }

  function goBackTab() {
    if (!ctx.navBack.length) {
      showToast('No previous page in history');
      return false;
    }
    const prevEntry = ctx.navBack.pop();
    if (ctx.tab) {
      ctx.navForward.push(captureNavSnapshot());
      if (ctx.navForward.length > 40) ctx.navForward.shift();
    }
    const target = applyNavSnapshot(prevEntry);
    if (ctx.tab === 'settings') refreshBackupStatus(true);
    window.MizanArt.playSound('bead');
    render();
    const targetY = Math.max(0, Number(target.scrollY) || 0);
    scrollToInstant(targetY);
    requestAnimationFrame(() => scrollToInstant(targetY));
    showToast(`← ${getTabDisplayName(ctx.tab)}`);
    return true;
  }

  function goForwardTab() {
    if (!ctx.navForward.length) {
      showToast('No forward page in history');
      return false;
    }
    const nextEntry = ctx.navForward.pop();
    if (ctx.tab) {
      ctx.navBack.push(captureNavSnapshot());
      if (ctx.navBack.length > 40) ctx.navBack.shift();
    }
    const target = applyNavSnapshot(nextEntry);
    if (ctx.tab === 'settings') refreshBackupStatus(true);
    window.MizanArt.playSound('bead');
    render();
    const targetY = Math.max(0, Number(target.scrollY) || 0);
    scrollToInstant(targetY);
    requestAnimationFrame(() => scrollToInstant(targetY));
    showToast(`${getTabDisplayName(ctx.tab)} →`);
    return true;
  }

  function renderDynamicNav(force) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const settings = S.getSettings();
    const isSimple = Boolean(settings.simpleMode);
    const vt = Object.assign({ today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true }, settings.visibleTabs || {});
    const tabs = isSimple ? [] : S.getCustomTabs();

    // Respect visibleTabs (all 7 built-in tabs including Today!) & Simple Mode across Desktop sidebar and Mobile nav
    const simpleAllowed = new Set(['today', 'progress', 'settings']);
    const tabOrder = S.getTabOrder ? S.getTabOrder() : ['today', 'display', 'calendar', 'habits', 'deeds', 'reflect', 'progress'];

    // Fast signature check: skip rebuilding/re-inserting nav DOM when nothing in nav changed!
    const navSig = JSON.stringify([
      isSimple ? 1 : 0,
      tabOrder,
      vt,
      settings.tabMeta || null,
      tabs.map(t => [t.id, t.name, t.icon, t.customSymbol, t.customImage ? 1 : 0, t.color]),
    ]);
    if (!force && navSig === lastNavSig) return;
    lastNavSig = navSig;

    // Apply user's safe tab order cleanly to Desktop #sideNav (before #customSideNavHost) & Mobile #bottomNav
    const sideNavEl = document.getElementById('sideNav');
    const customHostEl = document.getElementById('customSideNavHost');
    if (sideNavEl && customHostEl) {
      for (const tid of tabOrder) {
        const btn = sideNavEl.querySelector(`:scope > .nav-item[data-tab="${tid}"]`);
        if (btn) sideNavEl.insertBefore(btn, customHostEl);
      }
    }
    const bottomNavEl = document.getElementById('bottomNav');
    if (bottomNavEl) {
      const simpleSettingsBtn = bottomNavEl.querySelector('.bnav-simple-only');
      for (const tid of tabOrder) {
        const btn = bottomNavEl.querySelector(`:scope > .bnav-item[data-tab="${tid}"]:not(.bnav-simple-only)`);
        if (btn) {
          if (simpleSettingsBtn) bottomNavEl.insertBefore(btn, simpleSettingsBtn);
          else bottomNavEl.appendChild(btn);
        }
      }
    }

    // Apply visibility AND custom Tab Meta (Name + Icon) to Desktop #sideNav, Mobile #bottomNav & mobile header actions
    document.querySelectorAll('#sideNav .nav-item[data-tab], #bottomNav .bnav-item[data-tab], .mobile-actions [data-tab]').forEach(el => {
      const tid = el.getAttribute('data-tab');
      if (!tid || tid.startsWith('custom:')) return;
      if (el.classList.contains('bnav-simple-only')) {
        el.hidden = !isSimple;
        return;
      }
      if (isSimple) {
        el.hidden = !simpleAllowed.has(tid);
      } else if (tid === 'settings') {
        el.hidden = false;
      } else {
        el.hidden = vt[tid] === false;
      }

      const def = BUILTIN_TAB_META[tid];
      if (!def) return;
      const tMeta = S.getTabMeta ? S.getTabMeta(tid, def.name, def.icon) : { name: def.name, icon: def.icon, isCustomized: false };
      const icoSpan = el.querySelector(':scope > .nav-icon, :scope > [data-icon]');
      if (icoSpan) {
        icoSpan.innerHTML = A.renderItemIcon(tMeta);
      }
      const lblSpan = el.querySelector(':scope > span:not(.nav-icon):not(.bnav-pill):not([data-icon])');
      if (lblSpan) {
        if (el.classList.contains('bnav-item')) {
          lblSpan.textContent = tMeta.isCustomized ? tMeta.name : (def.mobileName || def.name);
        } else if (tid === 'progress' && isSimple && !tMeta.isCustomized) {
          lblSpan.textContent = 'Stats';
        } else {
          lblSpan.textContent = tMeta.name;
        }
      }
    });

    const addTabBtn = document.querySelector('#sideNav .nav-add-tab');
    if (addTabBtn) addTabBtn.hidden = isSimple;
    const sideSanctuary = document.querySelector('.sidebar-sanctuary');
    if (sideSanctuary) sideSanctuary.hidden = isSimple;

    const sideHost = document.getElementById('customSideNavHost');
    if (sideHost) {
      sideHost.innerHTML = tabs.length ? `
        <div class="side-nav-sep" aria-hidden="true"><span>My Tabs</span></div>
        ${tabs.map(ct => `
          <button class="nav-item custom-nav-item ${ctx.tab === 'custom:' + ct.id ? 'active' : ''}" data-tab="custom:${esc(ct.id)}" style="${ct.color ? `--item-color:${esc(ct.color)};` : ''}">
            <span class="nav-icon" style="${ct.color ? `color:${esc(ct.color)};` : ''}">${A.renderItemIcon(ct)}</span>
            <span class="nav-item-lbl">${esc(ct.name)}</span>
          </button>
        `).join('')}
      ` : '';
    }

    const mobBar = document.getElementById('mobileCustomTabsBar');
    if (mobBar) {
      if (tabs.length) {
        mobBar.hidden = false;
        document.documentElement.setAttribute('data-has-custom-tabs', 'true');
        mobBar.innerHTML = `
          ${tabs.map(ct => `
            <button class="mob-ctab-pill ${ctx.tab === 'custom:' + ct.id ? 'active' : ''}" data-tab="custom:${esc(ct.id)}" style="${ct.color ? `--item-color:${esc(ct.color)};` : ''}">
              <span class="mob-ctab-ico" style="${ct.color ? `color:${esc(ct.color)};` : ''}">${A.renderItemIcon(ct)}</span>
              <span>${esc(ct.name)}</span>
            </button>
          `).join('')}
          <button class="mob-ctab-pill is-add" data-action="open-custom-tab-modal" title="Create new custom tab">
            ${A.icon('plus', 'sm')}
          </button>
        `;
      } else {
        mobBar.hidden = true;
        mobBar.innerHTML = '';
        document.documentElement.removeAttribute('data-has-custom-tabs');
      }
    }
  }

  // Fine Details Studio → one generated <style> block holding only the user's overrides
  let lastFineCss = null;
  let viewGlidePx = 8;
  function buildFineTuneCss(ft) {
    const V = window.MizanViews;
    if (!V || !V.fineTuneItems) return '';
    const vals = ft || {};
    const rules = [];
    viewGlidePx = 8;
    for (const it of V.fineTuneItems()) {
      if (vals[it.id] === undefined) continue;
      const v = vals[it.id];
      if (it.type === 'toggle' && !v) continue;
      if (it.id === 'tabGlide') { viewGlidePx = Number(v); continue; }
      const num = it.type === 'range' ? Math.max(it.min, Math.min(it.max, Number(v))) : v;
      if (it.type === 'range' && !Number.isFinite(num)) continue;
      const [sel, decl] = it.rule(num);
      rules.push(`${sel.split(',').map(x => `html ${x.trim() === ':root' ? '' : x.trim()}`.trim()).join(', ')} { ${decl.split(';').filter(Boolean).map(d => d.includes('!important') ? d : `${d} !important`).join('; ')}; }`);
    }
    return rules.join('\n');
  }
  function applyFineTune(ft) {
    const css = buildFineTuneCss(ft);
    if (css === lastFineCss) return;
    lastFineCss = css;
    let el = document.getElementById('mizanFineTune');
    if (!el) {
      el = document.createElement('style');
      el.id = 'mizanFineTune';
      document.head.appendChild(el);
    }
    el.textContent = css;
    segLayoutGen++;
  }

  // Tab-change glide via the Web Animations API: restarts cleanly without the forced
  // reflow (void offsetWidth) the old class-toggle needed, so the new page lays out once.
  const ANIM_MULT = { snappy: 0.65, balanced: 1, lush: 1.45 };
  let viewEnterAnim = null;
  function playViewEnter(root) {
    if (viewEnterAnim) { try { viewEnterAnim.cancel(); } catch (_) {} viewEnterAnim = null; }
    const html = document.documentElement;
    if (html.getAttribute('data-motion') === 'reduced' || typeof root.animate !== 'function') return;
    const mult = ANIM_MULT[html.getAttribute('data-anim-speed')] || 1;
    viewEnterAnim = root.animate([
      { opacity: 0, transform: `translate3d(0, ${viewGlidePx}px, 0)` },
      { opacity: 1, transform: 'none' },
    ], { duration: Math.round(240 * mult), easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    viewEnterAnim.onfinish = viewEnterAnim.oncancel = () => { viewEnterAnim = null; };
  }

  function updateActiveNav() {
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === ctx.tab);
    });
  }

  function render() {
    applyTheme();
    const S = window.MizanStore;
    const settings = S.getSettings();
    if (settings.simpleMode && !['today', 'progress', 'settings'].includes(ctx.tab)) {
      ctx.tab = 'today';
    }
    if (ctx.tab && ctx.tab.startsWith('custom:') && !S.getCustomTabById(ctx.tab)) {
      ctx.tab = getFirstVisibleTab();
      ctx.customTabEditOpen = false;
    }
    if (!settings.simpleMode && BUILTIN_TAB_META[ctx.tab]) {
      const vt = Object.assign({ today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true }, settings.visibleTabs || {});
      if (vt[ctx.tab] === false) {
        ctx.tab = getFirstVisibleTab();
      }
    }
    renderDynamicNav();
    updateActiveNav();
    const root = document.getElementById('viewRoot');
    if (!root) return;
    const V = window.MizanViews;
    let html = '';
    if (ctx.tab === 'today') html = V.renderToday(ctx);
    else if (ctx.tab === 'display') html = V.renderDisplay(ctx);
    else if (ctx.tab === 'calendar') html = V.renderCalendar(ctx);
    else if (ctx.tab === 'habits') html = V.renderHabits(ctx);
    else if (ctx.tab === 'deeds') html = V.renderDeeds(ctx);
    else if (ctx.tab === 'reflect') html = V.renderReflect(ctx);
    else if (ctx.tab === 'progress') html = V.renderProgress(ctx);
    else if (ctx.tab === 'settings') html = V.renderSettings(ctx);
    else if (ctx.tab && ctx.tab.startsWith('custom:')) {
      html = V.renderCustomTab(ctx, S.getCustomTabById(ctx.tab));
    }

    // Only glide-animate on actual tab transitions; on same-tab updates, morph DOM IN PLACE
    // so scroll position, touch momentum, SVGs, <details>, inputs & sliders NEVER jump or freak out!
    const isFirstRender = lastRenderedTab === null;
    const tabChanged = !isFirstRender && lastRenderedTab !== ctx.tab;
    lastRenderedTab = ctx.tab;

    if (isFirstRender || tabChanged) {
      root.innerHTML = html;
      root.classList.remove('view-enter');
      if (tabChanged) playViewEnter(root);
    } else {
      root.classList.remove('view-enter');
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      morphChildren(root, tpl.content);
    }

    syncCompassLifecycle();
    bindViewSpecificHandlers();
    if (ctx.tab === 'display') {
      ctx.lastTvIqamahActive = Boolean(document.getElementById('tvIqamahHero'));
    }
    syncSegSliders(root);
    invalidateGlowCache();
  }

  // Resize uploaded custom icon cleanly to 64x64 PNG data URL (lightweight & Wi-Fi sync friendly!)
  function resizeIconFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 64;
          canvas.height = 64;
          const c = canvas.getContext('2d');
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          c.drawImage(img, sx, sy, minDim, minDim, 0, 0, 64, 64);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // =========================================================================
  // MODALS
  // =========================================================================
  function getModalIdentityKey(sheet) {
    if (!sheet) return '';
    const form = sheet.querySelector('form[id]');
    if (form && form.id) return `f:${form.id}`;
    const title = sheet.querySelector('.modal-title');
    return title ? `t:${title.textContent.trim().slice(0, 48)}` : '';
  }

  function openModal(html) {
    clearInterval(sakinaTimer);
    sakinaTimer = null;
    const backdrop = document.getElementById('modalBackdrop');
    const sheet = document.getElementById('modalSheet');
    const wasOpen = Boolean(ctx.modalOpen && !backdrop.hidden);
    const prevKey = wasOpen ? getModalIdentityKey(sheet) : '';
    const prevSheetScroll = wasOpen ? sheet.scrollTop : 0;
    const innerSelectors = ['.cat-mgr-list', '.cat-items-grid', '.icon-picker-grid', '.modal-body'];
    const savedInner = [];
    if (wasOpen) {
      for (const sel of innerSelectors) {
        sheet.querySelectorAll(sel).forEach((el, idx) => {
          if (el.scrollTop > 0) savedInner.push({ sel, idx, top: el.scrollTop });
        });
      }
    }
    sheet.innerHTML = html;
    backdrop.hidden = false;
    ctx.modalOpen = true;
    updateHistoryPill();
    const nextKey = getModalIdentityKey(sheet);
    const sameModal = wasOpen && (!prevKey || !nextKey || prevKey === nextKey);
    if (sameModal) {
      const restore = () => {
        if (!ctx.modalOpen) return;
        sheet.scrollTop = prevSheetScroll;
        for (const rec of savedInner) {
          const nodes = sheet.querySelectorAll(rec.sel);
          if (nodes[rec.idx]) nodes[rec.idx].scrollTop = rec.top;
        }
      };
      restore();
      requestAnimationFrame(restore);
    } else {
      sheet.scrollTop = 0;
    }
    syncSegSliders(sheet);
  }

  function closeModal() {
    clearInterval(sakinaTimer);
    sakinaTimer = null;
    const backdrop = document.getElementById('modalBackdrop');
    backdrop.hidden = true;
    ctx.modalOpen = false;
    updateHistoryPill();
  }

  // Floating Sticky Save Popup for Scrollable Edit Modals:
  // Appears smoothly whenever a change is made AND the bottom Save button requires scrolling!
  function attachStickyModalSave(opts) {
    const sheet = document.getElementById('modalSheet');
    if (!sheet) return;
    const oldBar = sheet.querySelector('#modalStickySave');
    if (oldBar) oldBar.remove();

    const form = opts && opts.formId ? document.getElementById(opts.formId) : sheet.querySelector('form');
    const triggerBtn = opts && opts.saveBtnId ? document.getElementById(opts.saveBtnId) : null;
    const bottomActions = sheet.querySelector('.modal-actions');
    const saveLabel = (opts && opts.label) || 'Save Changes';

    const bar = document.createElement('div');
    bar.id = 'modalStickySave';
    bar.className = 'modal-sticky-save';
    bar.innerHTML = `
      <div class="modal-sticky-info">
        <span class="modal-sticky-dot" aria-hidden="true"></span>
        <span>Unsaved changes</span>
      </div>
      <div class="modal-sticky-btns">
        <button type="button" class="btn ghost xs" data-action="close-modal">Cancel</button>
        <button type="button" class="btn primary sm" id="modalStickySaveBtn">${window.MizanArt.icon('check', 'sm')} ${window.MizanViews.esc(saveLabel)}</button>
      </div>
    `;
    sheet.appendChild(bar);

    let isDirty = Boolean(opts && opts.initiallyDirty);

    const syncVisibility = () => {
      if (!isDirty) {
        bar.classList.remove('is-visible');
        return;
      }
      const overflows = sheet.scrollHeight > sheet.clientHeight + 24;
      if (!overflows) {
        bar.classList.remove('is-visible');
        return;
      }
      let bottomVisible = false;
      if (bottomActions) {
        const sRect = sheet.getBoundingClientRect();
        const aRect = bottomActions.getBoundingClientRect();
        bottomVisible = aRect.top < sRect.bottom - 18;
      }
      bar.classList.toggle('is-visible', !bottomVisible);
    };

    const markDirty = () => {
      if (!isDirty) {
        isDirty = true;
      }
      syncVisibility();
    };

    if (form) {
      form.addEventListener('input', markDirty);
      form.addEventListener('change', markDirty);
    } else {
      sheet.addEventListener('input', markDirty);
      sheet.addEventListener('change', markDirty);
    }

    sheet.addEventListener('scroll', syncVisibility, { passive: true });
    requestAnimationFrame(syncVisibility);

    const saveBtn = bar.querySelector('#modalStickySaveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        if (form) {
          if (typeof form.requestSubmit === 'function') form.requestSubmit();
          else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        } else if (triggerBtn) {
          triggerBtn.click();
        }
      });
    }
    return { markDirty, syncVisibility };
  }

  function openSakinaModal() {
    const A = window.MizanArt;
    const SETS = [
      {
        id: 'classic',
        name: 'Tasbīḥ & Peace',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 4, ar: 'سُبْحَانَ اللَّهِ', en: 'SubḥānAllāh', sub: 'Glory be to Allāh — breathe in stillness' },
          { key: 'hold', label: 'Hold', secs: 4, ar: 'الْحَمْدُ لِلَّهِ', en: 'Alḥamdulillāh', sub: 'All praise belongs to Allāh — rest the heart' },
          { key: 'exhale', label: 'Exhale', secs: 6, ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'Astaghfirullāh', sub: 'Release every tension, urge, and worry' },
        ],
      },
      {
        id: 'relief',
        name: 'Anxiety & Relief',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 4, ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', en: 'ḤasbunAllāhu wa niʿmal-Wakīl', sub: 'Allāh is sufficient for us, the Best Disposer' },
          { key: 'hold', label: 'Hold', secs: 4, ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', en: 'Lā ḥawla wa lā quwwata illā billāh', sub: 'No strength or power except through Allāh' },
          { key: 'exhale', label: 'Exhale', secs: 6, ar: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', en: 'Alā bi-dhikri-llāhi taṭmaʾinnu-l-qulūb', sub: 'Verily in remembrance of Allāh do hearts find rest' },
        ],
      },
      {
        id: 'tawbah',
        name: 'Urge Rescue',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 4, ar: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', en: 'Aʿūdhu billāhi mina-sh-shayṭāni-r-rajīm', sub: 'Seek refuge in Allāh — step back calmly' },
          { key: 'hold', label: 'Hold', secs: 4, ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ', en: 'Yā Ḥayyu yā Qayyūm, bi-raḥmatika astaghīth', sub: 'O Ever-Living, in Your mercy I seek aid' },
          { key: 'exhale', label: 'Exhale', secs: 6, ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ', en: 'Astaghfirullāha-l-ʿAẓīm wa atūbu ilayh', sub: 'The urge passes like a cloud — stay grounded' },
        ],
      },
    ];

    let setIdx = 0;
    let pIdx = 0;
    let rem = SETS[0].phases[0].secs;
    let cycles = 0;
    let paused = false;
    const R = 104;
    const CIRC = 2 * Math.PI * R;

    const getPh = () => SETS[setIdx].phases[pIdx];

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">Sakīnah Breath &amp; Dhikr <span class="deed-ar" data-arabic style="margin-left:6px;color:var(--accent-text);">سَكِينَة</span></h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <div class="sakina-wrap">
        <div class="sakina-presets" id="sakinaPresetHost">
          ${SETS.map((st, idx) => `
            <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-sakina-set="${idx}">${st.name}</button>
          `).join('')}
        </div>

        <div class="sakina-stage" id="sakinaStage" data-phase="inhale">
          <svg class="sakina-progress-svg" viewBox="0 0 224 224" aria-hidden="true">
            <circle class="sakina-ring-track" cx="112" cy="112" r="${R}" />
            <circle class="sakina-ring-arc" id="sakinaArc" cx="112" cy="112" r="${R}" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="0" />
          </svg>
          <div class="sakina-halo"></div>
          <svg class="sakina-mandala" viewBox="0 0 120 120" aria-hidden="true">
            <g transform="translate(60 60)" fill="none" stroke="currentColor" stroke-width="1.35">
              <rect x="-34" y="-34" width="68" height="68" rx="8"/>
              <rect x="-34" y="-34" width="68" height="68" rx="8" transform="rotate(45)"/>
              <rect x="-25" y="-25" width="50" height="50" rx="6" opacity="0.65" transform="rotate(22.5)"/>
              <rect x="-25" y="-25" width="50" height="50" rx="6" opacity="0.65" transform="rotate(67.5)"/>
              <circle r="44" stroke-dasharray="2.5 4.5" opacity="0.5"/>
            </g>
          </svg>
          <div class="sakina-center-label">
            <span class="sakina-phase" id="sakinaPhase">${getPh().label}</span>
            <span class="sakina-sec" id="sakinaSec">${rem}</span>
          </div>
        </div>

        <div class="sakina-steps" id="sakinaSteps">
          <span class="sakina-step-pill active" data-step="0">Inhale · 4s</span>
          <span class="sakina-step-pill" data-step="1">Hold · 4s</span>
          <span class="sakina-step-pill" data-step="2">Exhale · 6s</span>
        </div>

        <div class="sakina-dhikr-card">
          <div class="sakina-dhikr-ar" id="sakinaAr" data-arabic style="margin-top:0;font-size:calc(28px * var(--text-scale, 1));">${getPh().ar}</div>
          <div class="sakina-dhikr-en" id="sakinaEn">${getPh().en}</div>
          <div class="sakina-dhikr-sub" id="sakinaSub">${getPh().sub}</div>
        </div>

        <div style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);" id="sakinaCycles">Calm cycles completed: 0</div>
        <div class="modal-actions" style="justify-content:center;margin-top:14px;">
          <button type="button" class="btn sm" id="sakinaPauseBtn">Pause</button>
          <button type="button" class="btn sm" data-action="close-modal">Close</button>
          <button type="button" class="btn primary sm" id="sakinaLogBtn">Finish &amp; Credit Dhikr</button>
        </div>
      </div>
    `);

    const applyPhase = () => {
      const ph = getPh();
      const st = document.getElementById('sakinaStage');
      if (!st) return;
      st.setAttribute('data-phase', ph.key);
      document.getElementById('sakinaPhase').textContent = paused ? 'Paused' : ph.label;
      document.getElementById('sakinaSec').textContent = String(rem);
      document.getElementById('sakinaAr').textContent = ph.ar;
      document.getElementById('sakinaEn').textContent = ph.en;
      document.getElementById('sakinaSub').textContent = ph.sub;
      document.getElementById('sakinaCycles').textContent = `Calm cycles completed: ${cycles}`;
      const arc = document.getElementById('sakinaArc');
      if (arc) {
        const progress = Math.max(0, Math.min(1, (ph.secs - rem + 1) / ph.secs));
        arc.setAttribute('stroke-dashoffset', (CIRC * (1 - progress)).toFixed(1));
      }
      document.querySelectorAll('#sakinaSteps .sakina-step-pill').forEach((el, idx) => {
        el.classList.toggle('active', idx === pIdx);
      });
    };

    applyPhase();

    document.querySelectorAll('[data-sakina-set]').forEach(btn => {
      btn.addEventListener('click', () => {
        setIdx = parseInt(btn.getAttribute('data-sakina-set'), 10) || 0;
        pIdx = 0;
        rem = getPh().secs;
        document.querySelectorAll('[data-sakina-set]').forEach((b, i) => b.classList.toggle('active', i === setIdx));
        A.playSound('bead');
        applyPhase();
      });
    });

    document.getElementById('sakinaPauseBtn').addEventListener('click', (e) => {
      paused = !paused;
      e.currentTarget.textContent = paused ? 'Resume' : 'Pause';
      applyPhase();
    });

    sakinaTimer = setInterval(() => {
      if (paused) return;
      rem--;
      if (rem <= 0) {
        pIdx = (pIdx + 1) % SETS[setIdx].phases.length;
        if (pIdx === 0) cycles++;
        rem = getPh().secs;
        A.playSound('bead');
        haptic('light');
      }
      applyPhase();
    }, 1000);

    document.getElementById('sakinaLogBtn').addEventListener('click', () => {
      const credit = Math.max(3, (cycles + 1) * 3);
      const S = window.MizanStore;
      const cur = S.getDeedLog(ctx.selectedDate, 'deed_istighfar');
      const next = ((cur && Number(cur.count)) || 0) + credit;
      S.setDeedLog(ctx.selectedDate, 'deed_istighfar', { count: next, done: next >= 100 });
      A.playSound('celebrate');
      haptic('done');
      closeModal();
      render();
      showToast(`Alḥamdulillāh · +${credit}× calm dhikr added to Today`);
    });
  }

  function openDeedAmountModal(deedId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const d = S.get(`deed_def:${deedId}`);
    if (!d) return;
    const cur = S.getDeedLog(ctx.selectedDate, deedId);
    const val = cur ? (Number(cur.count) || 0) : 0;
    const unitTxt = d.unit || '';

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title" style="display:flex;align-items:center;gap:9px;">
          <span style="color:var(--accent-bright);">${A.renderItemIcon(d)}</span>
          <span>${esc(d.title)}</span>
        </h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <form id="deedAmountForm">
        <div class="field">
          <label for="exactDeedQty">Total for ${esc(ctx.selectedDate)} (${esc(unitTxt || 'count')}) · Daily goal: ${d.target} ${esc(unitTxt)}</label>
          <input class="input tabular" id="exactDeedQty" type="number" step="any" min="0" value="${val}" style="font-size:calc(20px * var(--text-scale, 1));font-weight:700;text-align:center;" autofocus />
        </div>
        <div class="field">
          <label>Quick add to current (${val}):</label>
          <div class="chip-wrap">
            ${(d.quickSteps && d.quickSteps.length ? d.quickSteps : [1, 5, 10, 25]).map(st => `
              <button type="button" class="chip" data-add-exact="${st}">+${st} ${esc(unitTxt)}</button>
            `).join('')}
            <button type="button" class="chip" data-set-exact="${d.target}">Set Goal (${d.target})</button>
            <button type="button" class="chip" data-set-exact="0">Reset (0)</button>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn primary">Save Amount</button>
        </div>
      </form>
    `);

    const inp = document.getElementById('exactDeedQty');
    inp.select();
    document.querySelectorAll('[data-add-exact]').forEach(b => b.addEventListener('click', () => {
      const add = parseFloat(b.getAttribute('data-add-exact')) || 0;
      inp.value = String(Math.max(0, (parseFloat(inp.value) || 0) + add));
    }));
    document.querySelectorAll('[data-set-exact]').forEach(b => b.addEventListener('click', () => {
      inp.value = b.getAttribute('data-set-exact');
    }));

    document.getElementById('deedAmountForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const next = Math.max(0, parseFloat(inp.value) || 0);
      const target = Number(d.target) || 1;
      const done = next >= target;
      S.setDeedLog(ctx.selectedDate, deedId, { count: next, done });
      const stakeRes = S.syncDeedStakeOutcome(ctx.selectedDate, d, done);
      A.playSound(done ? 'check' : 'bead');
      haptic('done');
      closeModal();
      render();
      showToast(stakeRes && stakeRes.pts ? `${d.title}: ${next} ${unitTxt} (+${stakeRes.pts} pts!)` : `${d.title}: ${next} ${unitTxt}`);
    });
  }

  function openFardModal(prayerId, targetDateOverride) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const p = I.FARD_PRAYERS.find(x => x.id === prayerId);
    if (!p) return;
    const targetDate = targetDateOverride || ctx.selectedDate;
    const isFri = I.parseDateStr(targetDate).getDay() === 5;
    const name = (isFri && p.fridayName) ? p.fridayName : p.name;
    const existing = S.getFard(targetDate, prayerId) || { status: 'ontime', reason: '', note: '' };
    let chosenStatus = existing.status || 'ontime';
    let chosenReason = existing.reason || '';
    let draftNote = existing.note || '';
    let modalDirty = false;
    const quickChips = [
      'Miswāk & Wuḍūʾ',
      'Answer Adhān',
      'Duʿāʾ between Adhān & Iqāmah',
      'Āyat al-Kursī',
      '33× Tasbīḥ',
    ];

    const draw = () => {
      const showReasons = chosenStatus === 'late' || chosenStatus === 'missed';
      const pSubs = S.getPrayerSubtasks ? S.getPrayerSubtasks(prayerId) : [];
      const doneCnt = pSubs.filter(sub => S.isPrayerSubtaskDone(targetDate, prayerId, sub.id)).length;
      const existingTitles = new Set(pSubs.map(sub => String(sub.title || '').trim().toLowerCase()));

      openModal(`
        <div class="modal-head">
          <h2 class="modal-title" style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--accent-bright);">${A.icon(isFri && p.id === 'dhuhr' ? 'prayer_jumuah' : 'prayer_' + p.id)}</span>
            <span>${esc(name)} · <span style="color:var(--text-3);font-weight:400;font-family:var(--font-sans);font-size:calc(13px * var(--text-scale, 1));">${esc(targetDate)}</span></span>
          </h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <div class="status-grid">
          ${I.PRAYER_STATUSES.map(st => `
            <button type="button" class="status-opt is-${st.id} ${chosenStatus === st.id ? 'active' : ''}" data-pick-status="${st.id}">
              <div class="status-opt-head">
                <span class="status-opt-ico">${A.icon(st.icon || 'check', 'sm')}</span>
                <strong>${esc(st.label)}</strong>
              </div>
              <span>${esc(st.desc)}</span>
            </button>
          `).join('')}
        </div>
        ${showReasons ? `
          <div class="field">
            <label>Gentle accountability — What got in the way? (optional)</label>
            <div class="chip-wrap">
              ${I.MISSED_REASONS.map(r => `
                <button type="button" class="chip ${chosenReason === r ? 'active' : ''}" data-pick-reason="${esc(r)}">${esc(r)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        <div class="modal-section-card" style="margin-bottom:14px;">
          <div class="modal-sec-head">
            <span class="modal-sec-kicker">Daily Prayer Checklist · Resets Daily</span>
            <span class="count-pill tabular">${doneCnt}/${pSubs.length}</span>
          </div>
          ${pSubs.length ? `
            <div class="subtask-list is-prayer-subs" style="margin-bottom:10px;">
              ${pSubs.map(sub => {
                const subDone = S.isPrayerSubtaskDone(targetDate, prayerId, sub.id);
                return `
                  <div class="subtask-row ${subDone ? 'is-done' : ''}">
                    <button type="button" class="subtask-check-trigger" data-fard-sub-toggle="${esc(sub.id)}">
                      <span class="subtask-box ${subDone ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                      <span class="subtask-txt">${esc(sub.title)}</span>
                    </button>
                    <button type="button" class="icon-btn subtask-del-btn" data-fard-sub-del="${esc(sub.id)}" title="Remove step">${A.icon('close', 'sm')}</button>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<div style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);margin-bottom:9px;">Add Sunnah habits before or after ${esc(name)} — checkmarks reset cleanly each day.</div>`}
          <div class="modal-subtask-add" style="margin-bottom:8px;">
            <input class="input" id="fardModalSubInput" type="text" maxlength="100" placeholder="Add checklist step for ${esc(name)}…" autocomplete="off" />
            <button type="button" class="btn soft sm" id="fardModalAddSubBtn">${A.icon('plus', 'sm')} Add</button>
          </div>
          <div class="chip-wrap" style="margin:0;">
            ${quickChips.map(ch => {
              const has = existingTitles.has(ch.toLowerCase());
              return `<button type="button" class="chip ${has ? 'active' : ''}" data-fard-sub-chip="${esc(ch)}" ${has ? 'disabled style="opacity:0.52;"' : ''}>${has ? '✓ ' : '+ '}${esc(ch)}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="field">
          <label for="fardNoteInput">Reflection / Note (optional)</label>
          <input class="input" id="fardNoteInput" type="text" value="${esc(draftNote)}" placeholder="e.g. Prayed at masjid, felt peaceful khushūʿ…" />
        </div>
        <div class="modal-actions">
          ${S.getFard(targetDate, prayerId) ? `<button type="button" class="btn ghost danger" id="clearFardBtn">Clear</button>` : ''}
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn primary" id="saveFardBtn">Save</button>
        </div>
      `);

      const captureDraft = () => {
        const noteEl = document.getElementById('fardNoteInput');
        if (noteEl) draftNote = noteEl.value;
      };

      const sheet = document.getElementById('modalSheet');
      sheet.querySelectorAll('[data-pick-status]').forEach(btn => {
        btn.addEventListener('click', () => {
          captureDraft();
          chosenStatus = btn.getAttribute('data-pick-status');
          if (chosenStatus !== 'late' && chosenStatus !== 'missed') chosenReason = '';
          modalDirty = true;
          draw();
        });
      });
      sheet.querySelectorAll('[data-pick-reason]').forEach(btn => {
        btn.addEventListener('click', () => {
          captureDraft();
          const r = btn.getAttribute('data-pick-reason');
          chosenReason = chosenReason === r ? '' : r;
          modalDirty = true;
          draw();
        });
      });
      sheet.querySelectorAll('[data-fard-sub-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
          captureDraft();
          const sid = btn.getAttribute('data-fard-sub-toggle');
          const done = S.togglePrayerSubtask(targetDate, prayerId, sid);
          A.playSound(done ? 'check' : 'bead');
          haptic('light');
          render();
          draw();
        });
      });
      sheet.querySelectorAll('[data-fard-sub-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          captureDraft();
          const sid = btn.getAttribute('data-fard-sub-del');
          S.removePrayerSubtask(prayerId, sid);
          A.playSound('bead');
          render();
          draw();
        });
      });
      const addFardModalSub = (rawTitle) => {
        const clean = String(rawTitle || '').trim();
        if (!clean) return;
        captureDraft();
        S.addPrayerSubtask(prayerId, clean);
        A.playSound('bead');
        haptic('light');
        render();
        draw();
      };
      const addSubBtn = document.getElementById('fardModalAddSubBtn');
      const addSubInp = document.getElementById('fardModalSubInput');
      if (addSubBtn && addSubInp) {
        addSubBtn.addEventListener('click', () => addFardModalSub(addSubInp.value));
        addSubInp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            addFardModalSub(addSubInp.value);
          }
        });
      }
      sheet.querySelectorAll('[data-fard-sub-chip]').forEach(btn => {
        btn.addEventListener('click', () => {
          addFardModalSub(btn.getAttribute('data-fard-sub-chip'));
        });
      });

      const clearBtn = document.getElementById('clearFardBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          S.setFard(targetDate, prayerId, null);
          closeModal();
          render();
          showToast(`${name} cleared`);
        });
      }
      document.getElementById('saveFardBtn').addEventListener('click', () => {
        const note = (document.getElementById('fardNoteInput').value || '').trim();
        S.setFard(targetDate, prayerId, { status: chosenStatus, reason: chosenReason, note });
        A.playSound(chosenStatus === 'jamaah' || chosenStatus === 'ontime' ? 'check' : 'bead');
        haptic('done');
        closeModal();
        render();
        showToast(`${name} marked ${I.PRAYER_STATUSES.find(x => x.id === chosenStatus).label}`);
      });
      attachStickyModalSave({ saveBtnId: 'saveFardBtn', label: 'Save Prayer', initiallyDirty: modalDirty });
    };
    draw();
  }

  function openMetaCustomizeModal(kind, id, defName, defIcon) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const isTab = kind === 'tab';
    const cur = isTab
      ? S.getTabMeta(id, defName, defIcon)
      : S.getSectionMeta(id, defName, defIcon);
    let draftName = cur.name || defName || '';
    let chosenIcon = cur.icon || defIcon || 'sparkles';
    let customSymbol = cur.customSymbol || '';
    let customImage = cur.customImage || '';
    let iconDrawerOpen = true;
    let modalDirty = false;
    const maxLen = isTab ? 28 : 36;

    const draw = () => {
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${isTab ? 'Customize Tab Name &amp; Icon' : 'Customize Section Name &amp; Icon'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="metaCustomizeForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Display Label</span></div>
            <div class="field" style="margin-bottom:0;">
              <label for="metaCustNameInput">${isTab ? 'Tab Name' : 'Section Heading'} (Default: ${esc(defName)})</label>
              <input class="input" id="metaCustNameInput" type="text" required maxlength="${maxLen}" value="${esc(draftName)}" placeholder="${esc(defName)}" />
            </div>
          </div>
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">02 · Icon, Symbol or Image</span></div>
            <div class="field" style="margin-bottom:0;">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, '', iconDrawerOpen)}
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn ghost" id="resetMetaCustomizeBtn">Reset to Default</button>
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">Save</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        const nameEl = document.getElementById('metaCustNameInput');
        if (nameEl) draftName = nameEl.value;
        const sym = document.getElementById('customSymInput');
        if (sym) customSymbol = sym.value.trim();
      };

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      bindIconPickerGroupFilter();
      document.querySelectorAll('[data-pick-icon]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        chosenIcon = btn.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));

      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      const resetBtn = document.getElementById('resetMetaCustomizeBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (isTab) S.setTabMeta(id, null);
          else S.setSectionMeta(id, null);
          A.playSound('bead');
          closeModal();
          render();
          showToast(`Restored default "${defName}"`);
        });
      }

      document.getElementById('metaCustomizeForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const cleanName = (draftName || '').trim().slice(0, maxLen) || defName;
        const payload = {
          name: cleanName,
          icon: chosenIcon,
          customSymbol,
          customImage,
        };
        if (isTab) S.setTabMeta(id, payload);
        else S.setSectionMeta(id, payload);
        A.playSound('check');
        haptic('light');
        closeModal();
        render();
        showToast(isTab ? `Updated tab "${cleanName}"` : `Updated section "${cleanName}"`);
      });

      attachStickyModalSave({ formId: 'metaCustomizeForm', label: 'Save Changes', initiallyDirty: modalDirty });
    };
    draw();
  }

  function openDeedProgressModal(deedId) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const d = S.get(`deed_def:${deedId}`);
    if (!d) return;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const t7 = S.getDeedTotals(deedId, 7, todayStr);
    const t30 = S.getDeedTotals(deedId, 30, todayStr);
    const t365 = S.getDeedTotals(deedId, 365, todayStr);
    const life = S.getDeedTotals(deedId, null, todayStr);
    const unit = d.mode === 'counter' ? (d.unit || '') : 'days';
    const target = Math.max(1, Number(d.target) || 1);

    const gridCells = [];
    for (let i = 29; i >= 0; i--) {
      const ds = I.addDays(todayStr, -i);
      const log = S.getDeedLog(ds, deedId);
      const val = log ? (d.mode === 'counter' ? (Number(log.count) || 0) : (log.done ? 1 : 0)) : 0;
      const isDone = d.mode === 'counter' ? val >= target : Boolean(log && log.done);
      const cls = isDone ? 'is-done' : val > 0 ? 'is-part' : '';
      const shortDay = I.parseDateStr(ds).getDate();
      gridCells.push(`
        <div class="inspect-cell ${cls}" title="${ds}: ${val} ${esc(unit)}">
          <span class="inspect-cell-d">${shortDay}</span>
          <span class="inspect-cell-v">${val > 0 ? (d.mode === 'counter' ? val : '✓') : '·'}</span>
        </div>
      `);
    }

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title" style="display:flex;align-items:center;gap:9px;">
          <span class="ledger-ico">${A.renderItemIcon(d)}</span>
          <span>${esc(d.title)} ${d.arabic ? `<span class="deed-ar" data-arabic style="font-size:calc(18px * var(--text-scale, 1));margin-left:5px;">${esc(d.arabic)}</span>` : ''}</span>
        </h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <div class="progress-kpi-grid" style="margin-bottom:14px;">
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Week (7d)</span>
          <strong class="tabular">${d.mode === 'counter' ? t7.total : t7.activeDays}</strong>
          <small>${esc(unit)}</small>
        </div>
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Month (30d)</span>
          <strong class="tabular">${d.mode === 'counter' ? t30.total : t30.activeDays}</strong>
          <small>${esc(unit)}</small>
        </div>
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Year / All-Time</span>
          <strong class="tabular">${d.mode === 'counter' ? t365.total : t365.activeDays}</strong>
          <small>All-time: ${d.mode === 'counter' ? life.total : life.activeDays} ${esc(unit)}</small>
        </div>
      </div>
      <div class="section-title" style="margin-bottom:8px;">Past 30 Days Daily Log</div>
      <div class="inspect-30-grid">${gridCells.join('')}</div>
      <div class="modal-actions">
        <button type="button" class="btn soft" id="inspectEditDeedBtn">Edit Deed</button>
        <button type="button" class="btn primary" data-action="close-modal">Done</button>
      </div>
    `);
    const editBtn = document.getElementById('inspectEditDeedBtn');
    if (editBtn) editBtn.addEventListener('click', () => openDeedModal(deedId));
  }

  function openHabitProgressModal(habitId) {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const V = window.MizanViews;
    const esc = V.esc;
    const h = S.get(`habit_def:${habitId}`);
    if (!h) return;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const isGood = h.kind === 'good';
    const isMasked = !isGood && Boolean(settings.privacyBlur || h.private) && !(ctx.revealedHabits && ctx.revealedHabits[h.id]);
    const blurCls = isMasked ? 'habit-blur' : '';

    const s7 = isGood ? V.computeGoodHabitPeriod(h, todayStr, 7) : V.computeBadHabitPeriod(h, todayStr, 7);
    const s30 = isGood ? V.computeGoodHabitPeriod(h, todayStr, 30) : V.computeBadHabitPeriod(h, todayStr, 30);
    const s365 = isGood ? V.computeGoodHabitPeriod(h, todayStr, 365) : V.computeBadHabitPeriod(h, todayStr, 365);

    const gridCells = [];
    const created = h.createdDate || todayStr;
    for (let i = 29; i >= 0; i--) {
      const ds = I.addDays(todayStr, -i);
      const log = S.getHabitLog(ds, habitId) || {};
      const shortDay = I.parseDateStr(ds).getDate();
      if (isGood) {
        const done = Boolean(log.done);
        gridCells.push(`
          <div class="inspect-cell ${done ? 'is-done' : ''}" title="${ds}: ${done ? 'Completed' : 'Not logged'}">
            <span class="inspect-cell-d">${shortDay}</span>
            <span class="inspect-cell-v">${done ? '✓' : '·'}</span>
          </div>
        `);
      } else {
        const slips = Array.isArray(log.slips) ? log.slips.length : 0;
        const urges = Number(log.urgesResisted) || 0;
        const cls = slips > 0 ? 'is-slip' : ds >= created ? 'is-done' : '';
        gridCells.push(`
          <div class="inspect-cell ${cls}" title="${ds}: ${slips ? slips + ' slip' : 'Clean'}${urges ? ', ' + urges + ' urges resisted' : ''}">
            <span class="inspect-cell-d">${shortDay}</span>
            <span class="inspect-cell-v">${slips > 0 ? '!' : urges > 0 ? '+' + urges : ds >= created ? '✓' : '·'}</span>
          </div>
        `);
      }
    }

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title" style="display:flex;align-items:center;gap:9px;">
          <span class="ledger-ico">${A.renderItemIcon(h)}</span>
          <span class="${blurCls}">${esc(h.title)}</span>
        </h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <div class="progress-kpi-grid ${blurCls}" style="margin-bottom:14px;">
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Week (7d)</span>
          <strong class="tabular">${isGood ? s7.rate + '%' : s7.cleanRate + '%'}</strong>
          <small>${isGood ? `${s7.doneCount}/${s7.span} days` : `${s7.urges} urges resisted`}</small>
        </div>
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Month (30d)</span>
          <strong class="tabular">${isGood ? s30.rate + '%' : s30.cleanRate + '%'}</strong>
          <small>${isGood ? `${s30.streak}d streak` : `${s30.cleanStreak}d clean streak`}</small>
        </div>
        <div class="progress-kpi">
          <span class="progress-kpi-lbl">Past Year (365d)</span>
          <strong class="tabular">${isGood ? s365.rate + '%' : s365.cleanRate + '%'}</strong>
          <small>${isGood ? `${s365.doneCount} total days` : `${s365.urges} urges · ${s365.slipDays} slip d`}</small>
        </div>
      </div>
      <div class="section-title" style="margin-bottom:8px;">Past 30 Days Record</div>
      <div class="inspect-30-grid ${blurCls}">${gridCells.join('')}</div>
      <div class="modal-actions">
        <button type="button" class="btn soft" id="inspectEditHabitBtn">Edit Habit</button>
        <button type="button" class="btn primary" data-action="close-modal">Done</button>
      </div>
    `);
    const editBtn = document.getElementById('inspectEditHabitBtn');
    if (editBtn) editBtn.addEventListener('click', () => openHabitModal(habitId));
  }

  function openTaskModal(taskId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const existing = taskId ? S.get(`task:${taskId}`) : null;
    const t = existing ? Object.assign({}, existing, {
      subtasks: Array.isArray(existing.subtasks) ? existing.subtasks.map(s => Object.assign({}, s)) : [],
    }) : {
      id: S.uid('t'),
      title: '',
      date: ctx.selectedDate,
      time: '',
      category: 'Personal',
      recurrence: 'none',
      icon: 'deed_focus',
      customSymbol: '',
      customImage: '',
      color: '',
      subtasks: [],
      done: false,
    };
    let chosenIcon = t.icon || 'deed_focus';
    let customSymbol = t.customSymbol || '';
    let customImage = t.customImage || '';
    let chosenColor = t.color || '';
    let subtasks = Array.isArray(t.subtasks) ? t.subtasks.map(s => Object.assign({}, s)) : [];
    let iconDrawerOpen = false;
    let modalDirty = false;

    const draw = () => {
      const catColor = S.getCategoryColor(t.category || 'Personal');
      const effectiveColor = chosenColor || catColor;
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${existing ? 'Edit Task' : 'New Task / Schedule Item'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="taskModalForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Task &amp; Schedule</span></div>
            <div class="field">
              <label for="tmTitle">Title</label>
              <input class="input" id="tmTitle" required value="${esc(t.title)}" placeholder="e.g. Finish assignment, call parents, groceries…" />
            </div>
            <div class="field-row">
              <div class="field">
                <label for="tmDate">Date</label>
                <input class="input" id="tmDate" type="date" value="${esc(t.date)}" />
              </div>
              <div class="field">
                <label for="tmTime">Time (optional)</label>
                <input class="input" id="tmTime" type="time" value="${esc(t.time || '')}" />
              </div>
            </div>
            <div class="field-row" style="margin-bottom:0;">
              <div class="field" style="margin-bottom:0;">
                <label for="tmCat">Category</label>
                <select class="select" id="tmCat">
                  ${['Personal', 'Work / Study', 'Dīn', 'Health', 'Family', 'Errands', 'Finance'].map(c => `<option value="${c}" ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="tmRec">Repeat</label>
                <select class="select" id="tmRec">
                  <option value="none" ${t.recurrence === 'none' ? 'selected' : ''}>One-time</option>
                  <option value="daily" ${t.recurrence === 'daily' ? 'selected' : ''}>Every day</option>
                  <option value="weekdays" ${t.recurrence === 'weekdays' ? 'selected' : ''}>Weekdays (Mon–Fri)</option>
                  <option value="weekends" ${t.recurrence === 'weekends' ? 'selected' : ''}>Weekends (Sat–Sun)</option>
                </select>
              </div>
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">02 · Subtasks &amp; Steps</span>
              <span class="count-pill tabular">${subtasks.length}</span>
            </div>
            <div class="modal-subtask-list">
              ${subtasks.length ? subtasks.map((sub, sIdx) => `
                <div class="modal-subtask-row">
                  <button type="button" class="subtask-box ${sub.done ? 'checked' : ''}" data-modal-sub-toggle="${sIdx}" title="Toggle done">${A.icon('check', 'sm')}</button>
                  <input class="input modal-subtask-input ${sub.done ? 'is-done' : ''}" type="text" maxlength="120" value="${esc(sub.title)}" data-modal-sub-title="${sIdx}" placeholder="Subtask step…" />
                  <button type="button" class="icon-btn sm" data-modal-sub-move="${sIdx}" data-dir="-1" ${sIdx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-modal-sub-move="${sIdx}" data-dir="1" ${sIdx === subtasks.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-modal-sub-del="${sIdx}" title="Remove step">${A.icon('close', 'sm')}</button>
                </div>
              `).join('') : '<div style="font-size:calc(11.8px * var(--text-scale, 1));color:var(--text-3);margin-bottom:8px;">Break this task into smaller calm steps (optional).</div>'}
            </div>
            <div class="modal-subtask-add">
              <input class="input" id="modalNewSubInput" type="text" maxlength="120" placeholder="Add a subtask step…" />
              <button type="button" class="btn soft sm" id="modalAddSubBtn">${A.icon('plus', 'sm')} Add</button>
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">03 · Icon &amp; Color Accent</span></div>
            <div class="field">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, effectiveColor, iconDrawerOpen)}
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>Task Color (click selected color again to clear)</label>
              ${renderColorPickerHtml(chosenColor, catColor, 'Theme Accent')}
            </div>
          </div>

          <div class="modal-actions">
            ${existing ? `<button type="button" class="btn ghost danger" id="delTaskBtn">Delete</button>` : ''}
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">${existing ? 'Save Changes' : 'Add Task'}</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        t.title = document.getElementById('tmTitle').value;
        t.date = document.getElementById('tmDate').value || ctx.selectedDate;
        t.time = document.getElementById('tmTime').value || '';
        t.category = document.getElementById('tmCat').value;
        t.recurrence = document.getElementById('tmRec').value;
        const sym = document.getElementById('customSymInput');
        if (sym) customSymbol = sym.value.trim();
        document.querySelectorAll('[data-modal-sub-title]').forEach(inp => {
          const i = parseInt(inp.getAttribute('data-modal-sub-title'), 10);
          if (subtasks[i]) subtasks[i].title = inp.value;
        });
      };

      const addNewSubStep = () => {
        const inp = document.getElementById('modalNewSubInput');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        captureDraft();
        subtasks.push({ id: S.uid('sub'), title: txt.slice(0, 120), done: false });
        modalDirty = true;
        draw();
        const fresh = document.getElementById('modalNewSubInput');
        if (fresh) fresh.focus();
      };
      const addSubBtn = document.getElementById('modalAddSubBtn');
      const newSubInp = document.getElementById('modalNewSubInput');
      if (addSubBtn) addSubBtn.addEventListener('click', addNewSubStep);
      if (newSubInp) {
        newSubInp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            addNewSubStep();
          }
        });
      }
      document.querySelectorAll('[data-modal-sub-toggle]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-modal-sub-toggle'), 10);
        if (subtasks[i]) subtasks[i].done = !subtasks[i].done;
        modalDirty = true;
        draw();
      }));
      document.querySelectorAll('[data-modal-sub-move]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-modal-sub-move'), 10);
        const d = parseInt(b.getAttribute('data-dir'), 10) || 0;
        const j = i + d;
        if (j >= 0 && j < subtasks.length) {
          const [it] = subtasks.splice(i, 1);
          subtasks.splice(j, 0, it);
          modalDirty = true;
          draw();
        }
      }));
      document.querySelectorAll('[data-modal-sub-del]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-modal-sub-del'), 10);
        subtasks.splice(i, 1);
        modalDirty = true;
        draw();
      }));

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      bindIconPickerGroupFilter();
      document.querySelectorAll('[data-pick-color]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        const picked = btn.getAttribute('data-pick-color') || '';
        chosenColor = (picked && chosenColor.toLowerCase() === picked.toLowerCase()) ? '' : picked;
        modalDirty = true;
        draw();
      }));
      const cColInp = document.getElementById('modalCustomColorInput');
      if (cColInp) {
        cColInp.addEventListener('change', () => {
          captureDraft();
          chosenColor = cColInp.value || '';
          modalDirty = true;
          draw();
        });
      }
      document.querySelectorAll('[data-pick-icon]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        chosenIcon = btn.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));
      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      const delBtn = document.getElementById('delTaskBtn');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          S.remove(`task:${t.id}`);
          closeModal();
          render();
          showToast('Task removed');
        });
      }

      document.getElementById('taskModalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const title = (t.title || '').trim();
        if (!title) return;
        const cleanSubs = subtasks
          .map(s => ({ id: s.id || S.uid('sub'), title: String(s.title || '').trim().slice(0, 120), done: Boolean(s.done) }))
          .filter(s => s.title);
        S.put(`task:${t.id}`, 'task', {
          id: t.id,
          title,
          date: t.date || ctx.selectedDate,
          time: t.time || '',
          category: t.category || 'Personal',
          recurrence: t.recurrence || 'none',
          icon: chosenIcon,
          customSymbol,
          customImage,
          color: chosenColor,
          subtasks: cleanSubs,
          done: Boolean(t.done),
        }, false);
        A.playSound('check');
        haptic('light');
        closeModal();
        render();
        showToast(existing ? 'Task updated' : 'Task added');
      });

      attachStickyModalSave({ formId: 'taskModalForm', label: existing ? 'Save Task' : 'Add Task', initiallyDirty: modalDirty });
    };
    draw();
  }

  function openLunarShowcaseModal(initialHijriDay) {
    const A = window.MizanArt;
    const I = window.MizanIslamic;
    const S = window.MizanStore;
    const esc = window.MizanViews.esc;
    const settings = S.getSettings();
    const todayStr = I.getActiveTodayStr(settings);
    const todayHijri = I.getHijriDate(todayStr, settings.hijriOffset);
    let day = Math.max(1, Math.min(30, parseInt(initialHijriDay, 10) || todayHijri.day || 14));

    const milestones = [
      { d: 1, label: 'Hilāl (1)' },
      { d: 7, label: '1st Qtr (7)' },
      { d: 13, label: 'White Day (13)' },
      { d: 14, label: 'Full Badr (14)' },
      { d: 22, label: 'Last Qtr (22)' },
      { d: 29, label: 'Muḥāq (29)' },
    ];

    const renderBody = () => {
      const mi = A.getMoonInfo(day);
      const isTodayLunar = day === todayHijri.day;
      const stageEl = document.getElementById('lunarOrbHost');
      if (stageEl) {
        stageEl.innerHTML = A.renderLunarShowcaseSVG(day, 158);
        document.getElementById('lunarPhaseEn').textContent = mi.name;
        document.getElementById('lunarPhaseAr').textContent = mi.arabic;
        document.getElementById('lunarDayTag').textContent = `Hijri Day ${day} of 30${isTodayLunar ? ' · Tonight' : ''}`;
        document.getElementById('lunarIllumVal').textContent = `${mi.illum}%`;
        document.getElementById('lunarFullVal').textContent = mi.daysToFull === 0 ? 'Tonight!' : `${mi.daysToFull}d`;
        document.getElementById('lunarNewVal').textContent = `${mi.daysToNew}d`;
        const whiteBadge = document.getElementById('lunarWhiteBadge');
        if (whiteBadge) whiteBadge.style.display = mi.isWhiteDay ? 'inline-flex' : 'none';
        document.querySelectorAll('[data-lunar-jump]').forEach(b => {
          b.classList.toggle('active', parseInt(b.getAttribute('data-lunar-jump'), 10) === day);
        });
        const sl = document.getElementById('lunarDaySlider');
        if (sl && parseInt(sl.value, 10) !== day) sl.value = String(day);
        return;
      }

      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">Lunar Observatory <span class="deed-ar" data-arabic style="margin-left:6px;color:var(--accent-text);">مَنَازِلُ القَمَر</span></h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <div class="lunar-showcase-wrap">
          <div class="lunar-showcase-stage" id="lunarShowcaseStage">
            <div class="lunar-starfield" aria-hidden="true"></div>
            <div class="lunar-orb-host" id="lunarOrbHost">${A.renderLunarShowcaseSVG(day, 158)}</div>
            <div class="lunar-phase-meta">
              <div class="lunar-day-tag tabular" id="lunarDayTag">Hijri Day ${day} of 30${isTodayLunar ? ' · Tonight' : ''}</div>
              <div class="lunar-phase-name" id="lunarPhaseEn">${esc(mi.name)}</div>
              <div class="lunar-phase-ar" id="lunarPhaseAr" data-arabic>${esc(mi.arabic)}</div>
              <div class="badge fast" id="lunarWhiteBadge" style="margin-top:6px;display:${mi.isWhiteDay ? 'inline-flex' : 'none'};">✦ Ayyām al-Bīḍ · Sunnah White Fast Day</div>
            </div>
          </div>

          <div class="lunar-metrics-row tabular">
            <div class="lunar-metric">
              <span>Illumination</span>
              <strong id="lunarIllumVal">${mi.illum}%</strong>
            </div>
            <div class="lunar-metric">
              <span>To Full Badr</span>
              <strong id="lunarFullVal">${mi.daysToFull === 0 ? 'Tonight!' : `${mi.daysToFull}d`}</strong>
            </div>
            <div class="lunar-metric">
              <span>Next Hilāl</span>
              <strong id="lunarNewVal">${mi.daysToNew}d</strong>
            </div>
          </div>

          <div class="lunar-scrubber-box">
            <div class="lunar-scrubber-head">
              <button type="button" class="icon-btn bordered sm" id="lunarPrevDay" aria-label="Previous lunar day">${A.icon('chevLeft', 'sm')}</button>
              <span style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);font-weight:600;">Slide across the 30-day Islamic lunar month</span>
              <button type="button" class="icon-btn bordered sm" id="lunarNextDay" aria-label="Next lunar day">${A.icon('chevRight', 'sm')}</button>
            </div>
            <input type="range" class="lunar-scrubber" id="lunarDaySlider" min="1" max="30" step="1" value="${day}" />
            <div class="chip-wrap" style="justify-content:center;margin:10px 0 0;">
              ${milestones.map(m => `
                <button type="button" class="chip ${day === m.d ? 'active' : ''}" data-lunar-jump="${m.d}">${esc(m.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="modal-actions" style="justify-content:space-between;margin-top:14px;">
            <button type="button" class="btn soft sm" id="lunarResetTonight">Tonight (Day ${todayHijri.day})</button>
            <button type="button" class="btn primary sm" data-action="close-modal">Done</button>
          </div>
        </div>
      `);

      const slider = document.getElementById('lunarDaySlider');
      slider.addEventListener('input', () => {
        day = Math.max(1, Math.min(30, parseInt(slider.value, 10) || 1));
        renderBody();
      });
      document.getElementById('lunarPrevDay').addEventListener('click', () => {
        day = day <= 1 ? 30 : day - 1;
        A.playSound('bead');
        renderBody();
      });
      document.getElementById('lunarNextDay').addEventListener('click', () => {
        day = day >= 30 ? 1 : day + 1;
        A.playSound('bead');
        renderBody();
      });
      document.getElementById('lunarResetTonight').addEventListener('click', () => {
        day = todayHijri.day || 14;
        A.playSound('bead');
        renderBody();
      });
      document.querySelectorAll('[data-lunar-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          day = parseInt(btn.getAttribute('data-lunar-jump'), 10) || 14;
          A.playSound('bead');
          renderBody();
        });
      });
    };
    renderBody();
  }

  function renderIconStudioHtml(selectedId, customSymbol, customImage, accentHex, expanded) {
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const catalog = A.ITEM_ICON_CATALOG || A.DEED_ICON_CATALOG || [];
    const curDef = catalog.find(x => x.id === selectedId);
    const curLabel = customImage ? 'Custom Uploaded Image' : customSymbol ? `Custom Symbol (${customSymbol})` : (curDef ? curDef.label : 'Icon');
    const previewItem = { icon: selectedId, customSymbol, customImage };
    const tintStyle = accentHex
      ? `color:${esc(accentHex)};background:color-mix(in srgb, ${esc(accentHex)} 15%, transparent);border-color:color-mix(in srgb, ${esc(accentHex)} 42%, transparent);`
      : '';
    return `
      <div class="modal-icon-preview-bar">
        <div class="modal-icon-preview-left">
          <div class="modal-icon-preview-glyph" style="${tintStyle}">${A.renderItemIcon(previewItem, 'lg')}</div>
          <div style="min-width:0;">
            <div style="font-size:calc(12.6px * var(--text-scale, 1));font-weight:600;color:var(--text);">${esc(curLabel)}</div>
            <div style="font-size:calc(11px * var(--text-scale, 1));color:var(--text-3);">${catalog.length} handcrafted icons, emoji, or custom image</div>
          </div>
        </div>
        <button type="button" class="btn ${expanded ? 'primary' : 'soft'} xs" id="toggleIconStudioBtn">
          ${expanded ? 'Hide Library' : 'Choose Icon'}
        </button>
      </div>
      ${expanded ? `<div class="modal-icon-drawer">${renderIconPickerHtml(selectedId, customSymbol, customImage)}</div>` : ''}
    `;
  }

  function renderIconPickerHtml(selectedId, customSymbol, customImage) {
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const catalog = A.ITEM_ICON_CATALOG || A.DEED_ICON_CATALOG || [];
    const groups = ['All', 'Islamic', 'Heart', 'Health', 'Life & Rewards'];
    return `
      <div class="icon-studio-search-wrap">
        <input class="input sm-input icon-studio-search" id="iconStudioSearchInput" type="search" placeholder="Search ${catalog.length} icons… (quran, water, gym, moon, work)" autocomplete="off" />
        <span class="icon-search-cnt tabular" id="iconStudioSearchCnt">${catalog.length}</span>
      </div>
      <div class="icon-cat-tabs" id="iconCatTabs">
        ${groups.map((g, idx) => `
          <button type="button" class="chip ${idx === 0 ? 'active' : ''}" data-icon-group="${esc(g)}">${esc(g === 'All' ? `All (${catalog.length})` : g)}</button>
        `).join('')}
      </div>
      <div class="icon-picker-grid" id="iconPickerGrid">
        ${catalog.map(ic => `
          <button type="button" class="icon-pick-btn ${!customSymbol && !customImage && selectedId === ic.id ? 'active' : ''}" data-pick-icon="${ic.id}" data-group="${esc(ic.group || 'Islamic')}" data-ico-search="${esc((ic.label + ' ' + (ic.group || '') + ' ' + (ic.tags || '') + ' ' + ic.id).toLowerCase())}" title="${esc(ic.label)}">
            ${A.icon(ic.id)}
            <span>${esc(ic.label)}</span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap;">
        <input class="input" id="customSymInput" type="text" maxlength="4" value="${esc(customSymbol || '')}" placeholder="Or custom emoji / letter (e.g. 🕌 ق)" style="flex:1;min-width:150px;padding:7px 10px;font-size:calc(12.5px * var(--text-scale, 1));" />
        <label class="btn sm" style="cursor:pointer;flex-shrink:0;">
          ${A.icon('upload', 'sm')} ${customImage ? 'Change Image' : 'Upload Icon'}
          <input type="file" id="customImgInput" accept="image/*" hidden />
        </label>
        ${customImage ? `<button type="button" class="btn ghost xs danger" id="clearCustomImg">Clear</button>` : ''}
      </div>
    `;
  }

  function bindIconPickerGroupFilter() {
    const tabs = document.getElementById('iconCatTabs');
    const grid = document.getElementById('iconPickerGrid');
    const searchInp = document.getElementById('iconStudioSearchInput');
    const countEl = document.getElementById('iconStudioSearchCnt');
    if (!tabs || !grid) return;

    const allBtns = Array.from(grid.querySelectorAll('.icon-pick-btn[data-pick-icon]'));
    const total = allBtns.length;
    let activeGrp = 'All';

    const setGroupChipHighlight = (grp) => {
      activeGrp = grp;
      tabs.querySelectorAll('[data-icon-group]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-icon-group') === grp);
      });
    };

    const applyFilter = () => {
      const q = searchInp ? searchInp.value.trim().toLowerCase() : '';
      const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      let visibleCount = 0;
      for (let i = 0; i < allBtns.length; i++) {
        const btn = allBtns[i];
        const grpOk = activeGrp === 'All' || btn.getAttribute('data-group') === activeGrp;
        let qOk = true;
        if (tokens.length) {
          const hay = btn.getAttribute('data-ico-search') || '';
          for (let j = 0; j < tokens.length; j++) {
            if (!hay.includes(tokens[j])) { qOk = false; break; }
          }
        }
        const match = grpOk && qOk;
        btn.hidden = !match;
        if (match) visibleCount++;
      }
      if (countEl) {
        countEl.textContent = q ? `${visibleCount} / ${total}` : String(visibleCount);
      }
    };

    tabs.querySelectorAll('[data-icon-group]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGroupChipHighlight(btn.getAttribute('data-icon-group') || 'All');
        applyFilter();
      });
    });

    if (searchInp) {
      searchInp.addEventListener('input', () => {
        if (searchInp.value.trim() && activeGrp !== 'All') {
          setGroupChipHighlight('All');
        }
        applyFilter();
      });
      searchInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
        } else if (ev.key === 'Escape' && searchInp.value) {
          ev.preventDefault();
          ev.stopPropagation();
          searchInp.value = '';
          applyFilter();
        }
      });
    }
  }

  function renderColorPickerHtml(selectedHex, inheritedHex, autoLabel) {
    const S = window.MizanStore;
    const esc = window.MizanViews.esc;
    const cur = (selectedHex || '').toLowerCase();
    const inh = inheritedHex || '';
    const pal = S.ITEM_COLOR_PALETTE.slice(0, 12);
    const row1 = pal.slice(0, 6);
    const row2 = pal.slice(6, 12);
    return `
      <div class="color-swatch-row">
        <button type="button" class="color-default-btn ${!cur ? 'active' : ''}" data-pick-color="" title="Reset to default theme accent">
          ${inh ? `<span class="cat-color-dot" style="background:${esc(inh)};"></span>` : ''}
          <span>${esc(autoLabel || (inh ? 'Category' : 'Theme Accent'))}</span>
        </button>
        ${row1.map(c => `
          <button type="button" class="color-dot-btn ${cur === c.hex.toLowerCase() ? 'active' : ''}"
            data-pick-color="${c.hex}" title="${esc(c.name)}" style="--sw:${c.hex};"></button>
        `).join('')}
        ${row2.map(c => `
          <button type="button" class="color-dot-btn ${cur === c.hex.toLowerCase() ? 'active' : ''}"
            data-pick-color="${c.hex}" title="${esc(c.name)}" style="--sw:${c.hex};"></button>
        `).join('')}
        <label class="color-custom-btn" title="Pick any custom hex color">
          <span class="color-custom-preview" style="background:${esc(selectedHex || inh || '#1FA371')};"></span>
          <span>Custom</span>
          <input type="color" id="modalCustomColorInput" value="${esc(selectedHex || inh || '#1FA371')}" />
        </label>
      </div>
    `;
  }

  function openHabitModal(habitId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const existing = habitId ? S.get(`habit_def:${habitId}`) : null;
    let kind = existing ? existing.kind : 'good';
    let chosenIcon = existing ? (existing.icon || A.deedIconName(existing)) : 'deed_walk';
    let customSymbol = (existing && existing.customSymbol) || '';
    let customImage = (existing && existing.customImage) || '';
    let chosenColor = (existing && existing.color) || '';
    let iconDrawerOpen = false;
    let modalDirty = false;
    const h = existing ? Object.assign({}, existing) : {
      id: S.uid('hab'),
      kind: 'good',
      title: '',
      category: 'Personal',
      targetPerWeek: 5,
      motivation: '',
      replacement: '',
      slipPenalty: '',
      private: false,
      archived: false,
      subtasks: [],
      createdDate: window.MizanIslamic.toDateStr(new Date()),
      order: 50,
    };
    let subtasks = Array.isArray(h.subtasks) ? h.subtasks.map(s => Object.assign({}, s)) : [];

    const draw = () => {
      const catColor = S.getCategoryColor(h.category);
      const effectiveColor = chosenColor || catColor;
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${existing ? 'Edit Habit' : 'New Habit'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="habitModalForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">01 · Identity</span>
              <div class="seg-tabs">
                <button type="button" class="seg-btn ${kind === 'good' ? 'active' : ''}" data-pick-kind="good">Build Good</button>
                <button type="button" class="seg-btn ${kind === 'bad' ? 'active' : ''}" data-pick-kind="bad">Leave Bad</button>
              </div>
            </div>
            <div class="field">
              <label for="hmTitle">${kind === 'good' ? 'Good habit to build' : 'Bad habit to leave behind'}</label>
              <input class="input" id="hmTitle" required value="${esc(h.title)}" placeholder="${kind === 'good' ? 'e.g. Read 15 min, Drink 2L water, Study Fiqh…' : 'e.g. Late-night scrolling, Backbiting, Procrastinating…'}" />
            </div>
            <div class="field-row" style="margin-bottom:0;">
              <div class="field" style="margin-bottom:0;">
                <label for="hmCat">Category</label>
                <div style="display:flex;gap:6px;align-items:center;">
                  <select class="select" id="hmCat" style="flex:1;">
                    ${S.getHabitCategories().map(c => `<option value="${esc(c)}" ${h.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn soft sm" id="addHabitCatInlineBtn" title="Manage, color-code, or create categories" style="flex-shrink:0;">Manage</button>
                </div>
              </div>
              ${kind === 'good' ? `
                <div class="field" style="margin-bottom:0;">
                  <label for="hmTarget">Weekly Goal (days/wk)</label>
                  <input class="input tabular" id="hmTarget" type="number" min="1" max="7" value="${h.targetPerWeek || 5}" />
                </div>
              ` : `
                <div class="field" style="margin-bottom:0;">
                  <label for="hmPrivate">Privacy</label>
                  <select class="select" id="hmPrivate">
                    <option value="false" ${!h.private ? 'selected' : ''}>Normal display</option>
                    <option value="true" ${h.private ? 'selected' : ''}>Private (supports Blur)</option>
                  </select>
                </div>
              `}
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">02 · Icon &amp; Color</span></div>
            <div class="field">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, effectiveColor, iconDrawerOpen)}
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>Color Accent</label>
              ${renderColorPickerHtml(chosenColor, catColor, catColor ? `Inherit (${h.category})` : 'Theme Default')}
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">03 · Intention &amp; Guardrails</span></div>
            <div class="field" style="${kind === 'good' ? 'margin-bottom:0;' : ''}">
              <label for="hmWhy">Why this matters (for peace &amp; Niyyah)</label>
              <input class="input" id="hmWhy" value="${esc(h.motivation || '')}" placeholder="Remind yourself gently why you chose this…" />
            </div>
            ${kind === 'bad' ? `
              <div class="field">
                <label for="hmReplace">Healthy / Sunnah Replacement Action</label>
                <input class="input" id="hmReplace" value="${esc(h.replacement || '')}" placeholder="e.g. Make wuḍūʾ, open Sakīnah Breath, 10× Istighfār…" />
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="hmPenalty">Constructive Penalty if Slipped (Muʿāqabah — optional)</label>
                <input class="input" id="hmPenalty" value="${esc(h.slipPenalty || '')}" placeholder="e.g. Give LKR 200 extra Ṣadaqah, Pray 2 rakʿahs Tawbah…" />
              </div>
            ` : ''}
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">04 · Daily Subtasks (Resets Daily)</span>
              <span class="count-pill tabular">${subtasks.length}</span>
            </div>
            <div class="modal-subtask-list">
              ${subtasks.length ? subtasks.map((sub, sIdx) => `
                <div class="modal-subtask-row">
                  <input class="input modal-subtask-input" type="text" maxlength="120" value="${esc(sub.title)}" data-habit-modal-sub-title="${sIdx}" placeholder="Daily step…" />
                  <button type="button" class="icon-btn sm" data-habit-modal-sub-move="${sIdx}" data-dir="-1" ${sIdx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-habit-modal-sub-move="${sIdx}" data-dir="1" ${sIdx === subtasks.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-habit-modal-sub-del="${sIdx}" title="Remove step">${A.icon('close', 'sm')}</button>
                </div>
              `).join('') : '<div style="font-size:calc(11.8px * var(--text-scale, 1));color:var(--text-3);margin-bottom:8px;">Break this habit into small daily steps — checkmarks reset cleanly each day.</div>'}
            </div>
            <div class="modal-subtask-add">
              <input class="input" id="habitModalNewSubInput" type="text" maxlength="120" placeholder="Add a daily step…" autocomplete="off" />
              <button type="button" class="btn soft sm" id="habitModalAddSubBtn">${A.icon('plus', 'sm')} Add</button>
            </div>
          </div>

          <div class="modal-actions">
            ${existing ? `<button type="button" class="btn ghost danger" id="delHabitBtn">Delete</button>` : ''}
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">Save Habit</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        h.title = document.getElementById('hmTitle').value;
        h.motivation = document.getElementById('hmWhy').value;
        h.category = document.getElementById('hmCat').value;
        const rep = document.getElementById('hmReplace');
        const pen = document.getElementById('hmPenalty');
        const sym = document.getElementById('customSymInput');
        if (rep) h.replacement = rep.value;
        if (pen) h.slipPenalty = pen.value;
        if (sym) customSymbol = sym.value.trim();
        document.querySelectorAll('[data-habit-modal-sub-title]').forEach(inp => {
          const i = parseInt(inp.getAttribute('data-habit-modal-sub-title'), 10);
          if (subtasks[i]) subtasks[i].title = inp.value;
        });
      };

      const addHabitModalSub = () => {
        const inp = document.getElementById('habitModalNewSubInput');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        captureDraft();
        subtasks.push({ id: S.uid('hsub'), title: txt.slice(0, 120) });
        modalDirty = true;
        A.playSound('bead');
        draw();
        const fresh = document.getElementById('habitModalNewSubInput');
        if (fresh) fresh.focus();
      };
      const addHabSubBtn = document.getElementById('habitModalAddSubBtn');
      const newHabSubInp = document.getElementById('habitModalNewSubInput');
      if (addHabSubBtn) addHabSubBtn.addEventListener('click', addHabitModalSub);
      if (newHabSubInp) {
        newHabSubInp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            addHabitModalSub();
          }
        });
      }
      document.querySelectorAll('[data-habit-modal-sub-move]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-habit-modal-sub-move'), 10);
        const dir = parseInt(b.getAttribute('data-dir'), 10) || 0;
        const j = i + dir;
        if (j >= 0 && j < subtasks.length) {
          const [it] = subtasks.splice(i, 1);
          subtasks.splice(j, 0, it);
          modalDirty = true;
          draw();
        }
      }));
      document.querySelectorAll('[data-habit-modal-sub-del]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-habit-modal-sub-del'), 10);
        subtasks.splice(i, 1);
        modalDirty = true;
        draw();
      }));

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      document.querySelectorAll('[data-pick-kind]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        kind = btn.getAttribute('data-pick-kind');
        modalDirty = true;
        draw();
      }));
      document.getElementById('hmCat').addEventListener('change', () => { captureDraft(); modalDirty = true; draw(); });
      document.querySelectorAll('[data-pick-color]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        const picked = btn.getAttribute('data-pick-color') || '';
        chosenColor = (picked && chosenColor.toLowerCase() === picked.toLowerCase()) ? '' : picked;
        modalDirty = true;
        draw();
      }));
      const cColInp = document.getElementById('modalCustomColorInput');
      if (cColInp) {
        cColInp.addEventListener('change', () => {
          captureDraft();
          chosenColor = cColInp.value || '';
          modalDirty = true;
          draw();
        });
      }
      const addHabCatBtn = document.getElementById('addHabitCatInlineBtn');
      if (addHabCatBtn) {
        addHabCatBtn.addEventListener('click', () => {
          captureDraft();
          openCategoryModal('habit', (created) => {
            if (created) { h.category = created; modalDirty = true; }
            draw();
          });
        });
      }
      bindIconPickerGroupFilter();
      document.querySelectorAll('[data-pick-icon]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        chosenIcon = btn.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));
      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      const delBtn = document.getElementById('delHabitBtn');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          S.remove(`habit_def:${h.id}`);
          closeModal();
          render();
          showToast('Habit removed');
        });
      }

      document.getElementById('habitModalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const title = (h.title || '').trim();
        if (!title) return;
        const cleanSubs = subtasks
          .map(s => ({ id: s.id || S.uid('hsub'), title: String(s.title || '').trim().slice(0, 120) }))
          .filter(s => s.title);
        S.put(`habit_def:${h.id}`, 'habit_def', {
          id: h.id,
          kind,
          icon: chosenIcon,
          customSymbol,
          customImage,
          color: chosenColor,
          title,
          category: h.category,
          motivation: (h.motivation || '').trim(),
          targetPerWeek: kind === 'good' ? Math.max(1, Math.min(7, parseInt(document.getElementById('hmTarget').value, 10) || 5)) : 7,
          replacement: kind === 'bad' ? (h.replacement || '').trim() : '',
          slipPenalty: kind === 'bad' ? (h.slipPenalty || '').trim() : '',
          // Per-habit guardrail label colours (set from the card's label editor) survive edits
          replColor: String(h.replColor || ''),
          penColor: String(h.penColor || ''),
          private: kind === 'bad' ? document.getElementById('hmPrivate').value === 'true' : false,
          archived: false,
          subtasks: cleanSubs,
          createdDate: h.createdDate || window.MizanIslamic.toDateStr(new Date()),
          order: h.order || 50,
        }, false);
        A.playSound('check');
        haptic('light');
        closeModal();
        render();
        showToast(existing ? 'Habit updated' : 'Habit created');
      });

      attachStickyModalSave({ formId: 'habitModalForm', label: 'Save Habit', initiallyDirty: modalDirty });
    };
    draw();
  }

  function openSlipModal(habitId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const h = S.get(`habit_def:${habitId}`);
    if (!h) return;
    const triggers = ['Stress / Overwhelmed', 'Boredom', 'Late Night / Tired', 'Phone / Screen', 'Alone', 'Social / Friction'];
    const recoveries = ['Made Istighfār & Tawbah', 'Made Wuḍūʾ', 'Prayed 2 Rakʿahs', 'Used Sakīnah Breath', 'Stepped away from trigger'];
    let pickedTrigger = '';
    let pickedRecovery = 'Made Istighfār & Tawbah';

    const draw = () => {
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">Gentle Reset · ${esc(h.title)}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <p style="margin:0 0 14px;font-size:calc(13px * var(--text-scale, 1));color:var(--text-2);">
          A slip does not erase your progress. Allah loves those who turn back sincerely. Notice the trigger, reset peacefully, and continue.
        </p>
        <div class="field">
          <label>What triggered it?</label>
          <div class="chip-wrap">
            ${triggers.map(t => `<button type="button" class="chip ${pickedTrigger === t ? 'active' : ''}" data-trig="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label>Immediate calm recovery step</label>
          <div class="chip-wrap">
            ${recoveries.map(r => `<button type="button" class="chip ${pickedRecovery === r ? 'active' : ''}" data-rec="${esc(r)}">${esc(r)}</button>`).join('')}
          </div>
        </div>
        ${h.slipPenalty && S.getSettings().enableStakes !== false ? `
          <div class="stake-row is-penalty" style="margin-bottom:12px;">
            <div style="font-size:calc(12.2px * var(--text-scale, 1));">
              <strong style="color:var(--warn);">Accountability (Muʿāqabah) will queue:</strong><br/>${esc(h.slipPenalty)}
            </div>
          </div>
        ` : ''}
        <div class="field">
          <label for="slipNote">Quick compassionate note (optional)</label>
          <input class="input" id="slipNote" placeholder="Next time this trigger appears, I will…" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn primary" id="saveSlipBtn">Log &amp; Reset Clean</button>
        </div>
      `);

      document.querySelectorAll('[data-trig]').forEach(b => b.addEventListener('click', () => {
        pickedTrigger = pickedTrigger === b.getAttribute('data-trig') ? '' : b.getAttribute('data-trig');
        draw();
      }));
      document.querySelectorAll('[data-rec]').forEach(b => b.addEventListener('click', () => {
        pickedRecovery = b.getAttribute('data-rec');
        draw();
      }));
      document.getElementById('saveSlipBtn').addEventListener('click', () => {
        const cur = S.getHabitLog(ctx.selectedDate, habitId) || { urgesResisted: 0, slips: [] };
        const slips = Array.isArray(cur.slips) ? cur.slips.slice() : [];
        slips.push({
          at: Date.now(),
          trigger: pickedTrigger,
          recovery: pickedRecovery,
          note: (document.getElementById('slipNote').value || '').trim(),
        });
        S.setHabitLog(ctx.selectedDate, habitId, Object.assign({}, cur, { slips }));

        // Queue constructive accountability penalty if configured
        if (h.slipPenalty && S.getSettings().enableStakes !== false) {
          S.upsertStakeEvent(`slip_${Date.now()}`, {
            kind: 'penalty',
            sourceId: h.id,
            sourceTitle: `${h.title} slip`,
            text: h.slipPenalty,
            date: ctx.selectedDate,
          });
        }
        closeModal();
        render();
        showToast(h.slipPenalty ? 'Logged calmly · Accountability queued.' : 'Logged calmly. Fresh start right now.');
      });
    };
    draw();
  }

  // Full Custom Deed Modal: 36 Icons + Custom Emoji/Image + Units + Rewards/Punishment Contract!
  function openDeedModal(deedId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const existing = deedId ? S.get(`deed_def:${deedId}`) : null;
    const d = existing ? Object.assign({}, existing) : {
      id: S.uid('deed'),
      title: '',
      arabic: '',
      icon: 'deed_quran',
      customSymbol: '',
      customImage: '',
      color: '',
      category: 'Dīn',
      mode: 'counter',
      target: 10,
      step: 1,
      unit: 'pages',
      quickSteps: [1, 2, 5],
      days: [0, 1, 2, 3, 4, 5, 6],
      whiteDays: false,
      enabled: true,
      order: 50,
      note: '',
      subtasks: [],
      stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
    };
    let mode = d.mode || 'counter';
    let chosenIcon = d.icon || A.deedIconName(d);
    let customSymbol = d.customSymbol || '';
    let customImage = d.customImage || '';
    let chosenColor = d.color || '';
    let iconDrawerOpen = false;
    let modalDirty = false;
    let days = Array.isArray(d.days) ? d.days.slice() : [0, 1, 2, 3, 4, 5, 6];
    let quickStepsStr = Array.isArray(d.quickSteps) ? d.quickSteps.join(', ') : '1, 2, 5';
    let stake = Object.assign({ enabled: false, points: 10, rewardText: '', penaltyText: '' }, d.stake || {});
    let subtasks = Array.isArray(d.subtasks) ? d.subtasks.map(s => Object.assign({}, s)) : [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const draw = () => {
      const catColor = S.getCategoryColor(d.category || 'Dīn');
      const effectiveColor = chosenColor || catColor;
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${existing ? 'Edit Deed' : 'New Custom Deed'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="deedModalForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Identity &amp; Category</span></div>
            <div class="field">
              <label for="dmTitle">Deed Title (Islamic or Personal)</label>
              <input class="input" id="dmTitle" required value="${esc(d.title)}" placeholder="e.g. Qurʾān Recitation, Ṣadaqah, Study, Water, Walk…" />
            </div>
            <div class="field-row" style="margin-bottom:0;">
              <div class="field" style="margin-bottom:0;">
                <label for="dmAr">Arabic Label (optional)</label>
                <input class="input ar" id="dmAr" value="${esc(d.arabic || '')}" placeholder="صلة الرحم" />
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="dmCat">Category</label>
                <div style="display:flex;gap:6px;align-items:center;">
                  <select class="select" id="dmCat" style="flex:1;">
                    ${S.getDeedCategories().map(c => `<option value="${esc(c)}" ${d.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn soft sm" id="addDeedCatInlineBtn" title="Manage, color-code, or create deed categories" style="flex-shrink:0;">Manage</button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">02 · Icon &amp; Color</span></div>
            <div class="field">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, effectiveColor, iconDrawerOpen)}
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>Color Accent</label>
              ${renderColorPickerHtml(chosenColor, catColor, catColor ? `Inherit (${d.category || 'Dīn'})` : 'Theme Default')}
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">03 · Tracking &amp; Goal</span>
              <div class="seg-tabs">
                <button type="button" class="seg-btn ${mode === 'counter' ? 'active' : ''}" data-pick-mode="counter">Quantified</button>
                <button type="button" class="seg-btn ${mode === 'check' ? 'active' : ''}" data-pick-mode="check">Daily Tick</button>
              </div>
            </div>

            ${mode === 'counter' ? `
              <div class="field">
                <label>Unit Presets</label>
                <div class="chip-wrap" style="margin:0;">
                  ${S.UNIT_PRESETS.map(u => `
                    <button type="button" class="chip ${(d.unit || '').toLowerCase() === u.short.toLowerCase() ? 'active' : ''}" data-pick-unit="${u.id}">
                      ${esc(u.label)}
                    </button>
                  `).join('')}
                </div>
              </div>
              <div class="field-row">
                <div class="field">
                  <label for="dmTarget">Daily Target</label>
                  <input class="input tabular" id="dmTarget" type="number" step="any" min="1" value="${d.target || 10}" />
                </div>
                <div class="field">
                  <label for="dmUnit">Custom Unit Label</label>
                  <input class="input" id="dmUnit" value="${esc(d.unit || '')}" placeholder="pages / min / × / LKR / km" />
                </div>
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="dmSteps">Quick-Add Chips (comma-separated)</label>
                <input class="input tabular" id="dmSteps" value="${esc(quickStepsStr)}" placeholder="1, 2, 5" />
              </div>
            ` : `
              <div style="font-size:calc(12px * var(--text-scale, 1));color:var(--text-3);">Simple one-tap daily completion checkbox — clean and effortless.</div>
            `}
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">04 · Schedule &amp; Stakes</span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:calc(11.2px * var(--text-scale, 1));color:var(--text-3);">Stakes / Pts</span>
                <button type="button" class="switch sm" role="switch" aria-checked="${stake.enabled ? 'true' : 'false'}" id="toggleStakeBtn"></button>
              </div>
            </div>
            <div class="field">
              <label>Active Days</label>
              <div class="chip-wrap" style="margin:0;">
                ${dayNames.map((nm, idx) => `
                  <button type="button" class="chip ${days.includes(idx) ? 'active' : ''}" data-pick-day="${idx}">${nm}</button>
                `).join('')}
              </div>
            </div>
            ${stake.enabled ? `
              <div class="field-row">
                <div class="field">
                  <label for="dmStakePts">Mīzān Points Earned</label>
                  <input class="input tabular" id="dmStakePts" type="number" min="0" max="500" value="${stake.points || 10}" />
                </div>
                <div class="field">
                  <label for="dmStakeRew">Personal Reward (optional)</label>
                  <input class="input" id="dmStakeRew" value="${esc(stake.rewardText || '')}" placeholder="e.g. 30 min hobby / coffee" />
                </div>
              </div>
              <div class="field">
                <label for="dmStakePen">Constructive Penalty / Muʿāqabah if Missed</label>
                <input class="input" id="dmStakePen" value="${esc(stake.penaltyText || '')}" placeholder="e.g. Give LKR 200 extra Ṣadaqah, Pray 2 rakʿahs…" />
                <div class="chip-wrap" style="margin-top:6px;margin-bottom:0;">
                  ${S.PENALTY_PRESETS.slice(0, 5).map(pp => `
                    <button type="button" class="chip ${stake.penaltyText === pp ? 'active' : ''}" data-pick-pen="${esc(pp)}">${esc(pp)}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            <div class="field" style="margin-bottom:0;">
              <label for="dmNote">Short Note / Reminder (optional)</label>
              <input class="input" id="dmNote" value="${esc(d.note || '')}" placeholder="e.g. Right after Fajr or before sleep" />
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">05 · Daily Subtasks (Resets Daily)</span>
              <span class="count-pill tabular">${subtasks.length}</span>
            </div>
            <div class="modal-subtask-list">
              ${subtasks.length ? subtasks.map((sub, sIdx) => `
                <div class="modal-subtask-row">
                  <input class="input modal-subtask-input" type="text" maxlength="120" value="${esc(sub.title)}" data-deed-modal-sub-title="${sIdx}" placeholder="Daily step…" />
                  <button type="button" class="icon-btn sm" data-deed-modal-sub-move="${sIdx}" data-dir="-1" ${sIdx === 0 ? 'disabled style="opacity:0.32;"' : ''} title="Move up">${A.icon('arrowUp', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-deed-modal-sub-move="${sIdx}" data-dir="1" ${sIdx === subtasks.length - 1 ? 'disabled style="opacity:0.32;"' : ''} title="Move down">${A.icon('arrowDown', 'sm')}</button>
                  <button type="button" class="icon-btn sm" data-deed-modal-sub-del="${sIdx}" title="Remove step">${A.icon('close', 'sm')}</button>
                </div>
              `).join('') : '<div style="font-size:calc(11.8px * var(--text-scale, 1));color:var(--text-3);margin-bottom:8px;">Add optional daily checklist steps for this deed — checkmarks reset each day.</div>'}
            </div>
            <div class="modal-subtask-add">
              <input class="input" id="deedModalNewSubInput" type="text" maxlength="120" placeholder="Add a daily step…" autocomplete="off" />
              <button type="button" class="btn soft sm" id="deedModalAddSubBtn">${A.icon('plus', 'sm')} Add</button>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">Save Deed</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        d.title = document.getElementById('dmTitle').value;
        d.arabic = document.getElementById('dmAr').value;
        d.category = document.getElementById('dmCat').value;
        d.note = document.getElementById('dmNote').value;
        const sym = document.getElementById('customSymInput');
        if (sym) customSymbol = sym.value.trim();
        const tgt = document.getElementById('dmTarget');
        const un = document.getElementById('dmUnit');
        const st = document.getElementById('dmSteps');
        if (tgt) d.target = parseFloat(tgt.value) || 1;
        if (un) d.unit = un.value;
        if (st) quickStepsStr = st.value;
        const pts = document.getElementById('dmStakePts');
        const rew = document.getElementById('dmStakeRew');
        const pen = document.getElementById('dmStakePen');
        if (pts) stake.points = Math.max(0, parseInt(pts.value, 10) || 0);
        if (rew) stake.rewardText = rew.value.trim();
        if (pen) stake.penaltyText = pen.value.trim();
        document.querySelectorAll('[data-deed-modal-sub-title]').forEach(inp => {
          const i = parseInt(inp.getAttribute('data-deed-modal-sub-title'), 10);
          if (subtasks[i]) subtasks[i].title = inp.value;
        });
      };

      const addDeedModalSub = () => {
        const inp = document.getElementById('deedModalNewSubInput');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        captureDraft();
        subtasks.push({ id: S.uid('dsub'), title: txt.slice(0, 120) });
        modalDirty = true;
        A.playSound('bead');
        draw();
        const fresh = document.getElementById('deedModalNewSubInput');
        if (fresh) fresh.focus();
      };
      const addDeedSubBtn = document.getElementById('deedModalAddSubBtn');
      const newDeedSubInp = document.getElementById('deedModalNewSubInput');
      if (addDeedSubBtn) addDeedSubBtn.addEventListener('click', addDeedModalSub);
      if (newDeedSubInp) {
        newDeedSubInp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            addDeedModalSub();
          }
        });
      }
      document.querySelectorAll('[data-deed-modal-sub-move]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-deed-modal-sub-move'), 10);
        const dir = parseInt(b.getAttribute('data-dir'), 10) || 0;
        const j = i + dir;
        if (j >= 0 && j < subtasks.length) {
          const [it] = subtasks.splice(i, 1);
          subtasks.splice(j, 0, it);
          modalDirty = true;
          draw();
        }
      }));
      document.querySelectorAll('[data-deed-modal-sub-del]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const i = parseInt(b.getAttribute('data-deed-modal-sub-del'), 10);
        subtasks.splice(i, 1);
        modalDirty = true;
        draw();
      }));

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      bindIconPickerGroupFilter();
      document.getElementById('dmCat').addEventListener('change', () => { captureDraft(); modalDirty = true; draw(); });
      document.querySelectorAll('[data-pick-color]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        const picked = btn.getAttribute('data-pick-color') || '';
        chosenColor = (picked && chosenColor.toLowerCase() === picked.toLowerCase()) ? '' : picked;
        modalDirty = true;
        draw();
      }));
      const cColInp = document.getElementById('modalCustomColorInput');
      if (cColInp) {
        cColInp.addEventListener('change', () => {
          captureDraft();
          chosenColor = cColInp.value || '';
          modalDirty = true;
          draw();
        });
      }
      const addDeedCatBtn = document.getElementById('addDeedCatInlineBtn');
      if (addDeedCatBtn) {
        addDeedCatBtn.addEventListener('click', () => {
          captureDraft();
          openCategoryModal('deed', (created) => {
            if (created) { d.category = created; modalDirty = true; }
            draw();
          });
        });
      }
      document.querySelectorAll('[data-pick-icon]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        chosenIcon = b.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));

      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      document.querySelectorAll('[data-pick-mode]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        mode = b.getAttribute('data-pick-mode');
        modalDirty = true;
        draw();
      }));
      document.querySelectorAll('[data-pick-unit]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const u = S.UNIT_PRESETS.find(x => x.id === b.getAttribute('data-pick-unit'));
        if (u) {
          d.unit = u.short;
          d.target = u.defaultTarget;
          quickStepsStr = u.steps.join(', ');
        }
        modalDirty = true;
        draw();
      }));
      document.getElementById('toggleStakeBtn').addEventListener('click', () => {
        captureDraft();
        stake.enabled = !stake.enabled;
        modalDirty = true;
        draw();
      });
      document.querySelectorAll('[data-pick-pen]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        stake.penaltyText = b.getAttribute('data-pick-pen');
        modalDirty = true;
        draw();
      }));
      document.querySelectorAll('[data-pick-day]').forEach(b => b.addEventListener('click', () => {
        captureDraft();
        const idx = parseInt(b.getAttribute('data-pick-day'), 10);
        if (days.includes(idx)) days = days.filter(x => x !== idx);
        else days.push(idx);
        modalDirty = true;
        draw();
      }));

      document.getElementById('deedModalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const title = (d.title || '').trim();
        if (!title) return;
        const target = mode === 'counter' ? Math.max(1, parseFloat(d.target) || 1) : 1;
        const parsedSteps = quickStepsStr.split(',').map(x => parseFloat(x.trim())).filter(n => n > 0).slice(0, 4);
        const quickSteps = parsedSteps.length ? parsedSteps : [1];
        const cleanSubs = subtasks
          .map(s => ({ id: s.id || S.uid('dsub'), title: String(s.title || '').trim().slice(0, 120) }))
          .filter(s => s.title);
        S.put(`deed_def:${d.id}`, 'deed_def', {
          id: d.id,
          title,
          arabic: (d.arabic || '').trim(),
          icon: chosenIcon,
          customSymbol,
          customImage,
          color: chosenColor,
          category: d.category || 'Dīn',
          mode,
          target,
          step: quickSteps[0] || 1,
          unit: mode === 'counter' ? (d.unit || '').trim() : '',
          quickSteps,
          days: days.length ? days.sort() : [0, 1, 2, 3, 4, 5, 6],
          whiteDays: Boolean(d.whiteDays),
          fastType: d.fastType || '',
          enabled: d.enabled !== false,
          order: d.order || 50,
          note: (d.note || '').trim(),
          subtasks: cleanSubs,
          stake,
        }, false);
        A.playSound('check');
        haptic('done');
        closeModal();
        render();
        showToast(existing ? 'Deed updated' : 'Custom deed added');
      });

      attachStickyModalSave({ formId: 'deedModalForm', label: 'Save Deed', initiallyDirty: modalDirty });
    };
    draw();
  }

  // Full Reward Shop Modal (Create + Edit) with Complete PC/Mobile Icon Picker Studio!
  function openRewardModal(rewardId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const existing = rewardId ? S.get(`reward_item:${rewardId}`) : null;
    const rw = existing ? Object.assign({}, existing) : {
      id: S.uid('rew'),
      title: '',
      cost: 50,
      icon: 'deed_gift',
      customSymbol: '',
      customImage: '',
      note: '',
      claimedCount: 0,
    };
    let chosenIcon = rw.icon || 'deed_gift';
    let customSymbol = rw.customSymbol || '';
    let customImage = rw.customImage || '';
    let iconDrawerOpen = false;
    let modalDirty = false;

    const draw = () => {
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${existing ? 'Edit Personal Reward' : 'Add Personal Shop Reward'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="rewardModalForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Reward Details</span></div>
            <div class="field">
              <label for="rwTitle">Reward Title</label>
              <input class="input" id="rwTitle" required value="${esc(rw.title)}" placeholder="e.g. Favorite café visit, 1 hr game night, new book…" />
            </div>
            <div class="field-row" style="margin-bottom:0;">
              <div class="field" style="margin-bottom:0;">
                <label for="rwCost">Cost (Mīzān Points)</label>
                <input class="input tabular" id="rwCost" type="number" min="5" value="${rw.cost || 50}" />
              </div>
              <div class="field" style="margin-bottom:0;">
                <label for="rwNote">Short Note (optional)</label>
                <input class="input" id="rwNote" value="${esc(rw.note || '')}" placeholder="Guilt-free treat earned through consistency" />
              </div>
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">02 · Reward Icon</span></div>
            <div class="field" style="margin-bottom:0;">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, '', iconDrawerOpen)}
            </div>
          </div>

          <div class="modal-actions">
            ${existing ? `<button type="button" class="btn ghost danger" id="delRewardBtn">Delete</button>` : ''}
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">${existing ? 'Save Reward' : 'Add to Shop'}</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        rw.title = document.getElementById('rwTitle').value;
        rw.cost = Math.max(5, parseInt(document.getElementById('rwCost').value, 10) || 50);
        rw.note = document.getElementById('rwNote').value;
        const sym = document.getElementById('customSymInput');
        if (sym) customSymbol = sym.value.trim();
      };

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      bindIconPickerGroupFilter();
      document.querySelectorAll('[data-pick-icon]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        chosenIcon = btn.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));
      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      const delBtn = document.getElementById('delRewardBtn');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          S.remove(`reward_item:${rw.id}`);
          closeModal();
          render();
          showToast('Reward removed');
        });
      }

      document.getElementById('rewardModalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const title = (rw.title || '').trim();
        if (!title) return;
        S.put(`reward_item:${rw.id}`, 'reward_item', {
          id: rw.id,
          title,
          cost: Math.max(5, parseInt(rw.cost, 10) || 50),
          icon: chosenIcon,
          customSymbol,
          customImage,
          note: (rw.note || '').trim(),
          claimedCount: rw.claimedCount || 0,
        }, false);
        A.playSound('reward');
        closeModal();
        render();
        showToast(existing ? `Updated "${title}"` : `Added "${title}" to your Reward Shop!`);
      });

      attachStickyModalSave({ formId: 'rewardModalForm', label: existing ? 'Save Reward' : 'Add Reward', initiallyDirty: modalDirty });
    };
    draw();
  }

  // Custom Misbaḥah Adhkār Modal (Create / Edit personal dhikr presets!)
  function openCustomDhikrModal(dhikrId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const existing = dhikrId ? S.getCustomAdhkar().find(x => x.id === dhikrId) : null;
    const item = existing ? Object.assign({}, existing) : {
      id: S.uid('dhikr'),
      title: '',
      arabic: '',
      target: 33,
      group: 'Personal',
    };

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">${existing ? 'Edit Custom Dhikr' : 'Add Custom Dhikr to Misbaḥah'}</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <form id="customDhikrForm" class="modal-structured-form">
        <div class="modal-section-card">
          <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Remembrance Text</span></div>
          <div class="field">
            <label for="dhTitle">Dhikr Title / Transliteration</label>
            <input class="input" id="dhTitle" required maxlength="80" value="${esc(item.title)}" placeholder="e.g. Lā ilāha illā Anta Subḥānaka…" autofocus />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label for="dhAr">Arabic Text (optional)</label>
            <input class="input ar" id="dhAr" maxlength="140" value="${esc(item.arabic || '')}" placeholder="لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ" />
          </div>
        </div>

        <div class="modal-section-card">
          <div class="modal-sec-head"><span class="modal-sec-kicker">02 · Bead Count &amp; Group</span></div>
          <div class="field">
            <label>Quick Count Presets</label>
            <div class="chip-wrap" style="margin:0;">
              ${[3, 7, 10, 33, 34, 70, 99, 100, 300, 1000].map(n => `
                <button type="button" class="chip ${Number(item.target) === n ? 'active' : ''}" data-dhikr-preset="${n}">${n}×</button>
              `).join('')}
            </div>
          </div>
          <div class="field-row" style="margin-bottom:0;">
            <div class="field" style="margin-bottom:0;">
              <label for="dhTarget">Target Bead Count</label>
              <input class="input tabular" id="dhTarget" type="number" min="1" max="10000" value="${item.target || 33}" />
            </div>
            <div class="field" style="margin-bottom:0;">
              <label for="dhGroup">Category Label</label>
              <input class="input" id="dhGroup" maxlength="28" value="${esc(item.group || 'Personal')}" placeholder="Personal / Morning / Evening / Ṣalawāt" />
            </div>
          </div>
        </div>

        <div class="modal-actions">
          ${existing ? `<button type="button" class="btn ghost danger" id="delCustomDhikrBtn">Delete</button>` : ''}
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn primary">${existing ? 'Save Dhikr' : 'Add to Misbaḥah'}</button>
        </div>
      </form>
    `);

    const tgtInp = document.getElementById('dhTarget');
    document.querySelectorAll('[data-dhikr-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-dhikr-preset');
        tgtInp.value = val;
        tgtInp.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelectorAll('[data-dhikr-preset]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    const delBtn = document.getElementById('delCustomDhikrBtn');
    if (delBtn && existing) {
      delBtn.addEventListener('click', () => {
        S.deleteCustomDhikr(existing.id);
        if (ctx.tasbihId === existing.id) {
          ctx.tasbihId = 'post_subhan';
          ctx.tasbihCount = 0;
        }
        A.playSound('bead');
        closeModal();
        render();
        showToast(`Removed "${existing.title}" from Misbaḥah`);
      });
    }

    document.getElementById('customDhikrForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = (document.getElementById('dhTitle').value || '').trim();
      if (!title) return;
      const saved = S.saveCustomDhikr({
        id: item.id,
        title,
        arabic: (document.getElementById('dhAr').value || '').trim(),
        target: Math.max(1, Math.min(10000, parseInt(tgtInp.value, 10) || 33)),
        group: (document.getElementById('dhGroup').value || '').trim() || 'Personal',
      });
      if (saved) {
        ctx.tasbihId = saved.id;
        ctx.tasbihCount = 0;
      }
      A.playSound('check');
      haptic('done');
      closeModal();
      render();
      showToast(existing ? `Updated "${title}"` : `Added "${title}" to your Misbaḥah!`);
    });

    attachStickyModalSave({ formId: 'customDhikrForm', label: existing ? 'Save Dhikr' : 'Add Dhikr' });
  }

  function openQadaBulkModal() {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;
    const q = S.getQadaCounts();
    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">Set Historical Qaḍāʾ Counts</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <p style="margin:0 0 12px;font-size:calc(12.8px * var(--text-scale, 1));color:var(--text-2);">
        Enter an estimate of past missed obligatory prayers you wish to make up steadily over time.
      </p>
      <form id="qadaBulkForm">
        ${I.FARD_PRAYERS.map(p => `
          <div class="field" style="flex-direction:row;align-items:center;justify-content:space-between;">
            <label for="qb_${p.id}" style="margin:0;font-size:calc(13.5px * var(--text-scale, 1));color:var(--text);">${p.name}</label>
            <input class="input tabular" id="qb_${p.id}" type="number" min="0" value="${q[p.id] || 0}" style="width:120px;text-align:right;" />
          </div>
        `).join('')}
        <div class="modal-actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn primary">Save Qaḍāʾ Queue</button>
        </div>
      </form>
    `);
    document.getElementById('qadaBulkForm').addEventListener('submit', (e) => {
      e.preventDefault();
      for (const p of I.FARD_PRAYERS) {
        S.setQadaCount(p.id, document.getElementById(`qb_${p.id}`).value);
      }
      closeModal();
      render();
      showToast('Qaḍāʾ tracker updated');
    });
  }

  function openDatePickerModal() {
    const A = window.MizanArt;
    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">Jump to Date</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <form id="jumpDateForm">
        <div class="field">
          <label for="jumpDateInput">Select any past or upcoming date</label>
          <input class="input" id="jumpDateInput" type="date" value="${ctx.selectedDate}" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn soft" id="jumpTodayBtn">Today</button>
          <button type="submit" class="btn primary">Go</button>
        </div>
      </form>
    `);
    document.getElementById('jumpTodayBtn').addEventListener('click', () => {
      ctx.selectedDate = window.MizanIslamic.toDateStr(new Date());
      closeModal();
      render();
    });
    document.getElementById('jumpDateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = document.getElementById('jumpDateInput').value;
      if (v) ctx.selectedDate = v;
      closeModal();
      render();
    });
  }

  function openCategoryModal(kind, onDone) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const isDeed = kind === 'deed';
    const label = isDeed ? 'Deed' : 'Habit';
    const getList = () => isDeed ? S.getDeedCategories() : S.getHabitCategories();
    const countUsage = (catName) => {
      const low = catName.toLowerCase();
      const items = isDeed ? S.getDeeds() : S.getHabits();
      return items.filter(it => String(it.category || '').trim().toLowerCase() === low).length;
    };
    let activeColorCat = null;
    let activeItemsCat = null;
    let newCatColor = '';

    const drawCat = () => {
      const cats = getList();
      const allItems = isDeed ? S.getDeeds() : S.getHabits();
      const canDelete = cats.length > 1;
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${label} Categories &amp; Colors</h2>
          <button class="icon-btn" id="closeCatModalBtn" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="newCatForm" style="margin-bottom:14px;">
          <div style="display:flex;gap:8px;margin-bottom:8px;">
            <input class="input" id="newCatNameInput" type="text" maxlength="32" required placeholder="New category (e.g. ${isDeed ? 'Qurʾān, Charity, University…' : 'Fitness, Deep Focus, Sleep…'})" style="flex:1;" />
            <button class="btn primary sm" type="submit">Add</button>
          </div>
          <div class="color-swatch-row compact">
            <button type="button" class="color-default-btn ${!newCatColor ? 'active' : ''}" data-new-cat-col="">Theme Accent</button>
            ${S.ITEM_COLOR_PALETTE.slice(0, 6).map(c => `
              <button type="button" class="color-dot-btn sm ${newCatColor === c.hex ? 'active' : ''}" data-new-cat-col="${c.hex}" title="${esc(c.name)}" style="--sw:${c.hex};"></button>
            `).join('')}
            ${S.ITEM_COLOR_PALETTE.slice(6, 12).map(c => `
              <button type="button" class="color-dot-btn sm ${newCatColor === c.hex ? 'active' : ''}" data-new-cat-col="${c.hex}" title="${esc(c.name)}" style="--sw:${c.hex};"></button>
            `).join('')}
            <label class="color-custom-btn sm" title="Pick custom hex color">
              <span class="color-custom-preview" style="background:${esc(newCatColor || '#1FA371')};"></span>
              <span>Custom</span>
              <input type="color" id="newCatCustomColInp" value="${esc(newCatColor || '#1FA371')}" />
            </label>
          </div>
        </form>

        <div style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);margin-bottom:8px;">
          Assign ${label.toLowerCase()}s directly via <strong>Items</strong>, tint a category via <strong>Color</strong>, or delete unused ones:
        </div>
        <div class="cat-mgr-list">
          ${cats.map(c => {
            const col = S.getCategoryColor(c);
            const cnt = countUsage(c);
            const isPicking = activeColorCat === c;
            const isAssigning = activeItemsCat === c;
            const cLow = c.toLowerCase();
            return `
              <div class="cat-mgr-item ${isPicking || isAssigning ? 'is-expanded' : ''}">
                <div class="cat-mgr-row">
                  <button type="button" class="cat-swatch-trigger" data-toggle-cat-col="${esc(c)}" title="Change color for ${esc(c)}"
                    style="${col ? `background:${esc(col)};border-color:${esc(col)};` : ''}">
                    ${!col ? A.icon('palette', 'sm') : ''}
                  </button>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:calc(13.2px * var(--text-scale, 1));font-weight:600;color:var(--text);">${esc(c)}</div>
                    <div style="font-size:calc(11px * var(--text-scale, 1));color:var(--text-3);">${cnt} ${label.toLowerCase()}${cnt === 1 ? '' : 's'}${col ? ` · ${esc(col.toUpperCase())}` : ' · Theme default'}</div>
                  </div>
                  <div style="display:flex;gap:5px;align-items:center;">
                    <button type="button" class="btn ${isAssigning ? 'soft' : 'ghost'} xs" data-toggle-cat-items="${esc(c)}" title="Choose which ${label.toLowerCase()}s belong to ${esc(c)}">${isAssigning ? 'Done' : `${label}s (${cnt})`}</button>
                    <button type="button" class="btn ${isPicking ? 'soft' : 'ghost'} xs" data-toggle-cat-col="${esc(c)}">${isPicking ? 'Close' : 'Color'}</button>
                    <button type="button" class="icon-btn sm" data-del-cat="${esc(c)}" ${!canDelete ? 'disabled style="opacity:0.32;"' : ''} title="${canDelete ? `Delete ${esc(c)}` : 'Keep at least 1 category'}">
                      ${A.icon('trash', 'sm')}
                    </button>
                  </div>
                </div>
                ${isAssigning ? `
                  <div class="cat-items-drawer">
                    <div class="cat-items-hint">Tap any ${label.toLowerCase()} to assign it to <strong>${esc(c)}</strong>:</div>
                    ${allItems.length ? `
                      <div class="cat-items-grid">
                        ${allItems.map(it => {
                          const curCat = String(it.category || '').trim();
                          const inThis = curCat.toLowerCase() === cLow;
                          return `
                            <button type="button" class="cat-item-pick ${inThis ? 'active' : ''}" data-assign-cat="${esc(c)}" data-item-id="${esc(it.id)}">
                              <span class="subtask-box ${inThis ? 'checked' : ''}">${A.icon('check', 'sm')}</span>
                              <span class="cat-item-ico">${A.renderItemIcon(it, 'sm')}</span>
                              <span class="cat-item-name">${esc(it.title)}</span>
                              ${!inThis && curCat ? `<span class="cat-item-cur">${esc(curCat)}</span>` : ''}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : `<div style="font-size:calc(11.6px * var(--text-scale, 1));color:var(--text-3);">No ${label.toLowerCase()}s created yet.</div>`}
                  </div>
                ` : ''}
                ${isPicking ? `
                  <div class="cat-mgr-palette">
                    <div class="color-swatch-row compact">
                      <button type="button" class="color-default-btn ${!col ? 'active' : ''}" data-set-cat-col="${esc(c)}" data-hex="">Theme Accent</button>
                      ${S.ITEM_COLOR_PALETTE.slice(0, 6).map(p => `
                        <button type="button" class="color-dot-btn sm ${col.toLowerCase() === p.hex.toLowerCase() ? 'active' : ''}"
                          data-set-cat-col="${esc(c)}" data-hex="${p.hex}" title="${esc(p.name)}" style="--sw:${p.hex};"></button>
                      `).join('')}
                      ${S.ITEM_COLOR_PALETTE.slice(6, 12).map(p => `
                        <button type="button" class="color-dot-btn sm ${col.toLowerCase() === p.hex.toLowerCase() ? 'active' : ''}"
                          data-set-cat-col="${esc(c)}" data-hex="${p.hex}" title="${esc(p.name)}" style="--sw:${p.hex};"></button>
                      `).join('')}
                      <label class="color-custom-btn sm" title="Pick custom hex color">
                        <span class="color-custom-preview" style="background:${esc(col || '#1FA371')};"></span>
                        <span>Custom</span>
                        <input type="color" data-custom-cat-col="${esc(c)}" value="${esc(col || '#1FA371')}" />
                      </label>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>

        <div class="modal-actions" style="margin-top:14px;">
          <button type="button" class="btn primary sm" id="doneCatModalBtn">Done</button>
        </div>
      `);

      const finish = (created) => {
        if (typeof onDone === 'function') onDone(created || null);
        else { closeModal(); render(); }
      };

      document.getElementById('closeCatModalBtn').addEventListener('click', () => finish(null));
      document.getElementById('doneCatModalBtn').addEventListener('click', () => finish(null));

      document.querySelectorAll('[data-new-cat-col]').forEach(btn => {
        btn.addEventListener('click', () => {
          const valDraft = (document.getElementById('newCatNameInput') || {}).value || '';
          const picked = btn.getAttribute('data-new-cat-col') || '';
          newCatColor = (picked && newCatColor.toLowerCase() === picked.toLowerCase()) ? '' : picked;
          drawCat();
          const inp = document.getElementById('newCatNameInput');
          if (inp) inp.value = valDraft;
        });
      });
      const newCatCustom = document.getElementById('newCatCustomColInp');
      if (newCatCustom) {
        newCatCustom.addEventListener('change', () => {
          const valDraft = (document.getElementById('newCatNameInput') || {}).value || '';
          newCatColor = newCatCustom.value || '';
          drawCat();
          const inp = document.getElementById('newCatNameInput');
          if (inp) inp.value = valDraft;
        });
      }

      document.getElementById('newCatForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = (document.getElementById('newCatNameInput').value || '').trim();
        if (!raw) return;
        const added = isDeed ? S.addDeedCategory(raw) : S.addHabitCategory(raw);
        if (added) {
          if (newCatColor) S.setCategoryColor(added, newCatColor);
          newCatColor = '';
          A.playSound('check');
          showToast(`Created ${label.toLowerCase()} category "${added}"`);
          if (typeof onDone === 'function') finish(added);
          else drawCat();
        }
      });

      document.querySelectorAll('[data-toggle-cat-col]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nm = btn.getAttribute('data-toggle-cat-col');
          activeColorCat = activeColorCat === nm ? null : nm;
          if (activeColorCat) activeItemsCat = null;
          drawCat();
        });
      });

      document.querySelectorAll('[data-toggle-cat-items]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nm = btn.getAttribute('data-toggle-cat-items');
          activeItemsCat = activeItemsCat === nm ? null : nm;
          if (activeItemsCat) activeColorCat = null;
          drawCat();
        });
      });

      document.querySelectorAll('[data-assign-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetCat = btn.getAttribute('data-assign-cat');
          const iid = btn.getAttribute('data-item-id');
          const recType = isDeed ? 'deed_def' : 'habit_def';
          const curItem = S.get(`${recType}:${iid}`);
          if (!curItem) return;
          const isAlreadyIn = String(curItem.category || '').trim().toLowerCase() === targetCat.toLowerCase();
          let nextCat = targetCat;
          if (isAlreadyIn) {
            const fallback = cats.find(x => x.toLowerCase() !== targetCat.toLowerCase());
            if (!fallback) return;
            nextCat = fallback;
          }
          const updated = Object.assign({}, curItem, { category: nextCat });
          delete updated._id;
          delete updated._updatedAt;
          S.put(`${recType}:${iid}`, recType, updated, false);
          A.playSound('bead');
          drawCat();
        });
      });

      document.querySelectorAll('[data-set-cat-col]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nm = btn.getAttribute('data-set-cat-col');
          const picked = btn.getAttribute('data-hex') || '';
          const curCol = S.getCategoryColor(nm) || '';
          const nextHex = (picked && curCol.toLowerCase() === picked.toLowerCase()) ? '' : picked;
          S.setCategoryColor(nm, nextHex);
          A.playSound('bead');
          drawCat();
        });
      });

      document.querySelectorAll('[data-custom-cat-col]').forEach(inp => {
        inp.addEventListener('change', () => {
          const nm = inp.getAttribute('data-custom-cat-col');
          S.setCategoryColor(nm, inp.value || '');
          A.playSound('bead');
          drawCat();
        });
      });

      document.querySelectorAll('[data-del-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nm = btn.getAttribute('data-del-cat');
          const res = isDeed ? S.removeDeedCategory(nm) : S.removeHabitCategory(nm);
          if (!res || !res.ok) {
            showToast((res && res.reason) || 'Cannot delete last category');
            return;
          }
          if (isDeed && ctx.deedCategory === nm) ctx.deedCategory = 'All';
          if (!isDeed && ctx.habitCategory === nm) ctx.habitCategory = 'All';
          if (activeColorCat === nm) activeColorCat = null;
          A.playSound('bead');
          showToast(res.reassigned
            ? `Deleted "${nm}" · Moved ${res.reassigned} item(s) to "${res.fallback}" (Ctrl+Z to undo)`
            : `Deleted category "${nm}"`);
          drawCat();
        });
      });
    };
    drawCat();
  }

  function openCustomTabModal(existingTabId) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const V = window.MizanViews;
    const esc = V.esc;
    const existing = existingTabId ? S.getCustomTabById(existingTabId) : null;
    const tab = existing ? Object.assign({}, existing, {
      widgets: Array.isArray(existing.widgets) ? existing.widgets.map(w => Object.assign({}, w)) : [],
    }) : {
      id: S.uid('ctab'),
      name: '',
      icon: 'sparkles',
      customSymbol: '',
      customImage: '',
      color: '',
      widgets: [
        { id: 'prayer_clock', enabled: true },
        { id: 'fard_tracker', enabled: true },
        { id: 'daily_deeds', enabled: true },
      ],
    };
    let chosenIcon = tab.icon || 'sparkles';
    let customSymbol = tab.customSymbol || '';
    let customImage = tab.customImage || '';
    let chosenColor = tab.color || '';
    let iconDrawerOpen = false;
    let modalDirty = false;
    let pickedWidgets = tab.widgets.map(w => Object.assign({}, w));
    const widgetGroups = Array.from(new Set(V.WIDGET_CATALOG.map(w => w.group)));

    const draw = () => {
      const pickedIds = new Set(pickedWidgets.map(w => w.id));
      openModal(`
        <div class="modal-head">
          <h2 class="modal-title">${existing ? `Edit "${esc(existing.name)}"` : 'Create Custom Tab'}</h2>
          <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
        </div>
        <form id="customTabForm" class="modal-structured-form">
          <div class="modal-section-card">
            <div class="modal-sec-head"><span class="modal-sec-kicker">01 · Name &amp; Theme</span></div>
            <div class="field">
              <label for="ctabName">Tab Name</label>
              <input class="input" id="ctabName" required maxlength="26" value="${esc(tab.name)}" placeholder="e.g. Morning, Night Worship, Focus, Gym &amp; Habits…" autofocus />
            </div>
            <div class="field">
              ${renderIconStudioHtml(chosenIcon, customSymbol, customImage, chosenColor, iconDrawerOpen)}
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>Tab Accent Color</label>
              ${renderColorPickerHtml(chosenColor, '', 'Theme Accent')}
            </div>
          </div>

          <div class="modal-section-card">
            <div class="modal-sec-head">
              <span class="modal-sec-kicker">02 · Modular Widgets</span>
              <span class="count-pill tabular">${pickedWidgets.length} selected</span>
            </div>
            <div class="modal-widget-groups">
              ${widgetGroups.map(grp => {
                const items = V.WIDGET_CATALOG.filter(w => w.group === grp);
                return `
                  <div class="modal-widget-group">
                    <div class="modal-wg-title">${esc(grp)}</div>
                    <div class="modal-wg-grid">
                      ${items.map(w => {
                        const on = pickedIds.has(w.id);
                        return `
                          <button type="button" class="modal-wg-tile ${on ? 'active' : ''}" data-pick-ctab-wid="${w.id}" title="${esc(w.desc)}">
                            <span class="modal-wg-check">${on ? A.icon('check', 'sm') : A.icon('plus', 'sm')}</span>
                            <span class="modal-wg-name">${esc(w.name)}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="modal-actions">
            ${existing ? `<button type="button" class="btn ghost danger" id="delCustomTabBtn">Delete Tab</button>` : ''}
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn primary">${existing ? 'Save Tab' : 'Create &amp; Open Tab'}</button>
          </div>
        </form>
      `);

      const captureDraft = () => {
        tab.name = document.getElementById('ctabName').value;
        const sym = document.getElementById('customSymInput');
        if (sym) customSymbol = sym.value.trim();
      };

      const togIco = document.getElementById('toggleIconStudioBtn');
      if (togIco) togIco.addEventListener('click', () => { captureDraft(); iconDrawerOpen = !iconDrawerOpen; draw(); });

      bindIconPickerGroupFilter();
      document.querySelectorAll('[data-pick-color]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        const picked = btn.getAttribute('data-pick-color') || '';
        chosenColor = (picked && chosenColor.toLowerCase() === picked.toLowerCase()) ? '' : picked;
        modalDirty = true;
        draw();
      }));
      const cColInp = document.getElementById('modalCustomColorInput');
      if (cColInp) {
        cColInp.addEventListener('change', () => {
          captureDraft();
          chosenColor = cColInp.value || '';
          modalDirty = true;
          draw();
        });
      }
      document.querySelectorAll('[data-pick-icon]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        chosenIcon = btn.getAttribute('data-pick-icon');
        customSymbol = '';
        customImage = '';
        modalDirty = true;
        draw();
      }));
      const imgInp = document.getElementById('customImgInput');
      if (imgInp) {
        imgInp.addEventListener('change', async () => {
          const f = imgInp.files && imgInp.files[0];
          if (!f) return;
          captureDraft();
          try {
            customImage = await resizeIconFile(f);
            customSymbol = '';
            modalDirty = true;
            draw();
            showToast('Custom icon image ready');
          } catch (_) { showToast('Could not read image'); }
        });
      }
      const clrImg = document.getElementById('clearCustomImg');
      if (clrImg) clrImg.addEventListener('click', () => { captureDraft(); customImage = ''; modalDirty = true; draw(); });

      document.querySelectorAll('[data-pick-ctab-wid]').forEach(btn => btn.addEventListener('click', () => {
        captureDraft();
        const wid = btn.getAttribute('data-pick-ctab-wid');
        if (pickedWidgets.some(w => w.id === wid)) {
          pickedWidgets = pickedWidgets.filter(w => w.id !== wid);
        } else {
          pickedWidgets.push({ id: wid, enabled: true });
        }
        modalDirty = true;
        draw();
      }));

      const delBtn = document.getElementById('delCustomTabBtn');
      if (delBtn && existing) {
        delBtn.addEventListener('click', () => {
          S.deleteCustomTab(existing.id);
          if (ctx.tab === `custom:${existing.id}`) ctx.tab = 'today';
          ctx.customTabEditOpen = false;
          A.playSound('bead');
          closeModal();
          render();
          showToast(`Deleted custom tab "${existing.name}" (Ctrl+Z to undo)`);
        });
      }

      document.getElementById('customTabForm').addEventListener('submit', (e) => {
        e.preventDefault();
        captureDraft();
        const name = (tab.name || '').trim();
        if (!name) return;
        const saved = S.saveCustomTab({
          id: tab.id,
          name,
          icon: chosenIcon,
          customSymbol,
          customImage,
          color: chosenColor,
          widgets: pickedWidgets,
        });
        A.playSound('check');
        haptic('done');
        closeModal();
        if (saved && !existing) {
          ctx.tab = `custom:${saved.id}`;
          ctx.customTabEditOpen = false;
        }
        render();
        showToast(existing ? `Updated tab "${name}"` : `Created custom tab "${name}"!`);
      });

      attachStickyModalSave({ formId: 'customTabForm', label: existing ? 'Save Tab' : 'Create Tab', initiallyDirty: modalDirty });
    };
    draw();
  }

  function openResetSettingsModal() {
    const S = window.MizanStore;
    const A = window.MizanArt;
    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">Reset All Settings to Defaults?</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <p style="margin:0 0 12px;font-size:calc(13.2px * var(--text-scale, 1));color:var(--text-2);line-height:1.55;">
        This resets your theme, accent color, prayer time offsets, Masjid &amp; Iqāmah settings, display layout, and alert preferences back to clean defaults.
      </p>
      <div class="badge ok" style="margin-bottom:16px;display:inline-flex;">
        ${A.icon('shield', 'sm')} All your prayers, deeds, habits, tasks &amp; reflections remain 100% untouched.
      </div>
      <div class="modal-actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="button" class="btn danger" id="confirmResetSettingsBtn">Reset Settings Now</button>
      </div>
    `);
    document.getElementById('confirmResetSettingsBtn').addEventListener('click', () => {
      S.resetSettingsToDefault();
      ctx.settingsCat = 'all';
      ctx.settingsQuery = '';
      applyTheme(true);
      syncAndroidPrayerAlarms();
      A.playSound('bead');
      closeModal();
      render();
      showToast('Settings reset to defaults · Your data is completely safe!');
    });
  }

  function openRestoreSnapshotModal(filename) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    openModal(`
      <div class="modal-head">
        <h2 class="modal-title">Load &amp; Restore Backup?</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <p style="margin:0 0 10px;font-size:calc(13.2px * var(--text-scale, 1));color:var(--text-2);line-height:1.55;">
        Restore your Mīzān settings, prayers, deeds, habits &amp; reflections from:
      </p>
      <div class="code-line" style="margin-bottom:14px;">${esc(filename)}</div>
      <div class="modal-actions">
        <button type="button" class="btn" data-action="close-modal">Cancel</button>
        <button type="button" class="btn primary" id="confirmRestoreSnapBtn">${A.icon('restore', 'sm')} Load Backup Now</button>
      </div>
    `);
    document.getElementById('confirmRestoreSnapBtn').addEventListener('click', async () => {
      try {
        let recs = null;
        if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
          const res = await fetch('/api/backups/restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename }),
          });
          const data = await res.json();
          if (data && data.ok && Array.isArray(data.records)) {
            recs = data.records;
          }
        } else if (window.MizanAndroid && typeof window.MizanAndroid.readBackupSnapshot === 'function') {
          const raw = window.MizanAndroid.readBackupSnapshot(filename);
          if (raw) {
            const parsed = JSON.parse(raw);
            recs = Array.isArray(parsed.records) ? parsed.records : (Array.isArray(parsed) ? parsed : null);
          }
        }
        if (!recs) {
          showToast('Could not read backup snapshot');
          closeModal();
          return;
        }
        const count = await S.restoreBackupRecords(recs);
        applyTheme(true);
        syncAndroidPrayerAlarms();
        await refreshBackupStatus(false);
        A.playSound('celebrate');
        haptic('done');
        closeModal();
        render();
        showToast(`Loaded backup cleanly (${count} records restored)!`);
      } catch (_) {
        showToast('Failed to load backup file');
        closeModal();
      }
    });
  }

  function openFactoryResetModal() {
    const S = window.MizanStore;
    const A = window.MizanArt;
    openModal(`
      <div class="modal-head">
        <h2 class="modal-title" style="color:var(--muted-red);">Full Factory Reset</h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <p style="margin:0 0 10px;font-size:calc(13.2px * var(--text-scale, 1));color:var(--text-2);line-height:1.55;">
        This will <strong>completely erase</strong> all prayers, daily deeds, habits, tasks, reflections, Qaḍāʾ counts, rewards &amp; settings, returning Mīzān to a clean Day-1 fresh start.
      </p>
      <div class="badge" style="margin-bottom:12px;display:inline-flex;">
        ${A.icon('shield', 'sm')} On PC, an automatic pre-reset safety backup is saved in Saved Backups first.
      </div>
      <form id="factoryResetForm">
        <div class="field">
          <label for="factoryResetConfirmInput">Type <strong>RESET</strong> to confirm full wipe</label>
          <input class="input" id="factoryResetConfirmInput" type="text" placeholder="Type RESET" autocomplete="off" required />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn danger" id="confirmFactoryResetBtn" disabled style="opacity:0.45;">Erase &amp; Reset Everything</button>
        </div>
      </form>
    `);
    const inp = document.getElementById('factoryResetConfirmInput');
    const btn = document.getElementById('confirmFactoryResetBtn');
    inp.focus();
    inp.addEventListener('input', () => {
      const ok = inp.value.trim().toUpperCase() === 'RESET';
      btn.disabled = !ok;
      btn.style.opacity = ok ? '1' : '0.45';
    });
    document.getElementById('factoryResetForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (inp.value.trim().toUpperCase() !== 'RESET') return;
      btn.disabled = true;
      btn.textContent = 'Resetting…';
      try {
        if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
          await fetch('/api/factory-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ safetyBackup: true }),
          });
        }
      } catch (_) {}
      await S.factoryResetAll();
      const activeToday = window.MizanIslamic.getActiveTodayStr(S.getSettings());
      ctx.selectedDate = activeToday;
      ctx.lastKnownToday = activeToday;
      ctx.calPickedDate = activeToday;
      ctx.settingsCat = 'all';
      ctx.settingsQuery = '';
      ctx.settingsSearchOpen = false;
      ctx.habitCategory = 'All';
      ctx.deedCategory = 'All';
      ctx.todayDeedReorder = false;
      ctx.todayCustomizeOpen = false;
      ctx.customTabEditOpen = false;
      ctx.addingSubtaskFor = null;
      ctx.addingPrayerSubFor = null;
      ctx.collapsedPrayerSubs = {};
      ctx.addingDeedSubFor = null;
      ctx.collapsedDeedSubs = {};
      ctx.addingHabitSubFor = null;
      ctx.collapsedHabitSubs = {};
      ctx.previewIqamahActive = false;
      ctx.previewIqamahEndsAt = 0;
      ctx.reflectSearch = '';
      ctx.lastTvIqamahActive = false;
      ctx.tabCustomizeOpen = {};
      ctx.mosaicPickedDate = '';
      ctx.capturingKeybind = null;
      ctx.capturingPreview = '';
      ctx.openFolds = {};
      ctx.collapsedChapters = {};
      applyTheme(true);
      syncAndroidPrayerAlarms();
      await refreshBackupStatus(false);
      closeModal();
      ctx.tab = 'today';
      render();
      scrollToInstant(0);
      showToast('Mīzān completely reset to a fresh start');
    });
  }

  function openShortcutsModal() {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const kb = Object.assign({}, S.DEFAULT_KEYBINDS || {}, S.getSettings().keybinds || {});
    const fmtKey = (k, fallback) => {
      const val = k !== undefined ? k : fallback;
      if (!val) return '<kbd class="kbd-chip is-unbound">Unbound</kbd>';
      return String(val).split('+').map(part => `<kbd class="kbd-chip">${esc(part)}</kbd>`).join('<span class="kbd-plus">+</span>');
    };

    const groups = [
      {
        title: 'Navigation & History',
        items: [
          ['Previous Visited Tab (Back)', fmtKey(kb.navBack, 'r')],
          ['Next Visited Tab (Forward)', fmtKey(kb.navForward, 't')],
          ['Today / Display / Hilāl / Habits', `${fmtKey(kb.tabToday, '1')} ${fmtKey(kb.tabDisplay, '2')} ${fmtKey(kb.tabCalendar, '3')} ${fmtKey(kb.tabHabits, '4')}`],
          ['Deeds / Reflect / Progress / Settings', `${fmtKey(kb.tabDeeds, '5')} ${fmtKey(kb.tabReflect, '6')} ${fmtKey(kb.tabProgress, '7')} ${fmtKey(kb.tabSettings, '8')}`],
          ['Previous / Next Calendar Day', `${fmtKey(kb.prevDay, 'ArrowLeft')} ${fmtKey(kb.nextDay, 'ArrowRight')}`],
          ['Hide / Restore Desktop Side Dock', fmtKey('[')],
        ],
      },
      {
        title: 'Undo, Editing & Search',
        items: [
          ['Undo Last Action', fmtKey(kb.undo, 'Ctrl+Z')],
          ['Redo Action', `${fmtKey(kb.redo, 'Ctrl+Shift+Z')} <span style="color:var(--text-3);font-size:calc(11px * var(--text-scale, 1));">or</span> ${fmtKey(kb.redoAlt, 'Ctrl+Y')}`],
          ['Focus Settings Search', fmtKey(kb.searchSettings, '/')],
          ['Close Modal / Cancel Quick Input', fmtKey('Esc')],
        ],
      },
      {
        title: 'Sanctuary & Display',
        items: [
          ['Open Sakīnah Breath & Dhikr', fmtKey(kb.openSakina, 'b')],
          ['Tap Misbaḥah Bead (Deeds tab)', fmtKey(kb.tasbihTap, 'Space')],
          ['Toggle Fullscreen Display', fmtKey(kb.fullscreen, 'f')],
          ['Open This Shortcuts Cheatsheet', fmtKey('?')],
        ],
      },
    ];

    openModal(`
      <div class="modal-head">
        <h2 class="modal-title" style="display:flex;align-items:center;gap:8px;">
          <span style="color:var(--accent-bright);">${A.icon('keyboard')}</span>
          <span>Keyboard Shortcuts Cheatsheet</span>
        </h2>
        <button class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 'sm')}</button>
      </div>
      <div class="shortcuts-cheatsheet-body">
        ${groups.map(g => `
          <div class="modal-section-card" style="margin-bottom:10px;">
            <div class="modal-sec-head"><span class="modal-sec-kicker">${esc(g.title)}</span></div>
            <div class="shortcuts-sheet-list">
              ${g.items.map(([lbl, keysHtml]) => `
                <div class="shortcuts-sheet-row">
                  <span class="shortcuts-sheet-lbl">${esc(lbl)}</span>
                  <span class="shortcuts-sheet-keys">${keysHtml}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
        <div class="badge" style="display:flex;align-items:center;gap:7px;padding:8px 11px;line-height:1.45;font-size:calc(11.6px * var(--text-scale, 1));">
          ${A.icon('help', 'sm')}
          <span>Rebind any shortcut with up to 3 keys in <strong>Settings → Layout → Keyboard Shortcuts Studio</strong> · Hold <strong>Shift+Click</strong> on a keycap to unbind it.</span>
        </div>
      </div>
      <div class="modal-actions" style="margin-top:14px;">
        <button type="button" class="btn soft sm" id="openKeybindStudioFromSheetBtn">${A.icon('sliders', 'sm')} Customize Bindings</button>
        <button type="button" class="btn primary sm" data-action="close-modal">Done</button>
      </div>
    `);

    const goBtn = document.getElementById('openKeybindStudioFromSheetBtn');
    if (goBtn) {
      goBtn.addEventListener('click', () => {
        ctx.settingsCat = 'layout';
        ctx.openFolds = Object.assign({}, ctx.openFolds, { 'fold-keybinds': true });
        if (ctx.collapsedChapters) delete ctx.collapsedChapters.layout;
        closeModal();
        navigateTab('settings');
        setTimeout(() => {
          const el = document.querySelector('details[data-fold-id="fold-keybinds"]');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      });
    }
  }

  function openSettingsSearchAnimated() {
    ctx.settingsSearchOpen = true;
    const nb = document.getElementById('settingsNavBar');
    if (nb) {
      nb.classList.add('is-search-open', 'is-search-animating');
      clearTimeout(settingsSearchAnimTimer);
      settingsSearchAnimTimer = setTimeout(() => {
        const curNb = document.getElementById('settingsNavBar');
        if (curNb) curNb.classList.remove('is-search-animating');
      }, 240);
    }
    const inp = document.getElementById('settingsSearchInput');
    if (inp) {
      setTimeout(() => inp.focus(), 20);
    }
  }

  function applySettingsSearchFilter(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    ctx.settingsQuery = rawQuery || '';
    const root = document.getElementById('settingsPageRoot');
    if (!root) return;
    const matchBadge = document.getElementById('settingsMatchBadge');

    // First cleanly unwrap any prior <mark class="search-hl"> highlights back into text nodes
    root.querySelectorAll('mark.search-hl').forEach(mk => {
      const parent = mk.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(mk.textContent || ''), mk);
      parent.normalize();
    });

    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hlRegex = tokens.length
      ? new RegExp(`(${Array.from(new Set(tokens)).sort((a, b) => b.length - a.length).map(escapeRe).join('|')})`, 'gi')
      : null;

    const highlightItem = (item) => {
      if (!hlRegex) return;
      const seenNodes = new Set();
      item.querySelectorAll('strong, span, h3, .fold-head-text').forEach(el => {
        if (el.closest('button, input, select, textarea, kbd, svg, .badge, .switch, .settings-match-badge, .clean-order-idx, .keycap-btn, .theme-swatch-card')) return;
        if (el.classList.contains('badge') || el.classList.contains('ico') || el.classList.contains('fold-chev') || el.classList.contains('clean-order-idx')) return;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
          if (seenNodes.has(node)) continue;
          if (!node.nodeValue || !node.nodeValue.trim()) continue;
          if (node.parentElement && node.parentElement.closest('mark.search-hl, button, input, select, textarea, kbd, svg, .badge, .switch')) continue;
          seenNodes.add(node);
          textNodes.push(node);
        }
        for (const tn of textNodes) {
          const text = tn.nodeValue;
          hlRegex.lastIndex = 0;
          if (!hlRegex.test(text)) continue;
          hlRegex.lastIndex = 0;
          const frag = document.createDocumentFragment();
          let lastIdx = 0;
          let m;
          while ((m = hlRegex.exec(text)) !== null) {
            if (m.index > lastIdx) {
              frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
            }
            const mark = document.createElement('mark');
            mark.className = 'search-hl';
            mark.textContent = m[0];
            frag.appendChild(mark);
            lastIdx = m.index + m[0].length;
            if (m[0].length === 0) { hlRegex.lastIndex++; break; }
          }
          if (lastIdx < text.length) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx)));
          }
          if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
        }
      });
    };

    const groups = root.querySelectorAll('.settings-group');
    let totalVisible = 0;
    const visibleCats = new Set();

    // Reset fold drawers when query cleared
    root.querySelectorAll('.settings-fold').forEach(det => {
      if (!q) det.style.display = '';
    });

    // Fine Details: while searching, every group panel is searchable (not just the open one)
    root.querySelectorAll('.ft-studio').forEach(st => st.classList.toggle('is-searching', Boolean(q)));

    groups.forEach(grp => {
      const items = grp.querySelectorAll('.setting-search-item');
      let grpVis = 0;
      items.forEach(item => {
        if (!q) {
          item.style.display = '';
          grpVis++;
          return;
        }
        const hay = ((item.getAttribute('data-stags') || '') + ' ' + (item.textContent || '')).toLowerCase();
        const match = tokens.every(tok => hay.includes(tok));
        item.style.display = match ? '' : 'none';
        if (match) {
          grpVis++;
          highlightItem(item);
          const fold = item.closest('.settings-fold');
          if (fold) {
            fold.open = true;
            fold.style.display = '';
          }
        }
      });
      // Hide empty non-item fold wrappers during search
      grp.querySelectorAll('.settings-fold:not(.setting-search-item)').forEach(fold => {
        if (!q) {
          fold.style.display = '';
        } else {
          const hasMatch = Array.from(fold.querySelectorAll('.setting-search-item')).some(it => it.style.display !== 'none');
          fold.style.display = hasMatch ? '' : 'none';
          if (hasMatch) fold.open = true;
        }
      });
      const showGrp = (!q || grpVis > 0);
      grp.style.display = showGrp ? '' : 'none';
      if (showGrp) visibleCats.add(grp.getAttribute('data-scat'));
      totalVisible += grpVis;
    });

    root.querySelectorAll('.settings-chapter-divider').forEach(div => {
      const ch = div.getAttribute('data-chapter');
      const visible = !q || visibleCats.has(ch);
      div.style.display = visible ? '' : 'none';
      const body = root.querySelector(`[data-chapter-body="${ch}"]`);
      if (body) {
        body.style.display = visible ? '' : 'none';
        if (q && visible) {
          body.classList.remove('is-collapsed');
          div.classList.remove('is-collapsed');
          div.setAttribute('aria-expanded', 'true');
        } else if (!q) {
          const isCol = Boolean(ctx.collapsedChapters && ctx.collapsedChapters[ch]);
          body.classList.toggle('is-collapsed', isCol);
          div.classList.toggle('is-collapsed', isCol);
          div.setAttribute('aria-expanded', isCol ? 'false' : 'true');
        }
      }
    });

    if (matchBadge) {
      if (q) {
        matchBadge.textContent = `${totalVisible} found`;
        matchBadge.style.display = 'inline-flex';
      } else {
        matchBadge.style.display = 'none';
      }
    }
    const noMatch = document.getElementById('settingsNoMatches');
    if (noMatch) noMatch.style.display = (q && totalVisible === 0) ? '' : 'none';
  }

  function bindDeedDragAndDrop() {
    const S = window.MizanStore;
    ['todayDeedsList', 'manageDeedsList'].forEach(listId => {
      const list = document.getElementById(listId);
      if (!list) return;
      list.querySelectorAll('[data-deed-row][draggable="true"]').forEach(row => {
        onceBind(row, () => {
          row.addEventListener('dragstart', (e) => {
            list._mizanDragId = row.getAttribute('data-deed-row');
            row.classList.add('is-dragging');
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', list._mizanDragId);
            }
          });
          row.addEventListener('dragend', () => {
            row.classList.remove('is-dragging');
            list.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
            list._mizanDragId = null;
          });
          row.addEventListener('dragover', (e) => {
            e.preventDefault();
            const dragId = list._mizanDragId;
            if (!dragId || row.getAttribute('data-deed-row') === dragId) return;
            row.classList.add('drag-over');
          });
          row.addEventListener('dragleave', () => {
            row.classList.remove('drag-over');
          });
          row.addEventListener('drop', (e) => {
            e.preventDefault();
            row.classList.remove('drag-over');
            const dragId = list._mizanDragId;
            const targetId = row.getAttribute('data-deed-row');
            if (!dragId || !targetId || dragId === targetId) return;
            const allIds = S.getDeeds().map(d => d.id);
            const fromIdx = allIds.indexOf(dragId);
            const toIdx = allIds.indexOf(targetId);
            if (fromIdx === -1 || toIdx === -1) return;
            allIds.splice(fromIdx, 1);
            allIds.splice(toIdx, 0, dragId);
            S.reorderDeeds(allIds);
            window.MizanArt.playSound('bead');
            render();
          });
        });
      });
    });
  }

  // Fit a sky SVG to its card. Narrow cards: natural scale. Wide cards: fixed height and a
  // widened viewBox, so the sky landscape fills edge to edge instead of letterboxing, and the
  // scene never jumps in size when the window, side dock or UI scale changes.
  function fitSkyViewBox(svg, W, H, maxH, minVbW) {
    if (!svg) return;
    const baseW = minVbW && minVbW < W ? minVbW : W;
    const wrap = svg.parentElement;
    const put = (vb, hpx) => {
      if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
      if (svg.style.height !== hpx) svg.style.height = hpx;
    };
    const apply = () => {
      if (!svg.isConnected) {
        if (svg._mizanRO) { svg._mizanRO.disconnect(); svg._mizanRO = null; }
        return;
      }
      const cw = (wrap && wrap.clientWidth) || svg.clientWidth;
      if (!cw) return;
      const h = Math.min(cw * H / baseW, maxH);
      const vbW = Math.max(baseW, cw * H / h);
      const vb = `${((W - vbW) / 2).toFixed(2)} 0 ${vbW.toFixed(2)} ${H}`;
      const hpx = `${h.toFixed(1)}px`;
      svg._mizanFit = { vb, hpx, key: `${W}x${H}x${maxH}x${baseW}` };
      put(vb, hpx);
    };
    // Perf: once fitted and observed, re-assert the cached fit after a same-tab morph instead of
    // reading clientWidth (which forced a full-page layout on every click). The ResizeObserver
    // below still re-measures whenever the card really changes size.
    const fit = svg._mizanFit;
    if (svg._mizanRO && fit && fit.key === `${W}x${H}x${maxH}x${baseW}`) {
      put(fit.vb, fit.hpx);
      return;
    }
    apply();
    if (!svg._mizanRO && window.ResizeObserver && wrap) {
      let raf = 0;
      svg._mizanRO = new ResizeObserver(() => {
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); });
      });
      svg._mizanRO.observe(wrap);
    }
  }

  // Client (screen) point -> SVG user units, honouring the live viewBox
  function svgPointFromClient(svg, clientX, clientY) {
    const ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(ctm.inverse());
  }

  // Frame-rate independent smoothing: the same glide at 60, 120 or 144 Hz
  function makeEaser(tauMs) {
    let last = 0;
    return {
      reset() { last = 0; },
      k() {
        const now = performance.now();
        const dt = last ? Math.min(64, now - last) : 16.7;
        last = now;
        return 1 - Math.exp(-dt / tauMs);
      },
    };
  }

  function bindCelestialInteractive() {
    const stage = document.getElementById('celestialDomeStage');
    if (!stage) return;
    {
      const isOrb = stage.getAttribute('data-sky-mode') === 'orbital';
      // Orbit: on narrow cards trim the empty starfield at the sides (viewBox no narrower than
      // 532, which still leaves room for the outer Sunrise / Maghrib labels) so the ring, Earth and
      // labels render ~10% larger on phones.
      fitSkyViewBox(stage.querySelector('.astrolabe-svg'), 580, isOrb ? 228 : 162, isOrb ? 236 : 132, isOrb ? 532 : 0);
    }
    const svgCheck = stage.querySelector('.astrolabe-svg');
    const bindSig = [
      stage.getAttribute('data-sky-mode') || 'arc',
      stage.getAttribute('data-live-min') || '',
      stage.getAttribute('data-fajr') || '',
      stage.getAttribute('data-maghrib') || '',
      (window.MizanStore && window.MizanStore.getSettings ? window.MizanStore.getSettings().surface : ''),
    ].join('|');
    if (stage._mizanCelSig === bindSig && stage._mizanCelSvg === svgCheck) return;
    stage._mizanCelSig = bindSig;
    stage._mizanCelSvg = svgCheck;
    const I = window.MizanIslamic;
    const S = window.MizanStore;
    const settings = S.getSettings();
    const skyMode = stage.getAttribute('data-sky-mode') === 'orbital' ? 'orbital' : 'arc';
    const svg = stage.querySelector('.astrolabe-svg');
    const starsLayer = document.getElementById('celStarsLayer');
    const lblEl = document.getElementById('celHudLabel');
    const statEl = document.getElementById('celHudStat');
    const dotEl = document.getElementById('celHudDot');
    const resetBtn = document.getElementById('celResetBtn');
    const origLabel = lblEl ? lblEl.textContent : '';
    const origStat = statEl ? statEl.textContent : '';
    const origIsSun = dotEl ? dotEl.classList.contains('is-sun') : true;

    const fajr = parseFloat(stage.getAttribute('data-fajr')) || 300;
    const sunrise = parseFloat(stage.getAttribute('data-sunrise')) || 365;
    const dhuhr = parseFloat(stage.getAttribute('data-dhuhr')) || 725;
    const asr = parseFloat(stage.getAttribute('data-asr')) || 930;
    const maghrib = parseFloat(stage.getAttribute('data-maghrib')) || 1095;
    const isha = parseFloat(stage.getAttribute('data-isha')) || 1165;
    const tahajjudAttr = parseFloat(stage.getAttribute('data-tahajjud'));
    const tahajjud = Number.isFinite(tahajjudAttr) ? tahajjudAttr : 90;
    const liveMin = parseFloat(stage.getAttribute('data-live-min')) || dhuhr;

    const isLightSurface = ['light', 'parchment', 'frutiger-aero', 'nordic-frost', 'sage-light', 'quds-limestone', 'sakura-mist'].includes(settings.surface);
    const lerpRgbArr = (a, b, f) => [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
    ];

    // =========================================================================
    // MODE B: FULL 24-HOUR ORBITAL EARTH OBSERVATORY INTERACTIVE CONTROLLER
    // =========================================================================
    if (skyMode === 'orbital') {
      const orbitSun = document.getElementById('celOrbitSun');
      const orbitMoon = document.getElementById('celOrbitMoon');
      const orbitRay = document.getElementById('celOrbitRay');
      const orbitTrail = document.getElementById('celOrbitTrail');
      const orbitTrailGrad = document.getElementById('orbitTrailGrad');
      const orbitTrailGlow = document.getElementById('celOrbitTrailGlow');
      const shadowGroup = document.getElementById('celEarthShadowGroup');
      const W = 580, H = 228, cx = 290, cy = 114, rx = 186, ry = 76;
      const dhuhrRef = dhuhr || 720;
      // Prayer labels the Sun / Moon can pass over (centres precomputed by art.js)
      const orbitLabels = Array.from(stage.querySelectorAll('.arc-node[data-lx]')).map(g => ({
        g, x: parseFloat(g.getAttribute('data-lx')), y: parseFloat(g.getAttribute('data-ly')), occ: g.classList.contains('is-occluded'),
      }));
      const updateLabelOcclusion = (sunP, moonP) => {
        for (let i = 0; i < orbitLabels.length; i++) {
          const L = orbitLabels[i];
          const occ = Math.hypot(L.x - sunP.x, L.y - sunP.y) < 24 || Math.hypot(L.x - moonP.x, L.y - moonP.y) < 17;
          if (occ !== L.occ) { L.occ = occ; L.g.classList.toggle('is-occluded', occ); }
        }
      };

      const wrap1440 = (m) => ((m % 1440) + 1440) % 1440;
      const orbitPos = (min) => {
        const norm = wrap1440(min - dhuhrRef);
        const ang = (norm / 1440) * Math.PI * 2 - Math.PI / 2;
        return {
          x: cx + Math.cos(ang) * rx,
          y: cy + Math.sin(ang) * ry,
          ang,
          deg: (ang * 180) / Math.PI,
        };
      };

      const updateOrbitTrailAt = (min) => {
        if (!orbitTrail) return;
        const m = wrap1440(min);
        const startP = orbitPos(m - 360); // Trailing 90° (6h) wake behind the Sun
        const endP = orbitPos(m);
        const trailD = `M ${startP.x.toFixed(1)} ${startP.y.toFixed(1)} A ${rx} ${ry} 0 0 1 ${endP.x.toFixed(1)} ${endP.y.toFixed(1)}`;
        orbitTrail.setAttribute('d', trailD);
        if (orbitTrailGlow) orbitTrailGlow.setAttribute('d', trailD);
        if (orbitTrailGrad) {
          orbitTrailGrad.setAttribute('x1', startP.x.toFixed(1));
          orbitTrailGrad.setAttribute('y1', startP.y.toFixed(1));
          orbitTrailGrad.setAttribute('x2', endP.x.toFixed(1));
          orbitTrailGrad.setAttribute('y2', endP.y.toFixed(1));
        }
      };

      const orbKeys = (isLightSurface ? [
        { m: 0,              t: [10, 15, 36],   mid: [18, 28, 58],   b: [12, 18, 38] },
        { m: tahajjud,       t: [16, 22, 54],   mid: [30, 38, 78],   b: [20, 26, 52] },
        { m: fajr,           t: [44, 58, 108],  mid: [112, 92, 138], b: [72, 66, 102] },
        { m: sunrise - 4,    t: [82, 136, 206], mid: [212, 178, 152],b: [192, 168, 146] },
        { m: sunrise + 55,   t: [148, 212, 248],mid: [204, 238, 255],b: [224, 246, 252] },
        { m: dhuhr,          t: [158, 218, 250],mid: [210, 242, 255],b: [226, 248, 244] },
        { m: asr,            t: [146, 206, 242],mid: [218, 236, 246],b: [236, 232, 216] },
        { m: maghrib - 24,   t: [118, 152, 208],mid: [224, 176, 138],b: [212, 158, 124] },
        { m: maghrib + 8,    t: [48, 52, 104],  mid: [134, 86, 118], b: [68, 52, 88] },
        { m: isha,           t: [16, 24, 52],   mid: [26, 38, 74],   b: [18, 26, 50] },
        { m: 1440,           t: [10, 15, 36],   mid: [18, 28, 58],   b: [12, 18, 38] },
      ] : [
        { m: 0,              t: [6, 9, 22],     mid: [10, 16, 36],   b: [7, 10, 22] },
        { m: tahajjud,       t: [11, 16, 40],   mid: [20, 28, 60],   b: [12, 18, 38] },
        { m: fajr,           t: [24, 24, 58],   mid: [58, 42, 82],   b: [28, 24, 48] },
        { m: sunrise - 4,    t: [36, 56, 98],   mid: [118, 78, 72],  b: [56, 44, 52] },
        { m: sunrise + 55,   t: [20, 68, 118],  mid: [36, 102, 148], b: [24, 62, 96] },
        { m: dhuhr,          t: [16, 62, 114],  mid: [28, 92, 142],  b: [18, 54, 88] },
        { m: asr,            t: [22, 54, 96],   mid: [52, 78, 108],  b: [38, 46, 64] },
        { m: maghrib - 24,   t: [38, 42, 78],   mid: [118, 68, 62],  b: [62, 38, 42] },
        { m: maghrib + 8,    t: [26, 24, 56],   mid: [68, 40, 66],   b: [30, 22, 42] },
        { m: isha,           t: [11, 16, 34],   mid: [18, 26, 52],   b: [12, 16, 32] },
        { m: 1440,           t: [6, 9, 22],     mid: [10, 16, 36],   b: [7, 10, 22] },
      ]).sort((a, b) => a.m - b.m);

      const applyOrbitalSkyAt = (min) => {
        const m = wrap1440(min);
        let lo = orbKeys[0];
        let hi = orbKeys[orbKeys.length - 1];
        for (let i = 0; i < orbKeys.length - 1; i++) {
          if (m >= orbKeys[i].m && m <= orbKeys[i + 1].m) {
            lo = orbKeys[i];
            hi = orbKeys[i + 1];
            break;
          }
        }
        const f = hi.m === lo.m ? 0 : Math.max(0, Math.min(1, (m - lo.m) / (hi.m - lo.m)));
        const s = f * f * (3 - 2 * f);
        const topC = lerpRgbArr(lo.t, hi.t, s);
        const midC = lerpRgbArr(lo.mid, hi.mid, s);
        const botC = lerpRgbArr(lo.b, hi.b, s);
        stage.style.background = `linear-gradient(180deg, rgb(${topC[0]},${topC[1]},${topC[2]}) 0%, rgb(${midC[0]},${midC[1]},${midC[2]}) 58%, rgb(${botC[0]},${botC[1]},${botC[2]}) 100%)`;
        if (isLightSurface) {
          const lum = (topC[0] * 0.299 + topC[1] * 0.587 + topC[2] * 0.114) / 255;
          stage.classList.toggle('is-dark-sky', lum < 0.54);
        }
      };

      const phaseForOrbitalMin = (min) => {
        const m = wrap1440(min);
        if (m >= sunrise && m <= maghrib) {
          if (m < sunrise + 75) return { label: 'Morning · Ḍuḥā Rising', isDaylight: true };
          if (m < dhuhr) return { label: 'Forenoon · Ḍuḥā Sun', isDaylight: true };
          if (m < asr) return { label: 'Solar Zenith · Ẓuhr', isDaylight: true };
          if (m < maghrib - 35) return { label: 'Golden Hour · ʿAṣr', isDaylight: true };
          return { label: 'Approaching Maghrib', isDaylight: true };
        }
        if (m >= maghrib && m < isha) return { label: 'Twilight Dusk · Maghrib', isDaylight: false };
        if (m >= fajr && m < sunrise) return { label: 'Pre-Dawn Glow · Fajr', isDaylight: false };
        if (m >= 1410 || m < 40) return { label: 'Midnight · Deep Night', isDaylight: false };
        const inTahajjud = tahajjud < fajr ? (m >= tahajjud && m < fajr) : (m >= tahajjud || m < fajr);
        if (inTahajjud) return { label: 'Tahajjud · Last ⅓', isDaylight: false };
        return { label: 'Nocturnal Watch · ʿIshāʾ', isDaylight: false };
      };

      let curMin = wrap1440(liveMin);
      let targetMin = curMin;
      let rafId = 0;

      const applyOrbitalVisualAt = (min) => {
        const m = wrap1440(min);
        const sunP = orbitPos(m);
        const moonP = orbitPos(m + 720);
        const shadowRot = (sunP.deg + 180).toFixed(1);
        if (orbitSun) orbitSun.setAttribute('transform', `translate(${sunP.x.toFixed(1)}, ${sunP.y.toFixed(1)})`);
        if (orbitMoon) orbitMoon.setAttribute('transform', `translate(${moonP.x.toFixed(1)}, ${moonP.y.toFixed(1)})`);
        if (orbitRay) {
          orbitRay.setAttribute('x2', sunP.x.toFixed(1));
          orbitRay.setAttribute('y2', sunP.y.toFixed(1));
        }
        if (shadowGroup) shadowGroup.setAttribute('transform', `rotate(${shadowRot} ${cx} ${cy})`);
        updateOrbitTrailAt(m);
        updateLabelOcclusion(sunP, moonP);

        let dayFactor = 0;
        if (m >= sunrise + 18 && m <= maghrib - 18) dayFactor = 1;
        else if (m > sunrise - 18 && m < sunrise + 18) dayFactor = (m - (sunrise - 18)) / 36;
        else if (m > maghrib - 18 && m < maghrib + 18) dayFactor = ((maghrib + 18) - m) / 36;
        const nightFactor = 1 - dayFactor;
        if (starsLayer) starsLayer.style.opacity = (0.22 + nightFactor * 0.72).toFixed(3);
        applyOrbitalSkyAt(m);
      };

      applyOrbitalSkyAt(curMin);
      updateOrbitTrailAt(curMin);

      const orbitEase = makeEaser(95);
      const tickOrbitAnim = () => {
        if (!document.body.contains(stage)) {
          rafId = 0;
          return;
        }
        const diff = ((targetMin - curMin + 720) % 1440 + 1440) % 1440 - 720;
        if (Math.abs(diff) < 0.35) {
          curMin = wrap1440(targetMin);
          applyOrbitalVisualAt(curMin);
          rafId = 0;
          orbitEase.reset();
          return;
        }
        curMin = wrap1440(curMin + diff * orbitEase.k());
        applyOrbitalVisualAt(curMin);
        rafId = requestAnimationFrame(tickOrbitAnim);
      };

      // immediate: direct manipulation while dragging (the body stays under the finger);
      // otherwise glide (taps on prayer nodes, ↺ Live).
      let directRaf = 0;
      const animateOrbitTo = (min, immediate) => {
        targetMin = wrap1440(min);
        if (immediate || document.documentElement.getAttribute('data-motion') === 'reduced') {
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; orbitEase.reset(); }
          curMin = targetMin;
          if (!directRaf) directRaf = requestAnimationFrame(() => { directRaf = 0; applyOrbitalVisualAt(curMin); });
          return;
        }
        if (!rafId) rafId = requestAnimationFrame(tickOrbitAnim);
      };

      const setOrbitScrubMin = (min, customLabel, immediate) => {
        const m = wrap1440(min);
        animateOrbitTo(m, immediate);
        const ph = phaseForOrbitalMin(m);
        if (lblEl) lblEl.textContent = customLabel || ph.label;
        if (statEl) statEl.textContent = `${I.formatMinutes(Math.round(m) % 1440, settings.use24h)} · 24h Orbit`;
        if (dotEl) {
          dotEl.classList.toggle('is-sun', ph.isDaylight);
          dotEl.classList.toggle('is-moon', !ph.isDaylight);
        }
        if (resetBtn) resetBtn.style.display = 'inline-flex';
        stage.classList.add('is-scrubbing');
      };

      const resetOrbitLive = () => {
        animateOrbitTo(liveMin);
        if (lblEl) lblEl.textContent = origLabel;
        if (statEl) statEl.textContent = origStat;
        if (dotEl) {
          dotEl.classList.toggle('is-sun', origIsSun);
          dotEl.classList.toggle('is-moon', !origIsSun);
        }
        if (resetBtn) resetBtn.style.display = 'none';
        stage.classList.remove('is-scrubbing');
      };

      if (resetBtn) {
        resetBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          resetOrbitLive();
          window.MizanArt.playSound('bead');
        });
      }

      stage.querySelectorAll('[data-cel-node]').forEach(node => {
        node.addEventListener('click', (e) => {
          e.stopPropagation();
          const m = parseFloat(node.getAttribute('data-cel-min'));
          const safeMin = Number.isFinite(m) ? m : fajr;
          const nm = node.getAttribute('data-cel-name') || 'Prayer';
          const tm = node.getAttribute('data-cel-time') || I.formatMinutes(Math.round(safeMin) % 1440, settings.use24h);
          setOrbitScrubMin(safeMin, `${nm} · ${tm}`);
          window.MizanArt.playSound('bead');
        });
      });

      // Grab model: press on the Sun or the Moon to pick THAT body up; it then stays exactly under
      // the pointer (keeping the grab offset, so it never jumps). Pressing elsewhere on the sky
      // glides the Sun to that point, and the drag continues 1:1 from there.
      let dragging = false;
      let grabOffset = 0;      // body minutes − pointer minutes at grab time
      let grabBodyShift = 0;   // 0 = Sun, 720 = Moon (the Moon sits 12 h opposite)
      const pointerMinAt = (clientX, clientY) => {
        if (!svg) return null;
        const p = svgPointFromClient(svg, clientX, clientY);
        if (!p) return null;
        const ang = Math.atan2((p.y - cy) / ry, (p.x - cx) / rx);
        const frac = (((ang + Math.PI / 2) / (Math.PI * 2)) % 1 + 1) % 1;
        return { min: dhuhrRef + frac * 1440, p };
      };
      const wrapDiff = (a) => (((a + 720) % 1440) + 1440) % 1440 - 720;
      const BODY_GRAB_R = 26;

      if (svg) {
        svg.addEventListener('pointerdown', (e) => {
          if (e.target.closest('[data-cel-node]')) return;
          const at = pointerMinAt(e.clientX, e.clientY);
          if (!at) return;
          e.preventDefault();
          dragging = true;
          try { svg.setPointerCapture(e.pointerId); } catch (_) {}
          const sunP = orbitPos(curMin);
          const moonP = orbitPos(curMin + 720);
          const dSun = Math.hypot(at.p.x - sunP.x, at.p.y - sunP.y);
          const dMoon = Math.hypot(at.p.x - moonP.x, at.p.y - moonP.y);
          if (dMoon < BODY_GRAB_R && dMoon < dSun) {
            grabBodyShift = 720;
            grabOffset = wrapDiff((curMin + 720) - at.min);
            stage.classList.add('is-grabbing');
          } else if (dSun < BODY_GRAB_R) {
            grabBodyShift = 0;
            grabOffset = wrapDiff(curMin - at.min);
            stage.classList.add('is-grabbing');
          } else {
            grabBodyShift = 0;
            grabOffset = 0;
            setOrbitScrubMin(at.min); // glide to the pressed point
            return;
          }
          setOrbitScrubMin(at.min + grabOffset - grabBodyShift, null, true);
        });
        svg.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const at = pointerMinAt(e.clientX, e.clientY);
          if (at) setOrbitScrubMin(at.min + grabOffset - grabBodyShift, null, true);
        });
        const endDrag = () => { dragging = false; stage.classList.remove('is-grabbing'); };
        svg.addEventListener('pointerup', endDrag);
        svg.addEventListener('pointercancel', endDrag);
      }
      return;
    }

    // =========================================================================
    // MODE A: HORIZON ARC OBSERVATORY INTERACTIVE CONTROLLER
    // =========================================================================
    const bodyG = document.getElementById('celestialBodyNode');
    const sunOrb = document.getElementById('celSunOrb');
    const moonOrb = document.getElementById('celMoonOrb');
    const horizonCast = document.getElementById('celHorizonCast');
    const cloudsLayer = document.getElementById('celCloudsLayer');

    const tStart = fajr - 35;
    const tEnd = isha + 45;
    const span = Math.max(1, tEnd - tStart);
    const W = 580, padX = 40, horizonY = 122, peakY = 30;

    const cloudKeys = [
      { m: tStart,        rgb: [176, 202, 245], op: 0.14 },
      { m: fajr,          rgb: [232, 198, 236], op: 0.28 },
      { m: sunrise - 2,   rgb: [255, 214, 172], op: 0.40 },
      { m: sunrise + 55,  rgb: [255, 243, 224], op: 0.36 },
      { m: dhuhr,         rgb: [255, 255, 255], op: 0.34 },
      { m: asr,           rgb: [255, 240, 210], op: 0.39 },
      { m: maghrib - 20,  rgb: [255, 204, 152], op: 0.46 },
      { m: maghrib + 10,  rgb: [228, 186, 226], op: 0.28 },
      { m: isha,          rgb: [178, 204, 246], op: 0.16 },
      { m: tEnd,          rgb: [170, 196, 242], op: 0.13 },
    ];

    const applyCloudsAt = (min) => {
      if (!cloudsLayer) return;
      let lo = cloudKeys[0];
      let hi = cloudKeys[cloudKeys.length - 1];
      for (let i = 0; i < cloudKeys.length - 1; i++) {
        if (min >= cloudKeys[i].m && min <= cloudKeys[i + 1].m) {
          lo = cloudKeys[i];
          hi = cloudKeys[i + 1];
          break;
        }
      }
      const f = hi.m === lo.m ? 0 : Math.max(0, Math.min(1, (min - lo.m) / (hi.m - lo.m)));
      const s = f * f * (3 - 2 * f);
      const rgb = lerpRgbArr(lo.rgb, hi.rgb, s);
      const op = lo.op + (hi.op - lo.op) * s;
      cloudsLayer.style.color = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      cloudsLayer.style.opacity = op.toFixed(3);
    };

    // Continuous RGB Sky Keyframes — melts pixel-smoothly across the entire 24h cycle (ZERO snapping!)
    const skyKeys = isLightSurface ? [
      { m: tStart,          t: [18, 28, 56],   mid: [32, 46, 86],   b: [24, 34, 62] },
      { m: fajr,            t: [44, 58, 108],  mid: [112, 92, 138], b: [72, 66, 102] },
      { m: sunrise - 4,     t: [82, 136, 206], mid: [212, 178, 152],b: [192, 168, 146] },
      { m: sunrise + 55,    t: [148, 212, 248],mid: [204, 238, 255],b: [224, 246, 252] },
      { m: dhuhr,           t: [158, 218, 250],mid: [210, 242, 255],b: [226, 248, 244] },
      { m: asr,             t: [146, 206, 242],mid: [218, 236, 246],b: [236, 232, 216] },
      { m: maghrib - 24,    t: [118, 152, 208],mid: [224, 176, 138],b: [212, 158, 124] },
      { m: maghrib + 8,     t: [48, 52, 104],  mid: [134, 86, 118], b: [68, 52, 88] },
      { m: isha,            t: [16, 24, 52],   mid: [26, 38, 74],   b: [18, 26, 50] },
      { m: tEnd,            t: [12, 18, 42],   mid: [20, 30, 62],   b: [14, 20, 42] },
    ] : [
      { m: tStart,          t: [9, 13, 28],    mid: [14, 21, 44],   b: [10, 14, 28] },
      { m: fajr,            t: [24, 24, 58],   mid: [58, 42, 82],   b: [28, 24, 48] },
      { m: sunrise - 4,     t: [36, 56, 98],   mid: [118, 78, 72],  b: [56, 44, 52] },
      { m: sunrise + 55,    t: [20, 68, 118],  mid: [36, 102, 148], b: [24, 62, 96] },
      { m: dhuhr,           t: [16, 62, 114],  mid: [28, 92, 142],  b: [18, 54, 88] },
      { m: asr,             t: [22, 54, 96],   mid: [52, 78, 108],  b: [38, 46, 64] },
      { m: maghrib - 24,    t: [38, 42, 78],   mid: [118, 68, 62],  b: [62, 38, 42] },
      { m: maghrib + 8,     t: [26, 24, 56],   mid: [68, 40, 66],   b: [30, 22, 42] },
      { m: isha,            t: [11, 16, 34],   mid: [18, 26, 52],   b: [12, 16, 32] },
      { m: tEnd,            t: [8, 12, 26],    mid: [13, 19, 40],   b: [9, 13, 25] },
    ];

    const applySkyAt = (min) => {
      let lo = skyKeys[0];
      let hi = skyKeys[skyKeys.length - 1];
      for (let i = 0; i < skyKeys.length - 1; i++) {
        if (min >= skyKeys[i].m && min <= skyKeys[i + 1].m) {
          lo = skyKeys[i];
          hi = skyKeys[i + 1];
          break;
        }
      }
      const f = hi.m === lo.m ? 0 : Math.max(0, Math.min(1, (min - lo.m) / (hi.m - lo.m)));
      // Smoothstep easing for extra organic atmospheric blending
      const s = f * f * (3 - 2 * f);
      const topC = lerpRgbArr(lo.t, hi.t, s);
      const midC = lerpRgbArr(lo.mid, hi.mid, s);
      const botC = lerpRgbArr(lo.b, hi.b, s);
      stage.style.background = `linear-gradient(180deg, rgb(${topC[0]},${topC[1]},${topC[2]}) 0%, rgb(${midC[0]},${midC[1]},${midC[2]}) 58%, rgb(${botC[0]},${botC[1]},${botC[2]}) 100%)`;
      // Ensure HUD & arc labels automatically stay legible if light theme scrubs into night!
      if (isLightSurface) {
        const lum = (topC[0] * 0.299 + topC[1] * 0.587 + topC[2] * 0.114) / 255;
        stage.classList.toggle('is-dark-sky', lum < 0.54);
      }
      applyCloudsAt(min);
    };

    const posForMin = (min) => {
      const u = Math.max(0, Math.min(1, (min - tStart) / span));
      const x = padX + u * (W - padX * 2);
      const sunSpan = Math.max(1, maghrib - sunrise);
      let y;
      if (min >= sunrise && min <= maghrib) {
        const su = (min - sunrise) / sunSpan;
        y = horizonY - Math.sin(su * Math.PI) * (horizonY - peakY);
      } else if (min < sunrise) {
        const pre = (sunrise - min) / Math.max(1, sunrise - tStart);
        y = horizonY + Math.sin(Math.min(1, pre) * Math.PI * 0.5) * 14;
      } else {
        const post = (min - maghrib) / Math.max(1, tEnd - maghrib);
        y = horizonY + Math.sin(Math.min(1, post) * Math.PI * 0.5) * 14;
      }
      return { x, y, u };
    };

    // Smooth physics-interpolated celestial rendering (zero snapping!)
    let curMin = Math.max(tStart, Math.min(tEnd, liveMin));
    let targetMin = curMin;
    let rafId = 0;

    const applyVisualAt = (min) => {
      const pos = posForMin(min);
      if (bodyG) {
        bodyG.setAttribute('transform', `translate(${pos.x.toFixed(2)}, ${pos.y.toFixed(2)})`);
      }
      if (horizonCast) {
        horizonCast.setAttribute('cx', pos.x.toFixed(1));
      }
      // Realistic day/night crossfade over a 36-minute twilight window around Sunrise & Maghrib
      let dayFactor = 0;
      if (min >= sunrise + 18 && min <= maghrib - 18) {
        dayFactor = 1;
      } else if (min > sunrise - 18 && min < sunrise + 18) {
        dayFactor = (min - (sunrise - 18)) / 36;
      } else if (min > maghrib - 18 && min < maghrib + 18) {
        dayFactor = ((maghrib + 18) - min) / 36;
      }
      const nightFactor = 1 - dayFactor;
      if (sunOrb) sunOrb.style.opacity = dayFactor.toFixed(3);
      if (moonOrb) moonOrb.style.opacity = nightFactor.toFixed(3);
      if (starsLayer) starsLayer.style.opacity = Math.max(0.03, nightFactor * 0.92).toFixed(3);
      if (horizonCast) horizonCast.style.opacity = (0.32 + dayFactor * 0.36).toFixed(3);
      applySkyAt(min);
    };

    // Paint initial smooth sky gradient immediately on load so scrubbing starts with ZERO jump!
    applySkyAt(curMin);

    const arcEase = makeEaser(100);
    const tickAnim = () => {
      if (!document.body.contains(stage)) {
        rafId = 0;
        return;
      }
      const diff = targetMin - curMin;
      if (Math.abs(diff) < 0.25) {
        curMin = targetMin;
        applyVisualAt(curMin);
        rafId = 0;
        arcEase.reset();
        return;
      }
      curMin += diff * arcEase.k();
      applyVisualAt(curMin);
      rafId = requestAnimationFrame(tickAnim);
    };

    let directRaf = 0;
    const animateTo = (min, immediate) => {
      targetMin = Math.max(tStart, Math.min(tEnd, min));
      if (immediate || document.documentElement.getAttribute('data-motion') === 'reduced') {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; arcEase.reset(); }
        curMin = targetMin;
        if (!directRaf) directRaf = requestAnimationFrame(() => { directRaf = 0; applyVisualAt(curMin); });
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(tickAnim);
    };

    const setScrubMin = (min, customLabel, customStat, immediate) => {
      const clamped = Math.max(tStart, Math.min(tEnd, min));
      animateTo(clamped, immediate);
      const u = (clamped - tStart) / span;
      const pct = Math.round(u * 100);
      if (lblEl) lblEl.textContent = customLabel || `Sky Preview · ${I.formatMinutes(Math.round(clamped), settings.use24h)}`;
      if (statEl) statEl.textContent = customStat || `${pct}% across arc`;
      if (resetBtn) resetBtn.style.display = 'inline-flex';
      stage.classList.add('is-scrubbing');
    };

    const resetLive = () => {
      animateTo(liveMin);
      if (lblEl) lblEl.textContent = origLabel;
      if (statEl) statEl.textContent = origStat;
      if (resetBtn) resetBtn.style.display = 'none';
      stage.classList.remove('is-scrubbing');
    };

    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetLive();
        window.MizanArt.playSound('bead');
      });
    }

    stage.querySelectorAll('[data-cel-node]').forEach(node => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        const m = parseFloat(node.getAttribute('data-cel-min')) || fajr;
        const nm = node.getAttribute('data-cel-name') || 'Prayer';
        const tm = node.getAttribute('data-cel-time') || '';
        setScrubMin(m, `${nm} · ${tm}`, 'Prayer Window');
        window.MizanArt.playSound('bead');
      });
    });

    let dragging = false;
    const scrubFromClientX = (clientX, immediate) => {
      if (!svg) return;
      const p = svgPointFromClient(svg, clientX, 0);
      let u;
      if (p) {
        u = (p.x - padX) / (W - padX * 2);
      } else {
        const r = svg.getBoundingClientRect();
        if (!r.width) return;
        u = (clientX - r.left) / r.width;
      }
      u = Math.max(0, Math.min(1, u));
      setScrubMin(tStart + u * span, null, null, immediate);
    };

    if (svg) {
      svg.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-cel-node]')) return;
        e.preventDefault();
        dragging = true;
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
        scrubFromClientX(e.clientX);
      });
      svg.addEventListener('pointermove', (e) => {
        // While dragging the body follows the pointer 1:1 (no easing lag)
        if (dragging) scrubFromClientX(e.clientX, true);
      });
      svg.addEventListener('pointerup', () => { dragging = false; });
      svg.addEventListener('pointercancel', () => { dragging = false; });
    }
  }

  // =========================================================================
  // VIEW-SPECIFIC EVENT BINDINGS
  // =========================================================================
  function bindViewSpecificHandlers() {
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    bindCelestialInteractive();
    document.querySelectorAll('.dd-matrix-scroll').forEach(el => {
      onceBind(el, () => {
        el.scrollLeft = el.scrollWidth;
      });
    });

    onceBind(document.getElementById('quickTaskForm'), (quickForm) => {
      quickForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('quickTaskInput');
        const title = (inp.value || '').trim();
        if (!title) return;
        const id = S.uid('t');
        S.put(`task:${id}`, 'task', {
          id,
          title,
          date: ctx.selectedDate,
          time: '',
          category: 'Personal',
          recurrence: 'none',
          done: false,
        }, false);
        inp.value = '';
        window.MizanArt.playSound('bead');
        haptic('light');
        render();
      });
    });

    // Inline Quick Subtask Form (seamless single-click step entry)
    document.querySelectorAll('[data-subtask-form]').forEach(subForm => {
      onceBind(subForm, () => {
        const inp = subForm.querySelector('.subtask-quick-input');
        if (inp) {
          requestAnimationFrame(() => inp.focus());
          inp.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ctx.addingSubtaskFor = null;
              render();
            }
          });
        }
        subForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const tid = subForm.getAttribute('data-subtask-form');
          const curInp = subForm.querySelector('.subtask-quick-input');
          const title = curInp ? curInp.value.trim() : '';
          if (!title) return;
          S.addSubtask(tid, title);
          if (curInp) curInp.value = '';
          if (ctx.collapsedTasks) delete ctx.collapsedTasks[tid];
          window.MizanArt.playSound('bead');
          haptic('light');
          render();
        });
      });
    });

    // Inline Quick Farḍ Prayer Subtask Form (auto-focus + Esc to close)
    document.querySelectorAll('[data-prayer-sub-form]').forEach(pSubForm => {
      onceBind(pSubForm, () => {
        const inp = pSubForm.querySelector('#inlinePrayerSubInput, .subtask-quick-input');
        if (inp) {
          requestAnimationFrame(() => inp.focus());
          inp.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ctx.addingPrayerSubFor = null;
              render();
            }
          });
        }
        pSubForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const pid = pSubForm.getAttribute('data-prayer-sub-form');
          const curInp = pSubForm.querySelector('#inlinePrayerSubInput, .subtask-quick-input');
          const title = curInp ? curInp.value.trim() : '';
          if (!title) return;
          S.addPrayerSubtask(pid, title);
          if (curInp) curInp.value = '';
          if (ctx.collapsedPrayerSubs) delete ctx.collapsedPrayerSubs[pid];
          window.MizanArt.playSound('bead');
          haptic('light');
          render();
        });
      });
    });

    // Inline Quick Daily Deed Subtask Form (auto-focus + Esc to close)
    document.querySelectorAll('[data-deed-sub-form]').forEach(dSubForm => {
      onceBind(dSubForm, () => {
        const inp = dSubForm.querySelector('#inlineDeedSubInput, .subtask-quick-input');
        if (inp) {
          requestAnimationFrame(() => inp.focus());
          inp.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ctx.addingDeedSubFor = null;
              render();
            }
          });
        }
        dSubForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const did = dSubForm.getAttribute('data-deed-sub-form');
          const curInp = dSubForm.querySelector('#inlineDeedSubInput, .subtask-quick-input');
          const title = curInp ? curInp.value.trim() : '';
          if (!title) return;
          S.addDeedSubtask(did, title);
          if (curInp) curInp.value = '';
          if (ctx.collapsedDeedSubs) delete ctx.collapsedDeedSubs[did];
          window.MizanArt.playSound('bead');
          haptic('light');
          render();
        });
      });
    });

    // Inline Quick Habit Subtask Form (auto-focus + Esc to close)
    document.querySelectorAll('[data-habit-sub-form]').forEach(hSubForm => {
      onceBind(hSubForm, () => {
        const inp = hSubForm.querySelector('#inlineHabitSubInput, .subtask-quick-input');
        if (inp) {
          requestAnimationFrame(() => inp.focus());
          inp.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ctx.addingHabitSubFor = null;
              render();
            }
          });
        }
        hSubForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const hid = hSubForm.getAttribute('data-habit-sub-form');
          const curInp = hSubForm.querySelector('#inlineHabitSubInput, .subtask-quick-input');
          const title = curInp ? curInp.value.trim() : '';
          if (!title) return;
          S.addHabitSubtask(hid, title);
          if (curInp) curInp.value = '';
          if (ctx.collapsedHabitSubs) delete ctx.collapsedHabitSubs[hid];
          window.MizanArt.playSound('bead');
          haptic('light');
          render();
        });
      });
    });

    // Editable Setting Text Inputs (e.g. Habit Guardrail Labels in BOTH Habits Drawer & Settings)
    document.querySelectorAll('[data-setting-text]').forEach(inp => {
      onceBind(inp, () => {
        const key = inp.getAttribute('data-setting-text');
        if (!key) return;
        let debTimer = null;
        const commitVal = (shouldRender, toastMsg) => {
          const val = (inp.value || '').trim().slice(0, 32);
          S.updateSettings({ [key]: val });
          if (shouldRender && ctx.tab !== 'settings') {
            render();
          }
          if (toastMsg) showToast(toastMsg);
        };
        inp.addEventListener('input', () => {
          clearTimeout(debTimer);
          debTimer = setTimeout(() => commitVal(ctx.tab === 'habits', ''), 260);
        });
        inp.addEventListener('change', () => {
          clearTimeout(debTimer);
          commitVal(true, 'Custom label saved');
        });
        inp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            clearTimeout(debTimer);
            commitVal(true, 'Custom label saved');
          }
        });
      });
    });

    onceBind(document.getElementById('tasbihSelect'), (tasbihSel) => {
      tasbihSel.addEventListener('change', () => {
        ctx.tasbihId = tasbihSel.value;
        ctx.tasbihCount = 0;
        render();
      });
    });

    onceBind(document.getElementById('reflectForm'), (refForm) => {
      refForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cur = S.getReflection(ctx.selectedDate) || {};
        S.setReflection(ctx.selectedDate, {
          mood: cur.mood || '',
          gratitude: document.getElementById('refGratitude').value.trim(),
          improve: document.getElementById('refImprove').value.trim(),
          dua: document.getElementById('refDua').value.trim(),
        });
        window.MizanArt.playSound('check');
        haptic('done');
        render();
        showToast('Reflection saved. May your night be peaceful.');
      });
    });

    // Expanded Reflect Live Journal Search (zero focus/cursor loss; pure DOM .hidden filtering!)
    onceBind(document.getElementById('reflectSearchInput'), (refSearchInp) => {
      const renderedQuery = String(ctx.reflectSearch || '').trim().toLowerCase();
      const applyReflectFilter = () => {
        const raw = refSearchInp.value;
        ctx.reflectSearch = raw;
        const q = raw.trim().toLowerCase();
        if (renderedQuery && (!q || !q.includes(renderedQuery))) {
          render();
          return;
        }
        const list = document.getElementById('pastReflectionsList');
        if (!list) return;
        const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
        const cards = list.querySelectorAll('[data-reflect-entry], .reflect-entry-card');
        let vis = 0;
        cards.forEach(card => {
          const hay = (card.getAttribute('data-rsearch') || card.textContent || '').toLowerCase();
          const ok = !tokens.length || tokens.every(tok => hay.includes(tok));
          card.hidden = !ok;
          if (ok) vis++;
        });
        let noMatch = document.getElementById('reflectLiveNoMatch');
        if (cards.length > 0 && vis === 0 && q) {
          if (!noMatch) {
            noMatch = document.createElement('div');
            noMatch.id = 'reflectLiveNoMatch';
            noMatch.className = 'empty-note';
            noMatch.textContent = 'No matching reflections — try another word or clear search.';
            list.appendChild(noMatch);
          }
          noMatch.hidden = false;
        } else if (noMatch) {
          noMatch.hidden = true;
        }
      };
      refSearchInp.addEventListener('input', applyReflectFilter);
      refSearchInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && refSearchInp.value) {
          ev.preventDefault();
          refSearchInp.value = '';
          applyReflectFilter();
        }
      });
    });

    onceBind(document.getElementById('userNameInput'), (nameInp) => {
      nameInp.addEventListener('change', () => {
        S.updateSettings({ userName: nameInp.value.trim() });
        showToast(nameInp.value.trim() ? `Salām updated for ${nameInp.value.trim()}` : 'Greeting reset');
      });
    });

    onceBind(document.getElementById('appTitleInput'), (appTitleInp) => {
      appTitleInp.addEventListener('change', () => {
        const val = appTitleInp.value.trim() || 'Mīzān';
        S.updateSettings({ appTitle: val });
        applyTheme(true);
        showToast(`Sanctuary title set to "${val}"`);
      });
    });

    onceBind(document.getElementById('worldCitySelect'), (worldCitySel) => {
      worldCitySel.addEventListener('change', () => {
        const cid = worldCitySel.value;
        const city = (I.WORLD_CITIES || []).find(c => c.id === cid);
        if (city) {
          S.updateSettings({
            worldCityId: city.id,
            worldCityName: city.name,
            worldLat: city.lat,
            worldLng: city.lng,
            worldTz: city.tz,
            worldMethod: city.method || 'mwl',
          });
          syncAndroidPrayerAlarms();
          render();
          showToast(`Worldwide timetable set to ${city.name}`);
        } else {
          S.updateSettings({ worldCityId: 'custom' });
          render();
        }
      });
    });

    onceBind(document.getElementById('worldMethodSelect'), (worldMethodSel) => {
      worldMethodSel.addEventListener('change', () => {
        S.updateSettings({ worldMethod: worldMethodSel.value || 'mwl' });
        syncAndroidPrayerAlarms();
        render();
        showToast('Calculation method updated');
      });
    });

    for (const [id, key] of [
      ['worldCustomFajr', 'worldCustomFajr'],
      ['worldCustomIsha', 'worldCustomIsha'],
      ['worldLatInput', 'worldLat'],
      ['worldLngInput', 'worldLng'],
      ['worldTzInput', 'worldTz'],
    ]) {
      onceBind(document.getElementById(id), (inp) => {
        inp.addEventListener('change', () => {
          const num = parseFloat(inp.value);
          if (!Number.isFinite(num)) return;
          const patch = { [key]: num };
          if (key === 'worldLat' || key === 'worldLng' || key === 'worldTz') {
            patch.worldCityId = 'custom';
            patch.worldCityName = 'Custom Coordinates';
          }
          S.updateSettings(patch);
          syncAndroidPrayerAlarms();
          render();
        });
      });
    }

    onceBind(document.getElementById('acjuDistrictSelect'), (distSel) => {
      distSel.addEventListener('change', () => {
        S.updateSettings({ districtId: distSel.value });
        syncAndroidPrayerAlarms();
        render();
        showToast('ACJU Sri Lanka region updated');
      });
    });

    onceBind(document.getElementById('highRiseSelect'), (hrSel) => {
      hrSel.addEventListener('change', () => {
        S.updateSettings({ highRiseTier: hrSel.value });
        syncAndroidPrayerAlarms();
        render();
        showToast('ACJU elevation adjustment updated');
      });
    });

    onceBind(document.getElementById('masjidSelect'), (masjidSel) => {
      masjidSel.addEventListener('change', () => {
        const id = masjidSel.value;
        const m = window.MizanMasjids ? window.MizanMasjids.getById(id) : null;
        const patch = { masjidId: id };
        if (m && m.id !== 'custom' && m.iqamah) {
          const curIq = Object.assign({}, S.getSettings().iqamah || {});
          for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
            curIq[p] = Object.assign({ mode: 'offset', offset: 15, fixed: '12:30' }, curIq[p] || {}, {
              mode: 'offset',
              offset: m.iqamah[p] != null ? m.iqamah[p] : 15,
            });
          }
          patch.iqamah = curIq;
        }
        S.updateSettings(patch);
        syncAndroidPrayerAlarms();
        render();
        showToast(m && m.id !== 'custom' ? `Masjid selected: ${m.name}` : 'Switched to Custom Masjid');
      });
    });

    onceBind(document.getElementById('customMasjidInput'), (custMasjidInp) => {
      custMasjidInp.addEventListener('change', () => {
        S.updateSettings({ customMasjidName: custMasjidInp.value.trim() });
        syncAndroidPrayerAlarms();
        showToast('Custom Masjid name saved');
      });
    });

    document.querySelectorAll('[data-iqamah-fixed]').forEach(inp => {
      onceBind(inp, () => {
        inp.addEventListener('change', () => {
          const pid = inp.getAttribute('data-iqamah-fixed');
          const curIq = Object.assign({}, S.getSettings().iqamah || {});
          curIq[pid] = Object.assign({ mode: 'fixed', offset: 15, fixed: '12:30' }, curIq[pid] || {}, {
            mode: 'fixed',
            fixed: inp.value || '12:30',
          });
          S.updateSettings({ iqamah: curIq });
          syncAndroidPrayerAlarms();
          render();
          showToast(`Fixed Iqāmah updated for ${pid.toUpperCase()}`);
        });
      });
    });

    onceBind(document.getElementById('qiblahSimSlider'), (qSim) => {
      qSim.addEventListener('input', () => {
        updateQiblahDom(parseFloat(qSim.value) || 0);
      });
    });

    onceBind(document.getElementById('customColorPicker'), (colorPick) => {
      colorPick.addEventListener('input', () => {
        const curSurf = S.getSettings().surface;
        S.updateSettings({ accent: colorPick.value, themePreset: curSurf === 'liquid-glass' ? 'liquid-glass' : 'custom' });
        applyTheme();
        syncSettingsControlsInPlace(colorPick);
      });
      colorPick.addEventListener('change', () => {
        applyTheme();
        syncSettingsControlsInPlace(colorPick);
      });
    });

    onceBind(document.getElementById('pairForm'), (pairForm) => {
      const urlInp = document.getElementById('syncUrlInput');
      const tokInp = document.getElementById('syncTokenInput');
      urlInp.addEventListener('input', () => {
        const parsed = window.MizanSync.parsePairString(urlInp.value);
        if (parsed) {
          urlInp.value = parsed.syncUrl;
          tokInp.value = parsed.syncToken;
        }
      });
      pairForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showToast('Connecting to PC over Wi-Fi…');
        const res = await window.MizanSync.pairAndTest(urlInp.value, tokInp.value);
        if (res.ok) {
          window.MizanArt.playSound('celebrate');
          haptic('done');
          showToast(`Paired & synced! (${res.merged || 0} updated)`);
        } else {
          showToast(res.error || 'Could not pair');
        }
        render();
      });
    });

    onceBind(document.getElementById('importBackupInput'), (impInp) => {
      impInp.addEventListener('change', async () => {
        const file = impInp.files && impInp.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const recs = Array.isArray(parsed.records) ? parsed.records : (Array.isArray(parsed) ? parsed : []);
          const count = await S.restoreBackupRecords(recs);
          applyTheme(true);
          syncAndroidPrayerAlarms();
          render();
          showToast(`Loaded & restored ${count} records cleanly!`);
        } catch (_) {
          showToast('Invalid JSON backup file');
        }
      });
    });

    // Settings Live Search (expands cleanly without flashing on re-render; stays open while clicking inside Settings!)
    onceBind(document.getElementById('settingsPageRoot'), (sPageRoot) => {
      sPageRoot.addEventListener('pointerdown', () => {
        lastSettingsPointerDownAt = Date.now();
      }, true);
    });
    const sSearch = document.getElementById('settingsSearchInput');
    if (sSearch) {
      if (ctx.settingsQuery) applySettingsSearchFilter(ctx.settingsQuery);
      onceBind(sSearch, () => {
        sSearch.addEventListener('focus', () => {
          ctx.settingsSearchOpen = true;
          const nb = document.getElementById('settingsNavBar');
          if (nb) nb.classList.add('is-search-open');
        });
        sSearch.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape') {
            ev.preventDefault();
            sSearch.value = '';
            ctx.settingsQuery = '';
            ctx.settingsSearchOpen = false;
            const nb = document.getElementById('settingsNavBar');
            if (nb) nb.classList.remove('is-search-open', 'is-search-animating');
            applySettingsSearchFilter('');
            sSearch.blur();
          }
        });
        sSearch.addEventListener('blur', (ev) => {
          const nextTarget = ev.relatedTarget;
          const curRoot = document.getElementById('settingsPageRoot');
          if (nextTarget && curRoot && curRoot.contains(nextTarget)) return;
          if ((sSearch.value || '').trim() || (ctx.settingsQuery || '').trim()) return;
          setTimeout(() => {
            if (ctx.tab !== 'settings') return;
            if ((ctx.settingsQuery || '').trim()) return;
            if (Date.now() - lastSettingsPointerDownAt < 350) return;
            const liveInp = document.getElementById('settingsSearchInput');
            const liveRoot = document.getElementById('settingsPageRoot');
            if (liveInp && (document.activeElement === liveInp || (liveInp.value || '').trim())) return;
            if (liveRoot && document.activeElement && liveRoot.contains(document.activeElement)) return;
            ctx.settingsSearchOpen = false;
            const nb = document.getElementById('settingsNavBar');
            if (nb) nb.classList.remove('is-search-open', 'is-search-animating');
          }, 160);
        });
        sSearch.addEventListener('input', () => {
          const val = sSearch.value;
          ctx.settingsQuery = val;
          ctx.settingsSearchOpen = true;
          const nb = document.getElementById('settingsNavBar');
          if (nb) nb.classList.add('is-search-open');
          const hasLazyFolds = Boolean(val.trim() && document.querySelector('[data-lazy-fold]'));
          if ((val.trim() && ctx.settingsCat !== 'all') || hasLazyFolds) {
            ctx.settingsCat = 'all';
            render();
            const fresh = document.getElementById('settingsSearchInput');
            if (fresh) {
              if (document.activeElement !== fresh) fresh.focus();
              try { fresh.setSelectionRange(val.length, val.length); } catch (_) {}
              applySettingsSearchFilter(val);
            }
            return;
          }
          applySettingsSearchFilter(val);
        });
      });
    }

    // Clean Settings Dropdown Menus — Tier-1 <1ms in-place updates (ZERO page rebuild!)
    onceBind(document.getElementById('hijriOffsetSelect'), (hijriOffSel) => {
      hijriOffSel.addEventListener('change', () => {
        const v = parseInt(hijriOffSel.value, 10) || 0;
        S.updateSettings({ hijriOffset: v });
        render();
        showToast(`ACJU Hijri offset set to ${v >= 0 ? '+' : ''}${v}d`);
      });
    });

    onceBind(document.getElementById('surfaceSelect'), (surfSel) => {
      surfSel.addEventListener('change', () => {
        const surf = surfSel.value;
        S.updateSettings({ surface: surf, themePreset: surf === 'liquid-glass' ? 'liquid-glass' : 'custom' });
        applyTheme();
        window.MizanArt.playSound('bead');
        if (!syncSettingsControlsInPlace(surfSel)) render();
      });
    });

    document.querySelectorAll('[data-style-select]').forEach(sel => {
      onceBind(sel, () => {
        sel.addEventListener('change', () => {
          const key = sel.getAttribute('data-style-select');
          S.updateSettings({ [key]: sel.value });
          applyTheme();
          window.MizanArt.playSound('bead');
          if (!syncSettingsControlsInPlace(sel)) render();
        });
      });
    });

    onceBind(document.getElementById('notifPreSelect'), (notifPreSel) => {
      notifPreSel.addEventListener('change', () => {
        const cur = Object.assign({}, S.getSettings().notifications || {});
        cur.preMinutes = parseInt(notifPreSel.value, 10) || 0;
        S.updateSettings({ notifications: cur });
        syncAndroidPrayerAlarms();
        showToast(cur.preMinutes ? `Notifications set to ${cur.preMinutes}m before Adhān` : 'Notifications set to Adhān time');
      });
    });

    onceBind(document.getElementById('dndStartSelect'), (dndStartSel) => {
      dndStartSel.addEventListener('change', () => {
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        cur.startBeforeMin = parseInt(dndStartSel.value, 10) || 0;
        S.updateSettings({ autoSilent: cur });
        syncAndroidPrayerAlarms();
        showToast(cur.startBeforeMin ? `DND starts ${cur.startBeforeMin}m before Iqāmah` : 'DND starts at Iqāmah');
      });
    });

    onceBind(document.getElementById('backupFreqSelect'), (bkFreqSel) => {
      bkFreqSel.addEventListener('change', async () => {
        const freq = bkFreqSel.value || 'off';
        await syncBackupConfig({ enabled: freq !== 'off', frequency: freq });
        window.MizanArt.playSound('bead');
        render();
        showToast(freq === 'off' ? 'Scheduled auto-backup turned off' : `Auto-backup set to ${freq}`);
      });
    });

    // Live All-Island Sri Lanka Masjid Directory Filter (250+ Masjids by District + Search!)
    const mRegion = document.getElementById('masjidRegionFilter');
    const mFilter = document.getElementById('masjidFilterInput');
    const mSelect = document.getElementById('masjidSelect');
    if (mSelect && window.MizanMasjids) {
      const rebuildMasjidOptions = () => {
        const liveRegion = document.getElementById('masjidRegionFilter');
        const liveFilter = document.getElementById('masjidFilterInput');
        const liveSelect = document.getElementById('masjidSelect');
        if (!liveSelect) return;
        const reg = liveRegion ? liveRegion.value : 'ALL';
        const q = liveFilter ? liveFilter.value.trim().toLowerCase() : '';
        const curVal = S.getSettings().masjidId || 'custom';
        const list = window.MizanMasjids.LIST.filter(m => {
          if (m.id === 'custom' || m.id === curVal) return true;
          if (reg !== 'ALL' && window.MizanMasjids.getRegion(m) !== reg) return false;
          if (q && !`${m.name} ${m.area} ${m.address}`.toLowerCase().includes(q)) return false;
          return true;
        });
        const groups = {};
        for (const m of list) {
          if (!groups[m.area]) groups[m.area] = [];
          groups[m.area].push(m);
        }
        const esc = window.MizanViews.esc;
        liveSelect.innerHTML = Object.entries(groups).map(([area, items]) => `
          <optgroup label="${esc(area)}">
            ${items.map(m => `<option value="${esc(m.id)}" ${m.id === curVal ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
          </optgroup>
        `).join('');
      };
      onceBind(mFilter, () => mFilter.addEventListener('input', rebuildMasjidOptions));
      onceBind(mRegion, () => mRegion.addEventListener('change', rebuildMasjidOptions));
    }

    // Auto-Backup Time & Weekday Listeners
    onceBind(document.getElementById('backupTimeInput'), (bkTime) => {
      bkTime.addEventListener('change', async () => {
        await syncBackupConfig({ time: bkTime.value || '22:00' });
        showToast(`Auto-backup time set to ${bkTime.value || '22:00'}`);
      });
    });
    onceBind(document.getElementById('backupWeeklyDaySelect'), (bkDay) => {
      bkDay.addEventListener('change', async () => {
        await syncBackupConfig({ weeklyDay: parseInt(bkDay.value, 10) || 5 });
        showToast('Weekly backup day updated');
      });
    });

    // Fine Details sliders: preview live while dragging (no re-render), save on release
    document.querySelectorAll('[data-ft-range]').forEach(inp => {
      onceBind(inp, () => {
        const id = inp.getAttribute('data-ft-range');
        const it = window.MizanViews.fineTuneItems().find(x => x.id === id);
        if (!it) return;
        const out = document.querySelector(`[data-ft-out="${id}"]`);
        const preview = () => {
          const v = Number(inp.value);
          const ft = Object.assign({}, S.getSettings().fineTune || {}, { [id]: v });
          applyFineTune(ft);
          if (out) out.textContent = window.MizanViews.fmtFineVal(it, v);
          const row = inp.closest('.ft-row');
          if (row) row.classList.add('is-set');
          return { ft, v };
        };
        inp.addEventListener('input', preview);
        inp.addEventListener('change', () => {
          const { ft, v } = preview();
          if (Math.abs(v - Number(it.def)) < 1e-9) delete ft[id];
          S.updateSettings({ fineTune: ft });
          applyTheme();
          render();
        });
      });
    });

    // Guardrail label custom color pickers (Habits & Settings)
    document.querySelectorAll('[data-guardrail-color]').forEach(inp => {
      onceBind(inp, () => {
        const key = inp.getAttribute('data-guardrail-color');
        if (key !== 'habitReplacementColor' && key !== 'habitPenaltyColor') return;
        inp.addEventListener('input', () => {
          const hex = (inp.value || '').trim();
          if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
            S.updateSettings({ [key]: hex });
          }
        });
        inp.addEventListener('change', () => {
          const hex = (inp.value || '').trim();
          if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
            S.updateSettings({ [key]: hex });
            window.MizanArt.playSound('bead');
            render();
            showToast('Guardrail label color updated');
          }
        });
      });
    });

    // Saved Settings Presets Studio Form
    onceBind(document.getElementById('savePresetForm'), (savePresetForm) => {
      savePresetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInp = document.getElementById('presetNameInput');
        const rawName = (nameInp ? nameInp.value : '').trim();
        if (!rawName) {
          showToast('Give this setup a name first');
          if (nameInp) nameInp.focus();
          return;
        }
        const saved = S.saveSettingsPreset(rawName);
        if (nameInp) nameInp.value = '';
        window.MizanArt.playSound('check');
        haptic('done');
        render();
        showToast(`Saved preset “${saved.name}” ✓`);
      });
    });

    // Persist open/closed state of every collapsible Settings <details> drawer across renders!
    document.querySelectorAll('details[data-fold-id]').forEach(det => {
      onceBind(det, () => {
        const fid = det.getAttribute('data-fold-id');
        if (!fid) return;
        det.addEventListener('toggle', () => {
          const nextOpen = Boolean(det.open);
          if (Boolean(ctx.openFolds[fid]) === nextOpen) return;
          ctx.openFolds[fid] = nextOpen;
          invalidateGlowCache();
          if (nextOpen && det.querySelector('[data-lazy-fold]')) {
            render();
            return;
          }
          if (nextOpen) syncSegSliders(det);
        });
      });
    });

    bindDeedDragAndDrop();
  }

  function tapTasbihAction(triggerEl) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    ctx.tasbihCount++;
    const allPresets = S.getAllTasbihPresets();
    const preset = allPresets.find(p => p.id === ctx.tasbihId) || allPresets[0];
    const host = document.getElementById('tasbihRingHost');
    if (host) {
      host.innerHTML = A.renderTasbihBeadRing(ctx.tasbihCount, preset.target);
    }
    const isHit = ctx.tasbihCount > 0 && ctx.tasbihCount % preset.target === 0;
    A.playSound(isHit ? 'celebrate' : 'bead');
    haptic(isHit ? 'done' : 'light');
    if (isHit) {
      A.triggerSparkBurst(triggerEl || host);
      showToast(`Completed ${ctx.tasbihCount}× ${preset.title}`);
    }
  }

  // =========================================================================
  // GLOBAL DELEGATED CLICK HANDLER
  // =========================================================================
  async function handleGlobalClick(e) {
    const segClicked = e.target && e.target.closest ? e.target.closest('.seg-btn') : null;
    if (segClicked) captureSegRectFromBtn(segClicked);

    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn && Date.now() < suppressTabClickUntil && tabBtn.closest(NAV_TAB_SELECTOR)) {
      // The finger lifting after a long-press menu must not also switch tabs
      suppressTabClickUntil = 0;
      return;
    }
    if (tabBtn) {
      const nextTab = tabBtn.getAttribute('data-tab');
      // Touch devices: paint the nav highlight on THIS frame, then build the new tab on the next one,
      // so the tap feels instant even on slower phones (rapid taps collapse into the last one).
      if (nextTab && nextTab !== ctx.tab && document.documentElement.getAttribute('data-touch') === 'true') {
        pendingNavTab = nextTab;
        document.querySelectorAll('#bottomNav [data-tab], #sideNav [data-tab], .mobile-actions [data-tab], #mobileCustomTabsBar [data-tab]').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-tab') === nextTab);
        });
        requestAnimationFrame(() => setTimeout(() => {
          if (pendingNavTab !== nextTab) return;
          pendingNavTab = null;
          navigateTab(nextTab);
        }, 0));
        return;
      }
      pendingNavTab = null;
      navigateTab(nextTab);
      updateActiveNav();
      return;
    }

    const actEl = e.target.closest('[data-action]');
    if (!actEl) return;

    const action = actEl.getAttribute('data-action');
    const S = window.MizanStore;
    const I = window.MizanIslamic;
    const A = window.MizanArt;

    switch (action) {
      case 'close-modal':
        closeModal();
        break;

      case 'open-sakina':
        openSakinaModal();
        break;

      case 'show-moon-info':
      case 'open-lunar-showcase': {
        const day = parseInt(actEl.getAttribute('data-hijri-day'), 10) || 14;
        openLunarShowcaseModal(day);
        break;
      }

      case 'cycle-fard-wing': {
        const prayerId = actEl.getAttribute('data-prayer');
        if (!prayerId) break;
        const cur = S.getFard(ctx.selectedDate, prayerId);
        const order = ['', 'jamaah', 'ontime', 'late', 'missed'];
        const curSt = (cur && cur.status) || '';
        const idx = order.indexOf(curSt);
        const nextSt = order[(idx + 1) % order.length];
        if (!nextSt) {
          S.setFard(ctx.selectedDate, prayerId, null);
          A.playSound('bead');
          haptic('light');
        } else {
          S.setFard(ctx.selectedDate, prayerId, { status: nextSt, reason: '', note: (cur && cur.note) || '' });
          if (nextSt === 'jamaah' || nextSt === 'ontime') A.triggerSparkBurst(actEl);
          A.playSound(nextSt === 'jamaah' ? 'jamaah' : nextSt === 'ontime' ? 'check' : 'bead');
          haptic('done');
        }
        render();
        break;
      }

      case 'set-high-rise': {
        const tier = actEl.getAttribute('data-val') || '0';
        S.updateSettings({ highRiseTier: tier });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        showToast(tier === '0' ? 'Elevation set to Ground–5th Floor (0m)' : tier === '1' ? 'Elevation set to 6th–35th Floor (±1m)' : 'Elevation set to 35th–87th Floor (±2m)');
        break;
      }

      case 'set-location-mode': {
        const mode = actEl.getAttribute('data-mode') || 'sri-lanka';
        S.updateSettings({ locationMode: mode });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        render();
        showToast(mode === 'world' ? 'Switched to Worldwide astronomical engine' : 'Switched to Official ACJU Sri Lanka 13-Zone');
        break;
      }

      case 'set-asr-shadow': {
        const val = parseInt(actEl.getAttribute('data-val'), 10) === 2 ? 2 : 1;
        S.updateSettings({ asrShadow: val });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        showToast(val === 2 ? 'ʿAṣr shadow set to Ḥanafī (2×)' : 'ʿAṣr shadow set to Shāfiʿī Standard (1×)');
        break;
      }

      case 'set-bottom-nav-style': {
        const val = actEl.getAttribute('data-val') || 'compact';
        S.updateSettings({ bottomNavStyle: val });
        const bn = document.getElementById('bottomNav');
        if (bn) bn.classList.remove('is-scroll-hidden');
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        const names = { compact: 'Slim compact bar', icons: 'Ultra-slim icons-only bar', autohide: 'Auto-hide on scroll', hidden: 'Bottom bar hidden (quick icons in top header)', standard: 'Full bottom bar' };
        showToast(`Mobile bottom bar: ${names[val] || val}`);
        break;
      }

      case 'detect-gps-location': {
        if (!navigator.geolocation) {
          showToast('GPS geolocation not available in this browser — pick a city or enter Lat/Lng');
          break;
        }
        showToast('Detecting location…');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Math.round(pos.coords.latitude * 10000) / 10000;
            const lng = Math.round(pos.coords.longitude * 10000) / 10000;
            const tz = Math.round((-new Date().getTimezoneOffset() / 60) * 2) / 2;
            S.updateSettings({
              locationMode: 'world',
              worldCityId: 'custom',
              worldCityName: `GPS (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
              worldLat: lat,
              worldLng: lng,
              worldTz: tz,
            });
            syncAndroidPrayerAlarms();
            render();
            showToast(`GPS coordinates saved (${lat.toFixed(2)}°, ${lng.toFixed(2)}° · UTC${tz >= 0 ? '+' : ''}${tz})`);
          },
          () => showToast('Location permission denied — select any city from the list'),
          { timeout: 8000 }
        );
        break;
      }

      case 'set-ui-scale': {
        const sc = Math.max(88, Math.min(116, parseInt(actEl.getAttribute('data-val'), 10) || 100));
        S.updateSettings({ uiScale: sc });
        keepAnchoredUnderThumb(actEl, () => {
          applyTheme();
          if (!syncSettingsControlsInPlace(actEl)) render();
        });
        A.playSound('bead');
        showToast(`Interface scale set to ${sc}%`);
        break;
      }

      case 'set-progress-style': {
        const st = actEl.getAttribute('data-style') || 'observatory';
        S.updateSettings({ progressStyle: st });
        ctx.ddStatsFocus = '';
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'toggle-progress-customize':
        ctx.progressCustomizeOpen = !ctx.progressCustomizeOpen;
        A.playSound('bead');
        render();
        break;

      case 'toggle-progress-widget': {
        const k = actEl.getAttribute('data-key');
        if (!k) break;
        const curPw = Object.assign({ hero: true, ledger: true, pillars: true, deeds: true, habits: true, mosaic: true, reasons: true }, S.getSettings().progressWidgets || {});
        curPw[k] = curPw[k] === false;
        S.updateSettings({ progressWidgets: curPw });
        A.playSound('bead');
        render();
        break;
      }

      case 'set-dd-focus':
        ctx.ddStatsFocus = actEl.getAttribute('data-focus') || '';
        A.playSound('bead');
        render();
        scrollToInstant(0);
        break;

      case 'set-dd-range':
        ctx.ddRange = actEl.getAttribute('data-range') || 'all';
        A.playSound('bead');
        render();
        break;

      case 'set-fard-style': {
        const rawVal = actEl.getAttribute('data-val') || 'buttons';
        const val = ['buttons', 'wing', 'compact-bar', 'cards-grid'].includes(rawVal) ? rawVal : 'buttons';
        const curFb = Object.assign({ style: 'buttons', showAlone: true, showJamaah: true, showLate: false, showMissed: false, showExcused: false, showLog: true }, S.getSettings().fardButtons || {});
        curFb.style = val;
        S.updateSettings({ fardButtons: curFb });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'toggle-fard-btn': {
        const k = actEl.getAttribute('data-key');
        if (!k) break;
        const curFb = Object.assign({ style: 'buttons', showAlone: true, showJamaah: true, showLate: false, showMissed: false, showExcused: false, showLog: true }, S.getSettings().fardButtons || {});
        const activeCnt = ['showAlone', 'showJamaah', 'showLate', 'showMissed', 'showExcused', 'showLog'].filter(x => curFb[x]).length;
        if (curFb[k] && activeCnt <= 1) {
          showToast('Keep at least 1 action button enabled on Farḍ cards');
          break;
        }
        curFb[k] = !curFb[k];
        S.updateSettings({ fardButtons: curFb });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'toggle-nafl-opt': {
        const k = actEl.getAttribute('data-key');
        if (!k) break;
        const curNc = Object.assign({ witr: true, duha: true, tahajjud: true, tahiyyat: true, showStepper: true }, S.getSettings().naflConfig || {});
        curNc[k] = curNc[k] === false;
        S.updateSettings({ naflConfig: curNc });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'toggle-visible-tab': {
        const tid = actEl.getAttribute('data-tab-id');
        if (!tid) break;
        const curVt = Object.assign({ today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true }, S.getSettings().visibleTabs || {});
        const res = S.setBuiltInTabVisible ? S.setBuiltInTabVisible(tid, curVt[tid] === false) : { ok: true };
        if (!res.ok) {
          showToast(res.reason || 'Keep at least one active tab');
          break;
        }
        A.playSound('bead');
        render();
        break;
      }

      case 'start-rebind-key': {
        const kbAct = actEl.getAttribute('data-kb');
        if (!kbAct) break;
        if (e.shiftKey) {
          const curKb = Object.assign({}, S.DEFAULT_KEYBINDS || {}, S.getSettings().keybinds || {});
          curKb[kbAct] = '';
          S.updateSettings({ keybinds: curKb });
          ctx.capturingKeybind = null;
          ctx.capturingPreview = '';
          resetKeyCaptureState();
          A.playSound('bead');
          render();
          showToast('Unbound shortcut');
          break;
        }
        ctx.capturingKeybind = (ctx.capturingKeybind === kbAct) ? null : kbAct;
        ctx.capturingPreview = '';
        resetKeyCaptureState();
        A.playSound('bead');
        render();
        if (ctx.capturingKeybind) showToast('Press up to 3 keys… (Esc to cancel · Shift+Click to unbind)');
        break;
      }

      case 'reset-keybinds': {
        ctx.capturingKeybind = null;
        ctx.capturingPreview = '';
        resetKeyCaptureState();
        S.updateSettings({ keybinds: Object.assign({}, S.DEFAULT_KEYBINDS || {}) });
        A.playSound('bead');
        render();
        showToast('All keyboard shortcuts restored to defaults');
        break;
      }

      case 'show-celestial-info': {
        const lbl = actEl.getAttribute('data-cel-label') || 'Celestial Watch';
        const pct = actEl.getAttribute('data-cel-pct') || '50';
        const body = actEl.getAttribute('data-cel-body') === 'sun' ? 'daylight arc' : 'night watch';
        showToast(`${lbl} · ${pct}% through ${body}`);
        break;
      }

      case 'shift-date': {
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        ctx.selectedDate = I.addDays(ctx.selectedDate, delta);
        render();
        break;
      }

      case 'jump-today':
        ctx.selectedDate = I.getActiveTodayStr(S.getSettings());
        ctx.lastKnownToday = ctx.selectedDate;
        render();
        break;

      case 'pick-date':
        openDatePickerModal();
        break;

      case 'quick-fard-status':
      case 'quick-fard': {
        const prayerId = actEl.getAttribute('data-prayer');
        const targetStatus = actEl.getAttribute('data-status') || 'ontime';
        const cur = S.getFard(ctx.selectedDate, prayerId);
        if (cur && cur.status === targetStatus) {
          S.setFard(ctx.selectedDate, prayerId, null);
          A.playSound('bead');
          haptic('light');
        } else {
          S.setFard(ctx.selectedDate, prayerId, { status: targetStatus, reason: '', note: (cur && cur.note) || '' });
          A.triggerSparkBurst(actEl);
          let doneCount = 0;
          for (const p of I.FARD_PRAYERS) {
            const f = S.getFard(ctx.selectedDate, p.id);
            if (f && (f.status === 'jamaah' || f.status === 'ontime' || f.status === 'late' || f.status === 'excused')) doneCount++;
          }
          if (doneCount === 5) {
            A.playSound('celebrate');
            showToast('Alḥamdulillāh! All 5 obligatory prayers completed!');
          } else {
            A.playSound(targetStatus === 'jamaah' ? 'jamaah' : 'check');
          }
          haptic('done');
        }
        render();
        break;
      }

      case 'open-fard-modal':
        openFardModal(actEl.getAttribute('data-prayer'));
        break;

      case 'set-rawatib-mode':
        S.updateSettings({ rawatibMode: actEl.getAttribute('data-mode') });
        render();
        break;

      case 'toggle-sunnah': {
        const key = actEl.getAttribute('data-key');
        const rk = parseInt(actEl.getAttribute('data-rakahs'), 10) || 2;
        const cur = S.getSunnah(ctx.selectedDate, key);
        const nextDone = !(cur && cur.done);
        S.setSunnah(ctx.selectedDate, key, { done: nextDone, rakahs: rk });
        if (nextDone) {
          A.triggerSparkBurst(actEl);
          A.playSound('check');
        }
        haptic('light');
        render();
        break;
      }

      case 'toggle-nafl': {
        const nid = actEl.getAttribute('data-nafl');
        const defRk = parseInt(actEl.getAttribute('data-default-rk'), 10) || 2;
        const key = `nafl_${nid}`;
        const cur = S.getSunnah(ctx.selectedDate, key);
        const nextDone = !(cur && cur.done);
        S.setSunnah(ctx.selectedDate, key, { done: nextDone, rakahs: (cur && cur.rakahs) || defRk });
        if (nextDone) {
          A.triggerSparkBurst(actEl);
          A.playSound('check');
        }
        haptic('done');
        render();
        break;
      }

      case 'step-nafl': {
        const nid = actEl.getAttribute('data-nafl');
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        const min = parseInt(actEl.getAttribute('data-min'), 10) || 1;
        const max = parseInt(actEl.getAttribute('data-max'), 10) || 12;
        const key = `nafl_${nid}`;
        const cur = S.getSunnah(ctx.selectedDate, key) || { done: false, rakahs: min };
        const nextRk = Math.max(min, Math.min(max, (cur.rakahs || min) + delta));
        S.setSunnah(ctx.selectedDate, key, { done: true, rakahs: nextRk });
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      case 'toggle-deed': {
        const did = actEl.getAttribute('data-deed');
        const def = S.get(`deed_def:${did}`);
        const cur = S.getDeedLog(ctx.selectedDate, did);
        const next = !(cur && cur.done);
        S.setDeedLog(ctx.selectedDate, did, { done: next, count: next ? 1 : 0 });
        const stakeRes = S.syncDeedStakeOutcome(ctx.selectedDate, def, next);
        if (next) {
          A.triggerSparkBurst(actEl);
          A.playSound(stakeRes && stakeRes.pts ? 'reward' : 'check');
          if (stakeRes && stakeRes.pts) showToast(`+${stakeRes.pts} Mīzān pts earned!`);
        }
        haptic('light');
        render();
        break;
      }

      case 'step-deed': {
        const did = actEl.getAttribute('data-deed');
        const delta = parseFloat(actEl.getAttribute('data-delta')) || 1;
        const def = S.get(`deed_def:${did}`);
        const cur = S.getDeedLog(ctx.selectedDate, did);
        const prevCount = (cur && Number(cur.count)) || 0;
        const nextCount = Math.max(0, Math.round((prevCount + delta) * 100) / 100);
        const target = (def && Number(def.target)) || 1;
        const done = nextCount >= target;
        S.setDeedLog(ctx.selectedDate, did, { count: nextCount, done });
        const stakeRes = S.syncDeedStakeOutcome(ctx.selectedDate, def, done);
        if (prevCount < target && done) {
          A.triggerSparkBurst(actEl);
          A.playSound(stakeRes && stakeRes.pts ? 'reward' : 'check');
          haptic('done');
          if (stakeRes && stakeRes.pts) showToast(`Goal reached · +${stakeRes.pts} Mīzān pts!`);
        } else {
          A.playSound('bead');
          haptic('light');
        }
        render();
        break;
      }

      case 'complete-deed-counter': {
        const did = actEl.getAttribute('data-deed');
        const def = S.get(`deed_def:${did}`);
        const target = parseFloat(actEl.getAttribute('data-target')) || 1;
        const cur = S.getDeedLog(ctx.selectedDate, did);
        const curCount = (cur && Number(cur.count)) || 0;
        const nextCount = curCount >= target ? 0 : target;
        const done = nextCount >= target;
        S.setDeedLog(ctx.selectedDate, did, { count: nextCount, done });
        const stakeRes = S.syncDeedStakeOutcome(ctx.selectedDate, def, done);
        if (done) {
          A.triggerSparkBurst(actEl);
          A.playSound(stakeRes && stakeRes.pts ? 'reward' : 'check');
          if (stakeRes && stakeRes.pts) showToast(`Goal completed · +${stakeRes.pts} Mīzān pts!`);
        }
        haptic('done');
        render();
        break;
      }

      case 'open-deed-amount':
        openDeedAmountModal(actEl.getAttribute('data-deed'));
        break;

      // Rewards & Accountability Actions
      case 'open-reward-modal':
        openRewardModal(actEl.getAttribute('data-reward-id') || null);
        break;

      case 'delete-reward': {
        const rid = actEl.getAttribute('data-reward-id');
        S.remove(`reward_item:${rid}`);
        render();
        showToast('Reward removed');
        break;
      }

      case 'claim-shop-reward': {
        const rid = actEl.getAttribute('data-reward-id');
        const rw = S.get(`reward_item:${rid}`);
        if (!rw) break;
        const bal = S.getPointsBalance();
        const cost = Number(rw.cost) || 0;
        if (bal < cost) {
          showToast(`Need ${cost - bal} more Mīzān pts`);
          break;
        }
        S.setPointsTx(`spend_${Date.now()}`, -cost, `Redeemed: ${rw.title}`, ctx.selectedDate);
        S.put(`reward_item:${rid}`, 'reward_item', Object.assign({}, rw, { claimedCount: (rw.claimedCount || 0) + 1 }), false);
        A.triggerSparkBurst(actEl);
        A.playSound('celebrate');
        haptic('done');
        render();
        showToast(`Enjoy your reward: ${rw.title}!`);
        break;
      }

      case 'resolve-stake': {
        const sid = actEl.getAttribute('data-stake-id');
        const res = actEl.getAttribute('data-resolution') || 'completed';
        S.resolveStakeEvent(sid, res);
        if (res === 'completed') {
          A.triggerSparkBurst(actEl);
          A.playSound('reward');
          haptic('done');
          showToast('Completed! Slate clear and peaceful.');
        } else {
          showToast('Dismissed');
        }
        render();
        break;
      }

      case 'trigger-deed-penalty': {
        const did = actEl.getAttribute('data-deed');
        const def = S.get(`deed_def:${did}`);
        if (!def || !def.stake || !def.stake.penaltyText) break;
        S.upsertStakeEvent(`pen_manual_${Date.now()}`, {
          kind: 'penalty',
          sourceId: def.id,
          sourceTitle: `${def.title} (${ctx.selectedDate})`,
          text: def.stake.penaltyText,
          date: ctx.selectedDate,
        });
        render();
        showToast(`Accountability queued: ${def.stake.penaltyText}`);
        break;
      }

      case 'set-preset-group':
        ctx.presetGroup = actEl.getAttribute('data-group') || 'All';
        render();
        break;

      case 'add-preset-deed': {
        const idx = parseInt(actEl.getAttribute('data-preset-idx'), 10);
        const p = A.PRESET_DEEDS[idx];
        if (!p) break;
        const id = S.uid('deed');
        S.put(`deed_def:${id}`, 'deed_def', Object.assign({
          id,
          days: [0, 1, 2, 3, 4, 5, 6],
          whiteDays: false,
          enabled: true,
          order: 60 + idx,
          stake: { enabled: false, points: 10, rewardText: '', penaltyText: '' },
        }, p), false);
        A.triggerSparkBurst(actEl);
        A.playSound('check');
        haptic('done');
        render();
        showToast(`Added "${p.title}" to Today!`);
        break;
      }

      case 'open-task-modal':
        openTaskModal(null);
        break;

      case 'edit-task':
        openTaskModal(actEl.getAttribute('data-task'));
        break;

      case 'toggle-task': {
        const tid = actEl.getAttribute('data-task');
        const task = S.get(`task:${tid}`);
        if (task) {
          const isNowDone = S.toggleTaskDone(task, ctx.selectedDate);
          if (isNowDone) {
            A.triggerSparkBurst(actEl);
            A.playSound('check');
          }
          haptic('light');
          render();
        }
        break;
      }

      case 'delete-task': {
        const tid = actEl.getAttribute('data-task');
        S.remove(`task:${tid}`);
        render();
        showToast('Task removed');
        break;
      }

      case 'carry-tasks': {
        const yest = I.addDays(ctx.selectedDate, -1);
        const unfinished = S.getTasksForDate(yest).filter(t => (!t.recurrence || t.recurrence === 'none') && !t.done);
        for (const t of unfinished) {
          const updated = Object.assign({}, t, { date: ctx.selectedDate });
          delete updated._id;
          delete updated._updatedAt;
          S.put(`task:${t.id}`, 'task', updated, false);
        }
        render();
        showToast(`Brought ${unfinished.length} task(s) to today`);
        break;
      }

      // Habits
      case 'set-habit-tab':
        ctx.habitSubTab = actEl.getAttribute('data-sub');
        render();
        break;

      case 'open-habit-modal':
        openHabitModal(null);
        break;

      case 'edit-habit':
        openHabitModal(actEl.getAttribute('data-habit'));
        break;

      case 'toggle-privacy-blur': {
        const cur = S.getSettings().privacyBlur;
        ctx.revealedHabits = {};
        S.updateSettings({ privacyBlur: !cur });
        render();
        showToast(!cur ? 'Privacy Blur enabled — bad habits masked' : 'Privacy Blur off');
        break;
      }

      case 'toggle-peek-habit': {
        const hid = actEl.getAttribute('data-habit');
        ctx.revealedHabits[hid] = !ctx.revealedHabits[hid];
        render();
        break;
      }

      case 'toggle-good-habit': {
        const hid = actEl.getAttribute('data-habit');
        const cur = S.getHabitLog(ctx.selectedDate, hid) || {};
        const next = !cur.done;
        S.setHabitLog(ctx.selectedDate, hid, Object.assign({}, cur, { done: next }));
        if (next) {
          A.triggerSparkBurst(actEl);
          A.playSound('check');
        }
        haptic('done');
        render();
        break;
      }

      case 'resist-urge': {
        const hid = actEl.getAttribute('data-habit');
        const cur = S.getHabitLog(ctx.selectedDate, hid) || { urgesResisted: 0, slips: [] };
        const next = (Number(cur.urgesResisted) || 0) + 1;
        S.setHabitLog(ctx.selectedDate, hid, Object.assign({}, cur, { urgesResisted: next }));
        A.triggerSparkBurst(actEl);
        A.playSound('reward');
        haptic('done');
        render();
        showToast('Strength logged! Every resisted urge rewires the habit.');
        break;
      }

      case 'open-slip-modal':
        openSlipModal(actEl.getAttribute('data-habit'));
        break;

      // Tasbih & Qada
      case 'tap-tasbih':
        tapTasbihAction(actEl);
        break;

      case 'reset-tasbih':
        ctx.tasbihCount = 0;
        render();
        break;

      case 'open-dhikr-modal':
        openCustomDhikrModal(actEl.getAttribute('data-dhikr-id') || null);
        break;

      // Seamless Task Subtasks
      case 'open-inline-subtask': {
        const tid = actEl.getAttribute('data-task');
        if (!tid) break;
        ctx.addingSubtaskFor = ctx.addingSubtaskFor === tid ? null : tid;
        if (ctx.addingSubtaskFor && ctx.collapsedTasks) delete ctx.collapsedTasks[tid];
        render();
        break;
      }

      case 'close-inline-subtask':
        ctx.addingSubtaskFor = null;
        render();
        break;

      case 'toggle-task-subtasks': {
        const tid = actEl.getAttribute('data-task');
        if (!tid) break;
        ctx.collapsedTasks = ctx.collapsedTasks || {};
        ctx.collapsedTasks[tid] = !ctx.collapsedTasks[tid];
        if (ctx.collapsedTasks[tid] && ctx.addingSubtaskFor === tid) ctx.addingSubtaskFor = null;
        A.playSound('bead');
        render();
        break;
      }

      case 'toggle-subtask': {
        const tid = actEl.getAttribute('data-task');
        const sid = actEl.getAttribute('data-sub');
        if (!tid || !sid) break;
        const done = S.toggleSubtaskDone(tid, sid, ctx.selectedDate);
        A.playSound(done ? 'check' : 'bead');
        haptic('light');
        render();
        break;
      }

      case 'delete-subtask': {
        const tid = actEl.getAttribute('data-task');
        const sid = actEl.getAttribute('data-sub');
        if (!tid || !sid) break;
        S.removeSubtask(tid, sid);
        A.playSound('bead');
        render();
        break;
      }

      case 'delete-custom-dhikr': {
        const did = actEl.getAttribute('data-dhikr-id');
        if (did) {
          S.deleteCustomDhikr(did);
          if (ctx.tasbihId === did) {
            ctx.tasbihId = 'post_subhan';
            ctx.tasbihCount = 0;
          }
          A.playSound('bead');
          render();
          showToast('Custom dhikr removed');
        }
        break;
      }

      case 'log-tasbih-to-today': {
        const allPresets = S.getAllTasbihPresets();
        const preset = allPresets.find(p => p.id === ctx.tasbihId) || allPresets[0];
        const add = ctx.tasbihCount > 0 ? ctx.tasbihCount : preset.target;
        const cur = S.getDeedLog(ctx.selectedDate, 'deed_istighfar');
        const next = ((cur && Number(cur.count)) || 0) + add;
        S.setDeedLog(ctx.selectedDate, 'deed_istighfar', { count: next, done: next >= 100 });
        ctx.tasbihCount = 0;
        A.triggerSparkBurst(actEl);
        A.playSound('celebrate');
        haptic('done');
        render();
        showToast(`Logged +${add}× (${preset.title}) to Today's Dhikr`);
        break;
      }

      case 'adjust-qada': {
        const p = actEl.getAttribute('data-prayer');
        const d = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        S.adjustQada(p, d);
        if (d < 0) {
          A.triggerSparkBurst(actEl);
          A.playSound('check');
        }
        haptic('light');
        render();
        break;
      }

      case 'open-qada-bulk':
        openQadaBulkModal();
        break;

      case 'open-deed-modal':
        openDeedModal(null);
        break;

      case 'edit-deed':
        openDeedModal(actEl.getAttribute('data-deed'));
        break;

      case 'toggle-deed-enabled': {
        const did = actEl.getAttribute('data-deed');
        const cur = S.get(`deed_def:${did}`);
        if (cur) {
          S.put(`deed_def:${did}`, 'deed_def', Object.assign({}, cur, { enabled: !cur.enabled }), false);
          render();
        }
        break;
      }

      case 'delete-deed': {
        const did = actEl.getAttribute('data-deed');
        S.remove(`deed_def:${did}`);
        render();
        showToast('Deed deleted');
        break;
      }

      // Reflect (Click active State of Heart again to deselect!)
      case 'set-mood': {
        const mood = actEl.getAttribute('data-mood');
        const cur = S.getReflection(ctx.selectedDate) || {};
        const nextMood = cur.mood === mood ? '' : mood;
        S.setReflection(ctx.selectedDate, Object.assign({}, cur, { mood: nextMood }));
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      // Progress
      case 'set-progress-days':
        ctx.progressDays = parseInt(actEl.getAttribute('data-days'), 10) || 30;
        ctx.prayerLogPage = 0;
        render();
        break;

      // Settings & Theme Studio
      case 'set-hijri-offset': {
        const val = parseInt(actEl.getAttribute('data-val'), 10);
        S.updateSettings({ hijriOffset: val });
        render();
        showToast(`ACJU Hijri offset set to ${val >= 0 ? '+' : ''}${val}d`);
        break;
      }

      case 'check-acju-hilal': {
        showToast('Checking official acju.lk Hilal date…');
        const res = await window.MizanSync.checkAcjuHilalOnline();
        if (res.ok) {
          S.updateSettings({ hijriOffset: res.offset, lastAcjuHilalCheck: Date.now() });
          render();
          showToast(`Synced with ACJU.lk (Hilal offset: ${res.offset >= 0 ? '+' : ''}${res.offset}d)`);
        } else {
          showToast(res.error || 'Could not reach acju.lk');
        }
        break;
      }

      case 'toggle-setting': {
        const k = actEl.getAttribute('data-key');
        const prevSettings = S.getSettings();
        const prevToday = I.getActiveTodayStr(prevSettings);
        const cur = prevSettings[k];
        const nextVal = !cur;
        S.updateSettings({ [k]: nextVal });
        if (k === 'hijriMaghribShift') {
          const newToday = I.getActiveTodayStr(S.getSettings());
          if (ctx.selectedDate === prevToday) {
            ctx.selectedDate = newToday;
          }
          ctx.lastKnownToday = newToday;
        }
        applyTheme();
        if (k === 'perfMode') {
          if (nextVal) clearSpecularGlowNow();
          showToast(nextVal ? 'Optimisation Mode ON · Ultra-fast surfaces' : 'Optimisation Mode OFF · Full glass & ambience restored');
        } else if (k === 'showCelestialShine') {
          showToast(nextVal ? 'Sky atmospheric shine enabled' : 'Sky atmospheric shine hidden');
        }
        A.playSound('bead');
        const structuralKeys = ['simpleMode', 'enableStakes', 'showBootAnim', 'showHabitReplacement', 'showHabitPenalty', 'hijriMaghribShift'];
        if (structuralKeys.includes(k) || !syncSettingsControlsInPlace(actEl)) {
          render();
        }
        break;
      }

      case 'apply-preset': {
        const pid = actEl.getAttribute('data-preset');
        const preset = S.THEME_PRESETS.find(p => p.id === pid);
        if (preset) {
          const curS = S.getSettings();
          const patch = {
            themePreset: preset.id,
            surface: preset.surface,
            accent: preset.adaptiveAccent ? (curS.accent || '#B01E3C') : preset.accent,
          };
          if (preset.surface === 'frutiger-aero') {
            patch.radiusStyle = 'pillowy';
            patch.fontStyle = 'rounded';
          } else if (preset.surface === 'liquid-glass') {
            patch.radiusStyle = 'pillowy';
            patch.glowLevel = 'rich';
          } else if (preset.surface === 'madinah-night' || preset.surface === 'twilight' || preset.surface === 'desert-dawn') {
            patch.glowLevel = 'rich';
          }
          S.updateSettings(patch);
          applyTheme();
          A.playSound('bead');
          if (!syncSettingsControlsInPlace(actEl)) render();
          showToast(preset.adaptiveAccent ? `Theme: ${preset.name} (pick any accent below!)` : `Theme: ${preset.name}`);
        }
        break;
      }

      case 'set-surface':
        S.updateSettings({
          surface: actEl.getAttribute('data-surface'),
          themePreset: actEl.getAttribute('data-surface') === 'liquid-glass' ? 'liquid-glass' : 'custom',
        });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;

      case 'set-accent': {
        const curSurf = S.getSettings().surface;
        S.updateSettings({
          accent: actEl.getAttribute('data-hex'),
          themePreset: curSurf === 'liquid-glass' ? 'liquid-glass' : 'custom',
        });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-ornament':
        S.updateSettings({ ornamentMode: actEl.getAttribute('data-ornament') });
        applyTheme();
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;

      case 'set-density':
        S.updateSettings({ density: actEl.getAttribute('data-density') });
        applyTheme();
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;

      case 'set-style-opt': {
        const k = actEl.getAttribute('data-key');
        const v = actEl.getAttribute('data-val');
        S.updateSettings({ [k]: v });
        applyTheme();
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-boot-style': {
        const st = actEl.getAttribute('data-val') || 'scales';
        S.updateSettings({ bootAnimStyle: st });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-boot-speed': {
        const sp = actEl.getAttribute('data-val') || 'balanced';
        S.updateSettings({ bootAnimSpeed: sp });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'preview-boot-anim':
        playBootSplash(true);
        break;

      case 'toggle-settings-chapter': {
        const ch = actEl.getAttribute('data-chapter');
        if (!ch) break;
        const nextCol = !(ctx.collapsedChapters && ctx.collapsedChapters[ch]);
        ctx.collapsedChapters[ch] = nextCol;
        actEl.classList.toggle('is-collapsed', nextCol);
        actEl.setAttribute('aria-expanded', nextCol ? 'false' : 'true');
        const body = document.querySelector(`[data-chapter-body="${ch}"]`);
        if (body) body.classList.toggle('is-collapsed', nextCol);
        A.playSound('bead');
        break;
      }

      case 'move-nav-tab': {
        const tid = actEl.getAttribute('data-tab-id');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        if (tid && dir && moveNavTabVisible(tid, dir)) {
          A.playSound('bead');
          render();
        }
        break;
      }

      case 'reset-nav-order':
        S.resetNavTabOrder();
        A.playSound('bead');
        render();
        showToast('Tab order restored to defaults');
        break;

      // Sync & Backup
      case 'trigger-sync': {
        if (!window.MizanSync.state.isPcLocal && !S.getDeviceMeta().syncUrl) {
          ctx.tab = 'settings';
          render();
          showToast('Enter your PC Wi-Fi URL & PIN to pair');
          break;
        }
        const res = await window.MizanSync.syncNow();
        if (res.ok) showToast(res.merged ? `Synced! Updated ${res.merged} record(s)` : 'Up to date');
        else if (res.error) showToast(res.error);
        render();
        break;
      }

      case 'force-full-sync': {
        showToast('Running full Wi-Fi resync…');
        const res = await window.MizanSync.syncNow({ full: true });
        if (res.ok) showToast(`Full resync complete (${res.merged} merged)`);
        else showToast(res.error || 'PC unreachable on Wi-Fi');
        render();
        break;
      }

      case 'toggle-autosync': {
        const meta = S.getDeviceMeta();
        S.setDeviceMeta({ autoSync: !meta.autoSync });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'regen-pin': {
        const newPin = await window.MizanSync.regeneratePin();
        if (newPin) {
          render();
          showToast('New 6-digit Pair PIN generated');
        }
        break;
      }

      case 'copy-text': {
        const txt = actEl.getAttribute('data-copy') || '';
        try {
          await navigator.clipboard.writeText(txt);
          showToast('Copied to clipboard');
        } catch (_) {
          showToast(txt);
        }
        break;
      }

      // Wisdom Cycling (28 authentic Prophetic ḥadīths & sayings of the Salaf)
      case 'cycle-wisdom': {
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 1;
        ctx.wisdomShift = (ctx.wisdomShift || 0) + delta;
        A.playSound('bead');
        render();
        break;
      }

      // Clean Prayer Times Display Mode Actions
      case 'toggle-display-customize':
        ctx.displayCustomizeOpen = !ctx.displayCustomizeOpen;
        render();
        break;

      case 'toggle-display-opt': {
        const key = actEl.getAttribute('data-key');
        const curDc = Object.assign({}, S.getSettings().displayConfig || {});
        curDc[key] = !curDc[key];
        S.updateSettings({ displayConfig: curDc });
        A.playSound('bead');
        render();
        break;
      }

      case 'set-display-taraweeh': {
        const val = parseInt(actEl.getAttribute('data-val'), 10) || 15;
        const curDc = Object.assign({}, S.getSettings().displayConfig || {});
        curDc.taraweehOffsetMin = val;
        S.updateSettings({ displayConfig: curDc });
        render();
        break;
      }

      case 'toggle-fullscreen': {
        try {
          if (!document.fullscreenElement) {
            const el = document.documentElement;
            if (el.requestFullscreen) el.requestFullscreen();
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
            showToast('Fullscreen Display enabled (Esc to exit)');
          } else {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
          }
        } catch (_) {
          showToast('Fullscreen not supported in this window');
        }
        break;
      }

      // Hilāl Calendar & Qiblah Finder Actions
      case 'set-cal-sub':
        ctx.calSub = actEl.getAttribute('data-sub') || 'hilal';
        render();
        break;

      case 'shift-cal-month': {
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        const todayDt = I.parseDateStr(I.getActiveTodayStr(S.getSettings()));
        let y = ctx.calYear != null ? ctx.calYear : todayDt.getFullYear();
        let m = (ctx.calMonth != null ? ctx.calMonth : todayDt.getMonth()) + delta;
        while (m < 0) { m += 12; y -= 1; }
        while (m > 11) { m -= 12; y += 1; }
        ctx.calYear = y;
        ctx.calMonth = m;
        render();
        break;
      }

      case 'cal-today': {
        const tStr = I.getActiveTodayStr(S.getSettings());
        const dt = I.parseDateStr(tStr);
        ctx.calYear = dt.getFullYear();
        ctx.calMonth = dt.getMonth();
        ctx.calPickedDate = tStr;
        render();
        break;
      }

      case 'pick-cal-day': {
        const ds = actEl.getAttribute('data-date');
        if (ds) {
          const dt = I.parseDateStr(ds);
          ctx.calYear = dt.getFullYear();
          ctx.calMonth = dt.getMonth();
          ctx.calPickedDate = ds;
          render();
        }
        break;
      }

      case 'jump-date': {
        const ds = actEl.getAttribute('data-date');
        if (ds) {
          ctx.selectedDate = ds;
          if (ctx.tab !== 'today') {
            navigateTab('today');
          } else {
            render();
          }
        }
        break;
      }

      case 'align-qiblah-sim': {
        const b = parseFloat(actEl.getAttribute('data-bearing')) || 295;
        const slider = document.getElementById('qiblahSimSlider');
        if (slider) slider.value = String(Math.round(b));
        updateQiblahDom(b);
        showToast(`Aligned to Qiblah (${b}°)`);
        break;
      }

      // Progress Day-by-Day Farḍ Log & Entity Inspection
      case 'shift-prayer-log-page': {
        const d = actEl.getAttribute('data-delta');
        if (d === 'reset') ctx.prayerLogPage = 0;
        else ctx.prayerLogPage = Math.max(0, (ctx.prayerLogPage || 0) + (parseInt(d, 10) || 0));
        render();
        break;
      }

      case 'edit-history-fard': {
        const ds = actEl.getAttribute('data-date');
        const pid = actEl.getAttribute('data-prayer');
        if (ds && pid) openFardModal(pid, ds);
        break;
      }

      case 'inspect-deed-progress':
        openDeedProgressModal(actEl.getAttribute('data-deed'));
        break;

      case 'inspect-habit-progress':
        openHabitProgressModal(actEl.getAttribute('data-habit'));
        break;

      // Prayer Time Offset Manager (± Minutes)
      case 'step-prayer-offset': {
        const pid = actEl.getAttribute('data-prayer');
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        const curOff = Object.assign({}, S.getSettings().prayerOffsets || {});
        const nextVal = Math.max(-30, Math.min(30, (parseInt(curOff[pid], 10) || 0) + delta));
        curOff[pid] = nextVal;
        S.updateSettings({ prayerOffsets: curOff });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        render();
        break;
      }

      case 'reset-prayer-offsets':
        S.updateSettings({ prayerOffsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } });
        syncAndroidPrayerAlarms();
        render();
        showToast('All prayer time offsets reset to 0m');
        break;

      // Manual Iqāmah Time Editor
      case 'set-iqamah-mode': {
        const pid = actEl.getAttribute('data-prayer');
        const mode = actEl.getAttribute('data-mode') || 'offset';
        const curIq = Object.assign({}, S.getSettings().iqamah || {});
        curIq[pid] = Object.assign({ mode: 'offset', offset: 15, fixed: '12:30' }, curIq[pid] || {}, { mode });
        S.updateSettings({ iqamah: curIq });
        syncAndroidPrayerAlarms();
        render();
        break;
      }

      case 'step-iqamah-offset': {
        const pid = actEl.getAttribute('data-prayer');
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        const curIq = Object.assign({}, S.getSettings().iqamah || {});
        const prev = Object.assign({ mode: 'offset', offset: 15, fixed: '12:30' }, curIq[pid] || {});
        prev.mode = 'offset';
        prev.offset = Math.max(0, Math.min(90, (parseInt(prev.offset, 10) || 0) + delta));
        curIq[pid] = prev;
        S.updateSettings({ iqamah: curIq });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        render();
        break;
      }

      // Optional Ṣalāh Notifications (with Connected Ḥadīth — PC Native + Android)
      case 'toggle-notif-master': {
        const cur = Object.assign({}, S.getSettings().notifications || {});
        cur.enabled = !cur.enabled;
        S.updateSettings({ notifications: cur });
        if (cur.enabled && window.MizanAndroid && typeof window.MizanAndroid.hasNotificationPermission === 'function' && !window.MizanAndroid.hasNotificationPermission()) {
          window.MizanAndroid.requestNotificationPermission();
        } else if (cur.enabled && !window.MizanAndroid && 'Notification' in window && Notification.permission === 'default') {
          try {
            const p = Notification.requestPermission();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_) {}
        }
        const n = syncAndroidPrayerAlarms();
        A.playSound(cur.enabled ? 'check' : 'bead');
        render();
        showToast(cur.enabled
          ? (window.MizanAndroid ? `Ṣalāh alerts active (${n} alarms scheduled)` : 'PC Ṣalāh notifications enabled ✓')
          : 'Ṣalāh notifications off');
        break;
      }

      case 'toggle-notif-prayer': {
        const pid = actEl.getAttribute('data-prayer');
        const cur = Object.assign({}, S.getSettings().notifications || {});
        cur[pid] = !(cur[pid] !== false);
        S.updateSettings({ notifications: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-notif-pre': {
        const val = parseInt(actEl.getAttribute('data-val'), 10) || 0;
        const cur = Object.assign({}, S.getSettings().notifications || {});
        cur.preMinutes = val;
        S.updateSettings({ notifications: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'grant-notif-perm':
        if (window.MizanAndroid && typeof window.MizanAndroid.requestNotificationPermission === 'function') {
          ctx._pendingPermReturn = true;
          window.MizanAndroid.requestNotificationPermission();
          setTimeout(() => render(), 1200);
        }
        break;

      case 'test-prayer-notif': {
        const settings = S.getSettings();
        const now = new Date();
        const todayInfo = I.getActiveTodayInfo(settings, now);
        const times = todayInfo.civilTimes || I.getACJUTimes(I.toDateStr(now), settings.districtId, settings.highRiseTier, settings.prayerOffsets);
        const nextInfo = times ? I.getNextPrayerInfo(times, now) : null;
        const isFri = now.getDay() === 5;
        let nextKey = (nextInfo && nextInfo.id && I.SALAH_HADITHS[nextInfo.id]) ? nextInfo.id : 'fajr';
        if (isFri && nextKey === 'dhuhr') nextKey = 'jumuah';
        const hd = I.SALAH_HADITHS[nextKey] || I.SALAH_HADITHS.fajr;
        const timeStr = (times && nextInfo && times[nextInfo.id] != null)
          ? ` · ${I.formatMinutes(times[nextInfo.id], settings.use24h)}`
          : '';
        const title = `${hd.title}${timeStr} (Test)`;
        const body = `${hd.text} — ${hd.source}`;
        const masjid = window.MizanViews && window.MizanViews.getActiveMasjidInfo ? window.MizanViews.getActiveMasjidInfo(settings) : null;
        const subtitle = masjid && masjid.name ? masjid.name : 'Mīzān Ṣalāh Reminder';
        if (window.MizanAndroid && typeof window.MizanAndroid.sendTestNotification === 'function') {
          window.MizanAndroid.sendTestNotification(title, body);
          showToast('Test Ṣalāh + Ḥadīth notification sent!');
        } else {
          await sendDesktopNotification(title, body, subtitle);
          showToast('Sent desktop Ṣalāh notification ✓');
        }
        if (settings.soundEnabled !== false) A.playSound('jamaah');
        break;
      }

      // Optional Auto-Silent / Do Not Disturb (DND) After Iqāmah
      case 'toggle-dnd-master': {
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        cur.enabled = !cur.enabled;
        S.updateSettings({ autoSilent: cur });
        const n = syncAndroidPrayerAlarms();
        render();
        if (cur.enabled && window.MizanAndroid && typeof window.MizanAndroid.hasDndPermission === 'function' && !window.MizanAndroid.hasDndPermission()) {
          showToast('Tap "Grant DND Access" below so Android permits Auto-Silent');
        } else {
          showToast(cur.enabled ? (window.MizanAndroid ? `Auto-Silent DND active (${n} alarms scheduled)` : 'Auto-Silent DND saved (runs on Android)') : 'Auto-Silent DND off');
        }
        break;
      }

      case 'toggle-dnd-prayer': {
        const pid = actEl.getAttribute('data-prayer');
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        cur[pid] = !(cur[pid] !== false);
        S.updateSettings({ autoSilent: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-dnd-start': {
        const val = parseInt(actEl.getAttribute('data-val'), 10) || 0;
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        cur.startBeforeMin = val;
        S.updateSettings({ autoSilent: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-dnd-dur': {
        const val = parseInt(actEl.getAttribute('data-val'), 10) || 20;
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        cur.durationMin = val;
        S.updateSettings({ autoSilent: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'grant-dnd-perm':
        if (window.MizanAndroid && typeof window.MizanAndroid.openDndSettings === 'function') {
          ctx._pendingPermReturn = true;
          window.MizanAndroid.openDndSettings();
          showToast('Allow Mīzān in Do Not Disturb Access, then return');
        }
        break;

      // Per-Prayer DND Turn-Off Duration (e.g. 20m after Fajr, 15m after others)
      case 'step-dnd-prayer-dur': {
        const pid = actEl.getAttribute('data-prayer');
        const delta = parseInt(actEl.getAttribute('data-delta'), 10) || 0;
        const cur = Object.assign({}, S.getSettings().autoSilent || {});
        const durs = Object.assign({ fajr: 20, dhuhr: 15, asr: 15, maghrib: 15, isha: 20 }, cur.durations || {});
        const baseVal = Number(durs[pid] != null ? durs[pid] : (cur.durationMin || 15));
        durs[pid] = Math.max(5, Math.min(90, baseVal + delta));
        cur.durations = durs;
        S.updateSettings({ autoSilent: cur });
        syncAndroidPrayerAlarms();
        A.playSound('bead');
        render();
        break;
      }

      // Deed Reordering (Today & Deeds tab)
      case 'toggle-today-reorder':
        ctx.todayDeedReorder = !ctx.todayDeedReorder;
        A.playSound('bead');
        render();
        break;

      case 'move-deed': {
        const did = actEl.getAttribute('data-deed');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        if (!did || !dir) break;
        const allIds = S.getDeeds().map(d => d.id);
        const listEl = actEl.closest('#todayDeedsList, #manageDeedsList');
        const visibleIds = listEl
          ? Array.from(listEl.querySelectorAll('[data-deed-row]')).map(el => el.getAttribute('data-deed-row'))
          : allIds;
        const visIdx = visibleIds.indexOf(did);
        const targetVisIdx = visIdx + dir;
        if (visIdx === -1 || targetVisIdx < 0 || targetVisIdx >= visibleIds.length) break;
        const neighborId = visibleIds[targetVisIdx];
        const fromIdx = allIds.indexOf(did);
        const toIdx = allIds.indexOf(neighborId);
        if (fromIdx === -1 || toIdx === -1) break;
        allIds.splice(fromIdx, 1);
        allIds.splice(toIdx, 0, did);
        S.reorderDeeds(allIds);
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      // Compact Display Mode Layout Customisation
      case 'set-display-val': {
        const key = actEl.getAttribute('data-key');
        const val = actEl.getAttribute('data-val');
        const curDc = Object.assign({}, S.getSettings().displayConfig || {});
        curDc[key] = val;
        S.updateSettings({ displayConfig: curDc });
        A.playSound('bead');
        render();
        break;
      }

      // Custom Categories for Habits & Deeds
      case 'set-habit-cat':
        ctx.habitCategory = actEl.getAttribute('data-cat') || 'All';
        render();
        break;

      case 'set-deed-cat':
        ctx.deedCategory = actEl.getAttribute('data-cat') || 'All';
        render();
        break;

      case 'open-category-modal': {
        const kind = actEl.getAttribute('data-kind') || 'habit';
        openCategoryModal(kind);
        break;
      }

      // Today Hero Widget Customizer, Safe Section Reordering & Presets
      case 'toggle-today-customize':
        ctx.todayCustomizeOpen = !ctx.todayCustomizeOpen;
        A.playSound('bead');
        render();
        break;

      case 'move-today-section': {
        const sec = actEl.getAttribute('data-sec');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        const order = (S.getSettings().todaySectionOrder || ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks']).slice();
        const idx = order.indexOf(sec);
        const target = idx + dir;
        if (idx === -1 || target < 0 || target >= order.length) break;
        order.splice(idx, 1);
        order.splice(target, 0, sec);
        S.updateSettings({ todaySectionOrder: order });
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      case 'reset-today-order':
        S.updateSettings({ todaySectionOrder: ['hero', 'wisdom', 'prayers', 'nafl', 'deeds', 'tasks'] });
        A.playSound('bead');
        render();
        showToast('Today section order reset to default');
        break;

      case 'apply-today-preset': {
        const preset = actEl.getAttribute('data-preset') || 'balanced';
        const presets = {
          minimal: {
            showHeroCard: true, showFardSection: true, showDeedsSection: true, showStakesBanner: true, showJumuahSection: true,
            showGreeting: true, showMoonOrb: true, showLocationRow: false, showProgressRing: true,
            showAstrolabe: false, showCountdownBar: true, showSunnahTimes: false, showPrayerStrip: false,
            showIslamicBadges: false, showWisdomBar: false, showNaflSection: false, showTasksSection: true,
          },
          balanced: {
            showHeroCard: true, showFardSection: true, showDeedsSection: true, showStakesBanner: true, showJumuahSection: true,
            showGreeting: true, showMoonOrb: true, showLocationRow: true, showProgressRing: true,
            showAstrolabe: false, showCountdownBar: true, showSunnahTimes: true, showPrayerStrip: true,
            showIslamicBadges: true, showWisdomBar: true, showNaflSection: false, showTasksSection: true,
          },
          full: {
            showHeroCard: true, showFardSection: true, showDeedsSection: true, showStakesBanner: true, showJumuahSection: true,
            showGreeting: true, showMoonOrb: true, showLocationRow: true, showProgressRing: true,
            showAstrolabe: true, showCountdownBar: true, showSunnahTimes: true, showPrayerStrip: true,
            showIslamicBadges: true, showWisdomBar: true, showNaflSection: true, showTasksSection: true,
          },
        };
        S.updateSettings(presets[preset] || presets.balanced);
        A.playSound('check');
        render();
        showToast(`Today widgets set to ${preset.charAt(0).toUpperCase() + preset.slice(1)}`);
        break;
      }

      // Custom User Tabs & Modular Widget Actions
      case 'open-custom-tab-modal':
        openCustomTabModal(null);
        break;

      case 'edit-custom-tab':
        openCustomTabModal(actEl.getAttribute('data-ctab'));
        break;

      case 'move-custom-tab': {
        const cid = actEl.getAttribute('data-ctab');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        S.moveCustomTab(cid, dir);
        A.playSound('bead');
        render();
        break;
      }

      case 'toggle-custom-tab-edit':
        ctx.customTabEditOpen = !ctx.customTabEditOpen;
        A.playSound('bead');
        render();
        break;

      case 'toggle-custom-tab-widget': {
        const cid = actEl.getAttribute('data-ctab');
        const wid = actEl.getAttribute('data-wid');
        const tabObj = S.getCustomTabById(cid);
        if (!tabObj) break;
        const nextW = (tabObj.widgets || []).map(w => w.id === wid ? Object.assign({}, w, { enabled: w.enabled === false }) : w);
        S.saveCustomTab(Object.assign({}, tabObj, { widgets: nextW }));
        A.playSound('bead');
        render();
        break;
      }

      case 'add-custom-tab-widget': {
        const cid = actEl.getAttribute('data-ctab');
        const wid = actEl.getAttribute('data-wid');
        const tabObj = S.getCustomTabById(cid);
        if (!tabObj || !wid) break;
        const list = (tabObj.widgets || []).slice();
        if (!list.some(w => w.id === wid)) {
          list.push({ id: wid, enabled: true });
          S.saveCustomTab(Object.assign({}, tabObj, { widgets: list }));
          A.playSound('check');
          render();
        }
        break;
      }

      case 'remove-custom-tab-widget': {
        const cid = actEl.getAttribute('data-ctab');
        const wid = actEl.getAttribute('data-wid');
        const tabObj = S.getCustomTabById(cid);
        if (!tabObj || !wid) break;
        const list = (tabObj.widgets || []).filter(w => w.id !== wid);
        S.saveCustomTab(Object.assign({}, tabObj, { widgets: list }));
        A.playSound('bead');
        render();
        break;
      }

      case 'move-custom-tab-widget': {
        const cid = actEl.getAttribute('data-ctab');
        const wid = actEl.getAttribute('data-wid');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        const tabObj = S.getCustomTabById(cid);
        if (!tabObj || !wid || !dir) break;
        const list = (tabObj.widgets || []).slice();
        const idx = list.findIndex(w => w.id === wid);
        const target = idx + dir;
        if (idx === -1 || target < 0 || target >= list.length) break;
        const [item] = list.splice(idx, 1);
        list.splice(target, 0, item);
        S.saveCustomTab(Object.assign({}, tabObj, { widgets: list }));
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      // Settings Navigator, Expandable Sticky Search & Reset Options
      case 'expand-settings-search': {
        openSettingsSearchAnimated();
        break;
      }

      case 'set-settings-cat':
        ctx.settingsCat = actEl.getAttribute('data-cat') || 'all';
        ctx.settingsQuery = '';
        ctx.settingsSearchOpen = false;
        render();
        if (window.scrollY > 110) window.scrollTo({ top: 0, behavior: 'smooth' });
        break;

      case 'clear-settings-search':
        ctx.settingsQuery = '';
        ctx.settingsSearchOpen = false;
        render();
        break;

      case 'open-reset-settings':
        openResetSettingsModal();
        break;

      case 'open-factory-reset':
        openFactoryResetModal();
        break;

      // Smart Cloud & Local Auto-Backup System
      case 'set-backup-freq': {
        const freq = actEl.getAttribute('data-val') || 'off';
        await syncBackupConfig({ enabled: freq !== 'off', frequency: freq });
        A.playSound('bead');
        render();
        showToast(freq === 'off' ? 'Scheduled auto-backup turned off' : `Auto-backup set to ${freq}`);
        break;
      }

      case 'toggle-backup-autoprune': {
        const curBk = Object.assign({}, S.getSettings().backupConfig || {}, (ctx.backupStatus && ctx.backupStatus.config) || {});
        const nextVal = !curBk.autoPruneOlderThanWeek;
        await syncBackupConfig({ autoPruneOlderThanWeek: nextVal });
        A.playSound('bead');
        render();
        showToast(nextVal ? 'Auto-prune enabled (keeps past 7 days)' : 'Auto-prune turned off');
        break;
      }

      case 'pick-cloud-folder': {
        showToast('Opening folder picker…');
        try {
          const res = await fetch('/api/backups/pick-folder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
          const data = await res.json();
          if (data && data.ok && data.path) {
            const low = data.path.toLowerCase();
            const provider = low.includes('google') || low.includes('my drive') ? 'gdrive-folder'
              : low.includes('mega') ? 'mega-folder'
              : low.includes('onedrive') ? 'onedrive-folder'
              : low.includes('dropbox') ? 'dropbox-folder'
              : 'custom-folder';
            await syncBackupConfig({ cloudProvider: provider, cloudFolderPath: data.path });
            await refreshBackupStatus(false);
            A.playSound('check');
            render();
            showToast(`Connected backup folder: ${data.path}`);
          } else {
            showToast('No folder selected');
          }
        } catch (_) {
          showToast('Could not open folder picker');
        }
        break;
      }

      case 'connect-detected-cloud': {
        const provider = actEl.getAttribute('data-provider') || 'custom-folder';
        const folderPath = actEl.getAttribute('data-path') || '';
        if (!folderPath) break;
        await syncBackupConfig({ cloudProvider: provider, cloudFolderPath: folderPath });
        await refreshBackupStatus(false);
        A.playSound('check');
        render();
        showToast(`Connected cloud folder: ${folderPath}`);
        break;
      }

      case 'disconnect-cloud':
        await syncBackupConfig({ cloudProvider: 'none', cloudFolderPath: '', webdavUrl: '', webdavUser: '', webdavPass: '' });
        await refreshBackupStatus(false);
        render();
        showToast('Cloud backup target disconnected (local backups still active)');
        break;

      case 'save-webdav-config': {
        const url = ((document.getElementById('webdavUrlInput') || {}).value || '').trim();
        const user = ((document.getElementById('webdavUserInput') || {}).value || '').trim();
        const pass = ((document.getElementById('webdavPassInput') || {}).value || '');
        if (!url) {
          showToast('Enter a WebDAV folder URL first');
          break;
        }
        await syncBackupConfig({ cloudProvider: 'webdav', webdavUrl: url, webdavUser: user, webdavPass: pass });
        await refreshBackupStatus(false);
        A.playSound('check');
        render();
        showToast('WebDAV cloud target saved! Click Backup Now to test.');
        break;
      }

      case 'android-save-cloud': {
        const fname = makeBackupFilename('cloud');
        const payload = buildLightweightBackupPayload('cloud');
        if (window.MizanAndroid && typeof window.MizanAndroid.saveBackupToCloudPicker === 'function') {
          window.MizanAndroid.saveBackupToCloudPicker(fname, payload);
          showToast('Choose Google Drive, MEGA, OneDrive or storage to save…');
        } else {
          showToast('Use Pick Cloud Folder on PC or Download JSON');
        }
        break;
      }

      case 'run-backup-now': {
        showToast('Saving lightweight backup snapshot…');
        try {
          const res = await runBackupSnapshotNow('manual');
          if (res && res.ok) {
            A.playSound('check');
            haptic('done');
            render();
            showToast(res.cloudSaved
              ? `Backup saved locally + cloud (${res.sizeKB} KB) ✓`
              : `Backup saved (${res.sizeKB} KB) ✓`);
          } else {
            showToast((res && res.error) || 'Backup failed');
          }
        } catch (_) {
          showToast('Could not create backup snapshot');
        }
        break;
      }

      case 'prune-old-backups': {
        try {
          let totalDel = 0;
          if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
            const res = await fetch('/api/backups/prune', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ keepDays: 7 }),
            });
            const data = await res.json();
            totalDel = (data && data.totalDeleted) || 0;
          } else if (window.MizanAndroid && typeof window.MizanAndroid.pruneOldBackups === 'function') {
            totalDel = window.MizanAndroid.pruneOldBackups(7) || 0;
          }
          await refreshBackupStatus(false);
          A.playSound('bead');
          render();
          showToast(totalDel > 0
            ? `Cleared ${totalDel} backup(s) older than 7 days`
            : 'No backups older than 7 days found');
        } catch (_) {
          showToast('Could not prune old backups');
        }
        break;
      }

      case 'refresh-backups':
        await refreshBackupStatus(false);
        render();
        showToast('Backup list refreshed');
        break;

      case 'restore-snapshot': {
        const fname = actEl.getAttribute('data-file');
        if (fname) openRestoreSnapshotModal(fname);
        break;
      }

      case 'delete-snapshot': {
        const fname = actEl.getAttribute('data-file');
        if (!fname) break;
        try {
          if (window.MizanSync && window.MizanSync.state && window.MizanSync.state.isPcLocal) {
            await fetch('/api/backups/delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ filename: fname }),
            });
          } else if (window.MizanAndroid && typeof window.MizanAndroid.deleteBackupSnapshot === 'function') {
            window.MizanAndroid.deleteBackupSnapshot(fname);
          }
          await refreshBackupStatus(false);
          render();
          showToast(`Removed backup ${fname}`);
        } catch (_) {
          showToast('Could not delete backup');
        }
        break;
      }

      // Sync & Backup (Download JSON)
      case 'export-backup': {
        const payload = JSON.stringify({
          app: 'Mizan',
          exportedAt: Date.now(),
          records: S.getAllRecords(),
        }, null, 2);
        const filename = `mizan-backup-${I.toDateStr(new Date())}.json`;
        if (window.MizanAndroid && typeof window.MizanAndroid.saveBackupFile === 'function') {
          const savedPath = window.MizanAndroid.saveBackupFile(filename, payload);
          showToast(savedPath ? `Saved to ${savedPath}` : 'Backup saved');
        } else {
          const blob = new Blob([payload], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast(`Downloaded ${filename}`);
        }
        break;
      }

      // =====================================================================
      // v3.2 HYPER-CUSTOMISATION, ORBITAL SKY, PRAYER SUBTASKS & TAB CONTROLS
      // =====================================================================
      case 'set-sky-mode': {
        const mode = actEl.getAttribute('data-mode') === 'orbital' ? 'orbital' : 'arc';
        S.updateSettings({ skyPreviewMode: mode });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        // Re-rendered sky stage eases in instead of snapping (arc <-> 24h orbit)
        requestAnimationFrame(() => {
          const st = document.getElementById('celestialDomeStage');
          if (!st || document.documentElement.getAttribute('data-motion') === 'reduced') return;
          st.classList.remove('sky-mode-enter');
          void st.offsetWidth;
          st.classList.add('sky-mode-enter');
        });
        showToast(mode === 'orbital' ? 'Sky Preview: 24h Earth Orbit' : 'Sky Preview: Horizon Arc');
        break;
      }

      case 'set-arabic-scale': {
        const sc = Math.max(85, Math.min(140, parseInt(actEl.getAttribute('data-val'), 10) || 100));
        S.updateSettings({ arabicScale: sc });
        keepAnchoredUnderThumb(actEl, () => {
          applyTheme();
          if (!syncSettingsControlsInPlace(actEl)) render();
        });
        A.playSound('bead');
        showToast(`Arabic script scale set to ${sc}%`);
        break;
      }

      case 'open-inline-prayer-sub': {
        const pid = actEl.getAttribute('data-prayer');
        if (!pid) break;
        ctx.addingPrayerSubFor = ctx.addingPrayerSubFor === pid ? null : pid;
        if (ctx.addingPrayerSubFor && ctx.collapsedPrayerSubs) delete ctx.collapsedPrayerSubs[pid];
        A.playSound('bead');
        render();
        break;
      }

      case 'close-inline-prayer-sub':
        ctx.addingPrayerSubFor = null;
        render();
        break;

      case 'toggle-prayer-sub': {
        const pid = actEl.getAttribute('data-prayer');
        const sid = actEl.getAttribute('data-sub');
        if (!pid || !sid) break;
        const done = S.togglePrayerSubtask(ctx.selectedDate, pid, sid);
        if (done) A.triggerSparkBurst(actEl);
        A.playSound(done ? 'check' : 'bead');
        haptic('light');
        render();
        break;
      }

      case 'delete-prayer-sub': {
        const pid = actEl.getAttribute('data-prayer');
        const sid = actEl.getAttribute('data-sub');
        if (!pid || !sid) break;
        S.removePrayerSubtask(pid, sid);
        A.playSound('bead');
        render();
        break;
      }

      case 'toggle-tab-customize': {
        const tkey = actEl.getAttribute('data-tkey');
        if (!tkey) break;
        ctx.tabCustomizeOpen = ctx.tabCustomizeOpen || {};
        ctx.tabCustomizeOpen[tkey] = !ctx.tabCustomizeOpen[tkey];
        A.playSound('bead');
        render();
        break;
      }

      case 'toggle-tab-section': {
        const tkey = actEl.getAttribute('data-tkey');
        const sec = actEl.getAttribute('data-sec');
        if (!tkey || !sec) break;
        const defs = (window.MizanViews && window.MizanViews.TAB_SECTION_DEFS && window.MizanViews.TAB_SECTION_DEFS[tkey]) || [];
        S.toggleTabSection(tkey, defs.map(d => d.id), sec);
        A.playSound('bead');
        render();
        break;
      }

      case 'move-tab-section': {
        const tkey = actEl.getAttribute('data-tkey');
        const sec = actEl.getAttribute('data-sec');
        const dir = parseInt(actEl.getAttribute('data-dir'), 10) || 0;
        if (!tkey || !sec || !dir) break;
        const defs = (window.MizanViews && window.MizanViews.TAB_SECTION_DEFS && window.MizanViews.TAB_SECTION_DEFS[tkey]) || [];
        S.moveTabSection(tkey, defs.map(d => d.id), sec, dir);
        A.playSound('bead');
        haptic('light');
        render();
        break;
      }

      case 'reset-tab-sections': {
        const tkey = actEl.getAttribute('data-tkey');
        if (!tkey) break;
        S.resetTabSections(tkey);
        A.playSound('bead');
        render();
        showToast('Section layout reset to defaults');
        break;
      }

      case 'pick-mosaic-day': {
        const ds = actEl.getAttribute('data-date');
        if (!ds) break;
        ctx.mosaicPickedDate = ds;
        A.playSound('bead');
        render();
        break;
      }

      case 'edit-section-meta': {
        const sid = actEl.getAttribute('data-sec-id');
        const defName = actEl.getAttribute('data-def-name') || '';
        const defIcon = actEl.getAttribute('data-def-icon') || '';
        if (sid) openMetaCustomizeModal('section', sid, defName, defIcon);
        break;
      }

      case 'edit-tab-meta': {
        const tid = actEl.getAttribute('data-tab-id');
        const defName = actEl.getAttribute('data-def-name') || '';
        const defIcon = actEl.getAttribute('data-def-icon') || '';
        if (tid) openMetaCustomizeModal('tab', tid, defName, defIcon);
        break;
      }

      case 'remove-builtin-tab': {
        const tid = actEl.getAttribute('data-tab-id');
        if (!tid) break;
        const disp = getTabDisplayName(tid);
        const res = S.setBuiltInTabVisible(tid, false);
        if (!res || !res.ok) {
          showToast((res && res.reason) || 'Keep at least one active tab in navigation');
          break;
        }
        if (ctx.tab === tid) ctx.tab = getFirstVisibleTab();
        A.playSound('bead');
        render();
        showToast(`Removed "${disp}" from navigation (re-add anytime)`);
        break;
      }

      case 'readd-builtin-tab': {
        const tid = actEl.getAttribute('data-tab-id');
        if (!tid) break;
        S.setBuiltInTabVisible(tid, true);
        A.playSound('check');
        render();
        showToast(`Re-added "${getTabDisplayName(tid)}" to navigation`);
        break;
      }

      case 'restore-all-tabs': {
        S.restoreAllBuiltInTabs();
        A.playSound('check');
        render();
        showToast('All built-in tabs restored to navigation');
        break;
      }

      // =====================================================================
      // v1.0 OFFICIAL RELEASE: DEED & HABIT SUBTASKS, EXPANDED REFLECT,
      // MULTI-LAYOUT PRESETS, MASJID TV PREVIEW IQĀMAH & CHEATSHEET
      // =====================================================================
      case 'open-inline-deed-sub': {
        const did = actEl.getAttribute('data-deed');
        if (!did) break;
        ctx.addingDeedSubFor = ctx.addingDeedSubFor === did ? null : did;
        if (ctx.addingDeedSubFor && ctx.collapsedDeedSubs) delete ctx.collapsedDeedSubs[did];
        A.playSound('bead');
        render();
        break;
      }

      case 'close-inline-deed-sub':
        ctx.addingDeedSubFor = null;
        render();
        break;

      case 'toggle-deed-sub': {
        const did = actEl.getAttribute('data-deed');
        const sid = actEl.getAttribute('data-sub');
        if (!did || !sid) break;
        const done = S.toggleDeedSubtask(ctx.selectedDate, did, sid);
        if (done) A.triggerSparkBurst(actEl);
        A.playSound(done ? 'check' : 'bead');
        haptic('light');
        render();
        break;
      }

      case 'delete-deed-sub': {
        const did = actEl.getAttribute('data-deed');
        const sid = actEl.getAttribute('data-sub');
        if (!did || !sid) break;
        S.removeDeedSubtask(did, sid);
        A.playSound('bead');
        render();
        break;
      }

      case 'open-inline-habit-sub': {
        const hid = actEl.getAttribute('data-habit');
        if (!hid) break;
        ctx.addingHabitSubFor = ctx.addingHabitSubFor === hid ? null : hid;
        if (ctx.addingHabitSubFor && ctx.collapsedHabitSubs) delete ctx.collapsedHabitSubs[hid];
        A.playSound('bead');
        render();
        break;
      }

      case 'close-inline-habit-sub':
        ctx.addingHabitSubFor = null;
        render();
        break;

      case 'toggle-habit-sub': {
        const hid = actEl.getAttribute('data-habit');
        const sid = actEl.getAttribute('data-sub');
        if (!hid || !sid) break;
        const targetDate = ctx.tab === 'habits' ? I.getActiveTodayStr(S.getSettings()) : ctx.selectedDate;
        const done = S.toggleHabitSubtask(targetDate, hid, sid);
        if (done) A.triggerSparkBurst(actEl);
        A.playSound(done ? 'check' : 'bead');
        haptic('light');
        render();
        break;
      }

      case 'delete-habit-sub': {
        const hid = actEl.getAttribute('data-habit');
        const sid = actEl.getAttribute('data-sub');
        if (!hid || !sid) break;
        S.removeHabitSubtask(hid, sid);
        A.playSound('bead');
        render();
        break;
      }

      case 'use-reflect-prompt': {
        const field = actEl.getAttribute('data-target-field') || actEl.getAttribute('data-field') || 'gratitude';
        const text = (actEl.getAttribute('data-prompt-text') || actEl.getAttribute('data-prompt') || '').trim();
        const idMap = { gratitude: 'refGratitude', improve: 'refImprove', dua: 'refDua' };
        const ta = document.getElementById(idMap[field] || 'refGratitude');
        if (ta && text) {
          const curVal = ta.value || '';
          if (!curVal.trim()) {
            ta.value = `${text}\n`;
          } else if (!curVal.includes(text)) {
            ta.value = `${curVal.replace(/\s+$/, '')}\n\n${text}\n`;
          }
          ta.focus();
          try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (_) {}
          ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
          A.playSound('bead');
        }
        break;
      }

      case 'toggle-reflect-sleep': {
        const key = actEl.getAttribute('data-key');
        if (!key) break;
        const done = S.toggleReflectSleep(ctx.selectedDate, key);
        if (done) A.triggerSparkBurst(actEl);
        A.playSound(done ? 'check' : 'bead');
        haptic('light');
        render();
        break;
      }

      case 'apply-layout-preset': {
        const presetId = actEl.getAttribute('data-preset');
        if (!presetId) break;
        const presetObj = (S.LAYOUT_PRESETS || []).find(p => p.id === presetId);
        const applied = S.applyLayoutPreset(presetId);
        if (applied) {
          applyTheme(true);
          A.playSound('check');
          haptic('done');
          if (!syncSettingsControlsInPlace(actEl)) render();
          showToast(presetObj ? `Layout applied: ${presetObj.name}` : 'Layout preset applied');
        }
        break;
      }

      case 'set-deed-style': {
        const rawVal = actEl.getAttribute('data-val') || 'classic';
        const val = ['classic', 'daily-deeds', 'bento', 'minimal-list'].includes(rawVal) ? rawVal : 'classic';
        S.updateSettings({ deedCardStyle: val });
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-zoom-pos':
      case 'set-zoom-time':
      case 'set-simple-toggle':
      case 'set-simple-pos':
      case 'set-simple-fade': {
        const map = {
          'set-zoom-pos': ['zoomIndicatorPos', ['top-right', 'top-center', 'bottom-center', 'bottom-right']],
          'set-zoom-time': ['zoomIndicatorTime', ['quick', 'normal', 'long']],
          'set-simple-toggle': ['simpleToggle', ['pill', 'dot', 'off']],
          'set-simple-pos': ['simpleTogglePos', ['bottom-right', 'bottom-left', 'top-right', 'top-left']],
          'set-simple-fade': ['simpleToggleFade', ['faint', 'clear']],
        };
        const [key, allowed] = map[action];
        const v = actEl.getAttribute('data-val');
        if (!allowed.includes(v)) break;
        S.updateSettings({ [key]: v });
        applyTheme();
        A.playSound('bead');
        if (action === 'set-zoom-pos' || action === 'set-zoom-time') window.__mizanShowZoomHud && window.__mizanShowZoomHud(true);
        if (action === 'set-simple-toggle' && v === 'off') showToast('Exit pill hidden — you can still turn Simple Mode off in Settings');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-glow-size': {
        const rawVal = actEl.getAttribute('data-val') || 'balanced';
        const val = ['compact', 'balanced', 'wide'].includes(rawVal) ? rawVal : 'balanced';
        S.updateSettings({ glassGlowSize: val });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-sidebar-style': {
        const rawVal = actEl.getAttribute('data-val') || 'docked';
        const val = ['docked', 'compact', 'floating'].includes(rawVal) ? rawVal : 'docked';
        S.updateSettings({ sidebarStyle: val });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-content-width': {
        const rawVal = actEl.getAttribute('data-val') || 'balanced';
        const val = ['focused', 'balanced', 'wide'].includes(rawVal) ? rawVal : 'balanced';
        S.updateSettings({ contentWidth: val });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'set-card-depth': {
        const rawVal = actEl.getAttribute('data-val') || 'subtle';
        const val = ['flat', 'subtle', 'elevated'].includes(rawVal) ? rawVal : 'subtle';
        S.updateSettings({ cardDepth: val });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        break;
      }

      case 'welcome-set': {
        const k = actEl.getAttribute('data-key');
        if (k !== 'simpleMode' && k !== 'enableStakes') break;
        S.updateSettings({ [k]: actEl.getAttribute('data-value') === 'true' });
        applyTheme();
        A.playSound('bead');
        render();
        break;
      }

      case 'dismiss-welcome':
        S.updateSettings({ welcomeDismissed: true });
        A.playSound('check');
        render();
        showToast('Welcome to Mīzān · May Allāh bless your day');
        break;

      case 'toggle-preview-iqamah': {
        const nextActive = !ctx.previewIqamahActive;
        ctx.previewIqamahActive = nextActive;
        if (nextActive) {
          const curDc = Object.assign({}, S.getSettings().displayConfig || {});
          if (curDc.layout !== 'masjid-tv') {
            curDc.layout = 'masjid-tv';
            S.updateSettings({ displayConfig: curDc });
          }
          ctx.previewIqamahTotalSec = 90;
          ctx.previewIqamahEndsAt = Date.now() + 90000;
          ctx.lastTvIqamahActive = true;
          A.playSound('jamaah');
          render();
          showToast('Previewing live 90s Masjid Iqāmah Countdown');
        } else {
          ctx.previewIqamahEndsAt = 0;
          ctx.lastTvIqamahActive = false;
          A.playSound('bead');
          render();
          showToast('Returned to Masjid TV display');
        }
        break;
      }

      case 'open-shortcuts-modal':
        openShortcutsModal();
        break;

      // =====================================================================
      // v1.0 CRAFT CONTROLS: TYPOGRAPHY, ICON/HERO SCALE, SIDE DOCK,
      // GUARDRAIL LABEL COLORS & SAVED SETTINGS PRESETS STUDIO
      // =====================================================================
      case 'set-text-size': {
        const rawVal = actEl.getAttribute('data-val') || 'default';
        const val = ['xs', 'sm', 'default', 'lg', 'xl'].includes(rawVal) ? rawVal : 'default';
        S.updateSettings({ textSize: val });
        keepAnchoredUnderThumb(actEl, () => {
          applyTheme();
          if (!syncSettingsControlsInPlace(actEl)) render();
        });
        A.playSound('bead');
        const labels = { xs: 'Extra Small', sm: 'Small', default: 'Default', lg: 'Large', xl: 'Extra Large' };
        showToast(`Text size: ${labels[val] || val}`);
        break;
      }

      case 'set-item-icon-size': {
        const rawVal = actEl.getAttribute('data-val') || 'balanced';
        const val = ['compact', 'balanced', 'large'].includes(rawVal) ? rawVal : 'balanced';
        S.updateSettings({ itemIconSize: val });
        keepAnchoredUnderThumb(actEl, () => {
          applyTheme();
          if (!syncSettingsControlsInPlace(actEl)) render();
        });
        A.playSound('bead');
        const labels = { compact: 'Compact', balanced: 'Balanced', large: 'Large' };
        showToast(`Deeds & Habits icon size: ${labels[val] || val}`);
        break;
      }

      case 'set-hero-times-size': {
        const rawVal = actEl.getAttribute('data-val') || 'balanced';
        const val = ['compact', 'balanced', 'large'].includes(rawVal) ? rawVal : 'balanced';
        S.updateSettings({ heroPrayerTimesSize: val });
        applyTheme();
        A.playSound('bead');
        if (!syncSettingsControlsInPlace(actEl)) render();
        const labels = { compact: 'Compact', balanced: 'Balanced', large: 'Large' };
        showToast(`Prayer times strip: ${labels[val] || val}`);
        break;
      }

      case 'toggle-side-dock': {
        const nextHidden = !S.getSettings().sideDockHidden;
        S.updateSettings({ sideDockHidden: nextHidden });
        applyTheme();
        A.playSound('bead');
        haptic('light');
        if (ctx.tab === 'settings') syncSettingsControlsInPlace(actEl);
        showToast(nextHidden ? 'Side dock hidden · Click Menu or press [ to restore' : 'Side dock restored');
        break;
      }

      // ---------------- Fine Details Studio
      case 'fine-group': {
        ctx.fineGroup = actEl.getAttribute('data-group') || 'text';
        const studio = actEl.closest('.ft-studio');
        if (studio) {
          // Instant, no re-render: flip the visible panel & tab state in place
          studio.querySelectorAll('.ft-group-tab').forEach(t => {
            const on = t.getAttribute('data-group') === ctx.fineGroup;
            t.classList.toggle('is-active', on);
            t.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          studio.querySelectorAll('.ft-panel').forEach(p => p.classList.toggle('is-active', p.getAttribute('data-ft-panel') === ctx.fineGroup));
        }
        A.playSound('bead');
        break;
      }
      case 'fine-toggle': {
        const id = actEl.getAttribute('data-ft');
        const ft = Object.assign({}, S.getSettings().fineTune || {});
        const it = window.MizanViews.fineTuneItems().find(x => x.id === id);
        if (!it) break;
        const cur = ft[id] !== undefined ? Boolean(ft[id]) : Boolean(it.def);
        if (!cur === Boolean(it.def)) delete ft[id]; else ft[id] = !cur;
        S.updateSettings({ fineTune: ft });
        applyTheme();
        A.playSound('bead');
        render();
        break;
      }
      case 'fine-reset': {
        const id = actEl.getAttribute('data-ft');
        const ft = Object.assign({}, S.getSettings().fineTune || {});
        delete ft[id];
        S.updateSettings({ fineTune: ft });
        applyTheme();
        A.playSound('bead');
        render();
        break;
      }
      case 'fine-reset-group': {
        const gid = actEl.getAttribute('data-group');
        const ft = Object.assign({}, S.getSettings().fineTune || {});
        window.MizanViews.fineTuneItems().filter(x => x.group === gid).forEach(x => { delete ft[x.id]; });
        S.updateSettings({ fineTune: ft });
        applyTheme();
        A.playSound('bead');
        render();
        showToast('Group back to defaults · Undo to bring it back');
        break;
      }
      case 'fine-reset-all':
        S.updateSettings({ fineTune: {} });
        applyTheme();
        A.playSound('bead');
        render();
        showToast('All fine details reset · Undo to bring them back');
        break;

      case 'set-history-btns':
        S.updateSettings({ historyButtons: actEl.getAttribute('data-val') || 'auto' });
        applyTheme();
        A.playSound('bead');
        render();
        updateHistoryPill(true);
        break;

      // ---------------- Undo / Redo buttons
      case 'history-undo':
      case 'history-redo':
        runHistoryStep(action === 'history-undo' ? 'undo' : 'redo');
        break;

      case 'set-guardrail-color': {
        const key = actEl.getAttribute('data-key');
        if (key !== 'habitReplacementColor' && key !== 'habitPenaltyColor') break;
        const rawHex = (actEl.getAttribute('data-hex') || '').trim();
        const hex = rawHex === 'match' ? 'match' : (/^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : '');
        S.updateSettings({ [key]: hex });
        A.playSound('bead');
        render();
        showToast(hex === 'match' ? 'Label now matches the rest of the text' : hex ? 'Guardrail label color updated' : 'Guardrail label color reset to default');
        break;
      }

      case 'apply-settings-preset': {
        const presetId = actEl.getAttribute('data-preset-id');
        if (!presetId) break;
        const applied = S.applySavedSettingsPreset(presetId);
        if (applied) {
          applyTheme(true);
          A.playSound('check');
          haptic('done');
          render();
          showToast(`Applied preset “${applied.name}” ✓`);
        } else {
          showToast('Could not load saved preset');
        }
        break;
      }

      case 'overwrite-settings-preset': {
        const presetId = actEl.getAttribute('data-preset-id');
        if (!presetId) break;
        const existing = (S.getSavedSettingsPresets() || []).find(p => p.id === presetId);
        const updated = S.saveSettingsPreset(existing ? existing.name : 'My Preset', presetId);
        A.playSound('check');
        haptic('light');
        render();
        showToast(`Updated preset “${updated.name}” ✓`);
        break;
      }

      case 'delete-settings-preset': {
        const presetId = actEl.getAttribute('data-preset-id');
        if (!presetId) break;
        const existing = (S.getSavedSettingsPresets() || []).find(p => p.id === presetId);
        S.deleteSavedSettingsPreset(presetId);
        A.playSound('bead');
        render();
        showToast(existing ? `Deleted preset “${existing.name}”` : 'Preset deleted');
        break;
      }
    }
  }

  // Zero-Lag Cached-Rect Cross-Widget Liquid Glass & Frutiger Aero Proximity Specular Glow
  // ZERO getBoundingClientRect() calls inside rAF; auto-sleeps (rafId = null) for 0% idle CPU/GPU!
  function bindSpecularPointer() {
    const GLASS_SELECTOR = '.prayer-card, .deed-card, .habit-card, .sanctuary-hero, .card, .settings-group, .dd-summary-card, .dd-deed-row, .simple-row-card, .lunar-banner-card, .check-row, .qada-card, .reward-shop-card, .today-customize-drawer, .settings-nav-bar, .settings-fold, .prayer-bento-card, .prayer-compact-dock, .welcome-setup-card, .disp-tv-stage, .tv-prayer-card, .layout-preset-card';
    let tx = -9999, ty = -9999;
    let gx = -9999, gy = -9999;
    let pointerIn = false;
    let rafId = null;
    let rectCache = [];
    let cacheDirty = true;
    const prevStateByEl = new WeakMap();

    const getGlowRadius = () => {
      const sz = (window.MizanStore && window.MizanStore.getSettings
        ? window.MizanStore.getSettings().glassGlowSize
        : document.documentElement.getAttribute('data-glow-size')) || 'balanced';
      if (sz === 'compact') return 155;
      if (sz === 'wide') return 315;
      return 225;
    };

    const isPerfMode = () => {
      const s = window.MizanStore && window.MizanStore.getSettings ? window.MizanStore.getSettings() : null;
      return Boolean((s && s.perfMode) || document.documentElement.getAttribute('data-perf-mode') === 'on');
    };

    const isGlowSupported = () => {
      if (isPerfMode()) return false;
      const root = document.documentElement;
      const surf = root.getAttribute('data-surface') || '';
      const glowLevel = root.getAttribute('data-glow') || 'subtle';
      const reduced = root.getAttribute('data-motion') === 'reduced';
      return (surf === 'liquid-glass' || surf === 'frutiger-aero') && glowLevel !== 'off' && !reduced;
    };

    const rebuildRectCache = () => {
      const nodes = document.querySelectorAll(GLASS_SELECTOR);
      const next = [];
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        const prev = prevStateByEl.get(el);
        const entry = {
          el,
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          lastX: prev ? prev.lastX : -9999,
          lastY: prev ? prev.lastY : -9999,
          lastOp: prev ? prev.lastOp : 0,
          isHot: prev ? prev.isHot : false,
        };
        prevStateByEl.set(el, entry);
        next.push(entry);
      }
      rectCache = next;
      cacheDirty = false;
    };

    invalidateGlowCache = () => {
      cacheDirty = true;
      if (rectCache.length) {
        rectCache = rectCache.filter(c => c.el && c.el.isConnected);
      }
    };

    const clearAllGlow = () => {
      pointerIn = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (let i = 0; i < rectCache.length; i++) {
        const c = rectCache[i];
        if (c.lastOp !== 0 || c.isHot) {
          c.el.style.setProperty('--glass-glow-op', '0');
          c.el.classList.remove('is-glass-hot');
          c.lastOp = 0;
          c.isHot = false;
        }
      }
    };
    clearSpecularGlowNow = clearAllGlow;

    // Zoom-aware cost control: zooming in multiplies the device pixels every glow layer must repaint
    // (and the backdrop blur behind it), so keep the glow's on-screen footprint constant and cap
    // the update rate once heavily zoomed.
    let lastTickTs = 0;
    const saverOn = () => document.documentElement.getAttribute('data-glow-saver') !== 'off';

    const tickGlow = (ts) => {
      rafId = null;
      if (!isGlowSupported() || !pointerIn) {
        clearAllGlow();
        return;
      }

      const zf = saverOn() ? Math.max(1, getZoomFactor()) : 1;
      const throttled = zf >= 1.4;
      if (throttled && typeof ts === 'number' && ts - lastTickTs < 30) {
        rafId = requestAnimationFrame(tickGlow);
        return;
      }
      lastTickTs = typeof ts === 'number' ? ts : 0;

      const dxStep = tx - gx;
      const dyStep = ty - gy;
      const remDist = Math.hypot(dxStep, dyStep);
      const ease = throttled ? 0.36 : 0.22;
      if (remDist < 0.35) {
        gx = tx;
        gy = ty;
      } else {
        gx += dxStep * ease;
        gy += dyStep * ease;
      }

      const glowLevel = document.documentElement.getAttribute('data-glow') || 'subtle';
      const glowMul = glowLevel === 'rich' ? 0.85 : 0.62;
      const radius = getGlowRadius() / zf;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      let coolingCount = 0;

      for (let i = 0; i < rectCache.length; i++) {
        const c = rectCache[i];
        const outOfView = c.bottom < -radius || c.top > vh + radius || c.right < -radius || c.left > vw + radius;

        let targetOp = 0;
        let mx = c.lastX;
        let my = c.lastY;

        if (!outOfView) {
          const cx = gx < c.left ? c.left : (gx > c.right ? c.right : gx);
          const cy = gy < c.top ? c.top : (gy > c.bottom ? c.bottom : gy);
          const dist = Math.hypot(gx - cx, gy - cy);
          if (dist < radius) {
            const t = 1 - dist / radius;
            targetOp = (t * t * (3 - 2 * t)) * glowMul;
            mx = gx - c.left;
            my = gy - c.top;
          }
        }

        if (targetOp > 0) {
          const posChanged = Math.abs(mx - c.lastX) >= 0.5 || Math.abs(my - c.lastY) >= 0.5;
          const opChanged = Math.abs(targetOp - c.lastOp) >= 0.008;
          if (posChanged || opChanged) {
            if (posChanged) {
              c.el.style.setProperty('--mx', `${mx.toFixed(1)}px`);
              c.el.style.setProperty('--my', `${my.toFixed(1)}px`);
              c.lastX = mx;
              c.lastY = my;
            }
            if (opChanged) {
              c.el.style.setProperty('--glass-glow-op', targetOp.toFixed(3));
              c.lastOp = targetOp;
            }
            const nextHot = targetOp > 0.02;
            if (nextHot !== c.isHot) {
              c.el.classList.toggle('is-glass-hot', nextHot);
              c.isHot = nextHot;
            }
          }
        } else if (c.lastOp > 0 || c.isHot) {
          const cooled = c.lastOp * 0.68;
          if (cooled < 0.012) {
            c.el.style.setProperty('--glass-glow-op', '0');
            if (c.isHot) c.el.classList.remove('is-glass-hot');
            c.lastOp = 0;
            c.isHot = false;
          } else {
            coolingCount++;
            if (Math.abs(cooled - c.lastOp) >= 0.008) {
              c.el.style.setProperty('--glass-glow-op', cooled.toFixed(3));
              c.lastOp = cooled;
            }
            const nextHot = cooled > 0.02;
            if (nextHot !== c.isHot) {
              c.el.classList.toggle('is-glass-hot', nextHot);
              c.isHot = nextHot;
            }
          }
        }
      }

      if (Math.hypot(tx - gx, ty - gy) >= 0.35 || coolingCount > 0) {
        rafId = requestAnimationFrame(tickGlow);
      }
    };

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (isPerfMode()) {
        if (pointerIn || rafId !== null) clearAllGlow();
        return;
      }
      if (!isGlowSupported()) {
        if (pointerIn || rafId !== null) clearAllGlow();
        return;
      }
      if (cacheDirty) {
        rebuildRectCache();
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!pointerIn) {
        gx = tx;
        gy = ty;
        pointerIn = true;
      }
      if (rafId === null) rafId = requestAnimationFrame(tickGlow);
    }, { passive: true });

    window.addEventListener('scroll', () => { if (!isPerfMode()) cacheDirty = true; }, { passive: true });
    window.addEventListener('resize', () => { if (!isPerfMode()) cacheDirty = true; }, { passive: true });
    document.addEventListener('pointerleave', clearAllGlow);
    document.addEventListener('mouseleave', clearAllGlow);
    window.addEventListener('blur', clearAllGlow);
  }

  // Zoom tracking + fading % badge. WebView2/Chromium zoom (Ctrl +/-/0, Ctrl+wheel) changes
  // devicePixelRatio and fires `resize`. The Windows display scale is folded into a baseline so
  // 100% means "not zoomed" even on a 125%/150% display.
  function bindZoomHud() {
    const hud = document.getElementById('zoomHud');
    const root = document.documentElement;
    const snap = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3];
    let base = 1;
    const d0 = window.devicePixelRatio || 1;
    for (const c of snap) { if (Math.abs(d0 - c) / c < 0.04) { base = c; break; } }
    let lastDpr = d0;
    let hideTimer = 0;
    let lastPct = null;

    const durMs = () => {
      const t = (window.MizanStore.getSettings().zoomIndicatorTime) || 'quick';
      return t === 'long' ? 2400 : t === 'normal' ? 1500 : 900;
    };
    const applyZoom = () => {
      const z = (window.devicePixelRatio || 1) / base;
      window.__mizanZoom = z;
      root.style.setProperty('--zoom-factor', z.toFixed(3));
      if (window.MizanStore.getSettings().zoomGlowSaver === false || z <= 1) root.style.removeProperty('--glass-glow-r');
      else root.style.setProperty('--glass-glow-r', `${Math.round(225 / z)}px`);
      root.setAttribute('data-zoomed', z >= 1.14 ? 'in' : z <= 0.88 ? 'out' : 'none');
      invalidateGlowCache();
      return Math.round(z * 100);
    };
    const show = (force) => {
      const s = window.MizanStore.getSettings();
      if (!hud || s.zoomIndicator === false) return;
      const pct = force && lastPct !== null ? lastPct : applyZoom();
      lastPct = pct;
      hud.innerHTML = `<span class="zoom-hud-num">${pct}%</span><span class="zoom-hud-bar"><i style="width:${Math.max(4, Math.min(100, ((pct - 25) / 275) * 100)).toFixed(1)}%"></i><b></b></span>`;
      hud.classList.toggle('is-reset', pct === 100);
      hud.style.setProperty('--zoom-hud-ms', `${durMs()}ms`);
      hud.classList.remove('is-on');
      void hud.offsetWidth;                       // restart the fade
      hud.classList.add('is-on');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => hud.classList.remove('is-on'), durMs());
    };
    window.__mizanShowZoomHud = show;
    zoomSettingsChanged = () => { applyZoom(); };
    const onChange = () => {
      const d = window.devicePixelRatio || 1;
      if (Math.abs(d - lastDpr) < 0.001) return;
      lastDpr = d;
      show(false);
    };
    window.addEventListener('resize', onChange, { passive: true });
    applyZoom();
    lastPct = Math.round((window.__mizanZoom || 1) * 100);
  }

  // Smooth Mouse-Wheel Hover Stepping for .stepper controls, range sliders & number inputs (Desktop only)!
  function bindWheelSteppers() {
    const isTouchOnly = Boolean(window.MizanAndroid || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches));
    if (isTouchOnly) return;
    let lastStepAt = 0;
    window.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.deltaY) return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const dir = e.deltaY < 0 ? 1 : -1;

      // 1) Number inputs (Daily Target, Weekly Goal, Reward Cost, Angles, Coordinates, Qaḍāʾ, Exact Amount)
      const numInp = target.closest('input[type="number"]');
      if (numInp && !numInp.disabled && !numInp.readOnly) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastStepAt < 45) return;
        lastStepAt = now;
        const rawStep = numInp.getAttribute('step');
        const step = (rawStep && rawStep !== 'any' && parseFloat(rawStep) > 0) ? parseFloat(rawStep) : 1;
        const cur = parseFloat(numInp.value);
        let next = (Number.isFinite(cur) ? cur : 0) + dir * step;
        const minAttr = numInp.getAttribute('min');
        const maxAttr = numInp.getAttribute('max');
        if (minAttr !== null && minAttr !== '') next = Math.max(parseFloat(minAttr), next);
        if (maxAttr !== null && maxAttr !== '') next = Math.min(parseFloat(maxAttr), next);
        const dec = String(step).includes('.') ? String(step).split('.')[1].length : 0;
        numInp.value = dec ? next.toFixed(dec) : String(Math.round(next));
        numInp.dispatchEvent(new Event('input', { bubbles: true }));
        numInp.dispatchEvent(new Event('change', { bubbles: true }));
        window.MizanArt.playSound('bead');
        return;
      }

      // 2) Range sliders (Lunar 30-day scrubber, Qiblah simulator)
      const rangeInp = target.closest('input[type="range"]');
      if (rangeInp && !rangeInp.disabled) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastStepAt < 45) return;
        lastStepAt = now;
        const step = parseFloat(rangeInp.step) || 1;
        const min = rangeInp.min !== '' ? parseFloat(rangeInp.min) : 0;
        const max = rangeInp.max !== '' ? parseFloat(rangeInp.max) : 100;
        const cur = parseFloat(rangeInp.value) || 0;
        const next = Math.max(min, Math.min(max, cur + dir * step));
        if (next !== cur) {
          rangeInp.value = String(next);
          rangeInp.dispatchEvent(new Event('input', { bubbles: true }));
          rangeInp.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }

      // 3) Unit steppers (Iqāmah offset, Prayer offsets, Nafl rakʿahs, Per-Prayer DND duration)
      const stepper = target.closest('.stepper');
      if (stepper) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastStepAt < 70) return;
        lastStepAt = now;
        const btns = Array.from(stepper.querySelectorAll('button.step-btn:not([disabled])'));
        let pick = null;
        if (dir > 0) {
          pick = btns.find(b => parseInt(b.getAttribute('data-delta'), 10) === 1)
            || btns.find(b => parseInt(b.getAttribute('data-delta'), 10) > 0)
            || btns.find(b => b.textContent.trim() === '+');
        } else {
          pick = btns.find(b => parseInt(b.getAttribute('data-delta'), 10) === -1)
            || btns.find(b => parseInt(b.getAttribute('data-delta'), 10) < 0)
            || btns.find(b => ['−', '-'].includes(b.textContent.trim()));
        }
        if (pick) pick.click();
      }
    }, { passive: false });
  }

  window.mizanHandleBack = function () {
    if (ctx.modalOpen) {
      closeModal();
      return true;
    }
    if (ctx.tab === 'progress' && ctx.ddStatsFocus) {
      ctx.ddStatsFocus = '';
      render();
      return true;
    }
    if (ctx.navBack.length) {
      return goBackTab();
    }
    const homeTab = getFirstVisibleTab();
    if (ctx.tab !== homeTab) {
      navigateTab(homeTab, { skipHistory: true });
      return true;
    }
    return false;
  };

  function startLiveClock() {
    // 1-second live engine for Prayer Display, Masjid TV Mode (Adhān → Iqāmah → Next Ṣalāh/Sunrise),
    // and any Custom Tab containing a prayer_clock widget!
    setInterval(() => {
      // Perf: nothing on screen to update while the window is minimised / app is backgrounded
      if (document.hidden) return;
      const S = window.MizanStore;
      const I = window.MizanIslamic;
      const V = window.MizanViews;
      const dispClockEl = document.getElementById('displayClock');
      const tvClockEl = document.getElementById('dispLiveClock');
      const hasCustomClock = Boolean(ctx.tab && ctx.tab.startsWith('custom:') && (() => {
        const ct = S.getCustomTabById(ctx.tab);
        return Boolean(ct && Array.isArray(ct.widgets) && ct.widgets.some(w => w.id === 'prayer_clock' && w.enabled !== false));
      })());

      // Auto-expire Preview Iqāmah cleanly even if user navigated away and returns
      if (ctx.previewIqamahActive && ctx.previewIqamahEndsAt && Date.now() >= ctx.previewIqamahEndsAt) {
        ctx.previewIqamahActive = false;
        ctx.previewIqamahEndsAt = 0;
        ctx.lastTvIqamahActive = false;
        if (ctx.tab === 'display') {
          render();
          showToast('Iqāmah preview ended · Returned to Masjid TV');
        }
        return;
      }

      if (ctx.tab !== 'display' && !dispClockEl && !tvClockEl && !hasCustomClock) return;

      const s = S.getSettings();
      const dc = s.displayConfig || {};
      const now = new Date();
      const clockText = V.formatClockNow(s.use24h, dc.showSeconds !== false);
      if (dispClockEl && dispClockEl.textContent !== clockText) dispClockEl.textContent = clockText;
      if (tvClockEl && tvClockEl.textContent !== clockText) tvClockEl.textContent = clockText;

      const todayInfo = I.getActiveTodayInfo(s, now);
      const times = todayInfo.civilTimes || I.getACJUTimes(I.toDateStr(now), s.districtId, s.highRiseTier, s.prayerOffsets);
      const iqamah = I.getIqamahTimes(times, s);

      const cdEl = document.getElementById('displayCountdown');
      if (cdEl && times) {
        const ni = I.getNextPrayerInfo(times, now);
        const nextTxt = ni ? `in ${ni.countdown}` : '';
        if (nextTxt && cdEl.textContent !== nextTxt) cdEl.textContent = nextTxt;
      }

      // Live Masjid TV State Machine (Adhān → Iqāmah Countdown → Next Ṣalāh / Sunrise)
      if (ctx.tab === 'display' && (dc.layout === 'masjid-tv' || document.getElementById('masjidTvStage'))) {
        const tvState = V.computeMasjidTvState(times, iqamah, s, ctx, now);
        const isIqamahActive = Boolean(tvState && tvState.iqamahActive);
        const domHasIqHero = Boolean(document.getElementById('tvIqamahHero'));

        if (isIqamahActive !== ctx.lastTvIqamahActive || isIqamahActive !== domHasIqHero) {
          ctx.lastTvIqamahActive = isIqamahActive;
          render();
          return;
        }

        if (isIqamahActive) {
          const iqClockEl = document.getElementById('tvIqamahClock');
          const iqBarEl = document.getElementById('tvIqamahBar');
          if (iqClockEl && iqClockEl.textContent !== tvState.iqClockStr) iqClockEl.textContent = tvState.iqClockStr;
          const pctStr = `${tvState.iqElapsedPct}%`;
          if (iqBarEl && iqBarEl.style.width !== pctStr) iqBarEl.style.width = pctStr;
        } else {
          const nextCdEl = document.getElementById('tvNextCountdown');
          if (nextCdEl && nextCdEl.textContent !== tvState.nextCountdownStr) nextCdEl.textContent = tvState.nextCountdownStr;
          if (tvState.nextDiffSec <= 1) {
            render();
          }
        }
      }
    }, 500);

    setInterval(() => {
      const I = window.MizanIslamic;
      const S = window.MizanStore;
      const s = S.getSettings();
      const now = new Date();
      const todayInfo = I.getActiveTodayInfo(s, now);

      // Automatically roll Today forward when Maghrib enters (or at midnight if Maghrib rollover is off)
      if (todayInfo.activeToday !== ctx.lastKnownToday) {
        const wasOnToday = ctx.selectedDate === ctx.lastKnownToday;
        ctx.lastKnownToday = todayInfo.activeToday;
        S.evaluateYesterdayMissedStakes(todayInfo.activeToday);
        syncAndroidPrayerAlarms();
        if (wasOnToday) {
          ctx.selectedDate = todayInfo.activeToday;
          render();
          if (todayInfo.isMaghribEve) {
            showToast('Maghrib entered · New Islamic day has begun');
          }
          return;
        }
      }

      // Live PC/Web Prayer Notification Scheduler (fires AT MOST ONCE per day per enabled Farḍ prayer)
      const notif = s.notifications || {};
      if (!window.MizanAndroid && notif.enabled && todayInfo.civilTimes) {
        const curMin = now.getHours() * 60 + now.getMinutes();
        const pre = Math.max(0, Math.min(30, parseInt(notif.preMinutes, 10) || 0));
        const isFri = now.getDay() === 5;
        const todayKeyStr = todayInfo.civilToday || I.toDateStr(now);
        const notifiedSet = getPcNotifiedSet(todayKeyStr);
        const masjid = window.MizanViews && window.MizanViews.getActiveMasjidInfo ? window.MizanViews.getActiveMasjidInfo(s) : null;
        const subtitle = masjid && masjid.name ? masjid.name : '';
        for (const p of I.FARD_PRAYERS) {
          if (notif[p.id] === false) continue;
          const adhanMin = todayInfo.civilTimes[p.id];
          if (typeof adhanMin !== 'number') continue;
          const fireMin = adhanMin - pre;
          const dedupeKey = `${todayKeyStr}:${p.id}`;
          if (curMin >= fireMin && curMin <= fireMin + 2 && !notifiedSet.has(dedupeKey)) {
            markPcNotified(todayKeyStr, dedupeKey);
            notifiedSet.add(dedupeKey);
            const hKey = (isFri && p.id === 'dhuhr') ? 'jumuah' : p.id;
            const hd = I.SALAH_HADITHS[hKey] || I.SALAH_HADITHS.fajr;
            const dispName = (isFri && p.fridayName) ? p.fridayName : p.name;
            const timeTxt = I.formatMinutes(adhanMin, s.use24h);
            const notifTitle = pre > 0
              ? `${dispName} in ${pre} min · ${timeTxt}`
              : `${dispName} Time · ${timeTxt}`;
            const notifBody = `${hd.text} — ${hd.source}`;
            if (s.soundEnabled !== false) window.MizanArt.playSound('jamaah');
            sendDesktopNotification(notifTitle, notifBody, subtitle).catch(() => {});
            showToast(`${notifTitle} · ${hd.text}`);
          }
        }
      }

      // Scheduled Android auto-backup check (PC runs its own background daemon thread)
      if (window.MizanAndroid && typeof window.MizanAndroid.saveBackupFile === 'function') {
        const bk = s.backupConfig || {};
        if (bk.enabled && bk.frequency && bk.frequency !== 'off') {
          const todayIso = I.toDateStr(now);
          const lastDt = bk.lastAutoBackupAt ? I.toDateStr(new Date(bk.lastAutoBackupAt)) : '';
          const dowOk = bk.frequency !== 'weekly' || now.getDay() === Number(bk.weeklyDay != null ? bk.weeklyDay : 5);
          const hmParts = String(bk.time || '22:00').split(':');
          const targetMins = (parseInt(hmParts[0], 10) || 22) * 60 + (parseInt(hmParts[1], 10) || 0);
          const curMins = now.getHours() * 60 + now.getMinutes();
          if (dowOk && lastDt !== todayIso && curMins >= targetMins) {
            runBackupSnapshotNow('auto').catch(() => {});
          }
        }
      }

      const el = document.getElementById('liveCountdown');
      if (!el) return;
      if (ctx.selectedDate !== todayInfo.activeToday) return;
      const nextInfo = I.getNextPrayerInfo(todayInfo.civilTimes, now);
      if (nextInfo) el.textContent = `in ${nextInfo.countdown}`;
    }, 15000);
  }

  function isTextTypingTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const t = String(el.type || 'text').toLowerCase();
      return !['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color', 'file'].includes(t);
    }
    return false;
  }

  const KEY_MOD_ORDER = ['Ctrl', 'Alt', 'Shift', 'Meta'];
  const KEY_MOD_SET = new Set(KEY_MOD_ORDER);
  const pressedKeys = new Set();
  const captureHeld = new Set();
  let capturePeak = [];
  let captureHasNonMod = false;

  function resetKeyCaptureState() {
    captureHeld.clear();
    capturePeak = [];
    captureHasNonMod = false;
  }

  function canonicalKeyToken(e) {
    const code = e.code || '';
    const rawKey = e.key || '';
    if (code === 'ControlLeft' || code === 'ControlRight' || rawKey === 'Control') return 'Ctrl';
    if (code === 'AltLeft' || code === 'AltRight' || rawKey === 'Alt') return 'Alt';
    if (code === 'ShiftLeft' || code === 'ShiftRight' || rawKey === 'Shift') return 'Shift';
    if (code === 'MetaLeft' || code === 'MetaRight' || rawKey === 'Meta') return 'Meta';

    if (code) {
      if (code.startsWith('Key') && code.length === 4) return code.slice(3).toUpperCase();
      if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
      if (code.startsWith('Numpad') && code.length === 7 && /[0-9]/.test(code[6])) return code[6];
      if (code === 'Space') return 'Space';
      if (code === 'Slash' || code === 'NumpadDivide') return '/';
      if (code === 'Backslash') return '\\';
      if (code === 'Minus' || code === 'NumpadSubtract') return '-';
      if (code === 'Equal') return '=';
      if (code === 'BracketLeft') return '[';
      if (code === 'BracketRight') return ']';
      if (code === 'Semicolon') return ';';
      if (code === 'Quote') return "'";
      if (code === 'Comma') return ',';
      if (code === 'Period' || code === 'NumpadDecimal') return '.';
      if (code === 'Backquote') return '`';
      if (code === 'Enter' || code === 'NumpadEnter') return 'Enter';
      if (code === 'Tab' || code === 'Backspace' || code === 'Delete' || code === 'Escape' || code === 'Insert'
        || code === 'Home' || code === 'End' || code === 'PageUp' || code === 'PageDown'
        || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') {
        return code;
      }
      if (/^F([1-9]|1[0-2])$/.test(code)) return code;
    }

    if (!rawKey || rawKey === 'Unidentified' || rawKey === 'Dead' || rawKey === 'Process') return '';
    if (rawKey === ' ') return 'Space';
    if (/^[a-zA-Z]$/.test(rawKey)) return rawKey.toUpperCase();
    if (/^f([1-9]|1[0-2])$/i.test(rawKey)) return rawKey.toUpperCase();
    return rawKey;
  }

  function canonicalTokenFromString(tok) {
    const t = String(tok || '').trim();
    if (!t) return '';
    const low = t.toLowerCase();
    if (low === 'ctrl' || low === 'control') return 'Ctrl';
    if (low === 'alt' || low === 'option') return 'Alt';
    if (low === 'shift') return 'Shift';
    if (low === 'meta' || low === 'cmd' || low === 'command' || low === 'win') return 'Meta';
    if (low === 'space' || low === 'spacebar') return 'Space';
    if (low === 'esc' || low === 'escape') return 'Escape';
    if (low === 'arrowleft') return 'ArrowLeft';
    if (low === 'arrowright') return 'ArrowRight';
    if (low === 'arrowup') return 'ArrowUp';
    if (low === 'arrowdown') return 'ArrowDown';
    if (low === 'enter' || low === 'return') return 'Enter';
    if (low === 'tab') return 'Tab';
    if (low === 'backspace') return 'Backspace';
    if (low === 'delete' || low === 'del') return 'Delete';
    if (/^f([1-9]|1[0-2])$/i.test(t)) return t.toUpperCase();
    if (/^[a-zA-Z]$/.test(t)) return t.toUpperCase();
    return t;
  }

  function formatComboTokens(tokenList) {
    const uniq = [];
    for (const raw of (tokenList || [])) {
      const t = canonicalTokenFromString(raw);
      if (t && !uniq.includes(t)) uniq.push(t);
    }
    const mods = KEY_MOD_ORDER.filter(m => uniq.includes(m));
    const nonMods = uniq.filter(t => !KEY_MOD_SET.has(t));
    const ordered = mods.concat(nonMods).slice(0, 3);
    if (!ordered.length) return '';
    if (ordered.length === 1 && /^[A-Z]$/.test(ordered[0])) {
      return ordered[0].toLowerCase();
    }
    return ordered.join('+');
  }

  function parseBindTokens(str) {
    const clean = String(str || '').trim();
    if (!clean) return { mods: new Set(), keys: new Set(), total: 0, canonical: '' };
    const rawParts = clean === '+' ? ['+'] : clean.split('+').map(s => s.trim()).filter(Boolean);
    const mods = new Set();
    const keys = new Set();
    for (const part of rawParts) {
      const tok = canonicalTokenFromString(part);
      if (!tok) continue;
      if (KEY_MOD_SET.has(tok)) mods.add(tok);
      else keys.add(tok);
    }
    const ordered = KEY_MOD_ORDER.filter(m => mods.has(m)).concat(Array.from(keys));
    return {
      mods,
      keys,
      total: mods.size + keys.size,
      canonical: ordered.join('+').toLowerCase(),
    };
  }

  function setsEqual(a, b) {
    if (a.size !== b.size) return false;
    for (const v of a) {
      if (!b.has(v)) return false;
    }
    return true;
  }

  function updateCapturePreviewDom(text) {
    ctx.capturingPreview = text || '';
    if (!ctx.capturingKeybind) return;
    const capBtn = document.querySelector(`.keycap-btn.is-capturing[data-kb="${ctx.capturingKeybind}"]`);
    if (capBtn) capBtn.textContent = ctx.capturingPreview || 'Press up to 3 keys…';
  }

  function commitCapturedKeybind() {
    if (!ctx.capturingKeybind || !captureHasNonMod || !capturePeak.length) return false;
    const combo = formatComboTokens(capturePeak);
    if (!combo) return false;
    const S = window.MizanStore;
    const curKb = Object.assign({}, S.DEFAULT_KEYBINDS || {}, S.getSettings().keybinds || {});
    const targetKey = parseBindTokens(combo).canonical;
    for (const k of Object.keys(curKb)) {
      if (k !== ctx.capturingKeybind && parseBindTokens(curKb[k]).canonical === targetKey) {
        curKb[k] = '';
      }
    }
    curKb[ctx.capturingKeybind] = combo;
    S.updateSettings({ keybinds: curKb });
    const boundName = ctx.capturingKeybind;
    ctx.capturingKeybind = null;
    ctx.capturingPreview = '';
    resetKeyCaptureState();
    pressedKeys.clear();
    window.MizanArt.playSound('check');
    render();
    showToast(`Bound ${boundName} → ${combo}`);
    return true;
  }

  let bootSplashTimers = [];

  function bootEmblemSvgFor(style) {
    if (style === 'crescent') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="90" height="90">
          <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 6" opacity="0.34" class="boot-orbit-ring"/>
          <circle cx="48" cy="48" r="34" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.54" class="boot-orbit-ring"/>
          <path class="boot-crescent-body" d="M58 21a27 27 0 1 0 16.5 48.5 22 22 0 1 1-16.5-48.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
          <path class="boot-star-glint" d="M67 27l2.2 4.8L74 34l-4.8 2.2L67 41l-2.2-4.8L60 34l4.8-2.2z" fill="currentColor"/>
          <circle cx="74" cy="48" r="1.5" fill="currentColor" opacity="0.65" class="boot-dot"/>
        </svg>
      `;
    }
    if (style === 'zellige') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="90" height="90">
          <circle cx="48" cy="48" r="41" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 5" opacity="0.38" class="boot-orbit-ring"/>
          <g transform="translate(48 48)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" class="boot-star-ring">
            <rect x="-31" y="-31" width="62" height="62" rx="8"/>
            <rect x="-31" y="-31" width="62" height="62" rx="8" transform="rotate(45)"/>
          </g>
          <g transform="translate(48 48)" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" class="boot-star-inner">
            <rect x="-20" y="-20" width="40" height="40" rx="5" transform="rotate(22.5)"/>
            <rect x="-20" y="-20" width="40" height="40" rx="5" transform="rotate(67.5)"/>
          </g>
          <polygon points="48,37 59,48 48,59 37,48" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.4" class="boot-dot"/>
          <circle cx="48" cy="48" r="4.5" fill="currentColor" class="boot-dot"/>
        </svg>
      `;
    }
    if (style === 'minimal') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="84" height="84">
          <circle cx="48" cy="48" r="36" fill="none" stroke="currentColor" stroke-width="0.85" opacity="0.24"/>
          <circle cx="48" cy="48" r="32" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.34"/>
          <circle cx="48" cy="48" r="32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="202" class="boot-minimal-arc"/>
          <path d="M48 11v5M48 80v5M11 48h5M80 48h5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.52"/>
          <circle cx="48" cy="48" r="5.5" fill="currentColor" class="boot-dot"/>
        </svg>
      `;
    }
    if (style === 'astrolabe') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="92" height="92">
          <g class="boot-astro-outer boot-orbit-ring">
            <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.72"/>
            <circle cx="48" cy="48" r="36" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 4.5" opacity="0.56"/>
            <path d="M48 6v5M48 85v5M6 48h5M85 48h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
          </g>
          <g class="boot-astro-inner boot-star-inner" transform="translate(48 48)">
            <circle r="26" fill="none" stroke="currentColor" stroke-width="1.25" opacity="0.78"/>
            <ellipse rx="26" ry="11" fill="none" stroke="currentColor" stroke-width="1" opacity="0.46" transform="rotate(-24)"/>
            <line x1="-22" y1="12" x2="22" y2="-12" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>
          </g>
          <path d="M22 58 Q48 26 74 58" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="boot-scales"/>
          <line x1="18" y1="58" x2="78" y2="58" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2.5 3.5" opacity="0.55"/>
          <g class="boot-astro-jewel">
            <circle cx="48" cy="39" r="7.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
            <path d="M51 33.8a5.8 5.8 0 1 0 3.2 10.4 4.6 4.6 0 1 1-3.2-10.4z" fill="currentColor"/>
          </g>
          <path class="boot-star-glint" d="M68 25l1.6 3.5 3.5 1.6-3.5 1.6-1.6 3.5-1.6-3.5-3.5-1.6 3.5-1.6z" fill="currentColor"/>
        </svg>
      `;
    }
    if (style === 'mihrab') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="90" height="90">
          <circle cx="48" cy="49" r="24" fill="currentColor" fill-opacity="0.12" class="boot-mihrab-glow"/>
          <path class="boot-mihrab-arch boot-scales" d="M21 80V48C21 31 33 19 48 11C63 19 75 31 75 48V80" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="boot-mihrab-arch" d="M28 80V50C28 36 37 26 48 19.5C59 26 68 36 68 50V80" fill="none" stroke="currentColor" stroke-width="1.25" opacity="0.62"/>
          <line x1="15" y1="80" x2="81" y2="80" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          <g class="boot-mihrab-lantern">
            <line x1="48" y1="19.5" x2="48" y2="35" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M43 36h10l3 7v11c0 4.5-3.5 8-8 8s-8-3.5-8-8V43l3-7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M48 42.5c2.2 2.6 2.8 5 1.8 7.2a2.6 2.6 0 0 1-3.6 0c-1-2.2-.4-4.6 1.8-7.2z" fill="currentColor" class="boot-dot"/>
            <path d="M45 62l3 4 3-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <path class="boot-star-glint" d="M48 5.5l1.3 2.8 2.8 1.3-2.8 1.3L48 13.7l-1.3-2.8-2.8-1.3 2.8-1.3z" fill="currentColor"/>
        </svg>
      `;
    }
    if (style === 'calligraphy') {
      return `
        <svg class="boot-svg" viewBox="0 0 96 96" width="90" height="90">
          <g transform="translate(48 48)" fill="none" stroke="currentColor" class="boot-seal-outer boot-star-ring">
            <polygon points="0,-40 28.3,-28.3 40,0 28.3,28.3 0,40 -28.3,28.3 -40,0 -28.3,-28.3" stroke-width="1.5" stroke-linejoin="round"/>
            <polygon points="0,-35 24.7,-24.7 35,0 24.7,24.7 0,35 -24.7,24.7 -35,0 -24.7,-24.7" stroke-width="1" stroke-dasharray="3 3" opacity="0.58"/>
          </g>
          <g transform="translate(48 48)" fill="none" stroke="currentColor" class="boot-seal-diamond boot-star-inner">
            <rect x="-22" y="-22" width="44" height="44" rx="6" stroke-width="1.5" fill="currentColor" fill-opacity="0.09"/>
            <rect x="-22" y="-22" width="44" height="44" rx="6" stroke-width="1.5" transform="rotate(45)" fill="currentColor" fill-opacity="0.07"/>
          </g>
          <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="boot-scales">
            <circle cx="48" cy="48" r="11"/>
          </g>
          <circle cx="48" cy="24" r="2.2" fill="currentColor" class="boot-dot"/>
          <circle cx="48" cy="72" r="2.2" fill="currentColor" class="boot-dot"/>
          <circle cx="24" cy="48" r="2.2" fill="currentColor" class="boot-dot"/>
          <circle cx="72" cy="48" r="2.2" fill="currentColor" class="boot-dot"/>
          <path class="boot-star-glint" d="M48 41.7l1.9 4.4 4.4 1.9-4.4 1.9-1.9 4.4-1.9-4.4-4.4-1.9 4.4-1.9z" fill="currentColor"/>
        </svg>
      `;
    }
    return `
      <svg class="boot-svg" viewBox="0 0 96 96" width="90" height="90">
        <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 5" opacity="0.34" class="boot-orbit-ring"/>
        <g transform="translate(48 48)" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" class="boot-star-ring">
          <rect x="-30" y="-30" width="60" height="60" rx="6"/>
          <rect x="-30" y="-30" width="60" height="60" rx="6" transform="rotate(45)"/>
        </g>
        <g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" class="boot-scales">
          <path d="M48 25v46M36 71h24M27 36h42"/>
          <path d="M27 36l-7 16.5a8.5 8.5 0 0 0 14 0L27 36z" fill="currentColor" fill-opacity="0.18"/>
          <path d="M69 36l-7 16.5a8.5 8.5 0 0 0 14 0L69 36z" fill="currentColor" fill-opacity="0.18"/>
        </g>
        <circle cx="48" cy="36" r="3.2" fill="currentColor" class="boot-dot"/>
      </svg>
    `;
  }

  function playBootSplash(isPreview) {
    const splash = document.getElementById('mizanBootSplash');
    if (!splash) return;
    bootSplashTimers.forEach(t => clearTimeout(t));
    bootSplashTimers = [];

    const s = window.MizanStore.getSettings();
    // Smart Reduced Motion: bootup entrance runs whenever showBootAnim !== false even if reducedMotion is ON!
    if (!isPreview && s.showBootAnim === false) {
      splash.hidden = true;
      splash.classList.remove('is-active', 'is-leaving');
      return;
    }

    const style = s.bootAnimStyle || 'scales';
    const speed = s.bootAnimSpeed || 'balanced';
    const holdMs = speed === 'fast' ? 950 : speed === 'serene' ? 2250 : 1550;
    const titleText = (s.appTitle || 'Mīzān').trim() || 'Mīzān';

    splash.setAttribute('data-boot-style', style);
    splash.setAttribute('data-boot-speed', speed);
    // Respect the device's "Reduce motion" accessibility setting with a plain crossfade
    splash.setAttribute('data-os-reduce', (osReduceMotionMq && osReduceMotionMq.matches && s.followSystemMotion !== false) ? 'true' : 'false');
    splash.style.setProperty('--boot-hold', `${holdMs}ms`);
    const titleEl = document.getElementById('bootBrandTitle');
    if (titleEl) titleEl.textContent = titleText;
    const host = document.getElementById('bootEmblemHost');
    if (host) {
      host.innerHTML = `<div class="boot-halo"></div><div class="boot-ring-pulse"></div>${bootEmblemSvgFor(style)}`;
    }

    // Reset animation cleanly & wait two painted frames so frame 0 is NEVER dropped or rugged!
    splash.hidden = false;
    splash.classList.remove('is-leaving', 'is-active');
    void splash.offsetWidth;

    // The app is already rendered underneath — any tap skips straight into it (no forced ~2s wait).
    const skipSplash = () => {
      if (splash.hidden) return;
      bootSplashTimers.forEach(t => clearTimeout(t));
      bootSplashTimers = [];
      splash.classList.add('is-leaving');
      bootSplashTimers.push(setTimeout(() => {
        splash.hidden = true;
        splash.classList.remove('is-active', 'is-leaving');
      }, 200));
    };
    if (!splash._skipBound) {
      splash._skipBound = true;
      splash.addEventListener('pointerdown', () => skipSplash(), { passive: true });
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        splash.classList.add('is-active');
        const t1 = setTimeout(() => {
          splash.classList.add('is-leaving');
          const t2 = setTimeout(() => {
            splash.hidden = true;
            splash.classList.remove('is-active', 'is-leaving');
          }, 520);
          bootSplashTimers.push(t2);
        }, holdMs);
        bootSplashTimers.push(t1);
      });
    });
  }

  function dismissBootSplash() {
    playBootSplash(false);
  }

  // =========================================================================
  // v1.4 — FLOATING POPOVER · TAB CONTEXT MENU · INLINE HABIT LABEL EDITOR ·
  //        PAUSE DECORATIVE ANIMATIONS WHEN HIDDEN / OFF-SCREEN
  // =========================================================================
  let floatPanel = null;          // { el, anchor, at, onClose, returnFocus, kind }
  let suppressTabClickUntil = 0;  // swallow the click that can follow a long-press menu

  function closeFloatPanel(opts) {
    if (!floatPanel) return;
    const fp = floatPanel;
    floatPanel = null;
    if (fp.onClose) { try { fp.onClose(); } catch (_) {} }
    const el = fp.el;
    const instant = (opts && opts.instant) || document.documentElement.getAttribute('data-motion') === 'reduced';
    if (instant) el.remove();
    else {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 130);
    }
    if (!(opts && opts.noFocus) && fp.returnFocus && fp.returnFocus.isConnected) {
      try { fp.returnFocus.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  // at: { x, y } (pointer) or { el } (anchor element). Prefers below/right; flips to stay on screen.
  function placeFloatPanel(el, at) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const m = 8;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x;
    let y;
    let originY = 'top';
    if (at.el && at.el.isConnected) {
      const r = at.el.getBoundingClientRect();
      x = at.alignEnd ? r.right - w : r.left;
      y = r.bottom + 6;
      if (y + h > vh - m && r.top - h - 6 >= m) { y = r.top - h - 6; originY = 'bottom'; }
    } else {
      x = at.x;
      y = at.y;
      if (x + w > vw - m) x = at.x - w;
      if (y + h > vh - m) { y = at.y - h; originY = 'bottom'; }
    }
    x = Math.max(m, Math.min(x, vw - w - m));
    y = Math.max(m, Math.min(y, vh - h - m));
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.style.transformOrigin = `${at.el ? '24px' : '12px'} ${originY}`;
  }

  function openFloatPanel(opts) {
    closeFloatPanel({ instant: true, noFocus: true });
    const el = document.createElement('div');
    el.className = `float-panel ${opts.className || ''}`;
    el.setAttribute('role', opts.role || 'dialog');
    if (opts.label) el.setAttribute('aria-label', opts.label);
    el.innerHTML = opts.html;
    el.style.left = '-9999px';
    el.style.top = '0px';
    document.body.appendChild(el);
    placeFloatPanel(el, opts.at);
    floatPanel = { el, at: opts.at, onClose: opts.onClose || null, returnFocus: opts.returnFocus || null, kind: opts.kind || '' };
    if (opts.onBind) opts.onBind(el);
    return el;
  }

  // ---------------------------------------------------------------- Tab menu
  const NAV_TAB_SELECTOR = '#sideNav .nav-item[data-tab], #bottomNav .bnav-item[data-tab], #mobileCustomTabsBar [data-tab], .mobile-actions [data-tab], .sidebar-footer [data-tab]';
  const DEFAULT_VISIBLE_TABS = { today: true, display: true, calendar: true, habits: true, deeds: true, reflect: true, progress: true };

  function getVisibleBuiltinOrder() {
    const S = window.MizanStore;
    const vt = Object.assign({}, DEFAULT_VISIBLE_TABS, S.getSettings().visibleTabs || {});
    return S.getTabOrder().filter(t => vt[t] !== false);
  }

  // Moves a built-in tab past its next VISIBLE neighbour (hidden tabs no longer swallow a click).
  function moveNavTabVisible(tid, dir) {
    const S = window.MizanStore;
    const vis = getVisibleBuiltinOrder();
    const vi = vis.indexOf(tid);
    if (vi === -1) return false;
    const order = S.getTabOrder().slice();
    if (dir === 'start' || dir === 'end') {
      const anchor = dir === 'start' ? vis[0] : vis[vis.length - 1];
      if (anchor === tid) return false;
      order.splice(order.indexOf(tid), 1);
      const ai = order.indexOf(anchor);
      order.splice(dir === 'start' ? ai : ai + 1, 0, tid);
    } else {
      const other = vis[vi + dir];
      if (!other) return false;
      const a = order.indexOf(tid);
      const b = order.indexOf(other);
      order[a] = other;
      order[b] = tid;
    }
    S.updateSettings({ tabOrder: order });
    return true;
  }

  function openNavTabsSettings() {
    ctx.settingsCat = 'all';
    ctx.settingsQuery = '';
    if (ctx.collapsedChapters) ctx.collapsedChapters.layout = false;
    ctx.openFolds['fold-visible-tabs'] = true;
    navigateTab('settings');
    requestAnimationFrame(() => {
      const fold = document.querySelector('[data-fold-id="fold-visible-tabs"]');
      if (fold) fold.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  function buildTabMenuHtml(tabId, horizontal, confirmDelete) {
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const isCustom = tabId.startsWith('custom:');
    const isSettings = tabId === 'settings';
    const item = (act, ico, label, extra) => {
      const o = extra || {};
      return `<button type="button" role="menuitem" class="fp-item ${o.danger ? 'is-danger' : ''} ${o.cls || ''}" data-tm="${act}" ${o.disabled ? 'disabled aria-disabled="true"' : ''}>
        <span class="fp-ico">${ico ? A.icon(ico, 'sm') : ''}</span><span class="fp-lbl">${label}</span>${o.kbd ? `<kbd>${o.kbd}</kbd>` : ''}
      </button>`;
    };
    const sep = '<div class="fp-sep" role="separator"></div>';
    const prevLbl = horizontal ? 'Move left' : 'Move up';
    const nextLbl = horizontal ? 'Move right' : 'Move down';
    // Up/down arrows turned a quarter for the horizontal bars (up → left, down → right)
    const iconHtml = (name, rot) => `<span class="ico sm ${rot ? 'fp-rot' : ''}" aria-hidden="true">${A.ICONS[name]}</span>`;
    const moveItem = (act, name, label, disabled) => `<button type="button" role="menuitem" class="fp-item" data-tm="${act}" ${disabled ? 'disabled aria-disabled="true"' : ''}>
        <span class="fp-ico">${iconHtml(name, horizontal)}</span><span class="fp-lbl">${label}</span>
      </button>`;

    let name = getTabDisplayName(tabId);
    let iconMarkup = '';
    let rows = '';
    if (isCustom) {
      const tabs = S.getCustomTabs();
      const ct = S.getCustomTabById(tabId);
      const idx = tabs.findIndex(t => ct && t.id === ct.id);
      iconMarkup = ct ? A.renderItemIcon(ct, 'sm') : '';
      rows = [
        tabId === ctx.tab ? '' : item('open', '', 'Open'),
        moveItem('prev', 'arrowUp', prevLbl, idx <= 0),
        moveItem('next', 'arrowDown', nextLbl, idx === -1 || idx >= tabs.length - 1),
        sep,
        item('edit', 'edit', 'Edit name, icon &amp; widgets…'),
        confirmDelete
          ? item('delete', 'trash', 'Click again to delete', { danger: true, cls: 'is-confirming' })
          : item('delete', 'trash', 'Delete tab…', { danger: true }),
      ].join('');
    } else if (isSettings) {
      iconMarkup = A.icon('settings', 'sm');
      rows = [
        tabId === ctx.tab ? '' : item('open', '', 'Open'),
        item('manage', 'sliders', 'Manage all tabs…'),
      ].join('');
    } else {
      const def = BUILTIN_TAB_META[tabId] || { name: tabId, icon: 'grid' };
      const meta = S.getTabMeta(tabId, def.name, def.icon);
      name = meta.name || def.name;
      iconMarkup = A.renderItemIcon(meta, 'sm');
      const vis = getVisibleBuiltinOrder();
      const vi = vis.indexOf(tabId);
      rows = [
        tabId === ctx.tab ? '' : item('open', '', 'Open'),
        moveItem('prev', 'arrowUp', prevLbl, vi <= 0),
        moveItem('next', 'arrowDown', nextLbl, vi === -1 || vi >= vis.length - 1),
        moveItem('start', 'arrowUp', horizontal ? 'Move to start' : 'Move to top', vi <= 0),
        sep,
        item('rename', 'edit', 'Rename &amp; change icon…'),
        item('remove', 'close', 'Remove from navigation', { danger: true }),
        sep,
        item('manage', 'sliders', 'Manage all tabs…'),
      ].join('');
    }
    return `
      <div class="fp-head"><span class="fp-head-ico">${iconMarkup}</span><span class="fp-head-name">${esc(name)}</span></div>
      <div class="fp-items">${rows}</div>
    `;
  }

  function openTabContextMenu(tabEl, at) {
    const tabId = tabEl.getAttribute('data-tab');
    if (!tabId) return;
    const horizontal = Boolean(tabEl.closest('#bottomNav, #mobileCustomTabsBar, .mobile-actions'));
    let confirmDelete = false;
    const S = window.MizanStore;
    const A = window.MizanArt;

    const findTabEl = () => {
      const all = document.querySelectorAll(NAV_TAB_SELECTOR);
      for (const n of all) {
        if (n.getAttribute('data-tab') === tabId && n.offsetParent !== null && !n.hidden) return n;
      }
      return null;
    };

    const draw = (focusAct) => {
      const anchorAt = at.el ? { el: findTabEl() || at.el, alignEnd: at.alignEnd } : at;
      const menu = openFloatPanel({
        className: 'fp-menu',
        role: 'menu',
        label: `${getTabDisplayName(tabId)} tab options`,
        kind: 'tab-menu',
        html: buildTabMenuHtml(tabId, horizontal, confirmDelete),
        at: anchorAt,
        returnFocus: tabEl,
      });
      menu.addEventListener('click', onMenuClick);
      menu.addEventListener('keydown', onMenuKey);
      const items = Array.from(menu.querySelectorAll('.fp-item:not([disabled])'));
      const target = (focusAct && menu.querySelector(`.fp-item[data-tm="${focusAct}"]:not([disabled])`)) || items[0];
      if (target) target.focus({ preventScroll: true });
    };

    const onMenuKey = (e) => {
      const items = Array.from(e.currentTarget.querySelectorAll('.fp-item:not([disabled])'));
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = items.length;
        if (!n) return;
        const next = e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n;
        items[next].focus();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        (e.key === 'Home' ? items[0] : items[items.length - 1]).focus();
      } else if (e.key === 'Tab') {
        e.preventDefault();
      }
    };

    const onMenuClick = (e) => {
      const btn = e.target.closest('.fp-item');
      if (!btn || btn.disabled) return;
      e.stopPropagation();
      const act = btn.getAttribute('data-tm');
      const isCustom = tabId.startsWith('custom:');
      switch (act) {
        case 'open':
          closeFloatPanel({ noFocus: true });
          navigateTab(tabId);
          updateActiveNav();
          break;
        case 'prev':
        case 'next':
        case 'start': {
          const dir = act === 'prev' ? -1 : act === 'next' ? 1 : 'start';
          const moved = isCustom ? (S.moveCustomTab(tabId, dir), true) : moveNavTabVisible(tabId, dir);
          if (!moved) break;
          A.playSound('bead');
          haptic('light');
          render();
          // Keep the menu open on the moved tab so it can be nudged again (focus falls back to
          // the first enabled item once it reaches an end)
          draw(act === 'start' ? 'next' : act);
          break;
        }
        case 'rename': {
          closeFloatPanel({ noFocus: true });
          const def = BUILTIN_TAB_META[tabId];
          if (def) openMetaCustomizeModal('tab', tabId, def.name, def.icon);
          break;
        }
        case 'edit':
          closeFloatPanel({ noFocus: true });
          openCustomTabModal(tabId.replace(/^custom:/, ''));
          break;
        case 'remove': {
          closeFloatPanel({ noFocus: true });
          const disp = getTabDisplayName(tabId);
          const res = S.setBuiltInTabVisible(tabId, false);
          if (!res || !res.ok) { showToast((res && res.reason) || 'Keep at least one tab in navigation'); break; }
          if (ctx.tab === tabId) ctx.tab = getFirstVisibleTab();
          A.playSound('bead');
          render();
          showToast(`Removed “${disp}” · Undo with Ctrl+Z or re-add in Settings › Navigation Tabs`);
          break;
        }
        case 'delete': {
          if (!confirmDelete) {
            confirmDelete = true;
            draw('delete');
            break;
          }
          closeFloatPanel({ noFocus: true });
          const disp = getTabDisplayName(tabId);
          S.deleteCustomTab(tabId);
          if (ctx.tab === tabId) ctx.tab = getFirstVisibleTab();
          A.playSound('bead');
          render();
          showToast(`Deleted “${disp}” · Undo with Ctrl+Z`);
          break;
        }
        case 'manage':
          closeFloatPanel({ noFocus: true });
          openNavTabsSettings();
          break;
        default:
          break;
      }
    };

    haptic('light');
    draw();
  }

  function handleNavContextMenu(e) {
    const tabEl = e.target && e.target.closest ? e.target.closest(NAV_TAB_SELECTOR) : null;
    if (!tabEl) return;
    const tid = tabEl.getAttribute('data-tab');
    if (!tid || window.MizanStore.getSettings().simpleMode) return;
    e.preventDefault();
    // Already opened by our own long-press timer for this press
    if (floatPanel && floatPanel.kind === 'tab-menu' && Date.now() < suppressTabClickUntil) return;
    const isTouch = document.documentElement.getAttribute('data-touch') === 'true';
    const fromKeyboard = e.clientX === 0 && e.clientY === 0;
    if (isTouch) suppressTabClickUntil = Date.now() + 700;
    const at = (isTouch || fromKeyboard)
      ? { el: tabEl, alignEnd: Boolean(tabEl.closest('.mobile-actions')) }
      : { x: e.clientX + 2, y: e.clientY + 2 };
    openTabContextMenu(tabEl, at);
  }

  // ------------------------------------------------ Inline habit label editor
  const GUARD_KINDS = {
    repl: {
      label: 'habitReplacementLabel', color: 'habitReplacementColor', show: 'showHabitReplacement',
      def: 'Sunnah / Action', defCol: 'var(--accent-text)', name: 'replacement',
      swatches: [['#1FA371', 'Madīnah Emerald'], ['#2898FF', 'Samarkand Cobalt'], ['#D8A648', 'Burnished Gold'], ['#9D6BFF', 'Sakīnah Violet']],
    },
    pen: {
      label: 'habitPenaltyLabel', color: 'habitPenaltyColor', show: 'showHabitPenalty',
      def: 'Muʿāqabah', defCol: 'var(--warn)', name: 'accountability',
      swatches: [['#E06D53', 'Alhambra Clay'], ['#D99B38', 'Qayrawan Amber'], ['#E11D48', 'Garnet Crimson'], ['#9D6BFF', 'Sakīnah Violet']],
    },
  };

  function guardColVar(kind, col) {
    const k = GUARD_KINDS[kind];
    if (col === 'match') return 'var(--text-2)';
    return col || k.defCol;
  }

  // scope: { habitId } → only that habit's line; otherwise every line that has no colour of its own
  function applyGuardLineLive(kind, patch, scope) {
    const S = window.MizanStore;
    document.querySelectorAll(`.hg-line[data-hg="${kind}"]`).forEach(line => {
      if (patch.label !== undefined) {
        const tag = line.querySelector('.hg-tag');
        if (tag) tag.textContent = patch.label || GUARD_KINDS[kind].def;
      }
      if (patch.color !== undefined) {
        const hid = line.getAttribute('data-habit-id');
        let col;
        if (scope && scope.habitId) {
          if (hid !== scope.habitId) return;
          // '' on one habit = fall back to the all-habits colour
          col = patch.color || String(S.getSettings()[GUARD_KINDS[kind].color] || '');
          line.classList.toggle('has-own-col', Boolean(patch.color));
        } else {
          if (line.classList.contains('has-own-col')) return;
          col = patch.color;
        }
        line.style.setProperty('--hg-col', guardColVar(kind, col));
        line.classList.toggle('is-match', col === 'match');
      }
    });
  }

  function openGuardLabelEditor(tagEl) {
    const kind = tagEl.getAttribute('data-kind');
    const K = GUARD_KINDS[kind];
    if (!K) return;
    const S = window.MizanStore;
    const A = window.MizanArt;
    const esc = window.MizanViews.esc;
    const habitId = tagEl.getAttribute('data-habit-id') || '';
    const colField = kind === 'repl' ? 'replColor' : 'penColor';
    const getHabit = () => (habitId ? S.get(`habit_def:${habitId}`) : null);
    let scope = getHabit() ? 'one' : 'all'; // colour applies to this habit unless switched
    let curCol = '';
    let saveTimer = 0;
    let pendingLabel = null;

    const readCol = () => {
      const h = getHabit();
      curCol = scope === 'one' && h ? String(h[colField] || '').trim() : String(S.getSettings()[K.color] || '').trim();
    };
    readCol();

    const flushLabel = () => {
      clearTimeout(saveTimer);
      saveTimer = 0;
      if (pendingLabel === null) return;
      const v = pendingLabel;
      pendingLabel = null;
      if (v !== String(S.getSettings()[K.label] || '').trim()) S.updateSettings({ [K.label]: v });
    };

    const allCol = () => String(S.getSettings()[K.color] || '').trim();
    const swatchesHtml = () => {
      const isOn = (hex) => curCol.toLowerCase() === String(hex).toLowerCase();
      const sw = (hex, title, extraCls, inner, swCol) => `
        <button type="button" class="hg-sw ${extraCls || ''} ${isOn(hex) ? 'is-on' : ''}"
          data-hex="${hex}" style="--sw:${swCol};" title="${title}" aria-label="${title}"
          aria-pressed="${isOn(hex) ? 'true' : 'false'}">${inner || ''}</button>`;
      const isCustomCol = curCol && curCol !== 'match' && !K.swatches.some(([h]) => h.toLowerCase() === curCol.toLowerCase());
      const inheritCol = guardColVar(kind, allCol());
      return `
        ${scope === 'one'
          ? sw('', 'Same as all habits', 'is-inherit', '', inheritCol)
          : sw('', 'Theme default', 'is-default', '', K.defCol)}
        ${K.swatches.map(([hex, nm]) => sw(hex, nm, '', '', hex)).join('')}
        <label class="hg-sw is-custom ${isCustomCol ? 'is-on' : ''}" title="Pick any colour" style="--sw:${isCustomCol ? esc(curCol) : 'transparent'};">
          <input type="color" value="${esc(isCustomCol ? curCol : K.swatches[0][0])}" aria-label="Custom colour" />
        </label>
        ${sw('match', 'Same colour as the text', 'is-match', 'Aa', 'var(--text-2)')}
      `;
    };

    const html = `
      <div class="hg-pop-row">
        <input class="input hg-pop-input" type="text" maxlength="32" value="${esc(String(S.getSettings()[K.label] || '').trim())}" placeholder="${esc(K.def)}" aria-label="Label text (shared by all habits)" spellcheck="false" />
      </div>
      ${getHabit() ? `
        <div class="hg-pop-scope" role="radiogroup" aria-label="Colour applies to">
          <span class="hg-pop-scope-lbl">Colour for</span>
          <button type="button" class="hg-scope-btn" data-scope="one" role="radio">This habit</button>
          <button type="button" class="hg-scope-btn" data-scope="all" role="radio">All habits</button>
        </div>` : ''}
      <div class="hg-pop-swatches" role="group" aria-label="Label colour"></div>
      <div class="hg-pop-foot">
        <button type="button" class="hg-link" data-hg-act="hide">${A.icon('eyeOff', 'sm')} Hide line</button>
        <button type="button" class="btn primary xs" data-hg-act="done">Done</button>
      </div>
    `;

    const pop = openFloatPanel({
      className: 'hg-pop',
      label: `Edit the ${K.name} label`,
      kind: 'hg-pop',
      html,
      at: { el: tagEl },
      returnFocus: tagEl,
      onClose: () => {
        flushLabel();
        // Re-render so the Customize drawer / Settings inputs show the new values
        requestAnimationFrame(() => render());
      },
    });
    const inp = pop.querySelector('.hg-pop-input');
    const swHost = pop.querySelector('.hg-pop-swatches');

    const bindCustom = () => {
      const colInp = swHost.querySelector('.hg-sw.is-custom input');
      if (!colInp) return;
      colInp.addEventListener('input', () => {
        const hex = (colInp.value || '').trim();
        if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
        if (colInp.parentElement) colInp.parentElement.style.setProperty('--sw', hex);
        setCol(hex, false);
      });
      colInp.addEventListener('change', () => {
        const hex = (colInp.value || '').trim();
        if (/^#[0-9a-fA-F]{6}$/.test(hex)) setCol(hex, true);
      });
    };
    const drawSwatches = () => {
      swHost.innerHTML = swatchesHtml();
      pop.querySelectorAll('.hg-scope-btn').forEach(b => {
        const on = b.getAttribute('data-scope') === scope;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      bindCustom();
    };
    const markOn = () => {
      swHost.querySelectorAll('.hg-sw').forEach(b => {
        const hex = b.classList.contains('is-custom') ? null : b.getAttribute('data-hex');
        const on = hex === null
          ? Boolean(curCol && curCol !== 'match' && !K.swatches.some(([h]) => h.toLowerCase() === curCol.toLowerCase()))
          : curCol.toLowerCase() === String(hex).toLowerCase();
        b.classList.toggle('is-on', on);
        if (hex !== null) b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    };
    const setCol = (hex, commit) => {
      curCol = hex;
      applyGuardLineLive(kind, { color: hex }, scope === 'one' ? { habitId } : null);
      markOn();
      if (!commit) return;
      if (scope === 'one') {
        const h = getHabit();
        if (h) {
          const next = Object.assign({}, h, { [colField]: hex });
          delete next._id;
          delete next._updatedAt;
          S.put(`habit_def:${habitId}`, 'habit_def', next, false);
        }
      } else {
        S.updateSettings({ [K.color]: hex });
      }
      A.playSound('bead');
    };

    drawSwatches();

    inp.addEventListener('input', () => {
      pendingLabel = inp.value.trim();
      applyGuardLineLive(kind, { label: pendingLabel });
      clearTimeout(saveTimer);
      saveTimer = setTimeout(flushLabel, 450);
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); closeFloatPanel(); }
    });
    pop.addEventListener('click', (e) => {
      const scopeBtn = e.target.closest('.hg-scope-btn');
      if (scopeBtn) {
        scope = scopeBtn.getAttribute('data-scope') === 'all' ? 'all' : 'one';
        readCol();
        drawSwatches();
        return;
      }
      const sw = e.target.closest('.hg-sw[data-hex]');
      if (sw) { setCol(sw.getAttribute('data-hex'), true); return; }
      const act = e.target.closest('[data-hg-act]');
      if (!act) return;
      const a = act.getAttribute('data-hg-act');
      if (a === 'done') closeFloatPanel();
      else if (a === 'hide') {
        flushLabel();
        S.updateSettings({ [K.show]: false });
        closeFloatPanel({ noFocus: true });
        showToast('Line hidden · Bring it back in Habits › Customize (or Undo)');
      }
    });
    // Focus the text field on pointer devices; on phones avoid popping the keyboard uninvited
    if (document.documentElement.getAttribute('data-touch') !== 'true') {
      requestAnimationFrame(() => { inp.focus({ preventScroll: true }); inp.select(); });
    } else {
      const first = swHost.querySelector('.hg-sw.is-on') || swHost.querySelector('.hg-sw');
      if (first) first.focus({ preventScroll: true });
    }
  }

  // ------------------------------------------------------- Undo / Redo pill
  // Shown on phones by default (no keyboard there); 'always' shows it on desktop too, 'off' hides it.
  // Appears once there is something to undo, and fades back to a quiet state after a few seconds.
  let historyFadeTimer = 0;
  function updateHistoryPill(justChanged) {
    const pill = document.getElementById('historyPill');
    if (!pill) return;
    const S = window.MizanStore;
    const s = S.getSettings();
    const mode = s.historyButtons || 'auto';
    const can = { undo: S.canUndo(), redo: S.canRedo() };
    const show = mode !== 'off' && !ctx.modalOpen && (can.undo || can.redo);
    if (pill.hidden === show) pill.hidden = !show;
    if (!show) return;
    pill.querySelector('[data-action="history-undo"]').disabled = !can.undo;
    pill.querySelector('[data-action="history-redo"]').disabled = !can.redo;
    if (justChanged) {
      pill.classList.add('is-fresh');
      clearTimeout(historyFadeTimer);
      historyFadeTimer = setTimeout(() => pill.classList.remove('is-fresh'), 4500);
    }
  }

  function runHistoryStep(kind) {
    const S = window.MizanStore;
    const res = kind === 'undo' ? S.undo() : S.redo();
    if (res && res.ok) {
      applyTheme(true);
      syncAndroidPrayerAlarms();
      window.MizanArt.playSound('bead');
      haptic('light');
      render();
      showToast(kind === 'undo' ? 'Undid last change' : 'Redid change');
    } else {
      showToast(kind === 'undo' ? 'Nothing to undo' : 'Nothing to redo');
    }
    updateHistoryPill(true);
  }

  // ------------------------------------------- Pause decorative motion offstage
  function bindMotionPausing() {
    const html = document.documentElement;
    const syncHidden = () => html.toggleAttribute('data-doc-hidden', document.hidden);
    document.addEventListener('visibilitychange', syncHidden);
    syncHidden();

    // Celestial dome: freeze its star/sun/ray loops while scrolled out of view
    if (!('IntersectionObserver' in window)) return;
    let observed = null;
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) en.target.classList.toggle('is-offscreen', !en.isIntersecting);
    }, { rootMargin: '80px 0px' });
    const observeStage = () => {
      const st = document.getElementById('celestialDomeStage');
      if (st === observed) return;
      if (observed) io.unobserve(observed);
      observed = st;
      if (st) io.observe(st);
    };
    const mo = new MutationObserver(() => observeStage());
    const root = document.getElementById('viewRoot');
    if (root) mo.observe(root, { childList: true, subtree: true });
    observeStage();
  }

  function bindV14Enhancements() {
    document.addEventListener('contextmenu', handleNavContextMenu);

    // Inline label editor (delegated; must not be swallowed by the habit card)
    document.addEventListener('click', (e) => {
      const tag = e.target && e.target.closest ? e.target.closest('.hg-tag[data-kind]') : null;
      if (!tag) return;
      e.preventDefault();
      e.stopPropagation();
      if (floatPanel && floatPanel.kind === 'hg-pop' && floatPanel.at && floatPanel.at.el === tag) {
        closeFloatPanel();
        return;
      }
      openGuardLabelEditor(tag);
    }, true);

    // Dismiss: outside press, Escape, resize; scroll closes menus but keeps an editor pinned
    document.addEventListener('pointerdown', (e) => {
      if (!floatPanel) return;
      if (floatPanel.el.contains(e.target)) return;
      if (floatPanel.kind === 'hg-pop' && e.target.closest && e.target.closest('.hg-tag[data-kind]')) return;
      closeFloatPanel({ noFocus: true });
    }, true);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && floatPanel) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeFloatPanel();
      }
    }, true);
    const reflow = () => {
      if (!floatPanel) return;
      const anchor = floatPanel.at && floatPanel.at.el;
      if (floatPanel.kind === 'hg-pop' && anchor && anchor.isConnected) {
        const r = anchor.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) closeFloatPanel({ noFocus: true });
        else placeFloatPanel(floatPanel.el, floatPanel.at);
      } else {
        closeFloatPanel({ noFocus: true });
      }
    };

    // Long-press a tab on touch screens (works even where the WebView never fires contextmenu)
    let lpTimer = 0;
    let lpStart = null;
    const lpCancel = () => { clearTimeout(lpTimer); lpTimer = 0; lpStart = null; };
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      const tabEl = e.target.closest ? e.target.closest(NAV_TAB_SELECTOR) : null;
      if (!tabEl || window.MizanStore.getSettings().simpleMode) return;
      lpStart = { x: e.clientX, y: e.clientY };
      clearTimeout(lpTimer);
      lpTimer = setTimeout(() => {
        lpTimer = 0;
        suppressTabClickUntil = Date.now() + 700;
        openTabContextMenu(tabEl, { el: tabEl, alignEnd: Boolean(tabEl.closest('.mobile-actions')) });
      }, 480);
    }, { passive: true });
    document.addEventListener('pointermove', (e) => {
      if (lpStart && Math.hypot(e.clientX - lpStart.x, e.clientY - lpStart.y) > 9) lpCancel();
    }, { passive: true });
    document.addEventListener('pointerup', lpCancel, { passive: true });
    document.addEventListener('pointercancel', lpCancel, { passive: true });
    window.addEventListener('scroll', reflow, { passive: true });
    window.addEventListener('resize', reflow, { passive: true });

    // Segmented sliders inside off-screen Settings cards sync when the card is first rendered
    document.addEventListener('contentvisibilityautostatechange', (e) => {
      if (!e.skipped && e.target && e.target.querySelector && e.target.querySelector('.seg-tabs')) {
        syncSegSliders(e.target);
      }
    }, true);

    bindMotionPausing();

    // Undo/Redo pill follows every local change (one update per frame at most)
    let histRaf = 0;
    window.MizanStore.subscribe((source) => {
      if (histRaf) return;
      histRaf = requestAnimationFrame(() => { histRaf = 0; updateHistoryPill(source === 'local'); });
    });
    updateHistoryPill();
  }

  async function boot() {
    const isAndroidApp = Boolean(window.MizanAndroid);
    const isCoarseTouch = Boolean(isAndroidApp || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
    document.documentElement.setAttribute('data-platform', isAndroidApp ? 'android' : 'web');
    document.documentElement.setAttribute('data-touch', isCoarseTouch ? 'true' : 'false');

    renderIcons();
    await window.MizanStore.init();
    const activeToday = window.MizanIslamic.getActiveTodayStr(window.MizanStore.getSettings());
    ctx.selectedDate = activeToday;
    ctx.lastKnownToday = activeToday;
    ctx.calPickedDate = activeToday;
    window.MizanStore.evaluateYesterdayMissedStakes(activeToday);
    applyTheme(true);
    if (!isAndroidApp) bindSpecularPointer();
    render();
    dismissBootSplash();
    bindWheelSteppers();
    bindZoomHud();
    syncAndroidPrayerAlarms();

    document.addEventListener('click', handleGlobalClick);
    bindV14Enhancements();
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
    let segResizeRaf = 0;
    const resnapAllSegSliders = () => {
      segLayoutGen++;
      if (segResizeRaf) return;
      segResizeRaf = requestAnimationFrame(() => {
        segResizeRaf = 0;
        syncSegSliders(document);
      });
    };
    window.addEventListener('resize', resnapAllSegSliders, { passive: true });
    try {
      if (document.fonts && typeof document.fonts.addEventListener === 'function') {
        document.fonts.addEventListener('loadingdone', resnapAllSegSliders);
      }
    } catch (_) {}

    // Capture-phase Up-to-3-Key Rebindable Keyboard Engine + Rock-Solid Undo/Redo + Back (r) / Forward (t)
    const syncPressedModifiers = (ev) => {
      if (ev.ctrlKey) pressedKeys.add('Ctrl'); else pressedKeys.delete('Ctrl');
      if (ev.altKey) pressedKeys.add('Alt'); else pressedKeys.delete('Alt');
      if (ev.shiftKey) pressedKeys.add('Shift'); else pressedKeys.delete('Shift');
      if (ev.metaKey) pressedKeys.add('Meta'); else pressedKeys.delete('Meta');
    };

    const executeShortcutAction = (actKey, e, kb) => {
      const S = window.MizanStore;
      const tag = (e.target && e.target.tagName) || '';
      switch (actKey) {
        case 'undo': {
          e.preventDefault();
          const res = S.undo();
          if (res && res.ok) {
            applyTheme(true);
            syncAndroidPrayerAlarms();
            window.MizanArt.playSound('bead');
            haptic('light');
            render();
            showToast(`Undid last change (${kb.undo || 'Ctrl+Z'})`);
          } else {
            showToast('Nothing to undo');
          }
          return true;
        }
        case 'redo':
        case 'redoAlt': {
          e.preventDefault();
          const res = S.redo();
          if (res && res.ok) {
            applyTheme(true);
            syncAndroidPrayerAlarms();
            window.MizanArt.playSound('bead');
            haptic('light');
            render();
            showToast(`Redid change (${kb[actKey] || 'Ctrl+Y'})`);
          } else {
            showToast('Nothing to redo');
          }
          return true;
        }
        case 'navBack':
          e.preventDefault();
          goBackTab();
          return true;
        case 'navForward':
          e.preventDefault();
          goForwardTab();
          return true;
        case 'searchSettings':
          if (ctx.tab !== 'settings') return false;
          e.preventDefault();
          openSettingsSearchAnimated();
          return true;
        case 'fullscreen':
          e.preventDefault();
          try {
            if (!document.fullscreenElement) document.documentElement.requestFullscreen();
            else document.exitFullscreen();
          } catch (_) {}
          return true;
        case 'tasbihTap':
          if (ctx.tab !== 'deeds' || tag === 'BUTTON') return false;
          e.preventDefault();
          tapTasbihAction(document.getElementById('tasbihRingHost'));
          return true;
        case 'tabToday': e.preventDefault(); navigateTab('today'); return true;
        case 'tabDisplay': e.preventDefault(); navigateTab('display'); return true;
        case 'tabCalendar': e.preventDefault(); navigateTab('calendar'); return true;
        case 'tabHabits': e.preventDefault(); navigateTab('habits'); return true;
        case 'tabDeeds': e.preventDefault(); navigateTab('deeds'); return true;
        case 'tabReflect': e.preventDefault(); navigateTab('reflect'); return true;
        case 'tabProgress': e.preventDefault(); navigateTab('progress'); return true;
        case 'tabSettings': e.preventDefault(); navigateTab('settings'); return true;
        case 'openSakina': e.preventDefault(); openSakinaModal(); return true;
        case 'prevDay':
          if (ctx.tab !== 'today' && ctx.tab !== 'reflect') return false;
          e.preventDefault();
          ctx.selectedDate = window.MizanIslamic.addDays(ctx.selectedDate, -1);
          render();
          return true;
        case 'nextDay':
          if (ctx.tab !== 'today' && ctx.tab !== 'reflect') return false;
          e.preventDefault();
          ctx.selectedDate = window.MizanIslamic.addDays(ctx.selectedDate, 1);
          render();
          return true;
        default:
          return false;
      }
    };

    window.addEventListener('keydown', (e) => {
      const tok = canonicalKeyToken(e);
      syncPressedModifiers(e);
      if (tok) pressedKeys.add(tok);

      // Capture mode: record up to 3 keys cleanly across English & Arabic layouts!
      if (ctx.capturingKeybind) {
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat || !tok) return;
        if (tok === 'Escape' && captureHeld.size === 0 && capturePeak.length === 0) {
          ctx.capturingKeybind = null;
          ctx.capturingPreview = '';
          resetKeyCaptureState();
          render();
          showToast('Rebind cancelled');
          return;
        }
        // Include any modifiers already held on this event (supports single-event combos too)
        const addCaptureTok = (t) => {
          if (!t) return;
          captureHeld.add(t);
          if (!capturePeak.includes(t) && capturePeak.length < 3) {
            capturePeak.push(t);
          } else if (!KEY_MOD_SET.has(t) && !capturePeak.includes(t) && capturePeak.length >= 3 && !captureHasNonMod) {
            capturePeak[2] = t;
          }
          if (!KEY_MOD_SET.has(t)) captureHasNonMod = true;
        };
        if (e.ctrlKey) addCaptureTok('Ctrl');
        if (e.altKey) addCaptureTok('Alt');
        if (e.shiftKey) addCaptureTok('Shift');
        if (e.metaKey) addCaptureTok('Meta');
        addCaptureTok(tok);

        const formatted = formatComboTokens(capturePeak);
        const livePreview = captureHasNonMod ? formatted : (formatted ? `${formatted}+…` : '');
        updateCapturePreviewDom(livePreview);

        // Commit immediately as soon as 3 keys (including at least 1 non-modifier) are captured!
        if (captureHasNonMod && capturePeak.length >= 3) {
          commitCapturedKeybind();
        }
        return;
      }

      if (e.key === 'Escape' && ctx.modalOpen) {
        closeModal();
        return;
      }

      const typing = isTextTypingTarget(e.target);
      if (ctx.modalOpen || typing || !tok) return;

      if (e.key === '?' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        openShortcutsModal();
        return;
      }

      const S = window.MizanStore;
      const kb = Object.assign({}, S.DEFAULT_KEYBINDS || {}, S.getSettings().keybinds || {});
      const activeMods = new Set();
      if (e.ctrlKey) activeMods.add('Ctrl');
      if (e.altKey) activeMods.add('Alt');
      if (e.shiftKey) activeMods.add('Shift');
      if (e.metaKey) activeMods.add('Meta');

      // Evaluate all bound actions sorted by token length descending (3-key > 2-key > 1-key)
      const candidates = [];
      for (const [actKey, bindStr] of Object.entries(kb)) {
        if (!bindStr) continue;
        const parsed = parseBindTokens(bindStr);
        if (!parsed.total) continue;
        candidates.push({ actKey, parsed });
      }
      candidates.sort((a, b) => b.parsed.total - a.parsed.total);

      for (const { actKey, parsed } of candidates) {
        // (a) Exact modifier set equality (Ctrl+Shift+Z NEVER matches Ctrl+Z!)
        if (!setsEqual(activeMods, parsed.mods)) continue;
        // (b) Every non-modifier key in the chord is currently pressed
        let allKeysPressed = true;
        for (const k of parsed.keys) {
          if (!pressedKeys.has(k)) { allKeysPressed = false; break; }
        }
        if (!allKeysPressed) continue;
        // (c) Trigger key that just fired keydown is part of the binding
        const tokInBind = parsed.keys.size > 0 ? parsed.keys.has(tok) : parsed.mods.has(tok);
        if (!tokInBind) continue;

        if (executeShortcutAction(actKey, e, kb)) return;
      }

      if ((e.key === '[' || e.code === 'BracketLeft') && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault();
        const nextHidden = !S.getSettings().sideDockHidden;
        S.updateSettings({ sideDockHidden: nextHidden });
        applyTheme();
        window.MizanArt.playSound('bead');
        haptic('light');
        render();
        showToast(nextHidden ? 'Side dock hidden · Click Menu or press [ to restore' : 'Side dock restored');
        return;
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      const tok = canonicalKeyToken(e);
      if (tok) pressedKeys.delete(tok);
      syncPressedModifiers(e);

      if (ctx.capturingKeybind) {
        e.preventDefault();
        e.stopPropagation();
        if (tok) captureHeld.delete(tok);
        if (!e.ctrlKey) captureHeld.delete('Ctrl');
        if (!e.altKey) captureHeld.delete('Alt');
        if (!e.shiftKey) captureHeld.delete('Shift');
        if (!e.metaKey) captureHeld.delete('Meta');

        if (captureHeld.size === 0 && capturePeak.length > 0) {
          if (captureHasNonMod) {
            commitCapturedKeybind();
          } else {
            resetKeyCaptureState();
            updateCapturePreviewDom('');
          }
        }
      }
    }, true);

    window.addEventListener('blur', () => {
      pressedKeys.clear();
      captureHeld.clear();
    });

    let scrollTick = false;
    let lastScrollY = window.scrollY || 0;
    let lastNavStuck = lastScrollY > 72;
    let lastBnavHidden = false;
    window.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        const sy = window.scrollY || 0;
        const nextStuck = sy > 72;
        if (nextStuck !== lastNavStuck) {
          lastNavStuck = nextStuck;
          const nb = document.getElementById('settingsNavBar');
          if (nb) nb.classList.toggle('is-stuck', nextStuck);
        }
        if (document.documentElement.getAttribute('data-bnav') === 'autohide') {
          let nextHidden = lastBnavHidden;
          if (sy > lastScrollY + 14 && sy > 44) nextHidden = true;
          else if (sy < lastScrollY - 8 || sy <= 24) nextHidden = false;
          if (nextHidden !== lastBnavHidden) {
            lastBnavHidden = nextHidden;
            const bn = document.getElementById('bottomNav');
            if (bn) bn.classList.toggle('is-scroll-hidden', nextHidden);
          }
        }
        lastScrollY = sy;
      });
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pressedKeys.clear();
        captureHeld.clear();
      } else if (ctx._pendingPermReturn && ctx.tab === 'settings') {
        ctx._pendingPermReturn = false;
        render();
      }
    });

    if (osReduceMotionMq) {
      const onMotionPref = () => applyTheme(true);
      if (osReduceMotionMq.addEventListener) osReduceMotionMq.addEventListener('change', onMotionPref);
      else if (osReduceMotionMq.addListener) osReduceMotionMq.addListener(onMotionPref);
    }

    window.MizanStore.subscribe((source) => {
      if (source === 'remote') {
        syncAndroidPrayerAlarms();
        render();
      }
    });

    window.MizanSync.subscribe((syncState) => {
      updateSyncPills(syncState);
      if (ctx.tab === 'settings' && syncState.isPcLocal && syncState.pcInfo && !document.querySelector('.qr-frame')) {
        render();
      }
    });

    await window.MizanSync.init();
    await refreshBackupStatus(ctx.tab === 'settings');
    if (ctx.tab === 'settings') render();
    startLiveClock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
