/* Umacut design kits for the Blank canvas: "Design your own" product posts and football graphics.
   Opens with canvas.html#kit=product or #kit=football. Adds a Kit button full of ready parts, and background removal for photos. */
(function(){
function autoCut(src,strength){const S=360,sc=Math.min(1,S/Math.max(src.width,src.height)),w=Math.max(8,Math.round(src.width*sc)),h=Math.max(8,Math.round(src.height*sc));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);const d=x.getImageData(0,0,w,h).data,N=w*h;
 const bin=new Uint16Array(N);for(let i=0;i<N;i++)bin[i]=((d[i*4]>>4)<<8)|((d[i*4+1]>>4)<<4)|(d[i*4+2]>>4);
 const band=Math.max(2,Math.round(Math.min(w,h)*.04));let fgH=new Float32Array(4096),bgH=new Float32Array(4096),mask=new Uint8Array(N);
 const blurH=H0=>{const o=new Float32Array(4096);for(let r=0;r<16;r++)for(let g2=0;g2<16;g2++)for(let b=0;b<16;b++){let s2=0;for(let dr=-1;dr<=1;dr++)for(let dg=-1;dg<=1;dg++)for(let db=-1;db<=1;db++){const R2=r+dr,G=g2+dg,B=b+db;if(R2<0||G<0||B<0||R2>15||G>15||B>15)continue;s2+=H0[(R2<<8)|(G<<4)|B]*(dr||dg||db?.35:1)}o[(r<<8)|(g2<<4)|b]=s2}return o};
 for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,edge=x2<band||y<band||x2>=w-band||y>=h-band;const dx=(x2/w-.5)/.5,dy=(y/h-.52)/.55;if(edge)bgH[bin[i]]++;else if(dx*dx+dy*dy<.45)fgH[bin[i]]++}
 const k=(strength||50)/50;let score=new Float32Array(N);
 for(let it=0;it<5;it++){const F=blurH(fgH),B=blurH(bgH);let nf=0,nb=0;for(let i=0;i<4096;i++){nf+=F[i];nb+=B[i]}
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){const i=y*w+x2,dx=(x2/w-.5)/.5,dy=(y/h-.52)/.6,r=Math.sqrt(dx*dx+dy*dy);
   score[i]=Math.log((F[bin[i]]+.5)/nf)-Math.log((B[bin[i]]+.5)/nb)*k+1.1*(1-1.6*r)}
  for(let p=0;p<2;p++){const t=new Float32Array(N);for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++){let s2=0,n=0;for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x2-1);xx<=Math.min(w-1,x2+1);xx++){s2+=score[yy*w+xx];n++}t[y*w+x2]=s2/n}score=t}
  fgH=new Float32Array(4096);bgH=new Float32Array(4096);for(let i=0;i<N;i++){mask[i]=score[i]>0?1:0;(mask[i]?fgH:bgH)[bin[i]]++}
  for(let y=0;y<h;y++)for(let x2=0;x2<w;x2++)if(x2<band||y<band||x2>=w-band||y>=h-band)bgH[bin[y*w+x2]]+=2}
 /* background = what is connected to the edges; everything enclosed by the subject stays */
 const seen=new Uint8Array(N),st=[];for(let x2=0;x2<w;x2++){st.push(x2,(h-1)*w+x2)}for(let y=0;y<h;y++){st.push(y*w,y*w+w-1)}
 while(st.length){const i=st.pop();if(seen[i]||mask[i])continue;seen[i]=1;const x2=i%w,y=(i/w)|0;if(x2>0)st.push(i-1);if(x2<w-1)st.push(i+1);if(y>0)st.push(i-w);if(y<h-1)st.push(i+w)}
 for(let i=0;i<N;i++)mask[i]=seen[i]?0:1;
 /* keep the main subject (and anything at least a tenth of its size) */
 const lab=new Int32Array(N),sizes=[0];let L=0;for(let i=0;i<N;i++){if(!mask[i]||lab[i])continue;L++;let n=0;const q=[i];lab[i]=L;while(q.length){const j=q.pop();n++;const x2=j%w,y=(j/w)|0;[[x2>0,j-1],[x2<w-1,j+1],[y>0,j-w],[y<h-1,j+w]].forEach(([ok,m])=>{if(ok&&mask[m]&&!lab[m]){lab[m]=L;q.push(m)}})}sizes.push(n)}
 const big=Math.max(...sizes);let total=0;for(let i=0;i<N;i++){if(mask[i]&&sizes[lab[i]]<big*.1)mask[i]=0;total+=mask[i]}if(total<N*.02||total>N*.97)return null;
 const m=document.createElement('canvas');m.width=w;m.height=h;const mx=m.getContext('2d'),md=mx.createImageData(w,h);for(let i=0;i<N;i++){md.data[i*4+3]=mask[i]*255}mx.putImageData(md,0,0);
 const out=document.createElement('canvas');out.width=src.width;out.height=src.height;const o=out.getContext('2d');o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';
 try{o.filter='blur('+Math.max(.6,src.width/w*.6)+'px)'}catch(e){}o.drawImage(m,0,0,out.width,out.height);o.filter='none';o.globalCompositeOperation='source-in';o.drawImage(src,0,0);return out}
const T=(text,x,y,fs,o)=>add(Object.assign({type:'text',text,font:'Bold',fs,fill:'#111111',stroke:'#ffffff',sw:0,bold:1,it:0,bgc:'',name:'Text',x,y},o||{}));
const Sh=(kind,x,y,w,h,fill,o)=>add(Object.assign({type:'shape',kind,iw:w,ih:h,fill,stroke:'#111111',sw:0,x,y,name:'Shape'},o||{}));
const cx=()=>D.w/2,cy=()=>D.h/2;
const KITS={
 product:{name:'Product kit',bg:['#fff1e6','#ffd6e0'],
  start(){T('YOUR PRODUCT',cx(),D.h*.1,92,{font:'Anton',fill:'#111111'});Sh('circle',cx(),D.h*.43,620,620,'#ffffff',{op:.7});T('Tap Photo below to add your product',cx(),D.h*.43,38,{font:'Sans',bold:0,fill:'#6b7280'});
   T('Your product name',cx(),D.h*.75,70,{fill:'#111111'});Sh('burst',D.w*.8,D.h*.62,300,300,'#ef4444');T('₦25,000',D.w*.8,D.h*.62,52,{font:'Anton',fill:'#ffffff'});
   Sh('round',cx(),D.h*.88,420,120,'#111111');T('Shop now →',cx(),D.h*.88,50,{fill:'#ffffff'})},
  parts:[['🏷️','Price tag',()=>{Sh('round',cx(),cy(),380,150,'#ef4444');T('₦25,000',cx(),cy(),70,{font:'Anton',fill:'#fff'})}],
   ['💥','Sale burst',()=>{Sh('burst',cx(),cy(),380,380,'#ffd23f',{stroke:'#111',sw:8});T('50%\nOFF',cx(),cy(),80,{font:'Anton',fill:'#111'})}],
   ['🆕','New badge',()=>{Sh('circle',cx(),cy(),230,230,'#2563eb');T('NEW',cx(),cy(),76,{font:'Anton',fill:'#fff'})}],
   ['🎗️','Best seller',()=>{T('★ BEST SELLER ★',cx(),cy(),52,{fill:'#111',bgc:'#ffd23f'})}],
   ['🚚','Free delivery',()=>{T('🚚 Free delivery',cx(),cy(),50,{fill:'#fff',bgc:'#16a34a'})}],
   ['💵','Pay on delivery',()=>{T('Pay on delivery',cx(),cy(),50,{fill:'#fff',bgc:'#111111'})}],
   ['⭐','Rating',()=>{T('★★★★★',cx(),cy()-40,80,{font:'Sans',fill:'#f59e0b'});T('4.9 from 2,300 reviews',cx(),cy()+40,40,{font:'Sans',bold:0,fill:'#374151'})}],
   ['👉','Shop now button',()=>{Sh('round',cx(),cy(),440,130,'#111111');T('Shop now →',cx(),cy(),52,{fill:'#fff'})}],
   ['⚡','Limited stock',()=>{Sh('bolt',cx()-170,cy(),110,160,'#f59e0b');T('Only 12 left!',cx()+60,cy(),58,{fill:'#dc2626'})}],
   ['✅','Feature list',()=>{T('✓ Long battery life\n✓ Waterproof\n✓ 1-year warranty',cx(),cy(),48,{font:'Sans',fill:'#111'})}],
   ['🎟️','Discount code',()=>{Sh('round',cx(),cy(),520,150,'#ffffff',{stroke:'#111',sw:6});T('Use code: SAVE20',cx(),cy(),48,{font:'Mono',fill:'#111'})}],
   ['↔️','Before / After',()=>{T('BEFORE',D.w*.25,D.h*.12,56,{fill:'#fff',bgc:'#111'});T('AFTER',D.w*.75,D.h*.12,56,{fill:'#111',bgc:'#ffd23f'});Sh('line',cx(),cy(),20,D.h*.8,'#111',{stroke:'#ffffff',sw:10,rot:Math.PI/2})}],
   ['📞','Order line',()=>{T('Order on WhatsApp: 0801 234 5678',cx(),cy(),40,{font:'Sans',fill:'#fff',bgc:'#25d366'})}]]},
 football:{name:'Football kit',bg:['#0b3d1f','#04170b'],
  start(){T('MATCHDAY',cx(),D.h*.1,120,{font:'Anton',fill:'#ffffff'});T('⚽',cx(),D.h*.28,160,{font:'Sans',bold:0});
   Sh('round',cx(),D.h*.5,900,240,'#ffffff');T('HOME   0 - 0   AWAY',cx(),D.h*.5,82,{font:'Anton',fill:'#111111'});
   T('Saturday · 17:30 · Stadium',cx(),D.h*.66,46,{font:'Sans',fill:'#ffffff'});T('Top Division',cx(),D.h*.9,40,{fill:'#111',bgc:'#34d27b'})},
  parts:[['🧮','Scoreboard',()=>{Sh('round',cx(),cy(),900,220,'#111111');T('NBK  2 - 1  WSB',cx(),cy(),84,{font:'Anton',fill:'#fff'})}],
   ['🆚','VS badge',()=>{Sh('burst',cx(),cy(),300,300,'#ffd23f',{stroke:'#111',sw:8});T('VS',cx(),cy(),110,{font:'Anton',fill:'#111'})}],
   ['🥅','GOAL!',()=>{T('GOAL!',cx(),cy(),220,{font:'Anton',fill:'#ffd23f',stroke:'#111111',sw:14,rot:-0.1})}],
   ['⏱️','Full time',()=>{T('FULL-TIME',cx(),cy(),56,{fill:'#111',bgc:'#34d27b'})}],
   ['📅','Date & venue',()=>{T('Sat 15 Mar · 17:30 · Northbank Arena',cx(),cy(),44,{font:'Sans',fill:'#fff'})}],
   ['⭐','Man of the match',()=>{Sh('star',cx(),cy()-60,200,200,'#ffd23f');T('MAN OF THE MATCH',cx(),cy()+90,54,{font:'Anton',fill:'#fff'})}],
   ['🛡️','Club badge',()=>{Sh('round',cx(),cy(),200,230,'#c8102e',{stroke:'#ffffff',sw:10});T('FC',cx(),cy(),90,{font:'Anton',fill:'#fff'})}],
   ['📋','Line-up 4-3-3',()=>{const P=[[.5,.9],[.15,.72],[.38,.75],[.62,.75],[.85,.72],[.25,.52],[.5,.55],[.75,.52],[.2,.3],[.5,.25],[.8,.3]];P.forEach(([x,y],i)=>{Sh('circle',D.w*x,D.h*y,110,110,'#ffffff');T(String(i+1),D.w*x,D.h*y,50,{font:'Anton',fill:'#111'})})}],
   ['🟨','Yellow card',()=>{Sh('round',cx(),cy(),150,210,'#ffd400',{rot:-0.14})}],
   ['🟥','Red card',()=>{Sh('round',cx(),cy(),150,210,'#e8132a',{rot:0.14})}],
   ['✍️','Here we go',()=>{T('HERE WE GO! 🚨',cx(),cy(),110,{font:'Anton',fill:'#fff',stroke:'#111',sw:10})}],
   ['🏆','Trophy',()=>{T('🏆',cx(),cy(),260,{font:'Sans',bold:0})}],
   ['📊','Stat line',()=>{T('Goals 24  ·  Assists 11  ·  Rating 8.4',cx(),cy(),42,{font:'Sans',fill:'#fff',bgc:'rgba(0,0,0,.55)'})}]]}};
function sheet(k){let o=document.getElementById('kitSheet');if(!o){o=document.createElement('div');o.id='kitSheet';document.body.appendChild(o);
  const st=document.createElement('style');st.textContent='#kitSheet{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:flex-end}#kitSheet[hidden]{display:none}#kitSheet .ks{background:var(--pn);width:100%;max-height:70vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px))}#kitSheet .kh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#kitSheet .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#kitSheet .kg button{background:var(--bg);border:1px solid var(--ln);border-radius:14px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;font:600 12px system-ui}#kitSheet .kg span{font-size:28px}';document.head.appendChild(st)}
  const K=KITS[k];o.innerHTML='<div class="ks"><div class="kh"><b>'+K.name+'</b><button class="tb" id="kitX">Close</button></div><div class="kg">'+K.parts.map((p,i)=>'<button type="button" data-kp="'+i+'"><span>'+p[0]+'</span>'+p[1]+'</button>').join('')+'</div></div>';
  o.hidden=false;o.onclick=e=>{if(e.target===o)o.hidden=true};document.getElementById('kitX').onclick=()=>o.hidden=true;
  o.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>{o.hidden=true;K.parts[+b.dataset.kp][2]();render()})}
const m=/kit=(product|football)/.exec(location.hash);
if(m){const k=m[1],K=KITS[k];const top=document.querySelector('.top .sp');const b=document.createElement('button');b.className='tb';b.textContent='✨ Kit';b.onclick=()=>sheet(k);top.after(b);
  setTimeout(()=>{if(!O.length){D.bg=K.bg[0];D.bg2=K.bg[1];D.grad=true;K.start();sel=null;render()}setTimeout(()=>sheet(k),400)},200)}
/* remove the background of a photo on the canvas */
const _op=openProps;openProps=function(){_op();const o=byId(sel);if(!o||o.type!=='img')return;const box=document.querySelector('.sheet .opts')||document.querySelector('.sheet');if(!box||document.getElementById('kCut'))return;
  const b=document.createElement('button');b.className='pill';b.id='kCut';b.textContent=o._orig?'↺ Restore background':'✂︎ Remove background';box.appendChild(b);
  b.onclick=()=>{push();if(o._orig){o.el=o._orig;delete o._orig}else{b.textContent='Working…';setTimeout(()=>{try{const c=autoCut(o.el,50);o._orig=o.el;o.el=c}catch(e){}render();openProps()},30);return}render();openProps()}};
})();
