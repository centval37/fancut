/* In the iPhone app: save pictures and videos straight to the Photos app (uses the app's SaveMedia add-on). */
window.UMA_NATIVE=!!(window.Capacitor&&Capacitor.nativePromise&&(!Capacitor.isNativePlatform||Capacitor.isNativePlatform()));
window.umaB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(b)});
window.toPhotosBlob=async function(blob){
  if(!UMA_NATIVE||!blob||!/^(image|video)\//.test(blob.type||''))return false;
  const kind=blob.type.startsWith('image')?'photo':'video',ext=kind==='photo'?(blob.type.includes('png')?'png':'jpg'):(blob.type.includes('quicktime')?'mov':'mp4');
  const b64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(b)});
  try{const {id}=await Capacitor.nativePromise('SaveMedia','begin',{ext});const CH=3*1024*1024;
    for(let i=0;i<blob.size;i+=CH)await Capacitor.nativePromise('SaveMedia','append',{id,data:await b64(blob.slice(i,i+CH))});
    await Capacitor.nativePromise('SaveMedia','finish',{id,kind});return true}catch(e){return false}};
