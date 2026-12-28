/* Parikshawala — Firebase Auth & Firestore Bridge + Native Android Bridge
 * Automatically uses Demo/Offline mode when firebase.enabled is false or unconfigured,
 * with zero network requests and zero console errors.
 */
(function () {
  "use strict";

  const CFG = window.PW_CONFIG || {};
  const FB = CFG.firebase || {};
  const SDK_VER = FB.sdkVersion || "10.14.1";
  const ANDROID = window.ParikshawalaAndroid || null;

  let _initPromise = null;
  let _auth = null;
  let _db = null;
  let _ready = false;
  let _roomUnsubs = [];

  function hasRealConfig() {
    if (!FB.enabled || !FB.config) return false;
    const c = FB.config;
    if (!c.apiKey || !c.projectId || !c.appId) return false;
    if (String(c.apiKey).startsWith("YOUR_") || String(c.projectId).startsWith("YOUR_")) return false;
    return true;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  async function init() {
    if (!hasRealConfig()) return { mode: "demo", ready: false };
    if (_ready) return { mode: "live", ready: true, auth: _auth, db: _db };
    if (_initPromise) return _initPromise;

    _initPromise = (async () => {
      const base = `https://www.gstatic.com/firebasejs/${SDK_VER}`;
      await loadScript(`${base}/firebase-app-compat.js`);
      await loadScript(`${base}/firebase-auth-compat.js`);
      await loadScript(`${base}/firebase-firestore-compat.js`);
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(FB.config);
      }
      _auth = window.firebase.auth();
      _db = window.firebase.firestore();
      // Enable offline persistence when supported (best-effort)
      try {
        await _db.enablePersistence({ synchronizeTabs: true });
      } catch (_) {}
      _ready = true;
      return { mode: "live", ready: true, auth: _auth, db: _db };
    })().catch((err) => {
      _initPromise = null;
      return { mode: "demo", ready: false, error: err && err.message ? err.message : "Init failed" };
    });

    return _initPromise;
  }

  function getMode() {
    return hasRealConfig() ? "live" : "unconfigured";
  }

  function getNativeDeviceId(fallback) {
    try {
      if (ANDROID && typeof ANDROID.getDeviceId === "function") {
        const id = ANDROID.getDeviceId();
        if (id) return String(id);
      }
    } catch (_) {}
    if (fallback) return fallback;
    try {
      const k = "pw_device_id";
      let saved = localStorage.getItem(k);
      if (!saved) {
        const chars = "0123456789ABCDEF";
        const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * 16)]).join("");
        saved = `PW-${seg()}-${seg()}-${seg()}`;
        localStorage.setItem(k, saved);
      }
      return saved;
    } catch (_) {
      return "PW-WEB0-0000-0000";
    }
  }

  function shareText(text, title) {
    try {
      if (ANDROID && typeof ANDROID.shareText === "function") {
        ANDROID.shareText(String(text || ""), String(title || "Parikshawala"));
        return true;
      }
    } catch (_) {}
    if (navigator.share) {
      navigator.share({ title: title || "Parikshawala", text: String(text || "") }).catch(() => {});
      return true;
    }
    return false;
  }

  function checkAppUpdate() {
    if (ANDROID && typeof ANDROID.checkForUpdate === "function") {
      try {
        ANDROID.checkForUpdate();
        return { native: true };
      } catch (_) {}
    }
    return { native: false };
  }

  function getAppInfo() {
    try {
      if (ANDROID && typeof ANDROID.getAppInfo === "function") {
        return JSON.parse(ANDROID.getAppInfo());
      }
    } catch (_) {}
    return { isAndroid: false, versionName: "web", uiVersion: "" };
  }

  function requireLive(st) {
    if (!st || !st.ready) {
      throw new Error("Firebase Authentication is not configured yet. Add your Firebase Web App config in firebase-config.js.");
    }
  }

  /* ---- Auth (strict — never bypasses with a fake user) ---- */
  async function onAuthStateChanged(callback) {
    if (!hasRealConfig()) return () => {};
    const st = await init();
    if (!st.ready || !_auth) return () => {};
    return _auth.onAuthStateChanged(callback);
  }

  function getCurrentUser() {
    return (_ready && _auth) ? _auth.currentUser : null;
  }

  async function signInWithEmail(email, password) {
    const st = await init();
    requireLive(st);
    const cred = await _auth.signInWithEmailAndPassword(email, password);
    return { mode: "live", user: cred.user };
  }

  async function signUpWithEmail(email, password) {
    const st = await init();
    requireLive(st);
    const cred = await _auth.createUserWithEmailAndPassword(email, password);
    return { mode: "live", user: cred.user };
  }

  async function signInWithGoogle() {
    const st = await init();
    requireLive(st);
    if (location.protocol !== "https:" && location.protocol !== "http:") {
      throw new Error("Open https://singhanup0.github.io/App-quiz-hybrid-/web-app/ to sign in with Google.");
    }
    const provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const cred = await _auth.signInWithPopup(provider);
      return { mode: "live", user: cred.user };
    } catch (err) {
      const code = (err && err.code) || "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        await _auth.signInWithRedirect(provider);
        return { mode: "redirect", user: null };
      }
      throw err;
    }
  }

  async function checkRedirectResult() {
    if (!hasRealConfig()) return null;
    const st = await init();
    if (!st.ready || !_auth) return null;
    try {
      const res = await _auth.getRedirectResult();
      return (res && res.user) ? res.user : null;
    } catch (_) {
      return null;
    }
  }

  async function sendPasswordReset(email) {
    const st = await init();
    requireLive(st);
    await _auth.sendPasswordResetEmail(email);
    return { mode: "live" };
  }

  async function signOut() {
    if (_ready && _auth) {
      try { await _auth.signOut(); } catch (_) {}
    }
    clearRoomListeners();
  }

  /* ---- Device Lock Verification (authorized_users/{uid}) ---- */
  async function verifyAuthorizedDevice(user, deviceId) {
    if (!FB.requireDeviceApproval) return { status: "approved" };
    const st = await init();
    requireLive(st);
    if (!user || !user.uid) return { status: "disabled", deviceId };

    const ref = _db.collection("authorized_users").doc(user.uid);
    const snap = await ref.get();
    if (!snap.exists) {
      // Create a safe pending request document so admin can flip approved: true in Firestore Console
      try {
        await ref.set({
          email: user.email || "",
          displayName: user.displayName || "",
          deviceId: deviceId,
          approved: false,
          disabled: false,
          requestedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (_) {}
      return { status: "pending", deviceId };
    }
    const data = snap.data() || {};
    if (data.disabled === true) return { status: "disabled", deviceId };
    if (data.approved !== true) return { status: "pending", deviceId };
    if (data.deviceId && data.deviceId !== deviceId) {
      return { status: "mismatch", registeredDeviceId: data.deviceId, deviceId };
    }
    if (!data.deviceId) {
      try { await ref.update({ deviceId }); } catch (_) {}
    }
    return { status: "approved", deviceId };
  }

  /* ---- Reports ---- */
  async function submitQuestionReport(report, user) {
    const st = await init();
    if (!st.ready) return { synced: false, mode: "demo" };
    try {
      await _db.collection("question_reports").add({
        qId: report.qId || "",
        qPreview: report.qPreview || "",
        type: report.type || "Other",
        note: report.note || "",
        uid: (user && user.uid) || "",
        email: (user && user.email) || "",
        status: "open",
        createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
      });
      return { synced: true, mode: "live" };
    } catch (_) {
      return { synced: false, mode: "offline" };
    }
  }

  /* ---- Real-time Friendly Quiz (Firestore Spark Free — zero server) ---- */
  function clearRoomListeners() {
    _roomUnsubs.forEach((fn) => { try { fn(); } catch (_) {} });
    _roomUnsubs = [];
  }

  async function createQuizRoom(roomCode, meta, hostPlayer) {
    const st = await init();
    if (!st.ready) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    const payload = {
      hostUid: String(hostPlayer.id),
      status: "waiting",
      mode: ["subject", "chapter", "random"].includes(meta.mode) ? meta.mode : "random",
      scope: String(meta.scope || "Quiz").slice(0, 120),
      count: Math.max(1, Math.min(50, Math.round(Number(meta.count) || 1))),
      timerSec: Math.max(0, Math.min(300, Math.round(Number(meta.timerSec) || 0))),
      maxPlayers: Math.max(2, Math.min(50, Math.round(Number(meta.maxPlayers) || 5))),
      seed: String(meta.seed || code).slice(0, 64),
      questionRefs: (Array.isArray(meta.qIds) ? meta.qIds : []).slice(0, 50).map((x) => String(x)),
      dataVersion: String(meta.dataVersion || "1.0.9").slice(0, 32),
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
    };
    if (meta.questionsPacked && typeof meta.questionsPacked === "string" && meta.questionsPacked.length <= 500000) {
      payload.questionsPacked = meta.questionsPacked;
    }
    await roomRef.set(payload);
    await roomRef.collection("players").doc(String(hostPlayer.id)).set({
      name: String(hostPlayer.name || "Host").slice(0, 80),
      lang: hostPlayer.lang === "HI" ? "HI" : "EN",
      score: 0,
      correct: 0,
      timeSec: 0,
      answered: 0,
      ready: true,
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    return { mode: "live", roomCode: code };
  }

  async function joinQuizRoom(roomCode, player) {
    const st = await init();
    if (!st.ready) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    const snap = await roomRef.get();
    if (!snap.exists) throw new Error(`Room ${code} not found. Check the 6-character code.`);
    const roomData = snap.data() || {};
    await roomRef.collection("players").doc(String(player.id)).set({
      name: String(player.name || "Friend").slice(0, 80),
      lang: player.lang === "HI" ? "HI" : "EN",
      score: 0,
      correct: 0,
      timeSec: 0,
      answered: 0,
      ready: true,
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    return { mode: "live", room: roomData };
  }

  function subscribeQuizRoom(roomCode, onRoom, onPlayers, onError) {
    clearRoomListeners();
    if (!_ready || !_db) return false;
    const code = String(roomCode || "").trim().toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    const handleErr = (err) => {
      if (typeof onError === "function") onError(err);
    };
    _roomUnsubs.push(
      roomRef.onSnapshot((doc) => {
        if (doc.exists && typeof onRoom === "function") onRoom(doc.data() || {});
      }, handleErr)
    );
    _roomUnsubs.push(
      roomRef.collection("players").onSnapshot((qs) => {
        const list = [];
        qs.forEach((d) => list.push(Object.assign({ id: d.id }, d.data())));
        if (typeof onPlayers === "function") onPlayers(list);
      }, handleErr)
    );
    return true;
  }

  async function startQuizRoom(roomCode) {
    if (!_ready || !_db) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    await _db.collection("quiz_rooms").doc(code).update({ status: "playing" });
    return { mode: "live" };
  }

  async function updateMyPlayerScore(roomCode, player) {
    if (!_ready || !_db || !player || !player.id) return { mode: "demo" };
    const code = String(roomCode || "").trim().toUpperCase();
    await _db.collection("quiz_rooms").doc(code).collection("players").doc(String(player.id)).set({
      name: String(player.name || "Player").slice(0, 80),
      lang: player.lang === "HI" ? "HI" : "EN",
      score: Math.max(0, Math.min(20000, Number(player.score) || 0)),
      correct: Math.max(0, Math.min(100, Math.round(Number(player.correct) || 0))),
      timeSec: Math.max(0, Math.min(86400, Number(player.timeSec) || 0)),
      answered: Math.max(0, Math.min(100, Math.round(Number(player.answered) || 0))),
      ready: true,
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return { mode: "live" };
  }

  async function fetchAnnouncements() {
    const st = await init();
    if (!st.ready) return null;
    try {
      const qs = await _db.collection("announcements").orderBy("createdAt", "desc").limit(10).get();
      const out = [];
      qs.forEach((d) => out.push(Object.assign({ id: d.id }, d.data())));
      return out.length ? out : null;
    } catch (_) {
      return null;
    }
  }

  /* ---- Ephemeral WebRTC Auto-Signaling (zero copy-paste; Offer/Answer only, NO questions in Firebase) ---- */
  async function requestAutoP2pJoin(roomCode, myPlayer) {
    const st = await init();
    if (!st.ready) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    const snap = await roomRef.get();
    if (!snap.exists) throw new Error(`Room ${code} not found. Check the 6-character code.`);
    const sigRef = roomRef.collection("signals").doc(String(myPlayer.id));
    await sigRef.set({
      name: String(myPlayer.name || "Friend").slice(0, 80),
      lang: myPlayer.lang === "HI" ? "HI" : "EN",
      offer: "",
      answer: "",
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    return { room: snap.data() || {} };
  }

  function subscribeAutoP2pSignals(roomCode, onSignal, onError) {
    if (!_ready || !_db) return () => {};
    const code = String(roomCode || "").trim().toUpperCase();
    const unsub = _db.collection("quiz_rooms").doc(code).collection("signals").onSnapshot((qs) => {
      qs.docChanges().forEach((chg) => {
        if (chg.type === "added" || chg.type === "modified") {
          if (typeof onSignal === "function") onSignal(chg.doc.id, chg.doc.data() || {});
        }
      });
    }, (err) => {
      if (typeof onError === "function") onError(err);
    });
    _roomUnsubs.push(unsub);
    return unsub;
  }

  function subscribeMyAutoP2pSignal(roomCode, myId, onUpdate, onError) {
    if (!_ready || !_db) return () => {};
    const code = String(roomCode || "").trim().toUpperCase();
    const unsub = _db.collection("quiz_rooms").doc(code).collection("signals").doc(String(myId)).onSnapshot((doc) => {
      if (doc.exists && typeof onUpdate === "function") onUpdate(doc.data() || {});
    }, (err) => {
      if (typeof onError === "function") onError(err);
    });
    _roomUnsubs.push(unsub);
    return unsub;
  }

  async function postSignalOffer(roomCode, peerId, offerCode) {
    if (!_ready || !_db) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    await _db.collection("quiz_rooms").doc(code).collection("signals").doc(String(peerId)).set({
      offer: String(offerCode || "").slice(0, 32000),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  }

  async function postSignalAnswer(roomCode, myId, answerCode) {
    if (!_ready || !_db) throw new Error("Firebase is not ready.");
    const code = String(roomCode || "").trim().toUpperCase();
    await _db.collection("quiz_rooms").doc(code).collection("signals").doc(String(myId)).set({
      answer: String(answerCode || "").slice(0, 32000),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  }

  async function deleteAutoP2pSignal(roomCode, peerId) {
    if (!_ready || !_db) return;
    const code = String(roomCode || "").trim().toUpperCase();
    try {
      await _db.collection("quiz_rooms").doc(code).collection("signals").doc(String(peerId)).delete();
    } catch (_) {}
  }

  /* ---- Remote Default & Per-User API/URL Sources ---- */
  const ADMIN_EMAIL = "premlatajee26@gmail.com";

  function isAdminUser(user) {
    const email = String((user && user.email) || (_auth && _auth.currentUser && _auth.currentUser.email) || "").trim().toLowerCase();
    return email === ADMIN_EMAIL;
  }

  function normalizeRemoteSource(raw, idx, origin) {
    if (typeof raw === "string") {
      const u = raw.trim();
      if (!u) return null;
      return {
        id: `${origin}_${idx + 1}`,
        name: origin === "user" ? `Personal Source ${idx + 1}` : `Default Source ${idx + 1}`,
        url: u,
        type: /\.(csv|tsv)(\?|$)/i.test(u) ? "csv" : "api",
        lang: "both",
        enabled: true,
        origin
      };
    }
    if (!raw || typeof raw !== "object") return null;
    const u = String(raw.url || "").trim();
    const id = String(raw.id || `${origin}_${idx + 1}`).trim() || `${origin}_${idx + 1}`;
    const name = String(raw.name || (origin === "user" ? `Personal Source ${idx + 1}` : `Default Source ${idx + 1}`)).trim();
    const type = ["api", "csv", "excel", "drive", "link"].includes(String(raw.type || "").toLowerCase())
      ? String(raw.type).toLowerCase()
      : "api";
    const lang = ["both", "en", "hi"].includes(String(raw.lang || "").toLowerCase())
      ? String(raw.lang).toLowerCase()
      : "both";
    const enabled = raw.enabled !== false && !!u;
    return { id, name, url: u, type, lang, enabled, origin };
  }

  function extractSourceArray(data, fieldNames, origin) {
    if (!data || typeof data !== "object") return [];
    let list = null;
    for (const f of fieldNames) {
      if (Array.isArray(data[f])) { list = data[f]; break; }
    }
    if (!list) return [];
    return list.map((it, idx) => normalizeRemoteSource(it, idx, origin)).filter(Boolean);
  }

  async function fetchRemoteSources(uid) {
    const st = await init();
    if (!st.ready) return { globalSources: [], userSources: [], configured: false };
    let globalSources = [];
    let userSources = [];

    try {
      const gSnap = await _db.collection("app_config").doc("sources").get();
      if (gSnap.exists) {
        globalSources = extractSourceArray(gSnap.data(), ["sources", "defaults", "urls"], "global");
      }
    } catch (_) {}

    const targetUid = String(uid || (_auth && _auth.currentUser && _auth.currentUser.uid) || "").trim();
    if (targetUid) {
      try {
        const uSnap = await _db.collection("authorized_users").doc(targetUid).get();
        if (uSnap.exists) {
          userSources = extractSourceArray(uSnap.data(), ["customSources", "customApis", "customUrls"], "user");
        }
      } catch (_) {}
    }

    return { globalSources, userSources, configured: true };
  }

  function serializeSourceList(list, origin) {
    return (Array.isArray(list) ? list : [])
      .map((s, idx) => ({
        id: String((s && s.id) || `${origin}_${idx + 1}`).trim(),
        name: String((s && s.name) || `${origin === "user" ? "Personal" : "Default"} Source ${idx + 1}`).trim().slice(0, 80),
        url: String((s && s.url) || "").trim().slice(0, 1000),
        type: ["api", "csv", "excel", "drive", "link"].includes(String((s && s.type) || "").toLowerCase()) ? String(s.type).toLowerCase() : "api",
        lang: ["both", "en", "hi"].includes(String((s && s.lang) || "").toLowerCase()) ? String(s.lang).toLowerCase() : "both",
        enabled: !!(s && s.enabled && String(s.url || "").trim())
      }));
  }

  async function saveGlobalSources(sources) {
    const st = await init();
    requireLive(st);
    const clean = serializeSourceList(sources, "global");
    await _db.collection("app_config").doc("sources").set({
      sources: clean,
      updatedBy: (_auth && _auth.currentUser && _auth.currentUser.email) || ADMIN_EMAIL,
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return clean;
  }

  async function listAuthorizedUsers() {
    const st = await init();
    requireLive(st);
    const qs = await _db.collection("authorized_users").get();
    const out = [];
    qs.forEach((doc) => {
      const d = doc.data() || {};
      out.push({
        uid: doc.id,
        email: d.email || "",
        displayName: d.displayName || "",
        approved: d.approved === true,
        disabled: d.disabled === true,
        deviceId: d.deviceId || "",
        customSources: extractSourceArray(d, ["customSources", "customApis", "customUrls"], "user")
      });
    });
    out.sort((a, b) => (a.email || a.displayName || a.uid).localeCompare(b.email || b.displayName || b.uid));
    return out;
  }

  async function saveUserCustomSources(uid, sources) {
    const st = await init();
    requireLive(st);
    const clean = serializeSourceList(sources, "user").filter((s) => !!s.url);
    await _db.collection("authorized_users").doc(String(uid)).update({
      customSources: clean,
      sourcesUpdatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    return clean;
  }

  window.PW_FIREBASE = {
    isConfigured: hasRealConfig,
    getMode,
    init,
    onAuthStateChanged,
    getCurrentUser,
    getNativeDeviceId,
    shareText,
    checkAppUpdate,
    getAppInfo,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    checkRedirectResult,
    sendPasswordReset,
    signOut,
    verifyAuthorizedDevice,
    submitQuestionReport,
    createQuizRoom,
    joinQuizRoom,
    subscribeQuizRoom,
    clearRoomListeners,
    startQuizRoom,
    updateMyPlayerScore,
    requestAutoP2pJoin,
    subscribeAutoP2pSignals,
    subscribeMyAutoP2pSignal,
    postSignalOffer,
    postSignalAnswer,
    deleteAutoP2pSignal,
    isAdminUser,
    fetchRemoteSources,
    saveGlobalSources,
    listAuthorizedUsers,
    saveUserCustomSources,
    fetchAnnouncements
  };
})();
