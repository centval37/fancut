/* Umacut Studio: Content ideas. Popular short-video layouts: you on camera with panels, lists, tables and cards.
   Every panel takes a video or a photo. Save makes a video with sound when a video is added, or a picture when not. */
(function(){
const U=()=>W/1080,M=k=>(T.v&&T.v[k])||(T.im&&T.im[k]);
const LN=t=>String(t||'').split('\n').filter(l=>l.trim());
const SP=l=>String(l).split('|').map(x=>x.trim());
function bgG(a,b,horiz){const gr=g.createLinearGradient(0,0,horiz?W:0,horiz?0:H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H)}
function full(k,label){blk(k,label||'Your video',0,0,W,H,()=>vidBox(M(k),0,0,W,H,'Add your video'),{text:false})}
function sh(c,b,y){g.shadowColor=c;g.shadowBlur=b;g.shadowOffsetY=y||0}
function nosh(){g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0}
/* media box with rounded corners, soft shadow and optional border */
function media(k,x,y,w,h,r,o){o=o||{};const u=U();
  if(o.shadow!==false){g.save();sh(o.sc||'rgba(0,0,0,.35)',o.sb||u*44,o.sy!=null?o.sy:u*18);g.fillStyle='#111';rr(x,y,w,h,r);g.fill();g.restore()}
  g.save();rr(x,y,w,h,r);g.clip();vidBox(M(k),x,y,w,h,o.ph||'Add video');g.restore();
  if(o.bw){g.lineWidth=o.bw;g.strokeStyle=o.bc||'#fff';rr(x,y,w,h,r);g.stroke()}}
function panel(k,label,x,y,w,h,r,o){blk(k,label,x,y,w,h,()=>media(k,x,y,w,h,r,o),{text:false})}
function tx(t,x,y,fs,font,col,align,base,bold){g.font=fnt(fs,font,bold);g.fillStyle=col;g.textAlign=align||'center';g.textBaseline=base||'middle';g.fillText(t,x,y)}
function fitT(t,x,y,maxW,fs,font,col,align,bold){fs=fitFont(String(t),maxW,fs,font,bold,fs*.35);tx(t,x,y,fs,font,col,align,'middle',bold);return fs}
/* a label with a rounded box behind it; returns its width */
function pill(t,x,y,fs,bg,fg,o){o=o||{};const u=U();g.font=fnt(fs,o.font||'Sans',o.bold!==false);const px=o.px!=null?o.px:fs*.7,h=o.h||fs*1.7,w=Math.min(o.max||1e9,g.measureText(t).width+px*2),x0=o.align==='left'?x:o.align==='right'?x-w:x-w/2;
  if(o.shadow){g.save();sh('rgba(0,0,0,.35)',u*24,u*8);g.fillStyle=bg;rr(x0,y-h/2,w,h,o.r!=null?o.r:h/2);g.fill();g.restore()}
  g.fillStyle=bg;rr(x0,y-h/2,w,h,o.r!=null?o.r:h/2);g.fill();if(o.stroke){g.lineWidth=o.stroke;g.strokeStyle=o.sc||'#fff';g.stroke()}
  tx(t,x0+w/2,y+fs*.04,fs,o.font||'Sans',fg,'center','middle',o.bold!==false);return w}
/* text with *starred* words in a second colour (mode 'col') or on a box (mode 'box'); returns block height */
function hl(t,cx,cy,maxW,fs,font,bold,col,hc,mode,o){o=o||{};g.font=fnt(fs,font,bold);const raw=String(t).split(/\s+/).filter(Boolean);let on=false;const ws=[];
  raw.forEach(r=>{const s=r.startsWith('*'),e=r.endsWith('*')&&r.length>1;if(s)on=true;ws.push({t:r.replace(/\*/g,''),h:on});if(e||(s&&r.length>1&&r.endsWith('*')))on=false});
  const sp=g.measureText(' ').width,L=[[]];let lw=0;ws.forEach(w=>{const ww=g.measureText(w.t).width;if(lw+ww>maxW&&L[L.length-1].length){L.push([]);lw=0}L[L.length-1].push(w);lw+=ww+sp});
  const lh=fs*(o.lh||1.12),top=o.top!=null?o.top:cy-(L.length-1)*lh/2;g.textBaseline='middle';g.textAlign='left';
  L.forEach((ln,i)=>{const tw=ln.reduce((a,w)=>a+g.measureText(w.t).width,0)+sp*(ln.length-1);let x=o.align==='left'?cx:cx-tw/2;const y=top+i*lh;
    ln.forEach(w=>{const ww=g.measureText(w.t).width;if(w.h&&mode==='box'){g.fillStyle=hc;rr(x-fs*.12,y-fs*.58,ww+fs*.24,fs*1.12,fs*.12);g.fill();g.fillStyle=o.hlt||'#fff'}else g.fillStyle=w.h?hc:col;
      if(o.stroke){g.lineJoin='round';g.lineWidth=fs*o.stroke;g.strokeStyle=o.sc||'#000';g.strokeText(w.t,x,y)}g.fillText(w.t,x,y);x+=ww+sp})});
  return L.length*lh}
function caption(s,u,y,maxW){if(s.cap&&s.cap.trim())blk('cap','Caption',u*60,y-u*90,W-u*120,u*180,()=>capText(s.cap,W/2,y,maxW||W-u*140,u*(s.size||9)*7.2,s.hl||'#ffd23f'))}
function check(cx,cy,r,on,c){g.fillStyle=on?(c||'#22c55e'):'rgba(255,255,255,.18)';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();if(on){g.strokeStyle='#fff';g.lineWidth=r*.28;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(cx-r*.45,cy);g.lineTo(cx-r*.1,cy+r*.38);g.lineTo(cx+r*.5,cy-r*.35);g.stroke()}}
function cross(cx,cy,r,on,c){g.fillStyle=c||'#ef4444';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=r*.28;g.lineCap='round';g.beginPath();g.moveTo(cx-r*.38,cy-r*.38);g.lineTo(cx+r*.38,cy+r*.38);g.moveTo(cx+r*.38,cy-r*.38);g.lineTo(cx-r*.38,cy+r*.38);g.stroke()}
function eye(cx,cy,r){g.save();g.fillStyle='#fff';g.beginPath();g.ellipse(cx,cy,r,r*.62,0,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(cx,cy,r*.4,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(cx+r*.14,cy-r*.14,r*.12,0,7);g.fill();g.restore()}
function phone(k,x,y,w,h,u){g.save();sh('rgba(0,0,0,.45)',u*50,u*24);g.fillStyle='#0d0d0f';rr(x,y,w,h,w*.14);g.fill();g.restore();
  g.fillStyle='#2b2b30';rr(x+u*3,y+u*3,w-u*6,h-u*6,w*.135);g.fill();const b=w*.045;media(k,x+b,y+b,w-b*2,h-b*2,w*.11,{shadow:false});
  g.fillStyle='#000';rr(x+w*.36,y+b+w*.03,w*.28,w*.075,w*.04);g.fill()}
function today(){const d=new Date();return [String(d.getDate()).padStart(2,'0'),['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()]]}
const CAPW=[['cap','Caption (put *stars* around words to colour them)',2]];
/* template maker: media = [[key,label]], words = [[key,label,rows]], cols = [[key,label]] */
function ci(id,name,d){TPL[id]={name,fmt:d.fmt||'1080x1920',cm:1,im:{},v:{},maxImg:1800,s:d.s,
  ui(){const s=this.s;let h='';
    if(d.words)h+=sec('Words',d.words.map(w=>TX(w[0],w[1],s[w[0]],w[2]||1)).join('')+(d.note?'<p class="hint" style="margin:4px 0 0;font-size:12px;opacity:.7">'+d.note+'</p>':''));
    if(d.media)h+=sec('Videos and photos',d.media.map(m=>VB(m[0],m[1])).join('')+AB('rmvid','Remove videos'));
    if(d.ctl)h+=d.ctl(s);
    if(d.cols)h+=sec('Colours',d.cols.map(c=>C(c[0],c[1],s[c[0]])).join(''));
    return h+PB()},
  act:d.act||cmAct,down:d.down,move:d.move,up:d.up,draw(){d.draw.call(this,this.s,U())}}}
const CI=window.CI_IDS=[];const add=(id,name,d)=>{CI.push(id);ci(id,name,d)};

/* ================= 1. Skill list beside you ================= */
add('ci_master','Skill List',{s:{role:'Paid Media Specialist',head:'MASTER THESE',items:'Campaign objectives\nAudience targeting\nAd copy\nAd creative\nKeyword targeting\nBudget pacing\nBidding\nConversion tracking\nUTM parameters\nA/B testing\nROAS\nReporting',nb:'#111111'},
 words:[['role','Top label'],['head','List title'],['items','List (one per line)',8]],media:[['me','Add or record your video']],cols:[['nb','Number boxes']],
 draw(s,u){full('me');const L=LN(s.items).slice(0,16);
  if(s.role.trim())blk('role','Top label',u*470,u*300,u*580,u*110,()=>{g.save();sh('rgba(0,0,0,.3)',u*20,u*6);g.fillStyle='#fff';rr(u*470,u*300,u*580,u*110,u*18);g.fill();g.restore();fitT(s.role,u*760,u*356,u*530,u*60,'Sans','#111','center',true)});
  const rh=Math.min(u*76,(H*.5)/Math.max(1,L.length)),y0=u*480;
  blk('list','List',u*36,y0,u*470,u*92+L.length*rh,()=>{g.save();sh('rgba(0,0,0,.25)',u*16,u*6);g.fillStyle='#fff';rr(u*36,y0,u*470,u*82,u*14);g.fill();g.restore();fitT(s.head,u*271,y0+u*42,u*420,u*56,'Sans','#111','center',true);
   L.forEach((l,i)=>{const y=y0+u*92+i*rh;g.fillStyle=s.nb;rr(u*36,y,u*90,rh-u*8,u*8);g.fill();tx(String(i+1).padStart(2,'0'),u*81,y+(rh-u*8)/2,rh*.42,'Sans','#fff','center','middle',true);
    g.fillStyle='#fff';rr(u*130,y,u*376,rh-u*8,u*8);g.fill();fitT(l,u*318,y+(rh-u*8)/2,u*350,rh*.46,'Sans','#111','center',true)})})}});
add('ci_master2','Skill Checklist',{s:{title:'Skills that pay in 2027',items:'+Copywriting\n+Video editing\n+Basic design\nSales calls\n+Prompting AI\nEmail marketing\nAnalytics\n+Public speaking',acc:'#22c55e',cap:'How many do *you* have?',hl:'#22c55e',size:9},
 words:[['title','Title'],['items','Skills (one per line, start with + to tick it)',8]].concat(CAPW),media:[['me','Add or record your video']],cols:[['acc','Tick colour'],['hl','Caption colour']],
 draw(s,u){full('me');const L=LN(s.items).slice(0,12),done=L.filter(l=>l.trim()[0]==='+').length,rows=Math.ceil(L.length/2),ch=u*250+rows*u*86,y0=u*150;
  blk('card','Checklist card',u*50,y0,W-u*100,ch,()=>{g.save();sh('rgba(0,0,0,.4)',u*40,u*14);g.fillStyle='rgba(12,14,20,.86)';rr(u*50,y0,W-u*100,ch,u*40);g.fill();g.restore();
   fitT(s.title,W/2,y0+u*80,W-u*180,u*64,'Bricolage','#fff','center');const bw=W-u*200,p=L.length?done/L.length:0;g.fillStyle='rgba(255,255,255,.14)';rr(u*100,y0+u*140,bw,u*22,u*11);g.fill();g.fillStyle=s.acc;rr(u*100,y0+u*140,Math.max(u*22,bw*p),u*22,u*11);g.fill();
   tx(done+' / '+L.length+' learned',u*100,y0+u*196,u*32,'Sans','rgba(255,255,255,.75)','left','middle',true);
   L.forEach((l,i)=>{const on=l.trim()[0]==='+',t=l.trim().replace(/^\+\s*/,''),c=i%2,r=Math.floor(i/2),x=u*100+c*(bw/2),y=y0+u*270+r*u*86;check(x+u*24,y,u*24,on,s.acc);fitT(t,x+u*64,y,bw/2-u*80,u*38,'Sans',on?'#fff':'rgba(255,255,255,.6)','left',true)})});
  caption(s,u,H*.86)}});

/* ================= 2. Numbered list with a phone ================= */
add('ci_fxlist','List + Phone',{s:{title:'*17* video effects\nyou can create',items:'orbit\ncouch wall\nui world\nframe break\ndigital zoom\nphone mockup\nchecklist\nheadline wall\nzoom-through cut\nchart grow\npull-back reveal\npaper cut\ndoodle boil\nvertigo\ncover story\nglass type',cur:'2',hl:'#ffd23f',label:'selling a course'},
 words:[['title','Title (put *stars* around a word to colour it)',2],['items','List (one per line)',8],['cur','Highlight item number'],['label','Words on the phone']],media:[['me','Add or record your video'],['src','Add the clip on the phone']],cols:[['hl','Highlight colour']],
 draw(s,u){full('me');g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,0,W,H);const T2=LN(s.title);
  blk('title','Title',u*60,u*210,W-u*120,T2.length*u*84,()=>T2.forEach((l,i)=>hl(l,W/2,u*250+i*u*84,W-u*120,u*76,'Sans',true,'#fff',s.hl,'col',{stroke:.0})));
  const L=LN(s.items).slice(0,18),half=Math.ceil(L.length/2),cur=(+s.cur||0)-1,y0=u*250+T2.length*u*84;
  [0,1].forEach(c=>{const part=L.slice(c*half,(c+1)*half),x=c?W*.55:u*60,bh=u*30+part.length*u*46;
   blk('list'+c,'List '+(c+1),x,y0,W*.4,bh,()=>{g.fillStyle='rgba(20,20,24,.55)';rr(x,y0,W*.4,bh,u*16);g.fill();part.forEach((l,i)=>{const n=c*half+i,y=y0+u*38+i*u*46,on=n===cur;
    tx(String(n+1).padStart(2,'0'),x+u*20,y,u*26,'Sans','rgba(255,255,255,.5)','left','middle',true);fitT(l,x+u*68,y,W*.4-u*84,u*34,'Sans',on?s.hl:'rgba(255,255,255,.88)','left',true)})})});
  const pw=u*400,ph=u*780,px=(W-pw)/2,py=H-ph-u*170;blk('phone','Phone',px,py,pw,ph,()=>{phone('src',px,py,pw,ph,u);if(s.label.trim())capText(s.label,W/2,py+ph*.62,pw-u*60,u*50,s.hl)},{text:true})}});
add('ci_phone','Phone Showcase',{s:{cap:'I built this in *one* weekend',label:'Day 1 vs Day 30',bg1:'#f4f1ea',bg2:'#dfe7f1',hl:'#7b5cff'},
 words:[['cap','Top line (put *stars* around words to colour them)',2],['label','Label under the phone']],media:[['src','Add the clip on the phone'],['me','Add or record your video']],cols:[['bg1','Background top'],['bg2','Background bottom'],['hl','Highlight']],
 draw(s,u){bgG(s.bg1,s.bg2);blk('cap','Top line',u*60,u*150,W-u*120,u*220,()=>hl(s.cap,W/2,u*260,W-u*140,u*84,'Bricolage',false,'#111',s.hl,'col'));
  const pw=u*560,ph=u*1100,px=(W-pw)/2,py=u*420;blk('phone','Phone',px,py,pw,ph,()=>{g.save();sh(s.hl+'55',u*120,0);g.fillStyle=s.hl+'22';g.beginPath();g.ellipse(W/2,py+ph/2,pw*.8,ph*.55,0,0,7);g.fill();g.restore();phone('src',px,py,pw,ph,u)},{text:false});
  if(s.label.trim())blk('label','Label',u*200,py+ph+u*40,W-u*400,u*90,()=>pill(s.label,W/2,py+ph+u*85,u*40,'#111','#fff',{shadow:true}));
  const r=u*150;blk('me','You',W-r*2-u*50,H-r*2-u*60,r*2,r*2,()=>{g.save();sh('rgba(0,0,0,.35)',u*30,u*10);g.fillStyle='#fff';g.beginPath();g.arc(W-r-u*50,H-r-u*60,r+u*10,0,7);g.fill();g.restore();g.save();g.beginPath();g.arc(W-r-u*50,H-r-u*60,r,0,7);g.clip();vidBox(M('me'),W-r*2-u*50,H-r*2-u*60,r*2,r*2,'You');g.restore()},{text:false})}});

/* ================= 3. Post card over a clip ================= */
function postHead(s,u,x,y,dark){const r=u*62;g.save();g.beginPath();g.arc(x+r,y+r,r,0,7);g.clip();if(M('av'))cover(M('av'),x,y,r*2,r*2);else{g.fillStyle=dark?'#333':'#d9dde3';g.fillRect(x,y,r*2,r*2);tx((s.name||'?')[0],x+r,y+r,u*56,'Sans',dark?'#fff':'#555','center','middle',true)}g.restore();
  g.font=fnt(u*50,'Sans',true);const nw=Math.min(g.measureText(s.name).width,W-u*420);fitT(s.name,x+r*2+u*28,y+r*.62,W-u*420,u*50,'Sans',dark?'#fff':'#0f1419','left',true);
  if(s.tick){const cx=x+r*2+u*28+nw+u*34,cy=y+r*.62;g.fillStyle='#1d9bf0';g.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr2=i%2?u*21:u*25;g.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2)}g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=u*5;g.lineCap='round';g.beginPath();g.moveTo(cx-u*9,cy);g.lineTo(cx-u*2,cy+u*7);g.lineTo(cx+u*10,cy-u*7);g.stroke()}
  tx(s.handle,x+r*2+u*28,y+r*1.42,u*40,'Sans','#71767b','left','middle')}
const POSTW=[['name','Name'],['handle','Handle'],['text','Post text',3]];
add('ci_post','Post Over Clip',{s:{name:'Your Name',handle:'@yourname',text:'"Your body, your choice."',tick:true,cap:'',size:9,hl:'#ffd23f'},
 words:POSTW.concat([['cap','Caption on the clip (put *stars* around words)',2]]),media:[['src','Add the clip'],['av','Add profile photo']],ctl:s=>sec('Badge',TG('tick','Blue tick',s.tick)),
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);blk('head','Name',u*24,u*420,W-u*48,u*140,()=>postHead(s,u,u*24,u*420,false));
  g.font=fnt(u*56,'Sans');const L=wrap(s.text,W-u*60),th=L.length*u*70;blk('text','Post text',u*24,u*600,W-u*48,th,()=>{g.fillStyle='#0f1419';g.textAlign='left';g.textBaseline='top';g.font=fnt(u*56,'Sans');L.forEach((l,i)=>g.fillText(l,u*28,u*600+i*u*70))});
  const my=u*640+th,mh=Math.min(u*1150,H-my-u*200);panel('src','Clip',u*24,my,W-u*48,mh,u*40,{shadow:false,bw:u*2,bc:'#e1e4e8'});
  if(s.cap.trim())blk('cap','Caption',u*60,my+mh*.7,W-u*120,mh*.3,()=>capText(s.cap,W/2,my+mh*.84,W-u*180,u*84,s.hl))}});
add('ci_post2','Post + Your Reaction',{s:{name:'Your Name',handle:'@yourname',text:'Nobody is ready for what AI will do to video editing in 2027.',tick:true,cap:'Here is why he is *right*',size:9,hl:'#1d9bf0'},
 words:POSTW.concat(CAPW),media:[['me','Add or record your video'],['src','Add a picture for the post'],['av','Add profile photo']],ctl:s=>sec('Badge',TG('tick','Blue tick',s.tick)),cols:[['hl','Caption colour']],
 draw(s,u){full('me');const x=u*50,y=u*170,w=W-u*100;g.font=fnt(u*48,'Sans');const L=wrap(s.text,w-u*90),has=!!M('src'),ph=has?u*420:0,ch=u*230+L.length*u*62+ph;
  blk('card','Post card',x,y,w,ch,()=>{g.save();sh('rgba(0,0,0,.45)',u*50,u*18);g.fillStyle='#15181c';rr(x,y,w,ch,u*42);g.fill();g.restore();postHead(s,u,x+u*40,y+u*40,true);
   g.fillStyle='#e7e9ea';g.font=fnt(u*48,'Sans');g.textAlign='left';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,x+u*44,y+u*200+i*u*62));if(has)media('src',x+u*40,y+u*210+L.length*u*62,w-u*80,ph-u*10,u*28,{shadow:false})});
  caption(s,u,H*.82)}});

/* ================= 4. Ranking table filled row by row ================= */
add('ci_rank','Fill-In Ranking',{s:{title:'WHICH CAR BRAND\nFAILS THE HARDEST?',rows:'Toyota|No common issues\nFord|Mechanical issues\nChevrolet|Electrical issues\nNissan|\nJeep|\nBMW|\nMercedes|\nHyundai|\nKia|\nVolkswagen|',col:'#7CFC6A',big:''},
 words:[['title','Title',2],['rows','Rows: name | answer (leave the answer empty to fill later)',8],['big','Big number at the bottom (optional)']],media:[['me','Add or record your video']],cols:[['col','Answer colour']],
 draw(s,u){full('me');const T2=LN(s.title);blk('title','Title',u*190,u*160,W-u*380,T2.length*u*70+u*30,()=>{g.fillStyle='#fff';rr(u*190,u*160,W-u*380,T2.length*u*70+u*30,u*14);g.fill();T2.forEach((l,i)=>fitT(l,W/2,u*212+i*u*70,W-u*430,u*58,'Sans','#111','center',true))});
  const R=LN(s.rows).slice(0,14),rh=Math.min(u*86,(H*.5)/Math.max(1,R.length)),y0=H*.42,x=u*130,w=W-u*260;
  blk('table','Table',x,y0,w,R.length*rh+u*16,()=>{g.fillStyle='rgba(14,16,20,.88)';rr(x,y0,w,R.length*rh+u*16,u*22);g.fill();
   R.forEach((r,i)=>{const [n,a]=SP(r),y=y0+u*8+i*rh;g.fillStyle='rgba(255,255,255,.07)';rr(x+u*10,y+u*4,u*150,rh-u*8,u*10);g.fill();fitT(n,x+u*85,y+rh/2,u*136,rh*.34,'Sans','#fff','center',true);
    g.fillStyle='rgba(255,255,255,.05)';rr(x+u*170,y+u*4,w-u*180,rh-u*8,u*10);g.fill();if(a)fitT(a.toUpperCase(),x+u*170+(w-u*180)/2,y+rh/2,w-u*220,rh*.36,'Sans',s.col,'center',true)})});
  if(s.big.trim())blk('big','Big number',0,H-u*330,W,u*260,()=>{g.save();sh('rgba(0,0,0,.5)',u*30,u*6);fitT(s.big,W/2,H-u*200,W-u*120,u*230,'Sans','#fff','center',true);g.restore()})}});
add('ci_rank2','Score Table',{s:{title:'Phones that last the longest',rows:'Brand A|9|Built to last\nBrand B|8|Great updates\nBrand C|6|Battery fades\nBrand D|4|Screen issues\nBrand E|2|Avoid',cap:'Number *one* surprised me',size:8,hl:'#ffd23f'},
 words:[['title','Title',2],['rows','Rows: name | score out of 10 | verdict',7]].concat(CAPW),media:[['me','Add or record your video']],
 draw(s,u){full('me');const R=LN(s.rows).slice(0,9),x=u*50,w=W-u*100,y0=u*160,rh=u*118,ch=u*170+R.length*rh;
  blk('card','Score card',x,y0,w,ch,()=>{g.save();sh('rgba(0,0,0,.35)',u*40,u*14);g.fillStyle='#fff';rr(x,y0,w,ch,u*40);g.fill();g.restore();fitT(s.title,W/2,y0+u*80,w-u*80,u*58,'Bricolage','#111','center');
   R.forEach((r,i)=>{const [n,sc,v]=SP(r),k=Math.max(0,Math.min(10,+sc||0)),c=k>=7?'#16a34a':k>=4?'#f59e0b':'#ef4444',y=y0+u*150+i*rh;
    tx(String(i+1),x+u*50,y+rh/2,u*44,'Anton',c,'center');fitT(n,x+u*100,y+rh*.34,u*330,u*40,'Sans','#111','left',true);tx(v||'',x+u*100,y+rh*.72,u*30,'Sans','#6b7280','left');
    const bx=x+u*450,bw=w-u*620;g.fillStyle='#eef0f3';rr(bx,y+rh/2-u*16,bw,u*32,u*16);g.fill();g.fillStyle=c;rr(bx,y+rh/2-u*16,Math.max(u*32,bw*k/10),u*32,u*16);g.fill();pill(k+'/10',x+w-u*80,y+rh/2,u*34,c,'#fff');
    if(i<R.length-1){g.fillStyle='#eef0f3';g.fillRect(x+u*40,y+rh-u*2,w-u*80,u*2)}})});
  caption(s,u,H*.86)}});

/* ================= 5. Stacked clips ================= */
function rings(c1,c2,u){bgG(c1,c2);g.save();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=u*6;for(let r=u*160;r<H;r+=u*70){g.beginPath();g.arc(W/2,H/2,r,0,7);g.stroke()}g.restore()}
add('ci_stack','Two Stacked Clips',{s:{w1:'COLD',w2:'your face is visible,',bg1:'#6fa3ea',bg2:'#2f5fb8'},
 words:[['w1','Big word on the top clip'],['w2','Caption on the bottom clip']],media:[['a','Add the top clip'],['b','Add the bottom clip']],cols:[['bg1','Background light'],['bg2','Background dark']],
 draw(s,u){rings(s.bg1,s.bg2,u);const x=u*90,w=W-u*180,h=u*820;panel('a','Top clip',x,u*80,w,h,u*60,{sc:'rgba(0,0,0,.5)'});panel('b','Bottom clip',x,u*1000,w,h,u*60,{sc:'rgba(0,0,0,.5)'});
  if(s.w1.trim())blk('w1','Big word',x,u*620,w,u*240,()=>{g.save();sh('rgba(0,0,0,.6)',u*30,u*8);fitT(s.w1,W/2,u*760,w-u*80,u*200,'Anton','#fff','center');g.restore()});
  if(s.w2.trim())blk('w2','Caption',x,u*1080,w,u*110,()=>pill(s.w2,W/2,u*1135,u*48,'rgba(20,20,26,.82)','#fff',{r:u*16}))}});
add('ci_stack3','Three-Way Compare',{s:{t1:'WARM',t2:'COLD',t3:'MOODY',cap:'Same face, *three* moods',bg1:'#f7f3ec',bg2:'#e6ecf5',c1:'#f59e0b',c2:'#3b82f6',c3:'#8b5cf6',size:8,hl:'#3b82f6'},
 words:[['t1','Label 1'],['t2','Label 2'],['t3','Label 3']].concat(CAPW),media:[['a','Add clip 1'],['b','Add clip 2'],['c','Add clip 3']],cols:[['c1','Label 1 colour'],['c2','Label 2 colour'],['c3','Label 3 colour'],['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);const x=u*150,w=W-u*210,h=u*500;[['a',s.t1,s.c1],['b',s.t2,s.c2],['c',s.t3,s.c3]].forEach(([k,t,c],i)=>{const y=u*120+i*(h+u*40);panel(k,'Clip '+(i+1),x,y,w,h,u*44,{sc:'rgba(0,0,0,.22)'});
   blk('t'+(i+1),'Label '+(i+1),u*30,y+h/2-u*150,u*110,u*300,()=>{g.fillStyle=c;rr(u*30,y+h/2-u*150,u*100,u*300,u*50);g.fill();g.save();g.translate(u*80,y+h/2);g.rotate(-Math.PI/2);fitT(t,0,u*2,u*270,u*52,'Anton','#fff','center');g.restore()})});
  caption(s,u,H-u*110)}});

/* ================= 6. Colour table above you ================= */
add('ci_table','Colour Table',{s:{heads:'Beliefs|Contradiction|Result',rows:'X||\n||\n||',c1:'#f8d15c',c2:'#ee6b57',c3:'#ef8633',cap:'',size:9,hl:'#ffd23f'},
 words:[['heads','Column titles (split with |)'],['rows','Rows (split cells with |)',4]].concat(CAPW),media:[['me','Add or record your video']],cols:[['c1','Column 1'],['c2','Column 2'],['c3','Column 3']],
 draw(s,u){full('me');const hd=SP(s.heads).slice(0,3),R=LN(s.rows.replace(/^\|*$/gm,' | | ')).slice(0,6),x=u*90,w=W-u*180,cw=w/3,y=u*190,rh=u*130,th=u*130+Math.max(1,R.length)*rh,cs=[s.c1,s.c2,s.c3];
  blk('table','Table',x,y,w,th,()=>{g.save();rr(x,y,w,th,u*44);g.clip();cs.forEach((c,i)=>{g.fillStyle=c;g.fillRect(x+i*cw,y,cw+1,th)});
   g.strokeStyle='rgba(120,60,20,.35)';g.setLineDash([u*4,u*6]);g.lineWidth=u*3;for(let i=1;i<3;i++){g.beginPath();g.moveTo(x+i*cw,y);g.lineTo(x+i*cw,y+th);g.stroke()}for(let r=0;r<=R.length;r++){g.beginPath();g.moveTo(x,y+u*130+r*rh);g.lineTo(x+w,y+u*130+r*rh);g.stroke()}g.setLineDash([]);
   hd.forEach((h,i)=>{g.save();sh('rgba(0,0,0,.35)',u*8,u*3);fitT(h,x+i*cw+cw/2,y+u*68,cw-u*30,u*62,'Serif','#fff','center',true);g.restore()});
   R.forEach((r,ri)=>SP(r).slice(0,3).forEach((c,i)=>{if(c){g.save();sh('rgba(0,0,0,.3)',u*8,u*3);fitT(c,x+i*cw+cw/2,y+u*130+ri*rh+rh/2,cw-u*30,u*70,'Serif','#fff','center',true);g.restore()}}));g.restore();
   g.save();sh('rgba(0,0,0,.3)',u*40,u*14);g.restore()});
  caption(s,u,H*.82)}});
add('ci_table2','Pros vs Cons',{s:{h1:'Freelance',h2:'9 to 5',rows:'+Set your hours|-Fixed schedule\n-No steady pay|+Monthly salary\n+Unlimited income|-Capped raises\n-You find clients|+Work comes to you',cap:'Which one are *you*?',size:9,hl:'#ffd23f',c1:'#16a34a',c2:'#2563eb'},
 words:[['h1','Left title'],['h2','Right title'],['rows','Rows: left | right (start with + for a tick, - for a cross)',6]].concat(CAPW),media:[['me','Add or record your video']],cols:[['c1','Left colour'],['c2','Right colour']],
 draw(s,u){full('me');const R=LN(s.rows).slice(0,7),x=u*50,w=W-u*100,y=u*170,rh=u*104,ch=u*150+R.length*rh,cw=(w-u*60)/2;
  blk('table','Table',x,y,w,ch,()=>{g.save();sh('rgba(0,0,0,.4)',u*40,u*14);g.fillStyle='rgba(255,255,255,.95)';rr(x,y,w,ch,u*40);g.fill();g.restore();
   [[s.h1,s.c1],[s.h2,s.c2]].forEach(([t,c],i)=>pill(t,x+u*30+i*cw+cw/2+(i?u*30:0),y+u*72,u*44,c,'#fff',{max:cw-u*20}));
   R.forEach((r,ri)=>{const yy=y+u*150+ri*rh;SP(r).slice(0,2).forEach((c,i)=>{const cx=x+u*30+i*(cw+u*30),pos=c[0]==='+',neg=c[0]==='-',t=c.replace(/^[+-]\s*/,'');if(pos)check(cx+u*30,yy+rh/2,u*26,true);else if(neg)cross(cx+u*30,yy+rh/2,u*26);fitT(t,cx+u*72,yy+rh/2,cw-u*90,u*38,'Sans','#111','left',true)});
    if(ri<R.length-1){g.fillStyle='#eceef1';g.fillRect(x+u*30,yy+rh-u*1,w-u*60,u*2)}});g.fillStyle='#eceef1';g.fillRect(x+w/2-u*1,y+u*120,u*2,ch-u*150)});
  caption(s,u,H*.84)}});

/* ================= 7. Headline + explainer panels ================= */
add('ci_crash','Headline + Clip',{s:{head:'Faceless YouTube Crash',num:'8',numt:'NEW RULES',cap:'So I am gonna show you 8 new rules that faceless YouTube has now',acc:'#22c55e',bg:'#000000'},
 words:[['head','Headline'],['num','Big number'],['numt','Words next to the number'],['cap','Caption box',3]],media:[['me','Add or record your video']],cols:[['acc','Number colour'],['bg','Background']],
 draw(s,u){g.fillStyle=s.bg;g.fillRect(0,0,W,H);blk('head','Headline',u*20,u*330,W-u*40,u*130,()=>fitT(s.head,W/2,u*400,W-u*40,u*96,'Sans','#fff','center',true));
  const y=u*500,h=u*820;panel('me','Your video',0,y,W,h,0,{shadow:false});
  if(s.num.trim())blk('num','Big number',u*80,y+h*.3,W-u*160,h*.36,()=>{g.save();sh('rgba(0,0,0,.6)',u*30,u*6);g.font=fnt(u*250,'Anton');const nw=g.measureText(s.num).width;g.font=fnt(u*96,'Anton');const tw=g.measureText(s.numt).width,x0=(W-nw-tw-u*30)/2;
   tx(s.num,x0,y+h*.48,u*250,'Anton',s.acc,'left');tx(s.numt,x0+nw+u*30,y+h*.5,u*96,'Anton','#fff','left');g.fillStyle='#fff';g.fillRect(x0,y+h*.62,nw+tw+u*30,u*6);g.restore()});
  if(s.cap.trim())blk('cap','Caption box',u*60,y+h+u*60,W-u*120,u*170,()=>{g.font=fnt(u*44,'Sans',true);const L=wrap(s.cap,W-u*220).slice(0,3),bh=L.length*u*58+u*40;g.fillStyle='#2a2a2e';rr(u*80,y+h+u*60,W-u*160,bh,u*18);g.fill();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,u*110,y+h+u*82+i*u*58))})}});
add('ci_crash2','Headline + Explainer',{s:{head:'Faceless YouTube Crash',glabel:'FACELESS CHANNELS',cap:'YouTube just quietly rewrote the rules for faceless channels',acc:'#6d28d9'},
 words:[['head','Headline'],['glabel','Label on the graphic'],['cap','Caption box',3]],media:[['src','Add your clip'],['gfx','Add a graphic (optional)']],cols:[['acc','Graphic colour']],
 draw(s,u){g.fillStyle='#000';g.fillRect(0,0,W,H);blk('head','Headline',u*20,u*330,W-u*40,u*130,()=>fitT(s.head,W/2,u*400,W-u*40,u*96,'Sans','#fff','center',true));
  const y=u*500,h=u*620;blk('gfx','Graphic',0,y,W*.4,h,()=>{if(M('gfx')){media('gfx',0,y,W*.4,h,0,{shadow:false});return}g.fillStyle='#f5f6f8';g.fillRect(0,y,W*.4,h);g.strokeStyle='#e3e6ea';g.lineWidth=u*2;for(let i=0;i<12;i++){g.beginPath();g.moveTo(0,y+i*h/12);g.lineTo(W*.4,y+i*h/12+h*.08);g.stroke()}
   const cx=W*.2,cy=y+h*.42;g.fillStyle=s.acc;rr(cx-u*80,cy-u*20,u*160,u*130,u*20);g.fill();g.beginPath();g.arc(cx,cy-u*60,u*44,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(cx-u*20,cy+u*15);g.lineTo(cx+u*30,cy+u*45);g.lineTo(cx-u*20,cy+u*75);g.fill();fitT(s.glabel,cx,cy+u*170,W*.36,u*40,'Anton','#2563eb','center')});
  panel('src','Your clip',W*.4,y,W*.6,h,0,{shadow:false});
  if(s.cap.trim())blk('cap','Caption box',u*60,y+h+u*80,W-u*120,u*170,()=>{g.font=fnt(u*44,'Sans',true);const L=wrap(s.cap,W-u*220).slice(0,3),bh=L.length*u*58+u*40;g.fillStyle='#2a2a2e';rr(u*80,y+h+u*80,W-u*160,bh,u*18);g.fill();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='top';L.forEach((l,i)=>g.fillText(l,u*110,y+h+u*102+i*u*58))})}});

/* ================= 8. Profile and net worth cards ================= */
add('ci_profile','Profile Card',{s:{brand:'Rich List',rank:'#86',list:'Billionaires',place:'Nigeria 🇳🇬',name:'Full Name',role:'CEO | Company Group',v1:'$53.9B',l1:'Real Time Net Worth',d1:'as of today',n1:'#34 in the world today',v2:'$28.5B',l2:'Last Year Net Worth',d2:'as of March'},
 words:[['brand','Top bar name'],['rank','Rank'],['list','List name'],['place','Country line'],['name','Name'],['role','Role'],['v1','Big number'],['l1','Big number label'],['d1','Big number date'],['n1','Blue line'],['v2','Second number'],['l2','Second label'],['d2','Second date']],media:[['p','Add the photo']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);blk('top','Top bar',0,0,W,u*170,()=>{g.fillStyle='#111';g.fillRect(0,0,W,u*170);tx(s.brand,u*70,u*92,u*68,'Serif','#fff','left','middle',true)});
  blk('rank','Rank',0,u*170,W,u*150,()=>{tx(s.rank,u*60,u*250,u*72,'Sans','#222','left','middle',true);g.font=fnt(u*72,'Sans',true);const rw=g.measureText(s.rank).width;g.fillStyle='#ccc';g.fillRect(u*90+rw,u*210,u*3,u*80);tx(s.list,u*120+rw,u*252,u*44,'Sans','#333','left')});
  blk('place','Country',0,u*320,W,u*90,()=>tx(s.place,W/2,u*365,u*62,'Sans','#111','center','middle',true));
  const pw=u*600,ph=u*560,px=(W-pw)/2,py=u*420;g.strokeStyle='#e5e5e5';g.lineWidth=u*3;g.strokeRect(u*50,py+u*380,W-u*100,H-py-u*430);panel('p','Photo',px,py,pw,ph,0,{shadow:false,ph:'Add photo'});
  const y=py+ph+u*70;blk('tag','Profile tag',0,y-u*10,W,u*90,()=>{g.fillStyle='#111';g.fillRect(W/2-u*150,y,u*60,u*60);tx('P',W/2-u*120,y+u*32,u*44,'Serif','#fff','center','middle',true);tx('PROFILE',W/2-u*70,y+u*32,u*44,'Sans','#222','left')});
  blk('name','Name',u*60,y+u*90,W-u*120,u*150,()=>fitT(s.name,W/2,y+u*165,W-u*160,u*120,'Serif','#111','center'));blk('role','Role',u*60,y+u*240,W-u*120,u*80,()=>fitT(s.role,W/2,y+u*280,W-u*160,u*50,'Sans','#333','center'));
  [[s.v1,s.l1,s.d1,s.n1],[s.v2,s.l2,s.d2,'']].forEach(([v,l,d,n],i)=>{const yy=y+u*360+i*u*200;blk('stat'+i,'Number '+(i+1),u*60,yy,W-u*120,u*200,()=>{fitT(v,u*120,yy+u*90,u*440,i?u*96:u*120,i?'Sans':'Serif','#111','left',!!i);
   tx(l,u*600,yy+u*50,u*42,'Sans','#111','left','middle');tx(d,u*600,yy+u*105,u*36,'Sans','#888','left');if(n)tx(n,u*600,yy+u*160,u*38,'Sans','#2563eb','left')})})}});
add('ci_worth','Net Worth Reveal',{s:{name:'Full Name',role:'Founder · Company',worth:'$53.9B',change:'+$2.1B today',years:'2022|12\n2023|19\n2024|28\n2025|41\n2026|54',gold:'#e8c46a'},
 words:[['name','Name'],['role','Role'],['worth','Net worth'],['change','Change'],['years','Chart: year | value (one per line)',5]],media:[['p','Add the photo']],cols:[['gold','Gold colour']],
 draw(s,u){bgG('#0b0b0d','#1d1a12');g.save();sh(s.gold+'66',u*200,0);g.fillStyle=s.gold+'18';g.beginPath();g.arc(W/2,u*600,u*380,0,7);g.fill();g.restore();
  const r=u*270;blk('p','Photo',W/2-r,u*330,r*2,r*2,()=>{g.lineWidth=u*12;g.strokeStyle=s.gold;g.beginPath();g.arc(W/2,u*600,r+u*12,0,7);g.stroke();g.save();g.beginPath();g.arc(W/2,u*600,r,0,7);g.clip();vidBox(M('p'),W/2-r,u*330,r*2,r*2,'Add photo');g.restore()},{text:false});
  blk('name','Name',u*60,u*930,W-u*120,u*200,()=>{fitT(s.name,W/2,u*990,W-u*120,u*88,'Serif','#fff','center',true);fitT(s.role,W/2,u*1080,W-u*160,u*42,'Sans','rgba(255,255,255,.6)','center')});
  blk('worth','Net worth',u*60,u*1140,W-u*120,u*300,()=>{tx('NET WORTH',W/2,u*1150,u*34,'Sans',s.gold,'center','middle',true);g.save();sh(s.gold+'88',u*40,0);fitT(s.worth,W/2,u*1290,W-u*120,u*170,'Anton',s.gold,'center');g.restore();if(s.change.trim())pill('▲ '+s.change,W/2,u*1420,u*40,'#16a34a','#fff')});
  const Y=LN(s.years).slice(0,8).map(SP),mx=Math.max(1,...Y.map(y=>+y[1]||0)),cx=u*120,cw=W-u*240,cy=u*1520,chh=u*300;
  blk('chart','Chart',cx,cy,cw,chh+u*60,()=>{const bw=cw/Math.max(1,Y.length);Y.forEach(([yr,v],i)=>{const bh=chh*(+v||0)/mx;g.fillStyle=i===Y.length-1?s.gold:'rgba(232,196,106,.35)';rr(cx+i*bw+bw*.18,cy+chh-bh,bw*.64,bh,u*10);g.fill();tx(yr,cx+i*bw+bw/2,cy+chh+u*36,u*30,'Sans','rgba(255,255,255,.6)','center')})})}});

/* ================= 9. App cards ================= */
const UMALOGO=new Image();UMALOGO.onload=()=>{if(T&&T.id==='ci_app')draw()};UMALOGO.src='/icons/icon-512.png';
function appIcon(k,x,y,sz,col,letters,u){g.save();sh('rgba(0,0,0,.25)',sz*.18,sz*.08);g.fillStyle=col;rr(x,y,sz,sz,sz*.23);g.fill();g.restore();if(M(k)){g.save();rr(x,y,sz,sz,sz*.23);g.clip();cover(M(k),x,y,sz,sz);g.restore()}else fitT(letters,x+sz/2,y+sz/2,sz*.8,sz*.32,'Serif','#fff','center',true)}
add('ci_app','App Spotlight',{s:{app:'Umacut',short:'',col:'#4f7dff',rating:'4.4',price:'Free',cap:'',size:9,hl:'#ffd23f'},
 words:[['app','App name'],['short','Text on the icon (leave empty to use the app name)'],['rating','Rating'],['price','Price']].concat(CAPW),media:[['icon','Add the app icon (optional)']],cols:[['col','Icon colour']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);const sz=u*640,x=(W-sz)/2,y=u*420;blk('icon','App icon',x,y,sz,sz+u*120,()=>{const gr=g.createRadialGradient(W/2,y+sz+u*110,0,W/2,y+sz+u*110,u*200);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(W/2,y+sz+u*110,u*200,u*22,0,0,7);g.fill();if(!M('icon')&&!s.short.trim()&&/^umacut$/i.test(s.app.trim())&&UMALOGO.complete&&UMALOGO.naturalWidth){g.save();sh('rgba(0,0,0,.25)',sz*.18,sz*.08);rr(x,y,sz,sz,sz*.23);g.fillStyle='#fff';g.fill();g.restore();g.save();rr(x,y,sz,sz,sz*.23);g.clip();g.drawImage(UMALOGO,x,y,sz,sz);g.restore()}else appIcon('icon',x,y,sz,s.col,s.short.trim()||s.app,u)});
  blk('app','App name',u*60,u*1200,W-u*120,u*160,()=>fitT(s.app,W/2,u*1280,W-u*160,u*130,'Sans','#111','center'));
  blk('meta','Rating and price',u*60,u*1440,W-u*120,u*160,()=>{tx(s.rating+' ★',u*330,u*1490,u*62,'Sans','#222','center');tx('Ratings',u*330,u*1560,u*40,'Sans','#777','center');tx(s.price,u*760,u*1490,u*62,'Sans','#222','center');tx('Install',u*760,u*1560,u*40,'Sans','#777','center')});
  caption(s,u,u*220)}});
add('ci_apps','Top 3 Apps',{s:{title:'Apps that feel *illegal* to know',apps:'Notely|Turns voice notes into to-dos|4.8|#7c3aed\nSnapCut|Removes backgrounds in one tap|4.7|#0ea5e9\nBudgetly|Tracks every naira you spend|4.9|#16a34a',hl:'#7c3aed',bg1:'#f7f7fb',bg2:'#e9ecf6'},
 words:[['title','Title (put *stars* around words to colour them)',2],['apps','Apps: name | what it does | rating | colour',5]],media:[['i1','Add icon 1'],['i2','Add icon 2'],['i3','Add icon 3'],['me','Add your video (optional)']],cols:[['hl','Title colour'],['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);blk('title','Title',u*60,u*140,W-u*120,u*260,()=>hl(s.title,W/2,u*270,W-u*140,u*88,'Bricolage',false,'#111',s.hl,'col'));
  const A=LN(s.apps).slice(0,3).map(SP);A.forEach(([n,d,r,c],i)=>{const y=u*470+i*u*300,k='i'+(i+1);blk('app'+i,'App '+(i+1),u*60,y,W-u*120,u*260,()=>{g.save();sh('rgba(0,0,0,.12)',u*40,u*14);g.fillStyle='#fff';rr(u*60,y,W-u*120,u*260,u*44);g.fill();g.restore();
   appIcon(k,u*100,y+u*40,u*180,c||'#333',(n||'?').slice(0,2),u);tx(String(i+1),W-u*130,y+u*130,u*120,'Anton','rgba(0,0,0,.07)','center');fitT(n||'',u*320,y+u*90,u*560,u*58,'Sans','#111','left',true);fitT(d||'',u*320,y+u*150,u*600,u*36,'Sans','#555','left');tx('★ '+(r||''),u*320,y+u*205,u*34,'Sans','#f59e0b','left','middle',true)})});
  if(M('me')){const y=u*1400;panel('me','Your video',u*60,y,W-u*120,H-y-u*60,u*44,{sc:'rgba(0,0,0,.2)'})}}});

/* ================= 10. Formula header ================= */
add('ci_answer','Formula Header',{s:{t1:'How to answer',t2:'*ANY* question',formula:'Opinion + Reason + Example + Opinion',hl:'#e53935',fc:'#7be35a',cap:'',size:9},
 words:[['t1','Title line 1'],['t2','Title line 2 (put *stars* around a word to colour it)'],['formula','Formula bar']].concat(CAPW),media:[['me','Add or record your video']],cols:[['hl','Title colour'],['fc','Formula bar colour']],
 draw(s,u){const top=u*430;panel('me','Your video',0,top,W,H-top,0,{shadow:false});blk('head','Title',0,0,W,top,()=>{g.fillStyle='#fff';g.fillRect(0,0,W,top);const gr=g.createLinearGradient(0,top-u*30,0,top);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=gr;g.fillRect(0,top-u*30,W,u*30);hl(s.t1,W/2,u*170,W-u*80,u*110,'Sans',false,'#111',s.hl,'col');hl(s.t2,W/2,u*300,W-u*80,u*110,'Sans',false,'#111',s.hl,'col')});
  if(s.formula.trim())blk('formula','Formula bar',u*40,H*.55,W-u*80,u*120,()=>{g.font=fnt(u*56,'Sans');const w=Math.min(W-u*80,g.measureText(s.formula).width+u*50);g.fillStyle=s.fc;g.fillRect((W-w)/2,H*.55,w,u*100);fitT(s.formula,W/2,H*.55+u*52,W-u*120,u*56,'Sans','#111','center')});
  caption(s,u,H*.75)}});
add('ci_answer2','Formula Steps',{s:{title:'The *perfect* answer formula',steps:'Opinion|#ef4444\nReason|#f59e0b\nExample|#22c55e\nOpinion|#3b82f6',cap:'Use this in your next *interview*',size:9,hl:'#ffd23f'},
 words:[['title','Title (put *stars* around a word to colour it)',2],['steps','Steps: word | colour',5]].concat(CAPW),media:[['me','Add or record your video']],
 draw(s,u){full('me');const S=LN(s.steps).slice(0,5).map(SP),x=u*50,w=W-u*100,y=u*150,ch=u*520;
  blk('card','Formula card',x,y,w,ch,()=>{g.save();sh('rgba(0,0,0,.35)',u*40,u*14);g.fillStyle='#fff';rr(x,y,w,ch,u*44);g.fill();g.restore();hl(s.title,W/2,y+u*100,w-u*80,u*66,'Bricolage',false,'#111','#ef4444','col');
   const n=S.length,sw=(w-u*80)/Math.max(1,n);S.forEach(([t,c],i)=>{const cx=x+u*40+sw*i+sw/2,cy=y+u*320,r=Math.min(sw*.36,u*90);g.fillStyle=c||'#333';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();tx(String(i+1),cx,cy,r*.9,'Anton','#fff','center');fitT(t,cx,cy+r+u*50,sw-u*10,u*38,'Sans','#111','center',true);
    if(i<n-1){g.strokeStyle='#cfd4da';g.lineWidth=u*6;g.lineCap='round';g.beginPath();g.moveTo(cx+r+u*12,cy);g.lineTo(cx+sw-r-u*12,cy);g.stroke();g.fillStyle='#cfd4da';g.beginPath();g.moveTo(cx+sw-r-u*8,cy);g.lineTo(cx+sw-r-u*26,cy-u*12);g.lineTo(cx+sw-r-u*26,cy+u*12);g.fill()}})});
  caption(s,u,H*.84)}});

/* ================= 11. Big title over your face ================= */
add('ci_bigtitle','Big Glow Title',{s:{t1:'HOW THE',t2:'UK',t3:'WORKS',sub:'THE UNITED',c1:'#f26b3a',c2:'#3db7ff',sc:'#ffe14d'},
 words:[['t1','Small top line'],['t2','Huge word'],['t3','Bottom line'],['sub','Subtitle']],media:[['me','Add or record your video']],cols:[['c1','Shadow colour 1'],['c2','Shadow colour 2'],['sc','Subtitle colour']],
 draw(s,u){full('me');g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,0,W,H);const glow=(t,y,fs,font)=>{g.save();sh(s.c2,u*30,0);g.lineWidth=fs*.06;g.strokeStyle=s.c2;g.font=fnt(fs,font,true);g.textAlign='center';g.textBaseline='middle';g.strokeText(t,W/2,y);g.restore();g.save();sh('rgba(0,0,0,.5)',u*16,u*6);tx(t,W/2,y,fs,font,'#fff','center','middle',true);g.restore()};
  blk('title','Title',u*40,H*.33,W-u*80,H*.34,()=>{const f1=fitFont(s.t1,W-u*160,u*130,'Serif',true);glow(s.t1,H*.38,f1,'Serif');
   const f2=fitFont(s.t2,W-u*160,u*380,'Sans',true);g.font=fnt(f2,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillStyle=s.c1;g.fillText(s.t2,W/2-u*16,H*.5+u*10);g.fillStyle=s.c2;g.fillText(s.t2,W/2+u*16,H*.5+u*6);g.save();sh('rgba(0,0,0,.4)',u*20,u*6);tx(s.t2,W/2,H*.5,f2,'Sans','#fff','center','middle',true);g.restore();
   const f3=fitFont(s.t3,W-u*160,u*130,'Serif',true);glow(s.t3,H*.62,f3,'Serif')});
  if(s.sub.trim())blk('sub','Subtitle',u*60,H*.74,W-u*120,u*130,()=>{g.save();sh('rgba(0,0,0,.6)',u*12,u*4);fitT(s.sub,W/2,H*.74+u*65,W-u*160,u*96,'Anton',s.sc,'center');g.restore()})}});
add('ci_chapter','Cinematic Chapter',{s:{chap:'CHAPTER 1',title:'The Day Everything Changed',sub:'Lagos, 2019',acc:'#e8c46a'},
 words:[['chap','Small top line'],['title','Title',2],['sub','Bottom line']],media:[['me','Add your video']],cols:[['acc','Accent']],
 draw(s,u){full('me');const bar=u*300;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,H);g.fillStyle='#000';g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
  blk('title','Title',u*60,H*.36,W-u*120,H*.3,()=>{g.save();g.font=fnt(u*38,'Sans',true);if(g.letterSpacing!==undefined)g.letterSpacing=(u*14)+'px';tx(s.chap,W/2,H*.4,u*38,'Sans',s.acc,'center','middle',true);g.restore();g.fillStyle=s.acc;g.fillRect(W/2-u*60,H*.43,u*120,u*4);
   g.save();sh('rgba(0,0,0,.7)',u*30,u*6);g.font=fnt(u*104,'Serif');const L=wrap(s.title,W-u*160).slice(0,3);L.forEach((l,i)=>tx(l,W/2,H*.5+i*u*118,u*104,'Serif','#fff','center'));g.restore();
   tx(s.sub,W/2,H*.5+L.length*u*118+u*30,u*40,'Serif','rgba(255,255,255,.8)','center','middle')})}});

/* ================= 12. News list bubbles ================= */
add('ci_newslist','News You Missed',{s:{title:'International news you probably missed last week:',items:'🇵🇱 Story one in one short line.\n🇨🇳 Story two, reports say.\n🇿🇲🇺🇬 Story three arrived in two countries.\n🇷🇺🇺🇦 Story four, an official says.\n🇸🇦🇶🇦 Story five signed an agreement.\n🇪🇸 Story six will happen within 60 days.'},
 words:[['title','Title',2],['items','Stories (one per line, start with a flag or emoji)',8]],media:[['me','Add or record your video']],
 note:'Tip: write each story as one short line. Bubbles grow to fit.',
 draw(s,u){full('me');let y=u*200;const bub=(t,fs,pad,key,label)=>{g.font=fnt(fs,'Sans',true);const L=wrap(t,W-u*170).slice(0,3),w=Math.max(...L.map(l=>g.measureText(l).width))+pad*2,h=L.length*fs*1.18+pad*1.3,y0=y;
   blk(key,label,u*50,y0,w,h,()=>{g.fillStyle='rgba(255,255,255,.94)';rr(u*50,y0,w,h,u*18);g.fill();g.fillStyle='#111';g.textAlign='left';g.textBaseline='top';g.font=fnt(fs,'Sans',true);L.forEach((l,i)=>g.fillText(l,u*50+pad,y0+pad*.65+i*fs*1.18))});y+=h+u*22};
  bub(s.title,u*72,u*36,'title','Title');y+=u*10;LN(s.items).slice(0,10).forEach((l,i)=>bub(l,u*46,u*26,'n'+i,'Story '+(i+1)))}});
add('ci_newslist2','Top Headlines',{s:{title:'5 stories you need to know today',items:'WORLD|A short headline for story one\nTECH|A short headline for story two\nMONEY|A short headline for story three\nSPORT|A short headline for story four\nHEALTH|A short headline for story five',acc:'#ef4444'},
 words:[['title','Title',2],['items','Stories: tag | headline',7]],media:[['me','Add or record your video']],cols:[['acc','Number colour']],
 draw(s,u){full('me');const R=LN(s.items).slice(0,7).map(SP),x=u*50,w=W-u*100,y=u*170,rh=u*150,ch=u*170+R.length*rh,cl={WORLD:'#2563eb',TECH:'#7c3aed',MONEY:'#16a34a',SPORT:'#f97316',HEALTH:'#db2777',POLITICS:'#0f766e'};
  blk('card','Headlines card',x,y,w,ch,()=>{g.save();sh('rgba(0,0,0,.45)',u*40,u*14);g.fillStyle='rgba(10,12,16,.9)';rr(x,y,w,ch,u*40);g.fill();g.restore();fitT(s.title,W/2,y+u*85,w-u*80,u*56,'Bricolage','#fff','center');
   R.forEach(([tag,hd],i)=>{const yy=y+u*160+i*rh;g.fillStyle=s.acc;g.beginPath();g.arc(x+u*80,yy+rh/2,u*40,0,7);g.fill();tx(String(i+1),x+u*80,yy+rh/2+u*2,u*46,'Anton','#fff','center');
    const tw=pill((tag||'NEWS').toUpperCase(),x+u*145,yy+rh*.3,u*24,cl[(tag||'').toUpperCase()]||'#475569','#fff',{align:'left',h:u*40});g.font=fnt(u*40,'Sans',true);const L=wrap(hd||'',w-u*200).slice(0,2);L.forEach((l,j)=>tx(l,x+u*145,yy+rh*.62+j*u*46,u*40,'Sans','#fff','left','middle',true))})})}});

/* ================= 13. 3D card carousel and floating panels ================= */
function skew(k,cx,cy,w,h,r,sk,sc,alpha,o){g.save();g.globalAlpha*=alpha;g.translate(cx,cy);g.transform(sc,sk,0,1,0,0);media(k,-w/2,-h/2,w,h,r,o);g.restore()}
/* real 3D ring: cards sit at rotateY(i*360/N) then translateZ(radius); the ring turns; each card is projected with perspective and drawn in thin strips */
const RING=['a','b','c','d','e','f'];
function ringTime(s){if(T._rec!=null)return T._rec;const vs=Object.values(T.v||{});if((EXP||cmPlaying)&&vs.length)return vs[0].currentTime||0;if(T._anim)return (performance.now()-T._p0)/1000;return 0}
function ringAngle(s,t){const n=+s.count||5,step=360/n,base=+s.turn||0;if(!t||s.spin==='off')return base;
  if(s.spin==='smooth')return base+t*(+s.speed||30)*(s.dir==='left'?1:-1);
  const hold=Math.max(.3,6/(+s.speed||30)),move=.7,per=hold+move,k=Math.floor(t/per),f=Math.min(1,Math.max(0,(t-k*per-hold)/move)),e=f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
  return base+(k+e)*step*(s.dir==='left'?1:-1)}
function ringDraw(s,u){const n=Math.max(3,Math.min(6,+s.count||5)),cw=u*480,ch=u*840,cx=W/2,cy=u*1180,rad=(cw/2)/Math.tan(Math.PI/n)*1.6,D=rad+cw*2.1,F=D-rad,ang=ringAngle(s,ringTime(s))*Math.PI/180;
  const tw=330,th=Math.round(330*ch/cw),cards=[];
  for(let i=0;i<n;i++){const th0=ang+i*2*Math.PI/n;cards.push({i,th0,z:rad*Math.cos(th0)})}
  cards.sort((a,b)=>a.z-b.z);
  cards.forEach(c=>{const k=RING[c.i],tex=document.createElement('canvas');tex.width=tw;tex.height=th;const tg=tex.getContext('2d');
    const im=M(k),R2=tw*34/440;tg.save();tg.beginPath();tg.roundRect?tg.roundRect(0,0,tw,th,R2):tg.rect(0,0,tw,th);tg.clip();
    if(im&&(im.readyState>=2||im.tagName==='CANVAS'||im.tagName==='IMG')){const vw=im.videoWidth||im.width,vh=im.videoHeight||im.height,sc=Math.max(tw/vw,th/vh);tg.drawImage(im,(tw-vw*sc)/2,(th-vh*sc)/2,vw*sc,vh*sc)}
    else{tg.fillStyle='#24211e';tg.fillRect(0,0,tw,th);if(!EXP){tg.fillStyle='#4a4540';tg.beginPath();tg.arc(tw/2,th*.42,tw*.09,0,7);tg.fill();tg.beginPath();tg.ellipse(tw/2,th*.53,tw*.16,tw*.11,0,Math.PI,0);tg.fill();tg.fillStyle='#a39a8f';tg.font='700 '+Math.round(tw*.075)+'px system-ui,sans-serif';tg.textAlign='center';tg.fillText('Card '+(c.i+1),tw/2,th*.62)}}
    tg.restore();tg.lineWidth=tw*.014;tg.strokeStyle=s.glow;tg.beginPath();tg.roundRect?tg.roundRect(1,1,tw-2,th-2,R2):tg.rect(1,1,tw-2,th-2);tg.stroke();
    const pr=(x,y)=>{const X=rad*Math.sin(c.th0)+x*Math.cos(c.th0),Z=rad*Math.cos(c.th0)-x*Math.sin(c.th0),d=D-Z;return [cx+X*F/d,cy+(y+(rad-Z)*-.2)*F/d]};
    const front=Math.cos(c.th0)>0,shade=Math.max(0,1-(c.z+rad)/(2*rad)),N=28;
    const Q=[pr(-cw/2,-ch/2),pr(cw/2,-ch/2),pr(cw/2,ch/2),pr(-cw/2,ch/2)];if(front){g.save();sh(c.z>rad*.7?s.glow:'rgba(0,0,0,.25)',u*(c.z>rad*.7?60:30),c.z>rad*.7?0:u*14);g.fillStyle=s.glow;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.restore()}g.save();
    for(let j=0;j<N;j++){const x0=-cw/2+cw*j/N,x1=-cw/2+cw*(j+1)/N,[ax,ay]=pr(x0,-ch/2),[,ab]=pr(x0,ch/2),[bx,by]=pr(x1,-ch/2),[,bb]=pr(x1,ch/2),sx=tw*j/N,sw2=tw/N;
      g.save();g.setTransform(1,0,0,1,0,0);g.transform((bx-ax)/sw2,(by-ay)/sw2,0,((ab-ay)+(bb-by))/2/th,ax,ay);g.drawImage(tex,sx,0,Math.min(sw2+1.5,tw-sx),th,0,0,Math.min(sw2+1.5,tw-sx),th);g.restore()}
    g.restore();
    if(shade>.02||!front){g.save();g.globalAlpha=Math.min(.75,shade*.7+(front?0:.25));g.fillStyle=s.bg2;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.restore()}})}
add('ci_carousel','3D Card Carousel',{s:{cap:'more than *two years* to build',count:'5',turn:0,spin:'step',speed:30,dir:'left',dur:8,bg1:'#eef2f7',bg2:'#d8e0ea',glow:'#5b9cff'},
 words:[['cap','Top line (put *stars* around words to make them dark, the rest fades)',2]],media:RING.map((k,i)=>[k,'Add card '+(i+1)]),
 ctl:s=>sec('Spin',PL('count','Cards',{3:'3',4:'4',5:'5',6:'6'},s.count)+R('turn','Turn (or drag the cards)',-180,180,s.turn)+PL('spin','When it plays',{step:'Stop on each card',smooth:'Keep turning',off:'Stay still'},s.spin)+PL('dir','Direction',{left:'Left',right:'Right'},s.dir)+R('speed','Speed',10,90,s.speed)+R('dur','Length of spin video (seconds)',3,20,s.dur)+AB('spinplay','▶ Preview the spin')+AB('spinsave','Save spinning video')),
 cols:[['bg1','Background top'],['bg2','Background bottom'],['glow','Card edge colour']],
 act(a){if(a==='spinplay'){T._anim=!T._anim;T._p0=performance.now();const f=()=>{if(!T._anim||T.id!=='ci_carousel')return;render();requestAnimationFrame(f)};if(T._anim)f();else draw();return}
  if(a==='spinsave'){T._anim=false;if(Object.keys(T.v||{}).length){toast('Tap Save to make the video with your clips');return}
   (async()=>{const b=await recordVideo(Math.max(3,+this.s.dur||8),t=>{T._rec=t});T._rec=null;if(b)showVideo(b)})();return}
  cmAct.call(this,a)},
 down(x,y){T._dx=x;T._t0=+T.s.turn||0},move(x){if(T._dx==null)return;let v=T._t0+(x-T._dx)/W*180;v=((v+540)%360)-180;T.s.turn=Math.round(v);const el=document.querySelector('[data-k="turn"]');if(el){el.value=T.s.turn;const o=document.querySelector('[data-o="turn"]');if(o)o.textContent=T.s.turn}},up(){T._dx=null},
 draw(s,u){bgG(s.bg1,s.bg2);blk('cap','Top line',u*40,u*380,W-u*80,u*180,()=>hl(s.cap,W/2,u*470,W-u*80,u*78,'Sans',true,'#9aa3ad','#1f2329','col'));ringDraw(s,u)}});
add('ci_float','Floating Panels',{s:{cap:'',size:9,hl:'#ffd23f',bc:'#ffffff'},
 words:CAPW,media:[['me','Add or record your video (background)'],['a','Add the middle clip'],['b','Add the left clip'],['c','Add the right clip']],cols:[['bc','Panel outline']],
 draw(s,u){full('me','Background video');g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,H);const cy=u*800,w=u*470,h=u*880;
  blk('b','Left clip',u*40,cy-h*.45,u*300,h*.9,()=>skew('b',u*190,cy,w*.62,h*.9,u*40,.12,.55,1,{bw:u*7,bc:s.bc}),{text:false});
  blk('c','Right clip',W-u*340,cy-h*.45,u*300,h*.9,()=>skew('c',W-u*190,cy,w*.62,h*.9,u*40,-.12,.55,1,{bw:u*7,bc:s.bc}),{text:false});
  panel('a','Middle clip',(W-w)/2,cy-h/2,w,h,u*56,{bw:u*8,bc:s.bc,sc:'rgba(0,0,0,.6)'});caption(s,u,H*.8)}});

/* ================= 14. View-count proof ================= */
add('ci_views','View Count Proof',{s:{v1:'380K',v2:'363K',v3:'$1,200',cap:'',size:9,hl:'#5ec8ff'},
 words:[['v1','Card 1 number'],['v2','Card 2 number'],['v3','Card 3 number']].concat(CAPW),media:[['me','Add or record your video'],['a','Add card 1'],['b','Add card 2'],['c','Add card 3']],cols:[['hl','Caption colour']],
 draw(s,u){full('me');const w=u*310,h=u*560,y=u*1020,gap=u*30,x0=(W-w*3-gap*2)/2;[['a',s.v1],['b',s.v2],['c',s.v3]].forEach(([k,v],i)=>{const x=x0+i*(w+gap);blk(k,'Card '+(i+1),x,y,w,h,()=>{media(k,x,y,w,h,u*26,{sc:'rgba(0,0,0,.6)'});const gr=g.createLinearGradient(0,y+h*.6,0,y+h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.75)');g.save();rr(x,y,w,h,u*26);g.clip();g.fillStyle=gr;g.fillRect(x,y,w,h);g.restore();
   if(v.trim()){const isV=!/^\$/.test(v.trim());if(isV)eye(x+u*62,y+h-u*70,u*36);g.save();sh('rgba(0,0,0,.6)',u*10,u*3);fitT(v,isV?x+u*112:x+w/2,y+h-u*68,isV?w-u*124:w-u*40,u*58,'Sans','#fff',isV?'left':'center',true);g.restore()}},{text:true})});caption(s,u,u*300)}});
add('ci_podium','Top 3 Podium',{s:{title:'My 3 most viewed videos',v1:'2.4M',v2:'1.1M',v3:'860K',bg1:'#fff7e6',bg2:'#ffe2b8'},
 words:[['title','Title'],['v1','1st place views'],['v2','2nd place views'],['v3','3rd place views']],media:[['a','Add 1st place video'],['b','Add 2nd place video'],['c','Add 3rd place video']],cols:[['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);blk('title','Title',u*60,u*170,W-u*120,u*170,()=>fitT(s.title,W/2,u*255,W-u*120,u*86,'Bricolage','#1f1300','center'));
  const w=u*300,base=u*1720,P=[['b',s.v2,2,'#c0c7d1',u*260,u*60],['a',s.v1,1,'#f4b73b',u*380,W/2-w/2],['c',s.v3,3,'#d99060',u*180,W-u*60-w]];
  P.forEach(([k,v,n,c,ph,x])=>{const top=base-ph,h=u*540,y=top-h-u*30;panel(k,n+' place video',x,y,w,h,u*26,{sc:'rgba(0,0,0,.25)'});
   blk('pd'+n,'Step '+n,x,top,w,ph,()=>{g.fillStyle=c;rr(x,top,w,ph+u*60,u*20);g.fill();tx(String(n),x+w/2,top+ph*.42,Math.min(ph*.55,u*140),'Anton','rgba(255,255,255,.9)','center');if(v.trim()){eye(x+w/2-u*70,top+ph*.82,u*24);tx(v,x+w/2-u*36,top+ph*.82,u*40,'Sans','#fff','left','middle',true)}})})}});

/* ================= 15. Prompt bar split ================= */
function sky(u,c1,c2){bgG(c1,c2);g.save();g.fillStyle='rgba(255,255,255,.55)';[[.2,.12,.22],[.7,.2,.3],[.45,.34,.26],[.1,.42,.2],[.85,.46,.24]].forEach(([x,y,r])=>{for(let i=0;i<5;i++){g.beginPath();g.ellipse(W*x+i*u*60-u*120,H*y+Math.sin(i)*u*20,W*r*.35,W*r*.14,0,0,7);g.fill()}});g.restore();
  g.fillStyle='rgba(255,255,255,.18)';for(let y=0;y<H*.62;y+=u*16)for(let x=(y/u/16)%2?u*8:0;x<W;x+=u*16){g.fillRect(x,y,u*3,u*3)}}
function promptBar(s,u,y){const x=u*60,w=W-u*120,h=u*140;blk('bar','Prompt bar',x,y,w,h,()=>{g.save();sh('rgba(0,0,0,.15)',u*30,u*8);g.fillStyle='rgba(255,255,255,.72)';rr(x,y,w,h,u*36);g.fill();g.restore();g.lineWidth=u*3;g.strokeStyle='rgba(255,255,255,.9)';rr(x,y,w,h,u*36);g.stroke();
  tx('+',x+u*70,y+h/2,u*86,'Sans','#fff','center','middle',true);fitT(s.cmd,x+u*130,y+h/2,w*.5,u*74,'Sans','#111','left',true);const bx=x+w-u*90;g.fillStyle=s.btn;g.beginPath();g.arc(bx,y+h/2,u*52,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=u*10;g.lineCap='round';g.beginPath();g.moveTo(bx,y+h/2+u*26);g.lineTo(bx,y+h/2-u*24);g.moveTo(bx-u*22,y+h/2-u*4);g.lineTo(bx,y+h/2-u*26);g.lineTo(bx+u*22,y+h/2-u*4);g.stroke();
  g.fillStyle='rgba(255,255,255,.95)';rr(bx-u*150,y+h/2-u*34,u*30,u*48,u*15);g.fill();g.fillRect(bx-u*137,y+h/2+u*14,u*4,u*16);fitT(s.model,bx-u*180,y+h/2,u*260,u*56,'Sans','rgba(255,255,255,.95)','right')})}
add('ci_prompt','Prompt Bar Split',{s:{cmd:'/Depth UI',model:'Pro',btn:'#e8775a',sky1:'#6b8be6',sky2:'#a8c2f0'},
 words:[['cmd','Prompt text'],['model','Small text on the right']],media:[['a','Add the small left clip'],['b','Add the big right clip'],['me','Add or record your video']],cols:[['btn','Button colour'],['sky1','Sky top'],['sky2','Sky bottom']],
 draw(s,u){sky(u,s.sky1,s.sky2);panel('a','Left clip',u*120,u*370,u*380,u*550,u*26,{bw:u*4,bc:'rgba(255,255,255,.7)',sc:'rgba(0,0,0,.25)'});panel('b','Right clip',u*580,u*120,u*480,u*860,u*30,{bw:u*4,bc:'rgba(255,255,255,.7)',sc:'rgba(0,0,0,.25)'});
  promptBar(s,u,u*1010);panel('me','Your video',0,u*1220,W,H-u*1220,0,{shadow:false})}});
add('ci_prompt2','Ask and Answer',{s:{q:'Make my video look *expensive*',a:'Here is what changed',cmd:'/Cinematic',model:'Pro',btn:'#7c3aed',sky1:'#f3e8ff',sky2:'#e0e7ff',hl:'#7c3aed'},
 words:[['q','Question bubble (put *stars* around words to colour them)',2],['a','Answer label'],['cmd','Prompt text'],['model','Small text on the right']],media:[['b','Add the result clip'],['me','Add or record your video']],cols:[['hl','Highlight'],['btn','Button colour'],['sky1','Background top'],['sky2','Background bottom']],
 draw(s,u){bgG(s.sky1,s.sky2);blk('q','Question',u*200,u*110,W-u*260,u*200,()=>{g.font=fnt(u*52,'Sans',true);const L=wrap(s.q.replace(/\*/g,''),W-u*360),bh=L.length*u*62+u*60,bw=Math.min(W-u*260,Math.max(...L.map(l=>g.measureText(l).width))+u*80);g.fillStyle='#111';rr(W-u*60-bw,u*110,bw,bh,u*40);g.fill();hl(s.q,W-u*60-bw/2,u*110+bh/2,bw-u*70,u*52,'Sans',true,'#fff','#c4b5fd','col')});
  blk('a','Answer label',u*60,u*360,W-u*120,u*70,()=>pill('✦ '+s.a,u*60,u*395,u*36,s.hl,'#fff',{align:'left'}));panel('b','Result clip',u*60,u*450,W-u*120,u*560,u*36,{sc:'rgba(0,0,0,.2)'});
  const bs=Object.assign({},s);promptBar(bs,u,u*1050);panel('me','Your video',0,u*1250,W,H-u*1250,0,{shadow:false})}});

/* ================= 16. Tier lists ================= */
const TIERC={S:'#ef5350',A:'#f59e42',B:'#f2cf3d',C:'#7ad94e',D:'#5fb8f2',E:'#8b7cf6',F:'#e879c9'};
function chips(items,x,y,w,h,u,dark){let cx=x+u*14;const cy=y+h/2;items.forEach(t=>{g.font=fnt(u*32,'Sans',true);const cw=Math.min(w-u*28,g.measureText(t).width+u*36);if(cx+cw>x+w)return;g.fillStyle=dark?'rgba(255,255,255,.14)':'#fff';rr(cx,cy-u*28,cw,u*56,u*12);g.fill();fitT(t,cx+cw/2,cy,cw-u*24,u*32,'Sans',dark?'#fff':'#111','center',true);cx+=cw+u*12})}
add('ci_tier','Tier List',{s:{t1:'RANKING BEST',t2:'EDITING STYLES',rows:'S|\nA|\nB|\nC|',tc:'#ffd23f'},
 words:[['t1','Title line 1'],['t2','Title line 2'],['rows','Tiers: letter | items split with commas',5]],media:[['me','Add or record your video']],cols:[['tc','Title line 2 colour']],
 draw(s,u){full('me');g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,W,H);blk('title','Title',u*40,u*620,W-u*80,u*260,()=>{g.save();sh('rgba(0,0,0,.6)',u*20,u*6);fitT(s.t1,W/2,u*680,W-u*120,u*120,'Sans','#fff','center',true);g.save();g.translate(W/2,u*800);g.transform(1,0,-.18,1,0,0);fitT(s.t2,0,0,W-u*100,u*130,'Sans',s.tc,'center',true);g.restore();g.restore()});
  const R=LN(s.rows).slice(0,7).map(SP),x=u*110,w=W-u*220,y=u*900,rh=u*150,th=R.length*rh;
  blk('tiers','Tier table',x,y,w,th+u*24,()=>{const gr=g.createLinearGradient(x,y,x+w,y+th);gr.addColorStop(0,'#a3e635');gr.addColorStop(.5,'#facc15');gr.addColorStop(1,'#ef4444');g.fillStyle=gr;rr(x,y,w,th+u*24,u*10);g.fill();
   R.forEach(([l,it],i)=>{const yy=y+u*12+i*rh;g.fillStyle=TIERC[(l||'').toUpperCase()]||'#94a3b8';g.fillRect(x+u*12,yy,u*150,rh-u*6);tx(l,x+u*87,yy+rh/2,u*80,'Sans','#111','center','middle',true);g.fillStyle='#252229';g.fillRect(x+u*168,yy,w-u*180,rh-u*6);chips((it||'').split(',').map(t=>t.trim()).filter(Boolean),x+u*168,yy,w-u*180,rh-u*6,u,true)})})}});
add('ci_tier2','Full Tier List',{s:{title:'Ranking every *fast food* spot',rows:'S|Chicken Republic, Kilimanjaro\nA|Sweet Sensation\nB|Mr Biggs\nC|\nD|\nE|\nF|',hl:'#ef5350'},
 words:[['title','Title (put *stars* around words to colour them)',2],['rows','Tiers: letter | items split with commas',8]],media:[['me','Add your video (optional, bottom corner)']],cols:[['hl','Title colour']],
 draw(s,u){g.fillStyle='#f6f4ef';g.fillRect(0,0,W,H);blk('title','Title',u*60,u*120,W-u*120,u*230,()=>hl(s.title,W/2,u*230,W-u*120,u*84,'Bricolage',false,'#111',s.hl,'col'));
  const R=LN(s.rows).slice(0,7).map(SP),x=u*50,w=W-u*100,y=u*380,rh=Math.min(u*170,(H*.66)/Math.max(1,R.length));
  blk('tiers','Tier table',x,y,w,R.length*rh,()=>R.forEach(([l,it],i)=>{const yy=y+i*rh;g.fillStyle=TIERC[(l||'').toUpperCase()]||'#94a3b8';rr(x,yy,u*150,rh-u*10,u*18);g.fill();tx(l,x+u*75,yy+(rh-u*10)/2,rh*.45,'Anton','#111','center');g.fillStyle='#e9e5dc';rr(x+u*164,yy,w-u*164,rh-u*10,u*18);g.fill();chips((it||'').split(',').map(t=>t.trim()).filter(Boolean),x+u*164,yy,w-u*164,rh-u*10,u,false)}));
  if(M('me')){const r=u*130;blk('me','You',W-r*2-u*50,H-r*2-u*50,r*2,r*2,()=>{g.save();g.beginPath();g.arc(W-r-u*50,H-r-u*50,r,0,7);g.clip();vidBox(M('me'),W-r*2-u*50,H-r*2-u*50,r*2,r*2,'You');g.restore();g.lineWidth=u*8;g.strokeStyle='#fff';g.beginPath();g.arc(W-r-u*50,H-r-u*50,r,0,7);g.stroke()},{text:false})}}});

/* ================= 17. Street posters ================= */
function pole(u){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#9cb89a');gr.addColorStop(.5,'#b8c1b2');gr.addColorStop(1,'#6f8f5e');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const px=u*150,pw=W-u*300,wg=g.createLinearGradient(px,0,px+pw,0);wg.addColorStop(0,'#5a4636');wg.addColorStop(.5,'#8a715c');wg.addColorStop(1,'#4b3a2c');g.fillStyle=wg;g.fillRect(px,0,pw,H);
  g.strokeStyle='rgba(40,28,18,.35)';for(let i=0;i<40;i++){g.lineWidth=u*(1+(i*7)%4);const x=px+((i*137)%pw);g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+u*10,H*.3,x-u*10,H*.6,x+u*6,H);g.stroke()}}
function staple(x,y,u,a){g.save();g.translate(x,y);g.rotate(a||0);g.fillStyle='#c9ccd1';g.fillRect(-u*22,-u*3,u*44,u*6);g.restore()}
add('ci_poster','Street Poster',{s:{title:'HAVE YOU\nSEEN MY CAR',cap:"It's not stolen, I just think it's awesome and you should see it"},
 words:[['title','Big title',2],['cap','Bottom line',2]],media:[['p','Add the photo']],
 draw(s,u){pole(u);const x=u*200,y=u*170,w=W-u*400,h=H-u*340;blk('paper','Poster',x,y,w,h,()=>{g.save();sh('rgba(0,0,0,.35)',u*20,u*8);g.fillStyle='#fbfbf8';g.beginPath();g.moveTo(x,y+u*8);g.lineTo(x+w,y);g.lineTo(x+w-u*6,y+h);g.lineTo(x+u*4,y+h-u*6);g.closePath();g.fill();g.restore();
   [[x+u*40,y+u*40,.3],[x+w-u*40,y+u*36,-.4],[x+u*40,y+h-u*40,-.2],[x+w-u*44,y+h-u*44,.35]].forEach(([a,b,r])=>staple(a,b,u,r));
   const T2=LN(s.title);T2.forEach((l,i)=>fitT(l,x+w/2,y+u*140+i*u*130,w-u*80,u*130,'Neat','#111','center'));const py=y+u*120+T2.length*u*130,ph=h*.42;media('p',x+u*40,py,w-u*80,ph,0,{shadow:false,ph:'Add photo'});
   g.font=fnt(u*60,'Neat');const L=wrap(s.cap,w-u*90).slice(0,4);L.forEach((l,i)=>tx(l,x+w/2,py+ph+u*80+i*u*70,u*60,'Neat','#111','center'))},{text:true})}});
add('ci_wanted','Wanted Poster',{s:{top:'WANTED',sub:'FOR BEING TOO GOOD AT',crime:'Editing Videos',reward:'$5,000 REWARD',name:'Your Name'},
 words:[['top','Top word'],['sub','Small line'],['crime','Reason'],['name','Name under the photo'],['reward','Reward']],media:[['p','Add the photo']],
 draw(s,u){g.fillStyle='#3b2a1c';g.fillRect(0,0,W,H);const x=u*90,y=u*120,w=W-u*180,h=H-u*240;blk('paper','Poster',x,y,w,h,()=>{const gr=g.createRadialGradient(W/2,H/2,u*200,W/2,H/2,H*.6);gr.addColorStop(0,'#f1dfb5');gr.addColorStop(1,'#c9a86d');g.fillStyle=gr;g.fillRect(x,y,w,h);
   g.strokeStyle='#5b3d22';g.lineWidth=u*8;g.strokeRect(x+u*30,y+u*30,w-u*60,h-u*60);fitT(s.top,W/2,y+u*210,w-u*120,u*230,'Serif','#3a2412','center',true);fitT(s.sub,W/2,y+u*360,w-u*140,u*46,'Serif','#3a2412','center',true);
   const pw=w-u*260,ph=u*760;g.save();g.filter='sepia(.6) contrast(1.05)';media('p',(W-pw)/2,y+u*420,pw,ph,0,{shadow:false,ph:'Add photo',bw:u*8,bc:'#3a2412'});g.restore();
   fitT(s.name,W/2,y+u*1260,w-u*140,u*80,'Serif','#3a2412','center',true);fitT(s.crime,W/2,y+u*1370,w-u*140,u*96,'Marker','#7a1e10','center');g.fillStyle='#3a2412';g.fillRect(x+u*120,y+u*1450,w-u*240,u*4);fitT(s.reward,W/2,y+u*1540,w-u*140,u*110,'Serif','#3a2412','center',true)},{text:true})}});

/* ================= 18. Caption strips ================= */
add('ci_lower','Two-Tone Caption',{s:{l1:'FURY LOVES TEASING',l2:'HIS OPPONENTS 🤣',c1:'#e02424',c2:'#2f6fd6'},
 words:[['l1','Line 1'],['l2','Line 2']],media:[['me','Add your video']],cols:[['c1','Line 1 box'],['c2','Line 2 box']],
 draw(s,u){full('me');const y=H*.56;blk('cap','Caption',u*40,y-u*80,W-u*80,u*270,()=>{g.font=fnt(u*96,'Anton');const w1=Math.min(W-u*80,g.measureText(s.l1).width+u*60);g.fillStyle=s.c1;g.fillRect((W-w1)/2,y-u*75,w1,u*150);fitT(s.l1,W/2,y,w1-u*50,u*96,'Anton','#fff','center');
   if(s.l2.trim()){g.font=fnt(u*72,'Anton');const w2=Math.min(W-u*120,g.measureText(s.l2).width+u*50);g.fillStyle=s.c2;g.fillRect((W-w2)/2,y+u*75,w2,u*110);fitT(s.l2,W/2,y+u*132,w2-u*40,u*72,'Anton','#fff','center')}})}});
add('ci_lower2','Sports Name Strip',{s:{label:'PLAYER OF THE NIGHT',name:'PLAYER NAME',stat:'3 GOALS',c1:'#111827',c2:'#facc15'},
 words:[['label','Small top label'],['name','Name'],['stat','Stat']],media:[['me','Add your video']],cols:[['c1','Strip colour'],['c2','Accent']],
 draw(s,u){full('me');const y=H*.7,x=u*40;blk('strip','Name strip',x,y-u*70,W-u*80,u*260,()=>{g.save();sh('rgba(0,0,0,.4)',u*30,u*10);g.fillStyle=s.c2;g.beginPath();g.moveTo(x,y-u*60);g.lineTo(x+u*520,y-u*60);g.lineTo(x+u*490,y);g.lineTo(x,y);g.fill();
   g.fillStyle=s.c1;g.beginPath();g.moveTo(x,y);g.lineTo(W-u*80,y);g.lineTo(W-u*140,y+u*160);g.lineTo(x,y+u*160);g.fill();g.restore();fitT(s.label,x+u*24,y-u*30,u*450,u*36,'Sans',s.c1,'left',true);fitT(s.name,x+u*40,y+u*80,W-u*560,u*96,'Anton','#fff','left');
   const sw=u*300,sx=W-u*140-sw;g.fillStyle=s.c2;g.beginPath();g.moveTo(sx+u*40,y+u*20);g.lineTo(sx+sw,y+u*20);g.lineTo(sx+sw-u*30,y+u*140);g.lineTo(sx+u*10,y+u*140);g.fill();fitT(s.stat,sx+sw/2+u*5,y+u*82,sw-u*80,u*64,'Anton',s.c1,'center')})}});

/* ================= 19. Text-top memes ================= */
add('ci_toptext','Top Text Meme',{fmt:'1080x1350',s:{text:'Dudes say anything to get they girl back after they cheat "Babe I talked to the pastor this week"'},
 words:[['text','Top text',4]],media:[['p','Add the photo or clip']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);g.font=fnt(u*72,'Anton');const L=wrap(s.text,W-u*90).slice(0,6),th=L.length*u*84+u*60;
  blk('text','Top text',u*40,u*20,W-u*80,th,()=>{g.fillStyle='#111';g.textAlign='left';g.textBaseline='top';g.font=fnt(u*72,'Anton');L.forEach((l,i)=>g.fillText(l,u*45,u*40+i*u*84))});
  panel('p','Photo',u*6,th+u*10,W-u*12,H-th-u*16,u*36,{shadow:false,bw:u*4,bc:'#111',ph:'Add photo'})}});
add('ci_saidmeant','Said vs Meant',{fmt:'1080x1350',s:{l1:'What he said',t1:'"I was at the gym"',l2:'What he meant',t2:'"I was at the buffet"',c1:'#16a34a',c2:'#ef4444'},
 words:[['l1','Top label'],['t1','Top words'],['l2','Bottom label'],['t2','Bottom words']],media:[['a','Add the top photo or clip'],['b','Add the bottom photo or clip']],cols:[['c1','Top label colour'],['c2','Bottom label colour']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);const h=(H-u*60)/2;[['a',s.l1,s.t1,s.c1],['b',s.l2,s.t2,s.c2]].forEach(([k,l,t,c],i)=>{const y=u*20+i*(h+u*20);panel(k,i?'Bottom':'Top',u*20,y,W-u*40,h,u*30,{shadow:false});
   blk('l'+(i+1),i?'Bottom label':'Top label',u*40,y+u*20,W-u*80,u*90,()=>pill(l,u*50,y+u*65,u*40,c,'#fff',{align:'left'}));if(t.trim())blk('t'+(i+1),i?'Bottom words':'Top words',u*40,y+h-u*150,W-u*80,u*130,()=>capText(t,W/2,y+h-u*85,W-u*120,u*58,'#fff'))})}});

/* ================= 20. Breaking news cards ================= */
add('ci_breaking','Breaking Card',{s:{big:'BREAKING',head:'FATHER *GOES TO HOSPITAL* TO SEE SICK SON, RETURNS AND FINDS HIS E-RICKSHAW STOLEN',sub:'The e-rickshaw was reportedly his only source of income.',day:today()[0],mon:today()[1],src:'YOURPAGE',hl:'#e02424'},
 words:[['big','Big word'],['head','Headline (put *stars* around words for the red box)',3],['sub','Small line',2],['day','Day'],['mon','Month'],['src','Page name (bottom right)']],media:[['src','Add the clip or photo']],cols:[['hl','Red box colour']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);const top=u*780;panel('src','Clip',0,top-u*40,W,H-top+u*40,0,{shadow:false});const gr=g.createLinearGradient(0,top-u*40,0,top+u*160);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,top-u*40,W,u*200);
  blk('big','Big word',u*40,u*40,W-u*80,u*290,()=>{const f=fitFont(s.big,W-u*80,u*300,'Anton');g.font=fnt(f,'Anton');g.save();g.translate(W/2,u*190);g.scale(1,1.25);tx(s.big,0,0,f,'Anton','#111','center');g.restore()});
  blk('head','Headline',u*40,u*350,W-u*80,u*330,()=>{const fs=u*62,h2=hl(s.head,W/2,0,W-u*90,fs,'Sans',true,'#111',s.hl,'box',{top:u*390,lh:1.18,hlt:'#fff'});if(s.sub.trim())fitT(s.sub,W/2,u*390+h2+u*10,W-u*80,u*40,'Sans','#111','center',true)});
  blk('date','Date badge',u*40,H-u*300,u*210,u*240,()=>{g.fillStyle='#fff';rr(u*40,H-u*300,u*210,u*240,u*16);g.fill();g.fillStyle=s.hl;rr(u*52,H-u*288,u*186,u*216,u*12);g.fill();tx(s.day,u*145,H-u*205,u*120,'Anton','#fff','center');tx(s.mon,u*145,H-u*115,u*58,'Anton','#fff','center')});
  if(s.src.trim())blk('srcn','Page name',W-u*560,H-u*120,u*520,u*80,()=>{g.save();sh('rgba(0,0,0,.6)',u*10,u*3);fitT(s.src,W-u*50,H-u*80,u*500,u*40,'Sans','#fff','right',true);g.restore()})}});
add('ci_live','Live Update',{s:{tag:'LIVE',head:'Huge crowd gathers as the new bridge opens to the public',ticker:'More updates coming · Follow for part 2 · Share with someone who needs to see this',time:'2 MIN AGO',acc:'#ef4444'},
 words:[['tag','Live label'],['time','Time line'],['head','Headline',3],['ticker','Bottom ticker',2]],media:[['src','Add the clip'],['me','Add your video (optional)']],cols:[['acc','Accent']],
 draw(s,u){g.fillStyle='#0b0d12';g.fillRect(0,0,W,H);const has=!!M('me'),mh=has?u*820:u*1180;panel('src','Clip',0,u*120,W,mh,0,{shadow:false});
  blk('tag','Live label',u*40,u*160,u*520,u*80,()=>{const w=pill('●  '+s.tag,u*40,u*200,u*38,s.acc,'#fff',{align:'left'});pill(s.time,u*60+w,u*200,u*32,'rgba(0,0,0,.6)','#fff',{align:'left'})});
  const y=u*120+mh;blk('head','Headline',0,y,W,u*300,()=>{g.fillStyle='#fff';g.fillRect(0,y,W,u*290);g.fillStyle=s.acc;g.fillRect(0,y,u*18,u*290);g.font=fnt(u*64,'Sans',true);const L=wrap(s.head,W-u*120).slice(0,3);L.forEach((l,i)=>tx(l,u*60,y+u*80+i*u*76,u*64,'Sans','#111','left','middle',true))});
  if(has)panel('me','Your video',0,y+u*290,W,H-y-u*390,0,{shadow:false});
  blk('ticker','Ticker',0,H-u*110,W,u*110,()=>{g.fillStyle=s.acc;g.fillRect(0,H-u*110,W,u*110);g.fillStyle='#111';g.fillRect(0,H-u*110,u*190,u*110);tx('NEWS',u*95,H-u*55,u*44,'Anton','#fff','center');g.save();g.beginPath();g.rect(u*190,H-u*110,W,u*110);g.clip();tx(s.ticker,u*220,H-u*55,u*40,'Sans','#fff','left','middle',true);g.restore()})}});

/* ================= 21. Before and after ================= */
add('ci_ba','Before / After',{s:{l1:'BEFORE',l2:'AFTER',bg1:'#4a3a12',bg2:'#1b1405'},
 words:[['l1','Left label'],['l2','Right label']],media:[['a','Add the before clip'],['b','Add the after clip']],cols:[['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);const w=(W-u*30)/2,h=u*1400,y=u*380;[['a',s.l1,0],['b',s.l2,1]].forEach(([k,l,i])=>{const x=i?w+u*30:0;
   blk('l'+(i+1),i?'Right label':'Left label',x,u*200,w,u*150,()=>{g.save();g.translate(x+w/2,u*280);g.transform(1,0,-.2,1,0,0);sh('rgba(0,0,0,.5)',u*16,u*6);fitT(l,0,0,w-u*60,u*120,'Sans','#fff','center',true);g.restore()});panel(k,i?'After':'Before',x,y,w,h,u*40,{sc:'rgba(0,0,0,.5)'})})}});
add('ci_ba2','Before Small, After Big',{s:{l1:'Before',l2:'After',cap:'so you can do it *yourself*',size:7,hl:'#ffe14d',bg1:'#f1f3f6',bg2:'#e4e8ee'},
 words:[['l1','Small label'],['l2','Big label']].concat(CAPW),media:[['a','Add the before clip'],['b','Add the after clip']],cols:[['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);blk('l1','Small label',u*30,u*500,u*360,u*120,()=>fitT(s.l1,u*200,u*560,u*340,u*100,'Sans','#111','center',true));panel('a','Before',u*30,u*640,u*360,u*640,u*30,{sc:'rgba(0,0,0,.25)',bw:u*3,bc:'#fff'});
  blk('l2','Big label',u*420,u*270,u*630,u*150,()=>fitT(s.l2,u*735,u*340,u*600,u*140,'Sans','#111','center',true));panel('b','After',u*420,u*430,u*630,u*1110,u*40,{sc:'rgba(0,0,0,.3)',bw:u*3,bc:'#fff'});
  if(s.cap.trim())blk('cap','Caption',u*430,u*1050,u*610,u*160,()=>capText(s.cap,u*735,u*1130,u*580,u*(s.size||7)*7.2,s.hl))}});
add('ci_fix','Problem, Mistake, Fix',{s:{l1:'THE PROBLEM',l2:'THE MISTAKE',l3:'THE FIX',c1:'#ef4444',c2:'#f59e0b',c3:'#22c55e',title:'Why your videos get no views',bg:'#0f1115'},
 words:[['title','Title'],['l1','Step 1 label'],['l2','Step 2 label'],['l3','Step 3 label']],media:[['a','Add clip 1'],['b','Add clip 2'],['c','Add clip 3']],cols:[['c1','Step 1 colour'],['c2','Step 2 colour'],['c3','Step 3 colour'],['bg','Background']],
 draw(s,u){g.fillStyle=s.bg;g.fillRect(0,0,W,H);blk('title','Title',u*50,u*80,W-u*100,u*130,()=>fitT(s.title,W/2,u*145,W-u*100,u*70,'Bricolage','#fff','center'));
  const h=u*520;[['a',s.l1,s.c1],['b',s.l2,s.c2],['c',s.l3,s.c3]].forEach(([k,l,c],i)=>{const y=u*250+i*(h+u*30);panel(k,'Clip '+(i+1),u*50,y,W-u*100,h,u*34,{bw:u*6,bc:c,sc:'rgba(0,0,0,.6)'});
   blk('l'+(i+1),'Label '+(i+1),u*70,y+u*20,u*600,u*90,()=>{const w=pill(String(i+1),u*80,y+u*64,u*40,c,'#111',{align:'left',px:u*22});pill(l,u*92+w,y+u*64,u*40,'rgba(0,0,0,.75)','#fff',{align:'left'})})})}});

/* ================= 22. Price compare ================= */
add('ci_price','Price Compare',{s:{p1:'200$',p2:'25$',cap:"Your customers don't want AI.",bg1:'#7e9ea8',bg2:'#a6b8c2'},
 words:[['p1','Top price'],['p2','Bottom price'],['cap','Caption']],media:[['a','Add the top clip'],['b','Add the bottom clip']],cols:[['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);[['a',s.p1,u*130,u*470,u*850],['b',s.p2,u*870,u*60,W-u*120]].forEach(([k,p,y,x,w],i)=>{const h=w*.57;
   blk('p'+(i+1),(i?'Bottom':'Top')+' price',W/2-u*160,y+u*120,u*320,u*120,()=>{g.save();sh('rgba(255,255,255,.35)',u*20,0);pill(p,W/2,y+u*180,u*76,'#000','#fff',{px:u*80,h:u*112});g.restore()});
   panel(k,(i?'Bottom':'Top')+' clip',(W-w)/2,y+u*250,w,h,u*70,{sc:'rgba(0,0,0,.4)',sb:u*60})});
  if(s.cap.trim())blk('cap','Caption',u*100,H-u*230,W-u*200,u*110,()=>pill(s.cap,W/2,H-u*175,u*48,'rgba(80,80,90,.75)','#fff',{r:u*24,max:W-u*200}))}});
add('ci_price2','Cheap vs Expensive',{s:{p1:'$25',p2:'$200',v1:'WORTH IT',v2:'SKIP',n1:'Budget mic',n2:'Studio mic',title:'Is the expensive one *really* better?',hl:'#f59e0b'},
 words:[['title','Title (put *stars* around words to colour them)',2],['n1','Left name'],['p1','Left price'],['v1','Left verdict'],['n2','Right name'],['p2','Right price'],['v2','Right verdict']],media:[['a','Add the left clip'],['b','Add the right clip'],['me','Add your video (optional)']],cols:[['hl','Title colour']],
 draw(s,u){g.fillStyle='#0f1115';g.fillRect(0,0,W,H);blk('title','Title',u*50,u*110,W-u*100,u*230,()=>hl(s.title,W/2,u*220,W-u*100,u*76,'Bricolage',false,'#fff',s.hl,'col'));
  const w=(W-u*130)/2,h=u*760,y=u*420;[['a',s.n1,s.p1,s.v1],['b',s.n2,s.p2,s.v2]].forEach(([k,n,p,v],i)=>{const x=u*50+i*(w+u*30),good=!/skip|no|bad|avoid/i.test(v);panel(k,i?'Right clip':'Left clip',x,y,w,h,u*34,{sc:'rgba(0,0,0,.6)'});
   blk('tag'+i,i?'Right details':'Left details',x,y+h+u*20,w,u*260,()=>{pill(p,x+w/2,y+h+u*80,u*60,'#fff','#111',{px:u*40});fitT(n,x+w/2,y+h+u*170,w-u*20,u*42,'Sans','rgba(255,255,255,.8)','center',true);const c=good?'#22c55e':'#ef4444';(good?check:cross)(x+w/2-u*110,y+h+u*240,u*24,true,c);fitT(v,x+w/2-u*70,y+h+u*240,w-u*100,u*40,'Sans',c,'left',true)})});
  if(M('me'))panel('me','Your video',u*50,u*1500,W-u*100,H-u*1560,u*34,{sc:'rgba(0,0,0,.6)'})}});

/* ================= 23. Four photo grid ================= */
add('ci_grid4','Four Photo Grid',{s:{title:'Inventions that started as mistakes',n1:'Microwave',n2:'Super glue',n3:'Sticky notes',n4:'Penicillin'},
 words:[['title','Title'],['n1','Name 1'],['n2','Name 2'],['n3','Name 3'],['n4','Name 4']],media:[['a','Add photo 1'],['b','Add photo 2'],['c','Add photo 3'],['d','Add photo 4']],
 draw(s,u){g.fillStyle='#fff';g.fillRect(0,0,W,H);blk('title','Title',u*60,u*230,W-u*120,u*140,()=>fitT(s.title,W/2,u*300,W-u*120,u*80,'Sans','#111','center',true));
  const sz=u*420,gx=u*100,gy=u*130,x0=(W-sz*2-gx)/2,y0=u*600;['a','b','c','d'].forEach((k,i)=>{const x=x0+(i%2)*(sz+gx),y=y0+Math.floor(i/2)*(sz+gy+u*110);panel(k,'Photo '+(i+1),x,y,sz,sz,0,{shadow:false,bw:u*10,bc:'#111',ph:'Add photo'});
   blk('n'+(i+1),'Name '+(i+1),x-u*30,y+sz+u*10,sz+u*60,u*100,()=>fitT(s['n'+(i+1)],x+sz/2,y+sz+u*65,sz+u*40,u*64,'Sans','#111','center',true))})}});
add('ci_guess4','Guess Which One',{s:{title:'Only *one* of these is real',ans:'C',n1:'',n2:'',n3:'',n4:'',hl:'#ef4444',reveal:false},
 words:[['title','Title (put *stars* around words to colour them)',2],['ans','Right answer (A, B, C or D)'],['n1','Label A (optional)'],['n2','Label B (optional)'],['n3','Label C (optional)'],['n4','Label D (optional)']],media:[['a','Add photo A'],['b','Add photo B'],['c','Add photo C'],['d','Add photo D']],
 ctl:s=>sec('Answer',TG('reveal','Show the answer',s.reveal)),cols:[['hl','Title colour']],
 draw(s,u){bgG('#fdf6ec','#f3e6d3');blk('title','Title',u*60,u*170,W-u*120,u*230,()=>hl(s.title,W/2,u*285,W-u*120,u*90,'Bricolage',false,'#111',s.hl,'col'));
  const sz=u*460,gap=u*40,x0=(W-sz*2-gap)/2,y0=u*520;['a','b','c','d'].forEach((k,i)=>{const L='ABCD'[i],x=x0+(i%2)*(sz+gap),y=y0+Math.floor(i/2)*(sz+gap+u*60),win=s.reveal&&s.ans.trim().toUpperCase()===L;
   blk(k,'Photo '+L,x,y,sz,sz+u*50,()=>{if(s.reveal&&!win)g.globalAlpha*=.45;media(k,x,y,sz,sz,u*34,{sc:'rgba(0,0,0,.2)',bw:win?u*10:0,bc:'#22c55e',ph:'Add photo'});g.globalAlpha=1;g.fillStyle='#111';g.beginPath();g.arc(x+u*60,y+u*60,u*42,0,7);g.fill();tx(L,x+u*60,y+u*62,u*50,'Anton','#fff','center');
    const n=s['n'+(i+1)];if(n&&n.trim())fitT(n,x+sz/2,y+sz+u*34,sz,u*40,'Sans','#111','center',true);if(s.reveal)(win?check:cross)(x+sz-u*60,y+u*60,u*40,true)})})}});

/* ================= 24. You between side panels ================= */
add('ci_sides','You + Side Panels',{s:{t1:'this would look so good on you',t2:'stop scrolling and go get one of these',p1:'Online Shop',p2:'Making people rich',acc:'#34d399'},
 words:[['t1','Left panel words',2],['t2','Right panel words',2],['p1','Left label'],['p2','Right label']],media:[['me','Add or record your video'],['a','Add the left clip'],['b','Add the right clip']],cols:[['acc','Outline and highlight']],
 draw(s,u){full('me');const w=u*330,h=u*1000,y=(H-h)/2;[['a',s.t1,s.p1,u*30],['b',s.t2,s.p2,W-u*30-w]].forEach(([k,t,p,x],i)=>{blk(k,i?'Right panel':'Left panel',x,y,w,h,()=>{media(k,x,y,w,h,u*30,{bw:u*5,bc:s.acc,sc:'rgba(0,0,0,.5)'});
   if(t.trim()){g.save();sh('rgba(0,0,0,.6)',u*10,u*3);g.font=fnt(u*36,'Sans',true);wrap(t,w-u*40).slice(0,3).forEach((l,j)=>tx(l,x+w/2,y+u*110+j*u*44,u*36,'Sans','#fff','center','middle',true));g.restore()}
   if(p.trim()){const words=p.split(' '),last=words.pop(),first=words.join(' ');let fs=u*30;g.font=fnt(fs,'Sans',true);while(g.measureText(p).width>w-u*130&&fs>u*16){fs-=u;g.font=fnt(fs,'Sans',true)}const pw=Math.min(w-u*30,g.measureText(p).width+u*96);g.fillStyle='rgba(15,18,22,.85)';rr(x+(w-pw)/2,y+h-u*110,pw,u*64,u*32);g.fill();
    const fx=x+(w-pw)/2+u*24;g.fillStyle=s.acc;g.beginPath();g.arc(fx+u*12,y+h-u*78,u*12,0,7);g.fill();tx(first+(first?' ':''),fx+u*36,y+h-u*78,fs,'Sans','#fff','left','middle',true);const fw=g.measureText(first+(first?' ':'')).width;tx(last,fx+u*36+fw,y+h-u*78,fs,'Sans',s.acc,'left','middle',true)}},{text:true})})}});
add('ci_sidestat','You + Stat Panel',{s:{num:'$10,000',label:'made in 30 days',sub:'with one simple offer',cap:'Here is *exactly* how',size:8,hl:'#34d399',acc:'#34d399'},
 words:[['num','Big number'],['label','Label'],['sub','Small line']].concat(CAPW),media:[['me','Add or record your video'],['a','Add proof (optional)']],cols:[['acc','Accent']],
 draw(s,u){full('me');const x=W-u*450,y=u*260,w=u*410,h=u*720;blk('stat','Stat panel',x,y,w,h,()=>{g.save();sh('rgba(0,0,0,.45)',u*40,u*14);g.fillStyle='rgba(12,14,18,.88)';rr(x,y,w,h,u*36);g.fill();g.restore();g.lineWidth=u*4;g.strokeStyle=s.acc;rr(x,y,w,h,u*36);g.stroke();
   if(M('a'))media('a',x+u*24,y+u*24,w-u*48,h*.5,u*24,{shadow:false});else{g.strokeStyle=s.acc;g.lineWidth=u*10;g.lineCap='round';g.lineJoin='round';g.beginPath();[[0,.9],[.2,.75],[.4,.8],[.6,.5],[.8,.4],[1,.1]].forEach(([a,b],i)=>{const px=x+u*50+a*(w-u*100),py=y+u*60+b*h*.38;i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()}
   fitT(s.num,x+w/2,y+h*.66,w-u*40,u*96,'Anton',s.acc,'center');fitT(s.label,x+w/2,y+h*.78,w-u*40,u*40,'Sans','#fff','center',true);fitT(s.sub,x+w/2,y+h*.87,w-u*40,u*32,'Sans','rgba(255,255,255,.6)','center')});caption(s,u,H*.82)}});

/* ================= 25. Clip + keyword + framed you ================= */
add('ci_explain','Clip + Keyword + You',{s:{tag:'Recast Navigation',word:'Navigation',cap:"And finally, there's Recast Navigation, which helps your enemies",acc:'#f5b333',bg1:'#2a2238',bg2:'#1b1626'},
 words:[['tag','Tag on the clip'],['word','Big keyword'],['cap','Caption',2]],media:[['src','Add the clip'],['me','Add or record your video']],cols:[['acc','Frame colour'],['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);panel('src','Top clip',u*14,u*130,W-u*28,u*820,u*44,{bw:u*8,bc:s.acc,sc:'rgba(0,0,0,.4)'});
  if(s.tag.trim())blk('tag','Clip tag',W-u*560,u*820,u*500,u*100,()=>pill(s.tag,W-u*80,u*870,u*44,s.acc,'#111',{align:'right',r:u*12}));
  blk('word','Keyword',u*40,u*990,W-u*80,u*150,()=>{g.save();sh('rgba(0,0,0,.4)',u*16,u*6);fitT(s.word,W/2,u*1065,W-u*80,u*110,'Sans',s.acc,'center',true);g.restore()});
  panel('me','Your video',u*70,u*1190,W-u*140,H-u*1190+u*40,u*44,{bw:u*10,bc:s.acc,sc:'rgba(0,0,0,.4)'});
  if(s.cap.trim())blk('cap','Caption',u*40,H-u*460,W-u*80,u*200,()=>{g.font=fnt(u*50,'Sans',true);const L=wrap(s.cap,W-u*200).slice(0,3),bh=L.length*u*62+u*36,bw=Math.max(...L.map(l=>g.measureText(l).width))+u*60;g.fillStyle='rgba(40,40,40,.72)';rr(u*50,H-u*440,bw,bh,u*20);g.fill();L.forEach((l,i)=>tx(l,u*80,H-u*440+u*50+i*u*62,u*50,'Sans','#fff','left','middle',true))})}});
add('ci_infocard','Info Card + You',{s:{maker:'MakerName',name:'Terrain3D',desc:'A high performance, editable terrain system for Godot 4.',tags:'Godot 4, C++, MIT licence',link:'github.com/maker/project',count:'2 / 10',word:'is *Terrain3D*',acc:'#f5b333',bg1:'#f3ece2',bg2:'#ebe2d6'},
 words:[['maker','Small top name'],['name','Big name'],['desc','Description',2],['tags','Tags (split with commas)'],['link','Link line'],['count','Counter'],['word','Keyword line (put *stars* around words for the highlight)']],media:[['logo','Add a logo (optional)'],['me','Add or record your video']],cols:[['acc','Frame colour'],['bg1','Background top'],['bg2','Background bottom']],
 draw(s,u){bgG(s.bg1,s.bg2);const x=u*14,y=u*130,w=W-u*28,h=u*820;blk('card','Info card',x,y,w,h,()=>{g.save();sh('rgba(0,0,0,.35)',u*40,u*14);g.fillStyle='#0f131c';rr(x,y,w,h,u*44);g.fill();g.restore();g.lineWidth=u*8;g.strokeStyle=s.acc;rr(x,y,w,h,u*44);g.stroke();
   if(M('logo')){g.save();rr(x+u*66,y+u*70,u*100,u*100,u*22);g.clip();cover(M('logo'),x+u*66,y+u*70,u*100,u*100);g.restore()}else{g.fillStyle='#3b82f6';rr(x+u*66,y+u*70,u*100,u*100,u*22);g.fill();tx((s.maker||'?')[0],x+u*116,y+u*122,u*56,'Sans','#fff','center','middle',true)}
   fitT(s.maker,x+u*190,y+u*120,u*460,u*52,'Sans','#9aa3b2','left',true);if(s.count.trim())pill(s.count,x+w-u*70,y+u*120,u*42,s.acc,'#111',{align:'right',font:'Sans'});
   fitT(s.name,x+u*66,y+u*300,w-u*130,u*150,'Sans','#fff','left',true);g.font=fnt(u*54,'Sans');wrap(s.desc,w-u*130).slice(0,3).forEach((l,i)=>tx(l,x+u*66,y+u*440+i*u*66,u*54,'Sans','#d6dae2','left'));
   let tx0=x+u*66;s.tags.split(',').map(t=>t.trim()).filter(Boolean).slice(0,4).forEach(t=>{const tw=pill(t,tx0,y+h-u*190,u*44,'#141922','#fff',{align:'left',stroke:u*3,sc:'#3a4150'});tx0+=tw+u*20});
   tx(s.link,x+u*66,y+h-u*80,u*36,'Sans','#9aa3b2','left')});
  blk('word','Keyword line',u*40,u*990,W-u*80,u*150,()=>hl(s.word,W/2,u*1065,W-u*80,u*110,'Sans',true,'#111',s.acc,'box',{hlt:'#111'}));
  panel('me','Your video',u*70,u*1190,W-u*140,H-u*1190+u*40,u*44,{bw:u*10,bc:s.acc,sc:'rgba(0,0,0,.3)'})}});

/* ================= 26. Joke charts ================= */
function card(u,x,y,w,h){g.save();sh('rgba(0,0,0,.45)',u*50,u*18);g.fillStyle='#fff';rr(x,y,w,h,u*44);g.fill();g.restore()}
function darkBg(u){if(M('bg')){vidBox(M('bg'),0,0,W,H);g.fillStyle='rgba(20,20,24,.6)';g.fillRect(0,0,W,H)}else bgG('#2b2b30','#1d1d21')}
add('ci_pie','Joke Pie Chart',{s:{title:'Did this happen?',slices:'No|88|#3b8bc6\nNo but in yellow|12|#f3c244'},
 words:[['title','Title'],['slices','Slices: name | amount | colour',4]],media:[['bg','Add a background (optional)']],
 draw(s,u){darkBg(u);const x=u*50,y=u*720,w=W-u*100,h=u*720;blk('card','Chart card',x,y,w,h,()=>{card(u,x,y,w,h);fitT(s.title,W/2-u*60,y+u*90,w-u*200,u*96,'Sans','#111','center');
   const S=LN(s.slices).slice(0,6).map(SP),tot=S.reduce((a,r)=>a+(+r[1]||0),0)||1,cx=x+u*300,cy=y+u*420,r=u*250;
   let a=-Math.PI/2+Math.PI*2*((+S[S.length-1][1]||0)/tot);S.forEach(([n,v,c],i)=>{const sw=Math.PI*2*(+v||0)/tot;g.fillStyle=c||['#3b8bc6','#f3c244','#ef4444','#22c55e','#8b5cf6','#f97316'][i];g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,a,a+sw);g.closePath();g.fill();a+=sw});
   S.forEach(([n,v,c],i)=>{const ly=y+u*250+i*u*170;g.fillStyle=c||'#999';g.fillRect(x+u*620,ly-u*36,u*72,u*72);g.font=fnt(u*58,'Serif',true);const NL=wrap(n,w-u*740).slice(0,2);NL.forEach((l,j)=>tx(l,x+u*712,ly-(NL.length-1)*u*31+j*u*62,u*58,'Serif','#111','left','middle',true))})})}});
add('ci_bars','Joke Bar Chart',{s:{title:'How I spend my day',bars:'Scrolling|9|#ef4444\nSaying I will start tomorrow|7|#f59e0b\nActually working|1|#22c55e\nThinking about food|6|#3b82f6',unit:'hours'},
 words:[['title','Title'],['bars','Bars: name | value | colour',5],['unit','Unit (optional)']],media:[['bg','Add a background (optional)']],
 draw(s,u){darkBg(u);const B=LN(s.bars).slice(0,7).map(SP),x=u*50,w=W-u*100,h=u*240+B.length*u*170,y=(H-h)/2;blk('card','Chart card',x,y,w,h,()=>{card(u,x,y,w,h);fitT(s.title,W/2,y+u*100,w-u*100,u*80,'Sans','#111','center',true);
   const mx=Math.max(1,...B.map(b=>+b[1]||0));B.forEach(([n,v,c],i)=>{const by=y+u*220+i*u*170,bw=(w-u*160)*(+v||0)/mx;fitT(n,x+u*60,by,w-u*120,u*40,'Sans','#333','left',true);g.fillStyle=c||'#3b82f6';rr(x+u*60,by+u*36,Math.max(u*40,bw),u*70,u*14);g.fill();
    tx((v||'')+(s.unit?' '+s.unit:''),x+u*80+Math.max(u*40,bw)+(bw>w-u*400?-u*40-u*200:0),by+u*72,u*36,'Sans',bw>w-u*400?'#fff':'#333','left','middle',true)})})}});

/* ================= 27. Photo + name cards ================= */
add('ci_namecard','Name Card',{s:{name:'Hoo Lee Sheet'},words:[['name','Name under the photo']],media:[['p','Add the photo'],['bg','Add a background (optional)']],
 draw(s,u){darkBg(u);const x=u*50,y=u*560,w=W-u*100,h=u*860;blk('card','Name card',x,y,w,h,()=>{g.save();sh('rgba(0,0,0,.5)',u*40,u*14);g.fillStyle='#1f1f24';rr(x,y,w,h,u*50);g.fill();g.restore();g.fillStyle='#f3f3f1';rr(x+u*28,y+u*28,w-u*56,h-u*56,u*40);g.fill();
   media('p',x+u*190,y+u*28,w-u*380,h*.7,0,{shadow:false,ph:'Add photo'});fitT(s.name,W/2,y+h*.86,w-u*120,u*130,'Sans','#222','center')})}});
add('ci_badge','ID Badge',{s:{org:'YOUR COMPANY',name:'Your Name',role:'Employee of the Month',id:'ID 0042',acc:'#2563eb'},
 words:[['org','Company'],['name','Name'],['role','Role'],['id','ID number']],media:[['p','Add the photo'],['bg','Add a background (optional)']],cols:[['acc','Badge colour']],
 draw(s,u){darkBg(u);const x=u*170,y=u*420,w=W-u*340,h=u*1200;blk('badge','Badge',x,u*0,w,y+h,()=>{g.fillStyle=s.acc;g.fillRect(W/2-u*40,0,u*80,y+u*40);g.fillStyle='#c9ccd1';rr(W/2-u*70,y-u*40,u*140,u*80,u*16);g.fill();
   g.save();sh('rgba(0,0,0,.5)',u*40,u*14);g.fillStyle='#fff';rr(x,y,w,h,u*44);g.fill();g.restore();g.fillStyle=s.acc;g.save();rr(x,y,w,h,u*44);g.clip();g.fillRect(x,y,w,u*200);g.restore();g.fillStyle='#1f2937';rr(W/2-u*70,y+u*30,u*140,u*26,u*13);g.fill();
   fitT(s.org,W/2,y+u*130,w-u*80,u*50,'Sans','#fff','center',true);media('p',W/2-u*230,y+u*250,u*460,u*520,u*30,{shadow:false,ph:'Add photo'});fitT(s.name,W/2,y+u*860,w-u*80,u*80,'Sans','#111','center',true);fitT(s.role,W/2,y+u*940,w-u*80,u*44,'Sans',s.acc,'center',true);
   for(let i=0;i<46;i++){const bw=u*(2+(i*7)%6);g.fillStyle='#111';g.fillRect(x+u*90+i*u*12.5,y+u*1010,bw,u*110)}tx(s.id,W/2,y+u*1160,u*32,'Sans','#555','center')})}});

/* ================= Shape holder: one frame, any shape, any photo or video ================= */
add('ci_holder','Shape Holder',{s:{head:'YOUR TITLE HERE',sub:'Tap the frame, then pick a shape',bg:'#0f1730',acc:'#34d17f',_b:{ph:{shape:'heart'}}},
 words:[['head','Title'],['sub','Small line under the title']],media:[['ph','Add a photo or video']],cols:[['bg','Background'],['acc','Border colour']],
 draw(s,u){bgG(s.bg,'#05070f');
  if(s.head.trim())blk('head','Title',u*60,u*150,W-u*120,u*200,()=>fitT(s.head,W/2,u*230,W-u*140,u*110,'Anton','#fff','center'));
  if(s.sub.trim())blk('sub','Small line',u*60,u*340,W-u*120,u*80,()=>fitT(s.sub,W/2,u*380,W-u*140,u*40,'Sans','rgba(255,255,255,.75)','center',true));
  const w=u*880,h=u*1100,x=(W-w)/2,y=u*470;panel('ph','Photo holder',x,y,w,h,u*60,{bw:u*12,bc:s.acc,ph:'Add a photo or video'})}});

/* ================= Read along: a PDF or text shown paragraph by paragraph, with you reacting ================= */
const RD_SAMPLE='Paste your article, story or notes here, or upload a PDF or text file.\n\nEvery paragraph becomes its own slide, one after the other.\n\nAdd a video or photo of you reacting, then save it as a video.';
function rdSplit(text,max){text=String(text||'').replace(/\r/g,'');let ps=/\n\s*\n/.test(text)?text.split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ')):text.split('\n');
  const out=[];max=Math.max(15,+max||45);
  ps.map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean).forEach(p=>{const wc=p.split(' ').length;if(wc<=max){out.push(p);return}
    const sent=p.match(/[^.!?]+[.!?]+["')\]”’]*\s*|[^.!?]+$/g)||[p];let cur='';sent.forEach(t=>{t=t.trim();if(!t)return;const n=(cur?cur.split(' ').length:0)+t.split(' ').length;if(cur&&n>max){out.push(cur);cur=t}else cur=cur?cur+' '+t:t});if(cur)out.push(cur)});
  return out.length?out:['']}
const rdCache={k:'',v:[]};
function rdList(s){const k=s.text+'|'+s.max;if(rdCache.k!==k){rdCache.k=k;rdCache.v=rdSplit(s.text,s.max)}return rdCache.v}
window.RD_LIST=rdList;
function rdTimes(s,L){const wpm=Math.max(80,+s.wpm||170);return L.map(p=>Math.max(2.2,p.split(' ').length/wpm*60))}
/* work out which slide to show: by hand, while previewing, or by the time while a video is being made */
function rdWhere(s,L){const d=rdTimes(s,L),tot=d.reduce((a,b)=>a+b,0);let t=null;
  const mv=T.v&&T.v.me;
  if(T._rec!=null)t=T._rec;else if(T._anim)t=(performance.now()-T._p0)/1000;
  else if(EXP&&mv&&mv.duration>0&&isFinite(mv.duration))t=s.fit!=='off'?mv.currentTime/mv.duration*tot:mv.currentTime;
  if(t==null){return {i:Math.max(0,Math.min(L.length-1,+s.cur||0)),f:1,tot,d,live:false}}
  let a=0,i=0;for(;i<d.length-1&&t>=a+d[i];i++)a+=d[i];const f=Math.min(1,(t-a)/.35);
  if(T._anim&&t>tot+.5){T._anim=false;s.cur=L.length-1}
  return {i,f:f<0?0:f,tot,d,live:true}}
function rdPdfParas(pages){const paras=[];let cur='';
  pages.forEach(items=>{const rows=[];items.forEach(it=>{if(!it.s)return;let r=rows.find(r=>Math.abs(r.y-it.y)<Math.max(2,it.h*.4));if(!r){r={y:it.y,h:it.h,it:[]};rows.push(r)}r.it.push(it)});
    rows.sort((a,b)=>b.y-a.y);const lines=rows.map(r=>{r.it.sort((a,b)=>a.x-b.x);let t='',px=null;r.it.forEach(it=>{if(px!=null&&it.x-px>it.h*.18&&!/^\s/.test(it.s)&&!/\s$/.test(t))t+=' ';t+=it.s;px=it.x+it.w});return {y:r.y,h:r.h,t:t.replace(/\s+/g,' ').trim(),w:Math.max(...r.it.map(i=>i.x+i.w))-Math.min(...r.it.map(i=>i.x))}}).filter(l=>l.t&&!/^\d{1,4}$/.test(l.t));
    const gaps=[];for(let i=1;i<lines.length;i++)gaps.push(lines[i-1].y-lines[i].y);gaps.sort((a,b)=>a-b);const med=gaps.length?gaps[Math.floor(gaps.length/2)]:0,mx=Math.max(1,...lines.map(l=>l.w));
    lines.forEach((l,i)=>{const prev=lines[i-1];let brk=!prev||(med>0&&prev.y-l.y>med*1.45)||(/[.!?:”"]$/.test(prev.t)&&prev.w<mx*.72);
      if(brk&&cur){paras.push(cur);cur=''}
      if(cur&&/[a-z]-$/.test(cur)&&/^[a-z]/.test(l.t))cur=cur.slice(0,-1)+l.t;else cur=cur?cur+' '+l.t:l.t});
    if(cur&&/[.!?”"]$/.test(cur)){paras.push(cur);cur=''}});
  if(cur)paras.push(cur);return paras.join('\n\n')}
window.RD_PDF=rdPdfParas;
function rdLoadPdfJs(){return new Promise((ok,no)=>{if(window.pdfjsLib)return ok(window.pdfjsLib);const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  sc.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)}catch(e){no(e)}};sc.onerror=()=>no(new Error('offline'));document.head.appendChild(sc)})}
async function rdReadFile(f){if(!f)return;const isPdf=/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name);let txt='';
  try{if(isPdf){toast('Reading the PDF…');const lib=await rdLoadPdfJs(),doc=await lib.getDocument({data:await f.arrayBuffer()}).promise,pages=[];
      for(let n=1;n<=Math.min(doc.numPages,60);n++){const pg=await doc.getPage(n),c=await pg.getTextContent();pages.push(c.items.map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.abs(i.height||i.transform[3]||10)})))}
      txt=rdPdfParas(pages)}
    else{txt=(await f.text()).trim()}}
  catch(e){toast(isPdf?'Could not read that PDF. Check you are online, or paste the text instead.':'Could not read that file.');return}
  if(!txt.trim()){toast('No text found in that file. Scanned PDFs are pictures, so paste the text instead.');return}
  if(!T||T.id!=='ci_read')return;T.s.text=txt;T.s.cur=0;T.s.title=T.s.title||f.name.replace(/\.[^.]+$/,'');mount();draw();toast('Done. '+rdList(T.s).length+' slides.')}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='rdFile'){rdReadFile(e.target.files[0]);e.target.value=''}});
add('ci_read','Read Along',{s:{title:'',text:RD_SAMPLE,max:45,wpm:170,cur:0,layout:'below',look:'card',card:'#12172a',ink:'#ffffff',acc:'#34d17f',bg:'#0b1020',fit:'on',_b:{}},
 words:[['title','Small title (optional)']],media:[['me','Your reaction video or photo']],
 ctl:s=>sec('Your text',AB('rdpick','Upload a PDF or text file','pri')+'<input type="file" id="rdFile" accept=".pdf,.txt,.md,text/plain,application/pdf" hidden>'+TX('text','Or paste it here. A blank line starts a new slide.',s.text,8)+R('max','Longest slide (words)',15,120,s.max)+'<p class="hint" style="margin:4px 0 0;font-size:12px;opacity:.7">PDF reading needs the internet. Scanned PDFs are pictures, so paste those instead.</p>')
  +sec('Slides',AB('rdprev','‹ Back')+AB('rdnext','Next ›')+AB('rdplay','▶ Preview all slides')+R('wpm','Reading speed (words a minute)',80,300,s.wpm)+PL('fit','With your video',{on:'Slides fit the video length',off:'Slides at reading speed'},s.fit)+AB('rdsave','Save slides video (no clip added)'))
  +sec('Look',PL('layout','Layout',{below:'You below',above:'You above',bubble:'Small bubble'},s.layout)+PL('look','Slide style',{card:'Dark card',paper:'Paper',plain:'Text only'},s.look)),
 cols:[['bg','Background'],['card','Card'],['ink','Text'],['acc','Accent']],
 act(a){const s=this.s,L=rdList(s);
  if(a==='rdpick'){const el=document.getElementById('rdFile');if(el)el.click();return}
  if(a==='rdprev'){T._anim=false;s.cur=Math.max(0,(+s.cur||0)-1);draw();return}
  if(a==='rdnext'){T._anim=false;s.cur=Math.min(L.length-1,(+s.cur||0)+1);draw();return}
  if(a==='rdplay'){T._anim=!T._anim;T._p0=performance.now();const f=()=>{if(!T._anim||T.id!=='ci_read'){draw();return}render();requestAnimationFrame(f)};if(T._anim)f();else draw();return}
  if(a==='rdsave'){T._anim=false;if(Object.keys(T.v||{}).length){toast('You added a video, so tap Save at the top. It records the slides with your video and sound.');return}
   const tot=rdTimes(s,L).reduce((x,y)=>x+y,0);(async()=>{const b=await recordVideo(Math.min(300,Math.max(3,tot)),t=>{T._rec=t});T._rec=null;if(b)showVideo(b)})();return}
  return cmAct.call(this,a)},
 draw(s,u){const L=rdList(s),wh=rdWhere(s,L),i=wh.i,txt=L[i]||'',ink=s.ink,lay=s.layout;
  bgG(s.bg,'#000');
  let cx=u*60,cy,cw=W-u*120,ch,mx,my,mw,mh,mr=u*50;
  if(lay==='below'){cy=u*110;ch=u*850;mx=u*60;my=u*1000;mw=W-u*120;mh=H-my-u*110}
  else if(lay==='above'){mx=u*60;my=u*110;mw=W-u*120;mh=u*850;cy=u*1000;ch=H-cy-u*110}
  else{cy=u*110;ch=H-u*110-u*330;mw=u*420;mh=u*420;mx=W-u*60-mw;my=H-u*110-mh-u*60;mr=u*60}
  const fade=wh.live?wh.f:1,dy=(1-fade)*u*40;
  blk('card','Slide',cx,cy,cw,ch,()=>{g.save();g.globalAlpha*=1;
    if(s.look!=='plain'){g.save();sh('rgba(0,0,0,.4)',u*40,u*14);g.fillStyle=s.look==='paper'?'#f7f3ea':s.card;rr(cx,cy,cw,ch,u*46);g.fill();g.restore()}
    const col=s.look==='paper'?'#1a1a1a':ink,pad=u*64,top=cy+u*(s.title.trim()?150:110),bot=cy+ch-u*(lay==='bubble'?290:70);
    /* progress and counter */
    const n=L.length,bw=cw-pad*2;g.fillStyle=s.look==='paper'?'rgba(0,0,0,.12)':'rgba(255,255,255,.16)';rr(cx+pad,cy+u*48,bw,u*10,u*5);g.fill();g.fillStyle=s.acc;rr(cx+pad,cy+u*48,Math.max(u*10,bw*(i+1)/n),u*10,u*5);g.fill();
    tx((i+1)+' / '+n,cx+cw-pad,cy+u*92,u*30,'Sans',s.look==='paper'?'rgba(0,0,0,.55)':'rgba(255,255,255,.6)','right','middle',true);
    if(s.title.trim())tx(s.title.slice(0,40),cx+pad,cy+u*92,u*30,'Sans',s.acc,'left','middle',true);
    /* the paragraph, as large as it will fit */
    const maxW=cw-pad*2,maxH=bot-top;let fs=u*84,Ln=[];for(;fs>u*30;fs-=u*3){g.font=fnt(fs,'Bricolage',true);Ln=wrap(txt,maxW);if(Ln.length*fs*1.26<=maxH)break}
    g.font=fnt(fs,'Bricolage',true);g.textAlign='left';g.textBaseline='middle';const lh=fs*1.26,y0=top+(maxH-Ln.length*lh)/2+lh/2+dy;
    g.globalAlpha*=fade;if(s.look==='plain'){g.lineJoin='round';g.lineWidth=fs*.16;g.strokeStyle='#000'}
    Ln.forEach((l,k)=>{if(s.look==='plain')g.strokeText(l,cx+pad,y0+k*lh);g.fillStyle=col;g.fillText(l,cx+pad,y0+k*lh)});g.restore()});
  panel('me','Your reaction',mx,my,mw,mh,mr,{bw:u*8,bc:s.acc,ph:'Add your reaction'})}});

/* ================= Goal celebration: three animated templates ================= */
const gRnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
/* seconds into the animation, or null when showing the finished picture */
function gTime(){if(T._rec!=null)return T._rec;if(T._anim){const t=(performance.now()-T._p0)/1000;if(t>6.5){T._anim=false;return null}return t}return null}
const gEase=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
const gBack=x=>{x=Math.max(0,Math.min(1,x));const c=2.2;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const gCtl=(s,words)=>sec('Animation',AB('gplay','▶ Preview the animation')+AB('gsave','Save as a video (6 seconds)'))+words;
function gAct(a){if(a==='gplay'){T._anim=!T._anim;T._p0=performance.now();const f=()=>{if(!T._anim||!T.id||!/^ci_goal/.test(T.id)){draw();return}render();requestAnimationFrame(f)};if(T._anim)f();else draw();return true}
  if(a==='gsave'){T._anim=false;(async()=>{const b=await recordVideo(6,t=>{T._rec=t});T._rec=null;if(b)showVideo(b)})();return true}return false}

/* 1. Goal Burst: shockwave rings, spinning rays, confetti and a slamming GOAL */
add('ci_goalburst','Goal Burst',{s:{big:'GOAL!',name:'Daniel Okoro',min:"67'",home:'Vesuvio',away:'Bianconera',hs:'2',as:'1',bg:'#3a0612',acc:'#ffd23f',_b:{ph:{shape:'circle'}}},
 ctl:s=>gCtl(s,sec('Words',TX('big','Big word',s.big)+TX('name','Scorer',s.name)+TX('min','Minute',s.min)+TX('home','Home team',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away team',s.away)+TX('as','Away goals',s.as))),
 media:[['ph','Scorer photo']],cols:[['bg','Background'],['acc','Burst colour']],
 act(a){if(gAct(a))return;return cmAct.call(this,a)},
 draw(s,u){const t0=gTime(),t=t0==null?9:t0,live=t0!=null,cx=W/2,cy=u*860;
  bgG(s.bg,'#000');
  /* spinning rays */
  g.save();g.translate(cx,cy);g.rotate(t*.22);const N=22;for(let i=0;i<N;i++){g.fillStyle=i%2?'rgba(255,255,255,0)':s.acc;g.globalAlpha=(i%2?0:.2)*gEase(t/.6);g.beginPath();g.moveTo(0,0);g.arc(0,0,H,i*2*Math.PI/N,(i+1)*2*Math.PI/N);g.closePath();g.fill()}g.restore();g.globalAlpha=1;
  const rg=g.createRadialGradient(cx,cy,u*100,cx,cy,H*.7);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  /* shockwave rings */
  for(let k=0;k<3;k++){const ph=live?((t*.9-k*.33)%1+1)%1:.25+k*.28;if(live&&t*.9-k*.33<0)continue;g.strokeStyle=s.acc;g.globalAlpha=(1-ph)*.7;g.lineWidth=u*(5+16*(1-ph));g.beginPath();g.arc(cx,cy,u*330+ph*u*620,0,7);g.stroke()}g.globalAlpha=1;
  /* confetti */
  const cols=[s.acc,'#ffffff','#ff4d6d','#4dd2ff','#7cff6b'];for(let i=0;i<64;i++){const sp=u*(220+gRnd(i,3)*420),yy=((gRnd(i,2)*H*1.3+t*sp)%(H*1.2))-H*.1,xx=gRnd(i,1)*W+Math.sin(t*2+i)*u*30,rot=t*(2+gRnd(i,4)*5)+i;g.save();g.translate(xx,yy);g.rotate(rot);g.fillStyle=cols[i%5];g.globalAlpha=.9;g.fillRect(-u*9,-u*5,u*18,u*10);g.restore()}
  /* photo pops in */
  const pop=live?gBack((t-.05)/.55):1,sh2=live&&t>.3&&t<.75?Math.sin(t*90)*u*10*(1-(t-.3)/.45):0;
  g.save();g.translate(cx+sh2,cy);g.scale(Math.max(.01,pop),Math.max(.01,pop));g.translate(-cx,-cy);
  panel('ph','Scorer photo',cx-u*320,cy-u*320,u*640,u*640,u*60,{bw:u*16,bc:s.acc,ph:'Add the scorer'});g.restore();
  /* GOAL slams down */
  const sl=live?gBack((t-.25)/.5):1,al=live?Math.min(1,Math.max(0,(t-.2)*8)):1;
  g.save();g.globalAlpha=al;blk('big','Big word',u*30,u*110,W-u*60,u*330,()=>{g.save();g.translate(W/2+sh2,u*290);g.rotate(-.07);const z=.6+.4*Math.max(0,sl)+(live&&t>.3&&t<.6?.06:0);g.scale(z,z);const fs=fitFont(s.big,W-u*100,u*300,'Anton',false,u*90);g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=u*22;g.strokeStyle='#111';g.strokeText(s.big,0,u*10);g.strokeStyle='#fff';g.lineWidth=u*10;g.strokeText(s.big,0,0);g.fillStyle=s.acc;g.fillText(s.big,0,0);g.restore()});g.restore();
  /* name, minute, score */
  const up=live?gEase((t-.7)/.5):1;g.save();g.globalAlpha=up;g.translate(0,(1-up)*u*60);
  blk('name','Scorer name',u*40,u*1250,W-u*80,u*200,()=>fitT((s.name||'').toUpperCase(),W/2,u*1330,W-u*100,u*130,'Anton','#fff','center'));
  blk('min','Minute',W/2-u*140,u*1430,u*280,u*100,()=>{g.fillStyle=s.acc;rr(W/2-u*110,u*1445,u*220,u*84,u*42);g.fill();tx(s.min,W/2,u*1488,u*58,'Anton','#111','center','middle')});
  blk('score','Score',u*60,u*1590,W-u*120,u*180,()=>{g.fillStyle='rgba(0,0,0,.55)';rr(u*60,u*1600,W-u*120,u*150,u*75);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=u*3;g.stroke();
    tx((s.home||'').toUpperCase(),u*130,u*1675,u*44,'Sans','#fff','left','middle',true);tx((s.away||'').toUpperCase(),W-u*130,u*1675,u*44,'Sans','#fff','right','middle',true);tx(s.hs+'  –  '+s.as,W/2,u*1675,u*84,'Anton',s.acc,'center','middle')});
  g.restore()}});

/* 2. Stadium Board: the scorer as a glowing LED screen, with a flashing GOAL */
const LED={c:null,x:null,tc:null,tx:null};
add('ci_goalboard','Stadium Board',{s:{big:'GOAL!',name:'OKORO',line:"67'  VESUVIO 2-1 BIANCONERA",bg:'#07080c',acc:'#ffb21a',colour:'on'},
 ctl:s=>gCtl(s,sec('Words',TX('big','Big word',s.big)+TX('name','Scorer',s.name)+TX('line','Bottom line (minute and score)',s.line))+sec('Look',PL('colour','Photo dots',{on:'Full colour',amber:'One colour'},s.colour))),
 media:[['ph','Scorer photo']],cols:[['bg','Screen'],['acc','LED colour']],
 act(a){if(gAct(a))return;return cmAct.call(this,a)},
 draw(s,u){const t0=gTime(),t=t0==null?9:t0,live=t0!=null,CW=92,PR=72,TR=56,pitch=(W-u*100)/CW,x0=(W-CW*pitch)/2,y0=u*180;
  g.fillStyle=s.bg;g.fillRect(0,0,W,H);
  /* stadium frame */
  g.fillStyle='#14161d';rr(u*30,u*130,W-u*60,(PR+TR)*pitch+u*100,u*36);g.fill();g.strokeStyle='#2a2e3a';g.lineWidth=u*6;g.stroke();
  const el=M('ph'),lc=LED.c||(LED.c=document.createElement('canvas'));lc.width=CW;lc.height=PR;const lx=LED.x||(LED.x=lc.getContext('2d',{willReadFrequently:true}));lx.fillStyle='#000';lx.fillRect(0,0,CW,PR);
  let has=false;if(el&&(el.readyState>=2||el.tagName==='CANVAS'||el.tagName==='IMG')){const vw=el.videoWidth||el.width,vh=el.videoHeight||el.height,sc=Math.max(CW/vw,PR/vh);try{lx.drawImage(el,(CW-vw*sc)/2,(PR-vh*sc)*.3,vw*sc,vh*sc);has=true}catch(e){}}
  const px=has?lx.getImageData(0,0,CW,PR).data:null;
  const tc=LED.tc||(LED.tc=document.createElement('canvas'));tc.width=CW;tc.height=TR;const tcx=LED.tx||(LED.tx=tc.getContext('2d',{willReadFrequently:true}));tcx.clearRect(0,0,CW,TR);tcx.fillStyle='#fff';tcx.textAlign='center';tcx.textBaseline='middle';
  const blink=live&&t>.9?Math.floor(t*3)%2===0:true;
  if(blink){tcx.font='400 '+(TR*.58|0)+'px Anton, Impact, sans-serif';tcx.fillText(s.big||'',CW/2,TR*.3)}
  tcx.font='800 '+(TR*.21|0)+'px "Helvetica Neue",Arial,sans-serif';tcx.fillText((s.name||'').toUpperCase(),CW/2,TR*.66);
  {let fz=TR*.17|0;for(;fz>5;fz--){tcx.font='700 '+fz+'px "Helvetica Neue",Arial,sans-serif';if(tcx.measureText(s.line||'').width<=CW-8)break}tcx.fillText(s.line||'',CW/2,TR*.9)}
  const td=tcx.getImageData(0,0,CW,TR).data,sweep=live?((t*.7)%1)*(PR+TR+8)-4:-99,reveal=live?t/1.4*(PR+2):999;
  const amber=s.acc;g.save();
  for(let r=0;r<PR+TR;r++){for(let c=0;c<CW;c++){const X=x0+c*pitch+pitch/2,Y=y0+r*pitch+pitch/2;let on=false,col=amber,a=1;
      if(r<PR){if(px){const i=(r*CW+c)*4,lum=(px[i]*.3+px[i+1]*.59+px[i+2]*.11)/255;if(r<reveal){on=lum>.03;a=.55+lum*.6;col=s.colour==='on'?'rgb('+Math.min(255,px[i]*1.5|0)+','+Math.min(255,px[i+1]*1.5|0)+','+Math.min(255,px[i+2]*1.5|0)+')':amber}}else if(!EXP&&(r+c)%7===0){on=true;a=.25}}
      else{const rr0=r-PR,v=td[(rr0*CW+c)*4+3]/255;if(v>.4){on=true;a=.7+.3*v;col=amber}}
      if(on&&Math.abs(r-sweep)<1.6)a=Math.min(1,a+.5);
      g.globalAlpha=1;g.fillStyle=on?col:'#1b1e27';g.beginPath();g.arc(X,Y,pitch*(on?.4:.3),0,7);if(on){g.globalAlpha=Math.min(1,a)}g.fill()}}
  g.restore();g.globalAlpha=1;
  if(live&&t>.9&&blink){const gl=g.createRadialGradient(W/2,y0+(PR+TR*.3)*pitch,10,W/2,y0+(PR+TR*.3)*pitch,W*.6);gl.addColorStop(0,'rgba(255,178,26,.20)');gl.addColorStop(1,'rgba(255,178,26,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
  blk('screen','LED screen',u*30,u*130,W-u*60,(PR+TR)*pitch+u*100,()=>{},{text:false});
  /* floodlights */
  for(const sx of [u*110,W-u*110]){for(let k=0;k<6;k++){g.fillStyle=(live&&Math.floor(t*4+k)%3===0)?'#fff7d6':'#d9d3b8';g.beginPath();g.arc(sx+(k%3-1)*u*34,u*70+((k/3)|0)*u*34,u*13,0,7);g.fill()}}}});

/* 3. Hologram Goal Card: a collectible foil card that flips in and shimmers */
add('ci_goalcard','Hologram Goal Card',{s:{top:'GOAL OF THE MATCH',name:'OKORO',team:'Vesuvio',min:"67'",spd:'112 km/h',dist:'24 m',score:'VESUVIO 2-1 BIANCONERA',bg:'#05060d',acc:'#7df9ff',_b:{ph:{shape:'arch'}}},
 ctl:s=>gCtl(s,sec('Words',TX('top','Top line',s.top)+TX('name','Player',s.name)+TX('team','Team',s.team)+TX('min','Minute',s.min)+TX('spd','Shot speed',s.spd)+TX('dist','Distance',s.dist)+TX('score','Score line',s.score))),
 media:[['ph','Scorer photo']],cols:[['bg','Background'],['acc','Foil colour']],
 act(a){if(gAct(a))return;return cmAct.call(this,a)},
 draw(s,u){const t0=gTime(),t=t0==null?9:t0,live=t0!=null;
  const bgr=g.createRadialGradient(W/2,H*.45,u*50,W/2,H*.45,H*.8);bgr.addColorStop(0,'#1b2140');bgr.addColorStop(1,s.bg);g.fillStyle=bgr;g.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){const a=.2+.5*Math.abs(Math.sin(t*1.6+i*2.3));g.fillStyle='rgba(255,255,255,'+(a*(.4+gRnd(i,8)*.6))+')';g.beginPath();g.arc(gRnd(i,5)*W,((gRnd(i,6)*H-t*u*40*(.3+gRnd(i,9)))%H+H)%H,u*(2+gRnd(i,7)*5),0,7);g.fill()}
  const cw=u*780,ch=u*1180,cx=W/2,cy=H/2+Math.sin(t*1.4)*u*(live?10:0);
  const fl=live?gEase(t/.9):1,ang=(1-fl)*Math.PI/2,sx=Math.max(.02,Math.cos(ang));
  g.save();g.translate(cx,cy);g.scale(sx,1);g.rotate((1-fl)*.15);g.translate(-cx,-cy);
  const x=cx-cw/2,y=cy-ch/2;
  blk('card','Card',x,y,cw,ch,()=>{
    g.save();sh('rgba(0,0,0,.6)',u*60,u*30);const cg=g.createLinearGradient(x,y,x+cw,y+ch);cg.addColorStop(0,'#1b2038');cg.addColorStop(1,'#0a0c18');g.fillStyle=cg;rr(x,y,cw,ch,u*50);g.fill();g.restore();
    /* holographic foil */
    g.save();rr(x,y,cw,ch,u*50);g.clip();const sw=live?((t*.45)%1.4)-.2:.55;
    const hg=g.createLinearGradient(x+cw*(sw-.5),y,x+cw*(sw+.2),y+ch*.6);['#ff3d8b','#ffd23f','#5bff9a','#4dd2ff','#a366ff','#ff3d8b'].forEach((c,i,a)=>hg.addColorStop(i/(a.length-1),c));g.globalCompositeOperation='screen';g.globalAlpha=.34;g.fillStyle=hg;g.fillRect(x,y,cw,ch);
    g.globalAlpha=.5;const sg=g.createLinearGradient(x+cw*(sw-.08),y,x+cw*(sw+.08),y+ch*.25);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.9)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(x,y,cw,ch);
    g.globalCompositeOperation='source-over';g.globalAlpha=.07;g.strokeStyle='#fff';g.lineWidth=u*2;for(let i=-ch;i<cw;i+=u*26){g.beginPath();g.moveTo(x+i,y+ch);g.lineTo(x+i+ch,y);g.stroke()}g.restore();
    const bg2=g.createLinearGradient(x,y,x+cw,y+ch);bg2.addColorStop(0,s.acc);bg2.addColorStop(.5,'#ffffff');bg2.addColorStop(1,s.acc);g.strokeStyle=bg2;g.lineWidth=u*9;rr(x+u*6,y+u*6,cw-u*12,ch-u*12,u*46);g.stroke();
    tx(s.top,cx,y+u*72,u*38,'Sans',s.acc,'center','middle',true);
    for(let i=0;i<5;i++){g.fillStyle='#ffd23f';g.save();g.translate(cx+(i-2)*u*46,y+u*128);g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?u*8:u*18;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.restore()}
  });
  panel('ph','Scorer photo',x+u*70,y+u*170,cw-u*140,u*560,u*40,{bw:u*8,bc:s.acc,ph:'Add the scorer'});
  blk('name','Player',x+u*40,y+u*730,cw-u*80,u*150,()=>fitT((s.name||'').toUpperCase(),cx,y+u*805,cw-u*100,u*110,'Anton','#fff','center'));
  blk('team','Team',x+u*40,y+u*870,cw-u*80,u*60,()=>tx((s.team||'').toUpperCase(),cx,y+u*900,u*38,'Sans','rgba(255,255,255,.7)','center','middle',true));
  blk('stats','Stats',x+u*50,y+u*950,cw-u*100,u*140,()=>{const cells=[['MINUTE',s.min],['SHOT SPEED',s.spd],['DISTANCE',s.dist]],cwid=(cw-u*100)/3;cells.forEach((c,i)=>{const X=x+u*50+i*cwid;g.fillStyle='rgba(255,255,255,.07)';rr(X+u*6,y+u*950,cwid-u*12,u*130,u*22);g.fill();tx(c[1],X+cwid/2,y+u*1000,u*50,'Anton','#fff','center','middle');tx(c[0],X+cwid/2,y+u*1054,u*21,'Sans',s.acc,'center','middle',true)})});
  tx(s.score,cx,y+ch-u*50,u*28,'Sans','rgba(255,255,255,.55)','center','middle',true);
  g.restore()}});
})();
