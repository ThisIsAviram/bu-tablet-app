// BU USA — offline-first cache. Bump VERSION whenever content or assets change.
const VERSION='buusa-2026-11-30l';
const CORE=['./', 'index.html', 'content.json', 'manifest.webmanifest', 'assets/vault.json', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/brand/cover-u.webp', 'assets/brand/logo-on-dark.png', 'assets/brand/logo-on-light.png', 'assets/brand/mark.png', 'assets/brand/photo-coder.jpg', 'assets/brand/photo-garinei.jpg', 'assets/brand/photo-girls.jpg', 'assets/fonts/frank-hebrew.woff2', 'assets/fonts/frank-latin.woff2', 'assets/fonts/plex-hebrew-200.woff2', 'assets/fonts/plex-hebrew-300.woff2', 'assets/fonts/plex-hebrew-400.woff2', 'assets/fonts/plex-hebrew-500.woff2', 'assets/fonts/plex-hebrew-600.woff2', 'assets/fonts/plex-hebrew-700.woff2', 'assets/fonts/plex-latin-200.woff2', 'assets/fonts/plex-latin-300.woff2', 'assets/fonts/plex-latin-400.woff2', 'assets/fonts/plex-latin-500.woff2', 'assets/fonts/plex-latin-600.woff2', 'assets/fonts/plex-latin-700.woff2', 'assets/brand/mark-navy.png', 'assets/icon-maskable.png'];
const REST=['assets/bu-mark-white.svg', 'assets/bu-logo-wide.svg', 'assets/bu-logo-wide-white.svg', 'assets/wall.jpg', 'assets/screen.jpg', 'assets/mentor.jpg', 'assets/coders.jpg', 'assets/scope.jpg', 'assets/beersheva-poster.jpg', 'assets/north-poster.jpg', 'assets/docs/funnel.png', 'assets/docs/timeline.png', 'assets/brooklyn.jpg', 'assets/stories/hack.jpg', 'assets/stories/pair.jpg', 'assets/stories/alumni.jpg', 'assets/proj-yv.jpg', 'assets/proj-vitacare.jpg', 'assets/proj-smarthome.jpg', 'assets/deck/s1.jpg', 'assets/deck/s10.jpg', 'assets/deck/s11.jpg', 'assets/deck/s12.jpg', 'assets/deck/s13.jpg', 'assets/deck/s14.jpg', 'assets/deck/s15.jpg', 'assets/deck/s16.jpg', 'assets/deck/s17.jpg', 'assets/deck/s18.jpg', 'assets/deck/s19.jpg', 'assets/deck/s2.jpg', 'assets/deck/s20.jpg', 'assets/deck/s21.jpg', 'assets/deck/s22.jpg', 'assets/deck/s23.jpg', 'assets/deck/s24.jpg', 'assets/deck/s25.jpg', 'assets/deck/s3.jpg', 'assets/deck/s4.jpg', 'assets/deck/s5.jpg', 'assets/deck/s6.jpg', 'assets/deck/s7.jpg', 'assets/deck/s8.jpg', 'assets/deck/s9.jpg', 'assets/beersheva.mp4', 'assets/north.mp4'];
const ALL=CORE.concat(REST);
// install: the core must succeed; everything else downloads one by one, best effort, with retries
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
async function fillRest(){const c=await caches.open(VERSION);for(const u of REST){if(await c.match(u))continue;for(let t=0;t<3;t++){try{const r=await fetch(u,{cache:'reload'});if(r.ok){await c.put(u,r);break}}catch(e){await new Promise(z=>setTimeout(z,1500*(t+1)))}}}report()}
async function status(){const c=await caches.open(VERSION);let n=0;for(const u of ALL)if(await c.match(u))n++;return {n,total:ALL.length}}
async function report(){const s=await status();(await self.clients.matchAll()).forEach(cl=>cl.postMessage({type:'offline',...s}))}
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>{fillRest()}))});
self.addEventListener('message',e=>{if(e.data==='status')report();if(e.data==='fill')fillRest()});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),ms))]);
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return; // live Canva / bu-tech: browser handles; the app falls back on its own
  const doc=/content\.json$|vault\.json$|index\.html$|\/$/.test(u.pathname);
  if(doc){ // cache first for speed, refresh in the background; only wait on the network when nothing is cached
    e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
      const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(u.pathname.endsWith('/')?'./':r,res.clone());return res});
      if(hit){e.waitUntil(net.catch(()=>{}));return hit}
      return timeout(net,8000).catch(()=>c.match(r,{ignoreSearch:true}))}));return}
  if(r.headers.get('range')){ // video seeking: serve from cache when we have it
    e.respondWith(caches.match(u.href,{ignoreSearch:true}).then(hit=>{if(!hit)return fetch(r);return hit.arrayBuffer().then(buf=>{const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range'));const s=+m[1],en=m[2]?+m[2]:buf.byteLength-1;return new Response(buf.slice(s,en+1),{status:206,headers:{'Content-Range':`bytes ${s}-${en}/${buf.byteLength}`,'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Length':String(en-s+1)}})})}));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res})));
});
