/* Umacut editor: the Auto captions sheet and the advanced caption styles.
   One place for captions: pick a style, paste your own words if you like, and tap Make captions.
   Your words are timed to your voice (the speech is heard, then your pasted words are matched to it).
   Styles:
   - Simple (free): the normal caption looks.
   - Read-along (Pro): a panel beside your video (article, post card, chat, checklist, quote) where the
     words light up as you say them. Drawn by readalong.js.
   - Advanced (Pro): news bar, neon sign, typewriter card, stacked words, speech bubble, teleprompter.
     These draw your captions themselves, so editing a caption's words on the timeline changes them too.
   Everything stays editable: colours, font, size, place, plus add text, stickers and pictures on top.
   Umacut's own code. */
(function(){
const OVK=['stack','news','neon','bubble','type','tele'];
const ONAME={stack:'Stacked words',news:'News bar',neon:'Neon sign',bubble:'Speech bubble',type:'Typewriter card',tele:'Teleprompter'};
const FONTS=[['Inter, system-ui, sans-serif','Clean'],['Anton, Impact, sans-serif','Bold'],['"Bricolage Grotesque", Inter, sans-serif','Round'],['Georgia, "Times New Roman", serif','Serif'],['"JetBrains Mono", ui-monospace, monospace','Mono'],['"Playfair Display", Georgia, serif','Elegant']];
const ODEF={
  stack:{c1:'#ffd23f',c2:'#111111',ink:'#ffffff',font:FONTS[1][0],size:1,y:.5},
  news:{c1:'#e0301e',c2:'#ffffff',ink:'#111111',font:FONTS[0][0],size:1,y:.8,tag:'LIVE',tick:1},
  neon:{c1:'#ff3df0',c2:'#2bd9ff',ink:'#ffffff',font:FONTS[2][0],size:1,y:.7},
  bubble:{c1:'#ff5a1f',c2:'#ffffff',ink:'#111111',font:FONTS[2][0],size:1,y:.3},
  type:{c1:'#f4efe3',c2:'#d23b2a',ink:'#1d1b19',font:FONTS[4][0],size:1,y:.74},
  tele:{c1:'#ffd23f',c2:'#000000',ink:'#ffffff',font:FONTS[0][0],size:1,y:.3}};
const CNAME={c1:{stack:'Highlight block',news:'Tag and ticker',neon:'Glow 1',bubble:'Spoken word',type:'Paper',tele:'Spoken words'},
  c2:{stack:'Text on the highlight',news:'Bar',neon:'Glow 2',bubble:'Bubble',type:'Margin and cursor',tele:'Band'},
  ink:{stack:'Words',news:'Words',neon:'Tube core',bubble:'Words',type:'Ink',tele:'Words'}};
const SIMPLE=[['none','Normal'],['word','One word at a time'],['build','Words pop in'],['karaoke','Highlight the word'],['key','Big key word']];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),eo=q=>1-Math.pow(1-clamp(q),3),eb=q=>{q=clamp(q);const c=1.7;return 1+(c+1)*Math.pow(q-1,3)+c*Math.pow(q-1,2)};
const hsh=(a,b)=>{const x=Math.sin(a*91.7+b*12.9898)*43758.5453;return x-Math.floor(x)};
const proLock=()=>window.UPro&&UPro.locked&&UPro.locked();
const caps=()=>E.items.filter(i=>i.track==='text'&&i.auto).sort((a,b)=>a.start-b.start);
const wordsOf=c=>{try{return capWords(c)}catch(e){return []}};
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrap(g,ws,max){const L=[];let cur=[],w=0;const sp=g.measureText(' ').width;ws.forEach((x,i)=>{const ww=g.measureText(x.w).width;if(cur.length&&w+sp+ww>max){L.push(cur);cur=[];w=0}cur.push({...x,i,ww});w+=(cur.length>1?sp:0)+ww});if(cur.length)L.push(cur);
  return L.map(l=>({ws:l,w:l.reduce((a,x)=>a+x.ww,0)+sp*(l.length-1),sp}))}
const curAt=(C,t)=>C.find(c=>t>=c.start&&t<c.start+c.dur);

/* ---------- the six advanced looks. Each gets the captions list C and draws the one being said. ---------- */
const OV={
stack(g,W,H,t,R,C){const c=curAt(C,t);if(!c)return;const P=W/720,l=t-c.start,ws=wordsOf(c).slice(0,5);if(!ws.length)return;
  g.font=`400 100px ${R.font}`;const mx=Math.max(...ws.map(x=>g.measureText(x.w.toUpperCase()).width)),fs=Math.min(H*.15*R.size,W*.84/Math.max(1,mx)*100),lh=fs*.98,y0=H*R.y-lh*ws.length/2;
  let last=-1;ws.forEach((x,i)=>{if(l>=x.t-.02)last=i});
  ws.forEach((x,i)=>{if(l<x.t-.02)return;const q=clamp((l-x.t)/.18),s=1.5-.5*eo(q),y=y0+i*lh+lh/2,txt=x.w.toUpperCase();g.save();g.translate(W/2,y);g.scale(s,s);g.globalAlpha*=clamp(q*3);
    g.font=`400 ${fs}px ${R.font}`;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(txt).width;
    if(i===last){g.fillStyle=R.c1;g.save();g.rotate(-.025);g.fillRect(-tw/2-fs*.16,-lh*.46,tw+fs*.32,lh*.92);g.restore();g.fillStyle=R.c2;g.fillText(txt,0,fs*.04)}
    else{g.lineWidth=fs*.08;g.strokeStyle=R.c2;g.lineJoin='round';g.strokeText(txt,0,fs*.04);g.fillStyle=R.ink;g.fillText(txt,0,fs*.04)}g.restore()})},
news(g,W,H,t,R,C){const c=curAt(C,t);const P=W/720,fs=40*P*R.size,bh=fs*1.7,x0=W*.04,y0=H*R.y-bh/2;
  const first=C.length?C[0].start:0;const app=eo((t-first+.1)/.4);if(app<=0)return;g.save();
  const tag=String(R.tag||'').trim();g.font=`900 ${fs*.72}px ${R.font}`;const tw=tag?g.measureText(tag).width+fs*1.6:0;
  if(tag){g.fillStyle=R.c1;g.fillRect(x0,y0,tw*app,bh);g.fillStyle='#fff';g.globalAlpha=.6+.4*Math.sin(t*6);g.beginPath();g.arc(x0+fs*.55,y0+bh/2,fs*.17,0,Math.PI*2);g.fill();g.globalAlpha=1;
    g.textBaseline='middle';g.textAlign='left';g.fillText(tag,x0+fs*.9,y0+bh/2+P)}
  const bx=x0+tw,bw=(W-x0*2-tw)*app;g.fillStyle=R.c2;g.fillRect(bx,y0,bw,bh);
  if(c){const l=t-c.start,q=eo(l/.3),ws=wordsOf(c);g.save();g.beginPath();g.rect(bx,y0,bw,bh);g.clip();let f=fs;g.font=`800 ${f}px ${R.font}`;const txt=ws.map(x=>x.w.toUpperCase()).join(' ');const mw=bw-fs*1.2;const w0=g.measureText(txt).width;if(w0>mw){f*=mw/w0;g.font=`800 ${f}px ${R.font}`}
    let x=bx+fs*.6-(1-q)*fs*2;g.globalAlpha=q;g.textBaseline='middle';g.textAlign='left';ws.forEach(o=>{const s=o.w.toUpperCase(),ww=g.measureText(s).width;g.fillStyle=R.ink;g.fillText(s,x,y0+bh/2+P);
      if(l>=o.t&&l<o.t+o.d+.08){g.fillStyle=R.c1;g.fillRect(x,y0+bh*.8,ww,f*.12)}x+=ww+g.measureText(' ').width});g.restore()}
  if(R.tick){const th=fs*1.05,ty=y0+bh,all=C.map(x=>x.text).join('   •   ');g.fillStyle='rgba(12,12,14,.9)';g.fillRect(x0,ty,(W-x0*2)*app,th);g.fillStyle=R.c1;g.fillRect(x0,ty,fs*.35,th);
    g.save();g.beginPath();g.rect(x0+fs*.5,ty,W-x0*2-fs*.5,th);g.clip();g.font=`600 ${fs*.55}px ${R.font}`;g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';const aw=g.measureText(all+'   •   ').width||1,off=(t*90*P)%aw;
    for(let x=x0+fs*.6-off;x<W;x+=aw)g.fillText(all+'   •   ',x,ty+th/2);g.restore()}
  g.restore()},
neon(g,W,H,t,R,C){const c=curAt(C,t);if(!c)return;const P=W/720,l=t-c.start,fs=74*P*R.size;g.save();g.font=`700 ${fs}px ${R.font}`;const ws=wordsOf(c),L=wrap(g,ws,W*.82),lh=fs*1.25,y0=H*R.y-lh*(L.length-1)/2;
  g.textBaseline='middle';g.textAlign='left';g.lineJoin='round';
  L.forEach((ln,li)=>{let x=W/2-ln.w/2;ln.ws.forEach(o=>{const k=l-o.t,col=(o.i%2?R.c2:R.c1),y=y0+li*lh;
    const on=k>=0&&(k>.28||hsh(o.i,Math.floor(t*24))>.35);
    if(!on){g.globalAlpha=.16;g.strokeStyle=col;g.lineWidth=fs*.05;g.shadowBlur=0;g.strokeText(o.w,x,y);g.globalAlpha=1}
    else{const bz=.9+.1*Math.sin(t*40+o.i);g.globalAlpha=bz;g.shadowColor=col;g.shadowBlur=fs*.55;g.strokeStyle=col;g.lineWidth=fs*.09;g.strokeText(o.w,x,y);g.shadowBlur=fs*.2;g.fillStyle=R.ink;g.fillText(o.w,x,y);g.shadowBlur=0;g.globalAlpha=1}
    x+=o.ww+ln.sp})});g.restore()},
bubble(g,W,H,t,R,C){const c=curAt(C,t);if(!c)return;const P=W/720,l=t-c.start,fs=46*P*R.size;g.save();g.font=`800 ${fs}px ${R.font}`;const ws=wordsOf(c),L=wrap(g,ws,W*.66),lh=fs*1.3;
  const bw=Math.max(...L.map(x=>x.w))+fs*1.4,bh=L.length*lh+fs*.9,cx=W/2,cy=H*R.y,s=eb(l/.38);g.translate(cx,cy+bh/2);g.scale(s,s);g.translate(-cx,-(cy+bh/2));
  const x=cx-bw/2,y=cy-bh/2;g.fillStyle=R.c2;g.strokeStyle='#111';g.lineWidth=5*P;g.lineJoin='round';
  g.beginPath();g.moveTo(x+bw*.22,y+bh-2);g.lineTo(x+bw*.12,y+bh+fs*1.1);g.lineTo(x+bw*.4,y+bh-2);g.closePath();g.fill();g.stroke();
  rr(g,x,y,bw,bh,fs*.9);g.fill();g.stroke();g.beginPath();g.moveTo(x+bw*.22+3*P,y+bh-3*P);g.lineTo(x+bw*.4-3*P,y+bh-3*P);g.strokeStyle=R.c2;g.lineWidth=7*P;g.stroke();
  g.textBaseline='middle';g.textAlign='left';L.forEach((ln,li)=>{let xx=cx-ln.w/2;ln.ws.forEach(o=>{const said=l>=o.t,now=said&&l<o.t+o.d+.1;g.fillStyle=now?R.c1:R.ink;g.globalAlpha=said?1:.3;g.fillText(o.w,xx,y+fs*.45+li*lh+lh/2);xx+=o.ww+ln.sp})});g.restore()},
type(g,W,H,t,R,C){const c=curAt(C,t);if(!c)return;const P=W/720,l=t-c.start,fs=38*P*R.size;g.save();g.font=`500 ${fs}px ${R.font}`;const ws=wordsOf(c),cw=W*.8,L=wrap(g,ws,cw-fs*2.4),lh=fs*1.5,ch=L.length*lh+fs*1.6,x=W/2-cw/2,y=H*R.y-ch/2;
  const s=.9+.1*eo(l/.25);g.translate(W/2,H*R.y);g.rotate(-.022);g.scale(s,s);g.translate(-W/2,-H*R.y);g.globalAlpha*=clamp(l/.15);
  g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24*P;g.shadowOffsetY=10*P;g.fillStyle=R.c1;g.fillRect(x,y,cw,ch);g.shadowColor='transparent';
  g.strokeStyle=R.c2;g.globalAlpha*=.6;g.lineWidth=2*P;g.beginPath();g.moveTo(x+fs*1.3,y);g.lineTo(x+fs*1.3,y+ch);g.stroke();g.globalAlpha=Math.min(1,l/.15);
  g.strokeStyle='rgba(60,90,160,.18)';g.lineWidth=P;for(let i=0;i<L.length;i++){g.beginPath();g.moveTo(x,y+fs*.8+(i+1)*lh-fs*.1);g.lineTo(x+cw,y+fs*.8+(i+1)*lh-fs*.1);g.stroke()}
  g.fillStyle=R.ink;g.textBaseline='middle';g.textAlign='left';let cx2=null,cy2=null;
  L.forEach((ln,li)=>{let xx=x+fs*1.7;const yy=y+fs*.8+li*lh+lh/2;ln.ws.forEach(o=>{const n=o.w.length,k=clamp((l-o.t)/Math.max(.06,o.d)),vis=l<o.t?0:Math.max(1,Math.round(n*k)),part=o.w.slice(0,vis);
    if(vis){g.fillText(part,xx,yy);cx2=xx+g.measureText(part).width;cy2=yy}xx+=o.ww+ln.sp})});
  if(cx2!=null&&Math.floor(t*2.4)%2===0){g.fillStyle=R.c2;g.fillRect(cx2+2*P,cy2-fs*.55,fs*.09,fs*1.1)}g.restore()},
tele(g,W,H,t,R,C){if(!C.length)return;const P=W/720,fs=40*P*R.size,lh=fs*1.55,bh=lh*3+fs*.6,y0=H*R.y-bh/2;let ci=0;C.forEach((c,i)=>{if(t>=c.start)ci=i});const c=C[ci],l=t-c.start,mv=1-eo(l/.35);
  g.save();g.fillStyle=R.c2;g.globalAlpha=.6;g.fillRect(0,y0,W,bh);g.globalAlpha=1;g.beginPath();g.rect(0,y0,W,bh);g.clip();
  g.fillStyle=R.c1;g.beginPath();g.moveTo(fs*.3,H*R.y-fs*.35);g.lineTo(fs*.85,H*R.y);g.lineTo(fs*.3,H*R.y+fs*.35);g.fill();g.beginPath();g.moveTo(W-fs*.3,H*R.y-fs*.35);g.lineTo(W-fs*.85,H*R.y);g.lineTo(W-fs*.3,H*R.y+fs*.35);g.fill();
  g.textBaseline='middle';g.textAlign='left';
  for(let k=-2;k<=2;k++){const it=C[ci+k];if(!it)continue;const y=H*R.y+(k+mv)*lh;g.font=`${k===0?800:600} ${fs}px ${R.font}`;const ws=wordsOf(it);let txt=ws.map(o=>o.w).join(' '),f=fs;const tw=g.measureText(txt).width,mw=W-fs*2.4;if(tw>mw){f=fs*mw/tw;g.font=`${k===0?800:600} ${f}px ${R.font}`}
    let x=W/2-Math.min(tw,mw)/2;const sp=g.measureText(' ').width;ws.forEach(o=>{const ww=g.measureText(o.w).width;g.globalAlpha=k===0?1:.32;g.fillStyle=k===0&&l>=o.t?R.c1:R.ink;if(k<0)g.fillStyle=R.c1;g.fillText(o.w,x,y);x+=ww+sp})}
  g.restore()}};

/* sample captions for the little pictures in the sheet */
const SAMPLE_C=[{start:0,dur:3,text:'This is how I edit',ws:[{t:0,d:.3},{t:.3,d:.2},{t:.5,d:.3},{t:.8,d:.2},{t:1,d:.5}]}];
function thumbOver(k,cv){const g=cv.getContext('2d'),W=cv.width,H=cv.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a3530');gr.addColorStop(1,'#16140f');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(W/2,H*.42,W*.2,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(W/2,H*.98,W*.38,H*.3,0,Math.PI,Math.PI*2);g.fill();
  const R=Object.assign({kind:k},ODEF[k]);if(k==='bubble')R.y=.22;if(k==='tele')R.y=.28;try{OV[k](g,W,H,1.25,R,k==='tele'?[{start:-2,dur:2,text:'Hi there',ws:[{t:0,d:.3},{t:.3,d:.3}]},SAMPLE_C[0],{start:3,dur:2,text:'in ten minutes',ws:[{t:0,d:.2},{t:.2,d:.2},{t:.4,d:.4}]}]:SAMPLE_C)}catch(e){}}
function thumbSimple(k,cv){const g=cv.getContext('2d'),W=cv.width,H=cv.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a3530');gr.addColorStop(1,'#16140f');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const T=(s,x,y,f,col)=>{g.font=`900 ${f}px Inter, sans-serif`;g.lineWidth=f*.18;g.strokeStyle='#000';g.strokeText(s,x,y);g.fillStyle=col||'#fff';g.fillText(s,x,y)};
  if(k==='none')T('Your words',W/2,H*.7,W*.13);else if(k==='word')T('WORDS',W/2,H*.7,W*.2);else if(k==='build'){T('Your',W*.33,H*.7,W*.13);g.save();g.translate(W*.66,H*.7);g.scale(1.25,1.25);T('words',0,0,W*.13);g.restore()}
  else if(k==='karaoke'){T('Your',W*.3,H*.7,W*.12);T('words',W*.68,H*.7,W*.12,'#ffd23f')}else{T('your',W/2,H*.6,W*.09);T('WORDS',W/2,H*.73,W*.19,'#ffd23f')}}
function thumbRead(k,cv){const g=cv.getContext('2d'),W=cv.width,H=cv.height,d=URead.def(k);g.fillStyle='#2c2925';g.fillRect(0,0,W,H/2);g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(W/2,H*.24,W*.14,0,Math.PI*2);g.fill();
  g.fillStyle=d.bg;g.fillRect(0,H/2,W,H/2);const p=W*.1;
  if(k==='chat'){g.fillStyle='#e7e3dc';rr(g,p,H*.56,W*.5,H*.08,8);g.fill();g.fillStyle=d.hl;rr(g,W*.4,H*.68,W*.5,H*.08,8);g.fill();g.fillStyle='#e7e3dc';rr(g,p,H*.8,W*.42,H*.08,8);g.fill();return}
  if(k==='quote'){g.fillStyle=d.hl;g.font=`900 ${W*.3}px Georgia`;g.textBaseline='top';g.fillText('“',p,H*.5)}
  if(k==='post'){g.fillStyle=d.hl;g.beginPath();g.arc(p+8,H*.58,8,0,Math.PI*2);g.fill()}
  for(let i=0;i<4;i++){const y=H*.6+i*H*.09,w=W*(i===3?.5:.8);if(k==='notes'){g.strokeStyle=d.ink;g.lineWidth=1.5;g.strokeRect(p,y,8,8)}
    if(i===1){g.fillStyle=d.hl;g.fillRect(p+(k==='notes'?14:0),y-2,w*.6,10)}g.fillStyle=k==='quote'?'rgba(255,255,255,.7)':'rgba(0,0,0,.55)';g.fillRect(p+(k==='notes'?14:0),y+2,w-(k==='notes'?14:0),4)}}

/* ---------- your own words: time each pasted word to the speech ---------- */
const clean=w=>String(w||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
function heard(){const out=[];caps().forEach(c=>wordsOf(c).forEach(x=>out.push({w:x.w,t:c.start+x.t,d:x.d})));return out}
function timePasted(text,S){const toks=String(text).split(/\s+/).filter(Boolean).map(w=>({w,c:clean(w)})),T=toks.map(()=>null),D=toks.map(()=>null);let cur=0;
  for(const s of S){const c=clean(s.w);if(!c)continue;for(let j=cur;j<Math.min(toks.length,cur+28);j++){if(toks[j].c===c){T[j]=s.t;D[j]=s.d;cur=j+1;break}}}
  const hit=T.filter(x=>x!=null).length;if(!hit||hit<toks.length*.3){const a=S.length?S[0].t:.3,b=S.length?S[S.length-1].t+S[S.length-1].d:Math.max(a+1,total()-.3),st=(b-a)/Math.max(1,toks.length);toks.forEach((_,i)=>{T[i]=a+i*st;D[i]=st*.9});return toks.map((x,i)=>({w:x.w,t:T[i],d:D[i]}))}
  let last=null;for(let i=0;i<toks.length;i++){if(T[i]==null){let j=i;while(j<toks.length&&T[j]==null)j++;const a=last==null?(j<toks.length?Math.max(0,T[j]-.3*(j-i)):0):last,b=j<toks.length?T[j]:a+.3*(j-i+1);for(let k=i;k<j;k++){T[k]=a+(b-a)*(k-i+1)/(j-i+1);D[k]=Math.min(.35,(b-a)/(j-i+1))}i=j-1}else last=T[i]+(D[i]||.2)*.5}
  return toks.map((x,i)=>({w:x.w,t:T[i],d:Math.max(.08,D[i]||.25)}))}
function buildCaps(W){const made=[];let cur=null;W.forEach(w=>{const t=w.t,d=w.d;if(!cur||cur.n>=3||t-cur.e>.6||t+d-cur.s>1.8||/[.?!,]$/.test(cur.txt)){if(cur)made.push(cur);cur={s:t,e:t+d,txt:w.w,n:1,ws:[{t,d}]}}else{cur.txt+=' '+w.w;cur.e=t+d;cur.n++;cur.ws.push({t,d})}});if(cur)made.push(cur);
  const keep=caps()[0]||{},cp=capPref();E.items=E.items.filter(i=>!(i.track==='text'&&i.auto));
  made.forEach((c,i)=>{const nx=made[i+1],end=nx?Math.min(nx.s,c.e+.5):c.e+.4;const ci={...base(),id:uid++,track:'text',kind:'text',auto:1,text:c.txt,style:keep.style||'outline',anim:'pop',size:keep.size||6.5,x:keep.x!=null?keep.x:.5,y:keep.y!=null?keep.y:.72,start:c.s,dur:nx?Math.max(.12,end-c.s):Math.max(.3,end-c.s),srcDur:Infinity,ws:c.ws.map(x=>({t:+Math.max(0,x.t-c.s).toFixed(3),d:+x.d.toFixed(3)}))};
    ['font','col','col2','ow','wt'].forEach(k=>{if(keep[k]!==undefined)ci[k]=keep[k]});if(cp.cap&&cp.cap!=='none'){ci.cap=cp.cap;if(cp.cap!=='karaoke')ci.anim='none'}if(cp.kc)ci.kc=cp.kc;if(cp.emo)ci.emo=1;E.items.push(ci)});return made.length}
// the words you said, as lines for a read-along panel
function transcript(){const s=caps().map(c=>c.text).join(' ').replace(/\s+/g,' ').trim();return s.split(/(?<=[.?!])\s+/).filter(Boolean).join('\n')||s}

/* ---------- which style is on now ---------- */
function curStyle(){const R=E.read;if(R)return R.kind;const c=caps()[0];return c?(c.cap||'none'):(capPref().cap||'karaoke')}
function setSimple(k){if(E.read){try{URead.fit(E.read,false)}catch(e){}E.read=null}const all=caps();all.forEach(o=>{if(k==='none')delete o.cap;else{o.cap=k;if(k!=='karaoke'&&o.anim==='pop')o.anim='none'}});try{capPrefSave(all[0]||{cap:k})}catch(e){}}
function setRead(k,pasted){if(E.read&&!OVK.includes(E.read.kind))try{URead.fit(E.read,false)}catch(e){}const d=URead.def(k);d.text=pasted||transcript()||d.text;E.read=d;URead.fit(d,true);URead.fresh()}
function setOver(k){if(E.read&&!OVK.includes(E.read.kind))try{URead.fit(E.read,false)}catch(e){}const keep=E.read&&E.read.kind===k?E.read:null;E.read=keep||Object.assign({kind:k},ODEF[k])}
function applyStyle(k,pasted){if(SIMPLE.some(x=>x[0]===k))setSimple(k);else if(OVK.includes(k))setOver(k);else setRead(k,pasted)}
const isPro=k=>!SIMPLE.some(x=>x[0]===k);

window.UCapX={over:k=>OVK.includes(k),top(g,W,H,t){const R=E.read;if(R&&OV[R.kind])OV[R.kind](g,W,H,t,R,caps())}};

/* ---------- the sheet ---------- */
let pick=null,pasteKeep='';
window.openCaptions=function(){pause();const sh=$('sheet');const has=()=>caps().length>0;pick=curStyle();
  const tile=(k,n,pro)=>`<button type="button" class="cst" data-k="${k}" aria-pressed="${pick===k}" style="background:none;border:2px solid ${pick===k?'var(--e-acc,#ffd23f)':'transparent'};border-radius:12px;padding:3px;color:inherit;font:inherit;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px"><canvas width="132" height="176" style="width:100%;aspect-ratio:3/4;border-radius:9px;display:block"></canvas><span style="font-size:12px;line-height:1.2;text-align:center">${n}</span>${pro?'<i class="wgpro" style="position:absolute;top:7px;right:7px">PRO</i>':''}</button>`;
  const grid=list=>`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${list}</div>`;
  const col=(id,lab,v)=>`<div class="mpcol"><span>${lab}</span><input type="color" id="${id}" value="${v}"></div>`;
  const render=()=>{const R=E.read,ov=R&&OVK.includes(R.kind)&&R.kind===pick,rd=R&&!OVK.includes(R.kind)&&R.kind===pick;
    sh.innerHTML=`<div class="hd"><b>Auto captions</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">
    <p class="hint">Umacut listens to your video and writes the words. ${has()?'Tap a look to change your captions. Close this sheet to see it bigger.':'Pick a look, then tap Make captions.'}</p>
    <span class="lbl">Your own words (optional)</span>
    <textarea class="mpta" id="cpT" rows="3" style="min-height:76px;height:76px" placeholder="Paste your script here. Your words get timed to your voice.">${esc(pasteKeep)}</textarea>
    <span class="lbl">Advanced looks</span>${grid(OVK.map(k=>tile(k,ONAME[k],1)).join(''))}
    <span class="lbl" style="margin-top:12px;display:block">Read-along (a panel beside your video)</span>${grid(URead.kinds.map(([k,n])=>tile(k,n,1)).join(''))}
    <span class="lbl" style="margin-top:12px;display:block">Simple looks</span>${grid(SIMPLE.map(([k,n])=>tile(k,n,0)).join(''))}
    ${ov?`<span class="lbl" style="margin-top:14px;display:block">Change this look</span>
      ${col('cpC1',CNAME.c1[R.kind],R.c1)}${col('cpC2',CNAME.c2[R.kind],R.c2)}${col('cpInk',CNAME.ink[R.kind],R.ink)}
      <span class="lbl">Font</span><div class="pills" id="cpF">${FONTS.map(([f,n])=>`<button type="button" data-v="${esc(f)}" aria-pressed="${f===R.font}">${n}</button>`).join('')}</div>
      <div class="ctl"><span>Size <b id="cpSzV">${Math.round(R.size*100)}%</b></span><input type="range" id="cpSz" min="50" max="170" value="${Math.round(R.size*100)}"></div>
      <div class="ctl"><span>Up or down <b id="cpYV">${Math.round(R.y*100)}%</b></span><input type="range" id="cpY" min="8" max="92" value="${Math.round(R.y*100)}"></div>
      ${R.kind==='news'?`<span class="lbl">Tag word (leave empty for none)</span><input type="text" id="cpTag" value="${esc(R.tag||'')}"><div class="pills" style="margin-top:8px"><button type="button" id="cpTick" aria-pressed="${!!R.tick}">Moving ticker</button></div>`:''}
      <p class="hint">To change the words, tap a caption on the timeline.</p>`:''}
    ${rd?`<div class="row2" style="margin-top:12px"><button type="button" id="cpRd" style="flex:1">Change the words, colours and layout</button></div>`:''}
    ${has()?`<span class="lbl" style="margin-top:12px;display:block">Add to it</span><div class="row2" style="gap:8px;flex-wrap:wrap"><button type="button" id="cpAddT">Add text</button><button type="button" id="cpAddS">Add a sticker</button><button type="button" id="cpAddM">Add a picture or video</button></div>`:''}
    <div class="row2" style="gap:8px;margin-top:14px;position:sticky;bottom:0;background:var(--e-panel);padding:8px 0">${has()?'<button type="button" id="cpOff">Remove captions</button>':''}<button type="button" class="pri" id="cpGo" style="flex:1">${has()?'Make them again':'Make captions'}</button></div></div>`;
    sh.querySelectorAll('.cst').forEach(b=>{const k=b.dataset.k,cv=b.querySelector('canvas');if(OVK.includes(k))thumbOver(k,cv);else if(SIMPLE.some(x=>x[0]===k))thumbSimple(k,cv);else thumbRead(k,cv);
      b.onclick=()=>{if(isPro(k)&&proLock()){UPro.paywall('read');return}pick=k;if(has()){pushHist();applyStyle(k,$('cpT').value.trim());afterChange();if(!E.playing){E.t=Math.max(E.t,caps()[0].start+.05)}draw()}render()}});
    $('cpT').oninput=()=>{pasteKeep=$('cpT').value};
    $('shDone').onclick=closeSheet;
    const set=(k,v,re)=>{if(!E.read)return;E.read=Object.assign({},E.read,{[k]:v});draw();scheduleSave();if(re)render()};
    if(ov){[['cpC1','c1'],['cpC2','c2'],['cpInk','ink']].forEach(([id,k])=>$(id).oninput=()=>set(k,$(id).value));
      $('cpF').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('cpF').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));set('font',b.dataset.v)});
      $('cpSz').oninput=()=>{$('cpSzV').textContent=$('cpSz').value+'%';set('size',$('cpSz').value/100)};$('cpY').oninput=()=>{$('cpYV').textContent=$('cpY').value+'%';set('y',$('cpY').value/100)};
      if($('cpTag'))$('cpTag').oninput=()=>set('tag',$('cpTag').value);if($('cpTick'))$('cpTick').onclick=()=>set('tick',E.read.tick?0:1,true)}
    if($('cpRd'))$('cpRd').onclick=()=>{closeSheet();setTimeout(()=>openRead(),60)};
    if($('cpAddT'))$('cpAddT').onclick=()=>{closeSheet();addText()};if($('cpAddS'))$('cpAddS').onclick=()=>{closeSheet();openStickers()};if($('cpAddM'))$('cpAddM').onclick=()=>{closeSheet();$('fOv').click()};
    if($('cpOff'))$('cpOff').onclick=()=>{pushHist();if(E.read){if(!OVK.includes(E.read.kind))try{URead.fit(E.read,false)}catch(e){}E.read=null}E.items=E.items.filter(i=>!(i.track==='text'&&i.auto));afterChange();render();toast('Captions removed')};
    $('cpGo').onclick=async()=>{const pasted=$('cpT').value.trim();if(isPro(pick)&&proLock()){UPro.paywall('read');return}closeSheet();
      if(!pasted&&!E.items.some(i=>i.fk&&(i.kind==='video'||i.track==='audio'))){toast('Add a video or voiceover first');return}
      const n=await autoCaptions({soft:!!pasted});if(n<0)return;
      if(pasted){if(!n)pushHist();const S=n?heard():[];const m=buildCaps(timePasted(pasted,S));if(!m){toast('Paste some words first');return}
        if(!n)toast('I could not hear the words, so your text is spread over the video. You can move captions on the timeline.',4500)}
      else if(!n)return;
      try{capPrefSave({cap:SIMPLE.some(x=>x[0]===pick)?pick:'none'})}catch(e){}
      applyStyle(pick,pasted);renderTimeline();renderTools();afterChange();E.t=caps().length?Math.max(0,caps()[0].start-.1):0;draw();toast(caps().length+' captions added')}};
  render();sh.className='sheet tall';showSheet()};
})();
