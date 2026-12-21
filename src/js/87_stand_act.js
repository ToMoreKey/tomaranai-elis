// ===== 拠点の立ち絵：いろいろな動き（ぴょん以外）と表情・小さな演出 =====
// 動き：立ち絵キャンバスにCSSのアニメーションをつける。表情：顔だけの差分画像（届いていれば）を重ねる。
// 演出：頭のまわりに！・♪・♥・Zzz・ぐるぐる・キラキラを描く（立ち絵と同じキャンバスに描く）
const ACTS={
 hop:{cls:'hop',dur:.6},
 spin:{cls:'spin',dur:.75},
 sway:{cls:'sway',dur:1.6,fx:'note',face:'smile',say:['るんるん♪','ころころ〜ころころ〜','今日もいい下り坂日和！']},
 nod:{cls:'nod',dur:.9,face:'smile',say:['うんうん！','よろしくね！','準備ばっちり！']},
 surprise:{cls:'surprise',dur:.7,fx:'bang',face:'surprised',say:['わっ！？','びっくりした〜！','急につつかないで〜！']},
 shy:{cls:'shy',dur:1.4,fx:'heart',face:'smile',say:['えへへ……','そんなに見ないでよ〜','かわいいって言った？']},
 wink:{cls:'nod',dur:.9,fx:'sparkle',face:'wink',say:['任せて！','勇者だもん☆','いけるいける！']},
 dizzy:{cls:'dizzy',dur:1.8,fx:'swirl',face:'dizzy',say:['目が回る〜〜','つつきすぎ〜！','ぐるぐる……']},
 stretch:{cls:'stretch',dur:1.6,fx:'sparkle',face:'smile',say:['ん〜っ、のび〜','よし、がんばろ！']},
 guts:{cls:'guts',dur:.9,fx:'sparkle',face:'wink',say:['強くなった！','えいっ！ やるぞー！','これなら魔王も……！']},
 sleepy:{cls:'sleepy',dur:3.2,fx:'zzz',face:'sleepy',say:['……すぅ……','むにゃ……下り坂……'],loop:1}};
const STAND_ACT={name:'',t0:0,dur:0,face:null,fx:null,taps:[]};
function standAct(name,say=true){
 const a=ACTS[name];if(!a)return;
 STAND_ACT.name=name;STAND_ACT.t0=performance.now();STAND_ACT.dur=a.dur*1000;STAND_ACT.face=a.face||null;STAND_ACT.fx=a.fx||null;
 if(say&&a.say)elisSay(pick(a.say));
 if(_standReduced)return;   // 動きを減らす設定では、動き・演出はなし（せりふだけ）
 const c=$('#standCv');c.classList.remove(...Object.values(ACTS).map(x=>x.cls));void c.offsetWidth;c.classList.add(a.cls);
 c.addEventListener('animationend',()=>{if(!ACTS[name].loop)c.classList.remove(a.cls)},{once:true});
 if(name==='hop')tailKick(70);else if(name==='spin')tailSpin(120);else if(name==='surprise'||name==='guts')tailKick(110);else if(name==='dizzy')tailSpin(160);else if(name==='sway')tailKick(35,-1);
}
function standActive(){return STAND_ACT.name&&(ACTS[STAND_ACT.name].loop||performance.now()-STAND_ACT.t0<STAND_ACT.dur+600)}
function standWake(){if(STAND_ACT.name==='sleepy'){STAND_ACT.name='';$('#standCv').classList.remove('sleepy');return true}return false}
// タップ：いろいろな反応。短い時間にたくさんつつくと目が回る
function standTap(){
 const now=performance.now();STAND_ACT.taps=STAND_ACT.taps.filter(t=>now-t<2500);STAND_ACT.taps.push(now);
 if(standWake()){standAct('surprise');return}
 if(STAND_ACT.taps.length>=5){STAND_ACT.taps=[];standAct('dizzy');return}
 const r=Math.random();
 if(r<.3){standAct('hop',false);elisSay(pick(SAY.tap))}
 else standAct(pick(['sway','nod','surprise','shy','wink']));
}
// ほうっておくと：ときどき何かして、20秒さわらないと居眠り
setInterval(()=>{
 if(state!=='shop'||!$('#shop').classList.contains('on')||$('#panel').classList.contains('on'))return;
 const idle=Date.now()-lastTouch;
 if(idle>20000){if(STAND_ACT.name!=='sleepy')standAct('sleepy');return}
 if(idle>7000&&!standActive()&&Math.random()<.45)standAct(pick(['sway','stretch','nod']),Math.random()<.6);
},3500);
// 表情：顔の差分画像（stand_expr_*）。届いていない表情は使わない
function standExpr(){if(!standActive()||!STAND_ACT.face)return null;const k=ART.stand.expr[STAND_ACT.face];return IMG[k]||null}
// 頭のまわりの演出（キャンバス座標：頭のてっぺん≒(345,58)）
function drawStandFX(g,now){
 if(!standActive()||!STAND_ACT.fx)return;const t=(now-STAND_ACT.t0)/1000,fx=STAND_ACT.fx,k=Math.min(1,t*4);
 g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=5;
 const label=(s,x,y,sz,col)=>{g.font=`800 ${sz}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)};
 if(fx==='bang'){g.globalAlpha=Math.min(1,3-t*2.5);label('！',490,120-14*k,170*k,'#ffd23f')}
 else if(fx==='note'){for(let i=0;i<3;i++){const tt=t-i*.35;if(tt<0)continue;g.globalAlpha=Math.max(0,1-tt/1.4);label('♪',440+i*48+Math.sin(tt*5)*14,190-tt*110,92,['#ff5c8a','#5cc8ff','#ffd23f'][i])}}
 else if(fx==='heart'){for(let i=0;i<4;i++){const tt=t-i*.25;if(tt<0)continue;g.globalAlpha=Math.max(0,1-tt/1.3);heart(g,450+i*36+Math.sin(tt*4+i)*18,200-tt*120,5.5,'#ff5c8a')}
  g.globalAlpha=.35;g.fillStyle='#ff6b8a';for(const x of[300,402]){g.beginPath();g.ellipse(x,228,22,10,0,0,7);g.fill()}}
 else if(fx==='sparkle'){for(let i=0;i<5;i++){const a=i/5*6.28+t*2,r=150+20*Math.sin(t*6+i);g.globalAlpha=Math.max(0,1-t/1.6);star(g,345+Math.cos(a)*r*1.4,230+Math.sin(a)*r*.8,30+10*Math.sin(t*8+i),'#ffd23f',0)}}
 else if(fx==='swirl'){g.globalAlpha=Math.min(1,(1.9-t)*2);for(let i=0;i<3;i++){const a=t*5+i*2.09;star(g,345+Math.cos(a)*120,70+Math.sin(a)*30,30,'#ffd23f',0)}}
 else if(fx==='zzz'){for(let i=0;i<3;i++){const tt=(t+i*.9)%2.7;g.globalAlpha=Math.min(1,tt*2,(2.7-tt)*1.5);label('Z',450+tt*45,200-tt*60,60+tt*22,'#8fd3ff')}}
 g.restore();
}
