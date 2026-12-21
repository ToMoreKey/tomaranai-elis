// ===== 効果音・振動（音声ファイルは使わずWebAudioで合成）=====
const AU={ctx:null,master:null,roll:null,rollGain:null,rollFilter:null};
const seVol=()=>sv.opt.sev??.8;   // 効果音の音量（0〜1）。0なら鳴らさない
function seApplyVol(){if(AU.master)AU.master.gain.setTargetAtTime(.55*seVol(),AU.ctx.currentTime,.05)}
function audioInit(){
 if(!AU.ctx){try{const C=window.AudioContext||window.webkitAudioContext;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=.55*seVol();AU.master.connect(AU.ctx.destination)}catch(e){AU.ctx=null}}
 if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});
}
function tone(f,dur,type='square',vol=.2,slide=0,delay=0){
 const a=AU.ctx;if(!a||!(seVol()>0))return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+.03);
}
let NOISE=null;
function noiseBuf(){if(!NOISE){const a=AU.ctx,n=a.sampleRate*1;NOISE=a.createBuffer(1,n,a.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return NOISE}
function noise(dur,vol=.3,freq=800,delay=0){
 const a=AU.ctx;if(!a||!(seVol()>0))return;const t=a.currentTime+delay,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
 s.buffer=noiseBuf();f.type='lowpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);s.stop(t+dur+.03);
}
function vib(p){if(!sv.opt.vib)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
const SE={
 ui:()=>tone(880,.05,'square',.07),
 warn:()=>{for(const d of[0,.17,.34]){tone(1050,.05,'square',.055,0,d);tone(1580,.07,'square',.055,0,d+.045)}},
 pico:()=>{tone(1600,.05,'square',.1,1.4);tone(2100,.06,'square',.08,0,.04)},
 ach:()=>{tone(1047,.1,'triangle',.12);tone(1319,.1,'triangle',.12,0,.09);tone(1568,.22,'triangle',.12,0,.18)},
 buy:()=>{tone(784,.08,'square',.11);tone(1175,.16,'square',.11,0,.07)},
 trip:()=>{tone(700,.09,'square',.13,.5);noise(.18,.35,900,.07);vib(30)},
 coin:()=>{tone(988,.06,'square',.08);tone(1319,.1,'square',.08,0,.05)},
 smash:c=>{noise(.12,.32,2600);tone(330*Math.pow(1.06,Math.min(c,14)),.16,'square',.15,2)},
 hit:()=>{noise(.2,.5,450);tone(150,.2,'sawtooth',.22,.5);vib(45)},
 bounce:()=>{tone(240,.28,'triangle',.3,.45);vib([30,40,30])},
 wind:()=>{noise(.55,.22,1800);tone(420,.4,'sine',.09,2)},
 heal:()=>{tone(660,.1,'sine',.2,1.5);tone(990,.16,'sine',.2,1.3,.08)},
 cut:()=>{noise(.35,.28,3200);tone(520,.3,'sawtooth',.1,2.4)},
 boss:()=>{tone(110,.55,'sawtooth',.22,.7);tone(82,.7,'sawtooth',.2,.7,.18);vib(90)},
 bossHit:()=>{noise(.22,.5,1300);tone(190,.26,'square',.28,.45);vib(60)},
 kill:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.2,'square',.14,0,i*.08));vib([50,30,140])},
 stop:()=>{tone(440,.18,'triangle',.2,.7);tone(330,.32,'triangle',.2,.6,.16)},
 clear:()=>{[523,659,784,659,784,1047].forEach((f,i)=>tone(f,.22,'square',.13,0,i*.11))},
 step:()=>tone(1046,.07,'sine',.12)
};
// 転がり音：スピードで音の高さと大きさが変わる「ゴロゴロ」
function rollStart(){
 const a=AU.ctx;if(!a||AU.roll)return;
 const s=a.createBufferSource();s.buffer=noiseBuf();s.loop=true;
 const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.value=120;
 const g=a.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AU.master);s.start();
 AU.roll=s;AU.rollGain=g;AU.rollFilter=f;
}
function rollUpdate(v,top,on){
 if(!AU.roll)return;const t=AU.ctx.currentTime,k=Math.min(1.3,v/Math.max(1,top));
 AU.rollFilter.frequency.setTargetAtTime(90+k*420,t,.08);
 AU.rollGain.gain.setTargetAtTime(on&&seVol()>0?.06+k*.12:0,t,.08);
}
function rollStop(){if(AU.roll){try{AU.roll.stop()}catch(e){}AU.roll=null}}
