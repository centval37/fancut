/* Umacut Studio: more templates (ranking chart, map callouts, then-vs-later, product cards).
   Loaded after studio.js, so it can use everything defined there. */

/* ================= 7. RANKING CHART ================= */
function niceStep(max){const p=Math.pow(10,Math.floor(Math.log10(max))),m=max/p;return (m<=1.2?.2:m<=2.5?.5:m<=5?1:2)*p}
const numTxt=v=>String(Number(v.toFixed(6)));
/* chart type picker shows a real sample of each chart, each with its own example data */
const CHN={bar:'Bars',column:'Columns',line:'Line',area:'Area',pie:'Pie',donut:'Donut',rings:'Rings',lollipop:'Lollipop',bubble:'Bubbles'};
const CHS={bar:['Most followed creators (M)','Creator A | 640\nCreator B | 505\nCreator C | 225\nCreator D | 120\nCreator E | 50',' M',false],
 column:['Monthly sales (k)','Jan | 12\nFeb | 18\nMar | 15\nApr | 24\nMay | 30',' k',false],
 line:['Bitcoin price ($k)','2019 | 7\n2020 | 29\n2021 | 46\n2022 | 16\n2023 | 42\n2024 | 93','k',false],
 area:['App users (M)','Q1 | 2\nQ2 | 3.5\nQ3 | 5.1\nQ4 | 8',' M',false],
 pie:['Phone market share','Apple | 28\nSamsung | 25\nXiaomi | 13\nOppo | 9\nOther | 25','%',true],
 donut:['Time spent online','Social | 38\nVideo | 27\nGames | 15\nMusic | 12\nOther | 8','%',true],
 rings:['Goals completed','Fitness | 80\nReading | 55\nSavings | 35','%',true],
 lollipop:["Africa's biggest economies ($bn)",'Nigeria | 477\nEgypt | 395\nS. Africa | 377\nAlgeria | 239\nEthiopia | 156','',false],
 bubble:['Population (M)','Nigeria | 223\nEthiopia | 126\nEgypt | 112\nDR Congo | 102\nTanzania | 67',' M',true]};
const CTH={};
function fillChartThumbs(){if(!T||T!==TPL.rank)return;const imgs=document.querySelectorAll('img[data-ct]');if(!imgs.length)return;
  if(Object.keys(CTH).length<9){const keep=JSON.stringify(T.s),sel=typeof SEL!=='undefined'?SEL:null;try{if(typeof SEL!=='undefined')SEL=null}catch(e){}
    const tc=document.createElement('canvas');tc.width=200;tc.height=Math.round(200*H/W);const tx=tc.getContext('2d');
    for(const k of Object.keys(CHN)){if(CTH[k])continue;const d=CHS[k];Object.assign(T.s,{type:k,title:d[0],rows:d[1],unit:d[2],multi:d[3],shown:1,sort:k==='bar'||k==='lollipop'});
      try{BL=[];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.save();T.draw();g.restore()}catch(e){}tx.clearRect(0,0,tc.width,tc.height);tx.drawImage(cv,0,0,tc.width,tc.height);CTH[k]=tc.toDataURL('image/jpeg',.8)}
    Object.assign(T.s,JSON.parse(keep));try{if(typeof SEL!=='undefined')SEL=sel}catch(e){}render()}
  imgs.forEach(im=>{const k=im.dataset.ct;if(CTH[k]&&!im.src)im.src=CTH[k]})}
TPL.rank={name:'Charts',fmt:'1080x1350',im:{},openN:2,
s:{title:'Top 10 African Countries by Foreign Resident Population (in Millions)',rows:'Egypt 🇪🇬 | 10.5\nSouth Africa 🇿🇦 | 3\nCôte d\'Ivoire 🇨🇮 | 2.56\nUganda 🇺🇬 | 1.84\nSudan 🇸🇩 | 1.38\nNigeria 🇳🇬 | 1.31\nKenya 🇰🇪 | 1.16\nEthiopia 🇪🇹 | 1.1\nDR Congo 🇨🇩 | 0.95\nSouth Sudan 🇸🇸 | 0.88',unit:' M',theme:'light',bar:'#5b8cff',xlab:'Foreign Residents (Millions)',ylab:'Country',sort:true,shown:null,type:'bar',multi:false},
ui(){const s=this.s;setTimeout(fillChartThumbs,0);return sec('Chart type','<div class="pills chg" data-k="type">'+Object.keys(CHN).map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+(k===s.type)+'"><img alt="" data-ct="'+k+'"'+(CTH[k]?' src="'+CTH[k]+'"':'')+'><span>'+CHN[k]+'</span></button>').join('')+'</div>')
 +sec('Your chart',TX('title','Title',s.title,2)+'<div class="ctl"><span>Rows</span>'+LE('rows',{cols:[{ph:'Name',w:3},{ph:'🏳️',w:1,max:12},{ph:'Number',w:2,m:'decimal'}],blank:['','',''],add:'+ Add a row',start:()=>lines(s.rows).map(l=>{const i=l.lastIndexOf('|'),a=splitFlag(i<0?l:l.slice(0,i));return [a[0],a[1],i<0?'':l.slice(i+1).trim()]}),fmt:r=>(r[0].trim()||r[1])?(r[0].trim()+(r[1]?' '+r[1].trim():'')+' | '+r[2].trim()):''})+'</div>'+hint('Flag: paste a flag emoji in the middle box (optional). The biggest number goes on top automatically.')+TG('sort','Sort biggest to smallest',s.sort))
 +sec('Labels',TX('unit','After each number (for example M, %, k)',s.unit)+TX('xlab','Bottom label',s.xlab)+TX('ylab','Side label',s.ylab))
 +sec('Look',PL('theme','Style',{dark:'Dark',light:'Light',blue:'Blue',paper:'Paper'},s.theme)+C('bar','Main colour',s.bar)+TG('multi','Many colours',s.multi))
 +sec('Animation',hint('Bars grow one by one and the numbers count up.')+'<div class="row2">'+AB('play','▶ Play')+AB('video','Save video','pri')+'</div>')},
parse(){const out=[];this.s.rows.split('\n').forEach(l=>{const i=l.lastIndexOf('|');if(i<0)return;const label=l.slice(0,i).trim(),raw=l.slice(i+1).trim(),v=parseFloat(raw.replace(/,/g,''));if(!label||isNaN(v))return;out.push({label:label,v:v,dec:(raw.split('.')[1]||'').replace(/\D.*/,'').length})});
 if(this.s.sort)out.sort((a,b)=>b.v-a.v);return out.slice(0,20)},
anim(t){this.s.shown=clamp(t/2.6,0,1)},
end(){this.s.shown=null},
async act(a){if(this.busy)return;const total=3.6;
 if(a==='play'){this.busy=true;await runAnim(total,t=>{this.anim(t);render()});this.busy=false;this.end();draw()}
 else if(a==='video'){const b=await recordVideo(total,t=>this.anim(t));if(b)showVideo(b)}},
draw(){const s=this.s,u=W/1080,rows=this.parse(),n=rows.length,dk=s.theme==='dark';
 const P={dark:{bg:'#1b1c20',card:'#25272e',tx:'#f1f1f3',sub:'#a9acb5',gr:'rgba(255,255,255,.10)'},light:{bg:'#e9ecf1',card:'#ffffff',tx:'#16181d',sub:'#5b6070',gr:'rgba(0,0,0,.10)'},blue:{bg:'#0b1f4d',card:'#102a66',tx:'#ffffff',sub:'#a8bdf0',gr:'rgba(255,255,255,.12)'},paper:{bg:'#efe8dc',card:'#fbf7f0',tx:'#2a241c',sub:'#7a6d5c',gr:'rgba(60,40,10,.12)'}}[s.theme]||{bg:'#1b1c20',card:'#25272e',tx:'#f1f1f3',sub:'#a9acb5',gr:'rgba(255,255,255,.10)'};
 g.fillStyle=P.bg;g.fillRect(0,0,W,H);
 const cx0=u*40,cy0=u*40,cw=W-u*80,ch=H-u*80;g.fillStyle=P.card;rr(cx0,cy0,cw,ch,u*44);g.fill();
 g.fillStyle=P.tx;g.font=fnt(u*50,'Sans',true);g.textAlign='left';g.textBaseline='top';
 const tl=wrap(s.title,cw-u*104);blk('title','Title',cx0+u*52,cy0+u*54,cw-u*104,tl.length*u*62,()=>tl.forEach((l,i)=>g.fillText(l,cx0+u*52,cy0+u*54+i*u*62)));
 const top=cy0+u*54+tl.length*u*62+u*40,bot=cy0+ch-u*140;
 if(!n){g.fillStyle=P.sub;g.font=fnt(u*36,'Sans');g.textAlign='center';g.fillText('Add rows below, like  Egypt | 10.5',W/2,H/2);return}
 if(s.type&&s.type!=='bar'){blk('chart','Chart',cx0+u*20,top-u*20,cw-u*40,bot-top+u*140,()=>chartAlt(s,rows,P,cx0+u*52,top,cw-u*104,bot-top+u*60));return}
 blk('chart','Chart',cx0+u*20,top-u*20,cw-u*40,bot-top+u*140,()=>{g.font=fnt(u*34,'Sans');let lw=0;rows.forEach(r=>{lw=Math.max(lw,g.measureText(r.label).width)});
 const x0=cx0+u*52+(s.ylab.trim()?u*62:0)+lw+u*26,x1=cx0+cw-u*160,mx=Math.max.apply(null,rows.map(r=>r.v)),mxv=mx>0?mx:1,st=niceStep(mxv),top2=Math.ceil(mxv/st-1e-9)*st,sc=(x1-x0)/top2;
 g.font=fnt(u*25,'Sans');g.textBaseline='middle';
 for(let t=0;t<=top2+st*.001;t+=st){const x=x0+t*sc;g.strokeStyle=P.gr;g.lineWidth=u*3;g.beginPath();g.moveTo(x,top-u*10);g.lineTo(x,bot);g.stroke();g.fillStyle=P.sub;g.textAlign='center';g.fillText(numTxt(t)+s.unit.replace(/\s+$/,''),x,bot+u*40)}
 const p=s.shown==null?1:s.shown,rh=(bot-top)/n,ease=k=>1-Math.pow(1-k,3);
 rows.forEach((r,i)=>{const cy=top+rh*(i+.5),bh=Math.min(rh*.74,u*74),e=ease(clamp(p*1.5-i*.07,0,1)),bw=Math.max(0,r.v*sc*e);
  g.fillStyle=P.sub;g.font=fnt(u*34,'Sans');g.textAlign='right';g.fillText(r.label,x0-u*20,cy);
  if(bw>0){g.fillStyle=s.multi?CPAL[i%CPAL.length]:s.bar;rr(x0,cy-bh/2,Math.max(bw,u*6),bh,u*12);g.fill()}
  if(e>.02){g.fillStyle=P.tx;g.globalAlpha=.85;g.font=fnt(u*34,'Sans');g.textAlign='left';g.fillText((r.v*e).toFixed(r.dec)+s.unit,x0+bw+u*16,cy);g.globalAlpha=1}});
 g.fillStyle=P.sub;g.font=fnt(u*38,'Sans',true);g.textAlign='center';g.textBaseline='middle';
 if(s.xlab.trim())g.fillText(s.xlab,(x0+x1)/2,bot+u*100);
 if(s.ylab.trim()){g.save();g.translate(cx0+u*52+u*24,(top+bot)/2);g.rotate(-Math.PI/2);g.fillText(s.ylab,0,0);g.restore()}})}
};

const CPAL=['#5b8cff','#34d399','#fbbf24','#f472b6','#a78bfa','#f97316','#22d3ee','#ef4444','#84cc16','#e879f9','#14b8a6','#facc15'];
function chartAlt(s,rows,P,x,y,w,h){const u=W/1080,n=rows.length,p=s.shown==null?1:s.shown,ease=k=>1-Math.pow(1-k,3),col=i=>s.multi||['pie','donut','rings','bubble'].includes(s.type)?CPAL[i%CPAL.length]:s.bar,
  mx=Math.max(...rows.map(r=>r.v),1e-9),tot=rows.reduce((a,r)=>a+Math.max(0,r.v),0)||1,val=(r,e)=>(r.v*e).toFixed(r.dec)+s.unit,t=s.type;
 g.textBaseline='middle';
 if(t==='column'||t==='line'||t==='area'||t==='lollipop'){const lb=u*90,ch=h-lb-u*30,st=niceStep(mx),top=Math.ceil(mx/st-1e-9)*st,sc=ch/top,cw=w/n,y0=y+u*30+ch;
  g.font=fnt(u*24,'Sans');for(let v=0;v<=top+st*.001;v+=st){const yy=y0-v*sc;g.strokeStyle=P.gr;g.lineWidth=u*2;g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke()}
  const pts=rows.map((r,i)=>{const e=ease(clamp(p*1.5-i*.06,0,1));return [x+cw*(i+.5),y0-r.v*sc*e,e]});
  if(t==='area'||t==='line'){const e=ease(clamp(p*1.2,0,1)),k=Math.max(1,Math.ceil(n*e));g.save();g.beginPath();g.rect(x,y,x+w*e,h+u*40);g.clip();
   if(t==='area'){const gr=g.createLinearGradient(0,y,0,y0);gr.addColorStop(0,s.bar+'cc');gr.addColorStop(1,s.bar+'08');g.fillStyle=gr;g.beginPath();g.moveTo(pts[0][0],y0);pts.forEach(q=>g.lineTo(q[0],y0-(y0-q[1])/Math.max(q[2],.0001)));g.lineTo(pts[n-1][0],y0);g.closePath();g.fill()}
   g.strokeStyle=s.bar;g.lineWidth=u*9;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach((q,i)=>{const yy=y0-(y0-q[1])/Math.max(q[2],.0001);i?g.lineTo(q[0],yy):g.moveTo(q[0],yy)});g.stroke();
   pts.forEach((q,i)=>{const yy=y0-(y0-q[1])/Math.max(q[2],.0001);g.fillStyle=P.card;g.beginPath();g.arc(q[0],yy,u*13,0,7);g.fill();g.lineWidth=u*6;g.strokeStyle=s.bar;g.stroke();g.fillStyle=P.tx;g.font=fnt(u*28,'Sans',true);g.textAlign='center';g.fillText(val(rows[i],1),q[0],yy-u*42)});g.restore()}
  else pts.forEach((q,i)=>{const bw=Math.min(cw*.62,u*110);g.fillStyle=col(i);
   if(t==='column'){if(y0-q[1]>0){rr(q[0]-bw/2,q[1],bw,y0-q[1],u*14);g.fill()}}
   else{g.strokeStyle=col(i);g.lineWidth=u*8;g.beginPath();g.moveTo(q[0],y0);g.lineTo(q[0],q[1]);g.stroke();g.beginPath();g.arc(q[0],q[1],u*26,0,7);g.fill()}
   if(q[2]>.02){g.fillStyle=P.tx;g.font=fnt(u*28,'Sans',true);g.textAlign='center';g.fillText(val(rows[i],q[2]),q[0],q[1]-u*(t==='lollipop'?58:30))}});
  g.fillStyle=P.sub;g.font=fnt(Math.min(u*28,cw*.2),'Sans');g.textAlign='center';rows.forEach((r,i)=>{const L=wrap(r.label,cw*.95).slice(0,2);L.forEach((l,j)=>g.fillText(l,x+cw*(i+.5),y0+u*34+j*u*32))});return}
 if(t==='pie'||t==='donut'){const R=Math.min(w*.42,h*.36),cx=x+w/2,cy=y+R+u*20;let a=-Math.PI/2;const e=ease(clamp(p*1.3,0,1));
  rows.forEach((r,i)=>{const sw=Math.max(0,r.v)/tot*Math.PI*2*e;g.fillStyle=col(i);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a,a+sw);g.closePath();g.fill();g.strokeStyle=P.card;g.lineWidth=u*6;g.stroke();
   if(sw>.25&&e>.9){const m=a+sw/2,rr2=t==='donut'?R*.78:R*.64;g.fillStyle='#fff';g.font=fnt(u*30,'Sans',true);g.textAlign='center';g.fillText(Math.round(r.v/tot*100)+'%',cx+Math.cos(m)*rr2,cy+Math.sin(m)*rr2)}a+=sw});
  if(t==='donut'){g.fillStyle=P.card;g.beginPath();g.arc(cx,cy,R*.56,0,7);g.fill();g.fillStyle=P.tx;g.font=fnt(u*58,'Sans',true);g.textAlign='center';g.fillText(numTxt(Math.round(tot*e*100)/100)+s.unit,cx,cy-u*6);g.fillStyle=P.sub;g.font=fnt(u*26,'Sans');g.fillText('Total',cx,cy+u*44)}
  const ly=cy+R+u*60,cols=n>5?2:1,lw=w/cols,lh=u*50;g.font=fnt(u*30,'Sans');g.textAlign='left';rows.forEach((r,i)=>{const c=i%cols,rw=Math.floor(i/cols),lx=x+c*lw+u*20,yy=ly+rw*lh;if(yy>y+h+u*40)return;g.fillStyle=col(i);rr(lx,yy-u*13,u*26,u*26,u*7);g.fill();g.fillStyle=P.tx;g.fillText(r.label+'  ·  '+r.v+s.unit,lx+u*40,yy)});return}
 if(t==='rings'){const k=Math.min(n,6),cols=k>3?2:1,rowsN=Math.ceil(k/cols),cw=w/cols,chh=h/rowsN,R=Math.min(cw,chh)*.3;
  rows.slice(0,6).forEach((r,i)=>{const cx=x+cw*((i%cols)+.5),cy=y+chh*(Math.floor(i/cols)+.42),e=ease(clamp(p*1.5-i*.08,0,1)),f=clamp(r.v/mx,0,1)*e;
   g.lineCap='round';g.lineWidth=R*.28;g.strokeStyle=P.gr;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.strokeStyle=col(i);g.beginPath();g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.001,f));g.stroke();
   g.fillStyle=P.tx;g.font=fnt(R*.42,'Sans',true);g.textAlign='center';g.fillText(val(r,e),cx,cy);g.fillStyle=P.sub;g.font=fnt(Math.min(u*30,R*.3),'Sans');g.fillText(r.label,cx,cy+R+R*.45)});return}
 if(t==='bubble'){const R0=Math.min(w,h)*.2,pl=[];rows.forEach((r,i)=>{const R=Math.max(u*40,Math.sqrt(Math.max(0,r.v)/mx)*R0);let best=null;
   for(let a=0;a<360&&!best;a+=7)for(let d=0;d<Math.max(w,h)&&!best;d+=u*12){const cx=x+w/2+Math.cos(a*.0175+i)*d,cy=y+h*.46+Math.sin(a*.0175+i)*d*.9;
    if(cx-R<x||cx+R>x+w||cy-R<y||cy+R>y+h)continue;if(pl.every(q=>Math.hypot(q[0]-cx,q[1]-cy)>q[2]+R+u*8))best=[cx,cy,R]}
   if(best){pl.push(best);const e=ease(clamp(p*1.5-i*.07,0,1));g.fillStyle=col(i);g.globalAlpha=.92;g.beginPath();g.arc(best[0],best[1],R*e,0,7);g.fill();g.globalAlpha=1;
    if(e>.5){g.fillStyle='#fff';g.textAlign='center';g.font=fnt(Math.min(R*.36,u*46),'Sans',true);g.fillText(val(r,1),best[0],best[1]-R*.12);g.font=fnt(Math.min(R*.24,u*28),'Sans');g.fillText(r.label.slice(0,14),best[0],best[1]+R*.25)}}});return}}

/* ================= 8. MAP & CALLOUTS ================= */
TPL.map={name:'Map Callouts',fmt:'1920x1080',im:{},maxImg:2600,
s:{head:'SEPARATE ILLINOIS',showHead:true,style:'news',labels:'Chicago\nSpringfield\nSt Louis',size:4.2,dark:0},
items:[],dg:null,boxes:[],
sync(){const L=this.s.labels.split('\n').map(x=>x.trim()).filter(Boolean),it=this.items;
 for(let i=0;i<L.length;i++){if(!it[i]){const px=.3+((i*.19)%.45),py=.38+((i*.21)%.4);it[i]={px:px,py:py,bx:Math.min(.85,px+.07),by:Math.max(.2,py-.12)}}it[i].t=L[i]}
 it.length=L.length},
ui(){const s=this.s;return sec('Your map',FB('bg','Add a map or any picture')+hint('Use any map picture: a screenshot, or one made with AI. For the glowing country flags look, add a world map image, then put a flag emoji as each label.')+R('dark','Darken the picture',0,80,s.dark))
 +sec('Labels','<div class="ctl"><span>Labels</span>'+LE('labels',{cols:[{ph:'Label',w:1}],blank:[''],add:'+ Add a label',start:()=>lines(s.labels).map(l=>[l]),fmt:r=>r[0].trim()})+'</div>'+PL('style','Style',{news:'News (yellow)',flag:'Flag card (white outline)'},s.style)+R('size','Label size',2,10,s.size,.2)+hint('Drag each box and each dot on the picture to place them.'))
 +sec('Headline bar',TG('showHead','Show the headline bar',s.showHead)+TX('head','Headline',s.head))},
draw(){this.sync();const s=this.s,u=Math.min(W,H)/1080,im=this.im.bg;
 if(im)cover(im,0,0,W,H);
 else{g.fillStyle='#0d1f33';g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=u*2;for(let x=0;x<W;x+=u*60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=u*60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  if(!EXP){g.fillStyle='rgba(255,255,255,.4)';g.font=fnt(u*44,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('Add your map picture below',W/2,H*.6)}}
 if(s.dark){g.fillStyle='rgba(0,0,0,'+s.dark/100+')';g.fillRect(0,0,W,H)}
 const flag=s.style==='flag',fs=u*s.size*10*(flag?1.6:1);this.boxes=[];
 this.items.forEach(it=>{g.font=fnt(fs,'Bricolage');const mw=g.measureText(it.t).width,px=fs*(flag?.5:.55),py=fs*(flag?.3:.36),bw=mw+px*2,bh=fs*1.08+py*2,bx=it.bx*W,by=it.by*H,X=it.px*W,Y=it.py*H,col=flag?'#ffffff':'#ffcc33';
  g.strokeStyle=col;g.lineWidth=u*(flag?5:4);g.lineCap='round';g.beginPath();g.moveTo(bx,by);g.lineTo(X,Y);g.stroke();
  g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*14;g.fillStyle=flag?'rgba(8,10,14,.92)':'#17382a';rr(bx-bw/2,by-bh/2,bw,bh,flag?fs*.3:u*10);g.fill();g.restore();
  g.lineWidth=u*(flag?5:4);g.strokeStyle=col;rr(bx-bw/2,by-bh/2,bw,bh,flag?fs*.3:u*10);g.stroke();
  g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.fillText(it.t,bx,by+fs*.04);
  g.fillStyle=col;g.beginPath();g.arc(X,Y,u*12,0,7);g.fill();g.lineWidth=u*3;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();
  this.boxes.push([bx-bw/2,by-bh/2,bw,bh])});
 if(s.showHead&&s.head.trim()){const y0=H*.07,bh=Math.max(u*120,H*.11),x0=W*.1;blk('head','Headline banner',0,y0,W,bh,()=>{
  g.fillStyle='#c8202f';g.beginPath();g.moveTo(W*.03,y0+bh);g.lineTo(W*.065,y0);g.lineTo(W*.1,y0);g.lineTo(W*.065,y0+bh);g.closePath();g.fill();
  g.fillStyle='#1c3f9e';g.beginPath();g.moveTo(0,y0+bh);g.lineTo(W*.035,y0);g.lineTo(W*.065,y0);g.lineTo(W*.03,y0+bh);g.closePath();g.fill();
  const gr=g.createLinearGradient(0,y0,0,y0+bh);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#dcdcdc');g.fillStyle=gr;g.fillRect(x0,y0,W-x0,bh);
  let hs=bh*.74;g.font=fnt(hs,'Anton');while(g.measureText(s.head.toUpperCase()).width>W-x0-W*.05&&hs>16){hs-=2;g.font=fnt(hs,'Anton')}
  g.fillStyle='#111111';g.textAlign='left';g.textBaseline='middle';g.fillText(s.head.toUpperCase(),x0+W*.025,y0+bh/2+hs*.04)})}},
down(x,y){const u=Math.min(W,H)/1080;this.dg=null;
 for(let i=this.items.length-1;i>=0;i--){const it=this.items[i];if(Math.hypot(it.px*W-x,it.py*H-y)<u*34){this.dg={i:i,p:'p'};this.o=[it.px*W-x,it.py*H-y];return}}
 for(let i=this.items.length-1;i>=0;i--){const b=this.boxes[i];if(b&&x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]){this.dg={i:i,p:'b'};this.o=[this.items[i].bx*W-x,this.items[i].by*H-y];return}}},
move(x,y){if(!this.dg)return;const it=this.items[this.dg.i],a=clamp((x+this.o[0])/W,-.05,1.05),b=clamp((y+this.o[1])/H,-.05,1.05);if(this.dg.p==='p'){it.px=a;it.py=b}else{it.bx=a;it.by=b}},
up(){this.dg=null}
};

/* ================= 9. THEN VS LATER (silhouettes) ================= */
const SIL={
 man:[[0,140],[0,124],[20,114],[33,106],[35,86],[28,72],[22,54],[24,32],[36,15],[54,6],[72,8],[85,19],[89,35],[92,45],[101,59],[94,63],[95,69],[92,73],[93,80],[90,90],[84,96],[76,100],[74,108],[88,113],[100,123],[100,140]],
 longhair:[[0,140],[0,126],[3,104],[1,76],[6,46],[22,18],[44,6],[64,8],[78,19],[83,35],[86,44],[93,56],[88,60],[89,65],[86,69],[87,75],[84,84],[78,92],[71,96],[70,106],[85,114],[100,126],[100,140]],
 bun:[[0,140],[0,124],[22,114],[35,106],[37,88],[30,74],[24,54],[27,32],[38,15],[55,7],[72,9],[84,20],[88,35],[91,45],[98,58],[92,62],[93,67],[90,71],[91,77],[88,86],[82,93],[75,97],[73,106],[87,113],[100,123],[100,140]]
};
function silPath(pts,cx,bottom,k,dir){
 const P=pts.map(p=>[cx+(p[0]-50)*k*dir,bottom-(140-p[1])*k]);g.beginPath();g.moveTo(P[0][0],P[0][1]);g.lineTo(P[1][0],P[1][1]);
 for(let i=1;i<P.length-2;i++){const p0=P[Math.max(i-1,1)],p1=P[i],p2=P[i+1],p3=P[Math.min(i+2,P.length-2)];
  g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1])}
 g.lineTo(P[P.length-1][0],P[P.length-1][1]);g.closePath()}
function silFromImage(im,v){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const id=x.getImageData(0,0,c.width,c.height),d=id.data;
 for(let i=0;i<d.length;i+=4){const bg=d[i+3]<20||(d[i]>232&&d[i+1]>232&&d[i+2]>232);d[i]=d[i+1]=d[i+2]=v;d[i+3]=bg?0:255}x.putImageData(id,0,0);return c}
TPL.then={name:'Then vs Now',fmt:'1080x1350',im:{},maxImg:900,
s:{showHead:true,name:'UMACUT',handle:'@umacut',verified:true,bg:'light',cap1l:'28 years',cap1r:'23 years',e1l:'❤️👰',e1r:'✈️💰💃',mid:'5 years later',e2l:'😂😂',e2r:'💍👰👫❤️',usePhoto:false,flipL:false,flipR:false},
sil:{},
ui(){const s=this.s;return sec('Top: before',TX('cap1l','Left caption',s.cap1l)+TX('e1l','Left thoughts (emojis)',s.e1l)+TX('cap1r','Right caption',s.cap1r)+TX('e1r','Right thoughts (emojis)',s.e1r))
 +sec('Bottom: after',TX('mid','Caption in the middle',s.mid)+TX('e2l','Left thoughts (emojis)',s.e2l)+TX('e2r','Right thoughts (emojis)',s.e2r))
 +sec('Page name',TG('showHead','Show the page name at the top',s.showHead)+TX('name','Page name',s.name)+TX('handle','Handle',s.handle)+TG('verified','Blue verified tick',s.verified)+FB('avatar','Add the page photo'))
 +sec('Look',PL('bg','Background',{light:'Light',dark:'Dark'},s.bg)+TG('usePhoto','Use my own photos as the silhouettes',s.usePhoto)+(s.usePhoto?FB('l','Left person photo')+FB('r','Right person photo')+TG('flipL','Flip left photo',s.flipL)+TG('flipR','Flip right photo',s.flipR)+hint('Photos with a plain white or transparent background turn into a black silhouette.'):''))},
change(k){if(k==='usePhoto')refresh()},
onImg(k){delete this.sil[k+'l'];delete this.sil[k+'d']},
person(side,cx,bottom,sh,dir,kind){const s=this.s,dk=s.bg==='dark',ink=dk?'#f3f3f3':'#000000',key=side+(dk?'d':'l');
 if(s.usePhoto&&this.im[side]){if(!this.sil[key])this.sil[key]=silFromImage(this.im[side],dk?243:0);const c=this.sil[key],w=c.width*sh/c.height,flip=(side==='l')!==!!(side==='l'?s.flipL:s.flipR);
  g.save();g.translate(cx,bottom-sh);if(flip){g.translate(w/2,0);g.scale(-1,1);g.drawImage(c,0,0,w,sh)}else g.drawImage(c,-w/2,0,w,sh);g.restore();
  return}
 g.fillStyle=ink;silPath(SIL[kind],cx,bottom,sh/140,dir);g.fill();
 if(kind==='bun'){const k=sh/140;g.beginPath();g.arc(cx+(26-50)*k*dir,bottom-(140-16)*k,15*k,0,7);g.fill()}},
thoughts(txt,cx,bottom,sh,dir){if(!txt.trim())return;g.font=Math.round(sh*.078)+'px '+FONTS.Sans;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx+(7*sh/140)*dir,bottom-(140-36)*sh/140)},
draw(){const s=this.s,u=W/1080,v=H/1350,dk=s.bg==='dark',ink=dk?'#f3f3f3':'#000000';
 const gr=g.createLinearGradient(0,0,0,H);if(dk){gr.addColorStop(0,'#1d1d20');gr.addColorStop(.45,'#101012');gr.addColorStop(1,'#1d1d20')}else{gr.addColorStop(0,'#e6e6e8');gr.addColorStop(.3,'#ffffff');gr.addColorStop(.75,'#fbfbfb');gr.addColorStop(1,'#e9e9eb')}
 g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(s.showHead)blk('head','Profile header',u*45,u*45,W-u*90,u*170,()=>{const ay=u*125,ar=u*74,ax=u*125;g.save();g.beginPath();g.arc(ax,ay,ar,0,7);g.clip();if(this.im.avatar)cover(this.im.avatar,ax-ar,ay-ar,ar*2,ar*2);else{const q=g.createLinearGradient(ax-ar,ay-ar,ax+ar,ay+ar);q.addColorStop(0,'#2d3b57');q.addColorStop(1,'#6a5a2e');g.fillStyle=q;g.fillRect(ax-ar,ay-ar,ar*2,ar*2);g.fillStyle='#ffffff';g.font=fnt(ar,'Serif',true);g.textAlign='center';g.textBaseline='middle';g.fillText((s.name.trim()[0]||'?').toUpperCase(),ax,ay+ar*.05)}g.restore();
  g.fillStyle=ink;g.font=fnt(u*60,'Serif',true);g.textAlign='left';g.textBaseline='middle';g.fillText(s.name,u*225,u*105);const nw=g.measureText(s.name).width;
  if(s.verified){const bx=u*225+nw+u*46,by=u*105;g.fillStyle='#2f6df6';g.beginPath();g.arc(bx,by,u*30,0,7);g.fill();g.strokeStyle='#ffffff';g.lineWidth=u*7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(bx-u*13,by);g.lineTo(bx-u*3,by+u*11);g.lineTo(bx+u*14,by-u*10);g.stroke()}
  g.fillStyle=dk?'#c9c9cf':'#222222';g.font='italic 600 '+Math.round(u*46)+'px '+FONTS.Sans;g.fillText(s.handle,u*268,u*172)});
 const sh1=H*.24,b1=H*.605,sh2=H*.3,b2=H*1.0,xl=W*.31,xr=W*.69,capY=H*.345;
 g.fillStyle=ink;g.font=fnt(u*60,'Sans',true);g.textAlign='center';g.textBaseline='middle';const cp=(k,l,t,x,y)=>{const w=g.measureText(t).width+u*30;blk(k,l,x-w/2,y-u*40,w,u*80,()=>g.fillText(t,x,y))};cp('c1','Left caption',s.cap1l,W*.27,capY);cp('c2','Right caption',s.cap1r,W*.76,capY);cp('mid','Middle line',s.mid,W*.5,H*.66);
 this.person('l',xl,b1,sh1,1,'man');this.person('r',xr,b1,sh1,-1,'longhair');this.person('l',xl,b2,sh2,1,'man');this.person('r',xr,b2,sh2,-1,'bun');
 if(!s.usePhoto){this.thoughts(s.e1l,xl,b1,sh1,1);this.thoughts(s.e1r,xr,b1,sh1,-1);this.thoughts(s.e2l,xl,b2,sh2,1);this.thoughts(s.e2r,xr,b2,sh2,-1)}
 else{[[s.e1l,xl,b1,sh1],[s.e1r,xr,b1,sh1],[s.e2l,xl,b2,sh2],[s.e2r,xr,b2,sh2]].forEach(a=>{if(!a[0].trim())return;g.font=Math.round(a[3]*.078)+'px '+FONTS.Sans;g.textAlign='center';g.textBaseline='middle';g.fillText(a[0],a[1],a[2]-a[3]*.78)})}}
};

/* ================= 10. PRODUCT CARDS ================= */
TPL.shop={name:'Product Showcase',fmt:'1080x1920',im:{},maxImg:900,photos:[],sel:0,
s:{store:'Umacut Market',pill:'Fast Meals',section:'Quick Foods',items:'Crispy Veggie Samosa, 200G | ₦3,300.00\nFamily Tacos Kit, 325G | ₦14,820.00\nMoimoi Mix, 420G | ₦3,620.00\nCreamy Paneer Curry, 285G | ₦8,955.00\nGarden Peas Curry, 285G | ₦8,955.00\nSpicy Noodles Pack, 5 x 70G | ₦4,100.00',accent:'#e9b44c',scroll:0},
list(){const out=[];this.s.items.split('\n').forEach(l=>{if(!l.trim())return;const i=l.lastIndexOf('|');out.push(i<0?{n:l.trim(),p:''}:{n:l.slice(0,i).trim(),p:l.slice(i+1).trim()})});return out.slice(0,16)},
ui(){const s=this.s,L=this.list(),cur=L[this.sel];return sec('Store',TX('store','Store or app name',s.store)+TX('pill','Tag at the top',s.pill)+TX('section','Section title',s.section)+C('accent','Tag colour',s.accent))
 +sec('Products','<div class="ctl"><span>Products</span>'+LE('items',{cols:[{ph:'Product name',w:3},{ph:'Price',w:2}],blank:['',''],add:'+ Add a product',start:()=>lines(s.items).map(l=>{const i=l.lastIndexOf('|');return i<0?[l.trim(),'']:[l.slice(0,i).trim(),l.slice(i+1).trim()]}),fmt:r=>r[0].trim()?(r[0].trim()+' | '+r[1].trim()):''})+'</div>'+hint('Tap a product on the picture to select it, then add its photo.')+(cur?'<p class="hint"><b style="color:#f2eee8">Selected:</b> '+esc(cur.n)+'</p>'+FB('itimg','Add photo for the selected product')+AB('rmimg','Remove its photo'):''))
 +sec('Scroll',R('scroll','Scroll position',0,100,s.scroll)+hint('You can also drag the picture up and down.')+'<div class="row2">'+AB('play','▶ Play scroll')+AB('video','Save video','pri')+'</div>')},
onImg(k,c){if(k==='itimg'){this.photos[this.sel]=c;toast('Photo added')}},
geo(){const u=W/1080,L=this.list(),m=u*45,gap=u*46,cw=(W-m*2-gap)/2,rowH=cw+u*320,y0=u*430,gy=y0+u*130,rows=Math.ceil(L.length/2),content=gy+rows*rowH,maxS=Math.max(0,content-H+u*170);return {u:u,L:L,m:m,gap:gap,cw:cw,rowH:rowH,y0:y0,gy:gy,maxS:maxS}},
draw(){const s=this.s,G=this.geo(),u=G.u,off=s.scroll/100*G.maxS;
 g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.translate(0,-off);
 g.fillStyle='#111111';g.font=fnt(u*76,'Bricolage');g.textAlign='left';g.textBaseline='middle';g.fillText(s.section,G.m,G.y0+u*50);
 G.L.forEach((it,i)=>{const col=i%2,row=(i/2)|0,x=G.m+col*(G.cw+G.gap),y=G.gy+row*G.rowH;
  g.fillStyle='#f3f3f3';rr(x,y,G.cw,G.cw,u*54);g.fill();
  const im=this.photos[i];if(im){g.save();rr(x,y,G.cw,G.cw,u*54);g.clip();const k=Math.min(G.cw*.78/im.width,G.cw*.78/im.height);g.drawImage(im,x+(G.cw-im.width*k)/2,y+(G.cw-im.height*k)/2,im.width*k,im.height*k);g.restore()}
  else if(!EXP){g.fillStyle='rgba(0,0,0,.25)';g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.fillText('Photo',x+G.cw/2,y+G.cw/2)}
  const br=u*46,bx=x+G.cw-br-u*22,by=y+G.cw-br-u*22;g.fillStyle='#ffffff';g.beginPath();g.arc(bx,by,br,0,7);g.fill();g.strokeStyle='#d0d0d0';g.lineWidth=u*3;g.stroke();g.strokeStyle='#111111';g.lineWidth=u*6;g.lineCap='round';g.beginPath();g.moveTo(bx-br*.4,by);g.lineTo(bx+br*.4,by);g.moveTo(bx,by-br*.4);g.lineTo(bx,by+br*.4);g.stroke();
  g.fillStyle='#111111';g.font=fnt(u*46,'Sans',true);g.textAlign='left';g.textBaseline='top';const nl=wrap(it.n,G.cw-u*10).slice(0,2);nl.forEach((l,j)=>g.fillText(l,x,y+G.cw+u*34+j*u*58));
  g.font=fnt(u*46,'Sans');g.fillStyle='#222222';g.fillText(it.p,x,y+G.cw+u*34+nl.length*u*58+u*6);
  if(!EXP&&!this.anim&&this.sel===i){g.strokeStyle=s.accent;g.lineWidth=u*8;rr(x-u*8,y-u*8,G.cw+u*16,G.cw+u*16,u*60);g.stroke()}});
 g.restore();
 const hg=g.createLinearGradient(0,0,0,u*440);hg.addColorStop(0,'#ffffff');hg.addColorStop(.82,'#ffffff');hg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=hg;g.fillRect(0,0,W,u*440);
 g.fillStyle='#f0f0f0';g.beginPath();g.arc(u*110,u*170,u*56,0,7);g.fill();g.strokeStyle='#111111';g.lineWidth=u*7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(u*122,u*146);g.lineTo(u*98,u*170);g.lineTo(u*122,u*194);g.stroke();
 g.font=fnt(u*50,'Sans',true);blk('store','Store name',u*190,u*130,Math.min(W-u*380,g.measureText(s.store).width+u*20),u*80,()=>{g.fillStyle='#111111';g.font=fnt(u*50,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(s.store,u*200,u*170)});
 g.fillStyle='#f0f0f0';g.beginPath();g.arc(W-u*110,u*170,u*56,0,7);g.fill();g.strokeStyle='#111111';g.lineWidth=u*6;g.beginPath();g.arc(W-u*116,u*164,u*17,0,7);g.stroke();g.beginPath();g.moveTo(W-u*104,u*176);g.lineTo(W-u*88,u*192);g.stroke();
 if(s.pill.trim()){g.font=fnt(u*46,'Sans',true);const pw=g.measureText(s.pill).width+u*70;blk('pill','Offer pill',u*45,u*290,pw,u*90,()=>{g.font=fnt(u*46,'Sans',true);g.textBaseline='middle';g.fillStyle=s.accent;rr(u*45,u*290,pw,u*90,u*45);g.fill();g.fillStyle='#4a3500';g.textAlign='left';g.fillText(s.pill,u*80,u*336)})}
 g.fillStyle='#ffffff';g.fillRect(0,H-u*150,W,u*150);g.fillStyle='#777777';g.font=fnt(u*40,'Sans');g.textAlign='center';g.fillText('Fees information  ⓘ',W/2,H-u*90);
 g.fillStyle='#ffffff';g.beginPath();g.arc(W-u*150,H-u*260,u*86,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=u*3;g.stroke();g.fillStyle='#111111';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{rr(W-u*150+a[0]*u*30-u*20,H-u*260+a[1]*u*30-u*20,u*40,u*40,u*10);g.fill()})},
down(x,y){this.dy=y;this.s0=this.s.scroll;this.moved=false},
move(x,y){const G=this.geo();if(Math.abs(y-this.dy)>H*.01)this.moved=true;if(this.moved&&G.maxS>0){this.s.scroll=clamp(this.s0-(y-this.dy)/G.maxS*100,0,100)}},
up(){const G=this.geo();if(this.moved){this.s.scroll=Math.round(this.s.scroll);refresh();return}
 const off=this.s.scroll/100*G.maxS,x=this.dx,y=this.dy+off;
 G.L.forEach((it,i)=>{const col=i%2,row=(i/2)|0,cx=G.m+col*(G.cw+G.gap),cy=G.gy+row*G.rowH;if(this.px>=cx&&this.px<=cx+G.cw&&y>=cy&&y<=cy+G.cw+u0(G)*200){this.sel=i}});refresh()},
async act(a){if(this.busy)return;
 if(a==='rmimg'){this.photos[this.sel]=null;draw();return}
 const G=this.geo();if(G.maxS<=0){toast('Add more products so there is something to scroll');return}
 const fn=t=>{const k=clamp((t-.6)/3.4,0,1);this.s.scroll=100*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2)},total=4.8,keep=this.s.scroll;
 if(a==='play'){this.busy=true;await runAnim(total,t=>{fn(t);render()});this.busy=false;this.s.scroll=keep;refresh();draw()}
 else if(a==='video'){const b=await recordVideo(total,fn);this.s.scroll=keep;refresh();draw();if(b)showVideo(b)}}
};
const u0=G=>G.u;
/* remember where a tap landed so up() can find the product */
(function(){const S=TPL.shop,d=S.down;S.down=function(x,y){this.px=x;d.call(this,x,y)}})();

/* ================= 11-14. MORE VIRAL TEMPLATES ================= */
function fitText(t,maxW,maxH,fs0,key,bold,lhk){let fs=fs0,L;for(;;){g.font=fnt(fs,key,bold);L=wrap(t,maxW);if(L.length*fs*lhk<=maxH||fs<=18)break;fs-=3}return {fs:fs,L:L,lh:fs*lhk}}
function circleImg(im,x,y,r,fb,ini){g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(im)cover(im,x-r,y-r,r*2,r*2);else{g.fillStyle=fb;g.fillRect(x-r,y-r,r*2,r*2);g.fillStyle='#fff';g.font=fnt(r*1.1,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText((ini||'?').charAt(0).toUpperCase(),x,y+r*.05)}g.restore()}
function tick(x,y,r){g.fillStyle='#1d9bf0';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=r*.2;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-r*.42,y+r*.02);g.lineTo(x-r*.1,y+r*.36);g.lineTo(x+r*.46,y-r*.3);g.stroke()}

/* ---- Post screenshot (X style) ---- */
TPL.tweet={name:'Post Screenshot',fmt:'1080x1350',im:{},
s:{name:'Umacut',handle:'@umacut',verified:true,text:'Nobody:\n\nAbsolutely nobody:\n\nMe at 3am researching how penguins sleep.',time:'9:41 PM · Nov 29, 2026',replies:'1.2K',reposts:'8.4K',likes:'96K',views:'2.1M',dark:true,size:6.6,bg:'#0b0b0c'},
ui(){const s=this.s;return sec('Who posted',TX('name','Name',s.name)+TX('handle','Handle',s.handle)+TG('verified','Blue verified tick',s.verified)+FB('avatar','Add profile photo'))
 +sec('The post',TX('text','Post text',s.text,5)+FB('pic','Add a picture to the post')+TX('time','Time and date',s.time))
 +sec('Numbers',TX('replies','Replies',s.replies)+TX('reposts','Reposts',s.reposts)+TX('likes','Likes',s.likes)+TX('views','Views',s.views))
 +sec('Look',TG('dark','Dark mode',s.dark)+R('size','Text size',3,8,s.size,.2)+C('bg','Background behind the post',s.bg))},
draw(){const s=this.s,u=W/1080,dk=s.dark,bg=dk?'#000':'#fff',fg=dk?'#e7e9ea':'#0f1419',sub='#71767b',ln=dk?'#2f3336':'#eff3f4';
 g.fillStyle=s.bg;g.fillRect(0,0,W,H);
 const cw=W-u*120,cx=u*60,pad=u*50,fs=u*s.size*10;g.font=fnt(fs,'Sans');const L=wrap(s.text,cw-pad*2),lh=fs*1.32,im=this.im.pic;
 const ih=im?Math.min(cw-pad*2,(cw-pad*2)*im.height/im.width,u*620):0,top=u*140,tt=L.length*lh,stat=u*70;
 const ch=pad+u*120+u*30+tt+(im?ih+u*30:0)+u*40+u*44+u*30+stat+pad*.7,cy=Math.max(u*60,(H-ch)/2);
 blk('post','Post',cx,cy,cw,ch,()=>{g.fillStyle=bg;rr(cx,cy,cw,ch,u*36);g.fill();
 const ax=cx+pad+u*56,ay=cy+pad+u*56;circleImg(this.im.avatar,ax,ay,u*56,'#536471',s.name);
 g.textAlign='left';g.textBaseline='middle';g.fillStyle=fg;g.font=fnt(u*44,'Sans',true);g.fillText(s.name,ax+u*76,ay-u*20);
 if(s.verified){const nw=g.measureText(s.name).width;tick(ax+u*76+nw+u*28,ay-u*20,u*20)}
 g.fillStyle=sub;g.font=fnt(u*36,'Sans');g.fillText(s.handle,ax+u*76,ay+u*28);
 let y=cy+pad+u*120+u*30;g.fillStyle=fg;g.font=fnt(fs,'Sans');g.textBaseline='top';L.forEach((l,i)=>{g.fillText(l,cx+pad,y+i*lh)});y+=tt;
 if(im){y+=u*30;g.save();rr(cx+pad,y,cw-pad*2,ih,u*28);g.clip();cover(im,cx+pad,y,cw-pad*2,ih);g.restore();g.strokeStyle=ln;g.lineWidth=u*3;rr(cx+pad,y,cw-pad*2,ih,u*28);g.stroke();y+=ih}
 y+=u*40;g.fillStyle=sub;g.font=fnt(u*34,'Sans');g.fillText(s.time,cx+pad,y);y+=u*44+u*26;
 g.fillStyle=ln;g.fillRect(cx+pad,y,cw-pad*2,u*3);y+=u*28;
 const st=[[s.replies,'Replies'],[s.reposts,'Reposts'],[s.likes,'Likes'],[s.views,'Views']];let x=cx+pad;g.textBaseline='top';
 st.forEach(a=>{if(!String(a[0]).trim())return;g.font=fnt(u*34,'Sans',true);g.fillStyle=fg;g.fillText(a[0],x,y);const w=g.measureText(a[0]).width;g.font=fnt(u*30,'Sans');g.fillStyle=sub;g.fillText(' '+a[1],x+w,y+u*2);x+=w+g.measureText(' '+a[1]).width+u*26})})}};

/* ---- Breaking news ---- */
TPL.news={name:'Breaking News',fmt:'1080x1350',im:{},
s:{tag:'BREAKING NEWS',head:'Man walks into a bank and asks to borrow his own money back',channel:'UMA NEWS',ticker:'LIVE  •  Reports coming in from across the country  •  More updates soon',red:'#d90429',size:5.6,live:true},
ui(){const s=this.s;return sec('Picture',FB('photo','Add the news photo')+AB('rmphoto','Remove photo'))
 +sec('Headline',TX('tag','Red tag',s.tag)+TX('head','Headline',s.head,3)+R('size','Headline size',3.5,9,s.size,.2)+TG('live','Show LIVE dot',s.live))
 +sec('Bottom bar',TX('channel','Channel name',s.channel)+TX('ticker','Scrolling line',s.ticker,2)+C('red','Colour',s.red))},
act(a){if(a==='rmphoto'){delete this.im.photo;draw()}},
draw(){const s=this.s,u=W/1080,im=this.im.photo;
 if(im)cover(im,0,0,W,H);else{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1b2a41');gr.addColorStop(1,'#0c1220');g.fillStyle=gr;g.fillRect(0,0,W,H);if(!EXP){g.fillStyle='rgba(255,255,255,.3)';g.font=fnt(u*44,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('Add photo',W/2,H*.33)}}
 const bar=u*120,fs=u*s.size*10;g.font=fnt(fs,'Bricolage',true);const L=wrap(s.head.toUpperCase(),W-u*140).slice(0,5),lh=fs*1.12,hb=L.length*lh+u*60,tagH=u*84;
 const by=H-bar-hb-u*20,gr=g.createLinearGradient(0,by-u*300,0,by);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,by-u*300,W,u*300);
 blk('head','Headline bar',0,by,W,hb,()=>{g.fillStyle='#ffffff';g.fillRect(0,by,W,hb);g.fillStyle='#111';g.font=fnt(fs,'Bricolage',true);g.textAlign='left';g.textBaseline='middle';L.forEach((l,i)=>{g.fillText(l,u*60,by+u*30+i*lh+lh/2)})});g.fillStyle=s.red;g.font=fnt(u*46,'Sans',true);const tw=g.measureText(s.tag).width+u*(s.live?130:80);
 if(s.tag.trim())blk('tag','Red tag',u*40,by-tagH,tw,tagH,()=>{g.fillStyle=s.red;g.font=fnt(u*46,'Sans',true);g.fillRect(u*40,by-tagH,tw,tagH);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';let tx=u*40+u*40;if(s.live){g.beginPath();g.arc(tx+u*10,by-tagH/2,u*12,0,7);g.fill();tx+=u*50}g.fillText(s.tag,tx,by-tagH/2+u*2)});

 const yb=H-bar;blk('bar','Bottom bar',0,yb,W,bar,()=>{g.textAlign='left';g.textBaseline='middle';g.fillStyle='#10131a';g.fillRect(0,yb,W,bar);g.font=fnt(u*44,'Sans',true);const cw=g.measureText(s.channel).width+u*70;g.fillStyle=s.red;g.fillRect(0,yb,cw,bar);g.fillStyle='#fff';g.textAlign='left';g.fillText(s.channel,u*35,yb+bar/2+u*2);
 g.save();g.beginPath();g.rect(cw,yb,W-cw,bar);g.clip();g.font=fnt(u*38,'Sans');g.fillStyle='#fff';const tk=s.ticker.replace(/\n/g,'   •   ');g.fillText(tk,cw+u*30,yb+bar/2+u*2);g.restore()})}};

/* ---- Versus ---- */
TPL.versus={name:'Head-to-Head',fmt:'1080x1350',im:{},
s:{title:'WHO WINS?',nl:'Player A',nr:'Player B',cl:'#1d4ed8',cr:'#dc2626',stats:'Goals | 820 | 890\nAssists | 360 | 250\nTrophies | 45 | 34',vs:'VS'},
ui(){const s=this.s;return sec('Top',TX('title','Title (optional)',s.title))
 +sec('Left side',TX('nl','Name',s.nl)+FB('pl','Add photo')+C('cl','Colour',s.cl))
 +sec('Right side',TX('nr','Name',s.nr)+FB('pr','Add photo')+C('cr','Colour',s.cr))
 +sec('Compare',TX('vs','Middle badge',s.vs)+'<div class="ctl"><span>Stats</span>'+LE('stats',{cols:[{ph:'Stat',w:2},{ph:'Left',w:1},{ph:'Right',w:1}],blank:['','',''],add:'+ Add a stat',start:()=>lines(s.stats).map(l=>{const p=l.split('|').map(x=>x.trim());return [p[0]||'',p[1]||'',p[2]||'']}),fmt:r=>r[0].trim()?(r[0].trim()+' | '+r[1].trim()+' | '+r[2].trim()):''})+'</div>')},
draw(){const s=this.s,u=W/1080,h2=W/2,rows=lines(s.stats).map(l=>l.split('|').map(x=>x.trim())).slice(0,8),rh=u*96,sb=rows.length?rows.length*rh+u*50:0,ph=H-sb;
 [['l',0,s.cl],['r',h2,s.cr]].forEach(a=>{g.fillStyle=a[2];g.fillRect(a[1],0,h2+1,H);const im=this.im['p'+a[0]];if(im){cover(im,a[1],0,h2,ph);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(a[1],0,h2,ph)}else if(!EXP){g.fillStyle='rgba(255,255,255,.35)';g.font=fnt(u*34,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('Add photo',a[1]+h2/2,ph*.5)}});
 const gr=g.createLinearGradient(0,ph-u*320,0,ph);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,ph-u*320,W,u*320);
 g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';let nf=u*88;[s.nl,s.nr].forEach(n=>{g.font=fnt(nf,'Anton');while(g.measureText(n.toUpperCase()).width>h2-u*50&&nf>24){nf-=3;g.font=fnt(nf,'Anton')}});
 g.font=fnt(nf,'Anton');blk('nl','Left name',u*25,ph-u*80-nf*.6,h2-u*50,nf*1.2,()=>g.fillText(s.nl.toUpperCase(),h2/2,ph-u*80));blk('nr','Right name',h2+u*25,ph-u*80-nf*.6,h2-u*50,nf*1.2,()=>g.fillText(s.nr.toUpperCase(),h2+h2/2,ph-u*80));
 if(s.title.trim())blk('title','Title',u*60,u*50,W-u*120,u*100,()=>{g.font=fnt(u*74,'Anton');g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=u*12;g.fillText(s.title.toUpperCase(),W/2,u*100);g.shadowBlur=0});
 if(s.vs.trim())blk('vs','Middle badge',W/2-u*90,ph*.5-u*90,u*180,u*180,()=>{g.fillStyle='#111';g.beginPath();g.arc(W/2,ph*.5,u*86,0,7);g.fill();g.lineWidth=u*8;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font=fnt(u*68,'Anton');g.fillText(s.vs,W/2,ph*.5+u*4)});
 if(rows.length)blk('stats','Stats table',0,ph+u*25,W,rows.length*rh,()=>{rows.forEach((r,i)=>{const y=ph+u*25+i*rh;g.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(255,255,255,.14)';g.fillRect(0,y,W,rh);g.fillStyle='#fff';g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.fillText(r[0],W/2,y+rh/2+u*2);g.font=fnt(u*56,'Bricolage',true);g.fillText(r[1]||'',h2/2-u*20,y+rh/2+u*2);g.fillText(r[2]||'',h2+h2/2+u*20,y+rh/2+u*2)})})}};

/* ---- Quote card ---- */
TPL.quote={name:'Quote Card',fmt:'1080x1350',im:{},
s:{text:'Small steps every single day will build the life you keep dreaming about.',who:'Umacut',role:'Daily motivation',bg:'#14110f',ink:'#f5efe6',accent:'#ff5a3c',font:'Serif',round:true},
ui(){const s=this.s;return sec('Quote',TX('text','The quote',s.text,5)+TX('who','Said by',s.who)+TX('role','Small line under the name (optional)',s.role)+FB('avatar','Add their photo (optional)'))
 +sec('Look',PL('font','Font',{Serif:'Classic',Bricolage:'Modern',Anton:'Bold'},s.font)+C('bg','Background',s.bg)+C('ink','Text colour',s.ink)+C('accent','Accent colour',s.accent)+TG('round','Round photo',s.round))},
draw(){const s=this.s,u=W/1080;g.fillStyle=s.bg;g.fillRect(0,0,W,H);
 blk('mark','Quote mark',u*70,u*60,u*200,u*230,()=>{g.fillStyle=s.accent;g.globalAlpha=.9;g.font=fnt(u*420,'Serif',true);g.textAlign='left';g.textBaseline='top';g.fillText('“',u*70,u*10);g.globalAlpha=1});
 const hasP=!!this.im.avatar,f=fitText(s.text,W-u*160,H*.46,u*84,s.font,s.font==='Anton',1.28),y0=H*.2+u*140;
 blk('text','Quote text',u*80,y0,W-u*160,f.L.length*f.lh,()=>{g.fillStyle=s.ink;g.font=fnt(f.fs,s.font,s.font==='Anton');g.textAlign='left';g.textBaseline='top';f.L.forEach((l,i)=>g.fillText(l,u*80,y0+i*f.lh))});
 const y1=Math.min(H-u*260,y0+f.L.length*f.lh+u*70);blk('who','Name and photo',u*80,y1,W-u*160,u*200,()=>{g.fillStyle=s.accent;g.fillRect(u*80,y1,u*110,u*8);
 let tx=u*80,ty=y1+u*60;if(hasP){const r=u*62;g.save();g.beginPath();if(s.round)g.arc(tx+r,ty+r,r,0,7);else{rr(tx,ty,r*2,r*2,u*14)}g.clip();cover(this.im.avatar,tx,ty,r*2,r*2);g.restore();tx+=r*2+u*28}
 g.fillStyle=s.ink;g.font=fnt(u*48,'Bricolage',true);g.textBaseline='top';g.fillText(s.who,tx,ty+(s.role.trim()?u*8:u*34));
 if(s.role.trim()){g.globalAlpha=.65;g.font=fnt(u*34,'Sans');g.fillText(s.role,tx,ty+u*70);g.globalAlpha=1}})}};
