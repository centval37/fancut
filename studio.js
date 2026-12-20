/* Umacut Studio core: canvas, controls, saving, and the first six templates.
   More templates live in more.js and use the helpers defined here. */
const $=id=>document.getElementById(id);
const cv=$('cv'),g=cv.getContext('2d');
const TPL={};
let T=null,W=1080,H=1350,fmt='1080x1350',EXP=false,raf=0,toastT=0;
const FMT={'1080x1350':'4:5 post','1080x1920':'9:16 TikTok / Reels','1080x1080':'Square 1:1','1920x1080':'16:9 wide','1200x630':'Link cover 1.91:1'};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const snap=v=>Math.abs(v-.5)<.018?.5:v;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},3500)}
function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}
/* a small round + in the middle of every empty photo/video spot (only while editing, never in the saved design) */
function plusMark(cx,cy,r){if(EXP)return;g.save();g.setLineDash([]);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=r*.5;g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.shadowColor='transparent';
  g.strokeStyle='#2563eb';g.lineWidth=Math.max(2,r*.16);g.lineCap='round';g.beginPath();g.moveTo(cx-r*.45,cy);g.lineTo(cx+r*.45,cy);g.moveTo(cx,cy-r*.45);g.lineTo(cx,cy+r*.45);g.stroke();g.restore()}
const PLUSRE=/^(\+ )?Add (a |an |your |the )?(photo|picture|product|video|image|screenshot|map|clip|logo|face|cut)/i;
function render(){if(!T)return;BL=[];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.setLineDash([]);g.shadowColor='transparent';g.shadowBlur=0;g.clearRect(0,0,W,H);cv.classList.toggle('checker',!!(T.transparent&&T.transparent()));const ft0=g.fillText;g.fillText=function(t,x,y,...r){if(!EXP&&PLUSRE.test(String(t))){const fs=parseFloat(String(g.font).match(/(\d+(?:\.\d+)?)px/)?.[1]||20),bl=g.textBaseline,yy=bl==='top'?y+fs/2:bl==='bottom'||bl==='alphabetic'?y-fs/2:y;plusMark(g.textAlign==='left'?x+g.measureText(t).width/2:g.textAlign==='right'?x-g.measureText(t).width/2:x,yy-fs*1.7,fs*1.05)}return ft0.call(this,t,x,y,...r)};
  try{g.save();T.draw();g.restore()}finally{g.fillText=ft0}wmLayer();selBox();elChips()}

/* Umacut badge: a movable, resizable layer that shows on saved images and videos (can be hidden) */
let WMST={},WMS0='';try{WMST=JSON.parse(localStorage.getItem('umacut_wmst')||'{}')}catch(e){}
const wmOn=()=>!WMST.hide;let NOWM=false;
function wmSize(){const uh=W*.04,fs=uh/.716,sf=fs*.38,padx=uh*.7,pady=uh*.5,gap=uh*.14,vg=uh*.2;
  g.save();g.font='800 '+Math.round(fs)+'px "Helvetica Neue",Arial,sans-serif';const w1=g.measureText('ma').width,w2=g.measureText('cut').width;
  g.font='600 '+Math.round(sf)+'px "Helvetica Neue",Arial,sans-serif';const ws=g.measureText('Made with').width;g.restore();
  const uw=uh*.835,big=uw+gap+w1+w2-fs*.04;
  return {uh,fs,sf,padx,pady,gap,vg,w1,uw,pw:padx*2+Math.max(big,ws),ph:pady*2+sf+vg+uh}}
function drawWM(x,y,z){const {uh,fs,sf,padx,pady,gap,vg,w1,uw,pw,ph}=z;
  g.save();g.setLineDash([]);g.shadowColor='transparent';g.textBaseline='alphabetic';g.textAlign='left';
  g.fillStyle='rgba(10,22,64,.8)';rr(x,y,pw,ph,ph*.42);g.fill();g.strokeStyle='rgba(52,209,127,.55)';g.lineWidth=Math.max(2,uh*.03);g.stroke();
  const ux=x+padx,sy=y+pady+sf*.82,by=y+pady+sf+vg+uh,sc=uh/91;
  g.font='600 '+Math.round(sf)+'px "Helvetica Neue",Arial,sans-serif';g.fillStyle='rgba(255,255,255,.82)';g.fillText('Made with',ux,sy);
  g.save();g.translate(ux,by-uh);g.scale(sc,sc);g.translate(-22,-12);
  const clip=new Path2D();clip.rect(0,0,120,120);clip.moveTo(8.85,62.93);clip.lineTo(112.85,44.93);clip.lineTo(111.15,35.07);clip.lineTo(7.15,53.07);clip.closePath();
  g.save();g.clip(clip,'evenodd');g.strokeStyle='#fff';g.lineWidth=17;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D('M32 22 V66 a28 28 0 0 0 56 0 V22'));g.restore();
  g.strokeStyle='#34d17f';g.lineWidth=17;g.lineCap='round';g.beginPath();g.moveTo(88,22);g.lineTo(88,26);g.stroke();
  g.restore();
  g.font='800 '+Math.round(fs)+'px "Helvetica Neue",Arial,sans-serif';
  const tx=ux+uw+gap;g.fillStyle='#fff';g.fillText('ma',tx,by);g.fillStyle='#34d17f';g.fillText('cut',tx+w1-fs*.04,by);
  g.restore()}
function wmLayer(){if(T&&T.s&&T.s._wmSeen&&!(T.s._b&&T.s._b.wm)){for(const k in WMST)delete WMST[k]}
  const e=document.getElementById('wmb');if(e)e.textContent=wmOn()?'On · tap to remove':'Off · tap to add';
  const j0=JSON.stringify(WMST);if(j0!==WMS0){WMS0=j0;try{localStorage.setItem('umacut_wmst',j0)}catch(e){}}
  if(!T||!T.s||NOWM||!wmOn())return;T.s._wmSeen=true;const z=wmSize(),m=W*.035,x=W-m-z.pw,y=H-m-z.ph;
  T.s._b=T.s._b||{};T.s._b.wm=WMST;blk('wm','Umacut badge',x,y,z.pw,z.ph,()=>drawWM(x,y,z),{text:false});
  const j=JSON.stringify(WMST);if(j!==WMS0){WMS0=j;try{localStorage.setItem('umacut_wmst',j)}catch(e){}}}

/* fonts */
const FONTS={Anton:'Anton, Impact, sans-serif',Impact:'Impact, "Arial Black", sans-serif',Bricolage:'"Bricolage Grotesque", system-ui, sans-serif',Serif:'Georgia, "Times New Roman", serif',Marker:'"Permanent Marker", "Marker Felt", cursive',Hand:'Caveat, "Bradley Hand", cursive',Neat:'"Patrick Hand", "Comic Sans MS", cursive',Sans:'system-ui, -apple-system, Helvetica, Arial, sans-serif'};
const WT={Bricolage:'800',Hand:'600'};
const fnt=(px,k,b)=>((STY&&STY.wt)?String(STY.wt):(b?'700':(WT[k]||'400')))+' '+Math.round(px)+'px '+FONTS[k];
['400 40px Anton','800 40px "Bricolage Grotesque"','600 40px Caveat','400 40px "Patrick Hand"','400 40px "Permanent Marker"'].forEach(f=>{if(document.fonts)document.fonts.load(f).then(draw,()=>{})});

/* drawing helpers */
const iw=im=>im.naturalWidth||im.width,ih=im=>im.naturalHeight||im.height;
function loadImg(f){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('img'));i.src=URL.createObjectURL(f)})}
async function fastImg(f,max){try{if(window.createImageBitmap){const b0=await createImageBitmap(f);const sc=Math.min(1,max/Math.max(b0.width,b0.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b0.width*sc));c.height=Math.max(1,Math.round(b0.height*sc));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b0,0,0,c.width,c.height);b0.close&&b0.close();return c}}catch(e){}return toCanvas(await loadImg(f),max)}
function toCanvas(im,max){const w=iw(im),h=ih(im),s=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
/* where a photo or video sits inside its frame: fills it, then the element's own zoom and position are applied */
function pfit(vw,vh,x,y,w,h,fy){const st=STY||{},z=Math.max(.3,st.pz||1),s=Math.max(w/vw,h/vh)*z,dw=vw*s,dh=vh*s;if(SHP&&SHP.bi&&w>=SHP.w*.2&&h>=SHP.h*.2)SHP.bi.med=1;return [x+(w-dw)/2+(st.px||0)*w,y+(h-dh)*(fy==null?.5:fy)+(st.py||0)*h,dw,dh]}
function cover(im,x,y,w,h){const f=pfit(im.width,im.height,x,y,w,h);g.save();g.beginPath();if(shpHit(x,y,w,h,.2))shapePath(SHP.k,x,y,w,h);else g.rect(x,y,w,h);g.clip();g.drawImage(im,f[0],f[1],f[2],f[3]);g.restore()}
function rr(x,y,w,h,r){if(shpHit(x,y,w,h)){g.beginPath();shapePath(SHP.k,x,y,w,h);return}r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrap(text,maxW){const out=[];String(text).split('\n').forEach(p=>{if(!p.trim()){out.push('');return}let line='';p.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
let noiseC=null;
function grain(a){if(!noiseC){noiseC=document.createElement('canvas');noiseC.width=noiseC.height=128;const n=noiseC.getContext('2d'),d=n.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}n.putImageData(d,0,0)}g.save();g.globalAlpha=a;g.fillStyle=g.createPattern(noiseC,'repeat');g.fillRect(0,0,W,H);g.restore()}

/* control builders */
const sec=(t,h)=>'<section class="sec" data-t="'+esc(t)+'"><h3>'+t+'</h3><div class="secb">'+h+'</div></section>';
const R=(k,l,mn,mx,v,st)=>'<label class="ctl"><span>'+l+'<b data-o="'+k+'">'+v+'</b></span><input type="range" data-k="'+k+'" min="'+mn+'" max="'+mx+'" step="'+(st||1)+'" value="'+v+'"></label>';
const C=(k,l,v)=>'<label class="ctl crow"><span>'+l+'</span><input type="color" data-k="'+k+'" value="'+v+'"></label>';
/* fields that hold one text per line get one box per line; a few get two boxes per line */
const TXL=/^(matches|rows|cols|players|tiers|xi|hsc|asc|labels)$/;
const TXP=[[/Home vs Away \| time/,'Match|Time'],[/Home 2-1 Away \| stadium/,'Score line|Stadium'],[/Home 2-1 Away \| label/,'Score line|Label'],[/Name \| 186/,'Name|Numbers']];
const txList=(k,l,rows)=>{if(!(rows>1)||!(/one per line|one line per|one each/i.test(l)||TXL.test(k)))return '';const p=TXP.find(x=>x[0].test(l));return ' data-list="1" data-max="40" data-pair="'+(p?p[1]:'0')+'"'};
const TX=(k,l,v,rows)=>'<label class="ctl"><span>'+l+'</span>'+(rows>1?'<textarea data-k="'+k+'" rows="'+rows+'"'+txList(k,l,rows)+'>'+esc(v)+'</textarea>':'<input type="text" data-k="'+k+'" value="'+esc(v)+'">')+'</label>';
const PL=(k,l,o,v)=>'<div class="ctl"><span>'+l+'</span><div class="pills" data-k="'+k+'">'+Object.keys(o).map(a=>'<button type="button" data-v="'+a+'" aria-pressed="'+(a===String(v))+'">'+o[a]+'</button>').join('')+'</div></div>';
const TG=(k,l,v)=>'<label class="ctl crow"><span>'+l+'</span><input type="checkbox" data-k="'+k+'"'+(v?' checked':'')+'></label>';
const FB=(f,l)=>'<label class="btn">'+(/video/i.test(l)?l:l.replace(/^Add (a |the |your )?(photo|picture|screenshot)/i,m=>m+' or video'))+'<input type="file" accept="image/*,video/*" data-f="'+f+'" hidden></label>';
const AB=(a,l,c)=>'<button type="button" class="btn '+(c||'')+'" data-a="'+a+'">'+l+'</button>';
const hint=t=>'';
/* row-by-row list editor: spec={cols,parse,fmt,add,fixed,out(text),n,start} */
const LES={};
const LE=(k,spec)=>{LES[k]=spec;return '<div class="le" data-le="'+k+'"></div>'};
function leMount(box){
  box.querySelectorAll('.le[data-le]').forEach(el=>{
    const k=el.dataset.le,sp=LES[k];if(!sp)return;
    let rows=sp.start().map(r=>r.slice());
    const push=()=>{const lines=rows.map(sp.fmt).filter((l,i)=>sp.fixed||l!=='');const txt=lines.join('\n');
      if(sp.out)sp.out(txt);else{T.s[k]=txt;if(T.change)T.change(k,txt)}draw()};
    const render=()=>{
      el.innerHTML=rows.map((r,i)=>'<div class="lerow">'+(sp.fixed?'<i class="len">'+(i+1)+'</i>':'')+sp.cols.map((c,j)=>{
        if(c.t==='tog')return '<button type="button" class="letog" data-i="'+i+'" data-j="'+j+'" aria-pressed="'+!!r[j]+'">'+(r[j]?c.on:c.off)+'</button>';
        return '<input type="text" class="lec" style="flex:'+(c.w||1)+'" data-i="'+i+'" data-j="'+j+'" placeholder="'+c.ph+'" value="'+esc(r[j]||'')+'"'+(c.m?' inputmode="'+c.m+'"':'')+(c.max?' maxlength="'+c.max+'"':'')+' autocomplete="off">'}).join('')
        +(sp.fixed?'':'<button type="button" class="ledel" data-i="'+i+'" aria-label="Remove row">&times;</button>')+'</div>').join('')
        +(sp.fixed?'':'<button type="button" class="btn leadd">'+sp.add+'</button>');
      el.querySelectorAll('input.lec').forEach(inp=>inp.addEventListener('input',()=>{rows[+inp.dataset.i][+inp.dataset.j]=inp.value;push()}));
      el.querySelectorAll('.letog').forEach(b=>b.onclick=()=>{const r=rows[+b.dataset.i],j=+b.dataset.j;r[j]=!r[j];push();render()});
      el.querySelectorAll('.ledel').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.i,1);push();render()});
      const a=el.querySelector('.leadd');if(a)a.onclick=()=>{rows.push(sp.blank.slice());render();const ins=el.querySelectorAll('.lerow:last-of-type input.lec');if(ins[0])ins[0].focus()}};
    render()})}
const FLAG=/\s*((?:[\u{1F1E6}-\u{1F1FF}]{2})|\p{Extended_Pictographic}[\p{Extended_Pictographic}\uFE0F\u200D]*)\s*$/u;
const splitFlag=t=>{t=t.trim();const m=t.match(FLAG);return m?[t.slice(0,m.index).trim(),m[1]]:[t,'']};
const lines=t=>String(t).split('\n').filter(l=>l.trim()!=='');

function bind(){
  const box=$('ctrls');leMount(box);if(window.ULB)ULB.upgradeAll(box);
  box.querySelectorAll('input[data-k],select[data-k],textarea[data-k]').forEach(el=>{
    el.addEventListener('input',()=>{
      const k=el.dataset.k;let v;
      if(el.type==='checkbox')v=el.checked;else if(el.type==='range')v=+el.value;else v=el.value;
      T.s[k]=v;const o=box.querySelector('[data-o="'+k+'"]');if(o)o.textContent=v;
      if(T.change)T.change(k,v);draw()})});
  box.querySelectorAll('.pills[data-k]').forEach(p=>p.querySelectorAll('button').forEach(b=>{b.onclick=()=>{
    const k=p.dataset.k;T.s[k]=b.dataset.v;
    p.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    if(T.change)T.change(k,b.dataset.v);draw()}}));
  box.querySelectorAll('[data-tk]').forEach(el=>el.addEventListener('input',()=>{if(T.tokEdit)T.tokEdit(el.dataset.tk,el.value);draw()}));
  box.querySelectorAll('input[data-f]').forEach(inp=>{inp.onchange=async e=>{
    const f=e.target.files[0];if(!f)return;const k=inp.dataset.f;
    if(/^video\//.test(f.type)&&window.cmVid){cmVid(f,k,true);e.target.value='';return}
    if(T.v&&T.v[k]){T.v[k].pause();T.v[k].remove();delete T.v[k]}
    try{const c=await fastImg(f,T.maxImg||2000);T.im[k]=c;if(T._orig)delete T._orig[k];if(T.onImg)T.onImg(k,c);else setTimeout(mount,0);draw()}
    catch(err){toast('That photo could not be opened. Try another one.')}
    e.target.value=''}});
  box.querySelectorAll('[data-a]').forEach(b=>{b.onclick=()=>{if(b.dataset.a==='play'&&window.cmPlay&&!T.cm)cmPlay();else if(T.act)T.act(b.dataset.a)}});
}
function mount(){
  const hasV=!T.cm&&Object.keys(T.v||{}).length;
  $('ctrls').innerHTML=(hasV?sec('Video',AB('play','▶ Play / pause')+hint('This design has a video, so Save makes a video with sound.')):'')+T.ui()+sec('Shape','<select class="sel" id="fmt">'+Object.keys(FMT).map(k=>'<option value="'+k+'"'+(k===fmt?' selected':'')+'>'+FMT[k]+'</option>').join('')+'</select>')+sec('My brand (fills every design)','<label class="ctl"><span>Name</span><input type="text" id="brN" value="'+esc(BRAND.name||'')+'" placeholder="Umacut"></label><label class="ctl"><span>@handle or website</span><input type="text" id="brH" value="'+esc(BRAND.handle||'')+'" placeholder="@umacut"></label>');
  const rd=$('ctrls').querySelector('.sec[data-t="Real data"]');if(rd)$('ctrls').prepend(rd);
  /* (Dec 20) photo and video settings always come first, so you add your media before anything else */
  const mediaSecs=[...$('ctrls').querySelectorAll('.sec')].filter(x=>!/badge|brand|shape/i.test(x.dataset.t||'')&&(x.querySelector('input[type=file][accept*="image"],input[type=file][accept*="video"]')||/^(photos?|videos?|media|your photo|your video|background photo)$/i.test(x.dataset.t||'')));
  mediaSecs.slice().reverse().forEach(x=>$('ctrls').prepend(x));
  /* Remove background on the photos you added (Pro): cut out once, and you can put the background back */
  mediaSecs.forEach(x=>{const keys=[...x.querySelectorAll('input[type=file][data-f]')].map(i=>i.dataset.f).filter(k=>T.im&&T.im[k]&&!(T.v&&T.v[k])&&k.indexOf('crest:')!==0);if(!keys.length)return;
    const cut=keys.some(k=>T._orig&&T._orig[k]),b=document.createElement('button');b.type='button';b.className='btn';b.style.cssText='width:100%;margin-top:8px';
    b.textContent=cut?'Put the background back':'✂ Remove background from my photo';
    b.onclick=async()=>{if(cut){keys.forEach(k=>{if(T._orig&&T._orig[k]){T.im[k]=T._orig[k];delete T._orig[k]}});mount();draw();return}
      if(window.UPro&&UPro.locked&&UPro.locked()){UPro.paywall('cutout');return}
      b.disabled=true;b.textContent='Removing the background…';
      try{if(!window.UAI)await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='/ai-core.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
        T._orig=T._orig||{};for(const k of keys){const r=await UAI.cutout(T.im[k],{max:T.maxImg||2000});T._orig[k]=T.im[k];T.im[k]=r.canvas}
        mount();draw();toast('Background removed')}
      catch(e){b.disabled=false;b.textContent='✂ Remove background from my photo';toast('The background could not be removed here. Try the Umacut iPhone app.')}};
    x.querySelector('.secb').appendChild(b)});
  $('fmt').onchange=e=>setFmt(e.target.value);bind();accBind()}
const ACC={};
function accBind(){const key=T.id,set=ACC[key]||(ACC[key]=new Set()),secs=[...document.querySelectorAll('#ctrls .sec')];
  if(!set.size)secs.slice(0,T.openN||1).forEach(x=>set.add(x.dataset.t));
  secs.forEach(x=>{x.classList.toggle('open',set.has(x.dataset.t));x.querySelector('h3').onclick=()=>{const o=x.classList.toggle('open');if(o)set.add(x.dataset.t);else set.delete(x.dataset.t)}})}
const refresh=()=>mount();
function fit(){const box=$('stage'),aw=box.clientWidth-16,ah=Math.min(innerHeight*.48,560),sc=Math.min(aw/W,ah/H);cv.style.width=Math.floor(W*sc)+'px';cv.style.height=Math.floor(H*sc)+'px'}
function setFmt(f,quiet){fmt=f;T.fmtNow=f;const p=f.split('x').map(Number);W=p[0];H=p[1];cv.width=W;cv.height=H;fit();if(!quiet)draw()}
let BRAND={};try{BRAND=JSON.parse(localStorage.getItem('uma-brand')||'{}')}catch(e){}
/* puts the user's brand into any design field that still holds the Umacut placeholder */
function applyBrand(t){if(!t||!t.s)return;const D={name:/^umacut$/i,handle:/^@umacut$|^umacut\.online$|^u\/umacut$/i};t._bo=t._bo||{};
 Object.keys(t.s).forEach(k=>{const v=t.s[k];if(typeof v!=='string')return;const o=t._bo[k]!==undefined?t._bo[k]:v;
  if(D.name.test(o)){t._bo[k]=o;t.s[k]=BRAND.name||o}else if(D.handle.test(o)){t._bo[k]=o;const h=BRAND.handle||'';t.s[k]=h?(o.startsWith('u/')?'u/'+h.replace(/^@/,''):(o.startsWith('@')&&!h.startsWith('@')&&!/\./.test(h)?'@'+h:h)):o}})}
function use(id){if(!TPL[id])id='headline';T=TPL[id];applyBrand(T);SEL=null;elKey='';T.id=id;T.v=T.v||{};T.im=T.im||{};$('tpl').value=id;$('note').innerHTML='';try{history.replaceState(null,'','#'+id)}catch(e){}setFmt(T.fmtNow||T.fmt,true);mount();draw()}


/* ---------- shapes: any frame or card inside a template can be turned into another shape ---------- */
let SHP=null;
const SHAPES=[['','Original'],['sq','Square'],['round','Rounded'],['pill','Pill'],['circle','Circle'],['oval','Oval'],['squircle','Soft'],['diamond','Diamond'],['tri','Triangle'],['hex','Hexagon'],['star','Star'],['heart','Heart'],['shield','Shield'],['arch','Arch']];
let SPIN=0;
function shapePath(k,x,y,w,h){SPIN++;try{shapePath0(k,x,y,w,h)}finally{SPIN--}}
function shapePath0(k,x,y,w,h){const cx=x+w/2,cy=y+h/2,m=Math.min(w,h),poly=p=>{p.forEach((q,i)=>i?g.lineTo(x+q[0]*w,y+q[1]*h):g.moveTo(x+q[0]*w,y+q[1]*h));g.closePath()};
  if(k==='sq'){g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath()}
  else if(k==='round'||k==='pill'){const r=Math.min(k==='pill'?m/2:m*.16,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  else if(k==='circle'){g.moveTo(cx+m/2,cy);g.arc(cx,cy,m/2,0,Math.PI*2);g.closePath()}
  else if(k==='oval'){g.moveTo(cx+w/2,cy);g.ellipse(cx,cy,w/2,h/2,0,0,Math.PI*2);g.closePath()}
  else if(k==='squircle'){for(let i=0;i<=72;i++){const t=i/72*Math.PI*2,c=Math.cos(t),s=Math.sin(t),px=cx+Math.sign(c)*Math.pow(Math.abs(c),.5)*w/2,py=cy+Math.sign(s)*Math.pow(Math.abs(s),.5)*h/2;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()}
  else if(k==='diamond')poly([[.5,0],[1,.5],[.5,1],[0,.5]]);
  else if(k==='tri')poly([[.5,0],[1,1],[0,1]]);
  else if(k==='hex')poly([[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]]);
  else if(k==='star'){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.2:.5;p.push([.5+Math.cos(a)*r*1.0,.5+Math.sin(a)*r*1.0])}poly(p.map(q=>[.5+(q[0]-.5)*1.0/ .5*.5,.5+(q[1]-.5)*1.0/.5*.5]))}
  else if(k==='heart'){g.moveTo(cx,y+h*.96);g.bezierCurveTo(x-w*.12,y+h*.56,x+w*.02,y+h*.02,cx,y+h*.3);g.bezierCurveTo(x+w*.98,y+h*.02,x+w*1.12,y+h*.56,cx,y+h*.96);g.closePath()}
  else if(k==='shield'){g.moveTo(cx,y);g.lineTo(x+w,y+h*.14);g.lineTo(x+w,y+h*.55);g.bezierCurveTo(x+w,y+h*.8,x+w*.7,y+h*.93,cx,y+h);g.bezierCurveTo(x+w*.3,y+h*.93,x,y+h*.8,x,y+h*.55);g.lineTo(x,y+h*.14);g.closePath()}
  else if(k==='arch'){const r=Math.min(w/2,h);g.moveTo(x,y+h);g.lineTo(x,y+r);g.arc(cx,y+r,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.closePath()}}
/* is this rectangle the main frame of the element being drawn? then count it, and reshape it if a shape was chosen */
function shpHit(x,y,w,h,f){f=f||.5;if(!SHP||w<SHP.w*f||h<SHP.h*f)return false;SHP.bi.shp=(SHP.bi.shp||0)+1;return !!SHP.k}

/* pointer on the picture */
function pt(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
/* ---------- Arrange: move, resize, turn and restyle any element ---------- */
let BL=[],SEL=null,STY=null,elKey='';
const bst=k=>{const B=T.s._b||(T.s._b={});return B[k]||(B[k]={})};
function blk(k,label,x,y,w,h,fn,o){o=o||{};const st=(T.s._b||{})[k]||{};
  const cx=x+w/2,cy=y+h/2,dx=(st.dx||0)*W,dy=(st.dy||0)*H,sc=st.s||1,rot=(st.r||0)*Math.PI/180;
  const bi={k,label,x,y,w,h,cx,cy,dx,dy,sc,rot,text:o.text!==false,hide:!!st.hide,txt:[],tb:[]};BL.push(bi);
  if(st.hide)return;
  g.save();g.translate(cx+dx,cy+dy);if(rot)g.rotate(rot);if(sc!==1)g.scale(sc,sc);g.translate(-cx,-cy);
  if(st.op!=null&&st.op<1)g.globalAlpha*=st.op;
  const of=g.fillText,os=g.strokeText,prev=STY,pSHP=SHP,oa=g.arc;STY=st;SHP={k:st.shape||'',w,h,bi};
  g.arc=function(x2,y2,r2,a0,a1,...q){if(!SPIN&&Math.abs(a1-a0)>=6.2&&r2*2>=Math.min(w,h)*.5){SHP.bi.shp=(SHP.bi.shp||0)+1;if(SHP.k){shapePath(SHP.k,x2-r2,y2-r2,2*r2,2*r2);return}}return oa.call(this,x2,y2,r2,a0,a1,...q)};
  const FF=st.ff&&TK.FONTS[st.ff];const wf=f=>{if(st.wt)f=f.replace(/^((?:italic|oblique)\s+)?(?:normal|bold|bolder|lighter|\d{3})?\s*/,'$1'+st.wt+' ');if(FF)f=f.replace(/(\d+(?:\.\d+)?px)\s+.*$/,'$1 "'+FF[0]+'", system-ui, sans-serif');return f};
  if(st.col||st.wt||st.ff||st.tex||st.fx||st.ol>0)g.fillText=function(t,x2,y2,...r){const pf=this.font,pfs=this.fillStyle,psc=this.shadowColor,psb=this.shadowBlur,psy=this.shadowOffsetY;this.font=wf(pf);
    if(st.ol>0){const lw=this.lineWidth,ss=this.strokeStyle,lj=this.lineJoin,px=+((this.font.match(/(\d+(?:\.\d+)?)px/)||[0,40])[1]);
      this.lineWidth=px*st.ol*.035;this.strokeStyle=st.oc||'#000000';this.lineJoin='round';os.call(this,t,x2,y2,...r);this.lineWidth=lw;this.strokeStyle=ss;this.lineJoin=lj}
    if(st.col)this.fillStyle=st.col;if(st.tex&&st.tex!=='none')this.fillStyle=TK.fill(this,st.tex,st.col||'#ffffff',x,y,w,h);
    if(st.fx==='shadow'){this.shadowColor='rgba(0,0,0,.6)';this.shadowBlur=h*.06+8;this.shadowOffsetY=h*.02+3}else if(st.fx==='glow'){this.shadowColor=st.gc||st.col||'#5b8cff';this.shadowBlur=Math.max(14,(+((this.font.match(/(\d+(?:\.\d+)?)px/)||[0,40])[1]))*.5);of.call(this,t,x2,y2,...r)}
    of.call(this,t,x2,y2,...r);this.font=pf;this.fillStyle=pfs;this.shadowColor=psc;this.shadowBlur=psb;this.shadowOffsetY=psy};
  if(st.wt||st.ff)g.strokeText=function(t,x2,y2,...r){const pf=this.font;this.font=wf(pf);os.call(this,t,x2,y2,...r);this.font=pf};
  const f1=g.fillText;g.fillText=function(t,...r){if(t!=null){if(bi.txt.length<40)bi.txt.push(String(t));if(bi.tb.length<120)txtBox(this,bi,String(t),r[0],r[1],r[2])}return f1.call(this,t,...r)};
  try{fn()}finally{g.fillText=of;g.strokeText=os;g.arc=oa;STY=prev;SHP=pSHP;g.restore()}}
/* remember where each piece of text sits on the canvas, so a tap can find the exact words */
function txtBox(c,bi,t,x,y,mw){try{const fs=+((c.font.match(/(\d+(?:\.\d+)?)px/)||[0,20])[1]);let w=c.measureText(t).width;if(mw!=null&&mw<w)w=mw;const al=c.textAlign,bl=c.textBaseline;
  const x0=al==='center'?x-w/2:(al==='right'||al==='end')?x-w:x,y0=(bl==='top'||bl==='hanging')?y:bl==='middle'?y-fs*.6:bl==='bottom'||bl==='ideographic'?y-fs*1.15:y-fs*.9,h=fs*1.2;
  const m=c.getTransform(),P=[[x0,y0],[x0+w,y0],[x0,y0+h],[x0+w,y0+h]].map(([a,b])=>[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
  bi.tb.push({t,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)})}catch(e){}}
function tapText(p){const b=BL.find(x=>x.k===SEL);if(!b||!b.tb||!b.text)return;const pad=W*.012;let hit=null,best=1e9;
  b.tb.forEach(r=>{if(!r.t.trim())return;if(p[0]>=r.x0-pad&&p[0]<=r.x1+pad&&p[1]>=r.y0-pad&&p[1]<=r.y1+pad){const a=(r.x1-r.x0)*(r.y1-r.y0);if(a<best){best=a;hit=r}}});
  if(hit)edUI(b,hit.t)}
function blkLocal(b,px,py){let x=px-(b.cx+b.dx),y=py-(b.cy+b.dy);const c=Math.cos(-b.rot),s2=Math.sin(-b.rot);[x,y]=[x*c-y*s2,x*s2+y*c];return [x/b.sc+b.cx,y/b.sc+b.cy]}
function blkHit(px,py){const pad=W*.015;for(let i=BL.length-1;i>=0;i--){const b=BL[i];if(b.hide)continue;const [x,y]=blkLocal(b,px,py);if(x>=b.x-pad&&x<=b.x+b.w+pad&&y>=b.y-pad&&y<=b.y+b.h+pad)return b}return null}
function selBox(){if(EXP||!SEL)return;const b=BL.find(x=>x.k===SEL);if(!b||b.hide)return;g.save();g.setTransform(1,0,0,1,0,0);g.translate(b.cx+b.dx,b.cy+b.dy);g.rotate(b.rot);g.scale(b.sc,b.sc);
  g.lineWidth=Math.max(2,W/360)/b.sc;g.strokeStyle='#4f7dff';g.setLineDash([W/90/b.sc,W/140/b.sc]);g.strokeRect(b.x-b.cx-W*.01,b.y-b.cy-W*.01,b.w+W*.02,b.h+W*.02);g.setLineDash([]);
  g.fillStyle='#4f7dff';[[0,0],[1,0],[0,1],[1,1]].forEach(([i,j])=>{g.beginPath();g.arc(b.x-b.cx-W*.01+i*(b.w+W*.02),b.y-b.cy-W*.01+j*(b.h+W*.02),W*.012/b.sc,0,7);g.fill()});g.restore()}
function elChips(){const box=$('elx');if(!box)return;const key=BL.map(b=>b.k+(b.hide?'-':'')).join('|')+SEL;if(key===elKey)return;elKey=key;
  if(!BL.length){box.hidden=true;return}box.hidden=false;
  box.innerHTML='<span>Layers</span>'+BL.map(b=>'<button type="button" data-k="'+b.k+'" aria-pressed="'+(SEL===b.k)+'"'+(b.hide?' class="off"':'')+'>'+esc(b.label)+'</button>').join('');
  box.querySelectorAll('button').forEach(x=>x.onclick=()=>selectEl(x.dataset.k))}
function selectEl(k){SEL=k;arrUI();draw()}
/* ---------- edit the words and numbers of whatever element is tapped ---------- */
const reEsc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function txtSources(b){const keys=Object.keys(T.s).filter(k=>k[0]!=='_'&&typeof T.s[k]==='string'&&T.s[k].trim()&&!/^(data:|blob:|#[0-9a-f]{3,8}$)/i.test(T.s[k]));
  const strs=[...new Set((b.txt||[]).map(x=>x.trim()).filter(x=>x&&x.length<200))],low=strs.map(x=>x.toLowerCase()),out=[],seen=new Set();
  const score=l=>{l=l.toLowerCase();let n=0;low.forEach(x=>{if(/[a-z]/.test(x)&&l.includes(x))n++});return n};
  const find=str=>{const q=str.toLowerCase(),wb=/^\w/.test(str)&&/\w$/.test(str),re=new RegExp((wb?'(^|[^\\w])':'()')+reEsc(str)+(wb?'(?![\\w])':''),'i');let best=null;
    keys.forEach(k=>{String(T.s[k]).split('\n').forEach((l,li)=>{const m=l.match(re);if(!m)return;const sc=(l.toLowerCase()===q?100:0)+score(l)*2-(l.length>80?1:0);
      if(!best||sc>best.sc)best={k,li,pos:m.index+m[1].length,old:l.substr(m.index+m[1].length,str.length),sc}})});return best};
  for(const str of strs){if(out.length>=8)break;let hits=[];const f=find(str);if(f)hits=[f];
    else{const tk=str.split(/\s*[-–—:|·]\s*|\s+/).filter(Boolean);if(tk.length>1)tk.forEach(t=>{const h=find(t);if(h)hits.push(h)})}
    hits.forEach(h=>{const id=h.k+':'+h.li+':'+h.pos;if(seen.has(id))return;seen.add(id);out.push(h)})}
  return out}
function edUI(b,only){const box=$('arEd');if(!box)return;let src=b?txtSources(b):[],one=false;
  if(b&&only){const s1=txtSources({txt:[only]});if(s1.length){const h=s1[0],l=String(T.s[h.k]).split('\n')[h.li]||'';if(!l.includes('|')){const st=(l.match(/^[+\-]\s*/)||[''])[0].length;h.pos=st;h.old=l.slice(st)}src=[h];one=true}}box._src=src;
  if(!src.length){box.hidden=true;box.innerHTML='';return}box.hidden=false;
  box.innerHTML='<div class="arl">Text</div>'+src.map((h,i)=>'<input type="text" data-ei="'+i+'" value="'+esc(h.old)+'" enterkeyhint="done">').join('');
  box.querySelectorAll('input').forEach(inp=>{const h=src[+inp.dataset.ei];
    inp.oninput=()=>{const v=inp.value,ls=String(T.s[h.k]).split('\n'),l=ls[h.li]||'';ls[h.li]=l.slice(0,h.pos)+v+l.slice(h.pos+h.old.length);const d=v.length-h.old.length;
      src.forEach(o=>{if(o!==h&&o.k===h.k&&o.li===h.li&&o.pos>h.pos)o.pos+=d});h.old=v;const nv=ls.join('\n');T.s[h.k]=nv;
      const el=$('ctrls').querySelector('[data-k="'+h.k+'"]');if(el&&el.type!=='checkbox')el.value=nv;if(T.change)T.change(h.k,nv);draw()};
    inp.onchange=()=>{if($('ctrls').querySelector('.le[data-le="'+h.k+'"]'))leMount($('ctrls'))};
    inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()}});
  if(one){const ab=document.createElement('button');ab.type='button';ab.className='btn';ab.style.cssText='margin-top:6px;font-size:13px;padding:8px 12px';ab.textContent='Show all words in this part';ab.onclick=()=>edUI(b);box.appendChild(ab);
    const inp=box.querySelector('input');if(inp){inp.focus();try{const n=inp.value.length;inp.setSelectionRange(n,n)}catch(e){}}}}
function arrUI(){const a=$('arr');if(!a)return;const b=BL.find(x=>x.k===SEL);if(!SEL||!b){a.hidden=true;a._k=null;return}
  if(a._k!==SEL){a._k=SEL;edUI(b)}const st=bst(SEL);a.hidden=false;$('atabs').classList.toggle('notxt',!b.text);{const ci=$('arCuB')&&$('arCuB').querySelector('i');if(ci)ci.textContent=b.text?'Size, turn, colour, font, effects':'Size, turn, see-through'}if(!b.text&&APANE!=='pos')setPane('pos');
  $('arName').textContent=b.label;$('arS').value=Math.round((st.s||1)*100);$('arSv').textContent=Math.round((st.s||1)*100)+'%';$('arR').value=Math.round(st.r||0);$('arRv').textContent=Math.round(st.r||0)+'°';
  $('arO').value=Math.round((st.op==null?1:st.op)*100);$('arOv').textContent=Math.round((st.op==null?1:st.op)*100)+'%';
  $('arTxt').hidden=!b.text;swUI('arCs',st.col);swUI('arOs',st.oc);plUI('arF',st.ff||'');plUI('arX',st.tex||'none');plUI('arE',st.fx||'');$('arL').value=st.ol||0;$('arLv').textContent=st.ol||0;
  $('arW').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(st.wt||'')===x.dataset.v));$('arHide').textContent=st.hide?'Show it again':'Hide';{const sr=$('arShRow');if(sr){sr.hidden=!b.shp;$('arPh').hidden=!b.med;plUI('arSh',st.shape||'');$('arPm').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.v==='1')===PHM)));$('arPz').value=Math.round((st.pz||1)*100);$('arPzv').textContent=Math.round((st.pz||1)*100)+'%';$('arPx').value=Math.round((st.px||0)*100);$('arPy').value=Math.round((st.py||0)*100)}}}
function swUI(id,v){const el=$(id);if(!el)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.c||'')===(v||'')))) }
function plUI(id,v){const el=$(id);if(!el)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.v||'')===(v||''))))}
let APANE='pos';function setPane(p){APANE=p;document.querySelectorAll('#atabs button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.p===p)));document.querySelectorAll('#arr .apane').forEach(x=>x.hidden=x.dataset.p!==p)}
let CUST=false;function custUI(){const b=$('arCuB'),c=$('arCust');if(!b||!c)return;b.setAttribute('aria-expanded',String(CUST));c.hidden=!CUST}
function arrBind(){document.querySelectorAll('#atabs button').forEach(x=>x.onclick=()=>setPane(x.dataset.p));if($('arCuB')&&!$('arCuB')._b){$('arCuB')._b=1;$('arCuB').onclick=()=>{CUST=!CUST;custUI()}}custUI();const a=$('arr');if(!a||a._b)return;a._b=1;const up=()=>{draw();arrUI()};
  $('arDone').onclick=()=>{SEL=null;arrUI();draw()};
  $('arS').oninput=e=>{bst(SEL).s=+e.target.value/100;up()};$('arR').oninput=e=>{let v=+e.target.value;if(Math.abs(v)<4)v=0;bst(SEL).r=v;up()};
  $('arO').oninput=e=>{bst(SEL).op=+e.target.value/100;up()};
  const swB=(id,k,auto)=>{$(id).innerHTML='<button type="button" class="auto" data-c="">'+auto+'</button>'+TK.SWATCH.map(c=>'<button type="button" data-c="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>').join('')+'<label class="any" aria-label="Any colour" style="flex:none;width:34px;height:34px;border-radius:10px;position:relative;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"><input type="color" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>';
    $(id).querySelectorAll('button').forEach(x=>x.onclick=()=>{const st=bst(SEL);st[k]=x.dataset.c||null;if(k==='oc'&&x.dataset.c&&!st.ol)st.ol=3;up()});$(id).querySelector('input').oninput=e=>{const st=bst(SEL);st[k]=e.target.value;if(k==='oc'&&!st.ol)st.ol=3;up()}};
  swB('arCs','col','Original');swB('arOs','oc','Black');
  const plB=(id,opts,k)=>{$(id).innerHTML=opts.map(([v,l,css])=>'<button type="button" data-v="'+v+'"'+(css?' style="'+css+'"':'')+'>'+l+'</button>').join('');$(id).querySelectorAll('button').forEach(x=>x.onclick=()=>{if(k==='ff')TK.loadFonts();bst(SEL)[k]=x.dataset.v||null;up()})};
  plB('arF',[['','Original']].concat(Object.entries(TK.FONTS).map(([k,f])=>[k,f[3],"font-family:'"+f[0]+"',system-ui"])),'ff');
  plB('arX',Object.entries(TK.TEX).map(([k,t])=>[k,'<i style="'+TK.texCss(k)+'"></i>'+t[0]]),'tex');
  $('arSh').innerHTML=SHAPES.map(([v,l])=>'<button type="button" data-v="'+v+'">'+l+'</button>').join('');$('arSh').querySelectorAll('button').forEach(x=>x.onclick=()=>{bst(SEL).shape=x.dataset.v||null;up()});
  $('arPm').querySelectorAll('button').forEach(x=>x.onclick=()=>{PHM=x.dataset.v==='1';arrUI()});
  $('arPz').oninput=e=>{bst(SEL).pz=+e.target.value/100;up()};$('arPx').oninput=e=>{bst(SEL).px=+e.target.value/100;up()};$('arPy').oninput=e=>{bst(SEL).py=+e.target.value/100;up()};
  plB('arE',[['','None'],['shadow','Shadow'],['glow','Glow']],'fx');
  $('arL').oninput=e=>{bst(SEL).ol=+e.target.value;up()};
  $('arW').querySelectorAll('button').forEach(x=>x.onclick=()=>{bst(SEL).wt=x.dataset.v||null;up()});
  $('arRe').onclick=()=>{const B=T.s._b||{};delete B[SEL];up()};$('arHide').onclick=()=>{const st=bst(SEL);st.hide=!st.hide;up()};
  $('arCtr').onclick=()=>{const b=BL.find(x=>x.k===SEL);if(!b)return;const st=bst(SEL);st.dx=(W/2-b.cx)/W;up()}}
/* ---------- render engine: fast mode while a finger is moving, full quality when it stops ---------- */
let LIVE=false,liveT=0;
(function(){const P=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(P,'shadowBlur'),df=Object.getOwnPropertyDescriptor(P,'filter');
 if(d&&d.set)Object.defineProperty(g,'shadowBlur',{get(){return d.get.call(this)},set(v){d.set.call(this,LIVE?Math.min(v,4):v)},configurable:true});
 if(df&&df.set)Object.defineProperty(g,'filter',{get(){return df.get.call(this)},set(v){df.set.call(this,LIVE&&/blur/.test(v)?'none':v)},configurable:true})})();
function goLive(){LIVE=true;clearTimeout(liveT);liveT=setTimeout(()=>{LIVE=false;draw()},160)}
/* pointer: tap an element to select it, drag to move, pinch to resize and turn */
let ptr=false,adrag=null,PHM=false;const pts=new Map();
cv.addEventListener('pointerdown',e=>{if(!T||T.busy)return;const p=pt(e);pts.set(e.pointerId,p);
  if(pts.size===2&&SEL&&PHM&&(BL.find(x=>x.k===SEL)||{}).med){const [a,b]=[...pts.values()],st=bst(SEL);adrag={pinch:1,photo:1,d0:Math.hypot(a[0]-b[0],a[1]-b[1]),pz0:st.pz||1};return}
  if(pts.size===2&&SEL){const [a,b]=[...pts.values()],st=bst(SEL);adrag={pinch:1,d0:Math.hypot(a[0]-b[0],a[1]-b[1]),a0:Math.atan2(b[1]-a[1],b[0]-a[0]),s0:st.s||1,r0:st.r||0};return}
  const hit=blkHit(p[0],p[1]);
  if(hit){e.preventDefault();cv.setPointerCapture(e.pointerId);SEL=hit.k;const st=bst(SEL);adrag={p0:p,dx0:st.dx||0,dy0:st.dy||0,moved:false,ph:PHM&&hit.med?1:0,px0:st.px||0,py0:st.py||0,bw:hit.w||W,bh:hit.h||H};arrUI();draw();return}
  if(SEL){SEL=null;arrUI()}
  if(!T.down){draw();return}e.preventDefault();ptr=true;cv.setPointerCapture(e.pointerId);T.down(p[0],p[1]);draw()});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;goLive();const p=pt(e);pts.set(e.pointerId,p);
  if(adrag&&adrag.pinch&&adrag.photo&&pts.size>=2){const [a,b]=[...pts.values()],st=bst(SEL);st.pz=clamp(adrag.pz0*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,adrag.d0),.3,4);arrUI();draw();return}
  if(adrag&&adrag.pinch&&pts.size>=2){const [a,b]=[...pts.values()],st=bst(SEL);st.s=clamp(adrag.s0*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,adrag.d0),.15,5);
    let r=adrag.r0+(Math.atan2(b[1]-a[1],b[0]-a[0])-adrag.a0)*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r)<4)r=0;st.r=r;arrUI();draw();return}
  if(adrag&&!adrag.pinch&&adrag.ph){const st=bst(SEL);st.px=clamp(adrag.px0+(p[0]-adrag.p0[0])/adrag.bw,-1,1);st.py=clamp(adrag.py0+(p[1]-adrag.p0[1])/adrag.bh,-1,1);draw();return}
  if(adrag&&!adrag.pinch){const st=bst(SEL),b=BL.find(x=>x.k===SEL);let dx=adrag.dx0+(p[0]-adrag.p0[0])/W,dy=adrag.dy0+(p[1]-adrag.p0[1])/H;
    if(b){if(Math.abs(b.cx+dx*W-W/2)<W*.015)dx=(W/2-b.cx)/W;if(Math.abs(b.cy+dy*H-H/2)<H*.012)dy=(H/2-b.cy)/H}st.dx=dx;st.dy=dy;draw();return}
  if(!ptr)return;if(T.move)T.move(p[0],p[1]);draw()});
const pend=e=>{const up=pts.get(e.pointerId);pts.delete(e.pointerId);if(adrag){const a=adrag;if(!a.pinch||pts.size<2)adrag=null;if(!a.pinch&&a.p0&&up&&e.type==='pointerup'&&Math.hypot(up[0]-a.p0[0],up[1]-a.p0[1])<W*.015){const st=bst(SEL);st.dx=a.dx0;st.dy=a.dy0;draw();tapText(a.p0);return}draw();return}if(!ptr)return;ptr=false;if(T.up)T.up();draw()};
cv.addEventListener('pointerup',pend);cv.addEventListener('pointercancel',pend);

/* saving */
async function deliver(blob,name){
  try{if(window.UMALIB)UMALIB.add(blob,(T&&T.name)||'Design',T&&T.id)}catch(e){}
  if(window.toPhotosBlob&&await toPhotosBlob(blob))return 'photos';
  if(window.umaDeliver)return umaDeliver(blob,name);
  const file=new File([blob],name,{type:blob.type});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return 'shared'}}catch(e){if(e.name==='AbortError')return 'cancelled'}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return 'downloaded'}
const MSG={added:'Added to your video',photos:'Saved to Photos',shared:'Done. If you chose Save Image or Save Video, it is in your Photos.',downloaded:'Saved as a file',cancelled:'Not saved. Tap Save to try again.'};
async function saveImage(){
  if(!T||T.busy)return;EXP=true;render();
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));EXP=false;draw();
  if(!blob){toast('Could not make the image');return}
  {const r=await deliver(blob,'umacut-'+T.id+'-'+Date.now()+'.png');toast(r==='photos'||r==='shared'?'Photo saved':MSG[r]||'Done.')}}
const bestType=()=>window.MediaRecorder?(['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||''):'';
function runAnim(dur,fn){return new Promise(res=>{const t0=performance.now();const f=now=>{const t=Math.min(dur,(now-t0)/1000);fn(t);if(t<dur)requestAnimationFrame(f);else res()};requestAnimationFrame(f)})}
/* Fast saving (fastexport.js): draws each frame as quickly as the phone can and lets its video chip
   encode it, so a 15 second video takes a few seconds. Falls back to recording in real time. */
async function fastVideo(dur,fn){
  if(!window.UFast)return null;
  T.busy=true;EXP=true;
  try{
    const K=await UFast.kit(cv.width,cv.height,false);if(!K)return null;
    let lp=-1;const prog=f=>{const p=Math.min(9,Math.floor(f*10));if(p!==lp){lp=p;toast('Saving your video… '+p*10+'%')}};prog(0);
    const b=await UFast.encode({kit:K,canvas:cv,w:cv.width,fps:30,dur:dur,draw:t=>{fn(t);render()},onProgress:prog});
    toast('Your video is ready');return b;
  }catch(e){console.warn('Fast saving failed, recording instead',e);return null}
  finally{T.busy=false;EXP=false;if(T.end)T.end();draw()}}
async function recordVideo(dur,fn){
  const fb=await fastVideo(dur,fn);if(fb)return fb;
  if(!window.MediaRecorder||!cv.captureStream){toast('This browser cannot record video. Open Umacut in Safari or Chrome.');return null}
  T.busy=true;EXP=true;toast('Recording. Keep this screen open.');
  const mt=bestType(),st=cv.captureStream(30),r=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:undefined),parts=[];
  r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};r.start(500);
  await runAnim(dur,t=>{fn(t);render()});
  await new Promise(res=>{r.onstop=res;r.stop()});st.getTracks().forEach(t=>t.stop());
  T.busy=false;EXP=false;if(T.end)T.end();draw();
  return new Blob(parts,{type:r.mimeType||mt||'video/mp4'})}
function showVideo(blob){
  const url=URL.createObjectURL(blob),ext=blob.type.indexOf('mp4')>-1?'mp4':'webm';
  $('note').innerHTML='<video src="'+url+'" controls playsinline muted loop autoplay></video><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" id="sva" type="button">Add to editor</button><button class="btn pri" id="svv" type="button">Save video</button></div>';
  $('sva').onclick=()=>toEditor(blob,'umacut-'+T.id,false);
  $('svv').onclick=async()=>{const r=await deliver(blob,'umacut-'+T.id+'-'+Date.now()+'.'+ext);toast(r==='photos'||r==='shared'?'Video saved':MSG[r]||'Done.')};
  $('note').scrollIntoView({behavior:'smooth',block:'center'})}

/* shared drag for text templates */
const DRAG={
  down(x,y){this.o=[this.s.px*W-x,this.s.py*H-y];this.dg=true},
  move(x,y){if(!this.dg)return;this.s.px=snap(clamp((x+this.o[0])/W,0,1));this.s.py=snap(clamp((y+this.o[1])/H,0,1))},
  up(){this.dg=false},
  act(a){if(a==='centre'){this.s.px=.5;this.s.py=.5;draw()}}
};
/* shared remove-plain-background (returns a cut-out canvas or null) */
/* Background remover that runs fully on the phone: learns the background colours from the edges,
   the subject colours from the middle, refines the split a few times, fills holes and feathers the edge. */
function autoCut(src,strength){const S=360,sc=Math.min(1,S/Math.max(src.width,src.height)),w=Math.max(8,Math.round(src.width*sc)),h=Math.max(8,Math.round(src.height*sc));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);const d=x.getImageData(0,0,w,h).data,N=w*h;
 const bin=new Uint16Array(N);for(let i=0;i<N;i++)bin[i]=((d[i*4]>>4)<<8)|((d[i*4+1]>>4)<<4)|(d[i*4+2]>>4);
 const band=Math.max(2,Math.round(Math.min(w,h)*.04));let fgH=new Float32Array(4096),bgH=new Float32Array(4096),mask=new Uint8Array(N);
 const blurH=H0=>{const o=new Float32Array(4096);for(let r=0;r<16;r++)for(let g2=0;g2<16;g2++)for(let b=0;b<16;b++){let s2=0;for(let dr=-1;dr<=1;dr++)for(let dg=-1;dg<=1;dg++)for(let db=-1;db<=1;db++){const R2=r+dr,G=g2+dg,B=b+db;if(R2<0||G<0||B<0||R2>15||G>15||B>15)continue;s2+=H0[(R2<<8)|(G<<4)|B]*(dr||dg||db?.35:1)}o[(r<<8)|(g2<<4)|b]=s2}return o};
 for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,edge=x2<band||y<band||x2>=w-band||y>=h-band;const dx=(x2/w-.5)/.5,dy=(y/h-.52)/.55;if(edge)bgH[bin[i]]++;else if(dx*dx+dy*dy<.45)fgH[bin[i]]++}
 const k=(strength||50)/50;let score=new Float32Array(N);
 for(let it=0;it<5;it++){const F=blurH(fgH),B=blurH(bgH);let nf=0,nb=0;for(let i=0;i<4096;i++){nf+=F[i];nb+=B[i]}
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,dx=(x2/w-.5)/.5,dy=(y/h-.52)/.6,r=Math.sqrt(dx*dx+dy*dy);
   score[i]=Math.log((F[bin[i]]+.5)/nf)-Math.log((B[bin[i]]+.5)/nb)*k+1.1*(1-1.6*r)}
  for(let p=0;p<2;p++){const t=new Float32Array(N);for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){let s2=0,n=0;for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x2-1);xx<=Math.min(w-1,x2+1);xx++){s2+=score[yy*w+xx];n++}t[y*w+x2]=s2/n}score=t}
  fgH=new Float32Array(4096);bgH=new Float32Array(4096);for(let i=0;i<N;i++){mask[i]=score[i]>0?1:0;(mask[i]?fgH:bgH)[bin[i]]++}
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++)if(x2<band||y<band||x2>=w-band||y>=h-band)bgH[bin[y*w+x2]]+=2}
 /* background = what is connected to the edges; everything enclosed by the subject stays */
 const seen=new Uint8Array(N),st=[];for(let x2=0;x2<w;x2++){st.push(x2,(h-1)*w+x2)}for(let y=0;y<h;y++){st.push(y*w,y*w+w-1)}
 while(st.length){const i=st.pop();if(seen[i]||mask[i])continue;seen[i]=1;const x2=i%w,y=(i/w)|0;if(x2>0)st.push(i-1);if(x2<w-1)st.push(i+1);if(y>0)st.push(i-w);if(y<h-1)st.push(i+w)}
 for(let i=0;i<N;i++)mask[i]=seen[i]?0:1;
 /* keep the main subject (and anything at least a tenth of its size) */
 const lab=new Int32Array(N),sizes=[0];let L=0;for(let i=0;i<N;i++){if(!mask[i]||lab[i])continue;L++;let n=0;const q=[i];lab[i]=L;while(q.length){const j=q.pop();n++;const x2=j%w,y=(j/w)|0;[[x2>0,j-1],[x2<w-1,j+1],[y>0,j-w],[y<h-1,j+w]].forEach(([ok,m])=>{if(ok&&mask[m]&&!lab[m]){lab[m]=L;q.push(m)}})}sizes.push(n)}
 const big=Math.max(...sizes);let total=0;for(let i=0;i<N;i++){if(mask[i]&&sizes[lab[i]]<big*.1)mask[i]=0;total+=mask[i]}if(total<N*.02||total>N*.97)return null;
 const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d'),md=mx.createImageData(w,h);for(let i=0;i<N;i++){md.data[i*4+3]=mask[i]*255}mx.putImageData(md,0,0);
 const out=document.createElement('canvas');out.width=src.width;out.height=src.height;const o=out.getContext('2d');o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';
 try{o.filter='blur('+Math.max(.6,src.width/w*.6)+'px)'}catch(e){}o.drawImage(m,0,0,out.width,out.height);o.filter='none';o.globalCompositeOperation='source-in';o.drawImage(src,0,0);return out}
function plainCut(b,tolPct){
  const w=b.width,h=b.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(b,0,0);
  const id=x.getImageData(0,0,w,h),d=id.data,cs=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].map(p=>{const i=(p[1]*w+p[0])*4;return [d[i],d[i+1],d[i+2]]});
  let spread=0;cs.forEach(a=>cs.forEach(c2=>{spread=Math.max(spread,Math.hypot(a[0]-c2[0],a[1]-c2[1],a[2]-c2[2]))}));
  if(spread>110)return null;
  const r=cs.reduce((q,a)=>q+a[0],0)/4,gg=cs.reduce((q,a)=>q+a[1],0)/4,bl=cs.reduce((q,a)=>q+a[2],0)/4,tol=tolPct*4.4,t2=tol*tol;
  const near=i=>{const j=i*4,dr=d[j]-r,dg=d[j+1]-gg,db=d[j+2]-bl;return dr*dr+dg*dg+db*db<=t2};
  const seen=new Uint8Array(w*h),st=new Int32Array(w*h);let sp=0;
  const push=i=>{if(!seen[i]&&near(i)){seen[i]=1;st[sp++]=i}};
  for(let i=0;i<w;i++){push(i);push((h-1)*w+i)}for(let j=0;j<h;j++){push(j*w);push(j*w+w-1)}
  while(sp){const i=st[--sp];d[i*4+3]=0;const px=i%w,py=(i/w)|0;if(px>0)push(i-1);if(px<w-1)push(i+1);if(py>0)push(i-w);if(py<h-1)push(i+w)}
  for(let i=0;i<w*h;i++){if(!seen[i]){const px=i%w,py=(i/w)|0;if((px>0&&seen[i-1])||(px<w-1&&seen[i+1])||(py>0&&seen[i-w])||(py<h-1&&seen[i+w]))d[i*4+3]=140}}
  x.putImageData(id,0,0);return c}

/* ================= 1. HEADLINE ================= */
TPL.headline=Object.assign({name:'Viral Maker',fmt:'1080x1350',im:{},
s:{text:'SACKED',font:'Anton',color:'#111111',size:24,bold:0,dark:20,fade:35,caps:true,box:'none',px:.5,py:.5},
ui(){const s=this.s;return sec('Your headline',TX('text','Headline text',s.text,2)+FB('photo','Add your photo'))
 +sec('Style',PL('font','Font',{Anton:'Anton',Impact:'Impact',Bricolage:'Modern',Serif:'Serif',Marker:'Marker'},s.font)+C('color','Colour',s.color)+R('size','Size',6,60,s.size)+R('bold','Boldness',0,20,s.bold)+PL('box','Label behind the text',{none:'None',black:'Black',red:'Red',white:'White'},s.box)+TG('caps','ALL CAPS',s.caps))
 +sec('Photo',R('dark','Darken the photo',0,80,s.dark)+R('fade','Dark fade at the bottom',0,100,s.fade))
 +AB('centre','Centre the text')+hint('Drag the text on the picture to move it.')},
draw(){const s=this.s,im=this.im.photo;
 if(im)cover(im,0,0,W,H);else{const bgG=g.createLinearGradient(0,0,W*.4,H);bgG.addColorStop(0,'#f8f7f3');bgG.addColorStop(1,'#e6e3db');g.fillStyle=bgG;g.fillRect(0,0,W,H);if(!EXP){g.fillStyle='rgba(0,0,0,.28)';g.font=fnt(W*.045,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('Add photo',W/2,H*.12)}}
 if(im&&s.dark){g.fillStyle='rgba(0,0,0,'+s.dark/100+')';g.fillRect(0,0,W,H)}
 if(im&&s.fade){const gr=g.createLinearGradient(0,H*.5,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,'+(s.fade/100*.95)+')');g.fillStyle=gr;g.fillRect(0,H*.5,W,H*.5)}
 const t=s.caps?s.text.toUpperCase():s.text,fs=W*s.size/100;g.font=fnt(fs,s.font);g.textAlign='center';g.textBaseline='middle';
 const lines=wrap(t,W*.92),lh=fs*1.08,cx=s.px*W,cy=s.py*H,top=cy-(lines.length-1)*lh/2;let mw=0;lines.forEach(l=>{mw=Math.max(mw,g.measureText(l).width)});
 blk('text','Headline',cx-mw/2-fs*.3,top-lh/2-fs*.1,mw+fs*.6,lines.length*lh+fs*.2,()=>{if(s.box!=='none'){const pad=fs*.18;g.fillStyle={black:'rgba(0,0,0,.82)',red:'#d4281c',white:'#ffffff'}[s.box];rr(cx-mw/2-pad*1.5,cy-lines.length*lh/2-pad*.4,mw+pad*3,lines.length*lh+pad*.8,fs*.12);g.fill()}
 g.lineJoin='round';const col=s.box==='white'?'#111111':(im&&s.color==='#111111'?'#ffffff':s.color);
 lines.forEach((l,i)=>{const y=top+i*lh;if(s.bold>0){g.lineWidth=s.bold*W/1080*2;g.strokeStyle=col;g.strokeText(l,cx,y)}g.fillStyle=col;g.fillText(l,cx,y)})})}
},DRAG);

/* ================= 2. RIDDLE ================= */
TPL.riddle=Object.assign({name:'Riddle Challenge',fmt:'1080x1350',im:{},
s:{title:'Riddle',body:"I'm between\n4 and 6. I am\nnot 5.\nWhat am I?",bg:'paper',font:'Marker',color:'#1e1e1e',size:8,tilt:0,under:true,align:'left',px:.5,py:.45},
ui(){const s=this.s;return sec('Your riddle',TX('title','Title (leave empty for none)',s.title)+TX('body','Riddle text',s.body,5))
 +sec('Style',PL('bg','Background',{paper:'Paper',notebook:'Notebook',chalk:'Chalkboard',photo:'My photo'},s.bg)+FB('photo','Add a photo (used by "My photo")')+PL('font','Handwriting',{Marker:'Marker',Hand:'Pen',Neat:'Neat',Bricolage:'Bold'},s.font)+C('color','Ink colour',s.color)+R('size','Text size',4,14,s.size,.5)+R('tilt','Tilt',-12,12,s.tilt)+PL('align','Align',{left:'Left',center:'Centre'},s.align)+TG('under','Underline the title',s.under))
 +AB('centre','Centre the text')+hint('Drag the text on the picture to move it.')},
change(k,v){if(k==='bg'){const dk=v==='chalk'||v==='photo',s=this.s;if(dk&&s.color==='#1e1e1e')s.color='#f5f5f0';else if(!dk&&s.color==='#f5f5f0')s.color='#1e1e1e';refresh()}},
draw(){const s=this.s,im=this.im.photo,u=W/1080;
 if(s.bg==='photo'&&im){cover(im,0,0,W,H);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,W,H)}
 else if(s.bg==='chalk'){g.fillStyle='#2b3d36';g.fillRect(0,0,W,H);const r=g.createRadialGradient(W*.4,H*.35,W*.05,W/2,H/2,Math.max(W,H)*.75);r.addColorStop(0,'rgba(255,255,255,.10)');r.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=r;g.fillRect(0,0,W,H);grain(.07)}
 else{g.fillStyle='#f3f0e9';g.fillRect(0,0,W,H);
  if(s.bg==='notebook'){const lh=u*84;g.strokeStyle='rgba(90,140,200,.55)';g.lineWidth=u*3;for(let y=lh*1.6;y<H;y+=lh){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.strokeStyle='rgba(220,80,80,.7)';g.beginPath();g.moveTo(W*.13,0);g.lineTo(W*.13,H);g.stroke()}
  const r=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.8);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(90,70,40,.22)');g.fillStyle=r;g.fillRect(0,0,W,H);grain(.05)}
 const fs=W*s.size/100,tf=fs*1.18,lh=fs*1.22;g.font=fnt(fs,s.font);const body=wrap(s.body,W*.8);let bw=0;body.forEach(l=>{bw=Math.max(bw,g.measureText(l).width)});
 g.font=fnt(tf,s.font);const hasT=s.title.trim().length>0,tw=hasT?g.measureText(s.title).width:0;bw=Math.max(bw,tw);
 const th=hasT?tf*1.45:0,bh=th+body.length*lh;
 blk('riddle','Riddle text',s.px*W-bw/2,s.py*H-bh/2,bw,bh,()=>{g.save();g.translate(s.px*W,s.py*H);g.rotate(s.tilt*Math.PI/180);g.fillStyle=s.color;g.strokeStyle=s.color;g.textBaseline='middle';
 const left=s.align==='left',ax=left?-bw/2:0;g.textAlign=left?'left':'center';let y=-bh/2;
 if(hasT){g.font=fnt(tf,s.font);g.fillText(s.title,ax,y+tf*.55);
  if(s.under){const x0=left?ax:-tw/2,x1=x0+tw,uy=y+tf*1.12;g.lineWidth=Math.max(3,fs*.07);g.lineCap='round';g.beginPath();g.moveTo(x0,uy);g.quadraticCurveTo((x0+x1)/2,uy+fs*.18,x1,uy-fs*.03);g.stroke()}
  y+=th}
 g.font=fnt(fs,s.font);body.forEach((l,i)=>{g.fillText(l,ax,y+i*lh+lh/2)});g.restore()})}
},DRAG);

/* ================= 3. BILLBOARD ================= */
TPL.billboard={name:'Billboard Mockup',fmt:'1080x1350',im:{},
s:{scene:'sky',top:'Big ideas deserve',bottom:'a bigger screen.',url:'umacut.online',board:'#ffffff',ink:'#1a1a1a',frame:'#2b2b2b',w:86,y:42,tsize:7.4,pic:false},
ui(){const s=this.s;return sec('Your billboard',TX('top','Top text',s.top,2)+TX('bottom','Bottom text',s.bottom,2)+TX('url','Small web address (optional)',s.url)+TG('pic','Picture on the board',s.pic)+FB('pic','Add the picture for the board'))
 +sec('Scene',PL('scene','Background',{sky:'Sky and hills',photo:'My photo'},s.scene)+FB('scene','Add a background photo'))
 +sec('Style',R('tsize','Text size',3,12,s.tsize,.2)+R('w','Board width',50,96,s.w)+R('y','Board height on screen',25,70,s.y)+C('board','Board colour',s.board)+C('ink','Text colour',s.ink)+C('frame','Frame colour',s.frame))},
draw(){const s=this.s,u=W/1080,im=this.im;
 if(s.scene==='photo'&&im.scene)cover(im.scene,0,0,W,H);
 else{const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#6fb4ea');sk.addColorStop(.6,'#cfe8f8');sk.addColorStop(1,'#e8f3fa');g.fillStyle=sk;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.85)';[[.2,.1,.12],[.75,.07,.1],[.5,.18,.08]].forEach(c=>{for(let i=0;i<4;i++){g.beginPath();g.ellipse(W*(c[0]+i*.035-.05),H*(c[1]+(i%2?.006:-.004)),W*c[2]*.55,W*c[2]*.28,0,0,7);g.fill()}});
  const hill=(base,amp,col,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,H*base-Math.sin(x/W*Math.PI*2+ph)*H*amp);g.lineTo(W,H);g.closePath();g.fill()};
  hill(.78,.03,'#9cc08a',0);hill(.86,.025,'#74a361',2);hill(.94,.015,'#4f8040',4)}
 const bw=W*s.w/100,bh=bw*.6,cx=W/2,by=H*s.y/100-bh/2,bx=cx-bw/2,pw=bw*.035;
 blk('board','Billboard',bx-bw*.02,by-bw*.07,bw*1.04,bh+bw*.09,()=>{g.fillStyle='#3a3836';[.22,.78].forEach(f=>{g.fillRect(bx+bw*f-pw/2,by+bh,pw,H-(by+bh))});
 g.fillStyle='#2b2a28';g.fillRect(bx+bw*.15,by+bh,bw*.7,pw*.7);
 g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*30;g.shadowOffsetY=u*10;g.fillStyle=s.frame;rr(bx-bw*.02,by-bw*.02,bw*1.04,bh+bw*.04,bw*.012);g.fill();g.restore();
 g.fillStyle=s.board;g.fillRect(bx,by,bw,bh);
 g.fillStyle=s.frame;[.2,.5,.8].forEach(f=>{g.fillRect(bx+bw*f-u*4,by-bw*.06,u*8,bw*.045);g.fillRect(bx+bw*f-bw*.03,by-bw*.07,bw*.06,u*12)});
 const pad=bw*.05,iw2=bw-pad*2,fs=bw*s.tsize/100,lh=fs*1.18;let y=by+pad;
 g.textAlign='center';g.textBaseline='top';g.fillStyle=s.ink;g.font=fnt(fs,'Bricolage');
 const tl=s.top.trim()?wrap(s.top,iw2):[],bl=s.bottom.trim()?wrap(s.bottom,iw2):[];
 tl.forEach((l,i)=>{g.fillText(l,cx,y+i*lh)});y+=tl.length*lh+(tl.length?pad*.5:0);
 const reserve=bl.length*lh+(s.url.trim()?fs*.5+pad*.3:0)+pad*.5+(bl.length?pad*.4:0);
 if(s.pic){const ph=Math.max(bh*.18,by+bh-pad-reserve-y);
  if(im.pic){g.save();rr(bx+pad,y,iw2,ph,bw*.012);g.clip();cover(im.pic,bx+pad,y,iw2,ph);g.restore()}
  else if(!EXP){g.fillStyle='rgba(0,0,0,.07)';rr(bx+pad,y,iw2,ph,bw*.012);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.font=fnt(fs*.6,'Sans');g.fillText('Add a picture',cx,y+ph/2-fs*.3);g.font=fnt(fs,'Bricolage');g.fillStyle=s.ink}
  y+=ph+pad*.5}
 bl.forEach((l,i)=>{g.fillText(l,cx,y+i*lh)});
 if(s.url.trim()){g.font=fnt(fs*.5,'Sans');g.fillStyle=s.ink;g.globalAlpha=.65;g.textBaseline='bottom';g.fillText(s.url,cx,by+bh-pad*.35);g.globalAlpha=1}})}
};

/* ================= 4. FAKE CHAT ================= */
const chk=(x,y,u,col)=>{g.strokeStyle=col;g.lineWidth=u*4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+u*8,y+u*8);g.lineTo(x+u*22,y-u*8);g.moveTo(x+u*12,y+u*4);g.lineTo(x+u*14,y+u*8);g.lineTo(x+u*28,y-u*8);g.stroke()};
TPL.chat={name:'Fake Chat Story',fmt:'1080x1920',im:{},openN:2,
s:{app:'imessage',dark:false,name:'Umacut',status:'online',time:'21:02',stime:'9:41',msgs:"Hey! Are you coming tonight?\n> Not today\n> I have work\nPerfect, see you there",ticks:true,shown:null,typing:false},
ui(){const s=this.s;return sec('Chat app',PL('app','Choose the app',{imessage:'iMessage',whatsapp:'WhatsApp',instagram:'Instagram'},s.app)+TG('dark','Dark mode',s.dark))
 +sec('Conversation',TX('name','Their name',s.name)+TX('status','Status line (online, last seen…)',s.status)+FB('avatar','Add their photo (optional)')+'<div class="ctl"><span>Messages</span>'+LE('msgs',{cols:[{t:'tog',on:'Me',off:'Them'},{ph:'Type a message',w:1}],blank:[false,''],add:'+ Add a message',start:()=>lines(s.msgs).map(l=>{l=l.trim();return l[0]==='>'?[true,l.slice(1).trim()]:[false,l]}),fmt:r=>r[1].trim()?((r[0]?'> ':'')+r[1].trim()):''})+'</div>'+hint('Tap Them / Me on a row to switch who sent it.'))
 
 +sec('Details',TG('ticks','Show read ticks',s.ticks)+TX('time','First message time',s.time)+TX('stime','Phone clock',s.stime))
 +sec('Animation',hint('Messages appear one by one, with a typing bubble before each reply.')+'<div class="row2">'+AB('play','▶ Play')+AB('video','Save video','pri')+'</div>')
 +hint('This makes a made-up conversation. Please keep it fictional.')},
msgs(){const s=this.s;let p=String(s.time).split(':').map(Number),h=p[0],m=p[1];if(isNaN(h)||isNaN(m)){h=21;m=2}
 const z=n=>String(n).padStart(2,'0'),out=[];
 s.msgs.split('\n').forEach(l=>{l=l.trim();if(!l)return;const me=l[0]==='>';out.push({me:me,text:me?l.slice(1).trim():l,time:z(h%24)+':'+z(m)});m+=out.length%3===0?2:1;if(m>=60){m-=60;h++}});return out},
plan(){const all=this.msgs();let t=.5;const ev=[];all.forEach(m=>{if(!m.me){ev.push({a:t,b:t+1});t+=1}else{t+=.6;ev.push({a:t,b:t})}t+=.5});return {ev:ev,total:t+1.3}},
step(t){let n=0,ty=false;this.pl.ev.forEach(e=>{if(t>=e.b)n++;else if(t>=e.a&&e.b>e.a)ty=true});this.s.shown=n;this.s.typing=ty},
end(){this.s.shown=null;this.s.typing=false},
async act(a){
 if(this.busy)return;if(!this.msgs().length){toast('Type a few messages first');return}
 this.pl=this.plan();
 if(a==='play'){this.busy=true;await runAnim(this.pl.total,t=>{this.step(t);render()});this.busy=false;this.end();draw()}
 else if(a==='video'){const b=await recordVideo(this.pl.total,t=>this.step(t));if(b)showVideo(window.fixRec?await fixRec(b):b)}},
draw(){
 const s=this.s,u=W/1080,d=s.dark,A=s.app,all=this.msgs(),k=s.shown==null?all.length:clamp(s.shown,0,all.length),list=all.slice(0,k);
 const K={
  imessage:{bg:d?'#000000':'#ffffff',hd:d?'#1c1c1e':'#f7f7f7',me:'#0a84ff',meT:'#ffffff',th:d?'#26262a':'#e9e9eb',thT:d?'#ffffff':'#000000',tx:d?'#ffffff':'#000000',sub:'#8e8e93',ln:d?'#2c2c2e':'#d9d9dc'},
  whatsapp:{bg:d?'#0b141a':'#efe7dc',hd:d?'#1f2c34':'#f7f7f7',me:d?'#005c4b':'#d9fdd3',meT:d?'#e9edef':'#111111',th:d?'#202c33':'#ffffff',thT:d?'#e9edef':'#111111',tx:d?'#e9edef':'#111111',sub:d?'#8696a0':'#667781',ln:d?'#2a3942':'#e0e0e0'},
  instagram:{bg:d?'#000000':'#ffffff',hd:d?'#000000':'#ffffff',me:'#6a4cf5',meT:'#ffffff',th:d?'#262626':'#efefef',thT:d?'#ffffff':'#111111',tx:d?'#ffffff':'#111111',sub:'#8e8e8e',ln:d?'#262626':'#e8e8e8'}}[A];
 g.fillStyle=K.bg;g.fillRect(0,0,W,H);
 const sb=u*92,hh=u*(A==='imessage'?190:170),hy=sb+hh/2,topY=sb+hh;
 g.fillStyle=K.hd;g.fillRect(0,0,W,topY);g.fillStyle=K.ln;g.fillRect(0,topY,W,u*2);
 g.fillStyle=K.tx;g.font=fnt(u*40,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(s.stime,u*70,sb/2+u*6);
 const b0=sb/2+u*20;for(let i=0;i<4;i++){const h=(i+1)*u*7;g.fillRect(W-u*300+i*u*17,b0-h,u*11,h)}
 g.strokeStyle=K.tx;g.lineWidth=u*3;rr(W-u*190,sb/2-u*8,u*74,u*34,u*9);g.stroke();g.fillRect(W-u*184,sb/2-u*2,u*56,u*22);g.fillRect(W-u*113,sb/2+u*3,u*6,u*12);
 const back=(x,col)=>{g.strokeStyle=col;g.lineWidth=u*7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x+u*16,hy-u*26);g.lineTo(x,hy);g.lineTo(x+u*16,hy+u*26);g.stroke()};
 const av=(x,y,r)=>{g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(this.im.avatar)cover(this.im.avatar,x-r,y-r,r*2,r*2);else{g.fillStyle='#9aa0a6';g.fillRect(x-r,y-r,r*2,r*2);g.fillStyle='#ffffff';g.font=fnt(r*1.1,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText((s.name.trim()[0]||'?').toUpperCase(),x,y+r*.05)}g.restore()};
 if(A==='imessage'){back(u*36,'#0a84ff');av(W/2,hy-u*30,u*54);g.fillStyle=K.tx;g.font=fnt(u*30,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText(s.name+' ›',W/2,hy+u*56)}
 else{back(u*36,K.tx);av(u*150,hy,u*50);g.textAlign='left';g.textBaseline='middle';g.fillStyle=K.tx;g.font=fnt(u*40,'Sans',true);g.fillText(s.name,u*222,hy-u*18);g.fillStyle=K.sub;g.font=fnt(u*29,'Sans');g.fillText(s.status,u*222,hy+u*26);
  if(A==='whatsapp'){g.fillStyle=K.tx;[-1,0,1].forEach(i=>{g.beginPath();g.arc(W-u*56,hy+i*u*16,u*4.5,0,7);g.fill()})}}
 const inH=u*170,top=topY+u*20,mx=u*30,fs=u*44,lh=fs*1.3,padX=u*32,padY=u*22,maxBW=W*.72,items=[];
 const first=all.length?all[0].time:s.time;
 items.push({t:'date',h:u*84,txt:A==='imessage'?'Today '+first:A==='whatsapp'?'TODAY':first});
 list.forEach((m,i)=>{
  g.font=fnt(fs,'Sans');const lines=wrap(m.text,maxBW-padX*2);let tw=0;lines.forEach(l=>{tw=Math.max(tw,g.measureText(l).width)});let extra=0,timeW=0;
  if(A==='whatsapp'){g.font=fnt(u*26,'Sans');timeW=g.measureText(m.time).width+(m.me?u*40:0);g.font=fnt(fs,'Sans');const lw=g.measureText(lines[lines.length-1]).width;
   if(lw+u*20+timeW<=maxBW-padX*2)tw=Math.max(tw,lw+u*20+timeW);else{extra=u*32;tw=Math.max(tw,timeW)}}
  const prev=list[i-1],gap=prev&&prev.me===m.me?u*8:u*24,bh=lines.length*lh+padY*2+extra;
  items.push({t:'bub',m:m,lines:lines,extra:extra,bw:tw+padX*2,bh:bh,gap:gap,h:bh+gap})});
 const lastMe=list.length&&list[list.length-1].me;
 if(lastMe&&s.ticks&&A==='imessage')items.push({t:'meta',h:u*56,txt:'Delivered'});
 if(lastMe&&s.ticks&&A==='instagram')items.push({t:'meta',h:u*56,txt:'Seen'});
 if(s.typing)items.push({t:'typing',h:u*120});
 let total=0;items.forEach(it=>{total+=it.h});
 let y=top+Math.min(0,(H-inH-u*10)-(top+total));
 g.save();g.beginPath();g.rect(0,topY+u*2,W,H-inH-topY-u*2);g.clip();
 items.forEach(it=>{
  if(it.t==='date'){g.textAlign='center';g.textBaseline='middle';g.font=fnt(u*28,'Sans');
   if(A==='whatsapp'){const w=g.measureText(it.txt).width+u*44;g.fillStyle=d?'#182229':'#ffffff';rr(W/2-w/2,y+u*14,w,u*52,u*14);g.fill()}
   g.fillStyle=K.sub;g.fillText(it.txt,W/2,y+u*42)}
  else if(it.t==='meta'){g.font=fnt(u*26,'Sans');g.fillStyle=K.sub;g.textAlign='right';g.textBaseline='middle';g.fillText(it.txt,W-mx-u*6,y+u*24)}
  else if(it.t==='typing'){const bw=u*150,bh=u*86,by=y+u*22;g.fillStyle=K.th;rr(mx,by,bw,bh,bh/2);g.fill();
   for(let i=0;i<3;i++){g.globalAlpha=.35+.65*Math.abs(Math.sin(performance.now()*.004-i*.6));g.fillStyle=K.sub;g.beginPath();g.arc(mx+u*42+i*u*33,by+bh/2,u*9,0,7);g.fill()}g.globalAlpha=1}
  else{const m=it.m,bw=it.bw,bh=it.bh,bx=m.me?W-mx-bw:mx,by=y+it.gap;
   if(A==='instagram'&&m.me){const gr=g.createLinearGradient(bx,by,bx+bw,by+bh);gr.addColorStop(0,'#8a4cf0');gr.addColorStop(1,'#4a6cf5');g.fillStyle=gr}else g.fillStyle=m.me?K.me:K.th;
   rr(bx,by,bw,bh,A==='whatsapp'?u*24:Math.min(u*46,bh/2));g.fill();
   g.fillStyle=m.me?K.meT:K.thT;g.font=fnt(fs,'Sans');g.textAlign='left';g.textBaseline='middle';
   it.lines.forEach((l,i)=>{g.fillText(l,bx+padX,by+padY+i*lh+lh/2)});
   if(A==='whatsapp'){const rx=bx+bw-padX*.55-(m.me?u*40:0),ty=it.extra?by+bh-u*28:by+bh-padY-lh/2+u*8;g.font=fnt(u*26,'Sans');g.fillStyle=K.sub;g.textAlign='right';g.textBaseline='middle';g.fillText(m.time,rx,ty);if(m.me&&s.ticks)chk(bx+bw-padX*.55-u*34,ty,u,'#53bdeb')}}
  y+=it.h});
 g.restore();
 g.fillStyle=K.hd;g.fillRect(0,H-inH,W,inH);g.fillStyle=K.ln;g.fillRect(0,H-inH,W,u*2);
 const iy=H-inH+u*24,ihh=u*76;g.textAlign='left';g.textBaseline='middle';g.font=fnt(u*34,'Sans');
 if(A==='whatsapp'){g.fillStyle=d?'#2a3942':'#ffffff';rr(u*30,iy,W-u*160,ihh,ihh/2);g.fill();g.fillStyle=K.sub;g.fillText('Message',u*80,iy+ihh/2);g.fillStyle='#00a884';g.beginPath();g.arc(W-u*68,iy+ihh/2,ihh/2,0,7);g.fill()}
 else{g.fillStyle=K.sub;g.beginPath();g.arc(u*66,iy+ihh/2,u*30,0,7);g.fill();g.fillStyle=K.hd;g.fillRect(u*64,iy+ihh/2-u*14,u*4,u*28);g.fillRect(u*52,iy+ihh/2-u*2,u*28,u*4);
  g.strokeStyle=K.ln;g.lineWidth=u*3;rr(u*120,iy,W-u*150,ihh,ihh/2);g.stroke();g.fillStyle=K.sub;g.fillText(A==='imessage'?'iMessage':'Message...',u*160,iy+ihh/2)}
 g.fillStyle=d?'#ffffff':'#111111';rr(W/2-u*150,H-u*26,u*300,u*10,u*5);g.fill()}
};

/* ================= 5. STICKER MEME ================= */
TPL.sticker={name:'Sticker Meme',fmt:'1080x1350',im:{},maxImg:1400,cut:null,cache:null,
s:{text:'I DID THAT!',font:'Anton',tcolor:'#111111',tsize:12,label:true,behind:true,bg:'red',bgc:'#c4161c',out:16,scale:80,sx:.5,sy:.62,tx:.5,ty:.2,tol:50,brush:'off',bsize:40},
ui(){const s=this.s;return sec('Remove background',FB('photo','Add your photo')+AB('ai','✨ Remove background','go')+'<div class="row2">'+AB('plain','Plain colour only')+AB('undo','Undo')+'</div>'+R('tol','Strength',5,95,s.tol)+PL('brush','Touch-up brush',{off:'Off',erase:'Erase',keep:'Restore'},s.brush||'off')+R('bsize','Brush size',10,120,s.bsize||40)+AB('savepng','Save cut-out as PNG'))
 +sec('Text',TX('text','Sticker text',s.text,2)+PL('font','Font',{Anton:'Anton',Impact:'Impact',Bricolage:'Modern',Marker:'Marker'},s.font)+C('tcolor','Text colour',s.tcolor)+R('tsize','Text size',5,24,s.tsize,.5)+TG('label','White label behind the text',s.label)+TG('behind','Text behind the person',s.behind))
 +sec('Sticker look',R('out','White outline',0,40,s.out)+R('scale','Person size',30,140,s.scale)+PL('bg','Background',{red:'Red paper',colour:'Colour',none:'Transparent'},s.bg)+C('bgc','Background colour',s.bgc))
 +hint('Drag the person or the text on the picture to move them. Choose Transparent and save to get a sticker you can use as an overlay in Edit.')},
transparent(){return this.s.bg==='none'},
onImg(k){if(k==='photo'){this.cut=null;this.cache=null}},
sticker(s0){const sub=this.cut||this.im.photo,s=this.s,r=Math.round(s.out*(W/1080)/s0),key=sub.width+'x'+sub.height+'|'+r;
 if(this.cache&&this.cache.key===key&&this.cache.sub===sub)return this.cache;
 const pad=r+2,c=document.createElement('canvas');c.width=sub.width+pad*2;c.height=sub.height+pad*2;const x=c.getContext('2d');
 if(r>0){const sil=document.createElement('canvas');sil.width=sub.width;sil.height=sub.height;const q=sil.getContext('2d');q.drawImage(sub,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#ffffff';q.fillRect(0,0,sil.width,sil.height);
  [r*.5,r].forEach(rad=>{const n=Math.max(16,Math.round(rad/2));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;x.drawImage(sil,pad+Math.cos(a)*rad,pad+Math.sin(a)*rad)}})}
 x.drawImage(sub,pad,pad);return this.cache={key:key,sub:sub,c:c,pad:pad}},
draw(){const s=this.s,u=W/1080;
 if(s.bg==='red'){g.fillStyle=s.bgc;g.fillRect(0,0,W,H);const r=g.createRadialGradient(W/2,H/2,W*.2,W/2,H/2,Math.max(W,H)*.75);r.addColorStop(0,'rgba(255,255,255,.08)');r.addColorStop(1,'rgba(0,0,0,.32)');g.fillStyle=r;g.fillRect(0,0,W,H);grain(.09)}
 else if(s.bg==='colour'){g.fillStyle=s.bgc;g.fillRect(0,0,W,H)}
 const label=()=>{if(!s.text.trim())return;const fs=W*s.tsize/100;g.font=fnt(fs,s.font);const lines=wrap(s.text.toUpperCase(),W*.86),lh=fs*1.05;let mw=0;lines.forEach(l=>{mw=Math.max(mw,g.measureText(l).width)});
  const cx=s.tx*W,cy=s.ty*H,pad=fs*.28,bw=mw+pad*2,bh=lines.length*lh+pad*.9;this.tb=[cx-bw/2,cy-bh/2,bw,bh];blk('label','Caption',cx-bw/2,cy-bh/2,bw,bh,()=>{g.textAlign='center';g.textBaseline='middle';
  if(s.label){g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*12;g.fillStyle='#ffffff';rr(cx-bw/2-u*10,cy-bh/2-u*10,bw+u*20,bh+u*20,fs*.35);g.fill();g.restore();g.fillStyle=s.tcolor;lines.forEach((l,i)=>{g.fillText(l,cx,cy-(lines.length-1)*lh/2+i*lh)})}
  else{g.lineJoin='round';g.lineWidth=fs*.22;g.strokeStyle='#ffffff';g.fillStyle=s.tcolor;lines.forEach((l,i)=>{const yy=cy-(lines.length-1)*lh/2+i*lh;g.strokeText(l,cx,yy);g.fillText(l,cx,yy)})}})};
 const subj=()=>{const sub=this.cut||this.im.photo;if(!sub)return;const s0=Math.min(W*.92/sub.width,H*.82/sub.height)*s.scale/100,st=this.sticker(s0);st.s0=s0;const dw=st.c.width*s0,dh=st.c.height*s0;
  blk('subj','Cut-out photo',s.sx*W-dw/2,s.sy*H-dh/2,dw,dh,()=>{g.save();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=u*18;g.shadowOffsetY=u*8;g.drawImage(st.c,s.sx*W-dw/2,s.sy*H-dh/2,dw,dh);g.restore()},{text:false})};
 if(s.behind){label();subj()}else{subj();label()}
 if(!this.im.photo&&!EXP){g.fillStyle='rgba(255,255,255,.6)';g.font=fnt(W*.045,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('Add photo',W/2,H*.55)}},
down(x,y){if(this.s.brush&&this.s.brush!=='off'&&this.im.photo){this.dg='b';this.brushAt(x,y);return}const b=this.tb;if(b&&x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]){this.dg='t';this.o=[this.s.tx*W-x,this.s.ty*H-y]}else if(this.im.photo){this.dg='s';this.o=[this.s.sx*W-x,this.s.sy*H-y]}else this.dg=null},
move(x,y){const s=this.s;if(this.dg==='b'){this.brushAt(x,y);return}if(this.dg==='t'){s.tx=snap(clamp((x+this.o[0])/W,0,1));s.ty=clamp((y+this.o[1])/H,0,1)}else if(this.dg==='s'){s.sx=snap(clamp((x+this.o[0])/W,-.2,1.2));s.sy=clamp((y+this.o[1])/H,-.2,1.2)}},
up(){this.dg=null},
act(a){if(a==='ai')return this.removeAI();if(a==='savepng')return this.savePNG();if(a==='plain')return this.removePlain();if(a==='undo'){this.cut=null;this.cache=null;draw()}},
removePlain(){const b=this.im.photo;if(!b){toast('Add a photo first');return}toast('Removing the background...');
 setTimeout(()=>{const c=plainCut(b,this.s.tol);if(!c){toast('The background is not one plain colour. Use ✨ Remove background.');return}
  this.cut=c;this.cache=null;draw();toast('Background removed. Use Undo if it looks wrong.')},30)},
removeAI(){const b=this.im.photo;if(!b){toast('Add a photo first');return}toast('Processing…');
 // AI cutout first (Apple Vision in the iPhone app, MediaPipe for people in the browser: ai-core.js), then the older colour way
 (async()=>{let c=null;try{if(window.UAI){const w=b.naturalWidth||b.width,h=b.naturalHeight||b.height,r=await UAI.cutout(b,{max:Math.max(w,h)});if(r.canvas.width===w&&r.canvas.height===h)c=r.canvas}}catch(e){}
  if(!c){try{c=autoCut(b,this.s.tol)}catch(e){}}if(!c)c=plainCut(b,this.s.tol);if(!c){toast('Could not find the subject. Try the touch-up brush.');return}this.cut=c;this.cache=null;draw();toast('Background removed')})()},
savePNG(){const c=this.cut;if(!c){toast('Remove the background first');return}c.toBlob(async bl=>{if(window.toPhotosBlob&&await toPhotosBlob(bl)){toast('Photo saved');return}if(window.umaDeliver){const r=await umaDeliver(bl,'cutout.png');toast(r==='downloaded'?'Saved as a file':r==='cancelled'?'Not saved':'Photo saved');return}const f=new File([bl],'cutout.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){}}const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='cutout.png';a.click()},'image/png')},
brushAt(x,y){const s=this.s,b=this.im.photo;if(!b)return;if(!this.cut){this.cut=document.createElement('canvas');this.cut.width=b.width;this.cut.height=b.height;this.cut.getContext('2d').drawImage(b,0,0)}
 const st=this.cache;if(!st)return;const s0=st.s0,dw=st.c.width*s0,dh=st.c.height*s0,ox=s.sx*W-dw/2,oy=s.sy*H-dh/2,px=(x-ox)/s0-st.pad,py=(y-oy)/s0-st.pad,sc=this.cut.width/(st.c.width-st.pad*2),r=s.bsize/s0*sc*.5;
 const cx=this.cut.getContext('2d');cx.save();cx.beginPath();cx.arc(px*sc,py*sc,r,0,7);if(s.brush==='erase'){cx.globalCompositeOperation='destination-out';cx.fill()}else{cx.clip();cx.globalCompositeOperation='source-over';cx.drawImage(b,0,0)}cx.restore();this.cache=null;draw()}
};

/* ================= 6. LINEUP & PITCH BOARD ================= */
function formPos(f,top,bot){const L=[1].concat(f.split('-').map(Number)),n=L.length,p=[];L.forEach((c,i)=>{const y=bot+(top-bot)*i/(n-1);for(let j=0;j<c;j++)p.push([(j+1)/(c+1),y])});return p}
TPL.pitch={name:'Lineup Board',fmt:'1080x1350',im:{},maxImg:600,
s:{title:'',sub:'',form:'4-3-3',formB:'4-4-2',two:false,gkTop:false,grass:'stripes',colA:'#d4361f',colB:'#1f5fd4',tsize:5.6,names:true,nstyle:'label',nums:true,shape:'photo',disc:false,ball:false,tool:'move',astyle:'solid',acol:'#ffffff'},
tk:[],steps:[{pos:{},arrows:[]}],cur:0,sel:null,anim:null,tmp:null,dg:null,hadTitle:false,
vis(t){const s=this.s;return t.team==='a'||(t.team==='b'&&s.two)||(t.id==='ball'&&s.ball)},
applyForm(team){const s=this.s,two=s.two,hd=(s.title||s.sub)?.3:.13;let p;if(two){p=formPos(team==='a'?s.form:s.formB,.56,.92);if(team==='b')p=p.map(q=>[1-q[0],1-q[1]]);if(s.gkTop)p=p.map(q=>[q[0],1-q[1]])}else p=s.gkTop?formPos(s.form,.88,hd):formPos(s.form,hd+.01,.9);const st=this.steps[this.cur];this.tk.filter(t=>t.team===team).forEach((t,i)=>{st.pos[t.id]=p[i]})},
pos(id){const A=this.anim;if(A){const a=this.steps[A.a].pos[id]||[.5,.5],b=this.steps[A.b].pos[id]||a;return [a[0]+(b[0]-a[0])*A.k,a[1]+(b[1]-a[1])*A.k]}return this.steps[this.cur].pos[id]||[.5,.5]},
ui(){const s=this.s,t=this.tk.find(x=>x.id===this.sel),n=this.steps.length,FM={'4-3-3':'4-3-3','4-4-2':'4-4-2','4-2-3-1':'4-2-3-1','3-5-2':'3-5-2','5-3-2':'5-3-2','3-4-3':'3-4-3','4-1-4-1':'4-1-4-1'},nm=this.tk.filter(x=>x.team==='a').map(x=>x.name),nt=nm.some(Boolean)?nm.join('\n'):'';
 const sel=t&&t.id!=='ball'?'<label class="ctl"><span>Name</span><input type="text" data-tk="name" value="'+esc(t.name)+'"></label><label class="ctl"><span>Shirt number</span><input type="text" data-tk="num" inputmode="numeric" value="'+esc(t.num)+'"></label>'+FB('tokimg','Add photo or badge for this player')+AB('rmimg','Remove photo'):hint('Tap a player on the pitch to change their name, number and photo.');
 return sec('Title (optional)',TX('title','Big title',s.title)+TX('sub','Smaller line under it',s.sub))
 +sec('Team',PL('form','Your formation',FM,s.form)+TG('gkTop','Goalkeeper at the top',s.gkTop)+C('colA','Your colour',s.colA)+TG('two','Show an opponent team',s.two)+(s.two?PL('formB','Opponent formation',FM,s.formB)+C('colB','Opponent colour',s.colB):'')+TG('ball','Show the ball',s.ball)+'<div class="ctl"><span>Names of your players (goalkeeper first)</span>'+LE('names',{fixed:1,cols:[{ph:'Player name',w:1}],start:()=>nm.map(x=>[x||'']),fmt:r=>r[0].trim(),out:txt=>{if(T.tokEdit)T.tokEdit('names',txt)}})+'</div>')
 +sec('Selected player',sel)
 +sec('Draw',PL('tool','Tool',{move:'Move players',arrow:'Draw arrows'},s.tool)+(s.tool==='arrow'?PL('astyle','Line',{solid:'Solid',dash:'Dashed'},s.astyle)+C('acol','Arrow colour',s.acol)+'<div class="row2">'+AB('undoA','Undo arrow')+AB('clearA','Clear arrows')+'</div>':hint('Choose "Draw arrows", then drag on the pitch to show a pass or a run.')))
 +sec('Moves (animation)','<p class="hint">Step '+(this.cur+1)+' of '+n+'. Tap "Add step", then drag the players to where they go next. Press Play to watch them move.</p><div class="row2">'+AB('prev','‹ Previous')+AB('next','Next ›')+'</div><div class="row2">'+AB('add','+ Add step','pri')+AB('del','Delete step')+'</div><div class="row2">'+AB('play','▶ Play')+AB('video','Save video','pri')+'</div>')
 +sec('Look',PL('shape','Photo style',{photo:'Round photo',badge:'Badge (no crop)'},s.shape)+TG('disc','White disc behind photo or badge',s.disc)+PL('grass','Pitch',{stripes:'Grass',flat:'Teal',dark:'Dark',blue:'Blue'},s.grass)+R('tsize','Player size',3,12,s.tsize,.2)+TG('names','Show names',s.names)+PL('nstyle','Name style',{label:'Black label',plain:'Plain text'},s.nstyle)+TG('nums','Show numbers',s.nums))},
change(k){if(k==='form'||k==='gkTop'){this.applyForm('a');if(this.s.two)this.applyForm('b')}else if(k==='formB')this.applyForm('b');else if(k==='two'){this.applyForm('a');this.applyForm('b');refresh()}else if(k==='tool')refresh();
 else if(k==='title'||k==='sub'){const has=!!(this.s.title||this.s.sub);if(has!==this.hadTitle){this.hadTitle=has;this.applyForm('a');if(this.s.two)this.applyForm('b')}}},
tokEdit(k,v){if(k==='names'){const L=v.split('\n');this.tk.filter(t=>t.team==='a').forEach((t,i)=>{t.name=(L[i]||'').trim()});return}const t=this.tk.find(x=>x.id===this.sel);if(!t)return;if(k==='num')t.num=v;else t.name=v},
onImg(k,c){if(k==='tokimg'){const t=this.tk.find(x=>x.id===this.sel);if(t){t.img=c;toast('Photo added')}}},
end(){this.anim=null},
pitch(){const s=this.s,u=W/1080;
 if(s.grass==='flat'){g.fillStyle='#1aa3b8';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(W/2,H/2,W*.1,W/2,H/2,Math.max(W,H)*.8);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 else if(s.grass==='dark'){g.fillStyle='#0e1f18';g.fillRect(0,0,W,H)}
 else if(s.grass==='blue'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0b48c8');gr.addColorStop(1,'#0a2a96');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(W*(i*.22-.3),0);g.lineTo(W*(i*.22-.12),0);g.lineTo(W*(i*.22+.5),H);g.lineTo(W*(i*.22+.32),H);g.closePath();g.fill()}}
 else{g.fillStyle='#2e8b45';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<10;i+=2)g.fillRect(0,H/10*i,W,H/10)}
 const m=W*.04,x0=m,y0=m,iw2=W-2*m,ih2=H-2*m,cx=W/2;g.strokeStyle=s.grass==='dark'?'rgba(120,210,170,.55)':s.grass==='blue'?'rgba(255,255,255,.3)':'rgba(255,255,255,.85)';g.lineWidth=u*5;g.lineJoin='round';
 g.strokeRect(x0,y0,iw2,ih2);g.beginPath();g.moveTo(x0,H/2);g.lineTo(x0+iw2,H/2);g.stroke();
 g.beginPath();g.arc(cx,H/2,iw2*.13,0,7);g.stroke();g.fillStyle=g.strokeStyle;g.beginPath();g.arc(cx,H/2,u*8,0,7);g.fill();
 const pbw=iw2*.58,pbd=ih2*.15,gbw=iw2*.27,gbd=ih2*.055,sp=ih2*.105,ar=iw2*.14,a=Math.asin((pbd-sp)/ar);
 [0,1].forEach(i=>{const base=i===0?y0:y0+ih2;
  g.strokeRect(cx-pbw/2,i===0?y0:base-pbd,pbw,pbd);g.strokeRect(cx-gbw/2,i===0?y0:base-gbd,gbw,gbd);
  g.beginPath();g.arc(cx,i===0?base+sp:base-sp,u*7,0,7);g.fill();
  g.beginPath();if(i===0)g.arc(cx,base+sp,ar,a,Math.PI-a);else g.arc(cx,base-sp,ar,-Math.PI+a,-a);g.stroke()})},
arrow(a,alpha,u){g.save();g.globalAlpha=alpha;g.strokeStyle=a.col;g.fillStyle=a.col;g.lineWidth=u*7;g.lineCap='round';
 const dx=a.x2-a.x1,dy=a.y2-a.y1,L=Math.hypot(dx,dy);if(L<4){g.restore();return}
 const ux=dx/L,uy=dy/L,hl=u*34,ex=a.x2-ux*hl*.6,ey=a.y2-uy*hl*.6;
 if(a.dash)g.setLineDash([u*22,u*16]);g.beginPath();g.moveTo(a.x1,a.y1);g.lineTo(ex,ey);g.stroke();g.setLineDash([]);
 g.beginPath();g.moveTo(a.x2,a.y2);g.lineTo(a.x2-ux*hl+uy*hl*.5,a.y2-uy*hl-ux*hl*.5);g.lineTo(a.x2-ux*hl-uy*hl*.5,a.y2-uy*hl+ux*hl*.5);g.closePath();g.fill();g.restore()},
token(t,x,y,r,s,u){
 if(t.id==='ball'){g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,r*.5,0,7);g.fill();g.lineWidth=u*3;g.strokeStyle='#111111';g.stroke();g.fillStyle='#111111';g.beginPath();g.arc(x,y,r*.2,0,7);g.fill();return}
 const col=t.team==='a'?s.colA:s.colB;
 if(s.disc){g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*14;g.shadowOffsetY=u*5;g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()}
 if(s.shape==='badge'&&t.img){const k=Math.min(2*r/t.img.width,2*r/t.img.height)*(s.disc?.72:1);g.drawImage(t.img,x-t.img.width*k/2,y-t.img.height*k/2,t.img.width*k,t.img.height*k)}
 else{g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(t.img)cover(t.img,x-r,y-r,2*r,2*r);else{g.fillStyle=col;g.fillRect(x-r,y-r,2*r,2*r)}g.restore();
  g.lineWidth=r*.12;g.strokeStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(x,y,r,0,7);g.stroke();
  if(!t.img&&s.nums){g.fillStyle='#ffffff';g.font=fnt(r*.95,'Bricolage');g.textAlign='center';g.textBaseline='middle';g.fillText(String(t.num),x,y+r*.05)}}
 if(s.names&&t.name){const fs=r*.52;g.font=fnt(fs,'Bricolage');const nm=t.name.toUpperCase(),ty=y+r+fs*.3;
  if(s.nstyle==='plain'){g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*6;g.fillText(nm,x,ty+fs*.8);g.restore()}
  else{const w=g.measureText(nm).width+fs*1.1,h=fs*1.55;g.fillStyle='rgba(0,0,0,.82)';rr(x-w/2,ty,w,h,h*.3);g.fill();g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,x,ty+h/2+fs*.04)}}},
draw(){const s=this.s,u=W/1080,r=W*s.tsize/100,A=this.anim;this.pitch();
 const ar=A?this.steps[A.a].arrows:this.steps[this.cur].arrows,al=A?1-A.k:1;
 ar.forEach(a=>{this.arrow({x1:a.x1*W,y1:a.y1*H,x2:a.x2*W,y2:a.y2*H,col:a.col,dash:a.dash},al,u)});
 if(this.tmp){const q=this.tmp;this.arrow({x1:q.x1*W,y1:q.y1*H,x2:q.x2*W,y2:q.y2*H,col:s.acol,dash:s.astyle==='dash'},1,u)}
 const order=this.tk.filter(t=>t.team==='b').concat(this.tk.filter(t=>t.team==='a'),this.tk.filter(t=>t.team==='x'));
 order.forEach(t=>{if(!this.vis(t))return;const p=this.pos(t.id),x=p[0]*W,y=p[1]*H;
  if(!EXP&&!A&&this.sel===t.id){g.strokeStyle='#ffd23f';g.lineWidth=u*6;g.beginPath();g.arc(x,y,t.id==='ball'?r*.7:r*1.18,0,7);g.stroke()}
  this.token(t,x,y,r,s,u)});
 if(s.title.trim()||s.sub.trim())blk('title','Title',W*.04,H*.065-W*.05,W*.92,W*.16,()=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffffff';let fs=W*.085,yy=H*.065;
  if(s.title.trim()){g.font=fnt(fs,'Bricolage');while(g.measureText(s.title.toUpperCase()).width>W*.92&&fs>20){fs-=3;g.font=fnt(fs,'Bricolage')}g.fillText(s.title.toUpperCase(),W/2,yy);yy+=fs*.85}
  if(s.sub.trim()){g.font=fnt(W*.034,'Sans');g.globalAlpha=.85;g.fillText(s.sub,W/2,yy+W*.01);g.globalAlpha=1}})},
hit(x,y){const r=W*this.s.tsize/100;for(let i=this.tk.length-1;i>=0;i--){const t=this.tk[i];if(!this.vis(t))continue;const p=this.pos(t.id);if(Math.hypot(p[0]*W-x,p[1]*H-y)<=r*1.2)return t}return null},
down(x,y){if(this.s.tool==='arrow'){this.tmp={x1:x/W,y1:y/H,x2:x/W,y2:y/H};this.dg='a';return}
 const t=this.hit(x,y);if(t){const p=this.pos(t.id);this.dg=t.id;this.o=[p[0]*W-x,p[1]*H-y];if(this.sel!==t.id){this.sel=t.id;this.selChanged=true}}
 else{this.dg=null;if(this.sel){this.sel=null;this.selChanged=true}}},
move(x,y){if(this.dg==='a'){this.tmp.x2=x/W;this.tmp.y2=y/H}else if(this.dg){this.steps[this.cur].pos[this.dg]=[clamp((x+this.o[0])/W,.02,.98),clamp((y+this.o[1])/H,.02,.98)]}},
up(){if(this.dg==='a'&&this.tmp){const q=this.tmp;if(Math.hypot((q.x2-q.x1)*W,(q.y2-q.y1)*H)>W*.03)this.steps[this.cur].arrows.push({x1:q.x1,y1:q.y1,x2:q.x2,y2:q.y2,col:this.s.acol,dash:this.s.astyle==='dash'});this.tmp=null}
 this.dg=null;if(this.selChanged){this.selChanged=false;refresh()}},
async act(a){const st=this.steps;
 if(a==='add'){const c=JSON.parse(JSON.stringify(st[this.cur]));c.arrows=[];st.splice(this.cur+1,0,c);this.cur++;refresh();draw();toast('Step '+(this.cur+1)+' added. Now move the players.')}
 else if(a==='del'){if(st.length<2){toast('You need at least one step');return}st.splice(this.cur,1);this.cur=Math.min(this.cur,st.length-1);refresh();draw()}
 else if(a==='prev'){this.cur=Math.max(0,this.cur-1);refresh();draw()}
 else if(a==='next'){this.cur=Math.min(st.length-1,this.cur+1);refresh();draw()}
 else if(a==='undoA'){st[this.cur].arrows.pop();draw()}
 else if(a==='clearA'){st[this.cur].arrows=[];draw()}
 else if(a==='rmimg'){const t=this.tk.find(x=>x.id===this.sel);if(t)t.img=null;draw()}
 else if(a==='play'||a==='video'){
  const n=st.length;if(n<2){toast('Add a second step first');return}if(this.busy)return;
  const hold=.8,mv=1.5,total=hold+(n-1)*(mv+hold)+.4,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const fn=t=>{if(t<hold)this.anim={a:0,b:0,k:0};else{const i=clamp(Math.floor((t-hold)/(mv+hold)),0,n-2),k=clamp((t-hold-i*(mv+hold))/mv,0,1);this.anim={a:i,b:i+1,k:ease(k)}}};
  this.sel=null;
  if(a==='play'){this.busy=true;await runAnim(total,t=>{fn(t);render()});this.busy=false;this.anim=null;draw()}
  else{const b=await recordVideo(total,fn);if(b)showVideo(window.fixRec?await fixRec(b):b)}}}
};
(function(){const P=TPL.pitch;['a','b'].forEach(t=>{for(let i=0;i<11;i++)P.tk.push({id:t+i,team:t,name:'',num:i+1,img:null})});P.tk.push({id:'ball',team:'x',name:'',num:0,img:null});P.applyForm('a');P.applyForm('b');P.steps[0].pos.ball=[.5,.5]})();

/* ---------- Video: send this design to Animate (it is also kept in your library when you Save) ---------- */
async function designBlob(){if(!T||T.busy)return null;SEL=null;arrUI();EXP=true;NOWM=true;render();NOWM=false;const b=await new Promise(r=>cv.toBlob(r,'image/png'));EXP=false;draw();return b}
/* Add to editor: inside the editor it goes straight onto the timeline; outside, the editor opens with it */
function umaHandoff(items){return new Promise((res,rej)=>{const r=indexedDB.open('umacut-handoff',1);r.onupgradeneeded=()=>r.result.createObjectStore('q');r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const tx=r.result.transaction('q','readwrite');tx.objectStore('q').put(items,'pending');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)}})}
/* the design's settings, so the editor can open it again and change it in place (not for designs with a video in them) */
function tstOf(){if(!T||(T.v&&Object.keys(T.v).length))return null;try{const im={};Object.keys(T.im||{}).forEach(k=>{const c=T.im[k];try{if(c&&c.toDataURL)im[k]=c.toDataURL('image/jpeg',.85)}catch(e){}});
  return {id:T.id,fmt,s:JSON.parse(JSON.stringify(T.s||{})),im}}catch(e){return null}}
async function toEditor(b,name,still){if(window.UMA_EMBED){umaAdd(b,name,{tpl:still?1:0,tst:still?tstOf():null});return}
  try{if(window.UMALIB&&still)UMALIB.add(b,(T&&T.name)||'Design',T&&T.id)}catch(e){}
  try{await umaHandoff([{blob:b,name,type:b.type,tpl:still?1:0}]);location.href='/#handoff'}catch(e){toast('Could not open the editor. Save it and add it there.')}}
$('toVid').onclick=async()=>{SEL=null;arrUI();const b=await designBlob();if(!b){toast('Could not make the design');return}toEditor(b,'umacut-'+T.id,true)};
