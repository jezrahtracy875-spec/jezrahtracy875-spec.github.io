/* The Wisdom Well image themes: Jezrah's 12 picture themes (2026-12-21), matching the
   Wisdom Well Space.  Tapping a theme card (Themes page) or its tile (Settings library)
   applies it everywhere: hero picture on the Dashboard, a matching picture per page,
   the theme's own text / glass-card / accent / side-panel colours and mandala glow,
   with its scrim between picture and content so text stays readable.  Classic restores
   the original look.  The choice is saved in the app's normal on-device state
   (S.theme, section "h"), so it persists across reloads and is included in
   Back up / Restore.  The library below is embedded by build_pwa.py from
   src/themes/theme-library.json; the pictures live in themes/images + themes/thumbs
   and are precached by the service worker, so every theme works offline. */
(function () {
  var LIB = [{"id": "sky-bubbles", "name": "Sky Bubbles", "mood": "Airy powder-blue sky, pearly bubbles and white blossoms — light and calm.", "mode": "light", "colors": {"text": "#1f3550", "muted": "#4a6380", "card": "rgba(255,255,255,.74)", "accent": "#3b7fb3", "menu": "rgba(236,245,252,.90)", "mandalaGlow": "#9fd3ff", "scrim": "rgba(240,247,253,.50)"}, "thumb": "thumbs/sky-bubbles.webp", "backgrounds": {"dashboard": "images/01.webp", "academy": "images/82.webp", "binder": "images/03.webp", "agenda": "images/04.webp", "moodboard": "images/23.webp", "healing": "images/21.webp", "studio": "images/02.webp", "settings": "images/03.webp"}}, {"id": "spring-mist", "name": "Spring Mist", "mood": "Painterly peach and pink blossoms drifting on soft aqua — fresh and gentle.", "mode": "light", "colors": {"text": "#24373a", "muted": "#4d6366", "card": "rgba(250,253,253,.76)", "accent": "#b8553c", "menu": "rgba(240,250,250,.90)", "mandalaGlow": "#ffc2a8", "scrim": "rgba(238,248,248,.50)"}, "thumb": "thumbs/spring-mist.webp", "backgrounds": {"dashboard": "images/208.webp", "academy": "images/57.webp", "binder": "images/206.webp", "agenda": "images/205.webp", "moodboard": "images/207.webp", "healing": "images/210.webp", "studio": "images/222.webp", "settings": "images/40.webp"}}, {"id": "cotton-candy", "name": "Cotton Candy Dreamland", "mood": "Pastel 3D fantasy lands, rainbow waterfalls and pink clouds — playful and sweet.", "mode": "light", "colors": {"text": "#4a2c4f", "muted": "#6e5072", "card": "rgba(255,248,252,.76)", "accent": "#c24f8a", "menu": "rgba(255,240,249,.90)", "mandalaGlow": "#ffb3e1", "scrim": "rgba(255,244,250,.50)"}, "thumb": "thumbs/cotton-candy.webp", "backgrounds": {"dashboard": "images/10.webp", "academy": "images/126.webp", "binder": "images/11.webp", "agenda": "images/17.webp", "moodboard": "images/13.webp", "healing": "images/127.webp", "studio": "images/19.webp", "settings": "images/12.webp"}}, {"id": "vintage-rose", "name": "Vintage Rose Garden", "mood": "Cream wallpaper roses, sage leaves and pressed flowers — cozy and timeless.", "mode": "light", "colors": {"text": "#3d2e2a", "muted": "#6b5850", "card": "rgba(253,248,240,.84)", "accent": "#a14b55", "menu": "rgba(250,244,234,.92)", "mandalaGlow": "#e8b4a8", "scrim": "rgba(252,247,238,.55)"}, "thumb": "thumbs/vintage-rose.webp", "backgrounds": {"dashboard": "images/34.webp", "academy": "images/233.webp", "binder": "images/133.webp", "agenda": "images/220.webp", "moodboard": "images/136.webp", "healing": "images/214.webp", "studio": "images/131.webp", "settings": "images/81.webp"}}, {"id": "blue-willow", "name": "Blue Willow", "mood": "Blue-and-white porcelain peonies — crisp, classic and clear-headed.", "mode": "light", "colors": {"text": "#1d2f5a", "muted": "#475a80", "card": "rgba(255,255,255,.82)", "accent": "#2f5fa7", "menu": "rgba(242,247,255,.92)", "mandalaGlow": "#8fb4ec", "scrim": "rgba(244,248,255,.55)"}, "thumb": "thumbs/blue-willow.webp", "backgrounds": {"dashboard": "images/93.webp", "academy": "images/84.webp", "binder": "images/89.webp", "agenda": "images/92.webp", "moodboard": "images/90.webp", "healing": "images/91.webp", "studio": "images/56.webp", "settings": "images/84.webp"}}, {"id": "lavender-haze", "name": "Lavender Haze", "mood": "Lilac watercolor blooms, misty meadows and soft violet smoke — dreamy and soothing.", "mode": "light", "colors": {"text": "#36284f", "muted": "#5e4f78", "card": "rgba(250,247,255,.80)", "accent": "#6f4fae", "menu": "rgba(244,239,255,.92)", "mandalaGlow": "#c9b2ff", "scrim": "rgba(246,242,255,.50)"}, "thumb": "thumbs/lavender-haze.webp", "backgrounds": {"dashboard": "images/54.webp", "academy": "images/137.webp", "binder": "images/138.webp", "agenda": "images/80.webp", "moodboard": "images/72.webp", "healing": "images/125.webp", "studio": "images/142.webp", "settings": "images/45.webp"}}, {"id": "blush-blossom", "name": "Blush Blossom", "mood": "Cherry blossoms, pink cosmos and soft rose walls — tender and romantic.", "mode": "light", "colors": {"text": "#4a2533", "muted": "#734d5b", "card": "rgba(255,247,250,.80)", "accent": "#b34a70", "menu": "rgba(255,240,246,.92)", "mandalaGlow": "#ffb6cf", "scrim": "rgba(255,244,248,.50)"}, "thumb": "thumbs/blush-blossom.webp", "backgrounds": {"dashboard": "images/148.webp", "academy": "images/63.webp", "binder": "images/30.webp", "agenda": "images/149.webp", "moodboard": "images/96.webp", "healing": "images/147.webp", "studio": "images/62.webp", "settings": "images/73.webp"}}, {"id": "golden-hour", "name": "Golden Hour", "mood": "Sunset cosmos, glowing bokeh and sunny yellow daisies — warm and uplifting.", "mode": "light", "colors": {"text": "#3d2b12", "muted": "#6a5333", "card": "rgba(255,250,238,.82)", "accent": "#8a5a08", "menu": "rgba(255,247,230,.92)", "mandalaGlow": "#ffd27a", "scrim": "rgba(255,248,232,.50)"}, "thumb": "thumbs/golden-hour.webp", "backgrounds": {"dashboard": "images/25.webp", "academy": "images/155.webp", "binder": "images/153.webp", "agenda": "images/154.webp", "moodboard": "images/75.webp", "healing": "images/221.webp", "studio": "images/140.webp", "settings": "images/150.webp"}}, {"id": "rose-lagoon", "name": "Rose Lagoon", "mood": "Roses floating in sunlit teal water — deep, still and restorative.", "mode": "dark", "colors": {"text": "#eef7f6", "muted": "#b9d3d1", "card": "rgba(10,40,44,.74)", "accent": "#f4a3b4", "menu": "rgba(8,34,38,.90)", "mandalaGlow": "#7fe0d8", "scrim": "rgba(5,26,30,.48)"}, "thumb": "thumbs/rose-lagoon.webp", "backgrounds": {"dashboard": "images/226.webp", "academy": "images/224.webp", "binder": "images/227.webp", "agenda": "images/225.webp", "moodboard": "images/228.webp", "healing": "images/07.webp", "studio": "images/223.webp", "settings": "images/224.webp"}}, {"id": "midnight-garden", "name": "Midnight Garden", "mood": "Moody roses, lilies and daisies on deep shadow — rich and grounded.", "mode": "dark", "colors": {"text": "#f5ece9", "muted": "#cdbcb8", "card": "rgba(22,16,24,.68)", "accent": "#e8a0b0", "menu": "rgba(18,12,20,.92)", "mandalaGlow": "#d7a6ff", "scrim": "rgba(10,6,12,.50)"}, "thumb": "thumbs/midnight-garden.webp", "backgrounds": {"dashboard": "images/78.webp", "academy": "images/124.webp", "binder": "images/232.webp", "agenda": "images/48.webp", "moodboard": "images/231.webp", "healing": "images/83.webp", "studio": "images/162.webp", "settings": "images/204.webp"}}, {"id": "golden-temple", "name": "Golden Temple", "mood": "Gold sacred geometry, lotuses and flower-of-life on midnight navy — reverent and focused.", "mode": "dark", "colors": {"text": "#f6ecd6", "muted": "#d4c6a6", "card": "rgba(10,18,40,.68)", "accent": "#e3b85c", "menu": "rgba(8,14,32,.92)", "mandalaGlow": "#ffd27a", "scrim": "rgba(4,8,22,.50)"}, "thumb": "thumbs/golden-temple.webp", "backgrounds": {"dashboard": "images/166.webp", "academy": "images/183.webp", "binder": "images/104.webp", "agenda": "images/105.webp", "moodboard": "images/167.webp", "healing": "images/171.webp", "studio": "images/103.webp", "settings": "images/173.webp"}}, {"id": "cosmic-bloom", "name": "Cosmic Bloom", "mood": "Neon flower-of-life mandalas glowing in deep space — matches the Academy mandala's purple cosmic glass.", "mode": "dark", "colors": {"text": "#f3eaff", "muted": "#cbbbe6", "card": "rgba(20,10,38,.66)", "accent": "#ff8fd6", "menu": "rgba(16,8,32,.92)", "mandalaGlow": "#b26bff", "scrim": "rgba(8,2,20,.50)"}, "thumb": "thumbs/cosmic-bloom.webp", "backgrounds": {"dashboard": "images/180.webp", "academy": "images/165.webp", "binder": "images/181.webp", "agenda": "images/174.webp", "moodboard": "images/182.webp", "healing": "images/172.webp", "studio": "images/179.webp", "settings": "images/176.webp"}}];
  var byName = {};
  LIB.forEach(function (t) { byName[t.name] = t; });
  window.WW_IMAGE_THEMES = LIB;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rgbOf(c) { var m = String(c).match(/rgba?\(([^)]+)\)/); if (m) return m[1].split(',').slice(0, 3).map(function (x) { return parseInt(x, 10); }); var n = parseInt(String(c).slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function solid(c) { var r = rgbOf(c); return 'rgb(' + r[0] + ',' + r[1] + ',' + r[2] + ')'; }
  function alpha(c, a) { var r = rgbOf(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; }
  function onAcc(h) { var r = rgbOf(h); return (.299 * r[0] + .587 * r[1] + .114 * r[2]) > 165 ? '#1d1a24' : '#ffffff'; }
  function state() { try { return (typeof S !== 'undefined' && S) || {}; } catch (e) { return {}; } }
  function current() { return byName[state().theme] || null; }

  /* register with the app's existing theme system (Settings library, light/dark, accent) */
  try {
    LIB.forEach(function (t) {
      var c = t.colors, dark = t.mode === 'dark';
      if (typeof TH !== 'undefined') TH[t.name] = [c.accent,
        dark ? solid(c.menu) : solid(c.scrim), dark ? solid(c.card) : solid(c.menu),
        dark ? solid(c.scrim) : c.text, dark ? solid(c.menu) : c.muted,
        dark ? 1 : 0, 'script'];
      if (typeof THEMES !== 'undefined') THEMES[t.name] = 'url("themes/' + t.thumb + '") center/cover';
    });
  } catch (e) {}

  var PAGE = { 'Dashboard': 'dashboard', 'Academy': 'academy', 'Courses': 'academy', 'Lesson': 'academy',
    'Goals Binder': 'binder', 'Overall Calendar & Agenda': 'agenda', 'Moodboard': 'moodboard', 'Board': 'moodboard',
    'My Healing Journey 🔒': 'healing', 'Studio': 'studio', 'Themes': 'settings', 'Settings': 'settings', 'My Plan': 'agenda' };

  function bgLayer(app) {
    var bg = document.getElementById('wwt-bg');
    if (!bg) { bg = document.createElement('div'); bg.id = 'wwt-bg'; bg.setAttribute('aria-hidden', 'true'); app.parentNode.insertBefore(bg, app); }
    return bg;
  }

  function galleryHTML() {
    var cur = state().theme, classic = !byName[cur];
    var card = function (name, img, mood, mode, on) {
      return '<button type="button" class="wwt-card' + (on ? ' on' : '') + '" data-wwt-theme="' + esc(name) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        img + '<span class="wwt-body"><span class="wwt-name">' + esc(name) + '</span>' +
        '<span class="wwt-mood">' + esc(mood) + '</span>' +
        '<span class="wwt-mode">' + esc(mode) + (on ? ' · chosen ✓' : '') + '</span></span></button>';
    };
    var h = '<section class="c wwt-gallery"><h4 class="script">Picture themes</h4>' +
      '<p class="wwt-sub">Tap one and it dresses the whole app — a hero picture on your Dashboard and a matching picture on every page. Classic brings back the original look. Your choice is saved on this phone and works offline.</p><div class="wwt-grid">';
    h += card('Classic', '<span class="wwt-classic-img"></span>', 'The original Wisdom Well look.', 'Light', classic && cur === 'Default');
    LIB.forEach(function (t) {
      h += card(t.name, '<img src="themes/' + esc(t.thumb) + '" alt="" loading="lazy">', t.mood, t.mode === 'dark' ? 'Dark' : 'Light', cur === t.name);
    });
    return h + '</div></section>';
  }

  function decorate(t) {
    var main = document.getElementById('main'); if (!main) return;
    var view = state().view;
    /* Themes page: picture-theme gallery above the Theme Designer */
    if (view === 'Themes' && !main.querySelector('.wwt-gallery')) {
      var tmp = document.createElement('div'); tmp.innerHTML = galleryHTML();
      var sec = tmp.firstElementChild;
      if (main.children.length > 1) main.insertBefore(sec, main.children[1]); else main.appendChild(sec);
    }
    /* Settings library: picture previews on the image-theme tiles; Default reads as Classic */
    main.querySelectorAll('.tt[data-theme]').forEach(function (tile) {
      var name = tile.getAttribute('data-theme'), th = byName[name];
      if (th) {
        tile.classList.add('wwt-tile');
        var tp = tile.querySelector('.tp');
        if (tp) tp.style.backgroundImage = 'url("themes/' + th.thumb + '")';
        var sm = tile.querySelector('small');
        if (sm) sm.textContent = (th.mode === 'dark' ? 'Dark' : 'Light') + ' · Picture theme';
      } else if (name === 'Default') {
        var tn = tile.querySelector('.tn'); if (tn) tn.textContent = 'Classic';
        var sm2 = tile.querySelector('small'); if (sm2) sm2.textContent = 'Original · Light · Script';
      }
    });
    /* Dashboard hero picture */
    var hero = main.querySelector('.hero');
    if (hero) {
      var pic = hero.querySelector('.wwt-hero');
      if (t && view === 'Dashboard') {
        if (!pic) { pic = document.createElement('span'); pic.className = 'wwt-hero'; pic.setAttribute('role', 'img'); hero.insertBefore(pic, hero.firstChild); }
        pic.style.backgroundImage = 'url("themes/' + t.backgrounds.dashboard + '")';
        pic.setAttribute('aria-label', t.name + ' theme picture');
      } else if (pic) pic.remove();
    }
  }

  function paint() {
    var app = document.getElementById('app'); if (!app) return;
    var t = current(), bg = bgLayer(app);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!t) { /* Classic / built-in colour theme: the app's own applyTheme already painted it */
      app.classList.remove('wwt-on'); delete app.dataset.wwt;
      bg.classList.remove('on'); document.body.style.backgroundColor = '';
      if (meta) meta.setAttribute('content', '#f3e9fb');
      decorate(null); return;
    }
    var c = t.colors, acc = state().acc || c.accent;
    app.classList.add('wwt-on'); app.dataset.wwt = t.id;
    app.dataset.dark = t.mode === 'dark' ? '1' : '0'; app.dataset.t = t.name;
    var v = { '--ink': c.text, '--soft': c.muted, '--glass': c.card, '--acc': acc, '--onacc': onAcc(acc),
      '--edge': alpha(acc, .38), '--bg1': solid(c.scrim), '--bg2': solid(c.menu),
      '--wwt-text': c.text, '--wwt-muted': c.muted, '--wwt-card': c.card, '--wwt-menu': c.menu,
      '--wwt-glow': alpha(c.mandalaGlow, .55), '--wwt-scrim': c.scrim };
    Object.keys(v).forEach(function (k) { app.style.setProperty(k, v[k]); });
    app.style.backgroundImage = 'none'; app.style.backgroundColor = c.scrim;
    document.body.style.backgroundColor = solid(c.scrim);
    if (meta) meta.setAttribute('content', solid(c.scrim));
    var src = 'themes/' + (t.backgrounds[PAGE[state().view]] || t.backgrounds.dashboard);
    if (bg.dataset.src !== src) { bg.dataset.src = src; bg.style.backgroundImage = 'url("' + src + '")'; }
    bg.classList.add('on');
    decorate(t);
  }
  window.WWPaintTheme = paint;

  function apply(name) {
    if (name === 'Classic' || name === 'Default') { set({ theme: 'Default', dark: null, acc: null, font: null }); return; }
    var t = byName[name]; if (!t) return;
    set({ theme: t.name, dark: t.mode === 'dark', acc: null, font: null });
  }
  window.WWApplyImageTheme = apply;

  /* taps on our cards / the image-theme tiles / Classic, and light-dark while a
     picture theme is on (its mode is part of the theme, as in the Space) */
  window.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var card = e.target.closest('[data-wwt-theme]');
    if (card) { e.preventDefault(); e.stopPropagation(); apply(card.getAttribute('data-wwt-theme')); return; }
    var tb = e.target.closest('[data-theme]');
    if (tb && (byName[tb.getAttribute('data-theme')] || tb.getAttribute('data-theme') === 'Default')) {
      e.preventDefault(); e.stopPropagation(); apply(tb.getAttribute('data-theme')); return;
    }
    var sm = e.target.closest('[data-sm]');
    if (sm && current()) { e.preventDefault(); e.stopPropagation(); set({ dark: null }); }
  }, true);

  /* repaint after every app draw (navigation, theme change, restore, …) */
  try {
    if (typeof draw === 'function' && !draw.__wwt) {
      var _draw = draw;
      draw = function () { var r = _draw.apply(this, arguments); try { paint(); } catch (e) {} return r; };
      draw.__wwt = 1;
    }
  } catch (e) {}
  try { paint(); } catch (e) {}
})();
