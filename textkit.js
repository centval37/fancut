/* Umacut text kit: fonts, colours, text styles and textures shared by the editor and templates */
(function(){
const FONTS={
  classic:['Bricolage Grotesque',800,'Simple','Classic'],inter:['Inter',700,'Simple','Inter'],poppins:['Poppins',600,'Simple','Poppins'],
  montserrat:['Montserrat',700,'Simple','Montserrat'],dmsans:['DM Sans',700,'Simple','DM Sans'],plex:['IBM Plex Sans',600,'Simple','Plex Sans'],
  anton:['Anton',400,'Bold','Anton'],bebas:['Bebas Neue',400,'Bold','Bebas Neue'],archivo:['Archivo Black',400,'Bold','Archivo Black'],
  oswald:['Oswald',700,'Bold','Oswald'],titan:['Titan One',400,'Bold','Titan One'],
  righteous:['Righteous',400,'Retro','Righteous'],bungee:['Bungee',400,'Retro','Bungee'],monoton:['Monoton',400,'Retro','Monoton'],
  pixel:['Press Start 2P',400,'Retro','Pixel'],lobster:['Lobster',400,'Retro','Lobster'],
  bangers:['Bangers',400,'Playful','Bangers'],luckiest:['Luckiest Guy',400,'Playful','Luckiest Guy'],fredoka:['Fredoka',700,'Playful','Fredoka'],
  marker:['Permanent Marker',400,'Playful','Marker'],caveat:['Caveat',700,'Playful','Handwritten'],
  playfair:['Playfair Display',800,'Elegant','Playfair'],cormorant:['Cormorant Garamond',700,'Elegant','Cormorant'],
  dmserif:['DM Serif Display',400,'Elegant','DM Serif'],abril:['Abril Fatface',400,'Elegant','Abril Fatface'],vibes:['Great Vibes',400,'Elegant','Great Vibes'],
  mono:['IBM Plex Mono',500,'Mono','Editor'],spacemono:['Space Mono',700,'Mono','Space Mono']};
const SWATCH=['#ffffff','#000000','#f9d64a','#ee7c30','#e8333a','#ea3368','#d42ec4','#7a3bf0','#3a0a8c','#5fd16a',
  '#4499f5','#ad8cf7','#f7d4fb','#f2a9df','#f5c48a','#fef6c8','#d2d2d2','#77f94c','#fefc55','#78fbcb',
  '#f7ca48','#95d143','#d6f9e0','#c4fb54','#9b40f2','#f19ff7','#f1abd6','#e63327','#faf0e2','#5b8cff'];
const TEX={none:['None'],gold:['Gold',['#fff3b0','#e6b422','#a86d0a','#f7d774']],silver:['Chrome',['#ffffff','#b8bec8','#6b7280','#eef0f3']],
  rainbow:['Rainbow',['#ff4d4d','#ffb34d','#fff04d','#4dff88','#4dc3ff','#a64dff'],1],sunset:['Sunset',['#ffd23f','#ff7a59','#e8336b']],
  ocean:['Ocean',['#7ff0ff','#4f7dff','#3a0a8c']],fire:['Fire',['#fff3a0','#ff9a1f','#e8251f']],ice:['Ice',['#ffffff','#bfe9ff','#5ab3ff']],
  candy:['Candy',['#ff9ad5','#c38bff','#7ad7ff'],1],lime:['Lime',['#f6ff8a','#5fd16a']],glitter:['Glitter'],grunge:['Grunge']};
const PRESETS={none:'None',outline:'Outline',inv_outline:'Inverted outline',bg:'Background',inv_bg:'Inverted background',
  hl:'Line highlight',shadow:'Drop shadow',glow:'Neon glow',d3:'3D',pop:'Pop shadow'};
const PDEF={none:['#ffffff','#000000'],outline:['#ffffff','#000000'],inv_outline:['#000000','#ffffff'],bg:['#ffffff','#000000'],inv_bg:['#000000','#ffffff'],hl:['#000000','#ffd23f'],shadow:['#ffffff','#000000'],glow:['#ffffff','#5b8cff'],d3:['#ffffff','#e8333a'],pop:['#ffd23f','#e8333a']};
const LEGACY={classic:['outline',null,'#000000'],box:['bg',null,'rgba(0,0,0,.78)'],yellow:['outline','#ffd23f','#000000'],red:['bg',null,'#e0301e']};
let loaded=false;
function loadFonts(){if(loaded)return;loaded=true;const fams=['Inter:wght@400;700;900','Poppins:wght@400;600;800','Montserrat:wght@400;700;900','DM+Sans:wght@400;700',
  'IBM+Plex+Sans:wght@400;600;700','Anton','Bebas+Neue','Archivo+Black','Oswald:wght@500;700','Titan+One','Righteous','Bungee','Monoton','Press+Start+2P','Lobster',
  'Bangers','Luckiest+Guy','Fredoka:wght@500;700','Permanent+Marker','Caveat:wght@700','Playfair+Display:ital,wght@0,700;0,800;1,700','Cormorant+Garamond:wght@600;700',
  'DM+Serif+Display','Abril+Fatface','Great+Vibes','IBM+Plex+Mono:wght@500;700','Space+Mono:wght@400;700','Bricolage+Grotesque:opsz,wght@12..96,400;12..96,800'];
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?'+fams.map(f=>'family='+f).join('&')+'&display=swap';document.head.appendChild(l)}
let patCache={};
function pattern(ctx,kind,col){const k=kind+col;if(patCache[k])return ctx.createPattern(patCache[k],'repeat');const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');
  x.fillStyle=col;x.fillRect(0,0,96,96);
  if(kind==='glitter'){for(let i=0;i<260;i++){const a=Math.random();x.fillStyle=a<.5?'rgba(255,255,255,'+(.4+Math.random()*.6)+')':'rgba(0,0,0,'+(Math.random()*.25)+')';const r=Math.random()*1.6+.4;x.beginPath();x.arc(Math.random()*96,Math.random()*96,r,0,7);x.fill()}}
  else{for(let i=0;i<900;i++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.35)+')';x.fillRect(Math.random()*96,Math.random()*96,Math.random()*3,Math.random()*2)}
    for(let i=0;i<14;i++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(Math.random()*96,Math.random()*96,Math.random()*18+4,Math.random()*8+2)}}
  patCache[k]=c;return ctx.createPattern(c,'repeat')}
function fill(ctx,tex,col,x,y,w,h){const t=TEX[tex];if(!t||tex==='none')return col;
  if(tex==='glitter'||tex==='grunge')return pattern(ctx,tex,col);
  const gr=t[2]?ctx.createLinearGradient(x,0,x+w,0):ctx.createLinearGradient(0,y,0,y+h);t[1].forEach((c,i)=>gr.addColorStop(i/(t[1].length-1),c));return gr}
/* resolve a text item's look, filling in defaults and older styles */
function look(it){const L=LEGACY[it.style];const p=L?L[0]:(it.style||'outline');
  return {p,font:FONTS[it.font]?it.font:'classic',col:it.col||(L&&L[1])||(PDEF[p]||PDEF.none)[0],col2:it.col2||(L&&L[2])||(PDEF[p]||PDEF.none)[1],
    tex:it.tex||'none',ow:it.ow==null?16:it.ow,ls:it.ls||0,lh:it.lh||122,align:it.align||'center',wt:it.wt||0,ital:!!it.ital,caps:!!it.caps,op:it.op2==null?100:it.op2}}
function fontStr(lk,fs){const f=FONTS[lk.font];return (lk.ital?'italic ':'')+(lk.wt||f[1])+' '+Math.round(fs)+'px "'+f[0]+'", system-ui, sans-serif'}
function lineW(ctx,s,ls){return ctx.measureText(s).width+Math.max(0,s.length-1)*ls}
function drawLine(ctx,s,x,y,ls,mode){if(!ls){mode==='s'?ctx.strokeText(s,x,y):ctx.fillText(s,x,y);return}let cx=x;for(const ch of s){mode==='s'?ctx.strokeText(ch,cx,y):ctx.fillText(ch,cx,y);cx+=ctx.measureText(ch).width+ls}}
/* draw wrapped lines centred on (0,0) of ctx. full = all lines (for box size), lines = visible lines (typewriter) */
function paint(ctx,lk,fs,full,lines){const ls=lk.ls*fs/100,lh=fs*lk.lh/100,pad=fs*.35;let maxw=0;full.forEach(x=>maxw=Math.max(maxw,lineW(ctx,x,ls)));
  const bw=maxw+pad*2,bh=full.length*lh+pad*1.2,top=-(lines.length*lh)/2+lh/2,p=lk.p;ctx.textAlign='left';ctx.textBaseline='middle';
  const xs=l=>{const w=lineW(ctx,l,ls);return lk.align==='left'?-maxw/2:lk.align==='right'?maxw/2-w:-w/2};
  ctx.globalAlpha*=lk.op/100;
  if(p==='bg'||p==='inv_bg'){let lw=0;lines.forEach(x=>lw=Math.max(lw,lineW(ctx,x,ls)));const w2=lw+pad*2,h2=lines.length*lh+pad*1.2;ctx.fillStyle=lk.col2;
    const ox=lk.align==='left'?-maxw/2-pad:lk.align==='right'?maxw/2-lw-pad:-w2/2;rrp(ctx,ox,-h2/2,w2,h2,fs*.25);ctx.fill()}
  if(p==='hl'){ctx.fillStyle=lk.col2;lines.forEach((l,i)=>{const w=lineW(ctx,l,ls);rrp(ctx,xs(l)-pad*.6,top+i*lh-lh*.48,w+pad*1.2,lh*.96,fs*.16);ctx.fill()})}
  const fs2=fill(ctx,lk.tex,lk.col,-maxw/2,top-lh/2,maxw,lines.length*lh);
  lines.forEach((l,i)=>{const x=xs(l),y=top+i*lh;ctx.lineJoin='round';ctx.miterLimit=2;
    if(p==='outline'||p==='inv_outline'){ctx.lineWidth=Math.max(2,fs*lk.ow/100);ctx.strokeStyle=lk.col2;drawLine(ctx,l,x,y,ls,'s')}
    if(p==='d3'){const n=Math.max(2,Math.round(fs*.08));ctx.fillStyle=lk.col2;for(let k=n;k>0;k--)drawLine(ctx,l,x+k*.7,y+k,ls,'f')}
    if(p==='pop'){ctx.fillStyle=lk.col2;drawLine(ctx,l,x+fs*.07,y+fs*.07,ls,'f');ctx.lineWidth=Math.max(2,fs*.06);ctx.strokeStyle='#000';drawLine(ctx,l,x+fs*.07,y+fs*.07,ls,'s')}
    ctx.save();
    if(p==='shadow'){ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=fs*.18;ctx.shadowOffsetY=fs*.06}
    if(p==='glow'){ctx.shadowColor=lk.col2;ctx.shadowBlur=fs*.45;ctx.fillStyle=fs2;drawLine(ctx,l,x,y,ls,'f');ctx.shadowBlur=fs*.2}
    if(p==='pop'){ctx.lineWidth=Math.max(2,fs*.06);ctx.strokeStyle='#000';drawLine(ctx,l,x,y,ls,'s')}
    ctx.fillStyle=fs2;drawLine(ctx,l,x,y,ls,'f');ctx.restore();
    if(lk.tex==='silver'||lk.tex==='gold'){ctx.save();ctx.globalAlpha*=.35;ctx.lineWidth=Math.max(1,fs*.02);ctx.strokeStyle='#ffffff';drawLine(ctx,l,x,y-fs*.015,ls,'s');ctx.restore()}});
  return [bw,bh]}
function rrp(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
/* little preview tiles for the style picker */
function presetCss(k){return {none:'color:#8b93a8;font-weight:500',outline:'color:#fff;-webkit-text-stroke:1.2px #000;paint-order:stroke;text-shadow:0 0 1px #000',inv_outline:'color:#000;-webkit-text-stroke:1.2px #fff;paint-order:stroke',
  bg:'background:#000;color:#fff;padding:6px 12px;border-radius:8px',inv_bg:'background:#fff;color:#000;padding:6px 12px;border-radius:8px',
  hl:'background:#ffd23f;color:#000;padding:2px 8px;border-radius:5px;box-decoration-break:clone',shadow:'color:#fff;text-shadow:0 3px 8px rgba(0,0,0,.9)',glow:'color:#fff;text-shadow:0 0 8px #5b8cff,0 0 16px #5b8cff',
  d3:'color:#fff;text-shadow:1px 1px 0 #e8333a,2px 2px 0 #e8333a,3px 3px 0 #e8333a',pop:'color:#ffd23f;-webkit-text-stroke:1px #000;text-shadow:3px 3px 0 #e8333a'}[k]||''}
function texCss(k){const t=TEX[k];if(!t||!t[1])return k==='glitter'?'background:#d9c6ff radial-gradient(#fff 1px,transparent 1.4px) 0 0/6px 6px':k==='grunge'?'background:#c9c3b6':'background:#2a2f3a';
  return 'background:linear-gradient('+(t[2]?'90deg':'180deg')+','+t[1].join(',')+')'}
window.TK={PDEF,FONTS,SWATCH,TEX,PRESETS,loadFonts,fill,look,fontStr,paint,lineW,presetCss,texCss};
})();
