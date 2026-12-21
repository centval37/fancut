/* Umacut AI tools (ai.html). Every tool here is free to run:
   it uses Apple's own tools in the iPhone app, or free open models inside the browser (ai-core.js).
   Tools: Script to video, Clean voice, Cut out, Smart writer, Magic eraser, Auto reframe, Beat sync, 3D wall text. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEBUG=/[?&]selftest\b/.test(location.search);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const plain=m=>Object.assign(new Error(m),{plain:true});
const msgOf=e=>{const m=String(e&&e.message||'');return (e&&e.plain)||(m.length<160&&/^[A-Z][^{}<>]*[.!]$/.test(m))?m:'Something went wrong. Please try again.'};
function toast(t,ms){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:50;background:#eef3f0;color:#0d0f0e;font:600 14px system-ui;padding:10px 16px;border-radius:999px;box-shadow:0 10px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center';document.body.appendChild(d);setTimeout(()=>d.remove(),ms||2600)}
const COVER=(sw,sh,dw,dh)=>{const s=Math.max(dw/sw,dh/sh),w=sw*s,h=sh*s;return [(dw-w)/2,(dh-h)/2,w,h]};

/* ---------- small UI builders ---------- */
function ui(root,html){root.innerHTML=html;return id=>root.querySelector('#'+id)}
function chips(el,val,on){el.querySelectorAll('[data-v]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.v===String(val)));b.onclick=()=>{el.querySelectorAll('[data-v]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));on(b.dataset.v)}})}
function progress(barEl,noteEl){return {set(f,t){if(barEl)barEl.style.width=Math.round(clamp(f,0,1)*100)+'%';if(t!=null&&noteEl){noteEl.className='note';noteEl.textContent=t}},
  err(e){if(barEl)barEl.style.width='0';console.warn('AI tool error:',e);if(noteEl){noteEl.className='err';noteEl.textContent=(typeof e==='string'?e:msgOf(e))+(DEBUG&&e&&e.message?' ['+e.message+' | '+String(e.stack||'').split('\n').slice(0,2).join(' / ')+']':'')}},
  ok(t){if(barEl)barEl.style.width='100%';if(noteEl){noteEl.className='ok';noteEl.textContent=t}}}}
function videoInfo(url){return new Promise((res,rej)=>{const v=document.createElement('video');v.preload='metadata';v.muted=true;v.playsInline=true;
  const t=setTimeout(()=>rej(plain('That video could not be opened.')),20000);
  v.onloadedmetadata=()=>{clearTimeout(t);res({dur:v.duration,w:v.videoWidth,h:v.videoHeight,el:v})};v.onerror=()=>{clearTimeout(t);rej(plain('That video could not be opened.'))};v.src=url})}
const proOK=k=>!window.UPro||UPro.tryTool(k);
const proTag=k=>window.UPro&&UPro.locked&&UPro.locked()?(UPro.toolTriesLeft(k)>0?`<p class="note">${UPro.toolTriesLeft(k)} free tries left, then Umacut Pro.</p>`:'<p class="note">Part of Umacut Pro.</p>'):'';
const even=n=>Math.max(2,Math.round(n/2)*2);
async function saved(how,p){if(how==='photos')p.ok('Saved to your Photos.');else if(how==='shared')p.ok('Done.');else if(how==='download')p.ok('Saved to your downloads.')}

/* =====================================================================
   1. CLEAN VOICE: RNNoise (BSD-3 model, Apache-2.0 wasm build) removes background noise
   ===================================================================== */
let rnP=null;
const rnnoise=()=>rnP||(rnP=import('/vendor/rnnoise.js').then(m=>m.Rnnoise.load()).catch(e=>{rnP=null;throw plain('The voice cleaner could not load. Check your internet and try again.')}));
// mono 48 kHz Float32Array -> cleaned copy. onProg(f)
async function denoise(mono,onProg){
  const rn=await rnnoise(),st=rn.createDenoiseState(),N=rn.frameSize,out=new Float32Array(mono.length),fr=new Float32Array(N);
  try{
    for(let i=0;i<mono.length;i+=N){
      for(let k=0;k<N;k++)fr[k]=(mono[i+k]||0)*32768;
      st.processFrame(fr);
      for(let k=0;k<N&&i+k<out.length;k++)out[i+k]=fr[k]/32768;
      if((i/N)%400===399){onProg&&onProg(i/mono.length);await sleep(0)}
    }
  }finally{st.destroy()}
  return out;
}
function monoOf(buf){const n=buf.length,m=new Float32Array(n),ch=buf.numberOfChannels;for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)m[i]+=d[i]/ch}return m}
function stereoBuf(mono,rate){const b=new AudioBuffer({length:mono.length,numberOfChannels:2,sampleRate:rate});b.copyToChannel(mono,0);b.copyToChannel(mono,1);return b}
function peakNormalize(a,target){let p=0;for(let i=0;i<a.length;i++)p=Math.max(p,Math.abs(a[i]));if(p<1e-4)return a;const g=Math.min(4,target/p);for(let i=0;i<a.length;i++)a[i]*=g;return a}

const voice={icon:'🎙️',name:'Clean voice',blurb:'Removes fan, traffic and room noise from your voice',
render(root){
  const q=ui(root,`<h1>Clean voice</h1><p class="sub">Removes background noise (fans, traffic, wind, room echo) and keeps your voice. Works with videos and sound files.</p>
  <div class="card"><label class="pick main">Choose a video or sound<input id="f" type="file" accept="video/*,audio/*"></label><p class="note" id="fi">Up to 10 minutes.</p></div>
  <div class="card" id="c2" hidden><h2>Listen</h2>
    <label class="rng">Strength <input id="str" type="range" min="40" max="100" value="100"></label>
    <div class="row"><button class="chip" id="boost" aria-pressed="true">Make my voice louder</button></div>
    <div class="row"><button class="btn" id="pa">▶ Before</button><button class="btn" id="pb">▶ After</button></div>
    <button class="btn main" id="save" disabled>Save</button>
    <div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>`);
  const P=progress(q('pr'),q('st'));let src=null,orig=null,clean=null,ac=null,playing=null,info=null,url=null;
  const stop=()=>{try{playing&&playing.stop()}catch(_){}playing=null};
  const play=buf=>{stop();ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start();playing=s};
  let cleanMono=null,origMono=null;
  const mixed=()=>{const s=q('str').value/100,n=origMono.length,m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=cleanMono[i]*s+origMono[i]*(1-s)*.25;if(q('boost').getAttribute('aria-pressed')==='true')peakNormalize(m,.89);return stereoBuf(m,48000)};
  q('boost').onclick=()=>{const b=q('boost');b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));clean=mixed()};
  q('str').oninput=()=>{if(cleanMono)clean=mixed()};
  q('pa').onclick=()=>orig&&play(orig);q('pb').onclick=()=>clean&&play(clean);
  q('f').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;src=f;stop();q('c2').hidden=false;q('save').disabled=true;cleanMono=null;
    q('fi').textContent=f.name;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);info=null;
    try{
      P.set(.05,'Reading the sound…');
      if(/^video/.test(f.type)||/\.(mp4|mov|m4v|webm)$/i.test(f.name)){info=await videoInfo(url);if(info.dur>600)throw plain('Please pick a video under 10 minutes.')}
      let buf=null;
      try{buf=await UAI.decode(await f.arrayBuffer(),48000)}
      catch(_){if(info&&window.UFast){const K=await UFast.kit(even(Math.min(info.w,1280)),even(Math.min(info.h,1280)),true);if(K)buf=await UFast.mix(K,info.dur,[{url,at:0,from:0,len:info.dur,gain:1}])}}
      if(!buf)throw plain('The sound in this file could not be read.');
      if(buf.duration>600)throw plain('Please pick something under 10 minutes.');
      orig=buf;origMono=monoOf(buf);
      P.set(.15,'Cleaning your voice… (keep this screen open)');
      cleanMono=await denoise(origMono,f2=>P.set(.15+f2*.8));
      clean=mixed();q('save').disabled=false;P.ok('Done. Tap ▶ After to hear it.');
    }catch(err){P.err(err)}
  };
  q('save').onclick=async()=>{
    if(!clean)return;stop();q('save').disabled=true;
    try{
      if(!info){const how=await UAI.save(UAI.wav(clean),(src.name.replace(/\.[^.]+$/,'')||'voice')+'-clean.wav');await saved(how,P);return}
      // video: same picture, clean sound
      const s=Math.min(1,1920/Math.max(info.w,info.h)),W=even(info.w*s),H=even(info.h*s);
      const K=window.UFast&&await UFast.kit(W,H,true);
      if(!K){const how=await UAI.save(UAI.wav(clean),'voice-clean.wav');P.ok('This browser cannot save video here, so the clean sound was saved on its own.');return}
      const cv=UAI.mk(W,H),g=cv.getContext('2d'),fps=30,N=Math.ceil(info.dur*fps),times=Array.from({length:N},(_,i)=>Math.min(i/fps,info.dur-.001));
      const feed=await UFast.frames(K,url,times,Math.max(W,H));
      try{
        P.set(.02,'Saving your video…');
        const blob=await UFast.encode({kit:K,canvas:cv,w:W,fps,dur:info.dur,audio:clean,onProgress:f2=>P.set(f2),
          draw:async t=>{const fr=await feed.next(t);if(fr)g.drawImage(fr,0,0,W,H)}});
        await saved(await UAI.save(blob,'umacut-clean-voice.mp4'),P);
      }finally{feed.close()}
    }catch(err){P.err(err)}finally{q('save').disabled=false}
  };
  return ()=>{stop();try{ac&&ac.close()}catch(_){}}
}};

/* =====================================================================
   2. CUT OUT: Apple Vision on iPhone (any subject), MediaPipe in the browser (people)
   ===================================================================== */
const cutout={icon:'✂️',name:'Cut out',blurb:'Lift a person or object out of a photo',
render(root){
  const q=ui(root,`<h1>Cut out</h1><p class="sub" id="who">Lifts the subject out of your photo so you can put it anywhere.</p>
  <div class="card"><label class="pick main">Choose a photo<input id="f" type="file" accept="image/*"></label></div>
  <div class="card" id="c2" hidden><div class="stage checker" id="stg"><canvas id="cv"></canvas></div>
    <p class="note">Background</p><div class="row" id="bg"><button class="chip" data-v="none">See-through</button><button class="chip" data-v="#ffffff">White</button><button class="chip" data-v="#111111">Black</button><button class="chip" data-v="#22c55e">Green</button><button class="chip" data-v="blur">Blurred photo</button></div>
    <label class="rng">Outline <input id="ol" type="range" min="0" max="30" value="0"></label>
    <button class="btn main" id="save" disabled>Save picture</button><div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>`);
  const P=progress(q('pr'),q('st'));let base=null,cut=null,bg='none';
  UAI.native().then(n=>{q('who').textContent=n&&n.cutout?'Lifts any subject (people, pets, products, food) out of your photo, right on this iPhone.':'Lifts people out of your photo, right in your browser. In the Umacut iPhone app it works for any object too.'});
  const draw=()=>{if(!cut)return;const c=q('cv'),g=c.getContext('2d');c.width=cut.width;c.height=cut.height;g.clearRect(0,0,c.width,c.height);
    if(bg==='blur'){g.filter=`blur(${Math.round(c.width/60)}px)`;g.drawImage(base,-20,-20,c.width+40,c.height+40);g.filter='none'}else if(bg!=='none'){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}
    const o=+q('ol').value;if(o>0){const t=UAI.mk(c.width,c.height),tg=t.getContext('2d');tg.drawImage(cut,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle='#fff';tg.fillRect(0,0,t.width,t.height);
      const s=o*c.width/1080;for(let a=0;a<16;a++){const r=a/16*Math.PI*2;g.drawImage(t,Math.cos(r)*s,Math.sin(r)*s)}}
    g.drawImage(cut,0,0)};
  chips(q('bg'),'none',v=>{bg=v;q('stg').classList.toggle('checker',v==='none');draw()});q('ol').oninput=draw;
  q('f').onchange=async e=>{const f=e.target.files[0];if(!f)return;q('c2').hidden=false;q('save').disabled=true;cut=null;q('cv').width=1;
    try{P.set(.2,'Finding the subject…');base=await UAI.toCanvas(f,2048);const r=await UAI.cutout(base);cut=r.canvas;draw();q('save').disabled=false;P.ok(r.how==='apple'?'Done, cut out by Apple on this iPhone.':'Done.')}catch(err){P.err(err)}};
  q('save').onclick=async()=>{const c=q('cv');const png=bg==='none';const blob=await new Promise(r=>c.toBlob(r,png?'image/png':'image/jpeg',.92));await saved(await UAI.save(blob,png?'umacut-cutout.png':'umacut-cutout.jpg'),P)};
}};

/* =====================================================================
   3. SMART WRITER: Apple's built-in model on iPhone 15 Pro and newer, hook formulas everywhere else
   ===================================================================== */
const MODES={
  hooks:{n:'Hooks',ask:'Write 5 short, scroll-stopping opening lines (hooks) for a short vertical video about the topic below. Each under 12 words. One per line, no numbering, no quotes, no emoji.'},
  titles:{n:'Titles',ask:'Write 5 catchy titles for a short video about the topic below. Each under 60 characters. One per line, no numbering, no quotes.'},
  caption:{n:'Caption + hashtags',ask:'Write one short social media caption (2 sentences) for a video about the topic below, then a blank line, then 8 relevant hashtags on one line.'},
  script:{n:'30-second script',ask:'Write a 30-second spoken script for a short vertical video about the topic below: a strong hook line, three quick points, and a one-line call to action. Plain sentences, no headings, no stage directions.'},
  punch:{n:'Make it punchier',ask:'Rewrite the text below so it is punchier and easier to say on camera: shorter sentences, no filler words, same meaning. Return only the rewritten text.'}
};
const INSTR='You are a writing helper inside Umacut, an app for short-form video creators. Write in clear, natural English for a general audience. Never invent facts, numbers or quotes about real people. Keep it friendly and suitable for all ages.';
const HOOKS=['Nobody talks about this side of {t}.','Stop scrolling if you care about {t}.','The truth about {t} that nobody tells you.','3 things I wish I knew about {t} sooner.','This changed how I see {t} forever.','{T} explained in 30 seconds.','If {t} confuses you, watch this.','Here\'s what most people get wrong about {t}.','The biggest mistake people make with {t}.'];
const TITLES=['{T} in 30 Seconds','The Truth About {T}','{T}: What Nobody Tells You','{T} Explained Simply','5 Things to Know About {T}','Why Everyone Is Talking About {T}'];
const FILLER=/\b(really|very|just|actually|basically|honestly|literally|so basically|kind of|sort of|you know|i think that|i think|in order to)\b\s*/gi;
const SMALL=new Set(['a','an','the','as','of','to','in','on','for','and','or','at','by','with']);const cap=s=>s.split(' ').map((w,i)=>i&&SMALL.has(w.toLowerCase())?w.toLowerCase():(w===w.toLowerCase()?w.charAt(0).toUpperCase()+w.slice(1):w)).join(' ');
const pick=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
const HOW_HOOKS=['Here\'s how to {v} (and it actually works).','The fastest way to {v}.','Stop scrolling if you want to {v}.','3 ways to {v} that nobody tells you about.','If you want to {v}, watch this.','The biggest mistake people make when they try to {v}.','I wish someone showed me how to {v} sooner.','You can {v} with one simple change.'];
const HOW_TITLES=['How to {V} (The Easy Way)','How to {V} in 30 Seconds','3 Simple Ways to {V}','The Fastest Way to {V}','How I Learned to {V}','Want to {V}? Watch This'];
function formulas(mode,text){
  const t=text.trim().replace(/[.!?]+$/,'').slice(0,80)||'this';
  const how=t.match(/^\s*how (?:to|do i|can i|do you|can you)\s+(.+)$/i);
  if(how&&(mode==='hooks'||mode==='titles')){const v=how[1].trim();return mode==='hooks'?pick(HOW_HOOKS,5).map(h=>h.replace('{v}',v.toLowerCase())):pick(HOW_TITLES,5).map(h=>h.replace('{V}',cap(v.toLowerCase())))}
  const tl=/^[A-Z][a-z]/.test(t)&&!/^(The|A|An|My|Our|Your|How|Why|What|When)\b/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1),fill=h=>h.replace('{t}',tl).replace('{T}',t.charAt(0).toUpperCase()+t.slice(1));
  if(mode==='hooks')return pick(HOOKS,5).map(fill);
  if(mode==='titles')return pick(TITLES,5).map(h=>h.replace('{T}',cap(t)));
  if(mode==='caption'){const tags=[...new Set((t.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).slice(0,4))].map(w=>'#'+w);return [`${how?'Here\'s how to '+how[1].trim().toLowerCase():'Everything you need to know about '+tl}, in under a minute. Save this for later!`+'\n\n'+tags.concat(['#contentcreator','#fyp','#learnontiktok','#shorts']).slice(0,8).join(' ')]}
  if(mode==='script')return [`${how?pick(HOW_HOOKS,1)[0].replace('{v}',how[1].trim().toLowerCase()):fill(pick(HOOKS,1)[0])}\n\nFirst, [your first point].\n\nSecond, [your second point].\n\nAnd third, [the one most people miss].\n\nFollow for more like this.`];
  // punchier
  const out=text.replace(FILLER,'').split(/(?<=[.!?])\s+/).flatMap(s=>s.length>90?s.split(/,\s+(?:and|but|so)\s+|;\s+/):[s]).map(s=>s.trim()).filter(Boolean).map(s=>s.charAt(0).toUpperCase()+s.slice(1).replace(/[,;]$/,'')).map(s=>/[.!?]$/.test(s)?s:s+'.');
  return [out.join(' ')];
}
const writer={icon:'✍️',name:'Smart writer',blurb:'Hooks, titles, captions and scripts in seconds',
render(root){
  const q=ui(root,`<h1>Smart writer</h1><p class="sub">Tell it what your video is about. It writes hooks, titles, captions and scripts.</p>
  <div class="card"><div class="row" id="md">${Object.entries(MODES).map(([k,m])=>`<button class="chip" data-v="${k}">${m.n}</button>`).join('')}</div>
    <textarea id="tx" placeholder="What's your video about? For example: how to save money as a student"></textarea>
    <button class="btn main" id="go">Write it</button><p class="note" id="eng"></p></div>
  <div class="card" id="c2" hidden><div class="outs" id="outs"></div><p class="note" id="st"></p></div>`);
  let mode='hooks',state='web';
  const setPh=()=>{q('tx').placeholder=mode==='punch'?'Paste the script you want to make punchier':'What\'s your video about? For example: how to save money as a student'};
  chips(q('md'),mode,v=>{mode=v;setPh()});
  UAI.writerState().then(s=>{state=s;q('eng').textContent=s==='ready'?'Written by Apple\'s built-in AI on this iPhone. Nothing leaves your phone.':
    s==='off'?'Turn on Apple Intelligence in Settings to get AI writing. Until then you get ready-made formulas.':
    s==='downloading'?'Apple\'s AI is still downloading on this iPhone, so ready-made formulas are used for now.':
    s==='web'?'In the browser this uses ready-made formulas that work well for short videos. On iPhone 15 Pro and newer, the Umacut app writes with Apple\'s built-in AI.':
    'This iPhone uses ready-made formulas. AI writing needs iPhone 15 Pro or newer.'});
  q('go').onclick=async()=>{
    const text=q('tx').value.trim();if(!text){toast(mode==='punch'?'Paste your script first':'Type what your video is about');return}
    q('go').disabled=true;q('c2').hidden=false;q('outs').innerHTML='';q('st').className='note';q('st').textContent='Writing…';
    let lines=null,usedAI=false;
    try{
      if(state==='ready'){const r=await UAI.write(INSTR,MODES[mode].ask+'\n\n'+(mode==='punch'?'Text:':'Topic:')+' '+text.slice(0,1500),.8);
        lines=(mode==='hooks'||mode==='titles')?r.split(/\n+/).map(s=>s.replace(/^\s*(\d+[.)]|[-•*])\s*/,'').replace(/^["“]|["”]$/g,'').trim()).filter(Boolean).slice(0,6):[r];usedAI=true}
    }catch(e){lines=null}
    if(!lines||!lines.length)lines=formulas(mode,text);
    q('outs').innerHTML=lines.map((l,i)=>`<div class="out"><p>${esc(l)}</p><div class="row" style="flex-direction:column;gap:6px"><button data-c="${i}">Copy</button>${mode==='script'||mode==='punch'?`<button data-tp="${i}">Teleprompter</button>`:''}</div></div>`).join('');
    q('outs').querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(lines[+b.dataset.c]);toast('Copied')}catch(_){toast('Could not copy')}});
    q('outs').querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{try{const k='tp-scripts',a=JSON.parse(localStorage.getItem(k)||'[]'),id=Date.now();a.unshift({id,title:text.slice(0,40),text:lines[+b.dataset.tp]});localStorage.setItem(k,JSON.stringify(a));localStorage.setItem('tp-cur',JSON.stringify(id))}catch(_){}location.href='/teleprompter.html'});
    q('st').textContent=usedAI?'Tap Write it again for new ideas.':'Tap Write it again for different ones.';q('go').disabled=false;
  };
}};

/* =====================================================================
   4. MAGIC ERASER: MI-GAN (MIT code and weights) fills in what you paint over, in the browser
   ===================================================================== */
const ORT_VER='1.20.1',ORT=`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VER}/dist/`;
const MIGAN_URL='https://huggingface.co/andraniksargsyan/migan/resolve/main/migan_pipeline_v2.onnx';
let ortP=null,miganP=null;
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(plain('Could not load the eraser. Check your internet and try again.'));document.head.appendChild(s)});
const ortLib=()=>ortP||(ortP=loadScript(ORT+'ort.wasm.min.js').then(()=>{ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1;return ort}).catch(e=>{ortP=null;throw e}));
async function cachedFetch(url,onProg){
  let cache=null;try{cache=await caches.open('umacut-models');const hit=await cache.match(url);if(hit)return await hit.arrayBuffer()}catch(_){}
  const r=await fetch(url);if(!r.ok)throw plain('The model could not be downloaded. Check your internet and try again.');
  const total=+r.headers.get('content-length')||0,rd=r.body.getReader(),parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProg&&total&&onProg(got/total)}
  const buf=await new Blob(parts).arrayBuffer();try{cache&&await cache.put(url,new Response(buf.slice(0)))}catch(_){}
  return buf;
}
const migan=onProg=>miganP||(miganP=(async()=>{const o=await ortLib();const m=await cachedFetch(MIGAN_URL,onProg);return o.InferenceSession.create(m,{executionProviders:['wasm']})})().catch(e=>{miganP=null;throw e}));
async function erase(img,mask,onProg){   // img, mask: canvases same size; mask painted where to erase
  const sess=await migan(onProg),W=img.width,H=img.height,n=W*H;
  const id=img.getContext('2d').getImageData(0,0,W,H).data,md=mask.getContext('2d').getImageData(0,0,W,H).data;
  const im=new Uint8Array(3*n),mk=new Uint8Array(n);
  for(let i=0;i<n;i++){im[i]=id[i*4];im[n+i]=id[i*4+1];im[2*n+i]=id[i*4+2];mk[i]=md[i*4+3]>20?0:255}
  const feeds={};feeds[sess.inputNames[0]]=new ort.Tensor('uint8',im,[1,3,H,W]);feeds[sess.inputNames[1]]=new ort.Tensor('uint8',mk,[1,1,H,W]);
  const out=(await sess.run(feeds))[sess.outputNames[0]].data;
  const c=UAI.mk(W,H),g=c.getContext('2d'),od=g.createImageData(W,H);
  for(let i=0;i<n;i++){od.data[i*4]=out[i];od.data[i*4+1]=out[n+i];od.data[i*4+2]=out[2*n+i];od.data[i*4+3]=255}
  g.putImageData(od,0,0);return c;
}
const eraser={icon:'🪄',name:'Magic eraser',blurb:'Paint over people or things to remove them',
render(root){
  const q=ui(root,`<h1>Magic eraser</h1><p class="sub">Paint over what you want gone (a person in the back, a sign, a bin). The AI fills it in with what should be behind it.</p>
  <div class="card"><label class="pick main">Choose a photo<input id="f" type="file" accept="image/*"></label></div>
  <div class="card" id="c2" hidden><div class="stage" id="stg"><canvas id="cv"></canvas><canvas id="mk" style="position:absolute;inset:0;width:100%;height:100%;opacity:.55"></canvas></div>
    <label class="rng">Brush size <input id="bs" type="range" min="10" max="120" value="40"></label>
    <div class="row"><button class="btn" id="undo">Undo</button><button class="btn" id="clr">Clear paint</button><button class="btn main" id="go">Erase</button></div>
    <button class="btn" id="save" disabled>Save photo</button><div class="bar"><i id="pr"></i></div><p class="note" id="st">The first time, the eraser downloads once (about 28 MB).</p></div>`);
  const P=progress(q('pr'),q('st'));let img=null,hist=[];const mk=q('mk'),mg=mk.getContext('2d');
  const show=()=>{const c=q('cv');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);mk.width=img.width;mk.height=img.height};
  q('f').onchange=async e=>{const f=e.target.files[0];if(!f)return;q('c2').hidden=false;img=await UAI.toCanvas(f,1536);hist=[];show();q('save').disabled=true;P.set(0,'Paint over what you want to remove, then tap Erase.');migan().catch(()=>{})};
  let drawing=false,last=null;
  const pt=e=>{const r=mk.getBoundingClientRect();return [(e.clientX-r.left)/r.width*mk.width,(e.clientY-r.top)/r.height*mk.height]};
  const dot=(a,b)=>{const s=+q('bs').value*mk.width/700;mg.strokeStyle=mg.fillStyle='#ff2d55';mg.lineCap='round';mg.lineWidth=s;mg.beginPath();if(b){mg.moveTo(b[0],b[1]);mg.lineTo(a[0],a[1]);mg.stroke()}else{mg.arc(a[0],a[1],s/2,0,Math.PI*2);mg.fill()}};
  mk.addEventListener('pointerdown',e=>{if(!img)return;drawing=true;mk.setPointerCapture(e.pointerId);hist.push(mg.getImageData(0,0,mk.width,mk.height));if(hist.length>20)hist.shift();last=pt(e);dot(last)});
  mk.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);dot(p,last);last=p});
  ['pointerup','pointercancel'].forEach(t=>mk.addEventListener(t,()=>{drawing=false}));
  q('undo').onclick=()=>{const h=hist.pop();if(h)mg.putImageData(h,0,0)};
  q('clr').onclick=()=>{hist.push(mg.getImageData(0,0,mk.width,mk.height));mg.clearRect(0,0,mk.width,mk.height)};
  q('go').onclick=async()=>{if(!img)return;const d=mg.getImageData(0,0,mk.width,mk.height).data;let any=false;for(let i=3;i<d.length;i+=16)if(d[i]>20){any=true;break}
    if(!any){toast('Paint over something first');return}
    if(!proOK('eraser'))return;
    q('go').disabled=true;try{P.set(.05,'Getting the eraser ready…');
      // make the painted area a little bigger so edges blend
      const grow=UAI.mk(mk.width,mk.height),gg=grow.getContext('2d');gg.filter=`blur(${Math.max(2,mk.width/200)}px)`;gg.drawImage(mk,0,0);gg.drawImage(mk,0,0);
      const res=await erase(img,grow,f=>P.set(.05+f*.75,'Downloading the eraser (only the first time)…'));
      img=res;show();hist=[];q('save').disabled=false;P.ok('Done. Paint more and erase again if anything is left.')}
    catch(err){P.err(err)}finally{q('go').disabled=false}};
  q('save').onclick=async()=>{const b=await new Promise(r=>q('cv').toBlob(r,'image/jpeg',.94));await saved(await UAI.save(b,'umacut-erased.jpg'),P)};
}};

/* =====================================================================
   5. AUTO REFRAME: finds the face with MediaPipe and follows it in a 9:16 frame
   ===================================================================== */
function smoothPath(xs,alpha){const n=xs.length,f=xs.slice(),b=xs.slice();for(let i=1;i<n;i++)f[i]=f[i-1]+alpha*(xs[i]-f[i-1]);for(let i=n-2;i>=0;i--)b[i]=b[i+1]+alpha*(xs[i]-b[i+1]);return f.map((v,i)=>(v+b[i])/2)}
const reframe={icon:'📐',name:'Auto reframe',blurb:'Turns wide videos into 9:16 and keeps the face in frame',
render(root){
  const q=ui(root,`<h1>Auto reframe</h1><p class="sub">Turns a wide video into a tall 9:16 video for TikTok, Reels and Shorts. It finds the face and keeps it in the frame as people move.</p>
  <div class="card"><label class="pick main">Choose a wide video<input id="f" type="file" accept="video/*"></label><p class="note" id="fi">Up to 3 minutes.</p></div>
  <div class="card" id="c2" hidden><p class="note">Follow</p><div class="row" id="fol"><button class="chip" data-v="face">The face</button><button class="chip" data-v="center">Keep centre</button></div>
    <label class="rng">Zoom <input id="zm" type="range" min="100" max="170" value="100"></label>
    <div class="stage tall"><canvas id="cv" width="540" height="960"></canvas></div>
    <button class="btn main" id="go">Make 9:16 video</button><div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>`);
  const P=progress(q('pr'),q('st'));let url=null,info=null,path=null,follow='face',prevT=0;
  chips(q('fol'),follow,v=>{follow=v;drawPrev()});q('zm').oninput=drawPrev;
  function crop(t){const z=+q('zm').value/100,ch=info.h/z,cw=Math.min(info.w,ch*9/16),chh=cw*16/9;
    let cx=info.w/2,cy=info.h/2;
    if(follow==='face'&&path&&path.x.length){const i=clamp(Math.round(t/path.dt),0,path.x.length-1);cx=path.x[i]*info.w;if(z>1)cy=path.y[i]*info.h}
    return [clamp(cx-cw/2,0,info.w-cw),clamp(cy-chh/2,0,info.h-chh),cw,chh]}
  function drawPrev(){if(!info)return;const c=q('cv'),g=c.getContext('2d'),v=info.el;if(v.readyState<2)return;const [x,y,w,h]=crop(prevT);g.drawImage(v,x,y,w,h,0,0,c.width,c.height)}
  q('f').onchange=async e=>{const f=e.target.files[0];if(!f)return;q('c2').hidden=false;path=null;
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);
    try{info=await videoInfo(url);if(info.dur>180)throw plain('Please pick a video under 3 minutes.');
      if(info.w<=info.h)P.set(0,'This video is already tall. It will be cropped to 9:16 around the face.');
      info.el.currentTime=Math.min(1,info.dur/3);info.el.onseeked=()=>{prevT=info.el.currentTime;drawPrev()};
      // find the face through the video, 5 times a second
      P.set(.02,'Finding the face… (keep this screen open)');
      const K=window.UFast&&await UFast.kit(1080,1920,true);if(!K)throw plain('This browser cannot make videos here. Try Safari or Chrome.');
      const dt=.2,n=Math.max(1,Math.floor(info.dur/dt)),ts=Array.from({length:n},(_,i)=>i*dt),xs=[],ys=[];
      const feed=await UFast.frames(K,url,ts,480);
      try{let lx=.5,ly=.4,seen=0;
        let noFinder=false;
        for(let i=0;i<n;i++){const fr=await feed.next(ts[i]);let fs=[];try{fs=fr?await UAI.findFaces(fr):[]}catch(err){if(i===0){console.warn('face finder',err);noFinder=true;break}}
          if(fs.length){fs.sort((a,b)=>b.w*b.h-a.w*a.h);lx=fs[0].x+fs[0].w/2;ly=fs[0].y+fs[0].h/2;seen++}
          xs.push(lx);ys.push(ly);if(i%10===9){P.set(.02+.3*i/n);await sleep(0)}}
        path={dt,x:smoothPath(xs,.12),y:smoothPath(ys,.08)};
        if(noFinder){xs.length=0;ys.length=0;xs.push(.5);ys.push(.4)}
        P.set(.33,noFinder?'This browser can\'t look for faces, so the frame stays in the centre. Tap Make 9:16 video.':seen?'Face found. Tap Make 9:16 video.':'No face found, so it will stay in the centre.');if(!seen||noFinder){follow='center';chips(q('fol'),follow,v=>{follow=v;drawPrev()})}
      }finally{feed.close()}
      drawPrev();
    }catch(err){P.err(err)}};
  q('go').onclick=async()=>{if(!info)return;q('go').disabled=true;
    try{const W=1080,H=1920,K=await UFast.kit(W,H,true);if(!K)throw plain('This browser cannot make videos here. Try Safari or Chrome.');
      P.set(.02,'Getting the sound ready…');const audio=await UFast.mix(K,info.dur,[{url,at:0,from:0,len:info.dur,gain:1}]).catch(()=>null);
      const fps=30,N=Math.ceil(info.dur*fps),times=Array.from({length:N},(_,i)=>Math.min(i/fps,info.dur-.001));
      const feed=await UFast.frames(K,url,times,Math.max(info.w,info.h)),cv=UAI.mk(W,H),g=cv.getContext('2d');
      try{const blob=await UFast.encode({kit:K,canvas:cv,w:W,fps,dur:info.dur,audio,onProgress:f=>P.set(f,'Making your 9:16 video…'),
          draw:async t=>{const fr=await feed.next(t);if(!fr)return;const s=fr.width/info.w,[x,y,w,h]=crop(t);g.drawImage(fr,x*s,y*s,w*s,h*s,0,0,W,H)}});
        await saved(await UAI.save(blob,'umacut-9x16.mp4'),P)}finally{feed.close()}
    }catch(err){P.err(err)}finally{q('go').disabled=false}};
  return ()=>{if(url)URL.revokeObjectURL(url)}
}};

/* =====================================================================
   7. BEAT SYNC: finds the beat of your song and cuts your clips on it
   ===================================================================== */
function findBeats(buf){
  const sr=buf.sampleRate,m=monoOf(buf),hop=Math.round(sr*.01),win=hop*4,nF=Math.floor((m.length-win)/hop);
  if(nF<200)return null;
  // loudness rise of the low end (kick) and of everything, frame by frame
  const lo=new Float32Array(m.length);let y=0;const a=Math.exp(-2*Math.PI*150/sr);for(let i=0;i<m.length;i++){y=(1-a)*m[i]+a*y;lo[i]=y}
  const env=new Float32Array(nF);let pl=0,pa=0;
  for(let f=0;f<nF;f++){let el=0,ea=0;for(let i=f*hop;i<f*hop+win;i++){el+=lo[i]*lo[i];ea+=m[i]*m[i]}el=Math.log(1e-6+el);ea=Math.log(1e-6+ea);env[f]=Math.max(0,el-pl)*1.5+Math.max(0,ea-pa);pl=el;pa=ea}
  // tempo: the delay (60 to 180 beats a minute) where the pattern repeats best
  let best=0,bestLag=50;for(let lag=33;lag<=100;lag++){let s=0;for(let f=lag;f<nF;f++)s+=env[f]*env[f-lag];s/=(nF-lag);const bpm=6000/lag,w=Math.exp(-Math.pow(Math.log2(bpm/120),2)*1.2);if(s*w>best){best=s*w;bestLag=lag}}
  let bOff=0,bs=-1;for(let o=0;o<bestLag;o++){let s=0;for(let f=o;f<nF;f+=bestLag)s+=env[f];if(s>bs){bs=s;bOff=o}}
  const beats=[];for(let f=bOff;f<nF;f+=bestLag){let k=f,v=env[f];for(let d=-4;d<=4;d++)if(f+d>=0&&f+d<nF&&env[f+d]>v){v=env[f+d];k=f+d}beats.push(k*hop/sr)}
  return {bpm:Math.round(6000/bestLag),beats};
}
const beatsync={icon:'🥁',name:'Beat sync',blurb:'Cuts your clips and photos on the beat of a song',
render(root){
  const q=ui(root,`<h1>Beat sync</h1><p class="sub">Pick a song and some clips or photos. Umacut finds the beat and cuts between them right on it.</p>
  <div class="card"><h2>1. Your song</h2><label class="pick main">Choose a song or video with music<input id="song" type="file" accept="audio/*,video/*"></label><p class="note" id="si">Use music you have the rights to.</p></div>
  <div class="card"><h2>2. Your clips</h2><label class="pick">Choose clips and photos<input id="clips" type="file" accept="video/*,image/*" multiple></label><div class="files" id="cl"></div></div>
  <div class="card"><h2>3. Style</h2><p class="note">Cut every</p><div class="row" id="ev"><button class="chip" data-v="1">Beat</button><button class="chip" data-v="2">2 beats</button><button class="chip" data-v="4">4 beats</button></div>
    <p class="note">Length</p><div class="row" id="ln"><button class="chip" data-v="15">15 s</button><button class="chip" data-v="30">30 s</button><button class="chip" data-v="60">60 s</button></div>
    <div class="row"><button class="chip" id="fl" aria-pressed="true">Flash on the beat</button><button class="chip" id="pz" aria-pressed="true">Zoom punch</button></div>
    <button class="btn main" id="go" disabled>Make video</button><div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>`);
  const P=progress(q('pr'),q('st'));let song=null,songUrl=null,beats=null,clips=[],every=2,len=15;
  chips(q('ev'),every,v=>every=+v);chips(q('ln'),len,v=>len=+v);
  ['fl','pz'].forEach(k=>q(k).onclick=()=>q(k).setAttribute('aria-pressed',String(q(k).getAttribute('aria-pressed')!=='true')));
  const ready=()=>{q('go').disabled=!(song&&beats&&clips.length)};
  q('song').onchange=async e=>{const f=e.target.files[0];if(!f)return;beats=null;ready();q('si').textContent='Listening for the beat…';
    try{song=await UAI.decode(await f.arrayBuffer(),48000);const r=findBeats(song);if(!r||r.beats.length<4)throw plain('No clear beat was found in this song.');beats=r;q('si').textContent=`${f.name}: about ${r.bpm} beats a minute.`;ready()}
    catch(err){song=null;q('si').textContent=msgOf(err)}};
  let pickRun=0;
  q('clips').onchange=async e=>{const run=++pickRun,fs=[...e.target.files].slice(0,30),list=[];q('go').disabled=true;q('cl').textContent='Opening your clips…';
    for(const f of fs){const url=URL.createObjectURL(f);if(/^image/.test(f.type)){try{list.push({kind:'image',url,img:await UAI.toCanvas(f,1920),name:f.name})}catch(_){}}
      else{try{const i=await videoInfo(url);list.push({kind:'video',url,dur:i.dur,w:i.w,h:i.h,name:f.name})}catch(_){}}}
    if(run!==pickRun){list.forEach(c=>URL.revokeObjectURL(c.url));return}
    clips.forEach(c=>URL.revokeObjectURL(c.url));clips=list;
    q('cl').innerHTML=clips.length?clips.map(c=>`<span>${c.kind==='image'?'🖼️':'🎬'} ${esc(c.name)}</span>`).join(''):'<span>None of those could be opened</span>';ready()};
  q('go').onclick=async()=>{if(!proOK('beatsync'))return;q('go').disabled=true;
    try{const W=1080,H=1920,K=window.UFast&&await UFast.kit(W,H,true);if(!K)throw plain('This browser cannot make videos here. Try Safari or Chrome.');
      if(!clips.length)throw plain('Add at least one clip or photo.');const T=Math.min(len,song.duration);
      // cut points: the start, then every N beats
      const cuts=[0];beats.beats.forEach((b,i)=>{if(i%every===0&&b>.25&&b<T-.3)cuts.push(b)});cuts.push(T);
      const segs=[];const used=new Map();for(let i=0;i<cuts.length-1;i++){const c=clips[i%clips.length],from=used.get(c)||0,d=cuts[i+1]-cuts[i];segs.push({c,a:cuts[i],b:cuts[i+1],from:c.kind==='video'&&c.dur?(from+d<=c.dur?from:0):0});if(c.kind==='video')used.set(c,(segs[i].from+d)%Math.max(c.dur,.1))}
      const mus=new AudioBuffer({length:Math.ceil(T*48000),numberOfChannels:2,sampleRate:48000});for(let ch=0;ch<2;ch++){const d=song.getChannelData(Math.min(ch,song.numberOfChannels-1)).subarray(0,mus.length),c=new Float32Array(d);const fo=Math.min(c.length,48000);for(let i=0;i<fo;i++)c[c.length-1-i]*=i/fo;mus.copyToChannel(c,ch)}
      const cv=UAI.mk(W,H),g=cv.getContext('2d'),fps=30,flash=q('fl').getAttribute('aria-pressed')==='true',punch=q('pz').getAttribute('aria-pressed')==='true';
      let si=-1,feed=null;
      try{const blob=await UFast.encode({kit:K,canvas:cv,w:W,fps,dur:T,audio:mus,onProgress:f=>P.set(f,'Making your video…'),
        draw:async t=>{let k=segs.findIndex(s=>t>=s.a&&t<s.b);if(k<0)k=segs.length-1;const s=segs[k],lt=t-s.a,d=s.b-s.a;
          if(k!==si){si=k;if(feed){feed.close();feed=null}if(s.c.kind==='video'){const n=Math.max(1,Math.ceil(d*fps));feed=await UFast.frames(K,s.c.url,Array.from({length:n},(_,i)=>Math.min(s.from+i/fps,s.c.dur-.05)),1920)}}
          let src=s.c.img;if(s.c.kind==='video')src=await feed.next(s.from+lt);
          g.fillStyle='#000';g.fillRect(0,0,W,H);
          if(src){const sw=src.width,sh=src.height,z=(punch?1+.08*Math.max(0,1-lt/.18):1)*(s.c.kind==='image'?1+.06*lt/d:1),[x,y,w,h]=COVER(sw,sh,W,H);
            g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);g.drawImage(src,x,y,w,h);g.restore()}
          if(flash&&lt<.08&&k>0){g.fillStyle=`rgba(255,255,255,${.55*(1-lt/.08)})`;g.fillRect(0,0,W,H)}}});
        await saved(await UAI.save(blob,'umacut-beat-sync.mp4'),P)}finally{if(feed)feed.close()}
    }catch(err){P.err(err)}finally{ready()}};
}};

/* =====================================================================
   8. 3D WALL TEXT: big 3D letters drop one by one onto a wall in your photo or video
   ===================================================================== */
const FONTS={anton:'Anton',bebas:'Bebas Neue',mont:'Montserrat'};
const easeOutBack=k=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2)};
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,m=v=>Math.round(clamp(v*f,0,255));return `rgb(${m(r)},${m(g)},${m(b)})`};
const walltext={icon:'🧱',name:'3D wall text',blurb:'Big 3D letters drop one by one onto a wall',
render(root){
  const q=ui(root,`<h1>3D wall text</h1><p class="sub">Your word lands letter by letter as big 3D letters on a wall or building, then a glowing line pops in. Works best with a still shot.</p>
  <div class="card"><label class="pick main">Choose a photo or video<input id="f" type="file" accept="image/*,video/*"></label></div>
  <div class="card" id="c2" hidden>
    <input id="word" type="text" maxlength="12" value="UMACUT" aria-label="Your word" style="text-transform:uppercase;font-weight:800">
    <input id="sub" type="text" maxlength="28" value="EDIT LIKE THIS" aria-label="Glowing line">
    <div class="stage tall" id="stg"><canvas id="cv" width="540" height="960"></canvas></div>
    <p class="note">Drag on the picture to move the word.</p>
    <div class="row" id="fn"><button class="chip" data-v="anton">Anton</button><button class="chip" data-v="bebas">Bebas</button><button class="chip" data-v="mont">Montserrat</button></div>
    <div class="row" id="col"><button class="chip" data-v="#e11d2e">Red</button><button class="chip" data-v="#ffffff">White</button><button class="chip" data-v="#facc15">Gold</button><button class="chip" data-v="#2563eb">Blue</button></div>
    <label class="rng">Size <input id="sz" type="range" min="40" max="160" value="100"></label>
    <label class="rng">Turn <input id="rt" type="range" min="-30" max="30" value="-6"></label>
    <label class="rng">Slant <input id="sk" type="range" min="-40" max="40" value="-12"></label>
    <label class="rng">Gets smaller along the word <input id="pe" type="range" min="0" max="50" value="22"></label>
    <label class="rng">3D depth <input id="dp" type="range" min="0" max="30" value="12"></label>
    <div class="row"><button class="btn" id="play">▶ Preview</button><button class="btn main" id="go">Make video</button></div>
    <div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>`);
  const P=progress(q('pr'),q('st'));let bg=null,url=null,info=null,font='anton',color='#e11d2e',pos={x:.5,y:.38},anim=0;
  chips(q('fn'),font,v=>{font=v;draw(9)});chips(q('col'),color,v=>{color=v;draw(9)});
  ['sz','rt','sk','pe','dp','word','sub'].forEach(k=>q(k).oninput=()=>draw(9));
  document.fonts&&document.fonts.load('900 80px Anton');document.fonts&&document.fonts.load('80px "Bebas Neue"');document.fonts&&document.fonts.load('900 80px Montserrat');
  const DUR=()=>info?Math.min(info.dur,20):5;
  // draws one frame at time t onto ctx (W x H), background already drawn
  function scene(g,W,H,t){
    const word=(q('word').value||'UMACUT').toUpperCase(),letters=[...word],n=letters.length,u=W/1080;
    const size=+q('sz').value/100*170*u,rot=+q('rt').value*Math.PI/180,sk=Math.tan(+q('sk').value*Math.PI/180),per=+q('pe').value/100,depth=+q('dp').value*u;
    g.font=`900 ${size}px "${FONTS[font]}",Impact,sans-serif`;g.textBaseline='alphabetic';
    const sc=i=>1-per*(n>1?i/(n-1):0),ws=letters.map((c,i)=>g.measureText(c).width*sc(i)),gap=size*.06,total=ws.reduce((a,b)=>a+b,0)+gap*(n-1);
    g.save();g.translate(pos.x*W,pos.y*H);g.rotate(rot);g.transform(1,0,sk,1,0,0);
    let x=-total/2;const land=[];
    letters.forEach((c,i)=>{const s=sc(i),t0=.35+i*.2,k=clamp((t-t0)/.45,0,1);land.push(t0+.45);
      if(k<=0){x+=ws[i]+gap;return}
      const e=easeOutBack(k),dy=(1-e)*-H*.55,r=(1-k)*(i%2?.5:-.5),cx=x+ws[i]/2;
      g.save();g.translate(cx,dy);g.rotate(r);g.scale(s,s);g.translate(-ws[i]/2/s,0);
      // shadow on the wall
      g.save();g.globalAlpha=.35*k;g.fillStyle='#000';g.filter=`blur(${8*u}px)`;g.fillText(c,depth*1.4/s+6*u,depth*1.1/s+8*u);g.restore();
      // 3D sides
      const steps=Math.round(depth/(2*u));for(let d=steps;d>0;d--){g.fillStyle=shade(color,.35+.25*(1-d/steps));g.fillText(c,d*1.4*u/s*1.2,d*1.1*u/s*1.2)}
      // front face
      const gr=g.createLinearGradient(0,-size,0,0);gr.addColorStop(0,shade(color,1.15));gr.addColorStop(1,shade(color,.85));g.fillStyle=gr;g.fillText(c,0,0);
      g.lineWidth=Math.max(1,size*.012);g.strokeStyle='rgba(255,255,255,.35)';g.strokeText(c,0,0);
      // dust when it lands
      if(t>t0+.3&&t<t0+.9){const p=(t-t0-.3)/.6;g.globalAlpha=.5*(1-p);g.fillStyle='#ddd';g.beginPath();g.ellipse(ws[i]/2/s,0,ws[i]*(.4+p*.8)/s,size*.06*(1+p),0,0,Math.PI*2);g.fill()}
      g.restore();x+=ws[i]+gap});
    g.restore();
    // the glowing line, after the last letter lands
    const sub=(q('sub').value||'').toUpperCase(),ts=Math.max(...land,0)+.15;
    if(sub&&t>ts){const k=clamp((t-ts)/.35,0,1),glitch=k<1;g.save();g.font=`900 ${64*u}px Montserrat,Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';
      const sx=W/2,sy=pos.y*H+size*1.25;
      if(glitch){[['#ff0040',-1],['#00e5ff',1]].forEach(([c2,dir])=>{g.globalAlpha=.7;g.fillStyle=c2;g.fillText(sub,sx+dir*(1-k)*30*u+(Math.random()-.5)*20*u*(1-k),sy)})}
      g.globalAlpha=k;g.shadowColor='#d9ff00';g.shadowBlur=28*u;g.fillStyle='#e6ff3a';g.fillText(sub,sx,sy);g.shadowBlur=8*u;g.fillText(sub,sx,sy);g.restore()}
  }
  function drawBg(g,W,H,src,t){g.fillStyle='#000';g.fillRect(0,0,W,H);if(!src)return;const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height,[x,y,w,h]=COVER(sw,sh,W,H),z=info?1:1+.05*t/DUR();
    g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);g.drawImage(src,x,y,w,h);g.restore()}
  function draw(t){const c=q('cv'),g=c.getContext('2d');drawBg(g,c.width,c.height,info?info.el:bg,0);scene(g,c.width,c.height,t)}
  // drag to place
  const cvEl=q('cv');let drag=false;
  cvEl.addEventListener('pointerdown',e=>{drag=true;cvEl.setPointerCapture(e.pointerId);mv(e)});cvEl.addEventListener('pointermove',e=>drag&&mv(e));['pointerup','pointercancel'].forEach(k=>cvEl.addEventListener(k,()=>drag=false));
  function mv(e){const r=cvEl.getBoundingClientRect();pos={x:clamp((e.clientX-r.left)/r.width,.05,.95),y:clamp((e.clientY-r.top)/r.height,.05,.9)};cancelAnimationFrame(anim);draw(9)}
  q('play').onclick=()=>{cancelAnimationFrame(anim);const t0=performance.now();const v=info&&info.el;if(v){v.currentTime=0;v.muted=true;v.play().catch(()=>{})}
    const step=()=>{const t=(performance.now()-t0)/1000;if(t>DUR()){v&&v.pause();return}const c=q('cv'),g=c.getContext('2d');drawBg(g,c.width,c.height,v||bg,t);scene(g,c.width,c.height,t);anim=requestAnimationFrame(step)};step()};
  q('f').onchange=async e=>{const f=e.target.files[0];if(!f)return;q('c2').hidden=false;bg=null;info=null;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);
    try{if(/^image/.test(f.type))bg=await UAI.toCanvas(f,1920);else{info=await videoInfo(url);info.el.currentTime=.05;await new Promise(r=>{info.el.onseeked=r;setTimeout(r,1500)})}
      await (document.fonts?document.fonts.ready:0);draw(9);P.set(0,'Drag to place the word, then tap Preview.')}catch(err){P.err(err)}};
  q('go').onclick=async()=>{if(!bg&&!info)return;if(!proOK('walltext'))return;cancelAnimationFrame(anim);q('go').disabled=true;
    try{const W=1080,H=1920,K=window.UFast&&await UFast.kit(W,H,!!info);if(!K)throw plain('This browser cannot make videos here. Try Safari or Chrome.');const T=DUR(),fps=30,cv=UAI.mk(W,H),g=cv.getContext('2d');
      let feed=null,audio=null;if(info){audio=await UFast.mix(K,T,[{url,at:0,from:0,len:T,gain:1}]).catch(()=>null);feed=await UFast.frames(K,url,Array.from({length:Math.ceil(T*fps)},(_,i)=>Math.min(i/fps,T-.001)),1920)}
      try{const blob=await UFast.encode({kit:K,canvas:cv,w:W,fps,dur:T,audio,onProgress:f=>P.set(f,'Making your video…'),
          draw:async t=>{const src=feed?await feed.next(t):bg;drawBg(g,W,H,src,t);scene(g,W,H,t)}});
        await saved(await UAI.save(blob,'umacut-3d-wall-text.mp4'),P)}finally{feed&&feed.close()}
    }catch(err){P.err(err)}finally{q('go').disabled=false}};
  return ()=>{cancelAnimationFrame(anim);if(url)URL.revokeObjectURL(url)}
}};

/* ---------- the page: list of tools, one tool open at a time (#voice, #cutout, …) ---------- */
/* =====================================================================
   9. SCRIPT TO VIDEO: paste a script (or a topic in the iPhone app), get scenes with free clips
      and photos, captions, music and transitions, then open it all in the editor (no AI voice).
      Free, open sources only, with no keys or accounts: Wikimedia Commons and Openverse (only
      public domain / CC0, so no credit is needed), NASA (public domain), the Internet Archive's
      Prelinger films (free to reuse) and Umacut's own library on umacut.online.
   ===================================================================== */
const S2V_BASE=(window.UMA_NATIVE||window.UMA_ANDROID)?'https://umacut.online':'';
const STOPW=new Set(('a an the and or but if then than so of to in on at by for with from into onto over under about after before again all also am are as be been being both can could did do does doing done down each even ever every few had has have having he her here hers him his how i im its it is just like made make makes many may me might more most much must my no nor not now off often once only other our ours out own same she should some such that thats their theirs them there these they this those through too up us very was we were what when where which while who whom why will would yet you your yours youre really actually basically going get got gets lot lots way ways one two three first next last good great best know knew think thought want need see saw look looks use used say said says tell told day days time times year years thing things something anything everything nothing someone everyone people because into still around never always maybe started start became become left right back well take took come came went gone give gave keep kept turned turn called call another little long whole without nobody somebody anybody happen happened happens within hours hour minutes minute seconds believe believed appear appeared seemed seem felt feel ones until since across among along').split(' '));
const wordsOf=t=>String(t).toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>1);
// the word the whole script is about (said most often), used when a scene finds little
function topicOf(text){const c=new Map();wordsOf(text).forEach(w=>{if(w.length<4||STOPW.has(w)||/^\d+$/.test(w))return;c.set(w,(c.get(w)||0)+1)});const t=[...c.entries()].sort((a,b)=>b[1]*Math.min(b[0].length,8)-a[1]*Math.min(a[0].length,8))[0];return t?t[0]:''}
function splitScenes(text){
  const sents=(String(text).replace(/\s+/g,' ').trim().match(/[^.!?]+[.!?]+["'\u201d\u2019)]*|[^.!?]+$/g)||[]).map(x=>x.trim()).filter(Boolean),parts=[];
  for(const s of sents){const w=s.split(' ');if(w.length<=20){parts.push(s);continue}
    // a long sentence is cut at a comma (or after 16 words) so each scene stays short
    let cur=[];for(const x of w){cur.push(x);if(cur.length>=8&&(/[,;:]$/.test(x)||cur.length>=16)){parts.push(cur.join(' '));cur=[]}}
    if(cur.length){if(cur.length<4&&parts.length)parts[parts.length-1]+=' '+cur.join(' ');else parts.push(cur.join(' '))}}
  // very short lines join the one before, so a scene is never a flash
  const out=[];for(const p of parts){const n=p.split(' ').length,last=out[out.length-1];
    if(last&&(n<5||last.split(' ').length<5)&&(last+' '+p).split(' ').length<=22)out[out.length-1]=last+' '+p;else out.push(p)}
  return out.slice(0,40)}
// search words for a scene without AI: the longest, most specific words, names first
function keyOf(text){
  const raw=String(text).replace(/[^A-Za-z0-9'\s-]/g,' ').split(/\s+/).filter(Boolean),sc=new Map();
  raw.forEach((w,i)=>{const l=w.toLowerCase().replace(/'s$/,'').replace(/[^a-z0-9]/g,'');if(l.length<4||STOPW.has(l)||/^\d+$/.test(l))return;
    const v=Math.min(l.length,9)+(i&&/^[A-Z]/.test(w)?3:0)+(/(ing|ly|ed)$/.test(l)?-3:0);sc.set(l,Math.max(sc.get(l)||0,v))});
  return [...sc.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,2).join(' ')}
// with Apple's on-device model (iPhone 15 Pro and newer): better search words for every scene in one go
async function aiKeys(scenes){try{if(await UAI.writerState()!=='ready')return null;
  const r=await UAI.write(INSTR+' You pick stock footage for videos.','For each numbered line below, give a 1 to 3 word search phrase for a free stock photo or video clip that shows it. Use plain, concrete things a camera can film (for example: city at night, coins, ocean waves). Answer with the same numbers, one phrase per line, nothing else.\n\n'+scenes.map((s,i)=>(i+1)+'. '+s).join('\n'),.3);
  const out=[];String(r).split('\n').forEach(l=>{const m=/^\s*(\d+)\s*[.):-]\s*(.+?)\s*$/.exec(l);if(m)out[+m[1]-1]=m[2].replace(/["*]/g,'').toLowerCase().slice(0,40)});return out}catch(_){return null}}
async function aiScript(topic,secs){return UAI.write(INSTR,`Write a script for a short faceless video about: ${topic}. About ${Math.round(secs*2.5)} words. Start with a strong hook sentence. Use short, simple sentences. No headings, no lists, no emojis, no stage directions. Do not invent quotes, numbers or facts about real people.`,.7)}

/* ---------- getting things from the free sources ---------- */
const https=u=>String(u||'').replace(/^http:\/\//,'https://');
// every request has a time limit that covers the whole download, so nothing can wait forever
const withTime=(p,ms,def)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(def),ms))]);
async function tget(url,ms,how,lim){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms||15000);
  try{const r=await fetch(url,{signal:ac.signal});if(!r.ok)return null;if(how==='json')return await r.json();
    const type=(r.headers.get('content-type')||'').split(';')[0].trim();if(lim&&(+r.headers.get('content-length')||0)>lim){ac.abort();return null}
    if(!r.body||!r.body.getReader)return {blob:await r.blob(),type};
    // read it in pieces and stop as soon as it is too big
    const rd=r.body.getReader(),parts=[];let got=0;for(;;){const {done,value}=await rd.read();if(done)break;got+=value.length;if(lim&&got>lim){ac.abort();return null}parts.push(value)}
    return {blob:new Blob(parts,{type}),type}}
  catch(_){return null}finally{clearTimeout(t)}}
// straight from the source; if the phone isn't allowed to read it there, through umacut.online
const viaUma=u=>S2V_BASE+'/api/media?u='+encodeURIComponent(u);
async function getJSON(u){let d=await tget(u,10000,'json');if(d)return d;d=await tget(viaUma(u),12000,'json');if(!d)throw new Error('source');return d}
const typeByName=u=>/\.(mp4|m4v)(\?|$)/i.test(u)?'video/mp4':/\.jpe?g(\?|$)/i.test(u)?'image/jpeg':/\.png(\?|$)/i.test(u)?'image/png':'';
async function getMedia(u,maxMB){const lim=(maxMB||45)*1e6;
  for(const x of [u,viaUma(u)]){const r=await tget(x,25000,'blob',lim);if(!r)continue;
    let b=r.blob;if(b.size<3000)continue;if(!/^(image|video)\//.test(b.type)){const t=typeByName(u);if(!t)continue;b=new Blob([b],{type:t})}return b}
  return null}
const PD=/^(cc0|cc-zero|public domain|pd\b|pd-|pdm|no restrictions)/i;
let libP=null;const libList=()=>libP||(libP=tget(S2V_BASE+'/library/clips.json',8000,'json').then(d=>(d&&d.clips)||[]).catch(()=>[]));
const S2V_SRC={
  // Umacut's own library: free clips kept on umacut.online, matched by their tags
  async lib(q){const ws=wordsOf(q),L=await libList();
    return L.map(c=>({c,n:ws.filter(w=>(c.tags||[]).some(t=>t===w||(w.length>3&&(t.startsWith(w)||w.startsWith(t))))).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n)
      .map(({c})=>({kind:/\.(mp4|m4v|mov)$/i.test(c.f)?'video':'image',src:'Umacut library',title:c.title||(c.tags||[])[0]||'',thumb:S2V_BASE+'/'+(c.thumb||c.f),url:S2V_BASE+'/'+c.f}))},
  // Wikimedia Commons: photos marked public domain or CC0 only
  async commons(q){const d=await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=24&gsrsearch='+encodeURIComponent(q+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1280&iiextmetadatafilter=LicenseShortName');
    return Object.values((d.query&&d.query.pages)||{}).sort((a,b)=>(a.index||0)-(b.index||0)).map(p=>{const ii=p.imageinfo&&p.imageinfo[0];if(!ii||!ii.thumburl)return null;
      const lic=((ii.extmetadata||{}).LicenseShortName||{}).value||'';if(!PD.test(lic)||(ii.width||0)<700)return null;
      return {kind:'image',src:'Wikimedia Commons',title:String(p.title||'').replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,''),thumb:ii.thumburl,url:ii.thumburl}}).filter(Boolean)},
  // Openverse: photos marked CC0 or public domain only
  async openverse(q){const d=await getJSON('https://api.openverse.org/v1/images/?q='+encodeURIComponent(q)+'&license=cc0,pdm&page_size=20&mature=false');
    return (d.results||[]).filter(r=>r.url&&(!r.width||r.width>=700)).map(r=>({kind:'image',src:'Openverse',title:r.title||'',thumb:r.thumbnail||r.url,url:r.url,alt:r.thumbnail}))},
  // NASA: public domain videos and photos (kept only when the title or tags really match)
  async nasa(q){const ws=wordsOf(q),d=await getJSON('https://images-api.nasa.gov/search?q='+encodeURIComponent(q)+'&media_type=video,image');
    return (((d.collection||{}).items)||[]).slice(0,30).map(it=>{const m=it.data&&it.data[0];if(!m||!/^(video|image)$/.test(m.media_type))return null;
      const hay=(m.title+' '+(m.keywords||[]).join(' ')).toLowerCase();if(!ws.some(w=>hay.includes(w)))return null;
      const pv=(it.links||[]).find(l=>l.rel==='preview')||(it.links||[])[0];if(!pv)return null;
      return {kind:m.media_type,src:'NASA',title:m.title||'',thumb:https(pv.href),manifest:https(it.href)}}).filter(Boolean)},
  // Internet Archive, Prelinger films: old public films anyone may reuse
  async archive(q){const ws=wordsOf(q).slice(0,3);if(!ws.length)return [];
    const qq='collection:prelinger AND mediatype:movies AND '+ws.map(w=>`(title:${w} OR subject:${w} OR description:${w})`).join(' AND ');
    const d=await getJSON('https://archive.org/advancedsearch.php?q='+encodeURIComponent(qq)+'&fl[]=identifier&fl[]=title&fl[]=licenseurl&rows=12&output=json');
    return (((d.response||{}).docs)||[]).filter(x=>x.identifier&&(!x.licenseurl||/publicdomain|zero/i.test(x.licenseurl)))
      .map(x=>({kind:'video',src:'Internet Archive',title:String(x.title||x.identifier),thumb:'https://archive.org/services/img/'+encodeURIComponent(x.identifier),ia:x.identifier}))}
};
// the file to download for a pick
async function fileOf(c){
  if(c.manifest){const list=(await getJSON(c.manifest)).map(https);
    for(const p of (c.kind==='video'?['~mobile.mp4','~small.mp4','~preview.mp4','~medium.mp4']:['~large.jpg','~medium.jpg','~orig.jpg'])){const f=list.find(u=>u.endsWith(p));if(f)return f}return null}
  if(c.ia){const d=await getJSON('https://archive.org/metadata/'+encodeURIComponent(c.ia)),L=(d.metadata||{}).licenseurl;if(L&&!/publicdomain|zero/i.test(L))return null;
    const rank=f=>({'h.264':0,'h.264 IA':0,'MPEG4':1,'512Kb MPEG4':2}[f.format]??3);
    const fs=(d.files||[]).filter(f=>/\.mp4$/i.test(f.name)&&(+f.size||0)>3e5&&(+f.size)<=45e6).sort((a,b)=>rank(a)-rank(b)||(+a.size)-(+b.size));
    return fs[0]?'https://archive.org/download/'+encodeURIComponent(c.ia)+'/'+fs[0].name.split('/').map(encodeURIComponent).join('/'):null}
  return c.url}
// when nothing fits: a soft, light background that slowly moves (made here, nothing to download)
const BGS=[['#fde68a','#fbcfe8'],['#bae6fd','#e9d5ff'],['#bbf7d0','#fef9c3'],['#fecaca','#fed7aa'],['#e0e7ff','#f5f5f4'],['#ccfbf1','#dbeafe']];
function bgCanvas(i,W,H){const c=UAI.mk(W,H),g=c.getContext('2d'),[a,b]=BGS[i%BGS.length],gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let k=0;k<7;k++){const x=(i*53+k*197)%1000/1000*W,y=(i*91+k*311)%1000/1000*H,r=(.18+((i+k)*67)%300/1000)*W,rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,'rgba(255,255,255,.55)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,W,H)}
  return c}
async function findFor(q,look){const safe=async f=>{try{return await f()}catch(_){return []}};
  const [lb,na,cm,ia]=await Promise.all([safe(()=>S2V_SRC.lib(q)),safe(()=>S2V_SRC.nasa(q)),safe(()=>S2V_SRC.commons(q)),look==='vintage'?safe(()=>S2V_SRC.archive(q)):[]]);
  const ov=cm.length<4?await safe(()=>S2V_SRC.openverse(q)):[];
  const vid=[...lb,...na].filter(c=>c.kind==='video'),img=[...lb,...cm,...na,...ov].filter(c=>c.kind==='image');
  const all=look==='photos'?[...img,...vid]:look==='vintage'?[...ia,...vid,...img]:[...vid,...img],seen=new Set();
  return all.filter(c=>{const k=c.url||c.manifest||c.ia;if(seen.has(k))return false;seen.add(k);return true}).slice(0,24)}
// captions: a few words each, timed across the spoken part of the scene (longer words take longer)
function capsFor(text,t0,speak){const ws=String(text).split(/\s+/).filter(Boolean);if(!ws.length)return [];
  const lens=ws.map(w=>w.replace(/[^\w]/g,'').length+2),tot=lens.reduce((a,b)=>a+b,0);let t=t0;
  const out=[];let cur=null;ws.forEach((w,i)=>{const d=speak*lens[i]/tot;
    if(!cur||cur.n>=3||/[.?!,;:]$/.test(cur.last)){if(cur)out.push(cur);cur={text:w,start:t,end:t+d,n:1,last:w,ws:[{t:0,d:+d.toFixed(3)}]}}
    else{cur.ws.push({t:+(t-cur.start).toFixed(3),d:+d.toFixed(3)});cur.text+=' '+w;cur.end=t+d;cur.n++;cur.last=w}t+=d});
  if(cur)out.push(cur);return out.map(c=>({text:c.text,start:+c.start.toFixed(3),dur:+(c.end-c.start).toFixed(3),ws:c.ws}))}
/* ---------- the "director": picks Umacut's own pieces, looks, moves, transitions and sounds for each scene ----------
   Everything it adds is a normal piece in the editor (Kinetic titles, Animated icons, Stickers, Charts, Story book,
   Light leaks...), so it can be moved, changed or deleted. No social or phone icons, and no names it made up. */
const SFX={whoosh:'107aKzeVIZ1wg3F6wKbtWqimq9XBCDwiE',cine:'1JCsbbb1Zd41M8Ctv8B8MtyWNNFhUqElF',ding:'1PbBlV4KvnlMiCW5RqgLutK4fb1EgHAqO',bass:'19_A_suBNUveuVMeW1y_-JbX2E1vgtwBP'};
const MOODS=[
  [/\b(crash\w*|explo\w*|boom\w*|insane|crazy|unbelievable|shock\w*|smash\w*|blew|blast\w*)\b/i,'boom'],
  [/\b(disaster\w*|danger\w*|deadly|tragic|tragedy|storm\w*|war|attack\w*|sank|sink\w*|collaps\w*|fear\w*|scared|terrif\w*)\b/i,'bolt'],
  [/\b(idea\w*|secret\w*|tips?|tricks?|learn\w*|discover\w*|realiz\w*|realis\w*|hack\w*|lesson\w*|smart\w*|genius)\b/i,'bulb'],
  [/\b(win|won|winn\w*|champion\w*|celebrat\w*|victory|party)\b/i,'confetti'],
  [/\b(rich\w*|king|queen|best|greatest|legend\w*|luxury|million\w*|billion\w*)\b/i,'crown'],
  [/\b(fire|hot|viral|trend\w*|burn\w*|lit|heat)\b/i,'fire'],
  [/\b(love\w*|heart\w*|kind\w*|care\w*|family|friend\w*)\b/i,'heart'],
  [/\b(fast\w*|grow\w*|launch\w*|rocket\w*|rise|rising|boost\w*|success\w*|skyrocket\w*|speed)\b/i,'rocket'],
  [/\b(warn\w*|careful|never|stop\w*|mistake\w*|alert\w*|avoid\w*|wrong)\b/i,'bell'],
  [/\b(important|remember|key|must|truth|actually|real reason)\b/i,'marker'],
  [/\b(beautiful|amazing|magic\w*|wonder\w*|shin\w*|bright\w*|perfect)\b/i,'sparkle']];
const DARK=/\b(mystery|mysterious|dark\w*|crime\w*|murder\w*|ghost\w*|haunt\w*|missing|vanish\w*|night|strange|creepy|unsolved)\b/i;
const NUMRE=/(\$|£|€|₦)?\s?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(%|percent|k\b|million|billion|thousand)?/i;
const capW=s=>s.split(' ').map(w=>w&&w[0].toUpperCase()+w.slice(1)).join(' ');
function strongWords(text,n){const raw=String(text).replace(/[^A-Za-z0-9'\s-]/g,' ').split(/\s+/).filter(Boolean),sc=[];
  raw.forEach((w,i)=>{const l=w.toLowerCase().replace(/'s$/,'');if(l.length<3||STOPW.has(l)||/^\d+$/.test(l))return;sc.push({w:l,i,v:Math.min(l.length,9)+(i&&/^[A-Z]/.test(w)?3:0)})});
  return sc.sort((a,b)=>b.v-a.v).slice(0,n).sort((a,b)=>a.i-b.i).map(x=>x.w)}
const short=(s,n)=>{s=String(s).trim();if(s.length<=n)return s;const c=s.slice(0,n+1).replace(/\s+\S*$/,'');return c||s.slice(0,n)};
function afterWords(text,idx,n){return String(text.slice(idx)).replace(/[^A-Za-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>1).filter(w=>!/^(of|the|a|an|and|in|on|for|to|your|my|our|their|his|her|its|than|more|over|about|from|it|has|had|have|was|were|is|are|will|be)$/i.test(w)&&!/^\d/.test(w)).slice(0,n).join(' ')}
// a name in the opening (words with capitals), for the Story book's title
const MONTHS=/^(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tonight|yesterday|tomorrow)$/i;
function nameOf(text){const m=String(text).replace(/^\s*\S+/,'').match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}/g);return m?m.filter(x=>!STOPW.has(x.toLowerCase())&&!MONTHS.test(x.split(' ')[0]))[0]||'':''}
function direct(scenes,durs,look){const n=scenes.length,all=scenes.map(s=>s.text).join(' '),dark=DARK.test(all),story=look==='vintage'||/\b(once|years ago|story|legend)\b|\bin (1[5-9]|20)\d\d\b/i.test(scenes[0]?scenes[0].text:'');
  const acc=look==='vintage'?'#d9674e':look==='photos'?'#7c5cff':dark?'#e0301e':'#ffd23f',ink=acc==='#ffd23f'?'#111111':'#ffffff';
  const grade=look==='vintage'?'vintage':dark?'mystery':look==='photos'?'bright':'reel';
  const pieces=[],sfx=[],plan=[],TRS=['zoom','slide','zblur','wipe'],CAMS=['kb','in','pl','out','pr'];let t=0,last='';
  const add=(i,name,ly,o)=>{o=o||{};const st=starts[i]+(o.at==null?.15:o.at),d=Math.max(.8,Math.min(o.dur||3.2,durs[i]-(o.at==null?.25:o.at+.1)));
    pieces.push({ly,name,x:o.x==null?.5:o.x,y:o.y==null?.3:o.y,scale:o.scale||1,start:+st.toFixed(3),dur:+d.toFixed(3)});(plan[i]=plan[i]||[]).push(name)};
  const starts=[];durs.forEach(d=>{starts.push(t);t+=d});
  const base=(wg,extra)=>Object.assign({kind:'wg',wg,x:.5,y:.5,size:1,at:.05,anim:'none',loop:'none'},extra);
  const bestNum=text=>{const re=new RegExp(NUMRE.source,'gi'),all=[];let x;while((x=re.exec(text))){if(x[2])all.push(x)}if(!all.length)return null;
    const yr=x=>!x[1]&&!x[3]&&!/,/.test(x[2])&&/^(1[5-9]|20)\d\d$/.test(x[2]);
    return all.find(x=>/%|percent/i.test(x[3]||''))||all.find(yr)||all.find(x=>x[1]||x[3])||all.filter(x=>+x[2].replace(/,/g,'')>=2).sort((a,b)=>+b[2].replace(/,/g,'')-+a[2].replace(/,/g,''))[0]||null};
  scenes.forEach((s,i)=>{const text=s.text,m=bestNum(text);let used='';
    if(i===0){
      if(story){add(0,'Story book',base('dbook',{text:short(nameOf(text)||capW(strongWords(all,2).join(' '))||'Our Story',24),sub:'a short story',label2:'Chapter one',line:short(text,90),items:['Night Roads','Small Town','The Letter','Old Money','Gold Coast','River Song','Lost Keys','Home'],label:'Story book'}),{y:.5,dur:durs[0]-.2,at:0});used='book'}
      else{const yr=(text.match(/\b(1[5-9]|20)\d\d\b/)||[''])[0],nm=nameOf(text);add(0,'Slam title',base('tslam',{text:short((nm?[nm,yr].filter(Boolean).join(' '):strongWords(text,3).join(' ')).toUpperCase()||'WATCH THIS',18),color:ink==='#111111'?'#ffffff':'#ffffff',fill:acc==='#ffd23f'?'#e0301e':acc,label:'Slam title'}),{y:.3,dur:2.4});used='slam';sfx.push({id:SFX.bass,at:starts[0]+.15,name:'Bass boost'})}
      pieces.push({ly:{kind:'fx',fx:'leak',size:.8,speed:1,label:'Light leaks'},name:'Light leaks',x:.5,y:.5,scale:1,start:0,dur:+durs[0].toFixed(3)});(plan[0]=plan[0]||[]).push('Light leaks');
      sfx.push({id:SFX.cine,at:0,name:'Cinematic whoosh'})}
    else if(m&&!used){const num=m[2].replace(/,/g,''),unit=(m[3]||'').toLowerCase(),cur=m[1]||'';
      if(!cur&&!unit&&!/,/.test(m[2])&&/^(1[5-9]|20)\d\d$/.test(num)){add(i,'Rise from a line',base('tmask',{text:num,sub:short(afterWords(text,m.index+m[0].length,3)||strongWords(text,2).join(' '),22),color:'#ffffff',fill:'#ffffff',label:'Rise from a line'}),{y:.3});used='year'}
      else if(unit==='%'||unit==='percent'){const v=Math.min(100,Math.round(+num));add(i,'Progress ring',base('sring',{text:String(v),sub:'percent',len:2,fill:acc==='#ffd23f'?'#2bd96b':acc,color:'#ffffff',label:'Progress ring'}),{y:.32});used='pct'}
      else if(+num>0&&num.length<=9){const word={'$':'dollars','£':'pounds','€':'euros','₦':'naira'}[cur]||'',u={k:'thousand',thousand:'thousand',million:'million',billion:'billion'}[unit]||'';
        add(i,'Number count up',base('tcount',{text:num,sub:short([u,word,afterWords(text,m.index+m[0].length,1)].filter(Boolean).join(' '),20),len:1.6,color:'#ffffff',fill:acc==='#ffd23f'?'#2bd96b':acc,label:'Number count up'}),{y:.32});used='num'}}
    if(!used&&/\?\s*$/.test(text.trim())){if(i%2){add(i,'Buddy (mascot)',base('imascot',{text:'wave',fill:acc==='#ffd23f'?'#d9674e':acc,label:'Buddy'}),{x:.22,y:.6,scale:.8,dur:3})}
      else add(i,'Speech bubble',base('sbubble',{text:text.trim().length<=28?text.trim():(short(strongWords(text,3).join(' '),24)||'Why?')+'?',fill:'#ffffff',color:'#111111',label:'Speech bubble'}),{y:.24});used='q'}
    // a list in the words ("coffee, rides and snacks"): the run of short items at the end of the line
    if(!used){const parts=text.replace(/[.!?]+$/,'').split(/,|;|\band\b|\bor\b|:/).map(x=>x.trim()).filter(Boolean);let run=[];for(let k=parts.length-1;k>=0&&parts[k].split(/\s+/).length<=2;k--)run.unshift(parts[k]);
      if(run.length>=3){add(i,'Growing dot list',base('dots',{items:run.slice(-4).map(x=>short(x,16)),gap:.45,color:'#ffffff',fill:acc,label:'Growing dot list'}),{x:.38,y:.36});used='list'}}
    if(!used){for(const [re,k] of MOODS){if(!re.test(text)||k===last)continue;
      const kw=short((strongWords(text,1)[0]||'').toUpperCase(),10);
      if(k==='boom'){add(i,'Boom burst',base('sboom',{text:(kw||'BOOM')+'!',fill:'#ffd23f',color:'#e0301e',label:'Boom burst'}),{y:.3,dur:1.6});sfx.push({id:SFX.bass,at:starts[i]+.15,name:'Bass boost'})}
      else if(k==='bolt')add(i,'Lightning',base('sbolt',{fill:'#ffe14d',label:'Lightning'}),{x:.78,y:.24,scale:.7,dur:1.8});
      else if(k==='bulb'){add(i,'Idea bulb',base('ibulb',{fill:'#ffd23f',label:'Idea bulb'}),{x:.78,y:.24,scale:.75,dur:2.2});sfx.push({id:SFX.ding,at:starts[i]+.2,name:'Ding'})}
      else if(k==='confetti'){pieces.push({ly:{kind:'fx',fx:'confetti',size:1,speed:1,at:.2,label:'Confetti'},name:'Confetti',x:.5,y:.5,scale:1,start:+(starts[i]+.1).toFixed(3),dur:+Math.min(3,durs[i]-.2).toFixed(3)});(plan[i]=plan[i]||[]).push('Confetti')}
      else if(k==='crown')add(i,'Crown drop',base('scrown',{fill:'#ffc83d',label:'Crown drop'}),{y:.24,scale:.8,dur:2});
      else if(k==='fire')add(i,'Fire',base('ifire',{fill:'#ff6a1a',label:'Fire'}),{x:.78,y:.24,scale:.75,dur:2.2});
      else if(k==='heart')add(i,'Heart burst',base('iheart',{fill:'#ff3d6e',label:'Heart burst'}),{x:.78,y:.24,scale:.75,dur:2});
      else if(k==='rocket')add(i,'Rocket launch',base('irocket',{fill:'#4f7dff',label:'Rocket launch'}),{x:.78,y:.26,scale:.75,dur:2.4});
      else if(k==='bell')add(i,'Bell ring',base('ibell',{fill:'#ffb020',label:'Bell ring'}),{x:.78,y:.24,scale:.75,dur:2});
      else if(k==='marker'){add(i,'Marker sweep',base('tmark',{text:short(strongWords(text,3).join(' '),22)||'the important part',color:'#111111',fill:'#ffd23f',label:'Marker sweep'}),{y:.3,dur:2.6});sfx.push({id:SFX.ding,at:starts[i]+.2,name:'Ding'})}
      else if(k==='sparkle'){pieces.push({ly:{kind:'fx',fx:'sparkle',x:.5,y:.45,size:1,speed:1,at:.2,label:'Sparkles'},name:'Sparkles',x:.5,y:.5,scale:1,start:+(starts[i]+.1).toFixed(3),dur:+Math.min(3,durs[i]-.2).toFixed(3)});(plan[i]=plan[i]||[]).push('Sparkles')}
      used=k;break}}
    // long scripts get a part card now and then, so the video has a clear shape
    if(!used&&n>=9&&i%4===0&&i<n-1)add(i,'Chapter card',base('chapter',{label:'Part',num:i/4+1,total:Math.ceil((n-1)/4),text:capW(short(strongWords(text,3).join(' '),24)),fill:acc,color:'#1d1b19'}),{y:.24,dur:2.6});
    if(i===n-1&&n>2){if(!used)add(i,story?'Stamp':'Marker sweep',story?base('sstamp',{text:'THE END',fill:'#e0301e',label:'Stamp'}):base('tmark',{text:short(strongWords(text,3).join(' '),22)||'remember this',color:'#111111',fill:'#ffd23f',label:'Marker sweep'}),{y:.3,dur:Math.min(3,durs[i]-.3)});
      pieces.push({ly:{kind:'fx',fx:'leak',size:.8,speed:1,label:'Light leaks'},name:'Light leaks',x:.5,y:.5,scale:1,start:+starts[i].toFixed(3),dur:+durs[i].toFixed(3)});(plan[i]=plan[i]||[]).push('Light leaks')}
    last=used||'';
    // the cut into this scene: a flash on big moments, otherwise a calm mix; a whoosh on every second cut
    s._tr=i===0?'':(used==='boom'||i===1?'flash':TRS[i%TRS.length]);if(i>0&&i%2===1&&sfx.length<10)sfx.push({id:SFX.whoosh,at:Math.max(0,starts[i]-.18),name:'Whoosh'});
    s._cam=i===0?'dolly':CAMS[i%CAMS.length]});
  return {pieces,sfx:sfx.slice(0,10),plan,grade,cap:{cap:'karaoke',kc:acc==='#ffd23f'?'#ffd23f':acc}}}

function toEditor(payload){return new Promise((res,rej)=>{const r=indexedDB.open('umacut-handoff',1);r.onupgradeneeded=()=>r.result.createObjectStore('q');r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const tx=r.result.transaction('q','readwrite');tx.objectStore('q').put(payload,'pending');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)}})}

const s2v={icon:'🎬',name:'Script to video',blurb:'Paste a script and get a full video with free clips, captions and music',
render(root){
  const q=ui(root,`<h1>Script to video</h1><p class="sub">Paste your script. Umacut splits it into scenes, finds free clips and photos, adds captions and music, then opens it in the editor so you can change anything or record your own voice.</p>
  <div class="card"><div class="row" id="md" hidden><button class="chip" data-v="script">My script</button><button class="chip" data-v="topic">From a topic</button></div>
    <textarea id="tx" placeholder="Paste your script here" style="min-height:150px"></textarea>
    <div id="tp" hidden><input type="text" id="tq" placeholder="What is the video about?" maxlength="160"><p class="note" style="margin-top:8px">Length</p><div class="row" id="tl"><button class="chip" data-v="30">30 s</button><button class="chip" data-v="60">60 s</button><button class="chip" data-v="90">90 s</button></div><button class="btn" id="tw" style="margin-top:8px">Write the script</button></div>
    <p class="note">Look</p><div class="row" id="lk"><button class="chip" data-v="mix">Moving clips first</button><button class="chip" data-v="photos">Photos</button><button class="chip" data-v="vintage">Old films</button></div>
    <button class="btn main" id="find">Find scenes</button><div class="bar"><i id="pr"></i></div><p class="note" id="st"></p></div>
  <div class="card" id="bd" hidden><h2>Your scenes</h2><p class="note">Tap Swap for another clip, Search to look for something else, or Mine to use your own.</p><div id="sc" style="display:flex;flex-direction:column;gap:12px"></div></div>
  <div class="card" id="mk" hidden><h2>Music and captions</h2><select id="mu" aria-label="Music"></select>
    <div class="row"><button class="chip" id="cp" aria-pressed="true">Captions</button><button class="chip" id="px" aria-pressed="true">Pro touches</button></div><p class="note">Pro touches add Umacut's own titles, animated icons, stickers, charts, light leaks, colour grade, camera moves, transitions and sound effects that fit each scene. You can change or delete any of them in the editor.</p>
    <button class="btn main" id="go">Make video</button><div class="bar"><i id="pr2"></i></div><p class="note" id="st2"></p>
    <p class="note">Clips and photos come from free public sources: Wikimedia Commons, Openverse, NASA, the Internet Archive and Umacut's own library. Umacut only picks ones that anyone may use for free, even in videos that make money.</p></div>`);
  const P=progress(q('pr'),q('st')),P2=progress(q('pr2'),q('st2'));let mode='script',look='mix',secs=60,scenes=[],busy=false;
  chips(q('lk'),look,v=>look=v);chips(q('tl'),secs,v=>secs=+v);
  chips(q('md'),mode,v=>{mode=v;q('tp').hidden=v!=='topic';q('tx').placeholder=v==='topic'?'Your script will appear here. You can change it.':'Paste your script here'});
  ['cp','px'].forEach(k=>q(k).onclick=()=>q(k).setAttribute('aria-pressed',String(q(k).getAttribute('aria-pressed')!=='true')));
  // writing from a topic needs Apple's on-device model (iPhone app, iPhone 15 Pro and newer)
  UAI.writerState().then(s=>{if(s==='ready')q('md').hidden=false}).catch(()=>{});
  q('tw').onclick=async()=>{const t=q('tq').value.trim();if(!t){toast('Type what the video is about');return}q('tw').disabled=true;P.set(.3,'Writing your script…');
    try{const s=await aiScript(t,secs);if(!s)throw plain('The script could not be written. Try again.');q('tx').value=s;P.ok('Done. Change anything you like, then tap Find scenes.')}catch(err){P.err(err)}finally{q('tw').disabled=false}};
  // music (made on the device by Umacut, no download)
  (()=>{const T=(window.UMusic&&UMusic.tracks)||[];q('mu').innerHTML='<option value="">No music</option>'+T.map(t=>`<option value="${esc(t.id)}">Music: ${esc(t.name)}</option>`).join('');if(T.length)q('mu').value=T[0].id})();

  const thumbOf=(s,i)=>{const c=s.own?{kind:s.own.type.startsWith('image')?'image':'video',thumb:s.ownUrl}:s.cands[s.pick];
    if(!c)return `<img alt="" src="${bgCanvas(i,108,192).toDataURL('image/jpeg',.8)}">`;
    return c.kind==='video'&&!/\.(jpe?g|png|webp)(\?|$)|services\/img/i.test(c.thumb)?`<video src="${esc(c.thumb)}#t=1" muted playsinline preload="metadata"></video>`:`<img alt="" loading="lazy" src="${esc(c.thumb)}">`};
  const durOf=()=>scenes.map(s=>clamp(s.text.trim().split(/\s+/).filter(Boolean).length/2.6+.4,2,9));let plan=[];
  const label=s=>{if(s.own)return 'Your own '+(s.own.type.startsWith('image')?'photo':'clip');const c=s.cands[s.pick];return c?`${c.kind==='video'?'🎬':'🖼️'} ${esc(c.src)}${c.title?' · '+esc(String(c.title).slice(0,60)):''}`:'No match, a soft moving background is used'};
  function row(i){const s=scenes[i],el=q('sc').querySelector(`[data-i="${i}"]`);if(!el)return;
    el.innerHTML=`<div style="width:86px;height:153px;border-radius:10px;overflow:hidden;background:#000;flex:none" class="th">${thumbOf(s,i)}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:6px;min-width:0"><b style="font-size:13px">Scene ${i+1}</b><textarea class="stx" style="min-height:64px">${esc(s.text)}</textarea>
      <small style="color:var(--muted);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.busy?'Looking…':label(s)}</small>${plan[i]&&plan[i].length?`<small style="color:var(--acc);font-size:12px">✨ ${esc(plan[i].join(', '))}</small>`:''}
      <div class="row"><button class="chip" data-a="swap"${s.cands.length>1&&!s.own?'':' disabled'}>Swap</button><button class="chip" data-a="find">Search</button><label class="chip" style="position:relative">Mine<input type="file" accept="video/*,image/*" style="position:absolute;inset:0;opacity:0;width:100%"></label></div>
      <div class="row sq" hidden><input type="text" value="${esc(s.q)}" style="flex:1"><button class="chip" data-a="go">Go</button></div></div>`;
    el.querySelectorAll('.th img,.th video').forEach(m=>{m.style.cssText='width:100%;height:100%;object-fit:cover;display:block';m.onerror=()=>{m.replaceWith(Object.assign(new Image(),{src:bgCanvas(i,108,192).toDataURL('image/jpeg',.8),style:'width:100%;height:100%;object-fit:cover'}))}});
    el.querySelector('.stx').oninput=e=>{s.text=e.target.value};
    el.querySelector('[data-a="swap"]').onclick=()=>{s.pick=(s.pick+1)%s.cands.length;row(i)};
    el.querySelector('[data-a="find"]').onclick=()=>{const r=el.querySelector('.sq');r.hidden=!r.hidden;if(!r.hidden)r.querySelector('input').focus()};
    const go=async()=>{const v=el.querySelector('.sq input').value.trim();if(!v)return;s.q=v;s.own=null;s.busy=true;row(i);s.cands=await withTime(findFor(v,look),25000,[]);s.pick=0;s.busy=false;row(i);if(!s.cands.length)toast('Nothing free found for that. Try other words.')};
    el.querySelector('[data-a="go"]').onclick=go;el.querySelector('.sq input').onkeydown=e=>{if(e.key==='Enter')go()};
    el.querySelector('input[type=file]').onchange=e=>{const f=e.target.files[0];if(!f)return;if(s.ownUrl)URL.revokeObjectURL(s.ownUrl);s.own=f;s.ownUrl=URL.createObjectURL(f);row(i)}}

  q('find').onclick=async()=>{if(busy)return;const text=q('tx').value.trim();if(!text){toast(mode==='topic'?'Write the script first':'Paste your script first');return}
    if(text.length>5000){toast('Please keep the script under 5,000 characters');return}
    busy=true;q('find').disabled=true;q('bd').hidden=true;q('mk').hidden=true;
    try{const parts=splitScenes(text);if(!parts.length)throw plain('No sentences were found in your script.');
      P.set(.05,`Splitting your script into ${parts.length} scenes…`);
      const ai=await aiKeys(parts);
      scenes.forEach(s=>{if(s.ownUrl)URL.revokeObjectURL(s.ownUrl)});
      scenes=parts.map((t,i)=>({text:t,q:(ai&&ai[i])||keyOf(t)||keyOf(text)||'nature',cands:[],pick:0,own:null}));
      const topic=topicOf(text);let done=0;const work=async i=>{const s=scenes[i],end=Date.now()+25000,left=()=>Math.max(1000,end-Date.now());s.cands=await withTime(findFor(s.q,look),left(),[]);
        if(!s.cands.length&&s.q.includes(' ')&&Date.now()<end)s.cands=await withTime(findFor(s.q.split(' ')[0],look),left(),[]);
        if(s.cands.length<2&&topic&&!s.q.split(' ').includes(topic)&&Date.now()<end)s.cands=s.cands.concat(await withTime(findFor(topic,look),left(),[]));
        done++;P.set(.1+.85*done/scenes.length,`Finding free clips and photos… ${done} of ${scenes.length}`)};
      // a few scenes at a time, so the free sources aren't asked too much at once
      let next=0;await Promise.all([0,1,2,3].map(async()=>{while(next<scenes.length)await work(next++)}));
      try{plan=direct(scenes,durOf(),look).plan}catch(_){plan=[]}
      q('sc').innerHTML=scenes.map((_,i)=>`<div data-i="${i}" style="display:flex;gap:10px;align-items:flex-start"></div>`).join('');scenes.forEach((_,i)=>row(i));
      q('bd').hidden=false;q('mk').hidden=false;const miss=scenes.filter(s=>!s.cands.length).length;
      P.ok(miss?`${scenes.length} scenes ready. ${miss} had no free match, so they get a soft moving background. You can search for those.`:`${scenes.length} scenes ready. Check them, then tap Make video.`);q('bd').scrollIntoView({behavior:'smooth'})}
    catch(err){P.err(err)}finally{busy=false;q('find').disabled=false}};

  q('go').onclick=async()=>{if(busy||!scenes.length)return;if(!proOK('s2v'))return;busy=true;q('go').disabled=true;
    try{// 1. each scene lasts as long as its words take to read at a calm pace
      const durs=durOf(),speaks=durs.map(d=>d-.35),total=durs.reduce((a,d)=>a+d,0);
      const pro=q('px').getAttribute('aria-pressed')==='true';let D=null;if(pro){try{D=direct(scenes,durs,look)}catch(_){D=null}}
      // 2. the clips and photos (if one can't be downloaded, the next match is tried)
      const out=[],CAMS=['kb','in','pl','out','pr'],TRS=['zoom','slide','zblur'];let fails=0,got=0;
      const one=async i=>{const s=scenes[i],d=durs[i];
        let blob=s.own||null,kind=blob?(blob.type.startsWith('image')?'image':'video'):null,inPt=0;
        const until=Date.now()+40000;
        for(let k=0;!blob&&k<Math.min(3,s.cands.length)&&Date.now()<until;k++){const c=s.cands[(s.pick+k)%s.cands.length];
          try{const u=await withTime(fileOf(c),12000,null);if(!u)continue;let b=await getMedia(u,c.kind==='video'?20:8);if(!b&&c.alt)b=await getMedia(c.alt,8);if(!b)continue;
            if(b.type.startsWith('video')){const url=URL.createObjectURL(b);let inf=null;try{inf=await withTime(videoInfo(url),10000,null)}catch(_){}URL.revokeObjectURL(url);
              if(!inf||!(inf.dur>d*.5))continue;
              // old films start with titles: begin somewhere in the middle part
              const room=Math.max(0,inf.dur-d-.2);inPt=c.ia?Math.min(room,inf.dur*.2+Math.random()*inf.dur*.5):Math.min(room,Math.random()*Math.min(room,4));kind='video'}else kind='image';
            blob=b}catch(_){}}
        if(!blob){if(s.cands.length&&!s.own)fails++;blob=await new Promise(r=>bgCanvas(i,1080,1920).toBlob(r,'image/jpeg',.9));blob._gen=1;kind='image'}
        const gen=!s.own&&!s.cands.length||blob._gen;
        out[i]={blob,type:blob.type,name:'scene-'+(i+1),label:'Scene '+(i+1),dur:+d.toFixed(3),in:+inPt.toFixed(3),
          cam:D?(kind==='image'?s._cam:(i===0?'punch':'in')):(kind==='image'?CAMS[i%CAMS.length]:''),camAmt:D&&kind==='video'?35:undefined,tr:D?s._tr:TRS[i%TRS.length],look:D&&!gen?D.grade:undefined};
        got++;P2.set(.05+.85*got/scenes.length,`Getting your scenes… ${got} of ${scenes.length}`)};
      // four scenes at a time, so the whole video comes together quickly
      P2.set(.04,'Getting your scenes…');let next=0;await Promise.all([0,1,2,3].map(async()=>{while(next<scenes.length)await one(next++)}));
      // 3. captions and music
      let caps=[];if(q('cp').getAttribute('aria-pressed')==='true'){let t=0;scenes.forEach((s,i)=>{caps=caps.concat(capsFor(s.text,t+.05,Math.max(.5,speaks[i]-.05)));t+=durs[i]})}
      let music=null;const mid=q('mu').value;if(mid&&window.UMusic){P2.set(.92,'Making the music…');try{music=UMusic.toWav(await UMusic.render(mid,total+.5))}catch(_){}}
      P2.set(.97,'Opening the editor…');
      await toEditor({s2v:{scenes:out,music,caps,pieces:D?D.pieces:[],sfx:D?D.sfx:[],capDef:D?D.cap:null}});
      if(fails)toast(`${fails} scene${fails>1?'s':''} could not be downloaded, so ${fails>1?'they get':'it gets'} a soft background.`,3000);
      setTimeout(()=>{location.href='/#handoff'},fails?1200:200)}
    catch(err){P2.err(err);busy=false;q('go').disabled=false}};
  return ()=>{scenes.forEach(s=>{if(s.ownUrl)URL.revokeObjectURL(s.ownUrl)})}
}};

const TOOLS={s2v,voice,cutout,writer,eraser,reframe,beatsync,walltext};
const NEW=new Set(['walltext','s2v']),PRO=new Set(['s2v','eraser','beatsync','walltext']);
let cleanup=null;
$('hubList').innerHTML=Object.entries(TOOLS).map(([k,t])=>`<button class="tool" data-k="${k}"><i>${t.icon}</i><b>${esc(t.name)}</b><small>${esc(t.blurb)}</small>${PRO.has(k)?'<em class="pro">PRO</em>':NEW.has(k)?'<em>NEW</em>':''}</button>`).join('');
$('hubList').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.k});
$('backHub').onclick=()=>{location.hash=''};
function route(){
  if(cleanup){try{cleanup()}catch(_){}cleanup=null}
  const k=location.hash.slice(1),t=TOOLS[k];
  $('hub').hidden=!!t;$('tool').hidden=!t;$('backHub').hidden=!t;$('homeLink').hidden=!!t;
  if(t){cleanup=t.render($('tool'))||null;if(PRO.has(k)){const sub=$('tool').querySelector('.sub'),n=proTag(k);if(sub&&n)sub.insertAdjacentHTML('afterend',n)}scrollTo(0,0)}else $('tool').innerHTML='';
}
addEventListener('hashchange',route);route();
if(/[?&]selftest\b/.test(location.search)){const s=document.createElement('script');s.src='/ai-selftest.js?v='+Date.now();document.body.appendChild(s)}
})();
