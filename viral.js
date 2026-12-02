/* Umacut: extra viral designs on soft white backgrounds (this-or-that poll, guess the player, big number, timeline). */
(function(){
const SOFT={cloud:['#f8f7f3','#ebe9e3','#17150f','#6a6458'],mist:['#f3f6fa','#e1e8f1','#101828','#5b6678'],sand:['#f8f1e5','#eadfc9','#2a2114','#7a6b52'],sage:['#f0f5ef','#dce8da','#13231a','#566b5d'],blush:['#fbf1f1','#f1dede','#2a1416','#82605f'],sky:['#f0f6fd','#d9e8f8','#0f1f3a','#566a8a']};
const THM={cloud:'Cloud',mist:'Mist',sand:'Sand',sage:'Sage',blush:'Blush',sky:'Sky'};
const pal=s=>{const p=SOFT[s.theme]||SOFT.cloud;return {a:p[0],b:p[1],tx:p[2],sub:p[3]}};
function vbg(s){const p=pal(s),gr=g.createLinearGradient(0,0,W*.4,H);gr.addColorStop(0,p.a);gr.addColorStop(1,p.b);g.fillStyle=gr;g.fillRect(0,0,W,H);return p}
const ink=c=>{const m=String(c).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);return m&&(parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11)>150?'#14120f':'#ffffff'};
const LOOKV=s=>sec('Look',PL('theme','Background',THM,s.theme)+C('acc','Accent colour',s.acc));
const BR=(s,p)=>{if(!s.brand||!s.brand.trim())return;const u=W/1080;blk('brand','Brand',W/2-u*200,H-u*84,u*400,u*50,()=>{g.fillStyle=p.sub;g.font=fnt(u*28,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.brand,W/2,H-u*58)})};
function photo(k,x,y,w,h,rad,col){const m=(T.v&&T.v[k])||(T.im&&T.im[k]);g.save();rr(x,y,w,h,rad);g.clip();
 if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,sc=Math.max(w/mw,h/mh);g.drawImage(m,x+(w-mw*sc)/2,y+(h-mh*sc)*.3,mw*sc,mh*sc)}
 else{g.fillStyle=col;g.globalAlpha=.18;g.fillRect(x,y,w,h);g.globalAlpha=.5;g.fillStyle=col;const cx=x+w/2;g.beginPath();g.arc(cx,y+h*.38,Math.min(w,h)*.16,0,7);g.fill();g.beginPath();g.ellipse(cx,y+h*.38+Math.min(w,h)*.5,Math.min(w,h)*.3,Math.min(w,h)*.26,0,Math.PI,0);g.fill()}g.restore()}
function V(id,def){const t=Object.assign({fmt:'1080x1350',im:{},v:{},maxImg:1600,onImg(){setTimeout(mount,0)}},def);TPL[id]=t;return t}

/* ---- 1. This or That ---- */
V('v_poll',{name:'This or That',s:{q:'WHO WINS THIS ONE?',a:'MESSI',b:'RONALDO',apct:54,show:true,theme:'cloud',acc:'#2563eb',acc2:'#e11d48',brand:'umacut.online',cta:'Vote in the comments 👇'},
 ui(){const s=this.s;return sec('Question',TX('q','Question',s.q,2)+TX('a','Option A',s.a)+TX('b','Option B',s.b)+FB('pa','Add photo for A')+FB('pb','Add photo for B'))
  +sec('Votes',TG('show','Show vote bar',s.show)+R('apct','A gets %',1,99,s.apct)+TX('cta','Bottom line',s.cta))
  +sec('Look',PL('theme','Background',THM,s.theme)+C('acc','Colour A',s.acc)+C('acc2','Colour B',s.acc2)+TX('brand','Brand',s.brand))},
 draw(){const s=this.s,u=W/1080,p=vbg(s);
  blk('q','Question',u*50,u*60,W-u*100,u*260,()=>{g.fillStyle=p.tx;g.font=fnt(u*92,'Anton');g.textAlign='center';g.textBaseline='middle';const L=wrap(s.q.toUpperCase(),W-u*140).slice(0,3);L.forEach((l,i)=>g.fillText(l,W/2,u*190+(i-(L.length-1)/2)*u*100))});
  const y=u*360,h=H-y-u*330,gap=u*20,w=(W-u*100-gap)/2;
  [['a','pa',s.acc,u*50],['b','pb',s.acc2,u*50+w+gap]].forEach(([k,pk,col,x])=>{blk('c'+k,'Option '+k.toUpperCase(),x,y,w,h,()=>{g.fillStyle='#fff';rr(x,y,w,h,u*34);g.fill();g.strokeStyle=col;g.lineWidth=u*8;g.stroke();
   photo(pk,x+u*14,y+u*14,w-u*28,h-u*190,u*24,col);g.fillStyle=col;rr(x+u*14,y+h-u*160,w-u*28,u*146,u*24);g.fill();g.fillStyle=ink(col);g.font=fnt(u*(s[k].length>9?50:64),'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s[k].toUpperCase(),x+w/2,y+h-u*87,w-u*50)})});
  blk('vs','VS',W/2-u*58,y+h/2-u*58,u*116,u*116,()=>{g.fillStyle=p.tx;g.beginPath();g.arc(W/2,y+h/2,u*56,0,7);g.fill();g.fillStyle=p.a;g.font=fnt(u*50,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('VS',W/2,y+h/2+u*3)});
  if(s.show){const by=y+h+u*40,bw=W-u*100,a=s.apct/100;blk('bar','Vote bar',u*50,by,bw,u*90,()=>{g.fillStyle='rgba(0,0,0,.08)';rr(u*50,by,bw,u*64,u*32);g.fill();g.save();rr(u*50,by,bw,u*64,u*32);g.clip();g.fillStyle=s.acc;g.fillRect(u*50,by,bw*a,u*64);g.fillStyle=s.acc2;g.fillRect(u*50+bw*a,by,bw*(1-a),u*64);g.restore();
   g.font=fnt(u*34,'Sans',true);g.textBaseline='middle';g.fillStyle=ink(s.acc);g.textAlign='left';g.fillText(s.apct+'%',u*50+u*26,by+u*33);g.fillStyle=ink(s.acc2);g.textAlign='right';g.fillText((100-s.apct)+'%',u*50+bw-u*26,by+u*33)})}
  if(s.cta.trim())blk('cta','Bottom line',u*50,H-u*210,W-u*100,u*70,()=>{g.fillStyle=p.tx;g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.cta,W/2,H-u*175)});
  BR(s,p)}});

/* ---- 2. Guess the Player ---- */
V('v_quiz',{name:'Guess the Player',s:{title:'GUESS THE PLAYER',clues:'Won the Ballon d\'Or in 2018\nPlayed for Real Madrid and Inter\nCaptained Croatia to a World Cup final\nWears number 10',answer:'Luka Modric',reveal:false,theme:'cloud',acc:'#16a34a',brand:'umacut.online'},
 ui(){const s=this.s;return sec('Clues',TX('title','Title',s.title)+'<div class="ctl"><span>Clues (easy to hard, top to bottom)</span>'+LE('clues',{cols:[{ph:'Type a clue',w:1}],blank:[''],add:'+ Add a clue',start:()=>lines(s.clues).map(l=>[l]),fmt:r=>r[0].trim()})+'</div>')
  +sec('Answer',FB('ph','Add the player photo')+TX('answer','Answer',s.answer)+TG('reveal','Show the answer',s.reveal))+LOOKV(s)+sec('Brand',TX('brand','Brand',s.brand))},
 draw(){const s=this.s,u=W/1080,p=vbg(s),cl=lines(s.clues).slice(0,5);
  blk('title','Title',u*50,u*50,W-u*100,u*120,()=>{g.fillStyle=p.tx;g.font=fnt(u*96,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.title.toUpperCase(),W/2,u*110,W-u*100)});
  const py=u*200,ph=u*400,pw=u*400;blk('photo','Photo',W/2-pw/2,py,pw,ph,()=>{g.fillStyle='#fff';rr(W/2-pw/2-u*10,py-u*10,pw+u*20,ph+u*20,u*36);g.fill();photo('ph',W/2-pw/2,py,pw,ph,u*28,s.acc);
   if(!s.reveal&&!(T.im&&T.im.ph)){g.fillStyle=s.acc;g.font=fnt(u*200,'Anton');g.textAlign='center';g.textBaseline='middle';g.globalAlpha=.9;g.fillText('?',W/2,py+ph*.52);g.globalAlpha=1}});
  const top=py+ph+u*50,avail=H-top-u*190,rh=Math.min(u*120,(avail-(cl.length-1)*u*14)/Math.max(1,cl.length));
  cl.forEach((c,i)=>{const y=top+i*(rh+u*14);blk('cl'+i,'Clue '+(i+1),u*60,y,W-u*120,rh,()=>{g.fillStyle='#fff';rr(u*60,y,W-u*120,rh,u*22);g.fill();g.fillStyle=s.acc;g.beginPath();g.arc(u*60+rh/2,y+rh/2,rh*.32,0,7);g.fill();g.fillStyle=ink(s.acc);g.font=fnt(rh*.38,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),u*60+rh/2,y+rh/2+rh*.02);
   g.fillStyle=p.tx;g.font=fnt(Math.min(u*38,rh*.34),'Sans',true);g.textAlign='left';const L=wrap(c,W-u*120-rh*1.3).slice(0,2);L.forEach((l,j)=>g.fillText(l,u*60+rh*.95,y+rh/2+(j-(L.length-1)/2)*u*42))})});
  blk('ans','Answer',u*60,H-u*170,W-u*120,u*100,()=>{if(s.reveal){g.fillStyle=s.acc;rr(u*60,H-u*170,W-u*120,u*100,u*50);g.fill();g.fillStyle=ink(s.acc);g.font=fnt(u*56,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.answer.toUpperCase(),W/2,H-u*118,W-u*180)}
   else{g.fillStyle=p.tx;g.font=fnt(u*42,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('Comment your answer 👇',W/2,H-u*120)}});
  BR(s,p)}});

/* ---- 3. Big Number ---- */
V('v_stat',{name:'Big Number',s:{label:'PRICE OF A BAG OF RICE',num:'₦85,000',change:'+42%',dir:'up',cap:'Compared with this time last year',src:'Source: add your source',theme:'sand',acc:'#e11d48',brand:'umacut.online'},
 ui(){const s=this.s;return sec('The number',TX('label','What is it about?',s.label)+TX('num','Big number',s.num)+TX('change','Change (for example +42%)',s.change)+PL('dir','Direction',{up:'Going up',down:'Going down',flat:'No arrow'},s.dir)+TX('cap','Small line',s.cap,2)+TX('src','Source',s.src))
  +sec('Photo (optional)',FB('ph','Add a photo'))+LOOKV(s)+sec('Brand',TX('brand','Brand',s.brand))},
 draw(){const s=this.s,u=W/1080,p=vbg(s),hasP=!!((T.v&&T.v.ph)||(T.im&&T.im.ph));
  if(hasP){blk('photo','Photo',u*50,u*50,W-u*100,u*420,()=>photo('ph',u*50,u*50,W-u*100,u*420,u*34,s.acc),{text:false})}
  const cy=hasP?u*700:H*.42;
  blk('label','Label',u*50,cy-u*270,W-u*100,u*90,()=>{g.fillStyle=p.sub;g.font=fnt(u*46,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.label.toUpperCase(),W/2,cy-u*225,W-u*100)});
  const fs=fitFont(s.num,W-u*100,u*330,'Anton',false,u*100);blk('num','Number',u*50,cy-u*190,W-u*100,fs*1.1,()=>{g.fillStyle=p.tx;g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.num,W/2,cy-u*190+fs*.55)});
  const cy2=cy-u*190+fs*1.25;
  if(s.change.trim()){const f=u*66;g.font=fnt(f,'Anton');const tw=g.measureText(s.change).width+(s.dir==='flat'?0:f*1.3)+f*1.2,x=W/2-tw/2;blk('chg','Change',x,cy2,tw,f*1.9,()=>{g.fillStyle=s.acc;rr(x,cy2,tw,f*1.9,f*.95);g.fill();g.fillStyle=ink(s.acc);g.textBaseline='middle';g.textAlign='left';let tx=x+f*.6;
   if(s.dir!=='flat'){g.beginPath();const ay=cy2+f*.95,up=s.dir==='up';g.moveTo(tx,up?ay+f*.4:ay-f*.4);g.lineTo(tx+f*.5,up?ay-f*.45:ay+f*.45);g.lineTo(tx+f,up?ay+f*.4:ay-f*.4);g.closePath();g.fill();tx+=f*1.3}
   g.font=fnt(f,'Anton');g.fillText(s.change,tx,cy2+f*.97)})}
  if(s.cap.trim())blk('cap','Small line',u*80,cy2+u*180,W-u*160,u*140,()=>{g.fillStyle=p.tx;g.font=fnt(u*44,'Sans',true);g.textAlign='center';g.textBaseline='top';wrap(s.cap,W-u*160).slice(0,3).forEach((l,i)=>g.fillText(l,W/2,cy2+u*180+i*u*56))});
  if(s.src.trim())blk('src','Source',u*50,H-u*150,W-u*100,u*50,()=>{g.fillStyle=p.sub;g.font=fnt(u*28,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText(s.src,W/2,H-u*125)});
  BR(s,p)}});

/* ---- 4. Timeline ---- */
V('v_time',{name:'Timeline',s:{title:'HOW IT HAPPENED',sub:'A quick history',rows:'2015 | The club is founded\n2018 | First big trophy\n2021 | Record transfer signed\n2024 | Champions at last',theme:'mist',acc:'#2563eb',brand:'umacut.online'},
 ui(){const s=this.s;return sec('Events',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+'<div class="ctl"><span>Events (date, then what happened)</span>'+LE('rows',{cols:[{ph:'Year',w:1,max:12},{ph:'What happened',w:3}],blank:['',''],add:'+ Add an event',start:()=>lines(s.rows).map(l=>{const i=l.indexOf('|');return i<0?['',l]:[l.slice(0,i).trim(),l.slice(i+1).trim()]}),fmt:r=>(r[0].trim()||r[1].trim())?r[0].trim()+' | '+r[1].trim():''})+'</div>')+LOOKV(s)+sec('Brand',TX('brand','Brand',s.brand))},
 draw(){const s=this.s,u=W/1080,p=vbg(s),rows=lines(s.rows).slice(0,8).map(l=>{const i=l.indexOf('|');return i<0?{d:'',t:l}:{d:l.slice(0,i).trim(),t:l.slice(i+1).trim()}});
  blk('title','Title',u*60,u*60,W-u*120,u*170,()=>{g.fillStyle=p.tx;g.font=fnt(u*92,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(s.title.toUpperCase(),u*60,u*60,W-u*120);g.fillStyle=p.sub;g.font=fnt(u*38,'Sans',true);g.fillText(s.sub,u*60,u*170,W-u*120)});
  const top=u*290,n=Math.max(1,rows.length),rh=Math.min(u*150,(H-top-u*150)/n),lx=u*210;
  g.strokeStyle=s.acc;g.globalAlpha=.35;g.lineWidth=u*8;g.beginPath();g.moveTo(lx,top+rh*.4);g.lineTo(lx,top+(n-1)*rh+rh*.4);g.stroke();g.globalAlpha=1;
  rows.forEach((r,i)=>{const y=top+i*rh;blk('r'+i,'Event '+(i+1),u*50,y,W-u*100,rh,()=>{g.fillStyle=s.acc;g.font=fnt(Math.min(u*50,rh*.36),'Anton');g.textAlign='right';g.textBaseline='middle';g.fillText(r.d,lx-u*44,y+rh*.4);
   g.fillStyle='#fff';g.beginPath();g.arc(lx,y+rh*.4,u*24,0,7);g.fill();g.lineWidth=u*9;g.strokeStyle=s.acc;g.stroke();
   const bw=W-lx-u*90,bh=rh*.74;g.fillStyle='#fff';rr(lx+u*50,y+rh*.4-bh/2,bw,bh,u*20);g.fill();g.fillStyle=p.tx;g.font=fnt(Math.min(u*38,rh*.27),'Sans',true);g.textAlign='left';const L=wrap(r.t,bw-u*40).slice(0,2);L.forEach((l,j)=>g.fillText(l,lx+u*72,y+rh*.4+(j-(L.length-1)/2)*Math.min(u*44,rh*.3)))})});
  BR(s,p)}});

window.VIRAL_IDS=['v_poll','v_quiz','v_stat','v_time'];
})();
