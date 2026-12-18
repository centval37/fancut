/* Umacut editor: Remove background on any clip (Pro). Tap a clip, then Remove background.
   A photo is cut out once (Apple's cutout in the iPhone app, or the people finder in the browser) and kept with
   the project. A video is cut out frame by frame while it plays and when it exports (people only).
   Whatever is behind the clip shows through: the Background colour, or the clips and overlays under it. */
(function(){
let ready=null;
function core(){if(window.UAI)return Promise.resolve(window.UAI);if(ready)return ready;
  ready=new Promise((res,rej)=>{const s=document.createElement('script');s.src='/ai-core.js';s.onload=()=>window.UAI?res(window.UAI):rej(new Error('load'));s.onerror=()=>{ready=null;rej(new Error('load'))};document.head.appendChild(s)});return ready}
const tmp=document.createElement('canvas'),tx=tmp.getContext('2d');
let vidOk=false;
// a white sticker edge around the cut-out (like a paper cutout)
const ol=document.createElement('canvas'),ox=ol.getContext('2d');
function edge(src,m){if(!m.bgol)return src;const w=src.width||src.naturalWidth,h=src.height||src.naturalHeight,d=Math.max(3,Math.round(Math.max(w,h)*.012));
  if(ol.width!==w+2*d||ol.height!==h+2*d){ol.width=w+2*d;ol.height=h+2*d}else ox.clearRect(0,0,ol.width,ol.height);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ox.drawImage(src,d+Math.cos(a)*d,d+Math.sin(a)*d,w,h)}
  ox.globalCompositeOperation='source-in';ox.fillStyle=m.bgolc||'#ffffff';ox.fillRect(0,0,ol.width,ol.height);ox.globalCompositeOperation='source-over';ox.drawImage(src,d,d,w,h);
  // keep the same size as the clip so crops and positions stay right
  const o2=edge.o||(edge.o=document.createElement('canvas'));if(o2.width!==w||o2.height!==h){o2.width=w;o2.height=h}const x2=o2.getContext('2d');x2.clearRect(0,0,w,h);x2.drawImage(ol,0,0,w,h);return o2}
// the clip's picture with its background taken away, as a canvas (null while it isn't ready)
function cut(m){const r=cut0(m);return r?edge(r,m):r}
function cut0(m){
  if(m.kind==='image'){if(m._cut)return m._cut;if(m.cutFk&&!m._cutLoading){m._cutLoading=1;DB.get('files',m.cutFk).then(b=>{if(!b)return;const im=new Image();im.onload=()=>{m._cut=im;try{draw()}catch(e){}};im.src=URL.createObjectURL(b)})}return null}
  if(m.kind!=='video'||!vidOk||!window.UAI||!m.el||m.el.readyState<2)return null;
  const el=m.el,w=el.videoWidth,h=el.videoHeight;if(!w||!h)return null;
  let mask;try{mask=UAI.personMask(el)}catch(e){return null}if(!mask)return null;
  const s=Math.min(1,960/Math.max(w,h)),cw=Math.round(w*s),ch=Math.round(h*s);if(tmp.width!==cw||tmp.height!==ch){tmp.width=cw;tmp.height=ch}
  tx.globalCompositeOperation='copy';tx.imageSmoothingEnabled=true;tx.drawImage(mask,0,0,cw,ch);tx.globalCompositeOperation='source-in';tx.drawImage(el,0,0,cw,ch);tx.globalCompositeOperation='source-over';
  return tmp}
async function turnOn(m){
  if(window.UPro&&UPro.locked&&UPro.locked()){UPro.paywall('cutout');return}
  showBusy('Removing the background…');
  try{const A=await core();
    if(m.kind==='image'){const blob=await DB.get('files',m.fk);const r=await A.cutout(blob||m.el,{max:2048});
      const b=await new Promise(res=>r.canvas.toBlob(res,'image/png'));pushHist();m.cutFk=storeFile(new File([b],'cutout.png',{type:'image/png'}));m._cut=r.canvas;m.bgrm=1}
    else if(m.kind==='video'){await A.maskReady();vidOk=true;pushHist();m.bgrm=1}
    else{toast('Pick a video or photo clip');return}
    hideBusy();afterChange();toast(m.kind==='video'?'Background removed. People stay, the rest goes. Pick a colour in Background, or put a clip under it.':'Background removed. Pick a colour in Background, or put a clip under it.',4500)}
  catch(e){hideBusy();toast(e&&e.message&&e.message.length<140?e.message:'The background could not be removed here. Try the Umacut iPhone app.')}}
function turnOff(m){pushHist();delete m.bgrm;afterChange();toast('Background is back')}
window.UMask={cut,toggle(m){if(!m)return;if(m.bgrm)turnOff(m);else turnOn(m)},edgeToggle(m){if(!m)return;pushHist();m.bgol=m.bgol?0:1;afterChange();toast(m.bgol?'White sticker edge on, like a paper cutout':'Sticker edge off')},
  // a project opened with a cut-out video: get the people finder ready again
  wake(){if(E.items.some(i=>i.bgrm&&i.kind==='video'))core().then(A=>A.maskReady()).then(()=>{vidOk=true;try{draw()}catch(e){}}).catch(()=>{})}};
})();
