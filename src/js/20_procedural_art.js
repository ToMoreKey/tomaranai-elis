// ===== レイヤー（素材）=====
// 実PNGに差し替える場合は、各レイヤーを256×256・中心固定の透過画像として読み込めば同じ合成処理がそのまま使える。
function mk(){const c=document.createElement('canvas');c.width=c.height=256;return[c,c.getContext('2d')]}
function ell(g,x,y,rx,ry,f,lw=6){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}}
function heart(g,x,y,s,f){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-10,-4,-6,-12,0,-6);g.bezierCurveTo(6,-12,10,-4,0,4);g.fillStyle=f;g.fill();g.restore()}
function star(g,x,y,r,f,lw=4){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}}

function drawBase(g,tier){
 g.lineJoin=g.lineCap='round';
 ell(g,184,184,22,16,'#8a5532');ell(g,170,200,20,14,'#8a5532');           // ブーツ
 ell(g,140,152,62,56,'#6c6488');                                          // インナー（体）
 ell(g,92,166,16,15,'#ffe0cc');                                           // 手
 // 髪（後ろ）
 ell(g,104,96,52,50,'#f2b33d');
 ell(g,108,102,44,42,'#ffe0cc');                                          // 顔
 // 前髪
 g.beginPath();g.moveTo(62,96);g.quadraticCurveTo(70,48,112,52);g.quadraticCurveTo(156,54,152,98);
 g.quadraticCurveTo(140,78,124,84);g.quadraticCurveTo(110,70,96,86);g.quadraticCurveTo(80,76,62,96);
 g.fillStyle='#f2b33d';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
 g.beginPath();g.moveTo(112,52);g.quadraticCurveTo(100,24,124,26);g.quadraticCurveTo(110,34,116,50);g.fillStyle='#f2b33d';g.fill();g.stroke(); // アホ毛
 // リボン
 g.beginPath();g.moveTo(148,70);g.lineTo(170,56);g.lineTo(168,84);g.closePath();g.fillStyle='#ff5c8a';g.fill();g.stroke();
 g.beginPath();g.moveTo(148,70);g.lineTo(150,96);g.lineTo(130,88);g.closePath();g.fill();g.stroke();
 // ほっぺ
 g.globalAlpha=.55;ell(g,84,120,9,5,'#ff8fa8',0);ell(g,134,120,9,5,'#ff8fa8',0);g.globalAlpha=1;
 g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=5;
 if(tier===0){ // あわあわ
  ell(g,92,106,8,10,'#fff',4);ell(g,124,106,8,10,'#fff',4);ell(g,93,108,3.5,4.5,INK,0);ell(g,123,108,3.5,4.5,INK,0);
  g.beginPath();g.moveTo(98,128);for(let i=0;i<4;i++)g.lineTo(102+i*5,128+(i%2?-4:3));g.stroke();
  g.fillStyle='#8fd3ff';g.beginPath();g.moveTo(150,96);g.quadraticCurveTo(160,112,150,116);g.quadraticCurveTo(140,112,150,96);g.fill();
 }else if(tier===1){ // 目が回る
  for(const ex of[92,124]){g.beginPath();for(let a=0;a<Math.PI*5;a+=.3){const r=a*1.4;g.lineTo(ex+Math.cos(a)*r,106+Math.sin(a)*r)}g.lineWidth=3.5;g.stroke()}
  ell(g,108,130,6,7,'#c2344f',4);
 }else{ // 超高速・真顔
  g.lineWidth=6;g.beginPath();g.moveTo(82,104);g.lineTo(100,108);g.moveTo(132,104);g.lineTo(116,108);g.stroke();
  g.lineWidth=4;g.beginPath();g.moveTo(80,94);g.lineTo(100,98);g.moveTo(134,94);g.lineTo(116,98);g.stroke();
  g.beginPath();g.moveTo(102,128);g.lineTo(116,128);g.stroke();
 }
}
function drawArmor(g,id){
 g.lineJoin=g.lineCap='round';
 if(id==='traveler'){
  ell(g,142,156,60,52,'#4f8a5b');
  g.save();g.beginPath();g.ellipse(142,156,57,49,0,0,7);g.clip();g.fillStyle='#8a5532';g.fillRect(80,168,130,14);g.restore();
  ell(g,140,178,8,7,'#ffd23f',4);
  g.beginPath();g.moveTo(112,112);g.lineTo(130,130);g.lineTo(150,110);g.lineWidth=5;g.strokeStyle=INK;g.stroke();
 }else if(id==='raincoat'){
  ell(g,142,154,63,56,'#ffd23f');
  g.globalAlpha=.6;g.beginPath();g.ellipse(160,130,26,12,-.6,0,7);g.fillStyle='#fff';g.fill();g.globalAlpha=1;
  for(const y of[140,162,184])ell(g,124,y,5,5,'#3a7bd5',3);
  g.beginPath();g.moveTo(96,118);g.quadraticCurveTo(122,138,156,110);g.lineWidth=8;g.strokeStyle='#e8a800';g.stroke();
 }else if(id==='spike'){
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=142+Math.cos(a)*60,y=154+Math.sin(a)*52;
   g.beginPath();g.moveTo(x+Math.cos(a)*22,y+Math.sin(a)*22);g.lineTo(x+Math.cos(a+1.6)*9,y+Math.sin(a+1.6)*9);g.lineTo(x-Math.cos(a+1.6)*9,y-Math.sin(a+1.6)*9);g.closePath();
   g.fillStyle='#d8dde3';g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke()}
  ell(g,142,154,62,54,'#8d96a3');
  g.beginPath();g.moveTo(96,150);g.quadraticCurveTo(142,176,190,150);g.lineWidth=5;g.strokeStyle=INK;g.stroke();
  for(const x of[112,142,172])ell(g,x,134,5,5,'#d8dde3',3);
 }else if(id==='plush'){
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ell(g,142+Math.cos(a)*58,156+Math.sin(a)*52,16,16,'#c99a6b',5)}
  ell(g,142,156,60,54,'#c99a6b',0);ell(g,150,166,30,26,'#f3dcc0',4);
  ell(g,70,64,16,16,'#c99a6b');ell(g,70,64,8,8,'#f3dcc0',0);ell(g,148,50,16,16,'#c99a6b');ell(g,148,50,8,8,'#f3dcc0',0);
 }else if(id==='dress'){
  for(let i=0;i<9;i++){const a=.15+i*.36;ell(g,142+Math.cos(a)*62,154+Math.sin(a)*54,13,13,'#fff',4)}
  ell(g,142,152,58,52,'#ff8fb8');
  for(let i=0;i<5;i++)heart(g,118+i*14,176+((i%2)*8),.9,'#fff');
  g.beginPath();g.moveTo(130,118);g.lineTo(108,104);g.lineTo(108,132);g.closePath();g.moveTo(130,118);g.lineTo(152,104);g.lineTo(152,132);g.closePath();
  g.fillStyle='#ff5c8a';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();ell(g,130,118,7,7,'#ff5c8a',4);
 }
}
function drawWeapon(g,id){
 g.lineJoin=g.lineCap='round';
 if(id==='branch'){
  g.strokeStyle=INK;g.lineWidth=18;g.beginPath();g.moveTo(66,186);g.lineTo(232,112);g.stroke();
  g.strokeStyle='#9b6a3c';g.lineWidth=10;g.stroke();
  g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.moveTo(180,135);g.lineTo(204,156);g.stroke();g.strokeStyle='#9b6a3c';g.lineWidth=5;g.stroke();
  ell(g,236,106,14,9,'#6cc04a',4);ell(g,208,160,12,8,'#6cc04a',4);
 }else if(id==='lance'){
  g.beginPath();g.moveTo(96,142);g.lineTo(112,196);g.lineTo(246,112);g.closePath();
  g.fillStyle='#b9c6d3';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
  g.save();g.clip();g.strokeStyle='#6e7f92';g.lineWidth=7;
  for(let i=0;i<7;i++){const t=i/7,x=104+t*142,y=169-t*57;g.beginPath();g.moveTo(x-10*(1-t),y-28*(1-t));g.lineTo(x+8*(1-t),y+28*(1-t));g.stroke()}g.restore();
  g.lineWidth=14;g.strokeStyle=INK;g.beginPath();g.moveTo(64,186);g.lineTo(100,170);g.stroke();g.lineWidth=8;g.strokeStyle='#c2344f';g.stroke();
 }else if(id==='pointy'){
  g.strokeStyle=INK;g.lineWidth=16;g.beginPath();g.moveTo(66,186);g.lineTo(206,124);g.stroke();g.strokeStyle='#c28a4e';g.lineWidth=8;g.stroke();
  g.beginPath();g.moveTo(198,112);g.lineTo(244,106);g.lineTo(212,140);g.closePath();g.fillStyle='#d8dde3';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();
 }else if(id==='sword'){
  g.beginPath();g.moveTo(100,66);g.lineTo(128,18);g.lineTo(140,26);g.lineTo(114,72);g.closePath();g.fillStyle='#eef3f8';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();
  g.lineWidth=14;g.strokeStyle=INK;g.beginPath();g.moveTo(116,14);g.lineTo(152,34);g.stroke();g.lineWidth=7;g.strokeStyle='#ffd23f';g.stroke();
  g.lineWidth=12;g.strokeStyle=INK;g.beginPath();g.moveTo(136,22);g.lineTo(146,4);g.stroke();g.lineWidth=6;g.strokeStyle='#3a7bd5';g.stroke();
  star(g,160,14,10,'#fff',3);
 }else if(id==='stick'){
  g.strokeStyle=INK;g.lineWidth=14;g.beginPath();g.moveTo(70,190);g.lineTo(200,132);g.stroke();g.strokeStyle='#ff8fb8';g.lineWidth=7;g.stroke();
  star(g,214,124,30,'#ffd23f',6);ell(g,214,126,6,6,'#fff',0);
  heart(g,236,176,1.4,'#ff5c8a');heart(g,190,84,1.1,'#ff5c8a');
 }else if(id==='hammer'){
  g.strokeStyle=INK;g.lineWidth=14;g.beginPath();g.moveTo(70,190);g.lineTo(190,128);g.stroke();g.strokeStyle='#ffd23f';g.lineWidth=7;g.stroke();
  g.save();g.translate(204,118);g.rotate(-.48);g.fillStyle='#ff5c8a';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.roundRect(-20,-34,40,68,12);g.fill();g.stroke();
  g.fillStyle='#8fd3ff';for(const y of[-34,22]){g.beginPath();g.roundRect(-20,y,40,12,5);g.fill();g.stroke()}g.restore();
 }else if(id==='broom'){
  g.strokeStyle=INK;g.lineWidth=14;g.beginPath();g.moveTo(40,206);g.lineTo(196,124);g.stroke();g.strokeStyle='#9b6a3c';g.lineWidth=7;g.stroke();
  g.save();g.translate(214,114);g.rotate(-.48);g.beginPath();g.moveTo(-6,-14);g.lineTo(44,-30);g.lineTo(48,30);g.lineTo(-6,14);g.closePath();g.fillStyle='#e6c56a';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
  g.lineWidth=2;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(4,i*5);g.lineTo(44,i*11);g.stroke()}g.fillStyle='#ff5c8a';g.fillRect(-8,-14,10,28);g.restore();
 }
}
