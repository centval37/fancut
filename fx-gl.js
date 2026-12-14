/* Umacut fx-gl.js: WebGL transitions and looks.
   The 14 transition shaders (from "const vertSrc" to the end of "const shaders")
   are copied from HyperFrames by HeyGen (github.com/heygen-com/hyperframes,
   packages/shader-transitions), Apache License 2.0. See licenses/HYPERFRAMES-LICENSE.txt.
   The looks shaders and the wrapper code are Umacut's own. */
(function(){
'use strict';
/** Vertex shader — flips Y for WebGL coordinate system */
const vertSrc =
  "attribute vec2 a_pos; varying vec2 v_uv; void main(){" +
  "v_uv=a_pos*0.5+0.5; v_uv.y=1.0-v_uv.y; gl_Position=vec4(a_pos,0,1);}";

/** Shared uniform header — every fragment shader starts with this */
const H =
  "precision mediump float;" +
  "varying vec2 v_uv;" +
  "uniform sampler2D u_from, u_to;" +
  "uniform float u_progress;" +
  "uniform vec2 u_resolution;" +
  "uniform vec3 u_accent;" +
  "uniform vec3 u_accent_dark;" +
  "uniform vec3 u_accent_bright;\n";

/** Quintic C2 noise + inter-octave rotation FBM */
const NQ =
  "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}" +
  "float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);" +
  "f=f*f*f*(f*(f*6.-15.)+10.);" +
  "return mix(mix(hash(i),hash(i+vec2(1,0)),f.x)," +
  "mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}" +
  "float fbm(vec2 p){float v=0.,a=.5;" +
  "mat2 R=mat2(.8,.6,-.6,.8);" +
  "for(int i=0;i<5;i++){v+=a*vnoise(p);p=R*p*2.02;a*=.5;}return v;}";



const shaders = {
  "domain-warp": {
    frag:
      H +
      NQ +
      "void main(){" +
      "vec2 q=vec2(fbm(v_uv*3.),fbm(v_uv*3.+vec2(5.2,1.3)));" +
      "vec2 r=vec2(fbm(v_uv*3.+q*4.+vec2(1.7,9.2)),fbm(v_uv*3.+q*4.+vec2(8.3,2.8)));" +
      "float n=fbm(v_uv*3.+r*2.);" +
      "vec2 warpDir=(q-.5)*.4;" +
      "vec4 A=texture2D(u_from,clamp(v_uv+warpDir*u_progress,0.,1.));" +
      "vec4 B=texture2D(u_to,clamp(v_uv-warpDir*(1.-u_progress),0.,1.));" +
      "float e=smoothstep(u_progress-.08,u_progress+.08,n);" +
      "float ed=abs(n-u_progress);" +
      "float em=smoothstep(.1,0.,ed)*(1.-step(1.,u_progress));" +
      "vec3 ec=mix(u_accent_dark,u_accent_bright,smoothstep(0.,.1,ed));" +
      "gl_FragColor=vec4(mix(B,A,e).rgb+ec*em*2.,1.);}",
  },

  "ridged-burn": {
    frag:
      H +
      NQ +
      "float ridged(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);" +
      "for(int i=0;i<5;i++){v+=a*abs(vnoise(p)*2.-1.);p=R*p*2.02;a*=.5;}return v;}" +
      "void main(){vec4 A=texture2D(u_from,v_uv),B=texture2D(u_to,v_uv);" +
      "float n=ridged(v_uv*4.);" +
      "float e=smoothstep(u_progress-.04,u_progress+.04,n);" +
      "float heat=smoothstep(.12,0.,abs(n-u_progress))*(1.-step(1.,u_progress));" +
      "vec3 burn=mix(u_accent_dark,u_accent,smoothstep(0.,.25,heat));" +
      "burn=mix(burn,u_accent_bright,smoothstep(.25,.5,heat));" +
      "burn=mix(burn,vec3(1),smoothstep(.5,1.,heat));" +
      "float sparks=step(.92,vnoise(v_uv*80.))*heat*3.;" +
      "gl_FragColor=vec4(mix(B,A,e).rgb+burn*heat*3.5+u_accent_bright*sparks,1.);}",
  },

  "whip-pan": {
    frag:
      H +
      "void main(){" +
      "float fromOff=u_progress*1.5;vec3 fromC=vec3(0.);" +
      "for(int i=0;i<10;i++){float f=float(i)/10.;" +
      "vec2 fuv=vec2(v_uv.x+fromOff+u_progress*.08*f,v_uv.y);" +
      "fromC+=texture2D(u_from,clamp(fuv,0.,1.)).rgb;}fromC/=10.;" +
      "float toOff=(1.-u_progress)*1.5;vec3 toC=vec3(0.);" +
      "for(int i=0;i<10;i++){float f=float(i)/10.;" +
      "vec2 tuv=vec2(v_uv.x-toOff-(1.-u_progress)*.08*f,v_uv.y);" +
      "toC+=texture2D(u_to,clamp(tuv,0.,1.)).rgb;}toC/=10.;" +
      "gl_FragColor=vec4(mix(fromC,toC,u_progress),1.);}",
  },

  "sdf-iris": {
    frag:
      H +
      "void main(){vec4 A=texture2D(u_from,v_uv),B=texture2D(u_to,v_uv);" +
      "vec2 uv=(v_uv-.5)*vec2(u_resolution.x/u_resolution.y,1.);" +
      "float d=length(uv);float radius=u_progress*1.2;float fw=.003;" +
      "float edge=smoothstep(radius+fw,radius-fw,d);" +
      "float ring1=exp(-abs(d-radius)*25.);" +
      "float ring2=exp(-abs(d-radius+.04)*20.)*.5;" +
      "float ring3=exp(-abs(d-radius+.08)*15.)*.25;" +
      "float glow=(ring1+ring2+ring3)*u_progress*(1.-u_progress)*4.;" +
      "gl_FragColor=vec4(mix(A,B,edge).rgb+u_accent_bright*glow*.6,1.);}",
  },

  "ripple-waves": {
    frag:
      H +
      "void main(){vec2 uv=v_uv-.5;float dist=length(uv);vec2 dir=normalize(uv+.001);" +
      "float fromAmp=u_progress*.04;" +
      "float fw1=exp(sin(dist*25.-u_progress*12.)-1.);" +
      "float fw2=exp(sin(dist*50.-u_progress*18.)-1.)*.5;" +
      "vec2 fromUv=clamp(v_uv+dir*(fw1+fw2)*fromAmp,0.,1.);" +
      "float toAmp=(1.-u_progress)*.04;" +
      "float tw1=exp(sin(dist*25.+u_progress*12.)-1.);" +
      "float tw2=exp(sin(dist*50.+u_progress*18.)-1.)*.5;" +
      "vec2 toUv=clamp(v_uv-dir*(tw1+tw2)*toAmp,0.,1.);" +
      "vec4 A=texture2D(u_from,fromUv);vec4 B=texture2D(u_to,toUv);" +
      "float peak=fw1*u_progress;vec3 tint=u_accent_bright*peak*.1;" +
      "gl_FragColor=vec4(mix(A.rgb+tint,B.rgb,u_progress),1.);}",
  },

  "gravitational-lens": {
    // Begin with the untouched source; full horizon darkening starts at progress 0.3.
    frag:
      H +
      "void main(){vec4 B=texture2D(u_to,v_uv);" +
      "vec2 uv=v_uv-.5;float dist=length(uv);float pull=u_progress*2.;" +
      "float warpStr=pull*.3/(dist+.1);" +
      "vec2 warped=clamp(v_uv-uv*warpStr,0.,1.);" +
      "vec4 A=texture2D(u_from,warped);" +
      "float horizon=smoothstep(0.,.3,dist/(1.-u_progress*.85+.001));" +
      "float shift=pull*.02/(dist+.2);" +
      "float r=texture2D(u_from,clamp(v_uv-uv*(warpStr+shift),0.,1.)).r;" +
      "float b=texture2D(u_from,clamp(v_uv-uv*(warpStr-shift),0.,1.)).b;" +
      "float horizonStrength=smoothstep(0.,.3,u_progress);" +
      "vec3 lensed=vec3(r,A.g,b)*mix(1.,horizon,horizonStrength);" +
      "gl_FragColor=vec4(mix(lensed,B.rgb,smoothstep(.3,.9,u_progress)),1.);}",
  },

  "cinematic-zoom": {
    frag:
      H +
      "void main(){vec2 d=v_uv-vec2(.5);" +
      "float fromS=u_progress*.08;float toS=(1.-u_progress)*.06;" +
      "float fr=0.,fg=0.,fb=0.;" +
      "for(int i=0;i<12;i++){float f=float(i)/12.;" +
      "fr+=texture2D(u_from,v_uv-d*(fromS*1.06)*f).r;" +
      "fg+=texture2D(u_from,v_uv-d*fromS*f).g;" +
      "fb+=texture2D(u_from,v_uv-d*(fromS*.94)*f).b;}" +
      "vec3 fromBl=vec3(fr,fg,fb)/12.;" +
      "float tr=0.,tg=0.,tb=0.;" +
      "for(int i=0;i<12;i++){float f=float(i)/12.;" +
      "tr+=texture2D(u_to,v_uv+d*(toS*1.06)*f).r;" +
      "tg+=texture2D(u_to,v_uv+d*toS*f).g;" +
      "tb+=texture2D(u_to,v_uv+d*(toS*.94)*f).b;}" +
      "vec3 toBl=vec3(tr,tg,tb)/12.;" +
      "gl_FragColor=vec4(mix(fromBl,toBl,u_progress),1.);}",
  },

  "chromatic-split": {
    frag:
      H +
      "void main(){vec2 c=v_uv-.5;" +
      "float fromShift=u_progress*.06;" +
      "float fr=texture2D(u_from,clamp(v_uv+c*fromShift,0.,1.)).r;" +
      "float fg=texture2D(u_from,v_uv).g;" +
      "float fb=texture2D(u_from,clamp(v_uv-c*fromShift,0.,1.)).b;" +
      "vec3 fromSplit=vec3(fr,fg,fb);" +
      "float toShift=(1.-u_progress)*.06;" +
      "float tr=texture2D(u_to,clamp(v_uv-c*toShift,0.,1.)).r;" +
      "float tg=texture2D(u_to,v_uv).g;" +
      "float tb=texture2D(u_to,clamp(v_uv+c*toShift,0.,1.)).b;" +
      "vec3 toSplit=vec3(tr,tg,tb);" +
      "gl_FragColor=vec4(mix(fromSplit,toSplit,u_progress),1.);}",
  },

  glitch: {
    frag:
      H +
      "float rand(vec2 co){return fract(sin(dot(co,vec2(12.9898,78.233)))*43758.5453);}" +
      "void main(){float inten=u_progress*(1.-u_progress)*4.;" +
      "float lineY=floor(v_uv.y*60.)/60.;" +
      "float lineDisp=(rand(vec2(lineY,floor(u_progress*17.)))-.5)*.18*inten;" +
      "vec2 block=floor(v_uv*vec2(12.,8.));" +
      "float br=rand(block+vec2(floor(u_progress*11.)));" +
      "float ba=step(.83,br)*inten;" +
      "vec2 bd=(vec2(rand(block*2.1),rand(block*3.7))-.5)*.35*ba;" +
      "vec2 uv=clamp(v_uv+vec2(lineDisp,0.)+bd,0.,1.);" +
      "float shift=inten*.035;" +
      "float r=texture2D(u_from,uv+vec2(shift,0.)).r;" +
      "float g=texture2D(u_from,uv).g;" +
      "float b=texture2D(u_from,uv-vec2(shift,0.)).b;" +
      "vec3 col=vec3(r,g,b);" +
      "col-=step(.5,fract(v_uv.y*u_resolution.y*.5))*.05*inten;" +
      "col*=1.+(rand(vec2(floor(u_progress*23.)))-.5)*.3*inten;" +
      "float levels=mix(256.,8.,inten*.5);" +
      "col=floor(col*levels)/levels;" +
      "gl_FragColor=mix(vec4(col,1.),texture2D(u_to,v_uv),u_progress);}",
  },

  "swirl-vortex": {
    frag:
      H +
      NQ +
      "void main(){vec2 uv=v_uv-.5;float dist=length(uv);" +
      "float warp=fbm(v_uv*4.)*.5;" +
      "float fromAng=u_progress*(1.-dist)*10.+warp*u_progress*3.;" +
      "float fs=sin(fromAng),fc=cos(fromAng);" +
      "vec2 fromUv=clamp(vec2(uv.x*fc-uv.y*fs,uv.x*fs+uv.y*fc)+.5,0.,1.);" +
      "float toAng=-(1.-u_progress)*(1.-dist)*10.-warp*(1.-u_progress)*3.;" +
      "float ts=sin(toAng),tc=cos(toAng);" +
      "vec2 toUv=clamp(vec2(uv.x*tc-uv.y*ts,uv.x*ts+uv.y*tc)+.5,0.,1.);" +
      "vec4 A=texture2D(u_from,fromUv);vec4 B=texture2D(u_to,toUv);" +
      "gl_FragColor=mix(A,B,u_progress);}",
  },

  "thermal-distortion": {
    frag:
      H +
      NQ +
      "void main(){float heat=u_progress*1.5;" +
      "float yFade=smoothstep(1.,0.,v_uv.y);" +
      "float shimmer=sin(v_uv.y*40.+fbm(v_uv*6.)*8.)*fbm(v_uv*3.+vec2(0.,u_progress*2.));" +
      "float dispX=shimmer*heat*.03*yFade;" +
      "vec2 fromUv=clamp(v_uv+vec2(dispX,0.),0.,1.);" +
      "vec4 A=texture2D(u_from,fromUv);" +
      "float invShimmer=sin(v_uv.y*40.+fbm(v_uv*6.+3.)*8.)*fbm(v_uv*3.+vec2(3.,u_progress*2.));" +
      "float dispX2=invShimmer*(1.-u_progress)*.03*yFade;" +
      "vec2 toUv=clamp(v_uv+vec2(dispX2,0.),0.,1.);" +
      "vec4 B=texture2D(u_to,toUv);" +
      "float haze=heat*yFade*.15*(1.-u_progress);" +
      "gl_FragColor=vec4(mix(A.rgb,B.rgb,u_progress)+u_accent_bright*haze,1.);}",
  },

  "flash-through-white": {
    frag:
      H +
      "void main(){vec4 A=texture2D(u_from,v_uv),B=texture2D(u_to,v_uv);" +
      "float toWhite=smoothstep(0.,.45,u_progress);" +
      "vec3 fromC=mix(A.rgb,vec3(1.),toWhite);" +
      "float fromWhite=1.-smoothstep(.5,1.,u_progress);" +
      "vec3 toC=mix(B.rgb,vec3(1.),fromWhite);" +
      "gl_FragColor=vec4(mix(fromC,toC,smoothstep(.35,.65,u_progress)),1.);}",
  },

  "cross-warp-morph": {
    frag:
      H +
      NQ +
      "void main(){vec2 disp=vec2(fbm(v_uv*3.),fbm(v_uv*3.+vec2(7.3,3.7)))-.5;" +
      "vec2 fromUv=clamp(v_uv+disp*u_progress*.5,0.,1.);" +
      "vec2 toUv=clamp(v_uv-disp*(1.-u_progress)*.5,0.,1.);" +
      "vec4 A=texture2D(u_from,fromUv);vec4 B=texture2D(u_to,toUv);" +
      "float n=fbm(v_uv*4.+vec2(3.1,1.7));" +
      "float blend=smoothstep(.4,.6,n+u_progress*1.2-.6);" +
      "gl_FragColor=mix(A,B,blend);}",
  },

  "light-leak": {
    frag:
      H +
      "vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}" +
      "void main(){vec4 A=texture2D(u_from,v_uv),B=texture2D(u_to,v_uv);" +
      "vec2 lp=vec2(1.3,-.2);float dist=length(v_uv-lp);" +
      "float leak=clamp(exp(-dist*1.8)*u_progress*4.,0.,1.);" +
      "vec3 warmColor=mix(u_accent,u_accent_bright,dist*.7);" +
      "float flare=exp(-abs(v_uv.y-(-.2+v_uv.x*.3))*15.)*leak*.3;" +
      "vec3 overexposed=A.rgb+warmColor*leak*3.+u_accent_bright*flare;" +
      "overexposed=aces(overexposed);" +
      "gl_FragColor=vec4(mix(overexposed,B.rgb,smoothstep(.15,.85,u_progress)),1.);}",
  },
};


/* ---------- Umacut looks (own code) ---------- */
const LH="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v_uv;uniform sampler2D u_tex;uniform float u_amt;uniform float u_time;uniform vec2 u_res;"+
 "float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}"+
 "float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"+
 "vec3 blur(vec2 uv,float r){vec3 s=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 o=vec2(cos(a),sin(a))*r/u_res;s+=texture2D(u_tex,uv+o).rgb+texture2D(u_tex,uv+o*.5).rgb;}return s/24.;}\n";
const LB=(body)=>LH+"void main(){vec2 uv=v_uv;vec3 c0=texture2D(u_tex,uv).rgb;float l=luma(c0);vec3 c=c0;"+body+"gl_FragColor=vec4(clamp(mix(c0,c,u_amt),0.,1.),1.);}";
const looks={
 tealorange:LB("vec3 g=mix(vec3(0.,.42,.52),vec3(1.,.6,.28),smoothstep(.12,.88,l));c=mix(c0,g*l*1.55+(c0-vec3(l))*.55,.6);c=(c-.5)*1.12+.5;"),
 bleach:LB("vec3 o=mix(2.*c0*l,1.-2.*(1.-c0)*(1.-l),step(.5,l));c=mix(o,vec3(l),.4);c=(c-.5)*1.15+.5;"),
 glow:LB("vec3 b=blur(uv,u_res.y*.014);c=c0+max(b-.42,0.)*1.6;c=1.-(1.-c)*(1.-b*.12);"),
 vhs:LB("float w=sin(uv.y*38.+u_time*5.)*.0016+(hsh(vec2(floor(uv.y*140.),floor(u_time*18.)))-.5)*.005;"+
   "c=vec3(texture2D(u_tex,uv+vec2(w+.005,0.)).r,texture2D(u_tex,uv+vec2(w,0.)).g,texture2D(u_tex,uv+vec2(w-.005,0.)).b);"+
   "c=mix(vec3(luma(c)),c,.75)*vec3(1.04,1.,.94);c*=.9+.1*sin(uv.y*u_res.y*1.6);c+=(hsh(uv*u_res+u_time)-.5)*.07;"),
 grain:LB("float n=hsh(floor(uv*u_res*.75)+fract(u_time*7.31)*91.)-.5;c=c0*vec3(1.03,1.,.95)+n*.22*(1.-abs(l-.5)*1.2);"),
 chroma:LB("vec2 d=(uv-.5)*.016;c=vec3(texture2D(u_tex,uv+d).r,c0.g,texture2D(u_tex,uv-d).b);"),
 vibrance:LB("float s=max(c0.r,max(c0.g,c0.b))-min(c0.r,min(c0.g,c0.b));c=mix(vec3(l),c0,1.+(1.-s)*1.1);c=(c-.5)*1.06+.5;"),
 matte:LB("c=c0*.8+.1;c=mix(vec3(luma(c)),c,.78)+vec3(0.,.01,.035);"),
 noir:LB("float k=smoothstep(.06,.94,l);vec2 q=uv-.5;c=vec3(k*(1.-dot(q,q)*1.5));"),
 dream:LB("vec3 b=blur(uv,u_res.y*.02);c=mix(c0,b,.45)+vec3(.06,.03,.06);c=1.-(1.-c)*(1.-b*.3);"),
 cyber:LB("vec3 g=mix(vec3(.12,0.,.3),vec3(0.,.92,1.),l);g=mix(g,vec3(1.,.2,.75),smoothstep(.62,1.,l)*.65);c=mix(c0,g,.7);"),
 crisp:LB("vec2 p=1./u_res;vec3 a=(texture2D(u_tex,uv+vec2(p.x,0.)).rgb+texture2D(u_tex,uv-vec2(p.x,0.)).rgb+texture2D(u_tex,uv+vec2(0.,p.y)).rgb+texture2D(u_tex,uv-vec2(0.,p.y)).rgb)*.25;c=c0+(c0-a)*1.4;")
};

/* ---------- wrapper (own code) ---------- */
const TRANS=[['domain-warp','Ink warp'],['ridged-burn','Burn'],['whip-pan','Whip pan'],['sdf-iris','Iris'],['ripple-waves','Ripple'],['gravitational-lens','Black hole'],['cinematic-zoom','Movie zoom'],['chromatic-split','Colour split'],['glitch','Glitch'],['swirl-vortex','Swirl'],['thermal-distortion','Heat wave'],['flash-through-white','White flash'],['cross-warp-morph','Morph'],['light-leak','Light leak']];
const LOOKS=[['tealorange','Teal & orange'],['bleach','Bleach'],['glow','Soft glow'],['vhs','Retro VHS'],['grain','Film grain'],['chroma','Colour split'],['vibrance','Vibrant'],['matte','Faded matte'],['noir','Noir'],['dream','Dream haze'],['cyber','Cyber'],['crisp','Crisp']];
let cv=null,gl=null,quad=null,dead=false,texA=null,texB=null;const progs={};
function init(){
  if(gl||dead)return !!gl;
  try{cv=document.createElement('canvas');gl=cv.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false,alpha:false})||null}catch(e){gl=null}
  if(!gl){dead=true;return false}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true});
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
  texA=mk();texB=mk();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);return true}
function prog(key,frag){
  if(progs[key]!==undefined)return progs[key];
  const sh=(src,type)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('[fx-gl]',key,gl.getShaderInfoLog(s));return null}return s};
  const v=sh(vertSrc,gl.VERTEX_SHADER),f=sh(frag,gl.FRAGMENT_SHADER);let p=null;
  if(v&&f){p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('[fx-gl]',key,gl.getProgramInfoLog(p));p=null}}
  progs[key]=p;return p}
function size(w,h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h)}
function up(tex,unit,src){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)}
function drawQuad(p){const a=gl.getAttribLocation(p,'a_pos');gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function hex3(h){h=(h||'').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h||'ff9933',16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
/* from/to: canvases of the same size. p: 0..1. accent: optional '#rrggbb'. Returns a canvas, or null (no WebGL). */
function transition(name,from,to,p,accent){
  if(!shaders[name]||!init())return null;const P=prog('t:'+name,shaders[name].frag);if(!P)return null;
  try{size(to.width,to.height);gl.useProgram(P);up(texA,0,from);up(texB,1,to);
    const u=n=>gl.getUniformLocation(P,n),a=hex3(accent||'#ff9933');
    gl.uniform1i(u('u_from'),0);gl.uniform1i(u('u_to'),1);gl.uniform1f(u('u_progress'),Math.max(0,Math.min(1,p)));gl.uniform2f(u('u_resolution'),cv.width,cv.height);
    gl.uniform3f(u('u_accent'),a[0],a[1],a[2]);gl.uniform3f(u('u_accent_dark'),a[0]*.4,a[1]*.25,a[2]*.1);gl.uniform3f(u('u_accent_bright'),Math.min(1,a[0]*.3+.7),Math.min(1,a[1]*.3+.7),Math.min(1,a[2]*.3+.6));
    drawQuad(P);return cv}catch(e){console.warn('[fx-gl]',e);return null}}
/* src: canvas or image. amt: 0..1. t: seconds (for grain and tape wobble). */
function look(name,src,amt,t){
  if(!looks[name]||!init())return null;const P=prog('l:'+name,looks[name]);if(!P)return null;
  try{const w=src.width||src.videoWidth,h=src.height||src.videoHeight;size(w,h);gl.useProgram(P);up(texA,0,src);
    const u=n=>gl.getUniformLocation(P,n);gl.uniform1i(u('u_tex'),0);gl.uniform1f(u('u_amt'),amt==null?1:amt);gl.uniform1f(u('u_time'),t||0);gl.uniform2f(u('u_res'),w,h);
    drawQuad(P);return cv}catch(e){console.warn('[fx-gl]',e);return null}}
window.UGL={TRANS,LOOKS,isT:n=>!!shaders[n],isL:n=>!!looks[n],ok:()=>init(),transition,look};
})();
