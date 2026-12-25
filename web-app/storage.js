/* Parikshawala — Lightweight IndexedDB Key-Value Store (offline cache for 50+ MB of MCQs) */
(function () {
  "use strict";

  const DB_NAME = "parikshawala_db";
  const DB_VER = 1;
  const STORE = "kv";

  let _dbPromise = null;
  const _memFallback = new Map();

  function openDb() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === "undefined") return resolve(null);
      try {
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE)) {
            db.createObjectStore(STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return _dbPromise;
  }

  async function get(key) {
    const db = await openDb();
    if (!db) return _memFallback.has(key) ? _memFallback.get(key) : null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve(req.result === undefined ? null : req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function set(key, value) {
    _memFallback.set(key, value);
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function del(key) {
    _memFallback.delete(key);
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function keys(prefix) {
    const db = await openDb();
    const p = prefix || "";
    if (!db) {
      return Array.from(_memFallback.keys()).filter((k) => String(k).startsWith(p));
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).getAllKeys();
        req.onsuccess = () => {
          const list = (req.result || []).map(String).filter((k) => k.startsWith(p));
          resolve(list);
        };
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function clear() {
    _memFallback.clear();
    const db = await openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function stats() {
    const allKeys = await keys("");
    const chapterPacks = allKeys.filter((k) => k.startsWith("qs:")).length;
    const dirs = allKeys.filter((k) => k.startsWith("dir:")).length;
    const imported = await get("imported:questions");
    const importedCount = Array.isArray(imported) ? imported.length : 0;
    return { totalKeys: allKeys.length, chapterPacks, dirs, importedCount };
  }

  window.PW_STORE = { get, set, del, keys, clear, stats };
})();
