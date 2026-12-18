/* Umacut: Colour grades. 34 film-style colour grades, each with its own glow.
   Each grade is a small recipe (saturation, contrast, split tones, hue shifts, gradient maps...).
   The recipe is baked once into a 33x33x33 colour table (a "LUT"). The phone's graphics chip (WebGL)
   then recolours every frame with that table, which is fast. Without WebGL the same table runs on the
   processor at a smaller size. On top: glow (soft light bleeding from bright parts), grain, vignette
   and scan lines where a grade needs them. Umacut's own code. */
(function(){
const N=33,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hex=h=>{h=String(h).replace('#','');const n=parseInt(h,16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const lum=c=>.299*c[0]+.587*c[1]+.114*c[2];
function rgb2hsl([r,g,b]){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s,l]}
function hsl2rgb([h,s,l]){h=((h%360)+360)%360/360;if(!s)return [l,l,l];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return [f(h+1/3),f(h),f(h-1/3)]}
const hd=(a,b)=>{let d=((b-a)%360+540)%360-180;return d};
const softl=(a,b)=>b<.5?a-(1-2*b)*a*(1-a):a+(2*b-1)*((a<=.25?((16*a-12)*a+4)*a:Math.sqrt(a))-a);
function gmap(stops,x){for(let i=1;i<stops.length;i++){if(x<=stops[i][0]){const [p0,c0]=stops[i-1],[p1,c1]=stops[i],t=(x-p0)/Math.max(1e-6,p1-p0);return [mix(c0[0],c1[0],t),mix(c0[1],c1[1],t),mix(c0[2],c1[2],t)]}}return stops[stops.length-1][1].slice()}
const M=list=>list.map(([p,c])=>[p,hex(c)]);

/* recipe keys: bri, sat, con, lift, crush, gam, hue, wash:[col,amt], sh:[col,amt] (shadows), hi:[col,amt] (highlights),
   pull:{h,w,amt} (pull hues toward h), two:[h1,h2,amt] (push hues toward the nearer of two), keep:{h,w,boost,rest},
   map:[stops], mapAmt, inv, blow, ch:[[r..],[g..],[b..]] (channel mix), vib
   fx: glow 0..1, gt glow tint, grain, vig, scan, halo */
const G=[
 ['tealorange','Teal and orange',{sat:1.15,con:1.12,sh:['#00707a',.55],hi:['#ff9a4a',.45]},{glow:.35,gt:'#ffb070',vig:.25}],
 ['kodachrome','Kodachrome',{sat:1.3,con:1.16,hi:['#ffcf8a',.25],sh:['#1d3a5f',.2],ch:[[1.08,-.06,-.02],[-.03,1.03,0],[-.04,-.08,1.12]]},{glow:.25,gt:'#ffd9a0',grain:.18,vig:.2}],
 ['neonoir','Neo-noir',{sat:.55,con:1.35,crush:.06,sh:['#00a0b4',.5],hi:['#ff2fb0',.45],bri:.92},{glow:.6,gt:'#ff4fd0',vig:.45,grain:.1}],
 ['bleach','Bleach bypass',{sat:.45,con:1.38,bri:1.02},{glow:.2,gt:'#ffffff',grain:.15,vig:.3}],
 ['matrix','Matrix green',{sat:.8,con:1.18,ch:[[.82,.1,0],[0,1.08,.02],[0,.12,.72]],sh:['#0b3d1e',.5],hi:['#b8ff9a',.25]},{glow:.4,gt:'#7dff8a',vig:.3}],
 ['technicolor','Technicolor',{sat:1.55,con:1.15,hi:['#ffd08a',.2],sh:['#004f6b',.25],ch:[[1.12,-.08,-.04],[-.05,1.06,-.01],[-.05,-.05,1.1]]},{glow:.3,gt:'#ffe0b0',vig:.2}],
 ['daynight','Day for night',{bri:.58,sat:.45,con:1.15,crush:.04,wash:['#1d3f8a',.55],hi:['#9fc4ff',.3]},{glow:.45,gt:'#8fb8ff',vig:.5,grain:.12}],
 ['printfilm','Print film emulation',{sat:.92,con:1.1,lift:.03,sh:['#0f4f5a',.3],hi:['#ffc08a',.3],gam:.97},{glow:.3,gt:'#ff8a5a',halo:1,grain:.2,vig:.2}],
 ['fuji','Fuji greens',{sat:1,con:1.06,keep:{h:120,w:55,boost:1.3,shift:15},sh:['#3a1f4f',.2],hi:['#e8fff0',.15],lift:.02},{glow:.25,gt:'#d8ffe8',grain:.15}],
 ['seventies','1970s vintage',{sat:.78,con:.92,lift:.1,wash:['#e8a23a',.35],hi:['#fff0c8',.2]},{glow:.35,gt:'#ffcf7a',grain:.35,vig:.35}],
 ['split','Split toning',{sat:.95,con:1.08,sh:['#1f5f8b',.7],hi:['#ffb36b',.6]},{glow:.3,gt:'#ffc890',vig:.2}],
 ['crossproc','Cross-processed',{sat:1.25,con:1.2,ch:[[1.12,0,-.05],[0,1.08,-.04],[.12,0,.7]],lift:.04,hi:['#f6ff7a',.35],sh:['#004a7a',.35]},{glow:.35,gt:'#f0ff9a',vig:.3}],
 ['duotone','Duotone',{map:M([[0,'#1b1464'],[.55,'#d4307f'],[1,'#ffd6e8']]),mapAmt:1,con:1.1},{glow:.4,gt:'#ff7ab8'}],
 ['magenta','Magenta wash',{sat:1.1,con:1.08,wash:['#ff2fb0',.45],sh:['#3a0a5f',.3]},{glow:.55,gt:'#ff5fd0',vig:.25}],
 ['coolblue','Cool blue',{sat:.85,con:1.1,hue:-6,wash:['#2a6bd1',.35],sh:['#0a2a5f',.35]},{glow:.35,gt:'#9cc8ff',vig:.25}],
 ['amber','Warm amber',{sat:1.05,con:1.08,wash:['#ff9a1a',.42],sh:['#4a2208',.35]},{glow:.45,gt:'#ffb347',vig:.25}],
 ['hypersat','Hyper-saturated',{sat:2,con:1.14,vib:.4},{glow:.35,gt:'#ffffff'}],
 ['pastel','Pastel',{sat:.72,con:.82,lift:.16,wash:['#ffc2dc',.25],hi:['#fff4fa',.3]},{glow:.4,gt:'#ffe0f0'}],
 ['highkey','High-key airy',{bri:1.22,sat:.85,con:.86,lift:.1,blow:.15,hi:['#ffffff',.2]},{glow:.55,gt:'#ffffff'}],
 ['desat','Desaturated',{sat:.32,con:1.08,sh:['#2a3a4a',.2]},{glow:.15,gt:'#ffffff',grain:.12,vig:.25}],
 ['crushed','Crushed blacks',{sat:1.05,con:1.22,crush:.14},{glow:.3,gt:'#ffffff',vig:.3}],
 ['lifted','Lifted blacks',{sat:.88,con:.9,lift:.15,sh:['#1f3a5a',.35]},{glow:.25,gt:'#ffffff',grain:.12}],
 ['redwash','Red wash',{sat:.9,con:1.15,wash:['#e0141e',.55],sh:['#3a0004',.4]},{glow:.55,gt:'#ff3a2a',vig:.35}],
 ['yellow','Yellow tint',{sat:.95,con:1.1,wash:['#ffcf1a',.5],sh:['#5a3a00',.25]},{glow:.4,gt:'#ffd84a',vig:.25,grain:.12}],
 ['infrared','Infrared',{ch:[[.25,1.05,0],[.75,.2,0],[0,0,.95]],sat:1.2,con:1.12,hi:['#ffe8f4',.2]},{glow:.5,gt:'#ffb0d8'}],
 ['thermal','Thermal',{map:M([[0,'#000014'],[.2,'#2a0a6b'],[.4,'#8a1ea8'],[.6,'#e0301e'],[.8,'#ffa21a'],[1,'#ffffe0']]),mapAmt:1,con:1.1},{glow:.45,gt:'#ff8a2a'}],
 ['nightvision','Night vision',{map:M([[0,'#000a02'],[.45,'#1c8a2a'],[1,'#c8ffb0']]),mapAmt:1,bri:1.35,con:1.1},{glow:.6,gt:'#7dff7a',grain:.45,vig:.7,scan:1}],
 ['negative','Colour negative',{inv:1,ch:[[1,0,0],[0,.88,0],[0,0,.75]],con:1.05,sat:1.1},{glow:.3,gt:'#ffffff'}],
 ['sickly','Sickly green',{sat:.62,con:1.15,wash:['#9bd13a',.45],sh:['#1f2a08',.35]},{glow:.3,gt:'#c8ff6a',vig:.4,grain:.15}],
 ['earth','Earth tones',{sat:.8,con:1.06,pull:{h:35,w:90,amt:.55},wash:['#b0763a',.2]},{glow:.25,gt:'#ffcf9a',grain:.12,vig:.25}],
 ['blown','Blown-out highlights',{bri:1.32,con:1.05,blow:.45,sat:.95},{glow:.8,gt:'#ffffff'}],
 ['complement','Complementary palette',{sat:1.2,con:1.1,two:[50,265,.6]},{glow:.35,gt:'#ffe08a',vig:.2}],
 ['analogous','Analogous palette',{sat:1.1,con:1.08,pull:{h:25,w:110,amt:.6}},{glow:.35,gt:'#ffb070',vig:.2}],
 ['monochrome','Monochromatic palette',{map:M([[0,'#020b1a'],[.5,'#1f4f8f'],[1,'#d6ebff']]),mapAmt:1,con:1.08},{glow:.4,gt:'#9fc8ff',vig:.25}]
];
const R={};G.forEach(([k,n,r,fx])=>{R[k]={n,r,fx}});
function pix(c,r){
  if(r.inv)c=[1-c[0],1-c[1],1-c[2]];
  if(r.ch){const [a,b,d]=r.ch;c=[a[0]*c[0]+a[1]*c[1]+a[2]*c[2],b[0]*c[0]+b[1]*c[1]+b[2]*c[2],d[0]*c[0]+d[1]*c[1]+d[2]*c[2]]}
  if(r.bri)c=c.map(v=>v*r.bri);
  if(r.hue||r.pull||r.two||r.keep){let [h,s,l]=rgb2hsl(c.map(v=>clamp(v)));
    if(r.hue)h+=r.hue;
    if(r.pull){const d=hd(h,r.pull.h),w=Math.max(0,1-Math.abs(d)/r.pull.w);h=h+d*r.pull.amt*(.4+.6*w);if(Math.abs(d)>r.pull.w)s*=.75}
    if(r.two){const [a,b,amt]=r.two,da=hd(h,a),db=hd(h,b);h+=(Math.abs(da)<Math.abs(db)?da:db)*amt}
    if(r.keep){const d=hd(h,r.keep.h),w=Math.max(0,1-Math.abs(d)/r.keep.w);s*=1+(r.keep.boost-1)*w;h+=(r.keep.shift||0)*w}
    c=hsl2rgb([h,clamp(s),l])}
  if(r.sat!=null||r.vib){const l=lum(c),s=Math.max(...c)-Math.min(...c),k=(r.sat==null?1:r.sat)*(1+(r.vib||0)*(1-s));c=c.map(v=>l+(v-l)*k)}
  if(r.map){const l=clamp(lum(c)),m=gmap(r.map,l),a=r.mapAmt==null?1:r.mapAmt;c=c.map((v,i)=>mix(v,m[i],a))}
  const l0=clamp(lum(c));
  if(r.sh){const t=hex(r.sh[0]),w=(1-sm(.0,.55,l0))*r.sh[1];c=c.map((v,i)=>mix(v,softl(clamp(v),t[i]),w))}
  if(r.hi){const t=hex(r.hi[0]),w=sm(.45,1,l0)*r.hi[1];c=c.map((v,i)=>mix(v,softl(clamp(v),t[i]),w))}
  if(r.wash){const t=hex(r.wash[0]);c=c.map((v,i)=>mix(v,softl(clamp(v),t[i])*.6+v*t[i]*.4+t[i]*.08,r.wash[1]))}
  if(r.con){c=c.map(v=>{v=clamp(v);const s=v*v*(3-2*v);return mix(.5+(v-.5)*r.con,s,Math.max(0,r.con-1)*.8)})}
  if(r.crush)c=c.map(v=>(v-r.crush)/(1-r.crush));
  if(r.lift)c=c.map(v=>r.lift+clamp(v)*(1-r.lift));
  if(r.gam)c=c.map(v=>Math.pow(clamp(v),r.gam));
  if(r.blow){const l=clamp(lum(c)),k=sm(.5,.95,l)*r.blow;c=c.map(v=>v+(1-v)*k)}
  return c.map(v=>clamp(v))}
const luts={};
function lut(k){if(luts[k])return luts[k];const r=R[k].r,d=new Uint8Array(N*N*N*4);
  for(let b=0;b<N;b++)for(let g=0;g<N;g++)for(let rr=0;rr<N;rr++){const o=pix([rr/(N-1),g/(N-1),b/(N-1)],r),i=((g*N*N)+b*N+rr)*4;d[i]=o[0]*255+.5;d[i+1]=o[1]*255+.5;d[i+2]=o[2]*255+.5;d[i+3]=255}
  return luts[k]=d}

/* ---------- WebGL path ---------- */
let gcv=null,gl=null,P=null,tSrc=null,tLut=null,lutOn=null,dead=false;
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS='precision mediump float;varying vec2 v;uniform sampler2D s,u;uniform float k;'+
 'vec3 L(vec3 c){float b=c.b*32.;float b0=floor(b);float b1=min(b0+1.,32.);float f=b-b0;float x=c.r*32.+.5;float y=(c.g*32.+.5)/33.;'+
 'return mix(texture2D(u,vec2((b0*33.+x)/1089.,y)).rgb,texture2D(u,vec2((b1*33.+x)/1089.,y)).rgb,f);}'+
 'void main(){vec3 c=clamp(texture2D(s,v).rgb,0.,1.);gl_FragColor=vec4(mix(c,L(c),k),1.);}';
function glInit(){if(gl||dead)return !!gl;try{gcv=document.createElement('canvas');gl=gcv.getContext('webgl',{premultipliedAlpha:false,alpha:false,preserveDrawingBuffer:true})}catch(e){gl=null}
  if(!gl){dead=true;return false}
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null};
  const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs){dead=true;gl=null;return false}
  P=gl.createProgram();gl.attachShader(P,vs);gl.attachShader(P,fs);gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){dead=true;gl=null;return false}
  const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR));return t};
  tSrc=mk();tLut=mk();gcv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true});
  // self-test: a mid-grey square through the Thermal table must come out coloured, not grey
  try{const t=document.createElement('canvas');t.width=t.height=4;const x=t.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,4,4);const o=glRun(t,'thermal',1);
    const p=new Uint8Array(4);gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);if(!o||Math.abs(p[0]-p[2])<40){dead=true;gl=null;return false}}catch(e){dead=true;gl=null;return false}
  return true}
function glRun(src,k,amt){const w=src.width,h=src.height;if(gcv.width!==w||gcv.height!==h){gcv.width=w;gcv.height=h}gl.viewport(0,0,w,h);gl.useProgram(P);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tLut);if(lutOn!==k){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N*N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,lut(k));lutOn=k}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tSrc);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.uniform1i(gl.getUniformLocation(P,'s'),0);gl.uniform1i(gl.getUniformLocation(P,'u'),1);gl.uniform1f(gl.getUniformLocation(P,'k'),amt);
  const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return gcv}

/* ---------- processor path (no WebGL): same table, smaller picture ---------- */
const cc=document.createElement('canvas'),cx=cc.getContext('2d',{willReadFrequently:true});
function cpuRun(src,k,amt,max){const s=Math.min(1,(max||480)/Math.max(src.width,src.height)),w=Math.max(1,Math.round(src.width*s)),h=Math.max(1,Math.round(src.height*s));
  if(cc.width!==w||cc.height!==h){cc.width=w;cc.height=h}cx.drawImage(src,0,0,w,h);const im=cx.getImageData(0,0,w,h),d=im.data,T=lut(k),S=N-1;
  for(let i=0;i<d.length;i+=4){const r=d[i]/255*S,g=d[i+1]/255*S,b=d[i+2]/255*S,r0=r|0,g0=g|0,b0=b|0,r1=Math.min(S,r0+1),g1=Math.min(S,g0+1),b1=Math.min(S,b0+1),fr=r-r0,fg=g-g0,fb=b-b0;
    for(let ch=0;ch<3;ch++){const at=(R_,G_,B_)=>T[((G_*N*N)+B_*N+R_)*4+ch];
      const c00=at(r0,g0,b0)+(at(r1,g0,b0)-at(r0,g0,b0))*fr,c10=at(r0,g1,b0)+(at(r1,g1,b0)-at(r0,g1,b0))*fr,c01=at(r0,g0,b1)+(at(r1,g0,b1)-at(r0,g0,b1))*fr,c11=at(r0,g1,b1)+(at(r1,g1,b1)-at(r0,g1,b1))*fr;
      const v=(c00+(c10-c00)*fg)*(1-fb)+(c01+(c11-c01)*fg)*fb;d[i+ch]=d[i+ch]+(v-d[i+ch])*amt}}
  cx.putImageData(im,0,0);return cc}

/* ---------- glow, grain, vignette, scan lines ---------- */
const sA=document.createElement('canvas'),sAx=sA.getContext('2d',{willReadFrequently:true}),sB=document.createElement('canvas'),sBx=sB.getContext('2d');
let noise=null;function noiseC(){if(noise)return noise;noise=document.createElement('canvas');noise.width=noise.height=160;const x=noise.getContext('2d'),im=x.createImageData(160,160);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);return noise}
function glow(g,src,W,H,amt,tint){if(amt<=0)return;const w=Math.max(24,Math.round(W/12)),h=Math.max(24,Math.round(H/12));sA.width=w;sA.height=h;sAx.drawImage(src,0,0,w,h);
  const im=sAx.getImageData(0,0,w,h),d=im.data,t=hex(tint||'#ffffff');
  for(let i=0;i<d.length;i+=4){const l=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255,k=sm(.5,.95,l);d[i]=d[i]*k*(.5+.5*t[0]);d[i+1]=d[i+1]*k*(.5+.5*t[1]);d[i+2]=d[i+2]*k*(.5+.5*t[2])}
  sAx.putImageData(im,0,0);sB.width=Math.round(W/4);sB.height=Math.round(H/4);sBx.imageSmoothingEnabled=true;sBx.drawImage(sA,0,0,sB.width,sB.height);
  g.save();g.globalCompositeOperation='screen';g.imageSmoothingEnabled=true;g.globalAlpha=Math.min(1,amt);g.drawImage(sB,0,0,W,H);g.globalAlpha=Math.min(1,amt*.6);g.drawImage(sA,-W*.03,-H*.03,W*1.06,H*1.06);g.restore()}
function extras(g,W,H,fx,t,amt){
  if(fx.grain){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=fx.grain*amt*.6;const n=noiseC(),o=(Math.floor(t*24)*37)%160;g.fillStyle=g.createPattern(n,'repeat');g.translate(-o,-(o*1.7%160));g.fillRect(o,o*1.7%160,W,H);g.restore()}
  if(fx.scan){g.save();g.globalAlpha=.16*amt;g.fillStyle='#000';const st=Math.max(2,Math.round(H/260));for(let y=0;y<H;y+=st*2)g.fillRect(0,y,W,st);g.restore()}
  if(fx.vig){const r=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.55);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${fx.vig*amt})`);g.save();g.fillStyle=r;g.fillRect(0,0,W,H);g.restore()}}

/* the picture on canvas cv gets the grade k at strength amt (0..1) and glow gl (0..1, null = the grade's own) */
function apply(g,cv,k,amt,gw,t){const G0=R[k];if(!G0)return false;amt=amt==null?1:amt;const W=cv.width,H=cv.height;let out=null;
  if(glInit()){try{out=glRun(cv,k,amt)}catch(e){out=null}}
  if(!out)out=cpuRun(cv,k,amt,480);
  g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(out,0,0,W,H);g.restore();
  const fx=G0.fx,gwv=gw==null?fx.glow:gw;if(gwv>0)glow(g,cv,W,H,gwv*amt*(fx.halo?1:1),fx.halo?'#ff6a3a':fx.gt);extras(g,W,H,fx,t||0,amt);return true}
function thumb(src,k){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);
  const o=cpuRun(src,k,1,200);x.drawImage(o,0,0,c.width,c.height);const fx=R[k].fx;if(fx.glow)glow(x,c,c.width,c.height,fx.glow,fx.halo?'#ff6a3a':fx.gt);extras(x,c.width,c.height,fx,0,1);return c}
window.UGrade={list:G.map(([k,n,,fx])=>[k,n,fx]),apply,thumb,glowOf:k=>R[k]?R[k].fx.glow:0,ok:()=>glInit()};
})();
