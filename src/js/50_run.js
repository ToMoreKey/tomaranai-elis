// ===== ラン =====
let state='shop',R=null,S=null,D=null,ST=STAGES[(sv.stage||1)-1]||STAGES[0];
const rnd=(a,b)=>a+Math.random()*(b-a);
function newRun(){
 const mode=sv.cleared>=1?sv.mode:'stage',dd=mode==='daily'?dailyToday():null;
 ST=mode==='endless'||mode==='relax'?STAGES[0]:dd?STAGES[dd.stage-1]:(STAGES[sv.stage-1]||STAGES[0]);S=stats();D=derive(S);compose();
 const cx=W/2;
 const tut=mode==='stage'&&!sv.tut&&ST.id===1;
 R={pu:{},shield:0,puGot:0,puAt:6000,revived:0,nohitD:null,coinPop:0,weather:'',score:0,nears:0,healAt:4000,mode,daily:dd,mod:dd?dd.mod.id:'',d0:0,seg:0,hits:0,winds:0,bossT:0,coinP:.28,foeHp:1,tut:tut?{step:0,t:0,moved:0,spawned:0}:null,v:0,dist:0,hp:S.hp,hpMax:S.hp,coins:0,kills:0,combo:0,inv:0,ex:cx,tx:cx,rot:0,objs:[],parts:[],texts:[],next:340,cheer:rnd(2,4),t:0,intro:1.1,trail:[],flash:0,end:0,scroll:0,maxCombo:0,boss:null,windT:0,clear:0};
 // デイリーの「しばり」とエンドレスの補正
 if(dd){D.mult*=dd.mod.coin;if(R.mod==='glass')R.hp=R.hpMax=1;if(R.mod==='turbo'){D.top*=1.3;D.acc*=1.6}if(R.mod==='rain')R.coinP=.55;if(R.mod==='tough')R.foeHp=1.5}
 if(mode==='endless')D.mult*=ENDLESS.coin;
 if(mode==='relax')D.mult*=.3;   // のんびり：ダメージなし・ずっと転がれる。ゴールドは0.3倍
 D.mult*=misMult();               // ミッションランクのゴールド倍率
 state='run';$('#shop').classList.remove('on');$('#result').classList.remove('on');$('#panel').classList.remove('on');
 audioInit();rollStart();SE.trip();
}
// 障害物の予告：列を画面の上に WARN 秒ぶん離して置き、画面に入るまで、来る場所に「！」を点滅させて
// ピコン×3で知らせる。速いほど離れた所に置くので、予告の時間はスピードによらず一定
const WARN=.8,HAZ=new Set(['rock','crate','stall','fire','cow']);
function spawnRowWarn(){
 const n=R.objs.length;spawnRow();if(R.boss)return;
 const lift=R.v*U*WARN;let haz=false;
 // 道中の回復：ハートが減っていれば、150〜225mごとに空いているレーンにハートを置く
 if(R.hp<R.hpMax&&R.dist>=R.healAt){const nl=5,lw=(road.r-road.l)/nl,used=R.objs.slice(n).map(o=>Math.floor((o.x-road.l)/lw));
  const free=[...Array(nl).keys()].filter(i=>!used.includes(i));
  if(free.length){const i=free[Math.floor(Math.random()*free.length)];R.objs.push({k:'heart',x:road.l+(i+.5)*lw,y:-40,r:ES*.2});R.healAt=R.dist+rnd(6000,9000)}}
 // パワーアップ：225〜350mごと（最初は150m）に、空いているレーンに置く
 if(R.dist>=R.puAt){const nl=5,lw=(road.r-road.l)/nl,used=R.objs.slice(n).map(o=>Math.floor((o.x-road.l)/lw)),free=[...Array(nl).keys()].filter(i=>!used.includes(i));
  if(free.length){const i=free[Math.floor(Math.random()*free.length)];R.objs.push({k:'pu',type:puPick(),x:road.l+(i+.5)*lw,y:-40,r:ES*.24});R.puAt=R.dist+rnd(9000,14000)}}
 for(let i=n;i<R.objs.length;i++){const o=R.objs[i];o.y-=lift;if(HAZ.has(o.k)){o.warn=lift;haz=true}}
 if(haz&&R.t-(R.beepT||-9)>.5){R.beepT=R.t;SE.warn()}
}
// ウシは横長なので、当たり判定も見た目（胴体＋頭）に合わせた横長の楕円にする
const cowBox=o=>({x:o.x+o.dir*o.r*.22,y:o.y,rx:o.r*1.4,ry:o.r*.7});
function spawnRow(){
 if(R.boss){spawnBossRow();return}
 // m：敵の硬さ用（ステージ補正込み）／ml：密度用（そのステージ内の進み具合だけ）
 const n=5,lw=(road.r-road.l)/n,ml=(R.dist-R.d0)/40,m=ml+(ST.id-1)*250;
 const gap=t=>Math.max(150,R.v*t); // 次の列までの距離＝今の速さ×秒数（速いほど間隔も広がる）
 const lanes=[...Array(n).keys()].sort(()=>Math.random()-.5);
 const lx=i=>road.l+(i+.5)*lw;
 if(eventRow(n,lx,gap))return;   // 道中の山場（83_polish.js）
 if(ST.id===3){const r3=Math.random();
  if(r3<.18){R.objs.push({k:'rail',x:lx(lanes[0]),y:-H*.7,len:H*.65,r:lw*.36});R.next+=gap(.75);return}
  if(r3<.38){const hole=lanes[0],g2=Math.random()<.5?lanes[1]:-1;
   for(let i=0;i<n;i++)if(i!==hole&&i!==g2)R.objs.push(mkObj('rock',lx(i),-40));
   if(Math.random()<.5)R.objs.push({k:'rail',x:lx(hole),y:-H*.75,len:H*.6,r:lw*.36});
   R.next+=gap(1.05);return}}
 if(ST.id===2){const r2=Math.random();
  if(r2<.14){R.objs.push({k:'wind',x:lx(lanes[0]),y:-50,r:lw*.5});R.next+=gap(.35);return}
  if(r2<.24){const dir=Math.random()<.5?1:-1,cnt=2+(Math.random()<.3?1:0),sp=rnd(80,115)*W/390;
   for(let j=0;j<cnt;j++)R.objs.push({k:'cow',x:(dir>0?-40:W+40)-dir*j*ES*.95,y:-50,r:ES*.32,vx2:dir*sp,dir});
   R.next+=gap(1.1);return}}
 if(Math.random()<R.coinP){const i=lanes[0];for(let k=0;k<5;k++)R.objs.push({k:'coin',x:lx(i),y:-30-k*36*U,r:ES*.14});
  if(Math.random()<.5)R.objs.push(mkObj(Math.random()<.5?'rock':'slime',lx(lanes[1]),-60));
 }else{
  const cap=ST.id<=2?2:3,cnt=Math.min(cap,1+(Math.random()<Math.min(.5,.12+ml/900)?1:0)+(ST.id>=3&&Math.random()<Math.min(.2,ml/2500)?1:0));
  for(let j=0;j<cnt;j++){const r=Math.random(),hardP=ST.id===1&&R.mode!=='endless'?0:.06+Math.min(.16,ml/3000)+(ST.id-1)*.02;   // ステージ1はかたい敵を出さない
   const k=r<.42?obsKind():(r<1-hardP?foeKind():'hard');
   R.objs.push(mkObj(k,lx(lanes[j]),-40-rnd(0,40)*U))}
 }
 R.next+=gap(rnd(.6,.85)*Math.max(.82,1-ml/3500));
}
function mkObj(k,x,y){
 const m=(R.dist-R.d0)/40+(ST.id-1)*250,o={k,x,y,r:ES*.3};
 if(k==='slime'){o.hp=o.max=ST.id===1&&R.mode!=='endless'?4:7+m*.03;o.gold=2}   // ステージ1のスライムは強化なしの木の枝でも必ず倒せる固さ
 if(k==='imp'){o.hp=o.max=9+m*.035;o.gold=3}
 if(k==='guard'){o.hp=o.max=(12+m*.045)*(1-D.charm);o.gold=5;o.vx3=(Math.random()<.5?-1:1)*rnd(40,80)*W/390}
 if(k==='fire'){o.vx3=(Math.random()<.5?-1:1)*rnd(60,110)*W/390;o.r=ES*.24}
 if(k==='stall'){o.r=ES*.42}
 if(k==='hard'){o.hp=o.max=(18+m*.06)*(1-D.charm);o.gold=6;o.r=ES*.34}
 if(o.hp){o.hp*=R.foeHp;o.max=o.hp}
 return o;
}
function obsKind(){const t={1:['rock','crate'],2:['rock','crate'],3:['rock','rock'],4:['stall','crate'],5:['fire','rock']}[ST.id];return t[Math.random()<.5?0:1]}
function foeKind(){return ST.id===4?(Math.random()<.5?'guard':'slime'):ST.id===5?'imp':'slime'}
function spawnBossRow(){
 if(R.boss.ph==='enter'){R.next+=120;return} // 登場演出の間は何も流さない
 const n=5,lw=(road.r-road.l)/n,lx=i=>road.l+(i+.5)*lw,i=Math.floor(Math.random()*n);
 if(R.hp<R.hpMax&&R.dist>=R.healAt){R.objs.push({k:'heart',x:lx(i),y:-40,r:ES*.2});R.healAt=R.dist+rnd(6000,9000)}
 else if(Math.random()<.5)R.objs.push(mkObj(foeKind(),lx(i),-40));   // ボス戦ではコインを流さない
 if(ST.id===2&&Math.random()<.35)R.objs.push({k:'wind',x:lx((i+2)%n),y:-50,r:lw*.5});
 R.next+=230;
}
