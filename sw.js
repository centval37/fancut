/* Umacut service worker: keeps the app working offline.
   Network first, so new versions show up as soon as you are online. */
const CACHE='umacut-v215';
const SHELL=['/','/index.html','/studio.html','/studio.js','/more.js','/extra.js','/commentary.js','/native.js','/install.js','/cfilter.js','/grades.js','/roomfx.js','/edmove.js','/aibridge.js','/pro.js','/account.js','/textkit.js','/mtext.js','/fixrec.js','/fastexport.js','/vendor/mediabunny.min.js','/football.js','/footlive.js','/footpro.js','/viral.js','/lib.js','/animate.html','/animate.js','/storyassets.js','/storykit.js','/kits.js','/memes.js','/contentideas.js','/postkit.js','/sfx.json','/product.js','/music.js','/voice.html','/camera.html','/canvas.html','/teleprompter.html','/autostyle.html','/motion.html','/motion-pro.js','/motion-pro2.js','/motion-pro4.js','/motion-overlay.js','/widgets.js','/widgets-data.js','/widgets-football.js','/dotfx.js','/motion-timeline.js','/motion-pieces.js','/wgsheet.js','/brandkit.js','/readalong.js','/bgcut.js','/probg.js','/capstyles.js','/edfast.js','/embed.js','/fx-gl.js','/listbox.js','/ui.css','/ui.js','/welcome.html','/ai.html','/ai.js','/ai-core.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const url=new URL(r.url);if(url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match(r.mode==='navigate'?'/index.html':r))))});
