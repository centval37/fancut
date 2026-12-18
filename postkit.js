/* Umacut: Posts, ads, slides and thumbnails (postkit.js).
   Our own designs, made from common layout ideas: announcement cards, carousels, checklists,
   big numbers, coupon and event ads, slide decks, YouTube thumbnails and link covers.
   Every part is a movable block (blk), like the other template files. */
(function(){
const K=()=>Math.min(W,H)/1080;           // size unit that works for tall, square and wide shapes
const WIDE=()=>W>H*1.2;
const med=k=>(T.v&&T.v[k])||(T.im&&T.im[k]);
/* colour sets: background, text, accent, soft text, card */
const TH={paper:{n:'Paper',bg:['#f4efe6'],fg:'#1a1814',acc:'#ff5a36',sub:'#6b6358',card:'#ffffff'},
 ink:{n:'Ink',bg:['#121214'],fg:'#f5f3ee',acc:'#c6f432',sub:'#9a978f',card:'#1d1d21'},
 sunset:{n:'Sunset',bg:['#ff6b4a','#ffb36b'],fg:'#1b0f0a',acc:'#ffffff',sub:'#5a2a18',card:'#fff4ec'},
 mint:{n:'Mint',bg:['#dcf5e8'],fg:'#0c2a1e',acc:'#0f9d63',sub:'#3f6656',card:'#ffffff'},
 grape:{n:'Grape',bg:['#24164a','#3c1f6e'],fg:'#ffffff',acc:'#ffcc33',sub:'#c7bde6',card:'#33255e'},
 ocean:{n:'Ocean',bg:['#0b3d91','#1e88e5'],fg:'#ffffff',acc:'#ffd54a',sub:'#cfe3ff',card:'#174ea6'}};
const THN=Object.fromEntries(Object.entries(TH).map(([k,v])=>[k,v.n]));
const th=s=>{const t=Object.assign({},TH[s.th]||TH.paper);if(s.acc&&s.accOn)t.acc=s.acc;return t};
function paint(t){if(t.bg.length>1){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,t.bg[0]);gr.addColorStop(1,t.bg[1]);g.fillStyle=gr}else g.fillStyle=t.bg[0];g.fillRect(0,0,W,H)}
function grain(a){/* soft dots so flat colour feels printed */g.save();g.globalAlpha=a||.05;g.fillStyle='#000';const n=Math.round(W*H/9000);let r=7;for(let i=0;i<n;i++){r=(r*9301+49297)%233280;const x=r/233280*W;r=(r*9301+49297)%233280;const y=r/233280*H;g.fillRect(x,y,1.6*K(),1.6*K())}g.restore()}
function fill(k,x,y,w,h,rad,ph){const m=med(k);g.save();if(shpHit(x,y,w,h,.2)){g.beginPath();shapePath(SHP.k,x,y,w,h)}else if(rad)rr(x,y,w,h,rad);else{g.beginPath();g.rect(x,y,w,h)}g.clip();
 if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,f=pfit(mw,mh,x,y,w,h);g.drawImage(m,f[0],f[1],f[2],f[3])}
 else{g.fillStyle='rgba(127,127,127,.22)';g.fillRect(x,y,w,h);if(!EXP){g.fillStyle='rgba(127,127,127,.85)';g.font=fnt(Math.min(w,h)*.08+8,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(ph||'Add photo',x+w/2,y+h/2)}}g.restore()}
/* text that shrinks to fit its box; words wrapped in *stars* get the accent colour */
function words(t){const out=[];let on=false;String(t).split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){out.push({sp:p});return}
 let w=p,a=false,b=false;if(w.startsWith('*')){on=true;w=w.slice(1);a=true}if(w.endsWith('*')&&w.length){b=true;w=w.slice(0,-1)}out.push({w,hl:on});if(b)on=false;void a});return out}
function lines(t,maxW){const L=[];String(t).split('\n').forEach(par=>{let cur=[],cw=0;const ws=words(par).filter(x=>!x.sp);const sp=g.measureText(' ').width;
 ws.forEach(x=>{const ww=g.measureText(x.w).width;if(cur.length&&cw+sp+ww>maxW){L.push(cur);cur=[];cw=0}cw+=(cur.length?sp:0)+ww;cur.push(x)});L.push(cur)});return L}
function rich(k,label,t,x,y,w,h,fs0,font,col,hl,align,opt){opt=opt||{};if(!t)return 0;let fs=fs0,L;const lh=opt.lh||1.08;
 for(;;){g.font=fnt(fs,font,opt.bold!==false);L=lines(opt.upper?String(t).toUpperCase():t,w);if(L.length*fs*lh<=h||fs<=16)break;fs-=Math.max(2,fs*.04)}
 const tot=L.length*fs*lh,y0=opt.vmid?y+(h-tot)/2:y;
 blk(k,label,x,y0,w,tot,()=>{g.font=fnt(fs,font,opt.bold!==false);g.textBaseline='top';g.textAlign='left';const sp=g.measureText(' ').width;
  L.forEach((ln,i)=>{const lw=ln.reduce((a,q,j)=>a+g.measureText(q.w).width+(j?sp:0),0);let cx=align==='center'?x+(w-lw)/2:align==='right'?x+w-lw:x;const cy=y0+i*fs*lh;
   ln.forEach((q,j)=>{if(j)cx+=sp;const ww=g.measureText(q.w).width;if(q.hl&&opt.mark){g.fillStyle=opt.mark;rr(cx-fs*.08,cy+fs*.06,ww+fs*.16,fs*.98,fs*.12);g.fill()}
    if(opt.stroke){g.lineJoin='round';g.lineWidth=fs*opt.stroke;g.strokeStyle=opt.strokeCol||'#000';g.strokeText(q.w,cx,cy)}
    g.fillStyle=q.hl&&!opt.mark?hl:(q.hl&&opt.markText)||col;g.fillText(q.w,cx,cy);cx+=ww})})});return tot}
function line1(k,label,t,x,y,fs,font,col,align,bold){if(!t)return;g.font=fnt(fs,font,bold);const w=g.measureText(t).width,x0=align==='center'?x-w/2:align==='right'?x-w:x;
 blk(k,label,x0,y,w,fs*1.2,()=>{g.font=fnt(fs,font,bold);g.fillStyle=col;g.textAlign='left';g.textBaseline='top';g.fillText(t,x0,y)})}
function pill(k,label,t,x,y,fs,bg,col,align){if(!t)return 0;g.font=fnt(fs,'Sans',true);const w=g.measureText(t).width+fs*1.5,h=fs*2,x0=align==='center'?x-w/2:align==='right'?x-w:x;
 blk(k,label,x0,y,w,h,()=>{g.fillStyle=bg;rr(x0,y,w,h,h/2);g.fill();g.fillStyle=col;g.font=fnt(fs,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(t,x0+w/2,y+h/2+fs*.05)});return w}
function dots(n,cur,cx,y,r,on,off){const gap=r*3.2,x0=cx-(n-1)*gap/2;for(let i=0;i<n;i++){g.fillStyle=i===cur?on:off;g.beginPath();if(i===cur){rr(x0+i*gap-r*1.8,y-r,r*3.6,r*2,r)}else g.arc(x0+i*gap,y,r,0,7);g.fill()}}
const THEME=s=>PL('th','Colours',THN,s.th)+TG('accOn','Use my own accent colour',s.accOn)+C('acc','Accent colour',s.acc);
const HELP='Put *stars* around a word to colour it.';
const hint=t=>'<p class="hint">'+t+'</p>';
const lum=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
const inkOn=(t,c)=>lum(c||t.card)>.6?'#1a1814':'#ffffff';
function mk(id,name,fmt,s,ui,draw,extra){TPL[id]=Object.assign({name,fmt,im:{},v:{},maxImg:1800,s,ui,draw,onImg(){setTimeout(mount,0)}},extra||{})}
/* list in a textarea: one item per line, "Title: more words" */
const items=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf(':');return i>0?{t:x.slice(0,i).trim(),b:x.slice(i+1).trim()}:{t:x,b:''}});

/* save every slide of a multi-slide design, one picture each */
async function saveAll(tp,count,setCur,base){if(tp.busy)return;tp.busy=true;const keep=tp.s.cur,blobs=[];
 try{for(let i=0;i<count;i++){setCur(i);SEL=null;EXP=true;render();const b=await new Promise(r=>cv.toBlob(r,'image/png'));EXP=false;if(b)blobs.push(b)}}
 finally{EXP=false;setCur(keep);tp.busy=false;SEL=null;render();mount();draw()}
 if(!blobs.length){toast('Could not make the pictures');return}
 blobs.forEach((b,i)=>{try{if(window.UMALIB)UMALIB.add(b,tp.name+' '+(i+1),tp.id)}catch(e){}});
 if(window.toPhotosBlob){let ok=0;for(const b of blobs){if(await toPhotosBlob(b))ok++}if(ok){toast(ok+' slides saved to Photos, in order');return}}
 const files=blobs.map((b,i)=>new File([b],base+'-'+String(i+1).padStart(2,'0')+'.png',{type:'image/png'}));
 if(window.umaDeliver){const r=await umaDeliver(files,files.map(f=>f.name));toast(r==='photos'?files.length+' slides saved to Photos':r==='shared'?'Done. Your '+files.length+' slides are saved.':r==='downloaded'?files.length+' slides saved as files':'Not saved. Tap the button to try again.');return}
 try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files});toast('Done. Choose "Save Images" to keep all '+files.length+'.');return}}catch(e){if(e.name==='AbortError'){toast('Not saved. Tap the button to try again.');return}}
 files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)},i*350));
 toast(files.length+' slides saved to your Downloads')}
const slidePick=(n,cur)=>{const o={};for(let i=0;i<n;i++)o[i]=String(i+1);return PL('cur','Show slide',o,cur)};

/* ================= POSTS ================= */
mk('pt_carousel','Carousel Post','1080x1350',{th:'paper',accOn:false,acc:'#ff5a36',cur:0,cover:'5 habits that grow a *small page* fast',kick:'SAVE THIS',
 pts:'Post at the same time: Your followers learn when to look for you.\nHook in 2 seconds: Say the payoff first, then explain.\nReply to every comment: The first hour decides how far a post goes.\nReuse what works: Turn your best video into a carousel.\nShow your face: People follow people, not logos.',
 end:'Follow for more tips like this',handle:'@umacut',num:true},
 function(){const s=this.s,n=items(s.pts).length+2;return sec('Slides',slidePick(n,Math.min(s.cur,n-1))+AB('all','⬇︎ Save all '+n+' slides','pri'))+sec('Cover slide',TX('kick','Small label',s.kick)+TX('cover','Big title',s.cover,2))
  +sec('Middle slides',TX('pts','One slide per line, "Title: more words"',s.pts,7)+TG('num','Show big numbers',s.num))+sec('Last slide',TX('end','Last slide message',s.end,2)+TX('handle','@handle',s.handle))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),P=items(s.pts),n=P.length+2,cur=Math.min(s.cur|0,n-1),m=k*90;paint(t);grain(t.bg[0]>'#8'?.04:.06);
  g.fillStyle=t.sub;g.font=fnt(k*30,'Sans',true);g.textAlign='right';g.textBaseline='top';g.fillText((cur+1)+'/'+n,W-m,m*.7);
  if(cur===0){pill('kick','Label',s.kick,m,m*.6,k*28,t.acc,inkOn(t,t.acc));rich('cover','Big title',s.cover,m,H*.26,W-m*2,H*.5,k*132,'Bricolage',t.fg,t.acc,'left',{lh:1.02});
   blk('swipe','Swipe',m,H-m*1.6,W-m*2,k*60,()=>{g.fillStyle=t.fg;g.font=fnt(k*34,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText('Swipe',m,H-m*1.6+k*30);
    const x=m+g.measureText('Swipe').width+k*22,y=H-m*1.6+k*30;g.strokeStyle=t.fg;g.lineWidth=k*5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+k*80,y);g.moveTo(x+k*62,y-k*16);g.lineTo(x+k*80,y);g.lineTo(x+k*62,y+k*16);g.stroke()})}
  else if(cur===n-1){rich('end','Message',s.end,m,H*.3,W-m*2,H*.3,k*96,'Bricolage',t.fg,t.acc,'left');
   pill('handle','Handle',s.handle,m,H*.68,k*40,t.fg,t.bg[0]);line1('again','Note','Save it so you can come back to it.',m,H*.68+k*110,k*32,'Sans',t.sub,'left',false)}
  else{const it=P[cur-1];if(s.num)line1('n'+cur,'Number',String(cur).padStart(2,'0'),m-k*8,H*.13,k*230,'Anton',t.acc,'left',false);
   const used=rich('t'+cur,'Title',it.t,m,H*(s.num?.38:.22),W-m*2,H*.24,k*84,'Bricolage',t.fg,t.acc,'left');
   rich('b'+cur,'Words',it.b,m,H*(s.num?.38:.22)+used+k*40,W-m*2,H*.3,k*46,'Sans',t.sub,t.acc,'left',{bold:false,lh:1.3})}
  dots(n,cur,W/2,H-m*.7,k*7,t.fg,'rgba(127,127,127,.35)')},
 {act(a){if(a==='all'){const s=this.s,n=items(s.pts).length+2;saveAll(this,n,i=>{s.cur=i},'carousel')}}});

mk('pt_quote','Big Quote Post','1080x1350',{th:'ink',accOn:false,acc:'#c6f432',q:'The best time to post was yesterday. The *second best* is today.',who:'Your name',handle:'@umacut'},
 function(){const s=this.s;return sec('Quote',TX('q','Quote',s.q,4)+hint(HELP)+TX('who','Who said it',s.who)+TX('handle','@handle',s.handle)+FB('face','Add photo (optional)'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90;paint(t);grain(.05);
  blk('mark','Quote mark',m,m*.8,k*220,k*200,()=>{g.fillStyle=t.acc;g.font=fnt(k*360,'Serif',true);g.textAlign='left';g.textBaseline='top';g.fillText('“',m-k*10,m*.4)},{text:false});
  rich('q','Quote',s.q,m,H*.27,W-m*2,H*.46,k*96,'Serif',t.fg,t.acc,'left',{lh:1.12});
  const y=H-m-k*110,hasF=!!med('face');if(hasF)blk('face','Photo',m,y,k*110,k*110,()=>fill('face',m,y,k*110,k*110,k*55),{text:false});
  const x=m+(hasF?k*140:0);line1('who','Name',s.who,x,y+k*10,k*42,'Sans',t.fg,'left',true);line1('handle','Handle',s.handle,x,y+k*62,k*32,'Sans',t.sub,'left',false)});

mk('pt_announce','Announcement Card','1080x1350',{th:'mint',accOn:false,acc:'#0f9d63',tag:'NEW',head:'Our new *spring menu* is here',sub:'Fresh dishes every week. Come taste them first.',brand:'Umacut',tilt:true},
 function(){const s=this.s;return sec('Words',TX('tag','Tag',s.tag)+TX('head','Headline',s.head,2)+hint(HELP)+TX('sub','More words',s.sub,2)+TX('brand','Brand name',s.brand))+sec('Picture',FB('shot','Add photo or screenshot')+TG('tilt','Tilt the picture',s.tilt))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*80;paint(t);
  g.save();g.globalAlpha=.18;g.fillStyle=t.acc;g.beginPath();g.arc(W*.85,H*.12,W*.38,0,7);g.fill();g.restore();
  pill('tag','Tag',s.tag,m,m,k*28,t.acc,inkOn(t,t.acc));
  const hh=rich('head','Headline',s.head,m,m+k*90,W-m*2,H*.24,k*96,'Bricolage',t.fg,t.acc,'left');
  rich('sub','More words',s.sub,m,m+k*110+hh,W-m*1.6,H*.12,k*40,'Sans',t.sub,t.acc,'left',{bold:false,lh:1.3});
  const pw=W-m*2,ph=H*.44,px=m,py=H-ph-m*1.6;blk('shot','Picture',px,py,pw,ph,()=>{g.save();if(s.tilt){g.translate(px+pw/2,py+ph/2);g.rotate(-.035);g.translate(-px-pw/2,-py-ph/2)}
   g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=k*50;g.shadowOffsetY=k*20;g.fillStyle=t.card;rr(px,py,pw,ph,k*34);g.fill();g.shadowColor='transparent';fill('shot',px+k*14,py+k*14,pw-k*28,ph-k*28,k*24);g.restore()},{text:false});
  line1('brand','Brand',s.brand,W/2,H-m*.95,k*30,'Sans',t.fg,'center',true)});

mk('pt_check','Checklist Post','1080x1350',{th:'paper',accOn:false,acc:'#ff5a36',title:'Before you post, check:',list:'Hook in the first line\nCaptions turned on\nOne clear idea\nA question for comments\nPosted at your best time',done:'all',handle:'@umacut'},
 function(){const s=this.s;return sec('Words',TX('title','Title',s.title,2)+TX('list','Items, one per line',s.list,6)+PL('done','Ticks',{all:'All ticked',half:'Half ticked',none:'Empty boxes'},s.done)+TX('handle','@handle',s.handle))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90,L=String(s.list).split('\n').filter(x=>x.trim()).slice(0,8);paint(t);grain(.04);
  const hh=rich('title','Title',s.title,m,m,W-m*2,H*.2,k*86,'Bricolage',t.fg,t.acc,'left');
  const top=m+hh+k*60,row=Math.min(k*150,(H-top-m*1.8)/Math.max(1,L.length));
  L.forEach((x,i)=>{const y=top+i*row,b=row*.5,on=s.done==='all'||(s.done==='half'&&i<Math.ceil(L.length/2));
   blk('i'+i,'Item '+(i+1),m,y,W-m*2,row*.8,()=>{g.fillStyle=t.card;rr(m,y,W-m*2,row*.82,k*24);g.fill();
    g.strokeStyle=on?t.acc:t.sub;g.lineWidth=k*5;rr(m+k*28,y+row*.41-b/2,b,b,k*12);if(on){g.fillStyle=t.acc;g.fill()}else g.stroke();
    if(on){g.strokeStyle='#fff';g.lineWidth=k*7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(m+k*28+b*.24,y+row*.41);g.lineTo(m+k*28+b*.44,y+row*.41+b*.2);g.lineTo(m+k*28+b*.78,y+row*.41-b*.2);g.stroke()}
    g.fillStyle=inkOn(t);g.font=fnt(Math.min(k*44,row*.34),'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(x.trim(),m+k*56+b,y+row*.41)})});
  line1('handle','Handle',s.handle,W-m,H-m*.9,k*30,'Sans',t.sub,'right',true)});

mk('pt_stat','Big Number Post','1080x1350',{th:'grape',accOn:false,acc:'#ffcc33',num:'73%',label:'of people watch short videos *without sound*',src:'Source: add where the number comes from',handle:'@umacut'},
 function(){const s=this.s;return sec('Words',TX('num','Number',s.num)+TX('label','What it means',s.label,3)+hint(HELP)+TX('src','Source line',s.src)+TX('handle','@handle',s.handle))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90;paint(t);grain(.05);
  g.save();g.strokeStyle=t.acc;g.globalAlpha=.35;g.lineWidth=k*3;for(let i=0;i<4;i++){g.beginPath();g.arc(W*.8,H*.22,k*(120+i*70),0,7);g.stroke()}g.restore();
  let fs=k*330;g.font=fnt(fs,'Anton');while(g.measureText(s.num).width>W-m*2&&fs>60){fs-=10;g.font=fnt(fs,'Anton')}
  line1('num','Number',s.num,m,H*.18,fs,'Anton',t.acc,'left',false);
  rich('label','Meaning',s.label,m,H*.18+fs*1.12,W-m*2,H*.3,k*76,'Bricolage',t.fg,t.acc,'left');
  line1('src','Source',s.src,m,H-m*1.4,k*28,'Sans',t.sub,'left',false);line1('handle','Handle',s.handle,W-m,H-m*1.4,k*28,'Sans',t.fg,'right',true)});

mk('pt_bold','Bold Statement','1080x1080',{th:'sunset',accOn:false,acc:'#ffffff',text:'stop waiting for *perfect.* post the video.',low:true,brand:'Umacut',style:'mark'},
 function(){const s=this.s;return sec('Words',TX('text','Statement',s.text,3)+hint(HELP)+TG('low','All small letters',s.low)+PL('style','Coloured word',{mark:'Marker behind',color:'Just colour'},s.style)+TX('brand','Brand name',s.brand))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90;paint(t);grain(.05);
  const txt=s.low?String(s.text).toLowerCase():s.text;
  rich('text','Statement',txt,m,m,W-m*2,H-m*3,k*150,'Bricolage',t.fg,t.acc,'left',{vmid:true,lh:1.04,mark:s.style==='mark'?t.fg:null,markText:t.bg[0]});
  line1('brand','Brand',s.brand,m,H-m*.95,k*30,'Sans',t.fg,'left',true)});

/* ================= ADS ================= */
const BTN=(k,t,x,y,fs,bg,col,align)=>pill(k,'Button',t,x,y,fs,bg,col,align);
mk('ad_hero','Product Hero Ad','1080x1350',{th:'ink',accOn:false,acc:'#c6f432',head:'Sleep better *tonight*',sub:'Soft cotton sheets that stay cool all night.',price:'₦18,500',badge:'NEW',cta:'Order now',brand:'Umacut'},
 function(){const s=this.s;return sec('Photo',FB('photo','Add product photo'))+sec('Words',TX('head','Headline',s.head,2)+hint(HELP)+TX('sub','More words',s.sub,2)+TX('price','Price',s.price)+TX('badge','Badge',s.badge)+TX('cta','Button',s.cta)+TX('brand','Brand name',s.brand))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*70,ph=H*.56;paint(t);
  blk('photo','Photo',0,0,W,ph,()=>{fill('photo',0,0,W,ph,0,'Add product photo');const gr=g.createLinearGradient(0,ph*.6,0,ph);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,t.bg[t.bg.length-1]);g.fillStyle=gr;g.fillRect(0,ph*.6,W,ph*.4+1)},{text:false});
  pill('badge','Badge',s.badge,m,m,k*28,t.acc,inkOn(t,t.acc));line1('brand','Brand',s.brand,W-m,m+k*12,k*32,'Sans','#fff','right',true);
  if(s.price){const r=k*120,cx=W-m-r,cy=ph-r*.6;blk('price','Price tag',cx-r,cy-r,r*2,r*2,()=>{g.fillStyle=t.acc;g.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,q=i%2?r:r*.9;g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}g.closePath();g.fill();
   let fs=k*58;g.font=fnt(fs,'Anton');while(g.measureText(s.price).width>r*1.55&&fs>20){fs-=3;g.font=fnt(fs,'Anton')}g.fillStyle=inkOn(t,t.acc);g.textAlign='center';g.textBaseline='middle';g.fillText(s.price,cx,cy+fs*.06)})}
  const hh=rich('head','Headline',s.head,m,ph+k*30,W-m*2,H*.18,k*104,'Bricolage',t.fg,t.acc,'left',{lh:1.02});
  rich('sub','More words',s.sub,m,ph+k*50+hh,W-m*2,H*.1,k*40,'Sans',t.sub,t.acc,'left',{bold:false,lh:1.3});
  BTN('cta',s.cta,m,H-m-k*96,k*40,t.acc,inkOn(t,t.acc),'left')});

mk('ad_coupon','Coupon Ad','1080x1350',{th:'sunset',accOn:false,acc:'#ffffff',top:'This weekend only',big:'30% OFF',what:'everything in store',code:'WEEKEND30',ends:'Ends Sunday 9 PM',brand:'Umacut'},
 function(){const s=this.s;return sec('Words',TX('top','Top line',s.top)+TX('big','Big offer',s.big)+TX('what','On what',s.what)+TX('code','Code',s.code)+TX('ends','When it ends',s.ends)+TX('brand','Brand name',s.brand))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*80;paint(t);grain(.05);
  const x=m,y=H*.16,w=W-m*2,h=H*.66,notch=k*46,cut=y+h*.66;
  blk('ticket','Ticket',x,y,w,h,()=>{g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=k*40;g.shadowOffsetY=k*16;g.fillStyle=t.card;g.beginPath();g.moveTo(x+k*30,y);g.lineTo(x+w-k*30,y);g.arcTo(x+w,y,x+w,y+k*30,k*30);g.lineTo(x+w,cut-notch);g.arc(x+w,cut,notch,-Math.PI/2,Math.PI/2,true);g.lineTo(x+w,y+h-k*30);g.arcTo(x+w,y+h,x+w-k*30,y+h,k*30);g.lineTo(x+k*30,y+h);g.arcTo(x,y+h,x,y+h-k*30,k*30);g.lineTo(x,cut+notch);g.arc(x,cut,notch,Math.PI/2,-Math.PI/2,true);g.lineTo(x,y+k*30);g.arcTo(x,y,x+k*30,y,k*30);g.closePath();g.fill();g.restore();
   g.setLineDash([k*18,k*14]);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=k*4;g.beginPath();g.moveTo(x+notch+k*12,cut);g.lineTo(x+w-notch-k*12,cut);g.stroke();g.setLineDash([])},{text:false});
  const ink=inkOn(t),ac=t.acc==='#ffffff'?(t.bg[0]):t.acc;
  line1('top','Top line',s.top,W/2,y+k*60,k*38,'Sans',ink,'center',true);
  let fs=k*200;g.font=fnt(fs,'Anton');while(g.measureText(s.big).width>w-k*80&&fs>40){fs-=6;g.font=fnt(fs,'Anton')}line1('big','Offer',s.big,W/2,y+k*130,fs,'Anton',ac,'center',false);
  line1('what','On what',s.what,W/2,y+k*150+fs*1.15,k*44,'Sans',ink,'center',true);
  blk('code','Code',W/2-k*260,cut+k*50,k*520,k*110,()=>{g.strokeStyle=ink;g.lineWidth=k*4;g.setLineDash([k*12,k*8]);rr(W/2-k*260,cut+k*50,k*520,k*110,k*20);g.stroke();g.setLineDash([]);g.fillStyle=ink;g.font=fnt(k*56,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.code,W/2,cut+k*106)});
  line1('ends','Ends',s.ends,W/2,H*.86,k*36,'Sans',t.fg,'center',true);line1('brand','Brand',s.brand,W/2,H*.86+k*60,k*30,'Sans',t.fg,'center',false)});

mk('ad_fix','Problem and Fix Ad','1080x1350',{th:'paper',accOn:false,acc:'#0f9d63',bad:'Spending hours editing every video?',good:'Make it in *5 minutes* with Umacut',cta:'Try it today',brand:'Umacut'},
 function(){const s=this.s;return sec('Words',TX('bad','The problem',s.bad,2)+TX('good','Your fix',s.good,2)+hint(HELP)+TX('cta','Button',s.cta)+TX('brand','Brand name',s.brand))+sec('Picture',FB('photo','Add photo of your product'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*70,hh=H*.36;paint(t);
  blk('badbox','Problem box',0,0,W,hh,()=>{g.fillStyle='#2b2b2e';g.fillRect(0,0,W,hh)},{text:false});
  line1('x','Cross','✕',m,m*.8,k*70,'Sans','#ff6b6b','left',true);
  rich('bad','Problem',s.bad,m,m*.8+k*100,W-m*2,hh-m*2-k*100,k*70,'Bricolage','#e9e6df',t.acc,'left');
  blk('arrow','Arrow',W/2-k*60,hh-k*60,k*120,k*120,()=>{g.fillStyle=t.acc;g.beginPath();g.arc(W/2,hh,k*60,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=k*8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(W/2,hh-k*26);g.lineTo(W/2,hh+k*26);g.moveTo(W/2-k*20,hh+k*6);g.lineTo(W/2,hh+k*26);g.lineTo(W/2+k*20,hh+k*6);g.stroke()},{text:false});
  const gh=rich('good','Fix',s.good,m,hh+k*90,W-m*2,H*.2,k*86,'Bricolage',t.fg,t.acc,'left');
  const py=hh+k*120+gh,pH=H-py-m*2.6;blk('photo','Photo',m,py,W-m*2,pH,()=>fill('photo',m,py,W-m*2,pH,k*28,'Add photo'),{text:false});
  BTN('cta',s.cta,m,H-m-k*90,k*38,t.acc,inkOn(t,t.acc),'left');line1('brand','Brand',s.brand,W-m,H-m-k*66,k*32,'Sans',t.fg,'right',true)});

mk('ad_event','Event Ad','1080x1350',{th:'grape',accOn:false,acc:'#ffcc33',day:'24',mon:'JAN',kick:'Grand opening',title:'Join us for *free tasting* and music',when:'Saturday, 12 noon to 6 PM',where:'Wuse 2, Abuja',cta:'Save the date'},
 function(){const s=this.s;return sec('Date',TX('day','Day',s.day)+TX('mon','Month',s.mon))+sec('Words',TX('kick','Small label',s.kick)+TX('title','Title',s.title,2)+hint(HELP)+TX('when','Time',s.when)+TX('where','Place',s.where)+TX('cta','Button',s.cta))+sec('Picture',FB('photo','Add photo (optional)'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*80;paint(t);grain(.05);
  if(med('photo')){blk('photo','Photo',W*.42,0,W*.58,H*.5,()=>{fill('photo',W*.42,0,W*.58,H*.5,0);const gr=g.createLinearGradient(W*.42,0,W*.7,0);gr.addColorStop(0,t.bg[0]);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(W*.42,0,W*.3,H*.5)},{text:false})}
  const bw=k*250;blk('date','Date',m,m,bw,bw*1.15,()=>{g.fillStyle=t.acc;rr(m,m,bw,bw*1.15,k*30);g.fill();g.fillStyle=inkOn(t,t.acc);g.textAlign='center';g.textBaseline='top';g.font=fnt(k*54,'Sans',true);g.fillText(s.mon,m+bw/2,m+k*26);g.font=fnt(k*170,'Anton');g.fillText(s.day,m+bw/2,m+k*86)});
  line1('kick','Label',s.kick?String(s.kick).toUpperCase():'',m,H*.42,k*34,'Sans',t.acc,'left',true);
  const hh=rich('title','Title',s.title,m,H*.42+k*70,W-m*2,H*.28,k*100,'Bricolage',t.fg,t.acc,'left');
  const y=H*.42+k*110+hh;line1('when','Time',s.when,m,y,k*40,'Sans',t.fg,'left',true);line1('where','Place',s.where,m,y+k*60,k*40,'Sans',t.sub,'left',false);
  BTN('cta',s.cta,m,H-m-k*96,k*40,t.acc,inkOn(t,t.acc),'left')});

mk('ad_menu','Services and Prices','1080x1350',{th:'paper',accOn:false,acc:'#ff5a36',name:'Umacut',kick:'Price list',list:'Haircut: ₦5,000\nBeard trim: ₦2,500\nHair and beard: ₦7,000\nKids cut: ₦3,000\nHome service: ₦10,000',foot:'Book: 0800 000 0000',note:'Open Monday to Saturday'},
 function(){const s=this.s;return sec('Words',TX('name','Business name',s.name)+TX('kick','Small label',s.kick)+TX('list','"Service: price", one per line',s.list,6)+TX('foot','Contact line',s.foot)+TX('note','Note',s.note))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90,L=items(s.list).slice(0,9);paint(t);grain(.04);
  line1('kick','Label',s.kick?String(s.kick).toUpperCase():'',m,m,k*30,'Sans',t.acc,'left',true);
  const hh=rich('name','Name',s.name,m,m+k*56,W-m*2,H*.16,k*110,'Bricolage',t.fg,t.acc,'left');
  const top=m+k*110+hh,row=Math.min(k*120,(H-top-m*2.2)/Math.max(1,L.length));
  L.forEach((it,i)=>{const y=top+i*row;blk('r'+i,'Line '+(i+1),m,y,W-m*2,row*.8,()=>{g.textBaseline='middle';const fs=Math.min(k*46,row*.42);g.font=fnt(fs,'Sans',true);g.fillStyle=t.fg;g.textAlign='left';g.fillText(it.t,m,y+row*.4);const a=g.measureText(it.t).width;
   g.textAlign='right';g.fillStyle=t.acc;g.fillText(it.b,W-m,y+row*.4);const b=g.measureText(it.b).width;g.fillStyle=t.sub;g.globalAlpha=.6;for(let x=m+a+k*20;x<W-m-b-k*20;x+=k*18){g.beginPath();g.arc(x,y+row*.4+fs*.25,k*3,0,7);g.fill()}g.globalAlpha=1})});
  line1('foot','Contact',s.foot,m,H-m*1.5,k*40,'Sans',t.fg,'left',true);line1('note','Note',s.note,m,H-m*1.5+k*58,k*30,'Sans',t.sub,'left',false)});

/* ================= SLIDES ================= */
mk('sl_title','Title Slide','1920x1080',{th:'ink',accOn:false,acc:'#c6f432',kick:'Chapter one',title:'How we *doubled* our views in 30 days',sub:'What we tried, what worked and what we would skip',who:'Your name',num:'01'},
 function(){const s=this.s;return sec('Words',TX('kick','Small label',s.kick)+TX('title','Title',s.title,2)+hint(HELP)+TX('sub','Subtitle',s.sub,2)+TX('who','Your name',s.who)+TX('num','Slide number',s.num))+sec('Picture',FB('photo','Add photo (optional)'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*100,wide=WIDE();paint(t);grain(.04);const hasP=!!med('photo');
  const tw=wide&&hasP?W*.56:W-m*2;
  if(hasP){if(wide)blk('photo','Photo',W*.62,m,W*.38-m,H-m*2,()=>fill('photo',W*.62,m,W*.38-m,H-m*2,k*30),{text:false});else blk('photo','Photo',m,H*.56,W-m*2,H*.32,()=>fill('photo',m,H*.56,W-m*2,H*.32,k*30),{text:false})}
  blk('bar','Accent bar',m,m,k*140,k*14,()=>{g.fillStyle=t.acc;rr(m,m,k*140,k*14,k*7);g.fill()},{text:false});
  line1('kick','Label',s.kick?String(s.kick).toUpperCase():'',m,m+k*50,k*32,'Sans',t.sub,'left',true);
  const hh=rich('title','Title',s.title,m,m+k*120,tw,(wide?H*.5:H*.28),k*(wide?120:104),'Bricolage',t.fg,t.acc,'left',{lh:1.04});
  rich('sub','Subtitle',s.sub,m,m+k*150+hh,tw,H*.14,k*44,'Sans',t.sub,t.acc,'left',{bold:false,lh:1.3});
  line1('who','Name',s.who,m,H-m*.9,k*32,'Sans',t.fg,'left',true);line1('num','Number',s.num,(wide&&hasP?W*.56+m*.2:W-m),H-m*.9,k*32,'Sans',t.sub,'right',true)});

mk('sl_points','Key Points Slide','1920x1080',{th:'paper',accOn:false,acc:'#ff5a36',head:'Three things to *remember*',pts:'Start strong: Your first line decides if people stay.\nKeep it short: One idea per video.\nEnd with a step: Tell people what to do next.',num:'02'},
 function(){const s=this.s;return sec('Words',TX('head','Heading',s.head,2)+hint(HELP)+TX('pts','Points, "Title: more words", one per line (up to 4)',s.pts,5)+TX('num','Slide number',s.num))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90,P=items(s.pts).slice(0,4),wide=WIDE();paint(t);grain(.04);
  const hh=rich('head','Heading',s.head,m,m,W-m*2,H*.2,k*96,'Bricolage',t.fg,t.acc,'left');
  const top=m+hh+k*60,n=Math.max(1,P.length),gap=k*28;
  P.forEach((p,i)=>{let x,y,w,h;if(wide){w=(W-m*2-gap*(n-1))/n;h=Math.min(k*460,H-top-m*1.3);x=m+i*(w+gap);y=top}else{w=W-m*2;h=Math.min(k*300,(H-top-m*1.3-gap*(n-1))/n);x=m;y=top+i*(h+gap)}
   blk('p'+i,'Point '+(i+1),x,y,w,h,()=>{g.fillStyle=t.card;rr(x,y,w,h,k*30);g.fill();g.fillStyle=t.acc;g.font=fnt(k*84,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(String(i+1).padStart(2,'0'),x+k*34,y+k*26);
    const ink=inkOn(t),soft=ink==='#1a1814'?'#6b6358':t.sub;
    const tx=wide?x+k*34:x+k*170,ty=wide?y+k*150:y+k*30,tw=wide?w-k*68:w-k*200,f1=k*(wide?62:46),f2=k*(wide?44:34);g.font=fnt(f1,'Sans',true);const L1=wrap(p.t,tw);g.fillStyle=ink;L1.forEach((l,j)=>g.fillText(l,tx,ty+j*f1*1.15));
    g.font=fnt(f2,'Sans',false);g.fillStyle=soft;wrap(p.b,tw).forEach((l,j)=>g.fillText(l,tx,ty+L1.length*f1*1.15+k*16+j*f2*1.3))})});
  line1('num','Number',s.num,W-m,H-m*.8,k*28,'Sans',t.sub,'right',true)});

mk('sl_compare','Two Column Slide','1920x1080',{th:'mint',accOn:false,acc:'#0f9d63',head:'Before vs *after* Umacut',lt:'Before',lb:'3 hours per video\nCaptions typed by hand\nPosting when you remember',rt:'After',rb:'20 minutes per video\nCaptions in one tap\nPosting at your best time',num:'03'},
 function(){const s=this.s;return sec('Words',TX('head','Heading',s.head,2)+hint(HELP)+TX('lt','Left title',s.lt)+TX('lb','Left points',s.lb,4)+TX('rt','Right title',s.rt)+TX('rb','Right points',s.rb,4)+TX('num','Slide number',s.num))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90,wide=WIDE();paint(t);grain(.04);
  const hh=rich('head','Heading',s.head,m,m,W-m*2,H*.18,k*92,'Bricolage',t.fg,t.acc,'left');const top=m+hh+k*50,gap=k*30;
  [[s.lt,s.lb,false],[s.rt,s.rb,true]].forEach(([ti,body,good],i)=>{let x,y,w,h;if(wide){w=(W-m*2-gap)/2;h=Math.min(k*560,H-top-m*1.2);x=m+i*(w+gap);y=top}else{w=W-m*2;h=Math.min(k*560,(H-top-m*1.2-gap)/2);x=m;y=top+i*(h+gap)}
   blk('c'+i,i?'Right column':'Left column',x,y,w,h,()=>{g.fillStyle=good?t.acc:t.card;rr(x,y,w,h,k*30);g.fill();const ink=good?inkOn(t,t.acc):inkOn(t);
    const f1=k*(wide?72:56),f2=k*(wide?50:40);g.fillStyle=ink;g.font=fnt(f1,'Bricolage',true);g.textAlign='left';g.textBaseline='top';g.fillText(ti,x+k*44,y+k*40);
    String(body).split('\n').filter(z=>z.trim()).slice(0,6).forEach((l,j)=>{const yy=y+k*60+f1*1.4+j*f2*1.7;g.font=fnt(f2,'Sans',true);g.fillText(good?'✓':'✕',x+k*44,yy);g.font=fnt(f2,'Sans',false);g.fillText(l.trim(),x+k*44+f2*1.5,yy)})})});
  line1('num','Number',s.num,W-m,H-m*.75,k*28,'Sans',t.sub,'right',true)});

mk('sl_deck','Explainer Deck','1920x1080',{th:'ink',accOn:false,acc:'#c6f432',cur:0,topic:'Website tricks',list:'Magnetic button: The button moves a little toward your finger.\nSpotlight: A soft light follows the pointer.\nTilt card: Cards lean as you move over them.\nScroll reveal: Parts fade in as you scroll down.\nSticky menu: The menu stays at the top while you read.',brand:'Umacut'},
 function(){const s=this.s,n=Math.max(1,items(s.list).length);return sec('Slides',slidePick(n,Math.min(s.cur,n-1))+AB('all','⬇︎ Save all '+n+' slides','pri'))+sec('Words',TX('topic','Topic',s.topic)+TX('list','One slide per line, "Title: more words"',s.list,7)+TX('brand','Brand name',s.brand))+sec('Pictures',FB('photo','Add photo for this deck (optional)'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*90,P=items(s.list),n=Math.max(1,P.length),cur=Math.min(s.cur|0,n-1),it=P[cur]||{t:'Add your first slide',b:''},wide=WIDE();paint(t);grain(.04);
  const tile=k*(wide?300:260);blk('tile','Number tile',m,m,tile,tile,()=>{g.fillStyle=t.acc;rr(m,m,tile,tile,k*40);g.fill();g.fillStyle=inkOn(t,t.acc);g.font=fnt(tile*.62,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(String(cur+1),m+tile/2,m+tile/2+tile*.03)},{text:false});
  const lx=m+tile+k*50;line1('topic','Topic',(s.topic?String(s.topic).toUpperCase()+'  ·  ':'')+(cur+1)+' OF '+n,lx,m+k*10,k*32,'Sans',t.sub,'left',true);
  const tw=wide?(med('photo')?W*.5-lx+m:W-lx-m):W-lx-m;
  const hh=rich('t','Title',it.t,lx,m+k*60,tw,tile-k*60,k*(wide?130:96),'Bricolage',t.fg,t.acc,'left');void hh;
  const by=m+tile+k*60;
  if(med('photo')&&wide)blk('photo','Photo',W*.56,by-k*20,W*.44-m,H-by-m*1.2,()=>fill('photo',W*.56,by-k*20,W*.44-m,H-by-m*1.2,k*30),{text:false});
  else if(med('photo'))blk('photo','Photo',m,H*.62,W-m*2,H*.26,()=>fill('photo',m,H*.62,W-m*2,H*.26,k*30),{text:false});
  rich('b','Words',it.b,m,by,wide&&med('photo')?W*.5-m:W-m*2,(wide?H-by-m*1.6:H*.62-by-k*30),k*(wide?76:60),'Sans',t.fg,t.acc,'left',{bold:false,lh:1.3});
  const bw=W-m*2,by2=H-m*.8;blk('prog','Progress',m,by2-k*6,bw,k*12,()=>{g.fillStyle='rgba(127,127,127,.28)';rr(m,by2-k*6,bw,k*12,k*6);g.fill();g.fillStyle=t.acc;rr(m,by2-k*6,bw*(cur+1)/n,k*12,k*6);g.fill()},{text:false});
  line1('brand','Brand',s.brand,W-m,by2-k*60,k*28,'Sans',t.sub,'right',true)},
 {act(a){if(a==='all'){const s=this.s;saveAll(this,Math.max(1,items(s.list).length),i=>{s.cur=i},'deck')}}});

/* ================= THUMBNAILS AND COVERS ================= */
mk('th_youtube','YouTube Thumbnail','1920x1080',{th:'sunset',accOn:true,acc:'#ffe500',words:'I tried *this* for 30 days',side:'right',arrow:true,badge:'',outline:true},
 function(){const s=this.s;return sec('Photo',FB('face','Add photo of you (cut out works best)')+'<a class="btn" href="/studio.html#sticker" style="text-decoration:none">✂️ Cut out your photo first</a>'+PL('side','Photo side',{left:'Left',right:'Right'},s.side)+FB('bgp','Add background photo (optional)'))
  +sec('Words',TX('words','Big words (keep it to 3 to 5)',s.words,2)+hint(HELP)+TG('outline','Thick outline on words',s.outline)+TX('badge','Corner badge (optional)',s.badge)+TG('arrow','Arrow',s.arrow))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),R=s.side==='right';paint(t);
  if(med('bgp')){blk('bgp','Background',0,0,W,H,()=>{fill('bgp',0,0,W,H,0);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,H)},{text:false})}
  else{g.save();g.globalAlpha=.16;g.fillStyle='#fff';for(let i=0;i<10;i++){g.beginPath();g.moveTo(W*(R?.62:.38),H*.5);const a=i/10*Math.PI*2;g.lineTo(W*(R?.62:.38)+Math.cos(a)*W,H*.5+Math.sin(a)*W);g.lineTo(W*(R?.62:.38)+Math.cos(a+.18)*W,H*.5+Math.sin(a+.18)*W);g.closePath();g.fill()}g.restore()}
  const fw=W*.46,fx=R?W-fw:0;blk('face','Photo',fx,H*.04,fw,H*.96,()=>{const m=med('face');if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,sc=Math.max(fw/mw,H*.96/mh)*.98;g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=k*40;g.drawImage(m,fx+(fw-mw*sc)/2,H-mh*sc,mw*sc,mh*sc);g.restore()}else fill('face',fx+fw*.1,H*.12,fw*.8,H*.8,k*40,'Add photo')},{text:false});
  const tx=R?k*70:fw+k*20,tw=W-fw-k*90;
  rich('words','Big words',String(s.words).toUpperCase(),tx,k*60,tw,H*.66,k*250,'Anton','#fff',t.acc,'left',{vmid:true,lh:1.0,stroke:s.outline?.16:0,strokeCol:'#000'});
  if(s.arrow){const ax=R?W-fw-k*40:fw+k*40,ay=H*.8,d=R?1:-1;blk('arrow','Arrow',ax-(R?k*230:0),ay-k*80,k*230,k*190,()=>{g.save();g.strokeStyle=t.acc;g.lineWidth=k*26;g.lineCap='round';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=k*14;
   g.beginPath();g.moveTo(ax-d*k*210,ay-k*60);g.quadraticCurveTo(ax-d*k*120,ay+k*80,ax-d*k*10,ay+k*40);g.stroke();g.beginPath();g.moveTo(ax-d*k*70,ay+k*0);g.lineTo(ax-d*k*6,ay+k*42);g.lineTo(ax-d*k*72,ay+k*92);g.stroke();g.restore()},{text:false})}
  if(s.badge){const bx=R?k*60:W-k*60;pill('badge','Badge',s.badge,bx,k*50,k*54,'#e01b24','#fff',R?'left':'right')}});

mk('th_vs','Versus Thumbnail','1920x1080',{th:'ink',accOn:false,acc:'#ffe500',l:'CHEAP',r:'EXPENSIVE',vs:'VS',lc:'#2563eb',rc:'#e01b24'},
 function(){const s=this.s;return sec('Photos',FB('pl','Add left photo')+FB('pr','Add right photo'))+sec('Words',TX('l','Left word',s.l)+TX('r','Right word',s.r)+TX('vs','Middle word',s.vs))+sec('Colours',C('lc','Left colour',s.lc)+C('rc','Right colour',s.rc)+THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),sl=W*.06;paint(t);
  const half=(side)=>{g.beginPath();if(!side){g.moveTo(0,0);g.lineTo(W/2+sl,0);g.lineTo(W/2-sl,H);g.lineTo(0,H)}else{g.moveTo(W/2+sl,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(W/2-sl,H)}g.closePath()};
  [['pl',0,s.lc],['pr',1,s.rc]].forEach(([key,side,col])=>{blk(key,side?'Right photo':'Left photo',side?W/2-sl:0,0,W/2+sl,H,()=>{g.save();half(side);g.fillStyle=col;g.fill();g.clip();const m=med(key);
   if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,f=pfit(mw,mh,side?W/2-sl:0,0,W/2+sl,H);g.globalAlpha=.92;g.drawImage(m,f[0],f[1],f[2],f[3]);g.globalAlpha=1}
   else if(!EXP){g.fillStyle='rgba(255,255,255,.8)';g.font=fnt(k*48,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(side?'Add right photo':'Add left photo',side?W*.75:W*.25,H*.45)}
   const gr=g.createLinearGradient(0,H*.55,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.65)');g.fillStyle=gr;g.fillRect(0,H*.55,W,H*.45);g.restore()},{text:false})});
  g.save();g.strokeStyle=t.acc;g.lineWidth=k*14;g.beginPath();g.moveTo(W/2+sl,0);g.lineTo(W/2-sl,H);g.stroke();g.restore();
  [[s.l,W*.25,'l'],[s.r,W*.75,'r']].forEach(([w,cx,key])=>{let fs=k*170;g.font=fnt(fs,'Anton');while(g.measureText(w).width>W*.42&&fs>40){fs-=6;g.font=fnt(fs,'Anton')}
   blk(key,'Word',cx-W*.21,H-k*80-fs,W*.42,fs,()=>{g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='bottom';g.lineJoin='round';g.lineWidth=fs*.14;g.strokeStyle='#000';g.strokeText(w,cx,H-k*70);g.fillStyle='#fff';g.fillText(w,cx,H-k*70)})});
  const r=k*150;blk('vs','Middle',W/2-r,H*.42-r,r*2,r*2,()=>{g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=k*30;g.fillStyle=t.acc;g.beginPath();g.arc(W/2,H*.42,r,0,7);g.fill();g.restore();g.fillStyle='#111';g.font=fnt(r*.95,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.vs,W/2,H*.42+r*.05)})});

mk('th_link','Link Cover','1200x630',{th:'paper',accOn:false,acc:'#ff5a36',site:'umacut.online',title:'Make videos people *watch to the end*',sub:'Teleprompter, captions and templates in one app',brand:'Umacut',frame:'card'},
 function(){const s=this.s;return sec('Words',TX('brand','Name',s.brand)+TX('title','Title',s.title,2)+hint(HELP)+TX('sub','Short line',s.sub,2)+TX('site','Website',s.site))+sec('Pictures',FB('logo','Add your logo (optional)')+FB('shot','Add screenshot or photo (optional)')+PL('frame','Picture style',{card:'Card',phone:'Phone'},s.frame))+sec('Look',THEME(s))+hint('1200 x 630 is the size WhatsApp, X, LinkedIn and Facebook show when you share a link.')},
 function(){const s=this.s,t=th(s),k=K(),m=k*70,wide=WIDE(),hasS=!!med('shot');paint(t);
  g.save();g.globalAlpha=.22;[[.95,.1,.45,t.acc],[.75,1.05,.35,t.sub]].forEach(([x,y,r,c])=>{const gr=g.createRadialGradient(W*x,H*y,0,W*x,H*y,W*r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)});g.restore();
  const lg=k*70;if(med('logo'))blk('logo','Logo',m,m,lg,lg,()=>fill('logo',m,m,lg,lg,k*16),{text:false});
  line1('brand','Name',s.brand,m+(med('logo')?lg+k*20:0),m+lg/2-k*30,k*56,'Bricolage',t.fg,'left',true);
  const tw=wide&&hasS?W*.52:W-m*2;
  const hh=rich('title','Title',s.title,m,m+lg+k*40,tw,H*(wide?.46:.3),k*(wide?130:110),'Bricolage',t.fg,t.acc,'left',{lh:1.04});
  rich('sub','Short line',s.sub,m,m+lg+k*60+hh,tw,H*.16,k*46,'Sans',t.sub,t.acc,'left',{bold:false,lh:1.3});
  if(hasS&&s.frame==='phone'){const ph=wide?H*1.02:H*.5,pw=ph*.49,px=wide?W*.7:W/2-pw/2,py=wide?H*.1:H*.52,f=k*14;blk('shot','Picture',px,py,pw,ph,()=>{g.save();g.translate(px+pw/2,py+ph/2);g.rotate(wide?-.06:0);g.translate(-px-pw/2,-py-ph/2);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=k*50;g.fillStyle='#111';rr(px,py,pw,ph,pw*.16);g.fill();g.shadowColor='transparent';fill('shot',px+f,py+f,pw-f*2,ph-f*2,pw*.13);g.restore()},{text:false})}
  else if(hasS){const sx=wide?W*.6:m,sy=wide?m*1.3:H*.58,sw=wide?W*.4:W-m*2,sh=wide?H-m*1.3:H*.42;blk('shot','Picture',sx,sy,sw,sh,()=>{g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=k*40;g.fillStyle=t.card;rr(sx,sy,sw+k*60,sh+k*60,k*26);g.fill();g.restore();fill('shot',sx+k*12,sy+k*12,sw+k*40,sh+k*40,k*18)},{text:false})}
  line1('site','Website',s.site,m,H-m*.6-k*44,k*42,'Sans',t.sub,'left',true)});

mk('th_episode','Episode Cover','1080x1080',{th:'grape',accOn:false,acc:'#ffcc33',show:'The Creator Talk',ep:'EP 12',title:'How to get your *first 1,000* followers',guest:'with Your Guest'},
 function(){const s=this.s;return sec('Words',TX('show','Show name',s.show)+TX('ep','Episode',s.ep)+TX('title','Title',s.title,2)+hint(HELP)+TX('guest','Guest line',s.guest))+sec('Photo',FB('face','Add guest photo'))+sec('Look',THEME(s))},
 function(){const s=this.s,t=th(s),k=K(),m=k*80;paint(t);grain(.05);
  const r=W*.27,cx=W-m-r,cy=H*.36;blk('face','Photo',cx-r,cy-r,r*2,r*2,()=>{g.save();g.strokeStyle=t.acc;g.lineWidth=k*14;g.beginPath();g.arc(cx,cy,r+k*14,0,7);g.stroke();g.restore();fill('face',cx-r,cy-r,r*2,r*2,r,'Add photo')},{text:false});
  line1('show','Show',s.show?String(s.show).toUpperCase():'',m,m,k*32,'Sans',t.sub,'left',true);
  pill('ep','Episode',s.ep,m,m+k*64,k*34,t.acc,inkOn(t,t.acc),'left');
  const hh=rich('title','Title',s.title,m,H*.66,W-m*2,H*.22,k*88,'Bricolage',t.fg,t.acc,'left');
  line1('guest','Guest',s.guest,m,H*.66+hh+k*24,k*36,'Sans',t.sub,'left',false)});
})();
