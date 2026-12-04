/* Umacut Story maker: ready-made animated assets, all drawn live so they stay sharp at any size.
   Each asset draws itself around (0,0) inside a box about 200 units wide, at time t (seconds).
   p = options {col: main colour, skin, t}. */
(function(){
const TAU=Math.PI*2,S=Math.sin,C=Math.cos;
const em=(c,ch,sz)=>{c.font=Math.round(sz)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,sz*.05)};
const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const SKIN=['#8d5524','#c68642','#e0ac69','#f1c27d','#ffdbac','#5c3a21'];

/* ---------- a flat cartoon person, posed by angles ---------- */
function limb(c,x,y,a1,l1,a2,l2,w,col){const x1=x+S(a1)*l1,y1=y+C(a1)*l1,x2=x1+S(a1+a2)*l2,y2=y1+C(a1+a2)*l2;
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineTo(x2,y2);c.stroke();return [x2,y2]}
function person(c,o){const sk=o.skin||'#8d5524',sh=o.col||'#4f7dff',pa=o.pants||'#243046',hair=o.hair||'#1b1410',y0=o.bob||0;
  c.save();c.translate(0,y0);if(o.lean)c.rotate(o.lean);
  // back limbs
  limb(c,-4,30,o.lb[0],34,o.lb[1],34,15,'#1c2433');limb(c,0,-30,o.ab[0],26,o.ab[1],26,11,sk);
  // body
  c.fillStyle=sh;rr(c,-20,-38,40,72,16);c.fill();
  // front limbs
  limb(c,4,30,o.lf[0],34,o.lf[1],34,15,pa);const hand=limb(c,0,-30,o.af[0],26,o.af[1],26,11,sk);
  c.fillStyle='#111';[[o.lb,-4],[o.lf,4]].forEach(([l,x])=>{const x1=x+S(l[0])*34,y1=30+C(l[0])*34,x2=x1+S(l[0]+l[1])*34,y2=y1+C(l[0]+l[1])*34;c.beginPath();c.ellipse(x2+4,y2+3,9,5,0,0,TAU);c.fill()});
  // head
  c.save();c.translate(0,-58);if(o.tilt)c.rotate(o.tilt);c.fillStyle=sk;c.beginPath();c.arc(0,0,22,0,TAU);c.fill();
  c.fillStyle=hair;c.beginPath();c.arc(0,-4,22,Math.PI*1.05,Math.PI*1.95);c.fill();
  c.fillStyle='#111';const bl=o.blink?.6:3.2;c.beginPath();c.ellipse(-8,2,3,bl,0,0,TAU);c.ellipse(8,2,3,bl,0,0,TAU);c.fill();
  c.strokeStyle='#3a1a10';c.lineWidth=3;c.lineCap='round';c.beginPath();
  if(o.mouth==='open'){c.fillStyle='#3a1a10';c.ellipse(0,12,6,4+3*(o.talk||0),0,0,TAU);c.fill()}
  else if(o.mouth==='sad'){c.arc(0,17,7,Math.PI*1.15,Math.PI*1.85);c.stroke()}
  else{c.arc(0,8,8,Math.PI*.15,Math.PI*.85);c.stroke()}
  if(o.tears){c.fillStyle='#5ab3ff';for(let i=0;i<2;i++){const q=(o.t*1.3+i*.5)%1;c.beginPath();c.ellipse(i?9:-9,8+q*26,2.5,4,0,0,TAU);c.fill()}}
  c.restore();c.restore();return hand}
const PEOPLE={
  walk:t=>{const k=t*TAU*1.4,sw=S(k)*.55;return {lf:[sw,.15],lb:[-sw,.15],af:[-sw*.8,-.3],ab:[sw*.8,-.3],bob:-Math.abs(S(k))*4}},
  run:t=>{const k=t*TAU*2.4,sw=S(k)*.95;return {lf:[sw,.9+.5*S(k)],lb:[-sw,.9-.5*S(k)],af:[-sw,-1.4],ab:[sw,-1.4],bob:-Math.abs(S(k))*9,lean:.18}},
  wave:t=>({lf:[.08,0],lb:[-.08,0],af:[Math.PI*.85+S(t*TAU*2)*.35,.4],ab:[.15,-.2],tilt:S(t*TAU)*.06,blink:(t%3)<.12}),
  talk:t=>({lf:[.08,0],lb:[-.08,0],af:[.5+S(t*5)*.25,-1.2],ab:[-.2,-.2],mouth:'open',talk:Math.abs(S(t*14)),tilt:S(t*2)*.05,blink:(t%3.2)<.12}),
  cheer:t=>{const j=Math.abs(S(t*TAU*1.6));return {lf:[.25,.3*(1-j)],lb:[-.25,.3*(1-j)],af:[Math.PI*.9,.2],ab:[-Math.PI*.9,-.2],bob:-j*26,mouth:'open',talk:.6}},
  think:t=>({lf:[.08,0],lb:[-.08,0],af:[2.3,2.2],ab:[.2,-.2],tilt:.12+S(t*1.5)*.04,blink:(t%2.6)<.12}),
  sad:t=>({lf:[.05,0],lb:[-.05,0],af:[.1,.1],ab:[-.1,-.1],tilt:.25,mouth:'sad',tears:1,bob:S(t*3)*1.5}),
  dance:t=>{const k=t*TAU*1.8;return {lf:[.4+S(k)*.4,.3],lb:[-.4+S(k)*.4,.3],af:[Math.PI*.7+S(k)*.6,.8],ab:[-Math.PI*.7+S(k)*.6,-.8],bob:-Math.abs(S(k))*10,lean:S(k)*.15,mouth:'open',talk:.4}},
  point:t=>({lf:[.08,0],lb:[-.08,0],af:[Math.PI*.5+S(t*4)*.06,0],ab:[.1,-.2],tilt:-.05})};
const thinkBubble=(c,t)=>{c.fillStyle='#fff';c.strokeStyle='#222';c.lineWidth=3;[[30,-96,6],[42,-112,9]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke()});
  c.beginPath();c.ellipse(70,-140,30,22,0,0,TAU);c.fill();c.stroke();c.fillStyle='#222';c.font='900 28px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('?',70,-139+S(t*4)*2)};

/* ---------- particles ---------- */
function particles(c,t,n,fn){for(let i=0;i<n;i++)fn(i,rnd(i),rnd(i+77),rnd(i+191))}

const A={};const add=(id,name,cat,draw,o)=>A[id]=Object.assign({id,name,cat,draw},o||{});

/* People */
const PN={walk:'Walking',run:'Running',wave:'Waving',talk:'Talking',cheer:'Celebrating',think:'Thinking',sad:'Crying',dance:'Dancing',point:'Pointing'};
Object.keys(PEOPLE).forEach(k=>add('p_'+k,PN[k],'People',(c,t,p)=>{const o=PEOPLE[k](t);o.col=p.col;o.skin=p.skin;o.t=t;person(c,o);if(k==='think')thinkBubble(c,t)},{col:'#4f7dff',skin:1}));
add('p_two','Two people chatting','People',(c,t,p)=>{c.save();c.translate(-48,0);c.scale(.8,.8);person(c,Object.assign(PEOPLE.talk(t),{col:p.col,skin:p.skin}));c.restore();
  c.save();c.translate(48,0);c.scale(-.8,.8);const o=PEOPLE.talk(t+.7);o.talk=Math.abs(S(t*9+1))*(S(t*1.3)>0?1:0);if(!o.talk)o.mouth='';person(c,Object.assign(o,{col:'#ff6b6b',skin:SKIN[3]}));c.restore()},{col:'#4f7dff',skin:1});

/* Reactions */
add('r_laugh','Laughing','Reactions',(c,t)=>{c.rotate(S(t*18)*.08);c.translate(0,-Math.abs(S(t*9))*8);em(c,'😂',150)});
add('r_cry','Crying','Reactions',(c,t)=>{em(c,'😭',150);c.fillStyle='#5ab3ff';for(let i=0;i<6;i++){const q=(t*1.5+i/6)%1,x=(i%2?1:-1)*(30+q*40);c.globalAlpha=1-q;c.beginPath();c.ellipse(x,10+q*90,6,9,0,0,TAU);c.fill()}c.globalAlpha=1});
add('r_shock','Shocked','Reactions',(c,t)=>{const z=1+.12*Math.abs(S(t*6));c.scale(z,z);em(c,'😱',150)});
add('r_angry','Angry','Reactions',(c,t)=>{c.translate(S(t*40)*4,0);em(c,'😡',150);c.fillStyle='rgba(200,200,200,.8)';for(let i=0;i<4;i++){const q=(t+i/4)%1;c.globalAlpha=1-q;c.beginPath();c.arc((i%2?1:-1)*(55+q*25),-60-q*60,10+q*14,0,TAU);c.fill()}c.globalAlpha=1});
add('r_love','In love','Reactions',(c,t)=>{const z=1+.08*S(t*7);c.save();c.scale(z,z);em(c,'😍',150);c.restore();for(let i=0;i<5;i++){const q=(t*.7+i/5)%1;c.save();c.globalAlpha=1-q;c.translate((rnd(i)-.5)*160,-70-q*90);em(c,'❤️',26+rnd(i+3)*18);c.restore()}});
add('r_thumbs','Thumbs up','Reactions',(c,t)=>{const q=(t%1.2)/1.2,b=q<.3?1+.35*S(q/.3*Math.PI):1;c.scale(b,b);c.rotate(-.15+S(t*3)*.05);em(c,'👍',150)});
add('r_clap','Clapping','Reactions',(c,t)=>{const k=Math.abs(S(t*10));c.scale(1-.1*k,1+.06*k);em(c,'👏',150);if(k>.9){c.strokeStyle='#ffd23f';c.lineWidth=5;for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.4;c.beginPath();c.moveTo(C(a)*80,S(a)*80);c.lineTo(C(a)*100,S(a)*100);c.stroke()}}});
add('r_mind','Mind blown','Reactions',(c,t)=>{em(c,'🤯',150);const q=(t%1.4)/1.4;particles(c,t,14,(i,a,b)=>{const ang=a*TAU,d=40+q*140*(.6+b*.6);c.fillStyle=['#ffd23f','#ff6b6b','#fff','#ff9a1f'][i%4];c.globalAlpha=1-q;c.beginPath();c.arc(C(ang)*d,-50+S(ang)*d*.6-q*40,5+b*5,0,TAU);c.fill()});c.globalAlpha=1});
add('r_100','100 stamp','Reactions',(c,t)=>{const q=Math.min(1,(t%2)/.25),z=q<1?2.4-1.4*q:1;c.scale(z,z);c.rotate(-.18);em(c,'💯',150)});
add('r_fire','Fire','Reactions',(c,t)=>{c.scale(1+.05*S(t*13),1+.09*S(t*11+1));em(c,'🔥',160)});
add('r_heart','Heartbeat','Reactions',(c,t)=>{const q=t%1,z=1+.18*Math.max(0,S(q*TAU*2))*(q<.5?1:0);c.scale(z,z);em(c,'❤️',150)});
add('r_eyes','Side eye','Reactions',(c,t)=>{c.translate(S(t*2)*14,0);em(c,'👀',150)});
add('r_skull','Dead (lol)','Reactions',(c,t)=>{c.rotate(S(t*4)*.15);em(c,'💀',150)});
add('r_cool','Cool','Reactions',(c,t)=>{c.translate(0,S(t*3)*6);em(c,'😎',150)});

/* Weather & nature */
add('w_sun','Sun','Weather & nature',(c,t)=>{c.save();c.rotate(t*.6);c.fillStyle='#ffb21a';for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(-9,-62);c.lineTo(0,-92-6*S(t*4+i));c.lineTo(9,-62);c.fill()}c.restore();
  const g=c.createRadialGradient(-12,-12,8,0,0,58);g.addColorStop(0,'#fff6a8');g.addColorStop(1,'#ffc21a');c.fillStyle=g;c.beginPath();c.arc(0,0,56,0,TAU);c.fill()});
const cloud=(c,x,y,s,col)=>{c.fillStyle=col||'#ffffff';c.beginPath();c.arc(x-40*s,y,28*s,0,TAU);c.arc(x,y-18*s,38*s,0,TAU);c.arc(x+40*s,y,30*s,0,TAU);c.rect(x-40*s,y,80*s,28*s);c.fill()};
add('w_cloud','Cloud','Weather & nature',(c,t)=>{c.shadowColor='rgba(0,0,0,.15)';c.shadowBlur=12;cloud(c,S(t*.8)*12,0,1.3)});
add('w_rain','Rain','Weather & nature',(c,t)=>{c.strokeStyle='#5ab3ff';c.lineWidth=4;c.lineCap='round';for(let i=0;i<14;i++){const q=(t*1.6+rnd(i))%1,x=-70+rnd(i+5)*140;c.globalAlpha=1-q*.5;c.beginPath();c.moveTo(x,10+q*110);c.lineTo(x-4,24+q*110);c.stroke()}c.globalAlpha=1;cloud(c,0,-20,1.3,'#c9d3df')});
add('w_storm','Thunderstorm','Weather & nature',(c,t)=>{const f=(t%2.2)<.12;cloud(c,0,-30,1.4,f?'#e8ecf3':'#6b7686');if((t%2.2)<.3){c.fillStyle='#ffe23f';c.beginPath();c.moveTo(-6,0);c.lineTo(22,0);c.lineTo(4,40);c.lineTo(24,40);c.lineTo(-18,110);c.lineTo(-4,56);c.lineTo(-22,56);c.closePath();c.fill()}});
add('w_snow','Snowfall','Weather & nature',(c,t)=>{c.fillStyle='#fff';for(let i=0;i<26;i++){const q=(t*.25+rnd(i))%1,x=-100+rnd(i+9)*200+S(t*2+i)*10;c.globalAlpha=.9;c.beginPath();c.arc(x,-100+q*200,2.5+rnd(i+4)*4,0,TAU);c.fill()}c.globalAlpha=1},{full:1});
add('w_night','Moon & stars','Weather & nature',(c,t)=>{c.fillStyle='#ffe9a8';c.beginPath();c.arc(0,0,50,0,TAU);c.fill();c.fillStyle='rgba(0,0,0,0)';c.globalCompositeOperation='destination-out';c.beginPath();c.arc(22,-14,44,0,TAU);c.fill();c.globalCompositeOperation='source-over';
  for(let i=0;i<7;i++){const x=-90+rnd(i)*180,y=-90+rnd(i+3)*180;if(Math.hypot(x,y)<60)continue;c.globalAlpha=.4+.6*Math.abs(S(t*2+i));c.fillStyle='#fff';c.beginPath();c.arc(x,y,3+rnd(i+8)*3,0,TAU);c.fill()}c.globalAlpha=1});
add('w_rainbow','Rainbow','Weather & nature',(c,t)=>{const q=Math.min(1,t/1.2);['#ff3b30','#ff9500','#ffcc00','#34c759','#007aff','#5856d6'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=11;c.beginPath();c.arc(0,40,95-i*11,Math.PI,Math.PI+Math.PI*q);c.stroke()})});
add('w_wind','Wind','Weather & nature',(c,t)=>{c.strokeStyle='#9fb3c8';c.lineWidth=5;c.lineCap='round';for(let i=0;i<4;i++){const q=(t*.9+i/4)%1,y=-50+i*32,x=-110+q*220;c.globalAlpha=S(q*Math.PI);c.beginPath();c.moveTo(x-50,y);c.bezierCurveTo(x-20,y-12,x+10,y+12,x+40,y);c.stroke()}c.globalAlpha=1;
  c.save();c.translate(S(t*2)*40,S(t*3)*20);c.rotate(t*3);em(c,'🍃',40);c.restore()});
add('w_waves','Ocean waves','Weather & nature',(c,t)=>{[['#1e88e5',0],['#42a5f5',22],['#90caf9',44]].forEach(([col,o],i)=>{c.fillStyle=col;c.beginPath();c.moveTo(-110,100);for(let x=-110;x<=110;x+=6)c.lineTo(x,o-10+S(x/22+t*2.4+i)*9);c.lineTo(110,100);c.fill()})});
add('w_tree','Tree in the wind','Weather & nature',(c,t)=>{c.fillStyle='#7a4b2a';c.fillRect(-9,0,18,90);c.save();c.translate(0,0);c.rotate(S(t*1.6)*.06);c.fillStyle='#2e9e48';[[0,-40,50],[-34,-14,36],[34,-14,36],[0,-80,34]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});c.restore()});

/* Things & travel */
function car(c,t,col,bus){const w=bus?200:170,h=bus?78:52;c.save();c.translate(0,S(t*20)*1.2);c.fillStyle=col;rr(c,-w/2,-h,w,h,bus?12:16);c.fill();
  if(!bus){c.beginPath();c.moveTo(-44,-h);c.lineTo(-26,-h-30);c.lineTo(34,-h-30);c.lineTo(52,-h);c.fill();c.fillStyle='#bfe3ff';c.beginPath();c.moveTo(-36,-h-2);c.lineTo(-22,-h-24);c.lineTo(4,-h-24);c.lineTo(4,-h-2);c.fill();c.beginPath();c.moveTo(10,-h-2);c.lineTo(10,-h-24);c.lineTo(30,-h-24);c.lineTo(44,-h-2);c.fill()}
  else{c.fillStyle='#bfe3ff';for(let i=0;i<5;i++){rr(c,-w/2+12+i*37,-h+10,28,24,4);c.fill()}c.fillStyle='#111';c.fillRect(-w/2,-h+44,w,7);c.fillRect(-w/2,-h+58,w,4)}
  c.restore();[-w/2+38,w/2-38].forEach(x=>{c.save();c.translate(x,0);c.rotate(t*12);c.fillStyle='#1b1b1b';c.beginPath();c.arc(0,0,20,0,TAU);c.fill();c.fillStyle='#bbb';c.beginPath();c.arc(0,0,8,0,TAU);c.fill();c.fillStyle='#1b1b1b';c.fillRect(-1.5,-8,3,8);c.restore()});
  c.fillStyle='rgba(160,160,160,.5)';for(let i=0;i<3;i++){const q=(t*2+i/3)%1;c.globalAlpha=(1-q)*.6;c.beginPath();c.arc(-w/2-10-q*40,-10-q*12,6+q*10,0,TAU);c.fill()}c.globalAlpha=1}
add('t_car','Car','Things & travel',(c,t,p)=>car(c,t,p.col),{col:'#e8333a',move:'lr'});
add('t_danfo','Danfo bus','Things & travel',(c,t)=>car(c,t,'#ffc400',1),{move:'lr'});
add('t_plane','Airplane','Things & travel',(c,t)=>{c.translate(0,S(t*2)*8);c.rotate(S(t*2)*.04);em(c,'✈️',150)},{move:'lr'});
add('t_rocket','Rocket launch','Things & travel',(c,t)=>{c.translate(S(t*30)*1.5,0);c.fillStyle='#ff9a1f';c.save();c.translate(0,62);c.scale(1,1+.35*Math.abs(S(t*16)));c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(0,60,14,0);c.fill();c.restore();
  c.rotate(-Math.PI/4);em(c,'🚀',140)},{move:'up'});
add('t_phone','Phone ringing','Things & travel',(c,t)=>{const r=(t%1.5)<.8;c.rotate(r?S(t*40)*.12:0);em(c,'📱',140);if(r){c.strokeStyle='#22c55e';c.lineWidth=5;for(let i=1;i<3;i++){c.beginPath();c.arc(0,0,70+i*16,-.5,.5);c.stroke();c.beginPath();c.arc(0,0,70+i*16,Math.PI-.5,Math.PI+.5);c.stroke()}}});
add('t_money','Money rain','Things & travel',(c,t)=>{for(let i=0;i<14;i++){const q=(t*.45+rnd(i))%1;c.save();c.translate(-100+rnd(i+2)*200+S(t*2+i)*14,-110+q*220);c.rotate(S(t*3+i)*.6);em(c,'💵',34);c.restore()}},{full:1});
add('t_naira','Naira notes','Things & travel',(c,t)=>{for(let i=0;i<12;i++){const q=(t*.4+rnd(i+30))%1;c.save();c.translate(-100+rnd(i+12)*200+S(t*2+i)*14,-110+q*220);c.rotate(S(t*3+i)*.7);c.fillStyle='#2f8f5b';rr(c,-26,-13,52,26,3);c.fill();c.strokeStyle='#bfe6c9';c.lineWidth=2;rr(c,-22,-9,44,18,2);c.stroke();c.fillStyle='#e8f7ec';c.font='800 14px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('₦',0,1);c.restore()}},{full:1});
add('t_clock','Clock ticking','Things & travel',(c,t)=>{c.fillStyle='#fff';c.strokeStyle='#222';c.lineWidth=8;c.beginPath();c.arc(0,0,70,0,TAU);c.fill();c.stroke();for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);c.fillStyle='#222';c.fillRect(-2,-62,4,10);c.restore()}
  c.lineCap='round';c.save();c.rotate(t*TAU/12);c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(0,-34);c.stroke();c.restore();c.save();c.rotate(Math.floor(t)*TAU/60*5);c.strokeStyle='#e8333a';c.lineWidth=3;c.beginPath();c.moveTo(0,8);c.lineTo(0,-56);c.stroke();c.restore()});
add('t_bulb','Light bulb idea','Things & travel',(c,t)=>{const on=(t%2)>.4;if(on){c.save();c.globalAlpha=.35+.2*S(t*6);const g=c.createRadialGradient(0,-10,10,0,-10,110);g.addColorStop(0,'#fff3a0');g.addColorStop(1,'rgba(255,243,160,0)');c.fillStyle=g;c.beginPath();c.arc(0,-10,110,0,TAU);c.fill();c.restore()}
  c.globalAlpha=on?1:.55;em(c,'💡',140);c.globalAlpha=1});
add('t_hour','Hourglass','Things & travel',(c,t)=>{const q=t%3;c.rotate(q>2.6?(q-2.6)/.4*Math.PI:0);em(c,'⏳',140)});
add('t_gift','Gift','Things & travel',(c,t)=>{const q=(t%2)/2;c.translate(0,-Math.abs(S(q*TAU*2))*14);c.rotate(S(t*8)*.05);em(c,'🎁',140)});
add('t_house','House','Things & travel',(c,t)=>{c.fillStyle='#f2d0a4';c.fillRect(-60,-10,120,90);c.fillStyle='#c0392b';c.beginPath();c.moveTo(-75,-8);c.lineTo(0,-70);c.lineTo(75,-8);c.fill();c.fillStyle='#7a4b2a';c.fillRect(-14,30,28,50);c.fillStyle='#bfe3ff';c.fillRect(24,10,24,22);c.fillRect(-48,10,24,22);
  c.fillStyle='#8c4a2f';c.fillRect(28,-62,16,34);for(let i=0;i<4;i++){const q=(t*.6+i/4)%1;c.globalAlpha=(1-q)*.7;c.fillStyle='#cfd6de';c.beginPath();c.arc(36+S(q*5+i)*8,-70-q*70,8+q*12,0,TAU);c.fill()}c.globalAlpha=1});
add('t_pot','Jollof pot','Things & travel',(c,t)=>{em(c,'🍲',140);c.strokeStyle='rgba(220,220,220,.8)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;c.globalAlpha=1-q;c.beginPath();c.moveTo(-30+i*30,-50-q*50);c.quadraticCurveTo(-20+i*30+S(t*4+i)*10,-70-q*50,-30+i*30,-90-q*50);c.stroke()}c.globalAlpha=1});
add('t_drum','Talking drum','Things & travel',(c,t)=>{const k=Math.abs(S(t*9));c.scale(1+.06*k,1-.05*k);em(c,'🥁',140)});

/* Effects */
add('e_confetti','Confetti','Effects',(c,t)=>{particles(c,t,40,(i,a,b,d)=>{const q=(t*.5+a)%1;c.save();c.translate(-110+b*220+S(t*2+i)*16,-120+q*240);c.rotate(t*4+i);c.fillStyle=['#ff3b30','#ffcc00','#34c759','#007aff','#ff2d95','#af52de'][i%6];c.fillRect(-5,-3,10,6);c.restore()})},{full:1});
add('e_burst','Confetti pop','Effects',(c,t)=>{const q=Math.min(1,(t%2)/1.2);particles(c,t,36,(i,a,b)=>{const ang=a*TAU,d=q*(80+b*90);c.save();c.globalAlpha=1-q;c.translate(C(ang)*d,S(ang)*d+q*q*60);c.rotate(t*6+i);c.fillStyle=['#ff3b30','#ffcc00','#34c759','#007aff','#ff2d95'][i%5];c.fillRect(-6,-3,12,6);c.restore()})});
add('e_sparkle','Sparkles','Effects',(c,t)=>{for(let i=0;i<8;i++){const x=-90+rnd(i)*180,y=-90+rnd(i+4)*180,z=Math.max(0,S(t*3+i*1.7));c.save();c.translate(x,y);c.scale(z,z);c.fillStyle='#ffe066';c.beginPath();for(let k=0;k<8;k++){const r=k%2?6:22,a=k*Math.PI/4;c.lineTo(C(a)*r,S(a)*r)}c.fill();c.restore()}});
add('e_boom','BOOM!','Effects',(c,t,p)=>{const q=Math.min(1,(t%2)/.3),z=q<1?.3+.7*q:1+.04*S(t*20);c.scale(z,z);c.rotate(-.08);c.fillStyle='#ffd23f';c.strokeStyle='#111';c.lineWidth=6;c.beginPath();for(let k=0;k<24;k++){const r=k%2?62:100,a=k*Math.PI/12;c.lineTo(C(a)*r*1.2,S(a)*r*.9)}c.closePath();c.fill();c.stroke();
  c.fillStyle='#e8333a';c.font='900 46px Impact,"Arial Black",system-ui';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeText(p.text||'BOOM!',0,2);c.fillText(p.text||'BOOM!',0,2)},{text:'BOOM!'});
add('e_typing','Typing…','Effects',(c,t)=>{c.fillStyle='#e9e9eb';rr(c,-60,-30,120,60,30);c.fill();c.beginPath();c.arc(-54,26,10,0,TAU);c.fill();for(let i=0;i<3;i++){c.fillStyle='#8e8e93';c.beginPath();c.arc(-28+i*28,-Math.max(0,S(t*7-i*.8))*8,9,0,TAU);c.fill()}});
add('e_arrow','Pointing arrow','Effects',(c,t,p)=>{c.translate(S(t*6)*14,0);c.fillStyle=p.col;c.strokeStyle='#111';c.lineWidth=5;c.beginPath();c.moveTo(-80,-18);c.lineTo(20,-18);c.lineTo(20,-46);c.lineTo(84,0);c.lineTo(20,46);c.lineTo(20,18);c.lineTo(-80,18);c.closePath();c.fill();c.stroke()},{col:'#ffd23f'});
add('e_check','Tick','Effects',(c,t)=>{const q=Math.min(1,(t%3)/.6);c.fillStyle='#22c55e';c.beginPath();c.arc(0,0,70,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=16;c.lineCap='round';c.lineJoin='round';c.beginPath();const P=[[-34,2],[-8,28],[38,-26]];
  const L1=Math.hypot(26,26),L2=Math.hypot(46,54),d=q*(L1+L2);c.moveTo(...P[0]);if(d<L1)c.lineTo(-34+26*d/L1,2+26*d/L1);else{c.lineTo(...P[1]);const k=(d-L1)/L2;c.lineTo(-8+46*k,28-54*k)}c.stroke()});
add('e_cross','Wrong','Effects',(c,t)=>{const q=Math.min(1,(t%3)/.5);c.fillStyle='#ef4444';c.beginPath();c.arc(0,0,70,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=16;c.lineCap='round';const a=Math.min(1,q*2),b=Math.max(0,q*2-1);c.beginPath();c.moveTo(-30,-30);c.lineTo(-30+60*a,-30+60*a);if(b){c.moveTo(30,-30);c.lineTo(30-60*b,-30+60*b)}c.stroke()});
add('e_count','Countdown 3-2-1','Effects',(c,t,p)=>{const n=3-Math.floor(t%3.6),q=(t%1.2)/1.2;if(n<1){c.fillStyle=p.col;c.font='900 70px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('GO!',0,0);return}
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=12;c.beginPath();c.arc(0,0,80,0,TAU);c.stroke();c.strokeStyle=p.col;c.beginPath();c.arc(0,0,80,-Math.PI/2,-Math.PI/2+TAU*q);c.stroke();const z=1.4-.4*Math.min(1,q*4);c.scale(z,z);c.fillStyle='#fff';c.font='900 96px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(n),0,4)},{col:'#ffd23f'});
add('e_spin','Loading','Effects',(c,t,p)=>{for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);c.globalAlpha=((i-t*12)%12+12)%12/12;c.fillStyle=p.col;rr(c,-6,-70,12,28,6);c.fill();c.restore()}c.globalAlpha=1},{col:'#ffffff'});
add('e_qmarks','Question marks','Effects',(c,t)=>{for(let i=0;i<3;i++){const q=(t*.6+i/3)%1;c.save();c.globalAlpha=S(q*Math.PI);c.translate(-60+i*60,40-q*110);c.rotate(S(t*3+i)*.3);em(c,'❓',46);c.restore()}});
add('e_excl','Alert !','Effects',(c,t)=>{const q=(t%1.6)/1.6,z=q<.2?.5+q/.2*.7:1.2-.2*Math.min(1,(q-.2)*5);c.scale(z,z);c.rotate(S(t*20)*(q<.4?.12:0));em(c,'❗',140)});
add('e_zzz','Sleeping Zzz','Effects',(c,t)=>{for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;c.save();c.globalAlpha=S(q*Math.PI);c.fillStyle='#8ab4ff';c.font='900 '+(26+q*34)+'px system-ui';c.textAlign='center';c.fillText('Z',-30+q*60,40-q*110);c.restore()}});
add('e_hearts','Floating hearts','Effects',(c,t)=>{for(let i=0;i<10;i++){const q=(t*.35+rnd(i))%1;c.save();c.globalAlpha=S(q*Math.PI);c.translate(-80+rnd(i+6)*160+S(t*2+i)*14,100-q*210);em(c,'❤️',22+rnd(i+2)*22);c.restore()}});
add('e_speech','Speech bubble','Effects',(c,t,p)=>{const q=Math.min(1,(t%4)/.35),z=q<1?.4+.6*q+.1*S(q*Math.PI):1;c.scale(z,z);c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=5;rr(c,-95,-55,190,90,26);c.fill();c.stroke();c.beginPath();c.moveTo(-40,34);c.lineTo(-60,70);c.lineTo(-10,34);c.fillStyle='#fff';c.fill();c.stroke();c.fillRect(-42,30,30,8);
  c.fillStyle='#111';c.font='800 30px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(p.text||'Hello!',0,-10)},{text:'Hello!'});

/* Football */
const ball=(c,r,rot)=>{c.save();c.rotate(rot);c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke();c.fillStyle='#111';const pent=(x,y,s)=>{c.beginPath();for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5;c.lineTo(x+C(a)*s,y+S(a)*s)}c.fill()};pent(0,0,r*.32);for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5;c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();pent(C(a)*r*.82,S(a)*r*.82,r*.28);c.restore()}c.restore()};
add('f_ball','Bouncing ball','Football',(c,t)=>{const q=(t%1)/1,y=-Math.abs(S(q*Math.PI))*110+40;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,92,40*(1-(40-y)/220),8,0,0,TAU);c.fill();ball(c,42,t*5);c.translate(0,y)},{});
A.f_ball.draw=(c,t)=>{const q=t%1,y=-Math.abs(S(q*Math.PI))*110+40;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,92,34+y/8,8,0,0,TAU);c.fill();c.translate(0,y);const sq=q<.06||q>.94?.85:1;c.scale(1/sq,sq);ball(c,42,t*5)};
add('f_goal','Goal!','Football',(c,t)=>{const q=(t%2.4)/2.4;c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(-100,-60,200,110);c.lineWidth=1.5;c.strokeStyle='rgba(255,255,255,.6)';for(let x=-100;x<=100;x+=14){c.beginPath();c.moveTo(x,-60);c.lineTo(x+(q>.5?S((x+t*80)/12)*3:0),50);c.stroke()}for(let y=-60;y<=50;y+=14){c.beginPath();c.moveTo(-100,y);c.lineTo(100,y);c.stroke()}
  const k=Math.min(1,q*2);c.save();c.translate(-160+190*k,90-120*k+80*k*k);ball(c,22,t*8);c.restore();
  if(q>.5){c.save();const z=Math.min(1,(q-.5)*6);c.scale(z,z);c.fillStyle='#ffd23f';c.strokeStyle='#111';c.lineWidth=6;c.font='900 54px Impact,"Arial Black",system-ui';c.textAlign='center';c.textBaseline='middle';c.strokeText('GOAL!',0,-90);c.fillText('GOAL!',0,-90);c.restore()}});
add('f_trophy','Trophy','Football',(c,t)=>{c.translate(0,S(t*2)*5);em(c,'🏆',150);const q=(t%2)/2;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.6*S(q*Math.PI);c.fillStyle='#fff';c.translate(-60+q*120,-20);c.rotate(.5);c.fillRect(-6,-60,12,120);c.restore()});
add('f_yellow','Yellow card','Football',(c,t)=>{const q=Math.min(1,(t%3)/.4);c.rotate(-.2+.2*q);c.scale(.4+.6*q,.4+.6*q);c.fillStyle='rgba(0,0,0,.25)';rr(c,-36,-52,80,110,8);c.fill();c.fillStyle='#ffd400';rr(c,-40,-56,80,110,8);c.fill()});
add('f_red','Red card','Football',(c,t)=>{const q=Math.min(1,(t%3)/.4);c.rotate(-.2+.2*q);c.scale(.4+.6*q,.4+.6*q);c.fillStyle='rgba(0,0,0,.25)';rr(c,-36,-52,80,110,8);c.fill();c.fillStyle='#e8132a';rr(c,-40,-56,80,110,8);c.fill()});
add('f_whistle','Referee whistle','Football',(c,t)=>{c.rotate(S(t*25)*.05);em(c,'📣',130)});
add('f_boot','Kick','Football',(c,t)=>{const q=(t%1.4)/1.4,a=q<.4?-.8+q/.4*1.4:.6-(.6*(q-.4)/.6);c.save();c.rotate(a);c.translate(0,40);em(c,'🦵',110);c.restore();if(q>.4){c.save();c.translate(60+(q-.4)*200,30-(q-.4)*140);ball(c,20,t*9);c.restore()}});

/* default colours for assets that use them */
window.STORYASSETS={list:A,cats:['People','Reactions','Weather & nature','Things & travel','Effects','Football'],skins:SKIN,
  draw(c,id,t,p){const a=A[id];if(!a)return;c.save();try{a.draw(c,t,Object.assign({col:a.col||'#ffd23f',text:a.text},p||{},{skin:(p&&p.skin)||SKIN[0]}))}catch(e){}c.restore()},
  thumb(id){const k='_t';const a=A[id];if(!a)return '';if(a[k])return a[k];const cv=document.createElement('canvas');cv.width=cv.height=112;const c=cv.getContext('2d');c.translate(56,58);c.scale(.42,.42);
    if(a.full||id==='w_night'||id==='w_snow'||id==='t_naira'){c.fillStyle='#1f2a44';c.fillRect(-140,-140,280,280)}
    this.draw(c,id,.9,{});return a[k]=cv.toDataURL()}};
})();
