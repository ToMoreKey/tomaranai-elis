// ===== ミニゲーム「つみあげ大ジャンプ」=====
// ランが終わると、吹き飛ばした敵たちが空から降ってきて、階段の形に積み重なってジャンプ台になる（1段目は1体、2段目は2体…）。
// エリスはその階段を一段ずつ駆け上がる。段に乗る瞬間にタップすると、その段の敵の数だけ勢いがたまる（ナイス／グッド／ミス）。
// てっぺんから「ビューン！」と飛んでいき、飛んだ距離でゴールドの倍率が決まる。着地しても、エリスは止まらず転がっていく。
let MG=null;
const JUMP={
 perfect:.065,good:.14,                       // タップの判定の幅（秒、踏む瞬間からのずれ）
 gain:{perfect:22,good:12,miss:4},            // 1体ごとにたまる距離（m）
 rank:{S:1.35,A:1.2,B:1.1,C:1},               // スコアのランクで飛距離が伸びる
 base:30,speed:60,                            // 何もしなくても飛ぶ距離＋転がった距離で増える分（900mで最大）
 maxFoes:40,pxPerM:10,cap:3};
const jumpMult=m=>Math.min(JUMP.cap,Math.round((1+m/400)*10)/10);
function playMini(info,done){
 const g=H*.82,s=ES*.62,tx=W*.3,n=Math.min(JUMP.maxFoes,info.kills||0);
 const kinds={1:['slime'],2:['slime'],3:['slime','hard'],4:['guard','slime'],5:['imp']}[ST.id]||['slime'];
 // 階段の段（列）の高さ：1,2,3…。次の段に足りない余りは、上の段から1体ずつ足す（階段の形のまま）
 const cols=[];let left=n;for(let k=1;left>=k;k++){cols.push(k);left-=k}
 for(let c=cols.length-1;left>0&&c>=0;c--,left--)cols[c]++;if(left>0)cols.push(left);
 // 積み上がる敵（段ごとに下から順に）。降ってくる時刻は、数によらず約1.3秒で積み終わる
 const foes=[];let idx=0;cols.forEach((h,c)=>{for(let j=0;j<h;j++){foes.push({k:kinds[idx%kinds.length],c,x:tx+c*s+rnd(-3,3)*U,y:g-s*(j+.5),r:s*.55,drop:.25+1.05*idx/Math.max(1,n),sq:0});idx++}});
 // 駆け上がるリズム：最初はゆっくり、段ごとに少しずつ速く
 const T0=2.3,hops=[],judged=[];let t=T0;for(let c=0;c<cols.length;c++){t+=Math.max(.28,.5-c*.03);hops.push(t);judged.push(null)}
 const top=cols.length?hops[cols.length-1]:T0;
 MG={ph:'stack',t:0,g,s,tx,cols,foes,hops,judged,top,info,done,pow:JUMP.base+JUMP.speed*Math.min(1,info.m/900),cnt:{perfect:0,good:0,miss:0},
  pops:[],ex:-ER*2,ey:g-ER,rot:0,camX:0,camY:0,fly:null,end:0,mult:1,msg:'',flash:0};
 state='mini';SE.step();
}
const miniFlyM=()=>Math.round(MG.pow*JUMP.rank[MG.info.rank[0]]);
const colX=c=>MG.tx+c*MG.s,colTop=c=>MG.g-MG.s*MG.cols[c];
function judgeHop(i,kind){
 const M=MG;if(M.judged[i])return;M.judged[i]=kind;const h=M.cols[i];M.cnt[kind]++;M.pow+=JUMP.gain[kind]*h;
 for(const f of M.foes)if(f.c===i){f.sq=1;f.j=kind}
 const c={perfect:'#ff5c8a',good:'#ffd23f',miss:'#b8b8c8'}[kind],s={perfect:'ナイス！',good:'グッド',miss:'ミス'}[kind];
 M.pops.push({x:colX(i),y:colTop(i)-M.s*1.3,t:1,s:s+(h>1?` ×${h}`:''),c});
 const up=Math.pow(2,Math.min(24,i)/12);  // 上に行くほど音が高くなる
 if(kind!=='miss'){tone(440*up,.07,'square',.08);if(kind==='perfect'){tone(880*up,.06,'triangle',.06,0,.04);vib(12)}}
 else tone(220,.06,'triangle',.05);
}
function tapMini(){
 const M=MG;if(!M||M.ph!=='climb')return;
 // まだ判定していない、いちばん近い「段に乗る瞬間」に対して判定する。早すぎるタップは無視（連打しても得しない）
 let best=-1,bd=9;for(let i=0;i<M.hops.length;i++){if(M.judged[i])continue;const d=Math.abs(M.t-M.hops[i]);if(d<bd){bd=d;best=i}if(M.hops[i]>M.t+JUMP.good)break}
 if(best<0||bd>JUMP.good)return;
 judgeHop(best,bd<=JUMP.perfect?'perfect':'good');
}
function stepMini(dt){
 const M=MG;M.t+=dt;M.flash=Math.max(0,M.flash-dt);
 for(const f of M.foes)f.sq=Math.max(0,f.sq-dt*5);
 for(const p of M.pops){p.t-=dt*.9;p.y-=50*U*dt}M.pops=M.pops.filter(p=>p.t>0);
 if(M.ph==='stack'){                 // 敵が降ってきて積み上がる。エリスは山のふもとへ転がってくる
  const k=Math.min(1,M.t/2.2);M.ex=-ER*2+(M.tx-M.s*1.4+ER*2)*k;M.ey=M.g-ER;M.rot+=dt*10;
  if(M.t>=2.3)M.ph=M.cols.length?'climb':'launch';
 }
 if(M.ph==='climb'){                 // 一体ずつ踏んで駆け上がる
  for(let i=0;i<M.hops.length;i++)if(!M.judged[i]&&M.t>M.hops[i]+JUMP.good)judgeHop(i,'miss');
  let i=M.hops.findIndex(h=>h>M.t);if(i<0)i=M.hops.length;
  const yOf=j=>j<0?M.g-ER:colTop(j)-ER*.55,xOf=j=>j<0?M.tx-M.s*1.4:colX(j);
  if(i<M.hops.length){const t0=i?M.hops[i-1]:2.3,k=(M.t-t0)/(M.hops[i]-t0);
   M.ex=xOf(i-1)+(xOf(i)-xOf(i-1))*k;M.ey=yOf(i-1)+(yOf(i)-yOf(i-1))*k-Math.sin(k*Math.PI)*M.s*.9;M.rot+=dt*14}
  else{M.ex=xOf(i-1);M.ey=yOf(i-1)}
  if(M.t>=M.top+JUMP.good+.05)M.ph='launch';
 }
 if(M.ph==='launch'){                // てっぺんから「ビューン！」
  const m=miniFlyM(),dx=m*JUMP.pxPerM*U,T=1.4+Math.min(2.2,m/350);
  M.fly={x0:M.ex,y0:M.ey,dx,T,t:0,h:Math.min(H*3,dx*.35+H*.25),m};M.ph='fly';M.flash=.35;
  tone(330,.5,'sawtooth',.08,3);vib([30,30,60]);M.pops.push({x:M.ex+80*U,y:M.ey-40*U,t:1.4,s:'ビューン！',c:'#fff',big:1});
 }
 if(M.ph==='fly'){
  const F=M.fly;F.t+=dt;const k=Math.min(1,F.t/F.T);
  M.ex=F.x0+F.dx*k;M.ey=F.y0+(M.g-ER-F.y0)*k-4*F.h*k*(1-k);M.rot+=dt*16;
  if(k>=1){M.ph='roll';M.ey=M.g-ER;M.mult=jumpMult(F.m);M.msg=`${F.m} m　×${M.mult}`;M.vx=Math.max(220*U,F.dx/F.T*.35);M.vy=-300*U;
   (M.mult>=2?SE.clear:SE.step)();if(M.mult>=3)vib([40,40,80]);M.end=2.8}
 }
 if(M.ph==='roll'){                  // 着地しても止まらない：小さく跳ねながら転がっていく
  M.vy+=1500*U*dt;M.ey+=M.vy*dt;if(M.ey>=M.g-ER){M.ey=M.g-ER;M.vy=-Math.abs(M.vy)*.45}
  M.ex+=M.vx*dt;M.rot+=M.vx*dt/(ER*1.1);M.end-=dt;
  if(M.end<=0){const f=M.done,mu=M.mult,jm=M.fly?M.fly.m:0,nc=M.cnt.perfect;MG=null;f(mu,{jump:jm,nice:nc});return}
 }
 // カメラ：登る間は上へ、飛ぶ間はエリスを左寄りに。着地後は最後だけ止めて、エリスが画面の外へ転がっていく
 if(M.ph==='stack'||M.ph==='climb'){M.camX=Math.max(0,M.ex-W*.45);M.camY=Math.min(0,M.ey-H*.55)}
 else if(M.ph==='fly'||M.end>.9){M.camX=M.ex-W*.35;M.camY=Math.min(0,M.ey-H*.45)}
}
cv.addEventListener('pointerdown',()=>{if(state==='mini')tapMini()});
addEventListener('keydown',e=>{if(state==='mini'&&(e.key===' '||e.key==='Enter'))tapMini()});
function drawMini(){
 const M=MG,bg=ST.bg,cx=W/2;
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#7cc6ff');sky.addColorStop(1,bg[0]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 const out=(s,x,y,al='center',c='#fff')=>{ctx.textAlign=al;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
 // 雲（高さと速さが分かるように、カメラより少しゆっくり動く）
 ctx.fillStyle='#ffffff88';for(let i=0;i<9;i++){const x=((i*157-M.camX*.85)%(W+200)+W+200)%(W+200)-100,y=((i*263-M.camY*.5)%(H+200)+H+200)%(H+200)-100;
  ctx.beginPath();ctx.ellipse(x,y,46,16,0,0,7);ctx.ellipse(x+24,y-8,28,14,0,0,7);ctx.fill()}
 ctx.save();ctx.translate(-M.camX,-M.camY);
 // 地面・距離の旗（倍率の目安）
 ctx.fillStyle=bg[2];ctx.fillRect(M.camX-10,M.g,W+20,H*4);ctx.fillStyle=bg[1];ctx.fillRect(M.camX-10,M.g,W+20,8);
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';
 for(let mm=100;mm<=1200;mm+=100){const x=M.tx+mm*JUMP.pxPerM*U;if(x<M.camX-40||x>M.camX+W+40)continue;
  ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,M.g);ctx.lineTo(x,M.g-46*U);ctx.stroke();
  const mu=jumpMult(mm),c=mu>=3?'#ff5c8a':mu>=2?'#ffb02e':'#ffe27a';ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,M.g-46*U);ctx.lineTo(x+26*U,M.g-38*U);ctx.lineTo(x,M.g-30*U);ctx.closePath();ctx.fill();ctx.stroke();
  out(mm+'m',x,M.g+18,'center','#fff');out('×'+mu,x,M.g+36,'center',c)}
 // 積み上がった敵（空から降ってきて、ぽよんと着地）
 for(let i=0;i<M.foes.length;i++){const f=M.foes[i],tt=M.t-f.drop;if(tt<0)continue;
  const fall=Math.max(0,1-tt/.25),y=f.y-fall*fall*H*1.2;if(y<M.camY-60||y>M.camY+H+60)continue;
  ctx.save();ctx.translate(f.x,y);ctx.scale(1+f.sq*.25,1-f.sq*.3);if(f.j==='miss')ctx.globalAlpha=.75;
  try{drawObj({k:f.k,x:0,y:0,r:f.r,hp:1,max:1,dir:1})}catch(e){}ctx.restore()}
 // タイミングの輪（次に踏む敵に向かって、踏む瞬間に縮みきる）
 if(M.ph==='climb'){const i=M.judged.findIndex(j=>!j);if(i>=0){const d=M.hops[i]-M.t,fx=colX(i),fy=colTop(i)+M.s*.5;if(d<.7&&d>-JUMP.good){
  const r=M.s*.65+Math.max(0,d)*M.s*3;ctx.strokeStyle=Math.abs(d)<=JUMP.perfect?'#ff5c8a':'#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(fx,fy,r,0,7);ctx.stroke()}}}
 // エリス
 const F=fit(),ps=ER/F.fr,img=cache[M.ph==='fly'?2:M.ph==='climb'?1:0]||cache[0];
 if(M.ph==='fly'){ctx.strokeStyle='#ffffffcc';ctx.lineWidth=3;for(let i=0;i<5;i++){const yy=M.ey+(i-2)*ER*.45;ctx.beginPath();ctx.moveTo(M.ex-ER*1.3,yy);ctx.lineTo(M.ex-ER*(2.4+i%2),yy);ctx.stroke()}}
 if(img){ctx.save();ctx.translate(M.ex,M.ey);ctx.rotate(M.rot);ctx.drawImage(img,-F.fx*ps,-F.fy*ps,ps,ps);ctx.restore()}
 for(const p of M.pops){ctx.globalAlpha=Math.min(1,p.t*2);ctx.font=`800 ${p.big?40:20}px "M PLUS Rounded 1c",sans-serif`;out(p.s,p.x,p.y,'center',p.c)}ctx.globalAlpha=1;
 ctx.restore();
 if(M.flash>0){ctx.fillStyle=`rgba(255,255,255,${M.flash*1.8})`;ctx.fillRect(0,0,W,H)}
 // 画面に固定の文字
 ctx.font='800 24px "M PLUS Rounded 1c",sans-serif';out('つみあげ大ジャンプ！',cx,H*.05,'center','#ffd23f');
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';
 out(`階段になった敵 ${M.foes.filter(f=>M.t>=f.drop).length}体・ランク${M.info.rank[0]}で飛距離×${JUMP.rank[M.info.rank[0]]}`,cx,H*.09,'center','#fff');
 if(M.ph==='stack'||M.ph==='climb'){
  ctx.font='800 15px "M PLUS Rounded 1c",sans-serif';out('ためた勢い',W-16,H*.14,'right','#fff');
  ctx.font='800 28px "M PLUS Rounded 1c",sans-serif';out(miniFlyM()+' m',W-16,H*.14+28,'right','#ffd23f');
  ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';out(`ナイス ${M.cnt.perfect}　グッド ${M.cnt.good}　ミス ${M.cnt.miss}`,W-16,H*.14+56,'right','#fff');
  ctx.globalAlpha=.6+.4*Math.sin(M.t*8);ctx.font='800 19px "M PLUS Rounded 1c",sans-serif';
  out(M.cols.length?'段に乗る瞬間にタップ！':'敵がいない……そのまま飛ぶ！',cx,H*.95,'center','#fff');ctx.globalAlpha=1}
 else if(M.fly){const cur=M.ph==='fly'?Math.round(M.fly.m*Math.min(1,M.fly.t/M.fly.T)):M.fly.m;
  ctx.font='800 28px "M PLUS Rounded 1c",sans-serif';out(cur+' m',W-16,H*.15,'right','#fff');
  ctx.font='800 16px "M PLUS Rounded 1c",sans-serif';out('×'+jumpMult(cur),W-16,H*.15+28,'right','#ffd23f')}
 if(M.msg){ctx.font='800 34px "M PLUS Rounded 1c",sans-serif';out(M.msg,cx,H*.36,'center',M.mult>=3?'#ff5c8a':M.mult>=2?'#ffd23f':'#fff');
  ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';out(`${M.info.g} G → ${Math.round(M.info.g*M.mult)} G`,cx,H*.36+38,'center','#ffd23f');
  if(M.end<1.9){ctx.font='800 20px "M PLUS Rounded 1c",sans-serif';out('……それでも、エリスは止まらない！',cx,H*.36+76,'center','#fff')}}
}
