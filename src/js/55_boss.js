// ===== ボス =====
// 段階：HPを段階の数で等分し、区切りを下回るたびに「第n段階」へ。段階ごとに使う攻撃が増え、動きも速くなる。
// 攻撃（どれも落ちてくる場所を先に赤い帯と！で予告する）：
//  one=1か所  two=2か所  volley=1レーンだけ空けて全部  rain=3か所を順番に  minion=手下を落とす
//  wall=左右に動く火の玉  double=次の突進が2回続く
const BOSS_PH={
 king:{n:3,shot:'goo',minion:'slime',names:['','ぷるぷる怒った！','キング本気モード！'],
  pats:[['minion','minion','one'],['one','minion','two'],['volley','minion','rain','two']]},
 tank:{n:3,shot:'shell',names:['','砲台を追加！','全砲門、ひらけ！'],
  pats:[['one'],['one','two'],['two','volley','rain']]},
 golem:{n:3,shot:'rock',names:['','ゴゴゴゴ……！','岩なだれ！'],
  pats:[['one'],['two','one'],['volley','two','double']]},
 knight:{n:3,shot:'spear',names:['','騎士団、構え！','突撃ーっ！'],
  pats:[['one','two'],['rain','two'],['rain','volley','double']]},
 maou:{n:5,shot:'orb',minion:'imp',names:['','魔力が高まる……','炎よ、焼き払え！','闇の雨よ！','最終形態！！'],
  pats:[['one'],['two','one'],['wall','two'],['rain','volley','wall'],['volley','rain','wall','double','minion']]}};
function startBoss(){
 const b=BOSSES[ST.boss],ph=BOSS_PH[ST.boss];
 R.boss=Object.assign({},b,{kind:ST.boss,x:W/2,y:-W*.3,r:W*b.r,max:b.hp,ph:'enter',t:0,tx:W/2,sq:0,st:1.2,stage:0,stages:ph.n,shotK:ph.shot,pi:0,idle0:b.idle});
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
 if(B.pend)for(const p of B.pend){p.t-=dt;if(p.t<=0){p.done=1;const k=p.k||B.shotK;R.objs.push({k,atk:1,x:p.x,y:B.y+B.r*.8,r:ES*(k==='rock'?.26:.18),vy:(260+40*B.stage)*U})}}
 if(B.pend)B.pend=B.pend.filter(p=>!p.done);
 if(B.ph==='enter'){B.y+=(home-B.y)*Math.min(1,dt*2.5);if(B.t>1.3){B.ph='idle';B.t=0}return}
 if(B.ph==='rage'){B.y+=(home-B.y)*Math.min(1,dt*3);B.sq=.15*Math.abs(Math.sin(B.t*18));if(B.t>1.1){B.ph='idle';B.t=0;B.st=.6}return}   // 段階が上がった直後のため
 if(B.ph==='idle'){
  B.x+=(B.tx-B.x)*Math.min(1,dt*2);if(Math.abs(B.tx-B.x)<6)B.tx=lim(rnd(road.l,road.r));
  // 攻撃：段階ごとの攻撃を順番に使う。落とす場所は先に予告（赤い帯と！・ピコン）してから撃つ。当たるとハートが減る
  B.st-=dt;if(B.st<=0)bossAttack(B);
  if(B.t>B.idle){B.ph='warn';B.t=0;B.tx=lim(R.ex)}return}
 if(B.ph==='warn'){B.x+=(B.tx-B.x)*Math.min(1,dt*5);if(B.t>.75){B.ph='dash';B.t=0;B.hitDone=0}return}
 if(B.ph==='dash'){B.y+=(1100+90*B.stage)*U*dt;
  if(!B.hitDone){const dx=B.x-R.ex,dy=B.y-EY;if(dx*dx+dy*dy<(B.r*.8+ER)**2){B.hitDone=1;bossHit(B);return}}
  if(B.y>EY){if(B.dashes>0){B.dashes--;B.ph='warn2';B.t=0;B.y=home;B.tx=lim(R.ex)}else B.ph='back'}return}
 if(B.ph==='warn2'){B.x+=(B.tx-B.x)*Math.min(1,dt*6);if(B.t>.55){B.ph='dash';B.t=0;B.hitDone=0}return}   // 2回目の突進
 if(B.ph==='back'){B.y+=(home-B.y)*Math.min(1,dt*3);if(Math.abs(B.y-home)<4){B.ph='idle';B.t=0}}
}
function bossAttack(B){
 const cfg=BOSS_PH[B.kind],list=cfg.pats[B.stage],pat=list[B.pi++%list.length],n=5,lw=(road.r-road.l)/n;
 const laneOf=x=>Math.max(0,Math.min(n-1,Math.floor((x-road.l)/lw))),lx=i=>road.l+(i+.5)*lw,me=laneOf(R.ex);
 const warn=(i,t=.7,k)=>{(B.pend=B.pend||[]).push({x:lx(i),t,k})};
 const fast=1-.08*B.stage;   // 段階が上がるほど攻撃の間隔が短くなる
 if(pat==='one'){warn(Math.random()<.6?me:laneOf(B.x));B.st=rnd(.9,1.2)*fast}
 else if(pat==='two'){const a=me,b=(a+2+Math.floor(Math.random()*2))%n;warn(a);warn(b,.8);B.st=rnd(1.1,1.4)*fast}
 else if(pat==='volley'){const gap=Math.max(0,Math.min(n-1,me+(Math.random()<.5?-1:1)));for(let i=0;i<n;i++)if(i!==gap)warn(i,.95);
  txt(W/2,H*.3,'よけろ！','#ff9b9b',22);B.st=rnd(1.8,2.2)*fast}   // 1レーンだけ空いている
 else if(pat==='rain'){const l=[me,(me+1)%n,(me+n-1)%n].sort(()=>Math.random()-.5);l.forEach((i,j)=>warn(i,.7+j*.35));B.st=rnd(1.6,1.9)*fast}
 else if(pat==='minion'){const k=cfg.minion||'slime';for(let j=0;j<(B.stage>=2?2:1);j++)R.objs.push(Object.assign(mkObj(k,lim2(B.x+rnd(-B.r,B.r)),B.y+B.r*.6),{vy:60*U}));B.st=rnd(.8,1.1)*fast}
 else if(pat==='wall'){for(let j=0;j<2;j++)R.objs.push({k:'fire',atk:1,x:lx(j?n-1:0),y:B.y+B.r*.6+j*40*U,r:ES*.22,vy:150*U,vx3:(j?-1:1)*rnd(90,130)*W/390});
  txt(W/2,H*.3,'火の玉！','#ffb26b',22);B.st=rnd(1.4,1.7)*fast}
 else if(pat==='double'){B.dashes=1;txt(B.x,B.y+B.r*1.2,'連続突進！','#ff9b9b',20);B.st=rnd(.9,1.2)*fast}
 SE.warn();
}
const lim2=x=>Math.max(road.l+ES*.3,Math.min(road.r-ES*.3,x));
function bossStageUp(B){
 const cfg=BOSS_PH[B.kind],seg=B.max/B.stages;let up=false;
 while(B.stage<B.stages-1&&B.hp<=B.max-seg*(B.stage+1)){B.stage++;up=true}
 if(!up)return;
 B.idle=B.idle0*Math.pow(.84,B.stage);B.pi=0;B.pend=[];B.dashes=0;B.ph='rage';B.t=0;B.flash=.35;
 cutin('第'+(B.stage+1)+'段階！','#ff3b5c');txt(W/2,H*.3,'「'+cfg.names[B.stage]+'」','#ffd23f',22);shake(10,.4);SE.boss();
 for(const o of R.objs)if(o.atk&&!o.hit)o.dead=1;   // 段階が変わるときは、飛んでいる攻撃を消す
}
function bossHit(B){
 const dmg=S.atk*(1+R.v/300);B.ph='back';B.sq=.3;B.flash=.2;
 if(dmg>=B.guard&&R.v>=(B.minV||0)){
  B.hp-=dmg;R.combo++;feverCheck();R.score+=Math.round(dmg*5);R.maxCombo=Math.max(R.maxCombo,R.combo);
  burst(B.x,B.y+B.r*.5,'#fff',16,420);txt(B.x,B.y+B.r,Math.round(dmg)+' ダメージ','#ffd23f',24);
  SE.bossHit();if(S.pico)SE.pico();shake(5,.15);hitstop(.06);
  if(B.cushion){R.v*=.8;txt(R.ex,EY-ES*.7,'ぽよーん！','#fff',24)}else R.v=Math.min(D.top*1.2,R.v+30);
  if(B.hp>0)bossStageUp(B);
  if(B.hp<=0){B.hp=0;B.ph='dead';B.fly={vx:rnd(-40,40),vy:-900*U,s:1,a:0,va:rnd(-6,6)};
   R.clear=1;R.kills++;R.score+=2000*ST.id;shake(14,.6);hitstop(.28);R.bossT=R.t-R.bossT0;dexKill('boss_'+B.kind);R.coins+=B.gold*D.mult*ST.coin;R.end=R.mode==='endless'?2.4:GOAL_T;cutin('とどめっ！','#ffb02e');SE.kill();txt(W/2,H*.42,'撃破！','#ffd23f',42)}
 }else{R.v*=.5;burst(B.x,B.y+B.r*.5,'#c9d6e3',10,260);hurt('ガキーン！');SE.bounce();txt(B.x,B.y+B.r,R.v<(B.minV||0)?'スピード不足！':'かたい！','#fff',22)}
}
const OBS={goo:['#7fe07a','ベチャッ！'],rock:['#9aa0a6','ゴツン！'],crate:['#b07a45','バキッ！'],cow:['#fff','モォ〜！'],shell:['#555','ドカン！'],
 stall:['#e85a5a','屋台に突っ込んだ！'],spear:['#d8dde3','グサッ！'],orb:['#b46cff','ビリビリ！'],fire:['#ff8a3d','アチッ！']};
const txt=(x,y,s,c='#fff',size=22)=>R.texts.push({x,y,s,c,size,t:0});
function burst(x,y,c,n=10,sp=260){for(let i=0;i<n;i++){const a=Math.random()*7;R.parts.push({x,y,vx:Math.cos(a)*sp*rnd(.3,1),vy:Math.sin(a)*sp*rnd(.3,1),t:0,life:rnd(.4,.8),c,r:rnd(3,6)})}}
