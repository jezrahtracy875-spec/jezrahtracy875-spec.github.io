/* The Wisdom Well (home-screen app): every saved thing stays ON THIS PHONE.
   IndexedDB database "wisdom-well", object store "sections": one record per part of the app
     h = dashboard / Goals Binder / agenda / moodboard / settings   m = Academy progress
     j = My Healing Journey (private, its own record)              c = Label the Cell   a = 3D anatomy
   Falls back to localStorage ("ww-pwa:<section>") if IndexedDB is unavailable.  No network is ever used for data.
   Exposes window.hatchWidget (the bridge the approved app already uses) and window.WWStore (backup / restore). */
window.__WWFULL = 1;
(function () {
  var DB = 'wisdom-well', ST = 'sections', LSP = 'ww-pwa:', KEYS = ['h', 'm', 'j', 'c', 'a'];
  var dbp = null, lastSaved = {}, timer = null, pending = null, locked = false;
  var LS = null; try { LS = window.localStorage; LS.setItem('ww-pwa-probe', '1'); LS.removeItem('ww-pwa-probe'); } catch (e) { LS = null; }

  function openDB() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try {
        if (!window.indexedDB) return res(null);
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(ST)) r.result.createObjectStore(ST); };
        r.onsuccess = function () { var db = r.result; db.onversionchange = function () { db.close(); dbp = null; }; res(db); };
        r.onerror = r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
    return dbp;
  }
  function idbAll(db) {
    return new Promise(function (res) {
      try {
        var out = {}, tx = db.transaction(ST, 'readonly'), s = tx.objectStore(ST), c = s.openCursor();
        c.onsuccess = function () { var k = c.result; if (k) { out[k.key] = k.value; k.continue(); } else res(out); };
        c.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function idbPut(db, obj) {
    return new Promise(function (res) {
      try {
        var tx = db.transaction(ST, 'readwrite'), s = tx.objectStore(ST);
        Object.keys(obj).forEach(function (k) { if (obj[k] === undefined) s.delete(k); else s.put(obj[k], k); });
        tx.oncomplete = function () { res(true); }; tx.onerror = tx.onabort = function () { res(false); };
      } catch (e) { res(false); }
    });
  }
  function lsAll() {
    var out = {}; if (!LS) return out;
    KEYS.forEach(function (k) { try { var v = LS.getItem(LSP + k); if (v != null) out[k] = JSON.parse(v); } catch (e) {} });
    return out;
  }
  function lsPut(obj) {
    if (!LS) return false;
    try { Object.keys(obj).forEach(function (k) { if (obj[k] === undefined) LS.removeItem(LSP + k); else LS.setItem(LSP + k, JSON.stringify(obj[k])); }); return true; } catch (e) { return false; }
  }
  /* first run: pick up anything an earlier Wisdom Well file saved on this same site */
  function legacy() {
    var v = {}; if (!LS) return v;
    function rd(k) { try { return JSON.parse(LS.getItem(k)); } catch (e) { return null; } }
    var f = rd('ww-full-v1'); if (f && typeof f === 'object') return f;
    var a = rd('ww-mock'); if (a) v.h = a;
    var b = rd('ww-mandala-v2'); if (b) { if (b.m) v.m = b.m; if (b.j) v.j = b.j; else if (b.v === 2) v.m = b; }
    return v;
  }
  function readAll() {
    return openDB().then(function (db) { return db ? idbAll(db) : null; }).then(function (v) {
      if (v && Object.keys(v).length) return v;
      var l = lsAll(); if (Object.keys(l).length) return l;
      return legacy();
    });
  }
  function writeSections(obj) {
    return openDB().then(function (db) {
      return db ? idbPut(db, obj).then(function (ok) { return ok || lsPut(obj); }) : lsPut(obj);
    });
  }
  function flush() {
    timer = null; var s = pending; pending = null; if (!s) return Promise.resolve();
    var ch = {};
    KEYS.forEach(function (k) { var j = JSON.stringify(s[k]); if (j !== lastSaved[k]) { ch[k] = s[k]; lastSaved[k] = j; } });
    return Object.keys(ch).length ? writeSections(ch) : Promise.resolve(true);
  }
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  window.hatchWidget = {
    getState: function (d) {
      return readAll().then(function (v) {
        v = v && typeof v === 'object' ? v : {};
        KEYS.forEach(function (k) { lastSaved[k] = JSON.stringify(v[k]); });
        return Object.keys(v).length ? v : d;
      }, function () { return d; });
    },
    setState: function (s) { if (locked) return; pending = s; if (!timer) timer = setTimeout(flush, 250); }
  };

  window.WWStore = {
    keys: KEYS,
    flush: flush,
    exportAll: function () {
      return flush().then(readAll).then(function (v) {
        var sections = {}; KEYS.forEach(function (k) { if (v && v[k] != null) sections[k] = v[k]; });
        return { app: 'The Wisdom Well', kind: 'backup', format: 1, exportedAt: new Date().toISOString(), sections: sections };
      });
    },
    importAll: function (data) {
      if (!data || data.app !== 'The Wisdom Well' || !data.sections || typeof data.sections !== 'object') return Promise.reject(new Error('This file is not a Wisdom Well backup.'));
      var obj = {}; KEYS.forEach(function (k) { obj[k] = data.sections[k] != null ? data.sections[k] : undefined; });
      locked = true; pending = null; if (timer) { clearTimeout(timer); timer = null; }
      return writeSections(obj).then(function (ok) { if (!ok) { locked = false; throw new Error('Could not save on this phone.'); } KEYS.forEach(function (k) { lastSaved[k] = JSON.stringify(obj[k]); }); return true; });
    }
  };
})();
