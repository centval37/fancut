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

/* ---------- App feel: smooth page changes, real back button, update notices ---------- */
(function(){
  const APP_VER='1.3';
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
(function(){if(window.UPro||document.querySelector('script[src*="pro.js"]'))return;const s=document.createElement('script');s.src='/pro.js';s.defer=true;(document.head||document.documentElement).appendChild(s)})();

/* Umacut accounts: profile button, sign-in and profile sheet (account.js). */
(function(){if(window.UAcct||document.querySelector('script[src*="account.js"]'))return;const s=document.createElement('script');s.src='/account.js';s.defer=true;(document.head||document.documentElement).appendChild(s)})();
