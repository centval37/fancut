/* Umacut accounts: the round profile button on the home page, sign-up and sign-in,
   and the profile sheet (name, Pro, change password, sign out, delete account).
   The account lives in Umacut's own database through /api/account. Signing in also tells
   RevenueCat who this is (see pro.js), so Pro follows the person to their other phones and the website.
   Testing: open a page with ?uacct=on to show it before it is switched on for everyone, ?uacct=off to hide. */
(function(){
  if(window.UAcct)return;
  const ON=true; // on for everyone (set false to hide accounts again)
  const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('uacct_'+k)||'null');if(v===null)localStorage.removeItem('uacct_'+k);else localStorage.setItem('uacct_'+k,JSON.stringify(v))}catch(e){return null}};
  const q=(location.search.match(/[?&]uacct=(on|off)\b/)||[])[1];if(q)LS('test',q==='off'?null:q);
  const SHOWN=()=>ON||LS('test')==='on';
  const NATIVE=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  const API=(/^https?:$/.test(location.protocol)&&!/^localhost$|^127\./.test(location.hostname)?'':'https://www.umacut.online')+'/api/account';
  const S={user:LS('user'),token:LS('token'),cfg:null};

  async function call(action,data){
    const h={'Content-Type':'application/json'};if(S.token)h.Authorization='Bearer '+S.token;
    let r;try{r=await fetch(API,{method:'POST',headers:h,body:JSON.stringify(Object.assign({action},data||{}))})}catch(e){throw new Error('offline')}
    const j=await r.json().catch(()=>({}));
    if(r.status===401&&j.error==='signed_out'){setUser(null,null);throw new Error('signed_out')}
    if(!r.ok)throw new Error(j.error||'server');return j}
  async function config(){if(S.cfg)return S.cfg;try{const r=await fetch(API+'?check=1');S.cfg=await r.json()}catch(e){S.cfg={db:'offline'}}return S.cfg}

  function setUser(user,token){
    if(token!==undefined){S.token=token;LS('token',token)}
    S.user=user||null;LS('user',S.user);paint();
    if(window.UPro&&UPro.account)UPro.account(S.user);
    document.dispatchEvent(new CustomEvent('uacct',{detail:S.user}))}
  // check the saved sign-in is still good (and pick up Pro bought elsewhere)
  async function refresh(){if(!S.token)return;try{const j=await call('me');setUser(j.user);askNews()}catch(e){}}
  // asks people who made their account before the news box existed, once, on the home page
  function askNews(){const u=S.user;if(!u||!u.email||u.newsAsked||LS('newsq'))return;
    setTimeout(()=>{const home=document.getElementById('home');
      if(!S.user||S.user.newsAsked||LS('newsq')||document.getElementById('uaB')||!home||!home.offsetParent)return;
      LS('newsq',1);
      const b=sheet(`<div class="uaT">Umacut news by email?</div>
        <p class="uaW">Hear about new features, tips and offers now and then. You can stop at any time from your profile or the link in any email.</p>
        <button class="uaGo" data-a="yes" type="button">Yes, email me</button>
        <button class="uaAlt" data-a="no" type="button">No thanks</button><div class="uaMsg" hidden></div>`);
      const msg=msgIn(b);
      const pick=async(on,t)=>{t.disabled=true;msg('');try{const j=await call('news',{on});setUser(j.user);b.remove();if(on)toast('You’ll get Umacut news by email')}catch(err){msg(errText(err));t.disabled=false}};
      b.querySelector('[data-a=yes]').onclick=e=>pick(true,e.target);b.querySelector('[data-a=no]').onclick=e=>pick(false,e.target)},4000)}
  // after a purchase or restore on this phone, ask the server to check Pro again
  document.addEventListener('upro-bought',()=>{if(S.token)call('pro').then(j=>setUser(j.user)).catch(()=>{})});

  /* ---------- look ---------- */
  const st=document.createElement('style');
  st.textContent=`
.uaBtn{flex:none;order:99;width:36px;height:36px;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;font:800 15px/1 system-ui,-apple-system,sans-serif;color:#fff;background:#334155 center/cover no-repeat;margin-left:auto;overflow:hidden}
#home>h1:has(.upPill) .uaBtn{margin-left:8px}
#home>h1 .upPill{order:98}
.uaBtn.pic{box-shadow:0 0 0 2px #fff,0 2px 8px rgba(0,0,0,.25)}
.uaBtn.in{background:linear-gradient(135deg,#0ea5e9,#6366f1)}
.uaBtn.pic{background-color:#334155;background-size:cover;background-position:center;background-repeat:no-repeat}
.uaBtn svg{width:18px;height:18px}
#home>h1.uaH{display:flex;align-items:center;gap:8px}
.uaB{position:fixed;inset:0;z-index:305;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;animation:uaF .2s ease both}
.uaS{position:relative;width:100%;max-width:460px;max-height:94vh;overflow:auto;background:#fff;color:#0f172a;border-radius:26px 26px 0 0;padding:24px 20px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.4 system-ui,-apple-system,sans-serif;animation:uaU .3s cubic-bezier(.2,.9,.3,1) both}
@media (min-width:600px){.uaB{align-items:center}.uaS{border-radius:26px}}
.uaX{position:absolute;right:14px;top:14px;width:34px;height:34px;border:0;border-radius:50%;background:#f1f5f9;color:#475569;font:600 18px system-ui;cursor:pointer}
.uaT{font:900 24px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:-.01em;margin:2px 0 4px}
.uaW{color:#475569;margin:0 0 14px;font-size:14px}
.uaTabs{display:flex;gap:6px;background:#f1f5f9;border-radius:12px;padding:4px;margin:0 0 14px}
.uaTabs button{flex:1;border:0;border-radius:9px;padding:9px;font:700 14px system-ui;background:none;color:#475569;cursor:pointer}
.uaTabs button[aria-pressed=true]{background:#fff;color:#0f172a;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.uaS label{display:block;font:600 13px system-ui;color:#334155;margin:0 0 10px}
.uaS input{display:block;width:100%;box-sizing:border-box;margin-top:5px;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px;font:16px system-ui;color:#0f172a;background:#fff}
.uaS input:focus{outline:none;border-color:#6366f1}
.uaGo{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:800 16px system-ui;color:#fff;cursor:pointer;background:#0f172a;margin-top:4px}
.uaGo[disabled]{opacity:.6}
.uaAlt{display:block;width:100%;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;font:700 15px system-ui;color:#0f172a;background:#fff;cursor:pointer;margin-top:10px}
.uaAlt.red{color:#b91c1c;border-color:#fecaca}
.uaMsg{margin:10px 0 0;text-align:center;font:600 13px system-ui;color:#b45309}
.uaOr{display:flex;align-items:center;gap:10px;color:#94a3b8;font:600 12px system-ui;margin:14px 0}.uaOr:before,.uaOr:after{content:'';flex:1;height:1px;background:#e2e8f0}
.uaG{display:flex;justify-content:center;min-height:44px}
.uaPic{display:flex;align-items:center;gap:14px;margin:6px 0 14px}
.uaAv{flex:none;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;font:800 28px system-ui;color:#fff;background:linear-gradient(135deg,#0ea5e9,#6366f1) center/cover no-repeat}
.uaPic .bt{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.uaPic button{border:1.5px solid #e2e8f0;border-radius:999px;padding:8px 14px;font:700 13px system-ui;color:#0f172a;background:#fff;cursor:pointer}
.uaPic button.lnk{border:0;padding:2px 4px;color:#b91c1c;background:none;font-weight:600}
.uaRow{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid #f1f5f9;font-size:14px}.uaRow span{color:#64748b}.uaRow b{text-align:right;word-break:break-all}
.uaS label.uaChk{display:flex;align-items:flex-start;gap:10px;font:500 13.5px/1.4 system-ui;color:#334155;margin:2px 0 14px;cursor:pointer}
.uaS label.uaChk input{flex:none;display:inline-block;width:20px;height:20px;margin:0;padding:0;border:0;accent-color:#0f172a}
.uaSw{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #f1f5f9;font-size:14px}.uaSw span{color:#64748b}.uaSw small{display:block;color:#94a3b8;font-size:12px}
.uaSw input{flex:none;appearance:none;-webkit-appearance:none;width:46px;height:28px;margin:0;padding:0;border:0;border-radius:999px;background:#cbd5e1;position:relative;cursor:pointer;transition:background .2s}
.uaSw input:before{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}
.uaSw input:checked{background:#16a34a}.uaSw input:checked:before{transform:translateX(18px)}
.uaF{color:#64748b;font-size:11.5px;line-height:1.45;margin:12px 0 0;text-align:center}.uaF a{color:#475569}
@keyframes uaF{from{opacity:0}}@keyframes uaU{from{transform:translateY(40px);opacity:0}}`;
  (document.head||document.documentElement).appendChild(st);
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ERR={bad_photo:'That picture couldn\u2019t be used. Try another one.',bad_email:'That email address doesn’t look right.',short_password:'Use at least 8 characters for the password.',email_taken:'That email already has an account. Try signing in.',
    wrong:'That email or password doesn’t match.',wait:'Too many tries. Please wait 15 minutes and try again.',too_many_signups:'Too many new accounts from this network. Please try again in an hour.',google_failed:'Google sign-in didn’t work. Please try again.',
    no_email:'Add an email address to your account to get news emails.',offline:'You seem to be offline. Check your connection.',no_db:'Accounts aren’t open yet. Please try again soon.',signed_out:'Please sign in again.'};
  const errText=e=>ERR[e&&e.message]||'Something went wrong. Please try again.';

  /* ---------- the round button on the home page ---------- */
  function paint(){
    const home=document.getElementById('home'),h1=home&&home.querySelector('h1');if(!h1)return;
    let b=document.getElementById('uaBtn');
    if(!SHOWN()){if(b)b.remove();return}
    if(!b){b=document.createElement('button');b.type='button';b.id='uaBtn';b.className='uaBtn';b.onclick=()=>open();h1.classList.add('uaH');h1.appendChild(b)}
    const u=S.user;b.classList.toggle('in',!!u);b.setAttribute('aria-label',u?'Your profile':'Sign in');
    b.classList.toggle('pic',!!(u&&u.photo));b.style.backgroundImage=u&&u.photo?`url("${u.photo}")`:'';
    b.innerHTML=u?(u.photo?'':esc(initial(u))):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'}

  /* ---------- the sheet ---------- */
  function sheet(html){
    const old=document.getElementById('uaB');if(old)old.remove();
    const b=document.createElement('div');b.className='uaB';b.id='uaB';
    b.innerHTML=`<div class="uaS" role="dialog" aria-modal="true"><button class="uaX" aria-label="Close">✕</button>${html}</div>`;
    document.body.appendChild(b);b.querySelector('.uaX').onclick=()=>b.remove();b.onclick=e=>{if(e.target===b)b.remove()};
    return b}
  const msgIn=b=>t=>{const m=b.querySelector('.uaMsg');if(m){m.hidden=!t;m.textContent=t||''}};

  const initial=u=>((u.name||u.email||'?').trim()[0]||'?').toUpperCase();
  const okPhoto=p=>typeof p==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);
  // makes a small square photo (360 x 360) from the picture they choose, so it loads fast everywhere
  function squarePhoto(file){return new Promise((ok,no)=>{const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const n=360,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),s=Math.min(im.naturalWidth,im.naturalHeight);
      g.fillStyle='#fff';g.fillRect(0,0,n,n);g.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,n,n);URL.revokeObjectURL(url);
      let q=.85,d=c.toDataURL('image/jpeg',q);while(d.length>150000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}ok(d)};
    im.onerror=()=>{URL.revokeObjectURL(url);no(new Error('bad_photo'))};im.src=url})}
  function open(mode){if(S.user)return profile();signIn(mode||'signup')}

  async function signIn(mode){
    const b=sheet(`<div class="uaT">Your Umacut account</div>
      <p class="uaW">Keep your Pro and your settings when you change phones. Everything else in Umacut works without an account.</p>
      <div class="uaTabs"><button data-m="signup">Create account</button><button data-m="login">Sign in</button></div>
      <form novalidate>
        <label class="uaName">Your name<input name="name" autocomplete="name" maxlength="60"></label>
        <label>Email<input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" required></label>
        <label>Password<input name="password" type="password" minlength="8" required></label>
        <label class="uaChk uaNews"><input type="checkbox" name="news"><span>Email me Umacut news and offers. You can stop at any time.</span></label>
        <button class="uaGo" type="submit"></button><div class="uaMsg" hidden></div>
      </form>
      <div class="uaGoogle" hidden><div class="uaOr">or</div><div class="uaG" id="uaG"></div></div>
      <p class="uaF">By creating an account you agree to how we look after your data in our <a href="https://umacut.online/privacy.html" target="_blank" rel="noopener">Privacy notice</a>.</p>`);
    const msg=msgIn(b),f=b.querySelector('form'),go=f.querySelector('.uaGo');
    const setMode=m=>{mode=m;b.querySelectorAll('.uaTabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===m));
      b.querySelector('.uaName').hidden=m!=='signup';b.querySelector('.uaNews').hidden=m!=='signup';f.password.autocomplete=m==='signup'?'new-password':'current-password';go.textContent=m==='signup'?'Create account':'Sign in';msg('')};
    b.querySelectorAll('.uaTabs button').forEach(x=>x.onclick=()=>setMode(x.dataset.m));setMode(mode);
    f.onsubmit=async e=>{e.preventDefault();go.disabled=true;msg('');
      try{const j=await call(mode,{name:f.name.value,email:f.email.value,password:f.password.value,news:mode==='signup'&&f.news.checked});setUser(j.user,j.token);b.remove();
        toast(mode==='signup'?'Your account is ready':'You’re signed in')}
      catch(err){msg(errText(err))}finally{go.disabled=false}};
    // Google sign-in, on the website only (the iPhone app uses email for now)
    if(!NATIVE()){const c=await config();if(c&&c.google&&document.body.contains(b))google(b,c.google,msg)}}

  function google(b,clientId,msg){
    const draw=()=>{try{google_.accounts.id.initialize({client_id:clientId,callback:async r=>{msg('');
        try{const j=await call('google',{credential:r.credential});setUser(j.user,j.token);b.remove();toast('You’re signed in')}catch(e){msg(errText(e))}}});
      google_.accounts.id.renderButton(b.querySelector('#uaG'),{theme:'outline',size:'large',shape:'pill',text:'continue_with',width:300});
      b.querySelector('.uaGoogle').hidden=false}catch(e){}};
    let google_=window.google;
    if(google_&&google_.accounts)return draw();
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{google_=window.google;draw()};document.head.appendChild(s)}

  function profile(){
    const u=S.user||{};
    const pro=u.pro?(u.proUntil?'Pro until '+new Date(u.proUntil).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Pro'):((window.UPro&&UPro.pro)?'Pro (on this phone)':'Basic');
    let photo=u.photo||null;
    const b=sheet(`<div class="uaT">Your profile</div>
      <div class="uaPic"><div class="uaAv"></div><div class="bt"><button type="button" data-a="pic">${photo?'Change photo':'Add a photo'}</button>
        <button type="button" class="lnk" data-a="nopic"${photo?'':' hidden'}>Remove photo</button></div>
        <input type="file" accept="image/*" hidden></div>
      <form class="uaPf" novalidate><label>Your name<input name="name" autocomplete="name" maxlength="60" value="${esc(u.name)}"></label></form>
      <div class="uaRow"><span>Email</span><b>${esc(u.email||'Google account')}</b></div>
      <div class="uaRow"><span>Plan</span><b>${esc(pro)}</b></div>
      <button class="uaAlt" data-a="paym" type="button" hidden>Manage website payment</button>
      ${u.email?`<label class="uaSw"><span>News emails<small>New features, tips and offers</small></span><input type="checkbox" data-a="news" role="switch"${u.news?' checked':''} aria-label="News emails"></label>`:''}
      <div class="uaRow"><span>Account ID</span><button type="button" class="lnk" data-a="cpid" style="font:inherit;border:0;background:none;color:#2563eb;font-weight:600;padding:0;cursor:pointer;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Copy</button></div>
      <div class="uaMsg" hidden></div>
      <button class="uaGo" data-a="save" type="button">Save</button>
      ${u.password?'<button class="uaAlt" data-a="pw" type="button">Change password</button>':u.email?'<button class="uaAlt" data-a="pw" type="button">Set a password</button>':''}
      <button class="uaAlt" data-a="out" type="button">Sign out</button>
      <button class="uaAlt red" data-a="del" type="button">Delete my account</button>
      <p class="uaF">Deleting your account removes your name, email and sign-ins from Umacut. An Apple subscription keeps running until you cancel it in iPhone Settings.</p>`);
    const msg=msgIn(b),av=b.querySelector('.uaAv'),fi=b.querySelector('.uaPic input'),pb=b.querySelector('[data-a=pic]'),rb=b.querySelector('[data-a=nopic]');
    const showPic=()=>{av.style.backgroundImage=photo?`url("${photo}")`:'';av.textContent=photo?'':initial(u);pb.textContent=photo?'Change photo':'Add a photo';rb.hidden=!photo};showPic();
    {const cb=b.querySelector('[data-a=cpid]');if(cb)cb.onclick=async()=>{const id=String(u.id||'');try{await navigator.clipboard.writeText(id);cb.textContent='Copied'}catch(e){cb.textContent=id}}}
    pb.onclick=()=>fi.click();
    fi.onchange=async()=>{const f=fi.files&&fi.files[0];fi.value='';if(!f)return;msg('');try{const d=await squarePhoto(f);if(!okPhoto(d))throw new Error('bad_photo');photo=d;showPic();msg('Tap Save to keep your new photo.')}catch(e){msg(errText(e))}};
    rb.onclick=()=>{photo=null;showPic();msg('Tap Save to remove your photo.')};
    b.querySelector('[data-a=save]').onclick=async e=>{const t=e.target;t.disabled=true;msg('');
      try{const j=await call('update',{name:b.querySelector('.uaPf').name.value,photo});setUser(j.user);toast('Saved');b.remove()}catch(err){msg(errText(err))}finally{t.disabled=false}};
    b.querySelector('.uaPf').onsubmit=e=>{e.preventDefault();b.querySelector('[data-a=save]').click()};
    const pw=b.querySelector('[data-a=pw]');if(pw)pw.onclick=()=>changePw(!u.password,u.email);
    const nw=b.querySelector('[data-a=news]');if(nw)nw.onchange=async()=>{const on=nw.checked;nw.disabled=true;msg('');
      try{const j=await call('news',{on});setUser(j.user);toast(on?'You’ll get Umacut news by email':'News emails are off')}catch(err){nw.checked=!on;msg(errText(err))}finally{nw.disabled=false}};
    // shows only when this account has a plan bought on the website (Paystack)
    {const pm=b.querySelector('[data-a=paym]');pm.onclick=()=>{b.remove();UPro.webManage()};
      if(!window.Capacitor&&window.UPro&&UPro.webSub)UPro.webSub().then(x=>{if(x)pm.hidden=false})}
    b.querySelector('[data-a=out]').onclick=async()=>{try{await call('logout')}catch(e){}setUser(null,null);b.remove();toast('You’re signed out')};
    const del=b.querySelector('[data-a=del]');del.onclick=async()=>{
      if(!del.dataset.sure){del.dataset.sure=1;del.textContent='Tap again to delete for good';return}
      del.disabled=true;msg('');try{if(window.UPro&&UPro.webCancel)await UPro.webCancel();await call('delete');setUser(null,null);b.remove();toast('Your account is deleted')}catch(err){msg(errText(err));del.disabled=false}}}

  /* fresh: a Google account with no password yet sets one, so it can also sign in with email and password (the iPhone app) */
  function changePw(fresh,email){
    const b=sheet(fresh?`<div class="uaT">Set a password</div>
      <p class="uaW">Then you can also sign in with <b>${esc(email||'')}</b> and this password, for example in the Umacut iPhone app. Google sign-in keeps working.</p>
      <form novalidate><label>New password<input name="password" type="password" autocomplete="new-password" minlength="8"></label>
      <button class="uaGo" type="submit">Set password</button><div class="uaMsg" hidden></div></form>
      <p class="uaF">At least 8 characters. Your other devices will be signed out.</p>`
      :`<div class="uaT">Change password</div>
      <form novalidate><label>Current password<input name="old" type="password" autocomplete="current-password"></label>
      <label>New password<input name="password" type="password" autocomplete="new-password" minlength="8"></label>
      <button class="uaGo" type="submit">Change password</button><div class="uaMsg" hidden></div></form>
      <p class="uaF">Your other devices will be signed out.</p>`);
    const msg=msgIn(b),f=b.querySelector('form'),go=f.querySelector('.uaGo');
    f.onsubmit=async e=>{e.preventDefault();go.disabled=true;msg('');
      try{await call('password',{old:f.old?f.old.value:'',password:f.password.value});b.remove();if(fresh&&typeof refresh==='function')refresh();toast(fresh?'Password set. You can sign in with it on any device':'Password changed')}catch(err){msg(errText(err))}finally{go.disabled=false}}}

  function toast(t){if(window.UPro&&UPro.toast)return UPro.toast(t);const d=document.createElement('div');d.textContent=t;
    d.style.cssText='position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:310;background:#0f172a;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:999px';
    document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}

  window.UAcct={get user(){return S.user},get signedIn(){return !!S.user},open,refresh,shown:SHOWN,_s:S};
  const boot=()=>{paint();if(S.user&&window.UPro&&UPro.account)UPro.account(S.user);if(SHOWN())refresh()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  // the home title can be drawn after this file runs
  new MutationObserver(()=>{if(!SHOWN()||document.getElementById('uaBtn'))return;clearTimeout(paint.t);paint.t=setTimeout(paint,60)}).observe(document.documentElement,{childList:true,subtree:true});
})();
