// ===== ミニゲーム「ぴったりストップ」=====
// 坂のふもとで、止まれないエリスにブレーキをかける。タップした瞬間からブレーキ、止まった場所の倍率がゴールドに掛かる。
// 崖に近いほど倍率が高く、落ちたら×1。転がった距離が長いほど速く（止めにくく）、スコアのランクが高いほど×3の帯が広い。
let MG=null;
function playMini(info,done){
 const L=H*.66,top=H*.14,m=info.m;
 const v0=L*(.35+.3*Math.min(1,m/900));                  // 初速：転がった距離で速くなる
 const z3=STOP_ZONE3[info.rank[0]];
 // 帯（崖からの距離の割合。上から順に）
 const zones=[[.50,1.2,'#b9e58a'],[.34,1.5,'#ffe27a'],[.20,2,'#ffb02e'],[z3,3,'#ff5c8a']];
 MG={t:0,y:0,v:v0,a:v0*v0/(2*L*.30),brake:false,stop:false,fall:false,end:0,L,top,zones,info,done,rot:0,mult:1,msg:''};
 state='mini';SE.step();
}
function miniZone(y){const r=(MG.L-y)/MG.L;let best=[1,1,'#ddd'];if(r<0)return null;for(const z of MG.zones)if(r<=z[0])best=z;return best}
function stepMini(dt){
 const M=MG;M.t+=dt;if(M.t<.9)return;   // 「ぴったり止まれ！」を読ませる間
 if(!M.stop&&!M.fall){
  if(M.brake){M.v=Math.max(0,M.v-M.a*dt);}
  M.y+=M.v*dt;M.rot+=M.v*dt/(ES*.42);
  if(M.y>M.L){M.fall=true;M.mult=1;M.msg='落ちたーー！ ×1';SE.stop();M.end=1.6}
  else if(M.brake&&M.v<=0){M.stop=true;const z=miniZone(M.y);M.mult=z?z[1]:1;
   M.msg=M.mult>=3?'ぴったり！！ ×3':M.mult>1?'ストップ！ ×'+M.mult:'止まるのが早すぎ… ×1';
   (M.mult>=2?SE.clear:SE.step)();if(M.mult>=3)vib([40,40,80]);M.end=1.6}
 }else{M.end-=dt;if(M.fall)M.y+=300*U*dt;if(M.end<=0){const f=M.done;MG=null;f(M.mult)}}
}
function brakeMini(){const M=MG;if(!M||M.t<.9||M.brake||M.stop||M.fall)return;M.brake=true;SE.hit();vib(30)}
cv.addEventListener('pointerdown',()=>{if(state==='mini')brakeMini()});
addEventListener('keydown',e=>{if(state==='mini'&&(e.key===' '||e.key==='Enter'))brakeMini()});
function drawMini(){
 const M=MG,bg=ST.bg,cx=W/2,tw=Math.min(W*.5,ES*2.4);
 ctx.fillStyle=bg[0];ctx.fillRect(0,0,W,H);
 // 道と帯
 ctx.fillStyle=bg[2];ctx.fillRect(cx-tw/2,0,tw,M.top+M.L);
 for(const[r,mu,c]of[[.62,1,'#e9e4d6'],...M.zones]){const y=M.top+M.L*(1-r);ctx.fillStyle=c;ctx.fillRect(cx-tw/2,y,tw,M.top+M.L-y)}
 ctx.font='800 15px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';
 const out=(s,x,y,al='left',c='#fff')=>{ctx.textAlign=al;ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
 const bands=[[.62,M.zones[0][0],'×1'],...M.zones.map((z,i)=>[z[0],M.zones[i+1]?M.zones[i+1][0]:0,'×'+z[1]])];
 for(const[a,b,lab]of bands){const y=M.top+M.L*(1-(a+b)/2);out(lab,cx+tw/2+8,y,'left',lab==='×3'?'#ff5c8a':'#fff')}
 // 崖
 const ey=M.top+M.L;ctx.fillStyle='#2a1f3a';ctx.fillRect(0,ey+ER,W,H-ey);ctx.fillStyle='#fff3';ctx.fillRect(0,ey+ER,W,4);
 out('↓ がけ',cx,ey+ER+26,'center','#ff9b9b');
 // エリス
 const F=fit(),ps=ER/F.fr,img=cache[0];
 if(img){ctx.save();ctx.translate(cx,M.top+M.y);ctx.rotate(M.rot);ctx.drawImage(img,-F.fx*ps,-F.fy*ps,ps,ps);ctx.restore()}
 // 文字
 ctx.font='800 24px "M PLUS Rounded 1c",sans-serif';out('ぴったり止まれ！',cx,H*.055,'center','#ffd23f');
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';
 out(`ランク${M.info.rank[0]}：×3の帯が${M.info.rank[0]==='S'?'とても':M.info.rank[0]==='A'?'':M.info.rank[0]==='B'?'少し':'ほんの少し'}広い`,cx,H*.1,'center','#fff');
 if(!M.brake&&!M.stop&&!M.fall&&M.t>.9){ctx.globalAlpha=.6+.4*Math.sin(M.t*8);ctx.font='800 22px "M PLUS Rounded 1c",sans-serif';out('タップでブレーキ！',cx,H*.95,'center','#fff');ctx.globalAlpha=1}
 if(M.msg){ctx.font='800 34px "M PLUS Rounded 1c",sans-serif';out(M.msg,cx,H*.45,'center',M.mult>=3?'#ff5c8a':M.mult>1?'#ffd23f':'#fff');
  ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';out(`${M.info.g} G → ${Math.round(M.info.g*M.mult)} G`,cx,H*.45+40,'center','#ffd23f')}
 else{ctx.font='800 16px "M PLUS Rounded 1c",sans-serif';out(`道中のゴールド ${M.info.g} G`,cx,H*.9,'center','#ffd23f')}
}
