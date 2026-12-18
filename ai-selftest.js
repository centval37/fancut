/* Self-test for the AI tools page. Open /ai.html?selftest to run it.
   Makes its own test files (a noisy voice, a video with a face, a drum beat), drives each tool like a person would,
   and lists what came out. Saving is caught here, so nothing is downloaded. Not part of the app build. */
(async function(){
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const box=document.createElement('div');box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:55vh;overflow:auto;z-index:99;background:#000;color:#0f0;font:12px/1.4 ui-monospace,monospace;padding:8px;border-top:2px solid #0f0';document.body.appendChild(box);
  const log=(t,c)=>{const p=document.createElement('div');p.textContent=t;if(c)p.style.color=c;box.appendChild(p);box.scrollTop=1e9};
  const thumbs=document.createElement('div');thumbs.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:4px 0';box.appendChild(thumbs);
  const results=[];const ok=(n,d)=>{results.push([n,'PASS',d]);log('PASS '+n+' '+(d||''),'#0f0')},bad=(n,d)=>{results.push([n,'FAIL',d]);log('FAIL '+n+' '+(d||''),'#f55')};
  let lastSave=null;UAI.save=async(blob,name)=>{lastSave={blob,name};return 'download'};
  const waitFor=async(fn,ms,step)=>{const t0=performance.now();while(performance.now()-t0<ms){const v=fn();if(v)return v;await sleep(step||250)}return null};
  const open=async k=>{location.hash=k;await sleep(300);return id=>document.querySelector('#tool #'+id)};
  const setFiles=(input,files)=>{const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event('change'))};
  const statusOf=q=>{const s=q('st');return s?s.className+': '+s.textContent:''};
  const done=q=>{const s=q('st');return s&&(s.className==='ok'||s.className==='err')?s.className:null};
  async function thumbVideo(blob,label){try{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(blob);await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j});
    const out=[];for(const f of [.15,.5,.85]){v.currentTime=v.duration*f;await new Promise(r=>v.onseeked=r);const c=document.createElement('canvas');c.width=90;c.height=Math.round(90*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.title=label;thumbs.appendChild(c)}
    return {dur:v.duration,w:v.videoWidth,h:v.videoHeight}}catch(e){return null}}
  function thumbCanvas(src,label){const c=document.createElement('canvas');c.width=90;c.height=Math.round(90*src.height/src.width);c.getContext('2d').drawImage(src,0,0,c.width,c.height);c.title=label;thumbs.appendChild(c)}

  log('Self-test started '+new Date().toISOString()+' '+navigator.userAgent);
  /* ---- test files ---- */
  const SR=48000;
  function voiceWav(sec,noise){const n=SR*sec,a=new Float32Array(n);for(let i=0;i<n;i++){const t=i/SR,syl=Math.max(0,Math.sin(Math.PI*((t*3.3)%1)))*(((t*.8)|0)%3?1:0),f0=140+30*Math.sin(t*2);let v=0;for(let h=1;h<9;h++)v+=Math.sin(2*Math.PI*f0*h*t)/h;a[i]=.25*v*syl+noise*(Math.random()*2-1)}
    const b=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:SR});b.copyToChannel(a,0);return b}
  function drumWav(sec,bpm){const n=SR*sec,a=new Float32Array(n),p=60/bpm;for(let k=0;k*p<sec;k++){const s=Math.round(k*p*SR);for(let i=0;i<SR*.15&&s+i<n;i++){const t=i/SR;a[s+i]+=.8*Math.sin(2*Math.PI*(60+90*Math.exp(-t*40))*t)*Math.exp(-t*18)}
      if(k%2){const h=Math.round((k*p+p/2)*SR);for(let i=0;i<SR*.05&&h+i<n;i++)a[h+i]+=.15*(Math.random()*2-1)*Math.exp(-i/SR*60)}}
    for(let i=0;i<n;i++)a[i]+=.12*Math.sin(2*Math.PI*220*i/SR)*.5;const b=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:SR});b.copyToChannel(a,0);return b}
  const energy=(buf,from,to)=>{const d=buf.getChannelData(0);let e=0;for(let i=from;i<to;i++)e+=d[i]*d[i];return e/(to-from)};
  let person=null,scene=null;
  try{person=await UAI.toCanvas(await (await fetch('/samples/person.jpg')).blob(),1200);scene=await UAI.toCanvas(await (await fetch('/samples/scene.jpg')).blob(),1600);ok('load samples',person.width+'x'+person.height)}catch(e){bad('load samples',e.message)}
  const noisy=voiceWav(6,.08),noisyFile=new File([UAI.wav(noisy)],'noisy.wav',{type:'audio/wav'});
  // a wide video: the person photo slides across a 1280x720 frame, with the noisy voice as sound
  let wideVideo=null;
  try{const W=1280,H=720,K=await UFast.kit(W,H,true);if(!K)throw new Error('UFast.kit null (no WebCodecs)');const cv=UAI.mk(W,H),g=cv.getContext('2d'),aud=new AudioBuffer({length:noisy.length,numberOfChannels:2,sampleRate:SR});aud.copyToChannel(noisy.getChannelData(0),0);aud.copyToChannel(noisy.getChannelData(0),1);
    const blob=await UFast.encode({kit:K,canvas:cv,w:W,fps:30,dur:4,audio:aud,draw:t=>{g.fillStyle='#345';g.fillRect(0,0,W,H);const h=H,w=person.width*h/person.height;g.drawImage(person,(W-w)*(t/4),0,w,h)}});
    wideVideo=new File([blob],'wide.mp4',{type:'video/mp4'});const i=await thumbVideo(blob,'test input');ok('make test video',`${(blob.size/1024|0)} KB ${i&&i.w}x${i&&i.h} ${i&&i.dur.toFixed(2)}s`)}catch(e){bad('make test video',e.message)}

  /* ---- 1. Clean voice, sound file ---- */
  try{let q=await open('voice');lastSave=null;setFiles(q('f'),[noisyFile]);const r=await waitFor(()=>done(q),60000);if(r!=='ok')throw new Error(statusOf(q));
    q('save').click();await waitFor(()=>lastSave,20000);const out=await UAI.decode(await lastSave.blob.arrayBuffer(),48000);
    // quiet gaps of the test voice: 3.75 s to 5 s is silence; compare noise there
    const gapA=Math.round(SR*3.9),gapB=Math.round(SR*4.9),eIn=energy(noisy,gapA,gapB),eOut=energy(out,gapA,gapB);
    (eOut<eIn*.2?ok:bad)('Clean voice (sound file)',`noise in gap ${eIn.toExponential(2)} -> ${eOut.toExponential(2)} (${(10*Math.log10(eIn/Math.max(eOut,1e-12))).toFixed(1)} dB less), ${lastSave.name} ${(lastSave.blob.size/1024|0)} KB`)}catch(e){bad('Clean voice (sound file)',e.message)}
  /* ---- 1b. Clean voice, video ---- */
  if(wideVideo)try{let q=await open('voice');lastSave=null;setFiles(q('f'),[wideVideo]);const r=await waitFor(()=>done(q),60000);if(r!=='ok')throw new Error(statusOf(q));
    q('save').click();await waitFor(()=>lastSave||done(q)==='err',60000);if(!lastSave)throw new Error(statusOf(q));const i=await thumbVideo(lastSave.blob,'clean voice video');
    (i&&i.dur>3.5?ok:bad)('Clean voice (video)',`${lastSave.name} ${(lastSave.blob.size/1024|0)} KB ${i&&i.w}x${i&&i.h} ${i&&i.dur.toFixed(2)}s`)}catch(e){bad('Clean voice (video)',e.message)}

  /* ---- 2. Cut out ---- */
  try{let q=await open('cutout');const f=new File([await (await fetch('/samples/person.jpg')).blob()],'person.jpg',{type:'image/jpeg'});setFiles(q('f'),[f]);const r=await waitFor(()=>done(q),60000);if(r!=='ok')throw new Error(statusOf(q));
    const c=q('cv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<10)clear++;const frac=clear/(d.length/4);thumbCanvas(c,'cutout');
    (frac>.15&&frac<.9?ok:bad)('Cut out',`${c.width}x${c.height}, ${(frac*100).toFixed(0)}% see-through. ${statusOf(q)}`)}catch(e){bad('Cut out',e.message)}

  /* ---- 3. Smart writer ---- */
  try{let q=await open('writer');for(const m of ['hooks','titles','caption','script','punch']){q('md').querySelector(`[data-v="${m}"]`).click();q('tx').value=m==='punch'?'So basically I think that you really need to actually save money every month, and it is very important.':'how to save money as a student';q('go').click();
      await waitFor(()=>!q('go').disabled,15000);const outs=[...q('outs').querySelectorAll('.out p')].map(p=>p.textContent);
      (outs.length&&outs[0].length>10?ok:bad)('Smart writer: '+m,JSON.stringify(outs.slice(0,2)).slice(0,160))}
    log('Writer engine: '+q('eng').textContent)}catch(e){bad('Smart writer',e.message)}

  /* ---- 4. Magic eraser ---- */
  try{let q=await open('eraser');const f=new File([await (await fetch('/samples/scene.jpg')).blob()],'scene.jpg',{type:'image/jpeg'});setFiles(q('f'),[f]);await sleep(1500);
    const mk=q('mk'),r=mk.getBoundingClientRect();const ev=(t,x,y)=>mk.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+r.width*x,clientY:r.top+r.height*y}));
    ev('pointerdown',.4,.4);for(let k=0;k<=10;k++)ev('pointermove',.4+k*.02,.4+k*.01);ev('pointerup',.6,.5);
    const before=q('cv').getContext('2d').getImageData(0,0,q('cv').width,q('cv').height).data.slice();thumbCanvas(q('cv'),'eraser before');
    const t0=performance.now();q('go').click();const res=await waitFor(()=>done(q),180000,500);if(res!=='ok')throw new Error(statusOf(q));
    const after=q('cv').getContext('2d').getImageData(0,0,q('cv').width,q('cv').height).data;let diff=0;for(let i=0;i<after.length;i+=4)if(Math.abs(after[i]-before[i])>20)diff++;thumbCanvas(q('cv'),'eraser after');
    (diff>200?ok:bad)('Magic eraser',`${q('cv').width}x${q('cv').height}, ${diff} pixels changed, ${((performance.now()-t0)/1000).toFixed(1)} s`)}catch(e){bad('Magic eraser',e.message)}

  /* ---- 5. Auto reframe ---- */
  if(wideVideo)try{let q=await open('reframe');lastSave=null;setFiles(q('f'),[wideVideo]);await waitFor(()=>/Face found|No face|look for faces|err/.test(statusOf(q)),90000);log('reframe: '+statusOf(q));
    q('go').click();await waitFor(()=>lastSave||done(q)==='err',120000);if(!lastSave)throw new Error(statusOf(q));const i=await thumbVideo(lastSave.blob,'reframe');
    (i&&i.w===1080&&i.h===1920?ok:bad)('Auto reframe',`${(lastSave.blob.size/1024|0)} KB ${i&&i.w}x${i&&i.h} ${i&&i.dur.toFixed(2)}s`)}catch(e){bad('Auto reframe',e.message)}

  /* ---- 6. Beat sync ---- */
  try{let q=await open('beatsync');lastSave=null;const drum=drumWav(20,120);setFiles(q('song'),[new File([UAI.wav(drum)],'drums.wav',{type:'audio/wav'})]);
    await waitFor(()=>/beats a minute|No clear|could not/i.test(q('si').textContent),20000);log('beat: '+q('si').textContent);
    const files=[new File([await (await fetch('/samples/person.jpg')).blob()],'person.jpg',{type:'image/jpeg'}),new File([await (await fetch('/samples/beach.jpg')).blob()],'beach.jpg',{type:'image/jpeg'})];if(wideVideo)files.push(wideVideo);
    setFiles(q('clips'),files);await waitFor(()=>!q('go').disabled,20000);log('beat clips shown: '+q('cl').textContent+' go disabled='+q('go').disabled);q('go').click();await waitFor(()=>lastSave||done(q)==='err',120000);if(!lastSave)throw new Error(statusOf(q));
    const i=await thumbVideo(lastSave.blob,'beat sync');const bpm=+(q('si').textContent.match(/about (\d+)/)||[])[1];
    (i&&i.dur>14&&Math.abs(bpm-120)<=3?ok:bad)('Beat sync',`found ${bpm} BPM (true 120), ${(lastSave.blob.size/1024|0)} KB ${i&&i.w}x${i&&i.h} ${i&&i.dur.toFixed(2)}s`)}catch(e){bad('Beat sync',e.message)}

  /* ---- 7. 3D wall text (photo) ---- */
  try{let q=await open('walltext');lastSave=null;setFiles(q('f'),[new File([await (await fetch('/samples/scene.jpg')).blob()],'scene.jpg',{type:'image/jpeg'})]);await sleep(2000);
    q('cv').toBlob&&thumbCanvas(q('cv'),'wall preview');q('go').click();await waitFor(()=>lastSave||done(q)==='err',90000);if(!lastSave)throw new Error(statusOf(q));const i=await thumbVideo(lastSave.blob,'wall text');
    (i&&i.dur>4.5?ok:bad)('3D wall text',`${(lastSave.blob.size/1024|0)} KB ${i&&i.w}x${i&&i.h} ${i&&i.dur.toFixed(2)}s`)}catch(e){bad('3D wall text',e.message)}

  /* ---- 8. AI voiceover (browser: Kokoro, big download) ---- */
  if(!/novoice/.test(location.search))try{let q=await open('voiceover');await sleep(800);q('tx').value='Hello, this is a quick test of the Umacut voiceover. It runs for free.';const t0=performance.now();q('go').click();
    const r=await waitFor(()=>done(q),300000,1000);if(r!=='ok')throw new Error(statusOf(q));ok('AI voiceover',statusOf(q)+` in ${((performance.now()-t0)/1000).toFixed(0)} s`)}catch(e){bad('AI voiceover',e.message)}

  location.hash='';
  log('---- SUMMARY ----');results.forEach(r=>log(r[1]+'  '+r[0],r[1]==='PASS'?'#0f0':'#f55'));
  document.title='SELFTEST DONE '+results.filter(r=>r[1]==='PASS').length+'/'+results.length;
  const s=document.createElement('p');s.id='selftestDone';s.textContent=document.title;box.appendChild(s);
})();
