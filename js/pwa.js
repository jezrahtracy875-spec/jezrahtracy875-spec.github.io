/* The Wisdom Well home-screen app helpers: offline service worker + "new lessons" notice,
   Back up / Restore in Settings.  Nothing here changes the approved design. */
(function () {
  var VERSION = 'gh-9a494850fe';
  window.WW_APP_VERSION = VERSION;
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function css(t) { var s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); }
  css('.wwp-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));z-index:99999;' +
    'background:#463a5e;color:#fff8ec;border:1px solid #d9a95f;border-radius:999px;padding:12px 18px;font:600 15px/1.2 -apple-system,system-ui,sans-serif;' +
    'box-shadow:0 8px 24px rgba(40,25,70,.35);max-width:calc(100vw - 32px);text-align:center;cursor:pointer}' +
    '.wwp-card{grid-column:1/-1;min-width:0}.wwp-card p{margin:.4em 0;font-size:14px;line-height:1.45}' +
    '.wwp-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.wwp-note{font-size:12px;opacity:.75}');

  /* ---------- offline + updates ---------- */
  var reg = null, refreshing = false;
  function toast(msg, fn) {
    var t = document.querySelector('.wwp-toast'); if (t) t.remove();
    t = el('<button type="button" class="wwp-toast"></button>'); t.textContent = msg;
    t.onclick = function () { t.remove(); fn && fn(); }; document.body.appendChild(t); return t;
  }
  function offerUpdate(w) {
    toast('New lessons available \u2728 tap to update', function () { w.postMessage({ type: 'SKIP_WAITING' }); });
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }   // first install claiming the page: no reload needed
      if (refreshing) return; refreshing = true;
      (window.WWStore ? window.WWStore.flush() : Promise.resolve()).then(function () { location.reload(); });
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(function (r) {
        reg = r; window.__wwReg = r;
        if (r.waiting && navigator.serviceWorker.controller) offerUpdate(r.waiting);
        r.addEventListener('updatefound', function () {
          var w = r.installing; if (!w) return;
          w.addEventListener('statechange', function () {
            if (w.state === 'installed') {
              if (navigator.serviceWorker.controller) offerUpdate(w);
              else { window.__wwOfflineReady = true; toast('Ready to use offline \ud83c\udf38', null); setTimeout(function () { var t = document.querySelector('.wwp-toast'); t && t.remove(); }, 3500); }
            }
          });
        });
      }).catch(function () {});
      document.addEventListener('visibilitychange', function () { if (!document.hidden && reg) reg.update().catch(function () {}); });
    });
  }

  /* ---------- Back up / Restore (Settings page) ---------- */
  function fname() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'Wisdom-Well-backup-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json'; }
  function backup() {
    return window.WWStore.exportAll().then(function (data) {
      var txt = JSON.stringify(data), name = fname(), blob = new Blob([txt], { type: 'application/json' });
      window.__wwLastBackup = data;
      var file = null; try { file = new File([blob], name, { type: 'application/json' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|iPod|Android/.test(navigator.userAgent)) {
        return navigator.share({ files: [file], title: 'Wisdom Well backup' }).catch(function () {});
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    });
  }
  function restoreFile(f) {
    var r = new FileReader();
    r.onload = function () {
      var data; try { data = JSON.parse(r.result); } catch (e) { alert('That file could not be read as a Wisdom Well backup.'); return; }
      if (!data || data.app !== 'The Wisdom Well') { alert('That file is not a Wisdom Well backup.'); return; }
      if (!confirm('Restore this backup from ' + String(data.exportedAt || '').slice(0, 10) + '? It replaces what is saved in the app on this phone right now.')) return;
      window.WWStore.importAll(data).then(function () { location.reload(); }, function (e) { alert(e.message || 'Restore failed.'); });
    };
    r.onerror = function () { alert('That file could not be opened. Try saving it to Files first, then choose it again.'); };
    r.readAsText(f);
  }
  window.WWBackup = { backup: backup, restoreFile: restoreFile };
  function card() {
    return el('<section class="c wwp-card" id="wwp-backup"><h4 class="script">My Data &amp; Backup</h4>' +
      '<p>Everything you save in The Wisdom Well (binder, agenda, progress and your private Healing Journey) stays on this phone only. Nothing is sent anywhere.</p>' +
      '<div class="wwp-row"><button type="button" class="btn" data-wwp="backup">Back up my data</button>' +
      '<button type="button" class="btn" data-wwp="restore">Restore from backup</button>' +
      '<input type="file" accept="application/json,.json" data-wwp="file" hidden></div>' +
      '<p class="wwp-note">Back up saves one file you can keep in Files or iCloud Drive. It includes your private Healing Journey, so keep it somewhere private. Use Restore on a new phone to bring everything back.</p>' +
      '<p class="wwp-note">App version ' + VERSION + '</p></section>');
  }
  function curView() { try { return S.view; } catch (e) { return null; } }
  function ensureCard() {
    var main = document.getElementById('main'); if (!main) return;
    var has = document.getElementById('wwp-backup');
    if (curView() === 'Settings') { if (!has || has.parentNode !== main) { has && has.remove(); main.appendChild(card()); } }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-wwp]'); if (!t) return;
    var k = t.dataset.wwp;
    if (k === 'backup') { e.preventDefault(); backup(); }
    if (k === 'restore') { e.preventDefault(); var f = t.parentNode.querySelector('[data-wwp="file"]'); f.value = ''; f.click(); }
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target; if (!(t && t.dataset && t.dataset.wwp === 'file')) return;
    e.stopPropagation();   // keep the app's own change handlers away from the restore picker
    if (t.files && t.files[0]) restoreFile(t.files[0]);
  }, true);
  var mo = new MutationObserver(function () { ensureCard(); });
  function startObs() { var m = document.getElementById('app') || document.body; mo.observe(m, { childList: true, subtree: true }); ensureCard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObs); else startObs();

  /* picture themes live in js/themes.js (src/themes.js + src/themes/) */
})();
