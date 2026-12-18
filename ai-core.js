/* Umacut AI core: the free, on-device AI helpers shared by the AI tools page (ai.html) and Create (studio.js).
   Nothing here calls a paid service.
   - On the iPhone app, Apple's own tools do the work (the app's "UmaAI" add-on, ios-app/native/AIKit.swift):
     Vision cuts out any subject (iOS 17+), the built-in Apple model writes text (iPhone 15 Pro and newer, iOS 26+),
     and Apple voices read text out loud.
   - Everywhere else, free open models run inside the browser: MediaPipe (Apache 2.0) finds people and faces. */
(function(){
  if(window.UAI)return;
  const MP_VER='1.4.0';
  const MP_BASE=`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}`;
  const SEG_MODEL='https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
  const FACE_MODEL='https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite';

  /* ---------- the iPhone app's add-on ---------- */
  const isApp=()=>!!(window.Capacitor&&Capacitor.nativePromise&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios'&&(!Capacitor.isNativePlatform||Capacitor.isNativePlatform()));
  let infoP=null;
  // {cutout:bool, writer:'ready'|'device'|'off'|'downloading'|'old'|'unavailable', voices:bool} or null when not in the app (or an older app build)
  function native(){
    if(!isApp())return Promise.resolve(null);
    return infoP||(infoP=Capacitor.nativePromise('UmaAI','info',{}).then(i=>Object.assign({voices:true},i)).catch(()=>null));
  }
  const call=(m,o)=>Capacitor.nativePromise('UmaAI',m,o||{});

  /* ---------- small canvas helpers ---------- */
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(blob)});
  const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(r,type||'image/png',q));
  const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('That picture could not be opened.'));i.src=src});
  // Any picture (File, Blob, <img>, canvas) drawn upright onto a canvas no bigger than max on its long side
  async function toCanvas(src,max){
    let im=src;
    if(src instanceof Blob){
      try{im=await createImageBitmap(src,{imageOrientation:'from-image'})}catch(_){const u=URL.createObjectURL(src);try{im=await loadImg(u)}finally{setTimeout(()=>URL.revokeObjectURL(u),2000)}}
    }
    const w=im.naturalWidth||im.videoWidth||im.width,h=im.naturalHeight||im.videoHeight||im.height,s=Math.min(1,(max||2048)/Math.max(w,h,1));
    const c=mk(w*s,h*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;
  }

  /* ---------- MediaPipe (people and faces), loaded only when needed ---------- */
  let mpP=null;
  const mp=()=>mpP||(mpP=(async()=>{const m=await import(`${MP_BASE}/vision_bundle.mjs`);const files=await m.FilesetResolver.forVisionTasks(`${MP_BASE}/wasm`);return {m,files}})().catch(e=>{mpP=null;throw e}));
  async function make(kind,opts,probe){
    const {m,files}=await mp();
    for(const d of ['GPU','CPU']){
      let t=null;
      const {model,...rest}=opts;try{t=await m[kind].createFromOptions(files,Object.assign({},rest,{baseOptions:{modelAssetPath:model,delegate:d}}));probe(t);return t}
      catch(e){try{t&&t.close()}catch(_){};if(d==='CPU')throw e}
    }
  }
  let segImg=null,faceVid=null,faceTs=0;
  async function segmenter(){
    return segImg||(segImg=await make('ImageSegmenter',{model:SEG_MODEL,runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false},t=>t.segment(mk(64,64)).close()));
  }
  async function faces(){
    return faceVid||(faceVid=await make('FaceDetector',{model:FACE_MODEL,runningMode:'VIDEO',minDetectionConfidence:.45},t=>t.detectForVideo(mk(64,64),++faceTs)));
  }
  // Faces in a frame (canvas or video): [{x,y,w,h,score}] in 0..1 of the frame
  async function findFaces(src){
    const d=await faces(),W=src.videoWidth||src.width,H=src.videoHeight||src.height;
    faceTs=Math.max(faceTs+1,Math.round(performance.now()));
    const r=d.detectForVideo(src,faceTs);
    return (r.detections||[]).map(x=>{const b=x.boundingBox;return {x:b.originX/W,y:b.originY/H,w:b.width/W,h:b.height/H,score:(x.categories&&x.categories[0]&&x.categories[0].score)||0}});
  }

  /* ---------- cut out the subject of a photo ----------
     Returns {canvas, how:'apple'|'people'} with a see-through background, or throws a plain-words error. */
  async function cutout(src,o){
    o=o||{};
    const base=await toCanvas(src,o.max||2048);
    const n=await native();
    if(n&&n.cutout){
      try{
        const r=await call('cutout',{data:await b64(await toBlob(base,'image/png'))});
        const im=await loadImg('data:image/png;base64,'+r.png),c=mk(base.width,base.height);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);return {canvas:c,how:'apple'};
      }catch(e){if(/nothing/i.test(String(e&&e.message||e)))throw new Error('No clear subject was found in this photo.')}
    }
    // In the browser: MediaPipe finds people (not objects)
    let seg;try{seg=await segmenter()}catch(e){console.warn('segmenter',e);throw Object.assign(new Error('This browser can\'t run the cutout. Try Safari or Chrome, or the Umacut iPhone app.'),{plain:true})}
    const res=seg.segment(base),mask=res.confidenceMasks[0],mw=mask.width,mh=mask.height,f=mask.getAsFloat32Array();
    const mc=mk(mw,mh),mx=mc.getContext('2d'),id=mx.createImageData(mw,mh);let hit=0;
    for(let i=0;i<f.length;i++){const a=Math.max(0,Math.min(1,(f[i]-.3)/.4));id.data[i*4+3]=Math.round(a*255);if(a>.5)hit++}
    res.close();
    if(hit<f.length*.01)throw new Error('No person was found in this photo. In the browser, cutouts work for people.');
    mx.putImageData(id,0,0);
    const out=mk(base.width,base.height),g=out.getContext('2d');
    g.imageSmoothingQuality='high';g.filter='blur(1px)';g.drawImage(mc,0,0,out.width,out.height);g.filter='none';
    g.globalCompositeOperation='source-in';g.drawImage(base,0,0);g.globalCompositeOperation='source-over';
    return {canvas:out,how:'people'};
  }

  /* ---------- the Apple model writes text (iPhone 15 Pro and newer) ---------- */
  async function writerState(){const n=await native();return n?n.writer||'old':'web'}
  async function write(instructions,prompt,temperature){
    const r=await call('write',{instructions,prompt,temperature:temperature==null?.8:temperature});
    return String(r.text||'').trim();
  }

  /* ---------- Apple voices (iPhone app) ---------- */
  async function voices(lang){const r=await call('voices',{lang:lang||'en'});return r.voices||[]}
  // -> ArrayBuffer of a WAV file
  async function speak(text,o){o=o||{};const r=await call('speak',{text,voice:o.voice||'',rate:o.rate==null?.5:o.rate,pitch:o.pitch||1});
    const bin=atob(r.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}

  /* ---------- save or share a finished file ---------- */
  async function save(blob,name){
    if(window.toPhotosBlob&&/^(image|video)\//.test(blob.type)&&await toPhotosBlob(blob))return 'photos';
    if(!isApp()&&window.umaDeliver&&/^(image|video)\//.test(blob.type)){const r=await umaDeliver(blob,name);return r==='cancelled'?'cancel':r==='downloaded'?'download':r}
    if(isApp()){try{await call('shareData',{data:await b64(blob),name});return 'shared'}catch(e){}}
    const f=new File([blob],name,{type:blob.type});
    if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[f]});return 'shared'}catch(e){if(e&&e.name==='AbortError')return 'cancel'}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return 'download';
  }

  /* ---------- audio helpers ---------- */
  // AudioBuffer -> 16-bit WAV Blob
  function wav(buf){
    const ch=Math.min(2,buf.numberOfChannels),n=buf.length,sr=buf.sampleRate,dv=new DataView(new ArrayBuffer(44+n*ch*2));
    const s=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i))};
    s(0,'RIFF');dv.setUint32(4,36+n*ch*2,true);s(8,'WAVE');s(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,ch,true);
    dv.setUint32(24,sr,true);dv.setUint32(28,sr*ch*2,true);dv.setUint16(32,ch*2,true);dv.setUint16(34,16,true);s(36,'data');dv.setUint32(40,n*ch*2,true);
    const d=[];for(let c=0;c<ch;c++)d.push(buf.getChannelData(c));let p=44;
    for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const v=Math.max(-1,Math.min(1,d[c][i]));dv.setInt16(p,v<0?v*32768:v*32767,true);p+=2}
    return new Blob([dv.buffer],{type:'audio/wav'});
  }
  // Decode any audio (or a video's sound) to an AudioBuffer at the given rate
  async function decode(arrayBuf,rate){
    const AC=window.AudioContext||window.webkitAudioContext,ac=new AC();
    try{
      const d=await new Promise((res,rej)=>{const p=ac.decodeAudioData(arrayBuf,res,rej);if(p&&p.then)p.then(res,rej)});
      if(!rate||d.sampleRate===rate)return d;
      const off=new OfflineAudioContext(Math.min(2,d.numberOfChannels),Math.ceil(d.duration*rate),rate),s=off.createBufferSource();s.buffer=d;s.connect(off.destination);s.start();
      return await off.startRendering();
    }finally{try{ac.close()}catch(_){}}
  }

  /* ---------- people in a video frame, for the editor's Remove background on a clip ----------
     maskReady() loads the model; personMask(video) then gives a small canvas (white = person) at once, every frame. */
  let segVidP=null,segVid=null,segTs=0;const mcv=mk(256,256);
  function maskReady(){return segVidP||(segVidP=make('ImageSegmenter',{model:SEG_MODEL,runningMode:'VIDEO',outputConfidenceMasks:true,outputCategoryMask:false},t=>t.segmentForVideo(mk(64,64),1).close()).then(t=>segVid=t).catch(e=>{segVidP=null;throw e}))}
  function personMask(src){if(!segVid)return null;segTs=Math.max(segTs+1,Math.round(performance.now()));
    const r=segVid.segmentForVideo(src,segTs),mask=r.confidenceMasks[0],mw=mask.width,mh=mask.height,f=mask.getAsFloat32Array();
    if(mcv.width!==mw||mcv.height!==mh){mcv.width=mw;mcv.height=mh}const x=mcv.getContext('2d'),id=x.createImageData(mw,mh);
    for(let i=0;i<f.length;i++){id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=255;id.data[i*4+3]=Math.round(Math.max(0,Math.min(1,(f[i]-.3)/.4))*255)}
    r.close();x.putImageData(id,0,0);return mcv}
  window.UAI={native,isApp,cutout,maskReady,personMask,findFaces,writerState,write,voices,speak,save,wav,decode,toCanvas,mk,loadImg};
})();
