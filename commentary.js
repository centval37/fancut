/* Umacut Studio: Commentary templates. You talk on camera under a screenshot, comment, post or photos.
   Each template can hold videos (T.v.me = you, T.v.src = a second clip). Save makes a video with sound when a video is added. */
const VB=(k,l)=>'<label class="btn">'+(/photo/i.test(l)?l:l.replace(/video/,'video or photo'))+'<input type="file" accept="video/*,image/*" data-cmv="'+k+'" hidden></label>';
const PB=()=>sec('Preview and save',AB('play','▶ Play / pause')+hint('Add a video and Save makes a video with sound, as long as your clip. With no video, Save makes a picture.'));
let cmPlaying=false,cmCtx=null;
function cmVid(file,key,asIm){const el=document.createElement('video');el.playsInline=true;el.setAttribute('playsinline','');el.preload='auto';el.muted=true;el.loop=true;
  el.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';document.body.appendChild(el);
  el.addEventListener('loadeddata',()=>{el.width=el.videoWidth;el.height=el.videoHeight;if(asIm){T.im[key]=el;if(!T.cm)mount()}try{el.currentTime=.05}catch(e){}});el.addEventListener('seeked',()=>{if(!cmPlaying)draw()});
  el.src=URL.createObjectURL(file);el.load();
  const old=T.v[key];if(old){old.pause();old.remove()}T.v[key]=el;draw()}
document.addEventListener('change',async e=>{const i=e.target;if(!i.matches||!i.matches('input[data-cmv]'))return;const f=i.files[0];i.value='';if(!f||!T)return;const k=i.dataset.cmv;
  if(/^image\//.test(f.type)){try{if(T.v[k]){T.v[k].pause();T.v[k].remove();delete T.v[k]}T.im[k]=toCanvas(await loadImg(f),2000);draw()}catch(err){toast('That photo could not be opened.')}}else{delete T.im[k];cmVid(f,k)}});
function cmLoop(){render();if(cmPlaying)requestAnimationFrame(cmLoop)}
function cmPlay(){const vs=Object.values(T.v||{});if(!vs.length){toast('Add a video first');return}
  cmPlaying=!cmPlaying;vs.forEach(v=>{if(cmPlaying){v.muted=false;v.play().catch(()=>{})}else v.pause()});if(cmPlaying)cmLoop()}
/* pause videos when switching template */
addEventListener('hashchange',()=>{cmPlaying=false;document.querySelectorAll('body > video').forEach(v=>v.pause())});
/* draw a video (or a placeholder) into a box, filling it */
function vidBox(v,x,y,w,h,label){
  if(v&&(v.readyState>=2||v.tagName==='CANVAS'||v.tagName==='IMG')){const vw=v.videoWidth||v.width||9,vh=v.videoHeight||v.height||16,f=pfit(vw,vh,x,y,w,h);g.save();g.beginPath();if(shpHit(x,y,w,h,.2))shapePath(SHP.k,x,y,w,h);else g.rect(x,y,w,h);g.clip();g.drawImage(v,f[0],f[1],f[2],f[3]);g.restore();return true}
  const u=W/1080;g.fillStyle='#24211e';g.fillRect(x,y,w,h);
  if(!EXP){const cx=x+w/2,cy=y+h/2-u*30,r=Math.min(w,h)*.12;g.fillStyle='#4a4540';g.beginPath();g.arc(cx,cy-r*.5,r*.62,0,7);g.fill();g.beginPath();g.ellipse(cx,cy+r*.9,r*1.1,r*.75,0,Math.PI,0);g.fill();
    g.fillStyle='#a39a8f';g.font=fnt(u*38,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(label||'Add video',cx,cy+r*1.6)}return false}
function imgOrPh(im,x,y,w,h,label){if(im){cover(im,x,y,w,h);return}const u=W/1080;g.fillStyle='#2e2a27';g.fillRect(x,y,w,h);
  if(!EXP){g.fillStyle='#8b847b';g.font=fnt(u*36,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText(label,x+w/2,y+h/2)}}
/* caption with *highlighted* words, white with black outline */
function capText(t,cx,cy,maxW,fs,hl,key){key=key||'Bricolage';g.font=fnt(fs,key,true);g.textAlign='left';g.textBaseline='middle';
  const words=String(t).split(/\s+/).filter(Boolean).map(w=>({t:w.replace(/\*/g,''),h:/^\*.*\*$/.test(w)||/^\*/.test(w)||/\*$/.test(w)}));
  let on=false;words.forEach(w=>{});const raw=String(t).split(/\s+/).filter(Boolean);on=false;const W2=[];raw.forEach(r=>{const s=r.startsWith('*'),e=r.endsWith('*');if(s)on=true;W2.push({t:r.replace(/\*/g,''),h:on});if(e)on=false});
  const sp=g.measureText(' ').width,L=[[]];let lw=0;W2.forEach(w=>{const ww=g.measureText(w.t).width;if(lw+ww>maxW&&L[L.length-1].length){L.push([]);lw=0}L[L.length-1].push(w);lw+=ww+sp});
  const lh=fs*1.08,top=cy-(L.length-1)*lh/2;g.lineJoin='round';
  L.forEach((ln,i)=>{const tw=ln.reduce((a,w)=>a+g.measureText(w.t).width,0)+sp*(ln.length-1);let x=cx-tw/2;const y=top+i*lh;
    ln.forEach(w=>{g.lineWidth=fs*.2;g.strokeStyle='#000';g.strokeText(w.t,x,y);g.fillStyle=w.h?hl:'#fff';g.fillText(w.t,x,y);x+=g.measureText(w.t).width+sp})})}
/* export: play every video from the start and record the canvas with their sound */
async function cmExport(){
  const vs=Object.values(T.v||{});if(!vs.length)return false;
  if(!window.MediaRecorder||!cv.captureStream){toast('This browser cannot make videos. Use Safari or Chrome.');return true}
  T.busy=true;EXP=true;cmPlaying=false;toast('Making your video. Keep this screen open.');
  const AC=window.AudioContext||window.webkitAudioContext;cmCtx=cmCtx||(AC?new AC():null);const dest=cmCtx?cmCtx.createMediaStreamDestination():null;
  vs.forEach(v=>{v.pause();v.loop=false;v.muted=false;try{v.currentTime=0}catch(e){}
    if(cmCtx){if(!v._node){try{v._node=cmCtx.createMediaElementSource(v);v._node.connect(cmCtx.destination)}catch(e){}}if(v._node)v._node.connect(dest)}});
  if(cmCtx)await cmCtx.resume().catch(()=>{});
  await new Promise(r=>setTimeout(r,250));
  const main=T.v.me||vs[0],dur=Math.min(180,isFinite(main.duration)?main.duration:30);
  const st=cv.captureStream(30);if(dest)dest.stream.getAudioTracks().forEach(t=>st.addTrack(t));
  const mt=bestType(),r=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:8e6}:undefined),parts=[];
  r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};r.start(500);
  vs.forEach(v=>v.play().catch(()=>{}));
  await new Promise(res=>{const t0=performance.now();const f=()=>{render();if(main.ended||main.currentTime>=dur-.05||(performance.now()-t0)/1000>dur+2)res();else requestAnimationFrame(f)};requestAnimationFrame(f)});
  vs.forEach(v=>{v.pause();v.loop=true;if(v._node&&dest)try{v._node.disconnect(dest)}catch(e){}});
  await new Promise(res=>{r.onstop=res;r.stop()});st.getVideoTracks().forEach(t=>t.stop());
  T.busy=false;EXP=false;draw();const vb=new Blob(parts,{type:r.mimeType||mt||'video/mp4'});if(window.__cmGrab){const f=window.__cmGrab;window.__cmGrab=null;f(vb)}else showVideo(vb);return true}
addEventListener('click',e=>{if(e.target&&e.target.id==='save'&&T&&Object.keys(T.v||{}).length){e.stopImmediatePropagation();e.preventDefault();if(!T.busy)cmExport()}},true);
function cmAct(a){if(a==='play')cmPlay();else if(a==='rmtop'){delete this.im.top;delete this.im.src;if(this.v.src){this.v.src.pause();delete this.v.src}draw()}else if(a==='rmvid'){Object.values(this.v).forEach(v=>v.pause());this.v={};draw()}}
const VIDS=(me,src)=>sec('Videos',VB('me',me)+(src?VB('src',src):'')+AB('rmvid','Remove videos'));

/* ---- C1. Split screen react ---- */
TPL.c_split={name:'Split-Screen Reaction',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1600,
s:{cap:'for *their* subscription',hl:'#ff3b30',size:11,ratio:46},
ui(){const s=this.s;return sec('Top half',VB('src','Add media')+AB('rmtop','Clear the top'))
 +sec('Bottom half: you',VB('me','Add or record your video'))
 +sec('Caption',TX('cap','Caption (put *stars* around words to colour them)',s.cap,2)+C('hl','Colour for *starred* words',s.hl)+R('size','Caption size',5,16,s.size,.5)+R('ratio','Top half height %',30,70,s.ratio))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080,y=H*s.ratio/100;
 blk('top','Top media',0,0,W,y,()=>vidBox(this.v.src||this.im.src||this.im.top,0,0,W,y,'Add media'),{text:false});
 blk('me','Your video',0,y,W,H-y,()=>vidBox(this.v.me||this.im.me,0,y,W,H-y,'Add video'),{text:false});
 if(s.cap.trim())blk('cap','Caption',u*45,y-u*s.size*6,W-u*90,u*s.size*12,()=>capText(s.cap,W/2,y,W-u*90,u*s.size*10,s.hl,'Anton'))}};

/* ---- C2. Reply to comment ---- */
TPL.c_reply={name:'Comment Reply',fmt:'1080x1920',cm:1,im:{},v:{},
s:{who:'umacut',text:"I bet he can't catch you if you use a parachute 🪂",size:6.4,px:.5,py:.26},
ui(){const s=this.s;return VIDS('Add or record your video')+sec('The comment',TX('who','Their name',s.who)+TX('text','Their comment',s.text,3)+FB('av','Add their photo (optional)')+R('size','Text size',4,9,s.size,.1)+hint('Drag the comment on the picture to move it.'))+PB()},
act:cmAct,down:DRAG.down,move:DRAG.move,up:DRAG.up,
draw(){const s=this.s,u=W/1080;blk('me','Your video',0,0,W,H,()=>vidBox(this.v.me||this.im.me,0,0,W,H,'Add video'),{text:false});
 const cw=W*.68,pad=u*42,fs=u*s.size*10;g.font=fnt(fs,'Sans',true);const L=wrap(s.text,cw-pad*2-u*120).slice(0,6),lh=fs*1.18,ch=pad*2+u*48+L.length*lh;
 const x=s.px*W-cw/2,y=s.py*H-ch/2;blk('bub','Comment bubble',x,y,cw,ch,()=>{g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*24;g.fillStyle='#fff';rr(x,y,cw,ch,u*28);g.fill();
 g.beginPath();g.moveTo(x+u*10,y+ch-u*30);g.lineTo(x-u*2,y+ch+u*42);g.lineTo(x+u*80,y+ch-u*2);g.fill();g.restore();
 const ax=x+pad+u*45,ay=y+pad+u*60;if(this.im.av)circleImg(this.im.av,ax,ay,u*45);else{g.fillStyle='#e3e6ea';g.beginPath();g.arc(ax,ay,u*45,0,7);g.fill();g.fillStyle='#8a94a0';g.beginPath();g.arc(ax,ay-u*10,u*17,0,7);g.fill();g.beginPath();g.ellipse(ax,ay+u*30,u*28,u*20,0,Math.PI,0);g.fill()}
 const tx=ax+u*70;g.textAlign='left';g.textBaseline='top';g.fillStyle='#555';g.font=fnt(u*30,'Sans');g.fillText('Reply to '+s.who+"'s comment",tx,y+pad);
 g.fillStyle='#111';g.font=fnt(fs,'Sans',true);L.forEach((l,i)=>g.fillText(l,tx,y+pad+u*48+i*lh))})}};

/* ---- C3. Post + you (green screen style) ---- */
TPL.c_post={name:'Post Reaction',fmt:'1080x1920',cm:1,im:{},v:{},
s:{name:'Umacut',handle:'@umacut',date:'11/3/26',verified:true,text:'Can I ask a DUMB tech question?\n\nWhy is the Windows main drive called C:?\n\nWhat happened to A: and B:?',rep:'2.4K',rt:'1.4K',lk:'26K',vw:'7M',cap:'THIS COMMENT *SECTION*',hl:'#ffe14d',split:50},
ui(){const s=this.s;return VIDS('Add or record your video')+sec('The post',TX('name','Name',s.name)+TX('handle','Handle',s.handle)+TX('date','Date',s.date)+TG('verified','Blue tick',s.verified)+FB('av','Add their photo')+TX('text','Post text',s.text,5))
 +sec('Numbers',TX('rep','Replies',s.rep)+TX('rt','Reposts',s.rt)+TX('lk','Likes',s.lk)+TX('vw','Views',s.vw))
 +sec('Caption',TX('cap','Caption over you (*stars* colour words)',s.cap,2)+C('hl','Colour for *starred* words',s.hl)+R('split','Where your video starts %',30,70,s.split))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080,y0=H*s.split/100;g.fillStyle='#000';g.fillRect(0,0,W,H);
 blk('me','Your video',0,y0,W,H-y0,()=>vidBox(this.v.me||this.im.me,0,y0,W,H-y0,'Add video'),{text:false});const gr=g.createLinearGradient(0,y0,0,y0+u*140);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,y0,W,u*140);
 const fs=u*44,L=(g.font=fnt(fs,'Sans',true),wrap(s.text,W-u*230)).slice(0,10),lh=fs*1.25,th=u*70+L.length*lh+u*90,top=Math.max(u*120,(y0-th)/2);
 blk('post','Post',u*20,top-u*20,W-u*40,th,()=>{circleImg(this.im.av,u*80,top+u*36,u*52,'#536471',s.name);g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff';g.font=fnt(u*42,'Sans',true);const nx=u*155;g.fillText(s.name,nx,top+u*24);let x=nx+g.measureText(s.name).width+u*14;
 if(s.verified){tick(x+u*18,top+u*24,u*18);x+=u*48}g.fillStyle='#8b98a5';g.font=fnt(u*38,'Sans');g.fillText(s.handle+' · '+s.date,x,top+u*24);
 g.fillStyle='#fff';g.font=fnt(fs,'Sans',true);g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,nx,top+u*70+i*lh));
 const sy=top+u*70+L.length*lh+u*30;g.fillStyle='#8b98a5';g.font=fnt(u*38,'Sans',true);let sx=nx;[['💬',s.rep],['🔁',s.rt],['♡',s.lk],['📊',s.vw]].forEach(a=>{if(!String(a[1]).trim())return;const t=a[0]+' '+a[1];g.fillText(t,sx,sy);sx+=g.measureText(t).width+u*50});});
 if(s.cap.trim())blk('cap','Caption',u*50,y0+(H-y0)*.55-u*60,W-u*100,u*120,()=>capText(s.cap,W/2,y0+(H-y0)*.55,W-u*100,u*96,s.hl,'Anton'))}};

/* ---- C4. News collage ---- */
TPL.c_collage={name:'News Collage',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1400,
s:{head:'🚀 Small app beats giants, hits 1 million downloads',cap:'nobody saw this coming',size:6.2},
ui(){const s=this.s;return VIDS('Add or record your video')+sec('Photos (up to 4)',FB('p1','Photo 1')+FB('p2','Photo 2')+FB('p3','Photo 3')+FB('p4','Photo 4'))
 +sec('Words',TX('head','Headline in the black box',s.head,2)+R('size','Headline size',4,9,s.size,.1)+TX('cap','Caption over you',s.cap,2))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080,im=this.im;g.fillStyle='#3a2a22';g.fillRect(0,0,W,H);
 blk('me','Your video',0,H*.42,W,H*.58,()=>vidBox(this.v.me||this.im.me,0,H*.42,W,H*.58,'Add video'),{text:false});const gr=g.createLinearGradient(0,H*.42,0,H*.56);gr.addColorStop(0,'#3a2a22');gr.addColorStop(1,'rgba(58,42,34,0)');g.fillStyle=gr;g.fillRect(0,H*.42,W,H*.14);
 const box=(k,x,y,w,h)=>blk(k,'Photo '+k.slice(1),x,y,w,h,()=>{g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*20;g.fillStyle='#555';g.fillRect(x,y,w,h);g.restore();imgOrPh(im[k],x,y,w,h,'Photo')},{text:false});
 box('p1',0,0,W*.52,H*.3);box('p2',W*.46,H*.07,W*.54,H*.33);box('p3',W*.08,H*.32,W*.52,H*.24);if(im.p4)box('p4',W*.6,H*.4,W*.4,H*.16);
 const fs=u*s.size*10;g.font=fnt(fs,'Sans',true);const L=wrap(s.head,W-u*200).slice(0,3),lh=fs*1.15;let mw=0;L.forEach(l=>mw=Math.max(mw,g.measureText(l).width));
 const bh=L.length*lh+u*40,by=H*.3-bh/2;blk('head','Headline box',W/2-mw/2-u*30,by,mw+u*60,bh,()=>{g.fillStyle='#000';rr(W/2-mw/2-u*30,by,mw+u*60,bh,u*22);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';L.forEach((l,i)=>g.fillText(l,W/2,by+u*20+lh/2+i*lh))});
 if(s.cap.trim())blk('cap','Caption',u*60,H*.78-u*50,W-u*120,u*100,()=>capText(s.cap,W/2,H*.78,W-u*120,u*76,'#fff','Sans'))}};

/* ---- C5. Screenshot explainer ---- */
TPL.c_float={name:'Screenshot Walkthrough',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1600,
s:{pill:'Tag products',bg1:'#eef3d9',bg2:'#ffffff',tilt:2},
ui(){const s=this.s;return VIDS('Add or record your video')+sec('Screenshot',FB('shot','Add a screenshot')+R('tilt','Tilt',-6,6,s.tilt,.5))+sec('Highlight',TX('pill','Highlighted line (leave empty to hide)',s.pill))+sec('Background',C('bg1','Top colour',s.bg1)+C('bg2','Bottom colour',s.bg2))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,s.bg1);gr.addColorStop(1,s.bg2);g.fillStyle=gr;g.fillRect(0,0,W,H);
 const cw=W*.78,ch=H*.62,cx=W*.5,cy=H*.38;blk('shot','Screenshot',cx-cw/2,cy-ch/2,cw,ch,()=>{g.save();g.translate(cx,cy);g.rotate(s.tilt*Math.PI/180);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*40;g.shadowOffsetY=u*16;g.fillStyle='#fff';rr(-cw/2,-ch/2,cw,ch,u*50);g.fill();g.shadowColor='transparent';
 g.save();rr(-cw/2,-ch/2,cw,ch,u*50);g.clip();if(this.im.shot)cover(this.im.shot,-cw/2,-ch/2,cw,ch);else if(!EXP){g.fillStyle='#9aa0a6';g.font=fnt(u*40,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('Add a screenshot',0,0)}g.restore();g.restore();},{text:false});
 const vw=W*.62,vh=H*.4;blk('me','Your video',W-vw,H-vh,vw,vh,()=>{g.save();rr(W-vw,H-vh,vw,vh,u*40);g.clip();vidBox(this.v.me||this.im.me,W-vw,H-vh,vw,vh,'Your video');g.restore()},{text:false});
 if(s.pill.trim()){const py=H*.62,pw=W*.92,ph=u*170;blk('pill','Highlight line',(W-pw)/2,py-ph/2,pw,ph,()=>{g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=u*30;g.shadowOffsetY=u*10;g.fillStyle='#fff';rr((W-pw)/2,py-ph/2,pw,ph,u*40);g.fill();g.restore();
   g.fillStyle='#111';g.font=fnt(fitFont(s.pill,pw-u*200,u*78,'Sans',true),'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(s.pill,(W-pw)/2+u*70,py);g.fillText('›',(W+pw)/2-u*70,py)})}}};

/* ---- C6. Reddit story ---- */
TPL.c_reddit={name:'Reddit Storytime',fmt:'1080x1920',cm:1,im:{},v:{},
s:{sub:'r/AmItheAsshole',user:'u/umacut',time:'5h',title:'AITA for refusing to give my sister the money I saved for my wedding?',up:'12.4K',com:'1.8K',size:5.6,py:.4},
ui(){const s=this.s;return VIDS('Add background video (gameplay or you)')+sec('The post',TX('sub','Subreddit',s.sub)+TX('user','User',s.user)+TX('time','Time',s.time)+TX('title','Title',s.title,4)+R('size','Title size',4,8,s.size,.1)+TX('up','Upvotes',s.up)+TX('com','Comments',s.com)+FB('icon','Add subreddit icon (optional)')+hint('Drag the card to move it up or down.'))+PB()},
act:cmAct,down(x,y){this.dy=this.s.py*H-y;this.dg=1},move(x,y){if(this.dg)this.s.py=clamp((y+this.dy)/H,.15,.85)},up(){this.dg=0},
draw(){const s=this.s,u=W/1080;blk('me','Background video',0,0,W,H,()=>vidBox(this.v.me||this.im.me,0,0,W,H,'Add background'),{text:false});
 const cw=W*.86,pad=u*44,fs=u*s.size*10;g.font=fnt(fs,'Sans',true);const L=wrap(s.title,cw-pad*2).slice(0,6),lh=fs*1.22,ch=pad*2+u*100+L.length*lh+u*90,x=(W-cw)/2,y=s.py*H-ch/2;blk('card','Post card',x,y,cw,ch,()=>{
 g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*30;g.fillStyle='#fff';rr(x,y,cw,ch,u*34);g.fill();g.restore();
 const ix=x+pad+u*38,iy=y+pad+u*38;if(this.im.icon)circleImg(this.im.icon,ix,iy,u*38);else{g.fillStyle='#ff4500';g.beginPath();g.arc(ix,iy,u*38,0,7);g.fill();g.fillStyle='#fff';g.font=fnt(u*34,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('r/',ix,iy+u*2)}
 g.textAlign='left';g.textBaseline='middle';g.fillStyle='#111';g.font=fnt(u*34,'Sans',true);g.fillText(s.sub,ix+u*55,iy-u*18);g.fillStyle='#777';g.font=fnt(u*30,'Sans');g.fillText(s.user+' · '+s.time,ix+u*55,iy+u*20);
 g.fillStyle='#111';g.font=fnt(fs,'Sans',true);g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,x+pad,y+pad+u*100+i*lh));
 const by=y+ch-pad-u*40;g.font=fnt(u*32,'Sans',true);g.fillStyle='#555';g.textBaseline='middle';let bx=x+pad;[['⬆ '+s.up],['💬 '+s.com],['↗ Share']].forEach(a=>{const w=g.measureText(a[0]).width+u*44;g.fillStyle='#eef0f2';rr(bx,by-u*30,w,u*60,u*30);g.fill();g.fillStyle='#444';g.fillText(a[0],bx+u*22,by+u*2);bx+=w+u*18})})}};

/* ---- C7. Side by side duet ---- */
TPL.c_duet={name:'Duet Reaction',fmt:'1080x1920',cm:1,im:{},v:{},
s:{cap:'Wait for *it*…',hl:'#34d27b',lay:'side'},
ui(){const s=this.s;return sec('Videos',VB('src','Add the original clip')+VB('me','Add or record your reaction')+AB('rmvid','Remove videos'))+sec('Layout',PL('lay','Layout',{side:'Side by side',stack:'Top and bottom'},s.lay))+sec('Caption',TX('cap','Caption (*stars* colour words)',s.cap,2)+C('hl','Colour for *starred* words',s.hl))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080;g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(s.lay==='side'){const h=W*.9,y=(H-h)/2;blk('src','Original clip',0,y,W/2-u*3,h,()=>vidBox(this.v.src||this.im.src,0,y,W/2-u*3,h,'Original'),{text:false});blk('me','Your reaction',W/2+u*3,y,W/2-u*3,h,()=>vidBox(this.v.me||this.im.me,W/2+u*3,y,W/2-u*3,h,'You'),{text:false});if(s.cap.trim())blk('cap','Caption',u*50,y-u*175,W-u*100,u*110,()=>capText(s.cap,W/2,y-u*120,W-u*100,u*90,s.hl,'Anton'))}
 else{blk('src','Original clip',0,0,W,H/2-u*3,()=>vidBox(this.v.src||this.im.src,0,0,W,H/2-u*3,'Original'),{text:false});blk('me','Your reaction',0,H/2+u*3,W,H/2-u*3,()=>vidBox(this.v.me||this.im.me,0,H/2+u*3,W,H/2-u*3,'You'),{text:false});if(s.cap.trim())blk('cap','Caption',u*50,H/2-u*60,W-u*100,u*120,()=>capText(s.cap,W/2,H/2,W-u*100,u*100,s.hl,'Anton'))}}};

/* ---- C8. Picture-in-picture reaction: the thing fills the screen, you sit in a bubble ---- */
TPL.c_pip={name:'Bubble Reaction',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1800,
s:{cap:'Wait for the *ending* 😳',hl:'#ffd23f',size:10,pos:'br',ring:'#ffffff'},
ui(){const s=this.s;return sec('What you react to',VB('src','Add media'))+sec('You',VB('me','Add or record your video')+PL('pos','Bubble place',{br:'Bottom right',bl:'Bottom left',tr:'Top right',tl:'Top left'},s.pos)+C('ring','Bubble ring',s.ring))
 +sec('Caption',TX('cap','Caption (put *stars* around words to colour them)',s.cap,2)+C('hl','Colour for *starred* words',s.hl)+R('size','Caption size',5,16,s.size,.5))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080;blk('src','Main media',0,0,W,H,()=>vidBox(this.v.src||this.im.src,0,0,W,H,'Add media'),{text:false});
 const r=W*.2,cx=s.pos[1]==='r'?W-r-u*50:r+u*50,cy=s.pos[0]==='b'?H-r-u*260:r+u*220;
 blk('me','Your bubble',cx-r,cy-r,r*2,r*2,()=>{g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();vidBox(this.v.me||this.im.me,cx-r,cy-r,r*2,r*2,'Add video');g.restore();g.lineWidth=u*12;g.strokeStyle=s.ring;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()},{text:false});
 if(s.cap.trim())blk('cap','Caption',u*45,H*.12-u*s.size*6,W-u*90,u*s.size*12,()=>capText(s.cap,W/2,H*.12,W-u*90,u*s.size*10,s.hl,'Anton'))}};

/* ---- C9. News breakdown: headline card, the story, you explaining ---- */
TPL.c_news={name:'News Breakdown',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1600,
s:{src:'BBC News · 2h ago',head:'Lagos announces new rules for danfo buses from January',tag:'BREAKING',acc:'#e11d48'},
ui(){const s=this.s;return sec('Headline',TX('tag','Label',s.tag)+TX('head','Headline',s.head,3)+TX('src','Source line',s.src)+C('acc','Accent',s.acc))+sec('Story picture',VB('src','Add media'))+sec('You explaining',VB('me','Add or record your video'))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080;g.fillStyle='#0b0d12';g.fillRect(0,0,W,H);
 const cy=u*90;g.font=fnt(u*58,'Sans',true);const L=wrap(s.head,W-u*160),ch=u*170+L.length*u*68;
 blk('card','Headline card',u*40,cy,W-u*80,ch,()=>{g.fillStyle='#ffffff';rr(u*40,cy,W-u*80,ch,u*34);g.fill();g.fillStyle=s.acc;g.font=fnt(u*34,'Anton');const tw=g.measureText(s.tag).width+u*40;rr(u*80,cy+u*36,tw,u*56,u*12);g.fill();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(s.tag,u*100,cy+u*65);
  g.fillStyle='#111';g.font=fnt(u*58,'Sans',true);g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,u*80,cy+u*112+i*u*68));g.fillStyle='#6b7280';g.font=fnt(u*32,'Sans');g.fillText(s.src,u*80,cy+u*120+L.length*u*68)});
 const my=cy+ch+u*30,mh=(H-my)*.45;blk('src','Story picture',u*40,my,W-u*80,mh,()=>{g.save();rr(u*40,my,W-u*80,mh,u*30);g.clip();vidBox(this.v.src||this.im.src,u*40,my,W-u*80,mh,'Add media');g.restore()},{text:false});
 const yy=my+mh+u*30;blk('me','You',0,yy,W,H-yy,()=>vidBox(this.v.me||this.im.me,0,yy,W,H-yy,'Add video'),{text:false})}};

/* ---- C10. Rate it: watch, react, give a score ---- */
TPL.c_rate={name:'Rate It Reaction',fmt:'1080x1920',cm:1,im:{},v:{},maxImg:1600,
s:{score:'8',outof:'10',verdict:'Cooked, but I respect it',acc:'#22c55e'},
ui(){const s=this.s;return sec('Score',TX('score','Score',s.score)+TX('outof','Out of',s.outof)+TX('verdict','Verdict',s.verdict,2)+C('acc','Colour',s.acc))+sec('Videos',VB('src','Add what you are rating')+VB('me','Add or record your video'))+PB()},
act:cmAct,
draw(){const s=this.s,u=W/1080,y=H*.48;blk('src','Top media',0,0,W,y,()=>vidBox(this.v.src||this.im.src,0,0,W,y,'Add media'),{text:false});
 blk('me','Your video',0,y,W,H-y,()=>vidBox(this.v.me||this.im.me,0,y,W,H-y,'Add video'),{text:false});
 const r=u*130,cx=W-r-u*50,cyy=y;blk('score','Score',cx-r,cyy-r,r*2,r*2,()=>{g.fillStyle='#111';g.beginPath();g.arc(cx,cyy,r,0,7);g.fill();g.lineWidth=u*14;g.strokeStyle=s.acc;g.beginPath();g.arc(cx,cyy,r-u*10,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,(+s.score||0)/(+s.outof||10)));g.stroke();
  g.fillStyle='#fff';g.font=fnt(u*96,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.score,cx,cyy-u*10);g.fillStyle='rgba(255,255,255,.7)';g.font=fnt(u*30,'Sans',true);g.fillText('/ '+s.outof,cx,cyy+u*58)});
 if(s.verdict.trim())blk('verdict','Verdict',u*40,y-u*90,W-r*2-u*140,u*80,()=>{g.font=fnt(u*44,'Sans',true);const tw=Math.min(W-r*2-u*140,g.measureText(s.verdict).width+u*40);g.fillStyle=s.acc;rr(u*40,y-u*90,tw,u*76,u*38);g.fill();g.fillStyle='#111';g.textAlign='left';g.textBaseline='middle';g.fillText(s.verdict,u*60,y-u*52,tw-u*40)})}};
