/* Umacut Studio: premium meme formats. Every part is a movable, editable block. */
(function(){
const U=()=>W/1080;
function ph(k,label,x,y,w,h,r,dark){const im=T.im[k]||(T.v&&T.v[k]);g.save();if(r){rr(x,y,w,h,r);g.clip()}
  if(im){cover(im,x,y,w,h)}else{g.fillStyle=dark?'#2a2f3a':'#e9edf3';g.fillRect(x,y,w,h);if(!EXP){g.fillStyle=dark?'rgba(255,255,255,.55)':'rgba(15,23,42,.45)';g.font=fnt(Math.max(18,Math.min(w,h)*.07),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('Add photo',x+w/2,y+h/2+Math.min(w,h)*.12)}}
  g.restore()}
function outlined(t,x,y,fs,font,fill,stroke,align){g.font=fnt(fs,font);g.textAlign=align||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=fs*.16;g.strokeStyle=stroke||'#000';g.strokeText(t,x,y);g.fillStyle=fill||'#fff';g.fillText(t,x,y)}
function wrapC(t,x,y,maxW,fs,font,col,bold,lh){g.font=fnt(fs,font,bold);const L=wrap(t,maxW);g.fillStyle=col;g.textAlign='center';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,x,y+i*fs*(lh||1.18)));return L.length*fs*(lh||1.18)}

/* 1. Expectation vs Reality */
TPL.m_expect={name:'Expectation vs Reality',fmt:'1080x1350',im:{},maxImg:1600,s:{l1:'EXPECTATION',l2:'REALITY',cap:'Ordering online be like',c1:'#22c55e',c2:'#ef4444'},
 ui(){const s=this.s;return sec('Photos',FB('a','Add the expectation photo')+FB('b','Add the reality photo'))+sec('Words',TX('cap','Top line',s.cap)+TX('l1','Top label',s.l1)+TX('l2','Bottom label',s.l2))+sec('Colours',C('c1','Top label colour',s.c1)+C('c2','Bottom label colour',s.c2))},
 draw(){const s=this.s,u=U(),top=s.cap?u*130:0,h=(H-top)/2;g.fillStyle='#fff';g.fillRect(0,0,W,H);
  if(s.cap)blk('cap','Top line',u*30,u*20,W-u*60,u*100,()=>{g.fillStyle='#111';g.font=fnt(fitFont(s.cap,W-u*80,u*64,'Sans',true,u*28),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.cap,W/2,u*68)});
  blk('a','Top photo',0,top,W,h-u*3,()=>ph('a','Add photo',0,top,W,h-u*3),{text:false});blk('b','Bottom photo',0,top+h+u*3,W,h-u*3,()=>ph('b','Add photo',0,top+h+u*3,W,h-u*3),{text:false});
  [[s.l1,s.c1,top,'l1'],[s.l2,s.c2,top+h+u*3,'l2']].forEach(([t,c,y,k])=>{g.font=fnt(u*44,'Anton');const w=g.measureText(t).width+u*50;blk(k,'Label',u*30,y+u*30,w,u*80,()=>{g.fillStyle=c;rr(u*30,y+u*30,w,u*80,u*16);g.fill();g.fillStyle='#fff';g.font=fnt(u*44,'Anton');g.textAlign='left';g.textBaseline='middle';g.fillText(t,u*55,y+u*72)})})}};

/* 2. Nobody: / Me: */
TPL.m_nobody={name:'Nobody: / Me:',fmt:'1080x1350',im:{},maxImg:1600,s:{name:'Umacut',handle:'@umacut',l1:'Nobody:',l2:'Absolutely no one:',l3:'Me at 3am:',dark:false},
 ui(){const s=this.s;return sec('Words',TX('l1','Line 1',s.l1)+TX('l2','Line 2 (optional)',s.l2)+TX('l3','Last line',s.l3))+sec('Photo',FB('p','Add your photo or video'))+sec('Account',TX('name','Name',s.name)+TX('handle','Handle',s.handle)+FB('av','Add profile picture')+TG('dark','Dark mode',s.dark))},
 draw(){const s=this.s,u=U(),bg=s.dark?'#0f1115':'#ffffff',tx=s.dark?'#f3f4f6':'#0f1419',sub=s.dark?'#8b98a5':'#536471';g.fillStyle=bg;g.fillRect(0,0,W,H);
  blk('acc','Account',u*60,u*60,W-u*120,u*120,()=>{ph('av','',u*60,u*60,u*110,u*110,u*55,s.dark);g.fillStyle=tx;g.font=fnt(u*44,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText(s.name,u*195,u*70);g.fillStyle=sub;g.font=fnt(u*38,'Sans');g.fillText(s.handle,u*195,u*124)});
  const L=[s.l1,s.l2,s.l3].filter(x=>x&&x.trim());let y=u*230;blk('txt','Words',u*60,y,W-u*120,L.length*u*70,()=>{g.fillStyle=tx;g.font=fnt(u*52,'Sans');g.textAlign='left';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,u*60,y+i*u*72))});
  y+=L.length*u*72+u*30;blk('p','Photo',u*60,y,W-u*120,H-y-u*70,()=>ph('p','Add photo',u*60,y,W-u*120,H-y-u*70,u*36,s.dark),{text:false})}};

/* 3. POV */
TPL.m_pov={name:'POV Meme',fmt:'1080x1920',im:{},maxImg:1800,s:{cap:'POV: you said "I\'ll just check my phone for 5 minutes"',size:64,pos:'top'},
 ui(){const s=this.s;return sec('Photo or video',FB('p','Add your photo or video'))+sec('Caption',TX('cap','Caption',s.cap,3)+R('size','Text size',36,110,s.size)+PL('pos','Place',{top:'Top',middle:'Middle',bottom:'Bottom'},s.pos))},
 draw(){const s=this.s,u=U();blk('p','Photo',0,0,W,H,()=>ph('p','Add photo',0,0,W,H,0,true),{text:false});
  const fs=u*s.size;g.font=fnt(fs,'Anton');const L=wrap(s.cap,W-u*120),bh=L.length*fs*1.15,y=s.pos==='top'?u*200:s.pos==='middle'?H/2-bh/2:H-bh-u*260;
  blk('cap','Caption',u*50,y-u*20,W-u*100,bh+u*40,()=>{L.forEach((l,i)=>outlined(l,W/2,y+fs*.58+i*fs*1.15,fs,'Anton'))})}};

/* 4. Bell curve */
TPL.m_bell={name:'Bell Curve Meme',fmt:'1080x1350',im:{},maxImg:900,s:{t1:'Just eat rice',t2:'Carbs at night? Macros? Intermittent fasting?',t3:'Just eat rice',title:'',col:'#2563eb'},
 ui(){const s=this.s;return sec('Three takes',TX('t1','Left (simple)',s.t1,2)+TX('t2','Middle (overthinking)',s.t2,2)+TX('t3','Right (genius)',s.t3,2))+sec('Faces',FB('f1','Add left face')+FB('f2','Add middle face')+FB('f3','Add right face'))+sec('Look',TX('title','Title (optional)',s.title)+C('col','Curve colour',s.col))},
 draw(){const s=this.s,u=U();g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  if(s.title)blk('title','Title',u*40,u*30,W-u*80,u*90,()=>{g.fillStyle='#111';g.font=fnt(fitFont(s.title,W-u*80,u*60,'Sans',true,u*28),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.title,W/2,u*75)});
  const base=H*.86,top=H*.34,cx=W/2,sd=W*.17;
  blk('curve','Curve',u*40,top,W-u*80,base-top+u*60,()=>{g.beginPath();for(let x=u*40;x<=W-u*40;x+=4){const z=(x-cx)/sd,y=base-(base-top)*Math.exp(-z*z/2);x===u*40?g.moveTo(x,y):g.lineTo(x,y)}g.lineTo(W-u*40,base);g.lineTo(u*40,base);g.closePath();g.fillStyle=s.col+'22';g.fill();g.strokeStyle=s.col;g.lineWidth=u*7;g.stroke();
   g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=u*2;[-2,-1,0,1,2].forEach(k=>{const x=cx+k*sd;g.beginPath();g.moveTo(x,base);g.lineTo(x,base-(base-top)*Math.exp(-k*k/2));g.stroke()});
   g.fillStyle='#64748b';g.font=fnt(u*30,'Sans',true);g.textAlign='center';g.textBaseline='top';[['0.1%',-2.6],['14%',-1.5],['34%',-.5],['34%',.5],['14%',1.5],['0.1%',2.6]].forEach(([t,k])=>g.fillText(t,cx+k*sd,base+u*14))});
  const P=[[W*.15,base-u*250,'t1','f1'],[W*.5,top-u*40,'t2','f2'],[W*.85,base-u*250,'t3','f3']];
  P.forEach(([x,y,tk,fk],i)=>{const r=u*80;blk(fk,'Face',x-r,y-r*2,r*2,r*2,()=>ph(fk,'',x-r,y-r*2,r*2,r*2,r),{text:false});
   const ty=i===1?y-r*2-u*150:y+u*10;blk(tk,'Text',x-u*170,ty,u*340,u*140,()=>{wrapC(s[tk],x,ty,u*330,u*(i===1?36:40),'Sans','#111',true)})})}};

/* 5. Starter pack */
TPL.m_starter={name:'Starter Pack',fmt:'1080x1350',im:{},maxImg:900,s:{title:'The Lagos traffic starter pack',labels:'Agbero\nDanfo\nHawker\nTraffic light\nSun\nPatience'},
 ui(){const s=this.s;return sec('Title',TX('title','Title',s.title))+sec('Six things',TX('labels','Labels (one per line)',s.labels,6)+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+[1,2,3,4,5,6].map(i=>FB('i'+i,'Add photo '+i)).join('')+'</div>')},
 draw(){const s=this.s,u=U();g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  blk('title','Title',u*30,u*30,W-u*60,u*130,()=>{g.fillStyle='#111';g.font=fnt(fitFont(s.title,W-u*80,u*72,'Sans',true,u*30),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.title,W/2,u*95)});
  const L=lines(s.labels),cw=(W-u*80)/3,chh=(H-u*200-u*40)/2;
  for(let i=0;i<6;i++){const x=u*30+(i%3)*(cw+u*10),y=u*180+Math.floor(i/3)*(chh+u*20);
   blk('i'+(i+1),'Photo '+(i+1),x,y,cw,chh-u*70,()=>ph('i'+(i+1),'Add photo',x,y,cw,chh-u*70,u*18),{text:false});
   if(L[i])blk('lb'+i,'Label',x,y+chh-u*64,cw,u*60,()=>{g.fillStyle='#111';g.font=fnt(fitFont(L[i],cw-u*10,u*40,'Sans',true,u*20),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(L[i],x+cw/2,y+chh-u*34)})}}};

/* 6. Which one are you? */
TPL.m_pick={name:'Which One Are You?',fmt:'1080x1350',im:{},maxImg:900,s:{title:'Which one are you at a party?',labels:'The DJ\nThe dancer\nThe food guard\nThe photographer',cta:'Comment your number 👇',bg:'#111827',acc:'#facc15'},
 ui(){const s=this.s;return sec('Words',TX('title','Question',s.title,2)+TX('labels','Four options (one per line)',s.labels,4)+TX('cta','Bottom line',s.cta))+sec('Photos','<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+[1,2,3,4].map(i=>FB('o'+i,'Add photo '+i)).join('')+'</div>')+sec('Colours',C('bg','Background',s.bg)+C('acc','Accent',s.acc))},
 draw(){const s=this.s,u=U();g.fillStyle=s.bg;g.fillRect(0,0,W,H);
  blk('title','Question',u*50,u*40,W-u*100,u*170,()=>wrapC(s.title,W/2,u*50,W-u*100,u*62,'Sans','#ffffff',true,1.12));
  const L=lines(s.labels),cw=(W-u*90)/2,ch=(H-u*230-u*150)/2;
  for(let i=0;i<4;i++){const x=u*30+(i%2)*(cw+u*30),y=u*230+Math.floor(i/2)*(ch+u*30);
   blk('o'+(i+1),'Option '+(i+1),x,y,cw,ch,()=>{ph('o'+(i+1),'Add photo',x,y,cw,ch,u*28,true);g.fillStyle=s.acc;g.beginPath();g.arc(x+u*60,y+u*60,u*42,0,7);g.fill();g.fillStyle='#111';g.font=fnt(u*50,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),x+u*60,y+u*63);
    if(L[i]){const sh=g.createLinearGradient(0,y+ch*.6,0,y+ch);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.8)');g.save();rr(x,y,cw,ch,u*28);g.clip();g.fillStyle=sh;g.fillRect(x,y+ch*.6,cw,ch*.4);g.restore();g.fillStyle='#fff';g.font=fnt(fitFont(L[i],cw-u*40,u*44,'Sans',true,u*22),'Sans',true);g.fillText(L[i],x+cw/2,y+ch-u*50)}},{text:false})}
  blk('cta','Bottom line',u*50,H-u*120,W-u*100,u*90,()=>{g.fillStyle=s.acc;g.font=fnt(fitFont(s.cta,W-u*100,u*52,'Sans',true,u*24),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.cta,W/2,H-u*75)})}};
})();
