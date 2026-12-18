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
window.openBrand=function(){pause();const sh=$('sheet'),kit=getKit();
  const kitHtml=k=>!k?'':`<div class="bkit"><div class="bkhd">${k.logo?`<img alt="" src="${k.logo}">`:''}<b>${esc(k.name||k.site||'Your brand')}</b><small>${esc(k.site||'')}</small></div>`+
    (k.colors&&k.colors.length?`<span class="lbl">Colours</span><div class="bksw">`+k.colors.map(c=>`<button type="button" data-bc="${c}" style="background:${c}" aria-label="Use ${c} on the picked text"></button>`).join('')+'</div>':'')+
    (k.fonts&&k.fonts.length?`<span class="lbl">Fonts</span><p class="hint">${k.fonts.map(esc).join(', ')}. Each one is now in Text > Font under Brand, if Google Fonts has it.</p>`:'')+
    `<div class="row2" style="flex-wrap:wrap;gap:8px"><button type="button" id="bkTxt">Use on all text</button><button type="button" id="bkWg">Use on widgets</button>${k.logo?'<button type="button" id="bkLogo">Add logo to video</button>':''}</div></div>`;
  sh.className='sheet';sh.innerHTML=`<div class="hd"><b>Brand kit</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">
    <p class="hint">Type a website, and Umacut picks up its colours, fonts and logo so your video matches it.</p>
    <div class="row2"><input type="url" id="bkUrl" placeholder="yourbrand.com" inputmode="url" autocomplete="off" style="flex:1" value="${esc(kit&&kit.site||'')}"><button type="button" class="pri" id="bkGo">Get brand</button></div>
    <div id="bkOut">${kitHtml(kit)}</div>
    <span class="lbl">Design themes</span><div class="mpgrid">`+THEMES.map(([n,f,c1,c2,acc,bg],i)=>`<button type="button" class="mpc" data-th="${i}"><i style="background:${bg};display:flex;align-items:center;justify-content:center;gap:4px"><b style="width:18px;height:18px;border-radius:5px;background:${c2}"></b><b style="width:18px;height:18px;border-radius:5px;background:${acc}"></b><b style="width:18px;height:18px;border-radius:5px;background:${c1};outline:1px solid #0002"></b></i><span>${esc(n)}</span></button>`).join('')+`</div>
    <p class="hint">A theme puts one font and its colours on every text and widget in this video. Undo brings back the old look.</p></div>`;
  showSheet();$('shDone').onclick=closeSheet;
  const bind=()=>{const k=getKit();if(!k)return;
    sh.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=byId(E.sel),c=b.dataset.bc;pushHist();
      if(it&&it.track==='text'){it.col=c;if(it.mt){delete it.mt;it._box=null}}else if(it&&it.kind==='piece'&&it.ly&&it.ly.kind==='wg'){it.ly=Object.assign({},it.ly,{fill:c});it._th=null}
      else{toast('Pick a text or a widget on the timeline first, then tap a colour.');return}draw();scheduleSave();toast('Colour used')});
    const c=k.colors||[],main=c.find(x=>lum(x)>.15&&lum(x)<.85)||c[0],fk=k.fonts&&k.fonts[0]?regFont(k.fonts[0]):null;
    if($('bkTxt'))$('bkTxt').onclick=()=>{if(!texts().length){toast('Add some text first');return}applyLook({font:fk||undefined,col:'#ffffff',col2:main});toast('Brand look on all text')};
    if($('bkWg'))$('bkWg').onclick=()=>{if(!wgs().length){toast('Add a widget first');return}applyLook({acc:main,wfont:k.fonts&&k.fonts[0]});toast('Brand colours on your widgets')};
    if($('bkLogo'))$('bkLogo').onclick=async()=>{try{const b=await (await fetch(k.logo)).blob(),f=new File([b],'logo.'+((b.type.split('/')[1]||'png').replace('svg+xml','svg').replace(/[^a-z]/g,'')),{type:b.type||'image/png'});closeSheet();await addOverlay(f)}catch(e){toast('The logo could not be added')}}};
  bind();
  $('bkGo').onclick=async()=>{const u=$('bkUrl').value.trim();if(!u){toast('Type a website first');return}const out=$('bkOut');out.innerHTML='<p class="hint">Reading the website…</p>';
    try{const r=await fetch(API+'/api/brand?url='+encodeURIComponent(u)),j=await r.json();
      if(j.error){out.innerHTML=`<p class="hint">${j.error==='bad_url'?'That address does not look right. Try something like yourbrand.com.':'That website could not be read. Check the address, or try its home page.'}</p>`;return}
      (j.fonts||[]).forEach(regFont);putKit(j);out.innerHTML=kitHtml(j);bind()}catch(e){out.innerHTML='<p class="hint">That website could not be read. Check your connection and try again.</p>'}};
  sh.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const [n,f,c1,c2,acc,bg,wf]=THEMES[+b.dataset.th];if(!texts().length&&!wgs().length){toast('Add some text or a widget first');return}
    applyLook({font:TK.FONTS[f]?f:undefined,col:c1,col2:c2,acc,bg,wfont:wf});toast(n+' look on everything')})};
})();
