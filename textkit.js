/* Umacut text kit: fonts, colours, text styles and textures shared by the editor and templates */
(function(){
const FONTS={
  /* Extra large: heavy fonts used for the huge words in viral videos (picking one also makes the words bigger) */
  xl_mont:['Montserrat',900,'Extra large','Montserrat Black'],xl_pop:['Poppins',900,'Extra large','Poppins Black'],xl_lilita:['Lilita One',400,'Extra large','Lilita'],
  xl_bowlby:['Bowlby One',400,'Extra large','Bowlby'],xl_dela:['Dela Gothic One',400,'Extra large','Dela Gothic'],xl_league:['League Gothic',400,'Extra large','League Gothic'],xl_shoulders:['Big Shoulders Display',900,'Extra large','Big Shoulders'],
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
  mono:['IBM Plex Mono',500,'Mono','Editor'],spacemono:['Space Mono',700,'Mono','Space Mono'],
  intertight:['Inter Tight',600,'Simple','Inter Tight'],instrument:['Instrument Serif',400,'Elegant','Instrument Serif'],
  patrick:['Patrick Hand',400,'Playful','Patrick Hand'],jbmono:['JetBrains Mono',700,'Mono','JetBrains Mono']};
const SWATCH=['#ffffff','#000000','#f9d64a','#ee7c30','#e8333a','#ea3368','#d42ec4','#7a3bf0','#3a0a8c','#5fd16a',
  '#4499f5','#ad8cf7','#f7d4fb','#f2a9df','#f5c48a','#fef6c8','#d2d2d2','#77f94c','#fefc55','#78fbcb',
  '#f7ca48','#95d143','#d6f9e0','#c4fb54','#9b40f2','#f19ff7','#f1abd6','#e63327','#faf0e2','#5b8cff'];
const TEX={none:['None'],gold:['Gold',['#fff3b0','#e6b422','#a86d0a','#f7d774']],silver:['Chrome',['#ffffff','#b8bec8','#6b7280','#eef0f3']],
  rainbow:['Rainbow',['#ff4d4d','#ffb34d','#fff04d','#4dff88','#4dc3ff','#a64dff'],1],sunset:['Sunset',['#ffd23f','#ff7a59','#e8336b']],
  ocean:['Ocean',['#7ff0ff','#4f7dff','#3a0a8c']],fire:['Fire',['#fff3a0','#ff9a1f','#e8251f']],ice:['Ice',['#ffffff','#bfe9ff','#5ab3ff']],
  candy:['Candy',['#ff9ad5','#c38bff','#7ad7ff'],1],lime:['Lime',['#f6ff8a','#5fd16a']],glitter:['Glitter'],grunge:['Grunge']};
const PRESETS={none:'None',outline:'Outline',inv_outline:'Inverted outline',bg:'Background',inv_bg:'Inverted background',
  hl:'Line highlight',shadow:'Drop shadow',glow:'Neon glow',d3:'3D',pop:'Pop shadow',
  news:'Breaking',bubble:'Speech bubble',tag:'Sticker tag',glass:'Frosted glass',pill:'Gradient pill',quote:'Quote card',ticket:'Clip note',neonbox:'Neon box',
  chrome:'Chrome',blast:'Blast 3D',double:'Double outline',retro:'Retro shift',aurora:'Aurora glow',
  titlebig:'Big title',counter:'Big number',serifit:'Serif italic',glowserif:'Glow serif',softpill:'Soft pill',label:'Label',hollow:'Hollow',
  neontube:'Neon tube',sticker:'Sticker',marker:'Marker',code:'Code',capbold:'Caption bold',slim:'Slim',headline:'Headline',hand:'Handwritten note',
  px_lines:'Story lines',px_night:'Midnight glow',px_edit:'Editorial',px_ubar:'Sunset pill',px_stack:'Pop card',px_peach:'Ocean glass',px_hlpen:'Highlighter',
  px_gold:'Gold foil',px_echo:'Echo stack',px_long:'Long shadow',px_glitch:'Glitch',px_triple:'Candy stroke',
  bx_lime:'Neon lime',bx_cyber:'Cyber blue',bx_fire:'Fire edge',bx_ice:'Ice block',bx_gold:'Gold rush',bx_candy:'Candy neon',bx_chrome:'Chrome flash'};
/* Styles (Dec 19, free): 7 with a background, 5 without. The editor lists them after Build your own style */
const PRO={px_lines:'bg',px_night:'bg',px_edit:'bg',px_ubar:'bg',px_stack:'bg',px_peach:'bg',px_hlpen:'bg',px_gold:'nobg',px_echo:'nobg',px_long:'nobg',px_glitch:'nobg',px_triple:'nobg',
  bx_lime:'big',bx_cyber:'big',bx_fire:'big',bx_ice:'big',bx_gold:'big',bx_candy:'big',bx_chrome:'big'};
/* Big 3D neon (Pro, Dec 20): huge block letters with a deep 3D side, glowing neon edges and light streaks */
const BIG=new Set(['bx_lime','bx_cyber','bx_fire','bx_ice','bx_gold','bx_candy','bx_chrome']);
/* Premium styles: each one is a recipe for the style engine below (the same engine the style builder uses).
   $1 = text colour, $2 = second colour, both changeable in Colour. */
const PREM={
  news:{box:'rect',fill:'#ffffff',bar:'$2',pad:.42},
  bubble:{box:'bubble',fill:'$2',shc:'rgba(0,0,0,.35)',shb:16,shy:5},
  tag:{box:'rect',fill:'$2',bord:'#111111',bw:7,shc:'#111111',shx:8,shy:8},
  glass:{box:'round',fill:'$2',bop:24,bord:'rgba(255,255,255,.7)',bw:3,shc:'rgba(0,0,0,.25)',shb:22,shy:7},
  pill:{box:'pill',fill:'$2',fill2:'#ff3d8b',shc:'$2',shb:26},
  quote:{box:'round',fill:'#141414',bar:'$2',quote:'$2'},
  ticket:{box:'rect',fill:'#ffffff',bord:'$2',bw:3,dash:1},
  neonbox:{box:'round',fill:'rgba(0,0,0,.35)',bord:'$2',bw:4,bglow:34,glow:30,glc:'$2'},
  chrome:{box:'none',tgs:['#ffffff','#c9ced6','#7d8590','#eef0f3'],ol:10,olc:'$2',shc:'rgba(0,0,0,.6)',shb:12,shy:5},
  blast:{box:'none',tgs:['#fff36b','#ffb21a','#ff6a00'],ol:12,olc:'#111111',d3:14,d3c:'$2'},
  double:{box:'none',ol:10,olc:'#111111',ol2:9,ol2c:'$2'},
  retro:{box:'none',retro:['#00e5ff','$2']},
  aurora:{box:'none',tgs:['#ffffff','$2'],glow:42,glc:'$2',ol:3,olc:'rgba(255,255,255,.75)'},
  /* styles from the motion videos and templates */
  titlebig:{box:'none',ol:5,olc:'#000000',shc:'rgba(0,0,0,.6)',shb:18,shy:6},
  counter:{box:'none',tgs:['#ffffff','$2'],shc:'rgba(0,0,0,.5)',shb:14,shy:4},
  serifit:{box:'none',shc:'rgba(0,0,0,.55)',shb:16,shy:4},
  glowserif:{box:'none',glow:45,glc:'$2'},
  softpill:{box:'pill',fill:'$2',pad:.55,shc:'rgba(0,0,0,.3)',shb:14,shy:4},
  label:{box:'rect',fill:'$2',pad:.35},
  hollow:{box:'none',hollow:1,ol:5,olc:'$1'},
  neontube:{box:'none',glow:60,glc:'$2',ol:2.5,olc:'$2'},
  sticker:{box:'none',ol:4,olc:'#111111',ol2:12,ol2c:'#ffffff',shc:'rgba(0,0,0,.35)',shb:10,shy:5},
  marker:{box:'none',mark:'$2'},
  code:{box:'round',fill:'rgba(10,12,18,.82)',bord:'$2',bw:2.5,pad:.45},
  capbold:{box:'none',ol:22,olc:'#000000'},
  slim:{box:'none',shc:'rgba(0,0,0,.45)',shb:12,shy:3},
  headline:{box:'none',shc:'rgba(0,0,0,.5)',shb:14,shy:4},
  hand:{box:'round',fill:'$2',pad:.4,shc:'rgba(0,0,0,.3)',shb:12,shy:5},
  /* Pro, with background */
  px_lines:{box:'none',lineBox:1,fill:'$2',pad:.32,shc:'rgba(0,0,0,.3)',shb:16,shy:5},
  px_night:{box:'round',fill:'#0d0f1a',fill2:'#2b1760',bord:'$2',bw:2.4,bglow:30,pad:.55,glow:22,glc:'$2'},
  px_edit:{box:'rect',fill:'#fbf4e6',bar:'$2',stack:'#111111',pad:.5},
  px_ubar:{box:'pill',fill:'$2',fill2:'#ff3d8b',pad:.55,shc:'$2',shb:30,shy:6},
  px_stack:{box:'round',fill:'$2',stack:'#111111',bord:'#111111',bw:5,pad:.5},
  px_peach:{box:'round',fill:'$2',fill2:'#7b5cff',bop:90,bord:'rgba(255,255,255,.6)',bw:2.5,pad:.55,shc:'rgba(0,0,0,.3)',shb:22,shy:8},
  px_hlpen:{box:'none',mark:'$2',markH:.84,markY:.42,markTilt:-1.2},
  /* Pro, no background */
  px_gold:{box:'none',tgs:['#fffbe6','#ffd56b','#c48a1c','#7a4f0a','#f5d57a'],ol:3.4,olc:'$2',ol2:2,ol2c:'#f7dc8a',shc:'rgba(0,0,0,.7)',shb:16,shy:6},
  px_echo:{box:'none',echo:3,echoGap:.5,echoc:'$2',ol:2.4,olc:'$2',shc:'rgba(0,0,0,.45)',shb:12,shy:4},
  px_long:{box:'none',longsh:'$2',lsLen:.34},
  px_glitch:{box:'none',glitch:['#00f0ff','$2'],shc:'rgba(0,0,0,.5)',shb:8,shy:2},
  px_triple:{box:'none',tgs:['#ffffff','$1'],ol:6,olc:'#111111',ol2:6,ol2c:'$2',ol3:5,ol3c:'#111111',shc:'rgba(0,0,0,.4)',shb:12,shy:6},
  bx_lime:{neo:1,nd:.17,nc2:'#ff2bd6',side:'#060606',streak:1},
  bx_cyber:{neo:1,nd:.17,nc2:'#8b5cff',side:'#050816',streak:1},
  bx_fire:{neo:1,nd:.17,nc2:'#ff2d2d',side:'#120502',streak:1},
  bx_ice:{neo:1,nd:.15,nc2:'#ffffff',side:'#7fa6d9',streak:1},
  bx_gold:{neo:1,nd:.17,nc2:'#fff1b0',side:'#1a1204',streak:1},
  bx_candy:{neo:1,nd:.17,nc2:'#ffe14f',side:'#14041a',streak:1},
  bx_chrome:{neo:1,nd:.15,nc2:'#2a7bff',side:'#2b2f36',streak:1,tgs:['#f4f6f9','#9aa3ad','#ffffff','#6b7480']},};
/* font and letter case each of those styles starts with (you can still change them in Font) */
const PREMFONT={titlebig:{font:'anton',caps:1},counter:{font:'anton'},serifit:{font:'playfair',ital:1},glowserif:{font:'playfair',ital:1},
  softpill:{font:'classic'},label:{font:'classic',caps:1},hollow:{font:'anton',caps:1},neontube:{font:'classic'},sticker:{font:'luckiest'},
  marker:{font:'classic'},code:{font:'jbmono'},capbold:{font:'anton',caps:1},slim:{font:'intertight'},headline:{font:'instrument'},hand:{font:'patrick'},
  px_lines:{font:'classic'},px_night:{font:'intertight'},px_edit:{font:'instrument'},px_ubar:{font:'poppins'},px_stack:{font:'archivo'},px_peach:{font:'poppins'},px_hlpen:{font:'classic'},
  px_gold:{font:'abril'},px_echo:{font:'anton',caps:1},px_long:{font:'archivo',caps:1},px_glitch:{font:'bebas',caps:1},px_triple:{font:'titan'},
  bx_lime:{font:'archivo',caps:1},bx_cyber:{font:'xl_dela',caps:1},bx_fire:{font:'xl_bowlby',caps:1},bx_ice:{font:'archivo',caps:1},bx_gold:{font:'anton',caps:1},bx_candy:{font:'titan',caps:1},bx_chrome:{font:'xl_shoulders',caps:1}};
const PREMDEF={news:['#111111','#e0301e'],bubble:['#111111','#ffffff'],tag:['#111111','#ffd23f'],glass:['#ffffff','#ffffff'],pill:['#ffffff','#7b5cff'],quote:['#ffffff','#ffd23f'],
  ticket:['#111111','#111111'],neonbox:['#ffffff','#00e5ff'],chrome:['#ffffff','#1b1f27'],blast:['#ffd23f','#7a1a00'],double:['#ffe600','#ffffff'],retro:['#ffffff','#ff2bd6'],aurora:['#ffffff','#b06bff'],
  titlebig:['#ffffff','#000000'],counter:['#ffffff','#ffd23f'],serifit:['#ffffff','#000000'],glowserif:['#ffffff','#ff7a59'],softpill:['#111111','#ffffff'],
  label:['#111111','#ffd23f'],hollow:['#ffffff','#000000'],neontube:['#ffffff','#ff2bd6'],sticker:['#ffd23f','#ffffff'],marker:['#111111','#c4fb54'],
  code:['#7ff0ff','#7ff0ff'],capbold:['#ffffff','#000000'],slim:['#ffffff','#000000'],headline:['#ffffff','#000000'],hand:['#111111','#fef6c8'],
  px_lines:['#111111','#ffffff'],px_night:['#ffffff','#9b6bff'],px_edit:['#1a1a1a','#e2552b'],px_ubar:['#ffffff','#ff9a1f'],px_stack:['#111111','#ffd23f'],px_peach:['#ffffff','#00c2ff'],px_hlpen:['#111111','#ffe55c'],
  px_gold:['#ffffff','#2b1a03'],px_echo:['#ffffff','#ffd23f'],px_long:['#ffd23f','#5b1a8a'],px_glitch:['#ffffff','#ff2a6d'],px_triple:['#ffb3e6','#ffd23f'],
  bx_lime:['#1c1e20','#b6ff2e'],bx_cyber:['#0e1424','#22e6ff'],bx_fire:['#22140c','#ff8a00'],bx_ice:['#eaf3ff','#3fa0ff'],bx_gold:['#221a0a','#ffcc33'],bx_candy:['#2a0b2e','#ff4fd8'],bx_chrome:['#d9dee5','#ff2a4a']};
const PDEF={custom:['#ffffff','#000000'],outline:['#ffffff','#000000'],inv_outline:['#000000','#ffffff'],bg:['#ffffff','#000000'],inv_bg:['#000000','#ffffff'],hl:['#000000','#ffd23f'],shadow:['#ffffff','#000000'],glow:['#ffffff','#5b8cff'],d3:['#ffffff','#e8333a'],pop:['#ffd23f','#e8333a']};
Object.assign(PDEF,PREMDEF);
const LEGACY={classic:['outline',null,'#000000'],box:['bg',null,'rgba(0,0,0,.78)'],yellow:['outline','#ffd23f','#000000'],red:['bg',null,'#e0301e']};
let loaded=false;
function loadFonts(){if(loaded)return;loaded=true;const fams=['Inter:wght@400;700;900','Poppins:wght@400;600;800;900','Lilita+One','Bowlby+One','Dela+Gothic+One','League+Gothic','Big+Shoulders+Display:wght@900','Montserrat:wght@400;700;900','DM+Sans:wght@400;700',
  'IBM+Plex+Sans:wght@400;600;700','Anton','Bebas+Neue','Archivo+Black','Oswald:wght@500;700','Titan+One','Righteous','Bungee','Monoton','Press+Start+2P','Lobster',
  'Bangers','Luckiest+Guy','Fredoka:wght@500;700','Permanent+Marker','Caveat:wght@700','Playfair+Display:ital,wght@0,700;0,800;1,700','Cormorant+Garamond:wght@600;700',
  'DM+Serif+Display','Abril+Fatface','Great+Vibes','IBM+Plex+Mono:wght@500;700','Space+Mono:wght@400;700','Inter+Tight:wght@600;800','Instrument+Serif:ital@0;1','Patrick+Hand','JetBrains+Mono:wght@500;700','Bricolage+Grotesque:opsz,wght@12..96,400;12..96,800'];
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
    cs:it.cs||null,tex:it.tex||'none',ow:it.ow==null?16:it.ow,ls:it.ls||0,lh:it.lh||122,align:it.align||'center',wt:it.wt||0,ital:!!it.ital,caps:!!it.caps,op:it.op2==null?100:it.op2,olc:it.olc||'',bgc:it.bgc||''}}
function fontStr(lk,fs){const f=FONTS[lk.font];return (lk.ital?'italic ':'')+(lk.wt||f[1])+' '+Math.round(fs)+'px "'+f[0]+'", system-ui, sans-serif'}
function lineW(ctx,s,ls){return ctx.measureText(s).width+Math.max(0,s.length-1)*ls}
/* letter effects: when CH.fn is set, every letter is drawn on its own with the move CH.fn gives it
   (rolling, slots, rings). CH.fn(i,ch,x,y,w) returns {dx,dy,sx,sy,r,a,col,ch,blur,glow,gc} or a list of them. */
const CH={fn:null,base:0,offs:null};
function chOne(ctx,o,c,x,y,w,mode){if(!o||!(o.a==null||o.a>.003))return;ctx.save();ctx.translate(x+(o.dx||0),y+(o.dy||0));if(o.r)ctx.rotate(o.r);
  const sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy;ctx.scale(Math.abs(sx)<.02?(sx<0?-.02:.02):sx,Math.abs(sy)<.02?(sy<0?-.02:.02):sy);if(o.a!=null)ctx.globalAlpha*=o.a;
  if(o.col&&mode!=='s')ctx.fillStyle=o.col;if(o.blur>.3)ctx.filter='blur('+o.blur.toFixed(1)+'px)';if(o.glow){ctx.shadowColor=o.gc||'#fff';ctx.shadowBlur=o.glow;ctx.shadowOffsetX=ctx.shadowOffsetY=0}
  const t=o.ch||c,tw=o.ch?ctx.measureText(t).width:w;mode==='s'?ctx.strokeText(t,-tw/2,0):ctx.fillText(t,-tw/2,0);ctx.restore()}
function chLine(ctx,s,x,y,ls,mode){let cx=x,k=0;for(const c of s){const w=ctx.measureText(c).width;if(c!==' '){const o=CH.fn(CH.base+k,c,cx+w/2,y,w);if(Array.isArray(o))o.forEach(q=>chOne(ctx,q,c,cx+w/2,y,w,mode));else chOne(ctx,o,c,cx+w/2,y,w,mode)}k++;cx+=w+ls}}
function chStart(lines){if(!CH.fn)return;let n=0;CH.offs=lines.map(l=>{const a=n;n+=[...l].length+1;return a});CH.base=0}
function chAt(i){if(CH.fn&&CH.offs)CH.base=CH.offs[i]||0}
function withChars(fn,f){CH.fn=fn;try{return f()}finally{CH.fn=null;CH.offs=null}}
function drawLine(ctx,s,x,y,ls,mode){if(CH.fn){chLine(ctx,s,x,y,ls,mode);return}if(!ls){mode==='s'?ctx.strokeText(s,x,y):ctx.fillText(s,x,y);return}let cx=x;for(const ch of s){mode==='s'?ctx.strokeText(ch,cx,y):ctx.fillText(ch,cx,y);cx+=ctx.measureText(ch).width+ls}}
/* draw wrapped lines centred on (0,0) of ctx. full = all lines (for box size), lines = visible lines (typewriter) */
function paint(ctx,lk,fs,full,lines){if(PREM[lk.p]||lk.p==='custom'){let cs=lk.p==='custom'?(lk.cs||{}):PREM[lk.p];
    /* Colour > Outline and Colour > Background work on every style */
    if(cs.neo&&lk.olc){cs=Object.assign({},cs);cs.nc2=lk.olc==='none'?'$2':lk.olc;lk=Object.assign({},lk,{olc:''})}
    if(lk.olc||lk.bgc){cs=Object.assign({},cs);
      if(lk.olc==='none'){delete cs.ol;delete cs.ol2;delete cs.ol3}else if(lk.olc){cs.ol=Math.max(1.5,lk.ow||16);cs.olc=lk.olc}
      if(lk.bgc==='none'){cs.box='none';delete cs.lineBox;delete cs.mark}else if(lk.bgc){if(!cs.box||cs.box==='none'){if(!cs.lineBox){cs.box='round';cs.pad=cs.pad||.45}}cs.fill=lk.bgc;delete cs.fill2;cs.bop=100}}
    return paintCS(ctx,lk,fs,full,lines,cs)}const ls=lk.ls*fs/100,lh=fs*lk.lh/100,pad=fs*.35;let maxw=0;full.forEach(x=>maxw=Math.max(maxw,lineW(ctx,x,ls)));
  const bw=maxw+pad*2,bh=full.length*lh+pad*1.2,top=-(lines.length*lh)/2+lh/2,p=lk.p;ctx.textAlign='left';ctx.textBaseline='middle';
  const xs=l=>{const w=lineW(ctx,l,ls);return lk.align==='left'?-maxw/2:lk.align==='right'?maxw/2-w:-w/2};
  ctx.globalAlpha*=lk.op/100;
  if(((p==='bg'||p==='inv_bg')&&lk.bgc!=='none')||(lk.bgc&&lk.bgc!=='none')){let lw=0;lines.forEach(x=>lw=Math.max(lw,lineW(ctx,x,ls)));const w2=lw+pad*2,h2=lines.length*lh+pad*1.2;ctx.fillStyle=lk.bgc&&lk.bgc!=='none'?lk.bgc:lk.col2;
    const ox=lk.align==='left'?-maxw/2-pad:lk.align==='right'?maxw/2-lw-pad:-w2/2;rrp(ctx,ox,-h2/2,w2,h2,fs*.25);ctx.fill()}
  if(p==='hl'){ctx.fillStyle=lk.col2;lines.forEach((l,i)=>{const w=lineW(ctx,l,ls);rrp(ctx,xs(l)-pad*.6,top+i*lh-lh*.48,w+pad*1.2,lh*.96,fs*.16);ctx.fill()})}
  const fs2=fill(ctx,lk.tex,lk.col,-maxw/2,top-lh/2,maxw,lines.length*lh);
  chStart(lines);lines.forEach((l,i)=>{chAt(i);const x=xs(l),y=top+i*lh;ctx.lineJoin='round';ctx.miterLimit=2;
    if(((p==='outline'||p==='inv_outline')&&lk.olc!=='none')||(lk.olc&&lk.olc!=='none')){ctx.lineWidth=Math.max(2,fs*lk.ow/100);ctx.strokeStyle=lk.olc&&lk.olc!=='none'?lk.olc:lk.col2;drawLine(ctx,l,x,y,ls,'s')}
    if(p==='d3'){const n=Math.max(2,Math.round(fs*.08));ctx.fillStyle=lk.col2;for(let k=n;k>0;k--)drawLine(ctx,l,x+k*.7,y+k,ls,'f')}
    if(p==='pop'){ctx.fillStyle=lk.col2;drawLine(ctx,l,x+fs*.07,y+fs*.07,ls,'f');ctx.lineWidth=Math.max(2,fs*.06);ctx.strokeStyle='#000';drawLine(ctx,l,x+fs*.07,y+fs*.07,ls,'s')}
    ctx.save();
    if(p==='shadow'){ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=fs*.18;ctx.shadowOffsetY=fs*.06}
    if(p==='glow'){ctx.shadowColor=lk.col2;ctx.shadowBlur=fs*.45;ctx.fillStyle=fs2;drawLine(ctx,l,x,y,ls,'f');ctx.shadowBlur=fs*.2}
    if(p==='pop'){ctx.lineWidth=Math.max(2,fs*.06);ctx.strokeStyle='#000';drawLine(ctx,l,x,y,ls,'s')}
    ctx.fillStyle=fs2;drawLine(ctx,l,x,y,ls,'f');ctx.restore();
    if(lk.tex==='silver'||lk.tex==='gold'){ctx.save();ctx.globalAlpha*=.35;ctx.lineWidth=Math.max(1,fs*.02);ctx.strokeStyle='#ffffff';drawLine(ctx,l,x,y-fs*.015,ls,'s');ctx.restore()}});
  return [bw,bh]}

/* Big 3D neon letters: dark textured face, deep 3D side, glowing two-colour neon rim, light streaks and sparks */
function neoStreaks(ctx,cs,lk,tw,th,fs){const seed=[...lines0(lk)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);let sd=seed||7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  ctx.save();ctx.globalCompositeOperation='lighter';const R=Math.max(tw,th)*.75;
  for(let i=0;i<7;i++){const cx=(rn()-.5)*tw*1.1,cy=(rn()-.5)*th*1.2,len=R*(.6+rn()*.8),a=-.75+(rn()-.5)*.25,c=i%3===2?cs.nc2:lk.col2;
    const x1=cx-Math.cos(a)*len/2,y1=cy-Math.sin(a)*len/2,x2=cx+Math.cos(a)*len/2,y2=cy+Math.sin(a)*len/2,gr=ctx.createLinearGradient(x1,y1,x2,y2);
    gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,c);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.strokeStyle=gr;ctx.globalAlpha=.35+rn()*.4;ctx.lineWidth=Math.max(1,fs*(.008+rn()*.02));
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  for(let i=0;i<26;i++){ctx.globalAlpha=.4+rn()*.6;ctx.fillStyle=rn()<.5?lk.col2:cs.nc2;const r=fs*(.006+rn()*.016);ctx.beginPath();ctx.arc((rn()-.5)*tw*1.25,(rn()-.5)*th*1.3,r,0,7);ctx.fill()}
  ctx.restore()}
function lines0(lk){return String(lk._txt||'neon')}
function neoLine(ctx,l,x,y,ls,fs,cs,lk,fillS,tw){const g=Math.max(.3,Math.min(3,(lk.ow==null?16:lk.ow)/16)),n=Math.max(3,Math.round(fs*(cs.nd||.16))),dx=-.62,dy=.5,c1=lk.col2,c2=cs.nc2||lk.col2;
  ctx.lineJoin='round';ctx.miterLimit=2;
  // 3D side
  ctx.save();ctx.fillStyle=cs.side||'#000';for(let k=n;k>0;k--)drawLine(ctx,l,x+k*dx,y+k*dy,ls,'f');
  ctx.lineWidth=Math.max(1,fs*.012);ctx.strokeStyle=c2;ctx.shadowColor=c2;ctx.shadowBlur=fs*.12*g;drawLine(ctx,l,x+n*dx,y+n*dy,ls,'s');ctx.restore();
  // outer glow rim (two colours)
  const rim=ctx.createLinearGradient(-tw/2,0,tw/2,0);rim.addColorStop(0,c1);rim.addColorStop(.3,c2);rim.addColorStop(.55,c1);rim.addColorStop(.85,c1);rim.addColorStop(1,c2);
  ctx.save();ctx.strokeStyle=rim;ctx.shadowColor=c1;ctx.shadowBlur=fs*.45*g;ctx.lineWidth=Math.max(2,fs*.05*g);drawLine(ctx,l,x,y,ls,'s');ctx.shadowBlur=fs*.18*g;drawLine(ctx,l,x,y,ls,'s');ctx.restore();
  // textured face
  ctx.save();ctx.fillStyle=lk.tex&&lk.tex!=='none'?fillS:cs.tgs?fillS:pattern(ctx,'grunge',lk.col);drawLine(ctx,l,x,y,ls,'f');
  ctx.globalAlpha*=.16;ctx.lineWidth=Math.max(1,fs*.012);ctx.strokeStyle='#ffffff';drawLine(ctx,l,x+fs*.006,y+fs*.01,ls,'s');ctx.restore();
  // hot core of the neon tube
  ctx.save();ctx.strokeStyle=rim;ctx.lineWidth=Math.max(1.2,fs*.02*Math.min(g,1.6));drawLine(ctx,l,x,y,ls,'s');ctx.globalAlpha*=.75;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.6,fs*.006);drawLine(ctx,l,x,y,ls,'s');ctx.restore()}
/* ---------- style engine: boxes, borders, shadows, outlines, 3D, glow, gradients and pictures ---------- */
const imgCache={};
function csImg(src){if(!src)return null;let im=imgCache[src];if(!im){im=imgCache[src]=new Image();im.onload=()=>{try{if(window.draw)window.draw()}catch(e){}};im.src=src}return im.complete&&im.naturalWidth?im:null}
function paintCS(ctx,lk,fs,full,lines,cs0){const sub=v=>v==='$1'?lk.col:v==='$2'?lk.col2:v;const cs={};for(const k in cs0)cs[k]=Array.isArray(cs0[k])?cs0[k].map(sub):sub(cs0[k]);
  const ls=lk.ls*fs/100,lh=fs*lk.lh/100,box=cs.box||'none',pad=box==='none'&&!cs.lineBox?fs*.12:fs*(cs.pad||.45);let tw=0;full.forEach(x=>tw=Math.max(tw,lineW(ctx,x,ls)));const th=full.length*lh;
  const im=csImg(cs.img),ipos=cs.ipos||'left',gap=fs*.3;let iw=0,ih=0;if(im){ih=fs*(cs.isz||220)/100;iw=ih*im.naturalWidth/im.naturalHeight}
  let cw=tw,ch=th,tx=0,ty=0,ix=0,iy=0;
  if(im){if(ipos==='left'||ipos==='right'){cw=iw+gap+tw;ch=Math.max(ih,th);tx=(ipos==='left'?1:-1)*(iw+gap)/2;ix=ipos==='left'?-cw/2:cw/2-iw;iy=-ih/2}
    else if(ipos==='top'){cw=Math.max(iw,tw);ch=ih+gap+th;ty=(ih+gap)/2;ix=-iw/2;iy=-ch/2}
    else{cw=Math.max(iw,tw);ch=Math.max(ih,th);ix=-iw/2;iy=-ih/2}}
  const bw=cw+pad*2+(cs.bar?fs*.22:0),bh=ch+pad*1.3,bx=-bw/2,by=-bh/2;if(cs.bar)tx+=fs*.11,ix+=fs*.11;
  ctx.globalAlpha*=lk.op/100;ctx.textAlign='left';ctx.textBaseline='middle';
  const shadow=on=>{if(on&&(cs.shb||cs.shx||cs.shy)){ctx.shadowColor=cs.shc||'rgba(0,0,0,.5)';ctx.shadowBlur=fs*(cs.shb||0)/100;ctx.shadowOffsetX=fs*(cs.shx||0)/100;ctx.shadowOffsetY=fs*(cs.shy||0)/100}else{ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0}};
  const shape=()=>{const r=box==='rect'?fs*.06:box==='pill'?bh/2:fs*.3;rrp(ctx,bx,by,bw,bh,r);
    if(box==='bubble'){ctx.moveTo(bx+bw*.18,by+bh-1);ctx.lineTo(bx+bw*.12,by+bh+fs*.45);ctx.lineTo(bx+bw*.32,by+bh-1);ctx.closePath()}};
  if(box!=='none'&&cs.stack){ctx.save();ctx.fillStyle=cs.stack;ctx.translate(fs*.13,fs*.13);shape();ctx.fill();ctx.restore()}
  if(box!=='none'){ctx.save();shadow(true);
    if(cs.bglow){ctx.shadowColor=cs.bord||cs.glc||'#fff';ctx.shadowBlur=fs*cs.bglow/100;ctx.shadowOffsetX=ctx.shadowOffsetY=0}
    let f=cs.fill||'#000000';if(cs.fill2){const gr=ctx.createLinearGradient(bx,0,bx+bw,0);gr.addColorStop(0,f);gr.addColorStop(1,cs.fill2);f=gr}
    ctx.globalAlpha*=(cs.bop==null?100:cs.bop)/100;ctx.fillStyle=f;shape();ctx.fill();ctx.globalAlpha/=(cs.bop==null?100:cs.bop)/100||1;
    if(cs.bw){ctx.lineWidth=Math.max(1,fs*cs.bw/100);ctx.strokeStyle=cs.bord||'#ffffff';if(cs.dash)ctx.setLineDash([fs*.16,fs*.11]);shape();ctx.stroke();ctx.setLineDash([])}
    if(cs.bbar){ctx.save();shape();ctx.clip();ctx.fillStyle=cs.bbar;ctx.fillRect(bx,by+bh-fs*.13,bw,fs*.13);ctx.restore()}
    ctx.restore();
    if(cs.bar){ctx.fillStyle=cs.bar;rrp(ctx,bx,by,fs*.22,bh,fs*.04);ctx.fill()}
    if(cs.quote){ctx.save();ctx.fillStyle=cs.quote;ctx.font='900 '+Math.round(fs*1.5)+'px Georgia,serif';ctx.textBaseline='top';ctx.fillText('\u201C',bx+fs*.35,by-fs*.38);ctx.restore()}}
  if(im){ctx.save();if(box==='none')shadow(true);try{ctx.drawImage(im,ix,iy,iw,ih)}catch(e){}ctx.restore()}
  ctx.save();ctx.translate(tx,ty);
  const top=-(lines.length*lh)/2+lh/2,xs=l=>{const w=lineW(ctx,l,ls);return lk.align==='left'?-tw/2:lk.align==='right'?tw/2-w:-w/2};
  let fillS=lk.col;if(lk.tex&&lk.tex!=='none')fillS=fill(ctx,lk.tex,lk.col,-tw/2,top-lh/2,tw,lines.length*lh);
  else if(cs.tgs||cs.tg){const st=cs.tgs||[lk.col,cs.tg],gr=ctx.createLinearGradient(0,top-lh/2,0,top-lh/2+lines.length*lh);st.forEach((c,i)=>gr.addColorStop(i/(st.length-1),c));fillS=gr}
  if(cs.lineBox){ctx.save();shadow(true);ctx.fillStyle=cs.fill||'#ffffff';lines.forEach((l,i)=>{const w=lineW(ctx,l,ls),y=top+i*lh;rrp(ctx,xs(l)-pad,y-lh/2-fs*.02,w+pad*2,lh+fs*.04,fs*.22);ctx.fill()});ctx.restore()}
  if(cs.mark){ctx.save();ctx.fillStyle=cs.mark;const mh=cs.markH||.42,my=cs.markY==null?.02:cs.markY;lines.forEach((l,i)=>{const w=lineW(ctx,l,ls),y=top+i*lh;ctx.save();if(cs.markTilt){ctx.translate(xs(l)+w/2,y);ctx.rotate(cs.markTilt*Math.PI/180);ctx.translate(-(xs(l)+w/2),-y)}rrp(ctx,xs(l)-fs*.1,y-lh*my,w+fs*.2,lh*mh,fs*.06);ctx.fill();ctx.restore()});ctx.restore()}
  if(cs.neo&&cs.streak){lk._txt=full.join(' ');neoStreaks(ctx,cs,lk,tw,th,fs)}
  chStart(lines);lines.forEach((l,i)=>{chAt(i);const x=xs(l),y=top+i*lh;ctx.lineJoin='round';ctx.miterLimit=2;
    if(cs.neo){neoLine(ctx,l,x,y,ls,fs,cs,lk,fillS,tw);return}
    const ga=ctx.globalAlpha;
    if(cs.longsh){const n=Math.max(4,Math.round(fs*(cs.lsLen||.3)));ctx.save();ctx.fillStyle=cs.longsh;for(let k=n;k>0;k--){ctx.globalAlpha=ga*(1-k/(n+1))*.9;drawLine(ctx,l,x+k*.8,y+k*.8,ls,'f')}ctx.restore()}
    if(cs.echo){ctx.save();ctx.lineWidth=Math.max(1.4,fs*.034);ctx.strokeStyle=cs.echoc||lk.col;for(let k=cs.echo;k>0;k--){ctx.globalAlpha=ga*Math.max(.2,.95-k*.22);drawLine(ctx,l,x,y+k*fs*(cs.echoGap||.24),ls,'s')}ctx.restore()}
    if(cs.glitch){ctx.save();ctx.globalAlpha=ga*.9;ctx.fillStyle=cs.glitch[0];drawLine(ctx,l,x-fs*.06,y-fs*.012,ls,'f');ctx.fillStyle=cs.glitch[1];drawLine(ctx,l,x+fs*.06,y+fs*.014,ls,'f');ctx.restore()}
    if(cs.retro){ctx.fillStyle=cs.retro[0];drawLine(ctx,l,x-fs*.055,y-fs*.03,ls,'f');ctx.fillStyle=cs.retro[1];drawLine(ctx,l,x+fs*.055,y+fs*.03,ls,'f')}
    if(cs.d3){const n=Math.max(2,Math.round(fs*cs.d3/100));ctx.fillStyle=cs.d3c||'#000';ctx.lineWidth=Math.max(2,fs*(cs.ol||0)/100);ctx.strokeStyle=cs.d3c||'#000';
      for(let k=n;k>0;k--){drawLine(ctx,l,x+k*.55,y+k,ls,'f');if(cs.ol)drawLine(ctx,l,x+k*.55,y+k,ls,'s')}}
    if(cs.ol3){ctx.lineWidth=fs*((cs.ol||0)+(cs.ol2||0)*2+cs.ol3*2)/100;ctx.strokeStyle=cs.ol3c||'#000';drawLine(ctx,l,x,y,ls,'s')}
    if(cs.ol2){ctx.lineWidth=fs*((cs.ol||0)+cs.ol2*2)/100;ctx.strokeStyle=cs.ol2c||'#fff';drawLine(ctx,l,x,y,ls,'s')}
    ctx.save();if(box==='none'&&!cs.d3&&!im)shadow(true);
    if(cs.ol){ctx.lineWidth=Math.max(1.5,fs*cs.ol/100);ctx.strokeStyle=cs.olc||'#000';drawLine(ctx,l,x,y,ls,'s');ctx.shadowColor='transparent'}
    if(cs.glow&&!cs.hollow){ctx.shadowColor=cs.glc||'#fff';ctx.shadowBlur=fs*cs.glow/100;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.fillStyle=fillS;drawLine(ctx,l,x,y,ls,'f')}
    if(!cs.hollow){ctx.fillStyle=fillS;drawLine(ctx,l,x,y,ls,'f')}ctx.restore();
    if(cs.glitch){ctx.save();ctx.beginPath();ctx.rect(-tw,y-fs*.06,tw*2+fs,fs*.1);ctx.clip();ctx.globalAlpha=ga*.95;ctx.fillStyle=cs.glitch[0];drawLine(ctx,l,x+fs*.08,y,ls,'f');ctx.restore()}});
  ctx.restore();return [bw+(cs.neo?fs*(cs.nd||.16)*1.4:0)+(cs.longsh?fs*(cs.lsLen||.3)*1.6:0),bh+(cs.neo?fs*(cs.nd||.16)*1.2:0)+(box==='bubble'?fs*.45:0)+(cs.echo?cs.echo*fs*(cs.echoGap||.24)*2:0)+(cs.longsh?fs*(cs.lsLen||.3)*1.6:0)]}
/* small picture of a style for the picker */
const tileCache={};
function styleTile(k,cs,c1,c2){const key=k+JSON.stringify(cs||'')+c1+c2;if(tileCache[key])return tileCache[key];const c=document.createElement('canvas');c.width=240;c.height=120;const x=c.getContext('2d');
  x.fillStyle='#3a3f4b';x.fillRect(0,0,240,120);const pf=PREMFONT[k]||{};const lk={p:k,font:pf.font||'classic',ital:!!pf.ital,col:c1||(PDEF[k]||PDEF.none)[0],col2:c2||(PDEF[k]||PDEF.none)[1],tex:'none',ow:16,ls:0,lh:122,align:'center',wt:0,op:100,cs};
  const fs=34;x.font=fontStr(lk,fs);x.translate(120,58);const t=pf.caps?'AA TEXT':'Aa Text';try{paint(x,lk,fs,[t],[t])}catch(e){}
  const url=c.toDataURL();let ready=true;try{ready=document.fonts.check(fontStr(lk,fs))&&document.fonts.status==='loaded'}catch(e){}if(ready)tileCache[key]=url;return url}
function rrp(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
/* little preview tiles for the style picker */
function presetCss(k){return {none:'color:#8b93a8;font-weight:500',outline:'color:#fff;-webkit-text-stroke:1.2px #000;paint-order:stroke;text-shadow:0 0 1px #000',inv_outline:'color:#000;-webkit-text-stroke:1.2px #fff;paint-order:stroke',
  bg:'background:#000;color:#fff;padding:6px 12px;border-radius:8px',inv_bg:'background:#fff;color:#000;padding:6px 12px;border-radius:8px',
  hl:'background:#ffd23f;color:#000;padding:2px 8px;border-radius:5px;box-decoration-break:clone',shadow:'color:#fff;text-shadow:0 3px 8px rgba(0,0,0,.9)',glow:'color:#fff;text-shadow:0 0 8px #5b8cff,0 0 16px #5b8cff',
  d3:'color:#fff;text-shadow:1px 1px 0 #e8333a,2px 2px 0 #e8333a,3px 3px 0 #e8333a',pop:'color:#ffd23f;-webkit-text-stroke:1px #000;text-shadow:3px 3px 0 #e8333a'}[k]||''}
function texCss(k){const t=TEX[k];if(!t||!t[1])return k==='glitter'?'background:#d9c6ff radial-gradient(#fff 1px,transparent 1.4px) 0 0/6px 6px':k==='grunge'?'background:#c9c3b6':'background:#2a2f3a';
  return 'background:linear-gradient('+(t[2]?'90deg':'180deg')+','+t[1].join(',')+')'}
window.TK={BIG,PRO,withChars,PREM,PREMFONT,styleTile,PDEF,FONTS,SWATCH,TEX,PRESETS,loadFonts,fill,look,fontStr,paint,lineW,presetCss,texCss};
})();
