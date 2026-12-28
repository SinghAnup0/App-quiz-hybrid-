/* Parikshawala Admin Console — Standalone Firebase Admin App
 * Reuses ../web-app/firebase-config.js (parikshawala-6caef).
 * Server-side security is enforced by firestore.rules (isAdmin()).
 */
(function () {
  "use strict";

  const CFG = window.PW_CONFIG || {};
  const FB_CFG = CFG.firebase || {};
  const SDK_VER = FB_CFG.sdkVersion || "10.14.1";
  const ADMIN_EMAIL = String((CFG.admin && CFG.admin.supportEmail) || "premlatajee26@gmail.com").trim().toLowerCase();

  let _auth = null;
  let _db = null;
  let _user = null;

  const S = {
    theme: localStorage.getItem("pw_admin_theme") || "light",
    tab: "defaults", // defaults | users | reports | notices
    authState: "loading", // loading | signed_out | denied | ready
    authErr: "",
    loadingData: false,
    dataErr: "",
    globalSources: [],
    globalDirty: false,
    globalTestResults: {},
    users: [],
    userSearch: "",
    userFilter: "all", // all | pending | approved | disabled | custom
    reports: [],
    reportFilter: "open", // open | resolved | all
    notices: [],
    editingNoticeId: "",
    noticeDraft: { title: "", body: "", tag: "Update", link: "" }
  };

  /* ---------------- Utilities ---------------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", S.theme === "dark" ? "dark" : "light");
  }

  function toast(msg) {
    const root = document.getElementById("toastRoot");
    if (!root) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.2s"; }, 2400);
    setTimeout(() => t.remove(), 2650);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(String(text || ""));
      toast(label || "Copied!");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = String(text || "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(label || "Copied!"); } catch (_) { toast("Copy failed"); }
      ta.remove();
    }
  }

  function fmtTime(ts) {
    if (!ts) return "—";
    try {
      const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
      if (isNaN(d.getTime())) return "—";
      return d.toLocaleString(undefined, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "—";
    }
  }

  function normalizeSource(raw, idx, origin) {
    if (typeof raw === "string") {
      const u = raw.trim();
      return {
        id: `${origin}_${idx + 1}`,
        name: origin === "user" ? `Personal Source ${idx + 1}` : `Default Source ${idx + 1}`,
        url: u,
        type: /\.(csv|tsv)(\?|$)/i.test(u) ? "csv" : "api",
        lang: "both",
        enabled: !!u
      };
    }
    if (!raw || typeof raw !== "object") return null;
    const url = String(raw.url || "").trim();
    const type = ["api", "csv", "excel", "drive", "link"].includes(String(raw.type || "").toLowerCase())
      ? String(raw.type).toLowerCase()
      : "api";
    const lang = ["both", "en", "hi"].includes(String(raw.lang || "").toLowerCase())
      ? String(raw.lang).toLowerCase()
      : "both";
    return {
      id: String(raw.id || `${origin}_${idx + 1}`).trim() || `${origin}_${idx + 1}`,
      name: String(raw.name || (origin === "user" ? `Personal Source ${idx + 1}` : `Default Source ${idx + 1}`)).trim(),
      url,
      type,
      lang,
      enabled: raw.enabled !== false && !!url
    };
  }

  function serializeSources(list, origin) {
    return (Array.isArray(list) ? list : []).map((s, idx) => {
      const url = String((s && s.url) || "").trim().slice(0, 1000);
      return {
        id: String((s && s.id) || `${origin}_${idx + 1}`).trim().slice(0, 64),
        name: String((s && s.name) || `${origin === "user" ? "Personal" : "Default"} Source ${idx + 1}`).trim().slice(0, 80),
        url,
        type: ["api", "csv", "excel", "drive", "link"].includes(String((s && s.type) || "").toLowerCase()) ? String(s.type).toLowerCase() : "api",
        lang: ["both", "en", "hi"].includes(String((s && s.lang) || "").toLowerCase()) ? String(s.lang).toLowerCase() : "both",
        enabled: !!(s && s.enabled && url)
      };
    });
  }

  function padDefaults(list) {
    const out = (list || []).slice();
    for (let i = out.length; i < 4; i++) {
      out.push({ id: `default_${i + 1}`, name: `Default Source ${i + 1}`, url: "", type: "api", lang: "both", enabled: false });
    }
    return out;
  }

  async function testSourceUrl(url, type) {
    const clean = String(url || "").trim();
    if (!/^https?:\/\//i.test(clean)) return { ok: false, msg: "Must start with http:// or https://" };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const probe = type === "api" ? `${clean}${clean.includes("?") ? "&" : "?"}action=getversion` : clean;
      const res = await fetch(probe, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return { ok: false, msg: `HTTP ${res.status}` };
      if (type === "api") {
        const data = await res.json().catch(() => null);
        const ver = data && data.version ? ` (v${data.version})` : "";
        return { ok: true, msg: `Reachable${ver}` };
      }
      return { ok: true, msg: `Reachable (HTTP ${res.status})` };
    } catch (err) {
      clearTimeout(timer);
      const msg = err && err.name === "AbortError" ? "Timed out" : "Blocked by CORS or unreachable";
      return { ok: false, msg };
    }
  }

  /* ---------------- Modal Helpers ---------------- */
  function closeModal() {
    const root = document.getElementById("modalRoot");
    if (root) root.innerHTML = "";
  }

  function confirmModal(title, message, confirmLabel, onConfirm) {
    const root = document.getElementById("modalRoot");
    root.innerHTML = `
      <div class="modal-backdrop" id="mBg">
        <div class="modal-box" style="max-width:420px">
          <h2 class="t-h2">${esc(title)}</h2>
          <p class="t-sm muted">${esc(message)}</p>
          <div class="row" style="justify-content:flex-end">
            <button type="button" class="btn btn-sm" id="mCancel">Cancel</button>
            <button type="button" class="btn btn-danger btn-sm" id="mOk">${esc(confirmLabel || "Confirm")}</button>
          </div>
        </div>
      </div>
    `;
    root.querySelector("#mCancel").onclick = closeModal;
    root.querySelector("#mBg").onclick = (e) => { if (e.target.id === "mBg") closeModal(); };
    root.querySelector("#mOk").onclick = async () => {
      closeModal();
      await onConfirm();
    };
  }

  function openUserSourcesModal(user) {
    const draft = (user.customSources || []).map((s) => Object.assign({}, s));
    if (!draft.length) {
      draft.push({ id: "u_1", name: "Personal Source 1", url: "", type: "api", lang: "both", enabled: true });
    }
    const testMap = {};

    const paint = () => {
      const root = document.getElementById("modalRoot");
      root.innerHTML = `
        <div class="modal-backdrop" id="mBg">
          <div class="modal-box">
            <div class="row-between">
              <div class="min-w-0">
                <h2 class="t-h2">Custom URLs for User</h2>
                <p class="t-xs truncate">${esc(user.displayName || "Student")} • ${esc(user.email || user.uid)}</p>
              </div>
              <button type="button" class="icon-btn" id="mClose" aria-label="Close">×</button>
            </div>
            <p class="t-xs">Assign 1 or multiple APIs/URLs exclusively to this user (<span class="mono">authorized_users/${esc(user.uid)}.customSources</span>). Empty URLs are skipped on save.</p>

            <div class="col">
              ${draft.map((s, idx) => `
                <div class="card-muted">
                  <div class="row-between">
                    <span class="t-xs t-bold">URL #${idx + 1}</span>
                    <div class="row">
                      <label class="switch">
                        <input type="checkbox" data-um-en="${idx}" ${s.enabled ? "checked" : ""} />
                        <span class="switch-track"></span>
                      </label>
                      <button type="button" class="btn btn-sm btn-danger" data-um-del="${idx}">Remove</button>
                    </div>
                  </div>
                  <div class="grid-3">
                    <div class="field">
                      <label class="label">Display Name</label>
                      <input class="input" data-um-name="${idx}" value="${esc(s.name)}" placeholder="e.g. UPPSC Special" />
                    </div>
                    <div class="field">
                      <label class="label">Type</label>
                      <select class="select" data-um-type="${idx}">
                        <option value="api" ${s.type === "api" ? "selected" : ""}>API</option>
                        <option value="csv" ${s.type === "csv" ? "selected" : ""}>CSV</option>
                        <option value="excel" ${s.type === "excel" ? "selected" : ""}>Excel</option>
                        <option value="drive" ${s.type === "drive" ? "selected" : ""}>Drive</option>
                        <option value="link" ${s.type === "link" ? "selected" : ""}>Link</option>
                      </select>
                    </div>
                    <div class="field">
                      <label class="label">Language</label>
                      <select class="select" data-um-lang="${idx}">
                        <option value="both" ${s.lang === "both" ? "selected" : ""}>EN + HI</option>
                        <option value="en" ${s.lang === "en" ? "selected" : ""}>English</option>
                        <option value="hi" ${s.lang === "hi" ? "selected" : ""}>Hindi</option>
                      </select>
                    </div>
                  </div>
                  <div class="row">
                    <input class="input mono flex-1" data-um-url="${idx}" value="${esc(s.url)}" placeholder="https://your-api.example.com/api/get-data" />
                    <button type="button" class="btn btn-sm" data-um-test="${idx}">Test</button>
                  </div>
                  ${testMap[idx] ? `<p class="t-xs ${testMap[idx].ok ? "t-ok" : "t-err"}">${esc(testMap[idx].msg)}</p>` : ""}
                </div>
              `).join("")}
            </div>

            <button type="button" class="btn btn-sm" id="umAddBtn">+ Add Another URL</button>
            <hr class="divider" />
            <div class="row" style="justify-content:flex-end">
              <button type="button" class="btn btn-sm" id="umCancelBtn">Cancel</button>
              <button type="button" class="btn btn-primary btn-sm" id="umSaveBtn">Save User URLs</button>
            </div>
          </div>
        </div>
      `;

      root.querySelector("#mBg").onclick = (e) => { if (e.target.id === "mBg") closeModal(); };
      root.querySelector("#mClose").onclick = closeModal;
      root.querySelector("#umCancelBtn").onclick = closeModal;

      root.querySelectorAll("[data-um-en]").forEach((el) => {
        el.onchange = () => { draft[Number(el.dataset.umEn)].enabled = el.checked; };
      });
      root.querySelectorAll("[data-um-name]").forEach((el) => {
        el.oninput = () => { draft[Number(el.dataset.umName)].name = el.value; };
      });
      root.querySelectorAll("[data-um-type]").forEach((el) => {
        el.onchange = () => { draft[Number(el.dataset.umType)].type = el.value; };
      });
      root.querySelectorAll("[data-um-lang]").forEach((el) => {
        el.onchange = () => { draft[Number(el.dataset.umLang)].lang = el.value; };
      });
      root.querySelectorAll("[data-um-url]").forEach((el) => {
        el.oninput = () => { draft[Number(el.dataset.umUrl)].url = el.value; };
      });
      root.querySelectorAll("[data-um-del]").forEach((el) => {
        el.onclick = () => { draft.splice(Number(el.dataset.umDel), 1); paint(); };
      });
      root.querySelectorAll("[data-um-test]").forEach((el) => {
        el.onclick = async () => {
          const idx = Number(el.dataset.umTest);
          el.disabled = true; el.textContent = "...";
          testMap[idx] = await testSourceUrl(draft[idx].url, draft[idx].type);
          paint();
        };
      });
      root.querySelector("#umAddBtn").onclick = () => {
        draft.push({ id: `u_${Date.now().toString(36)}`, name: `Personal Source ${draft.length + 1}`, url: "", type: "api", lang: "both", enabled: true });
        paint();
      };
      root.querySelector("#umSaveBtn").onclick = async () => {
        const btn = root.querySelector("#umSaveBtn");
        btn.disabled = true; btn.textContent = "Saving...";
        try {
          const cleaned = serializeSources(draft, "user").filter((x) => !!x.url);
          await _db.collection("authorized_users").doc(user.uid).update({
            customSources: cleaned,
            sourcesUpdatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
          });
          user.customSources = cleaned;
          closeModal();
          toast(`Saved ${cleaned.length} URL(s) for ${user.email || user.displayName || "user"}!`);
          render();
        } catch (err) {
          btn.disabled = false; btn.textContent = "Save User URLs";
          toast(`Save failed: ${(err && err.message) || err}`);
        }
      };
    };

    paint();
  }

  /* ---------------- Firebase Loader & Auth ---------------- */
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

  async function initFirebase() {
    if (!FB_CFG.enabled || !FB_CFG.config || !FB_CFG.config.apiKey) {
      throw new Error("Missing Firebase config in ../web-app/firebase-config.js");
    }
    const base = `https://www.gstatic.com/firebasejs/${SDK_VER}`;
    await loadScript(`${base}/firebase-app-compat.js`);
    await loadScript(`${base}/firebase-auth-compat.js`);
    await loadScript(`${base}/firebase-firestore-compat.js`);
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(FB_CFG.config);
    }
    _auth = window.firebase.auth();
    _db = window.firebase.firestore();
  }

  function isAdmin(u) {
    return !!(u && String(u.email || "").trim().toLowerCase() === ADMIN_EMAIL && u.emailVerified === true);
  }

  async function loadAllData() {
    if (!_db || !isAdmin(_user)) return;
    S.loadingData = true;
    S.dataErr = "";
    render();
    try {
      const [gSnap, uSnap, rSnap, nSnap] = await Promise.all([
        _db.collection("app_config").doc("sources").get(),
        _db.collection("authorized_users").get(),
        _db.collection("question_reports").get().catch(() => null),
        _db.collection("announcements").get().catch(() => null)
      ]);

      const gRaw = gSnap.exists ? (gSnap.data().sources || gSnap.data().defaults || gSnap.data().urls || []) : [];
      S.globalSources = padDefaults(gRaw.map((x, i) => normalizeSource(x, i, "global")).filter(Boolean));
      S.globalDirty = false;

      const users = [];
      uSnap.forEach((doc) => {
        const d = doc.data() || {};
        const rawCustom = Array.isArray(d.customSources) ? d.customSources
          : Array.isArray(d.customApis) ? d.customApis
            : Array.isArray(d.customUrls) ? d.customUrls : [];
        users.push({
          uid: doc.id,
          email: d.email || "",
          displayName: d.displayName || "",
          deviceId: d.deviceId || "",
          approved: d.approved === true,
          disabled: d.disabled === true,
          requestedAt: d.requestedAt || null,
          customSources: rawCustom.map((x, i) => normalizeSource(x, i, "user")).filter(Boolean)
        });
      });
      users.sort((a, b) => {
        // Pending first, then alphabetical by email
        const pa = !a.approved && !a.disabled ? 0 : 1;
        const pb = !b.approved && !b.disabled ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return (a.email || a.displayName || a.uid).localeCompare(b.email || b.displayName || b.uid);
      });
      S.users = users;

      const reports = [];
      if (rSnap) {
        rSnap.forEach((doc) => reports.push(Object.assign({ id: doc.id }, doc.data() || {})));
        reports.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      }
      S.reports = reports;

      const notices = [];
      if (nSnap) {
        nSnap.forEach((doc) => notices.push(Object.assign({ id: doc.id }, doc.data() || {})));
        notices.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      }
      S.notices = notices;
    } catch (err) {
      S.dataErr = (err && err.message) || "Failed to load Firestore data.";
    }
    S.loadingData = false;
    render();
  }

  /* ---------------- Auth Views ---------------- */
  function renderAuth(root) {
    const isDenied = S.authState === "denied";
    root.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <div class="row">
            <div class="brand-icon">PW</div>
            <div>
              <h1 class="t-h2">Parikshawala Admin</h1>
              <p class="t-xs">Manage APIs, users, devices, reports &amp; notices</p>
            </div>
          </div>

          ${isDenied ? `
            <div class="banner banner-err">
              <strong>Access Denied</strong><br />
              Signed in as <span class="mono">${esc(_user && _user.email)}</span>${_user && !_user.emailVerified ? " (email not verified)" : ""}.
              Only the verified admin account (<span class="mono">${esc(ADMIN_EMAIL)}</span>) can access this console.
            </div>
            <button type="button" class="btn btn-danger btn-full" id="signOutDeniedBtn">Sign Out &amp; Switch Account</button>
          ` : `
            ${S.authErr ? `<div class="banner banner-err">${esc(S.authErr)}</div>` : ""}
            <button type="button" class="btn btn-primary btn-full" id="googleBtn">Continue with Google</button>
            <div class="row" style="gap:10px">
              <hr class="divider flex-1" /><span class="t-xs">or email</span><hr class="divider flex-1" />
            </div>
            <form id="emailForm" class="col">
              <div class="field">
                <label class="label">Admin Email</label>
                <input type="email" class="input" id="admEmail" value="${esc(ADMIN_EMAIL)}" required />
              </div>
              <div class="field">
                <label class="label">Password</label>
                <input type="password" class="input" id="admPass" placeholder="Enter password" required />
              </div>
              <button type="submit" class="btn btn-full" id="emailBtn">Sign In</button>
            </form>
            <p class="t-xs" style="text-align:center">Protected by Firebase Auth &amp; <span class="mono">firestore.rules</span></p>
          `}
        </div>
      </div>
    `;

    const so = root.querySelector("#signOutDeniedBtn");
    if (so) so.onclick = () => _auth.signOut();

    const gBtn = root.querySelector("#googleBtn");
    if (gBtn) gBtn.onclick = async () => {
      S.authErr = "";
      gBtn.disabled = true; gBtn.textContent = "Opening Google...";
      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        await _auth.signInWithPopup(provider);
      } catch (err) {
        if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) {
          await _auth.signInWithRedirect(provider);
          return;
        }
        S.authErr = (err && err.message) || "Google sign-in failed.";
        render();
      }
    };

    const form = root.querySelector("#emailForm");
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      S.authErr = "";
      const email = root.querySelector("#admEmail").value.trim();
      const pass = root.querySelector("#admPass").value;
      const btn = root.querySelector("#emailBtn");
      btn.disabled = true; btn.textContent = "Signing in...";
      try {
        await _auth.signInWithEmailAndPassword(email, pass);
      } catch (err) {
        S.authErr = (err && err.message) || "Sign-in failed.";
        render();
      }
    };
  }

  /* ---------------- Tab Renderers ---------------- */
  function renderDefaultsTab() {
    return `
      <div class="card">
        <div class="row-between" style="flex-wrap:wrap">
          <div>
            <h2 class="t-h2">Default URLs &amp; APIs (All Users)</h2>
            <p class="t-xs">Stored in <span class="mono">app_config/sources</span>. Enabled URLs sync to every approved user automatically.</p>
          </div>
          <div class="row">
            ${S.globalDirty ? `<span class="badge badge-warn">Unsaved Changes</span>` : `<span class="badge badge-ok">Synced</span>`}
            <button type="button" class="btn btn-sm" id="addGlobalBtn">+ Add Slot</button>
          </div>
        </div>

        <div class="col">
          ${S.globalSources.map((s, idx) => {
            const tr = S.globalTestResults[idx];
            return `
            <div class="card-muted">
              <div class="row-between">
                <div class="row">
                  <span class="badge badge-pri">Slot #${idx + 1}</span>
                  <span class="t-xs mono">${esc(s.id)}</span>
                </div>
                <div class="row">
                  <label class="switch">
                    <input type="checkbox" data-g-en="${idx}" ${s.enabled ? "checked" : ""} />
                    <span class="switch-track"></span>
                    <span>${s.enabled ? "ON" : "OFF"}</span>
                  </label>
                  <button type="button" class="btn btn-sm btn-danger" data-g-del="${idx}">Delete</button>
                </div>
              </div>
              <div class="grid-3">
                <div class="field">
                  <label class="label">Display Name</label>
                  <input class="input" data-g-name="${idx}" value="${esc(s.name)}" placeholder="e.g. Primary MCQ API" />
                </div>
                <div class="field">
                  <label class="label">Type</label>
                  <select class="select" data-g-type="${idx}">
                    <option value="api" ${s.type === "api" ? "selected" : ""}>API</option>
                    <option value="csv" ${s.type === "csv" ? "selected" : ""}>CSV</option>
                    <option value="excel" ${s.type === "excel" ? "selected" : ""}>Excel</option>
                    <option value="drive" ${s.type === "drive" ? "selected" : ""}>Drive</option>
                    <option value="link" ${s.type === "link" ? "selected" : ""}>Link</option>
                  </select>
                </div>
                <div class="field">
                  <label class="label">Language</label>
                  <select class="select" data-g-lang="${idx}">
                    <option value="both" ${s.lang === "both" ? "selected" : ""}>EN + HI</option>
                    <option value="en" ${s.lang === "en" ? "selected" : ""}>English</option>
                    <option value="hi" ${s.lang === "hi" ? "selected" : ""}>Hindi</option>
                  </select>
                </div>
              </div>
              <div class="row">
                <input class="input mono flex-1" data-g-url="${idx}" value="${esc(s.url)}" placeholder="https://git-hub-public-mc-qwithsecure.vercel.app/api/get-data" />
                <button type="button" class="btn btn-sm" data-g-test="${idx}">Test</button>
              </div>
              ${tr ? `<p class="t-xs ${tr.ok ? "t-ok" : "t-err"}">${esc(tr.msg)}</p>` : ""}
            </div>`;
          }).join("")}
        </div>

        <button type="button" class="btn btn-primary btn-full" id="saveGlobalBtn">Save Default URLs to Firestore</button>
      </div>
    `;
  }

  function filteredUsers() {
    const q = S.userSearch.trim().toLowerCase();
    return S.users.filter((u) => {
      if (S.userFilter === "pending" && (u.approved || u.disabled)) return false;
      if (S.userFilter === "approved" && (!u.approved || u.disabled)) return false;
      if (S.userFilter === "disabled" && !u.disabled) return false;
      if (S.userFilter === "custom" && !u.customSources.some((s) => s.url)) return false;
      if (!q) return true;
      return (u.email + " " + u.displayName + " " + u.uid + " " + u.deviceId).toLowerCase().includes(q);
    });
  }

  function renderUsersTab() {
    const list = filteredUsers();
    return `
      <div class="card">
        <div class="row-between" style="flex-wrap:wrap">
          <div>
            <h2 class="t-h2">Users, Devices &amp; Per-User URLs</h2>
            <p class="t-xs">Approve students, reset devices, and assign 1 or multiple custom APIs/URLs per user.</p>
          </div>
          <span class="badge">${list.length} shown</span>
        </div>

        <input type="search" class="input" id="userSearchInp" value="${esc(S.userSearch)}" placeholder="Search by email, name, UID, or Device ID..." />

        <div class="chip-row">
          ${[
            ["all", "All"],
            ["pending", "Pending"],
            ["approved", "Approved"],
            ["disabled", "Disabled"],
            ["custom", "Has Custom URL"]
          ].map(([id, lbl]) => `<button type="button" class="chip ${S.userFilter === id ? "active" : ""}" data-uf="${id}">${lbl}</button>`).join("")}
        </div>

        <div class="col">
          ${list.map((u) => {
            const activeCustom = u.customSources.filter((s) => s.url);
            const statusBadge = u.disabled
              ? `<span class="badge badge-err">Disabled</span>`
              : u.approved
                ? `<span class="badge badge-ok">Approved</span>`
                : `<span class="badge badge-warn">Pending</span>`;
            return `
            <div class="card-muted">
              <div class="row-start" style="flex-wrap:wrap">
                <div class="col-sm flex-1 min-w-0">
                  <div class="row-wrap">
                    <span class="t-h3">${esc(u.displayName || u.email || "User")}</span>
                    ${statusBadge}
                    ${activeCustom.length ? `<span class="badge badge-pri">${activeCustom.length} Custom URL${activeCustom.length > 1 ? "s" : ""}</span>` : ""}
                  </div>
                  <p class="t-xs">${esc(u.email || "No email")} • Requested: ${esc(fmtTime(u.requestedAt))}</p>
                  <div class="row-wrap" style="margin-top:4px">
                    <button type="button" class="btn btn-sm" style="padding:2px 7px;font-size:11px" data-copy-txt="${esc(u.uid)}" data-copy-lbl="UID copied!">UID: ${esc(u.uid.slice(0, 12))}…</button>
                    <button type="button" class="btn btn-sm" style="padding:2px 7px;font-size:11px" data-copy-txt="${esc(u.deviceId || "")}" data-copy-lbl="Device ID copied!">${u.deviceId ? `Device: ${esc(u.deviceId)}` : "No Device Linked"}</button>
                  </div>
                </div>
              </div>
              <div class="row-wrap">
                <button type="button" class="btn btn-primary btn-sm" data-u-urls="${esc(u.uid)}">Manage URLs (${activeCustom.length})</button>
                ${!u.approved && !u.disabled ? `<button type="button" class="btn btn-ok btn-sm" data-u-approve="${esc(u.uid)}">Approve</button>` : ""}
                ${u.approved ? `<button type="button" class="btn btn-warn btn-sm" data-u-unapprove="${esc(u.uid)}">Set Pending</button>` : ""}
                ${u.deviceId ? `<button type="button" class="btn btn-sm" data-u-resetdev="${esc(u.uid)}">Reset Device</button>` : ""}
                <button type="button" class="btn btn-sm ${u.disabled ? "btn-ok" : "btn-danger"}" data-u-disable="${esc(u.uid)}">${u.disabled ? "Enable" : "Disable"}</button>
                <button type="button" class="btn btn-sm btn-danger" data-u-del="${esc(u.uid)}">Delete</button>
              </div>
            </div>`;
          }).join("") || `<div class="card-muted t-xs" style="text-align:center;padding:24px">No users match this filter.</div>`}
        </div>
      </div>
    `;
  }

  function renderReportsTab() {
    const list = S.reports.filter((r) => {
      if (S.reportFilter === "open") return (r.status || "open") === "open";
      if (S.reportFilter === "resolved") return r.status === "resolved";
      return true;
    });
    return `
      <div class="card">
        <div class="row-between" style="flex-wrap:wrap">
          <div>
            <h2 class="t-h2">Question Error Reports</h2>
            <p class="t-xs">Typos, wrong answers, and explanation reports submitted by students.</p>
          </div>
          <div class="chip-row">
            ${[["open", "Open"], ["resolved", "Resolved"], ["all", "All"]].map(([id, lbl]) =>
              `<button type="button" class="chip ${S.reportFilter === id ? "active" : ""}" data-rf="${id}">${lbl}</button>`
            ).join("")}
          </div>
        </div>

        <div class="col">
          ${list.map((r) => `
            <div class="card-muted">
              <div class="row-between" style="flex-wrap:wrap">
                <div class="row-wrap">
                  <span class="badge ${r.status === "resolved" ? "badge-ok" : "badge-warn"}">${esc(r.status || "open")}</span>
                  <span class="badge badge-pri">${esc(r.type || "Issue")}</span>
                  <span class="t-xs">${esc(r.email || r.uid || "Student")} • ${esc(fmtTime(r.createdAt))}</span>
                </div>
                <span class="t-xs mono">${esc(r.qId || "")}</span>
              </div>
              <p class="t-sm t-bold">${esc(r.qPreview || "No question preview")}</p>
              ${r.note ? `<p class="t-sm muted">${esc(r.note)}</p>` : ""}
              <div class="row-wrap">
                ${(r.status || "open") === "open"
                  ? `<button type="button" class="btn btn-ok btn-sm" data-rp-status="${esc(r.id)}:resolved">Mark Resolved</button>`
                  : `<button type="button" class="btn btn-warn btn-sm" data-rp-status="${esc(r.id)}:open">Reopen</button>`}
                <button type="button" class="btn btn-danger btn-sm" data-rp-del="${esc(r.id)}">Delete</button>
              </div>
            </div>
          `).join("") || `<div class="card-muted t-xs" style="text-align:center;padding:24px">No ${esc(S.reportFilter)} reports.</div>`}
        </div>
      </div>
    `;
  }

  function renderNoticesTab() {
    const nd = S.noticeDraft;
    return `
      <div class="card">
        <h2 class="t-h2">${S.editingNoticeId ? "Edit Announcement" : "Publish Announcement"}</h2>
        <form id="noticeForm" class="col">
          <div class="grid-2">
            <div class="field">
              <label class="label">Title</label>
              <input class="input" id="nTitle" value="${esc(nd.title)}" placeholder="e.g. New Polity Chapter Added" required />
            </div>
            <div class="field">
              <label class="label">Tag</label>
              <select class="select" id="nTag">
                ${["Update", "Daily Quiz", "Exam Alert", "Maintenance", "Notice"].map((tg) =>
                  `<option value="${tg}" ${nd.tag === tg ? "selected" : ""}>${tg}</option>`
                ).join("")}
              </select>
            </div>
          </div>
          <div class="field">
            <label class="label">Message</label>
            <textarea class="textarea" id="nBody" placeholder="Write a short notice for students..." required>${esc(nd.body)}</textarea>
          </div>
          <div class="field">
            <label class="label">Optional Link URL</label>
            <input class="input mono" id="nLink" value="${esc(nd.link)}" placeholder="https://..." />
          </div>
          <div class="row">
            <button type="submit" class="btn btn-primary flex-1">${S.editingNoticeId ? "Save Changes" : "Publish Notice"}</button>
            ${S.editingNoticeId ? `<button type="button" class="btn" id="nCancelEdit">Cancel</button>` : ""}
          </div>
        </form>
      </div>

      <div class="card">
        <h2 class="t-h2">Published Notices (${S.notices.length})</h2>
        <div class="col">
          ${S.notices.map((n) => `
            <div class="card-muted">
              <div class="row-between" style="flex-wrap:wrap">
                <div class="row-wrap">
                  <span class="badge badge-pri">${esc(n.tag || "Notice")}</span>
                  <span class="t-h3">${esc(n.title || "Notice")}</span>
                </div>
                <span class="t-xs">${esc(fmtTime(n.createdAt))}</span>
              </div>
              <p class="t-sm muted">${esc(n.body || n.message || "")}</p>
              ${n.link ? `<p class="t-xs mono truncate">${esc(n.link)}</p>` : ""}
              <div class="row">
                <button type="button" class="btn btn-sm" data-n-edit="${esc(n.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-n-del="${esc(n.id)}">Delete</button>
              </div>
            </div>
          `).join("") || `<div class="card-muted t-xs" style="text-align:center;padding:20px">No announcements published yet.</div>`}
        </div>
      </div>
    `;
  }

  /* ---------------- Main Render ---------------- */
  function render() {
    applyTheme();
    const root = document.getElementById("app");
    if (!root) return;

    if (S.authState === "loading") {
      root.innerHTML = `<div class="boot-screen"><div class="spinner"></div><p class="muted">Checking admin session...</p></div>`;
      return;
    }
    if (S.authState === "signed_out" || S.authState === "denied") {
      renderAuth(root);
      return;
    }

    const totalUsers = S.users.length;
    const approvedCount = S.users.filter((u) => u.approved && !u.disabled).length;
    const pendingCount = S.users.filter((u) => !u.approved && !u.disabled).length;
    const activeDefaults = S.globalSources.filter((s) => s.enabled && s.url).length;
    const openReports = S.reports.filter((r) => (r.status || "open") === "open").length;

    root.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <div class="brand-icon">PW</div>
            <div class="min-w-0">
              <p class="brand-title">Parikshawala Admin</p>
              <p class="brand-sub">${esc(_user && _user.email)} • ${esc(FB_CFG.config && FB_CFG.config.projectId)}</p>
            </div>
          </div>
          <div class="row">
            <button type="button" class="btn btn-sm" id="refreshAllBtn" ${S.loadingData ? "disabled" : ""}>↻ Refresh</button>
            <button type="button" class="icon-btn" id="themeBtn" title="Toggle Light/Dark">${S.theme === "dark" ? "☀" : "☾"}</button>
            <button type="button" class="btn btn-danger btn-sm" id="signOutBtn">Sign Out</button>
          </div>
        </div>
      </header>

      <main class="container">
        <section class="stats-grid">
          <div class="stat-card"><div class="stat-val">${totalUsers}</div><div class="stat-lbl">Total Users</div></div>
          <div class="stat-card"><div class="stat-val t-ok">${approvedCount}</div><div class="stat-lbl">Approved</div></div>
          <div class="stat-card"><div class="stat-val t-warn">${pendingCount}</div><div class="stat-lbl">Pending</div></div>
          <div class="stat-card"><div class="stat-val t-pri">${activeDefaults}</div><div class="stat-lbl">Active Default URLs</div></div>
          <div class="stat-card"><div class="stat-val ${openReports ? "t-err" : ""}">${openReports}</div><div class="stat-lbl">Open Reports</div></div>
        </section>

        ${S.dataErr ? `<div class="banner banner-err">${esc(S.dataErr)}</div>` : ""}

        <nav class="tabs" aria-label="Admin sections">
          <button type="button" class="tab-btn ${S.tab === "defaults" ? "active" : ""}" data-tab="defaults">Default URLs <span class="tab-count">${activeDefaults}</span></button>
          <button type="button" class="tab-btn ${S.tab === "users" ? "active" : ""}" data-tab="users">Users &amp; URLs <span class="tab-count">${totalUsers}</span></button>
          <button type="button" class="tab-btn ${S.tab === "reports" ? "active" : ""}" data-tab="reports">Reports <span class="tab-count">${openReports}</span></button>
          <button type="button" class="tab-btn ${S.tab === "notices" ? "active" : ""}" data-tab="notices">Notices <span class="tab-count">${S.notices.length}</span></button>
        </nav>

        ${S.loadingData ? `<div class="card" style="align-items:center;padding:36px"><div class="spinner"></div><p class="t-xs">Loading Firestore data...</p></div>` :
          S.tab === "defaults" ? renderDefaultsTab() :
          S.tab === "users" ? renderUsersTab() :
          S.tab === "reports" ? renderReportsTab() :
          renderNoticesTab()}
      </main>
    `;

    bindEvents(root);
  }

  function bindEvents(root) {
    root.querySelector("#themeBtn").onclick = () => {
      S.theme = S.theme === "dark" ? "light" : "dark";
      localStorage.setItem("pw_admin_theme", S.theme);
      applyTheme();
      render();
    };
    root.querySelector("#refreshAllBtn").onclick = () => loadAllData();
    root.querySelector("#signOutBtn").onclick = () => _auth.signOut();
    root.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => { S.tab = btn.dataset.tab; render(); };
    });

    /* --- Defaults Tab --- */
    const markDirty = () => { S.globalDirty = true; };
    root.querySelectorAll("[data-g-en]").forEach((el) => {
      el.onchange = () => { S.globalSources[Number(el.dataset.gEn)].enabled = el.checked; markDirty(); render(); };
    });
    root.querySelectorAll("[data-g-name]").forEach((el) => {
      el.oninput = () => { S.globalSources[Number(el.dataset.gName)].name = el.value; markDirty(); };
    });
    root.querySelectorAll("[data-g-type]").forEach((el) => {
      el.onchange = () => { S.globalSources[Number(el.dataset.gType)].type = el.value; markDirty(); };
    });
    root.querySelectorAll("[data-g-lang]").forEach((el) => {
      el.onchange = () => { S.globalSources[Number(el.dataset.gLang)].lang = el.value; markDirty(); };
    });
    root.querySelectorAll("[data-g-url]").forEach((el) => {
      el.oninput = () => { S.globalSources[Number(el.dataset.gUrl)].url = el.value; markDirty(); };
    });
    root.querySelectorAll("[data-g-del]").forEach((el) => {
      el.onclick = () => {
        const idx = Number(el.dataset.gDel);
        S.globalSources.splice(idx, 1);
        S.globalTestResults = {};
        markDirty();
        render();
      };
    });
    root.querySelectorAll("[data-g-test]").forEach((el) => {
      el.onclick = async () => {
        const idx = Number(el.dataset.gTest);
        el.disabled = true; el.textContent = "...";
        S.globalTestResults[idx] = await testSourceUrl(S.globalSources[idx].url, S.globalSources[idx].type);
        render();
      };
    });
    const addG = root.querySelector("#addGlobalBtn");
    if (addG) addG.onclick = () => {
      S.globalSources.push({
        id: `default_${Date.now().toString(36)}`,
        name: `Default Source ${S.globalSources.length + 1}`,
        url: "",
        type: "api",
        lang: "both",
        enabled: true
      });
      markDirty();
      render();
    };
    const saveG = root.querySelector("#saveGlobalBtn");
    if (saveG) saveG.onclick = async () => {
      saveG.disabled = true; saveG.textContent = "Saving...";
      try {
        const clean = serializeSources(S.globalSources, "global");
        await _db.collection("app_config").doc("sources").set({
          sources: clean,
          updatedBy: _user.email || ADMIN_EMAIL,
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        S.globalSources = padDefaults(clean);
        S.globalDirty = false;
        toast("Default URLs saved to Firestore!");
        render();
      } catch (err) {
        saveG.disabled = false; saveG.textContent = "Save Default URLs to Firestore";
        toast(`Save failed: ${(err && err.message) || err}`);
      }
    };

    /* --- Users Tab --- */
    const uSearch = root.querySelector("#userSearchInp");
    if (uSearch) uSearch.oninput = (e) => {
      S.userSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const inp = document.getElementById("userSearchInp");
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
    };
    root.querySelectorAll("[data-uf]").forEach((btn) => {
      btn.onclick = () => { S.userFilter = btn.dataset.uf; render(); };
    });
    root.querySelectorAll("[data-copy-txt]").forEach((btn) => {
      btn.onclick = () => copyText(btn.dataset.copyTxt, btn.dataset.copyLbl);
    });
    root.querySelectorAll("[data-u-urls]").forEach((btn) => {
      btn.onclick = () => {
        const u = S.users.find((x) => x.uid === btn.dataset.uUrls);
        if (u) openUserSourcesModal(u);
      };
    });
    const updateUser = async (uid, patch, msg) => {
      try {
        await _db.collection("authorized_users").doc(uid).update(patch);
        const u = S.users.find((x) => x.uid === uid);
        if (u) Object.assign(u, patch);
        toast(msg);
        render();
      } catch (err) {
        toast(`Failed: ${(err && err.message) || err}`);
      }
    };
    root.querySelectorAll("[data-u-approve]").forEach((btn) => {
      btn.onclick = () => updateUser(btn.dataset.uApprove, { approved: true, disabled: false }, "User approved!");
    });
    root.querySelectorAll("[data-u-unapprove]").forEach((btn) => {
      btn.onclick = () => updateUser(btn.dataset.uUnapprove, { approved: false }, "User moved to Pending.");
    });
    root.querySelectorAll("[data-u-disable]").forEach((btn) => {
      btn.onclick = () => {
        const u = S.users.find((x) => x.uid === btn.dataset.uDisable);
        if (!u) return;
        const next = !u.disabled;
        updateUser(u.uid, { disabled: next }, next ? "User disabled." : "User enabled.");
      };
    });
    root.querySelectorAll("[data-u-resetdev]").forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.dataset.uResetdev;
        confirmModal("Reset Device ID?", "This clears the user's locked Device ID so they can sign in from a new phone.", "Reset Device", () =>
          updateUser(uid, { deviceId: "" }, "Device ID cleared!")
        );
      };
    });
    root.querySelectorAll("[data-u-del]").forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.dataset.uDel;
        const u = S.users.find((x) => x.uid === uid);
        confirmModal("Delete User Record?", `Remove ${u ? (u.email || u.uid) : uid} from authorized_users? They will need to request approval again.`, "Delete", async () => {
          try {
            await _db.collection("authorized_users").doc(uid).delete();
            S.users = S.users.filter((x) => x.uid !== uid);
            toast("User record deleted.");
            render();
          } catch (err) {
            toast(`Delete failed: ${(err && err.message) || err}`);
          }
        });
      };
    });

    /* --- Reports Tab --- */
    root.querySelectorAll("[data-rf]").forEach((btn) => {
      btn.onclick = () => { S.reportFilter = btn.dataset.rf; render(); };
    });
    root.querySelectorAll("[data-rp-status]").forEach((btn) => {
      btn.onclick = async () => {
        const [id, status] = btn.dataset.rpStatus.split(":");
        try {
          await _db.collection("question_reports").doc(id).update({ status });
          const r = S.reports.find((x) => x.id === id);
          if (r) r.status = status;
          toast(status === "resolved" ? "Marked resolved." : "Report reopened.");
          render();
        } catch (err) {
          toast(`Failed: ${(err && err.message) || err}`);
        }
      };
    });
    root.querySelectorAll("[data-rp-del]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.rpDel;
        confirmModal("Delete Report?", "Permanently delete this question report?", "Delete", async () => {
          try {
            await _db.collection("question_reports").doc(id).delete();
            S.reports = S.reports.filter((x) => x.id !== id);
            toast("Report deleted.");
            render();
          } catch (err) {
            toast(`Delete failed: ${(err && err.message) || err}`);
          }
        });
      };
    });

    /* --- Notices Tab --- */
    const nTitle = root.querySelector("#nTitle");
    const nTag = root.querySelector("#nTag");
    const nBody = root.querySelector("#nBody");
    const nLink = root.querySelector("#nLink");
    if (nTitle) nTitle.oninput = () => { S.noticeDraft.title = nTitle.value; };
    if (nTag) nTag.onchange = () => { S.noticeDraft.tag = nTag.value; };
    if (nBody) nBody.oninput = () => { S.noticeDraft.body = nBody.value; };
    if (nLink) nLink.oninput = () => { S.noticeDraft.link = nLink.value; };
    const nCancel = root.querySelector("#nCancelEdit");
    if (nCancel) nCancel.onclick = () => {
      S.editingNoticeId = "";
      S.noticeDraft = { title: "", body: "", tag: "Update", link: "" };
      render();
    };
    const nForm = root.querySelector("#noticeForm");
    if (nForm) nForm.onsubmit = async (e) => {
      e.preventDefault();
      const title = S.noticeDraft.title.trim();
      const body = S.noticeDraft.body.trim();
      if (!title || !body) { toast("Title and message are required."); return; }
      try {
        const payload = {
          title,
          body,
          message: body,
          tag: S.noticeDraft.tag || "Update",
          link: S.noticeDraft.link.trim(),
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        };
        if (S.editingNoticeId) {
          await _db.collection("announcements").doc(S.editingNoticeId).update(payload);
          toast("Announcement updated!");
        } else {
          payload.createdAt = window.firebase.firestore.FieldValue.serverTimestamp();
          await _db.collection("announcements").add(payload);
          toast("Announcement published!");
        }
        S.editingNoticeId = "";
        S.noticeDraft = { title: "", body: "", tag: "Update", link: "" };
        await loadAllData();
      } catch (err) {
        toast(`Failed: ${(err && err.message) || err}`);
      }
    };
    root.querySelectorAll("[data-n-edit]").forEach((btn) => {
      btn.onclick = () => {
        const n = S.notices.find((x) => x.id === btn.dataset.nEdit);
        if (!n) return;
        S.editingNoticeId = n.id;
        S.noticeDraft = { title: n.title || "", body: n.body || n.message || "", tag: n.tag || "Update", link: n.link || "" };
        render();
      };
    });
    root.querySelectorAll("[data-n-del]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.nDel;
        confirmModal("Delete Notice?", "Remove this announcement from all users?", "Delete", async () => {
          try {
            await _db.collection("announcements").doc(id).delete();
            S.notices = S.notices.filter((x) => x.id !== id);
            toast("Notice deleted.");
            render();
          } catch (err) {
            toast(`Delete failed: ${(err && err.message) || err}`);
          }
        });
      };
    });
  }

  /* ---------------- Boot ---------------- */
  (async function boot() {
    applyTheme();
    render();
    try {
      await initFirebase();
      _auth.getRedirectResult().catch(() => {});
      _auth.onAuthStateChanged((u) => {
        _user = u || null;
        if (!u) {
          S.authState = "signed_out";
          render();
          return;
        }
        if (!isAdmin(u)) {
          S.authState = "denied";
          render();
          return;
        }
        S.authState = "ready";
        loadAllData();
      });
    } catch (err) {
      S.authState = "signed_out";
      S.authErr = (err && err.message) || "Failed to initialize Firebase.";
      render();
    }
  })();
})();
