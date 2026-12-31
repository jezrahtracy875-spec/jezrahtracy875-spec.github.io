/* The Wisdom Well offline service worker.  Precaches the whole app (every lesson included) on first open,
   then serves it from the phone with no network needed.  A new version waits until the user taps
   "New lessons available" (the page sends SKIP_WAITING), so nothing changes in the middle of reading. */
const VERSION = 'gh-ac88385418';
const CACHE = 'wisdom-well-' + VERSION;
const PRECACHE = [
 "./",
 "./index.html",
 "./css/app.css",
 "./css/host.css",
 "./css/page.css",
 "./css/reader.css",
 "./css/space-extra.css",
 "./fonts/LICENSE-cinzel.txt",
 "./fonts/LICENSE-cormorant-garamond.txt",
 "./fonts/fonts.css",
 "./js/academy-stub.js",
 "./js/anatomy.js",
 "./js/cell.js",
 "./js/host.js",
 "./js/journey.js",
 "./js/notice.js",
 "./js/pwa.js",
 "./js/reader.js",
 "./js/shim.js",
 "./js/space-port.js",
 "./js/store.js",
 "./js/studio-src.js",
 "./lessons-tree.js",
 "./lessons.js",
 "./manifest.webmanifest",
 "./themes/pics/01-fvwevvxr.webp.txt",
 "./themes/pics/02-7g45ts2x.webp.txt",
 "./themes/pics/03-c91knecj.webp.txt",
 "./themes/pics/04-4r3k3xab.webp.txt",
 "./themes/pics/06-gvqb0yn9.webp.txt",
 "./themes/pics/07-2y44kqse.webp.txt",
 "./themes/pics/08-c9mjw6gr.webp.txt",
 "./themes/pics/09-9abmz3ja.webp.txt",
 "./themes/pics/10-mj7dmsam.webp.txt",
 "./themes/pics/100-08h73spf.webp.txt",
 "./themes/pics/101-vgbm7cbd.webp.txt",
 "./themes/pics/102-bh55v69t.webp.txt",
 "./themes/pics/103-mw7knhsw.webp.txt",
 "./themes/pics/104-8tjbe0qn.webp.txt",
 "./themes/pics/105-p3bh703k.webp.txt",
 "./themes/pics/107-r0j67rsp.webp.txt",
 "./themes/pics/11-p2heqcvm.webp.txt",
 "./themes/pics/112-90rctx7r.webp.txt",
 "./themes/pics/12-gwynmc6z.webp.txt",
 "./themes/pics/124-cmra67g1.webp.txt",
 "./themes/pics/125-bkw3af5w.webp.txt",
 "./themes/pics/126-xffes7jq.webp.txt",
 "./themes/pics/127-c3k5nzrw.webp.txt",
 "./themes/pics/128-wfx7hd2g.webp.txt",
 "./themes/pics/129-bf4xf317.webp.txt",
 "./themes/pics/13-t2pkwqd6.webp.txt",
 "./themes/pics/130-3rmxj1a8.webp.txt",
 "./themes/pics/131-32zmfdb5.webp.txt",
 "./themes/pics/133-jsb2x715.webp.txt",
 "./themes/pics/134-4z7b5f81.webp.txt",
 "./themes/pics/136-hnxhm59m.webp.txt",
 "./themes/pics/137-ts5b2x2k.webp.txt",
 "./themes/pics/138-qe7z3hx5.webp.txt",
 "./themes/pics/14-717gsp6j.webp.txt",
 "./themes/pics/140-yc2t0w8k.webp.txt",
 "./themes/pics/141-pc7rjc7r.webp.txt",
 "./themes/pics/142-pvfc8gxj.webp.txt",
 "./themes/pics/144-vc7j1drg.webp.txt",
 "./themes/pics/145-8fnekztv.webp.txt",
 "./themes/pics/146-yp5nr85y.webp.txt",
 "./themes/pics/147-59hverpp.webp.txt",
 "./themes/pics/148-azfng7f3.webp.txt",
 "./themes/pics/149-f8zcjkcv.webp.txt",
 "./themes/pics/150-k7wy1geh.webp.txt",
 "./themes/pics/151-tawcbkye.webp.txt",
 "./themes/pics/152-ac8mr1q4.webp.txt",
 "./themes/pics/153-n6j2eh85.webp.txt",
 "./themes/pics/154-zhj9yn57.webp.txt",
 "./themes/pics/155-ezn8xbjn.webp.txt",
 "./themes/pics/156-fcdbjzp0.webp.txt",
 "./themes/pics/16-0ys3036j.webp.txt",
 "./themes/pics/161-fhkgtwtr.webp.txt",
 "./themes/pics/162-xf766e9w.webp.txt",
 "./themes/pics/163-1dsk7c29.webp.txt",
 "./themes/pics/164-nv0n4ckp.webp.txt",
 "./themes/pics/165-6v9xv58e.webp.txt",
 "./themes/pics/166-ka758z0g.webp.txt",
 "./themes/pics/167-18d1b46h.webp.txt",
 "./themes/pics/169-93t2km0s.webp.txt",
 "./themes/pics/17-dkbbw86d.webp.txt",
 "./themes/pics/170-8famhb8b.webp.txt",
 "./themes/pics/171-mjx00608.webp.txt",
 "./themes/pics/172-6ndkq1kp.webp.txt",
 "./themes/pics/173-bgfg6g0w.webp.txt",
 "./themes/pics/174-sr4hkmss.webp.txt",
 "./themes/pics/175-sd97rzeb.webp.txt",
 "./themes/pics/176-v73zdzyg.webp.txt",
 "./themes/pics/177-s0ageatb.webp.txt",
 "./themes/pics/178-xzzd0pdj.webp.txt",
 "./themes/pics/179-qkf75kjc.webp.txt",
 "./themes/pics/18-w3t3g1va.webp.txt",
 "./themes/pics/180-q9a39bzv.webp.txt",
 "./themes/pics/181-g3bmb3g5.webp.txt",
 "./themes/pics/182-grak83nc.webp.txt",
 "./themes/pics/183-ky7579t1.webp.txt",
 "./themes/pics/19-4qtq8qg5.webp.txt",
 "./themes/pics/198-mg14t8jb.webp.txt",
 "./themes/pics/20-1r7v2gzs.webp.txt",
 "./themes/pics/202-nktgs9jx.webp.txt",
 "./themes/pics/204-rxvdzm4r.webp.txt",
 "./themes/pics/205-4t0rg366.webp.txt",
 "./themes/pics/206-ff8hhv7j.webp.txt",
 "./themes/pics/207-3qddy1bg.webp.txt",
 "./themes/pics/208-ewx74gpm.webp.txt",
 "./themes/pics/21-sdnq7t7h.webp.txt",
 "./themes/pics/210-h661far9.webp.txt",
 "./themes/pics/212-yjemw8xm.webp.txt",
 "./themes/pics/213-c6r2r7fc.webp.txt",
 "./themes/pics/214-rwakatxy.webp.txt",
 "./themes/pics/217-c9p8eq6z.webp.txt",
 "./themes/pics/219-sr2qbeeh.webp.txt",
 "./themes/pics/220-p5ca7mdc.webp.txt",
 "./themes/pics/221-xwq5r9e8.webp.txt",
 "./themes/pics/222-570xdb3x.webp.txt",
 "./themes/pics/223-hjbxs5vj.webp.txt",
 "./themes/pics/224-78e5xn66.webp.txt",
 "./themes/pics/225-6r5g4yh7.webp.txt",
 "./themes/pics/226-t6491kpc.webp.txt",
 "./themes/pics/227-jzt1vcrt.webp.txt",
 "./themes/pics/228-z0cvbk5g.webp.txt",
 "./themes/pics/23-mkqztw0j.webp.txt",
 "./themes/pics/231-rgpqrx6v.webp.txt",
 "./themes/pics/232-4zwq60j4.webp.txt",
 "./themes/pics/233-rtnk6nth.webp.txt",
 "./themes/pics/25-h2kjfs5z.webp.txt",
 "./themes/pics/26-q8khpbwv.webp.txt",
 "./themes/pics/27-k2gq5n52.webp.txt",
 "./themes/pics/28-gtqbnz47.webp.txt",
 "./themes/pics/30-8fdpe1d4.webp.txt",
 "./themes/pics/31-e4g9w5vh.webp.txt",
 "./themes/pics/33-p5ygam37.webp.txt",
 "./themes/pics/34-hf4yf4r1.webp.txt",
 "./themes/pics/36-p4q0v6yf.webp.txt",
 "./themes/pics/38-k4b5710m.webp.txt",
 "./themes/pics/40-mrqp0a4h.webp.txt",
 "./themes/pics/41-4yzcs14y.webp.txt",
 "./themes/pics/44-4853hcmf.webp.txt",
 "./themes/pics/45-zphqzmqd.webp.txt",
 "./themes/pics/48-74wpzjdn.webp.txt",
 "./themes/pics/49-7gxeb0e1.webp.txt",
 "./themes/pics/50-zghf64xf.webp.txt",
 "./themes/pics/51-n2ar4xz6.webp.txt",
 "./themes/pics/52-s07yy0js.webp.txt",
 "./themes/pics/53-9y3154sw.webp.txt",
 "./themes/pics/54-h5g0heaz.webp.txt",
 "./themes/pics/56-rhbc702a.webp.txt",
 "./themes/pics/57-902yabkz.webp.txt",
 "./themes/pics/59-pk531jdh.webp.txt",
 "./themes/pics/62-jskvjrta.webp.txt",
 "./themes/pics/63-kgsbwy8f.webp.txt",
 "./themes/pics/64-jwkv5ns7.webp.txt",
 "./themes/pics/67-ngse4q74.webp.txt",
 "./themes/pics/69-hhya4njg.webp.txt",
 "./themes/pics/70-64g43brf.webp.txt",
 "./themes/pics/72-n1asamrb.webp.txt",
 "./themes/pics/73-cdt4jb2k.webp.txt",
 "./themes/pics/75-pgms7avw.webp.txt",
 "./themes/pics/78-8w0a2dvq.webp.txt",
 "./themes/pics/80-ywbx3vhh.webp.txt",
 "./themes/pics/81-ge37a51d.webp.txt",
 "./themes/pics/82-9whz5xen.webp.txt",
 "./themes/pics/83-gmvdcx2p.webp.txt",
 "./themes/pics/84-1q4dj2zt.webp.txt",
 "./themes/pics/87-ad1dmp1k.webp.txt",
 "./themes/pics/88-7e5cn8yw.webp.txt",
 "./themes/pics/89-gt34vdtw.webp.txt",
 "./themes/pics/90-9wmfck9k.webp.txt",
 "./themes/pics/91-35216c07.webp.txt",
 "./themes/pics/92-174pvrrt.webp.txt",
 "./themes/pics/93-09xvbqrs.webp.txt",
 "./themes/pics/96-xv7pq2zk.webp.txt",
 "./themes/pics/97-4ph2d4gs.webp.txt",
 "./themes/pics/98-hcer40dt.webp.txt",
 "./themes/pics/99-m3zntvnv.webp.txt",
 "./themes/pics/blue-willow-a8qance0.webp.txt",
 "./themes/pics/blush-blossom-ztethvp9.webp.txt",
 "./themes/pics/cosmic-bloom-t0pkp522.webp.txt",
 "./themes/pics/cotton-candy-y9tmyatr.webp.txt",
 "./themes/pics/golden-hour-ekcapeew.webp.txt",
 "./themes/pics/golden-temple-mhp8g988.webp.txt",
 "./themes/pics/knitting-beginning-tecmzgy6.webp.txt",
 "./themes/pics/lavender-haze-74eqt2wp.webp.txt",
 "./themes/pics/midnight-garden-rp9vk72g.webp.txt",
 "./themes/pics/rose-lagoon-zwgxpsvv.webp.txt",
 "./themes/pics/sky-bubbles-ba9k7v2p.webp.txt",
 "./themes/pics/spring-mist-ht9hxxqc.webp.txt",
 "./themes/pics/vintage-rose-r6sp3zx8.webp.txt"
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
