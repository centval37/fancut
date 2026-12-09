/* Umacut: Collage and extra product designs. Every part is a movable block. */
(function(){
const U=()=>W/1080;
function med(k){return (T.v&&T.v[k])||(T.im&&T.im[k])}
function fill(k,x,y,w,h,rad,ph){const m=med(k);g.save();if(shpHit(x,y,w,h,.2)){g.beginPath();shapePath(SHP.k,x,y,w,h)}else if(rad)rr(x,y,w,h,rad);else{g.beginPath();g.rect(x,y,w,h)}g.clip();
 if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,f=pfit(mw,mh,x,y,w,h);g.drawImage(m,f[0],f[1],f[2],f[3])}
 else{g.fillStyle='rgba(127,127,127,.18)';g.fillRect(x,y,w,h);if(!EXP){g.fillStyle='rgba(127,127,127,.7)';g.font=fnt(Math.min(w,h)*.09+8,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(ph||'+',x+w/2,y+h/2)}}g.restore()}
function contain(k,x,y,w,h,ph){const m=med(k);if(!m){g.save();g.fillStyle='rgba(255,255,255,.25)';rr(x+w*.2,y+h*.1,w*.6,h*.8,w*.08);g.fill();if(!EXP){g.fillStyle='rgba(0,0,0,.45)';g.font=fnt(w*.06,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(ph||'Add product',x+w/2,y+h/2)}g.restore();return}
 const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,sc=Math.min(w/mw,h/mh);g.save();if(shpHit(x,y,w,h,.2)){g.beginPath();shapePath(SHP.k,x,y,w,h);g.clip()}g.drawImage(m,x+(w-mw*sc)/2,y+(h-mh*sc)/2,mw*sc,mh*sc);g.restore()}
function txt(k,label,t,x,y,w,fs,font,col,align,bold){if(!t)return;const u=U();g.font=fnt(fs,font,bold);const L=wrap(t,w);blk(k,label,align==='center'?x-w/2:x,y,w,L.length*fs*1.15,()=>{g.fillStyle=col;g.font=fnt(fs,font,bold);g.textAlign=align||'left';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,x,y+i*fs*1.15))})}
function pill(k,label,t,cx,y,bg,col,fs){if(!t)return;g.font=fnt(fs,'Sans',true);const w=g.measureText(t).width+fs*1.6,h=fs*2;blk(k,label,cx-w/2,y,w,h,()=>{g.fillStyle=bg;rr(cx-w/2,y,w,h,h/2);g.fill();g.fillStyle=col;g.font=fnt(fs,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(t,cx,y+h/2+1)})}
/* ---------------- Collage ---------------- */
const LAYS={two:[[0,0,.5,1],[.5,0,.5,1]],stack:[[0,0,1,.5],[0,.5,1,.5]],three:[[0,0,.6,1],[.6,0,.4,.5],[.6,.5,.4,.5]],cols3:[[0,0,1/3,1],[1/3,0,1/3,1],[2/3,0,1/3,1]],
 grid4:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],mosaic:[[0,0,.66,.66],[.66,0,.34,.33],[.66,.33,.34,.33],[0,.66,.33,.34],[.33,.66,.33,.34],[.66,.66,.34,.34]],
 five:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,1/3,.5],[1/3,.5,1/3,.5],[2/3,.5,1/3,.5]],grid6:[[0,0,.5,1/3],[.5,0,.5,1/3],[0,1/3,.5,1/3],[.5,1/3,.5,1/3],[0,2/3,.5,1/3],[.5,2/3,.5,1/3]],
 grid9:[0,1,2].flatMap(r=>[0,1,2].map(c=>[c/3,r/3,1/3,1/3])),strip:[[0,0,1,.25],[0,.25,1,.25],[0,.5,1,.25],[0,.75,1,.25]],center:[[.2,.2,.6,.6],[0,0,.38,.38],[.62,0,.38,.38],[0,.62,.38,.38],[.62,.62,.38,.38]]};
const LN={two:'2 side',stack:'2 stack',three:'1 + 2',cols3:'3 columns',grid4:'4 grid',five:'2 + 3',mosaic:'Mosaic',grid6:'6 grid',grid9:'9 grid',strip:'Strip',center:'Centre focus',polaroid:'Polaroids',news:'News board'};
TPL.collage={name:'Collage',fmt:'1080x1350',im:{},v:{},maxImg:1800,s:{lay:'grid4',gap:12,rad:18,bgc:'#ffffff',cap:'',capc:'#111111',border:false,bordc:'#ffffff',head:''},
 ui(){const s=this.s,n=s.lay==='polaroid'?5:s.lay==='news'?4:LAYS[s.lay].length;return sec('Layout',PL('lay','Grid',LN,s.lay))+sec('Photos and videos','<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'+Array.from({length:n},(_,i)=>'<label class="btn" style="padding:10px;font-size:13px">'+(med('c'+i)?'✓ ':'+ ')+(i+1)+'<input type="file" accept="image/*,video/*" data-f="c'+i+'" hidden></label>').join('')+'</div>')
  +sec('Spacing',R('gap','Gap',0,60,s.gap)+R('rad','Round corners',0,80,s.rad)+C('bgc','Background',s.bgc)+TG('border','White frame',s.border))+sec('Words',TX('head','Headline (News board)',s.head,2)+TX('cap','Caption',s.cap,2)+C('capc','Caption colour',s.capc))},
 onImg(){setTimeout(mount,0)},
 draw(){const s=this.s,u=U();g.fillStyle=s.bgc;g.fillRect(0,0,W,H);const gp=s.gap*u,capH=s.cap?u*140:0;
  if(s.lay==='polaroid'){const P=[[.05,.05,-.08],[.5,.03,.06],[.27,.32,-.03],[.04,.6,.07],[.52,.58,-.05]];P.forEach(([fx,fy,r],i)=>{const w=W*.44,h=w*1.18,x=W*fx,y=(H-capH)*fy;blk('c'+i,'Photo '+(i+1),x,y,w,h,()=>{g.save();g.translate(x+w/2,y+h/2);g.rotate(r);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*24;g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);g.shadowBlur=0;fill('c'+i,-w/2+w*.06,-h/2+w*.06,w*.88,w*.88,0,'Photo');g.restore()},{text:false})})}
  else if(s.lay==='news'){const hy=H*.36;[[0,0,.5,hy],[.5,0,.5,hy]].forEach(([fx,fy,fw,fh],i)=>{const x=W*fx+gp/2,w=W*fw-gp;blk('c'+i,'Photo '+(i+1),x,gp,w,fh-gp,()=>fill('c'+i,x,gp,w,fh-gp,s.rad*u),{text:false})});
   if(s.head){const f=fitText(s.head,W-u*120,H*.2,u*80,'Sans',true,1.12);blk('head','Headline',u*40,hy+u*20,W-u*80,f.L.length*f.lh+u*40,()=>{g.fillStyle='#111';rr(u*40,hy+u*20,W-u*80,f.L.length*f.lh+u*40,u*10);g.fill();g.fillStyle='#fff';g.font=fnt(f.fs,'Sans',true);g.textAlign='center';g.textBaseline='top';f.L.forEach((l,i)=>g.fillText(l,W/2,hy+u*40+i*f.lh))})}
   [[.0,.62,.5,.38],[.5,.62,.5,.38]].forEach(([fx,fy,fw,fh],i)=>{const k=i+2,x=W*fx+gp/2,y=H*fy,w=W*fw-gp,h=H*fh-gp-capH;blk('c'+k,'Photo '+(k+1),x,y,w,h,()=>fill('c'+k,x,y,w,h,s.rad*u),{text:false})})}
  else LAYS[s.lay].forEach(([fx,fy,fw,fh],i)=>{const AH=H-capH,x=fx*W+gp,y=fy*AH+gp,w=fw*W-gp*(fx+fw>.999?2:1),h=fh*AH-gp*(fy+fh>.999?2:1);
   blk('c'+i,'Photo '+(i+1),x,y,w,h,()=>{if(s.border){g.fillStyle=s.bordc;rr(x-u*8,y-u*8,w+u*16,h+u*16,s.rad*u+u*8);g.fill()}fill('c'+i,x,y,w,h,s.rad*u)},{text:false})});
  if(s.cap)txt('cap','Caption',s.cap,W/2,H-capH+u*30,W-u*100,u*52,'Sans',s.capc,'center',true)}};
/* ---------------- Product designs ---------------- */
function pmk(id,name,s,ui,draw){TPL[id]={name,fmt:'1080x1350',im:{},v:{},maxImg:1800,s,ui,draw,onImg(){setTimeout(mount,0)}}}
const PB=()=>sec('Product photo',FB('prod','Add product photo')+'<a class="btn" href="/studio.html#sticker" style="text-decoration:none">✂️ Remove its background first</a>');
pmk('p_sale','Sale Poster',{off:'50%',word:'OFF',name:'Glow Serum',old:'₦25,000',price:'₦12,500',cta:'Shop now',bg1:'#ff3d6e',bg2:'#ffb347',shape:'blob'},
 function(){const s=this.s;return sec('Style',PL('shape','Backdrop',{blob:'Blob',circle:'Circle',burst:'Burst'},s.shape)+C('bg1','Colour 1',s.bg1)+C('bg2','Colour 2',s.bg2))+PB()+sec('Words',TX('off','Discount',s.off)+TX('word','Word',s.word)+TX('name','Product name',s.name)+TX('old','Old price',s.old)+TX('price','New price',s.price)+TX('cta','Button',s.cta))},
 function(){const s=this.s,u=U(),gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,s.bg1);gr.addColorStop(1,s.bg2);g.fillStyle=gr;g.fillRect(0,0,W,H);
  blk('off','Discount',u*50,u*50,W*.6,u*300,()=>{g.fillStyle='#fff';g.font=fnt(u*240,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(s.off,u*60,u*40);g.font=fnt(u*90,'Anton');g.fillText(s.word,u*70,u*290)});
  const cx=W*.6,cy=H*.55,r=W*.33;blk('shape','Backdrop',cx-r,cy-r,r*2,r*2,()=>{g.fillStyle='rgba(255,255,255,.28)';g.beginPath();if(s.shape==='circle')g.arc(cx,cy,r,0,7);else if(s.shape==='burst'){for(let i=0;i<32;i++){const a=i/32*Math.PI*2,rr2=i%2?r:r*.82;g.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}}else{for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,rr2=r*(1+.08*Math.sin(a*3)+.05*Math.cos(a*5));g.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}}g.closePath();g.fill()},{text:false});
  blk('prod','Product',cx-r*.9,cy-r*.95,r*1.8,r*1.9,()=>contain('prod',cx-r*.9,cy-r*.95,r*1.8,r*1.9),{text:false});
  txt('name','Product name',s.name,u*60,H*.68,W*.45,u*60,'Sans','#fff','left',true);
  blk('price','Prices',u*60,H*.8,W*.5,u*130,()=>{g.textAlign='left';g.textBaseline='top';g.fillStyle='rgba(255,255,255,.8)';g.font=fnt(u*44,'Sans',true);g.fillText(s.old,u*60,H*.8);const ow=g.measureText(s.old).width;g.fillRect(u*60,H*.8+u*24,ow,u*5);g.fillStyle='#fff';g.font=fnt(u*86,'Anton');g.fillText(s.price,u*60,H*.8+u*52)});
  pill('cta','Button',s.cta,W*.76,H-u*130,'#111','#fff',u*36)});
pmk('p_features','Feature Callouts',{name:'Pro Earbuds',f1:'40h battery',f2:'Noise cancelling',f3:'Waterproof',f4:'Fast charge',bgc:'#eef3ff',acc:'#2563eb',ink:'#0f172a'},
 function(){const s=this.s;return PB()+sec('Words',TX('name','Product name',s.name)+TX('f1','Feature 1',s.f1)+TX('f2','Feature 2',s.f2)+TX('f3','Feature 3',s.f3)+TX('f4','Feature 4',s.f4))+sec('Colours',C('bgc','Background',s.bgc)+C('acc','Accent',s.acc)+C('ink','Text',s.ink))},
 function(){const s=this.s,u=U();g.fillStyle=s.bgc;g.fillRect(0,0,W,H);const rg=g.createRadialGradient(W/2,H*.52,0,W/2,H*.52,W*.5);rg.addColorStop(0,'rgba(255,255,255,.95)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  txt('name','Product name',s.name,W/2,u*70,W-u*120,u*90,'Anton',s.ink,'center');const px=W*.3,py=H*.3,pw=W*.4,ph=H*.44;blk('prod','Product',px,py,pw,ph,()=>contain('prod',px,py,pw,ph),{text:false});
  [[s.f1,u*40,H*.3,px+pw*.1,py+ph*.2],[s.f2,W-u*40,H*.3,px+pw*.9,py+ph*.25],[s.f3,u*40,H*.72,px+pw*.12,py+ph*.8],[s.f4,W-u*40,H*.72,px+pw*.88,py+ph*.78]].forEach(([f,x,y,tx,ty],i)=>{if(!f)return;const right=i%2===1;g.font=fnt(u*36,'Sans',true);const w=g.measureText(f).width+u*50,bx=right?x-w:x;
   blk('f'+i,'Feature '+(i+1),bx,y-u*36,w,u*72,()=>{g.strokeStyle=s.acc;g.lineWidth=u*4;g.beginPath();g.moveTo(right?bx:bx+w,y);g.lineTo(tx,ty);g.stroke();g.fillStyle=s.acc;g.beginPath();g.arc(tx,ty,u*12,0,7);g.fill();g.fillStyle='#fff';rr(bx,y-u*36,w,u*72,u*36);g.fill();g.strokeStyle=s.acc;g.lineWidth=u*3;g.stroke();g.fillStyle=s.ink;g.font=fnt(u*36,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(f,bx+w/2,y)})})});
pmk('p_beforeafter','Before & After',{l1:'BEFORE',l2:'AFTER',split:50,title:'7 days of results',lay:'side',acc:'#ffd23f'},
 function(){const s=this.s;return sec('Layout',PL('lay','Split',{side:'Side by side',stack:'Top and bottom',slider:'Slider'},s.lay))+sec('Photos',FB('b','Add the before photo')+FB('a','Add the after photo'))+sec('Words',TX('title','Title',s.title)+TX('l1','Left label',s.l1)+TX('l2','Right label',s.l2)+R('split','Slider position',10,90,s.split)+C('acc','Accent',s.acc))},
 function(){const s=this.s,u=U();g.fillStyle='#111';g.fillRect(0,0,W,H);const top=s.title?u*150:0;
  if(s.lay==='stack'){blk('b','Before',0,top,W,(H-top)/2-u*4,()=>fill('b',0,top,W,(H-top)/2-u*4,0,'Before'),{text:false});blk('a','After',0,top+(H-top)/2+u*4,W,(H-top)/2-u*4,()=>fill('a',0,top+(H-top)/2+u*4,W,(H-top)/2-u*4,0,'After'),{text:false})}
  else if(s.lay==='slider'){const sx=W*s.split/100;blk('a','After',0,top,W,H-top,()=>fill('a',0,top,W,H-top,0,'After'),{text:false});g.save();g.beginPath();g.rect(0,top,sx,H-top);g.clip();fill('b',0,top,W,H-top,0,'Before');g.restore();
   blk('bar','Slider',sx-u*40,top,u*80,H-top,()=>{g.fillStyle='#fff';g.fillRect(sx-u*4,top,u*8,H-top);g.beginPath();g.arc(sx,top+(H-top)/2,u*44,0,7);g.fill();g.fillStyle='#111';g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('‹›',sx,top+(H-top)/2)},{text:false})}
  else{blk('b','Before',0,top,W/2-u*4,H-top,()=>fill('b',0,top,W/2-u*4,H-top,0,'Before'),{text:false});blk('a','After',W/2+u*4,top,W/2-u*4,H-top,()=>fill('a',W/2+u*4,top,W/2-u*4,H-top,0,'After'),{text:false})}
  if(s.title)txt('title','Title',s.title,W/2,u*40,W-u*80,u*70,'Anton','#fff','center');const ly=s.lay==='stack'?[top+u*30,top+(H-top)/2+u*34]:[H-u*130,H-u*130];
  pill('l1','Left label',s.l1,s.lay==='stack'?W/2:W*.25,ly[0],'#fff','#111',u*36);pill('l2','Right label',s.l2,s.lay==='stack'?W/2:W*.75,ly[1],s.acc,'#111',u*36)});
pmk('p_launch','New Arrival',{big:'NEW',name:'Air Runner X',line:'Lighter. Faster. Yours.',price:'₦89,000',bg1:'#0b0b12',bg2:'#2b1b5a',glow:'#7c5cff'},
 function(){const s=this.s;return PB()+sec('Words',TX('big','Big word behind',s.big)+TX('name','Product name',s.name)+TX('line','Tagline',s.line)+TX('price','Price',s.price))+sec('Colours',C('bg1','Top',s.bg1)+C('bg2','Bottom',s.bg2)+C('glow','Spotlight',s.glow))},
 function(){const s=this.s,u=U(),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,s.bg1);gr.addColorStop(1,s.bg2);g.fillStyle=gr;g.fillRect(0,0,W,H);
  const rg=g.createRadialGradient(W/2,H*.48,0,W/2,H*.48,W*.55);rg.addColorStop(0,s.glow+'aa');rg.addColorStop(1,s.glow+'00');g.fillStyle=rg;g.fillRect(0,0,W,H);
  blk('big','Big word',0,H*.2,W,H*.3,()=>{g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=u*4;g.font=fnt(fitFont(s.big,W-u*40,u*420,'Anton',false,u*80),'Anton');g.textAlign='center';g.textBaseline='middle';g.strokeText(s.big,W/2,H*.35)});
  blk('prod','Product',W*.12,H*.2,W*.76,H*.5,()=>{g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=u*50;g.shadowOffsetY=u*30;contain('prod',W*.12,H*.2,W*.76,H*.5);g.restore()},{text:false});
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(W/2,H*.72,W*.3,u*30,0,0,7);g.fill();
  txt('name','Product name',s.name,W/2,H*.76,W-u*100,u*80,'Anton','#fff','center');txt('line','Tagline',s.line,W/2,H*.85,W-u*100,u*38,'Sans','rgba(255,255,255,.8)','center',true);pill('price','Price',s.price,W/2,H*.91,s.glow,'#fff',u*34)});
pmk('p_benefits','Why Buy It',{title:'3 reasons you need this',name:'Smart Bottle',b1:'Keeps drinks cold for 24 hours',b2:'Tracks how much you drink',b3:'Leak-proof, made to last',price:'₦18,500',cta:'Order today',bgc:'#fff7ed',acc:'#f97316',ink:'#1c1917'},
 function(){const s=this.s;return PB()+sec('Words',TX('title','Title',s.title)+TX('name','Product name',s.name)+TX('b1','Reason 1',s.b1)+TX('b2','Reason 2',s.b2)+TX('b3','Reason 3',s.b3)+TX('price','Price',s.price)+TX('cta','Button',s.cta))+sec('Colours',C('bgc','Background',s.bgc)+C('acc','Accent',s.acc)+C('ink','Text',s.ink))},
 function(){const s=this.s,u=U();g.fillStyle=s.bgc;g.fillRect(0,0,W,H);g.fillStyle=s.acc;g.globalAlpha=.12;g.beginPath();g.arc(W*.78,H*.36,W*.36,0,7);g.fill();g.globalAlpha=1;
  txt('title','Title',s.title,u*60,u*60,W-u*120,u*76,'Anton',s.ink,'left');blk('prod','Product',W*.48,H*.16,W*.5,H*.42,()=>contain('prod',W*.48,H*.16,W*.5,H*.42),{text:false});
  txt('name','Product name',s.name,u*60,H*.3,W*.42,u*54,'Sans',s.acc,'left',true);
  [s.b1,s.b2,s.b3].forEach((b,i)=>{if(!b)return;const y=H*.6+i*u*120;blk('b'+i,'Reason '+(i+1),u*60,y,W-u*120,u*100,()=>{g.fillStyle='#fff';rr(u*60,y,W-u*120,u*100,u*22);g.fill();g.fillStyle=s.acc;g.beginPath();g.arc(u*120,y+u*50,u*30,0,7);g.fill();g.fillStyle='#fff';g.font=fnt(u*34,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('✓',u*120,y+u*52);
   g.fillStyle=s.ink;g.font=fnt(u*36,'Sans',true);g.textAlign='left';g.fillText(b,u*175,y+u*52,W-u*260)})});
  pill('price','Price',s.price,W*.28,H-u*120,s.ink,'#fff',u*38);pill('cta','Button',s.cta,W*.72,H-u*120,s.acc,'#fff',u*38)});

/* ---- more trending product designs ---- */
const STAR=(cx,cy,r,f)=>{g.beginPath();for(let k=0;k<10;k++){const rr2=k%2?r*.45:r,a=-Math.PI/2+k*Math.PI/5;g.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}g.closePath();g.fillStyle=f;g.fill()};
pmk('p_review','Customer Review',{stars:'5',review:'Honestly the best purchase I made this year. Delivery was fast and it works perfectly!',who:'Adaeze O.',where:'Verified buyer · Lagos',name:'Glow Serum',bgc:'#fff7ed',acc:'#f59e0b'},
 function(){const s=this.s;return sec('Review',R('stars','Stars',1,5,+s.stars)+TX('review','What they said',s.review,4)+TX('who','Customer name',s.who)+TX('where','Small line',s.where)+TX('name','Product name',s.name))+PB()+sec('Colours',C('bgc','Background',s.bgc)+C('acc','Stars and accent',s.acc))},
 function(){const s=this.s,u=U();g.fillStyle=s.bgc;g.fillRect(0,0,W,H);
  blk('prod','Product',W*.18,u*60,W*.64,H*.36,()=>contain('prod',W*.18,u*60,W*.64,H*.36),{text:false});
  const cy=H*.42;blk('card','Review card',u*60,cy,W-u*120,H*.5,()=>{g.save();g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=u*40;g.shadowOffsetY=u*12;g.fillStyle='#fff';rr(u*60,cy,W-u*120,H*.5,u*40);g.fill();g.restore()},{text:false});
  blk('stars','Stars',W/2-u*230,cy+u*50,u*460,u*90,()=>{for(let i=0;i<5;i++)STAR(W/2-u*180+i*u*90,cy+u*95,u*38,i<+s.stars?s.acc:'#e5e7eb')});
  txt('review','Review',s.review,W/2,cy+u*170,W-u*240,u*50,'Sans','#1f2937','center',true);
  txt('who','Customer',s.who,W/2,cy+H*.5-u*170,W-u*200,u*44,'Sans','#111','center',true);txt('where','Small line',s.where,W/2,cy+H*.5-u*110,W-u*200,u*32,'Sans','#6b7280','center',false);
  pill('name','Product name',s.name,W/2,H-u*110,s.acc,'#111',u*34)});
pmk('p_pricedrop','Price Drop',{big:'PRICE DROP',name:'Wireless Headphones',old:'₦85,000',price:'₦59,000',pct:'-30%',note:'This weekend only',bg1:'#0f172a',bg2:'#1e3a8a',acc:'#22c55e'},
 function(){const s=this.s;return PB()+sec('Words',TX('big','Header',s.big)+TX('name','Product name',s.name)+TX('old','Old price',s.old)+TX('price','New price',s.price)+TX('pct','Badge',s.pct)+TX('note','Small line',s.note))+sec('Colours',C('bg1','Colour 1',s.bg1)+C('bg2','Colour 2',s.bg2)+C('acc','Accent',s.acc))},
 function(){const s=this.s,u=U(),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,s.bg1);gr.addColorStop(1,s.bg2);g.fillStyle=gr;g.fillRect(0,0,W,H);
  blk('big','Header',u*60,u*60,W-u*120,u*150,()=>{g.fillStyle=s.acc;g.font=fnt(fitFont(s.big,W-u*120,u*150,'Anton',false,u*40),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.big,W/2,u*60)});
  blk('prod','Product',W*.12,u*230,W*.76,H*.44,()=>contain('prod',W*.12,u*230,W*.76,H*.44),{text:false});
  blk('pct','Badge',W-u*300,u*230,u*230,u*230,()=>{g.fillStyle='#ef4444';g.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r2=i%2?u*100:u*115;g.lineTo(W-u*185+Math.cos(a)*r2,u*345+Math.sin(a)*r2)}g.fill();g.fillStyle='#fff';g.font=fnt(u*62,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.pct,W-u*185,u*350)});
  txt('name','Product name',s.name,W/2,H*.66,W-u*160,u*58,'Sans','#fff','center',true);
  blk('price','Prices',u*60,H*.76,W-u*120,u*170,()=>{g.textAlign='center';g.textBaseline='top';g.fillStyle='rgba(255,255,255,.6)';g.font=fnt(u*50,'Sans',true);g.fillText(s.old,W/2,H*.76);const ow=g.measureText(s.old).width;g.fillStyle='#ef4444';g.fillRect(W/2-ow/2-u*8,H*.76+u*26,ow+u*16,u*7);g.fillStyle=s.acc;g.font=fnt(u*110,'Anton');g.fillText(s.price,W/2,H*.76+u*62)});
  pill('note','Small line',s.note,W/2,H-u*120,'rgba(255,255,255,.14)','#fff',u*32)});
pmk('p_vs','Ours vs Others',{title:'Why choose us?',us:'Us',them:'Others',rows:'Free delivery | yes | no\n1-year warranty | yes | no\nPay on delivery | yes | no\n24/7 support | yes | yes',bgc:'#f8fafc',acc:'#2563eb'},
 function(){const s=this.s;return sec('Comparison',TX('title','Title',s.title)+TX('us','Your name',s.us)+TX('them','Others',s.them)+TX('rows','Rows (Feature | yes/no | yes/no)',s.rows,6))+PB()+sec('Colours',C('bgc','Background',s.bgc)+C('acc','Accent',s.acc))},
 function(){const s=this.s,u=U();g.fillStyle=s.bgc;g.fillRect(0,0,W,H);
  txt('title','Title',s.title,W/2,u*70,W-u*120,u*80,'Sans','#0f172a','center',true);
  blk('prod','Product',W*.3,u*200,W*.4,H*.2,()=>contain('prod',W*.3,u*200,W*.4,H*.2),{text:false});
  const R0=lines(s.rows).map(l=>l.split('|').map(x=>x.trim())),top=H*.38,rh=Math.min(u*130,(H*.56)/Math.max(1,R0.length+1)),c1=W*.62,c2=W*.84;
  blk('table','Table',u*50,top,W-u*100,rh*(R0.length+1),()=>{g.fillStyle='#fff';rr(u*50,top,W-u*100,rh*(R0.length+1),u*30);g.fill();g.fillStyle=s.acc;rr(c1-u*80,top,u*160,rh*(R0.length+1),u*24);g.fill();
   g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s.us,c1,top+rh/2);g.fillStyle='#64748b';g.fillText(s.them,c2,top+rh/2);
   R0.forEach((r,i)=>{const y=top+rh*(i+1.5);g.fillStyle='#0f172a';g.textAlign='left';g.font=fnt(u*38,'Sans',true);g.fillText(r[0]||'',u*90,y,c1-u*190);
    [[r[1],c1,true],[r[2],c2,false]].forEach(([v,x,us])=>{const ok=/^(y|yes|✓|true|1)/i.test(v||'');g.font=fnt(u*54,'Sans',true);g.textAlign='center';g.fillStyle=us?'#fff':ok?'#16a34a':'#ef4444';g.fillText(ok?'✓':'✕',x,y)});
    if(i<R0.length-1){g.fillStyle='rgba(15,23,42,.06)';g.fillRect(u*80,top+rh*(i+2),W-u*160,u*2)}})})});
pmk('p_flash','Flash Sale',{big:'FLASH SALE',hh:'05',mm:'42',ss:'18',ends:'Ends tonight at midnight',name:'Smart Watch S3',price:'₦34,999',cta:'Order now',bg1:'#ff0f7b',bg2:'#f89b29'},
 function(){const s=this.s;return PB()+sec('Timer',TX('hh','Hours',s.hh)+TX('mm','Minutes',s.mm)+TX('ss','Seconds',s.ss)+TX('ends','Line under the timer',s.ends))+sec('Words',TX('big','Header',s.big)+TX('name','Product name',s.name)+TX('price','Price',s.price)+TX('cta','Button',s.cta))+sec('Colours',C('bg1','Colour 1',s.bg1)+C('bg2','Colour 2',s.bg2))},
 function(){const s=this.s,u=U(),gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,s.bg1);gr.addColorStop(1,s.bg2);g.fillStyle=gr;g.fillRect(0,0,W,H);
  blk('big','Header',u*50,u*50,W-u*100,u*170,()=>{g.save();g.translate(W/2,u*135);g.rotate(-.04);g.fillStyle='#fff';g.font=fnt(fitFont('⚡ '+s.big+' ⚡',W-u*100,u*160,'Anton',false,u*40),'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('⚡ '+s.big+' ⚡',0,0);g.restore()});
  blk('timer','Timer',u*90,u*250,W-u*180,u*210,()=>{const L=[[s.hh,'HRS'],[s.mm,'MIN'],[s.ss,'SEC']],bw=(W-u*180-u*60)/3;L.forEach(([v,l],i)=>{const x=u*90+i*(bw+u*30);g.fillStyle='#111';rr(x,u*250,bw,u*190,u*28);g.fill();g.fillStyle='#fff';g.font=fnt(u*110,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(v,x+bw/2,u*330);g.fillStyle='rgba(255,255,255,.6)';g.font=fnt(u*28,'Sans',true);g.fillText(l,x+bw/2,u*410)})});
  txt('ends','Line under timer',s.ends,W/2,u*470,W-u*160,u*36,'Sans','#fff','center',true);
  blk('prod','Product',W*.15,u*540,W*.7,H*.4,()=>contain('prod',W*.15,u*540,W*.7,H*.4),{text:false});
  txt('name','Product name',s.name,W/2,H*.83,W-u*160,u*52,'Sans','#fff','center',true);
  blk('price','Price',u*60,H*.88,W*.5,u*110,()=>{g.fillStyle='#fff';g.font=fnt(u*84,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(s.price,u*70,H*.885)});
  pill('cta','Button',s.cta,W*.76,H*.895,'#111','#fff',u*36)});
})();
