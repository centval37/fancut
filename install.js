/* Android: invite people to install Umacut as an app.
   Chrome (and Samsung Internet) decide when a site may be installed; the moment they say so (beforeinstallprompt),
   Umacut shows its banner with a one-tap Install that opens the browser's install box. No menu steps there.
   Browsers that never offer it (Firefox and others) get the banner with the menu steps instead.
   Closed = not shown again for 3 days, and then the browser's own install bar is left to show as usual. */
(function(){
  var TEST=/[?&]inst=1/.test(location.search);                    // test switch: shows the banner on any browser
  try{
    if(window.Capacitor)return;                                   // already inside the app
    if(!TEST&&!/Android/i.test(navigator.userAgent))return;               // Android phones and tablets only
    if(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches)return; // opened from the app icon
  }catch(e){return}
  // the offline helper makes the site installable; start it now instead of after the whole page loads
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
  var KEY='uma-inst-x',WAIT=3*864e5,ev=null,bar=null,shown=false;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  if(!TEST&&ls('uma-installed')==='1')return;
  // closed lately: leave the browser's own install bar alone (do not hold it back)
  var last=+ls(KEY)||0;if(!TEST&&Date.now()-last<WAIT)return;
  var canPrompt='onbeforeinstallprompt' in window;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;if(bar)ready();else show()});
  window.addEventListener('appinstalled',function(){ls('uma-installed','1');hide()});
  function css(){if(document.getElementById('umaInstCss'))return;var st=document.createElement('style');st.id='umaInstCss';
    st.textContent='.umaInst{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:2147482000;max-width:480px;margin:0 auto;'+
      'display:flex;gap:12px;align-items:center;padding:12px 12px 12px 12px;border-radius:18px;background:#17181c;color:#f8fafc;'+
      'box-shadow:0 16px 40px rgba(0,0,0,.4);font:14px/1.35 system-ui,-apple-system,sans-serif;animation:umaInstUp .4s cubic-bezier(.2,.9,.3,1.15) both}'+
      '.umaInst img{width:44px;height:44px;border-radius:11px;flex:none}.umaInst .t{flex:1;min-width:0}.umaInst b{display:block;font-size:15px}'+
      '.umaInst small{display:block;color:#aab0bb;font-size:12.5px}.umaInst .go{flex:none;border:0;border-radius:999px;padding:10px 16px;font:700 14px system-ui;color:#fff;background:#2f8f5b;cursor:pointer}'+
      '.umaInst .x{position:absolute;top:-8px;right:-4px;width:26px;height:26px;border:0;border-radius:50%;background:#2b2d33;color:#fff;font-size:13px;cursor:pointer}'+
      '.umaInst .how{display:none}.umaInst.help .how{display:block}.umaInst.help .sub{display:none}'+
      '@keyframes umaInstUp{from{opacity:0;transform:translateY(30px)}}';document.head.appendChild(st)}
  function hide(){if(!bar)return;var b=bar;bar=null;b.style.transition='opacity .25s,transform .25s';b.style.opacity='0';b.style.transform='translateY(20px)';setTimeout(function(){b.remove()},260)}
  // Chrome is ready: the banner turns into a one-tap Install (even if the steps were showing)
  function ready(){if(!bar)return;bar.classList.remove('help');bar.querySelector('.go').textContent='Install';
    bar.querySelector('.sub').textContent='Ready. Tap Install to add Umacut to your home screen.'}
  function show(){if(shown||!document.body)return;shown=true;css();
    bar=document.createElement('div');bar.className='umaInst';bar.setAttribute('role','dialog');bar.setAttribute('aria-label','Install Umacut');
    bar.innerHTML='<img src="/icons/icon-192.png" alt=""><div class="t"><b>Get the Umacut app</b>'+
      '<small class="sub">Opens full screen from your home screen, like any app.</small>'+
      '<small class="how">'+(canPrompt?'One moment, Chrome is getting it ready. Or tap <b style="display:inline">⋮</b> at the top right, then <b style="display:inline">Install app</b>.':'Open your browser menu (<b style="display:inline">⋮</b> or <b style="display:inline">☰</b>), then <b style="display:inline">Install</b> or <b style="display:inline">Add to home screen</b>.')+'</small></div>'+
      '<button type="button" class="go">Install</button><button type="button" class="x" aria-label="Close">✕</button>';
    bar.querySelector('.x').onclick=function(){ls(KEY,String(Date.now()));hide()};
    /* Install: Chrome's own install box when Chrome is ready. Chrome only gets ready after you have tapped around
       the site for a little while (its own rule); until then the banner shows where Chrome's menu item is, and the
       button switches back to one-tap Install by itself the moment Chrome is ready. */
    bar.querySelector('.go').onclick=function(){
      if(ev){var e=ev;ev=null;e.prompt();(e.userChoice||Promise.resolve({})).then(function(c){if(c&&c.outcome==='accepted'){ls('uma-installed','1');hide()}else{ls(KEY,String(Date.now()));hide()}})}
      else if(bar.classList.contains('help')){if(!canPrompt){ls(KEY,String(Date.now()));hide()}else{bar.classList.remove('help');this.textContent='Install'}}
      else{bar.classList.add('help');this.textContent='OK'}};
    document.body.appendChild(bar);if(ev)ready()}
  // show it straight away (a moment after the page draws, so it does not cover the first look)
  // Chrome / Samsung Internet: the banner waits for the browser's go-ahead (above), so Install is always one tap.
  // Other browsers never send it: show the banner with the menu steps.
  function start(){if(TEST||!canPrompt)setTimeout(function(){show();if(!ev&&!TEST&&bar){bar.classList.add('help');bar.querySelector('.go').textContent='OK'}},900)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
