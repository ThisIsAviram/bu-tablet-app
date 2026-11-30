// BU USA — offline cache. Bump VERSION whenever content or assets change.
const VERSION='buusa-2026-11-30j';
const SHELL=['./','index.html','content.json','manifest.webmanifest','assets/vault.json',
 'assets/bu-mark-white.svg','assets/bu-logo-wide.svg','assets/bu-logo-wide-white.svg','assets/icon-192.png','assets/icon-512.png',
 'assets/wall.jpg','assets/screen.jpg','assets/mentor.jpg','assets/coders.jpg','assets/scope.jpg',
 'assets/beersheva-poster.jpg','assets/north-poster.jpg','assets/beersheva.mp4','assets/north.mp4',
 'assets/docs/funnel.png','assets/docs/timeline.png','assets/brooklyn.jpg','assets/brand/cover-u.webp','assets/brand/logo-on-dark.png','assets/brand/logo-on-light.png','assets/brand/mark.png','assets/brand/photo-coder.jpg','assets/brand/photo-garinei.jpg','assets/brand/photo-girls.jpg','assets/stories/hack.jpg','assets/stories/pair.jpg','assets/stories/alumni.jpg','assets/proj-yv.jpg','assets/proj-vitacare.jpg','assets/proj-smarthome.jpg','assets/fonts/frank-hebrew.woff2','assets/fonts/frank-latin.woff2','assets/fonts/plex-hebrew-200.woff2','assets/fonts/plex-hebrew-300.woff2','assets/fonts/plex-hebrew-400.woff2','assets/fonts/plex-hebrew-500.woff2','assets/fonts/plex-hebrew-600.woff2','assets/fonts/plex-hebrew-700.woff2','assets/fonts/plex-latin-200.woff2','assets/fonts/plex-latin-300.woff2','assets/fonts/plex-latin-400.woff2','assets/fonts/plex-latin-500.woff2','assets/fonts/plex-latin-600.woff2','assets/fonts/plex-latin-700.woff2','assets/brand/mark-navy.png',
 'assets/deck/s1.jpg','assets/deck/s10.jpg','assets/deck/s11.jpg','assets/deck/s12.jpg','assets/deck/s13.jpg','assets/deck/s14.jpg','assets/deck/s15.jpg','assets/deck/s16.jpg','assets/deck/s17.jpg','assets/deck/s18.jpg','assets/deck/s19.jpg','assets/deck/s2.jpg','assets/deck/s20.jpg','assets/deck/s21.jpg','assets/deck/s22.jpg','assets/deck/s23.jpg','assets/deck/s24.jpg','assets/deck/s25.jpg','assets/deck/s3.jpg','assets/deck/s4.jpg','assets/deck/s5.jpg','assets/deck/s6.jpg','assets/deck/s7.jpg','assets/deck/s8.jpg','assets/deck/s9.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!fonts)return; // live Canva and bu-tech.org: network only; offline copies are bundled
  if(/content\.json$|vault\.json$|index\.html$|\/$/.test(u.pathname)&&!fonts){ // network first, cache fallback
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true})));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res})));
});
