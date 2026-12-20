/* Umacut Pro football commentary templates (Dec 18).
   Seven full designs, one for each big commentary format:
   tactics board, player ratings, live match centre, xG and shot map, scout report, transfer rumour meter, power rankings.
   Everything is drawn from the user's own words, numbers and photos. Team badges are generated from kit colours unless the
   user uploads their own; no real club, league or broadcaster logos. Uses the helpers football.js shares as window.FXK. */
(function(){
if(!window.FXK)return;
const {mk,crest,kit,th,bg,title,tag,lum,wm,person,media,LOOK,BGS,teamsUI,photosUI,P,ini,U}=window.FXK;
const PRO_IDS=['fp_tactics','fp_ratings','fp_centre','fp_xg','fp_scout','fp_rumour','fp_power'];
window.FX_PRO=PRO_IDS;
const L=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const ink=c=>lum(c)>.62?'#111':'#fff';
function txt(t,x,y,px,key,bold,col,al,bl,maxW){g.font=fnt(px,key||'Sans',bold);g.fillStyle=col;g.textAlign=al||'left';g.textBaseline=bl||'middle';if(maxW)g.fillText(t,x,y,maxW);else g.fillText(t,x,y)}
function pill(t,x,y,h,bgc,fg,al){g.font=fnt(h*.5,'Sans',true);const w=g.measureText(t).width+h*.9;const x0=al==='right'?x-w:al==='center'?x-w/2:x;g.fillStyle=bgc;rr(x0,y,w,h,h/2);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x0+w/2,y+h/2+h*.03);return w}

/* ---------- the pitch ---------- */
function pitch(x,y,w,h,horiz,look){const u=U();g.save();
  const dark=look==='dark',c1=dark?'#13201a':'#1f7a3c',c2=dark?'#172820':'#238a44';
  g.fillStyle=c1;rr(x,y,w,h,u*18);g.fill();g.save();rr(x,y,w,h,u*18);g.clip();
  const n=12;for(let i=0;i<n;i+=2){g.fillStyle=c2;if(horiz)g.fillRect(x+i*w/n,y,w/n,h);else g.fillRect(x,y+i*h/n,w,h/n)}
  const vg=g.createRadialGradient(x+w/2,y+h/2,Math.min(w,h)*.2,x+w/2,y+h/2,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=vg;g.fillRect(x,y,w,h);g.restore();
  g.strokeStyle='rgba(255,255,255,.72)';g.lineWidth=Math.max(2,u*3);const m=u*16,X=x+m,Y=y+m,Wd=w-m*2,Ht=h-m*2;g.strokeRect(X,Y,Wd,Ht);
  if(horiz){g.beginPath();g.moveTo(X+Wd/2,Y);g.lineTo(X+Wd/2,Y+Ht);g.stroke();g.beginPath();g.arc(X+Wd/2,Y+Ht/2,Ht*.135,0,Math.PI*2);g.stroke();
    const bw=Wd*.157,bh=Ht*.593,sw=Wd*.052,sh=Ht*.27;g.strokeRect(X,Y+(Ht-bh)/2,bw,bh);g.strokeRect(X+Wd-bw,Y+(Ht-bh)/2,bw,bh);g.strokeRect(X,Y+(Ht-sh)/2,sw,sh);g.strokeRect(X+Wd-sw,Y+(Ht-sh)/2,sw,sh);
    g.beginPath();g.arc(X+Wd*.105,Y+Ht/2,Ht*.135,-.93,.93);g.stroke();g.beginPath();g.arc(X+Wd*.895,Y+Ht/2,Ht*.135,Math.PI-.93,Math.PI+.93);g.stroke();
    g.fillStyle='rgba(255,255,255,.8)';[[.5,.5],[.105,.5],[.895,.5]].forEach(([a,b])=>{g.beginPath();g.arc(X+Wd*a,Y+Ht*b,u*4,0,Math.PI*1.99);g.fill()})}
  else{g.beginPath();g.moveTo(X,Y+Ht/2);g.lineTo(X+Wd,Y+Ht/2);g.stroke();g.beginPath();g.arc(X+Wd/2,Y+Ht/2,Wd*.135,0,Math.PI*2);g.stroke();
    const bh=Ht*.157,bw=Wd*.593,sh=Ht*.052,sw=Wd*.27;g.strokeRect(X+(Wd-bw)/2,Y,bw,bh);g.strokeRect(X+(Wd-bw)/2,Y+Ht-bh,bw,bh);g.strokeRect(X+(Wd-sw)/2,Y,sw,sh);g.strokeRect(X+(Wd-sw)/2,Y+Ht-sh,sw,sh);
    g.beginPath();g.arc(X+Wd/2,Y+Ht*.105,Wd*.135,.64,Math.PI-.64);g.stroke();g.beginPath();g.arc(X+Wd/2,Y+Ht*.895,Wd*.135,Math.PI+.64,-.64);g.stroke()}
  g.restore();return {X,Y,Wd,Ht}}
/* formation slots: GK first, then each line from the team's left to right. d = depth 0..1 towards the goal it attacks, a = across 0..1 */
function slots(form,half){const rows=String(form||'4-3-3').split('-').map(n=>Math.max(1,Math.min(6,parseInt(n)||0))).filter(Boolean);const out=[{d:.05,a:.5}];
  const top=half?.44:.86;rows.forEach((n,i)=>{const d=.2+(top-.2)*(rows.length===1?1:i/(rows.length-1));for(let j=0;j<n;j++)out.push({d,a:n===1?.5:.17+.66*(j/(n-1))})});return out}
function parsePl(line,i){const m=String(line).match(/^(\d{1,2})[.)]?\s+(.+)$/);let n=m?m[1]:String(i+1),rest=(m?m[2]:line).trim(),rt='';const r=rest.match(/^(.*?)\s+(\d{1,2}(?:[.,]\d)?)$/);if(r&&num(r[2])<=10){rest=r[1];rt=r[2].replace(',','.')}return {n,name:rest,rt}}
function token(cx,cy,r,col,label,name,opt){opt=opt||{};const u=U();g.save();
  if(opt.glow){g.shadowColor=opt.glow;g.shadowBlur=r*1.4;g.fillStyle=opt.glow;g.beginPath();g.arc(cx,cy,r*1.28,0,Math.PI*1.999);g.fill();g.shadowBlur=0}
  g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=r*.5;g.shadowOffsetY=r*.15;const gr=g.createLinearGradient(0,cy-r,0,cy+r);gr.addColorStop(0,col);gr.addColorStop(1,shade(col,-.25));g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,Math.PI*1.999);g.fill();
  g.shadowColor='transparent';g.lineWidth=r*.14;g.strokeStyle='rgba(255,255,255,.9)';g.stroke();
  txt(label,cx,cy+r*.04,r*(String(label).length>2?.62:.8),'Sans',true,ink(col),'center');
  if(name){const fs=Math.max(u*17,r*.62);g.font=fnt(fs,'Sans',true);const tw=Math.min(g.measureText(name).width,r*5.2)+fs*.8;g.fillStyle='rgba(0,0,0,.62)';rr(cx-tw/2,cy+r*1.18,tw,fs*1.45,fs*.4);g.fill();txt(name,cx,cy+r*1.18+fs*.74,fs,'Sans',true,'#fff','center','middle',r*5.2)}
  g.restore()}
function shade(c,k){const m=String(c).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);if(!m)return c;const f=v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*(1+k))));return 'rgb('+f(m[1])+','+f(m[2])+','+f(m[3])+')'}
function arrowHead(x,y,ang,s,col){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.lineTo(-s,-s*.55);g.lineTo(-s*.7,0);g.lineTo(-s,s*.55);g.closePath();g.fill();g.restore()}
function rateCol(v){v=num(v);return v>=8.5?'#16a34a':v>=7.5?'#22c55e':v>=6.8?'#84cc16':v>=6?'#f59e0b':v>0?'#ef4444':'#64748b'}

/* =============== 1. TACTICS BOARD =============== */
const ZONES={'left wing':[.5,0,.5,.2],'right wing':[.5,.8,.5,.2],'left half-space':[.45,.2,.4,.2],'right half-space':[.45,.6,.4,.2],'centre':[.35,.33,.3,.34],'zone 14':[.66,.33,.17,.34],'box':[.84,.2,.16,.6],'six-yard box':[.95,.37,.05,.26],
  'midfield':[.35,0,.3,1],'final third':[.67,0,.33,1],'high press':[.6,0,.4,1],'low block':[0,0,.35,1],'back line':[.12,0,.12,1],'own box':[0,.2,.16,.6],'left channel':[.6,.08,.3,.16],'right channel':[.6,.76,.3,.16]};
mk('fp_tactics',{name:'Tactics Board',s:{title:'HOW THEY BREAK THE PRESS',sub:'Build-up in a 3-2 shape',team:'Northbank',form:'4-3-3',xi:'1 Hale\n4 Brooks\n2 Mensah\n6 Costa\n33 Ricci\n8 Lund\n41 Hayes\n29 Keller\n7 Okafor\n9 Silva\n11 Moretti',
  showOpp:true,opp:'Westbridge',oppForm:'4-2-3-1',oxi:'',arrows:'33 > 41 | pass\n41 > 8 | pass\n8 > right channel | pass\n7 > box | run\n11 > zone 14 | run\n9 > 4 | press',zones:'right half-space | Overload\nzone 14 | Free man',
  notes:'Left back steps into midfield to make a back three\nHayes drops between the centre backs to draw the press\nOkafor holds the width, Lund attacks the half-space',spot:'8',look:'grass',theme:'night',pat:'none',caps:true},
 ui(){const s=this.s;return sec('Board',PL('look','Pitch',{grass:'Grass',dark:'Dark'},s.look)+TG('showOpp','Show the other team',s.showOpp)+TX('spot','Spotlight shirt number',s.spot))
  +sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('notes','Key points (one per line, up to 4)',s.notes,4)+TX('brand','Brand',s.brand))
  +sec('Your team',TX('team','Team',s.team)+TX('form','Formation (e.g. 4-3-3, 3-4-2-1)',s.form)+TX('xi','Players: number and name, keeper first, then each line from right to left, the way line-ups are written',s.xi,11))
  +sec('Other team',TX('opp','Team',s.opp)+TX('oppForm','Formation',s.oppForm)+TX('oxi','Players (optional, same way)',s.oxi,6))
  +sec('Arrows and zones',TX('arrows','Arrows: from > to | pass, run, press or dribble. Use shirt numbers, o9 for the other team, a zone name, or x,y from 0 to 100',s.arrows,6)
   +TX('zones','Shaded zones: zone | label. Zones: left wing, right wing, left half-space, right half-space, centre, zone 14, box, midfield, final third, high press, low block, or x,y,w,h',s.zones,3))
  +teamsUI([s.team,s.opp])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*50,u*96)+u*18;
  const notes=L(s.notes).slice(0,4),nH=notes.length?Math.min(notes.length*u*70+u*10,H*.26):0;
  const pw=W-u*80,ph0=pw*.648,ph=Math.min(ph0,H-y-nH-u*190),px=u*40,py=y;
  blk('pitch','Tactics board',px,py,pw,ph,()=>{const pc=pitch(px,py,pw,ph,true,s.look);const P2=(d,a)=>[pc.X+pc.Wd*d,pc.Y+pc.Ht*a];
   const zs=L(s.zones);zs.forEach((z,i)=>{const [k,lab]=z.split('|').map(x=>(x||'').trim());let r=ZONES[k.toLowerCase()];if(!r){const q=k.split(',').map(num);if(q.length===4)r=q.map(v=>v/100)}if(!r)return;
    const [x0,y0]=P2(r[0],r[1]),zw=pc.Wd*r[2],zh=pc.Ht*r[3];g.save();g.fillStyle=t.acc;g.globalAlpha=.22;rr(x0,y0,zw,zh,u*10);g.fill();g.globalAlpha=.9;g.setLineDash([u*10,u*8]);g.strokeStyle=t.acc;g.lineWidth=u*3;g.stroke();g.setLineDash([]);
    if(lab){g.globalAlpha=1;pill(lab.toUpperCase(),x0+u*8,y0+u*8,u*34,t.acc,ink(t.acc))}g.restore()});
   const mine=slots(s.form,s.showOpp).map((p,i)=>Object.assign({},p,{x:P2(p.d,p.a)[0],y:P2(p.d,1-p.a)[1]})),pl=L(s.xi).map(parsePl);
   const theirs=s.showOpp?slots(s.oppForm,true).map(p=>Object.assign({},p,{x:P2(1-p.d,p.a)[0],y:P2(1-p.d,p.a)[1]})):[],opl=L(s.oxi).map(parsePl);
   const at=ref=>{ref=String(ref||'').trim().toLowerCase();if(!ref)return null;let m=ref.match(/^o(\d{1,2})$/);
    if(m){const i=opl.findIndex(p=>p.n===m[1]);const k=i>=0?i:(+m[1]-1);return theirs[k]?[theirs[k].x,theirs[k].y]:null}
    if(/^\d{1,2}$/.test(ref)){const i=pl.findIndex(p=>p.n===ref);const k=i>=0?i:(+ref-1);return mine[k]?[mine[k].x,mine[k].y]:null}
    const z=ZONES[ref];if(z)return P2(z[0]+z[2]/2,z[1]+z[3]/2);if(ref==='goal')return P2(1,.5);const q=ref.split(',').map(num);if(q.length===2)return P2(q[0]/100,q[1]/100);return null};
   const r=Math.min(pc.Ht*.052,u*30);
   L(s.arrows).forEach((a,i)=>{const [path,kind0]=a.split('|').map(x=>(x||'').trim());const [f,to]=path.split(/>|→|->/).map(x=>x&&x.trim());const A=at(f),B=at(to);if(!A||!B)return;
    const kind=(kind0||'pass').toLowerCase(),col=kind==='press'?'#ff4d4d':kind==='run'?t.acc:kind==='dribble'?'#ffd23f':'#ffffff';
    const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,sx=A[0]+ux*r*1.1,sy=A[1]+uy*r*1.1,ex=B[0]-ux*r*1.2,ey=B[1]-uy*r*1.2,bend=kind==='run'?.22:kind==='press'?.08:0;
    const cx=(sx+ex)/2-uy*len*bend,cy=(sy+ey)/2+ux*len*bend;g.save();g.strokeStyle=col;g.lineWidth=u*(kind==='pass'?5:6);g.lineCap='round';
    if(kind==='run'||kind==='press')g.setLineDash([u*16,u*11]);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=u*6;g.beginPath();g.moveTo(sx,sy);
    if(kind==='dribble'){const n=Math.max(4,Math.round(len/(u*34)));for(let k=1;k<=n;k++){const tt=k/n,wx=sx+(ex-sx)*tt,wy=sy+(ey-sy)*tt,o=(k%2?1:-1)*u*9*(k<n?1:0);g.lineTo(wx-uy*o,wy+ux*o)}}else g.quadraticCurveTo(cx,cy,ex,ey);
    g.stroke();g.setLineDash([]);const ang=Math.atan2(ey-cy,ex-cx);arrowHead(ex,ey,kind==='dribble'?Math.atan2(dy,dx):ang,u*26,col);g.restore()});
   const [hc]=kit(s.team),[oc]=kit(s.opp);
   theirs.forEach((p,i)=>{const q=opl[i];token(p.x,p.y,r*.86,oc,q?q.n:'',q&&q.name?q.name:'')});
   mine.forEach((p,i)=>{const q=pl[i]||{n:String(i+1),name:''};token(p.x,p.y,r,hc,q.n,q.name,{glow:String(s.spot).trim()&&q.n===String(s.spot).trim()?t.acc:null})});
   const lg=[['Pass','#ffffff',0],['Run',t.acc,1],['Press','#ff4d4d',1],['Dribble','#ffd23f',2]];let lx=W/2-u*256;const ly=py+ph+u*34;
   g.save();g.fillStyle='rgba(0,0,0,.55)';rr(lx-u*6,ly-u*21,u*524,u*42,u*12);g.fill();lg.forEach(([n,c,d])=>{g.strokeStyle=c;g.lineWidth=u*5;if(d===1)g.setLineDash([u*9,u*6]);g.beginPath();g.moveTo(lx+u*10,ly);g.lineTo(lx+u*46,ly);g.stroke();g.setLineDash([]);txt(n,lx+u*54,ly+u*1,u*22,'Sans',true,'#fff');lx+=u*128});g.restore();
   crest(s.team,pc.X+pc.Wd*.04+u*26,pc.Y+u*40,u*26);if(s.showOpp)crest(s.opp,pc.X+pc.Wd-u*40,pc.Y+u*40,u*26)},{text:false});
  if(notes.length){const ny=py+ph+u*72;blk('notes','Key points',u*40,ny,W-u*80,nH,()=>{notes.forEach((n,i)=>{const yy=ny+i*(nH/notes.length),h=nH/notes.length-u*12;g.fillStyle=t.card;rr(u*40,yy,W-u*80,h,u*18);g.fill();
    g.fillStyle=t.acc;g.beginPath();g.arc(u*84,yy+h/2,u*24,0,Math.PI*1.999);g.fill();txt(String(i+1),u*84,yy+h/2+u*1,u*26,'Sans',true,ink(t.acc),'center');
    const f=fitFont(n,W-u*200,u*32,'Sans',true,u*18);txt(n,u*126,yy+h/2,f,'Sans',true,t.tx,'left','middle',W-u*200)})})}
  wm(s,t)}});

/* =============== 2. PLAYER RATINGS =============== */
mk('fp_ratings',{name:'Player Ratings',s:{title:'PLAYER RATINGS',team:'Northbank',opp:'Westbridge',score:'3-1',comp:'Top Division',form:'4-3-3',
  xi:'1 Hale 6.5\n4 Brooks 7.0\n2 Mensah 8.0\n6 Costa 7.5\n33 Ricci 6.0\n8 Lund 8.5\n41 Hayes 9.0\n29 Keller 7.0\n7 Okafor 8.0\n9 Silva 5.5\n11 Moretti 7.0',
  subs:'19 Dubois 7.0\n5 Owusu 6.5\n14 Asante 6.0',motm:'',verdict:'Hayes ran the midfield. Silva struggled to hold the ball up.',lay:'pitch',theme:'night',pat:'none',caps:true},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{pitch:'On the pitch',list:'Ranked list'},s.lay))
  +sec('Match',TX('title','Title',s.title)+TX('team','Team',s.team)+TX('opp','Opponent',s.opp)+TX('score','Score (team first)',s.score)+TX('comp','Competition',s.comp)+TX('form','Formation',s.form))
  +sec('Ratings',TX('xi','Starting XI: number, name, rating out of 10 (keeper first, each line from right to left)',s.xi,11)+TX('subs','Subs: number, name, rating',s.subs,4)+TX('motm','Player of the match (empty = highest rating)',s.motm)+TX('verdict','Verdict',s.verdict,2)+TX('brand','Brand',s.brand))
  +photosUI([['motm','Player of the match photo']])+teamsUI([s.team,s.opp])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const xi=L(s.xi).map(parsePl),subs=L(s.subs).map(parsePl),all=xi.concat(subs);
  let best=s.motm.trim()?all.find(p=>p.name.toLowerCase().includes(s.motm.trim().toLowerCase())):null;if(!best)best=all.slice().sort((a,b)=>num(b.rt)-num(a.rt))[0];
  blk('head','Header',u*40,u*40,W-u*80,u*170,()=>{crest(s.team,u*100,u*118,u*56);txt(s.caps?s.title.toUpperCase():s.title,u*176,u*92,fitFont(s.title,W-u*420,u*70,'Anton',false,u*30),'Anton',false,t.tx,'left');
   const sc=(s.team+' '+s.score+' '+s.opp).toUpperCase();txt(sc,u*178,u*156,fitFont(sc,W-u*420,u*34,'Sans',true,u*18),'Sans',true,t.sub,'left');pill(String(s.comp||'').toUpperCase(),W-u*44,u*70,u*44,t.acc,ink(t.acc),'right')});
  const avg=xi.length?(xi.reduce((a,p)=>a+num(p.rt),0)/xi.length):0;
  if(s.lay==='list'){const R=all.slice().sort((a,b)=>num(b.rt)-num(a.rt)).slice(0,16),top=u*240,rh=Math.min(u*62,(H-top-u*250)/R.length);
   blk('list','Ratings',u*40,top,W-u*80,rh*R.length,()=>{R.forEach((p,i)=>{const yy=top+i*rh,h=rh-u*8,v=num(p.rt),bw=(W-u*500)*(v/10);g.fillStyle=i%2?t.card:'rgba(255,255,255,.04)';rr(u*40,yy,W-u*80,h,u*12);g.fill();
    txt(p.n,u*86,yy+h/2,u*24,'Sans',true,t.sub,'center');txt(p.name+(p===best?'  ★':''),u*124,yy+h/2,fitFont(p.name,u*300,u*30,'Sans',true,u*16),'Sans',true,t.tx,'left','middle',u*300);
    g.fillStyle='rgba(255,255,255,.08)';rr(u*440,yy+h*.3,W-u*580,h*.4,h*.2);g.fill();g.fillStyle=rateCol(v);rr(u*440,yy+h*.3,Math.max(h*.4,bw),h*.4,h*.2);g.fill();
    g.fillStyle=rateCol(v);rr(W-u*124,yy+h*.12,u*76,h*.76,u*10);g.fill();txt(p.rt||'-',W-u*86,yy+h/2+u*1,u*28,'Sans',true,'#fff','center')})})}
  else{const pw=Math.min(W*.6,(H-u*470)*.68),ph=pw/.68,px=u*40,py=u*230;
   blk('pitch','Pitch',px,py,pw,ph,()=>{const pc=pitch(px,py,pw,ph,false,'dark');const sl=slots(s.form,false),r=Math.min(pw*.06,u*30);
    sl.forEach((p,i)=>{const q=xi[i];if(!q)return;const x=pc.X+pc.Wd*(1-p.a),y=pc.Y+pc.Ht*(1-p.d)-r*.4,[c]=kit(s.team);token(x,y,r,c,q.n,q.name,{glow:q===best?'#ffd23f':null});
     const v=num(q.rt),bw=r*1.95,bh=r*1.1,bx=x+r*.45,by=y-r*1.55;g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=u*6;g.fillStyle=rateCol(v);rr(bx,by,bw,bh,bh*.3);g.fill();g.restore();txt(q.rt||'-',bx+bw/2,by+bh/2+u*1,bh*.72,'Sans',true,'#fff','center')})},{text:false});
   const sx=px+pw+u*24,sw=W-sx-u*40;
   blk('motm','Player of the match',sx,py,sw,u*300,()=>{g.fillStyle='#ffd23f';rr(sx,py,sw,u*300,u*22);g.fill();txt('PLAYER OF THE MATCH',sx+sw/2,py+u*36,fitFont('PLAYER OF THE MATCH',sw-u*30,u*24,'Sans',true,u*14),'Sans',true,'#1a1400','center');
    if(best){if(media('motm'))person('motm',sx+sw/2-u*70,py+u*62,u*140,u*140,'#1a1400','circle');else{g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.arc(sx+sw/2,py+u*132,u*70,0,Math.PI*1.999);g.fill();txt(best.n,sx+sw/2,py+u*134,u*64,'Anton',false,'#1a1400','center')}
     txt(best.name.toUpperCase(),sx+sw/2,py+u*236,fitFont(best.name.toUpperCase(),sw-u*30,u*36,'Anton',false,u*16),'Anton',false,'#1a1400','center');txt(best.rt||'',sx+sw/2,py+u*274,u*30,'Sans',true,'#1a1400','center')}});
   const by=py+u*320;blk('subs','Subs',sx,by,sw,u*60+subs.length*u*58,()=>{txt('SUBS',sx+u*6,by+u*22,u*24,'Sans',true,t.sub,'left');subs.slice(0,5).forEach((p,i)=>{const yy=by+u*50+i*u*58;g.fillStyle=t.card;rr(sx,yy,sw,u*50,u*12);g.fill();
    txt(p.name,sx+u*16,yy+u*25,fitFont(p.name,sw-u*110,u*26,'Sans',true,u*14),'Sans',true,t.tx,'left','middle',sw-u*110);g.fillStyle=rateCol(p.rt);rr(sx+sw-u*76,yy+u*7,u*66,u*36,u*9);g.fill();txt(p.rt||'-',sx+sw-u*43,yy+u*26,u*24,'Sans',true,'#fff','center')})});
   const ay=by+u*80+Math.min(5,subs.length)*u*58;blk('avg','Team average',sx,ay,sw,u*130,()=>{g.fillStyle=t.card;rr(sx,ay,sw,u*130,u*18);g.fill();txt('TEAM AVERAGE',sx+sw/2,ay+u*32,u*22,'Sans',true,t.sub,'center');txt(avg.toFixed(1),sx+sw/2,ay+u*86,u*64,'Anton',false,rateCol(avg),'center')})}
  if(s.verdict){const vy=s.lay==='list'?H-u*230:u*230+(Math.min(W*.6,(H-u*470)*.68)/.68)+u*16;blk('verdict','Verdict',u*40,vy,W-u*80,u*96,()=>{const f=fitText(s.verdict,W-u*140,u*80,u*32,'Sans',true,1.2);g.fillStyle=t.card;rr(u*40,vy,W-u*80,u*96,u*18);g.fill();g.fillStyle=t.tx;g.font=fnt(f.fs,'Sans',true);g.textAlign='left';g.textBaseline='top';f.L.slice(0,2).forEach((l,i)=>g.fillText(l,u*70,vy+u*14+i*f.lh))})}
  wm(s,t)}});

/* =============== 3. LIVE MATCH CENTRE =============== */
const EVI={goal:'⚽',pen:'⚽',og:'⚽',yellow:'Y',red:'R',sub:'⇄',var:'VAR',miss:'✕',save:'✋',chance:'!'};
function parseEv(l){const m=l.match(/^(\d{1,3}(?:\+\d{1,2})?)'?\s+(\w+)\s+([HhAa])\s+(.+)$/);if(!m)return null;return {min:m[1],k:m[2].toLowerCase(),side:m[3].toUpperCase(),who:m[4].trim()}}
mk('fp_centre',{name:'Live Match Centre',s:{home:'Harbour Town',away:'Skyline City',hs:'2',as:'1',min:"67'",status:'LIVE',comp:'Top Division · Harbour Park',
  events:"12' goal H Haddad (Varga)\n29' yellow A Serra\n41' goal A Lindqvist\n55' var H Penalty check, no penalty\n58' sub A Pryce > Lambert\n63' goal H Adjei (McLean)",
  stats:'Possession 46 54\nShots 14 9\nOn target 6 3\nxG 1.9 1.1\nCorners 5 4\nPasses 412 520\nFouls 9 12',lay:'board',theme:'night',pat:'lights',caps:true},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{board:'Full board',cam:'Your video + scorebug'},s.lay))
  +sec('Score',TX('home','Home',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away',s.away)+TX('as','Away goals',s.as)+TX('min','Clock',s.min)+PL('status','Status',{LIVE:'Live',HT:'Half-time',FT:'Full-time','KICK OFF':'Kick off',ET:'Extra time',PENS:'Penalties'},s.status)+TX('comp','Competition and stadium',s.comp))
  +sec('Timeline',TX('events',"Events: minute, type, H or A, who. Types: goal, pen, og, yellow, red, sub, var, miss, save, chance",s.events,7))
  +sec('Stats',TX('stats','Stats: name, home number, away number',s.stats,8)+TX('brand','Brand',s.brand))
  +sec('Video',FB('me','Add your video')+AB('rmme','Remove'))+teamsUI([s.home,s.away])+LOOK(s)},
 act2(a){if(a==='rmme'){delete this.im.me;if(this.v.me){this.v.me.pause();delete this.v.me}draw()}},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const [h1]=kit(s.home),[a1]=kit(s.away),cam=s.lay==='cam';
  if(cam){blk('me','Your video',0,0,W,H*.5,()=>{if(media('me'))person('me',0,0,W,H*.5,null);else{g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,0,W,H*.5);if(!EXP)txt('+ Add your video',W/2,H*.25,u*36,'Sans',true,t.sub,'center')}},{text:false})}
  const by=cam?H*.5-u*70:u*50,bh=u*150;
  blk('bug','Scoreboard',u*30,by,W-u*60,bh,()=>{const x=u*30,w=W-u*60;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=u*24;g.fillStyle='#0b0d14';rr(x,by,w,bh,u*28);g.fill();g.restore();
   g.save();rr(x,by,w,bh,u*28);g.clip();const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,h1);gr.addColorStop(.3,'rgba(11,13,20,0)');gr.addColorStop(.7,'rgba(11,13,20,0)');gr.addColorStop(1,a1);g.globalAlpha=.55;g.fillStyle=gr;g.fillRect(x,by,w,bh);g.restore();
   crest(s.home,x+u*80,by+bh/2,u*46);crest(s.away,x+w-u*80,by+bh/2,u*46);const hn=s.home.toUpperCase(),an=s.away.toUpperCase();txt(hn,x+u*140,by+bh/2,fitFont(hn,u*180,u*38,'Anton',false,u*18),'Anton',false,'#fff','left','middle',u*180);txt(an,x+w-u*140,by+bh/2,fitFont(an,u*180,u*38,'Anton',false,u*18),'Anton',false,'#fff','right','middle',u*180);
   txt(s.hs+' - '+s.as,W/2,by+bh*.46,u*86,'Anton',false,'#fff','center');const live=s.status==='LIVE';const st=live?s.min:s.status;
   g.font=fnt(u*26,'Sans',true);const sw=g.measureText(st).width+u*(live?70:40);g.fillStyle=live?'#ef4444':t.acc;rr(W/2-sw/2,by+bh-u*30,sw,u*44,u*22);g.fill();
   if(live){g.fillStyle='#fff';g.beginPath();g.arc(W/2-sw/2+u*26,by+bh-u*8,u*7,0,Math.PI*1.999);g.fill()}txt(st,W/2+(live?u*12:0),by+bh-u*7,u*26,'Sans',true,live?'#fff':ink(t.acc),'center')});
  let y=by+bh+u*40;const evAll=L(s.events).map(parseEv).filter(Boolean);
  if(!cam){if(s.comp)blk('comp','Competition',u*40,y-u*10,W-u*80,u*40,()=>txt(s.comp.toUpperCase(),W/2,y+u*8,u*24,'Sans',true,t.sub,'center'));y+=u*50;
  const ev=evAll,mins=ev.map(e=>parseInt(e.min)||0),maxM=Math.max(90,...mins);
  blk('line','Match timeline',u*40,y,W-u*80,u*150,()=>{const x0=u*70,x1=W-u*70,cy=y+u*75;g.fillStyle=t.card;rr(u*40,y,W-u*80,u*150,u*20);g.fill();
   g.strokeStyle=t.line;g.lineWidth=u*4;g.beginPath();g.moveTo(x0,cy);g.lineTo(x1,cy);g.stroke();const cur=Math.min(maxM,parseInt(s.min)||maxM);g.strokeStyle=t.acc;g.beginPath();g.moveTo(x0,cy);g.lineTo(x0+(x1-x0)*(s.status==='FT'?1:cur/maxM),cy);g.stroke();
   [0,45,90].forEach(m=>{const x=x0+(x1-x0)*m/maxM;txt(m+"'",x,cy+u*52,u*18,'Sans',true,t.sub,'center')});
   ev.forEach((e,i)=>{const x=x0+(x1-x0)*Math.min(1,(parseInt(e.min)||0)/maxM),up=e.side==='H',yy=cy+(up?-1:1)*u*36,c=e.k==='yellow'?'#facc15':e.k==='red'?'#ef4444':e.k==='var'?'#a78bfa':e.k==='sub'?'#38bdf8':(up?h1:a1);
    g.strokeStyle=t.line;g.lineWidth=u*2;g.beginPath();g.moveTo(x,cy);g.lineTo(x,yy);g.stroke();g.fillStyle=c;if(e.k==='yellow'||e.k==='red'){rr(x-u*10,yy-u*14,u*20,u*28,u*4);g.fill()}else{g.beginPath();g.arc(x,yy,u*17,0,Math.PI*1.999);g.fill();g.strokeStyle='#fff';g.lineWidth=u*2;g.stroke();
     txt(EVI[e.k]||'•',x,yy+u*1,u*(String(EVI[e.k]||'').length>2?11:17),'Sans',true,ink(c),'center')}})});
  y+=u*170}
  const ev=evAll,evH=cam?Math.min(u*184,ev.length*u*58+u*10):Math.min(u*360,ev.length*u*58+u*10);
  blk('events','Key events',u*40,y,W-u*80,evH,()=>{const n=Math.max(1,Math.floor(evH/(u*58)));ev.slice(-n).forEach((e,i)=>{const yy=y+i*u*58,home=e.side==='H';g.fillStyle=i%2?t.card:'rgba(255,255,255,.03)';rr(u*40,yy,W-u*80,u*50,u*12);g.fill();
    const tx=(e.k==='goal'||e.k==='pen'?(e.k==='pen'?'Penalty: ':'Goal: '):e.k==='og'?'Own goal: ':e.k==='yellow'?'Yellow: ':e.k==='red'?'Red card: ':e.k==='sub'?'Sub: ':e.k==='var'?'VAR: ':e.k==='miss'?'Miss: ':e.k==='save'?'Save: ':'')+e.who;
    txt(e.min.replace(/'?$/,"'"),home?u*70:W-u*70,yy+u*25,u*24,'Sans',true,t.acc,home?'left':'right');txt(tx,home?u*140:W-u*140,yy+u*25,fitFont(tx,W-u*340,u*26,'Sans',true,u*15),'Sans',true,t.tx,home?'left':'right','middle',W-u*340);
    crest(home?s.home:s.away,home?u*120:W-u*120,yy+u*25,u*12)})});
  y+=evH+u*24;const st=L(s.stats).map(l=>{const m=l.match(/^(.+?)\s+([\d.,%]+)\s+([\d.,%]+)$/);return m?{n:m[1],a:num(m[2]),b:num(m[3]),ra:m[2],rb:m[3]}:null}).filter(Boolean).slice(0,cam?3:8);
  const sh=Math.max(u*60,H-y-u*140),rh=Math.min(u*74,sh/Math.max(1,st.length));
  blk('stats','Match stats',u*40,y,W-u*80,rh*st.length,()=>{st.forEach((q,i)=>{const yy=y+i*rh,mx=Math.max(q.a,q.b)||1,half=(W-u*120)/2-u*6,fa=q.a/mx,fb=q.b/mx,mid=W/2;
   txt(q.n.toUpperCase(),mid,yy+rh*.3,u*22,'Sans',true,t.sub,'center');txt(q.ra,u*60,yy+rh*.3,u*30,'Sans',true,t.tx,'left');txt(q.rb,W-u*60,yy+rh*.3,u*30,'Sans',true,t.tx,'right');
   const bh=rh*.2,bY=yy+rh*.58;g.fillStyle='rgba(255,255,255,.08)';rr(u*60,bY,W-u*120,bh,bh/2);g.fill();g.fillStyle=lum(h1)>.85?'#e5e7eb':h1;g.globalAlpha=q.a>=q.b?1:.6;rr(mid-u*4-half*fa,bY,Math.max(bh,half*fa),bh,bh/2);g.fill();g.fillStyle=lum(a1)>.85?'#e5e7eb':a1;g.globalAlpha=q.b>=q.a?1:.6;rr(mid+u*4,bY,Math.max(bh,half*fb),bh,bh/2);g.fill();g.globalAlpha=1})});
  wm(s,t)}});

/* =============== 4. xG RACE AND SHOT MAP =============== */
function parseShot(l){const m=l.match(/^(\d{1,3})'?\s+([HhAa])\s+([\d.,]+)(?:\s+(goal|saved|miss|blocked|post|woodwork))?(?:\s*@\s*(\d{1,3})\s*,\s*(\d{1,3}))?(?:\s+(.+))?$/i);if(!m)return null;
  return {min:+m[1],side:m[2].toUpperCase(),xg:Math.min(1,num(m[3])),out:(m[4]||'').toLowerCase(),x:m[5]!=null?+m[5]:null,y:m[6]!=null?+m[6]:null,who:(m[7]||'').trim()}}
mk('fp_xg',{name:'xG and Shot Map',s:{title:'THE xG STORY',home:'Northbank',away:'Lilyford',hs:'2',as:'1',
  shots:"8 H 0.08 miss\n14 H 0.42 goal Okafor\n21 A 0.11 saved\n33 H 0.06 blocked\n38 A 0.55 goal Park\n52 H 0.31 saved\n61 H 0.72 goal Keller\n70 A 0.09 miss\n77 A 0.18 saved\n84 H 0.05 miss\n88 A 0.27 post",
  verdict:'Northbank created the better chances and finished two of their three best.',lay:'both',theme:'night',pat:'none',caps:true},
 ui(){const s=this.s;return sec('Layout',PL('lay','Show',{both:'xG race + shot map',race:'xG race only',map:'Shot map only'},s.lay))
  +sec('Match',TX('title','Title',s.title)+TX('home','Home',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away',s.away)+TX('as','Away goals',s.as))
  +sec('Shots',TX('shots',"Shots: minute, H or A, xG, result (goal, saved, miss, blocked, post), then the scorer. Add @across,distance (both 0 to 100, distance from goal) to place it exactly",s.shots,11))
  +sec('Words',TX('verdict','Verdict',s.verdict,2)+TX('brand','Brand',s.brand))+teamsUI([s.home,s.away])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const [h1]=kit(s.home),[a1]=kit(s.away),hc=lum(h1)>.85?'#e5e7eb':h1,ac=lum(a1)>.85?'#e5e7eb':a1;
  const sh=L(s.shots).map(parseShot).filter(Boolean).sort((a,b)=>a.min-b.min),sum=k=>sh.filter(x=>x.side===k).reduce((a,x)=>a+x.xg,0),xh=sum('H'),xa=sum('A');
  blk('head','Header',u*40,u*40,W-u*80,u*200,()=>{txt(s.caps?s.title.toUpperCase():s.title,W/2,u*84,fitFont(s.title,W-u*120,u*78,'Anton',false,u*30),'Anton',false,t.tx,'center');
   const y=u*178;crest(s.home,u*110,y,u*42);crest(s.away,W-u*110,y,u*42);txt(s.hs+' - '+s.as,W/2,y,u*64,'Anton',false,t.tx,'center');
   txt('xG '+xh.toFixed(2),W/2-u*150,y,u*32,'Sans',true,hc,'right');txt('xG '+xa.toFixed(2),W/2+u*150,y,u*32,'Sans',true,ac,'left')});
  let y=u*270;const both=s.lay==='both',raceH=s.lay==='map'?0:(both?u*330:H-y-u*360),mapH=s.lay==='race'?0:(both?H-y-raceH-u*380:H-y-u*360);
  if(raceH){blk('race','xG race',u*40,y,W-u*80,raceH,()=>{const x0=u*100,x1=W-u*70,y0=y+u*30,y1=y+raceH-u*50,maxX=Math.max(1,Math.ceil(Math.max(xh,xa)+.2)),maxM=Math.max(90,...sh.map(q=>q.min));
   g.fillStyle=t.card;rr(u*40,y,W-u*80,raceH,u*20);g.fill();g.strokeStyle=t.line;g.lineWidth=u*1.5;for(let k=0;k<=maxX;k++){const yy=y1-(y1-y0)*k/maxX;g.beginPath();g.moveTo(x0,yy);g.lineTo(x1,yy);g.stroke();txt(k.toFixed(1),x0-u*14,yy,u*18,'Sans',true,t.sub,'right')}
   [0,15,30,45,60,75,90].forEach(m=>txt(m+"'",x0+(x1-x0)*m/maxM,y1+u*24,u*18,'Sans',true,t.sub,'center'));
   ['H','A'].forEach(side=>{const col=side==='H'?hc:ac;let cum=0,px=x0,py=y1;g.strokeStyle=col;g.lineWidth=u*6;g.lineJoin='round';g.beginPath();g.moveTo(px,py);
    sh.filter(q=>q.side===side).forEach(q=>{const nx=x0+(x1-x0)*q.min/maxM;g.lineTo(nx,py);cum+=q.xg;py=y1-(y1-y0)*cum/maxX;g.lineTo(nx,py)});g.lineTo(x1,py);g.stroke();
    cum=0;sh.filter(q=>q.side===side).forEach(q=>{const nx=x0+(x1-x0)*q.min/maxM;cum+=q.xg;if(q.out!=='goal')return;const ny=y1-(y1-y0)*cum/maxX;g.fillStyle=col;g.beginPath();g.arc(nx,ny,u*14,0,Math.PI*1.999);g.fill();g.strokeStyle='#fff';g.lineWidth=u*3;g.stroke();
     if(q.who){const tw=fitFont(q.who,u*220,u*22,'Sans',true,u*14);g.font=fnt(tw,'Sans',true);const w=g.measureText(q.who).width+u*20;g.fillStyle='rgba(0,0,0,.7)';rr(nx-w/2,ny-u*52,w,u*32,u*8);g.fill();txt(q.who,nx,ny-u*36,tw,'Sans',true,'#fff','center')}})})});y+=raceH+u*24}
  if(mapH){const pw=Math.min(W-u*80,mapH*1.36),mx=(W-pw)/2;blk('map','Shot map',mx,y,pw,mapH,()=>{g.save();rr(mx,y,pw,mapH,u*20);g.clip();const pc=pitch(mx,y,pw,mapH*2+u*32,false,'dark');g.restore();
   sh.forEach((q,i)=>{let a,d;if(q.x!=null){a=q.x/100;d=q.y/100}else{const r=Math.abs((Math.sin(i*12.9898+q.min*7.1)*43758.5453)%1);d=.05+(1-q.xg)*.62*(.45+r*.55);a=.5+(r-.5)*(.9-q.xg*.6)}
    const X=pc.X+pc.Wd*a,Y=pc.Y+(pc.Ht/2)*d,home=q.side==='H',col=home?hc:ac,rad=u*(10+q.xg*44);g.save();g.globalAlpha=q.out==='goal'?1:.6;g.fillStyle=col;g.beginPath();g.arc(X,Y,rad,0,Math.PI*1.999);g.fill();
    g.globalAlpha=1;g.lineWidth=u*(q.out==='goal'?5:2);g.strokeStyle=q.out==='goal'?'#fff':'rgba(255,255,255,.6)';g.stroke();if(q.out==='goal'&&q.who)txt(q.who,X,Y+rad+u*18,u*20,'Sans',true,'#fff','center');g.restore()});
   g.fillStyle='rgba(0,0,0,.6)';rr(mx+u*14,y+mapH-u*56,Math.min(pw-u*28,u*500),u*42,u*12);g.fill();txt('Bigger circle = better chance · white ring = goal',mx+u*28,y+mapH-u*35,fitFont('Bigger circle = better chance · white ring = goal',Math.min(pw-u*60,u*470),u*20,'Sans',true,u*12),'Sans',true,'#fff','left')},{text:false});y+=mapH+u*24}
  const tile=(k,lab,v1,v2,x,w)=>{g.fillStyle=t.card;rr(x,y,w,u*120,u*18);g.fill();txt(lab,x+w/2,y+u*30,u*20,'Sans',true,t.sub,'center');txt(v1,x+w*.3,y+u*80,u*44,'Anton',false,hc,'center');txt(v2,x+w*.7,y+u*80,u*44,'Anton',false,ac,'center')};
  blk('tiles','Numbers',u*40,y,W-u*80,u*120,()=>{const w=(W-u*80-u*40)/3,c=k=>sh.filter(q=>q.side===k),big=k=>c(k).filter(q=>q.xg>=.35).length,on=k=>c(k).filter(q=>q.out==='goal'||q.out==='saved').length;
   tile('s','SHOTS',c('H').length,c('A').length,u*40,w);tile('o','ON TARGET',on('H'),on('A'),u*40+w+u*20,w);tile('b','BIG CHANCES',big('H'),big('A'),u*40+2*(w+u*20),w)});
  if(s.verdict){const vy=y+u*140;blk('verdict','Verdict',u*40,vy,W-u*80,H-vy-u*110,()=>{const f=fitText(s.verdict,W-u*120,H-vy-u*112,u*30,'Sans',true,1.2);g.fillStyle=t.tx;g.font=fnt(f.fs,'Sans',true);g.textAlign='center';g.textBaseline='top';f.L.slice(0,3).forEach((l,i)=>g.fillText(l,W/2,vy+i*f.lh))})}
  wm(s,t)}});

/* =============== 5. SCOUT REPORT =============== */
const ATTR=['Pace','Shooting','Passing','Dribbling','Defending','Physical'];
const HEAT={'striker':[[.5,.12,.22],[.4,.22,.14],[.6,.22,.14]],'winger left':[[.15,.25,.2],[.2,.45,.15],[.3,.18,.12]],'winger right':[[.85,.25,.2],[.8,.45,.15],[.7,.18,.12]],'attacking mid':[[.5,.3,.2],[.35,.25,.13],[.65,.25,.13]],
  'central mid':[[.5,.5,.24],[.35,.42,.14],[.65,.58,.14]],'holding mid':[[.5,.62,.22],[.38,.7,.13],[.62,.7,.13]],'full back left':[[.12,.65,.18],[.15,.4,.15],[.2,.82,.12]],'full back right':[[.88,.65,.18],[.85,.4,.15],[.8,.82,.12]],
  'centre back':[[.5,.8,.22],[.38,.84,.13],[.62,.84,.13]],'keeper':[[.5,.93,.12]]};
mk('fp_scout',{name:'Scout Report',s:{name:'Tobi Okafor',club:'Northbank',pos:'Right winger',age:'24',foot:'Left',height:'1.78 m',value:'€140m',rating:'88',
  attrs:'91 82 86 89 48 70',cmp:false,name2:'Rafael Lima',attrs2:'95 83 80 93 30 70',heat:'winger right',
  stats:'Apps 33\nGoals 16\nAssists 11\nKey passes 3.1 per game',pros:'Beats a full back one on one\nCreates from the right half-space\nPresses from the front',cons:'Heading\nCan drift out of games',
  theme:'night',pat:'grid',caps:true},
 ui(){const s=this.s;return sec('Player',TX('name','Name',s.name)+TX('club','Club',s.club)+TX('pos','Position',s.pos)+TX('age','Age',s.age)+TX('foot','Strong foot',s.foot)+TX('height','Height',s.height)+TX('value','Value',s.value)+TX('rating','Overall (out of 100)',s.rating))
  +sec('Attributes',TX('attrs','Six numbers 0 to 99: pace, shooting, passing, dribbling, defending, physical',s.attrs)+TG('cmp','Compare with another player',s.cmp)+TX('name2','Second player',s.name2)+TX('attrs2','Second player numbers',s.attrs2))
  +sec('Heat map',PL('heat','Where they play',Object.fromEntries(Object.keys(HEAT).map(k=>[k,k[0].toUpperCase()+k.slice(1)])),s.heat))
  +sec('Report',TX('stats','Season numbers (Name value, one per line)',s.stats,4)+TX('pros','Strengths',s.pros,3)+TX('cons','Weaknesses',s.cons,3)+TX('brand','Brand',s.brand))
  +photosUI([['p0','Player photo'],['p1','Second player photo']])+teamsUI([s.club])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const [c1]=kit(s.club);const A=String(s.attrs).split(/[\s,]+/).map(num).slice(0,6),B=String(s.attrs2).split(/[\s,]+/).map(num).slice(0,6);
  blk('photo','Player photo',u*40,u*40,u*360,u*440,()=>{g.save();rr(u*40,u*40,u*360,u*440,u*26);g.clip();const gr=g.createLinearGradient(0,u*40,0,u*480);gr.addColorStop(0,c1);gr.addColorStop(1,'#05070d');g.fillStyle=gr;g.fillRect(u*40,u*40,u*360,u*440);person('p0',u*40,u*40,u*360,u*440,'rgba(255,255,255,.5)');g.restore();
   g.fillStyle='#ffd23f';rr(u*56,u*56,u*112,u*112,u*20);g.fill();txt(s.rating,u*112,u*104,u*56,'Anton',false,'#1a1400','center');txt('OVR',u*112,u*146,u*18,'Sans',true,'#1a1400','center');crest(s.club,u*350,u*96,u*34)},{text:false});
  const ix=u*430,iw=W-ix-u*40;blk('id','Name and details',ix,u*40,iw,u*440,()=>{txt('SCOUT REPORT',ix,u*66,u*24,'Sans',true,t.acc,'left');const nm=s.caps?s.name.toUpperCase():s.name;txt(nm,ix,u*128,fitFont(nm,iw,u*76,'Anton',false,u*30),'Anton',false,t.tx,'left','middle',iw);
   txt((s.pos+' · '+s.club).toUpperCase(),ix,u*182,fitFont((s.pos+' · '+s.club).toUpperCase(),iw,u*26,'Sans',true,u*14),'Sans',true,t.sub,'left','middle',iw);
   const F=[['AGE',s.age],['FOOT',s.foot],['HEIGHT',s.height],['VALUE',s.value]];F.forEach(([k,v],i)=>{const cw=(iw-u*16)/2,x=ix+(i%2)*(cw+u*16),yy=u*224+Math.floor(i/2)*u*120;g.fillStyle=t.card;rr(x,yy,cw,u*104,u*16);g.fill();txt(k,x+u*18,yy+u*30,u*18,'Sans',true,t.sub,'left');txt(v,x+u*18,yy+u*72,fitFont(String(v),cw-u*36,u*38,'Anton',false,u*16),'Anton',false,t.tx,'left','middle',cw-u*36)})});
  const ry=u*500,rH=u*390,rcx=u*40+u*240,rcy=ry+rH/2,R=u*165;
  blk('radar','Attribute radar',u*40,ry,u*480,rH,()=>{g.fillStyle=t.card;rr(u*40,ry,u*480,rH,u*22);g.fill();const ang=i=>-Math.PI/2+i*Math.PI*2/6,pt=(i,v)=>[rcx+Math.cos(ang(i))*R*v,rcy+Math.sin(ang(i))*R*v];
   g.strokeStyle=t.line;g.lineWidth=u*1.5;[.25,.5,.75,1].forEach(k=>{g.beginPath();for(let i=0;i<6;i++){const p=pt(i,k);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath();g.stroke()});
   for(let i=0;i<6;i++){const p=pt(i,1);g.beginPath();g.moveTo(rcx,rcy);g.lineTo(p[0],p[1]);g.stroke();const q=pt(i,1.24);txt(ATTR[i].slice(0,3).toUpperCase(),q[0],q[1]-u*8,u*18,'Sans',true,t.sub,'center');txt(String(A[i]||0),q[0],q[1]+u*14,u*20,'Sans',true,t.tx,'center')}
   const poly=(V,col)=>{g.beginPath();V.forEach((v,i)=>{const p=pt(i,Math.max(0,Math.min(1,v/99)));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.fillStyle=col;g.globalAlpha=.32;g.fill();g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=u*4;g.stroke()};
   if(s.cmp)poly(B,'#38bdf8');poly(A,t.acc);
   if(s.cmp){txt('● '+s.name,u*64,ry+u*30,u*20,'Sans',true,t.acc,'left');txt('● '+s.name2,u*64,ry+rH-u*24,u*20,'Sans',true,'#38bdf8','left')}});
  const hx=u*540,hw=W-hx-u*40;blk('heat','Heat map',hx,ry,hw,rH,()=>{const ph=rH,pw=Math.min(hw,ph*.68),px=hx+(hw-pw)/2;const pc=pitch(px,ry,pw,ph,false,'dark');
   const spots=HEAT[s.heat]||HEAT['central mid'];g.save();rr(px,ry,pw,ph,u*18);g.clip();g.globalCompositeOperation='lighter';spots.forEach(([a,d,r])=>{const x=pc.X+pc.Wd*a,y=pc.Y+pc.Ht*d,rad=pc.Wd*r*1.6;const gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(255,80,40,.85)');gr.addColorStop(.4,'rgba(255,190,40,.45)');gr.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)});g.restore();
   txt('HEAT MAP',px+pw/2,ry+ph-u*30,u*18,'Sans',true,'#fff','center')},{text:false});
  const sy=ry+rH+u*24,st=L(s.stats).slice(0,4);blk('stats','Season numbers',u*40,sy,W-u*80,u*120,()=>{const w=(W-u*80-u*16*(st.length-1))/Math.max(1,st.length);st.forEach((l,i)=>{const m=l.match(/^(.*?)\s+([\d.,%]+.*)$/)||[0,l,''];const x=u*40+i*(w+u*16);g.fillStyle=t.card;rr(x,sy,w,u*120,u*18);g.fill();
   txt(m[2]||'',x+w/2,sy+u*52,fitFont(m[2]||'',w-u*20,u*48,'Anton',false,u*18),'Anton',false,t.acc,'center');txt(String(m[1]).toUpperCase(),x+w/2,sy+u*96,fitFont(String(m[1]).toUpperCase(),w-u*20,u*18,'Sans',true,u*11),'Sans',true,t.sub,'center')})});
  const py=sy+u*144,cw=(W-u*96)/2,ch=H-py-u*120;[[s.pros,'STRENGTHS','#22c55e',u*40,'pros'],[s.cons,'WEAKNESSES','#ef4444',u*56+cw,'cons']].forEach(([v,lab,col,x,k])=>{const items=L(v).slice(0,3);
   blk(k,lab,x,py,cw,ch,()=>{g.fillStyle=t.card;rr(x,py,cw,ch,u*18);g.fill();g.fillStyle=col;rr(x,py,cw,u*8,u*4);g.fill();txt(lab,x+u*22,py+u*40,u*22,'Sans',true,col,'left');
    const sp=Math.min(u*56,(ch-u*80)/Math.max(1,items.length));items.forEach((it,i)=>{const yy=py+u*86+i*sp;g.fillStyle=col;g.beginPath();g.arc(x+u*30,yy,u*6,0,Math.PI*1.999);g.fill();txt(it,x+u*48,yy,fitFont(it,cw-u*70,u*24,'Sans',true,u*13),'Sans',true,t.tx,'left','middle',cw-u*70)})})});
  wm(s,t)}});

/* =============== 6. TRANSFER RUMOUR METER =============== */
const STAGES=['Rumour','Interest','Talks','Bid','Agreed','Medical','Done'];
mk('fp_rumour',{name:'Transfer Rumour Meter',s:{player:'Jonas Albrecht',from:'Rheinfeld',to:'Harbour Town',fee:'€125m',contract:'5 years',info:'Attacking midfielder · 22',stage:'Talks',chance:'72',
  sources:'1 | Club insider: personal terms close\n2 | National paper: second bid being prepared\n4 | Social media: shirt number already picked',take:'Closer than people think. The fee is the last hurdle.',theme:'night',pat:'lights',caps:true},
 ui(){const s=this.s;return sec('Deal',TX('player','Player',s.player)+TX('info','Position and age',s.info)+TX('from','From',s.from)+TX('to','To',s.to)+TX('fee','Fee',s.fee)+TX('contract','Contract',s.contract))
  +sec('Status',PL('stage','Stage',Object.fromEntries(STAGES.map(x=>[x,x])),s.stage)+R('chance','Chance it happens (%)',0,100,s.chance))
  +sec('Sources',TX('sources','Sources (up to 3): reliability 1 (best) to 4 | what they say',s.sources,3)+TX('take','Your take',s.take,2)+TX('brand','Brand',s.brand))
  +photosUI([['p0','Player photo']])+teamsUI([s.from,s.to])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const [tc]=kit(s.to),pct=Math.max(0,Math.min(100,num(s.chance))),stI=Math.max(0,STAGES.indexOf(s.stage));
  const PH=H*.34;blk('photo','Player photo',0,0,W,PH,()=>{g.save();const gr=g.createLinearGradient(0,0,0,PH);gr.addColorStop(0,tc);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.55;g.fillStyle=gr;g.fillRect(0,0,W,PH);g.globalAlpha=1;person('p0',W*.2,u*24,W*.6,PH-u*24,'rgba(255,255,255,.35)');
   const fd=g.createLinearGradient(0,PH*.7,0,PH);fd.addColorStop(0,'rgba(0,0,0,0)');fd.addColorStop(1,t.a);g.fillStyle=fd;g.fillRect(0,PH*.7,W,PH*.3);g.restore()},{text:false});
  blk('tag','Label',u*40,u*40,u*400,u*60,()=>pill('TRANSFER RUMOUR METER',u*40,u*40,u*52,t.acc,ink(t.acc)));
  const ny=PH-u*60;blk('name','Player name',u*40,ny,W-u*80,u*130,()=>{const nm=s.caps?s.player.toUpperCase():s.player;txt(nm,W/2,ny+u*44,fitFont(nm,W-u*100,u*88,'Anton',false,u*30),'Anton',false,t.tx,'center');txt(s.info.toUpperCase(),W/2,ny+u*104,u*24,'Sans',true,t.sub,'center')});
  const my=ny+u*140;blk('move','Clubs and fee',u*40,my,W-u*80,u*140,()=>{g.fillStyle=t.card;rr(u*40,my,W-u*80,u*140,u*24);g.fill();crest(s.from,u*120,my+u*56,u*38);crest(s.to,W-u*120,my+u*56,u*38);
   txt(s.from,u*120,my+u*116,fitFont(s.from,u*200,u*22,'Sans',true,u*12),'Sans',true,t.sub,'center');txt(s.to,W-u*120,my+u*116,fitFont(s.to,u*200,u*22,'Sans',true,u*12),'Sans',true,t.sub,'center');
   g.strokeStyle=t.acc;g.lineWidth=u*5;g.setLineDash([u*14,u*10]);g.beginPath();g.moveTo(u*190,my+u*60);g.lineTo(W-u*190,my+u*60);g.stroke();g.setLineDash([]);arrowHead(W-u*180,my+u*60,0,u*28,t.acc);
   txt(s.fee,W/2,my+u*46,u*48,'Anton',false,t.tx,'center');txt(s.contract.toUpperCase(),W/2,my+u*104,u*22,'Sans',true,t.sub,'center')});
  const GH=u*250,gy=my+u*156,gw=u*420;blk('gauge','Chance meter',u*40,gy,gw,GH,()=>{const cx=u*40+gw/2,cy=gy+u*180,R=u*128;g.fillStyle=t.card;rr(u*40,gy,gw,GH,u*24);g.fill();
   const seg=[['#ef4444',0,.33],['#f59e0b',.33,.66],['#22c55e',.66,1]];seg.forEach(([c,a,b])=>{g.strokeStyle=c;g.lineWidth=u*26;g.beginPath();g.arc(cx,cy,R,Math.PI+Math.PI*a+.02,Math.PI+Math.PI*b-.02);g.stroke()});
   const an=Math.PI+Math.PI*pct/100;g.strokeStyle=t.tx;g.lineWidth=u*8;g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(an)*R*.8,cy+Math.sin(an)*R*.8);g.stroke();g.fillStyle=t.tx;g.beginPath();g.arc(cx,cy,u*16,0,Math.PI*1.999);g.fill();
   txt(Math.round(pct)+'%',cx,cy+u*44,u*34,'Anton',false,t.tx,'center');txt('CHANCE IT HAPPENS',cx,gy+u*36,u*20,'Sans',true,t.sub,'center')});
  const sx=u*40+gw+u*24,sw=W-sx-u*40;blk('stages','Deal stages',sx,gy,sw,GH,()=>{g.fillStyle=t.card;rr(sx,gy,sw,GH,u*24);g.fill();const rh=(GH-u*30)/STAGES.length;
   STAGES.forEach((st,i)=>{const yy=gy+u*15+i*rh+rh/2,done=i<=stI,cur=i===stI;g.lineCap='butt';g.fillStyle=done?(cur?t.acc:'rgba(255,255,255,.55)'):'rgba(255,255,255,.12)';g.beginPath();g.arc(sx+u*36,yy,u*(cur?12:8),0,Math.PI*1.999);g.fill();
    if(i<STAGES.length-1){g.strokeStyle=i<stI?'rgba(255,255,255,.5)':'rgba(255,255,255,.12)';g.lineWidth=u*3;g.beginPath();g.moveTo(sx+u*36,yy+u*12);g.lineTo(sx+u*36,yy+rh-u*12);g.stroke()}
    txt(st.toUpperCase(),sx+u*64,yy+u*1,u*(cur?24:19),'Sans',true,cur?t.acc:done?t.tx:t.sub,'left')})});
  if(stI>=4){blk('stamp','Stamp',W-u*330,ny-u*70,u*300,u*110,()=>{g.save();g.translate(W-u*180,ny-u*14);g.rotate(-.14);g.strokeStyle='#22c55e';g.lineWidth=u*7;rr(-u*140,-u*44,u*280,u*88,u*12);g.stroke();txt(stI>=6?'DONE DEAL':stI===5?'MEDICAL':'AGREED',0,u*2,u*50,'Anton',false,'#22c55e','center');g.restore()})}
  const qy=gy+GH+u*22,src=L(s.sources).map(l=>{const m=l.match(/^([1-4])\s*\|\s*(.+)$/);return m?{tier:+m[1],tx:m[2]}:{tier:3,tx:l}}).slice(0,3),qh=Math.min(u*66,(H-qy-u*190)/Math.max(1,src.length));
  blk('sources','Sources',u*40,qy,W-u*80,qh*src.length,()=>{src.forEach((q,i)=>{const yy=qy+i*qh,h=qh-u*10,col=['#22c55e','#84cc16','#f59e0b','#ef4444'][q.tier-1];g.fillStyle=t.card;rr(u*40,yy,W-u*80,h,u*14);g.fill();
    g.fillStyle=col;rr(u*56,yy+h*.2,u*104,h*.6,h*.3);g.fill();txt('TIER '+q.tier,u*108,yy+h/2+u*1,u*20,'Sans',true,'#111','center');txt(q.tx,u*180,yy+h/2,fitFont(q.tx,W-u*260,u*26,'Sans',true,u*14),'Sans',true,t.tx,'left','middle',W-u*260)})});
  if(s.take){const ty=H-u*178;blk('take','Your take',u*40,ty,W-u*80,u*76,()=>{const f=fitText('“'+s.take+'”',W-u*120,u*74,u*30,'Sans',true,1.15);g.fillStyle=t.tx;g.font=fnt(f.fs,'Sans',true);g.textAlign='center';g.textBaseline='top';f.L.slice(0,2).forEach((l,i)=>g.fillText(l,W/2,ty+i*f.lh))})}
  wm(s,t)}});

/* =============== 7. POWER RANKINGS =============== */
mk('fp_power',{name:'Power Rankings',s:{title:'POWER RANKINGS',sub:'After matchday 16',
  rows:'Harbour Town +1 | WWWDW | Best defence in the league\nNorthbank -1 | WDWWL | Dropped points at home again\nWestbridge +3 | WWWWW | Five in a row, no one can stop them\nHillcrest 0 | WLWWD | Tough to beat at home\nSkyline City -2 | LDWLW | Something is not right\nNorthgate +2 | WWDLW | Nyberg back to his best\nLilyford -1 | LWLWD | Great going forward, open at the back\nSeagate +1 | DWWDL | Young side, playing with freedom',
  lay:'podium',theme:'night',pat:'stripes',caps:true},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{podium:'Top 3 + list',list:'Full list'},s.lay))
  +sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('rows','Teams in order: team, places moved (+2, -1, 0) | last five (W D L) | your verdict',s.rows,10)+TX('brand','Brand',s.brand))
  +teamsUI(L(s.rows).map(l=>l.split('|')[0].replace(/[+-]?\d+\s*$/,'').trim()))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*50,u*110)+u*20;
  const R=L(s.rows).slice(0,10).map((l,i)=>{const p=l.split('|').map(x=>x.trim()),m=(p[0]||'').match(/^(.*?)\s*([+-]?\d+)?$/);return {i,team:(m&&m[1]||p[0]||'').trim(),mv:m&&m[2]!=null?parseInt(m[2]):0,form:(p[1]||'').toUpperCase().replace(/[^WDL]/g,'').slice(-5),why:p[2]||''}});
  const mvTag=(mv,x,yy,h)=>{const c=mv>0?'#22c55e':mv<0?'#ef4444':'#94a3b8';g.fillStyle=c;rr(x,yy,h*1.7,h,h*.3);g.fill();g.fillStyle='#fff';g.beginPath();const cx=x+h*.45,cy=yy+h/2,a=h*.2;
    if(mv>0){g.moveTo(cx-a,cy+a*.6);g.lineTo(cx+a,cy+a*.6);g.lineTo(cx,cy-a*.8)}else if(mv<0){g.moveTo(cx-a,cy-a*.6);g.lineTo(cx+a,cy-a*.6);g.lineTo(cx,cy+a*.8)}else{g.rect(cx-a,cy-a*.2,a*2,a*.4)}g.fill();txt(mv?String(Math.abs(mv)):'–',x+h*1.15,cy+h*.03,h*.5,'Sans',true,'#fff','center')};
  const formDots=(f,x,yy,r)=>{f.split('').forEach((c,j)=>{g.fillStyle=c==='W'?'#22c55e':c==='D'?'#94a3b8':'#ef4444';g.beginPath();g.arc(x+j*r*2.5,yy,r,0,Math.PI*1.999);g.fill();txt(c,x+j*r*2.5,yy+r*.06,r*1.1,'Sans',true,'#fff','center')})};
  let list=R;if(s.lay==='podium'&&R.length>=3){const ph=u*430,top=R.slice(0,3),order=[1,0,2],w=(W-u*80-u*36)/3;
   blk('podium','Top three',u*40,y,W-u*80,ph,()=>{order.forEach((k,j)=>{const r=top[k];if(!r)return;const x=u*40+j*(w+u*18),hh=[ph,ph*.84,ph*.74][k],yy=y+ph-hh,[c]=kit(r.team);
    const gr=g.createLinearGradient(0,yy,0,yy+hh);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;rr(x,yy,w,hh,u*24);g.fill();g.strokeStyle=k===0?'#ffd23f':'rgba(255,255,255,.25)';g.lineWidth=u*(k===0?5:2);g.stroke();
    txt(String(k+1),x+u*30,yy+u*50,u*64,'Anton',false,'#fff','left');mvTag(r.mv,x+w-u*86,yy+u*24,u*40);crest(r.team,x+w/2,yy+hh*.42,Math.min(w*.24,u*62));
    txt(r.team.toUpperCase(),x+w/2,yy+hh*.42+u*96,fitFont(r.team.toUpperCase(),w-u*30,u*34,'Anton',false,u*16),'Anton',false,'#fff','center');if(r.form)formDots(r.form,x+w/2-u*2.5*12*2,yy+hh-u*40,u*12)})});
   y+=ph+u*24;list=R.slice(3)}
  const rh=Math.min(u*112,(H-y-u*120)/Math.max(1,list.length));
  blk('list','Rankings',u*40,y,W-u*80,rh*list.length,()=>{list.forEach((r,j)=>{const yy=y+j*rh,h=rh-u*12;g.fillStyle=t.card;rr(u*40,yy,W-u*80,h,u*18);g.fill();txt(String(r.i+1),u*86,yy+h/2,h*.46,'Anton',false,t.acc,'center');
    crest(r.team,u*160,yy+h/2,h*.32);txt(r.team,u*208,yy+h*(r.why?.36:.5),fitFont(r.team,W-u*620,h*.32,'Sans',true,u*16),'Sans',true,t.tx,'left','middle',W-u*620);
    if(r.why)txt(r.why,u*208,yy+h*.7,fitFont(r.why,W-u*620,h*.22,'Sans',false,u*12),'Sans',false,t.sub,'left','middle',W-u*620);if(r.form)formDots(r.form,W-u*380,yy+h/2,h*.13);mvTag(r.mv,W-u*136,yy+h/2-h*.2,h*.4)})});
  wm(s,t)}});

/* ---------- Pro: these designs save only with Umacut Pro once Pro can be bought on this device ---------- */
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#save,#toVid,#tvMov');if(!b)return;
  if(typeof T!=='undefined'&&T&&PRO_IDS.includes(T.id)&&window.UPro&&UPro.locked()){e.preventDefault();e.stopImmediatePropagation();UPro.paywall('football')}},true);
})();
