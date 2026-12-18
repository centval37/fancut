/* Umacut: canvas filters for phones whose browser ignores ctx.filter (iPhone Safari and the iPhone app).
   Filters, Adjust and some looks use CSS filter words (brightness, contrast, saturate, hue-rotate, sepia,
   grayscale, invert, opacity, blur). Where the browser can't run them on a canvas, this works them out as
   one colour matrix and applies it with WebGL when a picture or video is drawn. Blur is done by drawing
   small and stretching. Umacut's own code. */
(function(){
'use strict';
if(typeof CanvasRenderingContext2D==='undefined')return;
// does ctx.filter really work here? (test by pixels, not by the property)
function works(){try{const a=document.createElement('canvas');a.width=a.height=2;const x=a.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2,2);
  const b=document.createElement('canvas');b.width=b.height=2;const y=b.getContext('2d');if(!('filter' in y))return false;y.filter='invert(1)';y.drawImage(a,0,0);return y.getImageData(0,0,1,1).data[0]<40}catch(e){return true}}
if(works()&&!/[?&]cfpoly=1/.test(location.search))return;
window.UMA_CFILTER=1;
const P=CanvasRenderingContext2D.prototype,dI=P.drawImage,sv=P.save,rs=P.restore;
Object.defineProperty(P,'filter',{configurable:true,get(){return this.__f||'none'},set(v){this.__f=String(v==null?'none':v)}});
P.save=function(){(this.__fs||(this.__fs=[])).push(this.__f);return sv.call(this)};
P.restore=function(){if(this.__fs&&this.__fs.length)this.__f=this.__fs.pop();return rs.call(this)};
// 4x5 colour matrices, rows r g b a, last column is the offset (0..1)
const I=()=>[1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0];
function mul(A,B){const o=new Array(20);for(let r=0;r<4;r++){for(let c=0;c<4;c++){let s=0;for(let k=0;k<4;k++)s+=A[r*5+k]*B[k*5+c];o[r*5+c]=s}let s=A[r*5+4];for(let k=0;k<4;k++)s+=A[r*5+k]*B[k*5+4];o[r*5+4]=s}return o}
function m3(a){return [a[0],a[1],a[2],0,0, a[3],a[4],a[5],0,0, a[6],a[7],a[8],0,0, 0,0,0,1,0]}
const num=(s,d)=>{if(s==null||s==='')return d;const v=parseFloat(s);if(isNaN(v))return d;return /%/.test(s)?v/100:v};
const cache=new Map();
function parse(f){if(cache.has(f))return cache.get(f);let M=I(),blur=0,id=true;const re=/([a-z-]+)\(([^)]*)\)/gi;let m;
  while((m=re.exec(f))){const n=m[1].toLowerCase(),arg=m[2].trim();let X=null;
    if(n==='brightness'){const b=num(arg,1);X=[b,0,0,0,0, 0,b,0,0,0, 0,0,b,0,0, 0,0,0,1,0]}
    else if(n==='contrast'){const c=num(arg,1),o=.5-.5*c;X=[c,0,0,0,o, 0,c,0,0,o, 0,0,c,0,o, 0,0,0,1,0]}
    else if(n==='saturate'){const s=num(arg,1);X=m3([.213+.787*s,.715-.715*s,.072-.072*s, .213-.213*s,.715+.285*s,.072-.072*s, .213-.213*s,.715-.715*s,.072+.928*s])}
    else if(n==='grayscale'){const a=1-Math.min(1,num(arg,1));X=m3([.2126+.7874*a,.7152-.7152*a,.0722-.0722*a, .2126-.2126*a,.7152+.2848*a,.0722-.0722*a, .2126-.2126*a,.7152-.7152*a,.0722+.9278*a])}
    else if(n==='sepia'){const a=1-Math.min(1,num(arg,1));X=m3([.393+.607*a,.769-.769*a,.189-.189*a, .349-.349*a,.686+.314*a,.168-.168*a, .272-.272*a,.534-.534*a,.131+.869*a])}
    else if(n==='hue-rotate'){let d=parseFloat(arg)||0;if(/rad/.test(arg))d=d*180/Math.PI;else if(/turn/.test(arg))d*=360;const r=d*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
      X=m3([.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928, .213-c*.213+s*.143,.715+c*.285+s*.140,.072-c*.072-s*.283, .213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072])}
    else if(n==='invert'){const a=Math.min(1,num(arg,1)),k=1-2*a;X=[k,0,0,0,a, 0,k,0,0,a, 0,0,k,0,a, 0,0,0,1,0]}
    else if(n==='opacity'){const a=num(arg,1);X=[1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,a,0]}
    else if(n==='blur'){blur+=parseFloat(arg)||0;continue}
    if(X){M=mul(X,M);id=false}}
  const r={M,blur,id};if(cache.size>200)cache.clear();cache.set(f,r);return r}
// one shared WebGL canvas that applies the colour matrix
let G=null;
function gl(){if(G!==null)return G;if(/[?&]cfpoly=2/.test(location.search))return G=false;try{const c=document.createElement('canvas'),x=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,alpha:true});if(!x)return G=false;
  const sh=(t,s)=>{const o=x.createShader(t);x.shaderSource(o,s);x.compileShader(o);return o},p=x.createProgram();
  x.attachShader(p,sh(x.VERTEX_SHADER,'attribute vec2 a;uniform vec4 cr;varying vec2 v;void main(){v=cr.xy+(a*.5+.5)*cr.zw;v.y=v.y;gl_Position=vec4(a.x,-a.y,0,1);}'));
  x.attachShader(p,sh(x.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;uniform mat4 m;uniform vec4 o;void main(){vec4 c=texture2D(t,v);c=clamp(m*c+o,0.,1.);gl_FragColor=vec4(c.rgb*c.a,c.a);}'));
  x.linkProgram(p);if(!x.getProgramParameter(p,x.LINK_STATUS))return G=false;x.useProgram(p);
  const b=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,b);x.bufferData(x.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),x.STATIC_DRAW);const al=x.getAttribLocation(p,'a');x.enableVertexAttribArray(al);x.vertexAttribPointer(al,2,x.FLOAT,false,0,0);
  const tx=x.createTexture();x.bindTexture(x.TEXTURE_2D,tx);[x.TEXTURE_WRAP_S,x.TEXTURE_WRAP_T].forEach(k=>x.texParameteri(x.TEXTURE_2D,k,x.CLAMP_TO_EDGE));[x.TEXTURE_MIN_FILTER,x.TEXTURE_MAG_FILTER].forEach(k=>x.texParameteri(x.TEXTURE_2D,k,x.LINEAR));
  x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  G={c,x,um:x.getUniformLocation(p,'m'),uo:x.getUniformLocation(p,'o'),ucr:x.getUniformLocation(p,'cr')};
  // check it really works: a red square through "swap red and blue" must come out blue, else use the pixel way
  try{const t=document.createElement('canvas');t.width=t.height=4;const tx2=t.getContext('2d');tx2.fillStyle='#ff0000';tx2.fillRect(0,0,4,4);c.width=c.height=4;x.viewport(0,0,4,4);
    x.texImage2D(x.TEXTURE_2D,0,x.RGBA,x.RGBA,x.UNSIGNED_BYTE,t);x.uniformMatrix4fv(G.um,false,new Float32Array([0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1]));x.uniform4f(G.uo,0,0,0,0);x.uniform4f(G.ucr,0,0,1,1);
    x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT);x.drawArrays(x.TRIANGLE_STRIP,0,4);const px=new Uint8Array(4);x.readPixels(1,1,1,1,x.RGBA,x.UNSIGNED_BYTE,px);
    if(!(px[2]>200&&px[0]<60&&px[3]>200))return G=false}catch(e){return G=false}
  return G}catch(e){return G=false}}
const tmp=document.createElement('canvas'),tctx=tmp.getContext('2d');
// no WebGL: do the colour maths on the picture's pixels (smaller size, still quick enough for the preview)
const cc=document.createElement('canvas'),cctx=cc.getContext('2d',{willReadFrequently:true});
function cpu(src,sx,sy,sw,sh,ow,oh,M){const s=Math.min(1,640/Math.max(ow,oh)),w=Math.max(1,Math.round(ow*s)),h=Math.max(1,Math.round(oh*s));
  if(cc.width!==w||cc.height!==h){cc.width=w;cc.height=h}else cctx.clearRect(0,0,w,h);
  dI.call(cctx,src,sx,sy,sw,sh,0,0,w,h);const im=cctx.getImageData(0,0,w,h),d=im.data,n=d.length;
  const a0=M[0],a1=M[1],a2=M[2],a3=M[3],a4=M[4]*255,b0=M[5],b1=M[6],b2=M[7],b3=M[8],b4=M[9]*255,c0=M[10],c1=M[11],c2=M[12],c3=M[13],c4=M[14]*255,e0=M[15],e1=M[16],e2=M[17],e3=M[18],e4=M[19]*255;
  for(let i=0;i<n;i+=4){const r=d[i],g=d[i+1],b=d[i+2],a=d[i+3];d[i]=a0*r+a1*g+a2*b+a3*a+a4;d[i+1]=b0*r+b1*g+b2*b+b3*a+b4;d[i+2]=c0*r+c1*g+c2*b+c3*a+c4;d[i+3]=e0*r+e1*g+e2*b+e3*a+e4}
  cctx.putImageData(im,0,0);return [cc,w,h]}
const dims=s=>[s.videoWidth||s.naturalWidth||s.displayWidth||s.width||0,s.videoHeight||s.naturalHeight||s.displayHeight||s.height||0];
P.drawImage=function(src,...a){const f=this.__f;if(!f||f==='none'||!src)return dI.call(this,src,...a);
  const F=parse(f);if(F.id&&!F.blur)return dI.call(this,src,...a);
  const [iw,ih]=dims(src);if(!iw||!ih)return dI.call(this,src,...a);
  let sx=0,sy=0,sw=iw,sh=ih,dx,dy,dw,dh;
  if(a.length>=8){[sx,sy,sw,sh,dx,dy,dw,dh]=a}else if(a.length>=4){[dx,dy,dw,dh]=a}else{[dx,dy]=a;dw=iw;dh=ih}
  // size to work at: about the size it lands on screen
  let k=1;try{const t=this.getTransform();k=Math.hypot(t.a,t.b)||1}catch(e){}
  const ow=Math.max(1,Math.min(2048,Math.round(Math.abs(dw)*k))),oh=Math.max(1,Math.min(2048,Math.round(Math.abs(dh)*k)));
  let out=src,os=[sx,sy,sw,sh];
  if(!F.id){const g=gl();if(g){const x=g.x;try{if(g.c.width!==ow||g.c.height!==oh){g.c.width=ow;g.c.height=oh}x.viewport(0,0,ow,oh);
        x.texImage2D(x.TEXTURE_2D,0,x.RGBA,x.RGBA,x.UNSIGNED_BYTE,src);
        const M=F.M;x.uniformMatrix4fv(g.um,false,new Float32Array([M[0],M[5],M[10],M[15], M[1],M[6],M[11],M[16], M[2],M[7],M[12],M[17], M[3],M[8],M[13],M[18]]));
        x.uniform4f(g.uo,M[4],M[9],M[14],M[19]);x.uniform4f(g.ucr,sx/iw,sy/ih,sw/iw,sh/ih);x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT);x.drawArrays(x.TRIANGLE_STRIP,0,4);
        out=g.c;os=[0,0,ow,oh]}catch(e){out=src;os=[sx,sy,sw,sh]}}
    else{try{const [c,w,h]=cpu(src,sx,sy,sw,sh,ow,oh,F.M);out=c;os=[0,0,w,h]}catch(e){out=src;os=[sx,sy,sw,sh]}}}
  if(F.blur>.3){const r=Math.max(1,F.blur*k),q=Math.max(1,r/1.6),bw=Math.max(1,Math.round(ow/q)),bh=Math.max(1,Math.round(oh/q));
    if(tmp.width!==bw||tmp.height!==bh){tmp.width=bw;tmp.height=bh}else tctx.clearRect(0,0,bw,bh);tctx.imageSmoothingEnabled=true;
    try{dI.call(tctx,out,os[0],os[1],os[2],os[3],0,0,bw,bh);out=tmp;os=[0,0,bw,bh]}catch(e){}}
  const sm=this.imageSmoothingEnabled;this.imageSmoothingEnabled=true;
  try{return dI.call(this,out,os[0],os[1],os[2],os[3],dx,dy,dw,dh)}finally{this.imageSmoothingEnabled=sm}};
})();
