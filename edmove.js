/* Umacut editor: tools that used to live on their own pages now work right here in the editor.
   - Elements that sit behind you (Auto style): the person in the main video is drawn again on top of them.
   - Animation: Story maker's one-tap styles and highlights, next to the clip's In and Out animations.
   - Sound > Clean voice: removes fan, traffic and room noise from a clip's voice (RNNoise, runs on the phone).
   - Text > 3D wall text and Smart writer; Sound > AI voiceover and Beat sync; Magic eraser and Auto reframe on a clip.
     The AI tools open inside the editor, start with your clip, and what they make lands back on your timeline. */
(function(){
const loadCore=()=>window.UAI?Promise.resolve(window.UAI):(loadCore.p||(loadCore.p=new Promise((res,rej)=>{const s=document.createElement('script');s.src='/ai-core.js';s.onload=()=>window.UAI?res(window.UAI):rej(new Error('load'));s.onerror=()=>{loadCore.p=null;rej(new Error('load'))};document.head.appendChild(s)})));

/* ---------- behind you: words and boxes go between your background and you ---------- */
const lay=document.createElement('canvas'),small=document.createElement('canvas'),top=document.createElement('canvas');
window.UBehind={st:0,
  prep(){if(this.st)return;this.st=1;loadCore().then(A=>A.maskReady()).then(()=>{this.st=2;try{draw()}catch(e){}}).catch(()=>{this.st=3})},
  // the pieces that sit behind you at time t, or null when there are none or the people finder isn't ready
  list(t){const out=E.items.filter(it=>it.track==='overlay'&&it.kind==='piece'&&it.ly&&it.ly.behind&&activeAt(it,t));if(!out.length)return null;
    if(!this.st)this.prep();return this.st===2&&mains().some(m=>activeAt(m,t))?out:null},
  grab(cv){if(lay.width!==cv.width||lay.height!==cv.height){lay.width=cv.width;lay.height=cv.height}const x=lay.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(cv,0,0);x.globalCompositeOperation='source-over'},
  // draw the person from the frame we grabbed back on top
  top(g,W,H){let mask=null;try{const k=Math.min(1,512/Math.max(W,H)),sw=Math.max(16,Math.round(W*k)),sh=Math.max(16,Math.round(H*k));
      if(small.width!==sw||small.height!==sh){small.width=sw;small.height=sh}small.getContext('2d').drawImage(lay,0,0,sw,sh);mask=UAI.personMask(small)}catch(e){mask=null}
    if(!mask)return;if(top.width!==W||top.height!==H){top.width=W;top.height=H}const x=top.getContext('2d');
    x.globalCompositeOperation='copy';x.imageSmoothingEnabled=true;x.drawImage(mask,0,0,W,H);x.globalCompositeOperation='source-in';x.drawImage(lay,0,0);x.globalCompositeOperation='source-over';g.drawImage(top,0,0)}};
// a project opened with Auto style pieces: get the people finder ready
setTimeout(()=>{if(E.items.some(i=>i.kind==='piece'&&i.ly&&i.ly.behind))UBehind.prep()},1200);

/* ---------- a group from the elements engine, and one piece from it ---------- */
async function pieceFrom(group,label){const U=ENG.get()||await ENG.load();if(!U)return null;const g=U.groups().find(([n])=>n===group);const it=g&&g[1].find(([l])=>l===label);return it?it[1]():null}

/* ---------- Animation: Story maker's styles and highlights ---------- */
const PACKS=[
  ['football','Football analysis','Push in on the key spot, slide to the next',{cam:['dolly'],tr:'slide'}],
  ['econ','Economics','Each clip wipes up while the view pushes in',{cam:['in'],tr:'wipeup'}],
  ['docu','Documentary','Slow pans and zooms, a film look, soft fades',{cam:['kb','pr','out','pl'],tr:'fade',look:'vintage'}],
  ['faceless','Faceless video','A new move on every clip so it never feels still',{cam:['in','pu','out','pr'],tr:'zoom'}],
  ['viral','Viral story','Fast punch-ins and a flash on each cut',{cam:['punch'],tr:'flash',look:'vivid'}],
  ['rows','Row by row','Every clip comes in row by row, with a slow zoom',{cam:['in'],tr:'rows'}],
  ['clean','Clean','A simple slow zoom and a fade',{cam:['in'],tr:'fade'}],
  ['none','No style','Takes the moves and transitions off',{cam:['none'],tr:'none',look:'normal'}]];
const storyPane=function(it,b,once){
  b.innerHTML='<p class="hint" style="margin:2px 0 10px">One tap gives every clip a camera move and a way in, the way these videos are usually edited. You can still change each clip after.</p><div class="big" id="stPk">'+
    PACKS.map(([k,n,d])=>`<button type="button" data-pk="${k}"><b>${esc(n)}</b><span>${esc(d)}</span></button>`).join('')+'</div>';
  b.querySelectorAll('[data-pk]').forEach(bt=>bt.onclick=()=>{const p=PACKS.find(x=>x[0]===bt.dataset.pk),s=p[3];once();
    mains().forEach((m,i)=>{m.cam=s.cam[i%s.cam.length];if(m.camAmt==null)m.camAmt=50;m.tr=i?s.tr:'none';if(s.tr==='rows'||s.tr==='wipeup')m.tr=s.tr;if(s.look)m.look=s.look});
    afterChange();toast(p[0]==='none'?'Moves and transitions taken off':p[1]+' style on every clip');E.t=0;scrollToT(0);if(!E.playing)play()})};
const hilitePane=function(it,b){b.innerHTML='<p class="hint" style="margin:2px 0 10px">Point at something in your video. Tap one to add it at the white line, then drag it to the spot.</p><div id="hlBox"></div>';
  if(window.wgShowGroup)wgShowGroup(b.querySelector('#hlBox'),'Highlights',false)};
window.openAnimation=function(it,tab){PANES.story=storyPane;PANES.hilite=hilitePane;if(!it||it.track!=='main')it=selectMain();if(!it)return;openPanel([['animIn','In'],['animOut','Out'],['story','Story styles'],['hilite','Highlights']],tab||'animIn',it)};

/* ---------- Sound > Clean voice ---------- */
let rnP=null;const rnnoise=()=>rnP||(rnP=import('/vendor/rnnoise.js').then(m=>m.Rnnoise.load()).catch(e=>{rnP=null;throw e}));
function hasSound(i){return i&&(i.track==='audio'||(i.kind==='video'&&(i.vol==null||i.vol>0)))}
function soundTarget(){const s=byId(E.sel);if(s&&(s.track==='audio'||s.kind==='video'))return s;
  return mains().find(m=>activeAt(m,E.t)&&m.kind==='video')||mains().find(m=>m.kind==='video')||E.items.find(i=>i.track==='audio')||null}
async function decode48(blob){const ab=await blob.arrayBuffer(),C=window.OfflineAudioContext||window.webkitOfflineAudioContext,ac=new C(1,1,48000);
  return await new Promise((res,rej)=>{const p=ac.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)})}
async function cleanBlob(blob,onP){const buf=await decode48(blob);if(buf.duration>900)throw new Error('long');
  const n=buf.length,ch=buf.numberOfChannels,mono=new Float32Array(n);for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)mono[i]+=d[i]/ch}
  const rn=await rnnoise(),st=rn.createDenoiseState(),N=rn.frameSize,out=new Float32Array(n),fr=new Float32Array(N);
  try{for(let i=0;i<n;i+=N){for(let k=0;k<N;k++)fr[k]=(mono[i+k]||0)*32768;st.processFrame(fr);for(let k=0;k<N&&i+k<n;k++)out[i+k]=fr[k]/32768;
    if((i/N)%300===299){onP&&onP(i/n);await new Promise(r=>setTimeout(r,0))}}}finally{st.destroy()}
  let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(out[i]));if(pk>1e-4){const gn=Math.min(4,.89/pk);for(let i=0;i<n;i++)out[i]*=gn}
  const ob=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:48000});ob.copyToChannel(out,0);ob.copyToChannel(out,1);
  return new Blob([UMusic.toWav(ob)],{type:'audio/wav'})}
window.cleanVoice=async function(){const it=soundTarget();if(!it){toast('Add a video or a sound first');return}closeSheet();
  if(it.track==='audio'&&it.cleanSrc){pushHist();const b=await DB.get('files',it.cleanSrc);if(b){const m=await loadMedia(new File([b],'voice.wav',{type:b.type||'audio/wav'}),'audio');if(it.el&&it.el.pause)it.el.pause();it.el=m.el;it.fk=it.cleanSrc;delete it.cleanSrc;it.name=(it.name||'').replace(/^Clean: /,'');afterChange();toast('Your original sound is back')}return}
  const src=await DB.get('files',it.vcSrc||it.fk);if(!src){toast('This sound could not be read');return}
  const set=p=>{const s=document.querySelector('#busy span,#busyT');if(s)s.textContent='Cleaning the voice… '+Math.round(p*100)+'%'};
  showBusy('Cleaning the voice… 0%');let out;
  try{out=await cleanBlob(src,set)}catch(e){hideBusy();toast(e&&e.message==='long'?'Pick a clip under 15 minutes for Clean voice.':'The voice could not be cleaned here. Check your connection and try again.',4000);return}
  hideBusy();const f=new File([out],'Clean voice.wav',{type:'audio/wav'});
  if(it.track==='audio'){const m=await loadMedia(f,'audio');pushHist();it.cleanSrc=it.fk;if(it.el&&it.el.pause)it.el.pause();it.el=m.el;it.fk=storeFile(f);it.name='Clean: '+(it.name||'sound');afterChange();toast('Voice cleaned. Tap Clean voice again on this sound to get the old one back.',4000);return}
  // a video: the clean sound goes on the sound line under it, and the clip's own sound is turned off
  const ok=await addAudio(f,'Clean voice',it.start);if(!ok)return;const a=E.items[E.items.length-1];
  a.in=it.in||0;a.speed=it.speed||1;a.dur=it.dur;a.vol=1;a.cleanOf=it.id;it.vol=0;afterChange();toast('Voice cleaned. The clean sound is under your clip, and the clip\'s own sound is off.',4500)};

/* ---------- Text menu: plain text, 3D wall text, Smart writer ---------- */
window.openTextMenu=function(){const sh=$('sheet'),lk=window.UPro&&UPro.locked&&UPro.locked();
  sh.innerHTML=`<div class="hd"><b>Text</b><button class="done" id="shDone">Close</button></div>
  <div class="big"><button id="tmAdd"><b>Add text</b><span>Type words on your video</span></button>
  <button id="tmWall"><b>3D wall text${lk?' <em class="wgpro">PRO</em>':''}</b><span>Big 3D letters drop one by one, then a glowing line pops in</span></button></div>`;
  sh.className='sheet';showSheet();$('shDone').onclick=closeSheet;
  $('tmAdd').onclick=()=>{closeSheet();addText()};
  $('tmWall').onclick=async()=>{if(!mains().length){toast('Add a clip first, then put 3D wall text on it.');return}if(window.UPro&&!UPro.tryTool('walltext'))return;
    const L=await pieceFrom('Text effects','3D wall text');if(!L){toast('That could not load. Check your connection and try again.');return}
    addPiece(L,'3D wall text');const p=byId(E.sel);if(p){p.dur=Math.max(.5,Math.min(6,total()-p.start));p.y=.36;draw();renderTimeline();scheduleSave()}toast('3D wall text added. Tap Edit to change the word, colour and 3D look.',3500)};};

/* ---------- Style > 3D wall text: turns the text you are editing into 3D wall letters ---------- */
window.textToWall=async function(it){if(!mains().length){toast('Add a clip first, then put 3D wall text on it.');return}if(window.UPro&&!UPro.tryTool('walltext'))return;
  const L=await pieceFrom('Text effects','3D wall text');if(!L){toast('That could not load. Check your connection and try again.');return}
  const word=String(it&&it.text||'').replace(/\s+/g,' ').trim(),st=it?it.start:null,du=it?it.dur:null;
  if(word&&word!=='Your text here')L.text=word.toUpperCase().slice(0,16);
  closeSheet();if(it){const i=E.items.indexOf(it);if(i>=0){pushHist();E.items.splice(i,1)}}
  addPiece(L,'3D wall text');const p=byId(E.sel);if(p){if(st!=null){p.start=st;p.dur=Math.max(.5,Math.min(Math.max(du||0,3),total()-st))}else p.dur=Math.max(.5,Math.min(6,total()-p.start));p.y=.36;draw();renderTimeline();scheduleSave()}
  toast('3D wall text added. Tap Edit to change the word, colour and 3D look.',3500)};

/* ---------- the AI tools, opened inside the editor ---------- */
const AI={writer:'Smart writer',voiceover:'AI voiceover',beatsync:'Beat sync',eraser:'Magic eraser',reframe:'Auto reframe'};
let aiFrom=null,aiK='';
function aiTool(k,from){aiFrom=from||null;aiK=k;closeSheet();pause();let ov=$('aiOv');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='aiOv';ov.style.cssText='position:fixed;inset:0;z-index:60;background:#0d0f0e;display:flex;flex-direction:column';
  ov.innerHTML=`<div style="display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px;border-bottom:1px solid #2a312d"><button type="button" id="aiX" style="border:0;background:#252b28;color:#eef3f0;border-radius:99px;padding:8px 14px;font:700 14px system-ui">‹ Back to editor</button><b style="color:#eef3f0;font:700 16px system-ui">${AI[k]||'AI tool'}</b></div>
  <iframe id="aiF" title="${AI[k]||'AI tool'}" src="/ai.html?inedit=1#${k}" style="flex:1;border:0;width:100%;background:#0d0f0e" allow="microphone; autoplay"></iframe>`;
  document.body.appendChild(ov);$('aiX').onclick=aiClose}
function aiClose(){const ov=$('aiOv');if(ov)ov.remove();try{draw()}catch(e){}}
// what the tool starts with: the clip it was opened from
window.UEdAI={
  src:async()=>{const it=aiFrom&&byId(aiFrom);if(!it||!it.fk)return null;const b=await DB.get('files',it.fk);if(!b)return null;return new File([b],(it.name||'clip')+(it.kind==='image'?'.jpg':'.mp4'),{type:b.type||(it.kind==='image'?'image/jpeg':'video/mp4')})},
  // what the tool made comes back to the timeline
  async result(blob,name){const k=aiK,it=aiFrom&&byId(aiFrom);aiFrom=null;
    const f=new File([blob],name||'umacut',{type:blob.type||''}),kind=kindOf(f);aiClose();
    try{if(kind==='audio'){if(await addAudio(f,k==='voiceover'?'AI voiceover':'Sound',E.t))toast('Added to your timeline at the white line');return}
      if(it&&(k==='eraser'||k==='reframe')){const m=await loadMedia(f,kind);pushHist();Object.assign(it,{kind,el:m.el,fk:storeFile(f),w:m.w,h:m.h,srcDur:m.dur,in:0});if(kind==='image')it.speed=1;else it.dur=Math.min(it.dur,m.dur/(it.speed||1));afterChange();toast(k==='eraser'?'Your clip is updated with the erased photo':'Your clip is now 9:16 with the face kept in frame',3500);return}
      await addMainFiles([f]);toast(k==='beatsync'?'Your beat-synced video is added at the end of the timeline':'Added to your timeline',3500)}catch(e){toast('That could not be added. Try again.')}
    return 'shared'},
  text(s){s=String(s||'').trim();if(!s)return;aiClose();if(!mains().length){toast('Add a clip first, then add text to it.');return}
    pushHist();E.items.push({...base(),id:uid++,track:'text',kind:'text',text:s.slice(0,400),style:'outline',anim:'pop',size:6,x:.5,y:.5,start:E.t,dur:3,srcDur:Infinity});if(window.UBrand)try{UBrand.style(E.items[E.items.length-1])}catch(e){}
    E.sel=E.items[E.items.length-1].id;afterChange();toast('Added to your video. Tap Edit to change it.')},
  close:aiClose};
window.aiTool=aiTool;
})();
