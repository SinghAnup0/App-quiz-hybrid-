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
    if (!st.ready) return { mode: "demo" };
    const code = String(roomCode || "").toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    await roomRef.set({
      hostUid: hostPlayer.id,
      status: "waiting",
      mode: meta.mode,
      scope: meta.scope,
      count: meta.count,
      timerSec: meta.timerSec,
      maxPlayers: meta.maxPlayers,
      seed: meta.seed,
      questionRefs: meta.qIds,
      dataVersion: meta.dataVersion || "1.0.2",
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    await roomRef.collection("players").doc(hostPlayer.id).set({
      name: hostPlayer.name,
      lang: hostPlayer.lang || "EN",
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
    if (!st.ready) return { mode: "demo" };
    const code = String(roomCode || "").toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    const snap = await roomRef.get();
    if (!snap.exists) throw new Error(`Room ${code} not found.`);
    const roomData = snap.data() || {};
    await roomRef.collection("players").doc(player.id).set({
      name: player.name,
      lang: player.lang || "EN",
      score: 0,
      correct: 0,
      timeSec: 0,
      answered: 0,
      ready: true,
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
    return { mode: "live", room: roomData };
  }

  function subscribeQuizRoom(roomCode, onRoom, onPlayers) {
    clearRoomListeners();
    if (!_ready || !_db) return false;
    const code = String(roomCode || "").toUpperCase();
    const roomRef = _db.collection("quiz_rooms").doc(code);
    _roomUnsubs.push(
      roomRef.onSnapshot((doc) => {
        if (doc.exists && typeof onRoom === "function") onRoom(doc.data() || {});
      }, () => {})
    );
    _roomUnsubs.push(
      roomRef.collection("players").onSnapshot((qs) => {
        const list = [];
        qs.forEach((d) => list.push(Object.assign({ id: d.id }, d.data())));
        if (typeof onPlayers === "function") onPlayers(list);
      }, () => {})
    );
    return true;
  }

  async function startQuizRoom(roomCode) {
    if (!_ready || !_db) return { mode: "demo" };
    const code = String(roomCode || "").toUpperCase();
    await _db.collection("quiz_rooms").doc(code).update({ status: "playing" });
    return { mode: "live" };
  }

  async function updateMyPlayerScore(roomCode, player) {
    if (!_ready || !_db || !player || !player.id) return { mode: "demo" };
    const code = String(roomCode || "").toUpperCase();
    await _db.collection("quiz_rooms").doc(code).collection("players").doc(player.id).set({
      name: player.name,
      lang: player.lang || "EN",
      score: player.score || 0,
      correct: player.correct || 0,
      timeSec: player.timeSec || 0,
      answered: player.answered || 0,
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
    fetchAnnouncements
  };
})();
