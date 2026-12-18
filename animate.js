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
function newSlide(el,isVideo,url,name){const s={id:Math.random().toString(36).slice(2),el,isVideo,url,name:name||'',dur:4,layout:'full',cells:[],motion:'zoomin',hl:'none',hx:.5,hy:.4,hr:.22,hcol:'#ffd23f',reveal:'none',look:'clean',trans:'fade',cap:'',items:[]};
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
 c.restore();drawItems(c,s,t);caption(c,s,t)}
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
function loop(ts){if(!playing)return;const dt=lastTs?(ts-lastTs)/1000:0;lastTs=ts;const tPrev=tG;tG+=dt;dings(tPrev,tG);const T=total();if(tG>=T){playing=false;tG=0;setPlay();stopAll();render();syncUI();return}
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
/* ---------- items: arrows, labels, notifications and icons (drawn on top of the design) ---------- */
const ICONS=['✅','❌','⚠️','❓','❗','💡','🔥','⭐','🏆','🎯','⚽','🥅','🟨','🟥','🔄','📈','📉','💰','💵','💳','🏦','🛒','⛽','🏠','🚗','✈️','📍','🌍','⏱️','📅','🔔','📢','🚨','🔒','📱','💬','📸','🎥','👀','👉','👈','👆','👇','👍','👎','❤️','💔','😂','😱','🤯','😡','🤔','🙏','💯','🆕','🔴'];
const NAPPS={msg:{n:'Messages',c:'#34c759',g:'💬'},chat:{n:'Chat',c:'#1fa855',g:'📞'},bank:{n:'Bank alert',c:'#0f62fe',g:'₦'},news:{n:'Breaking news',c:'#e11d2e',g:'📰'},mail:{n:'Mail',c:'#1e88e5',g:'✉️'},remind:{n:'Reminder',c:'#ff9500',g:'⏰'},social:{n:'Social',c:'#d6246e',g:'❤️'},score:{n:'Live score',c:'#16a34a',g:'⚽'}};
const ICOLS={'#ffd23f':'Yellow','#ff3b30':'Red','#22c55e':'Green','#2563eb':'Blue','#ffffff':'White','#111111':'Black'};
const ITYPES={arrow:'Arrow',label:'Label',note:'Notification',icon:'Icon'};
let SELI=null,idrag=null;
const lumI=c=>{const m=String(c).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);return m?(parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11)/255:.5};
const inkOn=c=>lumI(c)>.6?'#111111':'#ffffff';
const backOut=p=>{const k=1.7;p-=1;return p*p*((k+1)*p+k)+1};
function wrapT(c,t,maxW){const out=[];String(t||'').split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const tt=line?line+' '+w:w;if(c.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt});out.push(line)});return out}
function newItem(type,s,at){const id=Math.random().toString(36).slice(2,8);
 const b={id,type,at,col:'#ffd23f',size:1};
 if(type==='arrow')Object.assign(b,{x:.22,y:.62,x2:.48,y2:.42,style:'curve'});
 if(type==='label')Object.assign(b,{x:.5,y:.3,x2:.62,y2:.48,style:'tag',text:'Key moment',col:'#ffd23f'});
 if(type==='note')Object.assign(b,{x:.5,y:.05,app:'msg',title:'Mum',msg:'Have you seen this?? 😱',time:'now',ding:true,col:'#ffffff'});
 if(type==='icon')Object.assign(b,{x:.75,y:.3,icon:'🔥',style:'badge',motion:'pop'});
 return b}
function pillsI(k,o,v){return '<div class="pills" data-ik="'+k+'">'+Object.keys(o).map(x=>'<button type="button" data-v="'+esc(x)+'" aria-pressed="'+(String(x)===String(v))+'">'+o[x]+'</button>').join('')+'</div>'}
function drawArrow(c,it,a,u){const e=easeOut(clamp(a/.6,0,1));if(e<=0)return;const x1=it.x*W,y1=it.y*H,x2=it.x2*W,y2=it.y2*H,lw=u*16*it.size;
 const cx=(x1+x2)/2-(y2-y1)*.35,cy=(y1+y2)/2+(x2-x1)*.35,curve=it.style!=='straight';
 const pt=q=>curve?[(1-q)*(1-q)*x1+2*(1-q)*q*cx+q*q*x2,(1-q)*(1-q)*y1+2*(1-q)*q*cy+q*q*y2]:[x1+(x2-x1)*q,y1+(y2-y1)*q];
 const N=28,pts=[];for(let i=0;i<=N;i++)pts.push(pt(e*i/N));const [ex,ey]=pts[N],[px,py]=pts[N-1],ang=Math.atan2(ey-py,ex-px),hl=lw*2.6;
 const path=()=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<=N;i++){const [qx,qy]=pts[i];if(i===N)c.lineTo(qx-Math.cos(ang)*hl*.6,qy-Math.sin(ang)*hl*.6);else c.lineTo(qx,qy)}};
 const head=()=>{c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-hl*Math.cos(ang-.45),ey-hl*Math.sin(ang-.45));c.lineTo(ex-hl*Math.cos(ang+.45),ey-hl*Math.sin(ang+.45));c.closePath()};
 c.save();c.lineCap='round';c.lineJoin='round';if(it.style==='dash')c.setLineDash([lw*1.6,lw*1.4]);
 c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=lw+u*8;path();c.stroke();c.setLineDash([]);c.fillStyle='rgba(0,0,0,.45)';c.lineWidth=u*8;head();c.stroke();
 if(it.style==='dash')c.setLineDash([lw*1.6,lw*1.4]);c.strokeStyle=it.col;c.lineWidth=lw;path();c.stroke();c.setLineDash([]);c.fillStyle=it.col;head();c.fill();c.restore();
 it._bb=[Math.min(x1,x2)-lw,Math.min(y1,y2,cy)-lw,Math.abs(x2-x1)+lw*2,Math.abs(y2-y1)+lw*2];it._h=[[x1,y1,'s'],[x2,y2,'e']]}
function drawLabel(c,it,a,u){const p=clamp(a/.4,0,1);if(p<=0)return;const fs=u*44*it.size;c.save();c.font='800 '+Math.round(fs)+'px system-ui,-apple-system,sans-serif';c.textBaseline='middle';
 const cx=it.x*W,cy=it.y*H,sc=backOut(p);
 if(it.style==='num'){const r=fs*.95;c.translate(cx,cy);c.scale(sc,sc);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(0,u*4,r,0,7);c.fill();c.fillStyle=it.col;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.lineWidth=u*6;c.strokeStyle='#fff';c.stroke();
  c.fillStyle=inkOn(it.col);c.textAlign='center';c.font='900 '+Math.round(fs*1.1)+'px system-ui,sans-serif';c.fillText(String(it.text||'1').slice(0,3),0,fs*.05);c.restore();it._bb=[cx-r,cy-r,r*2,r*2];it._h=[];return}
 const maxW=W*.6,L=wrapT(c,it.text,maxW-fs).slice(0,4),tw=Math.max(...L.map(l=>c.measureText(l).width)),lh=fs*1.2,pad=fs*.55,bw=tw+pad*2,bh=L.length*lh+pad*1.1,bx=cx-bw/2,by=cy-bh/2;
 if(it.style==='callout'){const px=it.x2*W,py=it.y2*H,lp=easeOut(clamp((a-.15)/.5,0,1));c.strokeStyle=it.col;c.lineWidth=u*6*it.size;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+(px-cx)*lp,cy+(py-cy)*lp);c.stroke();
  if(lp>.95){c.fillStyle=it.col;c.beginPath();c.arc(px,py,u*14*it.size,0,7);c.fill();c.lineWidth=u*4;c.strokeStyle='#fff';c.stroke()}it._h=[[px,py,'p']]}else it._h=[];
 c.translate(cx,cy);c.scale(sc,sc);c.translate(-cx,-cy);
 const card=it.style==='card'||it.style==='callout',bg=card?'#ffffff':it.col,fg=card?'#111111':inkOn(it.col);
 c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=u*24;c.shadowOffsetY=u*6;c.fillStyle=bg;rrect(c,bx,by,bw,bh,it.style==='tag'?Math.min(bh/2,fs):fs*.35);c.fill();c.shadowColor='transparent';
 if(card){c.fillStyle=it.col==='#ffffff'?'#111111':it.col;rrect(c,bx,by,fs*.28,bh,fs*.14);c.fill()}
 c.fillStyle=fg;c.textAlign='center';L.forEach((l,i)=>c.fillText(l,cx+(card?fs*.12:0),by+pad*.55+lh*(i+.5)));c.restore();it._bb=[bx,by,bw,bh]}
function drawNote(c,it,a,u){const p=clamp(a/.5,0,1);if(p<=0)return;const app=NAPPS[it.app]||NAPPS.msg,w=Math.min(W*.92,u*980)*it.size,fs=u*34*it.size,pad=fs*.8,ic=fs*2.2;
 c.save();c.font='400 '+Math.round(fs)+'px system-ui,-apple-system,sans-serif';const M=wrapT(c,it.msg,w-pad*3-ic).slice(0,3),h=pad*2+fs*1.25*(2+M.length)-fs*.2,x=it.x*W-w/2,y=it.y*H+(1-easeOut(p))*-(h+H*.06);
 c.globalAlpha=p;c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=u*40;c.shadowOffsetY=u*10;c.fillStyle='rgba(246,246,248,.97)';rrect(c,x,y,w,h,fs*1.1);c.fill();c.shadowColor='transparent';
 c.fillStyle=app.c;rrect(c,x+pad,y+pad,ic,ic,ic*.24);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 '+Math.round(ic*.55)+'px system-ui,sans-serif';c.fillText(app.g,x+pad+ic/2,y+pad+ic/2+ic*.03);
 const tx=x+pad*2+ic;c.textAlign='left';c.textBaseline='top';c.fillStyle='#6b6b70';c.font='600 '+Math.round(fs*.82)+'px system-ui,sans-serif';c.fillText(app.n.toUpperCase(),tx,y+pad);c.textAlign='right';c.font='400 '+Math.round(fs*.82)+'px system-ui,sans-serif';c.fillText(it.time||'now',x+w-pad,y+pad);
 c.textAlign='left';c.fillStyle='#111';c.font='700 '+Math.round(fs)+'px system-ui,sans-serif';c.fillText(it.title,tx,y+pad+fs*1.25,w-pad*3-ic);c.font='400 '+Math.round(fs)+'px system-ui,sans-serif';M.forEach((l,i)=>c.fillText(l,tx,y+pad+fs*1.25*(2+i),w-pad*3-ic));
 c.restore();it._bb=[x,it.y*H,w,h];it._h=[]}
function drawIcon(c,it,a,u){const p=clamp(a/.45,0,1);if(p<=0)return;const sz=u*120*it.size,cx=it.x*W,cy=it.y*H;let sc=it.motion==='bounce'?1:backOut(p),dy=0;
 if(it.motion==='bounce'){const q=clamp(a/.7,0,1);dy=-Math.abs(Math.cos(q*Math.PI*2.5))*(1-q)*sz*.8;sc=Math.min(1,p*2)}
 if(it.motion==='pulse'&&p>=1)sc=1+.08*Math.sin(a*6);
 c.save();c.translate(cx,cy+dy);c.scale(sc,sc);if(it.style==='badge'){c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=u*20;c.shadowOffsetY=u*6;c.fillStyle=it.col==='#ffd23f'?'#ffffff':it.col;c.beginPath();c.arc(0,0,sz*.62,0,7);c.fill();c.shadowColor='transparent'}
 c.textAlign='center';c.textBaseline='middle';c.font=Math.round(sz*.78)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.fillText(it.icon,0,sz*.04);c.restore();it._bb=[cx-sz*.62,cy-sz*.62,sz*1.24,sz*1.24];it._h=[]}
function drawItems(c,s,t){const items=s.items||[];if(!items.length)return;const u=W/1080;
 items.forEach(it=>{const a=t-it.at;if(a<0){it._bb=null;return}
  if(it.type==='arrow')drawArrow(c,it,a,u);else if(it.type==='label')drawLabel(c,it,a,u);else if(it.type==='note')drawNote(c,it,a,u);else drawIcon(c,it,a,u);
  if(!EXP&&!playing&&SELI===it.id&&it._bb&&s===slides[cur]){c.save();c.strokeStyle='#4f7dff';c.lineWidth=u*4;c.setLineDash([u*14,u*10]);const b=it._bb;c.strokeRect(b[0]-u*8,b[1]-u*8,b[2]+u*16,b[3]+u*16);c.setLineDash([]);
   (it._h||[]).forEach(h=>{c.fillStyle='#fff';c.strokeStyle='#4f7dff';c.lineWidth=u*5;c.beginPath();c.arc(h[0],h[1],u*20,0,7);c.fill();c.stroke()});c.restore()}})}
/* a short "ding" for notifications, heard in preview and in the saved video */
function ding(dest){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();actx.resume().catch(()=>{});const t0=actx.currentTime+.01;
 [[1318.5,0],[1760,.09]].forEach(([f,d])=>{const o=actx.createOscillator(),gn=actx.createGain();o.type='sine';o.frequency.value=f;gn.gain.setValueAtTime(0,t0+d);gn.gain.linearRampToValueAtTime(.22,t0+d+.01);gn.gain.exponentialRampToValueAtTime(.001,t0+d+.4);o.connect(gn);gn.connect(actx.destination);if(dest)gn.connect(dest);o.start(t0+d);o.stop(t0+d+.45)})}
function dings(a,b,dest){if(b<=a)return;timeline().forEach(o=>(o.s.items||[]).forEach(it=>{if(it.type!=='note'||!it.ding)return;const at=o.start+it.at;if(at>=a&&at<b)ding(dest)}))}
/* dragging items on the picture */
function cvPt(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
function itemHit(s,x,y){const items=(s.items||[]).slice().reverse(),pad=W*.03;
 for(const it of items){if(!it._bb)continue;for(const h of it._h||[])if(Math.hypot(h[0]-x,h[1]-y)<W*.05)return {it,part:h[2]}}
 for(const it of items){const b=it._bb;if(b&&x>=b[0]-pad&&x<=b[0]+b[2]+pad&&y>=b[1]-pad&&y<=b[1]+b[3]+pad)return {it,part:'body'}}return null}
cv.addEventListener('pointerdown',e=>{if(playing||!slides.length)return;const s=slides[cur];if(!s)return;const [x,y]=cvPt(e),hit=itemHit(s,x,y);
 if(!hit){if(SELI){SELI=null;render();ui(true)}return}
 e.stopImmediatePropagation();e.preventDefault();cv.setPointerCapture(e.pointerId);const it=hit.it;const was=SELI;SELI=it.id;
 idrag={it,part:hit.part,x0:x,y0:y,o:{x:it.x,y:it.y,x2:it.x2,y2:it.y2}};OPEN.add('Text, characters & elements');render();if(was!==it.id)ui(true)},true);
cv.addEventListener('pointermove',e=>{if(!idrag)return;const [x,y]=cvPt(e),d=idrag,dx=(x-d.x0)/W,dy=(y-d.y0)/H,it=d.it;
 if(d.part==='s'){it.x=clamp(d.o.x+dx,0,1);it.y=clamp(d.o.y+dy,0,1)}else if(d.part==='e'||d.part==='p'){it.x2=clamp(d.o.x2+dx,0,1);it.y2=clamp(d.o.y2+dy,0,1)}
 else{it.x=clamp(d.o.x+dx,0,1);it.y=clamp(d.o.y+dy,0,1);if(it.x2!=null){it.x2=clamp(d.o.x2+dx,0,1);it.y2=clamp(d.o.y2+dy,0,1)}}render()});
const iEnd=()=>{idrag=null};cv.addEventListener('pointerup',iEnd);cv.addEventListener('pointercancel',iEnd);
/* the controls for items */
function itemsUI(s){const items=s.items||[],sel=items.find(x=>x.id===SELI),d=durOf(s);
 let h='<div class="addi"><button type="button" data-addi="arrow">➜ Arrow</button><button type="button" data-addi="label">🏷️ Label</button><button type="button" data-addi="note">🔔 Notification</button><button type="button" data-addi="icon">⭐ Icon</button></div>';
 if(!items.length)return h+'<p class="hint">Add arrows to point at things, labels to explain them, phone notifications for stories, and icons for quick reactions. Drag them on the picture.</p>';
 h+='<div class="pills">'+items.map((it,i)=>'<button type="button" data-seli="'+it.id+'" aria-pressed="'+(it.id===SELI)+'">'+(i+1)+'. '+esc(ITYPES[it.type])+(it.type==='icon'?' '+it.icon:'')+'</button>').join('')+'</div>';
 if(!sel)return h+'<p class="hint">Tap an item above, or tap it on the picture, to change it.</p>';
 const it=sel;h+='<div class="ied">';
 if(it.type==='arrow')h+='<p class="lab">Shape</p>'+pillsI('style',{curve:'Curved',straight:'Straight',dash:'Dashed'},it.style)+'<p class="hint">Drag the two round handles to aim it.</p>';
 if(it.type==='label')h+='<p class="lab">Style</p>'+pillsI('style',{tag:'Tag',callout:'With pointer',card:'Card',num:'Number'},it.style)+'<label class="ctl"><span>'+(it.style==='num'?'Number':'Text')+'</span><textarea rows="2" data-it="text">'+esc(it.text)+'</textarea></label>'+(it.style==='callout'?'<p class="hint">Drag the round handle onto the thing you are describing.</p>':'');
 if(it.type==='note')h+='<p class="lab">App</p>'+pillsI('app',Object.fromEntries(Object.keys(NAPPS).map(k=>[k,NAPPS[k].g+' '+NAPPS[k].n])),it.app)+'<label class="ctl"><span>Sender or title</span><input type="text" data-it="title" value="'+esc(it.title)+'"></label><label class="ctl"><span>Message</span><textarea rows="2" data-it="msg">'+esc(it.msg)+'</textarea></label><label class="ctl"><span>Time</span><input type="text" data-it="time" value="'+esc(it.time)+'"></label>'+pillsI('ding',{on:'🔊 Ding sound',off:'🔇 Silent'},it.ding?'on':'off');
 if(it.type==='icon')h+='<div class="icg">'+ICONS.map(x=>'<button type="button" data-ico="'+x+'" aria-pressed="'+(x===it.icon)+'">'+x+'</button>').join('')+'</div><p class="lab">Style</p>'+pillsI('style',{badge:'In a circle',plain:'Plain'},it.style)+'<p class="lab">Entrance</p>'+pillsI('motion',{pop:'Pop',bounce:'Bounce',pulse:'Pulse'},it.motion);
 if(it.type!=='note'&&!(it.type==='icon'&&it.style==='plain'))h+='<p class="lab">Colour</p><div class="sw">'+Object.keys(ICOLS).map(k=>'<button type="button" data-icol="'+k+'" style="background:'+k+'" aria-label="'+ICOLS[k]+'" aria-pressed="'+(k===it.col)+'"></button>').join('')+'</div>';
 h+='<label class="ctl"><span>Size<b>'+Math.round(it.size*100)+'%</b></span><input type="range" data-ir="size" min="50" max="200" value="'+Math.round(it.size*100)+'"></label>';
 h+='<label class="ctl"><span>Appears after<b>'+it.at.toFixed(1)+'s</b></span><input type="range" data-ir="at" min="0" max="'+Math.max(.5,d-.3).toFixed(1)+'" step="0.1" value="'+it.at+'"></label>';
 h+='<div class="pills"><button type="button" data-iact="dup">Duplicate</button><button type="button" data-iact="del">Delete</button></div></div>';return h}
function showItem(s,it){const tl=timeline(),o=tl[cur];if(!o)return;tG=clamp(o.start+it.at+1,o.start,o.start+o.dur-.01);const f=frameAt(tG);if(f)syncVideos(f,true);render();syncUI()}
function bindItems(s){const box=$('ctrls');s.items=s.items||[];const sel=()=>s.items.find(x=>x.id===SELI);
 box.querySelectorAll('[data-addi]').forEach(b=>b.onclick=()=>{const tl=timeline(),o=tl[cur],lt=o?tG-o.start:0,d=durOf(s);const at=clamp(lt>.3?Math.round(lt*10)/10:.5,0,Math.max(0,d-.6));
  const it=newItem(b.dataset.addi,s,at);const same=s.items.filter(x=>x.type===it.type).length;if(same&&it.type!=='note'){it.x=clamp(it.x+.06*same,0,1);it.y=clamp(it.y+.06*same,0,1);if(it.x2!=null){it.x2=clamp(it.x2+.06*same,0,1);it.y2=clamp(it.y2+.06*same,0,1)}}
  if(it.type==='label'&&s.items.some(x=>x.type==='label'&&x.style==='num')){it.style='num'}
  s.items.push(it);SELI=it.id;OPEN.add('Text, characters & elements');showItem(s,it);ui(true)});
 box.querySelectorAll('[data-seli]').forEach(b=>b.onclick=()=>{SELI=b.dataset.seli;const it=sel();if(it)showItem(s,it);ui(true)});
 box.querySelectorAll('.pills[data-ik] button').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;const k=b.parentNode.dataset.ik,v=b.dataset.v;if(k==='ding')it.ding=v==='on';else it[k]=v;
  if(k==='style'&&v==='num'&&!/^\d+$/.test(String(it.text).trim()))it.text=String(s.items.filter(x=>x.type==='label'&&x.style==='num').length);showItem(s,it);ui(true)});
 box.querySelectorAll('[data-it]').forEach(inp=>inp.oninput=()=>{const it=sel();if(!it)return;it[inp.dataset.it]=inp.value;render()});
 box.querySelectorAll('[data-ico]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;it.icon=b.dataset.ico;showItem(s,it);ui(true)});
 box.querySelectorAll('[data-icol]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;it.col=b.dataset.icol;render();ui(true)});
 box.querySelectorAll('[data-ir]').forEach(r=>r.oninput=()=>{const it=sel();if(!it)return;const k=r.dataset.ir;it[k]=k==='size'?+r.value/100:+r.value;r.parentNode.querySelector('b').textContent=k==='size'?r.value+'%':(+r.value).toFixed(1)+'s';if(k==='at')showItem(s,it);else render()});
 box.querySelectorAll('[data-iact]').forEach(b=>b.onclick=()=>{const it=sel();if(!it)return;if(b.dataset.iact==='del'){s.items=s.items.filter(x=>x!==it);SELI=null}
  else{const c=Object.assign({},it,{id:Math.random().toString(36).slice(2,8),x:clamp(it.x+.05,0,1),y:clamp(it.y+.05,0,1)});if(c.x2!=null){c.x2=clamp(c.x2+.05,0,1);c.y2=clamp(c.y2+.05,0,1)}if(c.type==='label'&&c.style==='num'&&/^\d+$/.test(c.text))c.text=String(+c.text+1);s.items.push(c);SELI=c.id}render();ui(true)})}
/* tap the design to place the highlight */
cv.addEventListener('pointerdown',e=>{if(playing||!slides.length)return;const s=slides[cur];if(!s||s.hl==='none')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,cell=cellsFor(s.layout,W,H,s.layout==='full'?0:W*.022)[0];
 if(x<cell[0]||x>cell[0]+cell[2]||y<cell[1]||y>cell[1]+cell[3])return;const [iw,ih]=dimsOf(s.el),rar=cell[2]/cell[3],ar=iw/ih,cover=s.layout==='full'&&Math.abs(ar-rar)/rar<.25,k=cover?Math.max(cell[2]/iw,cell[3]/ih):Math.min(cell[2]/iw,cell[3]/ih),dw=iw*k,dh=ih*k,x0=cell[0]+(cell[2]-dw)/2,y0=cell[1]+(cell[3]-dh)/2;
 s.hx=clamp((x-x0)/dw,0,1);s.hy=clamp((y-y0)/dh,0,1);const tl=timeline();goto(tl[cur]?tl[cur].start+.2:0)});
/* ---------- controls ---------- */
const OPEN=new Set(['Add','Text, characters & elements']);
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
 st.querySelectorAll('.th').forEach(b=>b.onclick=()=>{SELI=null;const tl=timeline();cur=+b.dataset.i;goto(tl[cur].start)});$('addB').onclick=openLib;
 if(!has){box.innerHTML=SECT('Add',window.SK_ADDHTML?SK_ADDHTML():'');bindAcc();return}
 const s=slides[cur];const vdur=vids(s).length;
 box.innerHTML=
  SECT('Add',window.SK_ADDHTML?SK_ADDHTML():'')
 +SECT('Video grid','<p class="lab">Layout for design '+(cur+1)+'</p>'+PL('layout',LAYOUTS,s.layout)+cellRows(s))
 +SECT('Move and highlight','<p class="lab">Camera move</p>'+PL('motion',MOTIONS,s.motion)+'<p class="lab">Highlight (tap the design to place it)</p>'+PL('hl',HLS,s.hl)+(s.hl!=='none'?SW('hcol',COLS,s.hcol)+RG('hr','Size',8,45,Math.round(s.hr*100),1,'%'):'')+'<p class="lab">Appear</p>'+PL('reveal',REVS,s.reveal))
 +SECT('Text, characters & elements',itemsUI(s))
 +SECT('Text','<label class="ctl"><span>Caption</span><textarea rows="2" data-id="cap" placeholder="Put *stars* around words to colour them">'+esc(s.cap)+'</textarea></label>')
 +SECT('Timing and look',(vdur?'<p class="hint">This design has a video, so it lasts as long as the video ('+fmtT(durOf(s))+').</p>':RG('dur','How long',2,12,s.dur,.5,'s'))+'<p class="lab">Look</p>'+PL('look',LOOKS,s.look)+'<p class="lab">Change into this design</p>'+PL('trans',TRANS,s.trans))
 +SECT('Project','<p class="lab">Size</p>'+PL('fmt',FMT,P.fmt)+'<p class="lab">Grid background</p>'+SW('bg',BG,P.bg)+'<p class="lab">Voice-over</p><div class="cellrow"><b id="voN">'+(P.voice?'✓ Added':'None')+'</b><button type="button" class="rec" id="voRec">🎙 Record</button><label>Choose<input type="file" accept="audio/*,video/*" id="voFile" hidden></label>'+(P.voice?'<button type="button" id="voRm">Remove</button>':'')+'</div>'
  +'<div class="pills"><button type="button" data-act="left">◀ Move</button><button type="button" data-act="right">Move ▶</button><button type="button" data-act="dup">Duplicate</button><button type="button" data-act="del">Delete design</button></div>');
 bindAcc();bindCtl(s);bindItems(s)}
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
  else if(a==='dup'){const c=Object.assign({},s,{id:Math.random().toString(36).slice(2),cells:s.cells.slice(),items:(s.items||[]).map(o=>Object.assign({},o,{id:Math.random().toString(36).slice(2,8)}))});slides.splice(cur+1,0,c);cur++}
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
async function deliver(blob,name){if(window.toPhotosBlob&&await toPhotosBlob(blob))return 'photos';if(window.umaDeliver)return umaDeliver(blob,name);const file=new File([blob],name,{type:blob.type});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return 'shared'}}catch(e){if(e.name==='AbortError')return 'cancelled'}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return 'downloaded'}
const MSG={photos:'Saved to Photos',shared:'Done. If you chose Save Video, it is in your Photos.',downloaded:'Saved as a file. Find it in Files or Downloads.',cancelled:'Not saved. Tap Save video to try again.'};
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
 let tPrevE=-.001;await new Promise(res=>{const f=()=>{tG=Math.min(T-.001,(performance.now()-t0)/1000);dings(tPrevE,tG,dest);tPrevE=tG;const fr=frameAt(tG);const ch=fr.i!==lastIdx;lastIdx=fr.i;syncVideos(fr,ch);render();$('busyT').textContent='Making your video… '+Math.round(tG/T*100)+'%';if((performance.now()-t0)/1000>=T)res();else requestAnimationFrame(f)};requestAnimationFrame(f)});
 playing=false;stopAll();if(vsrc)try{vsrc.stop()}catch(e){}
 slides.forEach(s=>vids(s).forEach(v=>{if(v._n&&dest)try{v._n.disconnect(dest)}catch(e){}}));
 await new Promise(res=>{r.onstop=res;r.stop()});st.getTracks().forEach(t=>t.stop());EXP=false;$('busy').hidden=true;tG=0;render();syncUI();setPlay();
 return new Blob(parts,{type:r.mimeType||mt||'video/mp4'})}
$('save').onclick=async()=>{const b=await exportVideo();if(!b)return;const ext=b.type.indexOf('mp4')>-1?'mp4':'webm';window.__lastExport=b;
 try{UMALIB.add(b,'Animated video','animate')}catch(e){}
 toast(MSG[await deliver(b,'umacut-animate-'+Date.now()+'.'+ext)]||'Done.')};
// put the story into the main editor, after the clips already there
$('toEd').onclick=async()=>{const b=await exportVideo();if(!b)return;const ext=b.type.indexOf('mp4')>-1?'mp4':'webm';
 try{const items=[{blob:b,name:'Story.'+ext,type:b.type}];
  await new Promise((res,rej)=>{const r=indexedDB.open('umacut-handoff',1);r.onupgradeneeded=()=>r.result.createObjectStore('q');r.onsuccess=()=>{const tx=r.result.transaction('q','readwrite');tx.objectStore('q').put(items,'pending');tx.oncomplete=res;tx.onerror=rej};r.onerror=rej});
  location.href='/#handoff'}catch(e){toast('The story could not be moved to the editor. Save it, then add it as a clip.')}};
/* ---------- start ---------- */
(async function(){setFmt('1080x1920');ui();syncUI();
 if(location.hash==='#new'){const all=await UMALIB.all();if(all[0]){await addBlob(all[0].blob,all[0].name);history.replaceState(null,'','/animate.html');goto(0);ui();toast('Your design is ready. Pick a style below.');return}}
 if(!slides.length){const all=await UMALIB.all();if(!all.length)$('empty').hidden=false}
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))})();
