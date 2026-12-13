/* Umacut free music library.
   Every track is composed and played by this code on the phone itself (no downloads, no copyright claims).
   Each track is rendered to the exact length of your video, with a soft ending. */
(function(){
const mtof=m=>440*Math.pow(2,(m-69)/12);
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000}}

function Kit(ctx,len){
  const out=ctx.createGain();out.gain.value=.85;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.2;
  out.connect(comp);comp.connect(ctx.destination);
  // room reverb from a generated impulse
  const rv=ctx.createConvolver(),sr=ctx.sampleRate,il=Math.floor(sr*2.4),ib=ctx.createBuffer(2,il,sr);
  for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<il;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/il,3.2)}
  rv.buffer=ib;const rvg=ctx.createGain();rvg.gain.value=.32;rv.connect(rvg);rvg.connect(out);
  const nb=ctx.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const shaper=(k)=>{const w=ctx.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;cv[i]=Math.tanh(x*k)}w.curve=cv;return w};
  const K={ctx,out,rv,len,
    env(gn,t,a,peak,d,sus,r,end){gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(peak,t+a);gn.gain.setTargetAtTime(peak*sus,t+a,d);if(end){gn.gain.setValueAtTime(peak*sus,end);gn.gain.linearRampToValueAtTime(0,end+r)}},
    dest(g,wet,pan){let n=g;if(pan){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);n=p}n.connect(out);if(wet){const s=ctx.createGain();s.gain.value=wet;n.connect(s);s.connect(rv)}},
    noise(t,dur,type,f,q,vol,dec,wet,pan){if(t>=len)return;const s=ctx.createBufferSource();s.buffer=nb;s.playbackRate.value=.8+Math.random()*.4;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;
      const gn=ctx.createGain();gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.0008,t+dec);s.connect(fl);fl.connect(gn);K.dest(gn,wet,pan);s.start(t,Math.random());s.stop(t+dec+.05)},
    kick(t,v=1,lo=46){if(t>=len)return;const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(lo,t+.11);
      gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(gn);K.dest(gn);o.start(t);o.stop(t+.45);K.noise(t,.01,'highpass',3000,.7,.18*v,.012)},
    snare(t,v=1,wet=.25){K.noise(t,.2,'bandpass',2200,.8,.55*v,.2,wet);const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(150,t+.08);
      gn.gain.setValueAtTime(.35*v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(gn);K.dest(gn,wet);o.start(t);o.stop(t+.14)},
    clap(t,v=1){[0,.012,.024].forEach((d,i)=>K.noise(t+d,.1,'bandpass',1400,1.2,.5*v,i<2?.03:.2,.3))},
    hat(t,v=.3,open,pan=.15){K.noise(t,.05,'highpass',7800,.7,v,open?.28:.045,.05,pan)},
    shaker(t,v=.16){K.noise(t,.06,'bandpass',6500,1.4,v,.07,.04,-.25)},
    rim(t,v=.4){K.noise(t,.03,'bandpass',3800,3,v,.035,.15,.2)},
    tick(t,v=.2){if(t>=len)return;const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=2600;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.03);o.connect(gn);K.dest(gn,.2,.3);o.start(t);o.stop(t+.04)},
    tom(t,f,v=.8){if(t>=len)return;const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.18);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(gn);K.dest(gn,.45);o.start(t);o.stop(t+1);K.noise(t,.2,'lowpass',900,1,.35*v,.35,.5)},
    tone(t,m,dur,o){if(t>=len)return;o=o||{};const f=mtof(m),gn=ctx.createGain(),fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.cut||2400;fl.Q.value=o.q||.7;
      (o.wave||['sine']).forEach((w,i)=>{const os=ctx.createOscillator();os.type=w;os.frequency.value=f*(o.mul?o.mul[i]:1);os.detune.value=o.det?o.det[i]:0;const og=ctx.createGain();og.gain.value=o.mix?o.mix[i]:1/(o.wave||[1]).length;
        if(o.glide){os.frequency.setValueAtTime(f*o.glide,t);os.frequency.exponentialRampToValueAtTime(f,t+.09)}
        if(o.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=o.vib;lg.gain.value=f*.006;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+(o.r||.3)+.1)}
        os.connect(og);og.connect(fl);os.start(t);os.stop(t+dur+(o.r||.3)+.1)});
      if(o.fenv){fl.frequency.setValueAtTime(o.fenv[0],t);fl.frequency.exponentialRampToValueAtTime(o.fenv[1],t+o.fenv[2])}
      let last=fl;if(o.drive){const w=shaper(o.drive);fl.connect(w);last=w}
      last.connect(gn);K.env(gn,t,o.a||.005,o.v||.3,o.d||.3,o.s==null?.4:o.s,o.r||.3,t+dur);K.dest(gn,o.wet||0,o.pan||0)},
    chord(t,ms,dur,o){ms.forEach((m,i)=>K.tone(t+(o&&o.strum?i*o.strum:0),m,dur,Object.assign({},o,{pan:(o&&o.pan||0)+(i-(ms.length-1)/2)*.12,v:(o&&o.v||.3)/Math.sqrt(ms.length)})))},
    piano(t,m,dur,v=.32,wet=.3){K.tone(t,m,dur,{wave:['triangle','sine','sine'],mul:[1,2,3],mix:[.7,.25,.08],a:.004,v,d:.5,s:.18,r:.9,cut:3800,fenv:[5200,1400,1.2],wet})},
    epiano(t,m,dur,v=.26){K.tone(t,m,dur,{wave:['sine','sine'],mul:[1,2],mix:[.85,.2],a:.01,v,d:.6,s:.35,r:.7,cut:2600,vib:4.5,wet:.3})},
    pad(t,m,dur,v=.16,cut=1300){K.chord(t,m,dur,{wave:['sawtooth','sawtooth'],det:[-9,9],a:.9,v,d:1,s:.85,r:1.4,cut,wet:.6})},
    pluck(t,m,v=.22,pan=0){K.tone(t,m,.08,{wave:['triangle','square'],mix:[.7,.18],a:.003,v,d:.12,s:.1,r:.25,cut:4200,fenv:[5200,900,.18],wet:.25,pan})},
    bell(t,m,v=.14){K.tone(t,m,.2,{wave:['sine','sine'],mul:[1,2.76],mix:[.8,.3],a:.003,v,d:1.2,s:.05,r:1.6,wet:.55,pan:.25})},
    bass(t,m,dur,v=.36){K.tone(t,m,dur,{wave:['sawtooth','sine'],mix:[.45,.8],a:.008,v,d:.25,s:.6,r:.12,cut:520,fenv:[1400,420,.15]})},
    sub(t,m,dur,v=.5,glide){K.tone(t,m,dur,{wave:['sine'],a:.005,v,d:.6,s:.7,r:.18,cut:900,drive:2.2,glide})},
    logdrum(t,m,v=.42){K.tone(t,m,.12,{wave:['sine','triangle'],mix:[.9,.2],a:.002,v,d:.14,s:.15,r:.12,cut:1500,drive:3,glide:1.9})},
    pizz(t,m,v=.24){K.tone(t,m,.05,{wave:['triangle'],a:.002,v,d:.09,s:.05,r:.12,cut:3000,wet:.2})},
    lead(t,m,dur,v=.13){K.tone(t,m,dur,{wave:['square','sawtooth'],det:[0,7],mix:[.4,.4],a:.01,v,d:.2,s:.7,r:.15,cut:2600,vib:5.5,wet:.3,pan:-.1})},
    riser(t,dur,v=.12){if(t>=len)return;const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;const fl=ctx.createBiquadFilter();fl.type='bandpass';fl.Q.value=2;fl.frequency.setValueAtTime(300,t);fl.frequency.exponentialRampToValueAtTime(7000,t+dur);
      const gn=ctx.createGain();gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+dur);gn.gain.linearRampToValueAtTime(0,t+dur+.05);s.connect(fl);fl.connect(gn);K.dest(gn,.4);s.start(t);s.stop(t+dur+.1)},
    boom(t,v=.7){K.kick(t,v,32);K.noise(t,1.5,'lowpass',400,.7,.5*v,1.6,.6)},
    crackle(){for(let t=0;t<len;t+=.05+Math.random()*.3)K.noise(t,.005,'highpass',2500,.7,.04+Math.random()*.05,.006)}};
  return K}

/* chord shapes as midi notes */
const C={Am7:[57,60,64,67],Dm7:[50,57,60,65],G7:[55,59,62,65],Cmaj7:[48,55,59,64],Fmaj7:[53,57,60,64],Em7:[52,59,62,67],
  C:[48,55,60,64],G:[43,55,59,62],Am:[45,57,60,64],F:[41,53,57,60],Dm:[50,57,62,65],E:[52,56,59,64],Bb:[46,53,58,62],Gm:[43,55,58,62],Eb:[51,55,58,63],Cm:[48,55,60,63],Ab:[44,56,60,63],Fm:[41,56,60,65],Bdim:[47,53,59,62],
  Dmaj7:[50,57,61,66],Bm7:[47,57,62,66],Emaj7:[52,59,63,68],Asus:[45,57,62,64],Gmaj7:[43,54,59,62]};
const root=ch=>C[ch][0]%12+36;

const TRACKS=[
 {id:'lofi',name:'Late Night Lo-Fi',mood:'Chill',bpm:78,col:'#7a5cff',swing:.12,prog:['Am7','Dm7','G7','Cmaj7'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];if(b===0)K.crackle();K.chord(t,ch.map(m=>m+12),q*3.6,{wave:['sine','sine'],mul:[1,2],mix:[.85,.15],a:.02,v:.34,d:.8,s:.4,r:.8,cut:1800,vib:4,wet:.35,strum:.018});
   if(sec>0){K.bass(t,root(this.prog[b%4]),q*1.6,.3);K.bass(t+q*2.5,root(this.prog[b%4])+7,q*1.2,.24);[0,2.5].forEach(x=>K.kick(t+x*q,.8));[1,3].forEach(x=>K.snare(t+x*q,.6,.35));
    for(let i=0;i<8;i++)K.hat(t+i*q/2+(i%2?this.swing*q:0),i%2?.1:.16);if(r()<.5)K.epiano(t+q*3,ch[3]+24,q*.8,.12)}}},
 {id:'vlog',name:'Sunny Vlog',mood:'Happy',bpm:112,col:'#ffb020',prog:['C','G','Am','F'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];for(let i=0;i<8;i++){if(i%3!==1)K.pluck(t+i*q/2,ch[1+(i%3)]+12,.2,i%2?.3:-.3)}
   K.bass(t,root(this.prog[b%4]),q*.9);K.bass(t+q*1.5,root(this.prog[b%4]),q*.4);K.bass(t+q*2,root(this.prog[b%4])+12,q*.9);K.bass(t+q*3,root(this.prog[b%4])+7,q*.9);
   if(sec>0){[0,1,2,3].forEach(x=>K.kick(t+x*q,.75));[1,3].forEach(x=>K.clap(t+x*q,.6));for(let i=0;i<8;i++)K.hat(t+i*q/2+q/4,.14);K.shaker(t+q*3.75)}
   if(sec>1&&b%2===0)[0,2,4,5,4,2].forEach((d,i)=>K.bell(t+i*q*.5+q*.5,ch[1]+24+d,.07))}},
 {id:'suspense',name:'Dark Suspense',mood:'Story',bpm:66,col:'#8a1c2b',prog:['Am','F','Dm','E'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];K.pad(t,ch.map(m=>m-12),q*4,.13,700);for(let i=0;i<8;i++)K.tick(t+i*q/2,i%2?.08:.14);
   if(b%2===0)K.boom(t,.55);if(sec>0){K.sub(t,root(this.prog[b%4]),q*.6,.45);K.sub(t+q*2,root(this.prog[b%4]),q*.6,.4);
    [0,3,7,3].forEach((d,i)=>K.piano(t+q*(i+.5),ch[0]+12+d,q*.8,.18,.5))}if(b%8===7)K.riser(t,q*4,.1)}},
 {id:'crime',name:'True Crime Tension',mood:'Story',bpm:92,col:'#36424f',prog:['Cm','Ab','Fm','G'],
  play(K,b,t,q,r,sec){const rt=root(this.prog[b%4]);for(let i=0;i<16;i++)K.tone(t+i*q/4,rt+12+(i%4===3?12:0),q/5,{wave:['sawtooth'],a:.003,v:.11,d:.08,s:.2,r:.06,cut:900,fenv:[1600,500,.08]});
   K.pad(t,C[this.prog[b%4]],q*4,.1,900);if(sec>0){K.kick(t,.9);K.kick(t+q*1.75,.6);K.kick(t+q*2.5,.8);K.snare(t+q*3,.55,.45);for(let i=0;i<4;i++)K.hat(t+i*q+q/2,.09)}
   if(b%4===3)K.boom(t+q*3.5,.4)}},
 {id:'epic',name:'Epic Rise',mood:'Cinematic',bpm:96,col:'#c2410c',prog:['Am','F','C','G'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];K.pad(t,ch,q*4,.15,1600);K.pad(t,ch.map(m=>m+12),q*4,.06,2200);K.sub(t,root(this.prog[b%4]),q*3.8,.35);
   if(sec>0){[0,.75,1.5,2,2.75,3.5].forEach((x,i)=>K.tom(t+x*q,i%2?82:62,.6));K.boom(t,.6)}
   if(sec>1)for(let i=0;i<8;i++)K.tone(t+i*q/2,ch[(i%3)+1]+24,q/2.2,{wave:['sawtooth','sawtooth'],det:[-6,6],a:.01,v:.08,d:.1,s:.6,r:.1,cut:3000,wet:.4});
   if(b%8===7)K.riser(t,q*4,.14)}},
 {id:'house',name:'Rooftop House',mood:'Dance',bpm:122,col:'#0ea5e9',prog:['Fmaj7','Em7','Dm7','Cmaj7'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]],rt=root(this.prog[b%4]);[0,1,2,3].forEach(x=>{K.kick(t+x*q,.9);K.bass(t+x*q+q/2,rt+12,q*.35,.3);K.hat(t+x*q+q/2,.2,true)});
   if(sec>0){[1,3].forEach(x=>K.clap(t+x*q,.55));for(let i=0;i<16;i++)if(i%2)K.hat(t+i*q/4,.07);[.75,2.25,3.5].forEach(x=>K.chord(t+x*q,ch.map(m=>m+12),q*.3,{wave:['sawtooth','square'],mix:[.5,.2],a:.005,v:.3,d:.12,s:.3,r:.2,cut:2200,wet:.35}))}
   else K.chord(t,ch.map(m=>m+12),q*3.8,{wave:['sine','sine'],mul:[1,2],a:.2,v:.22,d:1,s:.7,r:.5,cut:1800,wet:.4})}},
 {id:'trap',name:'Night Drive Trap',mood:'Hype',bpm:140,col:'#111827',prog:['Cm','Cm','Ab','G'],
  play(K,b,t,q,r,sec){const rt=root(this.prog[b%4]);K.bell(t,C[this.prog[b%4]][2]+24,.09);K.bell(t+q*1.5,C[this.prog[b%4]][3]+24,.07);K.bell(t+q*3,C[this.prog[b%4]][1]+24,.07);
   if(sec>0){K.kick(t,.95);K.sub(t,rt,q*1.4,.55);K.kick(t+q*1.75,.7);K.sub(t+q*1.75,rt,q*.9,.45,1.12);K.kick(t+q*2.5,.8);K.sub(t+q*2.5,rt+(b%2?3:0),q*1.2,.5);K.clap(t+q*2,.7);K.snare(t+q*2,.4,.2);
    for(let i=0;i<8;i++){K.hat(t+i*q/2,.13);if(r()<.25){K.hat(t+i*q/2+q/6,.08);K.hat(t+i*q/2+q/3,.08)}}}}},
 {id:'ambient',name:'Dreamy Ambient',mood:'Calm',bpm:60,col:'#a78bfa',prog:['Dmaj7','Bm7','Gmaj7','Asus'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];K.pad(t,ch,q*4.2,.15,1100);for(let i=0;i<4;i++)if(r()<.7)K.bell(t+i*q+r()*q*.3,ch[Math.floor(r()*4)]+24,.07);
   if(sec>0)K.sub(t,root(this.prog[b%4]),q*3.8,.25)}},
 {id:'corp',name:'Bright Ideas',mood:'Business',bpm:116,col:'#2563eb',prog:['C','Am','F','G'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];for(let i=0;i<8;i++)K.piano(t+i*q/2,ch[1+(i%3)]+12,q*.45,.15,.2);K.bass(t,root(this.prog[b%4]),q*1.8);K.bass(t+q*2,root(this.prog[b%4]),q*1.8);
   if(sec>0){[0,2].forEach(x=>K.kick(t+x*q,.7));[1,3].forEach(x=>{K.clap(t+x*q,.45)});for(let i=0;i<4;i++)K.shaker(t+i*q+q/2)}}},
 {id:'afro',name:'Lagos Groove',mood:'Afro',bpm:106,col:'#16a34a',prog:['Dm7','G7','Cmaj7','Am7'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]],rt=root(this.prog[b%4]);[0,1.5,2.5,3.25].forEach((x,i)=>K.logdrum(t+x*q,rt+12+(i===2?7:0),.38));
   K.chord(t+q*.5,ch.map(m=>m+12),q*.3,{wave:['triangle','sine'],a:.004,v:.26,d:.15,s:.2,r:.2,cut:2600,wet:.25});K.chord(t+q*2.25,ch.map(m=>m+12),q*.3,{wave:['triangle','sine'],a:.004,v:.22,d:.15,s:.2,r:.2,cut:2600,wet:.25});
   if(sec>0){[0,1,2,3].forEach(x=>K.kick(t+x*q,.6));K.rim(t+q*.75);K.rim(t+q*1.5,.3);K.rim(t+q*2.75);K.clap(t+q*3,.4);for(let i=0;i<16;i++)K.shaker(t+i*q/4,i%4===2?.16:.08)}}},
 {id:'funny',name:'Silly Business',mood:'Comedy',bpm:128,col:'#f472b6',prog:['C','G','C','G'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]],mel=b%2?[67,65,64,62,64,62,60,55]:[60,62,64,65,67,67,69,67];
   mel.forEach((m,i)=>K.pizz(t+i*q/2,m+12,.26));K.tone(t,root(this.prog[b%4]),q*.3,{wave:['square'],a:.005,v:.16,d:.1,s:.3,r:.08,cut:900});K.tone(t+q*2,root(this.prog[b%4])+7,q*.3,{wave:['square'],a:.005,v:.16,d:.1,s:.3,r:.08,cut:900});
   if(sec>0){[0,2].forEach(x=>K.kick(t+x*q,.5));[1,3].forEach(x=>K.rim(t+x*q,.45));if(b%4===3)K.tone(t+q*3.5,72,q*.5,{wave:['sine'],a:.005,v:.15,d:.2,s:.5,r:.1,glide:.5})}}},
 {id:'sad',name:'Quiet Goodbye',mood:'Emotional',bpm:70,col:'#64748b',prog:['Am','F','C','G'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];K.piano(t,ch[0]-12,q*3.6,.26,.45);const arp=[1,2,3,2,1,2,3,2];arp.forEach((k,i)=>K.piano(t+i*q/2,ch[k]+12,q*.9,.14,.5));
   if(sec>0)K.pad(t,ch,q*4,.07,1000);if(sec>1&&b%2===0)K.piano(t+q*2,ch[3]+24,q*1.5,.12,.6)}},
 {id:'hiphop',name:'Boom Bap Story',mood:'Hip hop',bpm:88,col:'#a16207',swing:.1,prog:['Dm7','Am7','Dm7','Em7'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]];K.epiano(t,ch[1]+12,q*1.8,.18);K.epiano(t+q*2,ch[2]+12,q*1.8,.15);K.bass(t,root(this.prog[b%4]),q*.8,.38);K.bass(t+q*1.75,root(this.prog[b%4]),q*.6,.3);
   if(sec>0){K.kick(t,.9);K.kick(t+q*1.5+this.swing*q,.7);K.kick(t+q*2.75,.6);K.snare(t+q,.75,.2);K.snare(t+q*3,.75,.2);for(let i=0;i<8;i++)K.hat(t+i*q/2+(i%2?this.swing*q:0),i%2?.07:.13)}}},
 {id:'xmas',name:'Snowy Night Bells',mood:'Christmas',bpm:118,col:'#b91c1c',prog:['C','Am','F','G'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]],rt=root(this.prog[b%4]),mel=b%2?[7,4,2,4,7,9,7,4]:[0,4,7,9,7,4,2,0];
   for(let i=0;i<8;i++)K.shaker(t+i*q/2,i%2?.09:.15);
   mel.forEach((d,i)=>{if(i<6||b%2)K.bell(t+i*q/2,ch[0]+24+d,.1)});
   K.bass(t,rt,q*.9,.3);K.bass(t+q*2,rt+7,q*.9,.26);
   if(sec>0){[0,2].forEach(x=>K.kick(t+x*q,.65));[1,3].forEach(x=>K.clap(t+x*q,.45));K.chord(t,ch.map(m=>m+12),q*3.6,{wave:['sine','triangle'],mix:[.7,.2],a:.05,v:.16,d:.8,s:.5,r:.6,cut:2400,wet:.45})}
   if(sec>1&&b%2===0)[12,11,9,7].forEach((d,i)=>K.pluck(t+q*2+i*q/2,ch[0]+12+d,.16,i%2?.3:-.3))}},
 {id:'news',name:'Breaking Update',mood:'News',bpm:120,col:'#dc2626',prog:['Dm','Bb','F','C'],
  play(K,b,t,q,r,sec){const ch=C[this.prog[b%4]],rt=root(this.prog[b%4]);for(let i=0;i<16;i++)K.tone(t+i*q/4,(i%4===0?rt+24:rt+31),q/6,{wave:['square'],a:.002,v:.07,d:.05,s:.2,r:.04,cut:2200,pan:i%2?.2:-.2});
   K.pad(t,ch,q*4,.09,1500);if(sec>0){[0,1,2,3].forEach(x=>K.kick(t+x*q,.7));[1,3].forEach(x=>K.snare(t+x*q,.45,.2));for(let i=0;i<8;i++)K.hat(t+i*q/2,.08);if(b%4===0)K.boom(t,.4)}}}];

async function render(id,seconds,sr){const T=TRACKS.find(x=>x.id===id)||TRACKS[0];sr=sr||44100;const len=Math.max(4,seconds);
  const ctx=new OfflineAudioContext(2,Math.ceil(sr*(len+.2)),sr),K=Kit(ctx,len),q=60/T.bpm,bar=q*4,nb=Math.ceil(len/bar),r=rng(T.id.length*977+T.bpm);
  for(let b=0;b<nb;b++){const t=b*bar;const sec=b<2?0:(Math.floor((b-2)/8)%2===0?1:2);T.play(K,b,t,q,r,b>=nb-1&&nb>4?0:sec)}
  // fade in a touch and fade out at the end
  K.out.gain.setValueAtTime(0,0);K.out.gain.linearRampToValueAtTime(.85,.25);K.out.gain.setValueAtTime(.85,Math.max(.3,len-2.5));K.out.gain.linearRampToValueAtTime(0,len);
  const buf=await ctx.startRendering();let pk=0,ss=0,n=0;for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i+=4){pk=Math.max(pk,Math.abs(d[i]));ss+=d[i]*d[i];n++}}
  const rms=Math.sqrt(ss/n)||1,g=Math.min(.15/rms,.95/(pk||1),4);for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=g}
  return buf}
function toWav(buf){const ch=buf.numberOfChannels,n=buf.length,sr=buf.sampleRate,ab=new ArrayBuffer(44+n*ch*2),v=new DataView(ab);let o=0;const w=s=>{for(const c of s)v.setUint8(o++,c.charCodeAt(0))};
  w('RIFF');v.setUint32(o,36+n*ch*2,true);o+=4;w('WAVEfmt ');v.setUint32(o,16,true);o+=4;v.setUint16(o,1,true);o+=2;v.setUint16(o,ch,true);o+=2;v.setUint32(o,sr,true);o+=4;v.setUint32(o,sr*ch*2,true);o+=4;v.setUint16(o,ch*2,true);o+=2;v.setUint16(o,16,true);o+=2;w('data');v.setUint32(o,n*ch*2,true);o+=4;
  const d=[];for(let c=0;c<ch;c++)d.push(buf.getChannelData(c));let peak=0;for(let c=0;c<ch;c++)for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(d[c][i]));const g=peak>.98?.98/peak:1;
  for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const x=Math.max(-1,Math.min(1,d[c][i]*g));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}
  return new Blob([ab],{type:'audio/wav'})}
window.UMusic={tracks:TRACKS,render,toWav};
})();
