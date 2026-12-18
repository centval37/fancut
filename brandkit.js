/* Umacut editor: Brand kit and design themes.
   Brand kit: type a website address, Umacut reads its colours, fonts, name and logo (api/brand.js),
   and you can put them on your texts, your widgets and your video. Design themes: ready-made looks
   (a font and three colours) put on every text and widget in one tap. Umacut's own code. */
(function(){
const KEY='uma-brand',API=(window.UMA_NATIVE||window.UMA_ANDROID||location.protocol!=='https:')?'https://www.umacut.online':'';
const getKit=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const putKit=k=>{try{localStorage.setItem(KEY,JSON.stringify(k))}catch(e){try{const k2=Object.assign({},k,{logo:''});localStorage.setItem(KEY,JSON.stringify(k2))}catch(_){}}};
// the brand's own font becomes a font you can pick ("Brand" in Font); it loads from Google Fonts when it is there
function regFont(fam){if(!fam||!window.TK)return null;const key='brand_'+fam.toLowerCase().replace(/[^a-z0-9]+/g,'');
  if(!TK.FONTS[key]){TK.FONTS[key]=[fam,700,'Brand',fam];if(!document.querySelector('link[data-bf="'+key+'"]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.bf=key;
    l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(fam).replace(/%20/g,'+')+':wght@400;700;900&display=swap';l.onload=()=>{try{document.fonts.load('700 40px "'+fam+'"').then(()=>draw())}catch(e){}};document.head.appendChild(l)}}
  return key}
{const k=getKit();if(k&&k.fonts)k.fonts.forEach(regFont)}
const lum=h=>{const n=parseInt(String(h).slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
const texts=()=>E.items.filter(i=>i.track==='text');
const wgs=()=>E.items.filter(i=>i.kind==='piece'&&i.ly&&i.ly.kind==='wg');
function applyLook(o){pushHist();
  texts().forEach(t=>{if(o.font)t.font=o.font;if(o.col)t.col=o.col;if(o.col2)t.col2=o.col2;if(o.style){t.style=o.style;delete t.cs}if(t.mt){delete t.mt;t._box=null}});
  wgs().forEach(p=>{const L=Object.assign({},p.ly);if(o.acc)L.fill=o.acc;if(o.bg&&L.bg)L.bg=o.bg;if(o.wfont)L.tfont=o.wfont;p.ly=L;p._th=null});
  draw();renderTimeline();scheduleSave()}
const THEMES=[
  ['Bold creator','anton','#ffffff','#e0301e','#e0301e','#f3efe9','Anton'],['Clean studio','inter','#111111','#ffffff','#2563eb','#f5f5f4','Inter'],
  ['Editorial','playfair','#1d1b19','#f3efe9','#d9674e','#f3efe9','Playfair Display'],['Neon night','bebas','#e8ff2a','#111111','#ff3df0','#14121a','Inter Tight'],
  ['Soft pastel','fredoka','#3b2f4f','#ffd6e7','#b07bc4','#fff4f8','Bricolage Grotesque'],['Forest','dmserif','#f3efe0','#1f4d3a','#1f4d3a','#ece6d8','Instrument Serif'],
  ['Sunset','montserrat','#ffffff','#c2582a','#ff8a00','#fff1e6','Inter'],['Mono tech','spacemono','#2bd96b','#0d0f0e','#2bd96b','#eef2ef','JetBrains Mono'],
  ['Royal','abril','#ffffff','#4b1f5c','#4b1f5c','#f3eef6','Playfair Display'],['Ocean','poppins','#ffffff','#0f2a44','#2496c4','#eef6fa','Inter'],
  ['Gold luxe','cormorant','#d4af37','#111111','#d4af37','#141210','Playfair Display'],['Comic pop','bangers','#111111','#ffd23f','#e0301e','#fff8dc','Bricolage Grotesque']];
const proLock=()=>window.UPro&&UPro.locked&&UPro.locked();
const FPICK=['anton','bebas','montserrat','poppins','inter','playfair','dmserif','fredoka','bangers','spacemono','abril','cormorant'];
const kitFont=k=>k&&(k.fk&&TK.FONTS[k.fk]?k.fk:(k.fonts&&k.fonts[0]?regFont(k.fonts[0]):null));
const kitMain=k=>{const c=(k&&k.colors)||[];return c.find(x=>lum(x)>.15&&lum(x)<.85)||c[0]||'#e0301e'};
// new text you add picks up your brand while "Use on new text" is on
window.UBrand={style(it){const k=getKit();if(!k||k.auto===false||proLock()||!it)return;const f=kitFont(k);if(f)it.font=f;it.col='#ffffff';it.col2=kitMain(k)}};
function useKit(k){const f=kitFont(k),main=kitMain(k);if(!texts().length&&!wgs().length){toast('Brand saved. Add text or elements and they will use it.');return}
  applyLook({font:f||undefined,col:'#ffffff',col2:main,acc:main,wfont:k.fonts&&k.fonts[0]||(f&&TK.FONTS[f]?TK.FONTS[f][0]:undefined)});toast('Your brand is on this video')}
window.openBrand=function(){if(proLock()){UPro.paywall('brand');return}pause();const sh=$('sheet');
  const kitHtml=k=>!k?'':`<div class="bkit"><div class="bkhd">${k.logo?`<img alt="" src="${k.logo}">`:''}<b>${esc(k.name||k.site||'Your brand')}</b><small>${esc(k.site||'')}</small></div>`+
    (k.colors&&k.colors.length?`<div class="bksw">`+k.colors.map(c=>`<button type="button" data-bc="${c}" style="background:${c}" aria-label="Use this colour on the picked text"></button>`).join('')+'</div><p class="hint">Tap a colour to put it on the text or element you picked.</p>':'')+
    (k.fonts&&k.fonts.length?`<p class="hint">Font: ${k.fonts.map(esc).join(', ')}</p>`:'')+
    `<button type="button" class="pri" id="bkUse" style="width:100%;margin-top:6px">Use my brand on this video</button>`+
    `<div class="row2" style="flex-wrap:wrap;gap:8px;margin-top:8px">${k.logo?'<button type="button" id="bkLogo">Add my logo</button>':''}<button type="button" id="bkAuto">${k.auto===false?'Use on new text: off':'Use on new text: on'}</button><button type="button" id="bkClr">Remove brand</button></div></div>`;
  const kit=getKit(),mine=(kit&&kit.colors&&kit.colors.length?kit.colors:['#e0301e','#111111','#ffffff']).slice(0,4);while(mine.length<4)mine.push(['#2563eb','#ffd23f','#22c55e'][mine.length-1]||'#888888');
  sh.className='sheet';sh.innerHTML=`<div class="hd"><b>Brand kit</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">
    <p class="hint">Type your brand's name or website, like nike or nike.com. Umacut finds its colours, font and logo.</p>
    <div class="row2"><input type="text" id="bkUrl" placeholder="Brand name or website" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" style="flex:1" value="${esc(kit&&kit.site||'')}"><button type="button" class="pri" id="bkGo">Find</button></div>
    <div id="bkOut">${kitHtml(kit)}</div>
    <span class="lbl">Or make your own</span>
    <p class="hint">Tap a circle to pick a colour, pick a font, then save.</p>
    <div class="bksw" id="bkMine">${mine.map((c,i)=>`<label style="background:${c}" data-mi="${i}"><input type="color" value="${c}" aria-label="Brand colour ${i+1}" style="opacity:0;width:100%;height:100%;border:0;padding:0"></label>`).join('')}</div>
    <div class="pills" id="bkFonts" style="margin:8px 0">${FPICK.filter(f=>TK.FONTS[f]).map(f=>`<button type="button" data-bf="${f}" aria-pressed="${kit&&kit.fk===f}" style="font-family:'${TK.FONTS[f][0]}'">${esc(TK.FONTS[f][0])}</button>`).join('')}</div>
    <div class="row2" style="gap:8px"><button type="button" id="bkUp">${kit&&kit.logo?'Change logo':'Add your logo'}</button><button type="button" class="pri" id="bkSave">Save my kit</button></div>
    <span class="lbl">Ready-made looks</span><div class="mpgrid">`+THEMES.map(([n,f,c1,c2,acc,bg],i)=>`<button type="button" class="mpc" data-th="${i}"><i style="background:${bg};display:flex;align-items:center;justify-content:center;gap:4px"><b style="width:18px;height:18px;border-radius:5px;background:${c2}"></b><b style="width:18px;height:18px;border-radius:5px;background:${acc}"></b><b style="width:18px;height:18px;border-radius:5px;background:${c1};outline:1px solid #0002"></b></i><span>${esc(n)}</span></button>`).join('')+`</div>
    <p class="hint">A look puts one font and its colours on every text and element. Undo brings back the old look.</p></div>`;
  showSheet();$('shDone').onclick=closeSheet;
  let draft={colors:mine.slice(),fk:kit&&kit.fk||null,logo:kit&&kit.logo||''};
  sh.querySelectorAll('#bkMine input').forEach((inp,i)=>inp.oninput=()=>{draft.colors[i]=inp.value;inp.parentNode.style.background=inp.value});
  sh.querySelectorAll('[data-bf]').forEach(b=>b.onclick=()=>{draft.fk=b.dataset.bf;sh.querySelectorAll('[data-bf]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('bkUp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);draft.logo=c.toDataURL('image/png');$('bkUp').textContent='Logo added';toast('Logo added. Tap Save my kit')};im.src=r.result};r.readAsDataURL(f)};i.click()};
  $('bkSave').onclick=()=>{const old=getKit()||{};const k={name:old.site&&!draft.changedSite?old.name:'My brand',site:'',colors:draft.colors,fonts:[],fk:draft.fk,logo:draft.logo,auto:old.auto!==false};
    if(k.fk&&TK.FONTS[k.fk])k.fonts=[TK.FONTS[k.fk][0]];putKit(k);$('bkOut').innerHTML=kitHtml(k);bind();useKit(k)};
  const bind=()=>{const k=getKit();if(!k)return;
    sh.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=byId(E.sel),c=b.dataset.bc;
      if(it&&it.track==='text'){pushHist();it.col=c;if(it.mt){delete it.mt;it._box=null}}else if(it&&it.kind==='piece'&&it.ly&&it.ly.kind==='wg'){pushHist();it.ly=Object.assign({},it.ly,{fill:c});it._th=null}
      else{toast('Pick a text or an element on the timeline first, then tap a colour.');return}draw();scheduleSave();toast('Colour used')});
    if($('bkUse'))$('bkUse').onclick=()=>useKit(getKit());
    if($('bkAuto'))$('bkAuto').onclick=()=>{const k2=getKit();k2.auto=k2.auto===false;putKit(k2);$('bkAuto').textContent=k2.auto?'Use on new text: on':'Use on new text: off'};
    if($('bkClr'))$('bkClr').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}$('bkOut').innerHTML='';toast('Brand removed. Your video keeps its look until you change it')};
    if($('bkLogo'))$('bkLogo').onclick=async()=>{try{const b=await (await fetch(k.logo)).blob(),f=new File([b],'logo.'+((b.type.split('/')[1]||'png').replace('svg+xml','svg').replace(/[^a-z]/g,'')),{type:b.type||'image/png'});closeSheet();await addOverlay(f)}catch(e){toast('The logo could not be added')}}};
  bind();
  const go=async()=>{const u=$('bkUrl').value.trim();if(!u){toast('Type a brand name or website first');return}const out=$('bkOut');out.innerHTML='<p class="hint">Looking at the website…</p>';$('bkUrl').blur();
    try{const r=await fetch(API+'/api/brand?url='+encodeURIComponent(u)),j=await r.json();
      if(j.error){out.innerHTML=`<p class="hint">${j.error==='bad_url'?'Umacut could not find that website. Try its full address, like yourbrand.com, or make your own kit below.':'That website did not answer. Try its full address, or make your own kit below.'}</p>`;return}
      (j.fonts||[]).forEach(regFont);j.auto=true;putKit(j);out.innerHTML=kitHtml(j);bind()}catch(e){out.innerHTML='<p class="hint">Umacut could not reach the website. Check your internet and try again.</p>'}};
  $('bkGo').onclick=go;$('bkUrl').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
  sh.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const [n,f,c1,c2,acc,bg,wf]=THEMES[+b.dataset.th];if(!texts().length&&!wgs().length){toast('Add some text or an element first');return}
    applyLook({font:TK.FONTS[f]?f:undefined,col:c1,col2:c2,acc,bg,wfont:wf});toast(n+' look on everything')})};
})();
