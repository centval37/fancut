/* AI tools opened inside the editor (ai.html?inedit=1#tool): the tool starts with the clip it was opened from,
   what it makes goes back onto the editor's timeline instead of to your Photos, and Smart writer lines get an
   "Add to video" button. Opened on its own, the page works as before. */
(function(){
if(!/[?&]inedit=1\b/.test(location.search))return;
let P=null;try{P=window.parent&&window.parent!==window&&window.parent.UEdAI}catch(e){P=null}if(!P)return;
document.documentElement.classList.add('inedit');
const st=document.createElement('style');st.textContent='#homeLink,#backHub{display:none!important}.wrap{padding-top:10px!important}';document.head.appendChild(st);
// what a tool saves comes back to the editor
const hook=()=>{if(!window.UAI||UAI._ed)return;UAI._ed=1;UAI.save=async(blob,name)=>{try{return await P.result(blob,name)}catch(e){return 'cancel'}}};
hook();addEventListener('load',hook);
// the clip goes straight into the tool's file picker
async function prefill(){const inp=document.querySelector('#tool:not([hidden]) input#f[type=file]');if(!inp||inp._ed)return;inp._ed=1;
  let f=null;try{f=await P.src()}catch(e){f=null}if(!f)return;const acc=(inp.accept||'').split(',').map(s=>s.trim());
  const ok=acc.some(a=>a==='*/*'||(a.endsWith('/*')?f.type.startsWith(a.slice(0,-1)):f.type===a));if(!ok)return;
  try{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}
// Smart writer: each line it writes can be added to the video
function writerButtons(){document.querySelectorAll('#tool .out').forEach(o=>{if(o._ed)return;o._ed=1;const p=o.querySelector('p');if(!p)return;
  const b=document.createElement('button');b.type='button';b.textContent='Add to video';b.style.cssText='background:#34d27b;color:#03140a';b.onclick=()=>P.text(p.textContent);o.appendChild(b)})}
new MutationObserver(()=>{hook();prefill();writerButtons()}).observe(document.body,{childList:true,subtree:true});
setTimeout(()=>{hook();prefill()},300);
})();
