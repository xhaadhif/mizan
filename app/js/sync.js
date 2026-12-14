// Mizan — Local Wi-Fi Sync Engine (PC Host <-> Android Offline-First Bidirectional Merge)
(function () {
  'use strict';

  const state = {
    isPcLocal: false,
    isAndroid: Boolean(window.MizanAndroid),
    syncing: false,
    status: 'offline', // 'synced' | 'syncing' | 'offline' | 'unpaired' | 'error'
    lastError: '',
    pcInfo: null,
    listeners: new Set(),
  };

  let syncDebounce = null;
  let periodicTimer = null;

  function emit() {
    for (const fn of state.listeners) {
      try {
        fn(Object.assign({}, state));
      } catch (_) {}
    }
  }

  function detectEnvironment() {
    const host = window.location.hostname;
    const proto = window.location.protocol;
    state.isAndroid = Boolean(window.MizanAndroid);
    state.isPcLocal = !state.isAndroid && (proto === 'http:' || proto === 'https:') && (host === '127.0.0.1' || host === 'localhost');
  }

  function normalizeSyncUrl(raw) {
    let s = (raw || '').trim();
    if (!s) return '';
    if (!/^https?:\/\//i.test(s)) {
      s = 'http://' + s;
    }
    s = s.replace(/\/+$/, '');
    // Append default port 8765 if no port present
    try {
      const u = new URL(s);
      if (!u.port) u.port = '8765';
      return u.origin;
    } catch (_) {
      return s;
    }
  }

  function parsePairString(input) {
    const s = (input || '').trim();
    // Support mizan://192.168.1.12:8765/123456
    const m = s.match(/^mizan:\/\/([^/\s]+)\/([0-9\-\s]+)$/i);
    if (m) {
      return {
        syncUrl: normalizeSyncUrl(m[1]),
        syncToken: m[2].replace(/[^0-9]/g, ''),
      };
    }
    return null;
  }

  function getActiveEndpoint() {
    if (state.isPcLocal) {
      return { url: window.location.origin, token: '' };
    }
    const meta = window.MizanStore.getDeviceMeta();
    return {
      url: normalizeSyncUrl(meta.syncUrl),
      token: (meta.syncToken || '').replace(/[^0-9]/g, ''),
    };
  }

  const nativeHttpPending = new Map();
  let nativeHttpSeq = 0;

  window.__mizanNativeHttpCb = function (reqId, payload) {
    const entry = nativeHttpPending.get(reqId);
    if (!entry) return;
    nativeHttpPending.delete(reqId);
    clearTimeout(entry.timer);
    if (!payload || payload.status === 0) {
      entry.reject(new Error((payload && payload.error) || 'Network error'));
      return;
    }
    let data = {};
    try {
      data = payload.text ? JSON.parse(payload.text) : {};
    } catch (_) {
      data = {};
    }
    entry.resolve({ ok: Boolean(payload.ok), status: Number(payload.status) || 0, data });
  };

  async function fetchJsonWithTimeout(url, options, timeoutMs) {
    const opts = options || {};
    const ms = timeoutMs || 6500;
    if (window.MizanAndroid && typeof window.MizanAndroid.httpFetchAsync === 'function' && /^https?:\/\//i.test(String(url || ''))) {
      return new Promise((resolve, reject) => {
        const reqId = `nh_${Date.now()}_${++nativeHttpSeq}`;
        const timer = setTimeout(() => {
          nativeHttpPending.delete(reqId);
          reject(new Error('Sync request timed out'));
        }, ms + 1500);
        nativeHttpPending.set(reqId, { resolve, reject, timer });
        try {
          window.MizanAndroid.httpFetchAsync(
            reqId,
            String(opts.method || 'GET'),
            String(url),
            JSON.stringify(opts.headers || {}),
            opts.body ? String(opts.body) : '',
            ms
          );
        } catch (err) {
          nativeHttpPending.delete(reqId);
          clearTimeout(timer);
          reject(err);
        }
      });
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const resp = await fetch(url, Object.assign({}, opts, { signal: controller.signal }));
      const data = await resp.json().catch(() => ({}));
      return { ok: resp.ok, status: resp.status, data };
    } finally {
      clearTimeout(timer);
    }
  }

  async function refreshPcInfo() {
    if (!state.isPcLocal) return null;
    try {
      const res = await fetchJsonWithTimeout('/api/info', { method: 'GET' }, 4000);
      if (res.ok && res.data && res.data.ok) {
        state.pcInfo = res.data;
        emit();
        return res.data;
      }
    } catch (_) {}
    return null;
  }

  async function syncNow(opts) {
    const forceFull = Boolean(opts && opts.full);
    if (state.syncing) return { ok: false, busy: true };

    const ep = getActiveEndpoint();
    if (!ep.url) {
      state.status = 'unpaired';
      state.lastError = '';
      emit();
      return { ok: false, unpaired: true };
    }

    state.syncing = true;
    state.status = 'syncing';
    state.lastError = '';
    emit();

    try {
      const meta = window.MizanStore.getDeviceMeta();
      const since = forceFull ? 0 : (meta.lastSyncServerTime || 0);
      // Send all local records on first sync, or records updated after last sync
      const localChanges = forceFull || !meta.lastSyncAt
        ? window.MizanStore.getAllRecords()
        : window.MizanStore.getModifiedSince(Math.max(0, meta.lastSyncAt - 5000));

      const headers = {
        'Content-Type': 'application/json',
        'X-Mizan-Device': state.isPcLocal ? 'PC-Local' : (meta.deviceName || 'Android'),
      };
      if (ep.token) {
        headers['X-Mizan-Token'] = ep.token;
      }

      const t0 = Date.now();
      const res = await fetchJsonWithTimeout(`${ep.url}/api/sync`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          since,
          deviceName: state.isPcLocal ? 'PC-Local' : (meta.deviceName || 'Android'),
          records: localChanges,
        }),
      }, 8000);
      const t1 = Date.now();
      // Learn this device's clock offset vs the PC so new edits are stamped in server time
      // (a phone whose clock runs fast must not win every merge).
      if (res.ok && res.data && Number(res.data.serverTime) && !state.isPcLocal && window.MizanStore.setClockOffset) {
        window.MizanStore.setClockOffset(Number(res.data.serverTime) - Math.round((t0 + t1) / 2));
      }

      if (res.status === 401 || res.status === 429) {
        state.status = 'error';
        state.lastError = res.status === 429
          ? 'Too many wrong PIN attempts — sync paused for 15 minutes.'
          : 'Pair PIN mismatch — check the 6-digit PIN on your PC.';
        state.syncing = false;
        emit();
        return { ok: false, error: state.lastError };
      }

      if (!res.ok || !res.data || !res.data.ok) {
        throw new Error((res.data && res.data.error) || `HTTP ${res.status}`);
      }

      const mergedCount = await window.MizanStore.mergeRemoteRecords(res.data.records || []);
      window.MizanStore.setDeviceMeta({
        lastSyncAt: Date.now(),
        lastSyncServerTime: res.data.serverTime || Date.now(),
      });

      state.status = 'synced';
      state.lastError = '';
      state.syncing = false;
      if (state.isPcLocal) refreshPcInfo();
      emit();
      return {
        ok: true,
        sent: localChanges.length,
        accepted: res.data.accepted || 0,
        merged: mergedCount,
      };
    } catch (err) {
      state.syncing = false;
      state.status = 'offline';
      state.lastError = state.isPcLocal
        ? 'Local PC server unreachable'
        : 'PC not reachable on current Wi-Fi (working offline safely)';
      emit();
      return { ok: false, offline: true, error: state.lastError };
    }
  }

  async function pairAndTest(rawUrl, rawToken) {
    const parsed = parsePairString(rawUrl);
    const syncUrl = parsed ? parsed.syncUrl : normalizeSyncUrl(rawUrl);
    const syncToken = parsed ? parsed.syncToken : (rawToken || '').replace(/[^0-9]/g, '');

    if (!syncUrl) return { ok: false, error: 'Please enter your PC Wi-Fi URL or IP address.' };
    if (!syncToken || syncToken.length < 4) return { ok: false, error: 'Please enter the 6-digit Pair PIN from your PC.' };

    // Verify connectivity & PIN via /api/info first
    try {
      const res = await fetchJsonWithTimeout(`${syncUrl}/api/info`, {
        method: 'GET',
        headers: { 'X-Mizan-Token': syncToken },
      }, 6000);

      if (res.status === 401) {
        return { ok: false, error: 'Wrong 6-digit Pair PIN. Check Settings → Sync on your PC.' };
      }
      if (res.status === 429) {
        return { ok: false, error: 'Too many wrong PIN attempts. Wait 15 minutes, then try again.' };
      }
      if (!res.ok || !res.data || !res.data.ok) {
        return { ok: false, error: 'Connected, but unexpected server response.' };
      }

      window.MizanStore.setDeviceMeta({
        syncUrl,
        syncToken,
        autoSync: true,
        lastSyncAt: 0,
        lastSyncServerTime: 0,
      });

      const syncRes = await syncNow({ full: true });
      return Object.assign({ ok: true, hostname: res.data.hostname }, syncRes);
    } catch (err) {
      return {
        ok: false,
        error: 'Could not reach PC. Ensure both devices are on the same Wi-Fi and Mīzān PC app is open (run Allow-WiFi-Sync.bat if Windows Firewall blocks port 8765).',
      };
    }
  }

  async function checkAcjuHilalOnline() {
    const ep = getActiveEndpoint();
    if (ep.url) {
      try {
        const headers = ep.token ? { 'X-Mizan-Token': ep.token } : {};
        const res = await fetchJsonWithTimeout(`${ep.url}/api/acju-hilal`, { headers }, 10000);
        if (res.ok && res.data && res.data.ok) {
          return res.data;
        }
      } catch (_) {}
    }
    // Direct fallback on Android native bridge if available
    if (window.MizanAndroid && typeof window.MizanAndroid.fetchAcjuHilal === 'function') {
      try {
        const raw = window.MizanAndroid.fetchAcjuHilal();
        const parsed = JSON.parse(raw);
        if (parsed && parsed.ok) return parsed;
      } catch (_) {}
    }
    return { ok: false, error: 'Requires internet connection (or active PC server online) to check acju.lk.' };
  }

  async function regeneratePin() {
    if (!state.isPcLocal) return null;
    const res = await fetchJsonWithTimeout('/api/regenerate-pin', { method: 'POST' }, 5000);
    if (res.ok && res.data && res.data.ok) {
      await refreshPcInfo();
      return res.data.pairCode;
    }
    return null;
  }

  function scheduleSync() {
    const meta = window.MizanStore.getDeviceMeta();
    if (!state.isPcLocal && !meta.autoSync) return;
    if (!state.isPcLocal && !meta.syncUrl) return;
    clearTimeout(syncDebounce);
    syncDebounce = setTimeout(() => {
      syncNow();
    }, state.isPcLocal ? 700 : 2500);
  }

  async function init() {
    detectEnvironment();
    window.MizanStore.subscribe((source) => {
      if (source === 'local') {
        scheduleSync();
      }
    });

    if (state.isPcLocal) {
      await refreshPcInfo();
      await syncNow({ full: true });
    } else {
      const meta = window.MizanStore.getDeviceMeta();
      if (meta.syncUrl && meta.autoSync) {
        syncNow();
      } else if (!meta.syncUrl) {
        state.status = 'unpaired';
        emit();
      }
    }

    // Gentle periodic sync every 45s while app is open
    clearInterval(periodicTimer);
    periodicTimer = setInterval(() => {
      const meta = window.MizanStore.getDeviceMeta();
      if (document.visibilityState === 'visible' && (state.isPcLocal || (meta.syncUrl && meta.autoSync))) {
        syncNow();
      }
    }, 45000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const meta = window.MizanStore.getDeviceMeta();
        if (state.isPcLocal || (meta.syncUrl && meta.autoSync)) {
          syncNow();
        }
      }
    });
  }

  window.MizanSync = {
    state,
    init,
    syncNow,
    pairAndTest,
    parsePairString,
    refreshPcInfo,
    regeneratePin,
    checkAcjuHilalOnline,
    subscribe(fn) {
      state.listeners.add(fn);
      fn(Object.assign({}, state));
      return () => state.listeners.delete(fn);
    },
  };
})();
