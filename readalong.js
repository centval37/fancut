/* Umacut editor: Read-along captions (Pro). Your video sits on one part of the screen and a panel on the other
   shows words you add: an article, a post card, a chat, a checklist or a quote. As you speak, the words you
   say light up in the panel (they are matched to your captions' word timings), and the panel scrolls to follow.
   Works with your auto captions; with no captions the words light up evenly through the video.
   Everything is editable: words, kind, colours, font, size, highlight colour and layout. Umacut's own code. */
(function(){
const KINDS=[['doc','Article'],['post','Post card'],['chat','Chat'],['notes','Checklist'],['quote','Quote']];
const LAYS=[['bottom','Video on top'],['top','Video below'],['card','Card over video']];
const RFONTS=[['Inter, system-ui, sans-serif','Clean'],['Georgia, "Times New Roman", serif','Serif'],['"Playfair Display", Georgia, serif','Elegant'],['"Bricolage Grotesque", Inter, sans-serif','Round'],['"JetBrains Mono", ui-monospace, monospace','Mono'],['Anton, Impact, sans-serif','Bold']];
const SAMPLE={doc:'How I edit a video in ten minutes\nFirst I cut every pause, so the video moves fast and nobody gets bored.\nThen I add captions, because most people watch with the sound off.\nLast, I pick one strong colour and use it on every title.',
  post:'Your Name\nI stopped editing for hours. Now I cut the pauses, add captions and post in ten minutes.',
  chat:'Did you finish the video?\nme: Almost, just adding captions\nHow long did it take?\nme: Ten minutes with Umacut',
  notes:'Before you post\nCut the pauses\nAdd captions\nPick one colour\nWrite a strong first line',
  quote:'Done is better than perfect, so post the video today.'};
const DEF=k=>({kind:k,text:SAMPLE[k],lay:'bottom',sp:.5,bg:k==='doc'||k==='notes'?'#fbfaf7':k==='quote'?'#111111':'#f2efe9',ink:k==='quote'?'#ffffff':'#1d1b19',hl:'#ffd23f',font:k==='doc'||k==='quote'?RFONTS[1][0]:RFONTS[0][0],size:1,head:k!=='chat'&&k!=='post'?1:0,capLine:1,img:null});
const clean=w=>String(w||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const proLock=()=>window.UPro&&UPro.locked&&UPro.locked();
let imgEl=null,imgKey=null;
// the words you say, from your captions, as [{w,t}] in video time
function spoken(){const out=[];E.items.filter(i=>i.track==='text'&&i.auto).sort((a,b)=>a.start-b.start).forEach(it=>{try{capWords(it).forEach(x=>out.push({w:x.w,t:it.start+x.t}))}catch(e){}});return out}
// match each word you say to the next matching word in the panel
let alC={k:null,v:null};
function align(toks){const S=spoken(),sig=toks.length+'|'+S.length+'|'+(S[0]?S[0].t:0)+'|'+(S.length?S[S.length-1].t+S[S.length-1].w:'')+'|'+toks.map(t=>t.c).join(' ');
  if(alC.k===sig)return alC.v;const T=toks.map(()=>null);let cur=0;
  if(S.length){for(const s of S){const c=clean(s.w);if(!c)continue;for(let j=cur;j<Math.min(toks.length,cur+28);j++){if(toks[j].c===c){T[j]=s.t;cur=j+1;break}}}}
  const tot=Math.max(1,total()),known=T.some(x=>x!=null);
  if(!known){toks.forEach((_,i)=>T[i]=.3+(tot-.8)*i/Math.max(1,toks.length))}
  alC={k:sig,v:{T,matched:known}};return alC.v}
// fill gaps for kinds that need every word to have a time
function filled(T){const out=T.slice(),n=out.length;let last=null;for(let i=0;i<n;i++){if(out[i]==null){let j=i;while(j<n&&out[j]==null)j++;const a=last==null?(j<n?Math.max(0,out[j]-.25*(j-i)):0):last,b=j<n?out[j]:a+.25*(j-i+1);for(let k=i;k<j;k++)out[k]=a+(b-a)*(k-i+1)/(j-i+1);i=j-1}else last=out[i]}return out}
function panelRect(R,W,H){const sp=R.sp||.5;if(R.lay==='top')return [0,0,W,H*(1-sp)];if(R.lay==='card'){const w=W*.88,h=H*.42;return [(W-w)/2,H*.5-h/2,w,h]}return [0,H*sp,W,H*(1-sp)]}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// word layout: lines of words with positions (cached)
let lyC={k:null,v:null};
function layout(g,R,pw,pad){const fs=pw*.05*(R.size||1),k=[R.kind,R.text,pw,R.font,R.size,R.head].join('|');if(lyC.k===k)return lyC.v;
  const paras=String(R.text||'').split(/\n+/).map(s=>s.trim()).filter(Boolean),toks=[],lines=[];let y=pad,maxW=pw-pad*2;
  paras.forEach((p,pi)=>{const head=R.head&&pi===0&&(R.kind==='doc'||R.kind==='notes'),me=R.kind==='chat'&&/^me\s*:/i.test(p),txt=R.kind==='chat'?p.replace(/^(me|them)\s*:\s*/i,''):p;
    const f=head?fs*1.45:R.kind==='quote'?fs*1.55:fs,lh=f*1.42,wt=head||R.kind==='quote'?800:400,box=R.kind==='chat'?maxW*.72:R.kind==='notes'&&!head?maxW-f*1.6:maxW;
    g.font=`${wt} ${f}px ${R.font}`;const sw=g.measureText(' ').width;let line=[],lw=0;const flush=()=>{if(!line.length)return;lines.push({y,toks:line,w:lw-sw,f,head,pi});line.forEach(t=>t.y=y);y+=lh;line=[];lw=0};
    txt.split(/\s+/).filter(Boolean).forEach(w=>{const ww=g.measureText(w).width;if(lw+ww>box&&line.length)flush();const t={w,c:clean(w),x:lw,wd:ww,f,wt,pi,head,me,sw};toks.push(t);line.push(t);lw+=ww+sw});flush();
    y+=R.kind==='chat'?fs*.9:R.kind==='notes'?fs*.45:fs*.55});
  lyC={k,v:{toks,lines,h:y,fs}};return lyC.v}
function paint(g,W,H,t){const R=E.read;if(!R||(window.UCapX&&UCapX.over(R.kind)))return;const [px,py,pw,ph]=panelRect(R,W,H),pad=pw*.065;g.save();
  if(R.lay==='card'){g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=W*.04;g.shadowOffsetY=W*.012;rr(g,px,py,pw,ph,W*.04);g.fillStyle=R.bg;g.fill();g.shadowColor='transparent';rr(g,px,py,pw,ph,W*.04);g.clip()}
  else{g.fillStyle=R.bg;g.fillRect(px,py,pw,ph);g.beginPath();g.rect(px,py,pw,ph);g.clip()}
  // a screenshot instead of words: it scrolls down as you talk, with a highlighter band at the reading line
  if(R.kind==='doc'&&R.img&&imgEl&&(imgEl.naturalWidth||imgEl.width)){const iw=imgEl.naturalWidth||imgEl.width,ih=imgEl.naturalHeight||imgEl.height,sh=pw*ih/iw,S=spoken(),t0=S.length?S[0].t:0,t1=S.length?S[S.length-1].t:total(),q=clamp((t-t0)/Math.max(.5,t1-t0),0,1),e=q*q*(3-2*q),off=Math.max(0,sh-ph)*e;
    g.drawImage(imgEl,px,py-off,pw,sh);const caps=E.items.filter(i=>i.track==='text'&&i.auto&&activeAt(i,t));
    if(caps.length){const c=caps[0],k=clamp((t-c.start)/.45,0,1);g.globalCompositeOperation='multiply';g.globalAlpha=.55;g.fillStyle=R.hl;g.fillRect(px+pad*.5,py+ph*.38,(pw-pad)*k,pw*.07);g.globalCompositeOperation='source-over';g.globalAlpha=1}
    g.restore();return}
  const L=layout(g,R,pw,pad),{T,matched}=align(L.toks),TF=filled(T),toks=L.toks;
  // where to scroll: follow the word being said
  let cur=-1;for(let i=0;i<toks.length;i++){const tt=R.kind==='doc'?T[i]:TF[i];if(tt!=null&&tt<=t)cur=i}
  let ny=null;for(let i=cur+1;i<toks.length;i++){const tt=R.kind==='doc'?T[i]:TF[i];if(tt!=null){ny=[i,tt];break}}
  let fy=cur>=0?toks[cur].y:0;if(cur>=0&&ny){const a=R.kind==='doc'?T[cur]:TF[cur],k=clamp((t-a)/Math.max(.05,ny[1]-a),0,1);fy+= (toks[ny[0]].y-fy)*k*k*(3-2*k)}
  const off=clamp(fy-ph*.36,0,Math.max(0,L.h-ph+pad));g.translate(px,py-off);
  const ink=R.ink,hl=R.hl,dim=a=>{g.globalAlpha=a};
  if(R.kind==='doc'||R.kind==='notes'){
    L.lines.forEach(ln=>{const lx=pad+(R.kind==='notes'&&!ln.head?L.fs*1.6:0);
      if(ln.head){const q=clamp((t-.15)/.7,0,1);g.fillStyle=hl;g.fillRect(lx-L.fs*.15,ln.y-ln.f*.05,(ln.w+L.fs*.3)*q,ln.f*1.22)}
      ln.toks.forEach(tk=>{const i=toks.indexOf(tk),tt=T[i];if(!ln.head&&tt!=null&&tt<=t){const k=clamp((t-tt)/.22,0,1),nx=toks[i+1],join=nx&&nx.y===tk.y&&T[i+1]!=null&&T[i+1]<=t?tk.sw:0;g.fillStyle=hl;g.globalAlpha=.9;g.fillRect(lx+tk.x-2,tk.y-tk.f*.02,(tk.wd+join+4)*k,tk.f*1.2);g.globalAlpha=1}
        g.font=`${tk.wt} ${tk.f}px ${R.font}`;g.textBaseline='top';g.textAlign='left';g.fillStyle=ink;g.fillText(tk.w,lx+tk.x,tk.y+tk.f*.08)})});
    if(R.kind==='notes'){const items={};toks.forEach((tk,i)=>{if(tk.head)return;(items[tk.pi]=items[tk.pi]||[]).push(i)});
      Object.values(items).forEach(ix=>{const first=toks[ix[0]],done=TF[ix[ix.length-1]]<=t,s=L.fs*1.05,x=pad,y=first.y+L.fs*.15;g.lineWidth=L.fs*.12;g.strokeStyle=ink;rr(g,x,y,s,s,s*.22);g.stroke();
        if(done){const k=clamp((t-TF[ix[ix.length-1]])/.3,0,1);g.fillStyle=hl;rr(g,x,y,s,s,s*.22);g.fill();g.strokeStyle=ink;g.beginPath();g.moveTo(x+s*.22,y+s*.52);g.lineTo(x+s*.22+s*.2*Math.min(1,k*2),y+s*.52+s*.2*Math.min(1,k*2));if(k>.5)g.lineTo(x+s*.42+s*.38*(k-.5)*2,y+s*.72-s*.48*(k-.5)*2);g.stroke()}})}
  }else if(R.kind==='post'){
    const av=L.fs*2.2;g.fillStyle=hl;g.beginPath();g.arc(pad+av/2,pad*.2+av/2,av/2,0,Math.PI*2);g.fill();
    const name=(String(R.text||'').split(/\n/)[0]||'').trim();g.fillStyle=ink;g.font=`800 ${L.fs*.95}px ${R.font}`;g.textBaseline='middle';g.textAlign='center';g.fillText((name[0]||'U').toUpperCase(),pad+av/2,pad*.2+av/2);
    g.textAlign='left';g.fillText(name,pad+av+L.fs*.6,pad*.2+av*.32);g.globalAlpha=.55;g.font=`500 ${L.fs*.75}px ${R.font}`;g.fillText('just now',pad+av+L.fs*.6,pad*.2+av*.75);g.globalAlpha=1;
    toks.forEach((tk,i)=>{if(tk.pi===0)return;const tt=TF[i],on=tt<=t,isCur=i===cur;g.font=`${tk.pi===0?800:500} ${tk.f}px ${R.font}`;g.textBaseline='top';
      if(isCur){g.fillStyle=hl;rr(g,pad+tk.x-4,tk.y+av*.6-2,tk.wd+8,tk.f*1.25,tk.f*.2);g.fill()}dim(on?1:.35);g.fillStyle=ink;g.fillText(tk.w,pad+tk.x,tk.y+av*.6+tk.f*.08);dim(1)})
  }else if(R.kind==='chat'){
    const bub={};toks.forEach((tk,i)=>{(bub[tk.pi]=bub[tk.pi]||[]).push(i)});
    Object.values(bub).forEach(ix=>{const a=TF[ix[0]];if(a-.15>t)return;const q=clamp((t-a+.15)/.3,0,1),tk0=toks[ix[0]],me=tk0.me,ln=L.lines.filter(l=>l.pi===tk0.pi),bw=Math.max(...ln.map(l=>l.w))+L.fs*1.2,bh=ln.length*tk0.f*1.42+L.fs*.5,y0=tk0.y-L.fs*.25,bx=me?pw-pad-bw:pad;
      g.save();g.translate(bx+(me?bw:0),y0+bh);g.scale(.6+.4*q,.6+.4*q);g.translate(-(bx+(me?bw:0)),-(y0+bh));g.globalAlpha=q;g.fillStyle=me?hl:'#e7e3dc';rr(g,bx,y0,bw,bh,L.fs*.9);g.fill();
      ix.forEach(i=>{const tk=toks[i];g.font=`500 ${tk.f}px ${R.font}`;g.textBaseline='top';g.fillStyle=ink;g.globalAlpha=q*(TF[i]<=t?1:.45);g.fillText(tk.w,bx+L.fs*.6+tk.x,tk.y+tk.f*.08)});g.restore()})
  }else{ // quote
    g.fillStyle=hl;g.font=`900 ${L.fs*4}px Georgia, serif`;g.textBaseline='top';g.textAlign='left';g.globalAlpha=.9;g.fillText('“',pad*.6,-L.fs*.6);g.globalAlpha=1;
    toks.forEach((tk,i)=>{const tt=TF[i],on=tt<=t,k=on?clamp((t-tt)/.25,0,1):0;g.font=`${tk.wt} ${tk.f}px ${R.font}`;g.textBaseline='top';g.fillStyle=i===cur?hl:ink;g.globalAlpha=.28+.72*k;g.fillText(tk.w,pad+tk.x,tk.y+L.fs*2.2+tk.f*.08);g.globalAlpha=1})}
  g.restore()}
function loadImg(){const R=E.read;if(!R||!R.img){imgEl=null;imgKey=null;return}if(imgKey===R.img)return;imgKey=R.img;DB.get('files',R.img).then(b=>{if(!b||imgKey!==R.img)return;const im=new Image();im.onload=()=>{imgEl=im;draw0()};im.src=URL.createObjectURL(b)})}
const draw0=()=>{try{window.draw&&window.draw()}catch(e){}};
// move your video so your face shows above (or below) the panel, and put captions on the line between
function fitVideo(R,on){mains().forEach(m=>{if(on){if(m.rpy==null)m.rpy=m.py||0;m.py=R.lay==='bottom'?-Math.round((1-(R.sp||.5))*50):R.lay==='top'?Math.round((1-(R.sp||.5))*50):m.rpy}else if(m.rpy!=null){m.py=m.rpy;delete m.rpy}});
  if(on&&R.capLine&&R.lay!=='card')E.items.filter(i=>i.track==='text'&&i.auto).forEach(c=>{if(c.ry==null){c.ry=c.y;c.rst=c.style}c.y=R.lay==='bottom'?(R.sp||.5)-.045:1-(R.sp||.5)+.05;c.style='shadow';c.cs&&delete c.cs});
  if(!on||!R.capLine||R.lay==='card')E.items.filter(i=>i.track==='text'&&i.auto&&i.ry!=null).forEach(c=>{c.y=c.ry;c.style=c.rst||'outline';delete c.ry;delete c.rst})}
window.URead={draw:paint,restore:loadImg,def:DEF,fit:fitVideo,kinds:KINDS,fresh:()=>{lyC.k=null;alC.k=null}};
window.openRead=function(){if(proLock()){UPro.paywall('read');return}pause();const sh=$('sheet');let R=E.read?Object.assign({},E.read):null;
  const caps=E.items.some(i=>i.track==='text'&&i.auto);
  const pills=(id,list,v)=>`<div class="pills" id="${id}">`+list.map(([k,n])=>`<button type="button" data-v="${esc(k)}" aria-pressed="${String(k)===String(v)}">${esc(n)}</button>`).join('')+'</div>';
  const col=(id,lab,v)=>`<div class="mpcol"><span>${lab}</span><input type="color" id="${id}" value="${v}"></div>`;
  const render=()=>{const r=R||DEF('doc');sh.innerHTML=`<div class="hd"><b>Caption design</b><button class="done" id="shDone">Done</button></div><div class="mpsheet">
    <p class="hint">Words you add sit beside your video, and they light up as you say them.${caps?'':' Tip: make Auto captions first, so the words light up right when you say them.'}</p>
    <span class="lbl">Kind</span>${pills('raK',KINDS,r.kind)}
    <span class="lbl">${r.kind==='chat'?'Messages, one per line. Start a line with me: for your side':r.kind==='post'?'First line is the name, then the post':r.kind==='notes'?'First line is the title, then one item per line':r.kind==='doc'?'Your article or script (first line is the headline)':'Your quote'}</span>
    <textarea class="mpta" id="raT" rows="6">${esc(r.text)}</textarea>
    ${r.kind==='doc'?`<div class="row2" style="gap:8px;margin:6px 0"><button type="button" id="raImg">${r.img?'Change screenshot':'Use a screenshot instead'}</button>${r.img?'<button type="button" id="raImgX">Use the words</button>':''}</div>`:''}
    <span class="lbl">Layout</span>${pills('raL',LAYS,r.lay)}
    ${r.lay!=='card'?`<div class="ctl"><span>Panel size <b id="raSpV">${Math.round((1-r.sp)*100)}%</b></span><input type="range" id="raSp" min="30" max="65" value="${Math.round((1-r.sp)*100)}"></div>`:''}
    <span class="lbl">Font</span>${pills('raF',RFONTS.map(([f,n])=>[f,n]),r.font)}
    <div class="ctl"><span>Text size <b id="raSzV">${Math.round(r.size*100)}%</b></span><input type="range" id="raSz" min="60" max="160" value="${Math.round(r.size*100)}"></div>
    ${col('raBg','Panel colour',r.bg)}${col('raInk','Text colour',r.ink)}${col('raHl','Highlight colour',r.hl)}
    <div class="pills" style="margin-top:8px">${r.kind==='doc'||r.kind==='notes'?`<button type="button" id="raHead" aria-pressed="${!!r.head}">Big headline</button>`:''}${r.lay!=='card'?`<button type="button" id="raCap" aria-pressed="${!!r.capLine}">Captions on the line</button>`:''}</div>
    <span class="lbl">Add to it</span><div class="row2" style="gap:8px;flex-wrap:wrap"><button type="button" id="raAddT">Add text</button><button type="button" id="raAddS">Add a sticker</button><button type="button" id="raAddM">Add a picture or video</button></div>
    <div class="row2" style="gap:8px;margin-top:12px">${E.read?'<button type="button" id="raOff">Plain captions</button>':''}<button type="button" class="pri" id="raGo" style="flex:1">${E.read?'Update':'Use this style'}</button></div></div>`;
    $('shDone').onclick=closeSheet;const set=(k,v,re)=>{R=Object.assign({},R||DEF('doc'),{[k]:v});if(E.read){E.read=R;fitVideo(R,true);lyC.k=null;draw0();scheduleSave()}if(re)render()};
    $('raK').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.v,o=R||DEF('doc'),d=DEF(k);R=Object.assign({},o,{kind:k,text:(o.text===SAMPLE[o.kind]?SAMPLE[k]:o.text),bg:d.bg,ink:d.ink,font:d.font,head:d.head});set('kind',k,true)});
    $('raT').oninput=()=>set('text',$('raT').value);
    $('raL').querySelectorAll('button').forEach(b=>b.onclick=()=>set('lay',b.dataset.v,true));
    $('raF').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('raF').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));set('font',b.dataset.v)});
    if($('raSp'))$('raSp').oninput=()=>{$('raSpV').textContent=$('raSp').value+'%';set('sp',1-$('raSp').value/100)};
    $('raSz').oninput=()=>{$('raSzV').textContent=$('raSz').value+'%';set('size',$('raSz').value/100)};
    [['raBg','bg'],['raInk','ink'],['raHl','hl']].forEach(([id,k])=>$(id).oninput=()=>set(k,$(id).value));
    if($('raHead'))$('raHead').onclick=()=>set('head',(R||DEF('doc')).head?0:1,true);
    if($('raCap'))$('raCap').onclick=()=>{const v=(R||DEF('doc')).capLine?0:1;if(E.read&&!v)fitVideo(Object.assign({},R,{capLine:0}),true);set('capLine',v,true)};
    if($('raImg'))$('raImg').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;set('img',storeFile(f));loadImg();render()};i.click()};
    if($('raImgX'))$('raImgX').onclick=()=>{set('img',null);loadImg();render()};
    $('raAddT').onclick=()=>{closeSheet();addText()};$('raAddS').onclick=()=>{closeSheet();openStickers()};$('raAddM').onclick=()=>{closeSheet();$('fOv').click()};
    if($('raOff'))$('raOff').onclick=()=>{pushHist();fitVideo(E.read,false);E.read=null;closeSheet();afterChange();toast('Back to plain captions')};
    $('raGo').onclick=()=>{pushHist();if(E.read)fitVideo(E.read,false);E.read=Object.assign({},R||DEF('doc'));fitVideo(E.read,true);lyC.k=null;alC.k=null;loadImg();closeSheet();E.t=0;afterChange();play();toast(caps?'Read-along added. The words light up as you say them.':'Read-along added. Make Auto captions so the words follow your voice.',4000)}};
  render();sh.className='sheet';showSheet()};
})();
