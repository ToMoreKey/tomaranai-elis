// ===== チュートリアル（初回のステージ1だけ。遊びながら覚える）=====
const TUT=[
 {t:'画面のどこでもOK！\n指を置いて左右にドラッグ',sub:'エリスの上を触らなくても動かせます'},
 {t:'コインを集めよう',sub:'強化や装備の購入に使います'},
 {t:'スライムには体当たり！',sub:'勢いがあるほど強く吹き飛ばせます'},
 {t:'岩や木箱はよけよう',sub:'ぶつかると勢いが落ちて、ハートが減ります'},
 {t:'準備OK！',sub:'あとは止まるまで転がろう'}];
function stepTut(dt){
 const T=R.tut;T.t+=dt;if(R.intro>0)return;
 const n=5,lw=(road.r-road.l)/n,lane=x=>Math.max(0,Math.min(n-1,Math.floor((x-road.l)/lw))),lx=i=>road.l+(i+.5)*lw;
 const me=lane(R.ex),other=(me+2)%n,clear=()=>!R.objs.some(o=>o.tutor&&!o.dead);
 const next=()=>{T.step++;T.t=0;T.spawned=0;SE.step()};
 if(T.step===0){if(T.moved>W*.45&&T.t>.8)next()}
 else if(T.step===1){if(!T.spawned){T.spawned=1;for(let k=0;k<5;k++)R.objs.push({k:'coin',x:lx(other),y:-30-k*36*U,r:ES*.14,tutor:1})}
  else if(clear()&&T.t>1)next()}
 else if(T.step===2){if(!T.spawned){T.spawned=1;R.objs.push(Object.assign(mkObj('slime',lx(me),-40),{tutor:1,hp:4,max:4}))}
  else if(clear()&&T.t>1)next()}
 else if(T.step===3){if(!T.spawned){T.spawned=1;R.objs.push(Object.assign(mkObj('rock',lx(me),-40),{tutor:1}))}
  else if(clear()&&T.t>1)next()}
 else if(T.step===4){if(T.t>2.2){R.tut=null;sv.tut=1;save();R.next=R.dist+200;R.hp=R.hpMax}}
}
function drawTut(){
 const T=R.tut;if(!T||R.intro>0)return;const c=TUT[T.step];
 ctx.save();ctx.textAlign='center';ctx.lineJoin='round';
 const y=H*.3,lines=c.t.split('\n');
 ctx.fillStyle='#3b2b40cc';ctx.beginPath();ctx.roundRect(W*.06,y-66,W*.88,lines.length*36+80,18);ctx.fill();
 ctx.font='800 26px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='middle';ctx.fillStyle='#fff';
 lines.forEach((l,i)=>ctx.fillText(l,W/2,y-14+i*34));
 ctx.font='500 14px "M PLUS Rounded 1c",sans-serif';ctx.fillStyle='#ffd23f';ctx.fillText(c.sub,W/2,y-14+lines.length*34);
 ctx.font='800 12px "M PLUS Rounded 1c",sans-serif';ctx.fillStyle='#ffffffaa';ctx.fillText('チュートリアル '+(T.step+1)+' / '+TUT.length,W/2,y-48);
 if(T.step===0){ // ドラッグする指のアイコン
  const hx=W/2+Math.sin(T.t*3)*W*.22,hy=H*.88;
  ctx.globalAlpha=.9;ctx.fillStyle='#fff';ctx.strokeStyle=INK;ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(hx,hy,16,22,0,0,7);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.roundRect(hx-6,hy-46,12,32,6);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff88';ctx.font='800 22px sans-serif';ctx.fillText('◀　　　　▶',W/2,hy);
  const p=Math.min(1,T.moved/(W*.45));ctx.fillStyle='#0006';ctx.fillRect(W*.25,H*.94,W*.5,8);ctx.fillStyle='#ffd23f';ctx.fillRect(W*.25,H*.94,W*.5*p,8);
 }
 ctx.restore();
}
// ギリギリ回避：障害物がエリスの横を、すき間わずかで高速ですり抜けたら＋200点
function nearMiss(o){
 if(o.passed||!HAZ.has(o.k)||o.y<EY||R.tut)return;o.passed=1;
 const gap=o.k==='cow'?Math.abs(cowBox(o).x-R.ex)-cowBox(o).rx-ER:Math.abs(o.x-R.ex)-o.r-ER;
 if(gap<ES*.45&&R.v>D.top*.6){R.score+=200;R.nears++;txt(R.ex,EY-ES*.75,'ギリギリ！ +200','#8fd3ff',20);tone(1760,.06,'triangle',.08,1.3)}
}
function hurt(msg){
 if(R.inv>0)return;
 if(useShield())return;
 if(R.mode==='relax'){R.inv=.6;txt(R.ex,EY-ES*.6,'ぽよん','#fff',22);shake(3,.12);return}   // のんびり：ダメージなし
 R.hp--;R.hits++;R.inv=.9;R.combo=0;R.flash=.25;txt(R.ex,EY-ES*.6,msg,'#ffd23f',24);
 if(R.nohitD===null)R.nohitD=R.dist/40;
 shake(9,.28);hitstop(.07);
}
function step(dt){
 R.t+=dt;
 const top=D.top;
 polishStep(dt);
 if(R.intro>0){R.intro-=dt;R.v=Math.min(240,R.v+420*dt)}
 else if(R.end>0){R.end-=dt;R.v=Math.max(0,R.v-400*dt);if(R.end<=0)finish();}
 else{
  if(R.tut)R.v=Math.min(260,Math.max(200,R.v+D.acc*dt));
  else if(R.v<top)R.v=Math.min(top,R.v+D.acc*dt);else if(R.windT<=0)R.v=Math.max(top,R.v-140*dt);
  if(ST.id===5)R.v-=45*dt;
  if(R.mode==='relax')R.v=Math.max(R.v,230);  // のんびり：止まらない（終わるときは一時停止から）
  else if((R.v<70||R.hp<=0)&&!R.tut){if(offerRevive())return;R.end=1.2;txt(R.ex,EY-ES,'ストップ…','#fff',30);SE.stop()}
 }
 const mv=R.v*U*dt;R.dist+=R.v*dt;R.scroll+=mv;
 R.ex+=(R.tx-R.ex)*Math.min(1,dt*16);
 const hr=Math.floor(R.rot/Math.PI);R.rot+=mv/(ES*.42);
 if(Math.floor(R.rot/Math.PI)!==hr&&R.end<=0)tone(70+Math.min(R.v,900)*.07,.05,'triangle',.07);
 rollUpdate(R.v,D.top,R.end<=0);
 if(!R.cutFast&&!R.tut&&R.intro<=0&&R.end<=0&&R.v>=D.top*.85){R.cutFast=1;cutin('いっけぇーー！','#ff5c8a')}
 R.inv=Math.max(0,R.inv-dt);R.windT=Math.max(0,R.windT-dt);R.flash=Math.max(0,R.flash-dt);stepPU(dt);R.coinPop=Math.max(0,R.coinPop-dt);
 R.trail.unshift({x:R.ex,rot:R.rot});R.trail.length=Math.min(R.trail.length,6);
 if(R.tut){stepTut(dt)}
 else if(R.end<=0&&R.intro<=0)while(R.dist>=R.next)spawnRowWarn();
 if(R.mode==='endless'){ // エンドレス：400mごとに次の景色へ（最後は魔王城のまま、どんどん難しく）
  if(R.end<=0&&R.seg<STAGES.length-1&&R.dist/40>=(R.seg+1)*ENDLESS.seg){R.seg++;ST=STAGES[R.seg];R.d0=R.dist;R.weather=weatherFor(R.seg+Math.floor(Math.random()*3));
   txt(W/2,H*.36,'エリア '+(R.seg+1)+'　'+ST.name,'#ffd23f',24);SE.step()}}
 else if(R.mode==='relax'){ // のんびり：400mごとに景色がめぐる（難しさは上がらない）
  const sg=Math.floor(R.dist/40/ENDLESS.seg);if(sg!==R.seg){R.seg=sg;ST=STAGES[sg%STAGES.length];R.d0=R.dist;R.weather=weatherFor(sg);txt(W/2,H*.36,ST.name,'#ffd23f',24)}}
 else if(!R.tut&&!R.boss&&R.end<=0&&R.intro<=0&&R.dist/40>=ST.bossAt){
  if(R.mode==='stage'&&!sv.talk[ST.boss+'_pre']){bossTalk(ST.boss);return}
  startBoss()}
 if(R.boss)updBoss(dt);
 // 応援（かわいさ）
 const cheerRate=(S.cute>0?1+S.cute*.08:0)+(ST.id===4?1.8:0);
 if(cheerRate>0&&R.end<=0&&R.intro<=0){R.cheer-=dt*cheerRate;
  if(R.cheer<=0){R.cheer=rnd(3.5,6);const left=Math.random()<.5,heal=S.cute>=10&&R.hp<R.hpMax&&Math.random()<.35;
   R.objs.push({k:heal?'heart':'coin',x:left?6:W-6,y:rnd(.08,.3)*H,r:ES*(heal?.18:.14),vx:(left?1:-1)*rnd(220,360)*U,big:heal?0:3});
   txt(left?54:W-54,rnd(.1,.3)*H,ST.id===4?['おひねりだ！','かわいい！','がんばれー！'][Math.floor(Math.random()*3)]:'がんばれー！','#ff5c8a',18)}}
 const fx=Math.max(.2,1-R.v/(top*1.4));
 // オブジェクト
 for(const o of R.objs){
  if(o.fly){o.x+=o.fly.vx*dt;o.y+=o.fly.vy*dt;o.fly.vy+=300*dt;o.fly.s*=Math.pow(.25,dt);o.fly.a+=o.fly.va*dt;
   if(o.fly.s<.12&&!o.dead){o.dead=1;R.parts.push({x:o.x,y:o.y,vx:0,vy:0,t:0,life:.6,c:'#fff',r:14,star:1})}continue}
  o.y+=mv+(o.vy||0)*dt;
  if(o.vx2){o.x+=o.vx2*dt;if((o.dir>0&&o.x>W+150)||(o.dir<0&&o.x<-150)){o.dead=1;continue}}
  if(o.vx){o.x+=o.vx*dt;o.vx*=Math.pow(.05,dt);if(Math.abs(o.vx)<20)o.vx=0;o.x=Math.max(road.l,Math.min(road.r,o.x))}
  if(o.vx3){o.x+=o.vx3*dt;if(o.x<road.l+o.r||o.x>road.r-o.r){o.vx3*=-1;o.x=Math.max(road.l+o.r,Math.min(road.r-o.r,o.x))}}
  if(o.y>H+80){o.dead=1;continue}
  if(!o.seen&&o.y>0){o.seen=1;if(DEXK.has(o.k))dexSeen(o.k)}
  if((S.magnet||R.pu.magnet>0)&&o.k==='coin'&&R.end<=0){const mx=R.ex-o.x,my=EY-o.y,md=Math.hypot(mx,my);if(md<ES*(R.pu.magnet>0?5:2.4)&&md>1&&o.y>-ES){const sp=Math.min(md,560*U*dt);o.x+=mx/md*sp;o.y+=my/md*sp}}
  if(o.k==='rail'){if(R.end<=0&&Math.abs(o.x-R.ex)<o.r&&EY>o.y&&EY<o.y+o.len){R.v=Math.min(D.top*1.5,R.v+600*dt);R.windT=.4;
    if(!o.said){o.said=1;R.windsAll=(R.windsAll||0)+1;txt(R.ex,EY-ES*.7,'トロッコ超加速！','#ffd23f',24);SE.wind()}
    if(Math.random()<dt*30)R.parts.push({x:R.ex+rnd(-ER,ER),y:EY+ER*.5,vx:rnd(-80,80),vy:rnd(40,160),t:0,life:.35,c:'#ffd23f',r:3})}continue}
  if(o.hit||R.end>0)continue;
  const dx=o.x-R.ex,dy=o.y-EY,rr=o.r+ER;
  if(o.k==='cow'){const c=cowBox(o),ex=(c.x-R.ex)/(c.rx+ER),ey=(c.y-EY)/(c.ry+ER);if(ex*ex+ey*ey>1){nearMiss(o);continue}}
  else if(dx*dx+dy*dy>rr*rr){nearMiss(o);continue}
  if(o.k==='wind'){if(!o.used){o.used=1;R.winds++;R.windsAll=(R.windsAll||0)+1;R.v=Math.min(D.top*1.4,R.v+140);R.windT=1.3*S.wind;txt(R.ex,EY-ES*.7,'追い風！','#8fd3ff',26);SE.wind()}continue}
  if(o.k==='coin'){o.dead=1;const g=(o.big||1)*D.mult*ST.coin*(R.pu.x2>0?2:1);R.coins+=g;burst(o.x,o.y,'#ffd23f',5,140);coinFly(o.x,o.y);txt(o.x,o.y,'+'+g.toFixed(g%1?1:0),'#ffd23f',18);SE.coin()}
  else if(o.k==='pu'){o.dead=1;getPU(o.type,o.x,o.y)}
  else if(o.k==='heart'){o.dead=1;R.hp=Math.min(R.hpMax,R.hp+1);burst(o.x,o.y,'#ff5c8a',8,160);txt(o.x,o.y,'回復！','#ff5c8a',20);SE.heal()}
  else if(OBS[o.k]){
   if(R.pu.giant>0){ // 大玉：障害物もまとめて吹き飛ばす
    o.fly={vx:dx*4+rnd(-80,80),vy:-rnd(700,950)*U,s:1,a:0,va:rnd(-12,12)};o.hit=1;R.score+=50;burst(o.x,o.y,OBS[o.k][0],12,300);txt(o.x,o.y-20,'ドカン！','#fff',22);SE.smash(4);shake(3,.08);continue}
   if(o.k==='cow'||o.k==='stall')o.hit=1;else o.dead=1;
   burst(o.x,o.y,OBS[o.k][0],12,300);
   if(R.inv<=0){if(useShield()){}else if(R.mode==='relax'){R.v*=.85;hurt()}else{R.v*=o.atk?Math.max(D.keep,.9):D.keep;hurt(OBS[o.k][1]);SE.hit()}} // ボスの攻撃は勢いをあまり落とさない
  }else{ // 敵
   const dmg=R.pu.giant>0?1e9:S.atk*(1+R.v/300);
   if(dmg>=o.hp){
    o.fly={vx:dx*4+rnd(-60,60),vy:-rnd(700,950)*U,s:1,a:0,va:rnd(-12,12)};o.hit=1;
    R.kills++;R.combo++;feverCheck();dexKill(o.k);R.score+=100*R.combo;if(S.pico)SE.pico();R.maxCombo=Math.max(R.maxCombo,R.combo);
    R.v=Math.min(top*1.2,R.v+22+R.combo*6);
    const g=R.boss?0:o.gold*D.mult*ST.coin*(R.pu.x2>0?2:1)*feverMul();R.coins+=g;if(g)coinFly(o.x,o.y);   // ボス戦中の敵はコインを落とさない（ボスを倒した報酬はある）if(R.combo>=5)shake(2+Math.min(4,R.combo*.2),.08);
    txt(o.x,o.y-20,R.combo>1?R.combo+'コンボ！':'ドカーン！','#fff',R.combo>1?26:24);SE.smash(R.combo);
    burst(o.x,o.y,o.k==='hard'?'#c9d6e3':'#7fe07a',14,380);
   }else{
    o.hp-=dmg;o.hit=1;o.y-=24*U;R.v*=.45;burst(o.x,o.y,'#fff',8,200);hurt('はね返された！');SE.bounce();
   }
  }
 }
 R.objs=R.objs.filter(o=>!o.dead);
 // かわいさトレイル
 if(S.cute>=6&&Math.random()<dt*(8+S.cute)&&R.v>120)R.parts.push({x:R.ex+rnd(-ER,ER),y:EY+ER*.6,vx:rnd(-30,30),vy:0,t:0,life:1.1,c:Math.random()<.5?'#ff8fb8':'#fff',r:rnd(4,7),heart:1,world:1});
 for(const p of R.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt+(p.world?mv:0);p.vx*=.96;p.vy*=.96}
 stepHudParts();
 R.parts=R.parts.filter(p=>p.t<p.life);
 for(const t of R.texts){t.t+=dt;t.y-=40*dt}
 R.texts=R.texts.filter(t=>t.t<1);
}
