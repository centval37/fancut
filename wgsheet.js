/* Umacut editor: the Widgets sheet. Ready-made animated pieces (swatches, cards, pills, lists, chapter cards...)
   that you tap to add, or press and drag straight onto the video. They become motion-piece overlays, so Edit,
   move, pinch, trim and export all work the same as any other piece. Drawn by widgets.js inside Motion videos' engine. */
(function(){
// tabs: [what the tab says, the group it shows]; Motion pieces are the pieces from Motion videos (no backgrounds)
const WGN=[['Basics','Widgets'],['Placeholders','Placeholders'],['Tiles and 3D','Tiles and 3D'],['Frames','Frames'],['Kinetic titles','Kinetic titles'],['Animated icons','Animated icons'],['Stickers','Stickers']];let wgTab='Basics';
// the strongest ones first in each tab
const BEST=['Floating card','Profile card','Glow title','Chapter card','Tag and words','Name pill','Colour swatches','Growing dot list','Emoji pop','Before and after labels',
  'Animated phone','Four tiles','Cubes and stat card','Spinning 3D card','3D bar chart','Checklist pop','Growth curve','Headline storm','Magazine cover','Word ring',
  'Explainer frame','Chat window','Zoom portal','Photo print','Split screen frame','Editor window','Prompt to scene','Info card','Folder checklist','Graph that moves','Falling balls','Pose and keyframes',
  'Slam title','Number count up','Marker sweep','Stacked words','Rise from a line','Serif accent',
  'Boom burst','Bubble letters','Speech bubble','Circle and arrow','Confetti pop','Stamp','Spinning badge','Lightning','Progress ring','Crown drop','Sound bars','Glossy smiley'];
const bestFirst=list=>list.slice().sort((a,b)=>{const i=BEST.indexOf(a[0]),j=BEST.indexOf(b[0]);return (i<0?999:i)-(j<0?999:j)});
window.WG_NAMES=['Widgets','Frames','Tiles and 3D','Animated icons','Kinetic titles','Stickers','Placeholders'];
const PRO_TABS=new Set(['Stickers','Frames','Kinetic titles']);const proLock=()=>window.UPro&&UPro.locked&&UPro.locked();
function wgGroup(U,name){const g=U.groups().find(([n])=>n===name);return g?g[1]:[]}
const WG_LIGHT=/^(dots|ba|chapter|tag|profile|swatch|fprompt|fgraph|fphys|fpose|finfo|ffolder|tserif|tmark|iarrow|imascot|ecubes|sscrib|sstamp|sbubble|fchat|fprint|fportal|fedit)$/;
const FULL=/^(fexp|fsplit|fchat|fprint|fportal|fedit|emag)$/;
function addW(L,name){addPiece(L,name);const it=byId(E.sel);if(it&&it.kind==='piece'&&FULL.test(L.wg||'')){it.x=.5;it.y=.5;it.start=0;it.dur=Math.max(.5,total());draw();renderTimeline();scheduleSave();
  // your main clip goes straight into the frame's video spot (muted there; its sound still plays from the main line)
  const m=mains()[0];if(m&&m.fk&&L.wg!=='emag'&&(m.kind==='video'||m.kind==='image')&&typeof pmRestore==='function'){it.pm={img:{fk:m.fk,kind:m.kind}};pmRestore(it,{}).then(()=>{syncMedia(E.playing);draw();scheduleSave()}).catch(()=>{})}
  toast('Frame added with your clip in it. Tap Edit to change the video, pictures and words.',3500)}}
function dropAt(L,name,px,py){if(FULL.test(L.wg||'')){addW(L,name);return true}const r=cv.getBoundingClientRect();if(px<r.left||px>r.right||py<r.top||py>r.bottom)return false;
  addPiece(L,name);const it=byId(E.sel);if(it&&it.kind==='piece'){it.x=clamp((px-r.left)/r.width,.05,.95);it.y=clamp((py-r.top)/r.height,.05,.95);draw();scheduleSave()}return true}
// the tiles of one group, tap to add or press and drag onto the video; pro: each tap asks for Pro first
function wgTiles(box,list,U,pro){list=bestFirst(list);if(!list.length){box.innerHTML='<p class="hint">These could not load. Check your connection and try again.</p>';return}
    const lock=pro&&proLock();
    box.innerHTML='<div class="mpgrid wggrid">'+list.map(([label],i)=>`<button type="button" class="mpc" data-i="${i}" style="touch-action:pan-y;position:relative"><i></i><span>${esc(label)}</span>${lock?'<em class="wgpro">PRO</em>':''}</button>`).join('')+'</div>'+
      '<p class="hint">Tap one to add it. To drop it in a spot, hold it for a moment, then drag it onto the video. Tap Edit after to change its words, colours and pictures.</p>';
    const tiles=[...box.querySelectorAll('.mpc')];let k=0;
    const step=()=>{if(!box.isConnected)return;const end=Math.min(tiles.length,k+3);for(;k<end;k++){const b=tiles[k],[,mk]=list[+b.dataset.i];try{const L0=mk(),u=U.thumb(L0,1,96),ic=b.querySelector('i');if(WG_LIGHT.test(L0.wg||''))ic.style.backgroundColor='#ece9e4';if(u)ic.style.backgroundImage=`url(${u})`}catch(e){}}if(k<tiles.length)setTimeout(step,16)};setTimeout(step,30);
    const sh=$('sheet');
    tiles.forEach(b=>{const [label,mk]=list[+b.dataset.i];let d=null;
      const stopScroll=ev=>{if(d&&d.armed)ev.preventDefault()};b.addEventListener('touchmove',stopScroll,{passive:false});
      b.addEventListener('pointerdown',e=>{if(e.button>0)return;if(pro&&proLock()){e.preventDefault();UPro.paywall(typeof pro==='string'?pro:'stick');return}d={x:e.clientX,y:e.clientY,moved:false,ghost:null,id:e.pointerId,armed:e.pointerType==='mouse'};
        if(!d.armed){const dd=d;d.timer=setTimeout(()=>{if(d===dd&&!dd.gone){dd.armed=true;try{b.setPointerCapture(dd.id)}catch(_){}b.style.transform='scale(.94)';if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}}},320)}else{try{b.setPointerCapture(e.pointerId)}catch(_){}}});
      b.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.armed){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.gone=true;clearTimeout(d.timer)}return}if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10){d.moved=true;
          const gh=document.createElement('div'),bg=b.querySelector('i').style.backgroundImage;gh.style.cssText=`position:fixed;z-index:9999;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:16px;pointer-events:none;background:#fff center/cover no-repeat ${bg||''};box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:.92`;
          document.body.appendChild(gh);d.ghost=gh;sh.style.opacity='.25';cv.style.outline='3px dashed #34d27b'}
        if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';e.preventDefault()}});
      const end=e=>{if(!d||e.pointerId!==d.id)return;const dd=d;d=null;clearTimeout(dd.timer);b.style.transform='';if(dd.ghost)dd.ghost.remove();sh.style.opacity='';cv.style.outline='';
        if(e.type==='pointercancel'||dd.gone)return;
        if(!dd.moved){addW(mk(),label);return}
        if(!dropAt(mk(),label,e.clientX,e.clientY))toast('Drop it on the video to add it')};
      b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
      b.addEventListener('click',e=>e.preventDefault())})}
// load the engine, then show one group in a box (used by Elements and by Stickers)
window.wgShowGroup=function(box,group,pro){const go=U=>{if(box.isConnected)wgTiles(box,wgGroup(U,group),U,pro)};const U=ENG.get();if(U)go(U);else{box.innerHTML='<p class="hint">Getting them ready…</p>';ENG.load().then(u=>{if(u)go(u);else if(box.isConnected)box.innerHTML='<p class="hint">These could not load. Check your connection and try again.</p>'})}};
window.openWidgets=function(tab){if(tab)wgTab=tab;if(!WGN.some(([n])=>n===wgTab))wgTab='Basics';pause();const sh=$('sheet');
  sh.className='sheet tall';sh.innerHTML=`<div class="hd"><b>Elements</b><button class="done" id="shDone">Close</button></div><div class="stabs" id="wgTabs" style="overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;flex:none;min-height:46px;position:sticky;top:-10px;z-index:3;background:var(--e-panel);padding:6px 0">${WGN.map(([n])=>`<button type="button" data-wt="${n}" aria-pressed="${n===wgTab}" style="flex:none">${n}${PRO_TABS.has(n)&&proLock()?' <em class="wgpro" style="position:static">PRO</em>':''}</button>`).join('')}</div><div id="wgBox"></div>`;
  showSheet();$('shDone').onclick=closeSheet;const box=$('wgBox');
  sh.querySelectorAll('[data-wt]').forEach(b=>b.onclick=()=>openWidgets(b.dataset.wt));
  const cur=$('wgTabs').querySelector('[aria-pressed="true"]');if(cur)try{cur.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
  const [,group]=WGN.find(([n])=>n===wgTab);
  if(wgTab==='Basics'){const a=document.createElement('div'),m=document.createElement('div');box.appendChild(a);box.appendChild(m);wgShowGroup(a,group,false);
    if(typeof stickerMotion==='function'){m.innerHTML='<span class="lbl" style="margin-top:14px;display:block">Motion pieces</span><div></div>';stickerMotion(m.lastChild)}return}
  wgShowGroup(box,group,PRO_TABS.has(wgTab)?(wgTab==='Stickers'?'stick':'elem'):false)};
})();
