/* Umacut Football Contents: matchday, results, line-ups, stats & tables, transfers & rankings.
   Every element is a movable block. Team badges and player photos are the user's own uploads;
   without them we draw neutral generated badges and player silhouettes. */
(function(){
const U=()=>W/1080;
/* ---------- team colours (kit colours only, no logos) ---------- */
const KITS={arsenal:['#db0007','#ffffff'],liverpool:['#c8102e','#00b2a9'],chelsea:['#034694','#ffffff'],'man city':['#6cabdd','#1c2c5b'],'manchester city':['#6cabdd','#1c2c5b'],
 'man united':['#da291c','#fbe122'],'manchester united':['#da291c','#fbe122'],'man utd':['#da291c','#fbe122'],tottenham:['#ffffff','#132257'],spurs:['#ffffff','#132257'],newcastle:['#241f20','#ffffff'],
 everton:['#003399','#ffffff'],'aston villa':['#670e36','#95bfe5'],brighton:['#0057b8','#ffffff'],brentford:['#e30613','#ffffff'],'west ham':['#7a263a','#1bb1e7'],fulham:['#ffffff','#000000'],
 'crystal palace':['#1b458f','#c4122e'],bournemouth:['#da291c','#000000'],wolves:['#fdb913','#231f20'],leeds:['#ffffff','#1d428a'],'leeds united':['#ffffff','#1d428a'],sunderland:['#eb172b','#ffffff'],
 'nottingham forest':['#dd0000','#ffffff'],barcelona:['#a50044','#004d98'],'real madrid':['#ffffff','#febe10'],'atletico madrid':['#cb3524','#272e61'],'atlético madrid':['#cb3524','#272e61'],
 'bayern':['#dc052d','#0066b2'],'bayern munich':['#dc052d','#0066b2'],dortmund:['#fde100','#000000'],psg:['#004170','#da291c'],'paris saint-germain':['#004170','#da291c'],juventus:['#000000','#ffffff'],
 inter:['#0068a8','#000000'],milan:['#fb090b','#000000'],'ac milan':['#fb090b','#000000'],napoli:['#12a0d7','#ffffff'],roma:['#8e1f2f','#f0bc42'],lazio:['#87d8f7','#ffffff'],ajax:['#d2122e','#ffffff'],
 celtic:['#018749','#ffffff'],rangers:['#1b458f','#ffffff'],nigeria:['#008751','#ffffff'],ghana:['#ce1126','#fcd116'],england:['#ffffff','#cf081f'],brazil:['#ffdf00','#009c3b'],argentina:['#75aadb','#ffffff'],france:['#002395','#ed2939']};
/* the made-up clubs used in the sample text get proper team colours too */
Object.assign(KITS,{northbank:KITS.arsenal,westbridge:KITS.chelsea,'harbour town':KITS.liverpool,'skyline city':KITS['man city'],'redvale united':KITS['man united'],lilyford:KITS.tottenham,northgate:KITS.newcastle,
 everdale:KITS.everton,hillcrest:KITS['aston villa'],seagate:KITS.brighton,beeston:KITS.brentford,glasshouse:KITS['crystal palace'],cliffside:KITS.bournemouth,whitmore:KITS.leeds,blackrock:KITS.sunderland,
 'ciudad azul':KITS.barcelona,'royal castilla':KITS['real madrid'],'atlas club':KITS['atletico madrid'],alpenwald:KITS.bayern,ruhrstadt:KITS.dortmund,'lumière':KITS.psg,bianconera:KITS.juventus,
 lombardi:KITS.inter,'milano rossa':KITS.milan,vesuvio:KITS.napoli});
function hashc(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
function kit(name){const k=String(name||'').toLowerCase().trim();if(KITS[k])return KITS[k];const h=hashc(k),a=h%360;return ['hsl('+a+',62%,42%)','hsl('+((a+180)%360)+',70%,88%)']}
const ini=n=>String(n||'?').replace(/\b(fc|cf|afc|sc)\b/gi,'').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase()||'?';
/* shared badge store: uploading a badge once makes it appear in every football design */
const BADGE=window.UMA_BADGES=window.UMA_BADGES||{};
const bkey=n=>'crest:'+String(n||'').toLowerCase().trim();
function crest(name,cx,cy,r){const im=BADGE[bkey(name)]||(T.im&&T.im[bkey(name)]);g.save();
 if(im){const s=Math.min(r*2/im.width,r*2/im.height);g.drawImage(im,cx-im.width*s/2,cy-im.height*s/2,im.width*s,im.height*s);g.restore();return}
 const [c1,c2]=kit(name);g.beginPath();g.moveTo(cx-r*.82,cy-r*.9);g.lineTo(cx+r*.82,cy-r*.9);g.lineTo(cx+r*.82,cy+r*.1);g.quadraticCurveTo(cx+r*.8,cy+r*.72,cx,cy+r);g.quadraticCurveTo(cx-r*.8,cy+r*.72,cx-r*.82,cy+r*.1);g.closePath();
 g.fillStyle=c1;g.fill();g.save();g.clip();g.fillStyle=c2;g.globalAlpha=.9;g.fillRect(cx-r,cy-r*.9,r,r*.28);g.fillRect(cx,cy-r*.62,r,r*.28);g.restore();
 g.lineWidth=Math.max(2,r*.09);g.strokeStyle=c2;g.stroke();g.fillStyle=c2==='#ffffff'||/88%/.test(c2)?'#ffffff':c2;
 const t=ini(name);g.font='800 '+Math.round(r*(t.length>2?.52:.66))+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=r*.12;g.strokeStyle='rgba(0,0,0,.35)';g.strokeText(t,cx,cy+r*.12);g.fillStyle='#fff';g.fillText(t,cx,cy+r*.12);g.restore()}
/* player photo or neutral silhouette */
function media(k){return (T.v&&T.v[k])||(T.im&&T.im[k])}
function person(k,x,y,w,h,col,shape,rad){const m=media(k);g.save();
 if(shpHit(x,y,w,h,.2)){g.beginPath();shapePath(SHP.k,x,y,w,h);g.clip()}else if(shape==='circle'){g.beginPath();g.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,7);g.clip()}else if(rad){rr(x,y,w,h,rad);g.clip()}else{g.beginPath();g.rect(x,y,w,h);g.clip()}
 if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,f=pfit(mw,mh,x,y,w,h,.25);g.drawImage(m,f[0],f[1],f[2],f[3])}
 else{const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(255,255,255,.05)');g.fillStyle=gr;g.fillRect(x,y,w,h);
  const cx=x+w/2,s=Math.min(w,h*.8);g.fillStyle=col||'#9aa3b8';g.globalAlpha=.85;g.beginPath();g.arc(cx,y+h*.4,s*.2,0,7);g.fill();g.beginPath();g.ellipse(cx,y+h*.4+s*.62,s*.42,s*.36,0,Math.PI,0);g.fill();g.globalAlpha=1;plusMark(cx,y+h/2,Math.max(14,Math.min(w,h)*.07))}
 g.restore()}
/* ---------- looks ---------- */
const THEMES={cloud:{a:'#f8f7f3',b:'#ebe9e3',tx:'#17150f',sub:'#6a6458',card:'rgba(0,0,0,.05)',line:'rgba(0,0,0,.12)',acc:'#16a34a'},
 mist:{a:'#f3f6fa',b:'#e1e8f1',tx:'#101828',sub:'#5b6678',card:'rgba(16,24,40,.05)',line:'rgba(16,24,40,.12)',acc:'#2563eb'},
 sand:{a:'#f8f1e5',b:'#eadfc9',tx:'#2a2114',sub:'#7a6b52',card:'rgba(60,40,10,.06)',line:'rgba(60,40,10,.14)',acc:'#d97706'},
 sage:{a:'#f0f5ef',b:'#dce8da',tx:'#13231a',sub:'#566b5d',card:'rgba(10,40,20,.06)',line:'rgba(10,40,20,.13)',acc:'#15803d'},
 blush:{a:'#fbf1f1',b:'#f1dede',tx:'#2a1416',sub:'#82605f',card:'rgba(80,10,20,.05)',line:'rgba(80,10,20,.12)',acc:'#e11d48'},
 sky:{a:'#f0f6fd',b:'#d9e8f8',tx:'#0f1f3a',sub:'#566a8a',card:'rgba(15,40,90,.06)',line:'rgba(15,40,90,.12)',acc:'#0ea5e9'},
 night:{a:'#0b1020',b:'#1b2546',tx:'#ffffff',sub:'#a9b3c9',card:'rgba(255,255,255,.07)',line:'rgba(255,255,255,.14)',acc:'#34d27b'},
 royal:{a:'#0b1f6b',b:'#2347d6',tx:'#ffffff',sub:'#c3d0ff',card:'rgba(255,255,255,.10)',line:'rgba(255,255,255,.2)',acc:'#ffd23f'},
 crimson:{a:'#3a0612',b:'#9b1230',tx:'#ffffff',sub:'#f3c3cc',card:'rgba(255,255,255,.09)',line:'rgba(255,255,255,.18)',acc:'#ffd23f'},
 pitch:{a:'#06210f',b:'#0f5a2a',tx:'#ffffff',sub:'#b8e7c6',card:'rgba(0,0,0,.25)',line:'rgba(255,255,255,.25)',acc:'#d9ff3f'},
 gold:{a:'#0a0a0a',b:'#2a2416',tx:'#ffffff',sub:'#d8c79a',card:'rgba(255,255,255,.06)',line:'rgba(216,183,106,.45)',acc:'#e3b95f'},
 neon:{a:'#050505',b:'#141414',tx:'#ffffff',sub:'#b5b5b5',card:'rgba(255,255,255,.06)',line:'rgba(203,255,61,.35)',acc:'#cbff3d'},
 paper:{a:'#f1ece2',b:'#e4ddd0',tx:'#16130f',sub:'#6f655a',card:'rgba(0,0,0,.05)',line:'rgba(0,0,0,.14)',acc:'#16a34a'},
 sunrise:{a:'#ff5a1f',b:'#ffb020',tx:'#ffffff',sub:'#fff1d6',card:'rgba(0,0,0,.16)',line:'rgba(255,255,255,.3)',acc:'#1b1b1b'}};
const THN={cloud:'Cloud',mist:'Mist',sand:'Sand',sage:'Sage',blush:'Blush',sky:'Sky',night:'Night',royal:'Royal',crimson:'Crimson',pitch:'Pitch',gold:'Gold',neon:'Neon',paper:'Paper',sunrise:'Sunrise'};
const PAT={none:'None',stripes:'Stripes',lights:'Lights',dots:'Dots',rays:'Rays',grid:'Grid'};
function th(s){const t=Object.assign({},THEMES[s.theme]||THEMES.cloud);if(s.acc)t.acc=s.acc;return t}
let BGC=null,BGK='';
function bg(s,t){const p0=media('bg');if(!p0||!p0.videoWidth){const k=[W,H,s.theme,s.pat,s.grainOn,s.dim,s.acc,t.a,t.b,p0?(p0._id||(p0._id=Math.random())):0].join('|');if(k===BGK&&BGC){g.drawImage(BGC,0,0);return}
  const real=g;BGC=BGC||document.createElement('canvas');BGC.width=W;BGC.height=H;BGK=k;const c2=BGC.getContext('2d');bgPaint(c2,s,t);g.drawImage(BGC,0,0);return}bgPaint(g,s,t)}
function bgPaint(g,s,t){const u=U(),gr=g.createLinearGradient(0,0,W*.3,H);gr.addColorStop(0,t.a);gr.addColorStop(1,t.b);g.fillStyle=gr;g.fillRect(0,0,W,H);
 const p=media('bg');if(p){g.save();const mw=p.videoWidth||p.width,mh=p.videoHeight||p.height,sc=Math.max(W/mw,H/mh);g.drawImage(p,(W-mw*sc)/2,(H-mh*sc)/2,mw*sc,mh*sc);g.restore();
  const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(0,0,0,'+(s.dim/100*.4)+')');sh.addColorStop(.55,'rgba(0,0,0,'+(s.dim/100*.55)+')');sh.addColorStop(1,'rgba(0,0,0,'+(s.dim/100)+')');g.fillStyle=sh;g.fillRect(0,0,W,H)}
 g.save();g.globalAlpha=.08;g.strokeStyle=t.tx;g.fillStyle=t.tx;
 if(s.pat==='stripes'){g.lineWidth=u*26;for(let x=-H;x<W;x+=u*90){g.beginPath();g.moveTo(x,0);g.lineTo(x+H*.6,H);g.stroke()}}
 else if(s.pat==='dots'){for(let y=0;y<H;y+=u*28)for(let x=(y/u/28%2)*u*14;x<W;x+=u*28){g.beginPath();g.arc(x,y,u*3,0,7);g.fill()}}
 else if(s.pat==='grid'){g.lineWidth=u*1.5;for(let x=0;x<W;x+=u*60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=u*60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
 else if(s.pat==='rays'){g.globalAlpha=.06;for(let i=0;i<18;i++){g.beginPath();g.moveTo(W/2,-H*.1);g.arc(W/2,-H*.1,H*1.5,Math.PI*(i/18),Math.PI*(i/18)+Math.PI/36);g.fill()}}
 else if(s.pat==='lights'){g.globalAlpha=1;[[.08,.05],[.92,.05]].forEach(([fx,fy])=>{const r=g.createRadialGradient(W*fx,H*fy,0,W*fx,H*fy,W*.45);r.addColorStop(0,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,W,H)})}
 g.restore();
 if(s.grainOn){g.save();g.globalAlpha=.06;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<1400;i++){g.fillStyle=rn()<.5?'#fff':'#000';g.fillRect(rn()*W,rn()*H,u*2,u*2)}g.restore()}}
function title(s,t,y,max){if(!s.title||!s.title.trim())return y;const u=U();const tt=s.caps?s.title.toUpperCase():s.title;
 const fs=fitFont(tt,W-u*120,max||u*130,'Anton',false,u*40);blk('title','Title',u*60,y,W-u*120,fs*1.05,()=>{g.fillStyle=t.tx;g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(tt,W/2,y)});
 let yy=y+fs*1.08;if(s.sub&&s.sub.trim()){blk('sub','Subtitle',u*60,yy,W-u*120,u*50,()=>{g.fillStyle=t.sub;g.font=fnt(u*34,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(s.sub,W/2,yy)});yy+=u*56}return yy}
function tag(k,label,txt,x,y,t,fs){if(!txt)return;const u=U();fs=fs||u*30;g.font=fnt(fs,'Sans',true);const w=g.measureText(txt).width+fs*1.3,h=fs*1.7;
 blk(k,label,x-w/2,y,w,h,()=>{g.fillStyle=t.acc;rr(x-w/2,y,w,h,h/2);g.fill();g.fillStyle=lum(t.acc)>.6?'#111':'#fff';g.font=fnt(fs,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+h/2+fs*.04)})}
function lum(c){const m=String(c).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);if(!m)return .5;return (parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11)/255}
function wm(s,t){if(!s.brand||!s.brand.trim())return;const u=U();blk('brand','Brand',W-u*330,H-u*80,u*300,u*50,()=>{g.fillStyle=t.tx;g.globalAlpha=.75;g.font=fnt(u*28,'Sans',true);g.textAlign='right';g.textBaseline='middle';g.fillText(s.brand,W-u*36,H-u*55);g.globalAlpha=1})}
/* ---------- the "smart fill" reader: understands pasted scores, fixtures, tables, lists and line-ups ---------- */
const P={
 lines:t=>String(t||'').split(/\n|;/).map(l=>l.trim()).filter(Boolean),
 match(l){l=l.replace(/\s+/g,' ').trim();let info='';const bar=l.split(/\s*[|@]\s*/);l=bar[0];info=bar.slice(1).join(' · ');
  let m=l.match(/^(.+?)\s+(\d{1,2})\s*[-–:]\s*(\d{1,2})\s+(.+)$/);if(m)return {h:m[1].trim(),a:m[4].trim(),hs:m[2],as:m[3],info};
  m=l.match(/^(.+?)\s+(?:vs\.?|v\.?|x|-|–)\s+(.+?)(?:\s+(\d{1,2}[:.]\d{2}(?:\s*[ap]m)?))?$/i);if(m)return {h:m[1].trim(),a:m[2].trim(),time:m[3]||'',info};
  m=l.match(/^(.+?)\s+(\d{1,2}[:.]\d{2})\s+(.+)$/);if(m)return {h:m[1].trim(),a:m[3].trim(),time:m[2],info};return null},
 rank(l){l=l.trim();let m=l.match(/^#?(\d{1,3})[.)]?\s+(.+?)\s*[-–:|,]?\s+([€£$₦]?\s?[\d.,]+\s?[a-zA-Z%+']*)$/);if(m)return {n:m[1],name:m[2].replace(/[-–:|,]$/,'').trim(),v:m[3].trim()};
  m=l.match(/^(.+?)\s*[-–:|,]\s*(.+)$/);if(m)return {name:m[1].trim(),v:m[2].trim()};m=l.match(/^(.+?)\s+([€£$₦]?[\d.,]+\s?[a-zA-Z%]*)$/);if(m)return {name:m[1].trim(),v:m[2]};return {name:l,v:''}},
 player(l){l=l.trim();let num='',rt='';let m=l.match(/^(\d{1,2})[.)]?\s+(.*)$/);if(m){num=m[1];l=m[2]}m=l.match(/^(.*?)\s+(\d{1,2}(?:\.\d)?)$/);if(m&&+m[2]<=10&&/\./.test(m[2])){l=m[1];rt=m[2]}return {num,name:l.trim(),rt}},
 trow(l){const toks=l.replace(/[|,]/g,' ').trim().split(/\s+/);const nums=[],name=[];let pos='';toks.forEach((x,i)=>{if(i===0&&/^\d{1,2}[.)]?$/.test(x)&&!pos){pos=x.replace(/\D/g,'');return}if(/^[-+]?\d+(?:[-:]\d+)?$/.test(x)&&name.length)nums.push(x);else if(!nums.length)name.push(x)});return {pos,name:name.join(' '),nums}},
 formation:t=>{const m=String(t).match(/\b([3-5])-([1-6])-([1-6])(?:-([1-6]))?(?:-([1-6]))?\b/);return m?m.slice(1).filter(Boolean).join('-'):null},
 scorers(t){const out=[];String(t).split(/[,\n]/).forEach(x=>{const m=x.trim().match(/^(.+?)\s+((?:\d+(?:\+\d+)?'?\s*,?\s*)+)$/);if(m)out.push(m[1].trim()+' '+m[2].replace(/\s+/g,' ').trim())});return out}};
window.UMA_PARSE=P;
/* ---------- live data (fixtures, results, tables, top scorers) ---------- */
const COMPN={PL:'Premier League',PD:'La Liga',SA:'Serie A',BL1:'Bundesliga',FL1:'Ligue 1',CL:'Champions League',ELC:'Championship',DED:'Eredivisie',PPL:'Primeira Liga'};
let LIVE_COMP='PL';try{LIVE_COMP=localStorage.getItem('uma-comp')||'PL'}catch(e){}
const LIVE=kind=>sec('Real data','<div class="pills" id="lvC">'+Object.keys(COMPN).map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+(k===LIVE_COMP)+'">'+COMPN[k]+'</button>').join('')+'</div>'+AB('live:'+kind,'⚡ Fill with latest '+({fixtures:'fixtures',results:'results',table:'table',scorers:'top scorers'}[kind])));
const hhmm=u=>{try{return new Date(u).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})}catch(e){return ''}};
const dday=u=>{try{return new Date(u).toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'})}catch(e){return ''}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#lvC button');if(!b)return;LIVE_COMP=b.dataset.v;try{localStorage.setItem('uma-comp',LIVE_COMP)}catch(_){}b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
async function liveLoad(kind){toast('Loading…');let d;try{const base=window.UMA_NATIVE||window.UMA_ANDROID?'https://umacut.online':'';const r=await fetch(base+'/api/football?comp='+LIVE_COMP+'&type='+kind);d=await r.json();
  if(d.error==='unsupported'){toast('This data is not available yet');return null}if(d.error)throw new Error(d.error)}catch(e){toast('Could not load live data. Check your connection.');return null}
 if((d.matches&&!d.matches.length)||(d.rows&&!d.rows.length)){toast('Nothing found for '+COMPN[LIVE_COMP]+' right now');return null}if(d.partial)setTimeout(()=>toast('Only the top '+d.rows.length+' teams are available right now'),1600);return d}
/* ---------- controls shared by all football designs ---------- */
const LOOK=s=>sec('Look',PL('theme','Theme',THN,s.theme)+PL('pat','Pattern',PAT,s.pat)+C('acc','Accent colour',s.acc||'#34d27b')+TG('caps','Title in capitals',s.caps)+TG('grainOn','Film grain',s.grainOn));
const BGS=s=>sec('Background photo',FB('bg','Add background photo')+R('dim','Darken',0,100,s.dim)+AB('rmbg','Remove background photo'));
const SMART=()=>'',SMART0=(ph)=>sec('Auto-fill','<label class="ctl"><span>Paste text from anywhere</span><textarea id="fxPaste" rows="3" placeholder="'+esc(ph)+'"></textarea></label>'+AB('smart','✨ Auto-fill design'));
function teamsUI(names){names=[...new Set(names.filter(Boolean).map(x=>x.trim()))].slice(0,24);if(!names.length)return '';
 return sec('Badges','<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+names.map(n=>'<label class="btn" style="padding:10px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(BADGE[bkey(n)]?'✓ ':'+ ')+esc(n)+'<input type="file" accept="image/*" data-f="'+esc(bkey(n))+'" hidden></label>').join('')+'</div>')}
function photosUI(list){if(!list.length)return '';return sec('Photos','<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+list.map(([k,l])=>'<label class="btn" style="padding:10px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(media(k)?'✓ ':'+ ')+esc(l)+'<input type="file" accept="image/*,video/*" data-f="'+k+'" hidden></label>').join('')+'</div>')}
const base=o=>Object.assign({theme:'cloud',pat:'none',acc:'',caps:true,grainOn:false,dim:55,brand:'umacut.online'},o);
function mk(id,def){const t=Object.assign({fmt:'1080x1350',im:{},v:{},maxImg:1800,
 onImg(k,c){if(k.indexOf('crest:')===0){BADGE[k]=c;setTimeout(mount,0)}else setTimeout(mount,0)},
 act(a){if(a==='rmbg'){delete this.im.bg;if(this.v.bg){this.v.bg.pause();delete this.v.bg}draw()}
  if(a==='smart'){const el=document.getElementById('fxPaste');const tx=el?el.value:'';if(!tx.trim()){toast('Paste some text first');return}
   const ok=this.smart&&this.smart(tx);if(ok===false){toast('Could not read that text');return}const f=P.formation(tx);if(f&&this.s.form)this.s.form=f;mount();draw();toast('Design filled')}
  if(a.indexOf('live:')===0){const kind=a.slice(5);liveLoad(kind).then(d=>{if(!d)return;if(this.live&&this.live(d,kind)!==false){mount();draw();toast('Updated with live data')}});return}
  if(this.act2)this.act2(a)}},def);t.s=base(def.s);TPL[id]=t;return t}
/* =============== 1. MATCHDAY =============== */
mk('fx_fixtures',{name:'Fixtures',s:{title:"Tonight's Fixtures",sub:'Matchday 14',lay:'grid',matches:'Ciudad Azul vs Atlas Club | 21:00\nCosta Norte vs Royal Castilla | 19:00\nNorthgate vs Redvale United | 21:15\nSkyline City vs Whitmore | 20:30\nHarbour Town vs Blackrock | 20:30\nWestbridge vs Glasshouse | 20:30',pat:'none'},
 ms(){return P.lines(this.s.matches).map(P.match).filter(Boolean)},
 smart(t){const m=P.lines(t).map(P.match).filter(Boolean);if(!m.length)return false;this.s.matches=m.map(x=>x.h+' vs '+x.a+(x.time||x.info?' | '+[x.time,x.info].filter(Boolean).join(' · '):'')).join('\n')},
 live(d){const L=d.matches.slice(0,10),one=L.every(m=>dday(m.utc)===dday(L[0].utc));this.s.matches=L.map(m=>m.h+' vs '+m.a+' | '+(one?hhmm(m.utc):dday(m.utc)+' · '+hhmm(m.utc))).join('\n');this.s.title=(COMPN[LIVE_COMP]||'')+' fixtures';this.s.sub=one&&L[0]?dday(L[0].utc):'Coming up';if(L.length>6)setFmt('1080x1920',true)},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{grid:'Grid cards',list:'Time list',rows:'Wide rows'},s.lay))+LIVE('fixtures')+SMART('Northbank vs Westbridge 20:30')+sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('matches','Matches (one per line: Home vs Away | time)',s.matches,6)+TX('brand','Brand',s.brand))+teamsUI(this.ms().flatMap(m=>[m.h,m.a]))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*70)+u*30;const ms=this.ms().slice(0,s.lay==='grid'?9:12),n=ms.length||1,bot=H-u*110;
  if(s.lay==='grid'){const cols=n<=4?2:3,rows=Math.ceil(n/cols),gw=(W-u*80-(cols-1)*u*18)/cols,gh=Math.min((bot-y-(rows-1)*u*18)/rows,gw*1.05);
   ms.forEach((m,i)=>{const x=u*40+(i%cols)*(gw+u*18),yy=y+Math.floor(i/cols)*(gh+u*18);blk('m'+i,'Match '+(i+1),x,yy,gw,gh,()=>{g.fillStyle=t.card;rr(x,yy,gw,gh,u*22);g.fill();g.strokeStyle=t.acc;g.globalAlpha=.55;g.lineWidth=u*3;g.stroke();g.globalAlpha=1;
    const r=Math.min(gw*.17,gh*.24);crest(m.h,x+gw*.27,yy+gh*.38,r);crest(m.a,x+gw*.73,yy+gh*.38,r);g.fillStyle=t.acc;g.font=fnt(r*.5,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('VS',x+gw/2,yy+gh*.38);
    g.fillStyle=t.tx;const fs=Math.min(u*28,gw*.09);[[m.h,.27],[m.a,.73]].forEach(([nm,fx])=>{g.font=fnt(fs,'Sans',true);const L=wrap(nm.toUpperCase(),gw*.44).slice(0,2);L.forEach((l,j)=>g.fillText(l,x+gw*fx,yy+gh*.7+j*fs*1.2,gw*.42))});
    if(m.time||m.info){g.fillStyle=t.sub;g.font=fnt(fs*.85,'Sans',true);g.fillText([m.time,m.info].filter(Boolean).join(' · '),x+gw/2,yy+gh*.92)}})})}
  else{const rh=Math.min(u*130,(bot-y)/n);ms.forEach((m,i)=>{const yy=y+i*rh,x=u*40,w=W-u*80;blk('m'+i,'Match '+(i+1),x,yy,w,rh-u*10,()=>{
    if(s.lay==='rows'){g.fillStyle=t.card;rr(x,yy,w,rh-u*12,u*18);g.fill()}else{g.strokeStyle=t.line;g.lineWidth=u*2;g.beginPath();g.moveTo(x,yy+rh-u*6);g.lineTo(x+w,yy+rh-u*6);g.stroke()}
    const cy=yy+(rh-u*12)/2,r=rh*.28,fs=Math.min(u*36,rh*.3);g.fillStyle=t.tx;g.font=fnt(fs,'Sans',true);g.textBaseline='middle';g.textAlign='right';g.fillText(m.h,W/2-r*2.6,cy);g.textAlign='left';g.fillText(m.a,W/2+r*2.6,cy);
    crest(m.h,W/2-r*1.55,cy,r);crest(m.a,W/2+r*1.55,cy,r);g.fillStyle=t.acc;g.font=fnt(fs*.8,'Sans',true);g.textAlign='center';g.fillText(m.time||'VS',W/2,cy)})})}
  wm(s,t)}});
mk('fx_preview',{name:'Match Preview',s:{home:'Harbour Town',away:'Northbank',comp:'PREVIEW',when:'Sunday · 16:30',venue:'Harbour Park',lay:'banner',hs:'?',as:'?',showScore:false,pat:'rays'},
 smart(t){const m=P.match(P.lines(t)[0]||'');if(!m)return false;Object.assign(this.s,{home:m.h,away:m.a});if(m.time)this.s.when=m.time;if(m.hs){this.s.hs=m.hs;this.s.as=m.as;this.s.showScore=true}},
 live(d){const m=d.matches[0];Object.assign(this.s,{home:m.h,away:m.a,when:dday(m.utc)+' · '+hhmm(m.utc),venue:m.venue||'',showScore:false})},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{banner:'Banner',split:'Banner + video',poster:'Big poster',predict:'Score prediction'},s.lay))+LIVE('fixtures')+SMART('Harbour Town vs Northbank 16:30')+sec('Match',TX('home','Home team',s.home)+TX('away','Away team',s.away)+TX('comp','Label',s.comp)+TX('when','Date and time',s.when)+TX('venue','Stadium',s.venue)+TG('showScore','Show score',s.showScore)+TX('hs','Home score',s.hs)+TX('as','Away score',s.as)+TX('brand','Brand',s.brand))
  +sec('Video or photo',FB('me','Add your video')+AB('rmme','Remove'))+teamsUI([s.home,s.away])+LOOK(s)+BGS(s)},
 act2(a){if(a==='rmme'){delete this.im.me;if(this.v.me){this.v.me.pause();delete this.v.me}draw()}},
 draw(){const s=this.s,t=th(s),u=U(),lay=s.lay;bg(s,t);const me=media('me');
  if(lay==='split'||lay==='predict'){const y0=lay==='split'?H*.36:H*.46;blk('me','Video',0,y0,W,H-y0,()=>{if(me)person('me',0,y0,W,H-y0,null);else{g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,y0,W,H-y0);if(!EXP){g.fillStyle=t.sub;g.font=fnt(u*36,'Sans',true);g.textAlign='center';g.fillText('Add video',W/2,y0+(H-y0)/2)}}},{text:false})}
  else if(me)blk('me','Photo',0,lay==='poster'?H*.3:H*.32,W,H*.7,()=>person('me',0,lay==='poster'?H*.3:H*.32,W,H*.7,null),{text:false});
  const by=lay==='poster'?H*.08:lay==='predict'?H*.24:lay==='split'?u*90:H*.1,bh=lay==='poster'?H*.3:u*250;
  tag('comp','Label',s.comp,W/2,by-u*70,t,u*30);
  blk('band','Match banner',u*30,by,W-u*60,bh,()=>{const gr=g.createLinearGradient(0,0,W,0),[h1]=kit(s.home),[a1]=kit(s.away);gr.addColorStop(0,h1);gr.addColorStop(.5,'#0d0f16');gr.addColorStop(1,a1);g.fillStyle=gr;
   g.beginPath();g.moveTo(u*30+u*40,by);g.lineTo(W-u*30,by);g.lineTo(W-u*30-u*40,by+bh);g.lineTo(u*30,by+bh);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=u*3;g.stroke();
   const r=bh*.34,cy=by+bh*(lay==='poster'?.42:.5);crest(s.home,u*150+r*.3,cy,r);crest(s.away,W-u*150-r*.3,cy,r);
   g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
   if(s.showScore||lay==='predict'){g.font=fnt(bh*.42,'Anton');g.fillText((s.showScore?s.hs:'?')+'  -  '+(s.showScore?s.as:'?'),W/2,cy)}else{g.font=fnt(bh*.36,'Anton');g.fillText('VS',W/2,cy)}
   const nf=Math.min(u*40,bh*.14);g.font=fnt(nf,'Sans',true);if(lay==='poster'){g.fillText(s.home.toUpperCase(),u*150+r*.3,cy+r+nf);g.fillText(s.away.toUpperCase(),W-u*150-r*.3,cy+r+nf)}});
  const iy=by+bh+u*24;if(lay!=='poster'||true)blk('info','Date and venue',u*60,iy,W-u*120,u*60,()=>{g.fillStyle=t.tx;g.font=fnt(u*34,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText([s.when,s.venue].filter(Boolean).join('  ·  '),W/2,iy)});
  if(lay==='poster'){blk('names','Team names',u*40,H*.82,W-u*80,u*150,()=>{g.fillStyle=t.tx;g.font=fnt(u*96,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText((s.home+' v '+s.away).toUpperCase(),W/2,H*.87,W-u*80)})}
  wm(s,t)}});
mk('fx_predict',{name:'Predictions',s:{title:'Midweek Predictions',sub:'Top Division',matches:'Westbridge 2-1 Glasshouse | Bridge Park\nBeeston 1-3 Northbank | Beeston Park\nHarbour Town 2-1 Blackrock | Harbour Park\nSkyline City 2-2 Whitmore | Skyline Stadium\nNorthgate 2-2 Redvale United | Northgate Park',footer:'Football never stops',pat:'none',kitRows:true},
 ms(){return P.lines(this.s.matches).map(P.match).filter(Boolean)},
 smart(t){const m=P.lines(t).map(P.match).filter(Boolean);if(!m.length)return false;this.s.matches=m.map(x=>x.h+' '+(x.hs||'?')+'-'+(x.as||'?')+' '+x.a+(x.info?' | '+x.info:'')).join('\n')},
 live(d){this.s.matches=d.matches.slice(0,6).map(m=>m.h+' ?-? '+m.a+(m.venue?' | '+m.venue:'')).join('\n');this.s.sub=COMPN[LIVE_COMP]||''},
 ui(){const s=this.s;return sec('Style',TG('kitRows','Rows in team colours',s.kitRows))+LIVE('fixtures')+SMART('Westbridge 2-1 Glasshouse | Bridge Park')+sec('Words',TX('title','Title',s.title)+TX('sub','Label',s.sub)+TX('matches','Predictions (Home 2-1 Away | stadium)',s.matches,6)+TX('footer','Bottom line',s.footer)+TX('brand','Brand',s.brand))+teamsUI(this.ms().flatMap(m=>[m.h,m.a]))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const tt=s.caps?s.title.toUpperCase():s.title,fs=fitFont(tt,W-u*100,u*130,'Anton',false,u*40);
  blk('title','Title',u*50,u*60,W-u*100,fs,()=>{g.save();g.translate(W/2,u*60+fs/2);g.rotate(-.04);g.fillStyle=t.acc;g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(tt,0,0);g.restore()});
  let y=u*80+fs;if(s.sub)tag('sub','Label',s.sub.toUpperCase(),W/2,y,t,u*34);y+=u*110;const ms=this.ms().slice(0,7),n=ms.length||1,rh=Math.min(u*170,(H-y-u*170)/n);
  ms.forEach((m,i)=>{const yy=y+i*rh,x=u*40,w=W-u*80,h=rh-u*18;blk('m'+i,'Match '+(i+1),x,yy,w,h,()=>{const [c1]=kit(m.h);const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,s.kitRows?c1:t.card);gr.addColorStop(1,s.kitRows?'rgba(0,0,0,.35)':t.card);g.fillStyle=gr;rr(x,yy,w,h,u*18);g.fill();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=u*2;g.stroke();
   const r=h*.33,cy=yy+h*.45;crest(m.h,x+u*24+r,cy,r);crest(m.a,x+w-u*24-r,cy,r);g.fillStyle='#fff';g.font=fnt(Math.min(u*32,h*.22),'Sans',true);g.textBaseline='middle';g.textAlign='left';g.fillText(m.h.toUpperCase(),x+u*40+r*2,cy,w*.3);g.textAlign='right';g.fillText(m.a.toUpperCase(),x+w-u*40-r*2,cy,w*.3);
   const sw=u*170,sh=h*.5;g.fillStyle='#14161c';rr(W/2-sw/2,cy-sh/2,sw,sh,u*12);g.fill();g.fillStyle='#fff';g.font=fnt(sh*.62,'Anton');g.textAlign='center';g.fillText((m.hs||'?')+' - '+(m.as||'?'),W/2,cy+u*2);
   if(m.info){g.font=fnt(Math.min(u*22,h*.15),'Sans',true);g.fillStyle='rgba(255,255,255,.85)';g.fillText(m.info.toUpperCase(),W/2,yy+h*.88)}})});
  if(s.footer){const fy=H-u*120;blk('foot','Bottom line',u*50,fy,W-u*100,u*90,()=>{g.save();g.translate(W/2,fy+u*45);g.rotate(-.03);g.fillStyle=t.acc;g.font=fnt(u*72,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.caps?s.footer.toUpperCase():s.footer,0,0,W-u*100);g.restore()})}}});
mk('fx_gameday',{name:'Gameday Poster',s:{big:'GAMEDAY',home:'Northbank',away:'Westbridge',details:'Top Division · Sat 17:30 · Northbank Arena',player:'OKAFOR',lay:'center',pat:'stripes'},
 smart(t){const m=P.match(P.lines(t)[0]||'');if(!m)return false;Object.assign(this.s,{home:m.h,away:m.a});if(m.time)this.s.details=m.time},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{center:'Centre player',side:'Name down the side',duo:'Two players'},s.lay)+PL('big','Big word',{GAMEDAY:'Gameday',MATCHDAY:'Matchday','GAME TIME':'Game time','FULL TIME':'Full time','DERBY DAY':'Derby day'},s.big))+SMART('Northbank vs Westbridge 17:30')
  +sec('Words',TX('home','Home team',s.home)+TX('away','Away team',s.away)+TX('details','Details line',s.details)+TX('player','Player name (side text)',s.player)+TX('brand','Brand',s.brand))+photosUI([['p0','Player photo'],['p1','Second player']])+teamsUI([s.home,s.away])+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const big=s.big;
  blk('big','Big word',0,H*.04,W,H*.24,()=>{g.fillStyle=t.tx;g.globalAlpha=s.lay==='side'?.18:1;g.font=fnt(fitFont(big,W-u*60,u*260,'Anton',false,u*60),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(big,W/2,H*.05);g.globalAlpha=1});
  if(s.lay==='side'&&s.player){blk('side','Side name',W*.04,H*.15,u*200,H*.7,()=>{g.save();g.translate(W*.1,H*.5);g.rotate(-Math.PI/2);g.fillStyle=t.acc;g.font=fnt(u*200,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.player.toUpperCase(),0,0,H*.8);g.restore()})}
  if(s.lay==='duo'){blk('p0','Player 1',0,H*.22,W*.55,H*.6,()=>person('p0',0,H*.22,W*.55,H*.6,kit(s.home)[0]),{text:false});blk('p1','Player 2',W*.45,H*.22,W*.55,H*.6,()=>person('p1',W*.45,H*.22,W*.55,H*.6,kit(s.away)[0]),{text:false})}
  else blk('p0','Player',W*.12,H*.2,W*.76,H*.62,()=>person('p0',W*.12,H*.2,W*.76,H*.62,kit(s.home)[0]),{text:false});
  const cy=H*.83;blk('crests','Badges',W*.2,cy-u*70,W*.6,u*140,()=>{crest(s.home,W*.33,cy,u*62);crest(s.away,W*.67,cy,u*62);g.fillStyle=t.tx;g.font=fnt(u*54,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('VS',W/2,cy)});
  blk('det','Details',u*40,H*.9,W-u*80,u*60,()=>{g.fillStyle=t.tx;g.font=fnt(u*32,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(s.details.toUpperCase(),W/2,H*.905,W-u*80)});wm(s,t)}});
/* =============== 2. RESULTS =============== */
mk('fx_fulltime',{name:'Full-Time Result',s:{home:'Kingsford',away:'Ashbury',hs:'2',as:'0',label:'FULL-TIME',comp:'Top Division',hsc:"Mensah 42', 88'",asc:'',quote:'',lay:'bar',pat:'none',dim:40},
 smart(t){const ls=P.lines(t),m=P.match(ls[0]||'');if(!m)return false;Object.assign(this.s,{home:m.h,away:m.a,hs:m.hs||this.s.hs,as:m.as||this.s.as});const sc=P.scorers(ls.slice(1).join(','));if(sc.length){this.s.hsc=sc.join('\n');this.s.asc=''}},
 live(d){const m=d.matches[0];Object.assign(this.s,{home:m.h,away:m.a,hs:String(m.hs),as:String(m.as),comp:COMPN[LIVE_COMP]||'',hsc:'',asc:''})},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{bar:'Score bar',tiles:'Tiles',stack:'Big stack',quote:'Score + quote'},s.lay))+LIVE('results')+SMART("Alpenwald 6-1 Spreeberg\nBenali 2', Hoffmann 12'")
  +sec('Score',TX('home','Home',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away',s.away)+TX('as','Away goals',s.as)+TX('label','Label',s.label)+TX('comp','Competition',s.comp))
  +sec('Scorers',TX('hsc',"Home scorers (Name 23', 67')",s.hsc,3)+TX('asc','Away scorers',s.asc,3)+TX('quote','Quote (Score + quote style)',s.quote,2)+TX('brand','Brand',s.brand))+photosUI([['bg','Main photo or video']])+teamsUI([s.home,s.away])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const sh=g.createLinearGradient(0,H*.45,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=sh;g.fillRect(0,H*.45,W,H*.55);
  const lay=s.lay,y=lay==='stack'?H*.42:H*.62;
  if(lay==='tiles'){blk('label','Label',0,y-u*150,W,u*110,()=>{g.fillStyle='#fff';g.font=fnt(u*110,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.label,W/2,y-u*95)});
   const tw=u*170,gap=u*14,xs=[W/2-tw*2-gap*2,W/2-tw*1-gap,W/2-tw/2,W/2+tw/2+gap,W/2+tw+gap*2];blk('score','Score',xs[0],y,tw*5+gap*4,tw,()=>{const cells=['h',s.hs,'c',s.as,'a'];cells.forEach((c,i)=>{const x=W/2-(tw*2.5+gap*2)+i*(tw+gap);g.fillStyle=i===2?t.acc:'rgba(255,255,255,.94)';rr(x,y,tw,tw,u*18);g.fill();
    if(c==='h')crest(s.home,x+tw/2,y+tw/2,tw*.36);else if(c==='a')crest(s.away,x+tw/2,y+tw/2,tw*.36);else if(c==='c'){g.fillStyle=lum(t.acc)>.6?'#111':'#fff';g.font=fnt(tw*.2,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(ini(s.comp),x+tw/2,y+tw/2)}else{g.fillStyle='#111';g.font=fnt(tw*.66,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(c,x+tw/2,y+tw/2+u*4)}})})}
  else if(lay==='stack'){blk('score','Score',W*.2,y,W*.6,H*.36,()=>{const r=u*80;crest(s.home,W*.32,y+r,r);crest(s.away,W*.32,y+H*.36-r,r);g.fillStyle='#fff';g.font=fnt(u*170,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.hs,W*.62,y+r);g.fillText(s.as,W*.62,y+H*.36-r)});
   blk('label','Label',0,y-u*120,W,u*90,()=>{tagRaw(s.label,W/2,y-u*110,t)})}
  else{blk('score','Score bar',u*60,y,W-u*120,u*190,()=>{const [h1]=kit(s.home),[a1]=kit(s.away),x=u*60,w=W-u*120,h=u*150;const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,h1);gr.addColorStop(.42,'rgba(10,12,18,.95)');gr.addColorStop(.58,'rgba(10,12,18,.95)');gr.addColorStop(1,a1);g.fillStyle=gr;
    g.beginPath();g.moveTo(x+u*30,y);g.lineTo(x+w,y);g.lineTo(x+w-u*30,y+h);g.lineTo(x,y+h);g.closePath();g.fill();crest(s.home,x+u*110,y+h/2,h*.42);crest(s.away,x+w-u*110,y+h/2,h*.42);
    g.fillStyle='#fff';g.font=fnt(h*.72,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.hs+' - '+s.as,W/2,y+h/2+u*4);tagRaw(s.label,W/2,y+h-u*8,t,u*30)})}
  const sy=lay==='stack'?y+H*.38:y+u*230;const hs=P.lines(s.hsc),as=P.lines(s.asc);
  if((hs.length||as.length)&&lay!=='quote')blk('scorers','Scorers',u*60,sy,W-u*120,Math.max(hs.length,as.length)*u*44+u*20,()=>{g.fillStyle='#fff';g.font=fnt(u*32,'Sans',true);g.textBaseline='top';g.textAlign='left';hs.forEach((l,i)=>g.fillText('⚽ '+l,u*70,sy+i*u*44,W*.42));g.textAlign='right';as.forEach((l,i)=>g.fillText(l+' ⚽',W-u*70,sy+i*u*44,W*.42))});
  if(lay==='quote'&&s.quote)blk('quote','Quote',u*60,sy,W-u*120,u*200,()=>{const f=fitText('“'+s.quote+'”',W-u*120,u*200,u*86,'Sans',true,1.1);g.fillStyle='#fff';g.font=fnt(f.fs,'Sans',true);g.textAlign='center';g.textBaseline='top';f.L.forEach((l,i)=>g.fillText(l,W/2,sy+i*f.lh))});
  if(s.comp)blk('comp','Competition',u*40,u*40,W*.5,u*60,()=>{g.fillStyle='#fff';g.globalAlpha=.85;g.font=fnt(u*30,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText(s.comp.toUpperCase(),u*50,u*50);g.globalAlpha=1});wm(s,t)}});
function tagRaw(txt,x,y,t,fs){if(!txt)return;const u=U();fs=fs||u*34;g.font=fnt(fs,'Sans',true);const w=g.measureText(txt).width+fs*1.3,h=fs*1.7;g.fillStyle=t.acc;rr(x-w/2,y,w,h,u*10);g.fill();g.fillStyle=lum(t.acc)>.6?'#111':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+h/2)}
mk('fx_results',{name:'Results Run',s:{title:'Last five meetings',sub:'',matches:'Northgate 2-1 Redvale United | Finished\nRedvale United 1-0 Northgate | Finished\nNorthgate 4-1 Redvale United | Finished\nRedvale United 0-2 Northgate | Finished\nRedvale United 3-2 Northgate | Finished',lay:'right',dim:35,pat:'none'},
 ms(){return P.lines(this.s.matches).map(P.match).filter(m=>m)},smart(t){const m=P.lines(t).map(P.match).filter(Boolean);if(!m.length)return false;this.s.matches=m.map(x=>x.h+' '+(x.hs||0)+'-'+(x.as||0)+' '+x.a+(x.info?' | '+x.info:'')).join('\n')},
 live(d){this.s.matches=d.matches.slice(0,6).map(m=>m.h+' '+m.hs+'-'+m.as+' '+m.a+' | MW'+(m.md||'')).join('\n');this.s.title=(COMPN[LIVE_COMP]||'')+' results'},
 ui(){const s=this.s;return sec('Layout',PL('lay','Cards',{right:'Right side',left:'Left side',center:'Centre',light:'White cards'},s.lay))+LIVE('results')+SMART('Northbank 2-2 Skyline City\nNorthbank 1-1 Ruhrstadt')+sec('Words',TX('title','Title',s.title)+TX('matches','Results (Home 2-1 Away | label)',s.matches,6)+TX('brand','Brand',s.brand))+photosUI([['bg','Photo or video']])+teamsUI(this.ms().flatMap(m=>[m.h,m.a]))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const ms=this.ms().slice(0,8),lay=s.lay,w=lay==='center'||lay==='light'?W*.84:W*.6,x=lay==='left'?u*40:lay==='right'?W-w-u*40:(W-w)/2,n=ms.length||1,top=lay==='center'||lay==='light'?H*.2:H*.3,rh=Math.min(u*170,(H*.9-top)/n);
  if(s.title)blk('title','Title',lay==='right'?u*40:u*40,lay==='right'?H*.42:u*60,lay==='right'?W*.35:W-u*80,u*300,()=>{const tw=lay==='right'?W*.33:W-u*80,f=fitText(s.caps?s.title.toUpperCase():s.title,tw,u*300,u*86,'Anton',false,1.05);g.fillStyle=t.acc;g.font=fnt(f.fs,'Anton');g.textAlign=lay==='right'?'left':'center';g.textBaseline='top';f.L.forEach((l,i)=>g.fillText(l,lay==='right'?u*50:W/2,(lay==='right'?H*.42:u*70)+i*f.lh))});
  ms.forEach((m,i)=>{const yy=top+i*rh,h=rh-u*16;blk('m'+i,'Result '+(i+1),x,yy,w,h,()=>{g.fillStyle=lay==='light'||lay==='right'||lay==='left'?'rgba(255,255,255,.95)':t.card;rr(x,yy,w,h,u*16);g.fill();g.strokeStyle=t.acc;g.lineWidth=u*4;g.stroke();
   const dark=lay!=='center',r=h*.3,cy=yy+h*.42;crest(m.h,x+w*.16,cy,r);crest(m.a,x+w*.84,cy,r);g.fillStyle=dark?'#111':t.tx;g.font=fnt(h*.42,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText((m.hs||0)+' - '+(m.as||0),x+w/2,cy);
   g.font=fnt(Math.min(u*22,h*.15),'Sans',true);g.fillStyle=dark?'#333':t.sub;g.fillText(m.h,x+w*.16,yy+h*.86,w*.3);g.fillText(m.a,x+w*.84,yy+h*.86,w*.3);if(m.info)g.fillText(m.info.toUpperCase(),x+w/2,yy+h*.82)})});wm(s,t)}});
mk('fx_form',{name:'Form Guide',s:{label:'Form since 1st March',form:'LWLLLLLDWLW WLDLWWLWLLL',team:'Westbridge',lay:'letters',caption:'',pat:'none',dim:30},
 smart(t){const f=String(t).toUpperCase().match(/\b[WDL](?:[\s,-]*[WDL]\b){2,}/g);if(!f)return false;this.s.form=f.map(x=>x.replace(/[^WDL]/g,'')).join(' ')},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{letters:'Big letters',tiles:'Tiles',dots:'Dots'},s.lay))+SMART('WWDLW LWWDW')+sec('Words',TX('label','Label',s.label)+TX('form','Form (W D L)',s.form,2)+TX('team','Team (badge)',s.team)+TX('caption','Caption',s.caption,2)+TX('brand','Brand',s.brand))+photosUI([['bg','Main photo or video'],['p0','Small circle photo']])+teamsUI([s.team])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const sh=g.createLinearGradient(0,H*.5,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.9)');g.fillStyle=sh;g.fillRect(0,H*.5,W,H*.5);
  if(media('p0'))blk('p0','Circle photo',W*.6,H*.06,W*.34,W*.34,()=>{person('p0',W*.6,H*.06,W*.34,W*.34,null,'circle');g.strokeStyle='#fff';g.lineWidth=u*6;g.beginPath();g.arc(W*.77,H*.06+W*.17,W*.17,0,7);g.stroke()},{text:false});
  const rows=s.form.toUpperCase().split(/\s+/).map(r=>r.replace(/[^WDL]/g,'')).filter(Boolean).slice(0,3),y0=H-u*120-rows.length*u*150;
  if(s.label)blk('label','Label',W*.2,y0-u*90,W*.6,u*70,()=>tagRaw(s.label,W/2,y0-u*90,t,u*32));
  blk('form','Form',u*40,y0,W-u*80,rows.length*u*150,()=>{rows.forEach((r,j)=>{const n=r.length,cw=Math.min(u*120,(W-u*80)/n),x0=W/2-cw*n/2,yy=y0+j*u*150;[...r].forEach((c,i)=>{const col=c==='W'?'#22c55e':c==='D'?'#a3a3a3':'#ef4444';
   if(s.lay==='letters'){g.fillStyle=i%2?'#fff':t.acc;g.font=fnt(Math.min(u*150,cw*1.45),'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(c,x0+cw*(i+.5),yy+u*70)}
   else if(s.lay==='tiles'){g.fillStyle=col;rr(x0+cw*i+u*4,yy+u*14,cw-u*8,cw-u*8,u*14);g.fill();g.fillStyle='#fff';g.font=fnt(cw*.5,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(c,x0+cw*(i+.5),yy+u*14+(cw-u*8)/2)}
   else{g.fillStyle=col;g.beginPath();g.arc(x0+cw*(i+.5),yy+u*60,cw*.38,0,7);g.fill()}})})});
  if(s.caption)blk('cap','Caption',u*50,H-u*110,W-u*100,u*80,()=>{g.fillStyle='#fff';g.font=fnt(u*38,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(s.caption,W/2,H-u*100,W-u*100)});
  if(s.team&&BADGE[bkey(s.team)])blk('crest','Badge',W*.06,H*.06,u*150,u*150,()=>crest(s.team,W*.06+u*75,H*.06+u*75,u*70));wm(s,t)}});
/* =============== 3. LINE-UPS =============== */
const FORMS={'4-3-3':[4,3,3],'4-4-2':[4,4,2],'4-2-3-1':[4,2,3,1],'3-5-2':[3,5,2],'3-4-3':[3,4,3],'5-3-2':[5,3,2],'4-1-4-1':[4,1,4,1],'4-3-2-1':[4,3,2,1]};
mk('fx_lineup',{name:'Starting XI',s:{title:'Starting XI',sub:'Expected XI vs Atlas Club',team:'Ciudad Azul',form:'4-3-3',style:'card',pitch:'dark',rat:true,
 players:'1 Moreno 8.0\n2 Duarte 7.0\n5 Vidal 6.2\n18 Ortega 7.6\n24 Navarro 7.2\n8 Pablo 8.8\n20 Ruiz 7.7\n16 Serra 7.4\n17 Blake 8.2\n11 Rocha 7.9\n10 Amani 9.5',subs:'',coach:'',pat:'none'},
 pl(){return P.lines(this.s.players).map(P.player)},
 smart(t){const ls=P.lines(t.replace(/\b[3-5](?:-[1-6]){2,4}\b\s*:?/g,'').replace(/,/g,'\n'));if(ls.length<3)return false;this.s.players=ls.slice(0,11).join('\n');if(ls.length>11)this.s.subs=ls.slice(11).join(', ')},
 ui(){const s=this.s;return sec('Layout',PL('style','Players as',{card:'Photo cards',circle:'Circles',shirt:'Shirts',name:'Names only'},s.style)+PL('form','Formation',Object.fromEntries(Object.keys(FORMS).map(k=>[k,k])),s.form)+PL('pitch','Pitch',{dark:'Dark',green:'Green',light:'Light',none:'No pitch'},s.pitch)+TG('rat','Show ratings',s.rat))
  +SMART('4-3-3: Moreno, Duarte, Vidal, Ortega, Navarro, Pablo, Ruiz, Serra, Blake, Rocha, Amani')
  +sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('players','Players, goalkeeper first (number name rating)',s.players,8)+TX('subs','Subs',s.subs,2)+TX('coach','Coach',s.coach)+TX('team','Team (badge)',s.team)+TX('brand','Brand',s.brand))
  +photosUI(this.pl().slice(0,11).map((p,i)=>['p'+i,p.name||('Player '+(i+1))]))+teamsUI([s.team])+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let top=title(s,t,u*50,u*120)+u*10;const bot=H-(s.subs||s.coach?u*150:u*70),ps=this.pl(),rows=[1].concat(FORMS[s.form]||[4,3,3]);
  const px=u*40,pw=W-u*80,ph=bot-top;
  if(s.pitch!=='none')blk('pitch','Pitch',px,top,pw,ph,()=>{const lc=s.pitch==='light'?'rgba(0,0,0,.25)':'rgba(255,255,255,.28)',inset=pw*.08;g.fillStyle=s.pitch==='green'?'#1f7a3a':s.pitch==='light'?'#ece7de':'rgba(255,255,255,.05)';
   g.beginPath();g.moveTo(px+inset,top);g.lineTo(px+pw-inset,top);g.lineTo(px+pw,bot);g.lineTo(px,bot);g.closePath();g.fill();if(s.pitch==='green'){g.save();g.clip();for(let i=0;i<10;i++){if(i%2){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(px,top+ph*i/10,pw,ph/10)}}g.restore()}
   g.strokeStyle=lc;g.lineWidth=u*3;g.stroke();const mid=top+ph*.5,mw=pw-inset;g.beginPath();g.moveTo(px+inset/2,mid);g.lineTo(px+pw-inset/2,mid);g.stroke();g.beginPath();g.ellipse(W/2,mid,pw*.14,ph*.07,0,0,7);g.stroke();
   g.strokeRect(W/2-pw*.24,bot-ph*.15,pw*.48,ph*.15);g.strokeRect(W/2-pw*.11,bot-ph*.06,pw*.22,ph*.06);g.strokeRect(W/2-pw*.2,top,pw*.4,ph*.12)},{text:false});
  const nR=rows.length;let k=0;rows.forEach((cnt,ri)=>{const fy=bot-ph*(.1+ri*(.8/(nR-1))),narrow=1-.14*(ri/(nR-1)),span=pw*narrow*.86;for(let j=0;j<cnt;j++){const p=ps[k]||{name:'Player',num:'',rt:''},idx=k;k++;
   const fx=cnt===1?W/2:W/2-span/2+span*(j/(cnt-1));const sz=Math.min(u*(s.style==='card'?150:128),pw/(Math.max(...rows)+.6));drawP(s,t,p,idx,fx,fy,sz)}});
  if(s.subs||s.coach)blk('subs','Subs and coach',u*40,H-u*140,W-u*80,u*110,()=>{g.fillStyle=t.sub;g.font=fnt(u*28,'Sans',true);g.textAlign='center';g.textBaseline='top';if(s.subs)wrap('SUBS: '+s.subs,W-u*100).slice(0,2).forEach((l,i)=>g.fillText(l,W/2,H-u*135+i*u*36));if(s.coach){g.fillStyle=t.acc;g.fillText('COACH: '+s.coach.toUpperCase(),W/2,H-u*60)}});
  if(s.team)blk('crest','Badge',u*40,u*40,u*120,u*120,()=>crest(s.team,u*100,u*100,u*50));wm(s,t)}});
function rcol(r){r=+r;return r>=8?'#1aa6e8':r>=7?'#22c55e':r>=6?'#f59e0b':'#ef4444'}
function drawP(s,t,p,idx,cx,cy,sz){const u=U(),k='p'+idx,col=kit(s.team)[0];const label=(p.name||'').toUpperCase();
 blk('pl'+idx,p.name||'Player',cx-sz*.6,cy-sz*.7,sz*1.2,sz*1.45,()=>{let ny=cy+sz*.5;
  if(s.style==='card'){const w=sz*.95,h=sz*1.05;g.fillStyle='rgba(255,255,255,.08)';rr(cx-w/2,cy-h*.62,w,h,u*6);g.fill();person(k,cx-w/2,cy-h*.62,w,h,col,null,u*6);ny=cy+h*.43;
   g.font=fnt(Math.min(u*26,sz*.2),'Sans',true);const tw=Math.max(w,g.measureText(label).width+u*20),bh=sz*.24;g.fillStyle='#10131d';g.fillRect(cx-tw/2,ny,tw,bh);g.fillStyle=t.acc;g.fillRect(cx-tw/2,ny+bh-u*4,tw,u*4);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,cx,ny+bh/2)}
  else if(s.style==='circle'){const r=sz*.36;g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(cx,cy-r*.3,r+u*4,0,7);g.fill();person(k,cx-r,cy-r*1.3,r*2,r*2,col,'circle');ny=cy+r*.9;
   if(s.team)crest(s.team,cx+r*.85,cy+r*.45,r*.32);g.fillStyle=t.tx;g.font=fnt(Math.min(u*26,sz*.2),'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(p.name,cx,ny)}
  else if(s.style==='shirt'){const w=sz*.7,h=sz*.72,x=cx-w/2,y=cy-h*.8;const [c1,c2]=kit(s.team);g.fillStyle=c1;g.beginPath();g.moveTo(x+w*.3,y);g.lineTo(x+w*.7,y);g.lineTo(x+w,y+h*.18);g.lineTo(x+w*.9,y+h*.4);g.lineTo(x+w*.8,y+h*.34);g.lineTo(x+w*.8,y+h);g.lineTo(x+w*.2,y+h);g.lineTo(x+w*.2,y+h*.34);g.lineTo(x+w*.1,y+h*.4);g.lineTo(x,y+h*.18);g.closePath();g.fill();g.strokeStyle=c2;g.lineWidth=u*3;g.stroke();
   g.fillStyle=c2;g.font=fnt(h*.42,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(p.num||String(idx+1),cx,y+h*.58);ny=y+h+u*8;g.fillStyle=t.tx;g.font=fnt(Math.min(u*26,sz*.2),'Sans',true);g.textBaseline='top';g.fillText(label,cx,ny)}
  else{g.fillStyle=t.tx;g.font=fnt(Math.min(u*30,sz*.24),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText((p.num?p.num+' ':'')+label,cx,cy)}
  if(s.rat&&p.rt){const bw=sz*.42,bh=sz*.2,bx=s.style==='circle'?cx+sz*.12:cx+sz*.1,by=s.style==='card'?cy-sz*.75:cy-sz*.62;g.fillStyle=rcol(p.rt);rr(bx,by,bw,bh,bh/2.5);g.fill();g.fillStyle='#fff';g.font=fnt(bh*.66,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(p.rt,bx+bw/2,by+bh/2+u*1)}})}
mk('fx_squad',{name:'Squad List',s:{title:'Squad',sub:'Matchday squad',script:true,gk:'Alonso, Petrov, Ramos Gil',def:'Pereira, de Vries, Archer, Ferrer, Brandt, Diop',mid:'Fletcher, Kante, Cabrera, Mbeki, Aydin',fwd:'Lima, Laurent, Karim',coach:'Your Coach',pat:'none',dim:40},
 smart(t){const m={gk:/goalkeep|gk|keeper/i,def:/defen|def\b/i,mid:/midfield|mid\b/i,fwd:/forward|attack|fwd|striker/i,coach:/coach|manager/i};let cur=null,ok=false;P.lines(t).forEach(l=>{const k=Object.keys(m).find(k=>m[k].test(l));const rest=l.replace(/^[^:]*:/,'');if(k){cur=k;if(/:/.test(l)&&rest.trim()){this.s[k]=rest.trim();ok=true}else this.s[k]=''}else if(cur){this.s[cur]=(this.s[cur]?this.s[cur]+', ':'')+l;ok=true}});return ok},
 ui(){const s=this.s;return sec('Layout',TG('script','Fancy script title',s.script))+SMART('Goalkeepers: Courtois, Lunin\nDefenders: ...')+sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('gk','Goalkeepers',s.gk,2)+TX('def','Defenders',s.def,2)+TX('mid','Midfielders',s.mid,2)+TX('fwd','Forwards',s.fwd,2)+TX('coach','Coach',s.coach)+TX('brand','Brand',s.brand))+photosUI([['bg','Player photo or video']])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const sh=g.createLinearGradient(W*.3,0,W,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=sh;g.fillRect(0,0,W,H);
  const x0=W*.42;blk('title','Title',x0,u*80,W-x0-u*40,u*200,()=>{g.fillStyle=t.acc;g.font=s.script?'italic 400 '+Math.round(u*190)+'px "Playfair Display", Georgia, serif':fnt(u*150,'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.title,(x0+W-u*40)/2,u*80,W-x0-u*60)});
  if(s.sub)blk('sub','Small line',x0,u*280,W-x0-u*40,u*40,()=>{g.fillStyle=t.sub;g.font='italic 600 '+Math.round(u*24)+'px Georgia,serif';g.textAlign='center';g.textBaseline='top';g.fillText(s.sub.toUpperCase(),(x0+W-u*40)/2,u*285)});
  const groups=[['gk','GOALKEEPERS'],['def','DEFENDERS'],['mid','MIDFIELDERS'],['fwd','FORWARDS'],['coach','COACH']].filter(([k])=>s[k]&&s[k].trim());let y=u*360;const cw=(W-x0-u*60)/2;let col=0,yc=[y,y];
  groups.forEach(([k,l])=>{const names=s[k].split(/,|\n/).map(x=>x.trim()).filter(Boolean),h=u*70+names.length*u*46;col=yc[0]<=yc[1]?0:1;const x=x0+col*(cw+u*20),yy=yc[col];yc[col]+=h+u*30;
   blk('g_'+k,l,x,yy,cw,h,()=>{g.strokeStyle=t.acc;g.lineWidth=u*2;g.font=fnt(u*20,'Sans',true);const tw=g.measureText(l).width+u*30;rr(x+cw-tw,yy,tw,u*40,u*20);g.stroke();g.fillStyle=t.tx;g.textAlign='right';g.textBaseline='middle';g.fillText(l,x+cw-u*15,yy+u*20);
    g.font=fnt(u*34,'Sans');g.textBaseline='top';names.forEach((n,i)=>g.fillText(n,x+cw-u*10,yy+u*60+i*u*46))})});wm(s,t)}});
/* =============== 4. STATS & TABLES =============== */
mk('fx_table',{name:'League Table',s:{title:'Top Division',sub:'Top 6 after 12 games',cols:'PL W D L GD PTS',rows:'1 Northbank 12 9 2 1 +10 29\n2 Skyline City 12 7 2 3 +8 23\n3 Seagate 12 7 1 4 +16 22\n4 Harbour Town 12 6 4 2 +8 22\n5 Cliffside 12 6 3 3 +5 21\n6 Beeston 12 5 5 2 +13 20',hl:'4',zones:true,lay:'card',pat:'none'},
 rs(){return P.lines(this.s.rows).map(P.trow).filter(r=>r.name)},
 smart(t){const ls=P.lines(t).filter(l=>/\d/.test(l)&&/[a-z]/i.test(l));if(!ls.length)return false;this.s.rows=ls.map((l,i)=>{const r=P.trow(l);return (r.pos||i+1)+' '+r.name+' '+r.nums.join(' ')}).join('\n');const hd=P.lines(t).find(l=>/\b(PL|P|W|D|L|GD|PTS)\b/.test(l)&&!/\d/.test(l));if(hd)this.s.cols=hd.replace(/^[#\s]*team\s*/i,'').trim()},
 live(d){this.s.cols='PL W D L GD PTS';this.s.rows=d.rows.map(r=>r.pos+' '+r.team+' '+r.pl+' '+r.w+' '+r.d+' '+r.l+' '+(r.gd>0?'+':'')+r.gd+' '+r.pts).join('\n');this.s.title=COMPN[LIVE_COMP]||this.s.title;this.s.sub='Latest table';this.s.lay='full';if(d.rows.length>10)setFmt('1080x1920',true)},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{card:'Glass card',full:'Full page',bars:'Coloured bars'},s.lay)+TG('zones','Coloured position lines',s.zones))+LIVE('table')+SMART('1 Northbank 12 9 2 1 +10 29')+sec('Table',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('cols','Column names',s.cols)+TX('rows','Rows (pos team numbers…)',s.rows,8)+TX('hl','Highlight position',s.hl)+TX('brand','Brand',s.brand))+teamsUI(this.rs().map(r=>r.name))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const rs=this.rs().slice(0,20),cols=s.cols.trim().split(/\s+/).filter(Boolean),full=s.lay!=='card';let y=full?title(s,t,u*60,u*110)+u*20:H*.42;if(!full)title(s,t,u*70,u*100);
  const x=u*40,w=W-u*80,hh=u*60,rh=Math.min(u*92,(H-y-hh-u*90)/Math.max(1,rs.length)),h=hh+rs.length*rh+u*16;
  blk('table','Table',x,y,w,h,()=>{g.fillStyle=s.lay==='card'?'rgba(255,255,255,.92)':t.card;rr(x,y,w,h,u*24);g.fill();g.strokeStyle=t.line;g.lineWidth=u*2;g.stroke();const cw=Math.min(u*95,w*.5/Math.max(1,cols.length)),cx0=x+w-u*20-cw*cols.length;
   g.fillStyle=t.sub;g.font=fnt(u*26,'Sans',true);g.textBaseline='middle';g.textAlign='center';cols.forEach((c,j)=>g.fillText(c,cx0+cw*(j+.5),y+hh/2+u*6));
   rs.forEach((r,i)=>{const yy=y+hh+i*rh,on=String(r.pos||i+1)===String(s.hl).trim();if(on){g.fillStyle=t.acc;g.globalAlpha=.28;g.fillRect(x+u*4,yy,w-u*8,rh);g.globalAlpha=1}
    if(s.zones){const zc=i<4?'#22c55e':i<5?'#3b82f6':i>=rs.length-3&&rs.length>=15?'#ef4444':null;if(zc){g.fillStyle=zc;g.fillRect(x+u*6,yy+u*6,u*6,rh-u*12)}}
    if(s.lay==='bars'){g.fillStyle=kit(r.name)[0];g.globalAlpha=.35;g.fillRect(x+u*14,yy+u*4,w*.5,rh-u*8);g.globalAlpha=1}
    const cy=yy+rh/2;g.fillStyle=t.tx;g.textAlign='center';g.font=fnt(Math.min(u*34,rh*.4),'Sans',true);g.fillText(r.pos||i+1,x+u*50,cy);crest(r.name,x+u*112,cy,rh*.32);g.textAlign='left';g.font=fnt(Math.min(u*34,rh*.4),'Sans',true);g.fillText(r.name,x+u*160,cy,cx0-x-u*170);
    g.textAlign='center';r.nums.slice(-cols.length).forEach((v,j,a)=>{const last=j===a.length-1;g.font=fnt(Math.min(u*32,rh*.38),'Sans',last);g.fillStyle=last?t.tx:t.sub;g.fillText(v,cx0+cw*(j+.5+(cols.length-a.length)),cy)});
    g.strokeStyle=t.line;g.lineWidth=u*1;g.beginPath();g.moveTo(x+u*20,yy+rh);g.lineTo(x+w-u*20,yy+rh);g.stroke()})});wm(s,t)}});
mk('fx_ranked',{name:'Top List',s:{title:'Most assists',sub:'In club history',rows:'1. Moreno 303\n2. Castell 186\n3. Prieto 136\n4. Cruz 113\n5. Dario Alves 105\n6. Jordi Prat 99\n7. Lobo 91\n8. Santos 76\n9. Batista 71\n10. Amani 65',hl:'10',lay:'bars',side:'right',showP:false,pat:'none'},
 rs(){return P.lines(this.s.rows).map(P.rank)},smart(t){const ls=P.lines(t);if(!ls.length)return false;this.s.rows=ls.map((l,i)=>{const r=P.rank(l);return (r.n||i+1)+'. '+r.name+(r.v?' '+r.v:'')}).join('\n')},
 live(d){this.s.rows=d.rows.map(r=>r.n+'. '+r.name+' | '+r.team+' '+r.goals).join('\n');this.s.title='Top scorers';this.s.sub=COMPN[LIVE_COMP]||''},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{bars:'Bars',pills:'Photo rows',clean:'Clean list',value:'Value tags'},s.lay)+PL('side','Photo side',{right:'Right',left:'Left',none:'No photo'},s.side)+TG('showP','Photo in each row',s.showP))+LIVE('scorers')+SMART('1. Moreno 303\n2. Castell 186')
  +sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('rows','Rows (1. Name value — badge name after a | is optional)',s.rows,8)+TX('hl','Highlight number',s.hl)+TX('brand','Brand',s.brand))
  +photosUI([['bg','Big photo']].concat(this.rs().slice(0,8).map((r,i)=>['r'+i,r.name])))+teamsUI(this.rs().map(r=>r.name.split('|')[1]||''))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U(),bgIm=media('bg');const keep=this.im.bg;delete this.im.bg;const keepV=this.v.bg;delete this.v.bg;bg(s,t);if(keep)this.im.bg=keep;if(keepV)this.v.bg=keepV;
  const side=s.side,lw=side==='none'?W-u*80:W*.62,x=side==='left'?W-lw-u*40:u*40;
  if(side!=='none'){const px=side==='left'?0:W*.42;blk('photo','Photo',px,H*.12,W*.58,H*.88,()=>person('bg',px,H*.12,W*.58,H*.88,t.acc),{text:false})}
  const tt=s.caps?s.title.toUpperCase():s.title,fs=fitFont(tt,lw,u*110,'Anton',false,u*40);blk('title','Title',x,u*60,lw,fs,()=>{g.fillStyle=t.tx;g.font=fnt(fs,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(tt,x,u*60)});
  if(s.sub)blk('sub','Small line',x,u*70+fs,lw,u*50,()=>{g.fillStyle=t.sub;g.font=fnt(u*32,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText(s.sub.toUpperCase(),x,u*74+fs)});
  const rs=this.rs().slice(0,12),y0=u*150+fs,rh=Math.min(u*120,(H-y0-u*80)/Math.max(1,rs.length));
  rs.forEach((r,i)=>{const yy=y0+i*rh,h=rh-u*14,on=String(r.n||i+1)===String(s.hl).trim(),[nm,team]=r.name.split('|').map(x=>x.trim());blk('r'+i,'Row '+(i+1),x,yy,lw,h,()=>{
   const L=s.lay;let bx=x;if(L==='bars'){const gr=g.createLinearGradient(x,0,x+lw,0);gr.addColorStop(0,on?'#c99a2e':'#2e3bd1');gr.addColorStop(1,on?'#7a5a14':'#1a238c');g.fillStyle=gr;rr(x,yy,lw,h,u*8);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=u*2;g.stroke();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+lw*.12,yy,u*3,h);g.fillRect(x+lw*.78,yy,u*3,h)}
   else if(L==='pills'){g.fillStyle=on?t.acc:t.card;rr(x,yy,lw,h,h/2);g.fill()}else if(L==='value'){g.fillStyle='rgba(255,255,255,.95)';rr(x,yy,lw*.8,h,u*14);g.fill();g.fillStyle=on?t.acc:'#2563eb';rr(x+lw*.8,yy,lw*.2,h,u*14);g.fill()}
   else{g.strokeStyle=t.line;g.lineWidth=u*2;g.beginPath();g.moveTo(x,yy+h+u*6);g.lineTo(x+lw,yy+h+u*6);g.stroke()}
   const cy=yy+h/2,dark=L==='value';g.fillStyle=dark?'#111':t.tx;g.textBaseline='middle';g.font=fnt(Math.min(u*40,h*.48),'Sans',true);g.textAlign='left';g.fillText((r.n||i+1)+(L==='bars'?'.':''),x+u*22,cy);bx=x+lw*.14;
   if(s.showP||L==='pills'){person('r'+i,bx,yy+u*4,h-u*8,h-u*8,kit(team||nm)[0],'circle');bx+=h+u*6}if(team){crest(team,bx+h*.32,cy,h*.32);bx+=h*.75}
   g.font=fnt(Math.min(u*38,h*.46),'Sans',true);g.fillText(L==='bars'?nm.toUpperCase():nm,bx,cy,lw*.6);g.textAlign='right';g.fillStyle=L==='value'?'#fff':t.tx;g.font=fnt(Math.min(u*42,h*.5),'Sans',true);g.fillText(r.v,x+lw-u*22,cy)})});wm(s,t)}});
mk('fx_stats',{name:'Player Stats',s:{lay:'rows',labels:'Games, Goals, Assists',rows:'Player One | 186, 40, 42\nPlayer Two | 169, 63, 60\nPlayer Three | 186, 105, 59',title:'',pat:'none',hl:'Goals'},
 rs(){return P.lines(this.s.rows).map(l=>{const [n,v]=l.split('|');return {name:(n||'').trim(),vals:(v||n||'').split(/,|\s{2,}/).map(x=>x.trim()).filter(x=>/\d/.test(x))}})},
 smart(t){const ls=P.lines(t);const rows=ls.filter(l=>/\d/.test(l));if(!rows.length)return false;this.s.rows=rows.map(l=>{const nums=l.match(/\d+(?:\.\d+)?/g)||[];const name=l.replace(/[\d.,|:]+/g,' ').replace(/\b(games|goals|assists|apps)\b/gi,'').trim();return name+' | '+nums.join(', ')}).join('\n')},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{rows:'Player rows',big:'One big player',tiles:'Stat tiles'},s.lay))+SMART('Moreno 1187 apps 937 goals 428 assists')+sec('Stats',TX('labels','Stat names',s.labels)+TX('rows','Players (Name | 186, 40, 42)',s.rows,4)+TX('title','Title (optional)',s.title)+TX('brand','Brand',s.brand))+photosUI(this.rs().slice(0,4).map((r,i)=>['p'+i,r.name]))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const labs=s.labels.split(',').map(x=>x.trim()).filter(Boolean),rs=this.rs().slice(0,4);let top=s.title?title(s,t,u*50,u*100):0;
  if(s.lay==='big'){const r=rs[0]||{name:'',vals:[]};blk('p0','Photo',W*.38,H*.1,W*.62,H*.9,()=>person('p0',W*.38,H*.1,W*.62,H*.9,t.acc),{text:false});
   const n=Math.min(labs.length,r.vals.length)||1,bh=(H*.8-top)/n;r.vals.slice(0,labs.length).forEach((v,i)=>{const y=top+H*.1+i*bh;blk('s'+i,labs[i],u*50,y,W*.5,bh,()=>{g.fillStyle=t.tx;g.font=fnt(Math.min(u*220,bh*.62),'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(v,u*50,y);g.fillStyle=t.acc;g.font=fnt(Math.min(u*50,bh*.16),'Sans',true);g.fillText(labs[i].toUpperCase(),u*56,y+Math.min(u*220,bh*.62)*1.02)})});
   if(r.name)blk('name','Name',u*40,H-u*110,W*.5,u*70,()=>{g.fillStyle=t.tx;g.font=fnt(u*50,'Anton');g.textAlign='left';g.textBaseline='top';g.fillText(r.name.toUpperCase(),u*50,H-u*100)});return wm(s,t)}
  if(s.lay==='tiles'){const r=rs[0]||{name:'',vals:[]};blk('p0','Photo',0,top,W,H*.55,()=>person('p0',0,top,W,H*.55,t.acc),{text:false});const n=Math.min(3,labs.length),tw=(W-u*80-(n-1)*u*16)/n,y=H*.6;
   if(r.name)blk('name','Name',u*40,y,W-u*80,u*70,()=>{g.fillStyle=t.acc;g.font=fnt(u*44,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(r.name.toUpperCase(),W/2,y)});
   r.vals.slice(0,n).forEach((v,i)=>{const x=u*40+i*(tw+u*16),yy=y+u*90;blk('s'+i,labs[i],x,yy,tw,tw*.7,()=>{g.fillStyle='#14b8a6';rr(x,yy,tw,tw*.7,u*14);g.fill();g.fillStyle='#fff';g.font=fnt(tw*.3,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(v,x+tw/2,yy+tw*.28);g.font=fnt(tw*.1,'Sans',true);g.fillText(labs[i].toUpperCase(),x+tw/2,yy+tw*.55)})});return wm(s,t)}
  const n=rs.length||1,rh=(H-top)/n;rs.forEach((r,i)=>{const y=top+i*rh;blk('row'+i,r.name||('Player '+(i+1)),0,y,W,rh,()=>{person('p'+i,W*.25,y,W*.5,rh,'rgba(255,255,255,.22)');const sh=g.createLinearGradient(0,y,0,y+rh);sh.addColorStop(.45,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=sh;g.fillRect(0,y,W,rh);
   const k=Math.min(labs.length,r.vals.length),cw=W/Math.max(1,k);r.vals.slice(0,k).forEach((v,j)=>{const cx=cw*(j+.5);g.fillStyle='#fff';g.font=fnt(Math.min(u*120,rh*.36),'Sans',true);g.textAlign='center';g.textBaseline='bottom';g.fillText(v,cx,y+rh-u*58);g.font=fnt(u*30,'Sans',true);g.fillStyle=labs[j]===s.hl?t.acc:'#fff';g.fillText(labs[j].toUpperCase(),cx,y+rh-u*20);
    if(j)g.fillStyle='rgba(255,255,255,.4)',g.fillRect(cw*j,y+rh-u*150,u*2,u*110)})})});wm(s,t)}});
mk('fx_compare',{name:'Head-to-Head',s:{title:'Who is the best chance creator?',sub:'Top 5 leagues',cols:'Rocha | 97 | Goals for Ciudad Azul\nEvans | 106 | Goals for Royal Castilla',lay:'split',pat:'none'},
 rs(){return P.lines(this.s.cols).map(l=>{const p=l.split('|').map(x=>x.trim());return {name:p[0]||'',v:p[1]||'',lab:p[2]||''}})},
 smart(t){const ls=P.lines(t).filter(Boolean);if(ls.length<2)return false;this.s.cols=ls.map(l=>{const m=l.match(/^(.+?)\s+([\d.,]+[a-zA-Z%]*)\s*(.*)$/);return m?m[1]+' | '+m[2]+' | '+m[3]:l}).join('\n')},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{split:'Big numbers',columns:'Colour columns',plain:'Photo columns'},s.lay))+SMART('Lindqvist 10 goals\nHaddad 8 goals')+sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('cols','Columns (Name | number | label)',s.cols,5)+TX('brand','Brand',s.brand))+photosUI(this.rs().slice(0,5).map((r,i)=>['p'+i,r.name]))+teamsUI(this.rs().map(r=>r.name))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const rs=this.rs().slice(0,5),n=rs.length||1;let top=s.lay==='split'?0:title(s,t,u*50,u*96)+u*10;const cw=(W-(s.lay==='split'?0:u*60)-(n-1)*u*(s.lay==='split'?0:14))/n;
  rs.forEach((r,i)=>{const x=(s.lay==='split'?0:u*30)+i*(cw+(s.lay==='split'?0:u*14)),y=top,h=H-top-(s.lay==='split'?0:u*70),col=kit(r.name)[0];
   blk('c'+i,r.name||('Column '+(i+1)),x,y,cw,h,()=>{g.save();if(s.lay!=='split'){rr(x,y,cw,h,u*20);g.clip()}if(s.lay==='columns'){g.fillStyle=col;g.fillRect(x,y,cw,h)}
    person('p'+i,x,y,cw,h*(s.lay==='split'?.7:.62),s.lay==='columns'?'rgba(255,255,255,.5)':col);const sh=g.createLinearGradient(0,y+h*.35,0,y+h);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,s.lay==='columns'?'rgba(0,0,0,.25)':'rgba(5,10,20,.95)');g.fillStyle=sh;g.fillRect(x,y,cw,h);g.restore();
    const big=Math.min(cw*.62,u*230);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='bottom';g.font=fnt(big,'Anton');g.fillText(r.v,x+cw/2,y+h*.86);g.fillStyle=s.lay==='columns'?'#fff':t.acc;g.font=fnt(Math.min(u*46,cw*.14),'Anton');g.fillText((r.lab||'').toUpperCase(),x+cw/2,y+h*.93,cw-u*10);
    g.font=fnt(Math.min(u*30,cw*.12),'Sans',true);g.fillStyle='#fff';g.fillText(r.name,x+cw/2,y+h*.58+u*30,cw-u*10);if(i&&s.lay==='split'){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x-u*1,y+h*.55,u*3,h*.4)}})});
  if(s.lay==='split'&&s.title)blk('title','Title',u*40,u*30,W-u*80,u*70,()=>{g.fillStyle='rgba(0,0,0,.55)';g.font=fnt(u*38,'Sans',true);const w=Math.min(W-u*80,g.measureText(s.title.toUpperCase()).width+u*50);rr(W/2-w/2,u*30,w,u*70,u*35);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s.title.toUpperCase(),W/2,u*66,W-u*110)});if(s.lay!=='split')wm(s,t)}});
/* =============== 5. TRANSFERS & RANKINGS =============== */
mk('fx_transfer',{name:'Transfer Poster',s:{big:'HERE WE GO',name:'Player Name',from:'Westbridge',to:'Royal Castilla',fee:'€85m + add-ons',pct:'92',lay:'poster',pat:'rays'},
 smart(t){const m=String(t).match(/(.+?)\s+(?:to|→|->|joins)\s+(.+?)(?:\s+(?:from)\s+(.+?))?(?:\s+for\s+(.+))?$/i);if(!m)return false;this.s.name=m[1].trim();this.s.to=m[2].trim();if(m[3])this.s.from=m[3].trim();if(m[4])this.s.fee=m[4].trim()},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{poster:'Here we go',prob:'Probability',done:'Done deal'},s.lay)+PL('big','Big words',{'HERE WE GO':'Here we go','DONE DEAL':'Done deal','OFFICIAL':'Official','RUMOUR':'Rumour'},s.big))+SMART('Player Name to Royal Castilla from Westbridge for €85m')
  +sec('Transfer',TX('name','Player',s.name)+TX('from','From club',s.from)+TX('to','To club',s.to)+TX('fee','Fee',s.fee)+R('pct','Probability %',0,100,+s.pct)+TX('brand','Brand',s.brand))+photosUI([['p0','Player photo']])+teamsUI([s.from,s.to])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();const [c1,c2]=kit(s.to);bg(s,Object.assign({},t,{a:c1==='#ffffff'?t.a:c1,b:t.b}));
  blk('p0','Player',W*.1,H*.1,W*.8,H*.62,()=>person('p0',W*.1,H*.1,W*.8,H*.62,c2),{text:false});const sh=g.createLinearGradient(0,H*.45,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.88)');g.fillStyle=sh;g.fillRect(0,H*.45,W,H*.55);
  blk('big','Big words',u*30,u*40,W-u*60,u*170,()=>{g.fillStyle=t.tx;g.font=fnt(fitFont(s.big,W-u*80,u*170,'Anton',false,u*50),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.big,W/2,u*40)});
  blk('name','Player name',u*40,H*.66,W-u*80,u*140,()=>{g.fillStyle='#fff';g.font=fnt(fitFont(s.name.toUpperCase(),W-u*80,u*130,'Anton',false,u*40),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.name.toUpperCase(),W/2,H*.66)});
  const y=H*.8;blk('move','Clubs',u*60,y,W-u*120,u*160,()=>{const tw=u*200;[[s.from,W*.27],[s.to,W*.73]].forEach(([n,x])=>{g.fillStyle='rgba(255,255,255,.95)';rr(x-tw/2,y,tw,tw*.72,u*18);g.fill();crest(n,x,y+tw*.36,tw*.26)});
   if(s.lay==='prob'){const cx=W/2,cy=y+u*72,r=u*62;g.lineWidth=u*14;g.strokeStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.strokeStyle=t.acc;g.lineCap='round';g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*(+s.pct)/100);g.stroke();g.fillStyle='#fff';g.font=fnt(u*40,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(s.pct+'%',cx,cy)}
   else{g.fillStyle=t.acc;g.font=fnt(u*90,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('→',W/2,y+u*70)}});
  if(s.fee)blk('fee','Fee',W*.25,H-u*90,W*.5,u*70,()=>tagRaw(s.fee,W/2,H-u*90,t,u*32));wm(s,t)}});
const TIERC=['#ff4d6d','#ff8c42','#ffd23f','#7bd389','#4cc9f0','#4361ee','#9b5de5','#64748b'];
mk('fx_tier',{name:'Tier List',s:{title:'Best strikers right now',tiers:'S: Lindqvist, Laurent\nA: Hollis, Okoro, Nyberg\nB: Acosta, Holm, Barnes\nC: Correa, Mendes\nD: Vogel',lay:'chips',pat:'none'},
 rs(){return P.lines(this.s.tiers).map(l=>{const m=l.match(/^([^:]+):(.*)$/);return m?{k:m[1].trim(),items:m[2].split(',').map(x=>x.trim()).filter(Boolean)}:{k:'?',items:l.split(',').map(x=>x.trim())}})},
 smart(t){const ls=P.lines(t).filter(l=>/:/.test(l));if(!ls.length)return false;this.s.tiers=ls.join('\n')},
 ui(){const s=this.s;return sec('Layout',PL('lay','Items as',{chips:'Name chips',badges:'Badges',photos:'Photos'},s.lay))+SMART('S: Lindqvist, Laurent\nA: Hollis')+sec('Tiers',TX('title','Title',s.title)+TX('tiers','Tiers (Label: item, item)',s.tiers,7)+TX('brand','Brand',s.brand))
  +(s.lay==='photos'?photosUI(this.rs().flatMap(r=>r.items).slice(0,20).map((n,i)=>['ti'+i,n])):'')+(s.lay==='badges'?teamsUI(this.rs().flatMap(r=>r.items)):'')+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*50,u*100)+u*16;const rs=this.rs().slice(0,8),n=rs.length||1,rh=Math.min(u*170,(H-y-u*70)/n);let idx=0;
  rs.forEach((r,i)=>{const yy=y+i*rh,h=rh-u*10;blk('tier'+i,'Tier '+r.k,u*30,yy,W-u*60,h,()=>{g.fillStyle=t.card;rr(u*30,yy,W-u*60,h,u*16);g.fill();g.fillStyle=TIERC[i%TIERC.length];rr(u*30,yy,u*150,h,u*16);g.fill();
   g.fillStyle='#fff';g.font=fnt(Math.min(u*80,h*.55),'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(r.k,u*105,yy+h/2);let x=u*200;const maxX=W-u*45;
   r.items.forEach(it=>{const myIdx=idx++;if(s.lay==='chips'){g.font=fnt(Math.min(u*30,h*.24),'Sans',true);const w=g.measureText(it).width+u*36;if(x+w>maxX)return;g.fillStyle='rgba(255,255,255,.12)';rr(x,yy+h/2-h*.22,w,h*.44,h*.22);g.fill();g.fillStyle=t.tx;g.fillText(it,x+w/2,yy+h/2);x+=w+u*12}
    else{const sz=h*.78;if(x+sz>maxX)return;if(s.lay==='badges')crest(it,x+sz/2,yy+h*.42,sz*.36);else person('ti'+myIdx,x,yy+h*.08,sz,sz*.8,TIERC[i%TIERC.length],null,u*10);g.fillStyle=t.tx;g.font=fnt(Math.min(u*20,h*.14),'Sans',true);g.fillText(it,x+sz/2,yy+h*.9,sz);x+=sz+u*12}})})});wm(s,t)}});
mk('fx_bracket',{name:'Knockout Bracket',s:{title:'Round of 16',sub:'Knockout stage',teams:'Ciudad Azul, Lombardi, Lumière, Alpenwald, Northbank, Royal Castilla, Harbour Town, Ruhrstadt, Atlas Club, Bianconera, Skyline City, Vesuvio, Westbridge, Milano Rossa, Tejo, Douro',size:'16',winners:'',lay:'split',pat:'none'},
 tm(){return this.s.teams.split(/,|\n/).map(x=>x.trim()).filter(Boolean)},smart(t){const ls=t.split(/,|\n|\bvs?\b/i).map(x=>x.trim()).filter(x=>x&&!/^\d+$/.test(x));if(ls.length<2)return false;this.s.teams=ls.join(', ');this.s.size=String(ls.length>8?16:ls.length>4?8:4)},
 ui(){const s=this.s;return sec('Layout',PL('size','Teams',{'4':'4','8':'8','16':'16'},s.size)+PL('lay','Style',{split:'Both sides',flags:'Badge grid'},s.lay))+SMART('Ciudad Azul, Lombardi, Lumière, Alpenwald')+sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('teams','Teams in order (comma separated)',s.teams,4)+TX('winners','Winners so far (comma separated, optional)',s.winners,2)+TX('brand','Brand',s.brand))+teamsUI(this.tm())+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let top=title(s,t,u*50,u*110)+u*20;const N=+s.size,tm=this.tm().slice(0,N);while(tm.length<N)tm.push('TBD');
  if(s.lay==='flags'){const cols=4,rows=Math.ceil(N/cols),cw=(W-u*80)/cols,ch=Math.min(cw*.85,(H-top-u*80)/rows);tm.forEach((n,i)=>{const x=u*40+(i%cols)*cw,y=top+Math.floor(i/cols)*ch;blk('t'+i,n,x,y,cw,ch,()=>{g.fillStyle='rgba(255,255,255,.95)';rr(x+u*10,y+u*10,cw-u*20,ch*.62,u*16);g.fill();crest(n,x+cw/2,y+ch*.36,ch*.24);g.fillStyle=t.tx;g.font=fnt(u*26,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(n,x+cw/2,y+ch*.76,cw-u*10)})});return wm(s,t)}
  const rounds=Math.log2(N),wins=s.winners.split(',').map(x=>x.trim()).filter(Boolean),half=N/2,bh=H-top-u*80,colW=(W-u*60)/(rounds*2+1),bs=Math.min(colW*.8,u*78);
  const drawSide=(side)=>{for(let r=0;r<rounds;r++){const cnt=half/Math.pow(2,r),gap=bh/cnt,x=side<0?u*30+r*colW:W-u*30-(r+1)*colW;for(let i=0;i<cnt;i++){const y=top+gap*(i+.5),idx=side<0?i:i+half;
   let name='';if(r===0)name=tm[side<0?i:half+i];else{const w=wins[(side<0?0:half/2)+i+(r>1?half:0)]||'';name=w}
   blk('b'+side+'_'+r+'_'+i,name||'Slot',x,y-bs/2,colW,bs,()=>{g.fillStyle='rgba(255,255,255,.95)';rr(x+(colW-bs)/2,y-bs/2,bs,bs,u*14);g.fill();if(name)crest(name,x+colW/2,y,bs*.34);else{g.fillStyle='#999';g.font=fnt(bs*.4,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText('?',x+colW/2,y)}});
   g.strokeStyle=t.line;g.lineWidth=u*3;const ex=side<0?x+(colW+bs)/2:x+(colW-bs)/2,nx=side<0?x+colW+(colW-bs)/2:x-(colW-bs)/2;if(i%2===0&&r<rounds){const y2=top+gap*(i+1.5);g.beginPath();g.moveTo(ex,y);g.lineTo((ex+nx)/2,y);g.lineTo((ex+nx)/2,y2);g.lineTo(ex,y2);g.moveTo((ex+nx)/2,(y+y2)/2);g.lineTo(nx,(y+y2)/2);g.stroke()}}}};
  drawSide(-1);drawSide(1);const cx=W/2,cy=top+bh/2;blk('trophy','Trophy',cx-colW/2,cy-u*120,colW,u*240,()=>{g.fillStyle=t.acc;g.beginPath();g.moveTo(cx-u*50,cy-u*90);g.lineTo(cx+u*50,cy-u*90);g.quadraticCurveTo(cx+u*48,cy+u*10,cx,cy+u*20);g.quadraticCurveTo(cx-u*48,cy+u*10,cx-u*50,cy-u*90);g.fill();g.fillRect(cx-u*8,cy+u*18,u*16,u*40);g.fillRect(cx-u*36,cy+u*58,u*72,u*16);
   g.strokeStyle=t.acc;g.lineWidth=u*8;g.beginPath();g.arc(cx-u*52,cy-u*60,u*22,Math.PI*.5,Math.PI*1.5);g.stroke();g.beginPath();g.arc(cx+u*52,cy-u*60,u*22,-Math.PI*.5,Math.PI*.5);g.stroke()});wm(s,t)}});
/* menu groups for the Templates page */
window.UMA_FX={setComp:c=>{LIVE_COMP=c},getComp:()=>LIVE_COMP,kit,title,photosUI,SMART,mk,th,bg,crest,wm,tag,P,LOOK,BGS,COMPN,hhmm,dday,lum,media,U,THN,THEMES,person,teamsUI,BADGE,bkey,ini};

/* ---- more trending football designs ---- */
const bigT=(k,label,txt,x,y,w,h,col,font)=>blk(k,label,x,y,w,h,()=>{g.fillStyle=col;g.font=fnt(fitFont(txt,w,h,font||'Anton',false,h*.3),font||'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(txt,x+w/2,y)});
mk('fx_motm',{name:'Man of the Match',s:{big:'MAN OF THE MATCH',name:'Tobi Okafor',club:'Northbank',rating:'9.2',st1:'2 Goals',st2:'1 Assist',st3:'94% Passes',theme:'night',pat:'rays'},
 ui(){const s=this.s;return sec('Player',TX('big','Header',s.big)+TX('name','Player',s.name)+TX('club','Club',s.club)+TX('rating','Rating',s.rating))+sec('Stats',TX('st1','Stat 1',s.st1)+TX('st2','Stat 2',s.st2)+TX('st3','Stat 3',s.st3)+TX('brand','Brand',s.brand))+photosUI([['p0','Player photo (cut out works best)']])+teamsUI([s.club])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);
  bigT('big','Header',s.big,u*50,u*50,W-u*100,u*120,t.acc);
  blk('p0','Player',W*.08,H*.14,W*.84,H*.6,()=>person('p0',W*.08,H*.14,W*.84,H*.6,t.acc),{text:false});
  const sh=g.createLinearGradient(0,H*.5,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.9)');g.fillStyle=sh;g.fillRect(0,H*.5,W,H*.5);
  blk('rating','Rating',W-u*250,H*.18,u*190,u*190,()=>{g.fillStyle=t.acc;g.beginPath();g.arc(W-u*155,H*.18+u*95,u*92,0,7);g.fill();g.fillStyle='#111';g.font=fnt(u*78,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.rating,W-u*155,H*.18+u*100)});
  bigT('name','Player name',s.name.toUpperCase(),u*50,H*.7,W-u*100,u*120,'#fff');
  blk('club','Club',u*50,H*.7+u*130,W-u*100,u*60,()=>{crest(s.club,W/2-u*120,H*.7+u*160,u*26);g.fillStyle='rgba(255,255,255,.85)';g.font=fnt(u*40,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(s.club,W/2-u*80,H*.7+u*162)});
  blk('stats','Stats',u*50,H-u*170,W-u*100,u*110,()=>{const L=[s.st1,s.st2,s.st3].filter(Boolean),bw=(W-u*100-u*20*(L.length-1))/Math.max(1,L.length);L.forEach((x,i)=>{const bx=u*50+i*(bw+u*20);g.fillStyle='rgba(255,255,255,.12)';rr(bx,H-u*170,bw,u*100,u*20);g.fill();g.fillStyle='#fff';g.font=fnt(fitFont(x,bw-u*30,u*44,'Sans',true,u*20),'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(x,bx+bw/2,H-u*120)})});wm(s,t)}});
mk('fx_goalalert',{name:'Goal Alert',s:{big:'GOAL!',name:'Daniel Okoro',min:"67'",home:'Vesuvio',away:'Bianconera',hs:'2',as:'1',theme:'crimson',pat:'rays'},
 ui(){const s=this.s;return sec('Goal',TX('big','Big word',s.big)+TX('name','Scorer',s.name)+TX('min','Minute',s.min))+sec('Score',TX('home','Home',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away',s.away)+TX('as','Away goals',s.as)+TX('brand','Brand',s.brand))+photosUI([['p0','Scorer photo']])+teamsUI([s.home,s.away])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);
  blk('p0','Scorer',W*.05,H*.2,W*.9,H*.55,()=>person('p0',W*.05,H*.2,W*.9,H*.55,t.acc),{text:false});
  blk('big','Big word',u*30,u*40,W-u*60,u*260,()=>{g.save();g.translate(W/2,u*170);g.rotate(-.06);g.font=fnt(fitFont(s.big,W-u*120,u*250,'Anton',false,u*80),'Anton');g.textAlign='center';g.textBaseline='middle';g.lineWidth=u*16;g.strokeStyle='#111';g.strokeText(s.big,0,0);g.fillStyle=t.acc;g.fillText(s.big,0,0);g.restore()});
  const sh=g.createLinearGradient(0,H*.55,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.92)');g.fillStyle=sh;g.fillRect(0,H*.55,W,H*.45);
  bigT('name','Scorer',(s.name+' '+s.min).toUpperCase(),u*50,H*.72,W-u*100,u*100,'#fff');
  blk('score','Score',u*80,H-u*220,W-u*160,u*150,()=>{g.fillStyle='rgba(255,255,255,.95)';rr(u*80,H-u*220,W-u*160,u*150,u*30);g.fill();crest(s.home,u*180,H-u*145,u*48);crest(s.away,W-u*180,H-u*145,u*48);
   g.fillStyle='#111';g.font=fnt(u*96,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.hs+' - '+s.as,W/2,H-u*140)});wm(s,t)}});
mk('fx_quote',{name:'Player Quote',s:{quote:'We never stop believing. This club deserves everything.',name:'Sam Haddad',club:'Harbour Town',theme:'cloud',pat:'none'},
 ui(){const s=this.s;return sec('Quote',TX('quote','Quote',s.quote,4)+TX('name','Who said it',s.name)+TX('club','Club',s.club)+TX('brand','Brand',s.brand))+photosUI([['p0','Their photo']])+teamsUI([s.club])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);
  blk('mark','Quote mark',u*60,u*60,u*220,u*200,()=>{g.fillStyle=t.acc;g.font='900 '+Math.round(u*300)+'px Georgia,serif';g.textAlign='left';g.textBaseline='top';g.fillText('“',u*60,u*20)},{text:false});
  blk('quote','Quote',u*80,u*260,W-u*160,H*.42,()=>{const fs=fitText?u*72:u*72;g.fillStyle=t.tx;g.font=fnt(fs,'Serif',true);const L=wrap(s.quote,W-u*160);let f=fs;while(L.length*f*1.2>H*.42&&f>u*30){f-=u*4;g.font=fnt(f,'Serif',true)}const L2=wrap(s.quote,W-u*160);g.textAlign='left';g.textBaseline='top';L2.forEach((l,i)=>g.fillText(l,u*80,u*260+i*f*1.22))});
  const r=u*150,cy=H-u*230;blk('p0','Photo',u*80,cy-r,r*2,r*2,()=>person('p0',u*80,cy-r,r*2,r*2,t.acc,'circle'),{text:false});
  blk('name','Name',u*420,cy-u*60,W-u*480,u*130,()=>{g.fillStyle=t.tx;g.font=fnt(u*56,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText(s.name,u*420,cy-u*60);crest(s.club,u*445,cy+u*40,u*24);g.globalAlpha=.75;g.font=fnt(u*38,'Sans');g.fillText(s.club,u*485,cy+u*20);g.globalAlpha=1});wm(s,t)}});
mk('fx_countdown',{name:'Match Countdown',s:{num:'3',word:'DAYS TO GO',home:'Royal Castilla',away:'Ciudad Azul',comp:'The Big Derby',when:'Saturday · 21:00',theme:'royal',pat:'grid'},
 ui(){const s=this.s;return sec('Countdown',TX('num','Number',s.num)+TX('word','Words',s.word))+sec('Match',TX('home','Home',s.home)+TX('away','Away',s.away)+TX('comp','Competition or name',s.comp)+TX('when','Date and time',s.when)+TX('brand','Brand',s.brand))+photosUI([['bg','Background photo']])+teamsUI([s.home,s.away])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);
  bigT('comp','Competition',s.comp.toUpperCase(),u*60,u*70,W-u*120,u*90,t.tx);
  blk('num','Number',u*60,u*190,W-u*120,u*520,()=>{g.fillStyle=t.acc;g.font=fnt(u*520,'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.num,W/2,u*170)});
  bigT('word','Words',s.word,u*80,u*720,W-u*160,u*110,t.tx);
  blk('teams','Teams',u*60,u*880,W-u*120,u*260,()=>{crest(s.home,W*.28,u*1000,u*95);crest(s.away,W*.72,u*1000,u*95);g.fillStyle=t.tx;g.font=fnt(u*70,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('VS',W/2,u*1000)});
  tag('when','Date',s.when,W/2,H-u*150,t,u*38);wm(s,t)}});

mk('fx_teamnews',{name:'Team News',s:{team:'Northbank',title:'TEAM NEWS',vs:'vs Westbridge · Sun 16:30',xi:'Hale\nBrooks, Mensah, Costa, Ricci\nHayes, Owusu, Lund\nOkafor, Keller, Moretti',bench:'Pires, Nowak, Doyle, Bellini, Dubois, Silva, Okonkwo',out:'Visser (knee), Kovalenko (calf)',theme:'night',pat:'stripes'},
 ui(){const s=this.s;return sec('Team',TX('team','Team',s.team)+TX('title','Header',s.title)+TX('vs','Opponent and time',s.vs))+sec('Players',TX('xi','Starting XI (one line per row, keeper first)',s.xi,5)+TX('bench','Bench',s.bench,2)+TX('out','Out / injured',s.out,2)+TX('brand','Brand',s.brand))+teamsUI([s.team])+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);
  blk('head','Header',u*60,u*60,W-u*120,u*170,()=>{crest(s.team,u*130,u*140,u*62);g.fillStyle=t.tx;g.font=fnt(fitFont(s.title,W-u*360,u*110,'Anton',false,u*40),'Anton');g.textAlign='left';g.textBaseline='middle';g.fillText(s.title,u*220,u*120);g.fillStyle=t.sub;g.font=fnt(u*36,'Sans',true);g.fillText(s.vs,u*222,u*192)});
  const L=lines(s.xi),top=u*290,rh=Math.min(u*120,(H*.5)/Math.max(1,L.length));
  blk('xi','Starting XI',u*50,top,W-u*100,rh*L.length,()=>{L.forEach((l,i)=>{const y=top+i*rh;g.fillStyle=i%2?t.card:'rgba(255,255,255,.08)';rr(u*50,y,W-u*100,rh-u*10,u*18);g.fill();g.fillStyle=t.acc;g.font=fnt(u*26,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(['GK','DEF','MID','FWD','FWD'][Math.min(i,4)],u*80,y+(rh-u*10)/2);
   g.fillStyle=t.tx;g.font=fnt(fitFont(l,W-u*300,u*42,'Sans',true,u*22),'Sans',true);g.fillText(l,u*200,y+(rh-u*10)/2)})});
  const by=top+rh*L.length+u*30;blk('bench','Bench',u*50,by,W-u*100,u*150,()=>{g.fillStyle=t.sub;g.font=fnt(u*30,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText('BENCH',u*60,by);g.fillStyle=t.tx;g.font=fnt(u*34,'Sans');wrap(s.bench,W-u*120).slice(0,3).forEach((l,i)=>g.fillText(l,u*60,by+u*44+i*u*42))});
  if(s.out)blk('out','Out',u*50,H-u*190,W-u*100,u*120,()=>{g.fillStyle='rgba(239,68,68,.18)';rr(u*50,H-u*190,W-u*100,u*110,u*20);g.fill();g.fillStyle='#ef4444';g.font=fnt(u*30,'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText('OUT',u*80,H-u*135);g.fillStyle=t.tx;g.font=fnt(fitFont(s.out,W-u*300,u*34,'Sans',false,u*20),'Sans');g.fillText(s.out,u*170,H-u*135)});wm(s,t)}});
mk('fx_transfers',{name:'Transfer Roundup',s:{title:'TRANSFER ROUNDUP',sub:'Done deals this week',rows:'Daniel Okoro | Vesuvio → Bosphorus | €75m\nTiago Reis | Westbridge → Milano Rossa | Loan\nMoussa Diallo | Everdale → Hillcrest | £50m\nCallum Reid | Cliffside → Lilyford | £65m\nEddie Asante | Northbank → Glasshouse | £30m',theme:'royal',pat:'grid'},
 ui(){const s=this.s;return sec('Deals',TX('title','Title',s.title)+TX('sub','Line under title',s.sub)+TX('rows','Deals (Player | From → To | Fee)',s.rows,7)+TX('brand','Brand',s.brand))+teamsUI(lines(s.rows).flatMap(l=>{const p=(l.split('|')[1]||'').split('→');return p.map(x=>x.trim())}))+LOOK(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*60,u*120);
y+=u*30;
  const R0=lines(s.rows).map(l=>l.split('|').map(x=>x.trim())),rh=Math.min(u*170,(H-y-u*80)/Math.max(1,R0.length));
  blk('rows','Deals',u*40,y,W-u*80,rh*R0.length,()=>{R0.forEach((r,i)=>{const yy=y+i*rh,h=rh-u*16,[from,to]=(r[1]||'').split('→').map(x=>(x||'').trim());g.fillStyle=t.card;rr(u*40,yy,W-u*80,h,u*24);g.fill();
   crest(from,u*100,yy+h/2,u*30);g.fillStyle=t.acc;g.font=fnt(u*40,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('→',u*160,yy+h/2);crest(to,u*220,yy+h/2,u*30);
   g.fillStyle=t.tx;g.textAlign='left';g.font=fnt(fitFont(r[0]||'',W-u*560,u*44,'Sans',true,u*22),'Sans',true);g.fillText(r[0]||'',u*280,yy+h*.38);g.fillStyle=t.sub;g.font=fnt(u*28,'Sans');g.fillText((from||'')+' → '+(to||''),u*280,yy+h*.7,W-u*560);
   g.fillStyle=t.acc;g.font=fnt(fitFont(r[2]||'',u*220,u*42,'Anton',false,u*20),'Anton');g.textAlign='right';g.fillText(r[2]||'',W-u*80,yy+h/2)})});wm(s,t)}});
/* =============== Poster designs (Dec 20): Goal poster, Matchday poster, Half time scoreboard, Half-time photo poster.
   Umacut's own layouts: no club, league or sponsor marks. Crests are the user's uploads or our neutral badges. =============== */
const shade=(c,f)=>{const m=String(c).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);if(!m)return c;const k=v=>Math.max(0,Math.min(255,Math.round(parseInt(v,16)*f)));return 'rgb('+k(m[1])+','+k(m[2])+','+k(m[3])+')'};
// a soft knitted-shirt texture: rows of small V stitches
function knit(col){const u=U();g.save();g.fillStyle=col;g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=u*2.2;const sx=u*16,sy=u*14;
 for(let y=0;y<H+sy;y+=sy)for(let x=((y/sy)%2)*sx/2;x<W+sx;x+=sx){g.beginPath();g.moveTo(x-sx*.32,y-sy*.3);g.lineTo(x,y+sy*.3);g.lineTo(x+sx*.32,y-sy*.3);g.stroke()}
 // big soft blocks of lighter and darker knit, like the shirt pattern
 let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<10;i++){g.fillStyle=rn()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.06)';g.fillRect(rn()*W,rn()*H,u*(120+rn()*260),u*(60+rn()*160))}
 const v=g.createRadialGradient(W/2,H*.4,W*.2,W/2,H*.5,W*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=v;g.fillRect(0,0,W,H);g.restore()}
function hexes(col){const u=U();const hx=(cx,cy,r,fill)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;i?g.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a)):g.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}g.closePath();if(fill){g.fillStyle=fill;g.fill()}else g.stroke()};
 g.save();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=u*4;
 [[.1,.28,.13,col],[.9,.12,.11,col],[.92,.42,.12,0],[.06,.82,.14,0],[.88,.8,.13,0],[.3,.72,.1,col],[.62,.92,.12,0]].forEach(([x,y,r,f])=>{g.globalAlpha=f?.35:.6;hx(W*x,H*y,W*r,f?shade(f,.7):0)});g.restore()}
mk('fx_goalposter',{name:'Goal Poster',s:{big:'GOAL',name:'Your Name',col:'#d8102e',pcol:'#ffffff'},
 ui(){const s=this.s;return sec('Words',TX('big','Big word behind you',s.big)+TX('name','Name on the plate',s.name)+TX('brand','Brand',s.brand))+photosUI([['p0','Your photo (no background works best)']])+
  '<p class="hint" style="padding:0 4px">Tip: add your photo, then tap Remove background under it, so the big letters show behind you.</p>'+sec('Colours',C('col','Shirt colour',s.col)+C('pcol','Plate colour',s.pcol))},
 draw(){const s=this.s,u=U(),word=(s.big||'GOAL').toUpperCase();knit(s.col);
  // the word twice, huge and white, behind the player
  blk('big','Big word',u*20,u*40,W-u*40,H*.66,()=>{const fs=fitFont(word,W-u*90,H*.33,'Anton',false,u*80);g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='top';g.fillStyle='#fff';
   g.shadowColor='rgba(255,255,255,.35)';g.shadowBlur=u*18;g.fillText(word,W/2,u*50);g.fillText(word,W/2,u*50+fs*1.02);g.shadowBlur=0});
  blk('p0','Your photo',W*.06,H*.08,W*.88,H*.92,()=>{const m=media('p0');if(m){const mw=m.videoWidth||m.width,mh=m.videoHeight||m.height,sc=Math.max(W*.88/mw,H*.92/mh),dw=mw*sc,dh=mh*sc;g.drawImage(m,W/2-dw/2,H-dh,dw,dh)}else person('p0',W*.18,H*.24,W*.64,H*.76,'rgba(255,255,255,.55)')},{text:false});
  blk('plate','Name plate',W*.22,H*.82,W*.56,u*150,()=>{g.save();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=u*20;g.shadowOffsetY=u*8;g.fillStyle=s.pcol;rr(W*.22,H*.82,W*.56,u*130,u*16);g.fill();g.restore();
   const n=(s.name||'').toUpperCase(),fs=fitFont(n,W*.5,u*96,'Anton',false,u*30);g.fillStyle=lum(s.pcol)>.6?s.col:'#fff';g.font=fnt(fs,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(n,W/2,H*.82+u*68)});wm(s,{tx:"#fff"})}});
mk('fx_matchposter',{name:'Matchday Poster',s:{big:'MATCHDAY',home:'Home FC',away:'Away United',when:'Saturday 3:00 PM K.O.',venue:'Your Stadium',col:'#2f6f5c',dim:55},
 ui(){const s=this.s;return sec('Words',TX('big','Title',s.big)+TX('home','Home team',s.home)+TX('away','Away team',s.away)+TX('when','Date and time',s.when)+TX('venue','Stadium',s.venue)+TX('brand','Brand',s.brand))+photosUI([['bg','Stadium photo']])+teamsUI([s.home,s.away])+sec('Colours',C('col','Tint colour',s.col)+R('dim','Tint strength',0,100,s.dim))},
 draw(){const s=this.s,u=U(),p=media('bg');g.fillStyle=shade(s.col,.55);g.fillRect(0,0,W,H);
  if(p){const mw=p.videoWidth||p.width,mh=p.videoHeight||p.height,sc=Math.max(W/mw,H/mh);g.drawImage(p,(W-mw*sc)/2,(H-mh*sc)/2,mw*sc,mh*sc)}
  else{// a simple stadium drawn in lines when there is no photo
   g.save();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=u*3;for(let i=0;i<14;i++){const y=H*.5+i*u*36;g.beginPath();g.moveTo(-u*40,y);g.quadraticCurveTo(W/2,y-u*60,W+u*40,y);g.stroke()}
   g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,H*.86,W,H*.14);g.restore()}
  g.save();g.globalAlpha=(s.dim==null?55:s.dim)/100*.9+.05;g.fillStyle=s.col;g.fillRect(0,0,W,H);g.restore();hexes(s.col);
  bigT('big','Title',(s.big||'').toUpperCase(),u*60,H*.07,W-u*120,u*230,'#fff');
  blk('teams','Teams',u*40,H*.32,W-u*80,u*380,()=>{const cy=H*.32+u*190;crest(s.home,W*.24,cy,u*165);crest(s.away,W*.76,cy,u*165);g.fillStyle='#fff';g.font=fnt(u*150,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText('VS',W/2,cy+u*6)});
  blk('names','Team names',u*40,H*.32+u*400,W-u*80,u*60,()=>{g.fillStyle='rgba(255,255,255,.9)';g.textAlign='center';g.textBaseline='middle';[[s.home,W*.24],[s.away,W*.76]].forEach(([n,x])=>{g.font=fnt(fitFont((n||'').toUpperCase(),W*.4,u*40,'Anton',false,u*20),'Anton');g.fillText((n||'').toUpperCase(),x,H*.32+u*430)})});
  bigT('when','Date and time',(s.when||'').toUpperCase(),u*80,H*.78,W-u*160,u*80,'#fff');
  bigT('venue','Stadium',(s.venue||'').toUpperCase(),u*120,H*.78+u*92,W-u*240,u*70,'#fff');wm(s,{tx:"#fff"})}});
mk('fx_htboard',{name:'Half Time Score',s:{comp:'YOUR LEAGUE',big:'HALF TIME',home:'Home FC',away:'Away United',hs:'3',as:'2',hsc:"Player One '8\nPlayer Two '15\nPlayer Three '32",asc:"Player Four '21\nPlayer Five '44",col:'#1d3fa8'},
 ui(){const s=this.s;return sec('Score',TX('big','Title',s.big)+TX('comp','Competition',s.comp)+TX('home','Home team',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away team',s.away)+TX('as','Away goals',s.as))+
  sec('Scorers',TX('hsc','Home scorers (one per line)',s.hsc,3)+TX('asc','Away scorers (one per line)',s.asc,3)+TX('brand','Brand',s.brand))+teamsUI([s.home,s.away])+photosUI([['bg','Background photo']])+sec('Colours',C('col','Main colour',s.col))},
 draw(){const s=this.s,u=U(),p=media('bg');const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,shade(s.col,1.05));gr.addColorStop(1,shade(s.col,.45));g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(p){const mw=p.videoWidth||p.width,mh=p.videoHeight||p.height,sc=Math.max(W/mw,H/mh);g.save();g.globalAlpha=.35;g.drawImage(p,(W-mw*sc)/2,(H-mh*sc)/2,mw*sc,mh*sc);g.restore()}
  // a faint star-and-line pattern across the top, and a soft light low down like stadium lights
  g.save();g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=u*2;const st=u*120;for(let y=0;y<H*.6;y+=st)for(let x=0;x<W+st;x+=st){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?st*.22:st*.5;i?g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)):g.moveTo(x+r,y)}g.closePath();g.stroke()}
  const lg=g.createRadialGradient(W/2,H*.75,0,W/2,H*.75,W*.8);lg.addColorStop(0,'rgba(255,255,255,.18)');lg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);g.restore();
  blk('comp','Competition',W/2-u*200,u*50,u*400,u*230,()=>{const cx=W/2,cy=u*130,r=u*70;g.save();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.strokeStyle=s.col;g.lineWidth=u*7;
   for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3;g.beginPath();g.arc(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55,r*.42,a+Math.PI*.6,a+Math.PI*1.4);g.stroke()}g.restore();
   g.fillStyle='#fff';g.font=fnt(fitFont((s.comp||'').toUpperCase(),u*380,u*40,'Anton',false,u*20),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText((s.comp||'').toUpperCase(),cx,cy+r+u*14)});
  blk('big','Title',u*110,u*320,W-u*220,u*170,()=>{g.fillStyle=shade(s.col,.35);rr(u*110,u*320,W-u*220,u*165,u*22);g.fill();const tt=(s.big||'').toUpperCase().split('').join(' ');g.fillStyle='#fff';
   g.font=fnt(fitFont(tt,W-u*320,u*96,'Anton',false,u*30),'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(tt,W/2,u*405)});
  blk('score','Score',u*40,u*560,W-u*80,u*300,()=>{const cy=u*710;crest(s.home,u*200,cy,u*125);crest(s.away,W-u*200,cy,u*125);g.fillStyle='#fff';g.font=fnt(u*260,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.hs+':'+s.as,W/2,cy+u*8)});
  const sc=(txt,x,al,k)=>blk(k,al==='left'?'Home scorers':'Away scorers',x-u*230,u*900,u*460,u*300,()=>{g.fillStyle='#fff';g.font=fnt(u*44,'Sans',true);g.textAlign='center';g.textBaseline='top';lines(txt).slice(0,5).forEach((l,i)=>g.fillText(l.toUpperCase(),x,u*920+i*u*54,u*440))});
  sc(s.hsc,u*240,'left','hsc');sc(s.asc,W-u*240,'right','asc');wm(s,{tx:"#fff"})}});
mk('fx_htphoto',{name:'Half-Time Photo',s:{big:'HALF-TIME',home:'Home FC',away:'Away United',hs:'2',as:'1',col:'#1f3fc4',bend:60},
 ui(){const s=this.s;return sec('Score',TX('big','Title',s.big)+TX('home','Home team',s.home)+TX('hs','Home goals',s.hs)+TX('away','Away team',s.away)+TX('as','Away goals',s.as)+TX('brand','Brand',s.brand))+photosUI([['p0','Match photo']])+teamsUI([s.home,s.away])+sec('Look',C('col','Band colour',s.col)+R('bend','Curve',0,100,s.bend))},
 draw(){const s=this.s,u=U(),bend=(s.bend==null?60:s.bend)/100,top=H*.52,dip=u*150*bend;g.fillStyle=s.col;g.fillRect(0,0,W,H);
  blk('p0','Match photo',0,0,W,top+dip,()=>person('p0',0,0,W,top+dip,'rgba(255,255,255,.5)'),{text:false});
  // the colour band rises at the sides and dips in the middle, cutting into the photo
  g.save();g.fillStyle=s.col;g.beginPath();g.moveTo(0,top-dip*.6);g.quadraticCurveTo(W/2,top+dip*1.6,W,top-dip*.6);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
  let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;g.clip();g.globalAlpha=.07;for(let i=0;i<1600;i++){g.fillStyle=rn()<.5?'#fff':'#000';g.fillRect(rn()*W,top-dip+rn()*(H-top+dip),u*2,u*2)}g.restore();
  // the big title, stretched taller at the edges so it follows the curve
  blk('big','Title',u*40,top+dip*.4,W-u*80,H*.3,()=>{const tt=(s.big||'').toUpperCase(),bw=W-u*90,bh=H*.27,c=document.createElement('canvas');c.width=Math.ceil(bw);c.height=Math.ceil(bh);const x=c.getContext('2d');
   let fs=bh*.9;x.font='400 '+Math.round(fs)+'px Anton, Impact, sans-serif';const tw=x.measureText(tt).width;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='bottom';x.save();x.scale(bw/Math.max(tw,1),1);x.fillText(tt,tw/2,bh);x.restore();
   const y0=top+dip*.4,n=Math.ceil(bw/3);for(let i=0;i<n;i++){const sx=i*bw/n,sw=bw/n+1,d=(sx+sw/2)/bw-.5,k=1-.32*bend*(1-4*d*d)*(1);const h=bh*k;g.drawImage(c,sx,0,sw,bh,u*45+sx,y0+bh-h,sw,h)}});
  blk('score','Score',u*80,H-u*262,W-u*160,u*190,()=>{const cy=H-u*162;crest(s.home,W*.28,cy,u*72);crest(s.away,W*.72,cy,u*72);g.fillStyle='#fff';g.font=fnt(u*150,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(s.hs+' - '+s.as,W/2,cy+u*6)});wm(s,{tx:"#fff"})}});
window.FXK={mk,crest,kit,th,bg,title,tag,tagRaw,lum,wm,person,media,LOOK,BGS,teamsUI,photosUI,P,ini,U,BADGE,bkey,THEMES};
window.FX_GROUPS=[['Stats & Tables',['fx_table','fx_ranked','fx_stats','fx_compare']],['Matchday',['fx_fixtures','fx_preview','fx_predict','fx_gameday','fx_countdown']],['Results',['fx_fulltime','fx_goalalert','fx_motm','fx_results','fx_form']],['Line-ups',['fx_lineup','fx_squad','fx_teamnews']],['Transfers & Rankings',['fx_transfer','fx_transfers','fx_quote','fx_tier','fx_bracket']]];
})();
