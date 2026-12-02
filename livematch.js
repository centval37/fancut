/* Umacut: Live Match Commentary.
   Pick a league, see the latest fixtures or results, tap the games you want, then record or add your own video commentary. */
(function(){
const F=window.UMA_FX;if(!F)return;
const {th,bg,crest,wm,COMPN,hhmm,dday,lum,U}=F;
const LEAGUES={PL:'Premier League',PD:'La Liga',SA:'Serie A',BL1:'Bundesliga',FL1:'Ligue 1',CL:'Champions League'};
const SAMPLE={fixtures:[['Arsenal','Chelsea','20:30'],['Liverpool','Man City','17:30'],['Newcastle','Tottenham','15:00'],['Brighton','Aston Villa','15:00']],
 results:[['Arsenal','Chelsea','2','1'],['Liverpool','Man City','1','1'],['Newcastle','Tottenham','3','0'],['Brighton','Aston Villa','0','2']]};
let CACHE={},LOADING=false;
const key=(c,m)=>c+':'+m;
function sampleList(m){return SAMPLE[m].map((x,i)=>m==='fixtures'?{id:'s'+i,h:x[0],a:x[1],utc:null,time:x[2],hs:null,as:null,sample:1}:{id:'s'+i,h:x[0],a:x[1],hs:+x[2],as:+x[3],utc:null,sample:1})}
async function load(c,m,quiet){const k=key(c,m);if(CACHE[k])return CACHE[k];
 try{const base=window.UMA_NATIVE||window.UMA_ANDROID?'https://umacut.online':'';const r=await fetch(base+'/api/football?comp='+c+'&type='+m+'&when=today');const d=await r.json();
  if(d.error==='nokey'){if(!quiet)toast('Live scores are not switched on yet. Showing examples.');return CACHE[k]={list:sampleList(m),err:'nokey'}}
  if(d.error)throw new Error(d.error);
  const list=(d.matches||[]).map((x,i)=>({id:c+i+'-'+(x.utc||''),h:x.h,a:x.a,hs:x.hs,as:x.as,utc:x.utc,time:x.utc?hhmm(x.utc):'',day:x.utc?dday(x.utc):'',venue:x.venue,st:x.st,min:x.min}));
  return CACHE[k]={list:list}}
 catch(e){if(!quiet)toast('Could not load live games. Check your connection.');return {list:sampleList(m),err:'net'}}}
function listHTML(T_){const k=key(T_.s.comp,T_.s.mode),d=CACHE[k];
 if(!d)return '<p class="hint" id="lmMsg">Loading games…</p>';
 const sel=T_.sel;
 const rows=d.list.length?d.list.map(m=>{const on=sel.has(m.id);const mid=m.hs!=null?m.hs+' - '+m.as:(m.time||'vs');
  return '<button type="button" class="lmrow" data-mid="'+esc(m.id)+'" aria-pressed="'+on+'"><i class="lmck">'+(on?'✓':'')+'</i><span class="lmt"><b>'+esc(m.h)+'</b> <em>'+esc(mid)+'</em> <b>'+esc(m.a)+'</b>'+(m.day?'<small>'+esc(m.day)+'</small>':'')+'</span></button>'}).join(''):'<p class="hint">No games found for this league right now. Try another league.</p>';
 return (d.err?'<p class="hint">'+(d.err==='nokey'?'These are example games. Live scores need the football key switched on.':'You are offline. These are example games.')+'</p>':'')+'<div class="lmlist" id="lmList">'+rows+'</div><p class="hint">Tap the games you want on your video (up to 6).</p>'}
const CSS='.lmrow{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid #dcd7ce;background:#faf9f6;color:#1d1b18;border-radius:12px;padding:11px 12px;font:500 14px system-ui}.lmrow[aria-pressed=true]{border-color:#16a34a;background:#eaf7ee}.lmck{flex:none;width:22px;height:22px;border-radius:7px;border:2px solid #b9b3a8;display:grid;place-items:center;font:700 14px system-ui;color:#fff;font-style:normal}.lmrow[aria-pressed=true] .lmck{background:#16a34a;border-color:#16a34a}.lmt{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:baseline}.lmt em{font-style:normal;font-weight:700;color:#16a34a}.lmt small{flex-basis:100%;color:#7a7368;font-size:12px}.lmlist{display:flex;flex-direction:column;gap:8px}.lmbig{display:grid;grid-template-columns:1fr 1fr;gap:8px}';
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
const PILLS=(id,o,v)=>'<div class="pills" id="'+id+'">'+Object.keys(o).map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+(k===v)+'">'+o[k]+'</button>').join('')+'</div>';
const MODES={scores:'Live & today',fixtures:'Coming up',results:'Latest results'};
const LAY={stack:'Games on top',under:'Video on top',full:'Full video'};
F.mk('fx_live',{name:'Live Match Commentary',fmt:'1080x1920',cm:1,openN:2,s:{games:'',comp:'PL',mode:'results',lay:'stack',title:'',cap:'My take',theme:'cloud',pat:'none',brand:'umacut.online'},
 sel:new Set(),
 write(){const d=CACHE[key(this.s.comp,this.s.mode)];if(!d)return;const st=m=>m.st==='LIVE'?'LIVE'+(m.min?' '+m.min+"'":''):m.st==='HT'?'HT':m.st==='FT'||(m.hs!=null&&!m.st)?'FULL-TIME':(m.day?m.day+' '+(m.time||''):m.time||'');
  this.s.games=d.list.filter(m=>this.sel.has(m.id)).slice(0,6).map(m=>[m.h,m.hs!=null&&m.st!=='NS'?m.hs+'-'+m.as:'',m.a,st(m)].join(' | ')).join('\n')},
 sync(){const d=CACHE[key(this.s.comp,this.s.mode)];if(!d)return;if(!this.sel.size||![...this.sel].every(id=>d.list.some(m=>m.id===id)))this.sel=new Set(d.list.slice(0,4).map(m=>m.id))},
 chosen(){if(this.s.games&&this.s.games.trim())return F.P.lines(this.s.games).map((l,i)=>{const p=l.split('|').map(x=>x.trim()),sc=(p[1]||'').split('-');return {id:'e'+i,h:p[0]||'',a:p[2]||'',hs:sc.length===2?sc[0].trim():null,as:sc.length===2?sc[1].trim():null,time:p[1]&&sc.length!==2?p[1]:'',stt:p[3]||''}}).filter(m=>m.h||m.a).slice(0,6);const d=CACHE[key(this.s.comp,this.s.mode)];if(!d)return sampleList(this.s.mode).slice(0,4);return d.list.filter(m=>this.sel.has(m.id)).slice(0,6)},
 async refresh(){const T_=this;LOADING=true;const box=document.getElementById('lmBox');if(box)box.innerHTML='<p class="hint">Loading games…</p>';
  await load(T_.s.comp,T_.s.mode);LOADING=false;if(T!==T_)return;T_.sel=new Set();T_.sync();T_.write();if(T===T_)mount();const b=document.getElementById('lmBox');if(b)b.innerHTML=listHTML(T_);draw()},
 ui(){const s=this.s;setTimeout(()=>{if(T===this&&!CACHE[key(s.comp,s.mode)]&&!LOADING)this.refresh()},0);
  return sec('1. Pick the games',PILLS('lmC',LEAGUES,s.comp)+PILLS('lmM',MODES,s.mode)+'<div id="lmBox">'+listHTML(this)+'</div>')
  +sec('2. Add your commentary','<div class="lmbig"><label class="btn pri">🎥 Record now<input type="file" accept="video/*" capture="user" data-cmv="me" hidden></label><label class="btn">Add video or photo<input type="file" accept="video/*,image/*" data-cmv="me" hidden></label></div>'+AB('rmvid','Remove video')+PL('lay','Layout',LAY,s.lay)+AB('play','▶ Play / pause'))
  +sec('Edit the games','<div class="ctl"><span>Home · Score · Away · Status</span>'+LE('games',{cols:[{ph:'Home',w:3},{ph:'2-1',w:1.3,max:7},{ph:'Away',w:3},{ph:'FT',w:1.8,max:14}],blank:['','','',''],add:'+ Add a game',start:()=>lines(s.games||'').map(l=>{const p=l.split('|').map(x=>x.trim());while(p.length<4)p.push('');return p}),fmt:r=>(r[0].trim()||r[2].trim())?r.map(x=>x.trim()).join(' | '):''})+'</div>')
  +sec('Words',TX('title','Title (optional)',s.title)+TX('brand','Brand',s.brand))
  +sec('Look',PL('theme','Background',{cloud:'Cloud',mist:'Mist',sand:'Sand',sage:'Sage',blush:'Blush',sky:'Sky',night:'Night'},s.theme)+C('acc','Accent colour',s.acc||'#16a34a'))},
 act:cmAct,
 draw(){const s=this.s,t=th(s),u=U();if(s.lay==='full'){g.fillStyle='#111';g.fillRect(0,0,W,H)}else bg(s,t);this.sync();
  const ms=this.chosen(),n=Math.max(1,ms.length),lg=LEAGUES[s.comp]||COMPN[s.comp]||'',res=s.mode==='results';
  const vid=(x,y,w,h,r)=>blk('vid','Your video',x,y,w,h,()=>{g.save();rr(x,y,w,h,r);g.clip();vidBox(this.v.me||this.im.me,x,y,w,h,'Add or record your video');g.restore()},{text:false});
  const card=(m,x,y,w,h,i)=>blk('m'+i,'Game '+(i+1),x,y,w,h,()=>{g.fillStyle=s.lay==='full'?'rgba(255,255,255,.94)':'#ffffff';rr(x,y,w,h,u*22);g.fill();g.strokeStyle=t.line;g.lineWidth=u*2;g.stroke();
   const cy=y+h/2,r=Math.min(h*.3,u*46),fs=Math.min(h*.24,u*34),mid=m.hs!=null?m.hs+'  -  '+m.as:(m.time||'vs');
   crest(m.h,x+w*.14,cy,r);crest(m.a,x+w*.86,cy,r);g.fillStyle='#16130f';g.textBaseline='middle';
   g.font=fnt(fs*.8,'Sans',true);g.textAlign='center';const nm=(q,cx)=>wrap(q,w*.26).slice(0,2).forEach((l,j,A)=>g.fillText(l,cx,cy+r+fs*.75+(j-(A.length-1)/2)*0+j*fs*.9,w*.27));
   if(h>u*150){nm(m.h,x+w*.14);nm(m.a,x+w*.86)}else{g.textAlign='left';g.font=fnt(fs*.7,'Sans',true);g.fillText(m.h.slice(0,14),x+w*.14+r*1.2,cy-fs*.1,w*.22);g.textAlign='right';g.fillText(m.a.slice(0,14),x+w*.86-r*1.2,cy-fs*.1,w*.22)}
   g.textAlign='center';g.fillStyle=t.acc;g.font=fnt(fs*(m.hs!=null?1.5:1.15),'Anton');g.fillText(mid,x+w/2,cy);
   if(m.day||res||m.stt){g.fillStyle=t.sub;g.font=fnt(fs*.55,'Sans',true);g.fillStyle=/^LIVE/.test(m.stt||'')?'#e11d2e':t.sub;g.fillText(m.stt||(res?'FULL-TIME':(m.day||'')),x+w/2,y+h-fs*.55)}});
  const head=(x,y,w)=>{const tt=s.title.trim()||(res?'Latest results':'Fixtures');blk('head','Heading',x,y,w,u*120,()=>{g.textAlign='left';g.textBaseline='top';g.fillStyle=s.lay==='full'?'#fff':t.sub;g.font=fnt(u*30,'Sans',true);g.fillText(lg.toUpperCase(),x,y);g.fillStyle=s.lay==='full'?'#fff':t.tx;if(s.lay==='full'){g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=u*8}g.font=fnt(u*84,'Anton');g.fillText(tt.toUpperCase(),x,y+u*42);g.shadowBlur=0})};
  if(s.lay==='full'){vid(0,0,W,H,0);const cw=W*.62,hh=u*130;head(u*40,u*60,cw);ms.slice(0,4).forEach((m,i)=>card(m,u*40,u*210+i*(hh+u*14),cw,hh,i))}
  else{const areaH=H-u*70,gam=areaH*.5,vidH=areaH*.46,top=u*50;
   const gy=s.lay==='stack'?top:top+vidH+u*30,vy=s.lay==='stack'?top+gam+u*26:top;
   head(u*50,gy,W-u*100);const gt=gy+u*130,avail=gy+gam-gt,hh=Math.min(u*215,(avail-(n-1)*u*14)/n);
   ms.forEach((m,i)=>card(m,u*50,gt+i*(hh+u*14),W-u*100,hh,i));vid(u*50,vy,W-u*100,vidH,u*28)}
  wm(s,s.lay==='full'?Object.assign({},t,{tx:'#fff'}):t)}});
/* tap handlers */
document.addEventListener('click',e=>{
 const L=e.target.closest&&e.target.closest('#lmC button');if(L&&T&&T.id==='fx_live'){T.s.comp=L.dataset.v;L.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===L)));T.refresh();return}
 const M=e.target.closest&&e.target.closest('#lmM button');if(M&&T&&T.id==='fx_live'){T.s.mode=M.dataset.v;M.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===M)));T.refresh();return}
 const R=e.target.closest&&e.target.closest('.lmrow');if(R&&T&&T.id==='fx_live'){const id=R.dataset.mid;if(T.sel.has(id))T.sel.delete(id);else{if(T.sel.size>=6){toast('Pick up to 6 games');return}T.sel.add(id)}
  T.write();mount();draw()}});
})();
