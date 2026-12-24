/* Umacut: fast saving in the main editor.
   Instead of playing the whole video in real time and recording the screen (slow, and it can stall),
   every frame is drawn as fast as the phone can and handed to its video chip (fastexport.js).
   Videos are read frame by frame, sound is mixed separately. If anything is not supported,
   it returns 'fallback' and the editor uses the old real-time way. */
async function edFast(xq){
  if(!window.UFast||!window.VideoEncoder||!mains().length)return 'fallback';
  const its=E.items,aud=its.filter(i=>i.el&&i.kind!=='image'&&!(E.muteMain&&i.track==='main')&&(i.vol==null?1:i.vol)>0);
  /* sped-up or slowed sound is now changed ahead of time with its pitch kept (fastexport.js), so it no longer needs the real-time way */
  if(hasPieces()&&!(await ENG.load()))return 'fallback';
  pause();closeSheet();const keepSel=E.sel,keepT=E.t;E.sel=null;E.xq=xq;E.exporting=true;setCanvasSize();cv.width-=cv.width%2;cv.height-=cv.height%2;
  $('expBox').hidden=false;$('expBar').style.width='0';$('expMsg').textContent='Getting things ready…';
  let cancelled=false;$('expCancel').onclick=()=>{cancelled=true};
  const swaps=[],feeds=[];let blob=null,err=null,fb=false;
  try{
    const K=await UFast.kit(cv.width,cv.height,aud.length>0);
    if(!K)fb=true;
    else{
      const T=total(),fps=xq.fps||30,N=Math.max(1,Math.ceil(T*fps-1e-6)),times=Array.from({length:N},(_,i)=>Math.min(i/fps,T-.001));
      let audio=null;
      if(aud.length){$('expMsg').textContent='Getting the sound ready…';
        audio=await UFast.timeout(UFast.mix(K,T,aud.map(i=>({url:i.el.src,at:i.start,from:i.in||0,len:Math.max(0,Math.min(i.dur,T-i.start)),gain:i.vol==null?1:i.vol,fi:i.fi||0,fo:i.fo||0,speed:i.speed||1})),null,1),120000,'Getting the sound ready took too long.')}
      const ms=mains(),last=ms[ms.length-1];
      $('expMsg').textContent='Getting your videos ready…';
      for(const it of its){if(it.kind!=='video'||!it.el||(it.track!=='main'&&it.track!=='overlay'))continue;
        const idx=new Map(),ts=[];
        times.forEach((t,i)=>{if(activeAt(it,t)||(it===last&&t>=T-0.05)){idx.set(i,ts.length);ts.push(clamp(srcPos(it,t),0,Math.max(0,(isFinite(it.srcDur)?it.srcDur:1e9)-0.001)))}});
        if(!ts.length)continue;
        const f=await UFast.timeout(UFast.frames(K,it.el.src,ts,Math.max(cv.width,cv.height)),30000,'One of your videos took too long to open.');feeds.push(f);swaps.push({it,el:it.el,f,idx,ts})}
      // the person's own videos inside a design's picture spot
      for(const it of its){if(it.kind!=='piece'||!it._pm)continue;
        for(const k in it._pm){const el=it._pm[k];if(!el||el.tagName!=='VIDEO')continue;const d=isFinite(el.duration)&&el.duration>0?el.duration:0;if(!d)continue;
          const idx=new Map(),ts=[];times.forEach((t,i)=>{if(activeAt(it,t)){idx.set(i,ts.length);ts.push(Math.min(((t-it.start)+(it.off||0))%d,d-0.001))}});
          if(!ts.length)continue;
          const f=await UFast.timeout(UFast.frames(K,el.src,ts,Math.max(cv.width,cv.height)),30000,'One of your videos took too long to open.');feeds.push(f);
          swaps.push({it,el,f,idx,ts,set:c=>{it._pm=Object.assign({},it._pm,{[k]:c})},put:()=>{it._pm=Object.assign({},it._pm,{[k]:el})}})}}
      $('expMsg').textContent='Saving…';edFast.t0=0;edFast.tm=0;
      blob=await UFast.encode({kit:K,canvas:cv,w:cv.width,fps,dur:T,audio,onProgress:p=>{$('expBar').style.width=(p*100).toFixed(1)+'%';
          /* say how far along it is and roughly how long is left, so a long video never looks stuck */
          const now=performance.now();if(!edFast.t0)edFast.t0=now;const el=(now-edFast.t0)/1000;if(now-(edFast.tm||0)>700){edFast.tm=now;const left=p>.03?Math.max(1,Math.round(el*(1-p)/p)):0;
            $('expMsg').textContent='Saving '+Math.round(p*100)+'%'+(left?' · about '+(left>=90?Math.round(left/60)+' min':left+' s')+' left':'')}},
        draw:async(t,i)=>{if(cancelled)throw Object.assign(new Error('cancelled'),{cancel:true});
          for(const s of swaps){const j=s.idx.get(i);if(j!=null){const c=await s.f.next(s.ts[j]);if(c){if(s.set)s.set(c);else s.it.el=c}}}
          E.t=t;draw()}})}
  }catch(e){err=e}
  finally{feeds.forEach(f=>{try{f.close()}catch(_){}});swaps.forEach(s=>{if(s.put)s.put();else s.it.el=s.el});E.exporting=false;setCanvasSize();E.sel=keepSel;E.t=keepT;$('expBox').hidden=true;draw()}
  if(cancelled){toast('Export cancelled');return 'done'}
  if(fb||err){if(err)console.warn('Fast export did not work, using the standard way',err);return 'fallback'}
  const fname=`umacut-${Date.now()}.mp4`,res=window.toPhotosBlob&&await toPhotosBlob(blob)?'photos':null;
  if(res)toast('Video saved');if(E.pid)plistUpd(E.pid,{exp:1});openShare({file:new File([blob],fname,{type:'video/mp4'}),res});
  return 'done'}
