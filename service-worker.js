/* The Wisdom Well offline service worker.  Precaches the whole app (every lesson included) on first open,
   then serves it from the phone with no network needed.  A new version waits until the user taps
   "New lessons available" (the page sends SKIP_WAITING), so nothing changes in the middle of reading. */
const VERSION = 'gh-9a494850fe';
const CACHE = 'wisdom-well-' + VERSION;
const PRECACHE = [
 "./",
 "./index.html",
 "./css/app.css",
 "./css/host-1.css",
 "./css/host-2.css",
 "./css/reader.css",
 "./css/themes.css",
 "./fonts/LICENSE-cinzel.txt",
 "./fonts/LICENSE-cormorant-garamond.txt",
 "./fonts/fonts.css",
 "./js/anatomy.js",
 "./js/cell.js",
 "./js/curriculum.js",
 "./js/host-1.js",
 "./js/journey.js",
 "./js/mandala.js",
 "./js/pwa.js",
 "./js/reader.js",
 "./js/shim.js",
 "./js/store.js",
 "./js/studio-src.js",
 "./js/themes.js",
 "./lessons.js",
 "./manifest.webmanifest",
 "./themes/images/01.webp.txt",
 "./themes/images/02.webp.txt",
 "./themes/images/03.webp.txt",
 "./themes/images/04.webp.txt",
 "./themes/images/07.webp.txt",
 "./themes/images/10.webp.txt",
 "./themes/images/103.webp.txt",
 "./themes/images/104.webp.txt",
 "./themes/images/105.webp.txt",
 "./themes/images/11.webp.txt",
 "./themes/images/12.webp.txt",
 "./themes/images/124.webp.txt",
 "./themes/images/125.webp.txt",
 "./themes/images/126.webp.txt",
 "./themes/images/127.webp.txt",
 "./themes/images/13.webp.txt",
 "./themes/images/131.webp.txt",
 "./themes/images/133.webp.txt",
 "./themes/images/136.webp.txt",
 "./themes/images/137.webp.txt",
 "./themes/images/138.webp.txt",
 "./themes/images/140.webp.txt",
 "./themes/images/142.webp.txt",
 "./themes/images/147.webp.txt",
 "./themes/images/148.webp.txt",
 "./themes/images/149.webp.txt",
 "./themes/images/150.webp.txt",
 "./themes/images/153.webp.txt",
 "./themes/images/154.webp.txt",
 "./themes/images/155.webp.txt",
 "./themes/images/162.webp.txt",
 "./themes/images/165.webp.txt",
 "./themes/images/166.webp.txt",
 "./themes/images/167.webp.txt",
 "./themes/images/17.webp.txt",
 "./themes/images/171.webp.txt",
 "./themes/images/172.webp.txt",
 "./themes/images/173.webp.txt",
 "./themes/images/174.webp.txt",
 "./themes/images/176.webp.txt",
 "./themes/images/179.webp.txt",
 "./themes/images/180.webp.txt",
 "./themes/images/181.webp.txt",
 "./themes/images/182.webp.txt",
 "./themes/images/183.webp.txt",
 "./themes/images/19.webp.txt",
 "./themes/images/204.webp.txt",
 "./themes/images/205.webp.txt",
 "./themes/images/206.webp.txt",
 "./themes/images/207.webp.txt",
 "./themes/images/208.webp.txt",
 "./themes/images/21.webp.txt",
 "./themes/images/210.webp.txt",
 "./themes/images/214.webp.txt",
 "./themes/images/220.webp.txt",
 "./themes/images/221.webp.txt",
 "./themes/images/222.webp.txt",
 "./themes/images/223.webp.txt",
 "./themes/images/224.webp.txt",
 "./themes/images/225.webp.txt",
 "./themes/images/226.webp.txt",
 "./themes/images/227.webp.txt",
 "./themes/images/228.webp.txt",
 "./themes/images/23.webp.txt",
 "./themes/images/231.webp.txt",
 "./themes/images/232.webp.txt",
 "./themes/images/233.webp.txt",
 "./themes/images/25.webp.txt",
 "./themes/images/30.webp.txt",
 "./themes/images/34.webp.txt",
 "./themes/images/40.webp.txt",
 "./themes/images/45.webp.txt",
 "./themes/images/48.webp.txt",
 "./themes/images/54.webp.txt",
 "./themes/images/56.webp.txt",
 "./themes/images/57.webp.txt",
 "./themes/images/62.webp.txt",
 "./themes/images/63.webp.txt",
 "./themes/images/72.webp.txt",
 "./themes/images/73.webp.txt",
 "./themes/images/75.webp.txt",
 "./themes/images/78.webp.txt",
 "./themes/images/80.webp.txt",
 "./themes/images/81.webp.txt",
 "./themes/images/82.webp.txt",
 "./themes/images/83.webp.txt",
 "./themes/images/84.webp.txt",
 "./themes/images/89.webp.txt",
 "./themes/images/90.webp.txt",
 "./themes/images/91.webp.txt",
 "./themes/images/92.webp.txt",
 "./themes/images/93.webp.txt",
 "./themes/images/96.webp.txt",
 "./themes/themes.json",
 "./themes/thumbs/blue-willow.webp.txt",
 "./themes/thumbs/blush-blossom.webp.txt",
 "./themes/thumbs/cosmic-bloom.webp.txt",
 "./themes/thumbs/cotton-candy.webp.txt",
 "./themes/thumbs/golden-hour.webp.txt",
 "./themes/thumbs/golden-temple.webp.txt",
 "./themes/thumbs/lavender-haze.webp.txt",
 "./themes/thumbs/midnight-garden.webp.txt",
 "./themes/thumbs/rose-lagoon.webp.txt",
 "./themes/thumbs/sky-bubbles.webp.txt",
 "./themes/thumbs/spring-mist.webp.txt",
 "./themes/thumbs/vintage-rose.webp.txt"
];


const PIC = /\.(webp|png|jpe?g)$/i;
const PIC_TYPE = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
function picFromText(url) {   // pictures are stored as base64 text ("x.webp.txt"); rebuild the real image here
  const txtUrl = url.pathname + '.txt';
  return caches.match(txtUrl, { ignoreSearch: true }).then((hit) => hit || fetch(txtUrl).then((r) => {
    if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(txtUrl, cp)); }
    return r;
  })).then((r) => {
    if (!r || !r.ok) return new Response('', { status: 404 });
    return r.text().then((t) => {
      const bin = atob(t.trim()); const a = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      return new Response(a, { headers: { 'Content-Type': PIC_TYPE[url.pathname.split('.').pop().toLowerCase()] } });
    });
  });
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('wisdom-well-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // the app never needs other sites
  if (PIC.test(url.pathname)) { e.respondWith(picFromText(url)); return; }
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok && url.pathname.includes('/themes/')) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
      return r;
    }))
  );
});
