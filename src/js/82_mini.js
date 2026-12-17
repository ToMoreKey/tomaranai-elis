// ===== ミニゲーム「ふみつけ大ジャンプ」=====
// ランが終わると、坂のふもとのジャンプ台から空へ。吹き飛ばした敵たちが空を舞っていて、それを踏み台にもっと遠くへ。
// タップで急降下（ヒップドロップならぬ丸まりドロップ）。敵を上から踏むと大きく跳ねる。急降下中に踏むと「ふみつけ！」でさらに高く。
// 飛んだ距離でゴールドの倍率が決まる（200mで×1.5、400mで×2、800mで×3まで）。着地しても、エリスは止まらず転がっていく。
let MG=null;
const JUMP={g:1500,dive:1100,bounce:820,stomp:1020,launch:{S:1080,A:980,B:900,C:820},mPerPx:.1,cap:3,maxFoes:40};
// 空中の動き（本番と、敵の置き場所の計算で共通）
function jumpPhys(o,dt){o.vy+=(o.dive?JUMP.g*2.2:JUMP.g)*U*dt;if(o.dive)o.vy=Math.max(o.vy,JUMP.dive*U);o.x+=o.vx*dt;o.y+=o.vy*dt}
function jumpHit(o,f){const dx=f.x-o.x,dy=f.y-o.y,rr=f.r+ER;return o.vy>0&&dy>-f.r*.5&&dx*dx+dy*dy<rr*rr}
function jumpBounce(o){o.vy=-(o.dive?JUMP.stomp:JUMP.bounce)*U;o.vx+=12*U;o.dive=false}
const jumpMult=m=>Math.min(JUMP.cap,Math.round((1+m/400)*10)/10);
function playMini(info,done){
 const g=H*.8;                                  // 地面の高さ（画面座標）
 const vx=(300+260*Math.min(1,info.m/900))*U;    // 横の速さ：転がった距離で速くなる
 const vy=-JUMP.launch[info.rank[0]]*U;          // 踏み切り：スコアのランクで強くなる
 // 空を舞う敵：吹き飛ばした数だけ（最大40）。前へ一定の間隔で、高さはばらばら
 const kinds={1:['slime'],2:['slime'],3:['slime','hard'],4:['guard','slime'],5:['imp']}[ST.id]||['slime'];
 // 置き方：一体ずつ、エリスの動きを先に計算して置く。4体に3体は「放物線の頂点のあたりで急降下すると踏める」場所、
 // 残りは「何もしなくても踏める」場所。置くたびに同じ動き・当たり判定で踏んだあとの状態を計算し、次の敵をその先に置く。
 // 押すタイミングの幅は約0.3秒。少しずれても、踏み続ければ最後まで届く
 const foes=[],n=Math.min(JUMP.maxFoes,info.kills||0),sdt=1/120;
 let S0={x:W*.3,y:g-ER,vx,vy,dive:false};
 for(let i=0;i<n;i++){
  const P=Object.assign({},S0),dv=Math.random()<.75;let k=0,D=null,f;
  if(dv){const vt=rnd(-100,250)*U;while(P.vy<vt&&k++<3000)jumpPhys(P,sdt);P.dive=true;D=Object.assign({},P);
   const ty=Math.max(P.y+70*U,g-rnd(150,300)*U);while(P.y<ty&&P.y<g-ER-40*U&&k++<6000)jumpPhys(P,sdt);
   f={x:P.x+P.vx*.03,y:P.y+ES*.25}}
  else{const ty=g-rnd(170,320)*U;while(!(P.vy>0&&(P.y>=ty||P.y>=g-ER-40*U))&&k++<3000)jumpPhys(P,sdt);f={x:P.x,y:P.y+ES*.25}}
  Object.assign(f,{k:kinds[i%kinds.length],r:ES*.34,ph:Math.random()*6,hit:0});
  const Q=Object.assign({},D||S0);let hit=false;k=0;
  while(!(Q.vy>0&&Q.y>=g-ER)&&k++<6000){jumpPhys(Q,sdt);if(jumpHit(Q,f)){jumpBounce(Q);hit=true;break}}
  if(!hit){Object.assign(Q,P);Q.dive=false;jumpBounce(Q)}
  foes.push(f);S0=Q}
 MG={t:0,x:W*.3,y:g-ER,vx,vy,x0:W*.3,g,foes,dive:false,land:false,end:0,rot:0,info,done,combo:0,best:0,pops:[],msg:'',mult:1,cam:0,camY:0};
 state='mini';SE.step();
}
const miniM=()=>Math.max(0,Math.round((MG.x-MG.x0)*JUMP.mPerPx/U));
function stepMini(dt){ // 1/120秒ずつに分けて動かす（速い急降下で敵をすり抜けないように。置き場所の計算とも同じ刻み）
 const n=Math.ceil(dt*120);for(let i=0;i<n&&MG;i++)stepMini1(dt/n);
}
function stepMini1(dt){
 const M=MG;M.t+=dt;
 if(M.t<1.1){M.rot+=dt*8;return}                // ジャンプ台へ転がっていく間（説明を読ませる）
 if(!M.land){
  jumpPhys(M,dt);M.rot+=M.vx*dt/(ER*1.1);
  for(const f of M.foes){if(f.hit)continue;
   if(jumpHit(M,f)){        // 上から踏んだ
    f.hit=1;f.vx=rnd(-60,160)*U;f.vy=-rnd(200,380)*U;M.combo++;M.best=Math.max(M.best,M.combo);
    const st=M.dive;jumpBounce(M);
    M.pops.push({x:f.x,y:f.y-f.r,t:1,s:st?`ふみつけ！ ×${M.combo}`:`ジャンプ！ ×${M.combo}`,c:st?'#ff5c8a':'#ffd23f'});
    burst(f.x,f.y,'#fff',8,180);tone(st?880:660,.1,'square',.1,1.5);vib(st?25:12)}}
  if(M.y>=M.g-ER){M.y=M.g-ER;M.land=true;M.vy=-260*U;M.landM=miniM();M.mult=jumpMult(M.landM);
   M.msg=`${M.landM} m　×${M.mult}`;(M.mult>=2?SE.clear:SE.step)();if(M.mult>=3)vib([40,40,80]);M.end=2.8}
 }else{ // 着地してもエリスは止まらない：小さく跳ねながら転がっていく
  M.vy+=JUMP.g*U*dt;M.y+=M.vy*dt;if(M.y>=M.g-ER){M.y=M.g-ER;M.vy=-Math.abs(M.vy)*.45}
  M.x+=M.vx*dt;M.rot+=M.vx*dt/(ER*1.1);M.end-=dt;
  if(M.end<=0){const f=M.done,mu=M.mult;MG=null;f(mu)}}
 for(const f of M.foes)if(f.hit){f.vy+=JUMP.g*U*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.ph+=dt*12}
 for(const p of M.pops){p.t-=dt*.8;p.y-=40*U*dt}M.pops=M.pops.filter(p=>p.t>0);
 // カメラ：エリスを画面の左30%に。上に行きすぎたら上も追う。着地後はエリスが画面の外へ転がっていくように止める
 if(!M.land||M.end>.9)M.cam=M.x-W*.3;   // 着地後もしばらく一緒に転がり、最後はエリスだけ画面の外へ転がっていく
 M.camY=Math.min(0,M.y-H*.28);
}
function diveMini(){const M=MG;if(!M||M.t<1.1||M.land||M.dive)return;M.dive=true;tone(420,.08,'triangle',.08,.6)}
cv.addEventListener('pointerdown',()=>{if(state==='mini')diveMini()});
addEventListener('keydown',e=>{if(state==='mini'&&(e.key===' '||e.key==='Enter'))diveMini()});
function drawMini(){
 const M=MG,bg=ST.bg,cx=W/2;
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8fd3ff');sky.addColorStop(1,bg[0]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 const out=(s,x,y,al='center',c='#fff')=>{ctx.textAlign=al;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
 ctx.save();ctx.translate(0,-M.camY);
 // 遠くの丘（ゆっくり流れる）
 ctx.fillStyle='#ffffff55';for(let i=-1;i<6;i++){const x=((i*170-M.cam*.25)%(170*6)+170*6)%(170*6)-170;ctx.beginPath();ctx.ellipse(x,M.g,120,70,0,Math.PI,0);ctx.fill()}
 ctx.translate(-M.cam,0);
 // 地面・距離の旗（倍率の目安）
 ctx.fillStyle=bg[2];ctx.fillRect(M.cam-10,M.g,W+20,H);ctx.fillStyle=bg[1];ctx.fillRect(M.cam-10,M.g,W+20,8);
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';
 for(const mm of[100,200,300,400,500,600,800]){const x=M.x0+mm*U/JUMP.mPerPx;if(x<M.cam-40||x>M.cam+W+40)continue;
  ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,M.g);ctx.lineTo(x,M.g-46*U);ctx.stroke();
  const mu=jumpMult(mm),c=mu>=3?'#ff5c8a':mu>=2?'#ffb02e':'#ffe27a';ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,M.g-46*U);ctx.lineTo(x+26*U,M.g-38*U);ctx.lineTo(x,M.g-30*U);ctx.closePath();ctx.fill();ctx.stroke();
  out(mm+'m',x,M.g+18,'center','#fff');out('×'+mu,x,M.g+36,'center',c)}
 // ジャンプ台
 ctx.fillStyle='#9b6a3c';ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(M.x0-140*U,M.g);ctx.lineTo(M.x0+10*U,M.g);ctx.lineTo(M.x0+10*U,M.g-30*U);ctx.closePath();ctx.fill();ctx.stroke();
 // 空を舞う敵
 for(const f of M.foes){if(f.x<M.cam-60||f.x>M.cam+W+60)continue;ctx.save();
  if(f.hit){ctx.translate(f.x,f.y);ctx.rotate(f.ph);ctx.translate(-f.x,-f.y)}else ctx.translate(0,Math.sin(M.t*3+f.ph)*4*U);
  try{drawObj({k:f.k,x:f.x,y:f.y,r:f.r,hp:1,max:1,dir:1})}catch(e){}ctx.restore()}
 // エリス（ジャンプ台へ向かう間は台の手前から）
 const F=fit(),ps=ER/F.fr,img=cache[M.dive?2:Math.min(2,M.combo>2?2:1)]||cache[0];
 let ex=M.x,ey=M.y;if(M.t<1.1){const k=M.t/1.1;ex=M.x0-140*U*(1-k);ey=M.g-ER-30*U*k}
 if(img){ctx.save();ctx.translate(ex,ey);ctx.rotate(M.rot);ctx.drawImage(img,-F.fx*ps,-F.fy*ps,ps,ps);ctx.restore()}
 if(M.dive&&!M.land){ctx.strokeStyle='#ffffffaa';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(ex+i*ER*.5,ey-ER*1.2);ctx.lineTo(ex+i*ER*.5,ey-ER*2.1);ctx.stroke()}}
 ctx.font='800 20px "M PLUS Rounded 1c",sans-serif';for(const p of M.pops){ctx.globalAlpha=Math.min(1,p.t*2);out(p.s,p.x,p.y,'center',p.c)}ctx.globalAlpha=1;
 ctx.restore();
 // 画面に固定の文字
 ctx.font='800 24px "M PLUS Rounded 1c",sans-serif';out('ふみつけ大ジャンプ！',cx,H*.05,'center','#ffd23f');
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';
 out(`踏み台の敵 ${M.foes.length}体・ランク${M.info.rank[0]}でジャンプ力アップ`,cx,H*.09,'center','#fff');
 ctx.font='800 28px "M PLUS Rounded 1c",sans-serif';out((M.land?M.landM:miniM())+' m',W-16,H*.15,'right','#fff');
 ctx.font='800 16px "M PLUS Rounded 1c",sans-serif';out('×'+jumpMult(M.land?M.landM:miniM()),W-16,H*.15+28,'right','#ffd23f');
 if(!M.land){ctx.globalAlpha=.6+.4*Math.sin(M.t*8);ctx.font='800 19px "M PLUS Rounded 1c",sans-serif';
  out(M.foes.length?'タップで急降下！ 敵を踏んでもっと遠くへ':'タップで急降下（敵がいないので一発勝負）',cx,H*.95,'center','#fff');ctx.globalAlpha=1}
 if(M.msg){ctx.font='800 34px "M PLUS Rounded 1c",sans-serif';out(M.msg,cx,H*.36,'center',M.mult>=3?'#ff5c8a':M.mult>=2?'#ffd23f':'#fff');
  ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';out(`${M.info.g} G → ${Math.round(M.info.g*M.mult)} G`,cx,H*.36+38,'center','#ffd23f');
  if(M.end<1.9){ctx.font='800 20px "M PLUS Rounded 1c",sans-serif';out('……それでも、エリスは止まらない！',cx,H*.36+76,'center','#fff')}}
}
