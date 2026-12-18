/* Umacut editor: the Widgets sheet. Ready-made animated pieces (swatches, cards, pills, lists, chapter cards...)
   that you tap to add, or press and drag straight onto the video. They become motion-piece overlays, so Edit,
   move, pinch, trim and export all work the same as any other piece. Drawn by widgets.js inside Motion videos' engine. */
(function(){
function wgGroup(U){const g=U.groups().find(([n])=>n==='Widgets');return g?g[1]:[]}
function dropAt(L,name,px,py){const r=cv.getBoundingClientRect();if(px<r.left||px>r.right||py<r.top||py>r.bottom)return false;
  addPiece(L,name);const it=byId(E.sel);if(it&&it.kind==='piece'){it.x=clamp((px-r.left)/r.width,.05,.95);it.y=clamp((py-r.top)/r.height,.05,.95);draw();scheduleSave()}return true}
window.openWidgets=function(){pause();const sh=$('sheet');
  sh.className='sheet';sh.innerHTML=`<div class="hd"><b>Widgets</b><button class="done" id="shDone">Close</button></div><div id="wgBox"><p class="hint">Getting the widgets ready…</p></div>`;
  showSheet();$('shDone').onclick=closeSheet;const box=$('wgBox');
  const fill=U=>{if(!box.isConnected)return;const list=wgGroup(U);
    if(!list.length){box.innerHTML='<p class="hint">The widgets could not load. Check your connection and try again.</p>';return}
    box.innerHTML='<div class="mpgrid wggrid">'+list.map(([label],i)=>`<button type="button" class="mpc" data-i="${i}" style="touch-action:none"><i></i><span>${esc(label)}</span></button>`).join('')+'</div>'+
      '<p class="hint">Tap a widget to add it, or press and drag it onto the video to drop it right where you want. Then tap Edit to change its words, colours and pictures.</p>';
    const tiles=[...box.querySelectorAll('.mpc')];let k=0;
    const step=()=>{if(!box.isConnected)return;const end=Math.min(tiles.length,k+3);for(;k<end;k++){const b=tiles[k],[,mk]=list[+b.dataset.i];try{const u=U.thumb(mk(),1,96);if(u)b.querySelector('i').style.backgroundImage=`url(${u})`}catch(e){}}if(k<tiles.length)setTimeout(step,16)};setTimeout(step,30);
    tiles.forEach(b=>{const [label,mk]=list[+b.dataset.i];let d=null;
      b.addEventListener('pointerdown',e=>{if(e.button>0)return;d={x:e.clientX,y:e.clientY,moved:false,ghost:null,id:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch(_){}});
      b.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10){d.moved=true;
          const gh=document.createElement('div'),bg=b.querySelector('i').style.backgroundImage;gh.style.cssText=`position:fixed;z-index:9999;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:16px;pointer-events:none;background:#fff center/cover no-repeat ${bg||''};box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:.92`;
          document.body.appendChild(gh);d.ghost=gh;sh.style.opacity='.25';cv.style.outline='3px dashed #34d27b'}
        if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';e.preventDefault()}});
      const end=e=>{if(!d||e.pointerId!==d.id)return;const dd=d;d=null;if(dd.ghost)dd.ghost.remove();sh.style.opacity='';cv.style.outline='';
        if(e.type==='pointercancel')return;
        if(!dd.moved){addPiece(mk(),label);return}
        if(!dropAt(mk(),label,e.clientX,e.clientY))toast('Drop it on the video to add it')};
      b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
      b.addEventListener('click',e=>e.preventDefault())})};
  const U=ENG.get();if(U)fill(U);else ENG.load().then(u=>{if(u)fill(u);else if(box.isConnected)box.innerHTML='<p class="hint">The widgets could not load. Check your connection and try again.</p>'})};
})();
