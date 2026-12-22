// ===== ボス =====
function startBoss(){
 const b=BOSSES[ST.boss];
 R.boss=Object.assign({},b,{kind:ST.boss,x:W/2,y:-W*.3,r:W*b.r,max:b.hp,ph:'enter',t:0,tx:W/2,sq:0,st:1});
 // 登場演出の間は道をきれいにする：エリスより前にあるものは全部消す（ボス戦では障害物を出さない）
 for(const o of R.objs)if(o.y<EY-ER&&!o.fly&&o.y>0)burst(o.x,o.y,'#fff',4,120);
 R.objs=R.objs.filter(o=>o.y>=EY-ER||o.fly);
 R.bossT0=R.t;dexSeen('boss_'+ST.boss);
 txt(W/2,H*.42,b.name+' 出現！','#ff5c8a',30);SE.boss();if(b.line)txt(W/2,H*.5,'「'+b.line+'」','#fff',20);
}
function updBoss(dt){
 const B=R.boss,home=Math.max(H*.2,96+B.r*1.05),lim=x=>Math.max(road.l+B.r*.6,Math.min(road.r-B.r*.6,x));
 B.t+=dt;B.sq=Math.max(0,B.sq-dt);B.flash=Math.max(0,(B.flash||0)-dt);
 if(B.ph==='dead'){B.x+=B.fly.vx*dt;B.y+=B.fly.vy*dt;B.fly.s*=Math.pow(.35,dt);B.fly.a+=B.fly.va*dt;
  if(B.fly.s<.1&&!B.gone){B.gone=1;R.parts.push({x:B.x,y:Math.max(30,B.y),vx:0,vy:0,t:0,life:.9,c:'#fff',r:26,star:1})}return}
 if(R.end>0)return;
 if(B.pend)for(const p of B.pend){p.t-=dt;if(p.t<=0){p.done=1;R.objs.push({k:B.shotK,atk:1,x:p.x,y:B.y+B.r*.8,r:ES*(B.shotK==='rock'?.26:.18),vy:260*U})}}
 if(B.pend)B.pend=B.pend.filter(p=>!p.done);
 if(B.ph==='enter'){B.y+=(home-B.y)*Math.min(1,dt*2.5);if(B.t>1.3){B.ph='idle';B.t=0}return}
 if(B.ph==='idle'){
  B.x+=(B.tx-B.x)*Math.min(1,dt*2);if(Math.abs(B.tx-B.x)<6)B.tx=lim(rnd(road.l,road.r));
  // 攻撃：落とす場所を0.7秒前に予告（赤い線と！・ピコン）してから撃つ。当たるとハートが減る
  if(B.shotK){B.st-=dt;if(B.st<=0){B.st=rnd(.8,1.2);const lw=(road.r-road.l)/5,x=Math.random()<.5?R.ex:B.x+rnd(-B.r*.4,B.r*.4),lane=Math.max(0,Math.min(4,Math.floor((x-road.l)/lw)));
   (B.pend=B.pend||[]).push({x:road.l+(lane+.5)*lw,t:.7});
   if(B.p2){const l2=lane+(lane>=2?-2:2);B.pend.push({x:road.l+(l2+.5)*lw,t:.85});B.st*=.85}   // 本気モード：2か所に落とす
   SE.warn()}}
  if(B.kind==='king'&&Math.random()<dt*(B.p2?1.1:.6))R.objs.push(Object.assign(mkObj('slime',B.x,B.y+B.r*.6),{vy:60*U}));
  if(B.t>B.idle){B.ph='warn';B.t=0;B.tx=lim(R.ex)}return}
 if(B.ph==='warn'){B.x+=(B.tx-B.x)*Math.min(1,dt*5);if(B.t>.75){B.ph='dash';B.t=0;B.hitDone=0}return}
 if(B.ph==='dash'){B.y+=1100*U*dt;
  if(!B.hitDone){const dx=B.x-R.ex,dy=B.y-EY;if(dx*dx+dy*dy<(B.r*.8+ER)**2){B.hitDone=1;bossHit(B);return}}
  if(B.y>EY)B.ph='back';return}
 if(B.ph==='back'){B.y+=(home-B.y)*Math.min(1,dt*3);if(Math.abs(B.y-home)<4){B.ph='idle';B.t=0}}
}
function bossHit(B){
 const dmg=S.atk*(1+R.v/300);B.ph='back';B.sq=.3;B.flash=.2;
 if(dmg>=B.guard&&R.v>=(B.minV||0)){
  B.hp-=dmg;R.combo++;feverCheck();
  if(!B.p2&&B.hp>0&&B.hp<B.max/2){B.p2=1;B.idle*=.7;cutin('本気モード！','#ff3b5c');txt(W/2,H*.3,B.name+'が本気になった！','#ff9b9b',22)}   // 後半：動きが速くなり、攻撃が増えるR.score+=Math.round(dmg*5);R.maxCombo=Math.max(R.maxCombo,R.combo);
  burst(B.x,B.y+B.r*.5,'#fff',16,420);txt(B.x,B.y+B.r,Math.round(dmg)+' ダメージ','#ffd23f',24);
  SE.bossHit();if(S.pico)SE.pico();shake(5,.15);hitstop(.06);
  if(B.cushion){R.v*=.8;txt(R.ex,EY-ES*.7,'ぽよーん！','#fff',24)}else R.v=Math.min(D.top*1.2,R.v+30);
  if(B.hp<=0){B.hp=0;B.ph='dead';B.fly={vx:rnd(-40,40),vy:-900*U,s:1,a:0,va:rnd(-6,6)};
   R.clear=1;R.kills++;R.score+=2000*ST.id;shake(14,.6);hitstop(.28);R.bossT=R.t-R.bossT0;dexKill('boss_'+B.kind);R.coins+=B.gold*D.mult*ST.coin;R.end=R.mode==='endless'?2.4:GOAL_T;cutin('とどめっ！','#ffb02e');SE.kill();txt(W/2,H*.42,'撃破！','#ffd23f',42)}
 }else{R.v*=.5;burst(B.x,B.y+B.r*.5,'#c9d6e3',10,260);hurt('ガキーン！');SE.bounce();txt(B.x,B.y+B.r,R.v<(B.minV||0)?'スピード不足！':'かたい！','#fff',22)}
}
const OBS={rock:['#9aa0a6','ゴツン！'],crate:['#b07a45','バキッ！'],cow:['#fff','モォ〜！'],shell:['#555','ドカン！'],
 stall:['#e85a5a','屋台に突っ込んだ！'],spear:['#d8dde3','グサッ！'],orb:['#b46cff','ビリビリ！'],fire:['#ff8a3d','アチッ！']};
const txt=(x,y,s,c='#fff',size=22)=>R.texts.push({x,y,s,c,size,t:0});
function burst(x,y,c,n=10,sp=260){for(let i=0;i<n;i++){const a=Math.random()*7;R.parts.push({x,y,vx:Math.cos(a)*sp*rnd(.3,1),vy:Math.sin(a)*sp*rnd(.3,1),t:0,life:rnd(.4,.8),c,r:rnd(3,6)})}}
