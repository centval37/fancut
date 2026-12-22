/* Umacut Pro: who has Pro, the Pro screen, the small PRO tags and the free-try counter.
   On iPhone, purchases go through Apple using RevenueCat (its add-on is called "Purchases").
   RevenueCat remembers Pro by the person's Apple ID, and by their Umacut account once they sign in (account.js).
   Locks only switch on where Pro can be bought (the iPhone app, once RevenueCat is set up),
   so nobody is blocked from a feature they have no way to pay for.
   On the website (never inside the iPhone app), Pro is bought by card through Paystack (/api/pay, cloudflare/pay.js).
   Testing on any device: open a page with ?upro=test (locks on, pretend shop, nothing can be bought or unlocked), ?upro=off.
   ?upro=web: website only, locks on with the real Paystack shop (in Paystack test mode while testing). */
(function(){
  if(window.UPro)return;
  const CFG={
    rcKey:'appl_LMbVIWeLtvqKyAleVwmDCwwejtd',                 // RevenueCat public iOS key (starts with appl_). Public on purpose; never a secret key.
    entitlement:'Umacut Pro', // the entitlement made in RevenueCat (any active one also counts)
    tries:3,                  // free Auto Style / Motion video exports before Pro
    trialDays:7,
    preview:{yearly:'$39.99',monthly:'$3.99'}, // shown only in test mode, before Apple's real prices load
    terms:'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
    privacy:'https://umacut.online/privacy.html'
  };
  const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('upro_'+k)||'null');if(v===null)localStorage.removeItem('upro_'+k);else localStorage.setItem('upro_'+k,JSON.stringify(v))}catch(e){return null}};
  // test switch from the address bar, remembered on this device
  const q=(location.search.match(/[?&]upro=(test|off|web)\b/)||[])[1];if(q)LS('test',q==='off'?null:q);
  // the old "act as Pro" test switch is gone: clear it from any device that still has it saved
  if(LS('test')==='pro')LS('test',null);
  const TEST=LS('test');
  /* Website Pro locks: on (the owner's word, 22 Dec 2026). */
  const WEB_LOCKS=true;
  // the website in a normal browser; the iPhone app (Capacitor) never counts, so it never shows a card payment
  const WEB=()=>!window.Capacitor&&/^https:$/.test(location.protocol)&&/(^|\.)umacut\.online$/.test(location.hostname);
  const PAY='/api/pay';
  const NATIVE=()=>!!(window.Capacitor&&Capacitor.nativePromise&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios'&&(!Capacitor.isNativePlatform||Capacitor.isNativePlatform()));
  const rc=(m,o)=>{const C=window.Capacitor,P=C&&C.Plugins&&C.Plugins.Purchases;o=o||{};
    if(P&&typeof P[m]==='function'){const r=P[m](o);return r&&r.then?r:Promise.resolve(r)}
    if(m==='configure'&&C.nativeCallback){return new Promise(res=>{try{C.nativeCallback('Purchases','configure',o)}catch(e){}setTimeout(res,600)})}
    return C.nativePromise('Purchases',m,o)};
  const S={ready:false,shop:false,offer:null,web:false,webOffer:null,pro:false,until:null,rcPro:false,acPro:false,acUntil:null,acId:null};
  // the Umacut account (account.js) signed in on this device, if any
  const acct=()=>{try{return JSON.parse(localStorage.getItem('uacct_user')||'null')}catch(e){return null}};
  // tells the iPhone app whether screen recording may show the app (older builds simply ignore it)
  let guardSent=null;const guard=()=>{const C=window.Capacitor;if(!C||!C.nativePromise||!(C.getPlatform&&C.getPlatform()==='ios')||guardSent===S.pro)return;guardSent=S.pro;try{const p=C.nativePromise('UmaAI','screenGuard',{allow:!!S.pro});if(p&&p.catch)p.catch(()=>{guardSent=null})}catch(e){guardSent=null}};
  const mix=()=>{S.pro=S.rcPro||S.acPro;guard()};
  // last known state, so the app knows right away (also offline)
  const c0=LS('state');if(c0&&c0.pro&&(!c0.until||new Date(c0.until)>new Date()))S.rcPro=true;
  {const a=acct();if(a&&a.pro){S.acPro=true;S.acUntil=a.proUntil||null}}
  mix();
  const enforce=()=>TEST==='test'||(S.shop&&NATIVE())||(S.web&&WEB()&&(WEB_LOCKS||TEST==='web'));
  const FEAT={auto:'Motion videos',acut:'Auto cut',scut:'Cut silence',trans:'This transition',looks:'This look',vq:'Glow, halation and face smoothing',
    tpl:'This template',aitool:'This AI tool',live:'Live football tables and fixtures',autoq:'Auto enhance, HD quality, noise reduction and stabilize',football:'Pro football analysis designs',textpro:'Pro text styles',max:'Best quality export',mark:'Exports without the Umacut mark',
    brand:'Brand kit',stick:'This sticker',cutout:'Background removal',bgpro:'This background',fx:'This effect',elem:'This element',read:'Read-along captions',collage:'Advanced collages',bigtext:'Big 3D neon text',k4:'4K export',roomfx:'Room and studio filters',capadv:'Pro caption styles'};

  /* ---------- RevenueCat ---------- */
  function readInfo(r){const ci=(r&&(r.customerInfo||r))||{},act=(ci.entitlements&&ci.entitlements.active)||{},e=act[CFG.entitlement]||act[Object.keys(act)[0]];
    S.rcPro=!!e;S.until=e&&e.expirationDate||S.acUntil||null;mix();LS('state',{pro:!!e,until:e&&e.expirationDate||null,t:Date.now()});paint();return S.pro}
  /* Signed in to a Umacut account: tell RevenueCat it's this person, so Pro follows them to
     other phones and the website. Signed out: back to an anonymous buyer on this phone. */
  async function rcWho(){if(!S.shop)return;const a=acct(),id=a&&a.id||null;if(id===S.acId)return;
    try{if(id){readInfo(await rc('logIn',{appUserID:id}))}else if(S.acId){readInfo(await rc('logOut'))}S.acId=id}catch(e){S.acId=id}}
  function account(u){S.acPro=!!(u&&u.pro);S.acUntil=u&&u.proUntil||null;if(!S.rcPro)S.until=S.acUntil;mix();paint();rcWho();welcome(u)}
  /* Website only: a new account gets a free week of Pro (the server decides who is new; asked once per account on this device).
     That week is their free trial, so the prices are fetched again after it (no second free week on the yearly plan). */
  function welcome(u){if(!u||!u.id||!WEB()||!S.web||LS('wel_'+u.id))return;LS('wel_'+u.id,1);
    S.welP=payCall('welcome').then(async j=>{if(j&&j.given){toast(`Welcome! You have ${j.days} days of Umacut Pro free`,4000);if(window.UAcct)await UAcct.refresh()}
      await webPlans()}).catch(()=>{}).finally(()=>{S.welP=null})}
  async function start(){
    if(NATIVE()&&CFG.rcKey){try{
      let on=false;try{on=!!(await rc('isConfigured')).isConfigured}catch(e){}
      if(!on)await rc('configure',{apiKey:CFG.rcKey});
      S.shop=true;readInfo(await rc('getCustomerInfo'));await rcWho();
      const o=await offerings();if(!o||!(o.yearly||o.monthly)){S.offer=null;S.shop=false}}catch(e){S.shop=false}}
    if(WEB()&&(WEB_LOCKS||TEST==='web')){await webPlans();welcome(acct())}
    /* Locks only switch on once Apple has products to sell, so nobody is locked out with no way to pay. */
    S.ready=true;paint();document.dispatchEvent(new CustomEvent('upro'));
    /* (Dec 20) the Pro screen no longer opens by itself when the app starts */}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.shop)rc('getCustomerInfo').then(readInfo).catch(()=>{})});
  async function offerings(){if(S.web&&WEB())return (await webPlans())||S.webOffer;if(S.offer)return S.offer;if(!S.shop)return null;
    try{const r=await rc('getOfferings'),o=(r&&(r.current||(r.offerings&&r.offerings.current)))||null,ps=(o&&o.availablePackages)||[];
      S.offer={yearly:ps.find(p=>p.packageType==='ANNUAL'||/annual|year/i.test(p.identifier||'')),monthly:ps.find(p=>p.packageType==='MONTHLY'||/month/i.test(p.identifier||''))};return S.offer}catch(e){return null}}
  const bought=ok=>{if(ok)document.dispatchEvent(new CustomEvent('upro-bought'));return ok};
  async function buy(pkg){if(!pkg)throw new Error('none');if(pkg.web)return webBuy(pkg);const r=await rc('purchasePackage',{aPackage:pkg});return bought(readInfo(r))}
  async function restore(){if(S.web&&WEB())return webCheck();const r=await rc('restorePurchases');return bought(readInfo(r))}

  /* ---------- the website: Paystack ---------- */
  const tok=()=>(window.UAcct&&UAcct._s&&UAcct._s.token)||null;
  async function payCall(action,data){const h={'Content-Type':'application/json'},t=tok();if(t)h.Authorization='Bearer '+t;
    const r=await fetch(PAY,{method:'POST',headers:h,body:JSON.stringify(Object.assign({action},data||{}))});const j=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error(j.error||'server');e.code=j.error;throw e}return j}
  // the prices for this visitor (naira; Nigeria and abroad differ), shaped like the App Store ones so the Pro screen reads them the same way
  async function webPlans(){try{const j=await payCall('plans');if(!j.ok)return null;
      const pk=k=>({web:true,k,approx:j[k].approx,trial:!!j[k].trial,product:{priceString:j[k].price,price:j[k].amount,currencyCode:j[k].currency,introPrice:j[k].trial?{price:0,periodNumberOfUnits:j.trialDays||7,periodUnit:'DAY'}:null}});
      S.webOffer={yearly:pk('yearly'),monthly:pk('monthly'),check:j.check,mode:j.mode,used:!!j.used};S.web=true;return S.webOffer}catch(e){return null}}
  const loadPop=()=>window.PaystackPop?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://js.paystack.co/v2/inline.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  async function afterPay(ref){const j=await payCall('verify',{reference:ref});if(j.ok&&window.UAcct)await UAcct.refresh();return bought(!!j.ok&&S.pro)}
  async function webBuy(pkg){
    const A=window.UAcct;
    if(A&&!A.signedIn){toast('Sign in first, so Pro stays with your account',3000);A.open('signup');await new Promise(r=>setTimeout(r,300));await gone('uaB');if(!A.signedIn)return false
      await new Promise(r=>setTimeout(r,600));if(S.welP)await S.welP;if(A.refresh)await A.refresh();if(S.pro)return bought(true)}
    const j=await payCall('start',{plan:pkg.k,back:location.pathname});
    // the free trial needs no card: Pro is on straight away, a plan is chosen only after the trial
    if(j.given){if(window.UAcct)await UAcct.refresh();webPlans();return bought(true)}
    try{await loadPop()}catch(e){location.href=j.url;return false}
    // Paystack's card window opens over the page, so the work on the page stays as it is
    return new Promise(res=>{let done=false,tries=0;const end=v=>{if(done)return;done=true;clearInterval(poll);res(v)};
      const check=()=>afterPay(j.reference).then(ok=>{if(ok)end(true)}).catch(()=>{});
      const poll=setInterval(()=>{if(++tries>120)return end(false);check()},5000);
      try{new PaystackPop().resumeTransaction(j.access,{onSuccess:t=>{afterPay((t&&t.reference)||j.reference).then(end,()=>end(false))},onCancel:()=>{afterPay(j.reference).then(end,()=>end(false))},onError:()=>end(false)})}
      catch(e){clearInterval(poll);location.href=j.url}})}
  async function webCheck(){if(window.UAcct)await UAcct.refresh();return bought(S.pro)}
  // back from Paystack's own page (only used if its card window could not open): count the payment now
  if(WEB()&&/[?&]upay=1\b/.test(location.search)){const ref=(location.search.match(/[?&](?:reference|trxref)=([A-Za-z0-9._=-]+)/)||[])[1];
    try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
    if(ref)addEventListener('load',()=>setTimeout(()=>afterPay(ref).then(ok=>toast(ok?'Welcome to Umacut Pro!':'We are still waiting for Paystack. Pro turns on as soon as the payment is confirmed.',4000)).catch(()=>{}),800))}
  // Pro bought on the website: Paystack's page to change the card or cancel
  async function webManage(){const w=window.open('about:blank','_blank');try{const j=await payCall('manage');if(w)w.location=j.url;else location.href=j.url}
    catch(e){if(w)w.close();toast(e.code==='no_plan'?'Your Pro was not bought on this website':'Could not open the payment page. Try again.',3500)}}

  /* ---------- look ---------- */
  const st=document.createElement('style');
  st.textContent=`
.upPill{display:inline-flex;align-items:center;gap:5px;margin-left:auto;border:0;border-radius:999px;padding:7px 12px;font:800 12px/1 system-ui,-apple-system,sans-serif;letter-spacing:.06em;cursor:pointer;color:#fff;background:linear-gradient(135deg,#f59e0b,#ef4444 55%,#8b5cf6);box-shadow:0 6px 16px -6px rgba(239,68,68,.6)}
.upPill.on{background:#0f172a}
#home>h1.upH{display:flex;align-items:center;gap:8px}
.upB{position:fixed;inset:0;z-index:300;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;animation:upF .2s ease both}
.upS{position:relative;width:100%;max-width:520px;max-height:94vh;overflow:auto;background:#fff;color:#0f172a;border-radius:26px 26px 0 0;padding:20px 18px calc(14px + env(safe-area-inset-bottom,0px));font:15px/1.4 system-ui,-apple-system,sans-serif;animation:upU .35s cubic-bezier(.2,.9,.3,1) both}
@media (min-width:600px){.upB{align-items:center}.upS{border-radius:26px}}
.upX{position:absolute;right:14px;top:14px;width:34px;height:34px;border:0;border-radius:50%;background:#f1f5f9;color:#475569;font:600 18px system-ui;cursor:pointer}
.upT{font:900 26px/1.05 system-ui,-apple-system,sans-serif;letter-spacing:-.02em;margin:0 0 4px}
.upT i{font-style:normal;background:linear-gradient(135deg,#f59e0b,#ef4444 55%,#8b5cf6);-webkit-background-clip:text;background-clip:text;color:transparent}
.upW{color:#475569;margin:0 0 10px;font-size:14px}.upW b{color:#0f172a}
.upL{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:9px}.upL li{display:flex;gap:10px;align-items:flex-start}
.upL li:before{content:'✓';flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#dcfce7;color:#16a34a;font:900 12px system-ui}
.upP{display:grid;gap:12px;margin:14px 0 12px}
.upO{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;border:2px solid #e2e8f0;background:#fff;border-radius:16px;padding:11px 14px;font:inherit;color:inherit;cursor:pointer}
.upO[aria-pressed=true]{border-color:#ef4444;background:#fff7f5}.upO b{display:block;font-size:16px}.upO small{color:#64748b}.upO .pr{font:800 16px system-ui;white-space:nowrap}
.upO em{position:absolute;top:-10px;left:14px;font:800 10px system-ui;letter-spacing:.06em;font-style:normal;color:#fff;background:#ef4444;border-radius:999px;padding:3px 8px}
.upGo{display:block;width:100%;border:0;border-radius:16px;padding:14px;font:800 17px system-ui;color:#fff;cursor:pointer;background:linear-gradient(135deg,#f59e0b,#ef4444 55%,#8b5cf6)}
.upGo[disabled]{opacity:.6}
.upF{color:#64748b;font-size:11px;line-height:1.4;margin:8px 0 0;text-align:center}.upF a,.upF button{color:#475569;border:0;background:none;font:600 12px system-ui;text-decoration:underline;cursor:pointer;padding:4px}
.upC{width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:13px}
.upK{list-style:none;margin:0;padding:0;display:grid;gap:5px;font-size:14px;color:#0f172a}.upK li{position:relative;padding-left:24px}.upK li:before{content:'✓';position:absolute;left:0;top:1px;width:17px;height:17px;border-radius:50%;background:#dcfce7;color:#16a34a;font:900 10px/17px system-ui;text-align:center}
.upD{margin:8px 0 0}.upD summary{cursor:pointer;font:700 13px system-ui;color:#ef4444;list-style:none}.upD summary::-webkit-details-marker{display:none}.upD summary:after{content:' ▾'}.upD[open] summary:after{content:' ▴'}
.upC th{font:800 11px system-ui;letter-spacing:.06em;color:#64748b;text-align:center;padding:0 4px 8px;width:22%}.upC th:first-child{text-align:left;width:auto}
.upC th.p{color:#ef4444}
.upC td{padding:9px 4px;border-top:1px solid #f1f5f9;text-align:center;color:#475569}.upC td:first-child{text-align:left;color:#0f172a;font-weight:600}
.upC td.p{background:#fff7f5;color:#0f172a;font-weight:700}.upC tr:last-child td.p{border-radius:0 0 10px 10px}.upC th.p{background:#fff7f5;border-radius:10px 10px 0 0;padding-top:8px}
.upC .y{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#dcfce7;color:#16a34a;font:900 11px system-ui}
.upC .n{color:#cbd5e1}
.upTl{list-style:none;margin:0 0 14px;padding:0 0 0 18px;border-left:2px dashed #fecaca;display:grid;gap:10px}
.upTl li{position:relative;font-size:13.5px;color:#475569}.upTl li b{display:block;color:#0f172a;font-size:14px}
.upTl li:before{content:'';position:absolute;left:-25px;top:3px;width:12px;height:12px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #fff}
.upO .pm{display:block;font:600 12px system-ui;color:#64748b;text-align:right}
.upMsg{margin:10px 0 0;text-align:center;font:600 13px system-ui;color:#b45309}
html.upro-lock :is(#xq [data-v=max],#xq [data-v=k4],[data-act=acut],[data-act=scut],[data-lq]){position:relative}
html.upro-lock #fcCreate :not(.tmot)>.tgrid2>.tpc:nth-child(n+5) .tim{position:relative}
html.upro-lock :is(#xq [data-v=max],#xq [data-v=k4],[data-act=acut],[data-act=scut],[data-lq] .tim,#fcCreate :not(.tmot)>.tgrid2>.tpc:nth-child(n+5) .tim,#pnBody .rt.upk,#pnBody .ft.upk)::after{content:'PRO';position:absolute;top:4px;right:4px;z-index:2;font:900 8.5px/1 system-ui;letter-spacing:.05em;color:#fff;background:linear-gradient(135deg,#f59e0b,#ef4444);border-radius:5px;padding:3px 4px;pointer-events:none}
html.upro-lock #pnBody :is(.rt,.ft).upk{position:relative}
.upToast{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:310;background:#0f172a;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:999px;box-shadow:0 10px 24px rgba(0,0,0,.25);animation:upF .2s ease both}
@keyframes upF{from{opacity:0}}@keyframes upU{from{transform:translateY(40px);opacity:0}}`;
  (document.head||document.documentElement).appendChild(st);
  function toast(t,ms){const d=document.createElement('div');d.className='upToast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),ms||2600)}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- which things are Pro ---------- */
  /* 14 filters are free (Dec 20) */
  const FREE_LOOKS=new Set(['normal','vivid','bright','warm','cool','vintage','mono','pastel','sunset','punchy','cinema','teal','matte','moody','noir']);
  const FREE_TR=new Set(['g:whip-pan','g:flash-through-white']);
  const VQ_PRO=new Set(['pro','gw','ha','sm','lt']);
  const tab=k=>!!document.querySelector(`#pnTabs [data-k="${k}"][aria-pressed="true"]`);
  const LOCKS=[
    ['[data-act="acut"]','acut'],['[data-act="scut"]','scut'],
    ['#xq [data-v="max"]','max'],['#xq [data-v="k4"]','k4'],
    ['[data-lq]','live'],
    ['#fcCreate .tgrid2>.tpc:nth-child(n+5)','tpl'],
    ['#pnBody .rt[data-k^="g:"]','trans',el=>tab('animIn')&&!FREE_TR.has(el.dataset.k)],
    ['#pnBody .rt[data-k="pixel"]','trans',el=>tab('animIn')],
    ['#pnBody .ft[data-k]','looks',el=>!FREE_LOOKS.has(el.dataset.k)],
    ['#pnBody .rt[data-k]','vq',el=>tab('vq')&&VQ_PRO.has(el.dataset.k)]];
  /* Edit first (Dec 20): a new person can use everything while they edit. At their first save they make a free account,
     then the Pro screen offers the 7-day free trial. After that first save the normal Pro locks apply. */
  const graceOn=()=>!LS('graceDone');
  const locked=()=>enforce()&&!S.pro&&!graceOn();
  document.addEventListener('click',e=>{if(!locked()||!e.target.closest)return;
    for(const [sel,f,ok] of LOCKS){const el=e.target.closest(sel);if(el&&(!ok||ok(el))){e.preventDefault();e.stopImmediatePropagation();paywall(f);return}}},true);
  // panels are drawn on the fly, so tag their Pro buttons as they appear
  function tagPanes(){if(!locked())return;const b=document.getElementById('pnBody');if(!b)return;
    b.querySelectorAll('.rt[data-k],.ft[data-k]').forEach(el=>{const k=el.dataset.k,on=el.classList.contains('ft')?!FREE_LOOKS.has(k):((k.startsWith('g:')||k==='pixel')&&tab('animIn')&&!FREE_TR.has(k))||(tab('vq')&&VQ_PRO.has(k));el.classList.toggle('upk',on)})}
  new MutationObserver(()=>{if(!locked()||tagPanes.t)return;tagPanes.t=setTimeout(()=>{tagPanes.t=0;tagPanes()},60)}).observe(document.documentElement,{childList:true,subtree:true});

  function paint(){const h=document.documentElement;h.classList.toggle('upro-lock',locked());tagPanes();
    const home=document.getElementById('home'),h1=home&&home.querySelector('h1');if(!h1)return;
    let p=document.getElementById('upPill');
    if(!enforce()){if(p)p.remove();return}
    if(!p){p=document.createElement('button');p.type='button';p.id='upPill';p.className='upPill';p.onclick=()=>S.pro?proInfo():paywall();h1.classList.add('upH');h1.appendChild(p)}
    p.classList.toggle('on',S.pro);p.textContent=S.pro?'PRO ✓':'GET PRO'}

  /* ---------- free tries (Auto Style and Motion videos) ---------- */
  function triesLeft(){return Math.max(0,CFG.tries-(LS('tries')||0))}
  function tryUse(){if(!locked())return true;const left=triesLeft();
    if(left<=0){paywall('auto');return false}
    LS('tries',(LS('tries')||0)+1);toast(left-1>0?`${left-1} ${left-1===1?'try':'tries'} left before Umacut Pro`:'That was your last try');return true}
  /* free tries for one AI tool (ai.html): its own counter, 3 each. Returns false and opens the Pro screen when used up. */
  function tryTool(k){if(!locked())return true;const key='tries_'+k,used=LS(key)||0,left=CFG.tries-used;
    if(left<=0){paywall('aitool');return false}
    LS(key,used+1);toast(left-1>0?`${left-1} ${left-1===1?'try':'tries'} left before Umacut Pro`:'That was your last try');return true}
  function toolTriesLeft(k){return locked()?Math.max(0,CFG.tries-(LS('tries_'+k)||0)):Infinity}
  // the Make button on Auto Style and Motion videos
  function hookMake(){const mk=document.getElementById('make');if(!mk||mk._up||!/\/(motion|autostyle)\.html$/.test(location.pathname))return;
    const orig=mk.onclick;if(!orig)return;mk._up=1;mk.onclick=function(...a){if(!tryUse())return;return orig.apply(this,a)}}
  if(document.readyState==='complete')setTimeout(hookMake,0);else addEventListener('load',()=>setTimeout(hookMake,0));

  /* ---------- the small Umacut mark on free exports ---------- */
  function needMark(){return locked()}
  function mark(g,W,H){if(!needMark())return;const s=Math.min(W,H),fs=Math.round(s*0.038),pad=Math.round(s*0.035);
    g.save();g.globalAlpha=.78;g.font=`800 ${fs}px system-ui,-apple-system,sans-serif`;g.textAlign='right';g.textBaseline='bottom';
    g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=fs*.35;g.fillStyle='#fff';const tw=g.measureText('Umacut').width;
    g.fillText('Umacut',W-pad,H-pad);g.beginPath();g.fillStyle='#ef4444';g.arc(W-pad-tw-fs*.42,H-pad-fs*.36,fs*.2,0,Math.PI*2);g.fill();g.restore()}
  function markCanvas(W,H){const c=document.createElement('canvas');c.width=W;c.height=H;mark(c.getContext('2d'),W,H);return c}

  /* ---------- the Pro screen ---------- */
  async function paywall(feature){
    if(document.getElementById('upB'))return;
    const b=document.createElement('div');b.className='upB';b.id='upB';
    const why=feature==='mark'?`<p class="upW"><b>Remove the watermark</b> from every video you save.</p>`:feature&&FEAT[feature]?`<p class="upW"><b>${esc(FEAT[feature])}</b> ${feature==='auto'?'are':'is'} part of Umacut Pro.</p>`:`<p class="upW">Make videos that look pro, in half the time.</p>`;
    b.innerHTML=`<div class="upS" role="dialog" aria-modal="true" aria-label="Umacut Pro"><button class="upX" aria-label="Close">✕</button>
      <div class="upT">Umacut <i>Pro</i></div>${why}
      <ul class="upK"><li>No Umacut mark, 4K and 60 fps</li><li>Every template, transition and look</li><li>No limit on motion videos and AI tools</li><li>Background removal, auto cut, brand kit</li></ul><details class="upD"><summary>Compare plans</summary><table class="upC"><thead><tr><th scope="col" aria-label="Feature"></th><th scope="col">BASIC</th><th scope="col" class="p">PRO</th></tr></thead><tbody>
        <tr><td>Teleprompter, editor, auto captions</td><td><span class="y">✓</span></td><td class="p"><span class="y">✓</span></td></tr>
        <tr><td>Templates in every group</td><td>4 each</td><td class="p">All</td></tr>
        <tr><td>Motion videos</td><td>${CFG.tries} saves</td><td class="p">No limit</td></tr>
        <tr><td>Magic eraser, Script to video, 3D wall text</td><td>${CFG.tries} tries each</td><td class="p">No limit</td></tr>
        <tr><td>Cut silence and auto cut</td><td><span class="n">–</span></td><td class="p"><span class="y">✓</span></td></tr>
        <tr><td>Transitions, looks, glow, face smooth</td><td>A few</td><td class="p">All</td></tr>
        <tr><td>Background removal, room filters</td><td><span class="n">–</span></td><td class="p"><span class="y">✓</span></td></tr>
        <tr><td>Big 3D neon text, stickers, frames, kinetic titles</td><td><span class="n">–</span></td><td class="p"><span class="y">✓</span></td></tr>
        <tr><td>Brand kit, read-along captions</td><td><span class="n">–</span></td><td class="p"><span class="y">✓</span></td></tr>
        <tr><td>Saved videos</td><td>Small mark, up to 1080p</td><td class="p">No mark, 4K and 60 fps</td></tr>
      </tbody></table></details>
      <div class="upP" id="upP"><div class="upW">Loading prices…</div></div><ol class="upTl" id="upTl" hidden></ol>
      <button class="upGo" id="upGo" disabled>Continue</button><div class="upMsg" id="upMsg" hidden></div>
      <p class="upF" id="upF"></p></div>`;
    document.body.appendChild(b);
    const close=()=>b.remove();b.querySelector('.upX').onclick=close;b.onclick=e=>{if(e.target===b)close()};
    const msg=t=>{const m=b.querySelector('#upMsg');m.hidden=!t;m.textContent=t||''};
    const o=await offerings(),test=!o&&TEST==='test';
    if(!o&&!test){b.querySelector('#upP').innerHTML=`<p class="upW">${NATIVE()?'The Pro shop is not open yet. Please try again soon.':'Pro is coming first to the Umacut iPhone app.'}</p>`;
      const g=b.querySelector('#upGo');g.textContent='Close';g.disabled=false;g.onclick=close;return}
    const isWeb=!!(o&&o.yearly&&o.yearly.web),about=k=>isWeb&&P[k]&&P[k].approx?`About ${P[k].approx}. `:'';
    const P=o||{},price=(p,k)=>p&&p.product?p.product.priceString:CFG.preview[k];
    /* free trial days for a plan (App Store intro offer or the website's trial); 0 = no trial on that plan */
    const tDays=k=>{const ip=P[k]&&P[k].product&&P[k].product.introPrice;if(!ip||ip.price!==0)return 0;
      const n=+ip.periodNumberOfUnits||0,u=String(ip.periodUnit||'').toUpperCase(),d=u==='DAY'?n:u==='WEEK'?n*7:u==='MONTH'?n*30:u==='YEAR'?n*365:0;return d||CFG.trialDays};
    const TD={yearly:o?tDays('yearly'):CFG.trialDays,monthly:o?tDays('monthly'):CFG.trialDays},yTrial=!!TD.yearly,mTrial=!!TD.monthly;
    const dLabel=n=>n%7===0&&n>=14?(n/7)+' weeks':n===30?'1 month':n+(n===1?' day':' days');
    // how much the yearly plan saves against 12 months, and what it costs per month
    const num=(p,k)=>p&&p.product&&typeof p.product.price==='number'?p.product.price:parseFloat(String(CFG.preview[k]).replace(/[^0-9.]/g,''));
    const yN=num(P.yearly,'yearly'),mN=num(P.monthly,'monthly'),save=yN&&mN?Math.floor((1-yN/(mN*12))*100):0;
    const perMonth=(()=>{const pr=P.yearly&&P.yearly.product;if(pr&&pr.pricePerMonthString)return pr.pricePerMonthString;
      if(isWeb&&pr&&pr.currencyCode==='NGN')return '₦'+Math.floor(yN/12).toLocaleString('en-US');
      try{return new Intl.NumberFormat(undefined,{style:'currency',currency:(pr&&pr.currencyCode)||'USD'}).format(Math.floor(yN/12*100)/100)}catch(e){return ''}})();
    const tag=[yTrial?`${dLabel(TD.yearly).toUpperCase()} FREE`:'',save>=5?`SAVE ${save}%`:''].filter(Boolean).join(' · ')||'BEST VALUE';
    const plans=[['yearly','Yearly',`${price(P.yearly,'yearly')} a year`,about('yearly')+(yTrial?`${dLabel(TD.yearly)} free, then ${price(P.yearly,'yearly')}`:'Best value'),tag,perMonth?`${perMonth} a month`:''],
      ['monthly','Monthly',`${price(P.monthly,'monthly')} a month`,about('monthly')+(mTrial?`${dLabel(TD.monthly)} free, then ${price(P.monthly,'monthly')}`:'Cancel any time'),mTrial?`${dLabel(TD.monthly).toUpperCase()} FREE`:'','']].filter(x=>test||P[x[0]]);
    let cur=plans[0]&&plans[0][0];
    const usedNote=isWeb&&o.used?`<p class="upW" style="margin:6px 0 0;font-size:13px">This account has already had its free Pro trial, so plans start straight away.</p>`:'';
    b.querySelector('#upP').innerHTML=usedNote+plans.map(([k,n,pr,sub,tag,pm])=>`<button class="upO" data-k="${k}" aria-pressed="${k===cur}">${tag?`<em>${tag}</em>`:''}<span><b>${n}</b><small>${esc(sub)}</small></span><span><span class="pr">${esc(pr)}</span>${pm?`<span class="pm">${esc(pm)}</span>`:''}</span></button>`).join('');
    const go=b.querySelector('#upGo');
    const tl=b.querySelector('#upTl');
    const label=()=>{const tri=!!TD[cur];go.textContent=tri?'Start free trial':'Continue';
      const pr=cur==='yearly'?price(P.yearly,'yearly')+' a year':price(P.monthly,'monthly')+' a month';
      tl.hidden=true;if(false){const end=new Date(Date.now()+TD[cur]*864e5).toLocaleDateString(undefined,{day:'numeric',month:'short'});
        tl.innerHTML=isWeb?`<li><b>Today</b>Every Pro feature unlocks. No card needed.</li><li><b>${esc(end)}</b>Your trial ends. Pick a plan then if you want to keep Pro.</li>`
          :`<li><b>Today</b>Every Pro feature unlocks.</li><li><b>${esc(end)}</b>Your trial ends and ${esc(pr)} starts, unless you cancel at least 24 hours before.</li>`}
      b.querySelector('#upF').innerHTML=(tri?(isWeb?`No card needed. After ${dLabel(TD[cur])}, pay ${esc(pr)} only if you want to keep Pro. `:`Free for ${dLabel(TD[cur])}, then ${esc(pr)}. `):`${esc(pr)}. `)+
        (isWeb?(tri?'':`Paid by card through Paystack, in naira${about(cur)?', so your bank may show a converted amount':''}. `)+
          (tri?`<br>`:`It renews by itself until you cancel. Cancel any time from your profile on the website.<br>`)+
          `<button id="upR">I already paid</button> · <a href="${CFG.privacy}" target="_blank" rel="noopener">Privacy</a>`
        :`Paid through your Apple ID. It renews by itself unless you cancel at least 24 hours before the period ends. Cancel any time in your iPhone Settings.<br>`+
        `<button id="upR">Restore purchases</button> · <a href="${CFG.terms}" target="_blank" rel="noopener">Terms</a> · <a href="${CFG.privacy}" target="_blank" rel="noopener">Privacy</a>`);
      b.querySelector('#upR').onclick=async()=>{if(test){toast('Test mode: nothing to restore');return}msg(isWeb?'Checking your account…':'Checking your Apple ID…');
        try{const ok=await restore();msg('');if(ok){toast('Pro is back. Welcome back!');close()}else msg(isWeb?'No Pro found on this account yet. A payment can take a minute to show.':'No Pro found on this Apple ID.')}catch(e){msg(isWeb?'Could not check your account. Try again.':'Could not reach the App Store. Try again.')}}};
    b.querySelectorAll('.upO').forEach(x=>x.onclick=()=>{cur=x.dataset.k;b.querySelectorAll('.upO').forEach(y=>y.setAttribute('aria-pressed',y===x));label()});
    label();go.disabled=false;
    go.onclick=async()=>{if(test){toast('Test mode: no payment taken');return}
      go.disabled=true;msg('');try{const ok=await buy(P[cur]);if(ok){close();toast('Welcome to Umacut Pro!',3000)}else msg('The purchase did not finish.')}
      catch(e){const m=String(e&&(e.code||e.message)||e);
        if(isWeb&&m==='already'){msg('This account already has a Pro plan.');return}if(isWeb&&m==='no_email'){msg('Your account needs an email address for card payments.');return}
        if(isWeb&&m==='signed_out'){msg('Please sign in again, then try once more.');return}
        if(!(e&&e.userCancelled)&&String(e&&e.code)!=='1'&&!/cancel/i.test(m))msg('The purchase did not go through. Nothing was charged.')}
      finally{go.disabled=false}}}
  function proInfo(){if(S.web&&WEB())return webInfo();const until=S.until?new Date(S.until).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'';
    toast(S.until?`You have Pro until ${until}. Manage it in iPhone Settings, then Apple ID, then Subscriptions.`:'You have Umacut Pro',4500)}

  // website Pro: when it runs to, and a button for Paystack's page to change the card or cancel
  function webInfo(){if(document.getElementById('upB'))return;const until=S.until?new Date(S.until).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'';
    const b=document.createElement('div');b.className='upB';b.id='upB';
    b.innerHTML=`<div class="upS" role="dialog" aria-modal="true" aria-label="Umacut Pro"><button class="upX" aria-label="Close">✕</button><div class="upT">Umacut <i>Pro</i></div>
      <p class="upW">${until?`You have Pro until <b>${esc(until)}</b>. If your plan renews, this date moves on by itself.`:'You have Umacut Pro.'}</p>
      <button class="upGo" id="upM" type="button">Change card or cancel</button><p class="upF">Opens Paystack's page for your plan. If you bought Pro in the iPhone app, manage it in iPhone Settings instead.</p></div>`;
    document.body.appendChild(b);const close=()=>b.remove();b.querySelector('.upX').onclick=close;b.onclick=e=>{if(e.target===b)close()};
    b.querySelector('#upM').onclick=()=>{close();webManage()}}
  // used by account.js before an account is deleted: stops any website plan from renewing
  // the website plan on this account, if any (for the profile's Manage button)
  async function webSub(){if(!WEB()||!tok())return null;try{const j=await payCall('status');return j.ok?j.sub:null}catch(e){return null}}
  async function webCancel(){if(!WEB()||!tok())return;try{await payCall('cancel')}catch(e){}}
  const gone=id=>new Promise(r=>{const t=setInterval(()=>{if(!document.getElementById(id)){clearInterval(t);r()}},250)});
  /* Call before saving a video or design. Returns false if the save should wait (no account yet). */
  let saving=null;
  async function beforeSave(){if(saving)return saving;saving=(async()=>{try{
    const A=window.UAcct;
    if(A&&!A.signedIn){toast('Create an account to save your work',3000);A.open('signup');await new Promise(r=>setTimeout(r,300));await gone('uaB');
      if(!A.signedIn){toast('Saving needs a Umacut account',3000);return false}}
    if(S.welP)await S.welP;
    if(graceOn()){LS('graceDone',1);if(enforce()&&!S.pro){await paywall();await gone('upB')}paint()}
    return true}finally{saving=null}})();return saving}
  window.UPro={webSub,webCancel,webManage,proInfo,beforeSave,graceOn,account,toast,get pro(){return S.pro},get ready(){return S.ready},isPro:()=>S.pro,locked,enforce,paywall,tryUse,triesLeft,tryTool,toolTriesLeft,needMark,mark,markCanvas,restore,_s:S};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{paint();start()});else{paint();start()}
  // checking the Pro screen's look: ?upro=test&paywall=1 opens it (test mode only, nothing can be bought)
  if(TEST==='test'&&/[?&]paywall=1\b/.test(location.search))setTimeout(()=>paywall(),900);
})();
