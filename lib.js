/* Umacut library: every design you save is kept here so Animate can use it later. Stored on this phone only. */
const UMALIB={db:null,
 open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('umacut-lib',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async all(){try{const db=await this.open();return await new Promise(res=>{const q=db.transaction('s').objectStore('s').getAll();q.onsuccess=()=>res((q.result||[]).sort((a,b)=>b.t-a.t));q.onerror=()=>res([])})}catch(e){return[]}},
 async add(blob,name,tpl){try{if(!blob)return null;const db=await this.open(),id=Date.now()+'-'+Math.random().toString(36).slice(2,6);
   await new Promise(res=>{const tx=db.transaction('s','readwrite');tx.objectStore('s').put({id:id,blob:blob,type:blob.type||'',name:name||'Design',tpl:tpl||'',t:Date.now()});tx.oncomplete=res;tx.onerror=res});
   const all=await this.all();for(const o of all.slice(60))await this.del(o.id);return id}catch(e){return null}},
 async del(id){try{const db=await this.open();return await new Promise(res=>{const tx=db.transaction('s','readwrite');tx.objectStore('s').delete(id);tx.oncomplete=res;tx.onerror=res})}catch(e){}}};
