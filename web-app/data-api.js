/* Parikshawala — Swappable Question Data Adapter
 * Currently wired to: https://git-hub-public-mc-qwithsecure.vercel.app/api/get-data
 * To switch data backends later (e.g., catalog.json / Drive / new schema), only update this file.
 */
(function () {
  "use strict";

  const CFG = window.PW_CONFIG || {};
  const API_CFG = CFG.dataApi || {};
  let customBaseUrl = String(API_CFG.baseUrl || "").trim().replace(/\/+$/, "");
  const BAD_CELL_RE = /^#(VALUE!|N\/A|REF!|NAME\?|DIV\/0!|NUM!|NULL!)$/i;

  function getBaseUrl() {
    return customBaseUrl;
  }

  function setBaseUrl(url) {
    const cleanUrl = String(url || "").trim().replace(/\/+$/, "");
    customBaseUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : "";
    return customBaseUrl;
  }

  function isConfigured() {
    return !!customBaseUrl;
  }

  function urlHash(u) {
    const s = String(u || "").trim().replace(/\/+$/, "").toLowerCase();
    if (!s) return "none";
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function getCacheTag() {
    return urlHash(customBaseUrl);
  }

  function keyDir(path) { return `dir:${getCacheTag()}:${path}`; }
  function keyChapters(fileId) { return `chapters:${getCacheTag()}:${fileId}`; }
  function keyQs(fileId, chIdx) { return `qs:${getCacheTag()}:${fileId}:${chIdx}`; }
  function keyVer() { return `api:version:${getCacheTag()}`; }

  function clean(v) {
    const s = String(v == null ? "" : v).trim();
    return BAD_CELL_RE.test(s) ? "" : s;
  }

  function normAns(raw) {
    let a = clean(raw).toUpperCase().replace(/[().\s:]/g, "").replace(/^(OPTION|OPT|ANS|ANSWER|CORRECT)/, "");
    const hiMap = { "ए": "A", "अ": "A", "बी": "B", "ब": "B", "सी": "C", "स": "C", "डी": "D", "द": "D", "ई": "E" };
    if (hiMap[a]) return hiMap[a];
    if ("12345".includes(a) && a.length === 1) return "ABCDE"[Number(a) - 1];
    if (a.length > 1 && "ABCDE".includes(a[0]) && !/[A-Z]/.test(a[1])) return a[0];
    return "ABCDE".includes(a) && a.length === 1 ? a : "";
  }

  function rootPathForLang(lang) {
    return lang === "hi" ? (API_CFG.hindiRoot || "data/Hindi") : (API_CFG.englishRoot || "data/English");
  }

  function store() {
    return window.PW_STORE || null;
  }

  async function apiJson(params) {
    if (!customBaseUrl) {
      throw new Error("No API URL configured. Add one in Settings → Sources.");
    }
    const url = customBaseUrl + "?" + new URLSearchParams(params).toString();
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.error) {
      throw new Error((data && (data.message || data.error)) || `API error (HTTP ${res.status})`);
    }
    return data;
  }

  async function fetchVersion() {
    if (!customBaseUrl) return null;
    try {
      const data = await apiJson({ action: "getversion" });
      if (data.version && store()) {
        await store().set(keyVer(), String(data.version));
      }
      return data.version || null;
    } catch (_) {
      return store() ? await store().get(keyVer()) : null;
    }
  }

  /** Browse a folder path. Uses cache first when offline, or fresh fetch when forceRefresh=true. */
  async function exploreFolder(path, lang, email, forceRefresh) {
    const targetPath = path || rootPathForLang(lang);
    const cacheKey = keyDir(targetPath);
    const st = store();

    if (!forceRefresh && st) {
      const cached = await st.get(cacheKey);
      if (cached && Array.isArray(cached.folders) && Array.isArray(cached.files)) {
        return { folders: cached.folders, files: cached.files, fromCache: true, updatedAt: cached.updatedAt || "" };
      }
    }

    try {
      const data = await apiJson({
        action: "exploreFolder",
        path: targetPath,
        userEmail: email || "",
        lang: lang || "en"
      });
      const result = {
        folders: Array.isArray(data.folders) ? data.folders : [],
        files: Array.isArray(data.files) ? data.files : [],
        updatedAt: new Date().toISOString()
      };
      if (st) await st.set(cacheKey, result);
      return Object.assign({ fromCache: false }, result);
    } catch (err) {
      if (st) {
        const cached = await st.get(cacheKey);
        if (cached && Array.isArray(cached.folders) && Array.isArray(cached.files)) {
          return { folders: cached.folders, files: cached.files, fromCache: true, offlineFallback: true, updatedAt: cached.updatedAt || "" };
        }
      }
      throw err;
    }
  }

  /** Get chapter names array for a .json file path (e.g. "data/English/Polity.json"). */
  async function getChapters(fileId, lang, email, forceRefresh) {
    const cacheKey = keyChapters(fileId);
    const st = store();

    if (!forceRefresh && st) {
      const cached = await st.get(cacheKey);
      if (cached && Array.isArray(cached.chapters)) {
        return { chapters: cached.chapters, fromCache: true, updatedAt: cached.updatedAt || "" };
      }
    }

    try {
      const data = await apiJson({
        action: "getChapters",
        path: fileId,
        userEmail: email || "",
        lang: lang || "en"
      });
      const chapters = Array.isArray(data) ? data.map((c) => String(c || "").trim()).filter(Boolean) : [];
      const result = { chapters, updatedAt: new Date().toISOString() };
      if (st) await st.set(cacheKey, result);
      return Object.assign({ fromCache: false }, result);
    } catch (err) {
      if (st) {
        const cached = await st.get(cacheKey);
        if (cached && Array.isArray(cached.chapters)) {
          return { chapters: cached.chapters, fromCache: true, offlineFallback: true, updatedAt: cached.updatedAt || "" };
        }
      }
      throw err;
    }
  }

  function normalizeQuestion(raw, idx, meta) {
    if (!raw || typeof raw !== "object") return null;
    const opts = {
      A: clean(raw.OptionA ?? raw["Option A"] ?? raw.optionA),
      B: clean(raw.OptionB ?? raw["Option B"] ?? raw.optionB),
      C: clean(raw.OptionC ?? raw["Option C"] ?? raw.optionC),
      D: clean(raw.OptionD ?? raw["Option D"] ?? raw.optionD),
      E: clean(raw.OptionE ?? raw["Option E"] ?? raw.optionE)
    };
    const qText = clean(raw.Question ?? raw.question);
    const ans = normAns(raw.Answer ?? raw.answer);
    if (!qText || !ans || !opts[ans]) return null;

    const exp = clean(raw.Explanation ?? raw.explanation);
    const examTag = [clean(raw.Exam ?? raw.exam), clean(raw.Year ?? raw.year)].filter(Boolean).join(" • ");
    const slug = (getCacheTag() + "_" + meta.fileId + "_" + meta.chapterIndex + "_" + idx).replace(/[^a-zA-Z0-9]+/g, "_");
    const obj = { q: qText, o: opts, e: exp };

    return {
      id: "api_" + slug,
      folderId: "api",
      fileId: meta.fileId,
      subject: meta.subject || "General",
      chapter: meta.chapterName || "Chapter",
      exam: examTag,
      en: obj,
      hi: obj,
      ans
    };
  }

  /**
   * Fetch all questions for one chapter (note: chapterIndex is 1-based on Vercel API!).
   * Supports both full-array responses and sparse sliding-window responses (where each
   * call populates a small window of indices around `currentIndex` and leaves others null).
   * Saves permanently in IndexedDB for offline revision & bookmarking.
   */
  async function getQuestions(fileId, chapterIndex1Based, chapterName, subjectName, lang, email, forceRefresh, onProgress) {
    const cacheKey = keyQs(fileId, chapterIndex1Based);
    const st = store();

    if (!forceRefresh && st) {
      const cached = await st.get(cacheKey);
      if (cached && Array.isArray(cached.items) && cached.items.length && cached.complete !== false) {
        return {
          items: cached.items,
          total: cached.total || cached.items.length,
          expectedTotal: cached.expectedTotal || cached.total || cached.items.length,
          skipped: cached.skipped || 0,
          fromCache: true
        };
      }
    }

    try {
      const meta = { fileId, chapterIndex: chapterIndex1Based, chapterName, subject: subjectName };
      const byIdx = new Map();
      let totalExpected = 0;

      const absorb = (arr) => {
        if (!Array.isArray(arr)) return 0;
        let added = 0;
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          if (item && typeof item === "object" && !byIdx.has(i)) {
            byIdx.set(i, item);
            added++;
          }
        }
        return added;
      };

      const fetchAt = async (cursor) => {
        const res = await apiJson({
          action: "getQuestions",
          path: fileId,
          chapterIndex: String(chapterIndex1Based),
          currentIndex: String(cursor),
          userEmail: email || "",
          lang: lang || "en"
        });
        const chunk = Array.isArray(res.questions) ? res.questions : [];
        if (typeof res.totalQuestions === "number" && res.totalQuestions > totalExpected) {
          totalExpected = res.totalQuestions;
        }
        if (!totalExpected && chunk.length > totalExpected) {
          totalExpected = chunk.length;
        }
        absorb(chunk);
        return chunk;
      };

      // 1) Initial request at index 0 to discover totalQuestions & window shape
      const firstChunk = await fetchAt(0);
      if (typeof onProgress === "function" && totalExpected) {
        onProgress(byIdx.size, totalExpected);
      }

      // 2) If API returned a sparse window, fetch all remaining windows in small parallel batches
      if (totalExpected > 0 && byIdx.size < totalExpected) {
        // Measure window span from the first response (Vercel API currently returns a 5-item window centered at currentIndex)
        const nonNullIndices = Array.from(byIdx.keys()).sort((a, b) => a - b);
        const winSize = Math.max(1, nonNullIndices.length || 5);
        const half = Math.floor(winSize / 2);

        const queue = [];
        const queued = new Set([0]);
        for (let start = 0; start < totalExpected; start += winSize) {
          let hasMissing = false;
          const end = Math.min(totalExpected, start + winSize);
          for (let j = start; j < end; j++) {
            if (!byIdx.has(j)) { hasMissing = true; break; }
          }
          if (!hasMissing) continue;
          const center = Math.min(start + half, totalExpected - 1);
          if (!queued.has(center)) {
            queued.add(center);
            queue.push(center);
          }
        }

        // Bounded concurrency (5) keeps 104-Q chapters around ~2-3s without hammering Vercel
        const CONCURRENCY = 5;
        let cursorPos = 0;
        let requestsUsed = 1;
        const MAX_REQUESTS = Math.min(200, Math.ceil(totalExpected / Math.max(1, winSize)) + 20);

        const runWorker = async () => {
          while (cursorPos < queue.length && requestsUsed < MAX_REQUESTS) {
            const targetIdx = queue[cursorPos++];
            requestsUsed++;
            await fetchAt(targetIdx);
            if (typeof onProgress === "function") {
              onProgress(byIdx.size, totalExpected);
            }
          }
        };

        await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, runWorker));

        // 3) Safety fallback pass for any still-missing indices (handles unexpected window centering)
        for (let pass = 0; pass < 2 && byIdx.size < totalExpected && requestsUsed < MAX_REQUESTS; pass++) {
          const missing = [];
          for (let i = 0; i < totalExpected; i++) {
            if (!byIdx.has(i)) missing.push(i);
          }
          if (!missing.length) break;
          const retryTargets = [];
          let last = -999;
          for (const m of missing) {
            if (m - last >= winSize || pass > 0) {
              if (!queued.has(m)) {
                queued.add(m);
                retryTargets.push(m);
                last = m;
              }
            }
          }
          if (!retryTargets.length) break;
          let rPos = 0;
          const retryWorker = async () => {
            while (rPos < retryTargets.length && requestsUsed < MAX_REQUESTS) {
              const idx = retryTargets[rPos++];
              requestsUsed++;
              await fetchAt(idx);
              if (typeof onProgress === "function") {
                onProgress(byIdx.size, totalExpected);
              }
            }
          };
          await Promise.all(Array.from({ length: Math.min(CONCURRENCY, retryTargets.length) }, retryWorker));
        }
      }

      const maxLen = Math.max(totalExpected, firstChunk.length, byIdx.size);
      const items = [];
      let skipped = 0;
      for (let i = 0; i < maxLen; i++) {
        const raw = byIdx.get(i);
        if (!raw) { skipped++; continue; }
        const q = normalizeQuestion(raw, i, meta);
        if (q) items.push(q);
        else skipped++;
      }

      const complete = totalExpected === 0 || byIdx.size >= totalExpected;
      const payload = {
        fileId,
        chapterIndex: chapterIndex1Based,
        chapterName,
        subject: subjectName,
        total: items.length,
        expectedTotal: totalExpected || items.length,
        complete,
        skipped,
        items,
        updatedAt: new Date().toISOString()
      };
      if (st && items.length) await st.set(cacheKey, payload);
      return { items, total: items.length, expectedTotal: payload.expectedTotal, skipped, complete, fromCache: false };
    } catch (err) {
      if (st) {
        const cached = await st.get(cacheKey);
        if (cached && Array.isArray(cached.items) && cached.items.length) {
          return { items: cached.items, total: cached.total || cached.items.length, expectedTotal: cached.expectedTotal || cached.total || cached.items.length, skipped: cached.skipped || 0, fromCache: true, offlineFallback: true };
        }
      }
      throw err;
    }
  }

  async function isChapterCached(fileId, chapterIndex1Based) {
    const st = store();
    if (!st) return false;
    const k = keyQs(fileId, chapterIndex1Based);
    const keys = await st.keys(k);
    return keys.includes(k);
  }

  async function getCachedChapterKeys() {
    const st = store();
    if (!st || !customBaseUrl) return new Set();
    const prefix = `qs:${getCacheTag()}:`;
    const list = await st.keys(prefix);
    return new Set(list.map((k) => "qs:" + k.slice(prefix.length)));
  }

  async function getCachedQuestionsByFile(fileId) {
    const st = store();
    if (!st) return [];
    const list = await st.keys(`qs:${getCacheTag()}:${fileId}:`);
    const out = [];
    for (const k of list) {
      const p = await st.get(k);
      if (p && Array.isArray(p.items)) out.push(...p.items);
    }
    return out;
  }

  async function clearCache() {
    const st = store();
    if (!st) return;
    const all = await st.keys("");
    for (const k of all) {
      if (k.startsWith("dir:") || k.startsWith("chapters:") || k.startsWith("qs:") || k.startsWith("api:version")) {
        await st.del(k);
      }
    }
  }

  window.PW_API = {
    getBaseUrl,
    setBaseUrl,
    getCacheTag,
    isConfigured,
    rootPathForLang,
    fetchVersion,
    exploreFolder,
    getChapters,
    getQuestions,
    isChapterCached,
    getCachedChapterKeys,
    getCachedQuestionsByFile,
    clearCache
  };
})();
