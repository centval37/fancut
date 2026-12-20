/* Umacut Football: live data for every football design + new data templates.
   One "Live data" panel: pick the league (and a team or a game when needed), tap Pull.
   Whatever it pulls is written into the normal text boxes, so you can still edit every word and number. */
(function(){
const F=window.UMA_FX;if(!F)return;
const {mk,th,bg,crest,wm,tag,P,LOOK,BGS,COMPN,hhmm,dday,lum,U,teamsUI,title,photosUI,kit}=F;
const LG={PL:'Premier League',PD:'La Liga',SA:'Serie A',BL1:'Bundesliga',FL1:'Ligue 1',CL:'Champions League',ELC:'Championship',DED:'Eredivisie',PPL:'Primeira Liga'};
const SHORT={PL:'Premier League',PD:'La Liga',SA:'Serie A',BL1:'Bundesliga',FL1:'Ligue 1',CL:'UCL',ELC:'Championship',DED:'Eredivisie',PPL:'Liga Portugal'};
let saved='PL';try{saved=localStorage.getItem('uma-comp')||'PL'}catch(e){}
/* ---------- fetching, with a short memory so we don't hit the 10-a-minute limit ---------- */
const MEM={};
async function get(type,q,quiet){q=q||{};const qs='type='+type+Object.keys(q).map(k=>'&'+k+'='+encodeURIComponent(q[k])).join('');const m=MEM[qs];if(m&&Date.now()-m.t<(type==='scores'?45e3:3e5))return m.d;
 try{const base=window.UMA_NATIVE||window.UMA_ANDROID?'https://umacut.online':'';const r=await fetch(base+'/api/football?'+qs);const d=await r.json();
  if(d.error==='nokey'){if(!quiet)toast('Live data is not switched on yet. The football key needs adding in Vercel.');return null}
  if(d.error==='unsupported'){if(!quiet)toast('Live football data is not available right now.');return null}
  if(d.error==='busy'){if(!quiet)toast('Too many requests right now. Wait a minute and try again.');return null}
  if(d.error)throw new Error(d.error);MEM[qs]={t:Date.now(),d};return d}
 catch(e){if(!quiet)toast('Could not load live data. Check your connection.');return null}}
/* ---------- status words ---------- */
function stTxt(m){if(m.st==='LIVE')return 'LIVE'+(m.min?' '+m.min+"'":'');if(m.st==='HT')return 'HT';if(m.st==='FT')return 'FT';if(m.st==='PST')return 'Postponed';if(m.st==='NS')return hhmm(m.utc);return m.st||''}
const score=m=>m.hs!=null&&m.st!=='NS'?m.hs+'-'+m.as:'';
const ord=n=>{n=+n;const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
/* ---------- what each design pulls ---------- */
const SPEC={};
const spec=(id,o)=>{SPEC[id]=o};
function lvOf(t){const sp=SPEC[t.id]||{};return t.lv||(t.lv={comp:sp.comp||(sp.comps&&!sp.comps.includes(saved)?sp.comps[0]:saved),team:'',match:'',o:Object.assign({},sp.def||{})})}
const listKey=(t,lv)=>{const sp=SPEC[t.id];return sp.need==='team'?['table',{comp:lv.comp}]:[sp.list||'fixtures',{comp:lv.comp}]};
function optsHTML(t,lv){const sp=SPEC[t.id];if(!sp.need)return '';const [ty,q]=listKey(t,lv),d=MEM['type='+ty+'&comp='+q.comp];
 if(!d){setTimeout(()=>loadList(t),0);return '<select class="sel" disabled><option>Loading '+(sp.need==='team'?'teams':'games')+'…</option></select>'}
 if(sp.need==='team'){const rows=d.d.rows||[];if(!lv.team&&rows[0])lv.team=String(rows[0].id);return '<label class="ctl"><span>Team</span><select class="sel" data-lvs="team">'+rows.map(r=>'<option value="'+r.id+'"'+(String(r.id)===lv.team?' selected':'')+'>'+esc(r.team)+'</option>').join('')+'</select></label>'}
 const ms=d.d.matches||[];if(!ms.length)return '<p class="hint">No '+(sp.list==='results'?'recent results':'upcoming games')+' for this league right now.</p>';if(!lv.match||!ms.some(m=>String(m.id)===lv.match))lv.match=String(ms[0].id);
 return '<label class="ctl"><span>Game</span><select class="sel" data-lvs="match">'+ms.map(m=>'<option value="'+m.id+'"'+(String(m.id)===lv.match?' selected':'')+'>'+esc(m.h+(score(m)?' '+score(m)+' ':' vs ')+m.a+' · '+dday(m.utc))+'</option>').join('')+'</select></label>'}
async function loadList(t){const lv=lvOf(t),[ty,q]=listKey(t,lv),d=await get(ty,q,true);if(T!==t)return;const box=document.getElementById('lvOpts');if(box){if(!d){box.innerHTML='<p class="hint">Could not load the list. Tap Pull to try again.</p>';return}box.innerHTML=optsHTML(t,lv)}}
window.UMA_LIVEBOX=function(kind){const t=T,sp=SPEC[t.id]||(SPEC[t.id]={kind,auto:1});const lv=lvOf(t);
 const comps=sp.comps||(sp.top?['TOP'].concat(Object.keys(LG)):Object.keys(LG));
 const lname=c=>c==='TOP'?'Top 6 leagues':LG[c];
 let h=sp.noComp?'':'<div class="pills" id="lvC">'+comps.map(c=>'<button type="button" data-lvc="'+c+'" aria-pressed="'+(c===lv.comp)+'">'+lname(c)+'</button>').join('')+'</div>';
 h+='<div id="lvOpts">'+optsHTML(t,lv)+'</div>';
 (sp.opts||[]).forEach(([k,l,o])=>{h+='<div class="ctl"><span>'+l+'</span><div class="pills" data-lvo="'+k+'">'+Object.keys(o).map(v=>'<button type="button" data-v="'+v+'" aria-pressed="'+(String(lv.o[k])===v)+'">'+o[v]+'</button>').join('')+'</div></div>'});
 h+='<button type="button" class="btn pri" data-lvgo="1">⚡ Pull live data</button><p class="hint" style="display:block">Everything it fills in stays editable below. Free live scores can be a few minutes behind.</p>';
 return '<section class="sec lvsec" data-t="⚡ Live data"><h3>⚡ Live data</h3><div class="secb">'+h+'</div></section>'};
window.UMA_LIVEGO=async function(t,kind){const sp=SPEC[t.id]||(SPEC[t.id]={kind});if(!sp.go)sp.go=async(t2,lv)=>{const d=await get(sp.kind||kind,{comp:lv.comp});if(!d)return;if(t2.live)t2.live(d,sp.kind||kind);return true};const lv=lvOf(t);toast('Loading…');F.setComp(lv.comp==='TOP'?'PL':lv.comp);
 let ok=false;try{ok=await sp.go(t,lv)}catch(e){console.error(e);toast('Could not read that data');return}if(ok===false||ok==null)return;if(T!==t)return;mount();draw();toast('Updated. Tap any text below to change it.')};
/* taps in the live panel */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lvc],[data-lvgo],.pills[data-lvo] button');if(!b||!T||!T.lv)return;const lv=T.lv;
 if(b.dataset.lvc){lv.comp=b.dataset.lvc;lv.team='';lv.match='';if(b.dataset.lvc!=='TOP')try{localStorage.setItem('uma-comp',lv.comp)}catch(_){}b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const box=document.getElementById('lvOpts');if(box)box.innerHTML=optsHTML(T,lv);return}
 if(b.dataset.lvgo){UMA_LIVEGO(T);return}
 const k=b.parentNode.dataset.lvo;lv.o[k]=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-lvs]');if(s&&T&&T.lv)T.lv[s.dataset.lvs]=s.value});
/* put the live panel into designs that did not have one: right after their first section */
function withLive(id){const t=TPL[id];if(!t||t._lw)return;t._lw=1;const o=t.ui;t.ui=function(){const h=o.call(this);if(h.indexOf('lvsec')>-1)return h;const i=h.indexOf('</section>');return i<0?UMA_LIVEBOX()+h:h.slice(0,i+10)+UMA_LIVEBOX()+h.slice(i+10)}}
const pickMatch=async(lv,list)=>{const d=await get(list||'fixtures',{comp:lv.comp});if(!d)return null;const ms=d.matches||[];if(!ms.length){toast('No games found for this league right now');return null}return ms.find(m=>String(m.id)===lv.match)||ms[0]};
const pickTeam=async lv=>{const tb=await get('table',{comp:lv.comp});if(!tb)return null;const row=(tb.rows||[]).find(r=>String(r.id)===lv.team)||(tb.rows||[])[0];if(!row){toast('No table for this league yet');return null}const d=await get('team',{id:row.id});if(!d)return null;return {tb,row,d}};

/* ===== existing designs ===== */
spec('fx_fixtures',{kind:'fixtures',go:async(t,lv)=>{const d=await get('fixtures',{comp:lv.comp});if(!d)return;if(!d.matches.length){toast('No upcoming games for this league');return false}t.live(d);return true}});
spec('fx_predict',{kind:'fixtures',go:async(t,lv)=>{const d=await get('fixtures',{comp:lv.comp});if(!d)return;if(!d.matches.length){toast('No upcoming games for this league');return false}t.live(d);return true}});
spec('fx_results',{kind:'results',go:async(t,lv)=>{const d=await get('results',{comp:lv.comp});if(!d)return;if(!d.matches.length){toast('No recent results for this league');return false}t.live(d);return true}});
spec('fx_preview',{need:'match',list:'fixtures',go:async(t,lv)=>{const m=await pickMatch(lv,'fixtures');if(!m)return;t.live({matches:[m]});return true}});
spec('fx_fulltime',{need:'match',list:'results',go:async(t,lv)=>{const m=await pickMatch(lv,'results');if(!m)return;t.live({matches:[m]});return true}});
spec('fx_gameday',{need:'match',list:'fixtures',go:async(t,lv)=>{const m=await pickMatch(lv,'fixtures');if(!m)return;Object.assign(t.s,{home:m.h,away:m.a,details:(LG[lv.comp]||'')+' · '+dday(m.utc)+' '+hhmm(m.utc)+(m.venue?' · '+m.venue:'')});return true}});
spec('fx_table',{kind:'table',opts:[['view','Table',{total:'Overall',home:'Home only',away:'Away only'}],['show','Show',{'4':'Top 4','6':'Top 6','10':'Top 10','20':'Full table'}]],def:{view:'total',show:'6'},
 go:async(t,lv)=>{const d=await get('table',{comp:lv.comp});if(!d)return;const rows=(lv.o.view==='home'?d.home:lv.o.view==='away'?d.away:d.rows)||[];if(!rows.length){toast('No table for this league yet');return false}
  const n=+lv.o.show;t.s.cols='PL W D L GD PTS';t.s.rows=rows.slice(0,n).map(r=>r.pos+' '+r.team+' '+r.pl+' '+r.w+' '+r.d+' '+r.l+' '+(r.gd>0?'+':'')+r.gd+' '+r.pts).join('\n');
  t.s.title=LG[lv.comp];t.s.sub=({total:'',home:'Home table · ',away:'Away table · '}[lv.o.view])+(n>=20?'Full table':'Top '+n)+(d.md?' · Matchday '+d.md:'');if(n>10&&t.s.lay==='card')t.s.lay='full';return true}});
spec('fx_ranked',{kind:'scorers',opts:[['metric','Rank by',{goals:'Goals',assists:'Assists',ga:'Goals + assists',pens:'Penalties'}],['show','Show',{'5':'Top 5','10':'Top 10'}]],def:{metric:'goals',show:'10'},
 go:async(t,lv)=>{const d=await get('scorers',{comp:lv.comp,limit:30});if(!d)return;const k=lv.o.metric,val=r=>k==='ga'?r.goals+r.assists:r[k];const rs=d.rows.slice().sort((a,b)=>val(b)-val(a)).filter(r=>val(r)>0).slice(0,+lv.o.show);if(!rs.length){toast('No numbers yet');return false}
  t.s.rows=rs.map((r,i)=>(i+1)+'. '+r.name+' | '+r.team+' '+val(r)).join('\n');t.s.title={goals:'Top scorers',assists:'Most assists',ga:'Goal involvements',pens:'Penalty goals'}[k];t.s.sub=LG[lv.comp];return true}});
spec('fx_stats',{kind:'scorers',opts:[['show','Players',{'1':'1','2':'2','3':'3','4':'4'}]],def:{show:'3'},
 go:async(t,lv)=>{const d=await get('scorers',{comp:lv.comp,limit:10});if(!d)return;const rs=d.rows.slice(0,+lv.o.show);if(!rs.length){toast('No numbers yet');return false}
  t.s.labels='Games, Goals, Assists';t.s.rows=rs.map(r=>r.name+' | '+r.played+', '+r.goals+', '+r.assists).join('\n');t.s.title=LG[lv.comp]+' top scorers';t.s.hl='Goals';if(rs.length===1)t.s.lay='big';return true}});
spec('fx_compare',{kind:'scorers',opts:[['metric','Compare',{goals:'Goals',assists:'Assists'}],['show','Players',{'2':'2','3':'3','4':'4'}]],def:{metric:'goals',show:'2'},
 go:async(t,lv)=>{const d=await get('scorers',{comp:lv.comp,limit:20});if(!d)return;const k=lv.o.metric,rs=d.rows.slice().sort((a,b)=>b[k]-a[k]).slice(0,+lv.o.show);if(!rs.length){toast('No numbers yet');return false}
  t.s.cols=rs.map(r=>r.name+' | '+r[k]+' | '+(k==='goals'?'Goals':'Assists')+' for '+r.team).join('\n');t.s.title=k==='goals'?'Who scores more?':'Who creates more?';t.s.sub=LG[lv.comp];return true}});
spec('fx_form',{need:'team',go:async(t,lv)=>{const r=await pickTeam(lv);if(!r)return;const f=r.d.form.split('').reverse().join('');if(!f){toast('No finished games yet');return false}
  Object.assign(t.s,{team:r.d.name,form:f,label:'Last '+f.length+' games (oldest to newest)',caption:r.d.name+' · '+ord(r.row.pos)+' in the '+LG[lv.comp]});return true}});
spec('fx_squad',{need:'team',go:async(t,lv)=>{const r=await pickTeam(lv);if(!r)return;const sq=r.d.squad;if(!sq.length){toast('No squad list for this team');return false}const by=p=>sq.filter(x=>x.pos===p).map(x=>x.name).join(', ');
  Object.assign(t.s,{gk:by('gk'),def:by('def'),mid:by('mid'),fwd:by('fwd'),coach:r.d.coach||'',sub:r.d.name+' squad'});return true}});
spec('fx_lineup',{need:'team',go:async(t,lv)=>{const r=await pickTeam(lv);if(!r)return;const sq=r.d.squad;if(!sq.length){toast('No squad list for this team');return false}
  const f=String(t.s.form||'4-3-3').split('-').map(Number),nd=f[0],nf=f[f.length-1],nm=f.slice(1,-1).reduce((a,b)=>a+b,0);
  const take=(p,n)=>sq.filter(x=>x.pos===p).slice(0,n),pl=take('gk',1).concat(take('def',nd),take('mid',nm),take('fwd',nf));
  t.s.players=pl.map(x=>(x.num||'')+' '+x.name).map(x=>x.trim()).join('\n');t.s.team=r.d.name;t.s.coach=r.d.coach||'';t.s.sub=r.d.name;t.s.rat=false;toast('Line-ups are not in the free feed, so this is filled from the squad. Swap any names.');return true}});
spec('fx_bracket',{kind:'bracket',comps:['CL','EC','WC'],comp:'CL',go:async(t,lv)=>{const d=await get('bracket',{comp:lv.comp});if(!d)return;if(!d.stages.length){toast('The knockout rounds have not started yet');return false}
  const st=d.stages.find(s=>s.stage==='LAST_16')||d.stages[0],pairs=[],seen=new Set();st.matches.forEach(m=>{const k=[m.h,m.a].sort().join('|');if(seen.has(k))return;seen.add(k);pairs.push(m)});
  const tm=pairs.flatMap(m=>[m.h,m.a]),N=tm.length>8?16:tm.length>4?8:4;const wins=d.stages.slice(d.stages.indexOf(st)).flatMap(s=>s.matches.filter(m=>m.win&&m.win!=='DRAW').map(m=>m.win==='HOME_TEAM'?m.h:m.a));
  Object.assign(t.s,{teams:tm.join(', '),size:String(N),title:{PLAYOFFS:'Knockout play-offs',LAST_16:'Round of 16',QUARTER_FINALS:'Quarter-finals',SEMI_FINALS:'Semi-finals',FINAL:'Final'}[st.stage]||'Knockouts',sub:LG[lv.comp]||d.comp||'',winners:[...new Set(wins)].join(', ')});return true}});
['fx_gameday','fx_form','fx_squad','fx_lineup','fx_stats','fx_compare','fx_bracket','fx_preview','fx_fulltime'].forEach(withLive);

/* ===== new designs ===== */
const card=(t,x,y,w,h,r)=>{g.fillStyle=lum(t.a)>.5?'#ffffff':t.card;rr(x,y,w,h,r);g.fill();if(lum(t.a)>.5){g.strokeStyle=t.line;g.lineWidth=U()*2;g.stroke()}};
const chipCol=st=>/^LIVE/i.test(st)?'#e11d2e':/^HT/i.test(st)?'#f59e0b':/^FT/i.test(st)?'#6b7280':null;
/* 1. Scores: live, half-time, full-time and upcoming, marked clearly */
const SC_WHEN={today:'Today',yesterday:'Yesterday',tomorrow:'Tomorrow',week:'This week'};
mk('fx_scores',{name:'Scores & Live',openN:2,s:{title:'Scores',sub:'Top leagues · Today',lay:'cards',showLg:true,
  rows:"Northbank | 2-1 | Westbridge | LIVE 67' | Top Division\nHarbour Town | 1-1 | Skyline City | HT | Top Division\nCiudad Azul | 3-0 | Solana | FT | Liga Sol\nRoyal Castilla | 2-2 | Atlas Club | FT | Liga Sol\nLombardi | | Bianconera | 20:45 | Lega Uno\nAlpenwald | | Ruhrstadt | 18:30 | Liga Nord"},
 rs(){return P.lines(this.s.rows).map(l=>{const p=l.split('|').map(x=>x.trim());return {h:p[0]||'',sc:p[1]||'',a:p[2]||'',st:p[3]||'',lg:p[4]||''}}).filter(r=>r.h||r.a)},
 ui(){const s=this.s;return sec('Layout',PL('lay','Style',{cards:'Cards',list:'Clean list'},s.lay)+TG('showLg','Show league names',s.showLg))+UMA_LIVEBOX('scores')
  +sec('Games','<div class="ctl"><span>Home · Score · Away · Status (LIVE 67\', HT, FT or a time)</span>'+LE('rows',{cols:[{ph:'Home',w:3},{ph:'2-1',w:1.4,max:7},{ph:'Away',w:3},{ph:'FT',w:1.8,max:12}],blank:['','','','',''],add:'+ Add a game',start:()=>lines(s.rows).map(l=>{const p=l.split('|').map(x=>x.trim());while(p.length<5)p.push('');return p}),fmt:r=>(r[0].trim()||r[2].trim())?[r[0],r[1],r[2],r[3],r[4]||''].map(x=>String(x).trim()).join(' | '):''})+'</div>'+TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('brand','Brand',s.brand))+teamsUI(this.rs().flatMap(r=>[r.h,r.a]))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*60,u*120)+u*20;const rs=this.rs().slice(0,14),items=[];let last=null;
  rs.forEach(r=>{if(s.showLg&&r.lg&&r.lg!==last){items.push({hd:r.lg});last=r.lg}items.push(r)});
  const units=items.reduce((a,x)=>a+(x.hd?.5:1),0)||1,bot=H-u*100,rh=Math.min(u*128,(bot-y)/units);let k=0;
  items.forEach(it=>{if(it.hd){const yy=y;blk('lg'+k,'League',u*50,yy,W-u*100,rh*.5,()=>{g.fillStyle=t.acc;g.font=fnt(Math.min(u*30,rh*.26),'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(it.hd.toUpperCase(),u*56,yy+rh*.27)});y+=rh*.5;k++;return}
   const r=it,yy=y,x=u*40,w=W-u*80,h=rh-u*12,cy=yy+h/2;blk('g'+k,'Game',x,yy,w,h,()=>{if(s.lay==='cards')card(t,x,yy,w,h,u*20);else{g.strokeStyle=t.line;g.lineWidth=u*2;g.beginPath();g.moveTo(x,yy+h+u*4);g.lineTo(x+w,yy+h+u*4);g.stroke()}
    const cr=h*.26,fs=Math.min(u*36,h*.3),mid=W/2,sw=Math.min(u*190,w*.22);crest(r.h,mid-sw/2-cr*1.4,cy,cr);crest(r.a,mid+sw/2+cr*1.4,cy,cr);
    g.fillStyle=t.tx;g.font=fnt(fs,'Sans',true);g.textBaseline='middle';g.textAlign='right';g.fillText(r.h,mid-sw/2-cr*2.8,cy,mid-sw/2-cr*2.8-x-u*16);g.textAlign='left';g.fillText(r.a,mid+sw/2+cr*2.8,cy,x+w-(mid+sw/2+cr*2.8)-u*16);
    const cc=chipCol(r.st),isScore=!!r.sc;g.textAlign='center';
    if(isScore){g.fillStyle=cc==='#e11d2e'?'#e11d2e':t.tx;g.font=fnt(h*.42,'Anton');g.fillText(r.sc.replace('-',' - '),mid,cy-(r.st?h*.1:0))}else{g.fillStyle=t.acc;g.font=fnt(h*.32,'Anton');g.fillText(r.st||'vs',mid,cy)}
    if(isScore&&r.st){const fs2=h*.17;g.font=fnt(fs2,'Sans',true);const tw=g.measureText(r.st).width+fs2*(cc==='#e11d2e'?2.2:1.2),ch=fs2*1.55,cx=mid-tw/2,ty=cy+h*.2;g.fillStyle=cc||t.acc;rr(cx,ty,tw,ch,ch/2);g.fill();g.fillStyle='#fff';
     if(cc==='#e11d2e'){g.beginPath();g.arc(cx+fs2*.75,ty+ch/2,fs2*.28,0,7);g.fill();g.textAlign='left';g.fillText(r.st,cx+fs2*1.3,ty+ch/2+fs2*.04)}else{g.textAlign='center';g.fillText(r.st,mid,ty+ch/2+fs2*.04)}}});y+=rh;k++});
  wm(s,t)}});
spec('fx_scores',{kind:'scores',top:true,comp:'TOP',opts:[['when','When',SC_WHEN]],def:{when:'today'},
 go:async(t,lv)=>{const d=await get('scores',{comp:lv.comp,when:lv.o.when});if(!d)return;if(!d.matches.length){toast('No games '+SC_WHEN[lv.o.when].toLowerCase()+' in this league');return false}
  const ORD=['PL','PD','SA','BL1','FL1','CL','ELC','DED','PPL'],lv2=m=>['LIVE','HT'].includes(m.st),hasL=c=>d.matches.some(m=>m.comp===c&&lv2(m)),ci=c=>(hasL(c)?-100:0)+(ORD.indexOf(c)<0?50:ORD.indexOf(c));
  const ms=d.matches.slice().sort((a,b)=>ci(a.comp)-ci(b.comp)||(lv2(b)?1:0)-(lv2(a)?1:0));
  t.s.rows=ms.slice(0,14).map(m=>[m.h,score(m),m.a,lv.o.when==='today'||m.st!=='NS'?stTxt(m):dday(m.utc)+' '+hhmm(m.utc),SHORT[m.comp]||m.compName].join(' | ')).join('\n');
  t.s.showLg=lv.comp==='TOP';t.s.sub=(lv.comp==='TOP'?'Top leagues':LG[lv.comp])+' · '+SC_WHEN[lv.o.when];const live=ms.filter(m=>m.st==='LIVE'||m.st==='HT').length;if(live)t.s.title='Live scores';else if(lv.o.when==='tomorrow')t.s.title='Fixtures';else t.s.title='Scores';return true}});
/* 2. Top 6 leagues: who leads where */
const LG6={PL:1,PD:1,SA:1,BL1:1,FL1:1};
mk('fx_leaders',{name:'Top 6 Leagues',openN:2,s:{title:'Who leads Europe?',sub:'Top 6 leagues',n:'4',
  ln0:'Top Division',lr0:'Northbank 29, Skyline City 23, Westbridge 22, Harbour Town 22',ln1:'Liga Sol',lr1:'Royal Castilla 31, Ciudad Azul 28, Castellón Gold 26, Atlas Club 24',ln2:'Lega Uno',lr2:'Vesuvio 25, Lombardi 24, Milano Rossa 24, Lupa 24',
  ln3:'Liga Nord',lr3:'Alpenwald 31, Saxonia 22, Ruhrstadt 22, Neckarsberg 21',ln4:'Ligue Une',lr4:'Artois 28, Lumière 27, Calanques 25, Flandre 23',ln5:'Champions Cup',lr5:'Northbank 15, Alpenwald 15, Lombardi 12, Royal Castilla 12'},
 rows(i){return String(this.s['lr'+i]||'').split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)\s+(-?\d+)$/);return m?{team:m[1],pts:m[2]}:{team:x,pts:''}})},
 ui(){const s=this.s;let w='';for(let i=0;i<6;i++)w+=TX('ln'+i,'League '+(i+1),s['ln'+i])+TX('lr'+i,'Teams and points (Team 29, Team 23…)',s['lr'+i],2);
  return sec('Layout',PL('n','Teams per league',{'3':'Top 3','4':'Top 4','5':'Top 5'},s.n))+UMA_LIVEBOX('leaders')+sec('Leagues',w)+sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+TX('brand','Brand',s.brand))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const y0=title(s,t,u*50,u*110)+u*16,n=+s.n,cols=W>H?3:2,rowsN=Math.ceil(6/cols),gap=u*18,cw=(W-u*60-(cols-1)*gap)/cols,ch=(H-y0-u*100-(rowsN-1)*gap)/rowsN;
  for(let i=0;i<6;i++){const nmL=String(s['ln'+i]||'').trim();if(!nmL)continue;const x=u*30+(i%cols)*(cw+gap),y=y0+Math.floor(i/cols)*(ch+gap),rs=this.rows(i).slice(0,n);
   blk('l'+i,nmL,x,y,cw,ch,()=>{card(t,x,y,cw,ch,u*22);const hh=Math.min(u*64,ch*.2);g.fillStyle=t.acc;rr(x,y,cw,hh,u*22);g.fill();g.fillRect(x,y+hh/2,cw,hh/2);g.fillStyle=lum(t.acc)>.6?'#111':'#fff';g.font=fnt(hh*.46,'Sans',true);g.textAlign='center';g.textBaseline='middle';g.fillText(nmL.toUpperCase(),x+cw/2,y+hh/2,cw-u*20);
    const rh=(ch-hh-u*14)/Math.max(n,1);rs.forEach((r,j)=>{const ry=y+hh+u*6+j*rh,cy=ry+rh/2,fs=Math.min(u*32,rh*.38);g.fillStyle=j===0?t.acc:t.sub;g.font=fnt(fs,'Sans',true);g.textAlign='left';g.fillText(String(j+1),x+u*18,cy);crest(r.team,x+u*66,cy,Math.min(rh*.3,u*26));
     g.fillStyle=t.tx;g.font=fnt(fs,'Sans',j===0);g.fillText(r.team,x+u*100,cy,cw-u*190);g.textAlign='right';g.font=fnt(fs,'Sans',true);g.fillText(r.pts,x+cw-u*18,cy)})})}
  wm(s,t)}});
const SIXTH={CL:'Champions League',DED:'Eredivisie',PPL:'Primeira Liga',ELC:'Championship'};
spec('fx_leaders',{kind:'leaders',noComp:true,opts:[['sixth','6th league',SIXTH]],def:{sixth:'CL'},
 go:async(t,lv)=>{const list=['PL','PD','SA','BL1','FL1',lv.o.sixth];const d=await get('leaders',{comps:list.join(',')});if(!d)return;let ok=0;
  d.leagues.forEach((L,i)=>{if(!L.rows.length)return;ok++;t.s['ln'+i]=LG[L.code]||L.comp;t.s['lr'+i]=L.rows.slice(0,5).map(r=>r.team+' '+r.pts).join(', ')});if(!ok){toast('Could not load the tables');return false}if(ok<6)toast('Some leagues did not load. You can type them in.');return true}});
/* 3. Title race / top 4 / relegation battle */
mk('fx_race',{name:'Title Race',openN:2,s:{title:'Title race',sub:'Top Division · Matchday 13',rows:'Northbank | 29 | 13\nSkyline City | 26 | 13\nWestbridge | 25 | 13\nHarbour Town | 22 | 13\nHillcrest | 21 | 13',gap:true},
 rs(){return P.lines(this.s.rows).map(l=>{const p=l.split('|').map(x=>x.trim());return {team:p[0]||'',pts:parseFloat(p[1])||0,pl:p[2]||''}}).filter(r=>r.team)},
 ui(){const s=this.s;return sec('Words',TX('title','Title',s.title)+TX('sub','Small line',s.sub)+'<div class="ctl"><span>Teams · Points · Played</span>'+LE('rows',{cols:[{ph:'Team',w:3},{ph:'Pts',w:1,m:'numeric',max:4},{ph:'Played',w:1,m:'numeric',max:3}],blank:['','',''],add:'+ Add a team',start:()=>lines(s.rows).map(l=>{const p=l.split('|').map(x=>x.trim());return [p[0]||'',p[1]||'',p[2]||'']}),fmt:r=>r[0].trim()?r.map(x=>x.trim()).join(' | '):''})+'</div>'+TG('gap','Show points behind the leader',s.gap)+TX('brand','Brand',s.brand))+UMA_LIVEBOX('table')+teamsUI(this.rs().map(r=>r.team))+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);let y=title(s,t,u*60,u*130)+u*30;const rs=this.rs().slice(0,8),n=Math.max(1,rs.length),mx=Math.max(1,...rs.map(r=>r.pts)),mn=Math.min(...rs.map(r=>r.pts)),base=Math.max(0,mn-(mx-mn)*1.2-3);
  const bot=H-u*110,rh=Math.min(u*150,(bot-y)/n),x0=u*40,lw=u*300,bw=W-x0-lw-u*150;
  rs.forEach((r,i)=>{const yy=y+i*rh,h=rh*.62,cy=yy+rh/2;blk('r'+i,r.team,x0,yy,W-u*80,rh,()=>{crest(r.team,x0+h*.45,cy,h*.42);g.fillStyle=t.tx;g.font=fnt(Math.min(u*36,rh*.28),'Sans',true);g.textAlign='left';g.textBaseline='middle';g.fillText(r.team,x0+h,cy,lw-h);
    const p=(r.pts-base)/(mx-base||1),bx=x0+lw,bl=Math.max(h*.6,bw*p),[c1]=kit(r.team);g.fillStyle=i===0?t.acc:c1;g.globalAlpha=i===0?1:.85;rr(bx,cy-h/2,bl,h,h*.3);g.fill();g.globalAlpha=1;
    g.fillStyle=lum(i===0?t.acc:c1)>.6?'#111':'#fff';g.font=fnt(h*.55,'Anton');g.textAlign='right';g.fillText(String(r.pts),bx+bl-h*.25,cy+h*.03);
    if(s.gap){g.textAlign='left';g.font=fnt(Math.min(u*30,rh*.24),'Sans',true);g.fillStyle=i===0?t.acc:t.sub;g.fillText(i===0?'LEADER':'−'+(rs[0].pts-r.pts),bx+bl+u*14,cy)}
    if(r.pl){g.fillStyle=t.sub;g.font=fnt(Math.min(u*22,rh*.17),'Sans');g.textAlign='left';g.fillText(r.pl+' played',x0+h,cy+rh*.25,lw-h)}})});
  wm(s,t)}});
spec('fx_race',{kind:'table',opts:[['mode','Race',{title:'Title race',top4:'Top 4 race',drop:'Relegation battle'}]],def:{mode:'title'},
 go:async(t,lv)=>{const d=await get('table',{comp:lv.comp});if(!d)return;const R=d.rows||[];if(!R.length){toast('No table yet');return false}const n=R.length;
  const pick=lv.o.mode==='top4'?R.slice(2,7):lv.o.mode==='drop'?R.slice(Math.max(0,n-6)):R.slice(0,5);
  t.s.rows=pick.map(r=>r.team+' | '+r.pts+' | '+r.pl).join('\n');t.s.title={title:'Title race',top4:'Race for the top 4',drop:'Relegation battle'}[lv.o.mode];t.s.sub=LG[lv.comp]+(d.md?' · Matchday '+d.md:'');t.s.gap=lv.o.mode!=='drop';return true}});
/* 4. Head-to-head record between two clubs */
mk('fx_h2h',{name:'H2H Record',openN:2,s:{title:'Head to head',home:'Northbank',away:'Westbridge',hw:'5',dr:'3',aw:'2',note:'Last 10 meetings',last:'Northbank | 1-0 | Westbridge | Mar 2025\nWestbridge | 1-1 | Northbank | Nov 2024\nNorthbank | 5-0 | Westbridge | Apr 2024'},
 ls(){return P.lines(this.s.last).map(l=>{const p=l.split('|').map(x=>x.trim());return {h:p[0]||'',sc:p[1]||'',a:p[2]||'',d:p[3]||''}}).filter(r=>r.h)},
 ui(){const s=this.s;return UMA_LIVEBOX('h2h')+sec('Record',TX('home','Team 1',s.home)+TX('away','Team 2',s.away)+'<div class="row2">'+TX('hw','Team 1 wins',s.hw)+TX('aw','Team 2 wins',s.aw)+'</div>'+TX('dr','Draws',s.dr)+TX('note','Small line',s.note))
  +sec('Last meetings','<div class="ctl"><span>Home · Score · Away · Date</span>'+LE('last',{cols:[{ph:'Home',w:3},{ph:'1-0',w:1.3,max:7},{ph:'Away',w:3},{ph:'Date',w:2}],blank:['','','',''],add:'+ Add a game',start:()=>lines(s.last).map(l=>{const p=l.split('|').map(x=>x.trim());while(p.length<4)p.push('');return p}),fmt:r=>r[0].trim()?r.map(x=>x.trim()).join(' | '):''})+'</div>'+TX('title','Title',s.title)+TX('brand','Brand',s.brand))+teamsUI([s.home,s.away])+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const y=title(s,t,u*50,u*110)+u*20,cr=u*95,hw=+s.hw||0,dr=+s.dr||0,aw=+s.aw||0,tot=Math.max(1,hw+dr+aw),[c1]=kit(s.home),[c2]=kit(s.away);
  blk('teams','Teams',u*40,y,W-u*80,cr*2.9,()=>{crest(s.home,W*.2,y+cr,cr);crest(s.away,W*.8,y+cr,cr);g.fillStyle=t.tx;g.font=fnt(u*36,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(s.home,W*.2,y+cr*2.15,W*.36);g.fillText(s.away,W*.8,y+cr*2.15,W*.36);
   [[hw,'WINS',W*.2+0,c1],[dr,'DRAWS',W*.5,t.sub],[aw,'WINS',W*.8,c2]].forEach(([v,l,x],i)=>{if(i===1){g.fillStyle=t.tx;g.font=fnt(u*130,'Anton');g.textBaseline='middle';g.fillText(String(v),W*.5,y+cr*.85);g.fillStyle=t.sub;g.font=fnt(u*28,'Sans',true);g.fillText(l,W*.5,y+cr*1.7)}})});
  const by=y+cr*2.9+u*20,bw=W-u*120,bh=u*90;blk('bar','Record bar',u*60,by,bw,bh,()=>{let x=u*60;[[hw,c1],[dr,'#9ca3af'],[aw,c2]].forEach(([v,c],i)=>{const w=bw*v/tot;if(w<=0)return;g.fillStyle=c;g.fillRect(x,by,w,bh);if(w>u*70){g.fillStyle=lum(c)>.6?'#111':'#fff';g.font=fnt(bh*.55,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(String(v),x+w/2,by+bh/2+bh*.03)}x+=w});
   g.save();rr(u*60,by,bw,bh,bh*.3);g.strokeStyle=t.line;g.lineWidth=u*3;g.stroke();g.restore();g.fillStyle=t.sub;g.font=fnt(u*26,'Sans',true);g.textAlign='left';g.textBaseline='top';g.fillText((s.home+' wins').toUpperCase(),u*60,by+bh+u*10,bw*.4);g.textAlign='right';g.fillText((s.away+' wins').toUpperCase(),u*60+bw,by+bh+u*10,bw*.4);if(s.note){g.textAlign='center';g.fillText(s.note.toUpperCase(),W/2,by+bh+u*10,bw*.3)}});
  const ls=this.ls().slice(0,6);let ly=by+bh+u*70;const rh=Math.min(u*92,(H-ly-u*100)/Math.max(1,ls.length));
  ls.forEach((m,i)=>{const yy=ly+i*rh,h=rh-u*10,cy=yy+h/2;blk('m'+i,'Game',u*40,yy,W-u*80,h,()=>{card(t,u*40,yy,W-u*80,h,u*16);const fs=Math.min(u*30,h*.36);g.fillStyle=t.tx;g.font=fnt(fs,'Sans',true);g.textBaseline='middle';g.textAlign='right';g.fillText(m.h,W/2-u*80,cy,W*.3);g.textAlign='left';g.fillText(m.a,W/2+u*80,cy,W*.3);
   g.textAlign='center';g.fillStyle=t.acc;g.font=fnt(h*.46,'Anton');g.fillText(m.sc.replace('-',' - '),W/2,cy);g.fillStyle=t.sub;g.font=fnt(fs*.75,'Sans');g.textAlign='right';g.fillText(m.d,W-u*60,cy,u*150)})});
  wm(s,t)}});
spec('fx_h2h',{need:'match',list:'fixtures',go:async(t,lv)=>{const m=await pickMatch(lv,'fixtures');if(!m)return;const d=await get('h2h',{id:m.id});if(!d)return;if(!d.total){toast('No past meetings found for this game');return false}
  Object.assign(t.s,{home:m.h,away:m.a,hw:String(d.home.wins||0),dr:String(d.home.draws||0),aw:String(d.away.wins||0),note:'Last '+d.total+' meetings',
   last:d.matches.slice(0,6).map(x=>[x.h,score(x),x.a,new Date(x.utc).toLocaleDateString([],{month:'short',year:'numeric'})].join(' | ')).join('\n')});return true}});
/* 5. Season so far for one club */
mk('fx_season',{name:'Season So Far',openN:2,s:{team:'Northbank',comp:'Top Division',pos:'1',pl:'13',w:'9',d:'2',l:'2',gf:'25',ga:'9',pts:'29',form:'WWDWL',next:'Next: Northbank vs Westbridge · Sat 17:30',title:''},
 ui(){const s=this.s;return UMA_LIVEBOX('team')+sec('Numbers',TX('team','Team',s.team)+TX('comp','League',s.comp)+'<div class="row2">'+TX('pos','Position',s.pos)+TX('pts','Points',s.pts)+TX('pl','Played',s.pl)+TX('w','Won',s.w)+TX('d','Drawn',s.d)+TX('l','Lost',s.l)+TX('gf','Scored',s.gf)+TX('ga','Conceded',s.ga)+'</div>'+TX('form','Form, newest last (W D L)',s.form)+TX('next','Next game line',s.next)+TX('brand','Brand',s.brand))+teamsUI([s.team])+LOOK(s)+BGS(s)},
 draw(){const s=this.s,t=th(s),u=U();bg(s,t);const cr=u*120;let y=u*70;
  blk('crest','Badge',W/2-cr,y,cr*2,cr*2,()=>crest(s.team,W/2,y+cr,cr),{text:false});y+=cr*2+u*20;
  blk('team','Team',u*60,y,W-u*120,u*110,()=>{g.fillStyle=t.tx;g.font=fnt(fitFont(s.team.toUpperCase(),W-u*120,u*110,'Anton',false,u*50),'Anton');g.textAlign='center';g.textBaseline='top';g.fillText(s.team.toUpperCase(),W/2,y)});y+=u*120;
  if(s.pos)tag('pos','Position',ord(s.pos)+' in the '+s.comp,W/2,y,t,u*32);y+=u*90;
  const gd=(+s.gf||0)-(+s.ga||0),tiles=[['Played',s.pl],['Won',s.w],['Drawn',s.d],['Lost',s.l],['Scored',s.gf],['Conceded',s.ga],['Goal diff',(gd>0?'+':'')+gd],['Points',s.pts]],cols=4,gap=u*14,tw=(W-u*80-gap*(cols-1))/cols,th2=Math.min(u*170,tw*1.05);
  tiles.forEach(([l,v],i)=>{const x=u*40+(i%cols)*(tw+gap),yy=y+Math.floor(i/cols)*(th2+gap);blk('t'+i,l,x,yy,tw,th2,()=>{card(t,x,yy,tw,th2,u*20);if(i===7){g.fillStyle=t.acc;rr(x,yy,tw,th2,u*20);g.fill()}g.fillStyle=i===7?(lum(t.acc)>.6?'#111':'#fff'):t.tx;g.font=fnt(th2*.42,'Anton');g.textAlign='center';g.textBaseline='middle';g.fillText(String(v),x+tw/2,yy+th2*.42);
   g.fillStyle=i===7?(lum(t.acc)>.6?'#111':'#fff'):t.sub;g.font=fnt(th2*.14,'Sans',true);g.fillText(l.toUpperCase(),x+tw/2,yy+th2*.8,tw-u*10)})});y+=th2*2+gap+u*40;
  const f=String(s.form).toUpperCase().replace(/[^WDL]/g,'').slice(-10);if(f){const r=Math.min(u*38,(W-u*160)/f.length/2.4),fw=f.length*r*2.4;blk('form','Form',W/2-fw/2,y,fw,r*2+u*50,()=>{g.fillStyle=t.sub;g.font=fnt(u*26,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText('FORM',W/2,y);
   f.split('').forEach((c,i)=>{const cx=W/2-fw/2+r*1.2+i*r*2.4,cy=y+u*44+r;g.fillStyle=c==='W'?'#16a34a':c==='L'?'#dc2626':'#9ca3af';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.fillStyle='#fff';g.font=fnt(r*1.05,'Sans',true);g.textBaseline='middle';g.fillText(c,cx,cy+r*.04)})});y+=r*2+u*80}
  if(s.next)blk('next','Next game',u*60,y,W-u*120,u*60,()=>{g.fillStyle=t.tx;g.font=fnt(u*34,'Sans',true);g.textAlign='center';g.textBaseline='top';g.fillText(s.next,W/2,y,W-u*120)});
  wm(s,t)}});
spec('fx_season',{need:'team',go:async(t,lv)=>{const r=await pickTeam(lv);if(!r)return;const row=r.row,n=r.d.next[0];
  Object.assign(t.s,{team:r.d.name,comp:LG[lv.comp],pos:String(row.pos),pl:String(row.pl),w:String(row.w),d:String(row.d),l:String(row.l),gf:String(row.gf),ga:String(row.ga),pts:String(row.pts),form:r.d.form.slice(0,5).split('').reverse().join(''),
   next:n?'Next: '+n.h+' vs '+n.a+' · '+dday(n.utc)+' '+hhmm(n.utc):''});return true}});

Object.keys(SPEC).forEach(id=>{const t=TPL[id];if(t)t.openN=Math.max(t.openN||1,2)});
/* add the new designs to the Templates menu groups */
if(window.FX_GROUPS){const G=n=>window.FX_GROUPS.find(x=>x[0]===n)[1];G('Results').push('fx_h2h');G('Stats & Tables').push('fx_leaders','fx_race','fx_season')}
/* live data is switched off: every design is filled by hand */
window.UMA_LIVEBOX=()=>'';delete TPL.fx_scores;
})();
