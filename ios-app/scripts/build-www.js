/* Copies the website files into ios-app/www so the iPhone app has them built in. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..'),out=path.join(__dirname,'..','www');
const files=['index.html','studio.html','studio.js','more.js','extra.js','commentary.js','native.js','textkit.js','music.js','voice.html','camera.html','canvas.html','teleprompter.html','headline.html','privacy.html','support.html','manifest.webmanifest'];
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
files.forEach(f=>fs.copyFileSync(path.join(root,f),path.join(out,f)));
fs.cpSync(path.join(root,'icons'),path.join(out,'icons'),{recursive:true});
console.log('www ready:',fs.readdirSync(out).join(', '));
