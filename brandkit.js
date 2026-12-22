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
/* One simple screen: your saved kit with one button to use it, or three short steps to make one
   (name, colours, font, and a logo if you like). Filling it in from a website is optional. */
/* Quick brand (Dec 22): type a name or a website, or upload a logo or any photo, or pick a ready-made look,
   and one tap makes the whole kit (colours, font, a simple logo when there is none) and puts it on the video. */
const PALS=[['#e0301e','#111111','#ffffff'],['#2563eb','#0f172a','#ffffff'],['#16a34a','#052e16','#f0fdf4'],['#ff8a00','#1c1917','#fff7ed'],['#d946ef','#1e1033','#fdf4ff'],['#0ea5a4','#042f2e','#f0fdfa'],
  ['#e11d48','#1f0a10','#fff1f2'],['#facc15','#111111','#ffffff'],['#7c3aed','#160b2e','#f5f3ff'],['#0891b2','#082f49','#ecfeff'],['#b45309','#1c1006','#fffbeb'],['#111111','#f5f5f4','#e0301e']];
const hashStr=t=>{let h=7;for(const c of String(t).toLowerCase())h=(h*31+c.charCodeAt(0))>>>0;return h};
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
// the main colours of a picture: the most common strong colours first, then a dark and a light one
function picColours(img){const c=document.createElement('canvas'),N=72,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=Math.min(1,N/Math.max(w,h));c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data,bins=new Map();
  for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0,key=(r>>4)<<8|(g>>4)<<4|(b>>4);
    const e=bins.get(key)||{n:0,r:0,g:0,b:0,w:0};e.n++;e.r+=r;e.g+=g;e.b+=b;e.w+=1+sat*3*(mx>40&&mx<245?1:0);bins.set(key,e)}
  const L=[...bins.values()].map(e=>({c:[e.r/e.n,e.g/e.n,e.b/e.n],w:e.w})).sort((a,b)=>b.w-a.w),out=[];
  const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>70;
  for(const e of L){const [r,g,b]=e.c,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<28)continue;if(out.every(o=>far(o,e.c)))out.push(e.c);if(out.length>=2)break}
  const cols=out.map(c=>hex(...c));const dark=L.find(e=>Math.max(...e.c)<70),light=L.find(e=>Math.min(...e.c)>200);
  cols.push(dark?hex(...dark.c):'#111111');if(cols.length<3)cols.push(light?hex(...light.c):'#ffffff');if(cols.length<3)cols.push('#ffffff');return cols.slice(0,3)}
// a simple round logo with the brand's first letters, for brands that have no logo yet
function monogram(name,col,bg,fk){const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),words=String(name||'B').trim().split(/\s+/).filter(Boolean),ini=(words.length>1?words[0][0]+words[1][0]:(words[0]||'B').slice(0,2)).toUpperCase();
  x.fillStyle=col;x.beginPath();x.arc(200,200,196,0,Math.PI*2);x.fill();x.fillStyle=bg;const fam=fk&&TK.FONTS[fk]?TK.FONTS[fk][0]:'Anton';x.font=`700 ${ini.length>1?150:190}px "${fam}",Impact,system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(ini,200,212);return c.toDataURL('image/png')}
const isSite=t=>/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(String(t).trim());
function quickBrand(){const sh=$('sheet');let logo='',busy=false;
  const looks=`<span class="lbl" style="margin-top:18px;display:block">Or pick a ready-made look</span><div class="mpgrid">`+THEMES.map(([n,f,c1,c2,acc,bg],i)=>`<button type="button" class="mpc" data-qth="${i}"><i style="background:${bg};display:flex;align-items:center;justify-content:center;gap:4px"><b style="width:18px;height:18px;border-radius:5px;background:${c2}"></b><b style="width:18px;height:18px;border-radius:5px;background:${acc}"></b><b style="width:18px;height:18px;border-radius:5px;background:${c1};outline:1px solid #0002"></b></i><span>${esc(n)}</span></button>`).join('')+`</div>`;
  const render=()=>{sh.className='sheet';sh.innerHTML=`<div class="hd"><b>Brand kit</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">`+
    `<p class="hint" style="margin:0 0 10px">Type your name or website, or upload your logo or any photo. Umacut makes the colours, font and logo for you.</p>`+
    `<input type="text" id="qbName" placeholder="Your brand name or website" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" style="width:100%;font-size:17px">`+
    `<div class="row2" style="gap:10px;align-items:center;margin-top:10px">${logo?`<img alt="" src="${logo}" style="width:52px;height:52px;border-radius:12px;object-fit:contain;background:#fff">`:''}<button type="button" id="qbUp" style="flex:1">${logo?'Change picture':'Upload logo or photo'}</button>${logo?'<button type="button" id="qbUx">Remove</button>':''}</div>`+
    `<button type="button" class="pri" id="qbGo" style="background:var(--e-acc,#2bd96b);color:#140a07;font-weight:700;border:0;border-radius:14px;width:100%;padding:16px;font-size:17px;margin-top:14px">Create my brand</button><p class="hint" id="qbMsg"></p>`+
    looks+`<div class="row2" style="margin-top:14px"><button type="button" id="qbHand">Set it up step by step</button></div></div>`;
    showSheet();sh.scrollTop=0;$('shDone').onclick=closeSheet;
    $('qbUp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const fl=i.files&&i.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);logo=c.toDataURL('image/png');const n=$('qbName').value;render();$('qbName').value=n};im.src=r.result};r.readAsDataURL(fl)};i.click()};
    if($('qbUx'))$('qbUx').onclick=()=>{const n=$('qbName').value;logo='';render();$('qbName').value=n};
    $('qbHand').onclick=()=>openBrand(true);
    sh.querySelectorAll('[data-qth]').forEach(b=>b.onclick=()=>{const [n,f,c1,c2,acc,bg]=THEMES[+b.dataset.qth],nm=$('qbName').value.trim()||n,fk=TK.FONTS[f]?f:'anton';
      save({name:nm,colors:[acc,c2===acc?bg:c2,c1],fk,logo:logo||monogram(nm,acc,'#ffffff',fk)},n+' look')});
    const go=async()=>{if(busy)return;const t=$('qbName').value.trim(),msg=$('qbMsg');if(!t&&!logo){msg.textContent='Type a name or upload a picture first.';return}
      if(t&&isSite(t)&&!logo){busy=true;msg.textContent='Looking at the website…';
        try{const r=await fetch(API+'/api/brand?url='+encodeURIComponent(t)),j=await r.json();if(!j.error){(j.fonts||[]).forEach(regFont);const fk=j.fonts&&j.fonts[0]?regFont(j.fonts[0]):null,cols=(j.colors||[]).slice(0,3);while(cols.length<3)cols.push(['#111111','#ffffff','#e0301e'][cols.length]);
          const nm=j.name||t.replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[./]/)[0];busy=false;save({name:nm,colors:cols,fk:fk||'anton',logo:j.logo||monogram(nm,cols[0],'#ffffff','anton')},null);return}}catch(e){}
        busy=false;msg.textContent='Umacut could not read that website, so it made a brand from the name.'}
      const nm=t?(isSite(t)?t.replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[./]/)[0]:t):'My brand',h=hashStr(nm);
      let cols=PALS[h%PALS.length].slice();if(logo){try{const im=new Image();im.src=logo;await im.decode();cols=picColours(im)}catch(e){}}
      const fk=FPICK.filter(f=>TK.FONTS[f])[h%FPICK.filter(f=>TK.FONTS[f]).length]||'anton';
      save({name:nm.slice(0,40),colors:cols,fk,logo:logo||monogram(nm,cols[0],lum(cols[0])>.6?'#111111':'#ffffff',fk)},null)};
    $('qbGo').onclick=go;$('qbName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}};
  const save=(d,from)=>{const old=getKit()||{};const k={name:d.name||'My brand',site:'',colors:d.colors.slice(0,3),fonts:d.fk&&TK.FONTS[d.fk]?[TK.FONTS[d.fk][0]]:[],fk:d.fk,logo:d.logo||'',auto:old.auto!==false};
    putKit(k);if(texts().length||wgs().length)useKit(k);else toast((from?from+': ':'')+'Brand made. New text and elements will use it.');openBrand()};
  render();setTimeout(()=>{const n=$('qbName');if(n)try{n.focus()}catch(e){}},120)}
window.openBrand=function(editing){if(proLock()){UPro.paywall('brand');return}pause();const sh=$('sheet'),kit=getKit();
  if(!kit&&!editing){quickBrand();return}
  const sw=c=>`<b style="width:30px;height:30px;border-radius:50%;background:${c};display:inline-block;border:2px solid #ffffff40"></b>`;
  const top=`<div class="hd"><b>Brand kit</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">`;
  const looks=`<span class="lbl" style="margin-top:18px;display:block">Or use a ready-made look</span><div class="mpgrid">`+THEMES.map(([n,f,c1,c2,acc,bg],i)=>`<button type="button" class="mpc" data-th="${i}"><i style="background:${bg};display:flex;align-items:center;justify-content:center;gap:4px"><b style="width:18px;height:18px;border-radius:5px;background:${c2}"></b><b style="width:18px;height:18px;border-radius:5px;background:${acc}"></b><b style="width:18px;height:18px;border-radius:5px;background:${c1};outline:1px solid #0002"></b></i><span>${esc(n)}</span></button>`).join('')+`</div>`;
  const bindLooks=()=>sh.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const [n,f,c1,c2,acc,bg,wf]=THEMES[+b.dataset.th];if(!texts().length&&!wgs().length){toast('Add some text or an element first');return}
    applyLook({font:TK.FONTS[f]?f:undefined,col:c1,col2:c2,acc,bg,wfont:wf});toast(n+' look on everything')});
  sh.className='sheet';
  // a kit is saved: show it, with one big button
  if(kit&&!editing){const f=kitFont(kit);
    sh.innerHTML=top+`<div class="bkit"><div class="bkhd">${kit.logo?`<img alt="" src="${kit.logo}">`:''}<b>${esc(kit.name||'My brand')}</b></div>`+
      `<div class="bksw" style="gap:10px">`+(kit.colors||[]).slice(0,4).map(c=>`<button type="button" data-bc="${c}" style="background:${c}" aria-label="Use this colour on the picked text"></button>`).join('')+`</div>`+
      (f&&TK.FONTS[f]?`<p class="hint" style="font-family:'${TK.FONTS[f][0]}';font-size:17px;margin:8px 0 0">${esc(TK.FONTS[f][0])}</p>`:'')+`</div>`+
      `<button type="button" class="pri" id="bkUse" style="background:var(--e-acc,#2bd96b);color:#140a07;font-weight:700;border:0;border-radius:14px;width:100%;padding:16px;font-size:17px">Use my brand on this video</button>`+
      `<div class="row2" style="flex-wrap:wrap;gap:8px;margin-top:10px">${kit.logo?'<button type="button" id="bkLogo">Put my logo on the video</button>':''}<button type="button" id="bkNew">Make a new brand</button><button type="button" id="bkEdit">Change my kit</button><button type="button" id="bkClr">Remove</button></div>`+
      `<p class="hint">Tap a colour above to put it on the text or element you picked. New text you add uses your brand${kit.auto===false?' when this is on':''}.</p>`+
      `<div class="pills"><button type="button" id="bkAuto" aria-pressed="${kit.auto!==false}">Use my brand on new text</button></div>`+looks+`</div>`;
    showSheet();sh.scrollTop=0;$('shDone').onclick=closeSheet;bindLooks();
    $('bkUse').onclick=()=>useKit(getKit());$('bkEdit').onclick=()=>openBrand(true);$('bkNew').onclick=()=>quickBrand();
    $('bkClr').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}toast('Brand removed. Your video keeps its look until you change it');openBrand()};
    $('bkAuto').onclick=()=>{const k2=getKit();k2.auto=k2.auto===false;putKit(k2);$('bkAuto').setAttribute('aria-pressed',k2.auto)};
    sh.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{const it=byId(E.sel),c=b.dataset.bc;
      if(it&&it.track==='text'){pushHist();it.col=c;if(it.mt){delete it.mt;it._box=null}}else if(it&&it.kind==='piece'&&it.ly&&it.ly.kind==='wg'){pushHist();it.ly=Object.assign({},it.ly,{fill:c});it._th=null}
      else{toast('Pick a text or an element first, then tap a colour.');return}draw();scheduleSave();toast('Colour used')});
    if($('bkLogo'))$('bkLogo').onclick=async()=>{try{const b=await (await fetch(kit.logo)).blob(),fl=new File([b],'logo.'+((b.type.split('/')[1]||'png').replace('svg+xml','svg').replace(/[^a-z]/g,'')),{type:b.type||'image/png'});closeSheet();await addOverlay(fl)}catch(e){toast('The logo could not be added')}};
    return}
  // make or change a kit: name, colours, font, logo, then one Save button
  const d={name:kit&&kit.name||'',colors:((kit&&kit.colors&&kit.colors.length)?kit.colors:['#e0301e','#111111','#ffffff']).slice(0,3),fk:kit&&kitFont(kit)||'anton',logo:kit&&kit.logo||''};
  while(d.colors.length<3)d.colors.push(['#111111','#ffffff'][d.colors.length-1]||'#888888');
  const fonts=()=>{const L=FPICK.filter(f=>TK.FONTS[f]);if(d.fk&&!L.includes(d.fk)&&TK.FONTS[d.fk])L.unshift(d.fk);return L};
  const render=()=>{sh.innerHTML=top+
    `<span class="lbl">1. Your brand name</span><input type="text" id="bkName" placeholder="For example: My Studio" value="${esc(d.name)}" style="width:100%">`+
    `<span class="lbl" style="margin-top:14px;display:block">2. Your colours</span><p class="hint" style="margin:0 0 6px">Tap a circle to change it.</p>`+
    `<div class="bksw" id="bkMine" style="gap:14px">${d.colors.map((c,i)=>`<label style="background:${c};width:58px;height:58px" data-mi="${i}"><input type="color" value="${c}" aria-label="Brand colour ${i+1}" style="opacity:0;width:100%;height:100%;border:0;padding:0"></label>`).join('')}</div>`+
    `<span class="lbl" style="margin-top:14px;display:block">3. Your font</span><div class="pills" id="bkFonts">${fonts().map(f=>`<button type="button" data-bf="${f}" aria-pressed="${d.fk===f}" style="font-family:'${TK.FONTS[f][0]}'">${esc(TK.FONTS[f][3]||TK.FONTS[f][0])}</button>`).join('')}</div>`+
    `<span class="lbl" style="margin-top:14px;display:block">4. Your logo (if you have one)</span><div class="row2" style="gap:10px;align-items:center">${d.logo?`<img alt="" src="${d.logo}" style="width:48px;height:48px;border-radius:10px;object-fit:contain;background:#fff">`:''}<button type="button" id="bkUp">${d.logo?'Change logo':'Add logo'}</button>${d.logo?'<button type="button" id="bkLx">Remove logo</button>':''}</div>`+
    `<button type="button" class="pri" id="bkSave" style="background:var(--e-acc,#2bd96b);color:#140a07;font-weight:700;border:0;border-radius:14px;width:100%;padding:16px;font-size:17px;margin-top:18px">Save and use on this video</button>`+
    `<details style="margin-top:14px"><summary class="hint" style="cursor:pointer">Fill this in from my website</summary><div class="row2" style="margin-top:8px"><input type="text" id="bkUrl" placeholder="Your website or brand name" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" style="flex:1"><button type="button" id="bkGo">Fill in</button></div><p class="hint" id="bkMsg"></p></details>`+
    (kit?'<div class="row2" style="margin-top:8px"><button type="button" id="bkBack">Back to my kit</button></div>':'')+looks+`</div>`;
    showSheet();$('shDone').onclick=closeSheet;bindLooks();
    $('bkName').oninput=e=>{d.name=e.target.value};
    sh.querySelectorAll('#bkMine input').forEach((inp,i)=>inp.oninput=()=>{d.colors[i]=inp.value;inp.parentNode.style.background=inp.value});
    sh.querySelectorAll('[data-bf]').forEach(b=>b.onclick=()=>{d.fk=b.dataset.bf;sh.querySelectorAll('[data-bf]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
    $('bkUp').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const fl=i.files&&i.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);d.logo=c.toDataURL('image/png');render()};im.src=r.result};r.readAsDataURL(fl)};i.click()};
    if($('bkLx'))$('bkLx').onclick=()=>{d.logo='';render()};
    if($('bkBack'))$('bkBack').onclick=()=>openBrand();
    $('bkSave').onclick=()=>{const old=getKit()||{};const k={name:d.name.trim()||'My brand',site:'',colors:d.colors.slice(),fonts:d.fk&&TK.FONTS[d.fk]?[TK.FONTS[d.fk][0]]:[],fk:d.fk,logo:d.logo,auto:old.auto!==false};
      putKit(k);if(texts().length||wgs().length)useKit(k);else toast('Brand saved. New text and elements will use it.');openBrand()};
    const go=async()=>{const u=$('bkUrl').value.trim(),msg=$('bkMsg');if(!u){msg.textContent='Type your website or brand name first.';return}msg.textContent='Looking at the website…';$('bkUrl').blur();
      try{const r=await fetch(API+'/api/brand?url='+encodeURIComponent(u)),j=await r.json();
        if(j.error){msg.textContent='Umacut could not read that website. You can fill in the steps above yourself.';return}
        (j.fonts||[]).forEach(regFont);if(j.name)d.name=j.name;if(j.colors&&j.colors.length){d.colors=j.colors.slice(0,3);while(d.colors.length<3)d.colors.push('#ffffff')}
        const fk=j.fonts&&j.fonts[0]?regFont(j.fonts[0]):null;if(fk)d.fk=fk;if(j.logo)d.logo=j.logo;render();toast('Filled in from the website. Check it, then tap Save.')}
      catch(e){msg.textContent='Umacut could not reach the website. Check your internet and try again.'}};
    $('bkGo').onclick=go;$('bkUrl').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}};
  render()};
})();
