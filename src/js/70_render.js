// ===== 描画 =====
function drawBG(){
 const bg=ST.bg;ctx.fillStyle=bg[0];ctx.fillRect(0,0,W,H);
 const s=R?R.scroll:0;
 ctx.fillStyle=bg[2];ctx.fillRect(road.l-ES*.25,0,road.r-road.l+ES*.5,H);
 ctx.fillStyle=bg[3];ctx.fillRect(road.l-ES*.25,0,6,H);ctx.fillRect(road.r+ES*.25-6,0,6,H);
 // 草むら
 ctx.fillStyle=bg[1];
 for(let i=0;i<14;i++){const side=i%2,y=((i*97+s)%(H+120))-60,x=side?road.r+ES*.25+12+(i*37)%Math.max(8,road.l-30):8+(i*29)%Math.max(8,road.l-30);
  ctx.beginPath();ctx.ellipse(x+6,y,10,6,0,0,7);ctx.fill();
  if(ST.id===2){ctx.fillStyle=i%3?'#fff':'#ff8fb8';ctx.beginPath();ctx.arc(x+6,y-6,4,0,7);ctx.fill();ctx.fillStyle=bg[1]}}
 // 路面の小石
 ctx.fillStyle=bg[4];
 for(let i=0;i<18;i++){const y=((i*61+s)%(H+40))-20,x=road.l+((i*131)%Math.max(10,road.r-road.l));ctx.beginPath();ctx.ellipse(x,y,4,2.5,0,0,7);ctx.fill()}
 if(ST.id===5){ctx.fillStyle='#00000033';for(let i=0;i<24;i++){const y=((i*46+s)%(H+46))-46;ctx.fillRect(road.l-ES*.25,y,road.r-road.l+ES*.5,8)}
  ctx.fillStyle='#ffb02e';for(let i=0;i<6;i++){const y=((i*170+s)%(H+170))-85;for(const x of[road.l-ES*.55,road.r+ES*.55]){ctx.beginPath();ctx.ellipse(x,y,6,11+Math.sin(s*.05+i)*3,0,0,7);ctx.fill()}}}
 if(ST.id===4){for(let i=0;i<8;i++){const y=((i*150+s)%(H+150))-75,side=i%2;ctx.fillStyle=['#ff8fb8','#8fd3ff','#ffd23f','#b9e58a'][i%4];
  const x=side?road.r+ES*.3:4;ctx.fillRect(x,y,Math.max(10,road.l-ES*.3-8),40);ctx.fillStyle='#fff8';ctx.fillRect(x,y+40,Math.max(10,road.l-ES*.3-8),8)}}
 // 速度線
 if(R&&R.v>D.top*.6){const k=(R.v-D.top*.6)/(D.top*.6);ctx.strokeStyle=`rgba(255,255,255,${Math.min(.6,k*.8)})`;ctx.lineWidth=2;
  for(let i=0;i<12;i++){const x=(i*73.7+R.t*13)%W,y=((i*151+s*2.2)%(H+200))-100;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+60+k*120);ctx.stroke()}}
}
function hpBar(o){if(o.hp<o.max&&!o.fly){const r=o.r;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0006';ctx.fillRect(o.x-r,o.y-r*1.6,2*r,6);ctx.fillStyle='#ff5c8a';ctx.fillRect(o.x-r,o.y-r*1.6,2*r*Math.max(0,o.hp/o.max),6);ctx.restore()}}
function drawObj(o){
 ctx.save();ctx.translate(o.x,o.y);
 if(o.fly){ctx.rotate(o.fly.a);ctx.scale(o.fly.s,o.fly.s)}
 const r=o.r;ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.lineJoin='round';
 if(o.k==='pu'){drawPU(o);ctx.restore();return}
 if(o.k==='goo'){ctx.beginPath();ctx.ellipse(0,0,r,r*.85,0,0,7);ctx.fillStyle='#7fe07a';ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(-r*.3,-r*.3,r*.25,r*.18,0,0,7);ctx.fill()}   // キングスライムのスライム玉
 if(o.k==='rock'){ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*7,rr=r*(i%2?.85:1);ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.8)}ctx.closePath();ctx.fillStyle='#9aa0a6';ctx.fill();ctx.stroke();
  ctx.fillStyle='#c5cad0';ctx.beginPath();ctx.ellipse(-r*.3,-r*.3,r*.25,r*.15,0,0,7);ctx.fill()}
 else if(o.k==='crate'){ctx.fillStyle='#c48a4f';ctx.fillRect(-r,-r,2*r,2*r);ctx.strokeRect(-r,-r,2*r,2*r);ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,r);ctx.moveTo(r,-r);ctx.lineTo(-r,r);ctx.stroke()}
 else if(o.k==='slime'||o.k==='hard'){
  const hard=o.k==='hard',wob=1+Math.sin((R?R.t:0)*8+o.x)*.06;
  ctx.scale(1/wob,wob);
  ctx.beginPath();ctx.moveTo(-r,r*.6);ctx.quadraticCurveTo(-r*1.05,-r*.6,0,-r);ctx.quadraticCurveTo(r*1.05,-r*.6,r,r*.6);ctx.quadraticCurveTo(0,r*.9,-r,r*.6);
  ctx.fillStyle=hard?'#8fa3b8':'#6fd36a';ctx.fill();ctx.stroke();
  if(hard){ctx.fillStyle='#55677a';ctx.beginPath();ctx.ellipse(0,-r*.55,r*.7,r*.35,0,Math.PI,0);ctx.fill();ctx.stroke()}
  ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(-r*.3,0,r*.1,r*.15,0,0,7);ctx.ellipse(r*.3,0,r*.1,r*.15,0,0,7);ctx.fill();
  ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.ellipse(-r*.45,-r*.45,r*.15,r*.09,-.5,0,7);ctx.fill();
  if(o.hp<o.max&&!o.fly){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0006';ctx.fillRect(o.x-r,o.y-r*1.5,2*r,6);ctx.fillStyle='#ff5c8a';ctx.fillRect(o.x-r,o.y-r*1.5,2*r*Math.max(0,o.hp/o.max),6)}
 }
 else if(o.k==='coin'){const sx=Math.abs(Math.cos((R?R.t:0)*5+o.y*.02));ctx.scale(Math.max(.25,sx),1);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle='#ffd23f';ctx.fill();ctx.stroke();ctx.fillStyle='#fff6';ctx.fillRect(-r*.15,-r*.55,r*.3,r*1.1)}
 else if(o.k==='wind'){const a=o.used?.35:1;ctx.globalAlpha=a;ctx.fillStyle='#8fd3ff88';ctx.beginPath();ctx.roundRect(-r,-r*.8,2*r,r*1.6,r*.3);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.lineCap='round';const ph=((R?R.t:0)*1.6)%1;
  for(let i=0;i<3;i++){const y=r*.6-((i/3+ph)%1)*r*1.3;ctx.beginPath();ctx.moveTo(-r*.45,y+r*.25);ctx.lineTo(0,y-r*.05);ctx.lineTo(r*.45,y+r*.25);ctx.stroke()}ctx.globalAlpha=1}
 else if(o.k==='cow'){ctx.scale(o.dir,1);const b=Math.sin((R?R.t:0)*14+o.x*.1)*2;
  ctx.fillStyle='#fff';for(const lx of[-.55,-.25,.3,.6]){ctx.fillRect(r*lx-3,r*.35+(lx>0?b:-b),7,r*.45);ctx.strokeRect(r*lx-3,r*.35+(lx>0?b:-b),7,r*.45)}
  ctx.beginPath();ctx.ellipse(0,0,r*1.05,r*.6,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(-r*.35,-r*.15,r*.25,r*.18,.3,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(r*.25,r*.2,r*.2,r*.14,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(r*1.05,-r*.25,r*.38,r*.33,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffb3c4';ctx.beginPath();ctx.ellipse(r*1.25,-r*.15,r*.18,r*.14,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle=INK;ctx.beginPath();ctx.arc(r*1.05,-r*.35,r*.06,0,7);ctx.fill();
  ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.moveTo(r*.85,-r*.5);ctx.lineTo(r*.78,-r*.78);ctx.lineTo(r*.98,-r*.55);ctx.fill();ctx.stroke()}
 else if(o.k==='shell'){ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle='#4a4a55';ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff66';ctx.beginPath();ctx.arc(-r*.35,-r*.35,r*.25,0,7);ctx.fill();
  ctx.strokeStyle='#ff8a3d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(0,-r*1.8);ctx.stroke()}
  else if(o.k==='rail'){ctx.fillStyle='#7a5a3a';for(let y=0;y<o.len;y+=22)ctx.fillRect(-r*1.1,y,r*2.2,8);
  ctx.strokeStyle='#c9ccd2';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-r*.7,0);ctx.lineTo(-r*.7,o.len);ctx.moveTo(r*.7,0);ctx.lineTo(r*.7,o.len);ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,-6,6,0,7);ctx.fill()}
 else if(o.k==='stall'){ctx.fillStyle='#c48a4f';ctx.fillRect(-r,-r*.2,2*r,r*.9);ctx.strokeRect(-r,-r*.2,2*r,r*.9);
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#fff':'#e85a5a';ctx.fillRect(-r*1.1+i*r*.44,-r*.75,r*.44,r*.55)}ctx.strokeRect(-r*1.1,-r*.75,r*2.2,r*.55);
  ctx.fillStyle='#ffb02e';ctx.beginPath();ctx.arc(-r*.4,-r*.05,r*.16,0,7);ctx.arc(r*.35,-r*.05,r*.16,0,7);ctx.fill()}
 else if(o.k==='guard'||o.k==='imp'){const im=o.k==='imp';
  if(im){ctx.fillStyle='#4a2a6a';for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*r*.6,-r*.1);ctx.lineTo(sx*r*1.5,-r*.6+Math.sin((R?R.t:0)*20)*4);ctx.lineTo(sx*r*1.2,r*.2);ctx.closePath();ctx.fill();ctx.stroke()}}
  ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle=im?'#9a6ad6':'#3a7bd5';ctx.fill();ctx.stroke();
  if(im){ctx.fillStyle='#ffe9a8';for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*r*.3,-r*.85);ctx.lineTo(sx*r*.55,-r*1.4);ctx.lineTo(sx*r*.7,-r*.65);ctx.closePath();ctx.fill();ctx.stroke()}}
  else{ctx.fillStyle='#d8dde3';ctx.beginPath();ctx.ellipse(0,-r*.35,r*.95,r*.6,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='#9b6a3c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(r*1.1,-r*1.2);ctx.lineTo(r*1.1,r*.9);ctx.stroke();ctx.strokeStyle=INK;ctx.lineWidth=3}
  ctx.fillStyle=im?'#ffd23f':INK;ctx.beginPath();ctx.arc(-r*.3,r*.1,r*.12,0,7);ctx.arc(r*.3,r*.1,r*.12,0,7);ctx.fill();
  hpBar(o)}
 else if(o.k==='fire'){const f=1+Math.sin((R?R.t:0)*18+o.x)*.1;ctx.scale(1,f);ctx.beginPath();ctx.moveTo(0,-r*1.5);ctx.quadraticCurveTo(r*1.2,0,0,r);ctx.quadraticCurveTo(-r*1.2,0,0,-r*1.5);
  ctx.fillStyle='#ff6a2e';ctx.fill();ctx.stroke();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(0,r*.2,r*.4,r*.55,0,0,7);ctx.fill()}
 else if(o.k==='spear'){ctx.strokeStyle='#9b6a3c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-r*3);ctx.lineTo(0,0);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-r*.5,0);ctx.lineTo(0,r*1.2);ctx.lineTo(r*.5,0);ctx.closePath();ctx.fillStyle='#d8dde3';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.stroke()}
 else if(o.k==='orb'){const g=ctx.createRadialGradient(0,0,r*.2,0,0,r*1.4);g.addColorStop(0,'#fff');g.addColorStop(.4,'#b46cff');g.addColorStop(1,'#b46cff00');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.4,0,7);ctx.fill()}
 else if(o.k==='heart'){heart(ctx,0,0,r/9,'#ff5c8a');ctx.lineWidth=2/ (r/9)}
 ctx.restore();
}
function drawKing(r){
 ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-r,r*.6);ctx.quadraticCurveTo(-r*1.05,-r*.6,0,-r*.8);ctx.quadraticCurveTo(r*1.05,-r*.6,r,r*.6);ctx.quadraticCurveTo(0,r*.9,-r,r*.6);
 ctx.fillStyle='#5fcf5a';ctx.fill();ctx.stroke();
 ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.ellipse(-r*.45,-r*.35,r*.18,r*.1,-.5,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(-r*.35,-r*.7);ctx.lineTo(-r*.42,-r*1.15);ctx.lineTo(-r*.18,-r*.92);ctx.lineTo(0,-r*1.25);ctx.lineTo(r*.18,-r*.92);ctx.lineTo(r*.42,-r*1.15);ctx.lineTo(r*.35,-r*.7);ctx.closePath();
 ctx.fillStyle='#ffd23f';ctx.fill();ctx.stroke();
 ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.arc(0,-r*.92,r*.07,0,7);ctx.fill();
 ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(-r*.3,0,r*.08,r*.13,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(r*.3,0,r*.08,r*.13,0,0,7);ctx.fill();
 ctx.beginPath();ctx.arc(0,r*.15,r*.18,.25,Math.PI-.25);ctx.lineWidth=4;ctx.stroke();
}
function drawTank(r){
 ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineJoin='round';
 ctx.fillStyle='#4a4a55';for(const x of[-r,r*.65]){ctx.beginPath();ctx.roundRect(x,-r*.5,r*.35,r*1.2,r*.12);ctx.fill();ctx.stroke()}
 ctx.fillStyle='#7a8a4a';ctx.beginPath();ctx.roundRect(-r*.7,-r*.55,r*1.4,r*1.1,r*.15);ctx.fill();ctx.stroke();
 ctx.fillStyle='#5a5a66';ctx.beginPath();ctx.roundRect(-r*.12,r*.15,r*.24,r*.75,r*.05);ctx.fill();ctx.stroke();
 ctx.fillStyle='#6b7a3e';ctx.beginPath();ctx.arc(0,0,r*.32,0,7);ctx.fill();ctx.stroke();
 for(const [x,s] of[[-r*.82,.6],[r*.82,.6],[0,1]]){const y=-r*.68,h=r*.25*s;
  ctx.fillStyle='#8fcf5a';ctx.beginPath();ctx.moveTo(x-h*1.9,y-h*.2);ctx.lineTo(x-h*.8,y-h*.4);ctx.lineTo(x-h*.8,y+h*.3);ctx.closePath();ctx.moveTo(x+h*1.9,y-h*.2);ctx.lineTo(x+h*.8,y-h*.4);ctx.lineTo(x+h*.8,y+h*.3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,h,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(x-h*.38,y-h*.05,h*.22,0,7);ctx.fill();ctx.beginPath();ctx.arc(x+h*.38,y-h*.05,h*.22,0,7);ctx.fill();
  ctx.fillStyle='#b33a3a';ctx.beginPath();ctx.ellipse(x,y-h*.6,h*.95,h*.45,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke()}
}
function drawGolem(r){
 ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineJoin='round';
 for(const sx of[-1,1]){ctx.fillStyle='#7d7f86';ctx.beginPath();ctx.ellipse(sx*r*.95,r*.15,r*.32,r*.45,sx*.3,0,7);ctx.fill();ctx.stroke()}
 ctx.fillStyle='#8f9198';ctx.beginPath();ctx.moveTo(-r*.75,r*.7);ctx.lineTo(-r*.85,-r*.3);ctx.lineTo(-r*.4,-r*.75);ctx.lineTo(r*.45,-r*.7);ctx.lineTo(r*.85,-r*.25);ctx.lineTo(r*.75,r*.7);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#a3a5ac';ctx.beginPath();ctx.roundRect(-r*.42,-r*1.05,r*.84,r*.55,r*.12);ctx.fill();ctx.stroke();
 ctx.fillStyle='#6fe3ff';ctx.shadowColor='#6fe3ff';ctx.shadowBlur=14;ctx.fillRect(-r*.27,-r*.85,r*.16,r*.1);ctx.fillRect(r*.11,-r*.85,r*.16,r*.1);ctx.shadowBlur=0;
 ctx.beginPath();ctx.moveTo(-r*.3,-r*.2);ctx.lineTo(-r*.05,r*.05);ctx.lineTo(-r*.2,r*.35);ctx.moveTo(r*.35,0);ctx.lineTo(r*.15,r*.3);ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#7be0a0';for(const[x,y]of[[-r*.5,r*.2],[r*.5,-r*.3]]){ctx.beginPath();ctx.moveTo(x,y-r*.12);ctx.lineTo(x+r*.07,y);ctx.lineTo(x,y+r*.12);ctx.lineTo(x-r*.07,y);ctx.closePath();ctx.fill()}
}
function drawKnight(r){
 ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineJoin='round';
 ctx.fillStyle='#3a7bd5';ctx.beginPath();ctx.moveTo(-r*.8,-r*.3);ctx.lineTo(r*.8,-r*.3);ctx.lineTo(r,r*.9);ctx.lineTo(-r,r*.9);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#c9d0d8';ctx.beginPath();ctx.roundRect(-r*.6,-r*.45,r*1.2,r*1.05,r*.2);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(0,-r*.75,r*.38,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=INK;ctx.fillRect(-r*.25,-r*.8,r*.5,r*.07);
 ctx.fillStyle='#e85a5a';ctx.beginPath();ctx.moveTo(0,-r*1.1);ctx.quadraticCurveTo(r*.6,-r*1.5,r*.55,-r*.9);ctx.quadraticCurveTo(r*.3,-r*1.15,0,-r*1.1);ctx.fill();ctx.stroke();
 ctx.fillStyle='#3a7bd5';ctx.beginPath();ctx.moveTo(-r*.95,-r*.1);ctx.lineTo(-r*.35,-r*.1);ctx.lineTo(-r*.35,r*.4);ctx.quadraticCurveTo(-r*.65,r*.85,-r*.95,r*.4);ctx.closePath();ctx.fill();ctx.stroke();
 star(ctx,-r*.65,r*.2,r*.15,'#ffd23f',3);
 ctx.strokeStyle='#9b6a3c';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(r*.7,-r*.6);ctx.lineTo(r*.7,r*1.3);ctx.stroke();
 ctx.fillStyle='#d8dde3';ctx.beginPath();ctx.moveTo(r*.55,r*1.2);ctx.lineTo(r*.7,r*1.6);ctx.lineTo(r*.85,r*1.2);ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke();
}
function drawMaou(r){
 ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.lineJoin='round';
 ctx.fillStyle='#6e1f2e';ctx.beginPath();ctx.moveTo(-r*.85,r*.8);ctx.lineTo(-r*.85,-r*.9);ctx.lineTo(-r*.5,-r*1.3);ctx.lineTo(0,-r*1.05);ctx.lineTo(r*.5,-r*1.3);ctx.lineTo(r*.85,-r*.9);ctx.lineTo(r*.85,r*.8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='#d4ae3c';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle=INK;ctx.lineWidth=5;
 ctx.fillStyle='#2a1f3a';ctx.beginPath();ctx.moveTo(-r*.7,r*.85);ctx.quadraticCurveTo(-r*.8,-r*.2,0,-r*.3);ctx.quadraticCurveTo(r*.8,-r*.2,r*.7,r*.85);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#b8a4d6';ctx.beginPath();ctx.arc(0,-r*.45,r*.36,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='#f3ead6';for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*r*.22,-r*.72);ctx.quadraticCurveTo(sx*r*.7,-r*.85,sx*r*.6,-r*1.25);ctx.quadraticCurveTo(sx*r*.45,-r*.95,sx*r*.1,-r*.8);ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.fillStyle='#ff3b3b';ctx.beginPath();ctx.ellipse(-r*.14,-r*.48,r*.07,r*.05,.3,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(r*.14,-r*.48,r*.07,r*.05,-.3,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(-r*.12,-r*.3);ctx.lineTo(r*.12,-r*.3);ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#d4ae3c';ctx.beginPath();ctx.arc(-r*.55,r*.35,r*.1,0,7);ctx.fill();ctx.beginPath();ctx.arc(r*.55,r*.35,r*.1,0,7);ctx.fill();
}
function drawBoss(){
 const B=R.boss;if(!B||B.gone)return;
 if(B.ph==='warn'){const ok=S.atk*(1+R.v/300)>=B.guard&&R.v>=(B.minV||0),ly=(B.y+EY)/2;
  ctx.fillStyle=ok?'rgba(255,210,63,.28)':'rgba(255,60,60,.28)';ctx.fillRect(B.x-B.r*.8,B.y,B.r*1.6,EY-B.y+ER);
  ctx.font='800 20px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle=INK;
  const t=ok?'ぶつかれ！':'よけて！';ctx.strokeText(t,B.x,ly);ctx.fillStyle=ok?'#ffd23f':'#ff7b7b';ctx.fillText(t,B.x,ly)}
 ctx.save();ctx.translate(B.x+(B.ph==='warn'?Math.sin(B.t*60)*3:0),B.y);
 if(B.fly){ctx.rotate(B.fly.a);ctx.scale(B.fly.s,B.fly.s)}
 const q=1+B.sq;ctx.scale(q,1/q);
 const bi=IMG[ART.boss[B.kind]];
 if(bi){const D=B.r*2.35;ctx.drawImage(bi,-D/2,-D/2,D,D);
  if(B.flash>0){ctx.globalAlpha=Math.min(1,B.flash*5);ctx.drawImage(whiteOf(B.kind,bi),-D/2,-D/2,D,D);ctx.globalAlpha=1}}
 else({king:drawKing,tank:drawTank,golem:drawGolem,knight:drawKnight,maou:drawMaou})[B.kind](B.r);
 ctx.restore();
}
function cutin(text,col){if(standCache&&R){R.cut={t:0,dur:1.15,text,col};SE.cut()}}
function drawCut(){
 const c=R.cut;if(!c||!standCache)return;
 const t=c.t,d=c.dur;let ox=0;if(t<.16)ox=(1-t/.16)*W;else if(t>d-.16)ox=-((t-(d-.16))/.16)*W;
 const y0=H*.3,y1=H*.58,sk=H*.05;
 ctx.save();ctx.fillStyle=`rgba(20,12,30,${.35*Math.min(1,t/.16,(d-t)/.16)})`;ctx.fillRect(0,0,W,H);
 ctx.translate(ox,0);
 ctx.beginPath();ctx.moveTo(-20,y0+sk);ctx.lineTo(W+20,y0-sk);ctx.lineTo(W+20,y1-sk);ctx.lineTo(-20,y1+sk);ctx.closePath();
 ctx.fillStyle=c.col;ctx.fill();ctx.save();ctx.clip();
 ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=3;
 for(let i=0;i<16;i++){const y=y0-sk+((i*47+t*1400)%(y1-y0+sk*2)),x=((i*97)%W);ctx.beginPath();ctx.moveTo(x-W*.5,y+16);ctx.lineTo(x,y);ctx.stroke()}
 const s=standCache,sh=s.height*.46,dh=(y1-y0)*1.55,dw=dh*s.width/sh;
 ctx.drawImage(s,0,0,s.width,sh,W-dw*.92+t*14,y0-sk*1.2,dw,dh);
 ctx.restore();ctx.beginPath();ctx.moveTo(-20,y0+sk);ctx.lineTo(W+20,y0-sk);ctx.lineTo(W+20,y1-sk);ctx.lineTo(-20,y1+sk);ctx.closePath();ctx.lineWidth=6;ctx.strokeStyle='#fff';ctx.stroke();
 ctx.font='800 34px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';
 const ty=(y0+y1)/2+sk*.3;ctx.lineWidth=8;ctx.strokeStyle=INK;ctx.strokeText(c.text,14,ty);ctx.fillStyle='#fff';ctx.fillText(c.text,14,ty);
 ctx.restore();
}
function drawElis(){
 const F=fit();PS=ER/F.fr;const ox=-F.fx*PS,oy=-F.fy*PS;
 const top=D.top,tier=R.v<top*.5?0:R.v<top*.85?1:2,img=cache[tier];
 // 残像
 if(R.v>top*.5)for(let i=R.trail.length-1;i>0;i--){const p=R.trail[i];ctx.save();ctx.globalAlpha=.12*(1-i/6);ctx.translate(p.x,EY+i*R.v*.03*U);ctx.rotate(p.rot);ctx.drawImage(img,ox,oy,PS,PS);ctx.restore()}
 if(tier===2){const g=ctx.createRadialGradient(R.ex,EY,ER*.5,R.ex,EY,ER*1.7);g.addColorStop(0,'#ffd23f00');g.addColorStop(.6,'#ffb02e88');g.addColorStop(1,'#ff5c2e00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(R.ex,EY,ER*1.7,0,7);ctx.fill()}
 ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(R.ex,EY+ER*.95,ER*.8,ER*.2,0,0,7);ctx.fill();
 ctx.save();ctx.translate(R.ex,EY);ctx.rotate(R.rot);
 if(R.inv>0&&Math.floor(R.inv*14)%2)ctx.globalAlpha=.4; // 事前合成済みなのでレイヤー透けなし
 ctx.drawImage(img,ox,oy,PS,PS);ctx.restore();
 if(DEBUG_HIT){ctx.strokeStyle='#ff2850';ctx.lineWidth=2;ctx.beginPath();ctx.arc(R.ex,EY,ER,0,7);ctx.stroke();for(const o of R.objs)if(o.k==='cow'){const c=cowBox(o);ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx,c.ry,0,0,7);ctx.stroke()}}
}
function drawHUD(){
 const m=Math.floor(R.dist/40);
 ctx.font='800 26px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='top';ctx.lineJoin='round';
 const out=(s,x,y,al='left',c='#fff')=>{ctx.textAlign=al;ctx.lineWidth=6;ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
 out(m+' m',14,12);
 if(R.coinPop>0){ctx.save();const k=1+R.coinPop*1.4;ctx.translate(W-14,12);ctx.scale(k,k);ctx.translate(-(W-14),-12);out(Math.floor(R.coins)+' G',W-14,12,'right','#ffd23f');ctx.restore()}
 else out(Math.floor(R.coins)+' G',W-14,12,'right','#ffd23f');
 if(R.mode!=='relax'){ctx.save();ctx.font='800 15px "M PLUS Rounded 1c",sans-serif';out(curScore().toLocaleString()+' pt',W-14,42,'right','#fff');ctx.restore()}
 if(R.boss&&!R.boss.gone){const B=R.boss,bx=W*.24,bw=W*.52;ctx.fillStyle='#0006';ctx.beginPath();ctx.roundRect(bx,66,bw,12,6);ctx.fill();
  ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.roundRect(bx,66,Math.max(0,bw*B.hp/B.max),12,6);ctx.fill();
  if(B.stages>1){ctx.fillStyle=INK;for(let i=1;i<B.stages;i++){const x=bx+bw*(1-i/B.stages);ctx.fillRect(x-1.5,64,3,16)}}   // 段階の区切り
  ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='bottom';out(B.name+(B.stages>1?'　第'+(B.stage+1)+'/'+B.stages+'段階':''),W/2,64,'center');
  if(B.minV){ctx.textBaseline='top';out('必要スピード '+B.minV,W/2,82,'center',R.v>=B.minV?'#ffd23f':'#ff9b9b')}}
 else if(!R.boss){ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='top';
  if(R.mode==='relax')out('のんびり　（II で終わる）',W/2,20,'center');
  else if(R.mode==='endless')out('エンドレス　ベスト '+sv.endBest+' m',W/2,20,'center');
  else out('ボスまで '+Math.max(0,ST.bossAt-m)+' m',W/2,20,'center');
  if(R.daily)out('デイリー：'+R.daily.mod.name,W/2,40,'center','#ffd23f')}
 ctx.font='800 26px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='top';
 for(let i=0;i<R.hpMax;i++){ctx.save();ctx.globalAlpha=i<R.hp?1:.25;heart(ctx,22+i*26,58,1.6,'#ff5c8a');ctx.restore()}
 // 勢いゲージ
 const gw=W-28,gy=H-34,k=Math.min(1,R.v/(D.top*1.2));
 ctx.fillStyle='#0005';ctx.beginPath();ctx.roundRect(14,gy,gw,16,8);ctx.fill();
 ctx.fillStyle=k>.7?'#ff5c8a':k>.37?'#ffd23f':'#8fd3ff';ctx.beginPath();ctx.roundRect(14,gy,Math.max(16,gw*k),16,8);ctx.fill();
 ctx.font='800 14px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='bottom';out('いきおい '+Math.round(R.v),16,gy-2);
 if(R.combo>1){ctx.font='800 20px "M PLUS Rounded 1c",sans-serif';out(R.combo+' COMBO',W-14,gy-2,'right','#ffd23f')}
 if(R.intro>0){ctx.font='800 34px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='middle';out('つまずいた！',W/2,H*.4,'center','#fff');ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';out(R.mode==='relax'?'のんびり　景色を楽しもう':R.mode==='endless'?'エンドレス　どこまで転がれるかな':R.daily?'デイリー：ステージ'+ST.id+'＋'+R.daily.mod.name:'ステージ'+ST.id+'　'+ST.name,W/2,H*.4-44,'center','#ffd23f');
  if(!R.tut){ctx.font='800 16px "M PLUS Rounded 1c",sans-serif';out('どこを触っても左右ドラッグで移動',W/2,H*.4+36,'center','#fff')}}
}
// 障害物の予告マーク（まだ画面の上にいる障害物の位置に「！」）
function drawWarn(){
 const y0=H*.16,seen=new Set(),B=R.boss;
 // ボスの攻撃の予告：落ちてくるレーンに赤い帯と、エリスの高さに！
 if(B&&B.pend&&B.ph!=='dead')for(const p of B.pend){const k=Math.max(0,1-p.t/.7),blink=Math.sin(R.t*22)>-.2,lw=(road.r-road.l)/5;
  ctx.save();ctx.globalAlpha=.18+.22*k;ctx.fillStyle='#ff4d6d';ctx.fillRect(p.x-lw*.42,B.y+B.r*.6,lw*.84,EY+ER-B.y-B.r*.6);
  const s=ES*(.24+.12*k);ctx.globalAlpha=blink?1:.4;ctx.translate(p.x,EY-ES*1.25);
  ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*1.05,s*.75);ctx.lineTo(-s*1.05,s*.75);ctx.closePath();ctx.fillStyle='#ff4d6d';ctx.fill();ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.stroke();
  ctx.fillStyle=INK;ctx.font=`800 ${Math.round(s*1.1)}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,s*.2);ctx.restore()}
 for(const o of R.objs){if(!o.warn||o.y>-o.r||o.hit)continue;
  // ウシの群れは横から来るので、来る側の道の端に出す（矢印つき）
  const cx=o.k==='cow'?Math.max(road.l+ES*.35,Math.min(road.r-ES*.35,o.x)):o.x;
  const lane=Math.round(cx/8);if(seen.has(lane))continue;seen.add(lane);
  const p=Math.max(0,Math.min(1,1+o.y/o.warn)),s=ES*(.22+.12*p),blink=Math.sin(R.t*22)>-.2;
  ctx.save();ctx.translate(cx,y0);ctx.globalAlpha=blink?1:.35;
  if(o.k==='cow'){ctx.fillStyle=INK;ctx.font=`800 ${Math.round(s*1.1)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.dir>0?'▶':'◀',o.dir>0?s*1.9:-s*1.9,s*.2)}
  ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*1.05,s*.75);ctx.lineTo(-s*1.05,s*.75);ctx.closePath();
  ctx.fillStyle=p>.6?'#ff4d6d':'#ffd23f';ctx.fill();ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.stroke();
  ctx.fillStyle=INK;ctx.font=`800 ${Math.round(s*1.1)}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,s*.2);
  ctx.restore()}
}
function render(dt=0){
 if(state==='mini'&&MG){drawMini();return}
 const[sx,sy]=R&&state!=='shop'?shakeOffset(dt):[0,0];ctx.save();ctx.translate(sx,sy);
 drawBG();
 if(!R){ctx.restore();return}
 drawAmbient();
 for(const p of R.parts)if(p.world){ctx.globalAlpha=1-p.t/p.life;heart(ctx,p.x,p.y,p.r/7,p.c);ctx.globalAlpha=1}
 if(R.intro>.4){ctx.fillStyle='#9aa0a6';ctx.beginPath();ctx.ellipse(R.ex,EY-ES*.6+(1.1-R.intro)*200*U,8,6,0,0,7);ctx.fill()}
 for(const o of R.objs)if(!o.fly)drawObj(o);
 if(ST.id!==3)drawBoss();
 drawGate();
 drawPUAura();
 drawElis();
 drawEmo();
 for(const o of R.objs)if(o.fly)drawObj(o);
 for(const p of R.parts){if(p.world)continue;const a=1-p.t/p.life;ctx.globalAlpha=a;
  if(p.star){star(ctx,p.x,p.y,p.r*(1+p.t*3),'#fff',0);ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('キラーン',p.x,p.y+26)}
  else{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1}
 for(const t of R.texts){ctx.globalAlpha=1-t.t;ctx.font=`800 ${t.size}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.strokeText(t.s,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.s,t.x,t.y);ctx.globalAlpha=1}
 if(ST.id===3){const cy=EY-H*.12,g=ctx.createRadialGradient(R.ex,cy,H*.1,R.ex,cy,H*.48);g.addColorStop(0,'rgba(12,10,18,0)');g.addColorStop(1,'rgba(12,10,18,.94)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(const o of R.objs)if(o.k==='coin'||o.k==='rail'||o.k==='heart'){ctx.fillStyle='#ffd23f55';ctx.beginPath();ctx.arc(o.x,o.y,4,0,7);ctx.fill()}
  drawBoss()}
 drawSky();drawSpeedLines();
 ctx.restore();
 if(R.flash>0){ctx.fillStyle=`rgba(255,80,80,${R.flash})`;ctx.fillRect(0,0,W,H)}
 drawWarn();
 drawHUD();drawPolishHUD();drawPUHud();
 drawTut();
 drawCut();
}
