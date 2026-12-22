/* Copies the website files into ios-app/www so the iPhone app has them built in. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),out=path.join(__dirname,'..','www');
const files=['index.html','studio.html','studio.js','more.js','extra.js','commentary.js','native.js','cfilter.js','grades.js','roomfx.js','edmove.js','aibridge.js','pro.js','account.js','textkit.js','mtext.js', 'fixrec.js','fastexport.js','football.js','footlive.js','footpro.js','viral.js','lib.js','animate.html','animate.js','storyassets.js','storykit.js','kits.js','memes.js','contentideas.js','postkit.js','sfx.json','product.js','music.js','fx-gl.js','listbox.js','ui.css','ui.js','voice.html','camera.html','canvas.html','teleprompter.html','autostyle.html','motion.html','motion-pro.js','motion-pro2.js','motion-pro4.js','motion-overlay.js','widgets.js','widgets-data.js','widgets-football.js','dotfx.js','motion-timeline.js','motion-pieces.js','wgsheet.js','brandkit.js','readalong.js','bgcut.js','probg.js','capstyles.js','edfast.js','embed.js','headline.html','ai.html','ai.js','ai-core.js','privacy.html','support.html','manifest.webmanifest','install.js'];
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
files.forEach(f=>fs.copyFileSync(path.join(root,f),path.join(out,f)));
/* the app's version (APP_VERSION in codemagic.yaml) goes into native.js, so the "Update available" note compares the real version */
const ver=process.env.APP_VERSION;if(ver&&/^\d+(\.\d+){1,2}$/.test(ver)){const nf=path.join(out,'native.js');const t=fs.readFileSync(nf,'utf8').replace(/const APP_VER='[^']*';/,"const APP_VER='"+ver+"';");fs.writeFileSync(nf,t);console.log('app version in native.js:',ver)}
['icons','thumbs','samples','licenses','motion-thumbs','vendor'].forEach(d=>{if(fs.existsSync(path.join(root,d)))fs.cpSync(path.join(root,d),path.join(out,d),{recursive:true})});
console.log('www ready:',fs.readdirSync(out).join(', '));
