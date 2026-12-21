// ===== BGM（音声ファイルは使わず、WebAudioでチップチューン風に合成）=====
// 曲ごとに「テンポ・調・コード進行・メロディの種」を決め、8小節のループを組み立てて鳴らす。
// 鳴らし方：25ミリ秒ごとに、0.12秒先までの音を予約する（タイマーのずれで音がもたつかないように）
const BGM_SONGS={
 shop:{bpm:96,root:60,minor:0,prog:[0,5,3,4],lead:'triangle',seed:11,drive:0,hat:1,vol:.8},
 s1:{bpm:138,root:67,minor:0,prog:[0,4,5,3],lead:'square',seed:3,drive:1,hat:2},
 s2:{bpm:144,root:62,minor:0,prog:[3,4,2,5],lead:'square',seed:7,drive:1,hat:2},
 s3:{bpm:128,root:57,minor:1,prog:[0,6,5,6],lead:'triangle',seed:5,drive:1,hat:1},
 s4:{bpm:148,root:65,minor:0,prog:[0,3,4,0],lead:'square',seed:9,drive:1,hat:2},
 s5:{bpm:136,root:62,minor:1,prog:[0,5,2,6],lead:'sawtooth',seed:13,drive:1,hat:2},
 boss:{bpm:168,root:64,minor:1,prog:[0,0,5,6],lead:'sawtooth',seed:21,drive:2,hat:2},
 mini:{bpm:160,root:60,minor:0,prog:[0,3,4,3],lead:'square',seed:17,drive:1,hat:2},
 relax:{bpm:84,root:65,minor:0,prog:[0,2,3,4],lead:'sine',seed:31,drive:0,hat:0,vol:.85},
 story:{bpm:88,root:60,minor:0,prog:[3,4,0,5],lead:'triangle',seed:41,drive:0,hat:0,vol:.7}};
const SCALE={0:[0,2,4,5,7,9,11],1:[0,2,3,5,7,8,10]};
const BG={name:'',song:null,step:0,next:0,timer:null,gain:null,duck:1};
function bgmVol(){return(sv.opt.bgm??.5)*.32*BG.duck*((BG.song&&BG.song.vol)||1)}
function bgmEnsure(){const a=AU.ctx;if(!a)return null;if(!BG.gain){BG.gain=a.createGain();BG.gain.gain.value=0;BG.gain.connect(a.destination)}return a}
// 1曲ぶんの楽譜（8小節×16ステップ）をつくる
function bgmScore(S){
 let r=S.seed*9301+49297;const rand=()=>(r=(r*9301+49297)%233280)/233280;
 const sc=SCALE[S.minor],deg=(d,o=0)=>{const n=sc.length;return S.root+sc[((d%n)+n)%n]+12*(Math.floor(d/n)+o)};
 const rhythm=[];for(let i=0;i<16;i++)rhythm.push(i%4===0?1:rand()<(S.drive?.55:.35)?1:0); // メロディのリズム（2小節目以降も同じ型）
 const bars=[];let cur=S.prog[0]+7;
 for(let b=0;b<8;b++){const c=S.prog[b%4],chord=[c,c+2,c+4],notes=[];
  for(let i=0;i<16;i++){
   let lead=null;if(rhythm[i]&&!(b%4===3&&i>11)){
    const tgt=i%4===0?chord[Math.floor(rand()*3)]+7:cur+(rand()<.5?-1:1)*(rand()<.7?1:2);
    cur=Math.max(5,Math.min(14,tgt));if(b>=4&&i%8===0)cur=chord[(b+i/8)%3]+7;lead=deg(cur)}
   const bass=S.drive===2?(i%2===0?deg(c,-2)+(i%4===2?12:0):null):S.drive?(i%4===0?deg(c,-2):i%4===2?deg(c,-1):null):(i%8===0?deg(c,-2):null);
   const arp=i%2===0?deg(chord[(i/2)%3],0):null;
   notes.push({lead,bass,arp,kick:S.drive?(i%8===0||(S.drive===2&&i%8===6)):i===0,snare:S.drive&&(i%8===4),hat:S.hat===2?i%2===0:S.hat===1?i%4===2:0})}
  bars.push(notes)}
 return bars;
}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function bgmNote(t,f,dur,type,vol){const a=AU.ctx,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(BG.gain);o.start(t);o.stop(t+dur+.02)}
function bgmNoise(t,dur,vol,freq,hp){const a=AU.ctx,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf();f.type=hp?'highpass':'lowpass';f.frequency.value=freq;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(BG.gain);s.start(t);s.stop(t+dur+.02)}
function bgmTick(){
 const a=AU.ctx;if(!a||!BG.song||a.state!=='running')return;const S=BG.song,sp=60/S.bpm/4;
 while(BG.next<a.currentTime+.12){const bar=BG.score[Math.floor(BG.step/16)%8],n=bar[BG.step%16],t=BG.next;
  if(n.lead)bgmNote(t,mtof(n.lead),sp*(S.drive?1.6:2.6),S.lead,S.lead==='sawtooth'?.06:S.lead==='square'?.07:.12);
  if(n.bass)bgmNote(t,mtof(n.bass),sp*(S.drive===2?1.2:2),'triangle',.22);
  if(n.arp)bgmNote(t,mtof(n.arp+12),sp*.9,'square',.025);
  if(n.kick){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(BG.gain);o.start(t);o.stop(t+.16)}
  if(n.snare)bgmNoise(t,.12,.16,1800,1);
  if(n.hat)bgmNoise(t,.03,.06,7000,1);
  BG.next+=sp;BG.step++}
}
// 曲を切り替える（同じ曲なら何もしない）。名前が空なら止める
function playBGM(name){
 if(BG.name===name)return;BG.name=name;const a=bgmEnsure();if(!a)return;
 const t=a.currentTime;BG.gain.gain.cancelScheduledValues(t);BG.gain.gain.setValueAtTime(BG.gain.gain.value,t);BG.gain.gain.linearRampToValueAtTime(0,t+.25);
 clearTimeout(BG.sw);BG.sw=setTimeout(()=>{
  BG.song=BGM_SONGS[name]||null;if(!BG.song){return}
  BG.score=bgmScore(BG.song);BG.step=0;BG.next=a.currentTime+.05;
  BG.gain.gain.cancelScheduledValues(a.currentTime);BG.gain.gain.setValueAtTime(0,a.currentTime);BG.gain.gain.linearRampToValueAtTime(bgmVol(),a.currentTime+.4);
  if(!BG.timer)BG.timer=setInterval(bgmTick,25)},260);
}
function bgmApplyVol(){if(BG.gain&&AU.ctx)BG.gain.gain.setTargetAtTime(BG.song?bgmVol():0,AU.ctx.currentTime,.05)}
function bgmDuck(on){BG.duck=on?.35:1;bgmApplyVol()}
// 画面の状態から、いま鳴らす曲を決める
function bgmForState(){
 if(state==='shop')return'shop';
 if(state==='mini')return'mini';
 if(state==='run'||state==='pause'||state==='revive'){if(R&&R.boss&&!R.boss.gone)return'boss';if(R&&R.mode==='relax')return'relax';return's'+(ST?ST.id:1)}
 if(state==='talk')return'story';
 return BG.name; // リザルトなどはそのまま
}
