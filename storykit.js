/* Umacut Story maker: animated assets, boxes that hold words and pictures, photo/video overlays with background removal,
   blank scenes, sound effects and music, all placed on the timeline of each scene. Builds on animate.js. */
(function(){
const SA=window.STORYASSETS;
Object.assign(ITYPES,{anim:'Animation',box:'Box',sound:'Sound'});
const uidI=()=>Math.random().toString(36).slice(2,8);
const SFXBASE=(window.UMA_NATIVE||window.UMA_ANDROID||location.protocol!=='https:'&&location.hostname!=='localhost')?'https://umacut.online':'';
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
/* ---------- blank scenes, so a story can start without any photo ---------- */
const SCENES={sky:['Sky',['#6ec6ff','#c9ecff']],sunset:['Sunset',['#ff7e5f','#feb47b','#ffd8a8']],night:['Night',['#0b1026','#1f2a5a']],grass:['Field',null],room:['Room',null],
  studio:['Studio',['#2b2f3a','#11131a']],white:['White',['#ffffff','#ffffff']],black:['Black',['#000000','#000000']],green:['Green screen',['#00b140','#00b140']]};
function sceneCanvas(k){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),sc=SCENES[k];
  if(k==='grass'){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7fd0ff');g.addColorStop(.62,'#d9f2ff');x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createLinearGradient(0,H*.62,0,H);g.addColorStop(0,'#58b858');g.addColorStop(1,'#2e7d32');x.fillStyle=g;x.beginPath();x.moveTo(0,H*.66);x.quadraticCurveTo(W*.5,H*.58,W,H*.66);x.lineTo(W,H);x.lineTo(0,H);x.fill()}
  else if(k==='room'){x.fillStyle='#f3e6d3';x.fillRect(0,0,W,H*.7);x.fillStyle='#b98b5e';x.fillRect(0,H*.7,W,H*.3);x.fillStyle='rgba(0,0,0,.06)';for(let i=0;i<W;i+=W/8)x.fillRect(i,H*.7,3,H*.3);
    x.fillStyle='#9fd3ff';x.fillRect(W*.58,H*.2,W*.3,H*.2);x.strokeStyle='#fff';x.lineWidth=W*.012;x.strokeRect(W*.58,H*.2,W*.3,H*.2);x.beginPath();x.moveTo(W*.73,H*.2);x.lineTo(W*.73,H*.4);x.stroke()}
  else{const g=x.createLinearGradient(0,0,0,H);sc[1].forEach((col,i)=>g.addColorStop(i/Math.max(1,sc[1].length-1),col));x.fillStyle=g;x.fillRect(0,0,W,H);
    if(k==='night'){x.fillStyle='#fff';for(let i=0;i<70;i++){x.globalAlpha=.3+Math.random()*.7;x.beginPath();x.arc(Math.random()*W,Math.random()*H*.7,Math.random()*W*.003+1,0,7);x.fill()}x.globalAlpha=1}
    if(k==='studio'){const r=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.8);r.addColorStop(0,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,W,H)}}
  return c}
async function addScene(k){const c=sceneCanvas(k),url=c.toDataURL('image/jpeg',.9),el=await mkImage(url);const s=newSlide(el,false,url,SCENES[k][0]);s.motion='none';slides.push(s);cur=slides.length-1;SELI=null;goto(timeline()[cur].start);ui();return s}

/* ---------- the add menu (+) ---------- */
function sheet(html){let o=$('skSheet');if(!o){o=document.createElement('div');o.id='skSheet';document.body.appendChild(o)}o.innerHTML='<div class="sk"><div class="skh"><b></b><button type="button" class="btn" id="skX" style="width:auto;padding:8px 14px">Close</button></div><div class="skb"></div></div>';
  o.hidden=false;o.querySelector('.skb').innerHTML=html;$('skX').onclick=()=>o.hidden=true;o.onclick=e=>{if(e.target===o)o.hidden=true};return o}
function addHtml(){return `<div class="skadd">
  <label class="ska"><span>📷</span><b>Photos & videos</b><i>From your phone</i><input type="file" id="skImp" accept="image/*,video/*" multiple hidden></label>
  <button type="button" class="ska" data-a="lib"><span>🗂️</span><b>Saved designs</b><i>From Templates</i></button>
  <button type="button" class="ska" data-a="assets"><span>✨</span><b>Animations</b><i>People, reactions, weather…</i></button>
  </div><p class="lab">Or start with a blank scene</p><div class="skscn">`+Object.keys(SCENES).map(k=>`<button type="button" data-scn="${k}"><img alt="" src="${sceneThumb(k)}"><span>${SCENES[k][0]}</span></button>`).join('')+'</div>'}
window.SK_ADDHTML=addHtml;
let canvasPick=false;addEventListener('pointerdown',e=>{if(e.target===cv){canvasPick=true;setTimeout(()=>canvasPick=false,400)}},true);
function bindAdd(o,close){const imp=o.querySelector('#skImp');if(imp)imp.onchange=async e=>{const fs=[...e.target.files];close();for(const f of fs)await addBlob(f,f.name);goto(timeline()[Math.max(0,slides.length-fs.length)].start);ui()};
  o.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{close();if(b.dataset.a==='lib')openLib();else openAssets()});
  o.querySelectorAll('[data-scn]').forEach(b=>b.onclick=async()=>{close();await addScene(b.dataset.scn);toast('Scene added. Tap ✨ Animations to bring it to life.')})}
function openAdd(){const sec=document.querySelector('#ctrls .sec[data-t="Add"]');
  if(sec){OPEN.add('Add');sec.classList.add('open');const st=$('stage'),y=sec.getBoundingClientRect().top+scrollY-(st?st.offsetHeight:0)-8;window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
    sec.classList.remove('skflash');void sec.offsetWidth;sec.classList.add('skflash');return}
  const o=sheet(addHtml());o.querySelector('.skh b').textContent='Add to your story';bindAdd(o,()=>o.hidden=true)}
const scnT={};function sceneThumb(k){if(scnT[k])return scnT[k];const w=W,h=H;const c=sceneCanvas(k),t=document.createElement('canvas');t.width=72;t.height=Math.round(72*h/w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);return scnT[k]=t.toDataURL('image/jpeg',.8)}

/* ---------- animated assets browser ---------- */
let assetCat='People',assetMode='new';
function openAssets(){const o=sheet('');o.querySelector('.skh b').textContent='Animations';const draw=()=>{const L=Object.values(SA.list).filter(a=>a.cat===assetCat);
  o.querySelector('.skb').innerHTML=(slides.length&&!swapAsset?'<div class="pills skmode"><button type="button" data-mode="new" aria-pressed="'+(assetMode==='new')+'">▢ Own box (new scene)</button><button type="button" data-mode="over" aria-pressed="'+(assetMode==='over')+'">⧉ On top of this scene</button></div>':'')+'<div class="pills skcats">'+SA.cats.map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===assetCat}">${c}</button>`).join('')+'</div><div class="skgrid">'+
    L.map(a=>`<button type="button" data-as="${a.id}"><img alt="" src="${SA.thumb(a.id)}"><span>${esc(a.name)}</span></button>`).join('')+'</div><p class="hint">Tap one to add it to this scene. Then drag it, resize it, change its speed or make it move across.</p>';
  o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{assetCat=b.dataset.c;draw()});o.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{assetMode=b.dataset.mode;draw()});
  o.querySelectorAll('[data-as]').forEach(b=>b.onclick=async()=>{o.hidden=true;const id=b.dataset.as;if(swapAsset){addAnim(id);return}
    if(!slides.length){await addScene(assetCat==='Weather & nature'?'sky':assetCat==='Football'?'grass':'studio');addAnim(id);refreshThumb(slides[cur]);return}
    if(assetMode==='over'){addAnim(id);refreshThumb(slides[cur]);return}await assetScene(id)})};draw()}
/* each animation gets its own box in the strip; it keeps the scene's background so the boxes flow into each other with a soft blend */
async function assetScene(id){const prev=slides[cur]||slides[slides.length-1];let el=prev&&!prev.isVideo?prev.el:null,url=prev&&!prev.isVideo?prev.url:'';
  if(!el){const c=sceneCanvas('studio');url=c.toDataURL('image/jpeg',.9);el=await mkImage(url)}
  const s=newSlide(el,false,url,(SA.list[id]||{}).name||'Animation');s.motion='none';s.trans='fade';s.dur=prev&&!prev.isVideo?prev.dur||4:4;s.layout='full';
  slides.splice(cur+1,0,s);cur=cur+1;addAnim(id);refreshThumb(s);goto(timeline()[cur].start)}
function refreshThumb(s){if(!s||s.isVideo||!s.el)return;try{const c=document.createElement('canvas');c.width=180;c.height=Math.round(180*H/W);const x=c.getContext('2d');x.drawImage(s.el,0,0,c.width,c.height);
  (s.items||[]).filter(i=>i.type==='anim').slice(0,4).forEach(i=>{const A=SA.list[i.a];if(!A)return;x.save();if(A.full){x.translate(c.width/2,c.height/2);x.scale(c.width/220,c.width/220)}else{x.translate(i.x*c.width,i.y*c.height);const k=c.width/1080*240*(i.size||1)/200;x.scale(k*(i.flip?-1:1),k)}SA.draw(x,i.a,.9,{col:i.col,text:i.text,skin:SA.skins[i.skin||0]});x.restore()});
  s.url=c.toDataURL('image/jpeg',.8);ui(true)}catch(e){}}
function localTime(){const o=timeline()[cur];return o?clamp(tG-o.start,0,o.dur):0}
function placeAt(s){const d=durOf(s),lt=localTime();return clamp(lt>.3?Math.round(lt*10)/10:0,0,Math.max(0,d-.6))}
function addAnim(id){const s=slides[cur];if(!s)return;const a=SA.list[id];s.items=s.items||[];const n=s.items.filter(x=>x.type==='anim').length;
  const it={id:uidI(),type:'anim',a:id,at:placeAt(s),x:a.full?.5:clamp(.5+((n%3)-1)*.2,.1,.9),y:a.full?.5:clamp(.55+Math.floor(n/3)*.12,.1,.9),size:a.full?1:(a.cat==='People'?2.2:1.5),rot:0,col:a.col||'#ffd23f',text:a.text||'',skin:0,spd:1,paused:false,ft:0,move:a.move||'none',md:5,flip:false,loop:true};
  s.items.push(it);SELI=it.id;OPEN.add('Text, characters & elements');showItem(s,it);ui(true)}
function addBox(kind){const s=slides[cur];if(!s){toast('Add a scene first');openAdd();return}s.items=s.items||[];
  const it={id:uidI(),type:'box',at:placeAt(s),x:.5,y:.4,x2:.8,y2:.5,shape:kind==='media'?'none':'round',fill:'#ffffff',bop:100,bord:'#111111',bw:0,text:kind==='media'?'':'Your words here',tcol:'#111111',tsize:1.6,
    col:'#ffd23f',anim:'pop',move:'none',md:5,spd:1,media:null};s.items.push(it);SELI=it.id;OPEN.add('Text, characters & elements');showItem(s,it);ui(true);if(kind==='media')pickMedia(it)}
function pickMedia(it){const inp=document.createElement('input');inp.type='file';inp.accept='image/*,video/*';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const url=URL.createObjectURL(f),isV=/^video/.test(f.type);
  const el=isV?await mkVideo(url):await mkImage(url);if(!el){toast('That file could not be opened');return}if(isV){el.loop=true;el.muted=true}
  it.media={kind:isV?'video':'image',el,url,cut:false,key:'none'};it._cut=null;
  if(it.shape==='none'){const [iw,ih]=dimsOf(el),w=.6,h=w*W/H*ih/iw;it.x2=it.x+w/2;it.y2=it.y+h/2}
  const s=slides[cur];showItem(s,it);ui(true)};inp.click()}

/* ---------- drawing ---------- */
const TAU=Math.PI*2;
function shapePath(c,sh,x,y,w,h,rad){c.beginPath();
  if(sh==='circle'){c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,TAU)}
  else if(sh==='pill'){rrect(c,x,y,w,h,Math.min(w,h)/2)}
  else if(sh==='rect'){c.rect(x,y,w,h)}
  else if(sh==='heart'){const cx=x+w/2;c.moveTo(cx,y+h*.95);c.bezierCurveTo(x-w*.05,y+h*.6,x,y+h*.05,cx-w*.25,y+h*.05);c.bezierCurveTo(cx-w*.08,y+h*.05,cx,y+h*.15,cx,y+h*.28);c.bezierCurveTo(cx,y+h*.15,cx+w*.08,y+h*.05,cx+w*.25,y+h*.05);c.bezierCurveTo(x+w,y+h*.05,x+w*1.05,y+h*.6,cx,y+h*.95);c.closePath()}
  else if(sh==='star'){const cx=x+w/2,cy=y+h/2;for(let k=0;k<10;k++){const r=k%2?.42:1,a=-Math.PI/2+k*Math.PI/5;c.lineTo(cx+Math.cos(a)*w/2*r,cy+Math.sin(a)*h/2*r)}c.closePath()}
  else if(sh==='speech'){rrect(c,x,y,w,h*.82,Math.min(w,h)*.18);c.moveTo(x+w*.2,y+h*.8);c.lineTo(x+w*.12,y+h);c.lineTo(x+w*.38,y+h*.8);c.closePath()}
  else if(sh==='burst'){const cx=x+w/2,cy=y+h/2;for(let k=0;k<24;k++){const r=k%2?.78:1,a=k*Math.PI/12;c.lineTo(cx+Math.cos(a)*w/2*r,cy+Math.sin(a)*h/2*r)}c.closePath()}
  else rrect(c,x,y,w,h,Math.min(w,h)*(rad==null?.16:rad))}
const keyC=document.createElement('canvas'),keyX=keyC.getContext('2d',{willReadFrequently:true});
function mediaSrc(it){const m=it.media;if(!m||!m.el)return null;
  if(m.kind==='image'&&m.cut){if(!it._cut){try{it._cut=autoCut(m.el,50)}catch(e){it._cut=m.el}}return it._cut}
  if(m.kind==='video'&&m.key&&m.key!=='none'){const [iw,ih]=dimsOf(m.el),k=Math.min(1,420/Math.max(iw,ih));keyC.width=Math.max(2,Math.round(iw*k));keyC.height=Math.max(2,Math.round(ih*k));
    try{keyX.drawImage(m.el,0,0,keyC.width,keyC.height);const d=keyX.getImageData(0,0,keyC.width,keyC.height),p=d.data,gk=m.key==='green';
      for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2],dom=gk?g-Math.max(r,b):b-Math.max(r,g);if(dom>38)p[i+3]=0;else if(dom>18)p[i+3]=Math.round(255*(38-dom)/20)}keyX.putImageData(d,0,0)}catch(e){}return keyC}
  return m.el}
function moveOf(it,a){if(!it.move||it.move==='none')return [it.x,it.y];if(it.move==='path'&&it.x2==null){it.x2=Math.min(.92,it.x+.35);it.y2=it.y}const q=clamp(a/Math.max(.3,it.md||5),0,1);
  if(it.move==='lr')return [-.25+1.5*q,it.y];if(it.move==='rl')return [1.25-1.5*q,it.y];if(it.move==='up')return [it.x,1.2-1.4*q];if(it.move==='down')return [it.x,-.2+1.4*q];
  if(it.move==='path')return [it.x+(it.x2-it.x)*q,it.y+(it.y2-it.y)*q];return [it.x,it.y]}
function entry(it,a){const p=clamp(a/.4,0,1);if(it.anim==='fade')return [p,1,0];if(it.anim==='slide')return [p,1,(1-easeOut(p))*H*.06];if(it.anim==='none')return [1,1,0];return [Math.min(1,p*3),backOut(p),0]}
function drawAnim(c,it,a,u){const A=SA.list[it.a];if(!A)return;const la=it.paused?(it.ft||0):a*(it.spd||1),ma=it.paused?(it.fm!=null?it.fm:a):a;
  let [x,y]=moveOf(it,ma);const pop=clamp(a/.25,0,1),z=A.full?1:(.6+.4*backOut(pop));
  if(A.full){/* full-screen effects (snow, confetti, money) fill the whole picture, tile by tile */
    const k=W/220,n=Math.ceil(H/W);for(let j=0;j<n;j++){c.save();c.translate(W/2,W/2+j*W);c.scale(k,k);SA.draw(c,it.a,la+j*1.37,{col:it.col,text:it.text});c.restore()}
    it._bb=[W*.05,H*.05,W*.9,H*.9];it._h=[];return}
  const base=240*u*(it.size||1)/200;
  c.save();c.globalAlpha*=Math.min(1,pop*2);c.translate(x*W,y*H);if(it.rot)c.rotate(it.rot*Math.PI/180);c.scale(base*z*(it.flip||it.move==='rl'?-1:1),base*z);
  SA.draw(c,it.a,la,{col:it.col,text:it.text,skin:SA.skins[it.skin||0]});c.restore();
  const hw=(A.full?220:200)*base/2;it._bb=[x*W-hw,y*H-hw,hw*2,hw*2];it._h=it.move==='path'?[[it.x*W,it.y*H,'s'],[it.x2*W,it.y2*H,'e']]:[]}
function drawBox(c,it,a,u){const [al,sc,dy]=entry(it,a);if(al<=0)return;const ma=a;let [x,y]=moveOf(it,ma);
  const w=Math.max(.04,(it.x2-it.x)*2)*W,h=Math.max(.03,(it.y2-it.y)*2)*H,bx=x*W-w/2,by=y*H-h/2+dy;
  c.save();c.globalAlpha*=al;c.translate(x*W,y*H+dy);c.scale(sc,sc);if(it.rot)c.rotate(it.rot*Math.PI/180);c.translate(-x*W,-(y*H+dy));
  const sh=it.shape||'round';
  if(sh!=='none'){c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=u*24;c.shadowOffsetY=u*6;c.globalAlpha*=(it.bop==null?100:it.bop)/100;c.fillStyle=it.fill||'#fff';shapePath(c,sh,bx,by,w,h,it.rad);c.fill();c.restore()}
  const src=mediaSrc(it);
  if(src){c.save();if(sh!=='none'){shapePath(c,sh,bx,by,w,h,it.rad);c.clip()}const [iw,ih]=[src.videoWidth||src.naturalWidth||src.width,src.videoHeight||src.naturalHeight||src.height];
    const k=sh==='none'?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih),dw=iw*k,dh=ih*k;try{c.drawImage(src,bx+(w-dw)/2,by+(h-dh)/2,dw,dh)}catch(e){}c.restore()}
  if(it.bw>0&&sh!=='none'){c.lineWidth=u*it.bw;c.strokeStyle=it.bord||'#111';shapePath(c,sh,bx,by,w,h,it.rad);c.stroke()}
  if(it.text){const fs=u*46*(it.tsize||1);c.font='800 '+Math.round(fs)+'px system-ui,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=it.tcol||'#111';
    const L=wrapT(c,it.text,w*.86),lh=fs*1.18,ty=src?by+h-L.length*lh/2-fs*.4:by+h/2-(L.length-1)*lh/2+(sh==='speech'?-h*.08:0);
    if(src){c.save();c.fillStyle='rgba(0,0,0,.45)';rrect(c,bx+w*.05,ty-lh*.7,w*.9,L.length*lh+lh*.3,fs*.3);c.fill();c.restore();c.fillStyle='#fff'}
    L.forEach((l,i)=>c.fillText(l,x*W,ty+i*lh))}
  c.restore();it._bb=[bx,by,w,h];it._h=[[x*W+w/2,y*H+h/2,'e']]}
const _dA=drawArrow,_dL=drawLabel,_dN=drawNote,_dI=drawIcon;
drawItems=function(c,s,t){const items=s.items||[];if(!items.length)return;const u=W/1080;
  items.forEach(it=>{const a=t-it.at;if(a<0||it.type==='sound'||(it.dur&&a>it.dur)){it._bb=null;return}
    if(it.type==='arrow')_dA(c,it,a,u);else if(it.type==='label')_dL(c,it,a,u);else if(it.type==='note')_dN(c,it,a,u);else if(it.type==='anim')drawAnim(c,it,a,u);else if(it.type==='box')drawBox(c,it,a,u);else _dI(c,it,a,u);
    if(!EXP&&!playing&&SELI===it.id&&it._bb&&s===slides[cur]){c.save();c.strokeStyle='#4f7dff';c.lineWidth=u*4;c.setLineDash([u*14,u*10]);const b=it._bb;c.strokeRect(b[0]-u*8,b[1]-u*8,b[2]+u*16,b[3]+u*16);c.setLineDash([]);
      (it._h||[]).forEach(h=>{c.fillStyle='#fff';c.strokeStyle='#4f7dff';c.lineWidth=u*5;c.beginPath();c.arc(h[0],h[1],u*22,0,7);c.fill();c.stroke()});c.restore()}})};
/* keep picture-in-picture videos playing with the story */
const _sv=syncVideos;syncVideos=function(f,seek){_sv(f,seek);const tl=f.tl;tl.forEach((o,k)=>(o.s.items||[]).forEach(it=>{const v=it.media&&it.media.kind==='video'&&it.media.el;if(!v)return;
  const a=(k===f.i)?tG-o.start-it.at:-1;if(k===f.i&&a>=0&&(playing||EXP)){if(v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()}))};
/* ---------- controls for the new items ---------- */
const MOVES={none:'Stay',lr:'Across →',rl:'← Across',up:'Up',down:'Down',path:'My path'};
const SHAPES={none:'No box',round:'Rounded',rect:'Square',pill:'Pill',circle:'Circle',speech:'Speech',heart:'Heart',star:'Star',burst:'Burst'};
const BCOLS=['#ffffff','#111111','#ffd23f','#ff3b30','#22c55e','#2563eb','#7b5cff','#ff3d8b','#ff8a00','#00e5ff'];
const RGI=(k,l,mn,mx,v,st,unit)=>'<label class="ctl"><span>'+l+'<b>'+v+(unit||'')+'</b></span><input type="range" data-sk="'+k+'" min="'+mn+'" max="'+mx+'" step="'+(st||1)+'" value="'+v+'"></label>';
const SWI=(k,v)=>'<div class="sw" data-swk="'+k+'">'+BCOLS.map(c=>'<button type="button" data-v="'+c+'" style="background:'+c+'" aria-label="'+c+'" aria-pressed="'+(c===v)+'"></button>').join('')+'<label class="pick"><input type="color" data-pk="'+k+'" value="'+(/^#[0-9a-f]{6}$/i.test(v||'')?v:'#ffffff')+'"></label></div>';
function addRow(){return '<div class="addi sk4"><button type="button" data-skadd="assets">✨ Animations</button><button type="button" data-skadd="box">▢ Box with words</button><button type="button" data-skadd="media">🖼️ Photo / video on top</button><button type="button" data-skadd="sound">🔊 Sound or music</button></div>'}
function common(it,s){const d=durOf(s);return '<label class="ctl"><span>Appears after<b>'+it.at.toFixed(1)+'s</b></span><input type="range" data-ir="at" min="0" max="'+Math.max(.5,d-.3).toFixed(1)+'" step="0.1" value="'+it.at+'"></label>'+
  (it.type!=='sound'?'<label class="ctl"><span>Size<b>'+Math.round((it.size||1)*100)+'%</b></span><input type="range" data-ir="size" min="20" max="400" value="'+Math.round((it.size||1)*100)+'"></label>':'')+
  '<div class="pills"><button type="button" data-iact="dup">Duplicate</button><button type="button" data-iact="del">Delete</button></div>'}
function editAnim(it,s){const A=SA.list[it.a]||{};let h='<div class="ied"><div class="skcur"><img alt="" src="'+SA.thumb(it.a)+'"><b>'+esc(A.name||'Animation')+'</b><button type="button" class="btn" data-skadd="assets" style="width:auto;padding:7px 12px">Change</button></div>';
  h+='<p class="lab">Speed</p>'+RGI('spd','Animation speed',10,300,Math.round((it.spd||1)*100),5,'%');
  h+='<div class="pills"><button type="button" data-sktg="paused" aria-pressed="'+!!it.paused+'">'+(it.paused?'▶ Resume':'❚❚ Pause here')+'</button><button type="button" data-sktg="flip" aria-pressed="'+!!it.flip+'">⇋ Flip</button></div>';
  h+='<p class="lab">Movement</p><div class="pills" data-ik="move">'+Object.keys(MOVES).map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+((it.move||'none')===k)+'">'+MOVES[k]+'</button>').join('')+'</div>';
  if(it.move&&it.move!=='none')h+=RGI('md','Move time',5,200,Math.round((it.md||5)*10),1,'')+(it.move==='path'?'<p class="hint">Drag the two round handles to set where it starts and ends.</p>':'');
  if(A.skin)h+='<p class="lab">Skin tone</p><div class="sw">'+SA.skins.map((c,i)=>'<button type="button" data-skin="'+i+'" style="background:'+c+'" aria-pressed="'+((it.skin||0)===i)+'"></button>').join('')+'</div>';
  if(A.col||A.skin)h+='<p class="lab">Colour</p>'+SWI('col',it.col);
  if(A.text!=null)h+='<label class="ctl"><span>Text</span><input type="text" data-it="text" value="'+esc(it.text||'')+'"></label>';
  h+=RGI('rot','Turn',-180,180,it.rot||0,1,'°')+common(it,s)+'</div>';return h}
function editBox(it,s){const m=it.media;let h='<div class="ied"><p class="lab">Shape</p><div class="pills" data-ik="shape">'+Object.keys(SHAPES).map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+((it.shape||'round')===k)+'">'+SHAPES[k]+'</button>').join('')+'</div>';
  if(it.shape!=='none')h+='<p class="lab">Box colour</p>'+SWI('fill',it.fill)+RGI('bop','See-through',0,100,100-(it.bop==null?100:it.bop),1,'%')+RGI('bw','Border',0,24,it.bw||0)+SWI('bord',it.bord);
  h+='<label class="ctl"><span>Text in the box</span><textarea rows="2" data-it="text">'+esc(it.text||'')+'</textarea></label>'+(it.text?SWI('tcol',it.tcol)+RGI('tsize','Text size',40,300,Math.round((it.tsize||1)*100),5,'%'):'');
  h+='<p class="lab">Photo or video inside</p><div class="pills"><button type="button" data-skm="pick">'+(m?'Change':'Add from phone')+'</button>'+(m?'<button type="button" data-skm="rm">Remove</button>':'')+'</div>';
  if(m&&m.kind==='image')h+='<div class="pills"><button type="button" data-skm="cut" aria-pressed="'+!!m.cut+'">✂︎ Remove background</button></div>';
  if(m&&m.kind==='video')h+='<p class="hint">Remove a plain green or blue background from the video:</p><div class="pills" data-skkey="1">'+[['none','Off'],['green','Green'],['blue','Blue']].map(([k,l])=>'<button type="button" data-v="'+k+'" aria-pressed="'+((m.key||'none')===k)+'">'+l+'</button>').join('')+'</div>';
  h+='<p class="lab">How it appears</p><div class="pills" data-ik="anim">'+[['pop','Pop'],['fade','Fade'],['slide','Slide up'],['none','None']].map(([k,l])=>'<button type="button" data-v="'+k+'" aria-pressed="'+((it.anim||'pop')===k)+'">'+l+'</button>').join('')+'</div>';
  h+='<p class="lab">Movement</p><div class="pills" data-ik="move">'+Object.keys(MOVES).filter(k=>k!=='path').map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+((it.move||'none')===k)+'">'+MOVES[k]+'</button>').join('')+'</div>';
  if(it.move&&it.move!=='none')h+=RGI('md','Move time',5,200,Math.round((it.md||5)*10),1,'');
  h+='<p class="hint">Drag the box to move it. Drag the round corner handle to make it any size.</p>'+RGI('rot','Turn',-180,180,it.rot||0,1,'°')+common(it,s).replace(/<label class="ctl"><span>Size[\s\S]*?<\/label>/,'')+'</div>';return h}
function editSound(it,s){return '<div class="ied"><div class="skcur"><span style="font-size:26px">🔊</span><b>'+esc(it.name||'Sound')+'</b><button type="button" class="btn" data-skplay="1" style="width:auto;padding:7px 12px">▶ Play</button></div>'+
  RGI('vol','Volume',0,150,Math.round((it.vol==null?1:it.vol)*100),5,'%')+common(it,s)+'</div>'}
const _iu=itemsUI,_bi=bindItems;
itemsUI=function(s){const items=s.items||[],sel=items.find(x=>x.id===SELI);
  if(sel&&(sel.type==='anim'||sel.type==='box'||sel.type==='sound')){
    let h=addRow()+'<div class="pills">'+items.map((it,i)=>'<button type="button" data-seli="'+it.id+'" aria-pressed="'+(it.id===SELI)+'">'+(i+1)+'. '+esc(ITYPES[it.type]||it.type)+(it.type==='icon'?' '+it.icon:it.type==='anim'?' · '+esc((SA.list[it.a]||{}).name||''):it.type==='sound'?' · '+esc(it.name||''):'')+'</button>').join('')+'</div>';
    return h+(sel.type==='anim'?editAnim(sel,s):sel.type==='box'?editBox(sel,s):editSound(sel,s))}
  return addRow()+_iu(s).replace(/(<button type="button" data-seli="([^"]+)"[^>]*>\d+\. )undefined/g,'$1')};
bindItems=function(s){_bi(s);const box=$('ctrls'),sel=()=>(s.items||[]).find(x=>x.id===SELI);
  box.querySelectorAll('[data-skadd]').forEach(b=>b.onclick=()=>{const k=b.dataset.skadd;if(k==='assets'){const it=sel();if(it&&it.type==='anim'&&b.closest('.skcur'))swapAsset=it;else swapAsset=null;openAssets()}else if(k==='sound')openSounds();else addBox(k)});
  box.querySelectorAll('[data-sk]').forEach(r=>r.oninput=()=>{const it=sel();if(!it)return;const k=r.dataset.sk;let v=+r.value;r.parentNode.querySelector('b').textContent=v+(k==='spd'||k==='tsize'||k==='vol'||k==='bop'?'%':k==='rot'?'°':'');
    if(k==='spd'||k==='tsize'||k==='vol')v/=100;if(k==='md')v/=10;if(k==='bop')v=100-v;it[k]=v;render()});
  box.querySelectorAll('[data-swk] button').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;it[b.parentNode.dataset.swk]=b.dataset.v;render();ui(true)});
  box.querySelectorAll('[data-pk]').forEach(i=>{i.oninput=()=>{const it=sel();if(!it)return;it[i.dataset.pk]=i.value;render()};i.onchange=()=>ui(true)});
  box.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;it.skin=+b.dataset.skin;render();ui(true)});
  box.querySelectorAll('[data-sktg]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;const k=b.dataset.sktg;
    if(k==='paused'){if(!it.paused){const a=Math.max(0,localTime()-it.at);it.ft=a*(it.spd||1);it.fm=a;it.paused=true}else{it.paused=false;it.fm=null}}else it[k]=!it[k];render();ui(true)});
  box.querySelectorAll('[data-skm]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;const k=b.dataset.skm;
    if(k==='pick')pickMedia(it);else if(k==='rm'){if(it.media&&it.media.el&&it.media.el.pause)it.media.el.pause();it.media=null;it._cut=null;render();ui(true)}
    else if(k==='cut'){it.media.cut=!it.media.cut;if(it.media.cut&&!it._cut){$('busy').hidden=false;$('busyT').textContent='Removing background…';setTimeout(()=>{try{it._cut=autoCut(it.media.el,50)}catch(e){it._cut=null;it.media.cut=false;toast('Could not find a clear subject in this photo')}$('busy').hidden=true;render();ui(true)},60)}else{render();ui(true)}}});
  box.querySelectorAll('[data-skkey] button').forEach(b=>b.onclick=()=>{const it=sel();if(!it||!it.media)return;it.media.key=b.dataset.v;render();ui(true)});
  const pb=box.querySelector('[data-skplay]');if(pb)pb.onclick=()=>{const it=sel();if(it)playSound(it,0,null,true)}};
let swapAsset=null;
const _addAnim=addAnim;
function addAnimOrSwap(id){if(swapAsset){swapAsset.a=id;const A=SA.list[id];if(A.col)swapAsset.col=A.col;if(A.text!=null)swapAsset.text=A.text;swapAsset=null;render();ui(true);return}_addAnim(id)}

/* ---------- sounds and music ---------- */
let SFX=null;const bufs={};
async function sfxList(){if(SFX)return SFX;try{SFX=await (await fetch(SFXBASE+'/sfx.json')).json()}catch(e){SFX=[]}return SFX}
function AC(){const K=window.AudioContext||window.webkitAudioContext;if(!K)return null;actx=actx||new K();actx.resume().catch(()=>{});return actx}
async function loadBuf(it){if(bufs[it.key])return bufs[it.key];const c=AC();if(!c)return null;
  if(it.src==='music'){const b=await UMusic.render(it.music,Math.min(90,Math.max(8,total()+1)));return bufs[it.key]=b}
  const r=await fetch(SFXBASE+'/api/sfx?id='+encodeURIComponent(it.sid));if(!r.ok)throw new Error('net');return bufs[it.key]=await c.decodeAudioData(await r.arrayBuffer())}
const live=new Set();
async function playSound(it,offset,dest,preview){const c=AC();if(!c)return;let b;try{b=await loadBuf(it)}catch(e){if(preview)toast('Check your connection to play sounds');return}if(!b)return;
  const src=c.createBufferSource(),gn=c.createGain();src.buffer=b;gn.gain.value=it.vol==null?1:it.vol;src.connect(gn);gn.connect(c.destination);if(dest)try{gn.connect(dest)}catch(e){}
  try{src.start(0,Math.max(0,offset||0))}catch(e){}live.add(src);src.onended=()=>live.delete(src)}
function openSounds(){const o=sheet('<p class="hint">Loading sounds…</p>');o.querySelector('.skh b').textContent='Sounds & music';let tab='sfx',cat='All';
  const draw=async()=>{const L=await sfxList();const cats=['All',...new Set(L.map(x=>x.c))];
    let h='<div class="pills"><button type="button" data-tab="sfx" aria-pressed="'+(tab==='sfx')+'">Sound effects</button><button type="button" data-tab="music" aria-pressed="'+(tab==='music')+'">Music</button></div>';
    if(tab==='sfx'){h+='<div class="pills skcats">'+cats.map(c=>'<button type="button" data-c="'+esc(c)+'" aria-pressed="'+(c===cat)+'">'+esc(c)+'</button>').join('')+'</div><div class="sklist">'+
      (L.length?L.filter(x=>cat==='All'||x.c===cat).map(x=>'<div class="skrow"><button type="button" class="pbtn" data-pv="'+x.id+'">▶</button><b>'+esc(x.n)+'</b><button type="button" class="btn" data-add="'+x.id+'" style="width:auto;padding:7px 14px">Add</button></div>').join(''):'<p class="hint">Connect to the internet to load sound effects.</p>')+'</div>'}
    else h+='<div class="sklist">'+(window.UMusic?UMusic.tracks.map(t=>'<div class="skrow"><span style="width:30px;height:30px;border-radius:8px;background:'+t.col+'"></span><b>'+esc(t.name)+' <i>'+esc(t.mood)+'</i></b><button type="button" class="btn" data-mus="'+t.id+'" style="width:auto;padding:7px 14px">Add</button></div>').join(''):'')+'</div><p class="hint">Music starts at the beginning of the story and plays under everything.</p>';
    o.querySelector('.skb').innerHTML=h;
    o.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;draw()});
    o.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{live.forEach(x=>{try{x.stop()}catch(e){}});playSound({key:'s:'+b.dataset.pv,sid:b.dataset.pv,src:'sfx'},0,null,true)});
    o.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const x=L.find(y=>y.id===b.dataset.add);addSound({src:'sfx',sid:x.id,key:'s:'+x.id,name:x.n});o.hidden=true});
    o.querySelectorAll('[data-mus]').forEach(b=>b.onclick=()=>{const t=UMusic.tracks.find(y=>y.id===b.dataset.mus);addSound({src:'music',music:t.id,key:'m:'+t.id,name:t.name,vol:.5},true);o.hidden=true})};draw()}
function addSound(o,music){let s=music?slides[0]:slides[cur];if(!s){toast('Add a scene first');return}s.items=s.items||[];if(music)s.items=s.items.filter(x=>!(x.type==='sound'&&x.src==='music'));
  const it=Object.assign({id:uidI(),type:'sound',at:music?0:placeAt(s),vol:1},o);s.items.push(it);if(music){cur=0}SELI=it.id;OPEN.add('Text, characters & elements');loadBuf(it).catch(()=>{});ui(true);toast(music?'Music added':'Sound added')}
const _dings=dings;dings=function(a,b,dest){_dings(a,b,dest);if(b<=a)return;timeline().forEach(o=>(o.s.items||[]).forEach(it=>{if(it.type!=='sound')return;const at=o.start+it.at;if(at>=a&&at<b)playSound(it,0,dest)}))};
const _stop=stopAll;stopAll=function(){_stop();live.forEach(x=>{try{x.stop()}catch(e){}});live.clear();slides.forEach(s=>(s.items||[]).forEach(it=>{const v=it.media&&it.media.el;if(v&&v.pause)v.pause()}))};
/* music that began before the play point should still be heard when you press play mid-story */
const _play=play;play=function(){const was=playing;_play();if(!was&&playing){const tl=timeline();tl.forEach(o=>(o.s.items||[]).forEach(it=>{if(it.type==='sound'&&it.src==='music'){const at=o.start+it.at;if(tG>at+.05)playSound(it,tG-at)}}))}};

/* ---------- screen: + instead of the empty message ---------- */
const _ui=ui;ui=function(k){const y=window.scrollY,mn=document.querySelector('main'),my=mn?mn.scrollTop:0;_ui(k);if(k){window.scrollTo(0,y);if(mn)mn.scrollTop=my}const has=slides.length>0,e=$('empty');if(e)e.hidden=true;let p=$('skPlus');
  if(!p){p=document.createElement('button');p.type='button';p.id='skPlus';p.setAttribute('aria-label','Add');p.innerHTML='<span>+</span><b>Add photos, videos or a scene</b>';$('stage').appendChild(p);p.onclick=openAdd}
  p.classList.toggle('mini',has);const ab=$('addB');if(ab)ab.onclick=openAdd;const sec=document.querySelector('#ctrls .sec[data-t="Add"]');if(sec)bindAdd(sec,()=>{});
  if(k&&canvasPick){canvasPick=false;const ed=document.querySelector('#ctrls .ied');if(ed){const ta=ed.querySelector('textarea[data-it],input[data-it]');(ta||ed).scrollIntoView({block:'center',behavior:'smooth'});if(ta)setTimeout(()=>ta.focus({preventScroll:true}),400)}}};
window.addAnim=addAnimOrSwap;addAnim=addAnimOrSwap;
/* open with a ready-made story so there is something to see and change straight away */
async function starter(){if(slides.length||location.hash==='#new')return;
  const mk=async(scene,anims,words)=>{const c=sceneCanvas(scene),url=c.toDataURL('image/jpeg',.9),el=await mkImage(url);const s=newSlide(el,false,url,SCENES[scene][0]);s.motion='none';s.trans=slides.length?'fade':'cut';s.dur=4;slides.push(s);cur=slides.length-1;
    anims.forEach(([id,x,y,size,extra])=>{const A=SA.list[id];s.items.push(Object.assign({id:uidI(),type:'anim',a:id,at:0,x,y,size,rot:0,col:A.col||'#ffd23f',text:A.text||'',skin:0,spd:1,paused:false,ft:0,move:A.move||'none',md:5,flip:false},extra||{}))});
    if(words)s.items.push({id:uidI(),type:'box',at:.4,x:.5,y:.14,x2:.88,y2:.21,shape:'round',fill:'#ffffff',bop:92,bord:'#111111',bw:0,text:words,tcol:'#111111',tsize:1.6,col:'#ffd23f',anim:'pop',move:'none',md:5,spd:1,media:null});refreshThumb(s)};
  await mk('sky',[['w_sun',.8,.28,1.3],['w_cloud',.25,.32,1.2],['p_walk',.5,.7,2.4,{move:'lr',md:6}]],'It was a normal Monday…');
  if(slides.length>1)return;
  await mk('night',[['w_night',.7,.2,1.2],['p_think',.45,.72,2.4]],'Then one idea changed everything');
  await mk('grass',[['e_confetti',.5,.5,1],['p_cheer',.5,.68,2.6]],'And it worked! 🎉');
  cur=0;SELI=null;goto(0);ui();toast('Here is a sample story. Tap any box below to change it, or + to start your own.')}
setTimeout(()=>{starter().catch(()=>{})},700);
setTimeout(()=>ui(),0);
})();
