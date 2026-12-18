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
/* ---- Creator enhance: sharpen, clarity, glow, halation, face smooth, face light (Umacut's own code) ----
   Runs in 4 passes: shrink + blur (small textures) then one full-size pass, so the output keeps the full resolution. */
const HP="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
const vertNF="attribute vec2 a_pos; varying vec2 v_uv; void main(){v_uv=a_pos*0.5+0.5; gl_Position=vec4(a_pos,0,1);}";
const EN={
 down:HP+"varying vec2 v_uv;uniform sampler2D u_tex;uniform vec2 u_px;void main(){vec2 d=u_px*1.0;"+
  "gl_FragColor=(texture2D(u_tex,v_uv+vec2(-d.x,-d.y))+texture2D(u_tex,v_uv+vec2(d.x,-d.y))+texture2D(u_tex,v_uv+vec2(-d.x,d.y))+texture2D(u_tex,v_uv+vec2(d.x,d.y)))*0.25;}",
 blur:HP+"varying vec2 v_uv;uniform sampler2D u_tex;uniform vec2 u_dir;void main(){"+
  "vec4 c=texture2D(u_tex,v_uv)*0.2270;"+
  "c+=(texture2D(u_tex,v_uv+u_dir*1.3846)+texture2D(u_tex,v_uv-u_dir*1.3846))*0.3162;"+
  "c+=(texture2D(u_tex,v_uv+u_dir*3.2308)+texture2D(u_tex,v_uv-u_dir*3.2308))*0.0703;gl_FragColor=c;}",
 fin:HP+"varying vec2 v_uv;uniform sampler2D u_tex,u_blur;uniform vec2 u_px;uniform float u_sh,u_cl,u_gw,u_ha,u_sm,u_lt,u_nf,u_asp;"+
  "uniform vec4 u_face[4];uniform vec4 u_eyes[4];uniform vec4 u_mouth[4];"+
  "float lum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}"+
  "float skin(vec3 c){float y=lum(c);float cb=-0.1687*c.r-0.3313*c.g+0.5*c.b;float cr=0.5*c.r-0.4187*c.g-0.0813*c.b;"+
   "return smoothstep(0.0,0.035,cr)*(1.0-smoothstep(0.17,0.21,cr))*smoothstep(-0.26,-0.20,cb)*(1.0-smoothstep(0.02,0.06,cb))*smoothstep(0.04,0.10,y)*(1.0-smoothstep(0.93,0.99,y));}"+
  "float ell(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;return 1.0-smoothstep(0.75,1.0,length(q));}"+
  "void main(){vec2 uv=v_uv;vec3 c=texture2D(u_tex,uv).rgb;vec3 b=texture2D(u_blur,uv).rgb;vec2 p=vec2(uv.x,uv.y*u_asp);"+
  "float face=0.0,keep=0.0;for(int i=0;i<4;i++){if(float(i)<u_nf){vec4 f=u_face[i];face=max(face,ell(p,f.xy,f.zw));"+
   "vec4 e=u_eyes[i];float er=f.z*0.22;keep=max(keep,ell(p,e.xy,vec2(er,er*0.75)));keep=max(keep,ell(p,e.zw,vec2(er,er*0.75)));"+
   "vec4 m=u_mouth[i];keep=max(keep,ell(p,m.xy,vec2(f.z*0.42,f.z*0.22)));}}"+
  "float sk=skin(c);float fm=u_nf>0.5?face*(0.35+0.65*sk):sk*0.6;fm*=1.0-keep;"+
  /* face smooth: edge-preserving average of 16 nearby pixels, only where colours are close (keeps eyes, brows, edges) */
  "if(u_sm>0.0&&fm>0.01){vec3 acc=c;float wsum=1.0;"+
   "float sg=mix(260.0,80.0,u_sm);for(int k=0;k<24;k++){float a=float(k)*0.7854+(k<8?0.0:(k<16?0.3927:0.1963));float rr=(k<8?1.0:(k<16?2.1:3.4))*0.0042;vec2 o=vec2(cos(a)*rr,sin(a)*rr/u_asp);"+
    "vec3 s=texture2D(u_tex,uv+o).rgb;vec3 dd=s-c;float w=exp(-dot(dd,dd)*sg)*(k<8?1.0:(k<16?0.8:0.55));acc+=s*w;wsum+=w;}"+
   "vec3 sm=acc/wsum;float k2=clamp(u_sm*fm,0.0,1.0);c=mix(c,sm,k2*0.92);"+
   "c=mix(c,mix(c,b,0.35),k2*0.25);}"+
  /* face light: soft lift and a touch of warmth on the face */
  "if(u_lt>0.0){float lm=(u_nf>0.5?face:sk*0.6)*u_lt;c=c+(1.0-c)*lm*0.16;c.r+=lm*0.012;c.b-=lm*0.008;}"+
  "float protect=1.0-clamp(fm*2.0,0.0,1.0)*(u_sm>0.0?0.95:0.6);"+
  /* clarity: midtone local contrast against the blurred copy */
  "if(u_cl>0.0){float d=lum(c)-lum(b);float mid=1.0-abs(lum(c)*2.0-1.0);c+=d*u_cl*1.1*(0.35+0.65*mid)*protect;}"+
  /* sharpen: small unsharp mask, detail limited so edges do not get white halos */
  "if(u_sh>0.0){vec3 n=(texture2D(u_tex,uv+vec2(u_px.x,0.0)).rgb+texture2D(u_tex,uv-vec2(u_px.x,0.0)).rgb+texture2D(u_tex,uv+vec2(0.0,u_px.y)).rgb+texture2D(u_tex,uv-vec2(0.0,u_px.y)).rgb)*0.25;"+
   "vec3 det=clamp(texture2D(u_tex,uv).rgb-n,-0.09,0.09);c+=det*u_sh*2.2*protect;}"+
  /* soft glow: bright parts of the blurred copy screened on top, plus a little Orton softness */
  "if(u_gw>0.0){float bl=lum(b);vec3 hi=b*smoothstep(0.42,0.95,bl);vec3 gl2=hi*u_gw*1.2+b*u_gw*0.08;c=1.0-(1.0-c)*(1.0-clamp(gl2,0.0,1.0));}"+
  /* halation: warm red bloom around the brightest parts, like film */
  "if(u_ha>0.0){float hl=smoothstep(0.55,0.98,lum(b));vec3 hv=vec3(1.0,0.32,0.12)*hl*u_ha*0.75;c=1.0-(1.0-c)*(1.0-clamp(hv,0.0,1.0));}"+
  "gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}"
};
const fb={};
function fbo(key,w,h){let o=fb[key];if(o&&o.w===w&&o.h===h)return o;
  if(!o){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);o=fb[key]={t,f:gl.createFramebuffer()}}
  gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);o.w=w;o.h=h;return o}
function prog2(key,vs,frag){if(progs[key]!==undefined)return progs[key];
  const sh=(src,type)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('[fx-gl]',key,gl.getShaderInfoLog(s));return null}return s};
  const v=sh(vs,gl.VERTEX_SHADER),f=sh(frag,gl.FRAGMENT_SHADER);let p=null;if(v&&f){p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))p=null}
  progs[key]=p;return p}
/* src: canvas. o: {sh,cl,gw,ha,sm,lt} each 0..1, faces: [{x,y,w,h,eyes:[[x,y],[x,y]],mouth:[x,y]}] in 0..1 of the frame.
   Returns the GL canvas (same size as src) or null when WebGL is missing. */
function enhance(src,o,faces){
  if(!init())return null;const Pd=prog2('e:down',vertNF,EN.down),Pb=prog2('e:blur',vertNF,EN.blur),Pf=prog2('e:fin',vertSrc,EN.fin);if(!Pd||!Pb||!Pf)return null;
  try{const w=src.width,h=src.height,sw=Math.max(32,Math.round(w/4)),shh=Math.max(32,Math.round(h/4));
    const A=fbo('a',sw,shh),B=fbo('b',sw,shh);up(texA,0,src);
    const U=(P,n)=>gl.getUniformLocation(P,n);
    gl.useProgram(Pd);gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,0,sw,shh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texA);gl.uniform1i(U(Pd,'u_tex'),0);gl.uniform2f(U(Pd,'u_px'),1/w,1/h);drawQuad(Pd);
    const R=Math.max(1,Math.min(w,h)/1080*1.6);
    for(let i=0;i<2;i++){gl.useProgram(Pb);gl.uniform1i(U(Pb,'u_tex'),0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform2f(U(Pb,'u_dir'),R*(i+1)/sw,0);drawQuad(Pb);
      gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.bindTexture(gl.TEXTURE_2D,B.t);gl.uniform2f(U(Pb,'u_dir'),0,R*(i+1)/shh);drawQuad(Pb)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);size(w,h);gl.useProgram(Pf);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texA);gl.uniform1i(U(Pf,'u_tex'),0);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(U(Pf,'u_blur'),1);gl.activeTexture(gl.TEXTURE0);
    const asp=h/w,f1=k=>Math.max(0,Math.min(1,o[k]||0));
    gl.uniform2f(U(Pf,'u_px'),1/w,1/h);gl.uniform1f(U(Pf,'u_asp'),asp);
    ['sh','cl','gw','ha','sm','lt'].forEach(k=>gl.uniform1f(U(Pf,'u_'+k),f1(k)));
    const F=(faces||[]).slice(0,4),fa=new Float32Array(16),ea=new Float32Array(16),ma=new Float32Array(16);
    F.forEach((f,i)=>{const cx=f.x+f.w/2,cy=(f.y+f.h*0.42)*asp;fa.set([cx,cy,f.w*0.62,f.h*0.78*asp],i*4);
      const e=f.eyes||[[f.x+f.w*.3,f.y+f.h*.38],[f.x+f.w*.7,f.y+f.h*.38]],m=f.mouth||[cx,f.y+f.h*.78];
      ea.set([e[0][0],e[0][1]*asp,e[1][0],e[1][1]*asp],i*4);ma.set([m[0],m[1]*asp,0,0],i*4)});
    gl.uniform4fv(U(Pf,'u_face'),fa);gl.uniform4fv(U(Pf,'u_eyes'),ea);gl.uniform4fv(U(Pf,'u_mouth'),ma);gl.uniform1f(U(Pf,'u_nf'),F.length);
    drawQuad(Pf);return cv}catch(e){console.warn('[fx-gl]',e);gl&&gl.bindFramebuffer(gl.FRAMEBUFFER,null);return null}}


/* ---- Auto enhance (Umacut's own code): denoise, smart tone and adaptive sharpening on the source frame ----
   Pass 1, denoise: edge-preserving average (luma kept tighter than colour noise), plus frame-to-frame averaging
   where nothing moved, which is how real video denoisers remove grain without smearing detail.
   Pass 2: per-channel levels and gamma from the clip analysis (auto tone and white balance), vibrance that
   spares skin, midtone clarity, and contrast-adaptive sharpening (the CAS idea AMD published as open source, MIT),
   which sharpens soft edges strongly and already-sharp edges gently, so there are no white halos. */
const AQ={
 dn:HP+"varying vec2 v_uv;uniform sampler2D u_tex,u_prev;uniform vec2 u_px;uniform float u_nr,u_tmp;"+
  "vec3 yuv(vec3 c){return vec3(dot(c,vec3(0.299,0.587,0.114)),dot(c,vec3(-0.1687,-0.3313,0.5)),dot(c,vec3(0.5,-0.4187,-0.0813)));}"+
  "vec3 rgb(vec3 y){return vec3(y.x+1.402*y.z,y.x-0.34414*y.y-0.71414*y.z,y.x+1.772*y.y);}"+
  "void main(){vec3 c0=texture2D(u_tex,v_uv).rgb;vec3 c=yuv(c0);float sl=mix(700.0,70.0,u_nr);float sc=mix(220.0,25.0,u_nr);"+
  "float wl=1.0,wc=1.0;float ly=c.x;vec2 cc=c.yz;"+
  "for(int j=-2;j<=2;j++){for(int i=-2;i<=2;i++){if(i==0&&j==0)continue;vec2 o=vec2(float(i),float(j))*u_px;vec3 s=yuv(texture2D(u_tex,v_uv+o).rgb);"+
   "float sp=exp(-float(i*i+j*j)*0.18);float dl=s.x-c.x;float w1=sp*exp(-dl*dl*sl);ly+=s.x*w1;wl+=w1;"+
   "float w2=sp*exp(-dl*dl*sc*0.5);cc+=s.yz*w2;wc+=w2;}}"+
  "vec3 r=rgb(vec3(ly/wl,cc/wc));r=mix(c0,r,clamp(u_nr*1.4,0.0,1.0));"+
  "if(u_tmp>0.0){vec3 pv=texture2D(u_prev,v_uv).rgb;vec3 d=abs(pv-r);float m=max(d.r,max(d.g,d.b));float k=(1.0-smoothstep(0.02,0.07+0.05*u_nr,m))*0.5*u_tmp;r=mix(r,pv,k);}"+
  "gl_FragColor=vec4(r,1.0);}",
 fin:HP+"varying vec2 v_uv;uniform sampler2D u_tex,u_blur;uniform vec2 u_px;uniform vec3 u_lo,u_hi;uniform float u_gam,u_vib,u_sh,u_cl,u_tone;"+
  "float lum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}"+
  "vec3 lv(vec3 c){return pow(clamp((c-u_lo)/max(u_hi-u_lo,vec3(0.05)),0.0,1.0),vec3(u_gam));}"+
  "vec3 tone(vec3 c,vec3 bl){vec3 t=lv(c);float yb=lum(lv(bl));"+
   /* local tone: lift shadows (faces in shade, dark rooms) and hold back bright skies, judged on the blurred picture so detail keeps its contrast */
   "float lf=0.38*pow(1.0-smoothstep(0.04,0.54,yb),1.6)-0.12*smoothstep(0.72,1.0,yb);t=clamp(t+lf*(vec3(lum(t))*0.6+t*0.4),0.0,1.0);"+
   "float y=lum(t);float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b));float sat=mx-mn;"+
   "float skin=smoothstep(0.02,0.08,t.r-t.g)*smoothstep(0.0,0.05,t.g-t.b)*(1.0-smoothstep(0.25,0.4,sat));"+
   "t=mix(vec3(y),t,1.0+u_vib*(1.0-sat)*(1.0-skin*0.85));"+
   "t=mix(t,t*t*(3.0-2.0*t),0.08*u_tone);return mix(c,clamp(t,0.0,1.0),u_tone);}"+
  "void main(){vec2 uv=v_uv;vec2 dx=vec2(u_px.x,0.0),dy=vec2(0.0,u_px.y);"+
  "vec3 e=texture2D(u_tex,uv).rgb,b=texture2D(u_tex,uv-dy).rgb,d=texture2D(u_tex,uv-dx).rgb,f=texture2D(u_tex,uv+dx).rgb,h=texture2D(u_tex,uv+dy).rgb;"+
  "vec3 a=texture2D(u_tex,uv-dx-dy).rgb,c3=texture2D(u_tex,uv+dx-dy).rgb,g2=texture2D(u_tex,uv-dx+dy).rgb,i2=texture2D(u_tex,uv+dx+dy).rgb;"+
  "vec3 c=e;if(u_sh>0.0){vec3 mn=min(min(min(d,e),min(f,b)),h);vec3 mx=max(max(max(d,e),max(f,b)),h);"+
   "mn+=min(mn,min(min(a,c3),min(g2,i2)));mx+=max(mx,max(max(a,c3),max(g2,i2)));"+
   "vec3 amp=sqrt(clamp(min(mn,2.0-mx)/max(mx,vec3(0.0001)),0.0,1.0));vec3 w=amp*(-1.0/mix(8.0,4.6,clamp(u_sh,0.0,1.0)));"+
   "c=clamp(((b+d+f+h)*w+e)/(1.0+4.0*w),0.0,1.0);}"+
  "if(u_cl>0.0){vec3 bl=texture2D(u_blur,uv).rgb;float dd=lum(c)-lum(bl);float mid=1.0-abs(lum(c)*2.0-1.0);c+=clamp(dd,-0.12,0.12)*u_cl*1.3*(0.3+0.7*mid);}"+
  "gl_FragColor=vec4(u_tone>0.0?tone(clamp(c,0.0,1.0),texture2D(u_blur,uv).rgb):clamp(c,0.0,1.0),1.0);}"
};
let qPrev={key:null,t:-9,w:0,h:0};
/* src: canvas at the clip's own size. ow/oh: output size (bigger when the clip is shown larger than it was filmed).
   o: {nr,tmp,sh,cl,tone,lo:[r,g,b],hi:[r,g,b],gam,vib}. key/t: which clip and when, for frame-to-frame denoise.
   Noise is removed at the clip's own size, then the picture is scaled and sharpened at the output size. */
function quality(src,o,key,t,ow,oh){
  if(!init())return null;const Pn=prog2('q:dn',vertNF,AQ.dn),Pf=prog2('q:fin',vertSrc,AQ.fin),Pd=prog2('e:down',vertNF,EN.down),Pb=prog2('e:blur',vertNF,EN.blur);if(!Pn||!Pf||!Pd||!Pb)return null;
  try{const w=src.width,h=src.height,W=ow||w,H=oh||h,U=(P,n)=>gl.getUniformLocation(P,n);up(texA,0,src);
    const D=fbo('qd',w,h),D2=fbo('qd2',w,h),PV=fbo('qp',w,h);let srcT=texA;
    const tmpOk=o.tmp>0&&qPrev.key===key&&qPrev.w===w&&qPrev.h===h&&t>qPrev.t&&t-qPrev.t<0.12;
    const dn=(inT,out,nr,tmp)=>{gl.useProgram(Pn);gl.bindFramebuffer(gl.FRAMEBUFFER,out.f);gl.viewport(0,0,w,h);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,inT);gl.uniform1i(U(Pn,'u_tex'),0);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,PV.t);gl.uniform1i(U(Pn,'u_prev'),1);gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(U(Pn,'u_px'),1/w,1/h);gl.uniform1f(U(Pn,'u_nr'),nr);gl.uniform1f(U(Pn,'u_tmp'),tmp);drawQuad(Pn)};
    if(o.nr>0||o.tmp>0){const nr=Math.max(0,Math.min(1,o.nr||0));
      if(nr>0.8){dn(texA,D2,nr,0);dn(D2.t,D,0.5,tmpOk?Math.min(1,o.tmp):0)}else dn(texA,D,nr,tmpOk?Math.min(1,o.tmp):0);
      srcT=D.t;
      if(o.tmp>0){gl.bindFramebuffer(gl.FRAMEBUFFER,PV.f);gl.useProgram(Pd);gl.bindTexture(gl.TEXTURE_2D,D.t);gl.uniform1i(U(Pd,'u_tex'),0);gl.uniform2f(U(Pd,'u_px'),0,0);drawQuad(Pd);qPrev={key,t,w,h}}}
    const sw=Math.max(32,Math.round(w/4)),shh=Math.max(32,Math.round(h/4)),A=fbo('qa',sw,shh),B=fbo('qb',sw,shh);
    if(o.cl>0||o.tone>0){gl.useProgram(Pd);gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,0,sw,shh);gl.bindTexture(gl.TEXTURE_2D,srcT);gl.uniform1i(U(Pd,'u_tex'),0);gl.uniform2f(U(Pd,'u_px'),1/w,1/h);drawQuad(Pd);
      const R=Math.max(1,Math.min(w,h)/1080*1.6);for(let i=0;i<2;i++){gl.useProgram(Pb);gl.uniform1i(U(Pb,'u_tex'),0);
        gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform2f(U(Pb,'u_dir'),R*(i+1)/sw,0);drawQuad(Pb);
        gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.bindTexture(gl.TEXTURE_2D,B.t);gl.uniform2f(U(Pb,'u_dir'),0,R*(i+1)/shh);drawQuad(Pb)}}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);size(W,H);gl.useProgram(Pf);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,srcT);gl.uniform1i(U(Pf,'u_tex'),0);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(U(Pf,'u_blur'),1);gl.activeTexture(gl.TEXTURE0);
    const lo=o.lo||[0,0,0],hi=o.hi||[1,1,1];gl.uniform2f(U(Pf,'u_px'),1/W,1/H);gl.uniform3f(U(Pf,'u_lo'),lo[0],lo[1],lo[2]);gl.uniform3f(U(Pf,'u_hi'),hi[0],hi[1],hi[2]);
    gl.uniform1f(U(Pf,'u_gam'),o.gam||1);gl.uniform1f(U(Pf,'u_vib'),o.vib||0);gl.uniform1f(U(Pf,'u_sh'),o.sh||0);gl.uniform1f(U(Pf,'u_cl'),o.cl||0);gl.uniform1f(U(Pf,'u_tone'),o.tone||0);
    drawQuad(Pf);return cv}catch(e){console.warn('[fx-gl]',e);gl&&gl.bindFramebuffer(gl.FRAMEBUFFER,null);return null}}
window.UGL={TRANS,LOOKS,isT:n=>!!shaders[n],isL:n=>!!looks[n],ok:()=>init(),transition,look,enhance,quality};
})();
