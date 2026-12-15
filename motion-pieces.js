/* Umacut: motion pieces in the main editor.
   A motion video's cards, lists, chats, bars and effects come onto the main timeline as their own overlays.
   They are drawn by Motion videos' own code, which the editor loads out of sight (/motion.html?engine=1),
   so they look exactly the same, and each one can be moved, resized, timed and changed right here.
   The same pieces are offered in Stickers > Motion pieces. */
const ENG={f:null,u:null,p:null,
  get(){if(this.u)return this.u;this.load();return null},
  load(){if(this.p)return this.p;
    this.p=new Promise(res=>{const f=document.createElement('iframe');f.title='Motion pieces';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
      f.style.cssText='position:fixed;left:0;top:0;width:360px;height:640px;opacity:0;pointer-events:none;z-index:-1;border:0';
      f.src='/motion.html?embed=1&engine=1';document.body.appendChild(f);this.f=f;const t0=Date.now();
      const chk=()=>{let u=null;try{u=f.contentWindow&&f.contentWindow.UMOT}catch(e){}
        if(u){u.ready.then(()=>{this.u=u;res(u);E.items.forEach(i=>{if(i.kind==='piece')i._th=null});renderTimeline();draw()});return}
        if(Date.now()-t0>40000){this.p=null;f.remove();this.f=null;res(null);return}setTimeout(chk,150)};
      chk()});
    return this.p}};
const hasPieces=()=>E.items.some(i=>i.kind==='piece');
// start loading early when the project already has pieces, so they show at once
setTimeout(()=>{if(hasPieces())ENG.load()},1500);

/* the box the piece's design lives in: the motion video's own 9:16 frame, fitted the way the clip under it is */
function pieceRect(it,W,H){const mw=it.mw||1080,mh=it.mh||1920,k=it.fit?Math.min(W/mw,H/mh):Math.max(W/mw,H/mh),wm=mw*k,hm=mh*k;return [(W-wm)/2,(H-hm)/2,wm,hm]}
function drawPiece(it,W,H,t,still){const U=ENG.get();if(!U||!it.ly)return null;
  const q=posOf(it,t),o=still?null:moveOf(it,t,W,H);let lt=Math.max(0,t-it.start)+(it.off||0);
  if(still)lt=Math.max(lt,(it.off||0)+.9);   // selected and paused: show it fully, so it can be grabbed
  let box=null;
  try{box=U.draw({L:it.ly,lt,k:it.k||1,W,H,rect:pieceRect(it,W,H),cx:q.x*W+(o?o.dx:0),cy:q.y*H+(o?o.dy:0),rot:(it.rot||0)*Math.PI/180+(o?o.r:0),sc:(it.scale||1)*(o?o.s*o.sx:1)})}catch(e){return null}
  g.save();g.globalAlpha=clamp((it.op==null?1:it.op)*fadeAmt(it,t)*(o?o.a:1),0,1);g.drawImage(U.canvas,0,0);g.restore();
  return box}
function pieceTh(it){if(it._th)return it._th;const U=ENG.get();if(!U)return '';try{it._th=U.thumb(it.ly,it.k||1,72)}catch(e){it._th=''}return it._th}

/* a motion video's pieces, from Motion videos, as overlays on the timeline */
function placePieces(clip,list){const W=cv.width,H=cv.height,fit=clip.fit==='fit'||clip.fit==='blur',gid=clip.grp||(clip.grp=uid++);
  const tmp={fit},r=pieceRect(tmp,W,H);let n=0;
  list.forEach(p=>{if(!p||!p.ly)return;const L=p.ly,fx=L.kind==='fx';n++;
    E.items.push({...base(),id:uid++,track:'overlay',kind:'piece',ly:L,k:+p.k||1,off:+p.off||0,fit,
      x:fx?.5:(r[0]+(L.x==null?.5:+L.x)*r[2])/W,y:fx?.5:(r[1]+(L.y==null?.5:+L.y)*r[3])/H,scale:1,rot:0,op:1,vol:0,
      start:clip.start+Math.max(0,+p.start||0),dur:Math.max(.2,+p.dur||1),srcDur:Infinity,name:String(p.name||'Motion piece').slice(0,60),grp:gid})});
  if(n)ENG.load();return n}

/* Stickers > Motion pieces: put one piece on the video at the playhead */
function addPiece(L,name){if(!mains().length){toast('Add a clip first, then put pieces on it.');return}
  pushHist();const tt=total(),st=clamp(E.t,0,Math.max(0,tt-Math.min(3,tt)));
  const it={...base(),id:uid++,track:'overlay',kind:'piece',ly:JSON.parse(JSON.stringify(L)),k:1,off:0,fit:false,x:.5,y:L.kind==='fx'?.5:.45,scale:1,rot:0,op:1,vol:0,start:st,dur:Math.max(.5,Math.min(4,tt-st)),srcDur:Infinity,name:String(name||'Motion piece')};
  E.items.push(it);E.sel=it.id;closeSheet();E.t=st+Math.min(1,it.dur/2);afterChange();scrollToT(E.t);toast(L.kind==='fx'?'Added. Trim it on the timeline, or tap Edit to change it.':'Added. Drag it on the video, or tap Edit to change it.',3500)}
function stickerMotion(box){const U=ENG.get();
  if(!U){box.innerHTML='<p class="hint">Getting the motion pieces ready…</p>';ENG.load().then(u=>{if(!box.isConnected)return;if(u)stickerMotion(box);else box.innerHTML='<p class="hint">The motion pieces could not load. Check your connection and try again.</p>'});return}
  const groups=U.groups();
  box.innerHTML=groups.map(([name,list],gi)=>`<span class="lbl">${esc(name)}</span><div class="mpgrid">`+list.map(([label],i)=>`<button type="button" class="mpc" data-g="${gi}" data-i="${i}"><i></i><span>${esc(label)}</span></button>`).join('')+'</div>').join('')+
    '<p class="hint">Each piece is its own overlay: drag it on the video, trim it on the timeline, and tap Edit to change its words, colours and motion.</p>';
  box.querySelectorAll('.mpc').forEach(b=>b.onclick=()=>{const [,mk]=groups[+b.dataset.g][1][+b.dataset.i];addPiece(mk(),groups[+b.dataset.g][1][+b.dataset.i][0])});
  // the small pictures, a few at a time so the sheet opens at once
  const all=[...box.querySelectorAll('.mpc')];let k=0;
  const step=()=>{if(!box.isConnected)return;const end=Math.min(all.length,k+4);for(;k<end;k++){const b=all[k],[,mk]=groups[+b.dataset.g][1][+b.dataset.i];try{const u=U.thumb(mk(),1,72);if(u)b.querySelector('i').style.backgroundImage=`url(${u})`}catch(e){}}if(k<all.length)setTimeout(step,16)};
  setTimeout(step,30)}

/* Edit on a piece: its words, colours, size and its own motion, all right here */
function openPieceSheet(it){const U=ENG.get();if(!U){toast('One moment, the piece is loading…');ENG.load().then(u=>{if(u&&E.sel===it.id)openPieceSheet(it)});return}
  // show the part on the video while it is being changed
  if(!E.playing&&(E.t<it.start||E.t>it.start+it.dur)){E.t=it.start+Math.min(1,it.dur/2);scrollToT(E.t);syncMedia(false);draw()}
  const L=it.ly,F=U.fields(L),sh=$('sheet');let h=`<div class="hd"><b>${esc(it.name||'Motion piece')}</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">`;
  F.forEach(([k,lab,ty,mn,mx,st],i)=>{const v=L[k];
    if(ty==='line')h+=`<span class="lbl">${esc(lab)}</span><input type="text" data-pf="${i}" value="${esc(v==null?'':v)}">`;
    else if(ty==='text'||ty==='lines')h+=`<span class="lbl">${esc(lab)}</span><textarea class="mpta" data-pf="${i}" rows="${ty==='lines'?4:3}">${esc(ty==='lines'?(Array.isArray(v)?v.join('\n'):''):(v==null?'':v))}</textarea>`;
    else if(ty==='color')h+=`<div class="mpcol"><span>${esc(lab)}</span><input type="color" data-pf="${i}" value="${/^#[0-9a-f]{6}$/i.test(v||'')?v:'#ffffff'}"></div>`;
    else if(ty==='num'){const cur=v==null?(k==='to'?100:k==='glow'?1:mn):+v;h+=`<div class="ctl"><span>${esc(lab)} <b id="pfV${i}">${+cur.toFixed(2)}</b></span><input type="range" data-pf="${i}" min="${mn}" max="${mx}" step="${st}" value="${cur}"></div>`}});
  if(L.kind!=='fx')h+=rng('sScale','Size',10,300,Math.round(it.scale*100),Math.round(it.scale*100)+'%');
  h+=rng('sOp','See-through',10,100,Math.round((it.op==null?1:it.op)*100),Math.round((it.op==null?1:it.op)*100)+'%')+fadeHtml(it);
  if(L.kind!=='fx')h+=`<span class="lbl">How it comes in</span><div class="pills" id="pfIn">`+U.anims.map(([v,n])=>`<button data-v="${v}" aria-pressed="${v===(L.anim||'none')}">${esc(n)}</button>`).join('')+`</div><span class="lbl">How it moves after</span><div class="pills" id="pfLoop">`+U.loops.map(([v,n])=>`<button data-v="${v}" aria-pressed="${v===(L.loop||'none')}">${esc(n)}</button>`).join('')+'</div>';
  h+='<p class="hint">Drag it on the video to move it, pinch to resize or turn it, and trim it on the timeline.</p></div>';
  sh.className='sheet';sh.innerHTML=h;showSheet();$('shDone').onclick=closeSheet;
  let pushed=false;const once=()=>{if(!pushed){pushHist();pushed=true}};
  // a new copy of the piece each time, so Undo can bring the old one back
  const set=(k,v)=>{once();it.ly=Object.assign({},it.ly,{[k]:v});if(k==='text'&&it.ly.kind==='gcard')it.name='Card: '+v;it._th=null;draw()};
  const done=()=>{renderTimeline();scheduleSave()};
  sh.querySelectorAll('[data-pf]').forEach(el=>{const [k,,ty]=F[+el.dataset.pf];
    el.addEventListener('input',()=>{let v=el.value;if(ty==='lines')v=v.split('\n').map(s=>s.trim()).filter(Boolean);else if(ty==='num'){v=+v;const o=$('pfV'+el.dataset.pf);if(o)o.textContent=+v.toFixed(2)}if(ty==='lines'&&!v.length)v=[' '];set(k,v)});
    el.addEventListener('change',done)});
  const bind=(id,fn,f2)=>{const el=$(id);if(!el)return;el.addEventListener('input',()=>{once();fn(+el.value);const o=$(id+'V');if(o)o.textContent=f2?f2(+el.value):el.value;draw()});el.addEventListener('change',scheduleSave)};
  const pct=v=>v+'%';bind('sScale',v=>it.scale=v/100,pct);bind('sOp',v=>it.op=v/100,pct);
  bind('sFi',v=>it.fi=Math.min(v/10,it.dur/2),secs);bind('sFo',v=>it.fo=Math.min(v/10,it.dur/2),secs);
  const pp=(id,k)=>{const box=$(id);if(!box)return;box.querySelectorAll('button').forEach(b=>b.onclick=()=>{set(k,b.dataset.v);box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));done();
    E.t=it.start+.02;scrollToT(E.t);if(!E.playing)play()})};
  pp('pfIn','anim');pp('pfLoop','loop')}

/* Motion parts on a motion video: every part is listed and opens right here, and the words in the
   background design can be changed too (the video is made again out of sight, the parts stay as they are) */
function openDesign(m){const U=ENG.get();if(!U){toast('One moment…');ENG.load().then(u=>{if(u&&E.sel===m.id)openDesign(m)});return}
  const parts=m.grp?E.items.filter(i=>i.grp===m.grp&&(i.kind==='piece'||i.track==='text')).sort((a,b)=>a.start-b.start):[];
  const json=m.mot&&m.mot.json,pro=[],live=parts.some(p=>p.kind==='piece'&&p.ly&&p.ly.kind==='pro');
  // when the Pro design came in as its own overlay, its words are changed on that overlay, live
  if(json&&Array.isArray(json.scenes)&&!live)json.scenes.forEach((sc,si)=>(sc.layers||[]).forEach((L,li)=>{if(L.kind!=='pro')return;
    (U.proFields[L.pro]||[]).forEach(([k,lab,ty])=>{if(!(ty==='line'||ty==='lines'||ty==='num'))return;
      // Neon Launch's card grid is now separate cards, so its words are changed on each card instead
      if(L.pro==='neon'&&(L.skip||0)>=2.6&&(k==='top'||k==='items'))return;
      let v=L[k];if(v==null&&k==='code'&&U.neonCode)v=U.neonCode;pro.push({si,li,k,lab,ty,v})})}));
  const sh=$('sheet');let h=`<div class="hd"><b>${esc((m.mot&&m.mot.name)||'Motion video')}</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">`;
  if(parts.length){h+=`<p class="hint">Every part of this motion video is its own overlay on the timeline. Tap one to change it, or tap it on the video.</p><div class="mplist">`+
    parts.map(p=>`<button type="button" data-pid="${p.id}"><i style="${p.kind==='piece'&&pieceTh(p)?`background-image:url(${pieceTh(p)})`:''}">${p.track==='text'?'T':''}</i><span>${esc(p.track==='text'?p.text:p.name)}</span><small>${fmt2(p.start)}</small></button>`).join('')+'</div>'}
  else h+='<p class="hint">This motion video was added before its parts could be split out. Add it again from Motion videos to get each part as its own overlay.</p>';
  if(pro.length){h+='<span class="lbl">Words in the background</span>'+pro.map((f,i)=>f.ty==='lines'?`<span class="lbl">${esc(f.lab)}</span><textarea class="mpta" data-dz="${i}" rows="4">${esc(Array.isArray(f.v)?f.v.join('\n'):(f.v||''))}</textarea>`:`<span class="lbl">${esc(f.lab)}</span><input type="text" data-dz="${i}" value="${esc(f.v==null?'':f.v)}">`).join('')+
    '<div class="row2"><button type="button" id="dzGo" class="pri">Update the video</button></div>'}
  h+='</div>';sh.className='sheet';sh.innerHTML=h;showSheet();$('shDone').onclick=closeSheet;
  sh.querySelectorAll('[data-pid]').forEach(b=>b.onclick=()=>{const p=byId(+b.dataset.pid);if(!p)return;E.sel=p.id;E.t=clamp(p.start+Math.min(.9,p.dur/2),0,total());scrollToT(E.t);syncMedia(false);renderTimeline();renderTools();if(p.track==='text')openSheet();else openPieceSheet(p)});
  const go=$('dzGo');if(go)go.onclick=()=>{const j=JSON.parse(JSON.stringify(json));let ch=0;
    sh.querySelectorAll('[data-dz]').forEach(el=>{if(el.value===el.defaultValue)return;const f=pro[+el.dataset.dz],L=j.scenes[f.si].layers[f.li];let v=el.value;if(f.ty==='lines'){v=v.split('\n').map(s=>f.k==='code'?s.replace(/\s+$/,''):s.trim()).filter(Boolean);if(!v.length)v=[' ']}if(JSON.stringify(v)!==JSON.stringify(L[f.k])){L[f.k]=v;ch++}});
    if(!ch){toast('Change some words first');return}closeSheet();motRebake(m,j)}}
async function motRebake(m,json){if(ENG.baking){toast('Still updating the last change…');return}
  const U=await ENG.load();if(!U){toast('That could not load. Check your connection and try again.');return}
  let kept=null;try{const K=PG.mot&&PG.mot.contentWindow.__KEPT;if(K&&m.mot.key&&K[m.mot.key])kept=K[m.mot.key]}catch(e){}
  ENG.baking=true;toast('Updating the motion video. You can keep editing.',4000);
  let ok=false;try{ok=await U.rebake({key:m.mot.key||('r'+m.id),json,kept,replace:m.id})}catch(e){console.warn(e)}
  ENG.baking=false;if(!ok)toast('The motion video could not be updated. Try again.',4000)}
