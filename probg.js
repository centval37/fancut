/* Umacut editor: Pro backgrounds. Moving backgrounds behind your clips, built from design styles
   (aurora, glass, cyberpunk grid, clay, Y2K chrome, pop art, Swiss, pixel, surreal and more), some in 3D.
   Every one takes your own three colours, speed and amount. They show where a clip doesn't cover the frame:
   Fit, a removed background, a smaller clip, or a frame with no clip. Drawn with plain canvas, Umacut's own code. */
(function(){
const TAU=Math.PI*2,rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const S=[
  ['aurora','Aurora',['#0b1026','#2bd9a0','#7a5cff']],['glass','Glass',['#e9e4ff','#ff8ad8','#6ad5ff']],['cyber','Cyberpunk grid (3D)',['#0a0418','#ff2bd6','#2bf3ff']],
  ['sunset','Retro sunset',['#1a0b2e','#ff7a3d','#ff3d8b']],['chrome','Y2K chrome',['#c9d6ff','#ffffff','#8fa2ff']],['clay','Clay (3D)',['#f3e6dc','#ff8f6b','#7cc6a4']],
  ['pixel','Pixel art',['#14112a','#ffd23f','#6ad5ff']],['pop','Pop art',['#ffd23f','#e0301e','#111111']],['swiss','Swiss',['#f1efe9','#e0301e','#111111']],
  ['minimal','Minimal',['#f4f2ee','#e7e2da','#cfc8bd']],['max','Maximalism',['#ff5d8f','#ffd23f','#3d5cf5']],['graffiti','Graffiti',['#1b1b1f','#ff3df0','#2bd96b']],
  ['ornate','Victorian',['#2a1621','#c8a25a','#5a2a3a']],['boho','Bohemian',['#f3e1c7','#c8664e','#8a9a5b']],['surreal','Surreal (3D)',['#9fd3ff','#ffffff','#ff7aa8']],
  ['tunnel','Futuristic tunnel (3D)',['#05060f','#4f7dff','#ff3df0']],['cubes','Floating cubes (3D)',['#14121a','#ffd23f','#4f7dff']],['editorial','Editorial paper',['#f3efe6','#1d1b19','#d9674e']],['paper','Paper shapes',['#f6f4ef','#2f6bff','#111111']]];
const hexA=(h,a)=>{const n=parseInt(String(h).slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const shade=(h,f)=>{const n=parseInt(String(h).slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;if(f>=0){r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}else{r*=1+f;g*=1+f;b*=1+f}return `rgb(${r|0},${g|0},${b|0})`};
function paint(g,W,H,t,B){const [c1,c2,c3]=B.c,sp=(B.sp==null?1:B.sp),am=(B.am==null?1:B.am),T=t*sp,U=Math.min(W,H)/1080;
  g.save();g.globalAlpha=1;g.filter='none';
  const fill=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)},blob=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,hexA(c,a));gr.addColorStop(1,hexA(c,0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)};
  const k=B.k;
  if(k==='aurora'){fill(c1);for(let i=0;i<4;i++){g.beginPath();const y0=H*(.25+i*.14);g.moveTo(0,H);for(let x=0;x<=W;x+=W/40)g.lineTo(x,y0+Math.sin(x/W*4+T*.6+i)*H*.06*am+Math.sin(x/W*9-T*.4+i*2)*H*.02);g.lineTo(W,H);g.closePath();
      const gr=g.createLinearGradient(0,y0-H*.1,0,y0+H*.4);gr.addColorStop(0,hexA(i%2?c3:c2,.55));gr.addColorStop(1,hexA(c1,0));g.fillStyle=gr;g.fill()}
    for(let i=0;i<60;i++){g.fillStyle=hexA('#ffffff',.3+.5*rnd(i)*Math.abs(Math.sin(T+i)));g.fillRect(rnd(i+1)*W,rnd(i+2)*H*.5,2*U,2*U)}}
  else if(k==='glass'){fill(c1);[[.25,.3,c2],[.75,.45,c3],[.4,.8,c2],[.8,.85,c3]].forEach(([x,y,c],i)=>blob(W*(x+.08*Math.sin(T*.5+i)),H*(y+.05*Math.cos(T*.4+i)),W*.55*am,c,.85));
    for(let i=0;i<3;i++){const x=W*(.12+i*.06),y=H*(.18+i*.22)+Math.sin(T*.6+i)*20*U,w=W*.76,h=H*.14;g.fillStyle='rgba(255,255,255,.18)';g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2*U;rr(g,x,y,w,h,40*U);g.fill();g.stroke()}}
  else if(k==='cyber'){fill(c1);const hz=H*.48;const gs=g.createLinearGradient(0,0,0,hz);gs.addColorStop(0,c1);gs.addColorStop(1,hexA(c2,.35));g.fillStyle=gs;g.fillRect(0,0,W,hz);
    g.save();g.beginPath();g.arc(W/2,hz,W*.26,Math.PI,TAU);g.clip();const sg=g.createLinearGradient(0,hz-W*.26,0,hz);sg.addColorStop(0,c3);sg.addColorStop(1,c2);g.fillStyle=sg;g.fillRect(0,hz-W*.3,W,W*.3);g.fillStyle=c1;for(let i=0;i<6;i++)g.fillRect(0,hz-i*W*.04-W*.02,W,W*.008*(6-i)*.6);g.restore();
    g.strokeStyle=c2;g.lineWidth=2.4*U;g.shadowColor=c2;g.shadowBlur=14*U;for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(W/2+i*W*.02,hz);g.lineTo(W/2+i*W*.22,H);g.stroke()}
    const off=(T*.5)%1;for(let j=0;j<14;j++){const z=(j+off)/14,y=hz+(H-hz)*z*z;g.globalAlpha=Math.min(1,z*2);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.globalAlpha=1;g.shadowBlur=0}
  else if(k==='sunset'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,c1);gr.addColorStop(.6,c3);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,H);
    const r=W*.34,cy=H*.55+Math.sin(T*.3)*8*U;g.save();g.beginPath();g.arc(W/2,cy,r,0,TAU);g.clip();const s2=g.createLinearGradient(0,cy-r,0,cy+r);s2.addColorStop(0,'#ffe08a');s2.addColorStop(1,c2);g.fillStyle=s2;g.fillRect(0,cy-r,W,r*2);
    g.fillStyle=c3;for(let i=0;i<7;i++){const y=cy+r*.1+i*r*.13+((T*20*U)%(r*.13));g.fillRect(0,y,W,r*.02*(1+i*.6))}g.restore();
    g.fillStyle=hexA(c1,.9);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/12)g.lineTo(x,H*.78-Math.abs(Math.sin(x/W*7))*H*.08*am);g.lineTo(W,H);g.fill()}
  else if(k==='chrome'){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,c1);gr.addColorStop(1,c3);g.fillStyle=gr;g.fillRect(0,0,W,H);
    for(let i=0;i<7;i++){const x=W*rnd(i+3),y=(H*rnd(i+9)+T*40*U*(1+rnd(i)))%(H*1.2)-H*.1,r=W*(.08+.12*rnd(i+5))*am,sg=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);sg.addColorStop(0,'#ffffff');sg.addColorStop(.35,c2);sg.addColorStop(.75,shade(c3,-.2));sg.addColorStop(1,shade(c3,.2));g.fillStyle=sg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}
  else if(k==='clay'){fill(c1);for(let i=0;i<6;i++){const x=W*(.15+.7*rnd(i+1))+Math.sin(T*.5+i)*20*U,y=H*(.12+.76*rnd(i+7))+Math.cos(T*.4+i)*20*U,r=W*(.09+.08*rnd(i+3))*am,c=i%2?c2:c3;
      g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=40*U;g.shadowOffsetY=24*U;const sg=g.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);sg.addColorStop(0,shade(c,.35));sg.addColorStop(1,shade(c,-.12));g.fillStyle=sg;g.beginPath();
      if(i%3===0)rr(g,x-r,y-r,r*2,r*2,r*.5);else g.ellipse(x,y,r,r*(.8+.2*Math.sin(T+i)),Math.sin(T*.3+i)*.3,0,TAU);g.fill()}g.shadowColor='transparent'}
  else if(k==='pixel'){fill(c1);const p=Math.round(18*U);g.imageSmoothingEnabled=false;for(let i=0;i<120;i++){const x=Math.floor(rnd(i)*W/p)*p,y=Math.floor(rnd(i+50)*H/p)*p;if(Math.sin(T*3+i)>.2){g.fillStyle=i%5?'#ffffff':c3;g.fillRect(x,y,p/2,p/2)}}
    for(let c=0;c<4;c++){const cx=((rnd(c)*W+T*30*U*(c+1))%(W+300*U))-150*U,cy=H*(.15+c*.2);g.fillStyle=c%2?c2:c3;[[0,1,4],[1,0,6],[1,1,7],[2,1,5]].forEach(([r,o,n])=>g.fillRect(cx+o*p,cy+r*p,n*p*am,p))}
    g.fillStyle=c2;for(let x=0;x<W;x+=p){const h=Math.round((2+Math.abs(Math.sin(x*.01))*4)*am)*p;g.fillRect(x,H-h,p,h)}}
  else if(k==='pop'){fill(c1);const cx=W/2,cy=H*.42;g.fillStyle=c2;for(let i=0;i<24;i++){const a=i/24*TAU+T*.15;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,H,a,a+TAU/48);g.closePath();g.fill()}
    g.fillStyle=hexA(c3,.25);const d=24*U;for(let y=0;y<H;y+=d)for(let x=(y/d%2)*d/2;x<W;x+=d){const r=d*.32*am*(.5+.5*Math.sin(x/W*6+y/H*4+T));g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()}}
  else if(k==='swiss'){fill(c1);g.strokeStyle=hexA(c3,.15);g.lineWidth=2*U;for(let x=0;x<W;x+=W/6){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=W/6){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.fillStyle=c2;g.beginPath();g.arc(W*.7+Math.sin(T*.4)*W*.05,H*.3,W*.28*am,0,TAU);g.fill();g.fillStyle=c3;g.save();g.translate(W*.25,H*.72);g.rotate(Math.sin(T*.3)*.2-.3);g.fillRect(-W*.3,-W*.05,W*.6*am,W*.1);g.restore()}
  else if(k==='minimal'){const gr=g.createLinearGradient(0,0,W*Math.cos(T*.1),H);gr.addColorStop(0,c1);gr.addColorStop(.6,c2);gr.addColorStop(1,c3);g.fillStyle=gr;g.fillRect(0,0,W,H);blob(W*(.5+.2*Math.sin(T*.3)),H*.4,W*.7*am,'#ffffff',.5)}
  else if(k==='max'){fill(c1);const cs=[c2,c3,'#ffffff',shade(c1,-.3)];for(let i=0;i<26;i++){const x=W*rnd(i),y=H*rnd(i+30),s=W*(.06+.12*rnd(i+60))*am;g.save();g.translate(x,y);g.rotate(T*.3*(rnd(i+5)-.5)+i);g.fillStyle=cs[i%4];
      const f=i%4;if(f===0){g.beginPath();g.arc(0,0,s,0,TAU);g.fill()}else if(f===1)g.fillRect(-s,-s*.3,s*2,s*.6);else if(f===2){g.beginPath();for(let j=0;j<10;j++){const a=j/10*TAU,r=j%2?s*.45:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}else{g.lineWidth=s*.25;g.strokeStyle=cs[i%4];g.beginPath();g.arc(0,0,s*.7,0,Math.PI);g.stroke()}g.restore()}}
  else if(k==='graffiti'){fill(c1);for(let i=0;i<9;i++){const c=i%2?c2:c3,x=W*rnd(i+3),y=H*rnd(i+11),r=W*(.1+.12*rnd(i))*am,show=Math.min(1,Math.max(0,(T*.6-i*.25)%6));blob(x,y,r*show,c,.85);
      for(let j=0;j<20;j++){const a=rnd(i*20+j)*TAU,dd=r*(1+rnd(j+i)*.8)*show;g.fillStyle=hexA(c,.8);g.beginPath();g.arc(x+Math.cos(a)*dd,y+Math.sin(a)*dd,(2+rnd(j)*6)*U,0,TAU);g.fill()}
      if(i%3===0){g.fillStyle=hexA(c,.7);g.fillRect(x-2*U,y,4*U,r*1.4*show)}}}
  else if(k==='ornate'){fill(c1);const s=W/4;g.strokeStyle=hexA(c2,.55);g.lineWidth=3*U;for(let y=-s;y<H+s;y+=s)for(let x=0;x<=W;x+=s){const ox=(Math.floor(y/s)%2)*s/2,cx=x+ox,cy=y+Math.sin(T*.2)*6*U;
      g.beginPath();g.moveTo(cx,cy-s*.42);g.bezierCurveTo(cx+s*.35,cy-s*.3,cx+s*.3,cy+s*.2,cx,cy+s*.42);g.bezierCurveTo(cx-s*.3,cy+s*.2,cx-s*.35,cy-s*.3,cx,cy-s*.42);g.stroke();g.fillStyle=hexA(c3,.6);g.beginPath();g.arc(cx,cy,s*.08,0,TAU);g.fill()}
    const vg=g.createRadialGradient(W/2,H/2,W*.3,W/2,H/2,H*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
  else if(k==='boho'){fill(c1);for(let i=0;i<7;i++){g.strokeStyle=i%2?c2:c3;g.lineWidth=W*.035*am;g.beginPath();g.arc(W*.5,H*1.02,W*(.15+i*.1)+Math.sin(T*.5+i)*6*U,Math.PI,TAU);g.stroke()}
    g.fillStyle=c2;g.beginPath();g.arc(W*.78,H*.2,W*.1,0,TAU);g.fill();for(let i=0;i<14;i++){const a=i/14*TAU+T*.1;g.strokeStyle=c2;g.lineWidth=4*U;g.beginPath();g.moveTo(W*.78+Math.cos(a)*W*.13,H*.2+Math.sin(a)*W*.13);g.lineTo(W*.78+Math.cos(a)*W*.17,H*.2+Math.sin(a)*W*.17);g.stroke()}}
  else if(k==='surreal'){const gr=g.createLinearGradient(0,0,0,H*.6);gr.addColorStop(0,c1);gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fillRect(0,0,W,H);
    const hz=H*.6;for(let r=0;r<16;r++){const z0=r/16,z1=(r+1)/16,y0=hz+(H-hz)*z0*z0,y1=hz+(H-hz)*z1*z1;for(let c=-12;c<12;c++){if((r+c+Math.floor(T))%2)continue;const xa=W/2+c*W*.05*(1+z0*8),xb=W/2+(c+1)*W*.05*(1+z0*8),xc=W/2+(c+1)*W*.05*(1+z1*8),xd=W/2+c*W*.05*(1+z1*8);g.fillStyle=hexA(c3,.5);g.beginPath();g.moveTo(xa,y0);g.lineTo(xb,y0);g.lineTo(xc,y1);g.lineTo(xd,y1);g.fill()}}
    for(let i=0;i<4;i++){const x=W*(.2+.2*i),y=H*(.3+.08*Math.sin(T*.8+i*1.7))*1,r=W*(.06+.03*i)*am;g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(x,hz+(H-hz)*.3,r,r*.25,0,0,TAU);g.fill();const sg=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,i%2?c3:shade(c1,-.2));g.fillStyle=sg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}
  else if(k==='tunnel'){fill(c1);const cx=W/2+Math.sin(T*.4)*W*.05,cy=H/2+Math.cos(T*.3)*H*.03;for(let i=24;i>0;i--){const z=((i-(T*2)%1))/24,r=Math.max(1,W*.05/Math.max(.04,1-z)*.2+W*.9*Math.pow(z,2.2)),c=i%2?c2:c3;g.strokeStyle=hexA(c,Math.min(1,.15+z));g.lineWidth=Math.max(1,6*U*z*am);g.shadowColor=c;g.shadowBlur=18*U*z;
      g.beginPath();for(let j=0;j<=6;j++){const a=j/6*TAU+T*.2+i*.05;j?g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.2):g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.2)}g.stroke()}g.shadowBlur=0}
  else if(k==='cubes'){fill(c1);for(let i=0;i<9;i++){const x=W*rnd(i+1),y=(H*rnd(i+5)-T*30*U*(1+rnd(i)))%(H*1.2);const yy=y<-H*.1?y+H*1.3:y,s=W*(.05+.06*rnd(i+9))*am,a=T*.5+i,dx=s*.866,dy=s*.5,c=i%2?c2:c3;
      g.save();g.translate(x,yy);g.rotate(Math.sin(a)*.3);const face=(p,f)=>{g.beginPath();p.forEach(([px,py],j)=>j?g.lineTo(px,py):g.moveTo(px,py));g.closePath();g.fillStyle=f;g.fill()};
      face([[0,-s],[dx,-s+dy],[0,-s+2*dy],[-dx,-s+dy]],shade(c,.3));face([[-dx,-s+dy],[0,-s+2*dy],[0,s],[-dx,s-dy]],c);face([[0,-s+2*dy],[dx,-s+dy],[dx,s-dy],[0,s]],shade(c,-.3));g.restore()}}
  else if(k==='editorial'){fill(c1);g.fillStyle=hexA(c2,.07);for(let i=0;i<400;i++)g.fillRect(rnd(i)*W,rnd(i+7)*H,1.5*U,1.5*U);g.strokeStyle=hexA(c2,.25);g.lineWidth=2*U;for(let y=H*.08;y<H;y+=H*.04){g.beginPath();g.moveTo(W*.06,y);g.lineTo(W*.94,y);g.stroke()}
    g.fillStyle=hexA(c3,.9);g.font=`400 ${W*.5*am}px "Instrument Serif","Playfair Display",Georgia,serif`;g.textAlign='right';g.textBaseline='alphabetic';g.fillText('№'+(1+Math.floor(T/3)%9),W*.95,H*.95)}
  else if(k==='paper'){fill(c1);g.fillStyle=c2;g.beginPath();g.arc(W*.5,H*.36,W*.42*am,0,TAU);g.fill();g.strokeStyle=c3;g.lineWidth=5*U;g.lineJoin='round';
    g.save();g.translate(W*.14,H*.12);g.rotate(T*.3);g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?W*.03:W*.075;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.stroke();g.restore();
    g.save();g.translate(W*.12,H*.4);g.rotate(Math.PI/4+Math.sin(T)*.2);g.fillStyle=c2;g.fillRect(-W*.035,-W*.035,W*.07,W*.07);g.strokeRect(-W*.035,-W*.035,W*.07,W*.07);g.restore();
    g.beginPath();g.arc(W*.9,H*.1,W*.03,0,TAU);g.stroke();g.beginPath();for(let x=0;x<=W*.2;x+=4*U)g.lineTo(W*.8+x,H*.2+Math.sin(x/(W*.03)+T*2)*W*.012);g.stroke();
    g.save();g.translate(W*.5,H*.58);g.rotate(-.18);g.fillStyle='#ffffff';g.fillRect(-W*.5,-W*.045,W*1.1,W*.09);g.fillStyle=c3;g.fillRect(-W*.5,-W*.025,W*1.1*((T*.2)%1),W*.05);g.restore()}
  else fill(c1);
  g.restore()}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const thumbs={};
function thumb(k){if(thumbs[k])return thumbs[k];const c=document.createElement('canvas');c.width=90;c.height=160;const s=S.find(x=>x[0]===k);paint(c.getContext('2d'),90,160,1.2,{k,c:s[2],sp:1,am:1});return thumbs[k]=c.toDataURL('image/jpeg',.75)}
window.UProBg={draw(g,W,H,t){if(E.bgfx)try{paint(g,W,H,t,E.bgfx)}catch(e){}}};
window.openProBg=function(){if(window.UPro&&UPro.locked&&UPro.locked()){UPro.paywall('bgpro');return}pause();const sh=$('sheet');
  const render=()=>{const B=E.bgfx;sh.innerHTML=`<div class="hd"><b>Pro backgrounds</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">
    <p class="hint">Moving backgrounds in design styles, some in 3D. They show where your clip doesn't cover the frame: use Fit, a smaller clip, or Remove background on the clip.</p>
    <div class="mpgrid">${S.map(([k,n])=>`<button type="button" class="mpc" data-k="${k}" aria-pressed="${!!B&&B.k===k}"><i style="background-image:url(${thumb(k)});background-size:cover"></i><span>${esc(n)}</span></button>`).join('')}</div>
    ${B?`<span class="lbl">Your colours</span><div class="row2" style="gap:12px">${B.c.map((c,i)=>`<label class="swc" style="background:${c}"><input type="color" data-ci="${i}" value="${c}" aria-label="Colour ${i+1}"></label>`).join('')}</div>
    <div class="ctl"><span>Speed <b id="pbSpV">${Math.round(B.sp*100)}%</b></span><input type="range" id="pbSp" min="0" max="300" value="${Math.round(B.sp*100)}"></div>
    <div class="ctl"><span>Amount <b id="pbAmV">${Math.round(B.am*100)}%</b></span><input type="range" id="pbAm" min="30" max="160" value="${Math.round(B.am*100)}"></div>
    <div class="row2" style="gap:8px;margin-top:8px"><button type="button" id="pbFit">Fit my clips</button><button type="button" id="pbOff">Plain background</button></div>`:''}</div>`;
    $('shDone').onclick=closeSheet;
    sh.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const s=S.find(x=>x[0]===b.dataset.k);pushHist();E.bgfx={k:s[0],c:s[2].slice(),sp:E.bgfx?E.bgfx.sp:1,am:E.bgfx?E.bgfx.am:1};
      if(mains().length&&mains().every(m=>(m.fit||'fill')==='fill'&&!m.bgrm))toast('Tap Fit my clips, or Remove background on a clip, to see it behind you.',4000);draw();scheduleSave();render();if(!E.playing)play()});
    sh.querySelectorAll('[data-ci]').forEach(inp=>{inp.oninput=()=>{E.bgfx=Object.assign({},E.bgfx,{c:E.bgfx.c.map((c,i)=>i===+inp.dataset.ci?inp.value:c)});inp.parentNode.style.background=inp.value;draw()};inp.onchange=scheduleSave});
    const rg=(id,k)=>{const el=$(id);if(!el)return;el.oninput=()=>{E.bgfx=Object.assign({},E.bgfx,{[k]:el.value/100});$(id+'V').textContent=el.value+'%';draw()};el.onchange=scheduleSave};rg('pbSp','sp');rg('pbAm','am');
    if($('pbFit'))$('pbFit').onclick=()=>{pushHist();mains().forEach(m=>m.fit='fit');afterChange();toast('Your clips now fit inside the frame')};
    if($('pbOff'))$('pbOff').onclick=()=>{pushHist();E.bgfx=null;afterChange();render();toast('Plain background')}};
  render();sh.className='sheet';showSheet()};
})();
