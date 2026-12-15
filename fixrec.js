/* Chrome writes recorded videos without a proper index, so other players (and the editor)
   see the wrong length and land on the wrong frame when seeking. Rewrite the file into a
   normal MP4 without re-encoding. Safari already writes normal files, so it is skipped. */
(function(){
  const MB_VER='1.66.7';
  const isSafari=/^((?!chrome|crios|android|fxios|edg).)*safari/i.test(navigator.userAgent)||/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|CriOS|Android/.test(navigator.userAgent);
  window.fixRec=async function(blob){
    if(!blob||!blob.size||isSafari)return blob;
    const work=(async()=>{
      const MB=await import(`https://cdn.jsdelivr.net/npm/mediabunny@${MB_VER}/dist/bundles/mediabunny.min.mjs`);
      const input=new MB.Input({source:new MB.BlobSource(blob),formats:MB.ALL_FORMATS});
      const output=new MB.Output({format:new MB.Mp4OutputFormat({fastStart:'in-memory'}),target:new MB.BufferTarget()});
      const conv=await MB.Conversion.init({input,output});
      if(!conv.isValid)throw new Error('cannot convert');
      await conv.execute();
      const buf=output.target.buffer;if(!buf||!buf.byteLength)throw new Error('empty');
      return new Blob([buf],{type:'video/mp4'});
    })();
    try{return await Promise.race([work,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),25000))])}
    catch(e){console.warn('fixRec skipped:',e&&e.message);return blob}
  };
})();
