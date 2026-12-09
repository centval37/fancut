/* Umacut Studio: five meme-style comparison templates (whiteboard, side by side, route map, photo + post, two signs).
   Uses the helpers from studio.js and more.js. */
function rnd2(n){const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
function fitFont(t,maxW,fs,key,bold,min){g.font=fnt(fs,key,bold);while(g.measureText(t).width>maxW&&fs>(min||16)){fs-=2;g.font=fnt(fs,key,bold)}return fs}
function containImg(im,x,y,w,h){const s=Math.min(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;g.save();if(shpHit(x,y,w,h,.2)){g.beginPath();shapePath(SHP.k,x,y,w,h);g.clip()}g.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);g.restore();return [x+(w-dw)/2,y+(h-dh)/2,dw,dh]}
function rowsOf(t,n){return lines(t).map(l=>{const p=l.split('|').map(x=>x.trim());while(p.length<n)p.push('');return p})}
const ROWS3=(k,s,labels)=>LE(k,{cols:[{ph:labels[0],w:2},{ph:labels[1],w:2},{ph:labels[2],w:2}],blank:['','',''],add:'+ Add a row',start:()=>rowsOf(s[k],3),fmt:r=>(r[0].trim()||r[1].trim()||r[2].trim())?(r[0].trim()+' | '+r[1].trim()+' | '+r[2].trim()):''});

/* ---- 15. Whiteboard compare ---- */
TPL.board={name:'Whiteboard Showdown',fmt:'1080x1350',im:{},maxImg:900,
s:{lt:'Hiring an editor',rt:'Umacut',lc:'#d62828',rc:'#16a34a',rows:'The wait: | 3 days | 3 minutes | o\n | for one video | for every video | \nPrice: | $150 | Free | ',ink:'#1b1b1b'},
ui(){const s=this.s;return sec('Left side',TX('lt','Title',s.lt)+FB('ll','Add a logo for the card (optional)')+C('lc','Marker colour',s.lc))
 +sec('Right side',TX('rt','Title',s.rt)+FB('rl','Add a logo for the card (optional)')+C('rc','Marker colour',s.rc))
 +sec('What you compare','<div class="ctl"><span>Rows. Leave the label empty for a small note line. Tap ⭕ to circle the values.</span>'+LE('rows',{cols:[{ph:'Label',w:2},{ph:'Left',w:2},{ph:'Right',w:2},{t:'tog',on:'⭕',off:'○'}],blank:['','','',false],add:'+ Add a row',
   start:()=>rowsOf(s.rows,4).map(r=>[r[0],r[1],r[2],r[3]==='o']),fmt:r=>(r[0].trim()||r[1].trim()||r[2].trim())?(r[0].trim()+' | '+r[1].trim()+' | '+r[2].trim()+' | '+(r[3]?'o':'')):''})+'</div>')
 +sec('Look',C('ink','Writing colour',s.ink))},
act(){},
draw(){const s=this.s,u=W/1080,hw=W/2;
 const wall=g.createLinearGradient(0,0,0,H);wall.addColorStop(0,'#ecebe8');wall.addColorStop(1,'#dcdad6');g.fillStyle=wall;g.fillRect(0,0,W,H);
 const bx=u*36,by=u*70,bw=W-u*72,bh=H-by+u*40;
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(bx+u*10,by+u*14,bw,bh);
 const fr=g.createLinearGradient(bx,by,bx+bw,by+bh);fr.addColorStop(0,'#cfd3d6');fr.addColorStop(.5,'#f4f6f7');fr.addColorStop(1,'#aab0b4');g.fillStyle=fr;g.fillRect(bx,by,bw,bh);
 const ix=bx+u*22,iy=by+u*22,iw2=bw-u*44,ih2=bh-u*22;const bd=g.createLinearGradient(ix,iy,ix+iw2,iy+ih2);bd.addColorStop(0,'#fbfcfc');bd.addColorStop(1,'#eef0f1');g.fillStyle=bd;g.fillRect(ix,iy,iw2,ih2);
 g.save();g.beginPath();g.rect(ix,iy,iw2,ih2);g.clip();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(ix+iw2*.78,iy);g.lineTo(ix+iw2*.9,iy);g.lineTo(ix+iw2*.98,iy+ih2*.4);g.lineTo(ix+iw2*.86,iy+ih2*.4);g.fill();g.restore();
 /* cards with magnets */
 [[s.lt,this.im.ll,hw/2+u*10,-1.2],[s.rt,this.im.rl,hw+hw/2-u*10,1.4]].forEach((a,i)=>{const cw=u*270,ch=u*170,cx=a[2],cy=by+u*130;blk('card'+i,(i?'Right':'Left')+' card',cx-cw/2,cy-u*20,cw,ch+u*20,()=>{g.save();g.translate(cx,cy+ch/2);g.rotate(a[3]*Math.PI/180);
   g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=u*14;g.shadowOffsetY=u*6;g.fillStyle='#fff';g.fillRect(-cw/2,-ch/2,cw,ch);g.shadowColor='transparent';
   if(a[1])containImg(a[1],-cw/2+u*18,-ch/2+u*18,cw-u*36,ch-u*36);else{g.fillStyle='#222';g.textAlign='center';g.textBaseline='middle';const f=fitFont(a[0],cw-u*40,u*48,'Bricolage',true);g.font=fnt(f,'Bricolage',true);g.fillText(a[0],0,u*4)}
   const mg=g.createRadialGradient(-u*4,-ch/2-u*4,u*2,0,-ch/2,u*20);mg.addColorStop(0,'#666');mg.addColorStop(1,'#1d1d1d');g.fillStyle=mg;g.beginPath();g.arc(0,-ch/2,u*18,0,7);g.fill();g.restore()})});
 const ly0=by+u*360,ly1=H-u*60;blk('line','Middle line',hw-u*20,ly0,u*40,ly1-ly0,()=>{g.strokeStyle=s.ink;g.lineCap='round';g.lineWidth=u*5;g.beginPath();g.moveTo(hw,ly0);for(let y=ly0;y<=ly1;y+=u*40)g.lineTo(hw+(rnd2(y)-.5)*u*3,y);g.stroke()},{text:false});
 const sideW=hw-u*90;g.textAlign='center';g.textBaseline='alphabetic';
 const ty=by+u*460;[[s.lt,hw/2+u*10,s.lc],[s.rt,hw+hw/2-u*10,s.rc]].forEach((a,i)=>blk('t'+i,(i?'Right':'Left')+' title',a[1]-sideW/2,ty-u*100,sideW,u*150,()=>{const f=fitFont(a[0],sideW,u*108,'Neat',false,u*40);g.fillStyle=s.ink;g.font=fnt(f,'Neat');g.fillText(a[0],a[1],ty);const w=Math.min(sideW,g.measureText(a[0]).width+u*30);
   g.strokeStyle=a[2];g.lineWidth=u*7;g.beginPath();g.moveTo(a[1]-w/2,ty+u*34);g.quadraticCurveTo(a[1],ty+u*24,a[1]+w/2,ty+u*30);g.stroke()}));
 const R0=rowsOf(s.rows,4).slice(0,7);let units=0;R0.forEach(r=>{units+=(r[0]?1:0)+(r[1]||r[2]?(!r[0]&&r[3]!=='o'?.8:1.4):0)});const avail=ly1-(ty+u*90),unit=Math.min(u*175,avail/Math.max(units,1));
 blk('rows','Comparison rows',ix,ty+u*45,iw2,ly1-ty-u*45,()=>{let y=ty+u*90+unit*.55;
 R0.forEach(r=>{const circ=r[3]==='o',note=!r[0]&&!circ;
   if(r[0]){[hw/2+u*10,hw+hw/2-u*10].forEach(x=>{const f=fitFont(r[0],sideW,unit*.52,'Neat');g.fillStyle=s.ink;g.font=fnt(f,'Neat');g.fillText(r[0],x,y)});y+=unit}
   if(r[1]||r[2]){const big=note?unit*.42:unit*.66;[[r[1],hw/2+u*10,s.lc],[r[2],hw+hw/2-u*10,s.rc]].forEach(a=>{if(!a[0])return;const f=fitFont(a[0],sideW-(circ?u*110:0),big,'Neat');g.fillStyle=s.ink;g.font=fnt(f,'Neat');g.fillText(a[0],a[1],y);
     if(circ){const w=Math.min(g.measureText(a[0]).width/2+u*46,hw/2-u*38),h=f*.72;g.strokeStyle=a[2];g.lineWidth=u*6;for(let k=0;k<2;k++){g.beginPath();g.ellipse(a[1]+k*u*3,y-f*.32+k*u*2,w+k*u*4,h,(k?-1.5:1)*Math.PI/180,0.15+k*.2,Math.PI*2+0.1+k*.2);g.stroke()}}});
     y+=note?unit*.8:unit*1.4}})})}};

/* ---- 16. Side by side (clean split) ---- */
TPL.split={name:'Side-by-Side Compare',fmt:'1080x1350',im:{},maxImg:1200,
s:{ln:'Umacut',ls:'Creator app',rn:'Hiring an editor',rs:'The old way',lc:'#8fdcbc',rc:'#f2b8b5',bg:'#efebe5',rows:'Price: | Free | $150\nFirst video: | 3 minutes | 3 days',card:true},
ui(){const s=this.s;return sec('Left side',TX('ln','Name',s.ln)+TX('ls','Small line',s.ls)+FB('li','Add a picture or screenshot')+TG('card','Show it inside a card',s.card)+C('lc','Highlight colour',s.lc))
 +sec('Right side',TX('rn','Name',s.rn)+TX('rs','Small line',s.rs)+FB('ri','Add a picture or logo')+C('rc','Highlight colour',s.rc))
 +sec('Compare','<div class="ctl"><span>Rows</span>'+ROWS3('rows',s,['Label','Left','Right'])+'</div>')+sec('Look',C('bg','Background',s.bg))},
draw(){const s=this.s,u=W/1080,hw=W/2,sw=hw-u*80;g.fillStyle=s.bg;g.fillRect(0,0,W,H);
 g.fillStyle='#1a1a1a';g.fillRect(hw-u*1.5,u*110,u*3,H-u*220);
 const hl=(t,x,y,fs,col,key)=>{g.font=fnt(fs,key||'Bricolage',true);const w=g.measureText(t).width;g.fillStyle=col;g.fillRect(x-w/2-u*12,y-fs*.12,w+u*24,fs*.5);g.fillStyle='#111';g.fillText(t,x,y)};
 g.textAlign='center';g.textBaseline='alphabetic';
 const rows=rowsOf(s.rows,3).slice(0,4),imgTop=u*330,imgH=H-u*330-u*120-rows.length*u*235-u*40;
 [[s.ln,s.ls,this.im.li,hw/2,s.lc,s.card],[s.rn,s.rs,this.im.ri,hw+hw/2,s.rc,false]].forEach((a,i)=>{blk('name'+i,(i?'Right':'Left')+' name',a[3]-sw/2,u*140,sw,u*175,()=>{
   const f=fitFont(a[0],sw,u*104,'Bricolage',true);hl(a[0],a[3],u*215,f,a[4]);
   g.fillStyle='#1a1a1a';g.font=fnt(fitFont(a[1],sw,u*46,'Sans'),'Sans');g.fillText(a[1],a[3],u*290)});blk('pic'+i,(i?'Right':'Left')+' picture',a[3]-sw/2,imgTop,sw,imgH,()=>{
   if(a[2]){if(a[5]){const r=containImg.bind(null,a[2]);const s2=Math.min((sw-u*20)/a[2].width,(imgH-u*20)/a[2].height),dw=a[2].width*s2,dh=a[2].height*s2,x=a[3]-dw/2,y=imgTop+(imgH-dh)/2;
       g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*30;g.shadowOffsetY=u*12;g.fillStyle='#fff';rr(x-u*10,y-u*10,dw+u*20,dh+u*20,u*34);g.fill();g.restore();
       g.save();rr(x,y,dw,dh,u*26);g.clip();g.drawImage(a[2],x,y,dw,dh);g.restore();g.strokeStyle='#111';g.lineWidth=u*5;rr(x-u*10,y-u*10,dw+u*20,dh+u*20,u*34);g.stroke()}
     else containImg(a[2],a[3]-sw/2,imgTop,sw,imgH)}
   else if(!EXP){g.strokeStyle='rgba(0,0,0,.25)';g.setLineDash([u*14,u*10]);g.lineWidth=u*3;rr(a[3]-sw/2+u*20,imgTop+u*20,sw-u*40,imgH-u*40,u*26);g.stroke();g.setLineDash([]);g.fillStyle='rgba(0,0,0,.4)';g.font=fnt(u*36,'Sans');g.fillText('Add a picture',a[3],imgTop+imgH/2)}},{text:false})});
 blk('rows','Compare rows',u*40,imgTop+imgH+u*50,W-u*80,rows.length*u*235,()=>{let y=imgTop+imgH+u*120;rows.forEach(r=>{[[r[1],hw/2,s.lc],[r[2],hw+hw/2,s.rc]].forEach(a=>{g.fillStyle='#1a1a1a';g.font=fnt(fitFont(r[0],sw,u*54,'Sans'),'Sans');g.fillText(r[0],a[1],y);if(a[0])hl(a[0],a[1],y+u*96,fitFont(a[0],sw,u*80,'Bricolage',true),a[2])});y+=u*235})})}};

/* ---- 17. Route map meme ---- */
TPL.route={name:'Shortcut Map Meme',fmt:'1080x1080',im:{},
s:{ft:'GETTING CLIENTS',fs:'fastest',st:'BUILDING ANOTHER FEATURE',ss:'+6 months',fc:'#1fa84f',sc:'#b3261e',seed:3},
ui(){const s=this.s;return sec('Fast route (green)',TX('ft','Label',s.ft)+TX('fs','Small line',s.fs)+C('fc','Colour',s.fc))
 +sec('Slow route (red)',TX('st','Label',s.st)+TX('ss','Small line',s.ss)+C('sc','Colour',s.sc))+sec('Map',AB('shuffle','🔀 Shuffle the map'))},
act(a){if(a==='shuffle'){this.s.seed=(this.s.seed||0)+1;draw()}},
draw(){const s=this.s,u=W/1080,sd=s.seed*97;let k=0;const r=()=>rnd2(sd+(k++)*1.37);
 g.fillStyle='#f3f4f6';g.fillRect(0,0,W,H);
 const cols=[],rowsY=[];let x=-u*30;while(x<W){const w=u*(110+r()*90);cols.push([x,w]);x+=w+u*16}let y=-u*30;while(y<H){const h=u*(80+r()*70);rowsY.push([y,h]);y+=h+u*16}
 g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
 cols.forEach((c,i)=>rowsY.forEach((rw,j)=>{const t=r();if(t<.11){g.fillStyle='#cfe9c6';rr(c[0],rw[0],c[1],rw[1],u*10);g.fill();g.fillStyle='#a6d79a';for(let q=0;q<5;q++){g.beginPath();g.arc(c[0]+u*20+r()*(c[1]-u*40),rw[0]+u*20+r()*(rw[1]-u*40),u*(8+r()*7),0,7);g.fill()}
     if(r()<.5){g.fillStyle='#9fd0f5';g.beginPath();g.ellipse(c[0]+c[1]/2,rw[0]+rw[1]/2,c[1]*.28,rw[1]*.25,0,0,7);g.fill()}return}
   g.fillStyle='#e3e5ea';rr(c[0],rw[0],c[1],rw[1],u*8);g.fill();g.fillStyle='#d6d9df';const n=1+Math.floor(r()*3);for(let q=0;q<n;q++){const bw=c[1]/n;g.fillRect(c[0]+q*bw+u*8,rw[0]+u*8,bw-u*16,rw[1]-u*16)}}));
 g.strokeStyle='#a9d2f7';g.lineWidth=u*64;g.lineCap='round';g.beginPath();g.moveTo(W*1.02,H*.05);g.bezierCurveTo(W*.82,H*.25,W*1.02,H*.45,W*.9,H*.7);g.lineTo(W*1.05,H*.95);g.stroke();
 g.strokeStyle='#ffffff';g.lineWidth=u*26;g.beginPath();g.moveTo(0,H*.42);g.bezierCurveTo(W*.3,H*.36,W*.6,H*.48,W,H*.3);g.stroke();
 const A=[W*.43,H*.9],B=[W*.5,H*.1];
 /* slow staircase route */
 const P=[A];let px=A[0],py=A[1];const steps=7;for(let i=1;i<=steps;i++){const ny=A[1]+(B[1]-A[1])*i/steps,nx=W*(.6+.18*Math.sin(i*1.3+s.seed))+(i===steps?0:0);P.push([nx,py]);P.push([nx,ny]);py=ny}P.push([B[0]+u*20,B[1]+u*8]);
 const path=pts=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>g.lineTo(p[0],p[1]))};
 g.lineJoin='round';g.lineCap='round';path(P);g.strokeStyle='#5c0f0b';g.lineWidth=u*26;g.stroke();path(P);g.strokeStyle=s.sc;g.lineWidth=u*17;g.stroke();
 g.fillStyle='#ffd7d3';let acc=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=(u*28-acc)%(u*28);d<L;d+=u*28){g.beginPath();g.arc(a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L,u*4.5,0,7);g.fill()}acc=(acc+L)%(u*28)}
 /* fast route */
 const F=[A,[W*.4,H*.62],[W*.42,H*.3],[W*.46,H*.16],[B[0]-u*6,B[1]+u*10]];const fp=()=>{g.beginPath();g.moveTo(F[0][0],F[0][1]);for(let i=1;i<F.length-1;i++){const m=[(F[i][0]+F[i+1][0])/2,(F[i][1]+F[i+1][1])/2];g.quadraticCurveTo(F[i][0],F[i][1],m[0],m[1])}g.lineTo(F[F.length-1][0],F[F.length-1][1])};
 fp();g.strokeStyle='#0d5c2a';g.lineWidth=u*24;g.stroke();fp();g.strokeStyle=s.fc;g.lineWidth=u*16;g.stroke();
 g.fillStyle='rgba(37,99,235,.18)';g.beginPath();g.arc(A[0],A[1],u*62,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(A[0],A[1],u*24,0,7);g.fill();g.fillStyle='#2563eb';g.beginPath();g.arc(A[0],A[1],u*17,0,7);g.fill();
 g.save();g.translate(B[0],B[1]);g.fillStyle='#d32f2f';g.beginPath();g.moveTo(0,u*4);g.bezierCurveTo(-u*30,-u*36,-u*30,-u*70,0,-u*70);g.bezierCurveTo(u*30,-u*70,u*30,-u*36,0,u*4);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,-u*46,u*11,0,7);g.fill();g.restore();
 const callout=(t1,t2,x,y,tail)=>{g.font=fnt(u*36,'Sans',true);const w1=g.measureText(t1).width;g.font=fnt(u*34,'Sans');const w=Math.max(w1,g.measureText(t2).width)+u*50,h=u*(t2?118:70);
   g.save();g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=u*16;g.shadowOffsetY=u*4;g.fillStyle='#fff';rr(x-w/2,y-h/2,w,h,u*12);g.fill();g.beginPath();g.moveTo(tail[0],tail[1]);g.lineTo(x+(tail[0]>x?w/2-u*40:-w/2+u*40),y+h/2-u*2);g.lineTo(x+(tail[0]>x?w/2-u*80:-w/2+u*80),y+h/2-u*2);g.fill();g.restore();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1b2433';g.font=fnt(u*36,'Sans',true);g.fillText(t1,x,y-(t2?u*20:0));if(t2){g.font=fnt(u*34,'Sans');g.fillText(t2,x,y+u*26)}};
 g.font=fnt(u*36,'Sans',true);const fw2=g.measureText(s.ft).width+u*60;blk('fast','Fast route label',W*.24-fw2/2,H*.46-u*60,fw2,u*120,()=>callout(s.ft,s.fs,W*.24,H*.46,[W*.385,H*.53]));
 g.font=fnt(u*36,'Sans',true);const sw2=g.measureText(s.st).width;const sx2=Math.min(W-sw2/2-u*50,W*.8);blk('slow','Slow route label',sx2-sw2/2-u*30,H*.56-u*60,sw2+u*60,u*120,()=>callout(s.st,s.ss,sx2,H*.56,[W*.66,H*.62]))}};

/* ---- 18. Photo + post ---- */
TPL.ppost={name:'Photo Caption Post',fmt:'1080x1080',im:{},maxImg:2000,
s:{head:'COPYCAT SYNDROME',name:'Umacut',handle:'@umacut',verified:true,text:'COPYCAT SYNDROME IS REAL! 😭😂\nOne thing I have learned in business: be careful how much you share. People see your idea doing well and suddenly they launch the same thing with a different logo. At least add your own emoji! 😂\nSo these days, when people ask how business is going: "We thank God." That is the whole update. 🙏',size:3.3,dim:30,hc:'#f6ecd9',boldFirst:true},
ui(){const s=this.s;return sec('Background photo',FB('photo','Add the background photo')+R('dim','Darken the photo',0,80,s.dim))
 +sec('Big title',TX('head','Title',s.head)+C('hc','Title colour',s.hc))
 +sec('The post',TX('name','Name',s.name)+TX('handle','Handle',s.handle)+TG('verified','Blue verified tick',s.verified)+FB('avatar','Add profile photo')+TX('text','Post text',s.text,6)+TG('boldFirst','Make the first line bold',s.boldFirst)+R('size','Text size',2.4,5,s.size,.1))},
draw(){const s=this.s,u=W/1080,im=this.im.photo;
 if(im)cover(im,0,0,W,H);else{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#24314f');gr.addColorStop(1,'#101522');g.fillStyle=gr;g.fillRect(0,0,W,H);if(!EXP){g.fillStyle='rgba(255,255,255,.35)';g.font=fnt(u*40,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('Add your background photo',W/2,H*.3)}}
 g.fillStyle='rgba(0,0,0,'+s.dim/100+')';g.fillRect(0,0,W,H);
 if(s.head.trim()){const f=fitFont(s.head.toUpperCase(),W-u*60,u*150,'Anton',false,u*40);blk('head','Big title',u*30,u*36,W-u*60,f*1.05,()=>{g.font=fnt(f,'Anton');g.textAlign='center';g.textBaseline='top';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=u*18;g.fillStyle=s.hc;g.fillText(s.head.toUpperCase(),W/2,u*36);g.shadowBlur=0})}
 const cw=W*.88,cx=(W-cw)/2,pad=u*34,fs=u*s.size*10;const T2=s.text.split('\n'),first=s.boldFirst?T2.shift():null;
 g.font=fnt(fs*1.22,'Sans',true);const L1=first?wrap(first,cw-pad*2):[];g.font=fnt(fs,'Sans');const L=wrap(T2.join('\n'),cw-pad*2),lh=fs*1.3;
 const ch=pad+u*118+(L1.length*fs*1.22*1.25)+u*8+L.length*lh+pad,cy=Math.max(H*.3,H-ch-u*40);
 blk('post','Post card',cx,cy,cw,ch,()=>{g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*30;g.fillStyle='#fff';rr(cx,cy,cw,ch,u*34);g.fill();g.restore();
 const ax=cx+pad+u*48,ay=cy+pad+u*48;circleImg(this.im.avatar||im,ax,ay,u*48,'#7c3aed',s.name);
 g.textAlign='left';g.textBaseline='middle';g.fillStyle='#111';g.font=fnt(u*40,'Sans',true);g.fillText(s.name,ax+u*66,ay-u*18);if(s.verified)tick(ax+u*66+g.measureText(s.name).width+u*26,ay-u*18,u*17);
 g.fillStyle='#555';g.font=fnt(u*32,'Sans');g.fillText(s.handle,ax+u*66,ay+u*24);
 g.fillStyle='#9aa0a6';[0,1,2].forEach(i=>{g.beginPath();g.arc(cx+cw-pad-u*8-i*u*32,ay-u*10,u*10,0,7);g.fill()});
 let y=cy+pad+u*118;g.textBaseline='top';g.fillStyle='#111';g.font=fnt(fs*1.22,'Sans',true);L1.forEach(l=>{g.fillText(l,cx+pad,y);y+=fs*1.22*1.25});y+=u*8;
 g.fillStyle='#3c3c3c';g.font=fnt(fs,'Sans');L.forEach(l=>{g.fillText(l,cx+pad,y);y+=lh})})}};

/* ---- 19. Two signs (queue meme) ---- */
TPL.signs={name:'Two Paths Signpost',fmt:'1080x1080',im:{},maxImg:2000,
s:{lt:'GETTING CLIENTS',ls:'NO WAIT',rt:'BUILDING ANOTHER FEATURE',rs:'WAIT FROM HERE: 6 MONTHS',lc:'#2f6b3f',rc:'#a33a2c',crowd:true},
ui(){const s=this.s;return sec('Left sign',TX('lt','Big words',s.lt)+TX('ls','Small panel',s.ls)+C('lc','Colour',s.lc))
 +sec('Right sign',TX('rt','Big words',s.rt)+TX('rs','Small panel',s.rs)+C('rc','Colour',s.rc))
 +sec('Scene',TG('crowd','Long queue on the right',s.crowd)+FB('photo','Use your own photo behind the signs')+AB('rmphoto','Back to the drawn scene'))},
act(a){if(a==='rmphoto'){delete this.im.photo;draw()}},
draw(){const s=this.s,u=W/1080;
 if(this.im.photo)cover(this.im.photo,0,0,W,H);else{
  const sky=g.createLinearGradient(0,0,0,H*.5);sky.addColorStop(0,'#5fa3e0');sky.addColorStop(1,'#cfe7f7');g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.strokeStyle='#8c6a4a';g.lineWidth=u*7;for(let k=0;k<2;k++){g.beginPath();g.moveTo(W*.45,H*(.42-k*.05));g.bezierCurveTo(W*.65,H*(.02-k*.03),W*.85,H*(.05+k*.02),W*1.05,H*(.3-k*.05));g.stroke()}
  g.lineWidth=u*3;for(let x=W*.5;x<W;x+=u*40){g.beginPath();g.moveTo(x,H*.45);g.lineTo(x+u*20,H*.12+Math.abs(x-W*.78)*.35);g.stroke()}
  for(let i=0;i<24;i++){const x=rnd2(i)*W,y=H*(.36+rnd2(i+9)*.12),r=u*(50+rnd2(i+3)*60);g.fillStyle=['#5b8f45','#4c7d3b','#6fa152'][i%3];g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.fillStyle='#cdbfa6';g.fillRect(0,H*.45,W,H*.55);g.fillStyle='#b9a98d';for(let i=0;i<30;i++){g.fillRect(rnd2(i+40)*W,H*(.46+rnd2(i+50)*.5),u*(60+rnd2(i)*90),u*30)}
  g.fillStyle='#d9d4cb';g.beginPath();g.moveTo(W*.08,H);g.lineTo(W*.22,H*.52);g.lineTo(W*.42,H*.52);g.lineTo(W*.5,H);g.fill();
  g.strokeStyle='#b8bcc0';g.lineWidth=u*7;[[W*.08,W*.22],[W*.5,W*.42],[W*.56,W*.47],[W*1.02,W*.72]].forEach(a=>{for(let k=0;k<2;k++){g.beginPath();g.moveTo(a[0],H*(.82+k*.07));g.lineTo(a[1],H*(.52+k*.03));g.stroke()}g.lineWidth=u*7});
  if(s.crowd){const C=['#2c3e50','#7f8c8d','#3d5a80','#c0392b','#27ae60','#8e44ad','#d35400','#34495e','#e0c9a6','#16a085'];
    for(let i=0;i<60;i++){const t=i/60,yy=H*(.55+t*t*.5),x=W*(.6+(rnd2(i*3)-.2)*.42*(.4+t)),sc=u*(14+t*t*80);
      g.fillStyle=C[i%C.length];rr(x-sc*1.1,yy,sc*2.2,sc*2.4,sc*.7);g.fill();g.fillStyle=['#8d5524','#c68642','#f1c27d','#e0ac69','#5a3825'][i%5];g.beginPath();g.arc(x,yy-sc*.25,sc*.62,0,7);g.fill();g.fillStyle=['#2b1d0e','#4a3520','#1b1b1b','#7a5230'][i%4];g.beginPath();g.arc(x,yy-sc*.45,sc*.6,Math.PI,0);g.fill()}}}
 /* posts, beams, lanterns */
 const post=x=>{const pw=u*36;const wd=g.createLinearGradient(x-pw/2,0,x+pw/2,0);wd.addColorStop(0,'#4a2f1a');wd.addColorStop(.5,'#6b4527');wd.addColorStop(1,'#3a2414');g.fillStyle=wd;g.fillRect(x-pw/2,u*70,pw,H);
   g.fillStyle='#1f1f1f';rr(x-u*22,u*30,u*44,u*54,u*8);g.fill();g.fillStyle='#ffe9a8';g.fillRect(x-u*13,u*42,u*26,u*30)};
 const sign=(x0,x1,col,t,st)=>{g.fillStyle='#3a2414';g.fillRect(x0-u*20,u*92,x1-x0+u*40,u*22);const y=u*140,w=x1-x0,h=u*380;
   g.strokeStyle='#2a2a2a';g.lineWidth=u*4;[x0+u*40,x1-u*40].forEach(cx=>{g.beginPath();g.moveTo(cx,u*112);g.lineTo(cx,y);g.stroke()});
   g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=u*20;g.shadowOffsetY=u*8;g.fillStyle='#4a2f1a';rr(x0,y,w,h,u*26);g.fill();g.restore();
   g.fillStyle=col;rr(x0+u*16,y+u*16,w-u*32,h-u*32,u*18);g.fill();g.save();rr(x0+u*16,y+u*16,w-u*32,h-u*32,u*18);g.clip();g.fillStyle='rgba(0,0,0,.12)';for(let k=1;k<5;k++)g.fillRect(x0,y+h*k/5,w,u*3);g.restore();
   g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=u*4;rr(x0+u*30,y+u*30,w-u*60,h-u*60,u*12);g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffaf0';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=u*6;const f=fitText(t,w-u*100,h*.5,u*72,'Bricolage',true,1.08);g.font=fnt(f.fs,'Bricolage',true);
   const ty=y+h*.35-(f.L.length-1)*f.lh/2;f.L.forEach((l,i)=>g.fillText(l,(x0+x1)/2,ty+i*f.lh));g.shadowBlur=0;
   if(st.trim()){const pw=w-u*110,ph=u*92,py=y+h-u*40-ph;g.fillStyle='rgba(0,0,0,.35)';rr((x0+x1)/2-pw/2,py,pw,ph,u*8);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=u*3;g.stroke();g.fillStyle='#fffaf0';g.font=fnt(fitFont(st,pw-u*40,u*48,'Bricolage',true),'Bricolage',true);g.fillText(st,(x0+x1)/2,py+ph/2+u*2)}};
 post(u*60);post(W*.51);post(W-u*36);
 blk('ls','Left sign',u*70,u*92,W*.47-u*50,u*430,()=>sign(u*90,W*.47,s.lc,s.lt,s.ls));blk('rs','Right sign',W*.55-u*20,u*92,W*.45-u*10,u*430,()=>sign(W*.55,W-u*50,s.rc,s.rt,s.rs))}};

/* ---- 20. Screenshot Studio ---- */
const SHOT_BG={ocean:['#4f7dff','#22d3ee'],sunset:['#ff7a59','#c026d3'],mint:['#34d399','#0ea5e9'],midnight:['#0f172a','#3b2a6b'],peach:['#fde68a','#fb7185'],paper:['#f4f1ea','#e7e2d8'],mono:['#e5e7eb','#9ca3af']};
let shotPix=null;
TPL.shot={name:'Screenshot Mockup',fmt:'1080x1350',im:{},v:{},maxImg:2400,
s:{frame:'phone',bg:'ocean',bgc:'#4f7dff',size:78,radius:4,shadow:60,tilt:0,title:'This one setting saves me hours',sub:'Swipe to see how ↓',tpos:'top',tc:'#ffffff',url:'umacut.online',hl:true,hlc:'#ffd23f',arrow:true,blur:false,dark:true},
ui(){const s=this.s;return sec('Screenshot',FB('shot','Add your screenshot')+PL('frame','Frame',{phone:'Phone',browser:'Browser',window:'Desktop window',none:'No frame'},s.frame)+TX('url','Web address (browser frame)',s.url)+TG('dark','Dark frame',s.dark))
 +sec('Words',TX('title','Title',s.title,2)+TX('sub','Small line',s.sub)+PL('tpos','Place',{top:'Above',bottom:'Below'},s.tpos)+C('tc','Text colour',s.tc))
 +sec('Point things out',TG('hl','Highlight box',s.hl)+C('hlc','Highlight colour',s.hlc)+TG('arrow','Arrow',s.arrow)+TG('blur','Privacy blur box',s.blur)+hint('Tap the highlight, arrow or blur box on the picture, then drag, pinch or resize it to cover the right spot.'))
 +sec('Background',PL('bg','Style',{ocean:'Ocean',sunset:'Sunset',mint:'Mint',midnight:'Midnight',peach:'Peach',paper:'Paper',mono:'Grey',colour:'My colour'},s.bg)+C('bgc','My colour',s.bgc)+R('size','Screenshot size',40,100,s.size)+R('radius','Round corners',0,10,s.radius,.5)+R('shadow','Shadow',0,100,s.shadow)+R('tilt','Tilt',-15,15,s.tilt))},
draw(){const s=this.s,u=W/1080,m=this.v.shot||this.im.shot,mw=m?(m.videoWidth||m.width):9,mh=m?(m.videoHeight||m.height):19.5;
 if(s.bg==='colour'){g.fillStyle=s.bgc;g.fillRect(0,0,W,H)}else{const c=SHOT_BG[s.bg]||SHOT_BG.ocean,gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  const gl=g.createRadialGradient(W*.2,H*.1,0,W*.2,H*.1,W*.9);gl.addColorStop(0,'rgba(255,255,255,.22)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
 const hasT=!!(s.title.trim()||s.sub.trim()),tf=fitText(s.title||' ',W-u*140,H*.16,u*78,'Bricolage',true,1.12),tH=hasT?(s.title.trim()?tf.L.length*tf.lh:0)+(s.sub.trim()?u*70:0)+u*60:0;
 const top=s.tpos==='top'?tH+u*40:u*60,bot=s.tpos==='bottom'?tH+u*40:u*60,aw=W*s.size/100,ah=(H-top-bot)*Math.min(1,s.size/80+.05);
 const fr=s.frame,dk=s.dark,body=dk?'#121316':'#f4f5f7',bar=dk?'#1f2126':'#e9eaee',tx=dk?'#c9ccd3':'#4b5060';
 let chrome=0,bez=0,ar=mw/mh;if(fr==='phone'){ar=9/19.5;bez=u*20}else if(fr==='browser'||fr==='window')chrome=u*(fr==='browser'?96:64);
 let fw=aw,sh=(fw-bez*2)/ar,fh=sh+chrome+bez*2;if(fh>ah){fh=ah;sh=fh-chrome-bez*2;fw=sh*ar+bez*2}
 const fx=(W-fw)/2,fy=top+(H-top-bot-fh)/2,rad=fr==='phone'?fw*.13:u*s.radius*6,sx=fx+bez,sy=fy+bez+chrome,sw=fw-bez*2;
 blk('shot','Screenshot',fx,fy,fw,fh,()=>{g.save();g.translate(fx+fw/2,fy+fh/2);g.rotate(s.tilt*Math.PI/180);g.translate(-fx-fw/2,-fy-fh/2);
  if(s.shadow){g.save();g.shadowColor='rgba(0,0,0,'+(s.shadow/100*.5)+')';g.shadowBlur=u*s.shadow*.9;g.shadowOffsetY=u*s.shadow*.35;g.fillStyle=fr==='none'?'#fff':body;rr(fx,fy,fw,fh,rad);g.fill();g.restore()}
  if(fr!=='none'){g.fillStyle=body;rr(fx,fy,fw,fh,rad);g.fill()}
  if(chrome){g.save();rr(fx,fy,fw,fh,rad);g.clip();g.fillStyle=bar;g.fillRect(fx,fy,fw,chrome);g.restore();
   ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(fx+u*40+i*u*34,fy+chrome/2,u*11,0,7);g.fill()});
   if(fr==='browser'){const px=fx+u*150,pw=fw-u*190;g.fillStyle=dk?'#2b2e35':'#ffffff';rr(px,fy+chrome/2-u*27,pw,u*54,u*27);g.fill();g.fillStyle=tx;g.font=fnt(u*28,'Sans');g.textAlign='center';g.textBaseline='middle';g.fillText('🔒 '+s.url,px+pw/2,fy+chrome/2+u*1)}
   else{g.fillStyle=tx;g.font=fnt(u*26,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.url,fx+fw/2,fy+chrome/2)}}
  const ir=fr==='phone'?rad-bez*.8:(chrome?0:rad);g.save();if(chrome){g.beginPath();g.rect(sx,sy,sw,sh);rr(sx,sy,sw,sh,0)}else rr(sx,sy,sw,sh,Math.max(0,ir));g.clip();
  if(m){const f=pfit(mw,mh,sx,sy,sw,sh,fr==='phone'?.5:0);g.drawImage(m,f[0],f[1],f[2],f[3])}
  else{g.fillStyle=dk?'#24262c':'#ffffff';g.fillRect(sx,sy,sw,sh);if(!EXP){g.fillStyle=dk?'rgba(255,255,255,.45)':'rgba(0,0,0,.4)';g.font=fnt(u*38,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('Add your screenshot',sx+sw/2,sy+sh/2)}}
  g.restore();
  if(fr==='phone'){g.fillStyle='#000';rr(fx+fw/2-fw*.15,sy+u*22,fw*.3,u*52,u*26);g.fill();g.strokeStyle=dk?'#2a2c31':'#d4d6db';g.lineWidth=u*3;rr(fx+u*1.5,fy+u*1.5,fw-u*3,fh-u*3,rad);g.stroke()}
  g.restore()},{text:false});
 if(hasT){const ty=s.tpos==='top'?u*70:H-tH-u*10;blk('words','Title',u*70,ty,W-u*140,tH-u*40,()=>{g.fillStyle=s.tc;g.textAlign='center';g.textBaseline='top';g.save();g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=u*10;
  if(s.title.trim()){g.font=fnt(tf.fs,'Bricolage',true);tf.L.forEach((l,i)=>g.fillText(l,W/2,ty+i*tf.lh))}
  if(s.sub.trim()){g.globalAlpha=.85;g.font=fnt(u*40,'Sans');g.fillText(s.sub,W/2,ty+(s.title.trim()?tf.L.length*tf.lh:0)+u*16)}g.restore()})}
 const cx=W/2,cy=fy+fh*.42;
 if(s.blur){const bw=sw*.6,bh=u*90,bx=cx-bw/2,by=fy+fh*.62;blk('blur','Privacy blur',bx,by,bw,bh,()=>{
  const tw=Math.max(8,W/28|0),th=Math.max(8,H/28|0);if(!shotPix){shotPix=document.createElement('canvas')}shotPix.width=tw;shotPix.height=th;shotPix.getContext('2d').drawImage(cv,0,0,tw,th);
  g.save();rr(bx,by,bw,bh,u*18);g.clip();const M=g.getTransform();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(shotPix,0,0,W,H);g.imageSmoothingEnabled=true;g.setTransform(M);g.restore();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=u*3;rr(bx,by,bw,bh,u*18);g.stroke()},{text:false})}
 if(s.hl){const hw=sw*.7,hh=u*130,hx=cx-hw/2,hy=cy-hh/2;blk('hl','Highlight',hx,hy,hw,hh,()=>{g.save();g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=u*14;g.strokeStyle=s.hlc;g.lineWidth=u*9;rr(hx,hy,hw,hh,u*24);g.stroke();g.restore();
  g.fillStyle=s.hlc;g.globalAlpha=.12;rr(hx,hy,hw,hh,u*24);g.fill();g.globalAlpha=1},{text:false})}
 if(s.arrow){const ax=Math.min(W-u*260,cx+sw*.3),ay=cy+u*130,aw2=u*210,ah2=u*120;blk('arrow','Arrow',ax,ay,aw2,ah2,()=>{g.save();g.strokeStyle=s.hlc;g.fillStyle=s.hlc;g.lineWidth=u*13;g.lineCap='round';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=u*10;
  g.beginPath();g.moveTo(ax+aw2,ay+ah2);g.quadraticCurveTo(ax+aw2*.55,ay+ah2*.9,ax+u*30,ay+u*28);g.stroke();
  g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+u*78,ay+u*18);g.lineTo(ax+u*24,ay+u*72);g.closePath();g.fill();g.restore()},{text:false})}}};
