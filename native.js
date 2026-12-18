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
  const dl=()=>{files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)},i*350));return 'downloaded'};
  const phone=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files}))}catch(_){}
  if(!can||!phone||o.file)return dl();
  const share=async()=>{try{await navigator.share({files});return 'shared'}catch(e){return e&&e.name==='AbortError'?'cancelled':'blocked'}};
  if(navigator.userActivation&&navigator.userActivation.isActive){const r=await share();if(r!=='blocked')return r}
  return new Promise(res=>{const vid=blobs.some(b=>/^video/.test(b.type||'')),what=!media?(files.length>1?'files':'file'):files.length>1?(vid?'videos':'pictures'):(vid?'video':'picture');
    const w=document.createElement('div');w.className='umaSave';w.setAttribute('role','dialog');w.setAttribute('aria-label','Save');
    const ic=vid?'<path d="M4 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M16 10l4-2.5v9L16 14"/>':'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20 16l-5-5-8.5 8.5"/>';
    w.innerHTML='<div class="umaSaveIn"><i class="umaSaveIc"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg></i><span class="umaSaveT"><b>'+(what.charAt(0).toUpperCase()+what.slice(1))+' ready</b><button type="button" class="umaSaveFile">Save as file</button></span>'+
      '<button type="button" class="umaSaveGo">'+(media?'Save to Photos':'Save')+'</button><button type="button" class="umaSaveX" aria-label="Close">✕</button></div>';
    if(!document.getElementById('umaSaveCss')){const st=document.createElement('style');st.id='umaSaveCss';st.textContent='.umaSave{position:fixed;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:flex;justify-content:center;pointer-events:none}'+
      '.umaSaveIn{pointer-events:auto;display:flex;align-items:center;gap:10px;width:calc(100% - 28px);max-width:360px;box-sizing:border-box;padding:7px 7px 7px 8px;border-radius:20px;background:linear-gradient(180deg,rgba(38,44,56,.96),rgba(17,21,30,.96));color:#f8fafc;font:14px/1.2 system-ui,-apple-system,sans-serif;'+
        'box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 0 rgba(0,0,0,.35),0 14px 34px rgba(0,0,0,.32);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:umaUp .28s cubic-bezier(.2,.9,.3,1.2) both}'+
      '.umaSaveIc{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(180deg,#46c37b,#1f8a4f);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 0 rgba(0,0,0,.18),0 2px 0 #145c35}'+
      '.umaSaveIc svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
      '.umaSaveT{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px}.umaSaveT b{font-size:14px;font-weight:700;white-space:nowrap}'+
      '.umaSaveFile{border:0;background:none;padding:0;font:500 12px system-ui,-apple-system,sans-serif;color:#9ca3af;text-decoration:underline;text-underline-offset:2px;cursor:pointer}'+
      '.umaSaveGo{flex:none;border:0;border-radius:14px;padding:10px 14px;font:700 14px system-ui,-apple-system,sans-serif;color:#fff;white-space:nowrap;background:linear-gradient(180deg,#3fb872,#1f8a4f);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 2px 0 #145c35;cursor:pointer}'+
      '.umaSaveGo:active{transform:translateY(1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 1px 0 #145c35}'+
      '.umaSaveX{flex:none;width:26px;height:26px;margin-right:1px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#cbd5e1;font-size:12px;line-height:26px;padding:0;cursor:pointer}'+
      '@keyframes umaUp{from{opacity:0;transform:translateY(24px) scale(.96)}}';document.head.appendChild(st)}
    const end=r=>{w.remove();res(r)};
    w.querySelector('.umaSaveGo').onclick=async()=>{const r=await share();if(r==='blocked'){end(dl())}else end(r)};
    w.querySelector('.umaSaveFile').onclick=()=>end(dl());
    w.querySelector('.umaSaveX').onclick=()=>end('cancelled');
    document.body.appendChild(w);setTimeout(()=>{const g=w.querySelector('.umaSaveGo');g&&g.focus()},50)})};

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
