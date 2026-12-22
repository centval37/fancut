/* In the iPhone app: save pictures and videos straight to the Photos app (uses the app's SaveMedia add-on). */
window.UMA_NATIVE=!!(window.Capacitor&&Capacitor.nativePromise&&(!Capacitor.getPlatform||Capacitor.getPlatform()==='ios')&&(!Capacitor.isNativePlatform||Capacitor.isNativePlatform()));window.UMA_ANDROID=!!(window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='android');
window.umaB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(b)});
window.toPhotosBlob=async function(blob){
  if(!(UMA_NATIVE||UMA_ANDROID)||!blob||!/^(image|video)\//.test(blob.type||''))return false;
  const kind=blob.type.startsWith('image')?'photo':'video',ext=kind==='photo'?(blob.type.includes('png')?'png':'jpg'):(blob.type.includes('quicktime')?'mov':'mp4');
  const b64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(b)});
  try{const {id}=await Capacitor.nativePromise('SaveMedia','begin',{ext});const CH=3*1024*1024;
    for(let i=0;i<blob.size;i+=CH)await Capacitor.nativePromise('SaveMedia','append',{id,data:await b64(blob.slice(i,i+CH))});
    await Capacitor.nativePromise('SaveMedia','finish',{id,kind});return true}catch(e){return false}};

/* Saving from the website: photos and videos go to the Photos app by default.
   iPhone Safari cannot write to Photos directly; the share sheet's "Save Image" / "Save Video" does it, and Safari
   only opens that sheet straight after a tap. Long exports lose that tap, so a small "ready" sheet asks for one:
   Save to Photos (share sheet) or Save as file (download). On a computer it downloads as before. */
window.umaDeliver=async function(blobs,names,o){o=o||{};blobs=[].concat(blobs);names=[].concat(names);
  const media=blobs.every(b=>/^(image|video)\//.test(b.type||''));
  if(media&&window.toPhotosBlob&&(UMA_NATIVE||UMA_ANDROID)){let ok=true;for(const b of blobs)ok=(await toPhotosBlob(b))&&ok;if(ok)return 'photos'}
  const files=blobs.map((b,i)=>new File([b],names[i]||names[0]||('umacut-'+Date.now()),{type:b.type}));
  const dl=()=>{files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)},i*350));return 'downloaded'};
  const phone=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files}))}catch(_){}
  /* Android website: save straight to the phone (Downloads, shows in the gallery) instead of opening the share sheet */
  if(!can||!phone||o.file||(/Android/i.test(navigator.userAgent)&&!o.share))return dl();
  const share=async()=>{try{await navigator.share({files});return 'shared'}catch(e){return e&&e.name==='AbortError'?'cancelled':'blocked'}};
  if(navigator.userActivation&&navigator.userActivation.isActive){const r=await share();if(r!=='blocked')return r}
  return new Promise(res=>{const vid=blobs.some(b=>/^video/.test(b.type||'')),what=!media?(files.length>1?'files':'file'):files.length>1?(vid?'videos':'pictures'):(vid?'video':'picture');
    const w=document.createElement('div');w.className='umaSave';w.setAttribute('role','dialog');w.setAttribute('aria-label','Save');
    w.innerHTML='<div class="umaSaveIn"><b>Your '+what+(files.length>1?' are':' is')+' ready</b>'+(media?'<p>Tap Save to Photos, then choose <i>Save '+(vid?'Video':'Image')+(files.length>1?'s':'')+'</i>.</p>':'')+
      '<button type="button" class="umaSaveGo">'+(media?'Save to Photos':'Save')+'</button><button type="button" class="umaSaveFile">Save as file</button><button type="button" class="umaSaveX" aria-label="Close">✕</button></div>';
    if(!document.getElementById('umaSaveCss')){const st=document.createElement('style');st.id='umaSaveCss';st.textContent='.umaSave{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);animation:umaFade .2s ease both}'+
      '.umaSaveIn{position:relative;width:100%;max-width:440px;margin:0 14px calc(14px + env(safe-area-inset-bottom,0px));padding:16px 16px 10px;border-radius:22px;background:#fff;color:#111827;font:14px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.35);animation:umaUp .35s cubic-bezier(.2,.9,.3,1.1) both}'+
      '.umaSaveIn b{display:block;font-size:16px;margin:0 32px 3px 0}.umaSaveIn p{margin:0 0 12px;color:#6b7280;font-size:13px}.umaSaveIn i{font-style:normal;font-weight:600;color:#111827}'+
      '.umaSaveGo{display:block;width:100%;border:0;border-radius:14px;padding:12px;font:700 15px system-ui;color:#fff;background:linear-gradient(180deg,#2f8f5b,#1f7a49);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 0 #155c36;cursor:pointer}'+
      '.umaSaveFile{display:block;width:100%;margin-top:4px;border:0;background:none;padding:10px;font:600 14px system-ui;color:#374151;cursor:pointer}'+
      '.umaSaveX{position:absolute;top:11px;right:11px;width:28px;height:28px;border:0;border-radius:50%;background:#f3f4f6;color:#374151;font-size:13px;cursor:pointer}'+
      '@keyframes umaFade{from{opacity:0}}@keyframes umaUp{from{opacity:0;transform:translateY(30px)}}';document.head.appendChild(st)}
    const end=r=>{w.remove();res(r)};
    w.querySelector('.umaSaveGo').onclick=async()=>{const r=await share();if(r==='blocked'){end(dl())}else end(r)};
    w.querySelector('.umaSaveFile').onclick=()=>end(dl());
    w.querySelector('.umaSaveX').onclick=()=>end('cancelled');w.onclick=e=>{if(e.target===w)end('cancelled')};
    document.body.appendChild(w);setTimeout(()=>{const g=w.querySelector('.umaSaveGo');g&&g.focus()},50)})};

/* ---------- App feel: smooth page changes, real back button, update notices ---------- */
(function(){
  /* the app's own version: the iPhone/Android build writes it in here from APP_VERSION in codemagic.yaml (build-www.js) */
  const APP_VER='1.7';
  const st=document.createElement('style');
  st.textContent='@view-transition{navigation:auto}::view-transition-old(root){animation:.2s ease both umaOut}::view-transition-new(root){animation:.3s cubic-bezier(.2,.8,.3,1) both umaIn}'+
    '@keyframes umaOut{to{opacity:0}}@keyframes umaIn{from{opacity:0}}body{animation:umaEnter .24s ease-out backwards}@keyframes umaEnter{from{opacity:0}}html.umaLeave body{transition:transform .2s cubic-bezier(.4,0,1,1),opacity .2s ease-in;transform:translateX(34%);opacity:0}html.umaDrag body{transition:none;box-shadow:-20px 0 40px rgba(0,0,0,.18)}'+
    'html{-webkit-tap-highlight-color:transparent}a,button,label{touch-action:manipulation}'+
    '.umaNote{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:200;max-width:520px;margin:0 auto;display:flex;gap:12px;align-items:flex-start;padding:14px 14px 14px 16px;border-radius:18px;'+
    'background:rgba(17,24,39,.94);color:#f8fafc;box-shadow:0 18px 40px rgba(0,0,0,.35);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font:14px/1.4 system-ui,-apple-system,sans-serif;animation:umaUp .45s cubic-bezier(.2,.9,.3,1.2) both}'+
    '.umaNote b{display:block;font-size:15px;margin-bottom:2px}.umaNote ul{margin:6px 0 0;padding-left:18px;color:#cbd5e1;font-size:13px}.umaNote .x{flex:none;border:0;background:rgba(255,255,255,.12);color:#fff;width:30px;height:30px;border-radius:50%;font-size:16px;cursor:pointer}'+
    '.umaNote .go{display:inline-block;margin-top:10px;border:0;background:#4f7dff;color:#fff;font:700 14px system-ui;border-radius:999px;padding:9px 16px;text-decoration:none;cursor:pointer}'+
    '@keyframes umaUp{from{opacity:0;transform:translateY(30px)}}';
  document.head.appendChild(st);
  // back arrows go back to where you came from (Create or Templates), like a normal app
  /* going back: the page slides away first, then the previous page fades in, so it feels like one smooth move */
  const canBack=()=>{try{return document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1}catch(_){return false}};
  window.umaBack=function(href){const h=document.documentElement;h.classList.remove('umaDrag');document.body.style.transform='';h.classList.add('umaLeave');
    setTimeout(()=>{if(canBack())history.back();else location.href=href||'/'},190)};
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="/"],a.back');if(!a)return;e.preventDefault();umaBack(a.getAttribute('href')||'/')},true);
  addEventListener('pageshow',()=>{document.documentElement.classList.remove('umaLeave','umaDrag');document.body.style.transform='';document.body.style.opacity=''});
  // update notices (home screen only)
  if(!/^\/(index\.html)?$/.test(location.pathname))return;
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const newer=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)}return false};
  function note(title,lines,btn,onBtn,key){if(document.querySelector('.umaNote'))return;const n=document.createElement('div');n.className='umaNote';n.setAttribute('role','status');
    n.innerHTML='<div style="flex:1"><b>'+esc(title)+'</b>'+(lines&&lines.length?'<ul>'+lines.slice(0,6).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'')+(btn?'<button class="go" type="button">'+esc(btn)+'</button>':'')+'</div><button class="x" type="button" aria-label="Dismiss">✕</button>';
    const close=()=>{try{localStorage.setItem(key,'1')}catch(_){}n.style.transition='opacity .25s,transform .25s';n.style.opacity='0';n.style.transform='translateY(20px)';setTimeout(()=>n.remove(),260)};
    n.querySelector('.x').onclick=close;if(btn)n.querySelector('.go').onclick=()=>{close();onBtn()};
    setTimeout(()=>document.body.appendChild(n),1600)}
  const seen=(k)=>{try{return localStorage.getItem(k)==='1'}catch(_){return true}};
  const run=async()=>{let info=null;
    try{const r=await fetch((UMA_NATIVE?'https://umacut.online':'')+'/version.json',{cache:'no-store'});if(r.ok)info=await r.json()}catch(_){}
    if(UMA_NATIVE&&info&&newer(info.version,APP_VER)&&!seen('uma-upd-'+info.version)){note('Update available · '+(info.title||'Umacut '+info.version),info.notes,'Update',()=>location.href=info.ios||'https://apps.apple.com/app/umacut/id6840595849','uma-upd-'+info.version);return}
    // after an update: show what is new once
    let last=null;try{last=localStorage.getItem('uma-ver')}catch(_){}
    try{localStorage.setItem('uma-ver',APP_VER)}catch(_){}
    if(last&&last!==APP_VER&&!seen('uma-new-'+APP_VER)&&info&&info.version===APP_VER)note('What’s new in '+(info.title||'Umacut '+APP_VER),info.notes,null,null,'uma-new-'+APP_VER);};
  // website: a new version of the site was downloaded in the background
  if('serviceWorker' in navigator&&!UMA_NATIVE){const hadCtl=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(window.__umaReloading||!hadCtl)return;note('Umacut has been updated',['Refresh to get the newest version.'],'Refresh',()=>{window.__umaReloading=1;location.reload()},'uma-sw-'+Date.now())})}
  if(document.readyState==='complete')run();else addEventListener('load',run);
})();

/* swipe from the left edge to go back, like a native app */
(function(){if(/^\/(index\.html)?$/.test(location.pathname))return;let sx=0,sy=0,on=false,drag=false;const B=()=>document.body,H=document.documentElement;
 addEventListener('touchstart',e=>{const t=e.touches[0];on=t.clientX<24;drag=false;sx=t.clientX;sy=t.clientY},{passive:true});
 addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(!drag){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){on=false;return}if(dx>8){drag=true;H.classList.add('umaDrag')}}
   if(drag){B().style.transform='translateX('+Math.max(0,dx)+'px)';B().style.opacity=String(1-Math.min(.5,dx/innerWidth*.6))}},{passive:true});
 addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-sx;
   if(drag&&dx>innerWidth*.28){window.umaBack?umaBack('/'):history.back()}
   else if(drag){H.classList.remove('umaDrag');B().style.transition='transform .2s ease,opacity .2s ease';B().style.transform='';B().style.opacity='';setTimeout(()=>B().style.transition='',220)}drag=false},{passive:true})})();

/* Umacut Pro: locks, Pro screen and export mark (pro.js). */
(function(){if(window.UPro||document.querySelector('script[src="/pro.js"],script[src="pro.js"]'))return;const s=document.createElement('script');s.src='/pro.js';s.defer=true;(document.head||document.documentElement).appendChild(s)})();

/* Umacut accounts: profile button, sign-in and profile sheet (account.js). */
(function(){if(window.UAcct||document.querySelector('script[src*="account.js"]'))return;const s=document.createElement('script');s.src='/account.js';s.defer=true;(document.head||document.documentElement).appendChild(s)})();

/* On a laptop or desktop, words written for phones ("from your phone") say "computer" instead. */
(function(){if(window.UMA_NATIVE||window.Capacitor)return;
  const desk=()=>matchMedia('(hover:hover) and (pointer:fine)').matches&&!/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)&&navigator.maxTouchPoints<2;
  if(!desk())return;
  const RX=/\b(Your|your|This|this|The|the) phone(['’]s)?\b|\bphones\b/g;
  const swap=(m,w,s)=>{if(m==='phones')return 'devices';const W={Your:'Your',your:'your',This:'This',this:'this',The:'Your',the:'your'}[w];return W+' computer'+(s||'')};
  const fix=root=>{const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)?2:1});
    let n;while((n=tw.nextNode())){const v=n.nodeValue;if(v.indexOf('phone')<0||/iPhone/.test(v))continue;const r=v.replace(RX,swap);if(r!==v)n.nodeValue=r}
    root.querySelectorAll&&root.querySelectorAll('[placeholder*="phone"],[aria-label*="phone"],[title*="phone"]').forEach(e=>['placeholder','aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&!/iPhone/.test(v))e.setAttribute(a,v.replace(RX,swap))}))};
  let q=0,T=new Set();const run=()=>{q=0;const L=[...T];T.clear();L.forEach(t=>{if(t.isConnected)fix(t.nodeType===3?t.parentNode:t)})};
  const start=()=>{fix(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){if(m.target.nodeValue.indexOf('phone')>=0)T.add(m.target)}else m.addedNodes.forEach(n=>{if((n.textContent||'').indexOf('phone')>=0)T.add(n)})}
    if(T.size&&!q)q=setTimeout(run,60)}).observe(document.body,{childList:true,subtree:true,characterData:true})};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start)})();
