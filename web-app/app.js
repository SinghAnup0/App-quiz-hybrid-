/* Parikshawala — Unified Web App Controller (Screens 1–7, zero external dependencies) */
(function () {
  "use strict";

  const D = window.PW_DATA;
  const FB = window.PW_FIREBASE || null;
  const API = window.PW_API || null;
  const STORE = window.PW_STORE || null;
  const P2P = window.PW_P2P || null;
  const CFG = window.PW_CONFIG || {};
  const STORE_KEY = "pw_prod_v1";

  const SVG = {
    cap: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 3L2 8l10 5 10-5-10-5zm-6 7.4V15c0 2.2 2.7 4 6 4s6-1.8 6-4v-4.6l-6 3-6-3zm14-1V16h1.5V8.6L20 9.4z"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    folder: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    file: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    users: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    ban: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    cloudOff: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function defaultState() {
    return {
      screen: "login",
      prevScreen: "home",
      loginState: "signin",
      authMode: "signin", // signin | signup
      isAuthed: false,
      registeredDeviceId: "",
      user: {
        name: "",
        email: "",
        deviceId: FB ? FB.getNativeDeviceId("") : "PW-WEB0-0000-0000",
        uid: ""
      },
      lang: "en",
      theme: "light",
      fontScaleIdx: 1, // 0:0.9, 1:1.0, 2:1.12, 3:1.25
      packVersion: "1.0.3",
      updateAvailable: false,
      updateDismissed: false,
      hasData: true,
      wideFrame: false,
      folderPath: [], // [] root, [folderId], [folderId, fileId]
      homeSearch: "",
      homeFilter: "all",
      homeLayout: "grid",
      sources: [],
      activeApiId: "",
      questions: [],
      importedCount: 0,
      latestManifest: null,
      bookmarks: [],
      bmSubject: "All",
      bmSearch: "",
      bmRevealed: {},
      history: [],
      reports: [],
      activeQuiz: null,
      lastResult: null,
      reviewFilter: "all",
      showReviewNotes: true,
      quizShowMatrix: false,
      quizShowNote: false,
      battle: {
        stage: "setup", // setup | lobby | play | podium
        mode: "chapter", // subject | chapter | random
        transport: "p2p", // p2p | firebase | code
        useStun: false, // false = local Wi-Fi/hotspot only; true = public STUN across networks
        scope: "Fundamental Rights",
        count: 4,
        timerSec: 30,
        maxPlayers: 5,
        roomCode: "PW4829",
        seed: "PW4829",
        joinInput: "",
        hostName: "",
        players: [],
        qIds: [],
        idx: 0,
        picks: {},
        timeLeft: 30,
        challengeCode: "",
        myResultCode: "",
        importedResultMsg: ""
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = Object.assign(base, parsed, {
        user: Object.assign(base.user, parsed.user || {}),
        battle: Object.assign(base.battle, parsed.battle || {})
      });
      // Opt-in API only: drop legacy auto-injected vercel_api source if user didn't explicitly save it
      if (Array.isArray(merged.sources)) {
        merged.sources = merged.sources.filter((s) => !(s && s.id === "vercel_api" && !s.userConfigured));
      }
      // Migrate old "live" transport name to explicit "firebase"
      if (merged.battle && merged.battle.transport === "live") {
        merged.battle.transport = "firebase";
      }
      return merged;
    } catch (_) {
      return defaultState();
    }
  }

  let S = loadState();
  let quizTimer = null;
  let battleTimer = null;
  let toastTimer = null;

  const FONT_SCALES = [0.9, 1.0, 1.12, 1.25];

  const SET_SIZE = (CFG.dataApi && Number(CFG.dataApi.setSize)) || 50;
  let _qMap = new Map();
  let _homeNav = []; // [{ kind: "dir"|"file"|"imported"|"imp_sub", id, name }]
  let _homeCache = { key: "", loading: false, error: "", folders: [], files: [], chapters: [], cachedSet: new Set(), fromCache: false, apiVersion: "" };

  function indexQuestions(list) {
    if (!Array.isArray(list)) return;
    list.forEach((q) => { if (q && q.id) _qMap.set(q.id, q); });
  }

  function save() {
    try {
      const slim = Object.assign({}, S, { questions: [] });
      localStorage.setItem(STORE_KEY, JSON.stringify(slim));
    } catch (_) {}
  }

  function t(k) {
    return (D.I18N[S.lang] && D.I18N[S.lang][k]) || D.I18N.en[k] || k;
  }

  function txt(val) {
    if (val && typeof val === "object") return val[S.lang] || val.en || val.hi || "";
    return String(val == null ? "" : val);
  }

  function getQ(id) {
    return _qMap.get(id) || S.questions.find((q) => q.id === id) || null;
  }

  async function persistQSnap(q) {
    if (!STORE || !q || !q.id) return;
    const snaps = (await STORE.get("qsnaps")) || {};
    snaps[q.id] = q;
    await STORE.set("qsnaps", snaps);
  }

  async function persistImportedQuestions() {
    if (!STORE) return;
    const imported = S.questions.filter((q) => q.folderId === "imported");
    await STORE.set("imported:questions", imported);
  }

  async function hydrateOfflineStore() {
    if (!STORE) return;
    const snaps = await STORE.get("qsnaps");
    if (snaps && typeof snaps === "object") {
      Object.values(snaps).forEach((q) => { if (q && q.id) _qMap.set(q.id, q); });
    }
    const imported = await STORE.get("imported:questions");
    if (Array.isArray(imported) && imported.length) {
      S.questions = imported;
      S.importedCount = imported.length;
      indexQuestions(imported);
    }
    // Restore activeQuiz / lastResult questions from cached chapter packs if needed
    const needed = new Set();
    if (S.activeQuiz && Array.isArray(S.activeQuiz.qIds)) S.activeQuiz.qIds.forEach((id) => needed.add(id));
    if (S.lastResult && Array.isArray(S.lastResult.qIds)) S.lastResult.qIds.forEach((id) => needed.add(id));
    if (needed.size) {
      const missing = Array.from(needed).some((id) => !_qMap.has(id));
      if (missing) {
        const qsKeys = await STORE.keys("qs:");
        for (const k of qsKeys) {
          const p = await STORE.get(k);
          if (p && Array.isArray(p.items)) indexQuestions(p.items);
        }
      }
    }
    if (API) {
      _homeCache.cachedSet = await API.getCachedChapterKeys();
      API.fetchVersion().then((v) => {
        if (v) { _homeCache.apiVersion = v; S.packVersion = v; }
      }).catch(() => {});
    }
    if (S.screen === "home" && isSessionValid()) loadCurrentHomeView(false);
  }

  function getEnabledApiSources() {
    return (S.sources || []).filter((s) => s && s.enabled && s.type === "api" && /^https?:\/\//i.test(String(s.url || "").trim()));
  }

  function getActiveApiSource() {
    const enabled = getEnabledApiSources();
    if (!enabled.length) return null;
    if (S.activeApiId) {
      const picked = enabled.find((s) => s.id === S.activeApiId);
      if (picked) return picked;
    }
    return enabled[0];
  }

  function syncApiConfig() {
    if (!API) return "";
    const active = getActiveApiSource();
    if (active && S.activeApiId !== active.id) S.activeApiId = active.id;
    const url = active ? String(active.url).trim() : "";
    return API.setBaseUrl(url);
  }

  let _remoteSourcesLoaded = false;
  function mergeRemoteSources(remoteRes) {
    if (!remoteRes || !remoteRes.configured) return false;
    const prevActiveUrl = API ? API.getBaseUrl() : "";
    const prevById = new Map((S.sources || []).map((s) => [s.id, s]));
    const localOnly = (S.sources || []).filter((s) => !s || (!s.origin));

    const toLocal = (rs, origin) => {
      const sid = `remote_${origin}_${String(rs.id || "").replace(/[^a-zA-Z0-9_-]/g, "_")}`;
      const prev = prevById.get(sid);
      const sameUrl = prev && String(prev.url || "").trim() === String(rs.url || "").trim();
      const userPaused = sameUrl && prev.userPaused === true;
      const remoteEnabled = !!rs.enabled && !!rs.url;
      return {
        id: sid,
        remoteId: rs.id,
        name: rs.name || (origin === "user" ? "Personal Source" : "Default Source"),
        type: rs.type || "api",
        url: String(rs.url || "").trim(),
        hasKey: false,
        lang: rs.lang || "both",
        origin,
        role: origin,
        enabled: remoteEnabled && !userPaused,
        userPaused: userPaused && remoteEnabled,
        status: sameUrl && prev.status ? prev.status : (remoteEnabled ? "synced" : "pending"),
        lastSync: sameUrl && prev.lastSync ? prev.lastSync : "Synced from DB",
        itemsLabel: origin === "user" ? "Assigned to you" : "Default DB"
      };
    };

    const userList = (remoteRes.userSources || []).filter((x) => x && x.url).map((x) => toLocal(x, "user"));
    const globalList = (remoteRes.globalSources || []).filter((x) => x && x.url).map((x) => toLocal(x, "global"));

    // User-specific sources first, then global defaults, then local user-added/imported sources
    S.sources = [...userList, ...globalList, ...localOnly];
    const nextActiveUrl = syncApiConfig();
    _remoteSourcesLoaded = true;
    save();
    return prevActiveUrl !== nextActiveUrl;
  }

  async function refreshRemoteSources(silent) {
    if (!FB || !FB.isConfigured() || typeof FB.fetchRemoteSources !== "function" || !S.user || !S.user.uid) return false;
    try {
      const res = await FB.fetchRemoteSources(S.user.uid);
      const changedActive = mergeRemoteSources(res);
      if (changedActive) {
        _homeCache.key = "";
        _homeNav = [];
      }
      if (!silent) toast(`Synced ${res.globalSources.filter((x) => x.url).length} default & ${res.userSources.filter((x) => x.url).length} personal source(s).`);
      if (S.screen === "home" && isSessionValid() && changedActive) {
        loadCurrentHomeView(false);
      } else if (S.screen === "settings" || S.screen === "home") {
        render();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function isNewerVersion(remote, local) {
    const a = String(remote || "0.0.0").replace(/^v/i, "").split(".").map((x) => parseInt(x, 10) || 0);
    const b = String(local || "0.0.0").replace(/^v/i, "").split(".").map((x) => parseInt(x, 10) || 0);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const av = a[i] || 0;
      const bv = b[i] || 0;
      if (av !== bv) return av > bv;
    }
    return false;
  }

  async function syncLatestUiAndData(opts) {
    const o = opts || {};
    toast(S.lang === "hi" ? "नवीनतम UI और डेटा सिंक हो रहा है..." : "Syncing latest UI & data...");

    // 1) Inside Android APK shell: trigger native atomic ui.zip update + WebView reload
    if (FB && typeof FB.checkAppUpdate === "function") {
      const nativeRes = FB.checkAppUpdate();
      if (nativeRes && nativeRes.native) {
        if (o.refreshData && API && API.isConfigured()) {
          try { await loadCurrentHomeView(true); } catch (_) {}
        }
        return { native: true };
      }
    }

    // 2) Web browser: check latest manifest.json (cache-busted) and clear Cache Storage if newer / requested
    const manifestCandidates = [];
    if (CFG.updater && CFG.updater.githubManifestUrl) manifestCandidates.push(CFG.updater.githubManifestUrl);
    if (location.protocol === "http:" || location.protocol === "https:") manifestCandidates.push("manifest.json");

    let fetchedManifest = null;
    for (const url of manifestCandidates) {
      try {
        const sep = url.includes("?") ? "&" : "?";
        const r = await fetch(`${url}${sep}t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) continue;
        const m = await r.json();
        if (m && m.version) { fetchedManifest = m; break; }
      } catch (_) {}
    }

    let uiUpdated = false;
    if (fetchedManifest && fetchedManifest.version) {
      const remoteVer = String(fetchedManifest.version);
      S.latestManifest = fetchedManifest;
      if (isNewerVersion(remoteVer, S.packVersion)) {
        S.updateAvailable = true;
        uiUpdated = true;
      } else {
        S.updateAvailable = false;
        S.packVersion = remoteVer;
      }
      save();
    }

    // Clear any browser CacheStorage entries and reload if a newer UI exists (or forceReloadUi=true)
    if (uiUpdated || o.forceReloadUi) {
      try {
        if ("caches" in window && typeof caches.keys === "function") {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch (_) {}
      try {
        if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === "function") {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((reg) => reg.update().catch(() => {})));
        }
      } catch (_) {}
      if (fetchedManifest && fetchedManifest.version) {
        S.packVersion = String(fetchedManifest.version);
        S.updateAvailable = false;
        save();
      }
      toast(`Updating UI to v${S.packVersion}...`);
      setTimeout(() => {
        try {
          const u = new URL(location.href);
          u.searchParams.set("v", S.packVersion);
          u.searchParams.set("sync", String(Date.now()));
          location.replace(u.toString());
        } catch (_) {
          location.reload();
        }
      }, 350);
      return { updated: true, version: S.packVersion };
    }

    // 3) Sync remote Firestore sources (global defaults + user-specific APIs/URLs) and refresh active API data
    await refreshRemoteSources(true);
    syncApiConfig();
    if (o.refreshData && API && API.isConfigured()) {
      S.sources.forEach((s) => { if (s.enabled) { s.status = "synced"; s.lastSync = "Synced just now"; } });
      save();
      if (S.screen === "home") await loadCurrentHomeView(true);
    }

    renderChrome();
    if (S.screen !== "home") render();
    toast(fetchedManifest ? `Up to date (v${fetchedManifest.version})${API && API.isConfigured() ? " • Data synced" : ""}` : "Synced local data offline");
    return { updated: false, version: S.packVersion };
  }

  function buildOptsList(langObj) {
    const rawOpts = (langObj && langObj.o) || {};
    const options = [];
    ["A", "B", "C", "D", "E"].forEach((k) => {
      const v = D.cleanCell(rawOpts[k]);
      if (v) options.push({ key: k, text: v });
    });
    return options;
  }

  function qView(q) {
    const enObj = q.en || q.hi || { q: "", o: {}, e: "" };
    const hiObj = q.hi || q.en || { q: "", o: {}, e: "" };
    const enQ = D.cleanCell(enObj.q);
    const hiQ = D.cleanCell(hiObj.q);
    const hasBothLangs = !!(enQ && hiQ && enQ.trim() !== hiQ.trim());
    const primaryObj = hasBothLangs ? (S.lang === "hi" ? hiObj : enObj) : (q[S.lang] || enObj);
    const enE = D.cleanCell(enObj.e);
    const hiE = D.cleanCell(hiObj.e);
    return {
      id: q.id,
      subject: q.subject,
      chapter: q.chapter,
      exam: q.exam,
      q: D.cleanCell(primaryObj.q),
      options: buildOptsList(primaryObj),
      ans: q.ans,
      e: D.cleanCell(primaryObj.e),
      hasBothLangs,
      en: { q: enQ, o: enObj.o || {}, e: enE, options: buildOptsList(enObj) },
      hi: { q: hiQ, o: hiObj.o || {}, e: hiE, options: buildOptsList(hiObj) }
    };
  }

  function fmtBilingualQ(q) {
    if (q.hasBothLangs) {
      return `${esc(q.en.q)}<span class="q-sub-hi">${esc(q.hi.q)}</span>`;
    }
    return esc(q.q);
  }

  function fmtBilingualOpt(q, opt) {
    if (q.hasBothLangs) {
      const enText = D.cleanCell(q.en.o && q.en.o[opt.key]);
      const hiText = D.cleanCell(q.hi.o && q.hi.o[opt.key]);
      if (enText && hiText && enText !== hiText) {
        return `${esc(enText)}<span class="opt-sub-hi">${esc(hiText)}</span>`;
      }
      return esc(enText || hiText || opt.text);
    }
    return esc(opt.text);
  }

  function fmtBilingualExp(q) {
    if (q.hasBothLangs && q.en.e && q.hi.e && q.en.e !== q.hi.e) {
      return `${esc(q.en.e)}<span class="exp-sub-hi">${esc(q.hi.e)}</span>`;
    }
    return esc(q.e || (q.en && q.en.e) || (q.hi && q.hi.e) || "");
  }

  function toast(msg) {
    const root = document.getElementById("toastRoot");
    if (!root) return;
    clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    toastTimer = setTimeout(() => { root.innerHTML = ""; }, 2300);
  }

  function yieldFrame() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  async function fetchWithTimeout(url, opts, timeoutMs) {
    const ms = timeoutMs || 12000;
    if (typeof AbortController === "undefined") return fetch(url, opts);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  function setProgressBar(box, pct, label, opts) {
    if (!box) return;
    const o = opts || {};
    const clamped = Math.max(0, Math.min(100, Math.round(pct || 0)));
    const stateCls = o.state === "ok" ? "progress-ok" : o.state === "warn" ? "progress-warn" : o.state === "err" ? "progress-err" : "";
    const indCls = o.indeterminate ? "progress-indeterminate" : "";
    box.classList.remove("hidden");
    let meta = box.querySelector(".progress-meta");
    let lblEl = box.querySelector(".progress-label");
    let pctEl = box.querySelector(".progress-pct");
    let track = box.querySelector(".progress");
    let fill = track ? track.firstElementChild : null;
    if (!meta || !lblEl || !pctEl || !track || !fill) {
      box.className = "progress-wrap";
      box.innerHTML = `
        <div class="progress-meta">
          <span class="progress-label truncate"></span>
          <span class="progress-pct"></span>
        </div>
        <div class="progress progress-lg"><div></div></div>
      `;
      lblEl = box.querySelector(".progress-label");
      pctEl = box.querySelector(".progress-pct");
      track = box.querySelector(".progress");
      fill = track.firstElementChild;
    }
    lblEl.textContent = label || "Working...";
    pctEl.textContent = o.indeterminate ? "" : `${clamped}%`;
    track.className = `progress progress-lg ${stateCls} ${indCls}`.trim();
    if (!o.indeterminate) fill.style.width = `${clamped}%`;
  }

  function hideProgressBar(box) {
    if (!box) return;
    box.classList.add("hidden");
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(msg || "Copied!")).catch(() => toast(msg || "Ready: " + text));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
      toast(msg || "Copied!");
    }
  }

  function stopTimers() {
    if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
    if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
  }

  function applyThemeAndFont() {
    document.documentElement.setAttribute("data-theme", S.theme);
    document.documentElement.style.setProperty("--font-scale", String(FONT_SCALES[S.fontScaleIdx] || 1));
  }

  function isSessionValid() {
    return !!(S.isAuthed && S.user && S.user.uid && FB && FB.isConfigured());
  }

  function go(screen, opts) {
    stopTimers();
    if (screen !== "login" && !isSessionValid()) {
      S.screen = "login";
      save();
      render();
      return;
    }
    const o = opts || {};
    if (S.screen !== screen && screen !== "login") {
      S.prevScreen = S.screen;
    }
    S.screen = screen;
    if (screen === "empty") {
      S.hasData = false;
    } else if (o.restoreData) {
      S.hasData = true;
    }
    if (screen === "home" && !S.hasData && !o.allowHome) {
      // Keep showing empty state inside home smoothly
    }
    if (screen === "quiz" && !S.activeQuiz) {
      startQuizByChapter("pol_fr", "Fundamental Rights", "Polity", "practice", true);
      return;
    }
    if (screen === "results" && !S.lastResult) {
      const h = S.history[0];
      if (h) {
        S.lastResult = {
          title: h.title, subject: h.subject, mode: h.mode || "practice",
          score: h.score, total: h.total, pct: h.pct, timeSec: h.timeSec,
          qIds: h.qIds || ["pol_fr_1","pol_fr_2","pol_fr_3","pol_fr_4","pol_fr_5"],
          answers: h.answers || {}
        };
      }
    }
    save();
    render();
    const main = document.getElementById("appMain");
    if (main) main.scrollTop = 0;
  }

  function startQuiz(title, subject, qIds, mode, meta) {
    const valid = qIds.filter((id) => getQ(id));
    if (!valid.length) {
      toast(S.lang === "hi" ? "इस सेट में अभी कोई प्रश्न नहीं है।" : "No questions found in this set yet.");
      return;
    }
    S.activeQuiz = {
      title,
      subject: subject || "General",
      mode: mode || "practice",
      qIds: valid,
      idx: 0,
      answers: {},
      sec: 0,
      chapterId: (meta && meta.chapterId) || null,
      done: false
    };
    S.quizShowMatrix = false;
    S.quizShowNote = false;
    S.hasData = true;
    go("quiz");
  }

  function startQuizByChapter(chapterId, title, subject, mode, silent) {
    let ids = S.questions.filter((q) => q.chapterId === chapterId).map((q) => q.id);
    if (!ids.length) {
      ids = S.questions.slice(0, 5).map((q) => q.id);
    }
    if (!silent) toast(`${mode === "exam" ? t("examMode") : t("practiceMode")}: ${title}`);
    startQuiz(title, subject, ids, mode || "practice", { chapterId });
  }

  function finishQuiz() {
    const qz = S.activeQuiz;
    if (!qz) return;
    stopTimers();
    let score = 0;
    qz.qIds.forEach((id, i) => {
      const q = getQ(id);
      if (q && qz.answers[i] === q.ans) score++;
    });
    const total = qz.qIds.length;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const result = {
      id: "h_" + Date.now(),
      title: qz.title,
      subject: qz.subject,
      date: "Just now",
      score,
      total,
      pct,
      timeSec: qz.sec || 12,
      mode: qz.mode,
      qIds: qz.qIds.slice(),
      answers: Object.assign({}, qz.answers)
    };
    S.lastResult = result;
    S.history.unshift(result);
    if (S.history.length > 30) S.history = S.history.slice(0, 30);
    S.activeQuiz = null;
    S.reviewFilter = "all";
    S.showReviewNotes = true;
    go("results");
    toast(S.lang === "hi" ? `स्कोर: ${score}/${total} (${pct}%)` : `Score saved: ${score}/${total} (${pct}%)`);
  }

  function allAvailableQuestions() {
    return _qMap.size ? Array.from(_qMap.values()) : S.questions;
  }

  function ensureBattleQuestions() {
    const b = S.battle;
    const all = allAvailableQuestions();
    let pool = [];
    if (b.mode === "subject") {
      pool = all.filter((q) => q.subject === b.scope);
    } else if (b.mode === "chapter") {
      pool = all.filter((q) => q.chapter === b.scope);
    } else {
      pool = all.slice();
    }
    if (pool.length < b.count) {
      const rest = all.filter((q) => !pool.some((p) => p.id === q.id));
      pool = pool.concat(rest);
    }
    const ordered = D.seededShuffle(pool, b.seed || b.roomCode || "PW");
    return ordered.slice(0, Math.min(b.count, ordered.length)).map((q) => q.id);
  }

  /* Real Offline Challenge Code Encoder/Decoder (zero server!) */
  function buildChallengeCode(hostScore, hostTotal, hostSec) {
    const b = S.battle;
    const scopeEnc = encodeURIComponent(b.scope || "Random");
    const nameEnc = encodeURIComponent((b.hostName || S.user.name).replace(/\s*\(You\)$/i, ""));
    return `PW1|${b.mode}|${scopeEnc}|${b.count}|${b.timerSec}|${b.seed}|${nameEnc}|${hostScore}/${hostTotal}:${hostSec}`;
  }

  function parseChallengeCode(raw) {
    const s = String(raw || "").trim();
    if (!s.startsWith("PW1|")) return null;
    const parts = s.split("|");
    if (parts.length < 8) return null;
    const m = parts[7].match(/^(\d+)\/(\d+):(\d+)$/);
    return {
      mode: parts[1] || "random",
      scope: decodeURIComponent(parts[2] || "Random"),
      count: Math.max(1, Math.min(20, Number(parts[3]) || 4)),
      timerSec: Math.max(0, Number(parts[4]) || 30),
      seed: parts[5] || "PW1",
      hostName: decodeURIComponent(parts[6] || "Host"),
      hostScore: m ? Number(m[1]) : 0,
      hostTotal: m ? Number(m[2]) : Number(parts[3]) || 4,
      hostSec: m ? Number(m[3]) : 60
    };
  }

  function buildResultCode(me) {
    const nameEnc = encodeURIComponent((me.name || S.user.name).replace(/\s*\(You\)$/i, ""));
    return `PWR1|${S.battle.seed}|${nameEnc}|${me.score}|${me.correct}|${S.battle.qIds.length}|${me.timeSec}`;
  }

  function parseResultCode(raw) {
    const s = String(raw || "").trim();
    if (!s.startsWith("PWR1|")) return null;
    const parts = s.split("|");
    if (parts.length < 7) return null;
    return {
      seed: parts[1],
      name: decodeURIComponent(parts[2] || "Friend"),
      score: Number(parts[3]) || 0,
      correct: Number(parts[4]) || 0,
      total: Number(parts[5]) || 4,
      timeSec: Number(parts[6]) || 60
    };
  }

  /* Header & Bottom Nav */
  function renderChrome() {
    const hdr = document.getElementById("appHeader");
    const nav = document.getElementById("bottomNav");
    const main = document.getElementById("appMain");


    const isLogin = S.screen === "login";
    const isQuiz = S.screen === "quiz";
    const isSettings = S.screen === "settings";
    const isBattlePlay = S.screen === "friends" && S.battle.stage === "play";
    const showBack = isSettings || isQuiz || S.screen === "results" || S.screen === "updates" || (S.screen === "friends" && S.battle.stage !== "setup");
    const showBottomNav = !isLogin && !isQuiz && !isSettings && !isBattlePlay;

    let title = t("brand");
    let sub = `v${S.packVersion}`;
    if (isSettings) { title = S.lang === "hi" ? "स्रोत" : "Sources"; sub = `${S.sources.filter((x) => x.enabled).length} active`; }
    else if (isQuiz && S.activeQuiz) { title = S.activeQuiz.title; sub = `${S.activeQuiz.mode === "exam" ? t("examMode") : t("practiceMode")} • Q${S.activeQuiz.idx + 1}/${S.activeQuiz.qIds.length}`; }
    else if (S.screen === "results") { title = S.lang === "hi" ? "परिणाम" : "Results"; sub = S.lastResult ? S.lastResult.title : ""; }
    else if (S.screen === "bookmarks") { title = S.lang === "hi" ? "बुकमार्क" : "Bookmarks"; sub = `${S.bookmarks.length} saved`; }
    else if (S.screen === "history") { title = t("historyTitle"); sub = `${S.history.length} attempts`; }
    else if (S.screen === "profile") { title = S.lang === "hi" ? "प्रोफ़ाइल" : "Profile"; sub = S.user.email; }
    else if (S.screen === "updates") { title = "Updates & Notices"; sub = `Pack v${S.packVersion}`; }
    else if (S.screen === "friends") { title = t("friendsTitle"); sub = S.battle.transport === "code" ? "Offline Code" : S.battle.transport === "firebase" ? "Firebase Live" : "Direct P2P"; }

    hdr.innerHTML = `
      <div class="header-left">
        ${showBack
          ? `<button type="button" class="icon-btn" id="hdrBackBtn" aria-label="Back">${SVG.back}</button>`
          : `<button type="button" class="brand-btn" id="hdrBrandBtn">
              <div class="brand-logo">${SVG.cap}</div>
              <div class="brand-text">
                <p class="brand-name">${esc(title)}</p>
                <p class="brand-sub mono">${esc(sub)}</p>
              </div>
            </button>`}
        ${showBack
          ? `<div class="brand-text">
              <p class="brand-name">${esc(title)}</p>
              <p class="brand-sub">${esc(sub)}</p>
            </div>`
          : ""}
      </div>
      <div class="header-right">
        <div class="seg-group" role="group" aria-label="Font size">
          <button type="button" class="seg-btn" id="fontDecBtn">A-</button>
          <button type="button" class="seg-btn" id="fontIncBtn">A+</button>
        </div>
        <div class="seg-group" role="group" aria-label="Language">
          <button type="button" class="seg-btn ${S.lang === "en" ? "active" : ""}" id="langEnBtn">EN</button>
          <button type="button" class="seg-btn ${S.lang === "hi" ? "active" : ""}" id="langHiBtn">HI</button>
        </div>
        <button type="button" class="icon-btn" id="themeBtn" aria-label="Toggle dark mode" title="Dark / Light Mode">
          <span style="font-size:13px">${S.theme === "dark" ? "☀" : "☾"}</span>
        </button>
        ${!isLogin && !isQuiz ? `
          <button type="button" class="icon-btn" id="hdrBellBtn" aria-label="Updates & Notices" title="Updates & Notices">
            ${SVG.bell}
            ${S.updateAvailable ? '<span class="badge-dot"></span>' : ""}
          </button>
          ${!isSettings ? `<button type="button" class="icon-btn" id="hdrSettingsBtn" aria-label="Settings & Sources" title="Settings & Sources">${SVG.settings}</button>` : ""}
        ` : ""}
      </div>
    `;

    hdr.querySelector("#fontDecBtn").onclick = () => { S.fontScaleIdx = Math.max(0, S.fontScaleIdx - 1); applyThemeAndFont(); save(); };
    hdr.querySelector("#fontIncBtn").onclick = () => { S.fontScaleIdx = Math.min(FONT_SCALES.length - 1, S.fontScaleIdx + 1); applyThemeAndFont(); save(); };
    hdr.querySelector("#langEnBtn").onclick = () => { if (S.lang !== "en") { S.lang = "en"; _homeNav = []; _homeCache.key = ""; save(); render(); if (S.screen === "home" && isSessionValid()) loadCurrentHomeView(false); } };
    hdr.querySelector("#langHiBtn").onclick = () => { if (S.lang !== "hi") { S.lang = "hi"; _homeNav = []; _homeCache.key = ""; save(); render(); if (S.screen === "home" && isSessionValid()) loadCurrentHomeView(false); } };
    hdr.querySelector("#themeBtn").onclick = () => { S.theme = S.theme === "dark" ? "light" : "dark"; applyThemeAndFont(); save(); renderChrome(); };
    const backBtn = hdr.querySelector("#hdrBackBtn");
    if (backBtn) backBtn.onclick = () => {
      if (isQuiz) return openLeaveQuizModal();
      if (S.screen === "friends" && S.battle.stage !== "setup") {
        const isP2p = S.battle.transport !== "firebase" && S.battle.transport !== "code";
        if (isP2p && _p2pRole === "host" && P2P) P2P.broadcast({ type: "end" });
        endFriendlyQuiz(isP2p ? "P2P connection ended." : "Left quiz room.");
        return;
      }
      go(S.prevScreen && S.prevScreen !== S.screen && S.prevScreen !== "quiz" ? S.prevScreen : "home");
    };
    const brandBtn = hdr.querySelector("#hdrBrandBtn");
    if (brandBtn) brandBtn.onclick = () => { if (!isLogin) { S.folderPath = []; go("home"); } };
    const bellBtn = hdr.querySelector("#hdrBellBtn");
    if (bellBtn) bellBtn.onclick = () => go("updates");
    const setBtn = hdr.querySelector("#hdrSettingsBtn");
    if (setBtn) setBtn.onclick = () => go("settings");

    nav.classList.toggle("hidden", !showBottomNav);
    main.classList.toggle("no-nav", !showBottomNav);

    if (showBottomNav) {
      const items = [
        { id: "home", icon: SVG.home, label: t("home") },
        { id: "friends", icon: SVG.users, label: t("friends") },
        { id: "bookmarks", icon: SVG.star, label: t("saved") },
        { id: "history", icon: SVG.clock, label: t("history") },
        { id: "profile", icon: SVG.user, label: t("profile") }
      ];
      nav.innerHTML = items.map((it) => `
        <button type="button" class="nav-item ${S.screen === it.id ? "active" : ""}" data-nav="${it.id}">
          ${it.icon}
          <span>${esc(it.label)}</span>
        </button>
      `).join("");
      nav.querySelectorAll("[data-nav]").forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.nav === "home") S.folderPath = [];
          go(btn.dataset.nav);
        };
      });
    }
  }

  /* ===================== SCREEN 1: LOGIN (PRODUCTION AUTH GATE) ===================== */
  function openAdminContact(channel) {
    const adm = (CFG && CFG.admin) || {};
    const msg = `Hi Admin, Parikshawala access request.\nEmail: ${S.user.email || "N/A"}\nDevice ID: ${S.user.deviceId}`;
    if (channel === "wa" && adm.whatsappNumber) {
      window.open(`https://wa.me/${adm.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    } else if (channel === "tg" && adm.telegramHandle) {
      window.open(`https://t.me/${adm.telegramHandle.replace(/^@/, "")}`, "_blank", "noopener");
    } else if (channel === "mail" && adm.supportEmail) {
      window.open(`mailto:${adm.supportEmail}?subject=${encodeURIComponent("Parikshawala Device Access")}&body=${encodeURIComponent(msg)}`, "_blank", "noopener");
    } else {
      copyText(msg, "Request message copied!");
    }
  }

  function renderLogin(el) {
    const st = S.loginState;
    const fbLive = !!(FB && FB.isConfigured());
    let body = "";

    if (st === "signin") {
      const isSignup = S.authMode === "signup";
      body = `
        <div class="t-center col-sm">
          <div class="icon-box-lg">${SVG.shield}</div>
          <h1 class="t-h1 mt-1">${esc(t("loginTitle"))}</h1>
          <p class="t-xs">${esc(t("loginSub"))}</p>
        </div>

        ${!fbLive ? `
          <div class="banner banner-warn">
            <p class="t-sm t-black t-warn">Firebase Authentication Setup Required</p>
            <p class="t-xs">Login is locked until you add your Firebase Web App keys in <span class="mono">web-app/firebase-config.js</span> and set <span class="mono">enabled: true</span>.</p>
          </div>
        ` : ""}

        <div class="seg-group" style="width:100%">
          <button type="button" class="seg-btn flex-1 ${!isSignup ? "active" : ""}" id="tabSignIn">Sign In</button>
          <button type="button" class="seg-btn flex-1 ${isSignup ? "active" : ""}" id="tabSignUp">Create Account</button>
        </div>

        <div class="card-muted row-between">
          <div class="min-w-0">
            <p class="t-xs">${esc(t("deviceLabel"))}</p>
            <p class="t-sm t-black mono truncate">${esc(S.user.deviceId)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="copyDevBtn">Copy</button>
        </div>

        <form id="loginForm" class="col" novalidate>
          ${isSignup ? `
            <div class="field">
              <label for="loginName">Full Name</label>
              <input id="loginName" type="text" class="input" value="${esc(S.user.name)}" placeholder="Your name" autocomplete="name" ${!fbLive ? "disabled" : ""} />
            </div>
          ` : ""}
          <div class="field">
            <label for="loginEmail">${esc(t("emailLabel"))}</label>
            <input id="loginEmail" type="email" class="input" value="${esc(S.user.email)}" placeholder="you@example.com" autocomplete="email" required ${!fbLive ? "disabled" : ""} />
          </div>
          <div class="field">
            <div class="row-between">
              <label for="loginPass">${esc(t("passLabel"))}</label>
              ${!isSignup ? `<button type="button" class="t-xs t-pri t-bold" id="goForgotBtn" ${!fbLive ? "disabled" : ""}>${esc(t("forgot"))}</button>` : ""}
            </div>
            <div class="input-with-btn">
              <input id="loginPass" type="password" class="input" placeholder="${isSignup ? "Minimum 6 characters" : "Enter your password"}" autocomplete="${isSignup ? "new-password" : "current-password"}" required ${!fbLive ? "disabled" : ""} />
              <button type="button" class="input-inline-btn" id="togglePassBtn">Show</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg btn-full" ${!fbLive ? "disabled" : ""}>
            ${isSignup ? "Create Account & Request Access →" : esc(t("verifyEnter"))}
          </button>
        </form>

        <div class="divider">OR</div>
        <button type="button" class="btn btn-full" id="googleLoginBtn" ${!fbLive ? "disabled" : ""}>
          <span class="t-bold" style="color:#4285F4">G</span>
          ${esc(t("googleBtn"))}
        </button>
      `;
    } else if (st === "verifying") {
      body = `
        <div class="t-center col gap-3" style="padding:24px 0">
          <div class="spinner"></div>
          <h1 class="t-h1">Verifying Access...</h1>
          <p class="t-xs">Checking your account and Device ID <span class="mono t-bold">${esc(S.user.deviceId)}</span>.</p>
        </div>
      `;
    } else if (st === "pending") {
      body = `
        <div class="t-center col gap-2">
          <div class="icon-box-lg icon-box-warn">${SVG.clock}</div>
          <h1 class="t-h1">Approval Pending</h1>
          <p class="t-xs">Your account is registered and waiting for admin approval for this device.</p>
          <div class="card-muted row-between">
            <span class="t-xs mono t-bold truncate">${esc(S.user.deviceId)}</span>
            <button type="button" class="btn btn-sm" id="copyDevBtn">Copy ID</button>
          </div>
          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="shareDevBtn">Request Approval</button>
            <button type="button" class="btn btn-primary flex-1" id="recheckBtn">Check Status</button>
          </div>
          <button type="button" class="btn btn-sm" id="backSigninBtn">← Sign Out</button>
        </div>
      `;
    } else if (st === "mismatch") {
      body = `
        <div class="t-center col gap-2">
          <div class="icon-box-lg icon-box-err">${SVG.alert}</div>
          <h1 class="t-h1">Device Not Authorized</h1>
          <p class="t-xs">This account is linked to another device. Ask the admin to reset your Device ID.</p>
          <div class="banner banner-err" style="text-align:left">
            <p class="t-xs"><strong class="t-err">Registered:</strong> <span class="mono">${esc(S.registeredDeviceId || "Another device")}</span></p>
            <p class="t-xs"><strong class="t-err">This Device:</strong> <span class="mono">${esc(S.user.deviceId)}</span></p>
          </div>
          <button type="button" class="btn btn-primary btn-full" id="contactAdminBtn">Contact Admin</button>
          <button type="button" class="btn btn-sm" id="backSigninBtn">← Switch Account</button>
        </div>
      `;
    } else if (st === "disabled") {
      body = `
        <div class="t-center col gap-2">
          <div class="icon-box-lg icon-box-err">${SVG.ban}</div>
          <h1 class="t-h1">Access Disabled</h1>
          <p class="t-xs">Your account access has been paused by the administrator.</p>
          <button type="button" class="btn btn-primary btn-full" id="contactAdminBtn">Contact Support</button>
          <button type="button" class="btn btn-sm" id="backSigninBtn">← Back to Sign In</button>
        </div>
      `;
    } else if (st === "forgot") {
      body = `
        <div class="t-center col gap-2">
          <div class="icon-box-lg">${SVG.lock}</div>
          <h1 class="t-h1">Reset Password</h1>
          <p class="t-xs">Enter your registered email to receive a password reset link.</p>
          <div class="field" style="text-align:left">
            <label for="resetEmail">Email Address</label>
            <input id="resetEmail" type="email" class="input" value="${esc(S.user.email)}" placeholder="you@example.com" />
          </div>
          <button type="button" class="btn btn-primary btn-full" id="sendResetBtn" ${!fbLive ? "disabled" : ""}>Send Reset Link</button>
          <button type="button" class="btn btn-sm" id="backSigninBtn">← Back to Sign In</button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="screen" style="justify-content:center;padding-top:16px">
        <div class="card-lg col gap-3">${body}</div>
        <p class="powered-note">Secured by Firebase Authentication</p>
      </div>
    `;

    const tabIn = el.querySelector("#tabSignIn");
    const tabUp = el.querySelector("#tabSignUp");
    if (tabIn) tabIn.onclick = () => { S.authMode = "signin"; render(); };
    if (tabUp) tabUp.onclick = () => { S.authMode = "signup"; render(); };
    const cp = el.querySelector("#copyDevBtn");
    if (cp) cp.onclick = () => copyText(S.user.deviceId, "Device ID copied!");
    const gf = el.querySelector("#goForgotBtn");
    if (gf) gf.onclick = () => { S.loginState = "forgot"; render(); };
    const bs = el.querySelector("#backSigninBtn");
    if (bs) bs.onclick = async () => {
      if (FB) await FB.signOut();
      S.isAuthed = false;
      S.user.uid = "";
      S.loginState = "signin";
      save();
      render();
    };
    const tp = el.querySelector("#togglePassBtn");
    if (tp) tp.onclick = () => {
      const inp = el.querySelector("#loginPass");
      inp.type = inp.type === "password" ? "text" : "password";
      tp.textContent = inp.type === "password" ? "Show" : "Hide";
    };

    const verifyAndEnter = async (userObj) => {
      S.user.uid = userObj.uid || "";
      S.user.email = userObj.email || S.user.email;
      if (userObj.displayName) S.user.name = userObj.displayName;
      S.user.deviceId = FB.getNativeDeviceId(S.user.deviceId);
      const check = await FB.verifyAuthorizedDevice(S.user, S.user.deviceId);
      if (check.status === "approved") {
        S.isAuthed = true;
        S.registeredDeviceId = "";
        S.loginState = "signin";
        save();
        go("home");
        refreshRemoteSources(true);
      } else {
        S.isAuthed = false;
        S.registeredDeviceId = check.registeredDeviceId || "";
        S.loginState = check.status;
        save();
        render();
      }
    };

    const doAuth = async (isGoogle) => {
      if (!fbLive) {
        toast("Add Firebase keys in firebase-config.js first.");
        return;
      }
      const em = el.querySelector("#loginEmail");
      const pw = el.querySelector("#loginPass");
      const nm = el.querySelector("#loginName");
      const email = (em && em.value.trim()) || "";
      const password = (pw && pw.value) || "";
      if (!isGoogle && (!email || !password)) {
        toast("Please enter your email and password.");
        return;
      }
      if (!isGoogle && S.authMode === "signup" && password.length < 6) {
        toast("Password must be at least 6 characters.");
        return;
      }
      S.user.email = email || S.user.email;
      if (nm && nm.value.trim()) S.user.name = nm.value.trim();
      S.loginState = "verifying";
      render();
      try {
        const res = isGoogle
          ? await FB.signInWithGoogle()
          : (S.authMode === "signup"
            ? await FB.signUpWithEmail(email, password)
            : await FB.signInWithEmail(email, password));
        if (res && res.mode === "redirect") return;
        await verifyAndEnter(res.user);
      } catch (err) {
        S.isAuthed = false;
        S.loginState = "signin";
        render();
        toast((err && err.message) || "Authentication failed.");
      }
    };

    const lf = el.querySelector("#loginForm");
    if (lf) lf.onsubmit = (e) => { e.preventDefault(); doAuth(false); };
    const gb = el.querySelector("#googleLoginBtn");
    if (gb) gb.onclick = () => doAuth(true);

    const rc = el.querySelector("#recheckBtn");
    if (rc) rc.onclick = async () => {
      const cur = FB && FB.getCurrentUser();
      if (!cur) { S.loginState = "signin"; render(); return; }
      S.loginState = "verifying"; render();
      try {
        await verifyAndEnter(cur);
      } catch (err) {
        S.loginState = "pending"; render();
        toast((err && err.message) || "Could not verify status.");
      }
    };
    const sd = el.querySelector("#shareDevBtn");
    if (sd) sd.onclick = () => openAdminContact("wa");
    const ca = el.querySelector("#contactAdminBtn");
    if (ca) ca.onclick = () => openAdminContact("wa");
    const sr = el.querySelector("#sendResetBtn");
    if (sr) sr.onclick = async () => {
      const rem = el.querySelector("#resetEmail");
      const targetEmail = (rem && rem.value.trim()) || "";
      if (!targetEmail) { toast("Enter your email address."); return; }
      try {
        await FB.sendPasswordReset(targetEmail);
        toast("Password reset email sent!");
        S.loginState = "signin";
        render();
      } catch (err) {
        toast((err && err.message) || "Could not send reset email.");
      }
    };
  }

  let _adminPanel = {
    open: false,
    tab: "global", // "global" | "users"
    loaded: false,
    loading: false,
    globalDraft: [],
    users: [],
    selUid: "",
    userDraft: [],
    statusMsg: ""
  };

  function padGlobalSlots(list) {
    const out = (Array.isArray(list) ? list : []).map((s, i) => ({
      id: s.id || `default_${i + 1}`,
      name: s.name || `Default Source ${i + 1}`,
      url: s.url || "",
      type: s.type || "api",
      lang: s.lang || "both",
      enabled: !!s.enabled && !!s.url
    }));
    for (let i = out.length; i < 4; i++) {
      out.push({ id: `default_${i + 1}`, name: `Default Source ${i + 1}`, url: "", type: "api", lang: "both", enabled: false });
    }
    return out;
  }

  function renderAdminRemoteApiCard(mount) {
    const ap = _adminPanel;
    const renderDraftRows = (list, scope) => list.map((item, idx) => `
      <div class="card-muted col gap-2" data-adm-row="${scope}:${idx}">
        <div class="row-between">
          <span class="t-xs t-bold">${scope === "global" ? `Default Slot #${idx + 1}` : `User URL #${idx + 1}`}</span>
          <div class="row gap-1">
            <label class="row gap-1 t-xs" style="cursor:pointer">
              <input type="checkbox" data-adm-en="${scope}:${idx}" ${item.enabled ? "checked" : ""} />
              <span>On</span>
            </label>
            <button type="button" class="btn btn-sm btn-danger" style="padding:2px 7px;font-size:11px" data-adm-del="${scope}:${idx}">×</button>
          </div>
        </div>
        <div class="grid-2">
          <input class="input" data-adm-name="${scope}:${idx}" value="${esc(item.name)}" placeholder="Display Name" />
          <div class="row gap-1">
            <select class="select flex-1" data-adm-type="${scope}:${idx}">
              <option value="api" ${item.type === "api" ? "selected" : ""}>API</option>
              <option value="csv" ${item.type === "csv" ? "selected" : ""}>CSV</option>
              <option value="drive" ${item.type === "drive" ? "selected" : ""}>Drive</option>
              <option value="link" ${item.type === "link" ? "selected" : ""}>Link</option>
            </select>
            <select class="select flex-1" data-adm-lang="${scope}:${idx}">
              <option value="both" ${item.lang === "both" ? "selected" : ""}>EN+HI</option>
              <option value="en" ${item.lang === "en" ? "selected" : ""}>EN</option>
              <option value="hi" ${item.lang === "hi" ? "selected" : ""}>HI</option>
            </select>
          </div>
        </div>
        <input class="input mono" data-adm-url="${scope}:${idx}" value="${esc(item.url)}" placeholder="https://your-api.example.com/api/get-data" />
      </div>
    `).join("");

    const selUser = ap.users.find((u) => u.uid === ap.selUid) || null;

    mount.innerHTML = `
      <div class="card col" style="border-color:var(--pri)">
        <div class="row-between">
          <div>
            <h2 class="t-h2">Admin: Remote API Manager</h2>
            <p class="t-xs">Update default &amp; per-user URLs anytime — zero code changes.</p>
          </div>
          <button type="button" class="btn btn-sm ${ap.open ? "btn-soft" : "btn-primary"}" id="admToggleBtn">${ap.open ? "Hide" : "Manage"}</button>
        </div>

        ${ap.open ? `
          <div class="seg-group" style="width:100%">
            <button type="button" class="seg-btn flex-1 ${ap.tab === "global" ? "active" : ""}" id="admTabGlobal">Default URLs (All)</button>
            <button type="button" class="seg-btn flex-1 ${ap.tab === "users" ? "active" : ""}" id="admTabUsers">Per-User URLs</button>
          </div>

          ${ap.loading ? `<div class="card-muted t-center t-xs"><div class="spinner" style="margin:0 auto 6px"></div>Loading database...</div>` : ""}

          ${!ap.loading && ap.tab === "global" ? `
            <div class="col gap-2">
              <p class="t-xs">Stored in <span class="mono">app_config/sources</span>. Enabled slots appear automatically for every approved user.</p>
              ${renderDraftRows(ap.globalDraft, "global")}
              <div class="row gap-2">
                <button type="button" class="btn btn-sm flex-1" id="admAddGlobalBtn">+ Add Slot</button>
                <button type="button" class="btn btn-sm" id="admReloadBtn">↻ Reload</button>
              </div>
              <button type="button" class="btn btn-primary btn-full" id="admSaveGlobalBtn">Save Default URLs to Database</button>
            </div>
          ` : ""}

          ${!ap.loading && ap.tab === "users" ? `
            <div class="col gap-2">
              <p class="t-xs">Stored in <span class="mono">authorized_users/{uid}.customSources</span>. Assign 1 or multiple custom APIs/URLs per user.</p>
              <div class="field">
                <label class="label">Select User (${ap.users.length})</label>
                <div class="row gap-2">
                  <select class="select flex-1" id="admUserSel">
                    <option value="">— Choose a user —</option>
                    ${ap.users.map((u) => `<option value="${esc(u.uid)}" ${u.uid === ap.selUid ? "selected" : ""}>${esc(u.email || u.displayName || u.uid)} (${u.approved ? "Approved" : "Pending"} • ${u.customSources.length} URL${u.customSources.length === 1 ? "" : "s"})</option>`).join("")}
                  </select>
                  <button type="button" class="btn btn-sm" id="admReloadBtn">↻</button>
                </div>
              </div>
              ${selUser ? `
                ${ap.userDraft.length ? renderDraftRows(ap.userDraft, "user") : `<div class="card-muted t-center t-xs">No custom URLs assigned to ${esc(selUser.email || selUser.displayName)} yet.</div>`}
                <button type="button" class="btn btn-sm btn-full" id="admAddUserUrlBtn">+ Add URL for ${esc(selUser.displayName || selUser.email || "User")}</button>
                <button type="button" class="btn btn-primary btn-full" id="admSaveUserBtn">Save User APIs to Database</button>
              ` : ""}
            </div>
          ` : ""}

          ${ap.statusMsg ? `<p class="t-xs t-ok">${esc(ap.statusMsg)}</p>` : ""}
        ` : ""}
      </div>
    `;

    const loadAdminData = async () => {
      if (!FB || !FB.isConfigured()) { toast("Firebase is not configured."); return; }
      ap.loading = true;
      ap.statusMsg = "";
      renderAdminRemoteApiCard(mount);
      try {
        const [rem, users] = await Promise.all([
          FB.fetchRemoteSources(S.user.uid),
          FB.listAuthorizedUsers()
        ]);
        ap.globalDraft = padGlobalSlots(rem.globalSources);
        ap.users = users;
        ap.loaded = true;
        if (ap.selUid) {
          const found = users.find((u) => u.uid === ap.selUid);
          ap.userDraft = found ? found.customSources.map((s) => Object.assign({}, s)) : [];
        } else if (users.length) {
          ap.selUid = users[0].uid;
          ap.userDraft = users[0].customSources.map((s) => Object.assign({}, s));
        }
      } catch (err) {
        ap.statusMsg = `Load error: ${(err && err.message) || err}`;
      }
      ap.loading = false;
      renderAdminRemoteApiCard(mount);
    };

    const tog = mount.querySelector("#admToggleBtn");
    if (tog) tog.onclick = () => {
      ap.open = !ap.open;
      if (ap.open && !ap.loaded) loadAdminData();
      else renderAdminRemoteApiCard(mount);
    };
    const tg = mount.querySelector("#admTabGlobal");
    if (tg) tg.onclick = () => { ap.tab = "global"; ap.statusMsg = ""; renderAdminRemoteApiCard(mount); };
    const tu = mount.querySelector("#admTabUsers");
    if (tu) tu.onclick = () => { ap.tab = "users"; ap.statusMsg = ""; renderAdminRemoteApiCard(mount); };
    const rel = mount.querySelector("#admReloadBtn");
    if (rel) rel.onclick = () => loadAdminData();

    const syncField = (selector, prop, isCheck) => {
      mount.querySelectorAll(selector).forEach((inp) => {
        const handler = () => {
          const [scope, idxStr] = inp.dataset[prop === "enabled" ? "admEn" : prop === "name" ? "admName" : prop === "type" ? "admType" : prop === "lang" ? "admLang" : "admUrl"].split(":");
          const arr = scope === "global" ? ap.globalDraft : ap.userDraft;
          const item = arr[Number(idxStr)];
          if (!item) return;
          item[prop] = isCheck ? inp.checked : inp.value;
        };
        inp[isCheck || inp.tagName === "SELECT" ? "onchange" : "oninput"] = handler;
      });
    };
    syncField("[data-adm-en]", "enabled", true);
    syncField("[data-adm-name]", "name", false);
    syncField("[data-adm-type]", "type", false);
    syncField("[data-adm-lang]", "lang", false);
    syncField("[data-adm-url]", "url", false);

    mount.querySelectorAll("[data-adm-del]").forEach((btn) => {
      btn.onclick = () => {
        const [scope, idxStr] = btn.dataset.admDel.split(":");
        const arr = scope === "global" ? ap.globalDraft : ap.userDraft;
        arr.splice(Number(idxStr), 1);
        renderAdminRemoteApiCard(mount);
      };
    });

    const addG = mount.querySelector("#admAddGlobalBtn");
    if (addG) addG.onclick = () => {
      ap.globalDraft.push({ id: `default_${Date.now().toString(36)}`, name: `Default Source ${ap.globalDraft.length + 1}`, url: "", type: "api", lang: "both", enabled: true });
      renderAdminRemoteApiCard(mount);
    };

    const saveG = mount.querySelector("#admSaveGlobalBtn");
    if (saveG) saveG.onclick = async () => {
      saveG.disabled = true;
      saveG.textContent = "Saving...";
      try {
        const saved = await FB.saveGlobalSources(ap.globalDraft);
        ap.globalDraft = padGlobalSlots(saved);
        ap.statusMsg = "Saved default URLs to Firestore!";
        toast("Default URLs updated for all users!");
        await refreshRemoteSources(true);
        if (S.screen === "settings") render();
      } catch (err) {
        ap.statusMsg = `Save failed: ${(err && err.message) || err}`;
        saveG.disabled = false;
        saveG.textContent = "Save Default URLs to Database";
      }
    };

    const uSel = mount.querySelector("#admUserSel");
    if (uSel) uSel.onchange = () => {
      ap.selUid = uSel.value;
      const found = ap.users.find((u) => u.uid === ap.selUid);
      ap.userDraft = found ? found.customSources.map((s) => Object.assign({}, s)) : [];
      ap.statusMsg = "";
      renderAdminRemoteApiCard(mount);
    };

    const addU = mount.querySelector("#admAddUserUrlBtn");
    if (addU) addU.onclick = () => {
      ap.userDraft.push({ id: `u_${Date.now().toString(36)}`, name: `Personal Source ${ap.userDraft.length + 1}`, url: "", type: "api", lang: "both", enabled: true });
      renderAdminRemoteApiCard(mount);
    };

    const saveU = mount.querySelector("#admSaveUserBtn");
    if (saveU) saveU.onclick = async () => {
      if (!ap.selUid) return;
      saveU.disabled = true;
      saveU.textContent = "Saving...";
      try {
        const saved = await FB.saveUserCustomSources(ap.selUid, ap.userDraft);
        const found = ap.users.find((u) => u.uid === ap.selUid);
        if (found) found.customSources = saved.map((s) => Object.assign({ origin: "user" }, s));
        ap.userDraft = saved.map((s) => Object.assign({}, s));
        ap.statusMsg = "Saved user-specific URLs to Firestore!";
        toast("User-specific URLs updated!");
        if (ap.selUid === S.user.uid) await refreshRemoteSources(true);
        renderAdminRemoteApiCard(mount);
      } catch (err) {
        ap.statusMsg = `Save failed: ${(err && err.message) || err}`;
        saveU.disabled = false;
        saveU.textContent = "Save User APIs to Database";
      }
    };
  }

  /* ===================== SCREEN 2: SETTINGS & SOURCES ===================== */
  function renderSettings(el) {
    const activeCount = S.sources.filter((x) => x.enabled).length;
    const activeApiSrc = getActiveApiSource();
    const activeApiUrl = activeApiSrc ? activeApiSrc.url : "";
    const enabledApiCount = getEnabledApiSources().length;
    const isAdmin = !!(FB && typeof FB.isAdminUser === "function" && FB.isAdminUser(S.user));
    const localPrimaryApi = (S.sources || []).find((s) => s.type === "api" && s.role === "primary" && !s.origin);

    el.innerHTML = `
      <div class="screen">
        <!-- Opt-in Question API URL -->
        <div class="card col">
          <div class="row-between">
            <h2 class="t-h2">API URL (Optional)</h2>
            <span class="badge ${activeApiUrl ? "badge-ok" : ""}">${activeApiUrl ? (enabledApiCount > 1 ? `${enabledApiCount} Active` : "Active") : "Not Set"}</span>
          </div>
          <p class="t-xs">Default &amp; personal APIs sync automatically from the database. You can also add a custom API URL below.</p>
          <div class="field">
            <input id="quickApiUrlInp" class="input mono" value="${esc(localPrimaryApi ? localPrimaryApi.url : "")}" placeholder="https://your-api.example.com/api/get-data" />
          </div>
          <div class="row gap-2">
            <button type="button" class="btn btn-primary btn-sm flex-1" id="saveQuickApiBtn">Save Custom API</button>
            ${localPrimaryApi ? `<button type="button" class="btn btn-danger btn-sm" id="clearQuickApiBtn">Remove</button>` : ""}
          </div>
          <div id="quickApiProgWrap" class="hidden"></div>
        </div>

        <div class="card col">
          <div class="row-between">
            <div class="col-sm">
              <h2 class="t-h2">Question Sources</h2>
              <p class="t-xs">${activeCount} of ${S.sources.length} active • ${_qMap.size} MCQs cached</p>
            </div>
            <div class="row gap-1">
              ${FB && FB.isConfigured() ? `<button type="button" class="btn btn-sm" id="refreshRemoteSrcBtn">↻ DB</button>` : ""}
              <button type="button" class="btn btn-primary btn-sm" id="addSourceBtn">${esc(t("addSource"))}</button>
            </div>
          </div>
          <div id="srcTestProgWrap" class="hidden"></div>
        </div>

        <div class="col">
          ${S.sources.map((src) => {
            const isRemote = src.origin === "global" || src.origin === "user";
            const isActiveApi = !!(activeApiSrc && activeApiSrc.id === src.id);
            return `
            <div class="card col">
              <div class="row-start">
                <div class="min-w-0 flex-1">
                  <div class="row-wrap">
                    <span class="t-h3">${esc(src.name)}</span>
                    <span class="badge ${src.type === "drive" ? "badge-pri" : (src.type === "csv" || src.type === "excel" || src.type === "tsv") ? "badge-ok" : "badge-warn"}">${esc(src.type.toUpperCase())}</span>
                    ${src.origin === "user" ? `<span class="badge badge-ok">For You</span>` : src.origin === "global" ? `<span class="badge badge-pri">Default</span>` : ""}
                    ${isActiveApi ? `<span class="badge badge-ok">Active</span>` : `<span class="badge ${src.status === "synced" ? "badge-ok" : "badge-warn"}">${src.status === "synced" ? "Synced" : "Pending"}</span>`}
                  </div>
                  <p class="t-xs mono truncate mt-1">${esc(src.url)}</p>
                  <p class="t-xs mt-1">${esc(src.lastSync)} • ${esc(src.itemsLabel)} • Lang: ${esc(String(src.lang || "both").toUpperCase())}</p>
                </div>
                <label class="switch" title="Enable source">
                  <input type="checkbox" data-toggle-src="${esc(src.id)}" ${src.enabled ? "checked" : ""} />
                  <span class="switch-track"></span>
                </label>
              </div>
              <div class="row gap-2">
                ${src.type === "api" && src.enabled && !isActiveApi ? `<button type="button" class="btn btn-primary btn-sm flex-1" data-use-src="${esc(src.id)}">Set Active</button>` : ""}
                <button type="button" class="btn btn-sm flex-1" data-test-src="${esc(src.id)}">Test Link</button>
                ${!isRemote ? `<button type="button" class="btn btn-sm flex-1" data-edit-src="${esc(src.id)}">Edit</button>` : ""}
                ${!isRemote ? `<button type="button" class="btn btn-sm btn-danger" data-del-src="${esc(src.id)}">Delete</button>` : ""}
              </div>
            </div>`;
          }).join("") || `<div class="card t-center t-xs">No sources added yet. Import an Excel/CSV file below or add an API URL above.</div>`}
        </div>

        ${isAdmin ? `<div id="adminRemoteApiMount"></div>` : ""}

        <!-- Real Local Excel & CSV Import -->
        <div class="card col">
          <div>
            <div class="row-between">
              <h2 class="t-h2">Import Excel / CSV File</h2>
              <span class="badge badge-ok">Offline</span>
            </div>
            <p class="t-xs mt-1">Supports <strong>.xlsx</strong>, <strong>.xlsm</strong>, <strong>.csv</strong>, <strong>.tsv</strong>, and Excel XML/HTML <strong>.xls</strong> — multi-sheet &amp; Hindi Unicode supported. Cleans <span class="mono">#VALUE!</span> errors automatically.</p>
          </div>
          <div class="row-wrap">
            <label class="btn btn-primary btn-sm" id="uploadExcelLbl" style="cursor:pointer">
              Upload Excel / CSV
              <input type="file" id="questionFileInput" accept=".xlsx,.xlsm,.xls,.csv,.tsv,.xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" class="hidden" />
            </label>
            <button type="button" class="btn btn-sm" id="loadRepoCsvBtn">Load Repo questions.csv</button>
            ${S.questions.some((q) => q.folderId === "imported") ? `<button type="button" class="btn btn-danger btn-sm" id="clearImportedBtn">Clear Imported</button>` : ""}
          </div>
          <div id="impFileProgWrap" class="hidden"></div>
          <div class="card-muted t-xs">
            <strong>Multi-subject Excel:</strong> Each sheet (e.g. <em>Physics, Chemistry, Biology, Environment</em>) appears directly on Home, with <span class="mono">topic</span> as chapters.<br />
            <span><strong>Bilingual sheets:</strong> Supports both side-by-side <span class="mono">Question … Question</span> (EN + HI) and <span class="mono">Question_HI, OptionA_HI–E_HI, Explanation_HI</span>. Displays English with Hindi right below.</span>
          </div>
        </div>

        <div class="card col">
          <h2 class="t-h2">Sync &amp; Offline Storage</h2>
          <div class="grid-3">
            <div class="stat-box">
              <div class="stat-val t-pri">${_homeCache.cachedSet ? _homeCache.cachedSet.size : 0}</div>
              <div class="stat-label">Cached Chapters</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${_qMap.size}</div>
              <div class="stat-label">Loaded MCQs</div>
            </div>
            <div class="stat-box">
              <div class="stat-val t-ok">v${esc(S.packVersion)}</div>
              <div class="stat-label">UI Version</div>
            </div>
          </div>
          <div class="grid-2">
            <button type="button" class="btn btn-primary" id="syncAllBtn">↻ Sync UI &amp; Data</button>
            <button type="button" class="btn" id="testAllBtn">Force Refresh UI</button>
          </div>
          <div id="syncProgWrap" class="hidden"></div>
          <button type="button" class="btn btn-danger btn-sm" id="clearCacheBtn">Clear Offline Cache</button>
        </div>
      </div>
    `;

    el.querySelector("#saveQuickApiBtn").onclick = async () => {
      const inp = el.querySelector("#quickApiUrlInp");
      const saveBtn = el.querySelector("#saveQuickApiBtn");
      const clearBtn = el.querySelector("#clearQuickApiBtn");
      const progBox = el.querySelector("#quickApiProgWrap");
      const url = inp.value.trim();

      if (!url) {
        S.sources = S.sources.filter((s) => !(s.type === "api" && s.role === "primary" && !s.origin));
        syncApiConfig();
        _homeCache.key = "";
        _homeNav = [];
        save(); render(); toast("API URL cleared — only local/imported subjects will show.");
        return;
      }
      if (!/^https?:\/\//i.test(url)) {
        setProgressBar(progBox, 100, "Invalid URL — must start with http:// or https://", { state: "err" });
        toast("Please enter a valid http(s):// API URL.");
        return;
      }

      saveBtn.disabled = true;
      inp.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      saveBtn.textContent = "Connecting...";
      setProgressBar(progBox, 20, "Validating API URL...");
      await yieldFrame();

      let reachable = false;
      let statusMsg = "Saved URL (could not verify right now)";
      let apiVer = "";
      try {
        setProgressBar(progBox, 45, "Checking API connection...", { indeterminate: true });
        const sep = url.includes("?") ? "&" : "?";
        const r = await fetchWithTimeout(`${url}${sep}action=getversion`, { cache: "no-store" }, 10000);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = await r.json().catch(() => ({}));
        apiVer = data && data.version ? String(data.version) : "";
        reachable = true;
        statusMsg = apiVer ? `Connected (API v${apiVer})` : "API connected successfully";
        setProgressBar(progBox, 80, statusMsg);
      } catch (err) {
        const reason = err && err.name === "AbortError" ? "timed out" : (err && err.message) || "network error";
        statusMsg = `Saved URL — check failed (${reason})`;
        setProgressBar(progBox, 80, statusMsg, { state: "warn" });
      }

      await yieldFrame();
      let apiSrc = S.sources.find((s) => s.type === "api" && s.role === "primary" && !s.origin);
      if (apiSrc) {
        apiSrc.url = url;
        apiSrc.enabled = true;
        apiSrc.userConfigured = true;
        apiSrc.status = reachable ? "synced" : "pending";
        apiSrc.lastSync = reachable ? "Connected just now" : "Saved just now";
        if (apiVer) apiSrc.itemsLabel = `v${apiVer} • EN + HI`;
      } else {
        S.sources.unshift({
          id: "api_user_" + Date.now(),
          name: "Custom MCQ API",
          type: "api",
          url,
          hasKey: false,
          lang: "both",
          role: "primary",
          enabled: true,
          userConfigured: true,
          status: reachable ? "synced" : "pending",
          lastSync: reachable ? "Connected just now" : "Saved just now",
          itemsLabel: apiVer ? `v${apiVer} • EN + HI` : "EN + HI"
        });
      }
      syncApiConfig();
      _homeCache.key = "";
      _homeNav = [];
      save();
      setProgressBar(progBox, 100, statusMsg, { state: reachable ? "ok" : "warn" });
      toast(reachable ? `API connected${apiVer ? ` (v${apiVer})` : ""}!` : "API URL saved (verification failed)");
      setTimeout(() => { if (S.screen === "settings") render(); }, 650);
    };
    const clearQuickApi = el.querySelector("#clearQuickApiBtn");
    if (clearQuickApi) clearQuickApi.onclick = () => {
      S.sources = S.sources.filter((s) => !(s.type === "api" && s.role === "primary" && !s.origin));
      syncApiConfig();
      _homeCache = { key: "", loading: false, error: "", folders: [], files: [], chapters: [], cachedSet: _homeCache.cachedSet, fromCache: false, apiVersion: "" };
      _homeNav = [];
      save(); render(); toast("Custom API URL removed");
    };

    const refDbBtn = el.querySelector("#refreshRemoteSrcBtn");
    if (refDbBtn) refDbBtn.onclick = async () => {
      refDbBtn.disabled = true;
      refDbBtn.textContent = "Syncing...";
      const ok = await refreshRemoteSources(false);
      if (!ok) {
        toast("Could not reach database right now.");
        refDbBtn.disabled = false;
        refDbBtn.textContent = "↻ DB";
      }
    };

    el.querySelectorAll("[data-use-src]").forEach((b) => {
      b.onclick = () => {
        S.activeApiId = b.dataset.useSrc;
        syncApiConfig();
        _homeCache.key = "";
        _homeNav = [];
        save(); render();
        const active = getActiveApiSource();
        toast(active ? `Switched active API to ${active.name}` : "Active API updated");
      };
    });

    el.querySelector("#addSourceBtn").onclick = () => openSourceModal(null);
    el.querySelectorAll("[data-toggle-src]").forEach((cb) => {
      cb.onchange = () => {
        const s = S.sources.find((x) => x.id === cb.dataset.toggleSrc);
        if (s) {
          s.enabled = cb.checked;
          if (s.origin) s.userPaused = !s.enabled;
          if (s.type === "api") { syncApiConfig(); _homeCache.key = ""; _homeNav = []; }
          save(); render(); renderChrome(); toast(`${s.name}: ${s.enabled ? "Enabled" : "Paused"}`);
        }
      };
    });

    if (isAdmin) {
      const mount = el.querySelector("#adminRemoteApiMount");
      if (mount) renderAdminRemoteApiCard(mount);
    }
    el.querySelectorAll("[data-test-src]").forEach((b) => {
      b.onclick = async () => {
        const s = S.sources.find((x) => x.id === b.dataset.testSrc);
        if (!s) return;
        const progBox = el.querySelector("#srcTestProgWrap");
        if (s.type === "api" && /^https?:\/\//i.test(s.url)) {
          b.disabled = true;
          b.textContent = "Testing...";
          setProgressBar(progBox, 40, `Testing ${s.name}...`, { indeterminate: true });
          try {
            const sep = s.url.includes("?") ? "&" : "?";
            const r = await fetchWithTimeout(`${s.url}${sep}action=getversion`, { cache: "no-store" }, 10000);
            if (!r.ok) throw new Error("HTTP " + r.status);
            s.status = "synced"; s.lastSync = "Reachable just now"; save();
            setProgressBar(progBox, 100, `Reachable: ${s.name}`, { state: "ok" });
            toast(`API reachable: ${s.name}`);
            setTimeout(() => { if (S.screen === "settings") render(); }, 550);
          } catch (err) {
            const msg = err && err.name === "AbortError" ? "request timed out" : ((err && err.message) || "network error");
            setProgressBar(progBox, 100, `Failed: ${msg}`, { state: "err" });
            b.disabled = false;
            b.textContent = "Test Link";
            toast(`API check failed: ${msg}`);
          }
        } else if (s.type === "drive") {
          toast("Make sure Drive link is set to 'Anyone with link'.");
        } else {
          s.status = "synced"; s.lastSync = "Checked just now"; save(); render(); toast(`Ready: ${s.name}`);
        }
      };
    });
    el.querySelectorAll("[data-edit-src]").forEach((b) => {
      b.onclick = () => openSourceModal(S.sources.find((x) => x.id === b.dataset.editSrc));
    });
    el.querySelectorAll("[data-del-src]").forEach((b) => {
      b.onclick = () => {
        S.sources = S.sources.filter((x) => x.id !== b.dataset.delSrc);
        syncApiConfig(); _homeCache.key = ""; _homeNav = [];
        save(); render(); toast("Source removed");
      };
    });

    const runSettingsSync = async (forceReloadUi) => {
      const sBtn = el.querySelector("#syncAllBtn");
      const fBtn = el.querySelector("#testAllBtn");
      const progBox = el.querySelector("#syncProgWrap");
      if (sBtn) sBtn.disabled = true;
      if (fBtn) fBtn.disabled = true;
      setProgressBar(progBox, 35, forceReloadUi ? "Refreshing latest UI..." : "Checking latest UI & data...", { indeterminate: true });
      try {
        const res = await syncLatestUiAndData({ refreshData: true, forceReloadUi });
        if (res && res.updated) {
          setProgressBar(progBox, 100, `Updating to v${res.version}...`, { state: "ok" });
        } else if (res && res.native) {
          setProgressBar(progBox, 100, "Update check started in app", { state: "ok" });
        } else {
          setProgressBar(progBox, 100, `Synced • Up to date (v${S.packVersion})`, { state: "ok" });
        }
      } catch (err) {
        setProgressBar(progBox, 100, (err && err.message) || "Sync failed", { state: "err" });
      } finally {
        if (sBtn) sBtn.disabled = false;
        if (fBtn) fBtn.disabled = false;
      }
    };
    el.querySelector("#syncAllBtn").onclick = () => runSettingsSync(false);
    el.querySelector("#testAllBtn").onclick = () => runSettingsSync(true);

    el.querySelector("#clearCacheBtn").onclick = async () => {
      if (API) await API.clearCache();
      _homeCache = { key: "", loading: false, error: "", folders: [], files: [], chapters: [], cachedSet: new Set(), fromCache: false, apiVersion: "" };
      _homeNav = [];
      save();
      toast("Offline API cache cleared!");
      render();
    };
    el.querySelector("#questionFileInput").onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const progBox = el.querySelector("#impFileProgWrap");
      const upLbl = el.querySelector("#uploadExcelLbl");
      const repoBtn = el.querySelector("#loadRepoCsvBtn");
      const inp = el.querySelector("#questionFileInput");
      if (upLbl) { upLbl.style.pointerEvents = "none"; upLbl.style.opacity = "0.65"; }
      if (inp) inp.disabled = true;
      if (repoBtn) repoBtn.disabled = true;
      setProgressBar(progBox, 4, `Starting upload: ${file.name}...`);
      try {
        const parsed = await D.parseQuestionFile(file, (pct, msg) => {
          setProgressBar(progBox, pct, msg);
        });
        setProgressBar(progBox, 100, `Ready — opening preview for ${file.name}`, { state: "ok" });
        await yieldFrame();
        openImportPreviewModal(parsed);
        setTimeout(() => hideProgressBar(progBox), 400);
      } catch (err) {
        const msg = (err && err.message) || "Could not read file.";
        setProgressBar(progBox, 100, msg, { state: "err" });
        toast(msg);
      } finally {
        if (upLbl) { upLbl.style.pointerEvents = ""; upLbl.style.opacity = ""; }
        if (inp) inp.disabled = false;
        if (repoBtn) repoBtn.disabled = false;
      }
    };
    const clearImp = el.querySelector("#clearImportedBtn");
    if (clearImp) clearImp.onclick = () => {
      S.questions = S.questions.filter((q) => q.folderId !== "imported");
      S.importedCount = 0;
      S.sources = S.sources.filter((s) => s.role !== "imported-file");
      if (STORE) STORE.del("imported:questions");
      if (_homeNav[0] && (_homeNav[0].kind === "imported" || _homeNav[0].kind === "imp_sub")) _homeNav = [];
      save(); render(); toast("Imported Excel/CSV questions cleared");
    };
    el.querySelector("#loadRepoCsvBtn").onclick = async () => {
      const progBox = el.querySelector("#impFileProgWrap");
      const repoBtn = el.querySelector("#loadRepoCsvBtn");
      const upLbl = el.querySelector("#uploadExcelLbl");
      repoBtn.disabled = true;
      if (upLbl) { upLbl.style.pointerEvents = "none"; upLbl.style.opacity = "0.65"; }
      setProgressBar(progBox, 25, "Fetching questions.csv...", { indeterminate: true });
      try {
        const r = await fetchWithTimeout("questions.csv", { cache: "no-store" }, 12000);
        if (!r.ok) throw new Error("HTTP " + r.status);
        setProgressBar(progBox, 60, "Parsing CSV rows...");
        await yieldFrame();
        const txtCsv = await r.text();
        const res = D.rowsToQuestions(txtCsv, "questions.csv");
        setProgressBar(progBox, 100, `Parsed ${res.items.length} MCQs`, { state: "ok" });
        await yieldFrame();
        openImportPreviewModal({
          fileName: "questions.csv",
          fileType: "csv",
          sheets: [{ name: "questions", rowCount: res.items.length + res.skipped + 1, items: res.items, skipped: res.skipped, bilingualCount: res.bilingualCount || 0 }]
        });
        setTimeout(() => hideProgressBar(progBox), 400);
      } catch (_) {
        setProgressBar(progBox, 100, "Could not auto-fetch questions.csv", { state: "err" });
        toast("Could not auto-fetch questions.csv (use Upload Excel / CSV).");
      } finally {
        repoBtn.disabled = false;
        if (upLbl) { upLbl.style.pointerEvents = ""; upLbl.style.opacity = ""; }
      }
    };
  }

  function openImportPreviewModal(parsed) {
    const sheets = (parsed && parsed.sheets) || [];
    const totalValid = sheets.reduce((a, sh) => a + sh.items.length, 0);
    if (!sheets.length || totalValid === 0) {
      const totalSkip = sheets.reduce((a, sh) => a + sh.skipped, 0);
      toast(`No valid MCQ rows found in ${parsed.fileName} (${totalSkip} skipped). Check Question/Options/Answer columns.`);
      return;
    }

    const root = document.getElementById("modalRoot");
    document.body.classList.add("modal-open");
    const defaultSub = String(parsed.fileName || "").replace(/\.(xlsx|xlsm|xls|csv|tsv|xml)$/i, "");
    const typeLabel = String(parsed.fileType || "file").toUpperCase();

    root.innerHTML = `
      <div class="modal-backdrop" id="impBg">
        <div class="modal-card">
          <div class="row-between">
            <div class="min-w-0">
              <div class="row-wrap">
                <h2 class="t-h2">Preview Import</h2>
                <span class="badge badge-pri">${esc(typeLabel)}</span>
              </div>
              <p class="t-xs truncate">${esc(parsed.fileName)} • ${sheets.length} sheet${sheets.length > 1 ? "s" : ""}</p>
            </div>
            <button type="button" class="icon-btn" id="impClose">✕</button>
          </div>

          <div class="col-sm">
            <span class="t-xs t-bold">Select sheets to import:</span>
            ${sheets.map((sh, i) => `
              <label class="card-muted row-between" style="cursor:pointer">
                <div class="row min-w-0">
                  <input type="checkbox" class="imp-sheet-cb" data-sidx="${i}" ${sh.items.length ? "checked" : "disabled"} />
                  <div class="min-w-0">
                    <p class="t-sm t-bold truncate">${esc(sh.name)}</p>
                    <p class="t-xs">${sh.items.length} valid MCQs${sh.bilingualCount ? ` • ${sh.bilingualCount} EN+HI` : ""}${sh.skipped ? ` • ${sh.skipped} skipped` : ""}</p>
                  </div>
                </div>
                <span class="badge ${sh.items.length ? "badge-ok" : ""}">${sh.items.length}</span>
              </label>
            `).join("")}
          </div>

          <div class="field">
            <label for="impDefSub">Fallback Subject (if no Subject column &amp; single sheet)</label>
            <input id="impDefSub" class="input" value="${esc(defaultSub)}" placeholder="e.g. Polity & GS" />
          </div>

          <label class="row t-xs" style="cursor:pointer">
            <input type="checkbox" id="impReplaceCb" />
            <span>Replace previously imported Excel/CSV questions</span>
          </label>

          <div id="impModalProgWrap" class="hidden"></div>

          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="impCancel">Cancel</button>
            <button type="button" class="btn btn-primary flex-1" id="impConfirm">Import ${totalValid} MCQs</button>
          </div>
        </div>
      </div>
    `;

    let importing = false;
    const close = () => { if (importing) return; root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    const updateBtn = () => {
      let sum = 0;
      root.querySelectorAll(".imp-sheet-cb:checked").forEach((cb) => {
        sum += sheets[Number(cb.dataset.sidx)].items.length;
      });
      const btn = root.querySelector("#impConfirm");
      btn.textContent = `Import ${sum} MCQs`;
      btn.disabled = sum === 0;
    };

    root.querySelectorAll(".imp-sheet-cb").forEach((cb) => { cb.onchange = updateBtn; });
    root.querySelector("#impClose").onclick = close;
    root.querySelector("#impCancel").onclick = close;
    root.querySelector("#impBg").onclick = (e) => { if (e.target.id === "impBg") close(); };

    root.querySelector("#impConfirm").onclick = async () => {
      const replace = root.querySelector("#impReplaceCb").checked;
      const fallbackSub = root.querySelector("#impDefSub").value.trim();
      const progBox = root.querySelector("#impModalProgWrap");
      const impBtn = root.querySelector("#impConfirm");
      const cancelBtn = root.querySelector("#impCancel");
      const closeBtn = root.querySelector("#impClose");
      const selectedCbs = Array.from(root.querySelectorAll(".imp-sheet-cb:checked"));
      if (!selectedCbs.length) return;

      importing = true;
      impBtn.disabled = true;
      cancelBtn.disabled = true;
      closeBtn.disabled = true;
      impBtn.textContent = "Importing...";
      setProgressBar(progBox, 5, "Preparing selected sheets...");
      await yieldFrame();

      const chosen = [];
      let skipped = 0;
      selectedCbs.forEach((cb) => {
        const sh = sheets[Number(cb.dataset.sidx)];
        skipped += sh.skipped;
        sh.items.forEach((it) => {
          const copy = Object.assign({}, it);
          if (fallbackSub && (copy.subject === "General" || copy.subject === defaultSub || copy.subject === "Imported")) {
            copy.subject = fallbackSub;
          }
          chosen.push(copy);
        });
      });

      if (replace) {
        S.questions = S.questions.filter((q) => q.folderId !== "imported");
      }

      const existing = new Set(S.questions.map((q) => q.en.q.trim().toLowerCase()));
      let added = 0;
      const CHUNK = 500;
      for (let i = 0; i < chosen.length; i++) {
        const it = chosen[i];
        const key = it.en.q.trim().toLowerCase();
        if (!existing.has(key)) {
          existing.add(key);
          S.questions.push(it);
          added++;
        }
        if (i % CHUNK === CHUNK - 1 || i === chosen.length - 1) {
          const pct = 10 + Math.round(((i + 1) / Math.max(1, chosen.length)) * 65);
          setProgressBar(progBox, pct, `Adding MCQs (${i + 1}/${chosen.length})...`);
          await yieldFrame();
        }
      }

      // Record or update a source entry in Settings for visibility
      const srcType = parsed.fileType.startsWith("xls") ? "excel" : parsed.fileType;
      const existingSrc = S.sources.find((s) => s.url === parsed.fileName && s.role === "imported-file");
      if (existingSrc) {
        existingSrc.status = "synced";
        existingSrc.lastSync = "Imported just now";
        existingSrc.itemsLabel = `${chosen.length} MCQs`;
      } else if (added > 0) {
        S.sources.push({
          id: "imp_src_" + Date.now(),
          name: parsed.fileName,
          type: srcType,
          url: parsed.fileName,
          hasKey: false,
          lang: "both",
          role: "imported-file",
          enabled: true,
          userConfigured: true,
          status: "synced",
          lastSync: "Imported just now",
          itemsLabel: `${added} MCQs`
        });
      }

      setProgressBar(progBox, 85, "Saving offline to device...");
      await yieldFrame();
      indexQuestions(S.questions);
      S.importedCount = S.questions.filter((q) => q.folderId === "imported").length;
      S.hasData = true;
      await persistImportedQuestions();
      save();

      setProgressBar(progBox, 100, `Imported ${added} new MCQs!`, { state: "ok" });
      await new Promise((r) => setTimeout(r, 250));
      importing = false;
      close();
      // Land on main Home screen where every imported subject card appears directly
      _homeNav = [];
      go("home");
      toast(`Imported ${added} new MCQs${skipped ? ` (${skipped} skipped)` : ""}${added === 0 && chosen.length ? " — duplicates skipped" : ""}`);
    };
  }

  function importCsvText(csvText, label) {
    const res = D.rowsToQuestions(csvText, label);
    openImportPreviewModal({
      fileName: label || "questions.csv",
      fileType: "csv",
      sheets: [{ name: label || "CSV", rowCount: res.items.length + res.skipped + 1, items: res.items, skipped: res.skipped }]
    });
  }

  function openSourceModal(existing) {
    const root = document.getElementById("modalRoot");
    const isEdit = !!existing;
    document.body.classList.add("modal-open");
    root.innerHTML = `
      <div class="modal-backdrop" id="srcModalBg">
        <div class="modal-card">
          <div class="row-between">
            <h2 class="t-h2">${isEdit ? "Edit Source" : "Add Question Source"}</h2>
            <button type="button" class="icon-btn" id="closeSrcModal">✕</button>
          </div>
          <div class="field">
            <label for="srcName">Display Name</label>
            <input id="srcName" class="input" value="${esc(existing ? existing.name : "")}" placeholder="e.g. SSC Polity Drive Pack" />
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="srcType">Source Type</label>
              <select id="srcType" class="select">
                <option value="drive" ${existing && existing.type === "drive" ? "selected" : ""}>Google Drive</option>
                <option value="api" ${existing && existing.type === "api" ? "selected" : ""}>REST / Apps Script API</option>
                <option value="csv" ${existing && existing.type === "csv" ? "selected" : ""}>Direct CSV URL</option>
              </select>
            </div>
            <div class="field">
              <label for="srcLang">Language</label>
              <select id="srcLang" class="select">
                <option value="both" ${existing && existing.lang === "both" ? "selected" : ""}>EN + HI</option>
                <option value="en" ${existing && existing.lang === "en" ? "selected" : ""}>EN only</option>
                <option value="hi" ${existing && existing.lang === "hi" ? "selected" : ""}>HI only</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="srcUrl">Link / Folder ID</label>
            <input id="srcUrl" class="input mono" value="${esc(existing ? existing.url : "")}" placeholder="https://drive.google.com/..." />
          </div>
          <div class="field">
            <label for="srcKey">Optional API Key (kept local)</label>
            <div class="input-with-btn">
              <input id="srcKey" type="password" class="input" placeholder="AIza..." />
              <button type="button" class="input-inline-btn" id="toggleKeyBtn">Show</button>
            </div>
          </div>
          <div id="srcModalProgWrap" class="hidden"></div>
          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="cancelSrcBtn">Cancel</button>
            <button type="button" class="btn btn-primary flex-1" id="saveSrcBtn">Save Source</button>
          </div>
        </div>
      </div>
    `;
    let saving = false;
    const close = () => { if (saving) return; root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    root.querySelector("#closeSrcModal").onclick = close;
    root.querySelector("#cancelSrcBtn").onclick = close;
    root.querySelector("#srcModalBg").onclick = (e) => { if (e.target.id === "srcModalBg") close(); };
    root.querySelector("#toggleKeyBtn").onclick = () => {
      const k = root.querySelector("#srcKey");
      k.type = k.type === "password" ? "text" : "password";
      root.querySelector("#toggleKeyBtn").textContent = k.type === "password" ? "Show" : "Hide";
    };
    root.querySelector("#saveSrcBtn").onclick = async () => {
      const name = root.querySelector("#srcName").value.trim() || "New Source";
      const srcType = root.querySelector("#srcType").value;
      const srcLang = root.querySelector("#srcLang").value;
      const url = root.querySelector("#srcUrl").value.trim();
      const progBox = root.querySelector("#srcModalProgWrap");
      const saveBtn = root.querySelector("#saveSrcBtn");
      const cancelBtn = root.querySelector("#cancelSrcBtn");
      const closeBtn = root.querySelector("#closeSrcModal");

      if (!url) {
        setProgressBar(progBox, 100, "Please enter a link or Folder ID.", { state: "err" });
        toast("Please enter a link or Folder ID.");
        return;
      }

      saving = true;
      saveBtn.disabled = true;
      cancelBtn.disabled = true;
      closeBtn.disabled = true;
      saveBtn.textContent = srcType === "api" ? "Connecting..." : "Saving...";
      setProgressBar(progBox, 25, "Validating source...");
      await yieldFrame();

      let status = "pending";
      let lastSync = "Not synced yet";
      let itemsLabel = "Ready";
      let toastMsg = isEdit ? "Source updated" : "Source added";

      if (srcType === "api" && /^https?:\/\//i.test(url)) {
        try {
          setProgressBar(progBox, 50, "Checking API connection...", { indeterminate: true });
          const sep = url.includes("?") ? "&" : "?";
          const r = await fetchWithTimeout(`${url}${sep}action=getversion`, { cache: "no-store" }, 10000);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const data = await r.json().catch(() => ({}));
          status = "synced";
          lastSync = "Connected just now";
          itemsLabel = data && data.version ? `v${data.version} • Ready` : "Ready";
          setProgressBar(progBox, 100, data && data.version ? `Connected (API v${data.version})!` : "API connected!", { state: "ok" });
          toastMsg = `API connected${data && data.version ? ` (v${data.version})` : ""}!`;
        } catch (err) {
          const reason = err && err.name === "AbortError" ? "timed out" : (err && err.message) || "network error";
          status = "pending";
          lastSync = "Saved just now";
          setProgressBar(progBox, 100, `Saved (check failed: ${reason})`, { state: "warn" });
          toastMsg = "Source saved (could not verify yet)";
        }
      } else {
        setProgressBar(progBox, 100, isEdit ? "Source updated!" : "Source saved!", { state: "ok" });
      }

      if (isEdit) {
        existing.name = name;
        existing.type = srcType;
        existing.lang = srcLang;
        existing.url = url;
        existing.userConfigured = true;
        existing.status = status;
        existing.lastSync = lastSync;
        if (itemsLabel !== "Ready") existing.itemsLabel = itemsLabel;
        existing.hasKey = !!root.querySelector("#srcKey").value || existing.hasKey;
      } else {
        S.sources.push({
          id: "s_" + Date.now(),
          name,
          type: srcType,
          url,
          hasKey: !!root.querySelector("#srcKey").value,
          lang: srcLang,
          role: "merge",
          enabled: true,
          userConfigured: true,
          status,
          lastSync,
          itemsLabel
        });
      }
      syncApiConfig();
      _homeCache.key = "";
      _homeNav = [];
      save();
      await new Promise((r) => setTimeout(r, 320));
      saving = false;
      close(); render(); toast(toastMsg);
    };
  }

  /* ===================== SCREEN 3: HOME (LIVE API + INDEXEDDB + EXCEL) ===================== */
  function currentHomeKey() {
    const top = _homeNav[_homeNav.length - 1];
    if (!top) return `dir:${API ? API.rootPathForLang(S.lang) : "root"}`;
    if (top.kind === "dir") return `dir:${top.id}`;
    if (top.kind === "file") return `file:${top.id}`;
    return `imp:${top.id}`;
  }

  async function loadCurrentHomeView(forceRefresh) {
    if (!API) return;
    syncApiConfig();
    const top = _homeNav[_homeNav.length - 1];
    if (top && (top.kind === "imported" || top.kind === "imp_sub")) {
      render();
      return;
    }
    if (!API.isConfigured()) {
      _homeCache.key = "local-only";
      _homeCache.loading = false;
      _homeCache.error = "";
      _homeCache.folders = [];
      _homeCache.files = [];
      _homeCache.chapters = [];
      _homeCache.cachedSet = await API.getCachedChapterKeys().catch(() => new Set());
      if (S.screen === "home") render();
      return;
    }
    const key = currentHomeKey();
    _homeCache.key = key;
    _homeCache.loading = true;
    _homeCache.error = "";
    render();

    try {
      _homeCache.cachedSet = await API.getCachedChapterKeys();
      if (!top || top.kind === "dir") {
        const path = top ? top.id : API.rootPathForLang(S.lang);
        const res = await API.exploreFolder(path, S.lang, S.user.email, !!forceRefresh);
        if (currentHomeKey() !== key) return;
        _homeCache.folders = res.folders || [];
        _homeCache.files = res.files || [];
        _homeCache.chapters = [];
        _homeCache.fromCache = !!res.fromCache;
      } else if (top.kind === "file") {
        const res = await API.getChapters(top.id, S.lang, S.user.email, !!forceRefresh);
        if (currentHomeKey() !== key) return;
        _homeCache.chapters = res.chapters || [];
        _homeCache.folders = [];
        _homeCache.files = [];
        _homeCache.fromCache = !!res.fromCache;
      }
      _homeCache.loading = false;
      _homeCache.error = "";
    } catch (err) {
      if (currentHomeKey() !== key) return;
      _homeCache.loading = false;
      _homeCache.error = (err && err.message) || "Failed to load data from API.";
    }
    if (S.screen === "home") render();
  }

  function openSetPickerModal(title, subject, items, mode) {
    if (!items || !items.length) {
      toast("No valid questions found in this chapter.");
      return;
    }
    if (items.length <= SET_SIZE) {
      indexQuestions(items);
      startQuiz(title, subject, items.map((x) => x.id), mode);
      return;
    }
    const setCount = Math.ceil(items.length / SET_SIZE);
    const root = document.getElementById("modalRoot");
    document.body.classList.add("modal-open");
    root.innerHTML = `
      <div class="modal-backdrop" id="setBg">
        <div class="modal-card">
          <div class="row-between">
            <div class="min-w-0">
              <h2 class="t-h2 truncate">${esc(title)}</h2>
              <p class="t-xs">${items.length} MCQs • Choose a set (${mode === "exam" ? "Exam" : "Practice"})</p>
            </div>
            <button type="button" class="icon-btn" id="setClose">✕</button>
          </div>
          <div class="col-sm">
            ${Array.from({ length: setCount }, (_, i) => {
              const start = i * SET_SIZE;
              const end = Math.min(items.length, start + SET_SIZE);
              return `<button type="button" class="btn btn-full" data-set-idx="${i}">Set ${i + 1} &nbsp;•&nbsp; Q${start + 1}–${end} (${end - start} Qs)</button>`;
            }).join("")}
            <button type="button" class="btn btn-primary btn-full mt-1" id="setAllBtn">All Questions (${items.length} Qs)</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    root.querySelector("#setClose").onclick = close;
    root.querySelector("#setBg").onclick = (e) => { if (e.target.id === "setBg") close(); };
    root.querySelectorAll("[data-set-idx]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.setIdx);
        const slice = items.slice(i * SET_SIZE, (i + 1) * SET_SIZE);
        indexQuestions(slice);
        close();
        startQuiz(`${title} • Set ${i + 1}`, subject, slice.map((x) => x.id), mode);
      };
    });
    root.querySelector("#setAllBtn").onclick = () => {
      indexQuestions(items);
      close();
      startQuiz(title, subject, items.map((x) => x.id), mode);
    };
  }

  async function launchApiChapter(fileId, chapterIndex1Based, chapterName, subjectName, mode) {
    let lastPct = -1;
    toast(S.lang === "hi" ? "प्रश्न लोड हो रहे हैं..." : "Loading chapter...");
    try {
      const res = await API.getQuestions(
        fileId,
        chapterIndex1Based,
        chapterName,
        subjectName,
        S.lang,
        S.user.email,
        false,
        (loaded, total) => {
          if (!total) return;
          const pct = Math.min(100, Math.round((loaded / total) * 100));
          if (pct - lastPct >= 25 || loaded === total) {
            lastPct = pct;
            toast(S.lang === "hi" ? `लोड हो रहा है: ${loaded}/${total}` : `Downloading: ${loaded}/${total} (${pct}%)`);
          }
        }
      );
      if (!res.items.length) {
        toast(S.lang === "hi" ? "इस अध्याय में कोई मान्य प्रश्न नहीं मिला।" : "No valid questions found in this chapter.");
        return;
      }
      if (res.complete !== false) _homeCache.cachedSet.add(`qs:${fileId}:${chapterIndex1Based}`);
      indexQuestions(res.items);
      openSetPickerModal(chapterName, subjectName, res.items, mode);
    } catch (err) {
      toast((err && err.message) || "Could not load chapter questions.");
    }
  }

  function renderHome(el) {
    syncApiConfig();
    const apiReady = !!(API && API.isConfigured());
    const top = _homeNav[_homeNav.length - 1] || null;
    const isRoot = !top;
    const key = currentHomeKey();
    const isImportedView = top && (top.kind === "imported" || top.kind === "imp_sub");

    if (apiReady && !isImportedView && _homeCache.key !== key && !_homeCache.loading) {
      setTimeout(() => loadCurrentHomeView(false), 0);
    }

    const imported = S.questions.filter((q) => q.folderId === "imported");
    const q = S.homeSearch.trim().toLowerCase();
    const cachedCount = _homeCache.cachedSet ? _homeCache.cachedSet.size : 0;

    // Group imported Excel/CSV questions directly by subject for top-level Home display
    const impBySub = {};
    imported.forEach((it) => {
      const subName = it.subject || "General";
      if (!impBySub[subName]) impBySub[subName] = { items: [], chapters: new Set() };
      impBySub[subName].items.push(it);
      impBySub[subName].chapters.add(it.chapter || "General");
    });
    const impSubjects = Object.keys(impBySub).filter((name) => !q || name.toLowerCase().includes(q));

    let listHtml = "";
    if (apiReady && !isImportedView && _homeCache.loading) {
      listHtml = `
        <div class="card t-center col gap-2" style="padding:28px 16px">
          <div class="spinner"></div>
          <p class="t-xs">${S.lang === "hi" ? "लोड हो रहा है..." : "Loading from API / offline cache..."}</p>
        </div>
      `;
    } else if (apiReady && !isImportedView && _homeCache.error) {
      listHtml = `
        <div class="card t-center col gap-2" style="padding:24px 16px">
          <p class="t-h3 t-err">Could not load folder</p>
          <p class="t-xs">${esc(_homeCache.error)}</p>
          <button type="button" class="btn btn-primary btn-sm" id="retryHomeBtn">↻ Retry</button>
        </div>
      `;
    } else if (isImportedView) {
      if (top.kind === "imported") {
        listHtml = `
          <div class="${S.homeLayout === "grid" ? "grid-2 folder-grid" : "col folder-list"}">
            ${impSubjects.map((sub) => `
              <button type="button" class="folder-card" data-open-imp-sub="${esc(sub)}">
                <div class="row-between" style="width:100%">
                  <div class="icon-box">${SVG.book}</div>
                  <span class="badge badge-ok">Offline</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="t-h3 truncate">${esc(sub)}</p>
                  <p class="t-xs mt-1">${impBySub[sub].items.length} MCQs • ${impBySub[sub].chapters.size} ch</p>
                </div>
              </button>
            `).join("") || `<div class="card t-center t-xs">No imported subjects yet.</div>`}
          </div>
        `;
      } else {
        const items = imported.filter((it) => (it.subject || "General") === top.id);
        const byCh = {};
        items.forEach((it) => { (byCh[it.chapter || "General"] = byCh[it.chapter || "General"] || []).push(it); });
        const chs = Object.keys(byCh).filter((name) => !q || name.toLowerCase().includes(q));
        listHtml = `
          <div class="col">
            ${chs.map((chName) => {
              const chItems = byCh[chName];
              const chHi = chItems[0] && chItems[0].chapterHi ? chItems[0].chapterHi : "";
              return `
                <div class="card col">
                  <div class="row-start">
                    <div class="icon-box">${SVG.book}</div>
                    <div class="min-w-0 flex-1">
                      <div class="row-between">
                        <p class="t-h3 truncate">${esc(chName)}</p>
                        <span class="badge badge-ok">Offline</span>
                      </div>
                      ${chHi ? `<p class="t-xs truncate">${esc(chHi)}</p>` : ""}
                      <p class="t-xs mt-1">${chItems.length} MCQs</p>
                    </div>
                  </div>
                  <div class="row gap-2">
                    <button type="button" class="btn btn-primary btn-sm flex-1" data-imp-ch="${esc(chName)}" data-mode="practice">${esc(t("practiceMode"))} →</button>
                    <button type="button" class="btn btn-soft btn-sm flex-1" data-imp-ch="${esc(chName)}" data-mode="exam">${esc(t("examMode"))}</button>
                  </div>
                </div>
              `;
            }).join("") || `<div class="card t-center t-xs">No chapters match your search.</div>`}
          </div>
        `;
      }
    } else if (top && top.kind === "file") {
      const chaps = _homeCache.chapters.map((name, idx) => ({ name, idx1: idx + 1 }))
        .filter((c) => !q || c.name.toLowerCase().includes(q));
      listHtml = `
        <div class="col">
          ${chaps.map((ch) => {
            const isOff = _homeCache.cachedSet.has(`qs:${top.id}:${ch.idx1}`);
            return `
              <div class="card col">
                <div class="row-start">
                  <div class="icon-box">${SVG.book}</div>
                  <div class="min-w-0 flex-1">
                    <div class="row-between">
                      <p class="t-h3 truncate">${esc(ch.name)}</p>
                      <span class="badge ${isOff ? "badge-ok" : ""}">${isOff ? "Offline" : "Online"}</span>
                    </div>
                    <p class="t-xs mt-1">Chapter ${ch.idx1}${isOff ? " • Saved on device" : " • Tap to download"}</p>
                  </div>
                </div>
                <div class="row gap-2">
                  <button type="button" class="btn btn-primary btn-sm flex-1" data-api-ch="${ch.idx1}" data-ch-name="${esc(ch.name)}" data-mode="practice">${esc(t("practiceMode"))} →</button>
                  <button type="button" class="btn btn-soft btn-sm flex-1" data-api-ch="${ch.idx1}" data-ch-name="${esc(ch.name)}" data-mode="exam">${esc(t("examMode"))}</button>
                </div>
              </div>
            `;
          }).join("") || `<div class="card t-center t-xs">No chapters found.</div>`}
        </div>
      `;
    } else {
      const fList = apiReady ? _homeCache.folders.filter((f) => !q || f.name.toLowerCase().includes(q)) : [];
      const flList = apiReady ? _homeCache.files.filter((fl) => !q || fl.name.toLowerCase().includes(q)) : [];
      const showImpSubs = isRoot && impSubjects.length > 0;
      const showEmpty = isRoot && !impSubjects.length && !fList.length && !flList.length && !q;

      listHtml = `
        ${showImpSubs || fList.length ? `
          <div class="${S.homeLayout === "grid" ? "grid-2 folder-grid" : "col folder-list"}">
            ${showImpSubs ? impSubjects.map((sub) => `
              <button type="button" class="folder-card" data-open-imp-sub="${esc(sub)}">
                <div class="row-between" style="width:100%">
                  <div class="icon-box">${SVG.book}</div>
                  <span class="badge badge-ok">Offline</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="t-h3 truncate">${esc(sub)}</p>
                  <p class="t-xs mt-1">${impBySub[sub].items.length} MCQs • ${impBySub[sub].chapters.size} ch</p>
                </div>
              </button>
            `).join("") : ""}
            ${fList.map((f) => `
              <button type="button" class="folder-card" data-open-api-dir="${esc(f.id)}" data-dir-name="${esc(f.name)}">
                <div class="row-between" style="width:100%">
                  <div class="icon-box">${SVG.folder}</div>
                  <span class="badge badge-pri">Folder</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="t-h3 truncate">${esc(f.name)}</p>
                  <p class="t-xs mt-1">${S.lang === "hi" ? "अध्ययन सामग्री" : "Tap to open"}</p>
                </div>
              </button>
            `).join("")}
          </div>
        ` : ""}
        ${flList.length ? `
          <div class="col folder-list mt-1">
            ${flList.map((fl) => `
              <button type="button" class="folder-card" data-open-api-file="${esc(fl.id)}" data-file-name="${esc(fl.name)}">
                <div class="icon-box">${SVG.file}</div>
                <div class="min-w-0 flex-1">
                  <div class="row-between">
                    <p class="t-h3 truncate">${esc(fl.name)}</p>
                    <span class="badge">Subject</span>
                  </div>
                  <p class="t-xs mt-1">Tap to view chapters</p>
                </div>
              </button>
            `).join("")}
          </div>
        ` : ""}
        ${showEmpty ? `
          <div class="card-lg t-center col gap-2" style="padding:28px 18px">
            <div class="icon-box" style="margin:0 auto">${SVG.cloudOff}</div>
            <h2 class="t-h2">No subjects loaded yet</h2>
            <p class="t-xs">Import a multi-subject Excel / CSV file (English + Hindi supported) or add your own API URL in Settings.</p>
            <div class="row gap-2 mt-1" style="justify-content:center;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="emptyImportBtn">Import Excel / CSV</button>
              <button type="button" class="btn btn-sm" id="emptyApiBtn">Add API URL</button>
            </div>
          </div>
        ` : (!showImpSubs && !fList.length && !flList.length ? `<div class="card t-center t-xs">No items found.</div>` : "")}
      `;
    }

    const qz = S.activeQuiz;
    const totalLocalSub = Object.keys(impBySub).length;
    const contTitle = qz ? qz.title : (S.lang === "hi" ? "परीक्षा की तैयारी शुरू करें" : "Start Practicing");
    const contSub = qz
      ? `${qz.subject} • ${Object.keys(qz.answers).length}/${qz.qIds.length} answered`
      : totalLocalSub
        ? `${totalLocalSub} Excel subject${totalLocalSub > 1 ? "s" : ""} • ${imported.length} MCQs offline`
        : apiReady
          ? `${cachedCount} chapters cached offline • ${S.lang === "hi" ? "हिंदी स्रोत" : "English source"}`
          : "Import Excel/CSV or set API URL in Settings";
    const contPct = qz ? Math.round((Object.keys(qz.answers).length / Math.max(1, qz.qIds.length)) * 100) : 0;

    const enabledApis = getEnabledApiSources();
    const activeApi = getActiveApiSource();

    el.innerHTML = `
      <div class="screen">
        ${isRoot ? `
          <div class="hero-card">
            <div class="row-start">
              <div class="min-w-0">
                <p class="hero-kicker">${qz ? esc(t("continueLabel")) : esc(S.user.name || t("brand"))}</p>
                <p class="hero-title">${esc(contTitle)}</p>
                <p class="hero-sub">${esc(contSub)}</p>
              </div>
              ${qz ? `<span class="hero-pct">${contPct}%</span>` : ""}
            </div>
            ${qz ? `<div class="hero-bar"><div style="width:${contPct}%"></div></div>` : ""}
            <div class="row-between">
              <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.16);border-color:rgba(255,255,255,0.28);color:#fff" id="homeFriendsBtn">Friendly Quiz</button>
              ${qz ? `<button type="button" class="hero-btn" id="homeResumeBtn">${esc(t("resumeBtn"))}</button>` : `<button type="button" class="hero-btn" id="homeRefreshAllBtn">↻ Sync</button>`}
            </div>
          </div>
        ` : ""}

        ${enabledApis.length >= 2 ? `
          <div class="chip-row" aria-label="Active API Source">
            ${enabledApis.map((src) => {
              const isAct = activeApi && activeApi.id === src.id;
              return `<button type="button" class="chip ${isAct ? "active" : ""}" data-pick-api="${esc(src.id)}">${esc(src.name)}${src.origin === "user" ? " ★" : ""}</button>`;
            }).join("")}
          </div>
        ` : ""}

        <div class="row-between">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <button type="button" class="crumb-btn" id="crumbHome">${esc(t("home"))}</button>
            ${_homeNav.map((step, i) => `
              <span>/</span>
              ${i < _homeNav.length - 1
                ? `<button type="button" class="crumb-btn" data-crumb="${i}">${esc(step.name)}</button>`
                : `<span class="crumb-current">${esc(step.name)}</span>`}
            `).join("")}
          </nav>
          <button type="button" class="btn btn-sm shrink-0" id="homeSyncBtn">↻ ${esc(t("sync"))}</button>
        </div>

        <div class="row">
          <div class="search-wrap">
            ${SVG.search}
            <input type="search" class="input" id="homeSearchInput" value="${esc(S.homeSearch)}" placeholder="${esc(t("searchPh"))}" />
          </div>
          ${(!top || top.kind === "dir" || top.kind === "imported") ? `<button type="button" class="icon-btn" id="layoutBtn" title="Switch grid/list">${S.homeLayout === "grid" ? "☰" : "⊞"}</button>` : ""}
        </div>

        ${listHtml}
      </div>
    `;

    el.querySelectorAll("[data-pick-api]").forEach((btn) => {
      btn.onclick = () => {
        const nextId = btn.dataset.pickApi;
        if (S.activeApiId === nextId) return;
        S.activeApiId = nextId;
        _homeNav = [];
        _homeCache.key = "";
        S.homeSearch = "";
        syncApiConfig();
        save();
        loadCurrentHomeView(false);
      };
    });

    const rb = el.querySelector("#retryHomeBtn");
    if (rb) rb.onclick = () => loadCurrentHomeView(true);
    const rs = el.querySelector("#homeResumeBtn");
    if (rs) rs.onclick = () => go("quiz");
    const rfAll = el.querySelector("#homeRefreshAllBtn");
    if (rfAll) rfAll.onclick = () => syncLatestUiAndData({ refreshData: true, forceReloadUi: false });
    const fr = el.querySelector("#homeFriendsBtn");
    if (fr) fr.onclick = () => go("friends");
    const eImp = el.querySelector("#emptyImportBtn");
    if (eImp) eImp.onclick = () => go("settings");
    const eApi = el.querySelector("#emptyApiBtn");
    if (eApi) eApi.onclick = () => go("settings");
    const ch = el.querySelector("#crumbHome");
    if (ch) ch.onclick = () => { _homeNav = []; S.homeSearch = ""; _homeCache.key = ""; if (apiReady) loadCurrentHomeView(false); else render(); };
    el.querySelectorAll("[data-crumb]").forEach((b) => {
      b.onclick = () => { _homeNav = _homeNav.slice(0, Number(b.dataset.crumb) + 1); S.homeSearch = ""; _homeCache.key = ""; if (apiReady) loadCurrentHomeView(false); else render(); };
    });
    el.querySelector("#homeSyncBtn").onclick = () => syncLatestUiAndData({ refreshData: true, forceReloadUi: false });
    el.querySelector("#homeSearchInput").oninput = (e) => {
      S.homeSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const inp = el.querySelector("#homeSearchInput");
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
    };
    const lb = el.querySelector("#layoutBtn");
    if (lb) lb.onclick = () => { S.homeLayout = S.homeLayout === "grid" ? "list" : "grid"; save(); render(); };

    el.querySelectorAll("[data-open-imp-sub]").forEach((b) => {
      b.onclick = () => { _homeNav.push({ kind: "imp_sub", id: b.dataset.openImpSub, name: b.dataset.openImpSub }); S.homeSearch = ""; render(); };
    });
    el.querySelectorAll("[data-imp-ch]").forEach((b) => {
      b.onclick = () => {
        const chItems = imported.filter((it) => (it.subject || "General") === top.id && (it.chapter || "General") === b.dataset.impCh);
        openSetPickerModal(b.dataset.impCh, top.id, chItems, b.dataset.mode);
      };
    });
    el.querySelectorAll("[data-open-api-dir]").forEach((b) => {
      b.onclick = () => { _homeNav.push({ kind: "dir", id: b.dataset.openApiDir, name: b.dataset.dirName }); S.homeSearch = ""; _homeCache.key = ""; loadCurrentHomeView(false); };
    });
    el.querySelectorAll("[data-open-api-file]").forEach((b) => {
      b.onclick = () => { _homeNav.push({ kind: "file", id: b.dataset.openApiFile, name: b.dataset.fileName }); S.homeSearch = ""; _homeCache.key = ""; loadCurrentHomeView(false); };
    });
    el.querySelectorAll("[data-api-ch]").forEach((b) => {
      b.onclick = () => launchApiChapter(top.id, Number(b.dataset.apiCh), b.dataset.chName, top.name, b.dataset.mode);
    });
  }

  /* ===================== SCREEN 4: QUIZ / MCQ ===================== */
  function renderQuiz(el) {
    const qz = S.activeQuiz;
    if (!qz) return go("home");
    const qObj = getQ(qz.qIds[qz.idx]);
    if (!qObj) return go("home");
    const q = qView(qObj);
    const pick = qz.answers[qz.idx];
    const isFlagged = S.bookmarks.includes(q.id);
    const reveal = qz.mode === "practice" && !!pick;
    const answeredCount = Object.keys(qz.answers).length;
    const pct = Math.round(((qz.idx + 1) / qz.qIds.length) * 100);

    el.innerHTML = `
      <div class="screen">
        <div class="row-between">
          <div class="seg-group">
            <button type="button" class="seg-btn ${qz.mode === "practice" ? "active" : ""}" id="qModePractice">${esc(t("practiceMode"))}</button>
            <button type="button" class="seg-btn ${qz.mode === "exam" ? "active" : ""}" id="qModeExam">${esc(t("examMode"))}</button>
          </div>
          <div class="row gap-1">
            <span class="badge badge-pri mono" id="qTimerBadge">${fmtTime(qz.sec)}</span>
            <button type="button" class="btn btn-sm" id="qMatrixBtn">${S.lang === "hi" ? "ग्रिड" : "Grid"} (${answeredCount}/${qz.qIds.length})</button>
          </div>
        </div>

        <div class="progress"><div style="width:${pct}%"></div></div>

        ${S.quizShowMatrix ? `
          <div class="card col">
            <div class="row-between">
              <span class="t-h3">Question Palette</span>
              <button type="button" class="btn btn-primary btn-sm" id="qMatrixSubmitBtn">${esc(t("submit"))} Test</button>
            </div>
            <div class="matrix-grid">
              ${qz.qIds.map((id, i) => {
                const a = qz.answers[i];
                const flagged = S.bookmarks.includes(id);
                let cls = "";
                if (i === qz.idx) cls += " current";
                if (a) {
                  if (qz.mode === "practice") {
                    const qItem = getQ(id);
                    cls += (qItem && a === qItem.ans) ? " correct" : " wrong";
                  } else {
                    cls += " answered";
                  }
                }
                if (flagged) cls += " flagged";
                return `<button type="button" class="matrix-cell ${cls}" data-jump-q="${i}">${i + 1}</button>`;
              }).join("")}
            </div>
          </div>
        ` : ""}

        <div class="card-lg col gap-3">
          <div class="row-between">
            <div class="row-wrap">
              <span class="badge badge-pri">Q ${qz.idx + 1} / ${qz.qIds.length}</span>
              ${q.exam ? `<span class="badge">${esc(q.exam)}</span>` : ""}
            </div>
            <div class="row gap-1">
              <button type="button" class="btn btn-sm ${isFlagged ? "btn-soft" : ""}" id="qFlagBtn" title="Bookmark question">${isFlagged ? "★" : "☆"}</button>
              <button type="button" class="btn btn-sm" id="qReportBtn" title="Report issue">${SVG.flag}</button>
            </div>
          </div>

          <h1 class="q-text">${fmtBilingualQ(q)}</h1>

          <div class="col">
            ${q.options.map((opt) => {
              let cls = "";
              if (reveal) {
                if (opt.key === q.ans) cls = "correct";
                else if (opt.key === pick) cls = "wrong";
              } else if (opt.key === pick) {
                cls = "selected";
              }
              return `
                <button type="button" class="option-btn ${cls}" data-pick="${opt.key}" ${reveal ? "disabled" : ""}>
                  <span class="option-key">${opt.key}</span>
                  <span class="opt-text flex-1">${fmtBilingualOpt(q, opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${(reveal || S.quizShowNote) && (q.e || (q.en && q.en.e) || (q.hi && q.hi.e)) ? `
            <div class="banner banner-info">
              <div class="row-between">
                <span class="t-h3 t-pri">${esc(t("explanation"))}</span>
                <span class="badge badge-ok">Ans: ${q.ans}</span>
              </div>
              <p class="exp-text">${fmtBilingualExp(q)}</p>
            </div>
          ` : ""}
        </div>

        <div class="grid-4">
          <button type="button" class="btn btn-sm" id="qPrevBtn" ${qz.idx === 0 ? "disabled" : ""}>${esc(t("prev"))}</button>
          <button type="button" class="btn btn-sm" id="qNoteBtn" ${!q.e ? "disabled" : ""}>${S.quizShowNote ? esc(t("hideNote")) : esc(t("note"))}</button>
          <button type="button" class="btn btn-sm" id="qClearBtn" ${!pick ? "disabled" : ""}>${esc(t("clear"))}</button>
          ${qz.idx < qz.qIds.length - 1
            ? `<button type="button" class="btn btn-primary btn-sm" id="qNextBtn">${esc(t("next"))}</button>`
            : `<button type="button" class="btn btn-ok btn-sm" id="qSubmitBtn">${esc(t("submit"))}</button>`}
        </div>
        ${qz.idx < qz.qIds.length - 1 ? `<button type="button" class="btn btn-soft btn-sm btn-full" id="qSubmitBottomBtn">${S.lang === "hi" ? `टेस्ट सबमिट करें (${answeredCount}/${qz.qIds.length} हल)` : `Submit Test (${answeredCount}/${qz.qIds.length} answered)`}</button>` : ""}
      </div>
    `;

    // Start live quiz timer
    quizTimer = setInterval(() => {
      if (document.hidden || !S.activeQuiz) return;
      S.activeQuiz.sec++;
      const badge = document.getElementById("qTimerBadge");
      if (badge) badge.textContent = fmtTime(S.activeQuiz.sec);
    }, 1000);

    el.querySelector("#qModePractice").onclick = () => { qz.mode = "practice"; save(); render(); };
    el.querySelector("#qModeExam").onclick = () => { qz.mode = "exam"; S.quizShowNote = false; save(); render(); };
    el.querySelector("#qMatrixBtn").onclick = () => { S.quizShowMatrix = !S.quizShowMatrix; render(); };
    const ms = el.querySelector("#qMatrixSubmitBtn");
    if (ms) ms.onclick = openSubmitModal;
    el.querySelectorAll("[data-jump-q]").forEach((b) => {
      b.onclick = () => { qz.idx = Number(b.dataset.jumpQ); S.quizShowNote = false; save(); render(); };
    });
    el.querySelector("#qFlagBtn").onclick = () => {
      const i = S.bookmarks.indexOf(q.id);
      if (i >= 0) { S.bookmarks.splice(i, 1); toast("Removed from Bookmarks"); }
      else { S.bookmarks.unshift(q.id); persistQSnap(qObj); toast("★ Saved to Bookmarks!"); }
      save(); render();
    };
    el.querySelector("#qReportBtn").onclick = () => openReportModal(q);
    el.querySelectorAll("[data-pick]").forEach((b) => {
      b.onclick = () => {
        qz.answers[qz.idx] = b.dataset.pick;
        save();
        render();
      };
    });
    el.querySelector("#qPrevBtn").onclick = () => { if (qz.idx > 0) { qz.idx--; S.quizShowNote = false; save(); render(); } };
    el.querySelector("#qNoteBtn").onclick = () => { S.quizShowNote = !S.quizShowNote; render(); };
    el.querySelector("#qClearBtn").onclick = () => { delete qz.answers[qz.idx]; S.quizShowNote = false; save(); render(); };
    const nx = el.querySelector("#qNextBtn");
    if (nx) nx.onclick = () => { if (qz.idx < qz.qIds.length - 1) { qz.idx++; S.quizShowNote = false; save(); render(); } };
    const sb = el.querySelector("#qSubmitBtn");
    if (sb) sb.onclick = openSubmitModal;
    const sbb = el.querySelector("#qSubmitBottomBtn");
    if (sbb) sbb.onclick = openSubmitModal;
  }

  function openSubmitModal() {
    const qz = S.activeQuiz;
    if (!qz) return;
    const ans = Object.keys(qz.answers).length;
    const left = qz.qIds.length - ans;
    const root = document.getElementById("modalRoot");
    document.body.classList.add("modal-open");
    root.innerHTML = `
      <div class="modal-backdrop" id="subBg">
        <div class="modal-card t-center">
          <h2 class="t-h1">Submit Test?</h2>
          <p class="t-xs">${esc(qz.title)} • ${fmtTime(qz.sec)}</p>
          <div class="grid-2">
            <div class="stat-box"><div class="stat-val t-ok">${ans}</div><div class="stat-label">Answered</div></div>
            <div class="stat-box"><div class="stat-val ${left ? "t-warn" : "t-muted"}">${left}</div><div class="stat-label">Unanswered</div></div>
          </div>
          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="subCancel">Continue</button>
            <button type="button" class="btn btn-primary flex-1" id="subFinish">Finish & Score</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    root.querySelector("#subCancel").onclick = close;
    root.querySelector("#subBg").onclick = (e) => { if (e.target.id === "subBg") close(); };
    root.querySelector("#subFinish").onclick = () => { close(); finishQuiz(); };
  }

  function openLeaveQuizModal() {
    const root = document.getElementById("modalRoot");
    document.body.classList.add("modal-open");
    root.innerHTML = `
      <div class="modal-backdrop" id="lvBg">
        <div class="modal-card t-center">
          <h2 class="t-h2">Pause Quiz?</h2>
          <p class="t-xs">Your progress is saved automatically. You can resume anytime from Home → Continue Studying.</p>
          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="lvStay">Stay</button>
            <button type="button" class="btn btn-primary flex-1" id="lvGo">Save & Home</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    root.querySelector("#lvStay").onclick = close;
    root.querySelector("#lvBg").onclick = (e) => { if (e.target.id === "lvBg") close(); };
    root.querySelector("#lvGo").onclick = () => { close(); go("home"); };
  }

  /* ===================== SCREEN 5: RESULTS & REVIEW ===================== */
  function renderResults(el) {
    const r = S.lastResult;
    if (!r) return go("home");
    const items = r.qIds.map((id, i) => {
      const qObj = getQ(id);
      if (!qObj) return null;
      const q = qView(qObj);
      const userAns = r.answers[i] || null;
      const status = !userAns ? "skipped" : userAns === q.ans ? "correct" : "wrong";
      return { q, userAns, status, idx: i, flagged: S.bookmarks.includes(q.id) };
    }).filter(Boolean);

    const correct = items.filter((x) => x.status === "correct").length;
    const wrong = items.filter((x) => x.status === "wrong").length;
    const skipped = items.filter((x) => x.status === "skipped").length;
    const wrongIds = items.filter((x) => x.status !== "correct").map((x) => x.q.id);
    const filtered = items.filter((x) => {
      if (S.reviewFilter === "all") return true;
      if (S.reviewFilter === "flagged") return x.flagged;
      return x.status === S.reviewFilter;
    });

    el.innerHTML = `
      <div class="screen">
        <div class="card-lg t-center col gap-2">
          <div class="score-ring" style="--pct:${r.pct}%">
            <div class="score-ring-inner">
              <span class="t-h1">${r.pct}%</span>
              <span class="t-xs">${correct}/${items.length}</span>
            </div>
          </div>
          <h1 class="t-h1">${r.pct >= 80 ? "Great Job!" : r.pct >= 50 ? "Good Attempt!" : "Keep Practicing"}</h1>
          <p class="t-xs">${esc(r.title)} • ${fmtTime(r.timeSec)} • ${r.mode === "exam" ? "Exam Mode" : "Practice Mode"}</p>
          <div class="grid-3">
            <div class="stat-box"><div class="stat-val t-ok">${correct}</div><div class="stat-label">Correct</div></div>
            <div class="stat-box"><div class="stat-val t-err">${wrong}</div><div class="stat-label">Wrong</div></div>
            <div class="stat-box"><div class="stat-val t-warn">${skipped}</div><div class="stat-label">Skipped</div></div>
          </div>
          <div class="grid-2 mt-1">
            ${wrongIds.length ? `<button type="button" class="btn btn-primary" id="retryWrongBtn">Retry Wrong (${wrongIds.length})</button>` : `<button type="button" class="btn btn-ok" id="perfectBtn">Challenge Friends</button>`}
            <button type="button" class="btn btn-soft" id="retakeAllBtn">Retake All</button>
          </div>
          <button type="button" class="btn btn-sm btn-full" id="backHomeResBtn">← Back to Chapters</button>
        </div>

        <div class="row-between">
          <h2 class="t-h2">Question Review Audit</h2>
          <button type="button" class="btn btn-sm" id="toggleNotesBtn">${S.showReviewNotes ? "Hide Notes" : "Show Notes"}</button>
        </div>

        <div class="chips" style="flex-wrap:wrap">
          ${[
            ["all", `All (${items.length})`],
            ["correct", `Correct (${correct})`],
            ["wrong", `Wrong (${wrong})`],
            ["skipped", `Skipped (${skipped})`],
            ["flagged", `Flagged (${items.filter((x) => x.flagged).length})`]
          ].map(([id, lbl]) => `<button type="button" class="chip ${S.reviewFilter === id ? "active" : ""}" data-rfilt="${id}">${lbl}</button>`).join("")}
        </div>

        <div class="col">
          ${filtered.map((it) => `
            <div class="card col">
              <div class="row-between">
                <div class="row-wrap">
                  <span class="badge ${it.status === "correct" ? "badge-ok" : it.status === "wrong" ? "badge-err" : "badge-warn"}">Q${it.idx + 1} • ${it.status.toUpperCase()}</span>
                  ${it.q.exam ? `<span class="badge">${esc(it.q.exam)}</span>` : ""}
                </div>
                <div class="row gap-1">
                  <button type="button" class="btn btn-sm" data-res-flag="${esc(it.q.id)}">${it.flagged ? "★" : "☆"}</button>
                  <button type="button" class="btn btn-sm" data-res-rep="${esc(it.q.id)}">${SVG.flag}</button>
                </div>
              </div>
              <p class="t-h3">${fmtBilingualQ(it.q)}</p>
              <div class="row-wrap">
                <span class="badge ${it.status === "correct" ? "badge-ok" : "badge-err"}">Your Answer: ${it.userAns || "Skipped"}</span>
                <span class="badge badge-ok">Correct: ${it.q.ans}</span>
              </div>
              ${S.showReviewNotes && (it.q.e || (it.q.en && it.q.en.e) || (it.q.hi && it.q.hi.e)) ? `<div class="card-muted t-xs">${fmtBilingualExp(it.q)}</div>` : ""}
            </div>
          `).join("") || `<div class="card t-center t-xs">No questions in this filter.</div>`}
        </div>
      </div>
    `;

    const rw = el.querySelector("#retryWrongBtn");
    if (rw) rw.onclick = () => startQuiz(r.title + " (Retry)", r.subject, wrongIds, "practice");
    const pf = el.querySelector("#perfectBtn");
    if (pf) pf.onclick = () => go("friends");
    el.querySelector("#retakeAllBtn").onclick = () => startQuiz(r.title, r.subject, r.qIds, r.mode);
    el.querySelector("#backHomeResBtn").onclick = () => go("home");
    el.querySelector("#toggleNotesBtn").onclick = () => { S.showReviewNotes = !S.showReviewNotes; render(); };
    el.querySelectorAll("[data-rfilt]").forEach((b) => {
      b.onclick = () => { S.reviewFilter = b.dataset.rfilt; render(); };
    });
    el.querySelectorAll("[data-res-flag]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.resFlag;
        const idx = S.bookmarks.indexOf(id);
        if (idx >= 0) S.bookmarks.splice(idx, 1); else S.bookmarks.unshift(id);
        save(); render();
      };
    });
    el.querySelectorAll("[data-res-rep]").forEach((b) => {
      b.onclick = () => {
        const qObj = getQ(b.dataset.resRep);
        if (qObj) openReportModal(qView(qObj));
      };
    });
  }

  /* ===================== SCREEN 6a: BOOKMARKS ===================== */
  function renderBookmarks(el) {
    const items = S.bookmarks.map((id) => getQ(id)).filter(Boolean).map(qView);
    const subjects = ["All", ...new Set(items.map((x) => x.subject))];
    const q = S.bmSearch.trim().toLowerCase();
    const shown = items.filter((it) => {
      if (S.bmSubject !== "All" && it.subject !== S.bmSubject) return false;
      if (q && !it.q.toLowerCase().includes(q) && !it.chapter.toLowerCase().includes(q)) return false;
      return true;
    });

    el.innerHTML = `
      <div class="screen">
        <div class="card row-between">
          <div>
            <h2 class="t-h2">${items.length} Flagged Questions</h2>
            <p class="t-xs">Saved offline for quick revision</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="reviseAllBtn" ${!items.length ? "disabled" : ""}>Revise All →</button>
        </div>

        <div class="search-wrap">
          ${SVG.search}
          <input type="search" class="input" id="bmSearchInp" value="${esc(S.bmSearch)}" placeholder="Search bookmarked questions..." />
        </div>

        <div class="chips">
          ${subjects.map((sub) => `<button type="button" class="chip ${S.bmSubject === sub ? "active" : ""}" data-bmsub="${esc(sub)}">${esc(sub)}</button>`).join("")}
        </div>

        <div class="col">
          ${shown.map((it) => {
            const rev = !!S.bmRevealed[it.id];
            const ansOpt = it.options.find((o) => o.key === it.ans);
            return `
              <div class="card col">
                <div class="row-between">
                  <div class="row-wrap">
                    <span class="badge badge-pri">${esc(it.subject)}</span>
                    <span class="badge">${esc(it.chapter)}</span>
                  </div>
                  <button type="button" class="btn btn-sm btn-danger" data-bm-rm="${esc(it.id)}">Remove</button>
                </div>
                <p class="t-h3">${fmtBilingualQ(it)}</p>
                ${rev ? `<div class="banner banner-ok"><p class="t-sm t-ok t-bold">Answer: ${it.ans}${ansOpt ? " — " + fmtBilingualOpt(it, ansOpt) : ""}</p>${(it.e || (it.en && it.en.e) || (it.hi && it.hi.e)) ? `<p class="t-xs mt-1">${fmtBilingualExp(it)}</p>` : ""}</div>` : ""}
                <div class="row gap-2">
                  <button type="button" class="btn btn-soft btn-sm flex-1" data-bm-rev="${esc(it.id)}">${rev ? "Hide Answer" : "Reveal Answer"}</button>
                  <button type="button" class="btn btn-sm" data-bm-rep="${esc(it.id)}">${SVG.flag}</button>
                </div>
              </div>
            `;
          }).join("") || `<div class="card t-center t-xs">No saved bookmarks yet. Tap ☆ on any question in a quiz!</div>`}
        </div>
      </div>
    `;

    el.querySelector("#reviseAllBtn").onclick = () => startQuiz("Flagged Revision Quiz", "Bookmarks", S.bookmarks.slice(), "practice");
    el.querySelector("#bmSearchInp").oninput = (e) => {
      S.bmSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const inp = el.querySelector("#bmSearchInp");
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
    };
    el.querySelectorAll("[data-bmsub]").forEach((b) => {
      b.onclick = () => { S.bmSubject = b.dataset.bmsub; render(); };
    });
    el.querySelectorAll("[data-bm-rev]").forEach((b) => {
      b.onclick = () => { S.bmRevealed[b.dataset.bmRev] = !S.bmRevealed[b.dataset.bmRev]; render(); };
    });
    el.querySelectorAll("[data-bm-rm]").forEach((b) => {
      b.onclick = () => {
        S.bookmarks = S.bookmarks.filter((id) => id !== b.dataset.bmRm);
        save(); render(); toast("Bookmark removed");
      };
    });
    el.querySelectorAll("[data-bm-rep]").forEach((b) => {
      b.onclick = () => { const qObj = getQ(b.dataset.bmRep); if (qObj) openReportModal(qView(qObj)); };
    });
  }

  /* ===================== SCREEN 6b: HISTORY ===================== */
  function renderHistory(el) {
    const totalTests = S.history.length;
    const avgAcc = totalTests ? Math.round(S.history.reduce((a, h) => a + (h.pct || 0), 0) / totalTests) : 0;
    const totalQs = S.history.reduce((a, h) => a + (h.total || 0), 0);
    const chartData = S.history.slice(0, 7).reverse();

    el.innerHTML = `
      <div class="screen">
        <div class="grid-2">
          <div class="stat-box"><div class="stat-val t-pri">${totalTests}</div><div class="stat-label">Tests Taken</div></div>
          <div class="stat-box"><div class="stat-val t-ok">${avgAcc}%</div><div class="stat-label">Avg Accuracy</div></div>
          <div class="stat-box"><div class="stat-val">${totalQs}</div><div class="stat-label">Questions Solved</div></div>
          <div class="stat-box"><div class="stat-val t-warn">5 days</div><div class="stat-label">Study Streak</div></div>
        </div>

        <div class="card col">
          <div class="row-between">
            <h2 class="t-h2">Recent Accuracy Trend</h2>
            <span class="badge badge-ok">Last ${chartData.length}</span>
          </div>
          <div class="chart-bars">
            ${chartData.map((h) => `
              <div class="chart-col">
                <span class="t-xs t-bold">${h.pct}%</span>
                <div class="chart-bar-wrap">
                  <div class="chart-bar ${h.pct >= 80 ? "good" : h.pct >= 60 ? "" : "mid"}" style="height:${Math.max(10, h.pct)}%"></div>
                </div>
                <span class="t-xs truncate" style="max-width:44px">${esc(h.title.split(" ")[0])}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <h2 class="t-h2">Past Attempts</h2>
        <div class="col">
          ${S.history.map((h, i) => `
            <button type="button" class="folder-card" data-open-hist="${i}">
              <div class="row-between" style="width:100%">
                <div class="min-w-0">
                  <p class="t-h3 truncate">${esc(h.title)}</p>
                  <p class="t-xs">${esc(h.date)} • ${fmtTime(h.timeSec)} • ${h.mode === "exam" ? "Exam" : "Practice"}</p>
                </div>
                <div class="t-center shrink-0">
                  <span class="badge ${h.pct >= 80 ? "badge-ok" : h.pct >= 60 ? "badge-pri" : "badge-warn"}">${h.score}/${h.total} (${h.pct}%)</span>
                </div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    el.querySelectorAll("[data-open-hist]").forEach((b) => {
      b.onclick = () => {
        const h = S.history[Number(b.dataset.openHist)];
        if (!h) return;
        S.lastResult = Object.assign({}, h, { qIds: h.qIds || ["pol_fr_1","pol_fr_2","pol_fr_3","pol_fr_4","pol_fr_5"], answers: h.answers || {} });
        S.reviewFilter = "all";
        go("results");
      };
    });
  }

  /* ===================== SCREEN 6c: PROFILE & HELP ===================== */
  function renderProfile(el) {
    el.innerHTML = `
      <div class="screen">
        <div class="card row">
          <div class="avatar avatar-lg">${esc(S.user.name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</div>
          <div class="min-w-0 flex-1">
            <div class="row-wrap">
              <h2 class="t-h2 truncate">${esc(S.user.name)}</h2>
              <span class="badge badge-ok">Verified</span>
            </div>
            <p class="t-xs truncate">${esc(S.user.email)}</p>
          </div>
        </div>

        <div class="card-muted row-between">
          <div class="min-w-0">
            <p class="t-xs">Verified Device ID</p>
            <p class="t-sm t-black mono truncate">${esc(S.user.deviceId)}</p>
          </div>
          <button type="button" class="btn btn-sm" id="profCopyId">Copy</button>
        </div>

        <div class="grid-3">
          <div class="stat-box"><div class="stat-val t-pri">${_qMap.size}</div><div class="stat-label">MCQs Cached</div></div>
          <div class="stat-box"><div class="stat-val t-ok">${S.bookmarks.length}</div><div class="stat-label">Bookmarks</div></div>
          <div class="stat-box"><div class="stat-val">${S.reports.length}</div><div class="stat-label">Reports</div></div>
        </div>

        <div class="card col">
          <h2 class="t-h2">Quick Controls</h2>
          <div class="row-between">
            <div>
              <p class="t-h3">Dark Mode</p>
              <p class="t-xs">Switch light and dark reading theme</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="profDarkToggle" ${S.theme === "dark" ? "checked" : ""} />
              <span class="switch-track"></span>
            </label>
          </div>
          <div class="row-between">
            <div>
              <p class="t-h3">Authentication</p>
              <p class="t-xs">${FB && FB.isConfigured() ? "Firebase Auth & Firestore connected" : "Setup required (firebase-config.js)"}</p>
            </div>
            <span class="badge ${FB && FB.isConfigured() ? "badge-ok" : "badge-warn"}">${FB && FB.isConfigured() ? "Live" : "Setup"}</span>
          </div>
          <div class="row gap-2">
            <button type="button" class="btn btn-sm flex-1" id="profSourcesBtn">Sources &amp; Excel</button>
            <button type="button" class="btn btn-sm flex-1" id="profCheckUpdBtn">Check Update</button>
          </div>
          <button type="button" class="btn btn-soft btn-sm btn-full" id="profReportBtn">Report a Question / View Queue (${S.reports.length})</button>
        </div>

        <div class="card col">
          <h2 class="t-h2">Help & Contact Admin</h2>
          <p class="t-xs">Need a device reset, approval, or content help?</p>
          <div class="grid-3">
            <button type="button" class="btn btn-sm" id="helpWA">WhatsApp</button>
            <button type="button" class="btn btn-sm" id="helpTG">Telegram</button>
            <button type="button" class="btn btn-sm" id="helpMail">Email</button>
          </div>
        </div>

        ${S.reports.length ? `
          <div class="card col">
            <h2 class="t-h2">My Recent Reports</h2>
            ${S.reports.slice(0, 4).map((rp) => `
              <div class="card-muted col-sm">
                <div class="row-between">
                  <span class="badge badge-warn">${esc(rp.type)}</span>
                  <span class="t-xs">${esc(rp.status)}</span>
                </div>
                <p class="t-xs t-bold truncate">${esc(rp.qPreview)}</p>
                ${rp.note ? `<p class="t-xs">${esc(rp.note)}</p>` : ""}
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="grid-2">
          <button type="button" class="btn btn-sm" id="resetDemoBtn">Clear Local Data</button>
          <button type="button" class="btn btn-danger btn-sm" id="signOutBtn">Sign Out</button>
        </div>
      </div>
    `;

    el.querySelector("#profCopyId").onclick = () => copyText(S.user.deviceId, "Device ID copied!");
    el.querySelector("#profDarkToggle").onchange = (e) => {
      S.theme = e.target.checked ? "dark" : "light";
      applyThemeAndFont(); save(); renderChrome();
    };
    el.querySelector("#profSourcesBtn").onclick = () => go("settings");
    el.querySelector("#profCheckUpdBtn").onclick = () => syncLatestUiAndData({ refreshData: true, forceReloadUi: false });
    el.querySelector("#profReportBtn").onclick = () => { const first = allAvailableQuestions()[0]; openReportModal(first ? qView(first) : null); };
    el.querySelector("#helpWA").onclick = () => openAdminContact("wa");
    el.querySelector("#helpTG").onclick = () => openAdminContact("tg");
    el.querySelector("#helpMail").onclick = () => openAdminContact("mail");
    el.querySelector("#resetDemoBtn").onclick = () => {
      localStorage.removeItem(STORE_KEY);
      S = defaultState();
      S.screen = "home";
      applyThemeAndFont();
      render();
      toast("Local data cleared.");
    };
    el.querySelector("#signOutBtn").onclick = async () => {
      if (FB) await FB.signOut();
      S.isAuthed = false;
      S.loginState = "signin";
      go("login");
      toast("Signed out");
    };
  }

  /* ===================== SCREEN 6d: UPDATES & NOTICES ===================== */
  function renderUpdates(el) {
    const lm = S.latestManifest;
    const remoteVer = lm && lm.version ? String(lm.version) : "";
    const hasNew = !!(S.updateAvailable && remoteVer);
    const notes = (lm && lm.notes) || "Latest UI bundle & improvements from GitHub.";

    el.innerHTML = `
      <div class="screen">
        ${hasNew ? `
          <div class="banner banner-info col">
            <div class="row-between">
              <div>
                <h2 class="t-h2">UI Update Available • v${esc(remoteVer)}</h2>
                <p class="t-xs">${esc(notes)}</p>
              </div>
              <span class="badge badge-pri">New</span>
            </div>
            <div class="row gap-2">
              <button type="button" class="btn btn-sm flex-1" id="updLaterBtn">Later</button>
              <button type="button" class="btn btn-primary btn-sm flex-1" id="updDownloadBtn">Update Now</button>
            </div>
          </div>
        ` : `
          <div class="banner banner-ok col">
            <div class="row-between">
              <div>
                <p class="t-sm t-ok t-bold">UI version v${esc(S.packVersion)}</p>
                <p class="t-xs">Tap Sync to pull the latest UI &amp; data updates immediately.</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="updSyncNowBtn">↻ Sync UI</button>
            </div>
          </div>
        `}

        <div class="hero-card">
          <div class="row-between">
            <div>
              <p class="hero-kicker">Daily Challenge • 25 Dec 2026</p>
              <p class="hero-title">Daily Mixed Quiz (5 Qs)</p>
              <p class="hero-sub">Keep your 5-day study streak alive</p>
            </div>
          </div>
          <button type="button" class="hero-btn" id="updDailyBtn">Start Daily Quiz →</button>
        </div>

        <h2 class="t-h2">Announcements</h2>
        <div class="col">
          ${D.DEFAULT_ANNOUNCEMENTS.map((a) => `
            <div class="card col-sm">
              <div class="row-between">
                <span class="badge badge-pri">${esc(txt(a.tag))}</span>
                <span class="t-xs">${esc(a.date)}</span>
              </div>
              <p class="t-h3">${esc(txt(a.title))}</p>
              <p class="t-xs">${esc(txt(a.body))}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    const later = el.querySelector("#updLaterBtn");
    if (later) later.onclick = () => { S.updateDismissed = true; save(); go("home"); };
    const dl = el.querySelector("#updDownloadBtn");
    if (dl) dl.onclick = () => syncLatestUiAndData({ refreshData: true, forceReloadUi: true });
    const sn = el.querySelector("#updSyncNowBtn");
    if (sn) sn.onclick = () => syncLatestUiAndData({ refreshData: true, forceReloadUi: true });
    el.querySelector("#updDailyBtn").onclick = () => {
      const pool = allAvailableQuestions(); if (!pool.length) { toast("Import an Excel file or open one chapter from Home first!"); return; } const ids = D.seededShuffle(pool, "daily_2026_12_25").slice(0, 5).map((x) => x.id);
      startQuiz("Daily Quiz • 25 Dec", "Mixed", ids, "exam");
    };
  }

  /* ===================== REPORT QUESTION MODAL ===================== */
  function openReportModal(q) {
    const root = document.getElementById("modalRoot");
    document.body.classList.add("modal-open");
    let issue = "Wrong Answer";
    root.innerHTML = `
      <div class="modal-backdrop" id="repBg">
        <div class="modal-card">
          <div class="row-between">
            <h2 class="t-h2">Report an Issue</h2>
            <button type="button" class="icon-btn" id="repClose">✕</button>
          </div>
          <div class="card-muted t-xs t-bold">${esc(q ? q.q : "General question report")}</div>
          <div class="chips" id="repChips">
            ${["Wrong Answer", "Typo", "Explanation Error", "Missing Option"].map((c, i) => `
              <button type="button" class="chip ${i === 0 ? "active" : ""}" data-issue="${esc(c)}">${esc(c)}</button>
            `).join("")}
          </div>
          <div class="field">
            <label for="repNote">Optional Note</label>
            <textarea id="repNote" class="textarea" rows="3" placeholder="Explain the error briefly..."></textarea>
          </div>
          <p class="t-xs">Saved offline right away — syncs to Firestore when online.</p>
          <div class="row gap-2">
            <button type="button" class="btn flex-1" id="repCancel">Cancel</button>
            <button type="button" class="btn btn-primary flex-1" id="repSubmit">Send Report</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ""; document.body.classList.remove("modal-open"); };
    root.querySelector("#repClose").onclick = close;
    root.querySelector("#repCancel").onclick = close;
    root.querySelector("#repBg").onclick = (e) => { if (e.target.id === "repBg") close(); };
    root.querySelectorAll("[data-issue]").forEach((b) => {
      b.onclick = () => {
        issue = b.dataset.issue;
        root.querySelectorAll("[data-issue]").forEach((x) => x.classList.toggle("active", x === b));
      };
    });
    root.querySelector("#repSubmit").onclick = async () => {
      const entry = {
        id: "r_" + Date.now(),
        qId: q ? q.id : "",
        qPreview: q ? q.q.slice(0, 64) + "..." : "General report",
        type: issue,
        note: root.querySelector("#repNote").value.trim(),
        status: "Queued offline",
        date: "Just now"
      };
      S.reports.unshift(entry);
      save(); close();
      if (FB && FB.isConfigured()) {
        const res = await FB.submitQuestionReport(entry, S.user);
        if (res && res.synced) {
          entry.status = "Sent to Firestore";
          save();
          toast("Report sent to Firestore!");
        } else {
          toast("Report queued offline!");
        }
      } else {
        toast("Report queued offline!");
      }
      if (S.screen === "profile") render();
    };
  }

  /* ===================== SCREEN 7: FRIENDLY QUIZ (AUTO P2P + FIREBASE LIVE + OFFLINE CODE) ===================== */
  let _p2pInvites = []; // Host only: [{ slotId, code, replyInput, status, peerName, reason }]
  let _p2pGuestReply = ""; // Guest only: PWA1... reply code (manual mode)
  let _p2pRole = ""; // "host" | "guest" | ""
  let _p2pConnected = 0;
  let _p2pAutoSignal = false; // true when using 6-char Firebase signaling for zero copy-paste P2P
  let _p2pTraceLog = [];
  let _fbRoomErr = "";
  let _friendsRenderTimer = null;
  let _handledSignals = new Set(); // prevent duplicate offer/answer processing

  function addP2pTrace(msg) {
    const ts = new Date().toLocaleTimeString([], { hour12: false });
    _p2pTraceLog.unshift(`[${ts}] ${msg}`);
    if (_p2pTraceLog.length > 24) _p2pTraceLog.length = 24;
    const el = document.getElementById("p2pTraceBox");
    if (el) el.textContent = _p2pTraceLog.join("\n");
  }

  function scheduleFriendsRender() {
    if (S.screen !== "friends") return;
    if (_friendsRenderTimer) return;
    _friendsRenderTimer = setTimeout(() => {
      _friendsRenderTimer = null;
      if (S.screen === "friends") render();
    }, 80);
  }

  function resetP2pSession() {
    if (_friendsRenderTimer) { clearTimeout(_friendsRenderTimer); _friendsRenderTimer = null; }
    if (P2P) P2P.closeAll();
    if (FB && typeof FB.clearRoomListeners === "function") FB.clearRoomListeners();
    _p2pInvites = [];
    _p2pGuestReply = "";
    _p2pRole = "";
    _p2pConnected = 0;
    _p2pAutoSignal = false;
    _fbRoomErr = "";
    _handledSignals = new Set();
  }

  function endFriendlyQuiz(msg) {
    stopTimers();
    const b = S.battle;
    // Best-effort cleanup of ephemeral P2P signal doc when leaving
    if (_p2pAutoSignal && FB && FB.isConfigured() && b.roomCode && S.user.uid) {
      FB.deleteAutoP2pSignal(b.roomCode, S.user.uid).catch(() => {});
    }
    resetP2pSession();
    b.stage = "setup";
    b.players = [];
    b.picks = {};
    b.qIds = [];
    save();
    render();
    toast(msg || "Quiz session ended.");
  }

  function mergeBattlePlayer(incoming) {
    if (!incoming || !incoming.id) return false;
    const b = S.battle;
    // Drop placeholder "host_wait" entry once real Host player arrives
    const hadPlaceholder = b.players.some((p) => p.id === "host_wait");
    if (hadPlaceholder && incoming.id !== "host_wait") {
      b.players = b.players.filter((p) => p.id !== "host_wait");
    }
    const myIds = new Set([S.user.uid, S.user.deviceId, "me"].filter(Boolean));
    const isMe = myIds.has(incoming.id);
    const existing = b.players.find((p) => p.id === incoming.id);
    if (existing) {
      const nextScore = typeof incoming.score === "number" ? incoming.score : existing.score;
      const nextCorrect = typeof incoming.correct === "number" ? incoming.correct : existing.correct;
      const nextTime = typeof incoming.timeSec === "number" ? incoming.timeSec : existing.timeSec;
      const nextAns = typeof incoming.answered === "number" ? incoming.answered : existing.answered;
      const nextName = incoming.name || existing.name;
      const nextLang = incoming.lang || existing.lang;
      const changed =
        hadPlaceholder ||
        existing.score !== nextScore ||
        existing.correct !== nextCorrect ||
        existing.timeSec !== nextTime ||
        existing.answered !== nextAns ||
        existing.name !== nextName ||
        existing.lang !== nextLang;
      if (!changed) return false;
      Object.assign(existing, {
        name: nextName, lang: nextLang, score: nextScore, correct: nextCorrect,
        timeSec: nextTime, answered: nextAns, isMe: existing.isMe || isMe
      });
      return true;
    }
    b.players.push({
      id: incoming.id,
      name: incoming.name || "Friend",
      lang: incoming.lang || "EN",
      score: incoming.score || 0,
      correct: incoming.correct || 0,
      timeSec: incoming.timeSec || 0,
      answered: incoming.answered || 0,
      isMe
    });
    return true;
  }

  function wireP2pHandlers() {
    if (!P2P) return;
    P2P.setHandlers({
      onTrace: (slotId, msg) => addP2pTrace(`[${slotId}] ${msg}`),
      onStatus: (slotId, state, info) => {
        _p2pConnected = P2P.getConnectedCount();
        const inv = _p2pInvites.find((x) => x.slotId === slotId);
        if (inv) {
          inv.status = state;
          if (info && info.peerName) inv.peerName = info.peerName;
          if (info && info.reason) inv.reason = info.reason;
        }
        if (state === "failed" && info && info.reason) {
          toast(info.reason);
        }
        if (state === "connected") {
          const b = S.battle;
          const myId = S.user.uid || S.user.deviceId || "me";
          const me = b.players.find((p) => p.isMe) || { id: myId, name: S.user.name || "Player", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0 };
          // Clean up temporary auto-signaling doc once direct WebRTC DataChannel is open
          if (_p2pAutoSignal && FB && FB.isConfigured() && b.roomCode) {
            const targetId = _p2pRole === "host" ? slotId : S.user.uid;
            if (targetId) FB.deleteAutoP2pSignal(b.roomCode, targetId).catch(() => {});
          }
          // Direct handshake: send hello directly to connected phone
          P2P.sendTo(slotId, { type: "hello", player: { id: me.id, name: me.name.replace(/\s*\(You\)$/i, ""), lang: me.lang, score: me.score, correct: me.correct, timeSec: me.timeSec, answered: me.answered } });
          if (_p2pRole === "host") {
            const packedQs = b.qIds.map((id) => getQ(id)).filter(Boolean).map((q) => P2P.compactQuestion(q)).filter(Boolean);
            P2P.sendTo(slotId, {
              type: "sync",
              meta: { roomCode: b.roomCode, mode: b.mode, scope: b.scope, count: b.qIds.length, timerSec: b.timerSec, seed: b.seed },
              questions: packedQs,
              players: b.players.map((p) => ({ id: p.id, name: p.name.replace(/\s*\(You\)$/i, ""), lang: p.lang, score: p.score, correct: p.correct, timeSec: p.timeSec, answered: p.answered }))
            });
            if (b.stage === "play") {
              P2P.sendTo(slotId, { type: "start", idx: b.idx });
            }
          }
          toast(_p2pRole === "host" ? `${(info && info.peerName) || "Friend"} connected!` : "Connected directly to Host!");
        }
        scheduleFriendsRender();
      },
      onMessage: (slotId, msg) => {
        if (!msg || !msg.type) return;
        const b = S.battle;
        if (msg.type === "hello" && msg.player) {
          const changed = mergeBattlePlayer(msg.player);
          if (_p2pRole === "host" && changed) {
            P2P.broadcast({ type: "players", players: b.players.map((p) => ({ id: p.id, name: p.name.replace(/\s*\(You\)$/i, ""), lang: p.lang, score: p.score, correct: p.correct, timeSec: p.timeSec, answered: p.answered })) }, slotId);
          }
          if (changed) scheduleFriendsRender();
        } else if (msg.type === "sync") {
          if (msg.meta) {
            b.roomCode = msg.meta.roomCode || b.roomCode;
            b.mode = msg.meta.mode || b.mode;
            b.scope = msg.meta.scope || b.scope;
            b.count = msg.meta.count || b.count;
            b.timerSec = msg.meta.timerSec != null ? msg.meta.timerSec : b.timerSec;
            b.seed = msg.meta.seed || b.seed;
          }
          if (Array.isArray(msg.questions) && msg.questions.length) {
            const expanded = msg.questions.map((c) => P2P.expandQuestion(c)).filter(Boolean);
            indexQuestions(expanded);
            b.qIds = expanded.map((q) => q.id);
          }
          if (Array.isArray(msg.players)) {
            msg.players.forEach(mergeBattlePlayer);
          }
          save();
          scheduleFriendsRender();
        } else if (msg.type === "players" && Array.isArray(msg.players)) {
          let anyChanged = false;
          msg.players.forEach((p) => { if (mergeBattlePlayer(p)) anyChanged = true; });
          if (anyChanged) {
            save();
            scheduleFriendsRender();
          }
        } else if (msg.type === "start") {
          if (b.stage !== "play") {
            startBattlePlay();
            toast("Quiz started!");
          }
        } else if (msg.type === "score" && msg.player) {
          const changed = mergeBattlePlayer(msg.player);
          // Exclude sender slot so score packets NEVER echo back in a loop!
          if (_p2pRole === "host" && changed) {
            P2P.broadcast({ type: "score", player: msg.player }, slotId);
          }
          if (changed) {
            save();
            if (b.stage === "play" || b.stage === "podium") scheduleFriendsRender();
          }
        } else if (msg.type === "end") {
          toast("Host ended the P2P session.");
          endFriendlyQuiz("Host ended the P2P session.");
        }
      }
    });
  }

  async function buildFullChallengeCode(hostScore, hostTotal, hostSec) {
    const b = S.battle;
    if (!P2P) return buildChallengeCode(hostScore, hostTotal, hostSec);
    const qs = b.qIds.map((id) => getQ(id)).filter(Boolean).map((q) => P2P.compactQuestion(q)).filter(Boolean);
    return P2P.encodePacket("PW2", {
      m: b.mode,
      sc: b.scope || "Random",
      c: qs.length || b.count,
      t: b.timerSec || 0,
      sd: b.seed || b.roomCode,
      h: (b.hostName || S.user.name || "Host").replace(/\s*\(You\)$/i, ""),
      hs: hostScore || 0,
      ht: hostTotal || qs.length,
      hsec: hostSec || 0,
      qs
    });
  }

  function renderFriends(el) {
    const b = S.battle;
    if (b.stage === "setup") return renderBattleSetup(el);
    if (b.stage === "lobby") return renderBattleLobby(el);
    if (b.stage === "play") return renderBattlePlay(el);
    return renderBattlePodium(el);
  }

  function renderBattleSetup(el) {
    const b = S.battle;
    const allQs = allAvailableQuestions();
    const subjects = [...new Set(allQs.map((q) => q.subject))];
    const chapters = [...new Set(allQs.map((q) => q.chapter))];
    const scopeOpts = b.mode === "subject" ? subjects : b.mode === "chapter" ? chapters : ["Mixed All"];
    if (scopeOpts.length && !scopeOpts.includes(b.scope)) b.scope = scopeOpts[0];

    const isFbMode = b.transport === "firebase";
    const isCodeMode = b.transport === "code";
    const isP2pMode = !isFbMode && !isCodeMode;

    el.innerHTML = `
      <div class="screen">
        <div class="seg-group" style="width:100%">
          <button type="button" class="seg-btn flex-1 ${isP2pMode ? "active" : ""}" id="btP2pTab">Direct P2P</button>
          <button type="button" class="seg-btn flex-1 ${isFbMode ? "active" : ""}" id="btFbTab">Firebase Live</button>
          <button type="button" class="seg-btn flex-1 ${isCodeMode ? "active" : ""}" id="btCodeTab">Offline Code</button>
        </div>

        <div class="card col">
          <div class="row-between">
            <h2 class="t-h2">${isCodeMode ? "Join with Challenge Code" : isFbMode ? "Join Firebase Room" : "Join Friend (Auto P2P)"}</h2>
            <span class="badge ${isFbMode ? "badge-pri" : "badge-ok"}">${isFbMode ? "Cloud Sync" : "Direct P2P"}</span>
          </div>
          <p class="t-xs">${isCodeMode
            ? "Paste a PW2... (includes exact questions) or PW1|... code sent via WhatsApp / Bluetooth."
            : isFbMode
              ? "Enter a 6-character room code (e.g. PW4829) — works across any phone & mobile network!"
              : "Just enter your friend's 6-character code (e.g. <strong>PW4829</strong>) — connects phone-to-phone automatically, zero copy-paste!"}</p>
          <div class="field">
            ${isCodeMode
              ? `<textarea id="btJoinInp" class="textarea mono" rows="2" placeholder="Paste PW2z.... or PW1|...">${esc(b.joinInput)}</textarea>`
              : `<input id="btJoinInp" class="input mono" value="${esc(b.joinInput)}" placeholder="${isFbMode ? "Enter 6-char code e.g. PW4829" : "Enter 6-char code e.g. PW4829"}" />`}
          </div>
          <div id="btJoinProgWrap" class="hidden"></div>
          <button type="button" class="btn btn-primary btn-full" id="btJoinBtn">${isCodeMode ? "Load Challenge & Play →" : isFbMode ? "Join Room →" : "Connect Directly →"}</button>
          ${isP2pMode ? `
            <details class="t-xs" style="margin-top:4px">
              <summary style="cursor:pointer;color:var(--muted);font-weight:600">Manual Offline P2P (no internet)</summary>
              <div class="col-sm mt-1">
                <p class="t-xs">If neither phone has internet, paste a <span class="mono">PWO1z...</span> invite code below:</p>
                <div class="row gap-2">
                  <input id="btManualInvInp" class="input mono flex-1" placeholder="Paste PWO1z.... invite" />
                  <button type="button" class="btn btn-sm" id="btManualInvBtn">Reply</button>
                </div>
              </div>
            </details>
          ` : ""}
        </div>

        ${allQs.length ? `
          <div class="card col gap-3">
            <h2 class="t-h2">${isFbMode ? "Host Firebase Live Room" : isCodeMode ? "Create Offline Challenge" : "Host Direct P2P Quiz"}</h2>

            <div class="field">
              <label>Question Selection</label>
              <div class="seg-group" style="width:100%">
                <button type="button" class="seg-btn flex-1 ${b.mode === "subject" ? "active" : ""}" data-bmode="subject">Subject</button>
                <button type="button" class="seg-btn flex-1 ${b.mode === "chapter" ? "active" : ""}" data-bmode="chapter">Chapter</button>
                <button type="button" class="seg-btn flex-1 ${b.mode === "random" ? "active" : ""}" data-bmode="random">Random</button>
              </div>
            </div>

            ${b.mode !== "random" ? `
              <div class="field">
                <label for="btScope">${b.mode === "subject" ? "Choose Subject" : "Choose Chapter"}</label>
                <select id="btScope" class="select">
                  ${scopeOpts.map((o) => `<option value="${esc(o)}" ${b.scope === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
                </select>
              </div>
            ` : ""}

            <div class="grid-3">
              <div class="field">
                <label for="btCount">Questions</label>
                <select id="btCount" class="select">
                  ${[3, 4, 5, 10, 20].map((n) => `<option value="${n}" ${b.count === n ? "selected" : ""}>${n} Qs</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="btTimer">Timer / Q</label>
                <select id="btTimer" class="select">
                  ${[15, 30, 45, 0].map((n) => `<option value="${n}" ${b.timerSec === n ? "selected" : ""}>${n ? n + "s" : "None"}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="btMax">Players</label>
                <select id="btMax" class="select">
                  ${[2, 5, 10].map((n) => `<option value="${n}" ${b.maxPlayers === n ? "selected" : ""}>${n}</option>`).join("")}
                </select>
              </div>
            </div>

            ${isP2pMode ? `
              <label class="card-muted row-between" style="cursor:pointer">
                <div class="min-w-0">
                  <p class="t-sm t-bold">Internet P2P (STUN)</p>
                  <p class="t-xs">Auto P2P enables STUN automatically for 4G/5G/Wi-Fi. This toggle applies to Manual Offline P2P invites.</p>
                </div>
                <input type="checkbox" id="btStunToggle" ${b.useStun ? "checked" : ""} />
              </label>
            ` : ""}

            <div class="banner banner-info">
              <p class="t-xs">${isFbMode
                ? "<strong>Exact questions synced via Firestore:</strong> Friends only need the 6-character code — no Excel file match required, live leaderboard works over any internet!"
                : "<strong>100% phone-to-phone:</strong> The exact bilingual (EN + HI) questions are sent directly to your friends — no Firebase, no server, and friends don't even need the same Excel file."}</p>
            </div>

            <div id="btCreateProgWrap" class="hidden"></div>
            <button type="button" class="btn btn-primary btn-lg btn-full" id="btCreateBtn">
              ${isCodeMode ? "Create Offline Challenge →" : isFbMode ? "Create Room & Get Code →" : "Host Direct P2P Room →"}
            </button>
          </div>
        ` : `
          <div class="card t-center col gap-2" style="padding:20px 16px">
            <p class="t-h3">Want to Host a Quiz?</p>
            <p class="t-xs">Import an Excel/CSV file or open a chapter first so your phone has questions to send. Joining a friend's room or invite works even with 0 chapters loaded!</p>
            <button type="button" class="btn btn-sm" id="fqGoHomeBtn">← Browse / Import Questions</button>
          </div>
        `}
      </div>
    `;

    el.querySelector("#btP2pTab").onclick = () => { b.transport = "p2p"; save(); render(); };
    el.querySelector("#btFbTab").onclick = () => { b.transport = "firebase"; save(); render(); };
    el.querySelector("#btCodeTab").onclick = () => { b.transport = "code"; save(); render(); };
    const stunCb = el.querySelector("#btStunToggle");
    if (stunCb) stunCb.onchange = () => { b.useStun = stunCb.checked; save(); };
    const goHome = el.querySelector("#fqGoHomeBtn");
    if (goHome) goHome.onclick = () => go("home");

    el.querySelectorAll("[data-bmode]").forEach((btn) => {
      btn.onclick = () => { b.mode = btn.dataset.bmode; render(); };
    });
    const sc = el.querySelector("#btScope");
    if (sc) sc.onchange = () => { b.scope = sc.value; };
    const cnt = el.querySelector("#btCount");
    if (cnt) cnt.onchange = (e) => { b.count = Number(e.target.value); };
    const tm = el.querySelector("#btTimer");
    if (tm) tm.onchange = (e) => { b.timerSec = Number(e.target.value); };
    const mx = el.querySelector("#btMax");
    if (mx) mx.onchange = (e) => { b.maxPlayers = Number(e.target.value); };
    el.querySelector("#btJoinInp").oninput = (e) => { b.joinInput = e.target.value; };

    el.querySelector("#btJoinBtn").onclick = async () => {
      const raw = el.querySelector("#btJoinInp").value.trim();
      const progBox = el.querySelector("#btJoinProgWrap");
      const joinBtn = el.querySelector("#btJoinBtn");
      if (!raw) {
        setProgressBar(progBox, 100, "Paste an invite or challenge code first.", { state: "err" });
        return;
      }

      // 1) Self-contained Offline Challenge Code (PW2z. / PW2r.) — carries exact EN+HI questions!
      if (/^PW2[zr]\./.test(raw) && P2P) {
        setProgressBar(progBox, 35, "Decoding challenge questions...", { indeterminate: true });
        const pkt = await P2P.decodePacket(raw);
        if (!pkt || pkt.prefix !== "PW2" || !pkt.data || !Array.isArray(pkt.data.qs) || !pkt.data.qs.length) {
          setProgressBar(progBox, 100, "Invalid PW2 challenge code.", { state: "err" });
          return;
        }
        const d = pkt.data;
        const expanded = d.qs.map((c) => P2P.expandQuestion(c)).filter(Boolean);
        indexQuestions(expanded);
        b.transport = "code";
        b.mode = d.m || "random";
        b.scope = d.sc || "Quiz";
        b.count = expanded.length;
        b.timerSec = d.t || 0;
        b.seed = d.sd || "PW2";
        b.roomCode = String(b.seed).slice(0, 6).toUpperCase();
        b.hostName = d.h || "Host";
        b.qIds = expanded.map((q) => q.id);
        b.joinInput = "";
        b.players = [
          { id: S.user.deviceId || "me", name: (S.user.name || "You") + " (You)", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true },
          { id: "host_code", name: d.h || "Host", lang: "EN", score: (d.hs || 0) * 100, correct: d.hs || 0, timeSec: d.hsec || 0, answered: d.ht || expanded.length, isMe: false }
        ];
        setProgressBar(progBox, 100, `Loaded ${expanded.length} questions!`, { state: "ok" });
        startBattlePlay();
        toast(`Joined ${b.hostName}'s challenge (${expanded.length} Qs)!`);
        return;
      }

      // 2) Legacy Offline Challenge Code (PW1|...)
      if (raw.startsWith("PW1|")) {
        const parsed = parseChallengeCode(raw);
        if (!parsed) { toast("Invalid challenge code format."); return; }
        b.transport = "code";
        b.mode = parsed.mode;
        b.scope = parsed.scope;
        b.count = parsed.count;
        b.timerSec = parsed.timerSec;
        b.seed = parsed.seed;
        b.roomCode = parsed.seed.slice(0, 6).toUpperCase();
        b.qIds = ensureBattleQuestions();
        b.joinInput = "";
        b.players = [
          { id: S.user.deviceId || "me", name: (S.user.name || "You") + " (You)", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true },
          { id: "host_legacy", name: parsed.hostName, lang: "EN", score: parsed.hostScore * 100, correct: parsed.hostScore, timeSec: parsed.hostSec, answered: parsed.hostTotal, isMe: false }
        ];
        startBattlePlay();
        toast(`Joined ${parsed.hostName}'s challenge!`);
        return;
      }

      // 3) Direct Live Mobile-to-Mobile WebRTC P2P Invite (PWO1z. / PWO1r.)
      if (/^PWO1[zr]\./.test(raw) && P2P) {
        joinBtn.disabled = true;
        setProgressBar(progBox, 15, "Reading host phone invite...");
        try {
          resetP2pSession();
          wireP2pHandlers();
          const myId = S.user.deviceId || S.user.uid || ("f_" + Date.now());
          const meP = { id: myId, name: S.user.name || "Friend", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true };
          const res = await P2P.acceptHostInvite(raw, meP, (pct, msg) => setProgressBar(progBox, pct, msg));
          _p2pRole = "guest";
          _p2pGuestReply = res.replyCode;
          b.transport = "p2p";
          b.roomCode = res.roomMeta.roomCode;
          b.scope = res.roomMeta.scope;
          b.mode = res.roomMeta.mode;
          b.count = res.roomMeta.count;
          b.timerSec = res.roomMeta.timerSec;
          b.hostName = res.roomMeta.hostName;
          b.joinInput = "";
          b.qIds = [];
          b.players = [
            Object.assign({}, meP, { name: meP.name + " (You)" }),
            { id: "host_wait", name: res.roomMeta.hostName, lang: "EN", score: 0, correct: 0, timeSec: 0, answered: 0, isMe: false }
          ];
          b.stage = "lobby";
          save(); render();
          toast("Send the Reply Code back to the Host phone!");
        } catch (err) {
          setProgressBar(progBox, 100, (err && err.message) || "Could not process invite.", { state: "err" });
          joinBtn.disabled = false;
        }
        return;
      }

      // 4) Auto Direct P2P (6-char room code — zero copy-paste! Firebase only swaps Offer/Answer, NO questions!)
      if (b.transport === "p2p" && /^[A-Za-z0-9]{4,16}$/.test(raw) && FB && FB.isConfigured() && S.user.uid) {
        const roomCode = raw.toUpperCase();
        joinBtn.disabled = true;
        setProgressBar(progBox, 20, `Connecting to ${roomCode}...`, { indeterminate: true });
        try {
          resetP2pSession();
          wireP2pHandlers();
          _p2pRole = "guest";
          _p2pAutoSignal = true;
          const myId = S.user.uid;
          const meP = { id: myId, name: S.user.name || "Friend", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true };
          const { room } = await FB.requestAutoP2pJoin(roomCode, meP);
          b.roomCode = roomCode;
          b.mode = room.mode || b.mode;
          b.scope = room.scope || b.scope;
          b.count = room.count || b.count;
          b.timerSec = room.timerSec != null ? room.timerSec : b.timerSec;
          b.maxPlayers = room.maxPlayers || b.maxPlayers;
          b.seed = room.seed || roomCode;
          b.joinInput = "";
          b.qIds = [];
          b.players = [Object.assign({}, meP, { name: meP.name + " (You)" })];
          addP2pTrace(`Auto P2P join requested for ${roomCode}`);

          // Wait automatically for Host's WebRTC offer, generate answer, and post it back!
          FB.subscribeMyAutoP2pSignal(
            roomCode,
            myId,
            async (sig) => {
              if (!sig || !sig.offer || _handledSignals.has("offer:" + sig.offer.slice(-16))) return;
              _handledSignals.add("offer:" + sig.offer.slice(-16));
              addP2pTrace(`Received Host offer automatically — creating answer...`);
              try {
                const res = await P2P.acceptHostInvite(sig.offer, meP, null);
                await FB.postSignalAnswer(roomCode, myId, res.replyCode);
                addP2pTrace(`Sent answer automatically — linking directly...`);
              } catch (err) {
                addP2pTrace(`Auto P2P answer error: ${(err && err.message) || err}`);
                toast((err && err.message) || "Auto P2P handshake failed.");
              }
            },
            (err) => {
              _fbRoomErr = (err && err.message) || "Signaling error";
              addP2pTrace(`Signal error: ${_fbRoomErr}`);
              scheduleFriendsRender();
            }
          );

          b.stage = "lobby";
          save(); render();
          toast(`Linking directly to ${roomCode}...`);
        } catch (err) {
          setProgressBar(progBox, 100, (err && err.message) || "Could not join P2P room.", { state: "err" });
          joinBtn.disabled = false;
        }
        return;
      }

      // 5) Firebase Live Room (6-character room code — syncs exact EN+HI questions via questionsPacked!)
      if (b.transport === "firebase" || /^[A-Za-z0-9]{4,16}$/.test(raw)) {
        if (!FB || !FB.isConfigured()) {
          setProgressBar(progBox, 100, "Firebase is not configured. Use Manual Offline P2P or Offline Code.", { state: "err" });
          return;
        }
        if (!S.user.uid) {
          setProgressBar(progBox, 100, "Sign in with Firebase first to join a live room.", { state: "err" });
          return;
        }
        const roomCode = raw.toUpperCase();
        joinBtn.disabled = true;
        setProgressBar(progBox, 30, `Joining Firebase room ${roomCode}...`, { indeterminate: true });
        try {
          resetP2pSession();
          const myId = S.user.uid;
          const meP = { id: myId, name: S.user.name || "Friend", lang: S.lang.toUpperCase() };
          const res = await FB.joinQuizRoom(roomCode, meP);
          const room = res.room || {};

          b.transport = "firebase";
          b.roomCode = roomCode;
          b.mode = room.mode || b.mode;
          b.scope = room.scope || b.scope;
          b.count = room.count || b.count;
          b.timerSec = room.timerSec != null ? room.timerSec : b.timerSec;
          b.maxPlayers = room.maxPlayers || b.maxPlayers;
          b.seed = room.seed || roomCode;
          b.joinInput = "";
          b.qIds = [];

          // Unpack exact bilingual questions directly from room doc (no matching Excel needed!)
          if (room.questionsPacked && P2P) {
            const pkt = await P2P.decodePacket(room.questionsPacked);
            if (pkt && pkt.prefix === "PWQ1" && pkt.data && Array.isArray(pkt.data.qs) && pkt.data.qs.length) {
              const expanded = pkt.data.qs.map((c) => P2P.expandQuestion(c)).filter(Boolean);
              indexQuestions(expanded);
              b.qIds = expanded.map((q) => q.id);
              addP2pTrace(`Firebase room ${roomCode}: unpacked ${expanded.length} exact EN+HI questions`);
            }
          }
          if (!b.qIds.length && Array.isArray(room.questionRefs)) {
            b.qIds = room.questionRefs.slice();
          }

          b.players = [{ id: myId, name: (S.user.name || "Friend") + " (You)", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true }];
          _p2pRole = "guest";

          FB.subscribeQuizRoom(
            roomCode,
            (updatedRoom) => {
              if (updatedRoom.status === "playing" && S.battle.stage === "lobby") {
                startBattlePlay();
                toast("Quiz started!");
              }
            },
            (list) => {
              S.battle.players = list.map((p) => Object.assign({}, p, { isMe: p.id === myId }));
              if (S.screen === "friends" && (S.battle.stage === "lobby" || S.battle.stage === "play" || S.battle.stage === "podium")) scheduleFriendsRender();
            },
            (err) => {
              _fbRoomErr = (err && err.message) || "Firestore listener error";
              toast("Room sync error: " + _fbRoomErr);
              scheduleFriendsRender();
            }
          );

          setProgressBar(progBox, 100, `Joined room ${roomCode}!`, { state: "ok" });
          b.stage = "lobby";
          save(); render();
          toast(`Joined Firebase room ${roomCode}!`);
        } catch (err) {
          setProgressBar(progBox, 100, (err && err.message) || "Could not join room.", { state: "err" });
          joinBtn.disabled = false;
        }
        return;
      }

      setProgressBar(progBox, 100, "Enter a 6-char room code (e.g. PW4829), PWO1... invite, or PW2... code.", { state: "err" });
    };

    const manualBtn = el.querySelector("#btManualInvBtn");
    if (manualBtn) manualBtn.onclick = () => {
      const mVal = (el.querySelector("#btManualInvInp") || {}).value || "";
      if (!mVal.trim()) { toast("Paste a PWO1z... invite code first."); return; }
      el.querySelector("#btJoinInp").value = mVal.trim();
      el.querySelector("#btJoinBtn").click();
    };

    const createBtn = el.querySelector("#btCreateBtn");
    if (createBtn) createBtn.onclick = async () => {
      resetP2pSession();
      const code = "PW" + String(Math.floor(1000 + Math.random() * 8999));
      b.roomCode = code;
      b.seed = code;
      b.hostName = S.user.name || "Host";
      b.qIds = ensureBattleQuestions();
      const isFb = b.transport === "firebase";
      const myId = (isFb || (b.transport === "p2p" && S.user.uid)) ? (S.user.uid || "") : (S.user.deviceId || S.user.uid || "me");
      const mePlayer = { id: myId, name: (S.user.name || "Host") + " (You)", lang: S.lang.toUpperCase(), score: 0, correct: 0, timeSec: 0, answered: 0, isMe: true };
      b.players = [mePlayer];

      if (b.transport === "p2p") {
        _p2pRole = "host";
        wireP2pHandlers();
        const cProg = el.querySelector("#btCreateProgWrap");
        // Use 1-code zero copy-paste auto-signaling when Firebase Auth is available (NO questions stored in Firebase!)
        if (FB && FB.isConfigured() && S.user.uid) {
          createBtn.disabled = true;
          setProgressBar(cProg, 35, `Creating Auto P2P code ${code}...`, { indeterminate: true });
          try {
            await FB.createQuizRoom(
              code,
              {
                mode: b.mode,
                scope: b.scope,
                count: b.qIds.length,
                timerSec: b.timerSec,
                maxPlayers: b.maxPlayers,
                seed: b.seed,
                qIds: ["p2p"], // No questions uploaded to Firebase in Direct P2P mode!
                dataVersion: S.packVersion
              },
              mePlayer
            );
            _p2pAutoSignal = true;
            addP2pTrace(`Auto P2P room ${code} ready — waiting for friend to enter code`);

            FB.subscribeAutoP2pSignals(
              code,
              async (peerId, sig) => {
                if (peerId === S.user.uid) return;
                // Step 1: Friend wrote join request -> Host creates Offer automatically
                if (!sig.offer && !_handledSignals.has("req:" + peerId)) {
                  _handledSignals.add("req:" + peerId);
                  addP2pTrace(`Friend "${sig.name || peerId}" entered code — auto-creating offer...`);
                  try {
                    const useStun = true; // Auto P2P uses internet signaling, so always enable STUN for 4G/5G/Wi-Fi
                    const res = await P2P.createHostInvite({
                      slotId: peerId,
                      peerId,
                      peerName: sig.name || "Friend",
                      hostName: S.user.name || "Host",
                      roomCode: code,
                      count: b.qIds.length,
                      mode: b.mode,
                      scope: b.scope,
                      timerSec: b.timerSec,
                      useStun
                    }, null);
                    _p2pInvites = _p2pInvites.filter((x) => x.slotId !== peerId);
                    _p2pInvites.push({ slotId: peerId, code: res.code, replyInput: "", status: "awaiting_answer", peerName: sig.name || "Friend", reason: "" });
                    await FB.postSignalOffer(code, peerId, res.code);
                    addP2pTrace(`Auto-sent offer to ${sig.name || "Friend"}`);
                    scheduleFriendsRender();
                  } catch (err) {
                    addP2pTrace(`Auto offer error: ${(err && err.message) || err}`);
                  }
                }
                // Step 2: Friend posted Answer -> Host applies Answer automatically
                if (sig.answer && !_handledSignals.has("ans:" + peerId)) {
                  _handledSignals.add("ans:" + peerId);
                  addP2pTrace(`Received answer from ${sig.name || "Friend"} — connecting directly...`);
                  try {
                    await P2P.acceptFriendReply(peerId, sig.answer);
                  } catch (err) {
                    addP2pTrace(`Auto answer error: ${(err && err.message) || err}`);
                  }
                }
              },
              (err) => {
                _fbRoomErr = (err && err.message) || "Signaling error";
                addP2pTrace(`Signal error: ${_fbRoomErr}`);
                scheduleFriendsRender();
              }
            );
            setProgressBar(cProg, 100, `Room ${code} ready!`, { state: "ok" });
          } catch (err) {
            _p2pAutoSignal = false;
            addP2pTrace(`Auto P2P unavailable (${(err && err.message) || "error"}) — manual mode active`);
            toast("Auto P2P unavailable — use Manual Offline P2P below.");
          }
        } else {
          addP2pTrace(`Manual P2P lobby ${code} ready (STUN: ${b.useStun ? "ON" : "OFF"})`);
        }
        b.stage = "lobby";
        save(); render();
      } else if (isFb) {
        const cProg = el.querySelector("#btCreateProgWrap");
        if (!FB || !FB.isConfigured()) {
          setProgressBar(cProg, 100, "Firebase is not configured. Use Direct P2P or Offline Code.", { state: "err" });
          return;
        }
        if (!myId) {
          setProgressBar(cProg, 100, "Sign in with Firebase first to host a live room.", { state: "err" });
          return;
        }
        createBtn.disabled = true;
        setProgressBar(cProg, 30, "Packing bilingual questions...", { indeterminate: true });
        try {
          let questionsPacked = "";
          if (P2P) {
            const packedQs = b.qIds.map((id) => getQ(id)).filter(Boolean).map((q) => P2P.compactQuestion(q)).filter(Boolean);
            questionsPacked = await P2P.encodePacket("PWQ1", { qs: packedQs });
          }
          setProgressBar(cProg, 65, `Creating Firebase room ${code}...`, { indeterminate: true });
          await FB.createQuizRoom(
            code,
            {
              mode: b.mode,
              scope: b.scope,
              count: b.qIds.length,
              timerSec: b.timerSec,
              maxPlayers: b.maxPlayers,
              seed: b.seed,
              qIds: b.qIds,
              questionsPacked,
              dataVersion: S.packVersion
            },
            mePlayer
          );
          _p2pRole = "host";
          FB.subscribeQuizRoom(
            code,
            () => {},
            (list) => {
              S.battle.players = list.map((p) => Object.assign({}, p, { isMe: p.id === myId }));
              if (S.screen === "friends" && (S.battle.stage === "lobby" || S.battle.stage === "play" || S.battle.stage === "podium")) scheduleFriendsRender();
            },
            (err) => {
              _fbRoomErr = (err && err.message) || "Firestore listener error";
              toast("Room sync error: " + _fbRoomErr);
              scheduleFriendsRender();
            }
          );
          setProgressBar(cProg, 100, `Room ${code} created!`, { state: "ok" });
          b.stage = "lobby";
          save(); render();
        } catch (err) {
          setProgressBar(cProg, 100, (err && err.message) || "Could not create Firebase room.", { state: "err" });
          createBtn.disabled = false;
        }
      } else {
        b.challengeCode = await buildFullChallengeCode(0, b.qIds.length, 0);
        b.stage = "lobby";
        save(); render();
      }
    };
  }

  function renderBattleLobby(el) {
    const b = S.battle;
    const isFb = b.transport === "firebase";
    const isCode = b.transport === "code";
    const isP2p = !isFb && !isCode;
    const isAutoP2p = isP2p && _p2pAutoSignal;
    const isGuest = (isP2p || isFb) && _p2pRole === "guest";
    const connectedCount = P2P ? P2P.getConnectedCount() : 0;
    const shareMsg = `Join my Parikshawala Friendly Quiz!\nMode: ${b.mode} (${b.scope}) • ${b.qIds.length || b.count} Qs\nRoom Code: ${b.roomCode}`;

    const manualHostHtml = `
      <div class="col gap-2">
        <div class="row-between">
          <h3 class="t-h3">Manual Invite (No Internet)</h3>
          <button type="button" class="btn btn-primary btn-sm" id="lbNewInvBtn">+ Invite Friend</button>
        </div>
        <p class="t-xs">${b.useStun
          ? "<strong>STUN ON:</strong> Works across different mobile networks. Send Invite Code → paste friend's Reply Code → connected!"
          : "<strong>Local mode:</strong> Both phones should be on the <strong>same Wi-Fi or Mobile Hotspot</strong> (zero Firebase)."}</p>
        <div id="lbInvProgWrap" class="hidden"></div>
        ${_p2pInvites.map((inv, idx) => `
          <div class="card-muted col gap-2">
            <div class="row-between">
              <span class="t-sm t-bold">Friend #${idx + 1}${inv.peerName ? ` (${esc(inv.peerName)})` : ""}</span>
              <span class="badge ${inv.status === "connected" ? "badge-ok" : inv.status === "error" || inv.status === "failed" ? "badge-err" : "badge-warn"}">${esc(inv.status === "connected" ? "Connected" : inv.status === "connecting" ? "Linking..." : inv.status === "failed" ? "Failed" : "Waiting reply")}</span>
            </div>
            ${inv.reason ? `<p class="t-xs t-err">${esc(inv.reason)}</p>` : ""}
            ${inv.status !== "connected" ? `
              <div class="row gap-2">
                <button type="button" class="btn btn-sm flex-1" data-copy-inv="${idx}">Copy Invite</button>
                <button type="button" class="btn btn-soft btn-sm flex-1" data-share-inv="${idx}">Share</button>
              </div>
              <div class="row gap-2">
                <input class="input mono flex-1" data-reply-inp="${idx}" value="${esc(inv.replyInput || "")}" placeholder="Paste friend's PWA1... reply" />
                <button type="button" class="btn btn-primary btn-sm" data-link-inv="${idx}">Connect</button>
              </div>
            ` : `<p class="t-xs t-ok">Questions synced directly to friend's phone!</p>`}
          </div>
        `).join("") || `<div class="card-muted t-center t-xs">Tap <strong>+ Invite Friend</strong> to generate a direct phone-to-phone code.</div>`}
      </div>
    `;

    const manualGuestHtml = `
      <div class="col gap-2">
        <p class="t-xs">${connectedCount ? "Connected! Waiting for Host to tap Start Quiz..." : "Copy and send this PWA1... code back to the Host phone. Once Host connects, questions arrive automatically!"}</p>
        ${!connectedCount && _p2pGuestReply ? `
          <div class="code-box" style="max-height:92px;overflow:auto">${esc(_p2pGuestReply)}</div>
          <div class="row gap-2">
            <button type="button" class="btn btn-primary btn-sm flex-1" id="lbCopyReplyBtn">Copy Reply Code</button>
            <button type="button" class="btn btn-soft btn-sm flex-1" id="lbShareReplyBtn">Share</button>
          </div>
        ` : connectedCount ? `<span class="badge badge-ok" style="align-self:flex-start">${b.qIds.length} exact questions received!</span>` : `<p class="t-xs t-muted">No manual reply code generated.</p>`}
      </div>
    `;

    const statusText = connectedCount
      ? `${connectedCount} phone${connectedCount > 1 ? "s" : ""} connected`
      : isAutoP2p
        ? (isGuest ? "Connecting directly to Host..." : "Waiting for friend to enter code...")
        : (isGuest ? "Waiting for Host to paste reply..." : "Waiting for friend to connect...");

    el.innerHTML = `
      <div class="screen">
        <div class="row-between">
          <div class="row gap-1">
            <span class="badge ${isP2p ? (connectedCount ? "badge-ok" : "badge-warn") : isFb ? "badge-pri" : ""}">${isAutoP2p ? "Auto P2P" : isP2p ? "Direct P2P" : isFb ? "Firebase Live" : "Offline Code"}</span>
            <span class="badge mono">${esc(b.roomCode)}</span>
          </div>
          <button type="button" class="btn btn-danger btn-sm" id="lbTopEndBtn">${isP2p ? "End P2P" : "Leave"}</button>
        </div>

        <div class="hero-card t-center">
          <p class="hero-kicker">${isFb ? "Firebase Live Room" : isAutoP2p ? "Auto Direct P2P • No Copy-Paste" : isP2p ? `Direct P2P (${b.useStun ? "STUN" : "Local Wi-Fi"})` : "Offline Challenge Ready"}</p>
          <p class="mono t-black" style="font-size:26px;letter-spacing:0.1em">${esc(b.roomCode)}</p>
          <p class="hero-sub">${esc(b.scope)} • ${b.qIds.length || b.count} Qs • ${b.timerSec ? b.timerSec + "s/Q" : "No Timer"}</p>
          ${isP2p ? `<span class="badge ${connectedCount ? "badge-ok" : "badge-warn"}" style="margin-top:8px;align-self:center">${esc(statusText)}</span>` : ""}
          ${(isFb || isAutoP2p) ? `
            <div class="row gap-2 mt-2" style="justify-content:center">
              <button type="button" class="hero-btn" id="lbCopyFbBtn">Copy Room Code</button>
              <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.18);border-color:rgba(255,255,255,0.3);color:#fff" id="lbShareFbBtn">Share Invite</button>
            </div>
          ` : ""}
        </div>

        ${(isFb || isAutoP2p) && _fbRoomErr ? `<div class="banner banner-err"><p class="t-xs">${esc(_fbRoomErr)}</p></div>` : ""}

        ${isAutoP2p ? `
          <div class="card col gap-2">
            <h2 class="t-h2">${isGuest ? (connectedCount ? "Connected Directly!" : "Auto-Connecting...") : "Zero Copy-Paste P2P"}</h2>
            <p class="t-xs">${isGuest
              ? (connectedCount
                ? `Received <strong>${b.qIds.length} exact questions</strong> directly phone-to-phone. Waiting for Host to tap <strong>Start Quiz</strong>...`
                : `Linking directly to room <strong>${esc(b.roomCode)}</strong>. Keep this screen open — no copy-paste needed!`)
              : `Ask friends to open <strong>Friendly Quiz</strong> and enter <strong>${esc(b.roomCode)}</strong>. Phones connect directly — questions never go to Firebase.`}</p>
            <details class="t-xs" style="margin-top:4px">
              <summary style="cursor:pointer;font-weight:700;color:var(--text-muted)">Manual Offline P2P (no internet fallback)</summary>
              <div style="margin-top:10px">
                ${isGuest ? manualGuestHtml : manualHostHtml}
              </div>
            </details>
          </div>
        ` : ""}

        ${isP2p && !isAutoP2p && !isGuest ? `
          <div class="card col">
            ${manualHostHtml}
          </div>
        ` : ""}

        ${isP2p && !isAutoP2p && isGuest ? `
          <div class="card col">
            <h2 class="t-h2">Send Reply Code to Host</h2>
            ${manualGuestHtml}
          </div>
        ` : ""}

        ${isCode ? `
          <div class="card col">
            <h2 class="t-h2">Share Self-Contained Challenge Code</h2>
            <p class="t-xs">This <strong>PW2...</strong> code includes the exact EN+HI questions — friends can play offline with zero server:</p>
            <div class="code-box" style="max-height:92px;overflow:auto">${esc(b.challengeCode || "")}</div>
            <div class="row gap-2">
              <button type="button" class="btn btn-primary btn-sm flex-1" id="lbCopyBtn">Copy Challenge</button>
              <button type="button" class="btn btn-soft btn-sm flex-1" id="lbInviteBtn">Share</button>
            </div>
          </div>
        ` : ""}

        <div class="card col">
          <div class="row-between">
            <h2 class="t-h2">Players (${b.players.length}/${b.maxPlayers})</h2>
            ${isFb ? `<span class="badge badge-ok">Live Sync</span>` : isP2p && connectedCount ? `<span class="badge badge-ok">P2P Live</span>` : ""}
          </div>
          <div class="col">
            ${b.players.map((p) => `
              <div class="card-muted row-between">
                <div class="row">
                  <div class="avatar">${esc((p.name || "P").slice(0, 2).toUpperCase())}</div>
                  <div>
                    <p class="t-h3">${esc(p.name)}</p>
                    <p class="t-xs">${p.isMe ? "You" : "Friend"} • Lang: ${esc(p.lang || "EN")}</p>
                  </div>
                </div>
                <span class="badge badge-ok">Ready</span>
              </div>
            `).join("")}
          </div>
        </div>

        ${isP2p ? (isAutoP2p ? `
          <div class="card col-sm">
            <details class="t-xs">
              <summary style="cursor:pointer;font-weight:700;color:var(--text-muted)">P2P Connection Trace Log</summary>
              <div class="row-between" style="margin:6px 0 4px">
                <span class="t-xs t-muted">Latest events</span>
                <button type="button" class="btn btn-sm" id="clearP2pLogBtn" style="padding:3px 8px;font-size:11px">Clear</button>
              </div>
              <pre id="p2pTraceBox" class="mono t-xs" style="max-height:110px;overflow:auto;white-space:pre-wrap;margin:0;padding:8px;border-radius:8px;background:var(--surface-2)">${esc(_p2pTraceLog.join("\n") || "Waiting for P2P activity...")}</pre>
            </details>
          </div>
        ` : `
          <div class="card col-sm">
            <div class="row-between">
              <span class="t-xs t-bold">P2P Connection Trace Log</span>
              <button type="button" class="btn btn-sm" id="clearP2pLogBtn" style="padding:3px 8px;font-size:11px">Clear</button>
            </div>
            <pre id="p2pTraceBox" class="mono t-xs" style="max-height:110px;overflow:auto;white-space:pre-wrap;margin:0;padding:8px;border-radius:8px;background:var(--surface-2)">${esc(_p2pTraceLog.join("\n") || "Waiting for P2P activity...")}</pre>
          </div>
        `) : ""}

        <div class="row gap-2">
          <button type="button" class="btn btn-danger flex-1" id="lbLeaveBtn">${isP2p ? "End P2P" : "Leave"}</button>
          ${!isGuest
            ? `<button type="button" class="btn btn-primary btn-lg flex-1" id="lbStartBtn">Start Quiz →</button>`
            : `<button type="button" class="btn btn-soft flex-1" disabled>${b.qIds.length ? "Waiting Host Start..." : "Waiting Sync..."}</button>`}
        </div>
      </div>
    `;

    const doEnd = () => {
      if (isP2p && _p2pRole === "host" && P2P) P2P.broadcast({ type: "end" });
      endFriendlyQuiz(isP2p ? "P2P connection ended." : "Left quiz room.");
    };
    const topEnd = el.querySelector("#lbTopEndBtn");
    if (topEnd) topEnd.onclick = doEnd;
    el.querySelector("#lbLeaveBtn").onclick = doEnd;

    const cpFb = el.querySelector("#lbCopyFbBtn");
    if (cpFb) cpFb.onclick = () => copyText(b.roomCode, "Room code copied!");
    const shFb = el.querySelector("#lbShareFbBtn");
    if (shFb) shFb.onclick = () => { if (!FB || !FB.shareText(shareMsg, "Parikshawala Friendly Quiz")) copyText(shareMsg, "Room invite copied!"); };
    const clrLog = el.querySelector("#clearP2pLogBtn");
    if (clrLog) clrLog.onclick = () => { _p2pTraceLog = []; const bx = el.querySelector("#p2pTraceBox"); if (bx) bx.textContent = "Cleared."; };

    const newInv = el.querySelector("#lbNewInvBtn");
    if (newInv) newInv.onclick = async () => {
      if (!P2P || !P2P.isSupported()) { toast("Direct WebRTC P2P is not supported on this browser."); return; }
      const progBox = el.querySelector("#lbInvProgWrap");
      newInv.disabled = true;
      setProgressBar(progBox, 10, "Preparing direct phone invite...");
      try {
        const res = await P2P.createHostInvite({
          hostName: S.user.name || "Host",
          roomCode: b.roomCode,
          count: b.qIds.length,
          mode: b.mode,
          scope: b.scope,
          timerSec: b.timerSec,
          useStun: !!b.useStun
        }, (pct, msg) => setProgressBar(progBox, pct, msg));
        _p2pInvites.push({ slotId: res.slotId, code: res.code, replyInput: "", status: "awaiting_answer", peerName: "", reason: "" });
        render();
        toast(res.candidateCount ? `Invite ready (${res.candidateCount} route${res.candidateCount > 1 ? "s" : ""})!` : "Invite ready (0 routes — try STUN ON or Firebase Live)");
      } catch (err) {
        setProgressBar(progBox, 100, (err && err.message) || "Could not create invite.", { state: "err" });
        newInv.disabled = false;
      }
    };

    el.querySelectorAll("[data-copy-inv]").forEach((btn) => {
      btn.onclick = () => copyText(_p2pInvites[Number(btn.dataset.copyInv)].code, "Invite code copied!");
    });
    el.querySelectorAll("[data-share-inv]").forEach((btn) => {
      btn.onclick = () => {
        const c = _p2pInvites[Number(btn.dataset.shareInv)].code;
        if (!FB || !FB.shareText(c, "Parikshawala P2P Quiz Invite")) copyText(c, "Invite code copied!");
      };
    });
    el.querySelectorAll("[data-reply-inp]").forEach((inp) => {
      inp.oninput = () => { _p2pInvites[Number(inp.dataset.replyInp)].replyInput = inp.value; };
    });
    el.querySelectorAll("[data-link-inv]").forEach((btn) => {
      btn.onclick = async () => {
        const inv = _p2pInvites[Number(btn.dataset.linkInv)];
        const progBox = el.querySelector("#lbInvProgWrap");
        if (!inv || !inv.replyInput.trim()) { toast("Paste your friend's PWA1... reply code first."); return; }
        btn.disabled = true;
        inv.reason = "";
        setProgressBar(progBox, 50, "Connecting directly to friend's phone...", { indeterminate: true });
        try {
          const info = await P2P.acceptFriendReply(inv.slotId, inv.replyInput.trim());
          inv.peerName = info.peerName;
          inv.status = "connecting";
          setProgressBar(progBox, 85, `Linking with ${info.peerName}...`, { indeterminate: true });
          render();
        } catch (err) {
          setProgressBar(progBox, 100, (err && err.message) || "Invalid reply code.", { state: "err" });
          btn.disabled = false;
        }
      };
    });

    const cpRep = el.querySelector("#lbCopyReplyBtn");
    if (cpRep) cpRep.onclick = () => copyText(_p2pGuestReply, "Reply code copied! Send it to Host.");
    const shRep = el.querySelector("#lbShareReplyBtn");
    if (shRep) shRep.onclick = () => { if (!FB || !FB.shareText(_p2pGuestReply, "Parikshawala P2P Reply")) copyText(_p2pGuestReply, "Reply code copied!"); };

    const cp = el.querySelector("#lbCopyBtn");
    if (cp) cp.onclick = () => copyText(b.challengeCode || "", "Challenge code copied!");
    const invBtn = el.querySelector("#lbInviteBtn");
    if (invBtn) invBtn.onclick = () => { if (!FB || !FB.shareText(b.challengeCode || "", "Parikshawala Offline Challenge")) copyText(b.challengeCode || "", "Challenge code copied!"); };

    const startBtn = el.querySelector("#lbStartBtn");
    if (startBtn) startBtn.onclick = () => {
      if (isP2p && P2P) {
        P2P.broadcast({ type: "start" });
      } else if (isFb && FB && FB.isConfigured()) {
        FB.startQuizRoom(b.roomCode).catch((err) => toast((err && err.message) || "Could not start Firebase room."));
      }
      startBattlePlay();
    };
  }

  function startBattlePlay() {
    const b = S.battle;
    b.idx = 0;
    b.picks = {};
    b.timeLeft = b.timerSec || 0;
    b.players.forEach((p) => {
      if (p.isMe || b.transport === "p2p" || b.transport === "firebase") {
        p.score = 0; p.correct = 0; p.timeSec = 0; p.answered = 0;
      }
    });
    b.stage = "play";
    save(); render();
  }

  function renderBattlePlay(el) {
    // Always clear previous interval so live re-renders NEVER stack timers
    if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
    const b = S.battle;
    const isP2p = b.transport === "p2p";
    const isFb = b.transport === "firebase";
    const qObj = getQ(b.qIds[b.idx]);
    if (!qObj) { b.stage = "podium"; render(); return; }
    const q = qView(qObj);
    const pick = b.picks[b.idx];
    const sorted = b.players.slice().sort((a, c) => c.score - a.score || a.timeSec - c.timeSec);
    const timerPct = b.timerSec ? Math.round((b.timeLeft / b.timerSec) * 100) : 100;

    el.innerHTML = `
      <div class="screen">
        <div class="row-between">
          <div class="row gap-1">
            <span class="badge ${isP2p ? "badge-ok" : isFb ? "badge-pri" : ""}">${isP2p ? "Direct P2P" : isFb ? "Firebase Live" : "Offline Code"}</span>
            <span class="badge mono">${esc(b.roomCode)}</span>
          </div>
          <button type="button" class="btn btn-danger btn-sm" id="btEndTopBtn">${isP2p ? "End P2P" : "Leave"}</button>
        </div>

        <div class="lb-strip">
          ${sorted.map((p, i) => `
            <div class="lb-pill ${p.isMe ? "me" : ""}">
              <strong>#${i + 1}</strong>
              <span>${esc((p.name || "P").split(" ")[0])}</span>
              <span class="t-pri t-bold">${p.score}</span>
            </div>
          `).join("")}
        </div>

        <div class="card-lg col gap-3">
          <div class="row-between">
            <span class="badge badge-pri">Q ${b.idx + 1} / ${b.qIds.length}</span>
            ${b.timerSec ? `<span class="badge ${b.timeLeft <= 8 ? "badge-err" : "badge-warn"} mono" id="btTimerTxt">${b.timeLeft}s</span>` : `<span class="badge">Untimed</span>`}
          </div>
          ${b.timerSec ? `<div class="progress ${b.timeLeft <= 8 ? "progress-err" : ""}"><div id="btTimerBar" style="width:${timerPct}%"></div></div>` : ""}

          <h1 class="q-text">${fmtBilingualQ(q)}</h1>

          <div class="col">
            ${q.options.map((opt) => {
              let cls = "";
              if (pick) {
                if (opt.key === q.ans) cls = "correct";
                else if (opt.key === pick) cls = "wrong";
              }
              return `
                <button type="button" class="option-btn ${cls}" data-bpick="${opt.key}" ${pick ? "disabled" : ""}>
                  <span class="option-key">${opt.key}</span>
                  <span class="opt-text flex-1">${fmtBilingualOpt(q, opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${pick && (q.e || (q.en && q.en.e) || (q.hi && q.hi.e)) ? `<div class="banner banner-info"><p class="t-xs">${fmtBilingualExp(q)}</p></div>` : ""}
        </div>

        <div class="row gap-2">
          <button type="button" class="btn btn-danger" id="btQuitBtn">${isP2p ? "End P2P" : "Exit"}</button>
          <button type="button" class="btn btn-primary flex-1" id="btNextBtn" ${!pick ? "disabled" : ""}>
            ${b.idx < b.qIds.length - 1 ? "Next Question →" : "Finish & See Podium →"}
          </button>
        </div>
      </div>
    `;

    if (b.timerSec && !pick) {
      battleTimer = setInterval(() => {
        if (document.hidden) return;
        b.timeLeft--;
        const tEl = document.getElementById("btTimerTxt");
        const barEl = document.getElementById("btTimerBar");
        if (tEl) tEl.textContent = Math.max(0, b.timeLeft) + "s";
        if (barEl) barEl.style.width = Math.max(0, Math.round((b.timeLeft / b.timerSec) * 100)) + "%";
        if (b.timeLeft <= 0) {
          clearInterval(battleTimer);
          battleTimer = null;
          recordBattlePick("__TIMEOUT__", q);
        }
      }, 1000);
    }

    const doEnd = () => {
      if (isP2p && _p2pRole === "host" && P2P) P2P.broadcast({ type: "end" });
      endFriendlyQuiz(isP2p ? "P2P connection ended." : "Left quiz room.");
    };
    el.querySelector("#btEndTopBtn").onclick = doEnd;
    el.querySelector("#btQuitBtn").onclick = doEnd;

    el.querySelectorAll("[data-bpick]").forEach((btn) => {
      btn.onclick = () => recordBattlePick(btn.dataset.bpick, q);
    });
    el.querySelector("#btNextBtn").onclick = async () => {
      if (b.idx < b.qIds.length - 1) {
        b.idx++;
        b.timeLeft = b.timerSec || 0;
        save(); render();
      } else {
        stopTimers();
        const me = b.players.find((p) => p.isMe);
        if (me) {
          b.challengeCode = await buildFullChallengeCode(me.correct, b.qIds.length, me.timeSec);
          b.myResultCode = buildResultCode(me);
        }
        b.stage = "podium";
        save(); render();
      }
    };
  }

  function recordBattlePick(choice, q) {
    stopTimers();
    const b = S.battle;
    b.picks[b.idx] = choice;
    const spent = b.timerSec ? Math.max(2, b.timerSec - b.timeLeft) : 9;
    const me = b.players.find((p) => p.isMe);
    if (me) {
      me.answered++;
      me.timeSec += spent;
      if (choice === q.ans) {
        me.correct++;
        me.score += 100 + Math.max(0, (b.timerSec || 20) - spent) * 2;
      }
      // Send live score either directly phone-to-phone (WebRTC) or via Firebase Firestore
      if (b.transport === "p2p" && P2P) {
        P2P.broadcast({
          type: "score",
          player: {
            id: me.id,
            name: me.name.replace(/\s*\(You\)$/i, ""),
            lang: me.lang,
            score: me.score,
            correct: me.correct,
            timeSec: me.timeSec,
            answered: me.answered
          }
        });
      } else if (b.transport === "firebase" && FB && FB.isConfigured() && S.user.uid) {
        FB.updateMyPlayerScore(b.roomCode, {
          id: S.user.uid,
          name: (me.name || S.user.name || "Player").replace(/\s*\(You\)$/i, ""),
          lang: me.lang || S.lang.toUpperCase(),
          score: me.score,
          correct: me.correct,
          timeSec: me.timeSec,
          answered: me.answered
        }).catch((err) => toast("Score sync failed: " + ((err && err.message) || "network error")));
      }
    }
    save(); render();
  }

  function renderBattlePodium(el) {
    const b = S.battle;
    const isP2p = b.transport === "p2p";
    const ranked = b.players.slice().sort((a, c) => c.score - a.score || a.timeSec - c.timeSec);
    const top = [ranked[1] || null, ranked[0] || null, ranked[2] || null];
    const me = b.players.find((p) => p.isMe) || ranked[0];
    const cCode = b.challengeCode || buildChallengeCode(me ? me.correct : 0, b.qIds.length, me ? me.timeSec : 0);
    const rCode = b.myResultCode || buildResultCode(me || { name: S.user.name, score: 0, correct: 0, timeSec: 0 });

    el.innerHTML = `
      <div class="screen">
        <div class="row-between">
          <span class="badge ${isP2p ? "badge-ok" : b.transport === "firebase" ? "badge-pri" : ""}">${b.transport === "firebase" ? `Firebase Live • ${esc(b.roomCode)}` : isP2p ? `Direct P2P • ${esc(b.roomCode)}` : "Offline Code"}</span>
          <button type="button" class="btn btn-danger btn-sm" id="podEndTopBtn">${isP2p ? "End P2P" : "Leave"}</button>
        </div>

        <div class="card-lg col gap-3">
          <div class="t-center">
            <h1 class="t-h1">Friendly Quiz Standings</h1>
            <p class="t-xs">${b.transport === "firebase" ? `Firebase Live • ${esc(b.roomCode)}` : isP2p ? "Direct P2P" : "Offline Code"} • ${esc(b.scope)} • ${b.qIds.length} Qs</p>
          </div>

          <div class="podium-wrap">
            ${top.map((p, slot) => {
              const rank = slot === 1 ? 1 : slot === 0 ? 2 : 3;
              if (!p) return `<div></div>`;
              return `
                <div class="podium-col">
                  <span class="t-xs t-bold truncate" style="max-width:92px">${esc((p.name || "P").split(" ")[0])}</span>
                  <div class="podium-block podium-${rank}">
                    <span style="font-size:16px">#${rank}</span>
                    <span style="font-size:11px;opacity:0.9">${p.score} pts</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div class="col">
            ${ranked.map((p, i) => `
              <div class="card-muted row-between">
                <div class="row">
                  <span class="badge ${i === 0 ? "badge-warn" : ""}">#${i + 1}</span>
                  <div>
                    <p class="t-h3">${esc(p.name)}</p>
                    <p class="t-xs">${p.correct}/${b.qIds.length} correct • ${p.timeSec}s total</p>
                  </div>
                </div>
                <span class="t-sm t-black t-pri">${p.score} pts</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card col">
          <h2 class="t-h2">Share Challenge / Result (Zero Firebase)</h2>
          <p class="t-xs">Share your self-contained <strong>PW2...</strong> challenge or paste a friend's <strong>PWR1|...</strong> result code:</p>
          <div class="code-box" style="max-height:84px;overflow:auto">${esc(cCode)}</div>
          <div class="row gap-2">
            <button type="button" class="btn btn-primary btn-sm flex-1" id="copyChalBtn">Copy Challenge</button>
            <button type="button" class="btn btn-soft btn-sm flex-1" id="copyResCodeBtn">Copy My Result</button>
          </div>
          <div class="row gap-2 mt-1">
            <input id="impResInp" class="input mono flex-1" placeholder="Paste PWR1|... result code" />
            <button type="button" class="btn btn-sm" id="impResBtn">Add</button>
          </div>
        </div>

        <div class="grid-2">
          <button type="button" class="btn" id="btNewRoomBtn">New Quiz</button>
          <button type="button" class="btn btn-primary" id="btRematchBtn">Rematch ↻</button>
        </div>
      </div>
    `;

    el.querySelector("#copyChalBtn").onclick = () => copyText(cCode, "Challenge code copied!");
    el.querySelector("#copyResCodeBtn").onclick = () => copyText(rCode, "Result code copied!");
    el.querySelector("#impResBtn").onclick = () => {
      const parsed = parseResultCode(el.querySelector("#impResInp").value);
      if (!parsed) { toast("Paste a valid PWR1|... result code."); return; }
      b.players.push({
        id: "imp_" + Date.now(),
        name: parsed.name,
        lang: "EN",
        score: parsed.score,
        correct: parsed.correct,
        timeSec: parsed.timeSec,
        answered: parsed.total,
        isMe: false
      });
      save(); render(); toast(`Added ${parsed.name}'s score to podium!`);
    };
    const doPodEnd = () => {
      if (isP2p && _p2pRole === "host" && P2P) P2P.broadcast({ type: "end" });
      endFriendlyQuiz(isP2p ? "P2P connection ended." : "Left quiz room.");
    };
    const podEnd = el.querySelector("#podEndTopBtn");
    if (podEnd) podEnd.onclick = doPodEnd;
    el.querySelector("#btNewRoomBtn").onclick = doPodEnd;
    el.querySelector("#btRematchBtn").onclick = () => {
      if (b.transport === "p2p" && _p2pRole === "host" && P2P) P2P.broadcast({ type: "start" });
      else if (b.transport === "firebase" && _p2pRole === "host" && FB && FB.isConfigured()) FB.startQuizRoom(b.roomCode).catch(() => {});
      startBattlePlay();
    };
  }

  /* Main Render */
  let _lastViewKey = "";
  function render() {
    if (!isSessionValid()) S.screen = "login";
    applyThemeAndFont();
    renderChrome();
    const el = document.getElementById("appMain");
    if (!el) return;
    const viewKey = `${S.screen}:${S.screen === "friends" ? S.battle.stage : ""}`;
    const isSameView = viewKey === _lastViewKey;
    const prevScroll = isSameView ? el.scrollTop : 0;
    _lastViewKey = viewKey;
    if (S.screen === "login") renderLogin(el);
    else if (S.screen === "settings") renderSettings(el);
    else if (S.screen === "home") renderHome(el);
    else if (S.screen === "quiz") renderQuiz(el);
    else if (S.screen === "results") renderResults(el);
    else if (S.screen === "bookmarks") renderBookmarks(el);
    else if (S.screen === "history") renderHistory(el);
    else if (S.screen === "profile") renderProfile(el);
    else if (S.screen === "updates") renderUpdates(el);
    else if (S.screen === "friends") renderFriends(el);
    else renderHome(el);
    if (isSameView) {
      const scr = el.firstElementChild;
      if (scr && scr.classList) scr.classList.add("no-anim");
      el.scrollTop = prevScroll;
    } else {
      el.scrollTop = 0;
      if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
    }
  }



  /* Auto-load adjacent questions.csv if served via HTTP (optional Drive pack upgrade) */
  function tryAutoLoadCsv() {
    if (location.protocol === "http:" || location.protocol === "https:") {
      fetch("questions.csv")
        .then((r) => (r.ok ? r.text() : null))
        .then((csvText) => {
          if (!csvText || S.importedCount > 0) return;
          const { items } = D.rowsToQuestions(csvText, "questions.csv");
          if (items.length) {
            const seen = new Set(S.questions.map((q) => q.en.q.toLowerCase()));
            let added = 0;
            items.forEach((it) => {
              if (!seen.has(it.en.q.toLowerCase())) {
                S.questions.push(it);
                added++;
              }
            });
            if (added > 0) {
              S.importedCount += added;
              save();
              render();
            }
          }
        })
        .catch(() => {});
    }
  }

  syncApiConfig();
  render();
  hydrateOfflineStore();
  // Quietly detect real UI version from local manifest.json or native Android shell
  (function syncBootVersion() {
    if (FB && typeof FB.getAppInfo === "function") {
      const info = FB.getAppInfo();
      if (info && info.uiVersion && isNewerVersion(info.uiVersion, S.packVersion)) {
        S.packVersion = info.uiVersion;
        save();
        renderChrome();
      }
    }
    if (location.protocol === "http:" || location.protocol === "https:") {
      fetch("manifest.json?t=" + Date.now(), { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((m) => {
          if (m && m.version && m.version !== S.packVersion) {
            S.packVersion = String(m.version);
            S.latestManifest = m;
            save();
            renderChrome();
          }
        })
        .catch(() => {});
    }
  })();
  // Restore real Firebase Auth session automatically once firebase-config.js is configured
  if (FB && FB.isConfigured()) {
    if (FB.checkRedirectResult) FB.checkRedirectResult().catch(() => {});
    FB.onAuthStateChanged(async (u) => {
      if (!u) {
        if (S.isAuthed) {
          S.isAuthed = false;
          S.user.uid = "";
          S.loginState = "signin";
          save();
          render();
        }
        return;
      }
      S.user.uid = u.uid;
      S.user.email = u.email || S.user.email;
      if (u.displayName) S.user.name = u.displayName;
      S.user.deviceId = FB.getNativeDeviceId(S.user.deviceId);
      try {
        const check = await FB.verifyAuthorizedDevice(S.user, S.user.deviceId);
        if (check.status === "approved") {
          S.isAuthed = true;
          S.registeredDeviceId = "";
          if (S.screen === "login") S.screen = "home";
          _homeCache.key = "";
          refreshRemoteSources(true);
        } else {
          S.isAuthed = false;
          S.registeredDeviceId = check.registeredDeviceId || "";
          S.loginState = check.status;
          S.screen = "login";
        }
      } catch (_) {
        S.isAuthed = false;
        S.screen = "login";
      }
      save();
      render();
    });
  }
})();
