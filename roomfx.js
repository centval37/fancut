/* Umacut: Room and studio filters. They find the person in the frame (the same people finder that Remove background uses)
   and change only what is around them: the room's colour, a darker or blurred room, studio light, or podcast-style
   coloured light behind you, with a soft rim of light on your edges. Your skin and clothes keep their own colours.
   Umacut's own code. */
(function(){
// [key, name, group, recipe]   wash = room colour(s) · wa = how strong · dark = darker room · gray = grey room · blur = soft room
// sat = room colour amount · spot = soft light behind you · pb/pc = your brightness and contrast · warm = warmer skin · rim = edge light
const R=[
  ['teal','Teal room','room',{wash:['#13b5ad'],wa:.8}],
  ['violet','Purple room','room',{wash:['#7a3bf0'],wa:.8}],
  ['cobalt','Blue room','room',{wash:['#2f6bff'],wa:.8}],
  ['rose','Pink room','room',{wash:['#ff4fa3'],wa:.75}],
  ['amber','Warm room','room',{wash:['#ff8a3d'],wa:.7}],
  ['mono','Grey room','room',{gray:1}],
  ['dim','Dark room','room',{dark:.55}],
  ['bokeh','Portrait blur','room',{blur:1,dark:.06}],
  ['studio','Studio clean','studio',{blur:.45,dark:.2,sat:.8,pb:1.06,pc:1.08,warm:.07,rim:'#ffffff',ra:.16}],
  ['keylight','Studio key light','studio',{dark:.42,spot:'#fff1dc',sa:.35,pb:1.08,pc:1.1,warm:.05,rim:'#ffe6c4',ra:.32}],
  ['crisp','Studio crisp','studio',{blur:.3,dark:.14,sat:.9,pb:1.03,pc:1.16}],
  ['blue','Podcast blue','pod',{wash:['#1d4dff'],wa:.65,dark:.35,spot:'#2f6bff',sa:.35,rim:'#4f86ff',ra:.55,pb:1.04,warm:.06}],
  ['neon','Podcast neon','pod',{wash:['#ff2bd6','#2bd9ff'],wa:.6,dark:.38,rim:'#a066ff',ra:.5,warm:.05}],
  ['latenight','Late night show','pod',{wash:['#0d1d58'],wa:.75,dark:.5,spot:'#3d6bff',sa:.45,rim:'#6b95ff',ra:.45,warm:.1,pb:1.04}],
  ['redlight','Red studio','pod',{wash:['#e0301e'],wa:.6,dark:.42,rim:'#ff5a46',ra:.5}]];
const REC={};R.forEach(([k,,,r])=>REC[k]=r);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w||2;c.height=h||2;return c};
const A=mk(),B=mk(),Pc=mk(),Rm=mk(),Ms=mk(64,64),Mb=mk(24,24),Tb=mk();
const size=(c,w,h)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}else c.getContext('2d').clearRect(0,0,w,h);return c.getContext('2d')};
let state='idle';
function ensure(){if(state!=='idle')return state==='ready';state='loading';
  const go=()=>UAI.maskReady().then(()=>{state='ready';try{window.draw&&window.draw()}catch(e){}}).catch(()=>{state='idle'});
  if(window.UAI)go();else{const s=document.createElement('script');s.src='/ai-core.js';s.onload=()=>{if(window.UAI)go();else state='idle'};s.onerror=()=>{state='idle'};document.head.appendChild(s)}
  return false}
// the room layer: the picture with the room changed (the person is cut out of it afterwards)
function room(r,W,H,amt,cx,cy){const b=size(B,W,H);
  if(r.blur){const tw=Math.max(8,Math.round(W/22)),th=Math.max(8,Math.round(H/22)),t=size(Tb,tw,th);t.drawImage(A,0,0,tw,th);b.globalAlpha=1;b.drawImage(A,0,0);b.globalAlpha=Math.min(1,r.blur*amt);b.imageSmoothingQuality='high';b.drawImage(Tb,0,0,W,H);b.globalAlpha=1}
  else b.drawImage(A,0,0);
  const fillOp=(op,col,a)=>{if(a<=0)return;b.globalCompositeOperation=op;b.globalAlpha=Math.min(1,a);b.fillStyle=col;b.fillRect(0,0,W,H);b.globalAlpha=1;b.globalCompositeOperation='source-over'};
  if(r.gray)fillOp('saturation','#808080',r.gray*amt);
  if(r.sat!=null&&r.sat<1)fillOp('saturation','#808080',(1-r.sat)*amt);
  if(r.wash){let f=r.wash[0];if(r.wash.length>1){const g=b.createLinearGradient(0,0,W,H);r.wash.forEach((c,i)=>g.addColorStop(i/(r.wash.length-1),c));f=g}fillOp('color',f,(r.wa||.7)*amt)}
  if(r.dark)fillOp('source-over','#000000',r.dark*amt);
  if(r.spot){const g=b.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.55);g.addColorStop(0,r.spot);g.addColorStop(1,'rgba(0,0,0,0)');fillOp('screen',g,(r.sa||.3)*amt)}
  return B}
// where the person is (middle of the mask), so the light sits behind them
function centre(m){const x=size(Ms,32,32);x.drawImage(m,0,0,32,32);let d;try{d=x.getImageData(0,0,32,32).data}catch(e){return [.5,.45]}let sx=0,sy=0,n=0;for(let y=0;y<32;y++)for(let i=0;i<32;i++){const a=d[(y*32+i)*4+3];if(a>128){sx+=i;sy+=y;n++}}return n>8?[(sx/n+.5)/32,(sy/n+.5)/32]:[.5,.45]}
/* g: the editor's drawing, cv its canvas. Runs after a clip is drawn, so the picture under it is that clip. */
function apply(g,cv,key,amt,t,maskOverride){const r=REC[key];if(!r||amt<=0)return;const W=cv.width,H=cv.height;
  let m=maskOverride;if(!m){if(!ensure())return;try{m=UAI.personMask(cv)}catch(e){m=null}if(!m)return}
  const a=size(A,W,H);a.drawImage(cv,0,0);
  const [ux,uy]=centre(m),cx=ux*W,cy=uy*H*.92;
  room(r,W,H,amt,cx,cy);
  // soft mask edges: the person, slightly feathered
  const b=B.getContext('2d');b.globalCompositeOperation='destination-out';b.imageSmoothingQuality='high';b.drawImage(m,0,0,W,H);b.globalCompositeOperation='source-over';
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.drawImage(B,0,0);
  // light on your edges, behind you
  if(r.rim&&r.ra){const mb=size(Mb,24,40);mb.drawImage(m,0,0,24,40);mb.globalCompositeOperation='source-in';mb.fillStyle=r.rim;mb.fillRect(0,0,24,40);mb.globalCompositeOperation='source-over';
    const rm=size(Rm,W,H);rm.imageSmoothingQuality='high';const s=1.06;rm.drawImage(Mb,(W-W*s)/2,(H-H*s)/2+H*.01,W*s,H*s);g.globalCompositeOperation='screen';g.globalAlpha=Math.min(1,r.ra*amt*1.4);g.drawImage(Rm,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  // you, on top: as you were, or lit a little like a studio
  const p=size(Pc,W,H),ad=(r.pb||r.pc)?`brightness(${1+((r.pb||1)-1)*amt}) contrast(${1+((r.pc||1)-1)*amt})`:'none';p.filter=ad;p.drawImage(A,0,0);p.filter='none';
  if(r.warm){p.globalCompositeOperation='soft-light';p.globalAlpha=r.warm*amt*2.2;p.fillStyle='#ff9a4d';p.fillRect(0,0,W,H);p.globalAlpha=1}
  p.globalCompositeOperation='destination-in';p.imageSmoothingQuality='high';p.drawImage(m,0,0,W,H);p.globalCompositeOperation='source-over';
  g.drawImage(Pc,0,0);g.restore()}
// a small picture for the filter list: a soft oval stands in for the person
const fm=mk(30,40);{const x=fm.getContext('2d'),gr=x.createRadialGradient(15,22,2,15,24,15);gr.addColorStop(0,'#fff');gr.addColorStop(.75,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.beginPath();x.ellipse(15,26,11,15,0,0,7);x.fill();x.beginPath();x.arc(15,12,6,0,7);x.fill()}
function thumb(base,key){const c=mk(base.width,base.height),x=c.getContext('2d');x.drawImage(base,0,0);try{apply(x,c,key,1,0,fm)}catch(e){}return c}
window.URoom={list:R.map(([k,n,c])=>[k,n,c]),apply,thumb,ready:()=>state==='ready',ensure};
})();
