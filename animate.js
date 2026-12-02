/* Umacut Animate: turn saved designs into a video. Style packs, a video grid (your design is always top-left),
   camera moves, spotlight / ring / arrow highlights, reveals, looks, captions, transitions and a voice-over. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const easeOut=p=>1-Math.pow(1-p,3);
let toastT=0;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3200)}
const cv=$('cv'),g=cv.getContext('2d');
const P={fmt:'1080x1920',bg:'#efece6',pack:'',voice:null};
const FMT={'1080x1920':'9:16 TikTok / Reels','1080x1350':'4:5 post','1080x1080':'Square','1920x1080':'16:9 wide'};
let W=1080,H=1920,slides=[],cur=0,playing=false,tG=0,EXP=false,raf=0,lastTs=0,lastIdx=-1;
const BG={'#efece6':'Warm','#f3f6fa':'Mist','#f0f5ef':'Sage','#fbf1f1':'Blush','#e6e9ef':'Slate','#ffffff':'White'};
const COLS={'#ffd23f':'Yellow','#ff3b30':'Red','#22c55e':'Green','#ffffff':'White','#38bdf8':'Blue'};
const LAYOUTS={full:'Full',side:'Side by side',stack:'Stacked',grid4:'4 grid',corner:'Corner'};
const MOTIONS={none:'None',zoomin:'Slow zoom in',zoomout:'Zoom out',panL:'Pan left',panR:'Pan right',panUp:'Pan up',punch:'Punch in',spot:'Zoom to spot'};
const HLS={none:'None',spotlight:'Spotlight',ring:'Ring',arrow:'Arrow',box:'Box'};
const REVS={none:'None',fade:'Fade in',wipeup:'Wipe up',wipe:'Wipe across',rows:'Row by row'};
const LOOKS={clean:'Clean',docu:'Documentary',hype:'Hype'};
const TRANS={cut:'Cut',fade:'Fade',slide:'Slide',zoom:'Zoom',flash:'Flash',wipe:'Wipe'};
/* one-tap styles, based on how these kinds of videos are usually edited */
const PACKS={
 football:{n:'Football analysis',d:'Zoom to the key spot, spotlight it, then move on',set:{motion:['spot'],hl:'spotlight',reveal:'none',look:'clean',trans:'slide',dur:5}},
 econ:{n:'Economics',d:'Chart wipes in while the view slowly pushes in',set:{motion:['zoomin'],hl:'none',reveal:'wipeup',look:'clean',trans:'fade',dur:6}},
 docu:{n:'Documentary',d:'Slow pans and zooms, film look, soft fades',set:{motion:['zoomin','panR','zoomout','panL'],hl:'none',reveal:'fade',look:'docu',trans:'fade',dur:6}},
 faceless:{n:'Faceless video',d:'A new move every 4 seconds so it never feels still',set:{motion:['zoomin','panUp','zoomout','panR'],hl:'none',reveal:'fade',look:'clean',trans:'zoom',dur:4}},
 viral:{n:'Viral story',d:'Fast punch-ins, a flash on each cut, a little shake',set:{motion:['punch'],hl:'none',reveal:'none',look:'hype',trans:'flash',dur:3}},
 clean:{n:'Clean',d:'Simple slow zoom and fade',set:{motion:['zoomin'],hl:'none',reveal:'none',look:'clean',trans:'fade',dur:4}}};
function applyPack(id){const k=PACKS[id];if(!k)return;P.pack=id;slides.forEach((s,i)=>{const a=k.set;s.motion=a.motion[i%a.motion.length];s.hl=a.hl;s.reveal=a.reveal;s.look=a.look;s.trans=i?a.trans:'cut';s.dur=a.dur;if(a.hl!=='none'&&s.hx==null){s.hx=.5;s.hy=.4}});render();ui()}
function newSlide(el,isVideo,url,name){const s={id:Math.random().toString(36).slice(2),el,isVideo,url,name:name||'',dur:4,layout:'full',cells:[],motion:'zoomin',hl:'none',hx:.5,hy:.4,hr:.22,hcol:'#ffd23f',reveal:'none',look:'clean',trans:'fade',cap:''};
 const k=PACKS[P.pack];if(k){const i=slides.length,a=k.set;Object.assign(s,{motion:a.motion[i%a.motion.length],hl:a.hl,reveal:a.reveal,look:a.look,trans:a.trans,dur:a.dur})}
 if(!slides.length)s.trans='cut';return s}
/* ---------- loading media ---------- */
function mkVideo(url){const v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.muted=false;v.crossOrigin='anonymous';
 v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';document.body.appendChild(v);v.addEventListener('seeked',()=>{if(!playing&&!EXP)render()});v.src=url;v.load();return new Promise(res=>{v.onloadeddata=()=>{try{v.currentTime=.05}catch(e){}res(v)};v.onerror=()=>res(null)})}
function mkImage(url){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=url})}
async function addBlob(b,name){const url=URL.createObjectURL(b),isV=/^video/.test(b.type);const el=isV?await mkVideo(url):await mkImage(url);if(!el){toast('That file could not be opened');return null}
 const s=newSlide(el,isV,url,name);slides.push(s);cur=slides.length-1;return s}
/* ---------- layout: cell 0 is always your design (top-left) ---------- */
function cellsFor(l,w,h,gap){const hw=(w-gap)/2,hh=(h-gap)/2;
 if(l==='side')return [[0,0,hw,h],[hw+gap,0,hw,h]];
 if(l==='stack')return [[0,0,w,h*.5-gap/2],[0,h*.5+gap/2,w,h*.5-gap/2]];
 if(l==='grid4')return [[0,0,hw,hh],[hw+gap,0,hw,hh],[0,hh+gap,hw,hh],[hw+gap,hh+gap,hw,hh]];
 if(l==='corner'){const cw=w*.52,ch=Math.min(h*.34,cw*1.25);return [[w*.03,h*.03,cw,ch],[0,0,w,h]]}
 return [[0,0,w,h]]}
const needCells=l=>({full:0,side:1,stack:1,grid4:3,corner:1}[l]||0);
function rrect(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const dimsOf=el=>[el.videoWidth||el.naturalWidth||el.width||9,el.videoHeight||el.naturalHeight||el.height||16];
const ready=el=>el&&(el.tagName!=='VIDEO'||el.readyState>=2);
function vids(s){const a=[];if(s.isVideo&&s.el)a.push(s.el);s.cells.forEach(c=>{if(c&&c.kind==='video'&&c.el)a.push(c.el)});return a}
function durOf(s){const v=vids(s);if(v.length){const d=Math.max(...v.map(x=>isFinite(x.duration)?x.duration:0));if(d>0)return clamp(d,1,60)}return s.dur}
function timeline(){let t=0;return slides.map(s=>{const d=durOf(s),o={s,start:t,dur:d};t+=d;return o})}
/* ---------- drawing one slide at local time t ---------- */
let noiseC=null;function grain(c,a){if(!noiseC){noiseC=document.createElement('canvas');noiseC.width=noiseC.height=128;const n=noiseC.getContext('2d'),d=n.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}n.putImageData(d,0,0)}
 c.save();c.globalAlpha=a;c.fillStyle=c.createPattern(noiseC,'repeat');c.fillRect(0,0,W,H);c.restore()}
function drawFit(c,el,x,y,w,h,mode,z){const [iw,ih]=dimsOf(el),k=mode==='cover'?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih),dw=iw*k*(z||1),dh=ih*k*(z||1);c.drawImage(el,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function drawDesign(c,s,r,t,d,lay){
 const [rx,ry,rw,rh]=r,el=s.el;c.save();rrect(c,rx,ry,rw,rh,lay==='full'?0:W*.03);c.clip();c.fillStyle='#e9e6df';c.fillRect(rx,ry,rw,rh);
 if(!ready(el)){c.restore();return}
 const [iw,ih]=dimsOf(el),ar=iw/ih,rar=rw/rh,cover=lay==='full'&&Math.abs(ar-rar)/rar<.25,k=cover?Math.max(rw/iw,rh/ih):Math.min(rw/iw,rh/ih),dw=iw*k,dh=ih*k,x0=rx+(rw-dw)/2,y0=ry+(rh-dh)/2;
 const p=clamp(t/d,0,1),e=ease(p);let z=1,px=0,py=0,m=0;
 switch(s.motion){case 'zoomin':z=1+.14*e;break;case 'zoomout':z=1.14-.14*e;break;case 'panL':z=1.12;px=(.5-e)*rw*.1;break;case 'panR':z=1.12;px=(e-.5)*rw*.1;break;case 'panUp':z=1.12;py=(.5-e)*rh*.1;break;
  case 'punch':z=1+.2*easeOut(clamp(t/.35,0,1))+.04*p;break;case 'spot':z=1+.55*ease(clamp(t/1.4,0,1))+.05*p;m=1;break}
 if(s.hl!=='none'&&s.motion!=='spot')m=.5;
 const fx=x0+s.hx*dw,fy=y0+s.hy*dh,cx=rx+rw/2,cy=ry+rh/2,mm=m?clamp((z-1)*3,0,1)*m:0;
 /* reveal */
 const rp=ease(clamp((t-.15)/1.5,0,1));c.save();
 if(s.reveal==='wipeup'){c.beginPath();c.rect(rx,ry+rh*(1-rp),rw,rh*rp);c.clip()}else if(s.reveal==='wipe'){c.beginPath();c.rect(rx,ry,rw*rp,rh);c.clip()}else if(s.reveal==='fade')c.globalAlpha=rp;
 const draw=()=>{c.save();c.translate(cx+px,cy+py);c.scale(z,z);c.translate(-(cx+(fx-cx)*mm),-(cy+(fy-cy)*mm));c.drawImage(el,x0,y0,dw,dh);c.restore()};
 if(s.reveal==='rows'){const n=6;for(let i=0;i<n;i++){const a=clamp((t-.15-i*.28)/.35,0,1);if(a<=0)continue;c.save();c.globalAlpha=a;c.beginPath();c.rect(rx,ry+rh*i/n,rw,rh/n+1);c.clip();draw();c.restore()}}else draw();
 c.restore();
 /* highlight: moves with the zoom so it stays on the spot */
 if(s.hl!=='none'){const ha=clamp((t-.5)/.45,0,1);if(ha>0){c.save();c.translate(cx+px,cy+py);c.scale(z,z);c.translate(-(cx+(fx-cx)*mm),-(cy+(fy-cy)*mm));
   const R=Math.min(rw,rh)*s.hr,col=s.hcol;c.lineCap='round';c.lineJoin='round';
   if(s.hl==='spotlight'){c.fillStyle='rgba(0,0,0,'+.58*ha+')';c.beginPath();c.rect(rx-rw,ry-rh,rw*3,rh*3);c.arc(fx,fy,R,0,7,true);c.fill('evenodd');c.strokeStyle=col;c.globalAlpha=ha;c.lineWidth=R*.07;c.beginPath();c.arc(fx,fy,R,0,7);c.stroke()}
   else if(s.hl==='ring'){const pr=R*(1+.07*Math.sin(t*6));c.globalAlpha=ha;c.strokeStyle=col;c.lineWidth=R*.12;c.beginPath();c.arc(fx,fy,pr,0,7);c.stroke();c.globalAlpha=ha*.35;c.lineWidth=R*.05;c.beginPath();c.arc(fx,fy,pr*1.3+((t*40)%R*.3),0,7);c.stroke()}
   else if(s.hl==='arrow'){const ap=ease(clamp((t-.5)/.8,0,1)),ex=fx-R*.95,ey=fy-R*.75,sx=fx-R*3.4,sy=fy-R*3,x=sx+(ex-sx)*ap,y=sy+(ey-sy)*ap;c.globalAlpha=Math.min(1,ha*2);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=R*.14;c.beginPath();c.moveTo(sx,sy);c.lineTo(x,y);c.stroke();
    const a=Math.atan2(ey-sy,ex-sx),hl=R*.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-hl*Math.cos(a-.5),y-hl*Math.sin(a-.5));c.lineTo(x-hl*Math.cos(a+.5),y-hl*Math.sin(a+.5));c.closePath();c.fill()}
   else if(s.hl==='box'){const bw=R*2.3*ease(ha),bh=R*1.6*ease(ha);c.strokeStyle=col;c.lineWidth=R*.1;c.globalAlpha=ha;rrect(c,fx-bw/2,fy-bh/2,bw,bh,R*.15);c.stroke()}
   c.restore()}}
 if(!EXP&&!playing&&s.hl!=='none'&&s===slides[cur]){c.fillStyle='rgba(255,255,255,.9)';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(fx,fy,W*.012,0,7);c.fill();c.stroke()}
 c.restore()}
function drawMedia(c,s,i,r,t,d,lay){const [rx,ry,rw,rh]=r,cell=s.cells[i-1];c.save();rrect(c,rx,ry,rw,rh,lay==='full'?0:W*.03);c.clip();
 if(cell&&ready(cell.el)){const z=cell.kind==='image'?1+.05*clamp(t/d,0,1):1;drawFit(c,cell.el,rx,ry,rw,rh,'cover',z)}
 else{c.fillStyle='#dcd8cf';c.fillRect(rx,ry,rw,rh);if(!EXP){c.fillStyle='#8b847b';c.font='600 '+Math.round(W*.04)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(cell?'Loading…':'Add video',rx+rw/2,ry+rh/2)}}
 c.restore()}
function caption(c,s,t){const txt=(s.cap||'').trim();if(!txt||t<.25)return;const pop=1+.18*(1-easeOut(clamp((t-.25)/.25,0,1))),fs=W*.075;c.save();c.font='800 '+Math.round(fs)+'px Anton,Impact,system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';
 const sp=c.measureText(' ').width,words=[];let on=false;txt.split(/\s+/).forEach(w=>{const a=w.startsWith('*'),b=w.endsWith('*')&&w.length>1;if(a)on=true;words.push({t:w.replace(/\*/g,'').toUpperCase(),h:on});if(b)on=false});
 const L=[[]];let lw=0;const maxW=W*.86;words.forEach(w=>{const ww=c.measureText(w.t).width;if(lw+ww>maxW&&L[L.length-1].length){L.push([]);lw=0}L[L.length-1].push(w);lw+=ww+sp});
 const lh=fs*1.1,cy=H*.8-(L.length-1)*lh/2;c.translate(W/2,H*.8);c.scale(pop,pop);c.translate(-W/2,-H*.8);
 L.forEach((ln,i)=>{const tw=ln.reduce((a,w)=>a+c.measureText(w.t).width,0)+sp*(ln.length-1);let x=W/2-tw/2;const y=cy+i*lh;ln.forEach(w=>{c.lineWidth=fs*.2;c.strokeStyle='#000';c.strokeText(w.t,x,y);c.fillStyle=w.h?'#ffd23f':'#fff';c.fillText(w.t,x,y);x+=c.measureText(w.t).width+sp})});c.restore()}
function drawSlide(c,s,t,d){
 const lay=s.layout,gap=lay==='full'?0:W*.022;c.save();c.fillStyle=P.bg;c.fillRect(0,0,W,H);
 if(s.look==='hype'&&t<.5){const k=1-t/.5;c.translate(Math.sin(t*90)*W*.008*k,Math.cos(t*80)*W*.006*k)}
 const cells=cellsFor(lay,W,H,gap),order=cells.map((_,i)=>i).slice(1).concat([0]);
 order.forEach(i=>{if(i===0)drawDesign(c,s,cells[0],t,d,lay);else drawMedia(c,s,i,cells[i],t,d,lay)});
 if(lay==='corner'){c.save();c.strokeStyle='#fff';c.lineWidth=W*.006;rrect(c,cells[0][0],cells[0][1],cells[0][2],cells[0][3],W*.03);c.stroke();c.restore()}
 if(s.look==='docu'){const gr=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='rgba(120,78,25,.07)';c.fillRect(0,0,W,H);grain(c,.07);c.fillStyle='#000';c.fillRect(0,0,W,H*.045);c.fillRect(0,H*.955,W,H*.045)}
 if(s.look==='hype'&&t<.28){c.fillStyle='rgba(255,255,255,'+.55*(1-t/.28)+')';c.fillRect(0,0,W,H)}
 c.restore();caption(c,s,t)}
/* ---------- the frame at global time ---------- */
const cA=document.createElement('canvas'),cB=document.createElement('canvas');
function frameAt(tg){const tl=timeline();if(!tl.length)return null;let i=tl.findIndex(o=>tg<o.start+o.dur);if(i<0)i=tl.length-1;const o=tl[i];return {i,t:clamp(tg-o.start,0,o.dur),o,tl}}
function render(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const f=frameAt(tG);if(!f){g.fillStyle=P.bg;g.fillRect(0,0,W,H);return}
 const {i,t,o,tl}=f,s=o.s,TRN=.5;
 if(i>0&&s.trans!=='cut'&&t<TRN){const q=ease(t/TRN),pv=tl[i-1];[cA,cB].forEach(x=>{x.width=W;x.height=H});const a=cA.getContext('2d'),b=cB.getContext('2d');
  const sg=g;drawSlideTo(b,pv.s,pv.dur,pv.dur);drawSlideTo(a,s,t,o.dur);
  if(s.trans==='fade'){g.drawImage(cB,0,0);g.globalAlpha=q;g.drawImage(cA,0,0);g.globalAlpha=1}
  else if(s.trans==='slide'){g.drawImage(cB,-q*W,0);g.drawImage(cA,(1-q)*W,0)}
  else if(s.trans==='zoom'){g.drawImage(cB,0,0);g.save();g.globalAlpha=q;g.translate(W/2,H/2);const z=1.25-.25*q;g.scale(z,z);g.translate(-W/2,-H/2);g.drawImage(cA,0,0);g.restore()}
  else if(s.trans==='flash'){g.drawImage(q<.5?cB:cA,0,0);g.fillStyle='rgba(255,255,255,'+(1-Math.abs(q-.5)*2)*.9+')';g.fillRect(0,0,W,H)}
  else if(s.trans==='wipe'){g.drawImage(cB,0,0);g.save();g.beginPath();g.rect(0,0,W*q,H);g.clip();g.drawImage(cA,0,0);g.restore()}
  else g.drawImage(cA,0,0)}
 else drawSlideTo(g,s,t,o.dur)}
function drawSlideTo(c,s,t,d){drawSlide(c,s,t,d)}
/* ---------- playback ---------- */
function syncVideos(f,seek){const tl=f.tl;tl.forEach((o,k)=>vids(o.s).forEach(v=>{if(k!==f.i){if(!v.paused)v.pause();return}
 if(seek||Math.abs(v.currentTime-f.t)>.4){try{v.currentTime=Math.min(f.t,(v.duration||f.t)-.01)}catch(e){}}
 if(playing){if(v.paused){v.muted=false;v.play().catch(()=>{})}}else if(!v.paused)v.pause()}))}
function total(){return timeline().reduce((a,o)=>a+o.dur,0)}
function fmtT(x){x=Math.max(0,x);return Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')}
let voiceEl=null;
function loop(ts){if(!playing)return;const dt=lastTs?(ts-lastTs)/1000:0;lastTs=ts;tG+=dt;const T=total();if(tG>=T){playing=false;tG=0;setPlay();stopAll();render();syncUI();return}
 const f=frameAt(tG);const ch=f.i!==lastIdx;lastIdx=f.i;if(ch){cur=f.i;ui(true)}syncVideos(f,ch);render();syncUI();raf=requestAnimationFrame(loop)}
function stopAll(){slides.forEach(s=>vids(s).forEach(v=>v.pause()));if(voiceEl)voiceEl.pause()}
function setPlay(){$('play').textContent=playing?'❚❚':'▶'}
function play(){if(!slides.length){toast('Add a design first');return}if(playing){playing=false;stopAll();setPlay();render();return}
 if(tG>=total()-.05)tG=0;playing=true;lastTs=0;lastIdx=-1;setPlay();if(voiceEl){voiceEl.currentTime=tG;voiceEl.play().catch(()=>{})}raf=requestAnimationFrame(loop)}
function syncUI(){const T=total()||1;$('scrub').value=Math.round(tG/T*1000);$('tm').textContent=fmtT(tG)+' / '+fmtT(T)}
function goto(tg){tG=clamp(tg,0,Math.max(0,total()-.001));const f=frameAt(tG);if(f){cur=f.i;lastIdx=f.i;syncVideos(f,true)}render();syncUI();ui(true)}
$('play').onclick=play;$('scrub').oninput=e=>{if(playing){playing=false;stopAll();setPlay()}goto(+e.target.value/1000*total())};
function fit(){const box=$('stage'),aw=box.clientWidth-16,ah=Math.min(innerHeight*.46,540),sc=Math.min(aw/W,ah/H);cv.style.width=Math.floor(W*sc)+'px';cv.style.height=Math.floor(H*sc)+'px'}
function setFmt(f){P.fmt=f;const p=f.split('x').map(Number);W=p[0];H=p[1];cv.width=W;cv.height=H;fit();render()}
addEventListener('resize',fit);
/* tap the design to place the highlight */
cv.addEventListener('pointerdown',e=>{if(playing||!slides.length)return;const s=slides[cur];if(!s||s.hl==='none')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,cell=cellsFor(s.layout,W,H,s.layout==='full'?0:W*.022)[0];
 if(x<cell[0]||x>cell[0]+cell[2]||y<cell[1]||y>cell[1]+cell[3])return;const [iw,ih]=dimsOf(s.el),rar=cell[2]/cell[3],ar=iw/ih,cover=s.layout==='full'&&Math.abs(ar-rar)/rar<.25,k=cover?Math.max(cell[2]/iw,cell[3]/ih):Math.min(cell[2]/iw,cell[3]/ih),dw=iw*k,dh=ih*k,x0=cell[0]+(cell[2]-dw)/2,y0=cell[1]+(cell[3]-dh)/2;
 s.hx=clamp((x-x0)/dw,0,1);s.hy=clamp((y-y0)/dh,0,1);const tl=timeline();goto(tl[cur]?tl[cur].start+.2:0)});
/* ---------- controls ---------- */
const OPEN=new Set(['Style']);
const PL=(id,o,v)=>'<div class="pills" data-id="'+id+'">'+Object.keys(o).map(k=>'<button type="button" data-v="'+esc(k)+'" aria-pressed="'+(String(k)===String(v))+'">'+o[k]+'</button>').join('')+'</div>';
const SW=(id,o,v)=>'<div class="sw" data-id="'+id+'">'+Object.keys(o).map(k=>'<button type="button" data-v="'+k+'" style="background:'+k+'" aria-label="'+o[k]+'" aria-pressed="'+(k===v)+'"></button>').join('')+'</div>';
const RG=(id,l,mn,mx,v,st,u)=>'<label class="ctl"><span>'+l+'<b>'+v+(u||'')+'</b></span><input type="range" data-id="'+id+'" min="'+mn+'" max="'+mx+'" step="'+(st||1)+'" value="'+v+'"></label>';
const SECT=(t,h)=>'<section class="sec'+(OPEN.has(t)?' open':'')+'" data-t="'+t+'"><h3>'+t+'</h3><div class="b">'+h+'</div></section>';
function cellRows(s){const n=needCells(s.layout);if(!n)return '<p class="hint">Full screen shows only your design. Pick a grid to add your camera or other videos next to it.</p>';
 let h='<p class="hint">Your design sits in the top-left box. Fill the other boxes:</p>';
 for(let i=1;i<=n;i++){const c=s.cells[i-1];h+='<div class="cellrow"><b>Box '+(i+1)+(c?' · '+(c.kind==='video'?'Video':'Photo'):'')+'</b><label class="rec">🎥 Record<input type="file" accept="video/*" capture="user" data-cell="'+(i-1)+'" hidden></label><label>Choose<input type="file" accept="video/*,image/*" data-cell="'+(i-1)+'" hidden></label>'+(c?'<button type="button" data-rm="'+(i-1)+'">Remove</button>':'')+'</div>'}
 return h}
function ui(keep){const box=$('ctrls');const has=slides.length>0;$('empty').hidden=has;
 const st=$('strip');st.innerHTML=slides.map((s,i)=>'<button type="button" class="th" data-i="'+i+'" aria-pressed="'+(i===cur)+'">'+(s.isVideo?'<video src="'+s.url+'" muted playsinline></video>':'<img src="'+s.url+'" alt="">')+'<i>'+(i+1)+'</i></button>').join('')+'<button type="button" class="add" id="addB" aria-label="Add a design">+</button>';
 st.querySelectorAll('.th').forEach(b=>b.onclick=()=>{const tl=timeline();cur=+b.dataset.i;goto(tl[cur].start)});$('addB').onclick=openLib;
 if(!has){box.innerHTML=SECT('Style','<p class="hint">Add a design to start.</p>');bindAcc();return}
 const s=slides[cur];const vdur=vids(s).length;
 box.innerHTML=
  SECT('Style','<p class="hint">Tap a style to set it on every design. You can fine-tune each one below.</p><div class="packs">'+Object.keys(PACKS).map(k=>'<button type="button" class="pk" data-pack="'+k+'" aria-pressed="'+(P.pack===k)+'"><b>'+PACKS[k].n+'</b><small>'+PACKS[k].d+'</small></button>').join('')+'</div>')
 +SECT('Video grid','<p class="lab">Layout for design '+(cur+1)+'</p>'+PL('layout',LAYOUTS,s.layout)+cellRows(s))
 +SECT('Move and highlight','<p class="lab">Camera move</p>'+PL('motion',MOTIONS,s.motion)+'<p class="lab">Highlight (tap the design to place it)</p>'+PL('hl',HLS,s.hl)+(s.hl!=='none'?SW('hcol',COLS,s.hcol)+RG('hr','Size',8,45,Math.round(s.hr*100),1,'%'):'')+'<p class="lab">Appear</p>'+PL('reveal',REVS,s.reveal))
 +SECT('Words','<label class="ctl"><span>Caption</span><textarea rows="2" data-id="cap" placeholder="Put *stars* around words to colour them">'+esc(s.cap)+'</textarea></label>')
 +SECT('Timing and look',(vdur?'<p class="hint">This design has a video, so it lasts as long as the video ('+fmtT(durOf(s))+').</p>':RG('dur','How long',2,12,s.dur,.5,'s'))+'<p class="lab">Look</p>'+PL('look',LOOKS,s.look)+'<p class="lab">Change into this design</p>'+PL('trans',TRANS,s.trans))
 +SECT('Project','<p class="lab">Size</p>'+PL('fmt',FMT,P.fmt)+'<p class="lab">Grid background</p>'+SW('bg',BG,P.bg)+'<p class="lab">Voice-over</p><div class="cellrow"><b id="voN">'+(P.voice?'✓ Added':'None')+'</b><button type="button" class="rec" id="voRec">🎙 Record</button><label>Choose<input type="file" accept="audio/*,video/*" id="voFile" hidden></label>'+(P.voice?'<button type="button" id="voRm">Remove</button>':'')+'</div>'
  +'<div class="pills"><button type="button" data-act="left">◀ Move</button><button type="button" data-act="right">Move ▶</button><button type="button" data-act="dup">Duplicate</button><button type="button" data-act="del">Delete design</button></div>');
 bindAcc();bindCtl(s)}
function bindAcc(){document.querySelectorAll('#ctrls .sec').forEach(x=>x.querySelector('h3').onclick=()=>{const o=x.classList.toggle('open');if(o)OPEN.add(x.dataset.t);else OPEN.delete(x.dataset.t)})}
function bindCtl(s){const box=$('ctrls');
 box.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>applyPack(b.dataset.pack));
 box.querySelectorAll('.pills[data-id]').forEach(p=>p.querySelectorAll('button[data-v]').forEach(b=>b.onclick=()=>{const id=p.dataset.id,v=b.dataset.v;
  if(id==='fmt'){setFmt(v);ui();return}
  s[id]=v;if(id==='layout'){s.cells.length=Math.min(s.cells.length,needCells(v))}if(id==='hl'&&v!=='none'&&s.hx==null){s.hx=.5;s.hy=.4}P.pack='';
  const tl=timeline();if(id==='motion'||id==='hl'||id==='reveal'||id==='look'||id==='trans')goto(tl[cur].start+(id==='trans'?0:1.2));else{render()}ui()}));
 box.querySelectorAll('.sw[data-id] button').forEach(b=>b.onclick=()=>{const id=b.dataset.id||b.parentNode.dataset.id;if(id==='bg')P.bg=b.dataset.v;else s[id]=b.dataset.v;render();ui()});
 box.querySelectorAll('input[type=range][data-id]').forEach(r=>r.oninput=()=>{const id=r.dataset.id;s[id]=id==='hr'?+r.value/100:+r.value;r.parentNode.querySelector('b').textContent=r.value+(id==='hr'?'%':id==='dur'?'s':'');render();syncUI()});
 box.querySelectorAll('textarea[data-id]').forEach(r=>r.oninput=()=>{s[r.dataset.id]=r.value;const tl=timeline();if(tG<tl[cur].start+.6)tG=tl[cur].start+.8;render()});
 box.querySelectorAll('input[data-cell]').forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];inp.value='';if(!f)return;const i=+inp.dataset.cell,url=URL.createObjectURL(f);
  if(/^image\//.test(f.type)){const im=await mkImage(url);if(im)s.cells[i]={kind:'image',el:im}}else{const v=await mkVideo(url);if(v){v.loop=false;s.cells[i]={kind:'video',el:v}}}
  const tl=timeline();goto(tl[cur].start);ui()});
 box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const c=s.cells[+b.dataset.rm];if(c&&c.el&&c.el.pause)c.el.pause();s.cells[+b.dataset.rm]=null;render();ui()});
 box.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;if(a==='del'){stopAll();slides.splice(cur,1);cur=Math.max(0,Math.min(cur,slides.length-1))}
  else if(a==='dup'){const c=Object.assign({},s,{id:Math.random().toString(36).slice(2),cells:s.cells.slice()});slides.splice(cur+1,0,c);cur++}
  else if(a==='left'&&cur>0){[slides[cur-1],slides[cur]]=[slides[cur],slides[cur-1]];cur--}else if(a==='right'&&cur<slides.length-1){[slides[cur+1],slides[cur]]=[slides[cur],slides[cur+1]];cur++}
  tG=0;goto(timeline()[cur]?timeline()[cur].start:0)});
 const vf=$('voFile');if(vf)vf.onchange=()=>{const f=vf.files[0];vf.value='';if(f)setVoice(f)};const vr=$('voRm');if(vr)vr.onclick=()=>{P.voice=null;if(voiceEl){voiceEl.pause();voiceEl=null}ui()};
 const rb=$('voRec');if(rb)rb.onclick=recVoice}
/* voice-over */
function setVoice(f){P.voice=f;if(voiceEl)voiceEl.pause();voiceEl=new Audio(URL.createObjectURL(f));voiceEl.preload='auto';ui();toast('Voice-over added')}
let recM=null;
async function recVoice(){const b=$('voRec');if(recM){recM.stop();return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[],m=new MediaRecorder(st);recM=m;m.ondataavailable=e=>e.data.size&&parts.push(e.data);
  m.onstop=()=>{st.getTracks().forEach(t=>t.stop());recM=null;const type=m.mimeType||'audio/mp4';const f=new File(parts,'voice.'+(type.includes('mp4')?'m4a':'webm'),{type});if(f.size>1500)setVoice(f);else{toast('Recording was empty');ui()}};
  m.start(250);b.textContent='■ Stop';toast('Recording… tap Stop when done. Playing the video first helps you time it.')}catch(e){toast('Allow the microphone to record a voice-over')}}
/* ---------- library picker ---------- */
let pick=new Set(),LIBS=[];
async function openLib(){$('lib').hidden=false;pick=new Set();LIBS=await UMALIB.all();drawLib()}
function drawLib(){const box=$('libg');if(!LIBS.length){box.innerHTML='<p class="hint" style="grid-column:1/-1">Nothing saved yet. Make a design in Templates and tap Save. Or add photos from your phone below.</p>';return}
 box.innerHTML=LIBS.map(o=>{const u=o._u||(o._u=URL.createObjectURL(o.blob));return '<button type="button" class="lt" data-id="'+o.id+'" aria-pressed="'+pick.has(o.id)+'">'+(/^video/.test(o.type)?'<video src="'+u+'" muted playsinline></video>':'<img src="'+u+'" alt="">')+'<i>✓</i><u data-del="'+o.id+'" role="button" aria-label="Delete">✕</u></button>'}).join('');
 box.querySelectorAll('.lt').forEach(b=>b.onclick=async e=>{const d=e.target.closest('[data-del]');if(d){await UMALIB.del(d.dataset.del);LIBS=LIBS.filter(x=>x.id!==d.dataset.del);pick.delete(d.dataset.del);drawLib();return}const id=b.dataset.id;if(pick.has(id))pick.delete(id);else pick.add(id);b.setAttribute('aria-pressed',String(pick.has(id)))})}
$('libX').onclick=()=>$('lib').hidden=true;
$('libOk').onclick=async()=>{const ids=[...pick];if(!ids.length){toast('Tap the designs you want');return}$('lib').hidden=true;
 for(const o of LIBS.filter(x=>ids.includes(x.id)).sort((a,b)=>a.t-b.t))await addBlob(o.blob,o.name);if(slides.length===ids.length&&P.pack)applyPack(P.pack);goto(0);ui()};
$('fImp').onchange=async e=>{const fs=[...e.target.files];e.target.value='';$('lib').hidden=true;for(const f of fs)await addBlob(f,f.name);goto(0);ui()};
$('emptyAdd').onclick=openLib;
/* ---------- save ---------- */
async function deliver(blob,name){if(window.toPhotosBlob&&await toPhotosBlob(blob))return 'photos';const file=new File([blob],name,{type:blob.type});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return 'shared'}}catch(e){if(e.name==='AbortError')return 'cancelled'}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return 'downloaded'}
const MSG={photos:'Saved to Photos',shared:'Done. Choose "Save Video" to keep it.',downloaded:'Saved to your Downloads.',cancelled:'Not saved. Tap Save video to try again.'};
let actx=null;
async function exportVideo(){if(!slides.length){toast('Add a design first');return null}
 if(!window.MediaRecorder||!cv.captureStream){toast('This browser cannot make videos. Use Safari or Chrome.');return null}
 if(playing){playing=false;stopAll();setPlay()}EXP=true;$('busy').hidden=false;
 const AC=window.AudioContext||window.webkitAudioContext;actx=actx||(AC?new AC():null);const dest=actx?actx.createMediaStreamDestination():null;
 if(actx){await actx.resume().catch(()=>{});slides.forEach(s=>vids(s).forEach(v=>{if(!v._n){try{v._n=actx.createMediaElementSource(v);v._n.connect(actx.destination)}catch(e){}}if(v._n&&dest)try{v._n.connect(dest)}catch(e){}}))}
 let vsrc=null;if(P.voice&&actx){try{const buf=await actx.decodeAudioData(await P.voice.arrayBuffer());vsrc=actx.createBufferSource();vsrc.buffer=buf;vsrc.connect(dest)}catch(e){vsrc=null}}
 const T=total(),st=cv.captureStream(30);if(dest)dest.stream.getAudioTracks().forEach(t=>st.addTrack(t));
 const mt=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'',r=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:8e6}:undefined),parts=[];
 r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};tG=0;lastIdx=-1;playing=true;render();r.start(500);if(vsrc)vsrc.start();
 const t0=performance.now();
 await new Promise(res=>{const f=()=>{tG=Math.min(T-.001,(performance.now()-t0)/1000);const fr=frameAt(tG);const ch=fr.i!==lastIdx;lastIdx=fr.i;syncVideos(fr,ch);render();$('busyT').textContent='Making your video… '+Math.round(tG/T*100)+'%';if((performance.now()-t0)/1000>=T)res();else requestAnimationFrame(f)};requestAnimationFrame(f)});
 playing=false;stopAll();if(vsrc)try{vsrc.stop()}catch(e){}
 slides.forEach(s=>vids(s).forEach(v=>{if(v._n&&dest)try{v._n.disconnect(dest)}catch(e){}}));
 await new Promise(res=>{r.onstop=res;r.stop()});st.getTracks().forEach(t=>t.stop());EXP=false;$('busy').hidden=true;tG=0;render();syncUI();setPlay();
 return new Blob(parts,{type:r.mimeType||mt||'video/mp4'})}
$('save').onclick=async()=>{const b=await exportVideo();if(!b)return;const ext=b.type.indexOf('mp4')>-1?'mp4':'webm';window.__lastExport=b;
 try{UMALIB.add(b,'Animated video','animate')}catch(e){}
 toast(MSG[await deliver(b,'umacut-animate-'+Date.now()+'.'+ext)]||'Done.')};
/* ---------- start ---------- */
(async function(){setFmt('1080x1920');ui();syncUI();
 if(location.hash==='#new'){const all=await UMALIB.all();if(all[0]){await addBlob(all[0].blob,all[0].name);history.replaceState(null,'','/animate.html');goto(0);ui();toast('Your design is ready. Pick a style below.');return}}
 if(!slides.length){const all=await UMALIB.all();if(!all.length)$('empty').hidden=false}
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))})();
