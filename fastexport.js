/* Fast saving. Instead of playing the video in real time and recording the screen, this draws
   every frame as fast as the phone can and hands it to the phone's own video chip (WebCodecs),
   through Mediabunny (vendor/). Sound is mixed separately, also faster than real time.
   If the phone can't do this, UFast.kit() returns null and the page uses the old way.
   A watchdog stops the job with a clear error if nothing moves for a while, so it can't hang. */
(function(){
  let mbP=null,aacP=null;
  const MB=()=>mbP||(mbP=import('/vendor/mediabunny.min.js').catch(e=>{mbP=null;throw e}));
  const plain=m=>Object.assign(new Error(m),{plain:true});
  const timeout=(p,ms,msg)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(plain(msg)),ms))]);
  const rate=w=>Math.max(w,1)>=1080?8e6:5e6;

  /* Can this phone save the fast way? Returns {M, aCodec} or null. */
  async function kit(w,h,needAudio){
    try{
      if(!window.VideoEncoder||!window.VideoFrame||!window.OfflineAudioContext)return null;
      const M=await timeout(MB(),20000,'load');
      /* a computer whose video chip once made a blank video (seen on some Windows laptops) uses the software encoder from then on */
      let hw=null;try{if(localStorage.getItem('uf-sw')==='1')hw='prefer-software'}catch(_){}
      if(hw&&!(await M.canEncodeVideo('avc',{width:w,height:h,bitrate:rate(w),hardwareAcceleration:hw})))hw=null;
      if(!hw&&!(await M.canEncodeVideo('avc',{width:w,height:h,bitrate:rate(w)})))return null;
      let aCodec=null;
      if(needAudio){
        if(await M.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:128e3}))aCodec='aac';
        else{
          try{const A=await timeout(aacP||(aacP=import('/vendor/mb-aac.min.js')),30000,'load');A.registerAacEncoder();aCodec='aac'}
          catch(e){aacP=null;console.warn('AAC encoder not available',e)}
        }
        if(!aCodec)return null;
      }
      return {M,aCodec,hw,inputs:new Map()};
    }catch(e){console.warn('Fast saving not available:',e&&e.message);return null}
  }

  async function input(K,url){
    if(K.inputs.has(url))return K.inputs.get(url);
    const p=(async()=>{const blob=await (await fetch(url)).blob();return {blob,inp:new K.M.Input({source:new K.M.BlobSource(blob),formats:K.M.ALL_FORMATS})}})();
    K.inputs.set(url,p);return p;
  }

  /* Frames of a video at the given times (seconds from its start), one by one, in order.
     Each frame is a canvas dressed up like a playing <video> so the drawing code can use it as is. */
  async function frames(K,url,times,maxSide){
    const {inp}=await input(K,url),tr=await inp.getPrimaryVideoTrack();
    if(!tr||!(await tr.canDecode()))throw plain('This phone can not read one of your videos quickly.');
    const first=await tr.getFirstTimestamp(),w=tr.displayWidth,h=tr.displayHeight,s=Math.min(1,(maxSide||1920)/Math.max(w,h,1));
    const sink=new K.M.CanvasSink(tr,{width:Math.max(2,Math.round(w*s)),height:Math.max(2,Math.round(h*s)),fit:'fill',poolSize:3});
    const it=sink.canvasesAtTimestamps(times.map(t=>Math.max(0,t)+first))[Symbol.asyncIterator]();
    /* the next frame is already being read while the current one is drawn and saved (the pool keeps 3, we hold 2) */
    const pre=()=>{const p=it.next();p.catch(()=>{});return p};let last=null,ahead=pre();
    return {
      async next(t){const r=await ahead;ahead=r.done?ahead:pre();if(!r.done&&r.value)last=r.value.canvas;
        if(last){last.readyState=4;last.currentTime=t;last.videoWidth=last.width;last.videoHeight=last.height}return last},
      close(){try{it.return()}catch(_){}}
    };
  }

  /* Put the sound of a video into an OfflineAudioContext.
     at: when it starts in the final video, from: where in the clip, len: how long, gain: volume. */
  async function sound(K,ctx,url,o){
    const at=o.at||0,from=o.from||0,len=o.len,gain=o.gain==null?1:o.gain;
    if(!(len>0)||gain<=0)return;
    const g=ctx.createGain();g.gain.value=gain;g.connect(ctx.destination);
    // fade in and out, the way the editor plays it
    const fi=Math.min(o.fi||0,len/2),fo=Math.min(o.fo||0,len/2);
    if(fi>0){g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+fi)}
    if(fo>0){g.gain.setValueAtTime(gain,at+len-fo);g.gain.linearRampToValueAtTime(0,at+len)}
    const {blob,inp}=await input(K,url);
    const tr=await inp.getPrimaryAudioTrack();if(!tr)return;   // the clip has no sound
    /* sped-up or slowed-down clip: read its sound, change its speed without changing the voice's pitch, then place it */
    const sp=o.speed>0?o.speed:1;
    if(Math.abs(sp-1)>1e-3){const src=await readSpan(K,ctx,tr,blob,from,len*sp);if(!src)return;
      const st=stretch(src.ch,src.sr,sp);if(!st[0].length)return;const b=ctx.createBuffer(st.length,st[0].length,src.sr);st.forEach((a,i)=>b.copyToChannel(a,i));
      const s1=ctx.createBufferSource();s1.buffer=b;s1.connect(g);s1.start(at);s1.stop(at+len);return}
    if(await tr.canDecode()){
      const first=await tr.getFirstTimestamp(),sink=new K.M.AudioBufferSink(tr);
      for await(const wb of sink.buffers(first+from,first+from+len)){
        const rel=wb.timestamp-first-from,src=ctx.createBufferSource();src.buffer=wb.buffer;src.connect(g);
        if(rel>=0)src.start(at+rel);else src.start(at,-rel);
        if(rel+wb.buffer.duration>len)src.stop(at+len);
      }
      return;
    }
    // older phones: let the browser decode the whole file's sound
    const ab=await blob.arrayBuffer();
    const dec=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)});
    const src=ctx.createBufferSource();src.buffer=dec;src.connect(g);src.start(at,from,len);
  }

  /* The clip's sound from 'from' for 'span' seconds, as plain sample arrays (up to 2 channels). */
  async function readSpan(K,ctx,tr,blob,from,span){
    let sr=0,nch=0,parts=[];
    if(await tr.canDecode()){const first=await tr.getFirstTimestamp(),sink=new K.M.AudioBufferSink(tr);
      for await(const wb of sink.buffers(first+from,first+from+span)){const b=wb.buffer;sr=sr||b.sampleRate;nch=Math.max(nch,Math.min(2,b.numberOfChannels));parts.push({rel:wb.timestamp-first-from,b})}}
    else{const ab=await blob.arrayBuffer();const dec=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)});
      sr=dec.sampleRate;nch=Math.min(2,dec.numberOfChannels);parts=[{rel:-from,b:dec}]}
    if(!sr||!nch)return null;
    const n=Math.max(1,Math.round(span*sr)),ch=Array.from({length:nch},()=>new Float32Array(n));
    for(const {rel,b} of parts){const o0=Math.round(rel*sr);for(let c=0;c<nch;c++){const d=b.getChannelData(Math.min(c,b.numberOfChannels-1));
      const s0=Math.max(0,-o0),e0=Math.min(d.length,n-o0);for(let i=s0;i<e0;i++)ch[c][o0+i]=d[i]}}
    return {ch,sr};
  }
  /* Change speed and keep the pitch (WSOLA: short overlapping pieces, each lined up with the last so the voice stays smooth).
     Same idea as the browser's own pitch-kept playback, done ahead of time so saving needs no real-time playing. */
  function stretch(ch,sr,speed){
    const nIn=ch[0].length,W=Math.max(256,Math.round(sr*.03)&~1),Hs=W>>1,Ha=Hs*speed,tol=Math.round(sr*.012),nOut=Math.max(0,Math.floor(nIn/speed));
    const out=ch.map(()=>new Float32Array(nOut+W)),win=new Float32Array(W);for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
    const mono=ch[0];/* the first channel lines the pieces up (saves memory on long videos) */
    let prev=0;
    for(let k=0;k*Hs<nOut;k++){const nom=Math.round(k*Ha);let best=nom;
      if(k>0){const tgt=prev+Hs;let bv=-Infinity;
        /* coarse search (every 2nd shift, every 4th sample), then fine around the best */
        const score=(p,step)=>{let s=0;const j0=Math.max(0,-p,-tgt),j1=Math.min(W,nIn-p,nIn-tgt);for(let j=j0;j<j1;j+=step)s+=mono[tgt+j]*mono[p+j];return s};
        for(let d=-tol;d<=tol;d+=2){const v=score(nom+d,4);if(v>bv){bv=v;best=nom+d}}
        const c0=best;bv=-Infinity;for(let d=-2;d<=2;d++){const v=score(c0+d,2);if(v>bv){bv=v;best=c0+d}}}
      best=Math.max(0,Math.min(best,Math.max(0,nIn-1)));prev=best;const o0=k*Hs;
      for(let c=0;c<ch.length;c++){const src=ch[c],dst=out[c];for(let j=0;j<W;j++){const si=best+j;if(si>=nIn)break;dst[o0+j]+=src[si]*win[j]}}}
    return out.map(a=>a.subarray(0,nOut));
  }

  /* Mix: [{url, at, from, len, gain}] plus an optional ready AudioBuffer (music). */
  async function mix(K,dur,clips,music,mvol){
    const sr=48000,ctx=new OfflineAudioContext(2,Math.max(1,Math.ceil(dur*sr)),sr);
    for(const c of clips)await sound(K,ctx,c.url,c);
    if(music){const g=ctx.createGain();g.gain.value=mvol==null?1:mvol;g.connect(ctx.destination);const s=ctx.createBufferSource();s.buffer=music;s.connect(g);s.start(0)}
    return ctx.startRendering();
  }

  /* Stops a job that stops moving. Time while the app is hidden doesn't count. */
  function watchdog(ms){
    let last=performance.now(),fail=null,timer=0;
    const vis=()=>{last=performance.now()};
    document.addEventListener('visibilitychange',vis);
    const stalled=new Promise((_,rej)=>{fail=rej});
    timer=setInterval(()=>{if(document.hidden){last=performance.now();return}
      if(performance.now()-last>ms){fail(Object.assign(plain('Saving got stuck, so I stopped it.'),{stuck:true}))}},1000);
    return {tick(){last=performance.now()},race:p=>Promise.race([p,stalled]),stop(){clearInterval(timer);document.removeEventListener('visibilitychange',vis)}};
  }

  /* Make the MP4. o: {kit, canvas, w, fps, dur, draw(t,i) (async ok), audio (AudioBuffer|null), onProgress(f), stallMs} */
  async function encode(o){
    const K=o.kit,M=K.M,fps=o.fps||30,dt=1/fps,N=Math.max(1,Math.ceil(o.dur*fps-1e-6));
    const out=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
    const vcfg={codec:'avc',bitrate:rate(o.w||o.canvas.width),keyFrameInterval:2,latencyMode:'quality'};if(K.hw)vcfg.hardwareAcceleration=K.hw;
    const vs=new M.CanvasSource(o.canvas,vcfg);
    const vi=Math.floor(N/2);let ref=null;
    out.addVideoTrack(vs,{frameRate:fps});
    let as=null;if(o.audio){as=new M.AudioBufferSource({codec:K.aCodec,bitrate:128e3});out.addAudioTrack(as)}
    const wd=watchdog(o.stallMs||15000);
    try{
      await wd.race((async()=>{
        await out.start();wd.tick();
        if(as){await as.add(o.audio);as.close();wd.tick()}
        /* the picture is copied the moment it is handed over, so the next frame can be drawn while the video chip
           is still saving the last one (only one waits at a time) */
        let inFlight=null;
        for(let i=0;i<N;i++){
          const t=i*dt;await o.draw(Math.min(t,o.dur-.001),i);
          if(i===vi)ref=tiny(o.canvas);
          if(inFlight)await inFlight;
          inFlight=vs.add(t,dt);inFlight.catch(()=>{});wd.tick();
          o.onProgress&&o.onProgress((i+1)/N*.97);
          if(i%5===4)await new Promise(r=>setTimeout(r,0));   // let the screen show the progress
        }
        if(inFlight)await inFlight;
        vs.close();
        await out.finalize();
      })());
    }catch(e){try{await out.cancel()}catch(_){}throw e}
    finally{wd.stop()}
    o.onProgress&&o.onProgress(1);
    const buf=out.target.buffer;if(!buf||!buf.byteLength)throw plain('The saved video came out empty.');
    const blob=new Blob([buf],{type:'video/mp4'});
    if(ref&&await blankOut(M,blob,vi*dt+dt/2,ref)){
      try{localStorage.setItem('uf-sw','1')}catch(_){}
      throw Object.assign(plain('The video came out blank. Tap Try again.'),{badEnc:true});
    }
    return blob;
  }

  /* A 24x24 copy of a frame's pixels, to compare the picture we drew with what the video chip saved. */
  function tiny(src){try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,24,24);return g.getImageData(0,0,24,24).data}catch(e){return null}}
  function spread(d){let s=0,q=0,n=0;for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;s+=v;q+=v*v;n++}const m=s/n;return Math.sqrt(Math.max(0,q/n-m*m))}
  /* true when the saved video shows a flat or very different picture where we drew a real one.
     Some Windows video chips save blank frames from a canvas; then we use the software encoder instead. */
  async function blankOut(M,blob,t,ref){
    try{
      if(spread(ref)<6)return false;   // the frame we drew is itself plain: nothing to compare
      return await timeout((async()=>{
        const inp=new M.Input({source:new M.BlobSource(blob),formats:M.ALL_FORMATS}),tr=await inp.getPrimaryVideoTrack();
        if(!tr||!(await tr.canDecode()))return false;
        const first=await tr.getFirstTimestamp(),sink=new M.CanvasSink(tr,{width:24,height:24,fit:'fill',poolSize:1});
        const r=await sink.getCanvas(first+t);if(!r||!r.canvas)return false;
        const got=tiny(r.canvas);if(!got)return false;
        let diff=0;for(let i=0;i<got.length;i+=4)diff+=Math.abs(got[i]-ref[i])+Math.abs(got[i+1]-ref[i+1])+Math.abs(got[i+2]-ref[i+2]);
        diff/=(got.length/4)*3;
        return spread(got)<3||diff>70;
      })(),8000,'check');
    }catch(e){console.warn('Could not check the saved video',e&&e.message);return false}
  }

  window.UFast={kit,frames,mix,encode,watchdog,timeout,plain};
})();
