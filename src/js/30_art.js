// ===== イラスト素材（assets/ 以下の透過WebP）=====
const ART={
 roll:{size:320,base:'assets/elis/roll_base.webp',mask:'assets/elis/roll_inner_mask.webp',
  faces:['assets/elis/roll_face_mid.webp','assets/elis/roll_face_fast.webp'], // 中速：目が回る／超高速：真顔
  armor:{traveler:'assets/armor/roll_armor_00_traveler.webp',raincoat:'assets/armor/roll_armor_01_raincoat.webp',dress:'assets/armor/roll_armor_02_dress.webp',
   spike:'assets/armor/roll_armor_03_spike.webp',plush:'assets/armor/roll_armor_04_plush.webp'},
  weapon:{branch:'assets/weapon/roll_weapon_00_branch.webp',pointy:'assets/weapon/roll_weapon_01_pointy.webp'}},
 stand:{w:586,h:1000,base:'assets/elis/stand_base.webp',mask:'assets/elis/stand_inner_mask.webp',
  // 拠点で動かすための素材：ツインテールなしの素体、左右の毛束（リボンの宝石を軸に揺らす）、まばたき（半目・閉じ目）
  notails:'assets/elis/stand_base_notails.webp',tailL:'assets/elis/stand_tail_l.webp',tailR:'assets/elis/stand_tail_r.webp',
  blinkHalf:'assets/elis/stand_face_half.webp',blinkClosed:'assets/elis/stand_face_closed.webp',
  expr:{smile:'assets/elis/stand_expr_smile.webp',wink:'assets/elis/stand_expr_wink.webp',surprised:'assets/elis/stand_expr_surprised.webp',dizzy:'assets/elis/stand_expr_dizzy.webp',sleepy:'assets/elis/stand_expr_sleepy.webp'},
  armor:{traveler:'assets/armor/stand_armor_00_traveler.webp',raincoat:'assets/armor/stand_armor_01_raincoat.webp',dress:'assets/armor/stand_armor_02_dress.webp',
   spike:'assets/armor/stand_armor_03_spike.webp',plush:'assets/armor/stand_armor_04_plush.webp'},
  weapon:{branch:'assets/weapon/stand_weapon_00_branch.webp',pointy:'assets/weapon/stand_weapon_01_pointy.webp',lance:'assets/weapon/stand_weapon_02_lance.webp',
   stick:'assets/weapon/stand_weapon_03_stick.webp',sword:'assets/weapon/stand_weapon_04_sword.webp'}}};
// ボスのイラスト（tools/art/make_bosses.py で作る。読めないときは簡易グラフィック）
ART.boss={king:'assets/boss/boss_king.webp',tank:'assets/boss/boss_tank.webp',golem:'assets/boss/boss_golem.webp',
 knight:'assets/boss/boss_knight.webp',maou:'assets/boss/boss_maou.webp'};
// 追加装備と小物：ファイル名は「種類_番号_id」。届いていない画像は読み込みに失敗して、仮表示になる
for(const kind of['roll','stand']){
 ['lance','stick','sword','hammer','broom'].forEach(id=>{const n=WEAPONS.findIndex(x=>x.id===id);ART[kind].weapon[id]=ART[kind].weapon[id]||`assets/weapon/${kind}_weapon_${String(n).padStart(2,'0')}_${id}.webp`});
 ['maid','hero'].forEach(id=>{const n=ARMORS.findIndex(x=>x.id===id);ART[kind].armor[id]=`assets/armor/${kind}_armor_${String(n).padStart(2,'0')}_${id}.webp`});
 ART[kind].acc={};ACCS.forEach((a,n)=>{if(n)ART[kind].acc[a.id]=`assets/acc/${kind}_acc_${String(n).padStart(2,'0')}_${a.id}.webp`});
 ART[kind].skin={};SKINS.forEach((x,n)=>{ART[kind].skin[x.id]=`assets/skin/${kind}_skin_${String(n+1).padStart(2,'0')}_${x.id}.webp`});
}
// 小物の仮表示（イラストが届くまで）：頭の位置（中心x・頭頂y・頭の幅/100）に簡単な絵を描く
const HEAD={stand:{x:345,y:58,s:1.9,ey:192,ex:36},roll:{x:165,y:28,s:1.4,ey:130,ex:29}};
function drawAccFallback(g,id,kind){
 const h=HEAD[kind],s=h.s;g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=2.2*s;
 const P=(f,x,y)=>{g.fillStyle=f;g.fill();g.stroke()};
 if(id==='ribbon'){g.translate(h.x+8*s,h.y+2*s);for(const d of[-1,1]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*22*s,-18*s,d*26*s,-2*s);g.quadraticCurveTo(d*22*s,12*s,0,0);P('#ff5c8a')}
  g.beginPath();g.arc(0,0,5*s,0,7);P('#ff8fb8')}
 else if(id==='crown'){g.translate(h.x,h.y-2*s);g.beginPath();g.moveTo(-16*s,4*s);g.lineTo(-18*s,-14*s);g.lineTo(-8*s,-5*s);g.lineTo(0,-18*s);g.lineTo(8*s,-5*s);g.lineTo(18*s,-14*s);g.lineTo(16*s,4*s);g.closePath();P('#ffd23f');
  g.beginPath();g.arc(0,-3*s,3*s,0,7);P('#6fd36a')}
 else if(id==='flower'){for(let i=0;i<7;i++){const a=Math.PI*(1.12+i*.126),x=h.x+Math.cos(a)*44*s,y=h.y+38*s+Math.sin(a)*40*s;
  g.beginPath();g.arc(x,y,6*s,0,7);P(['#ff8fb8','#fff','#ffd23f'][i%3]);g.beginPath();g.arc(x,y,2*s,0,7);g.fillStyle='#ffb02e';g.fill()}}
 else if(id==='glasses'){g.lineWidth=3*s;g.strokeStyle='#6b4a2a';g.fillStyle='#ffffff33';
  for(const d of[-1,1]){g.beginPath();g.arc(h.x+d*h.ex,h.ey,13*s,0,7);g.fill();g.stroke()}g.beginPath();g.moveTo(h.x-h.ex+13*s,h.ey);g.lineTo(h.x+h.ex-13*s,h.ey);g.stroke()}
 else if(id==='catears'){for(const d of[-1,1]){g.beginPath();g.moveTo(h.x+d*20*s,h.y+12*s);g.lineTo(h.x+d*38*s,h.y-16*s);g.lineTo(h.x+d*44*s,h.y+20*s);g.closePath();P('#f6d36b');
  g.beginPath();g.moveTo(h.x+d*27*s,h.y+12*s);g.lineTo(h.x+d*37*s,h.y-6*s);g.lineTo(h.x+d*40*s,h.y+14*s);g.closePath();g.fillStyle='#ff9fbf';g.fill()}}
 else if(id==='horns'){for(const d of[-1,1]){g.beginPath();g.moveTo(h.x+d*22*s,h.y+16*s);g.quadraticCurveTo(h.x+d*30*s,h.y-14*s,h.x+d*48*s,h.y-22*s);g.quadraticCurveTo(h.x+d*36*s,h.y,h.x+d*34*s,h.y+20*s);g.closePath();P('#5a3d6e')}}
 g.restore();
}
const IMG={};
// 当たったときに白く光らせるための、白いシルエット（ボスごとに1回だけ作る）
const WHITE={};
function whiteOf(key,img){if(!WHITE[key]){const[c,g]=cv2d(img.width,img.height);g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);WHITE[key]=c}return WHITE[key]}
function loadArt(){const list=[];(function walk(o){for(const k in o){const v=o[k];if(typeof v==='string')list.push(v);else if(typeof v==='object')walk(v)}})(ART);
 return Promise.all(list.filter(src=>HAVE.has(src)).map(src=>new Promise(res=>{const i=new Image();i.onload=()=>{IMG[src]=i;res()};i.onerror=()=>res();i.src=src})))}
function cv2d(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function tinted(mask,col,w,h){const[c,g]=cv2d(w,h);g.drawImage(mask,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,w,h);return c}
function buildSet(kind){
 const A=ART[kind],base=IMG[A.base];if(!base)return null;
 const w=kind==='roll'?A.size:A.w,h=kind==='roll'?A.size:A.h,ar=A_(),wp=W_();
 const[cb,gb]=cv2d(w,h);gb.drawImage(base,0,0,w,h);
 const[ca,ga]=cv2d(w,h);
 const sk=sv.skin&&sv.skins.includes(sv.skin)?SKINS.find(x=>x.id===sv.skin):null;   // コスチューム（見た目だけ）を着ていれば、防具の絵の代わりに使う
 const ai=sk?IMG[A.skin[sk.id]]:IMG[A.armor[ar.id]],tint=sk?sk.tint:ar.tint;
 if(ai)ga.drawImage(ai,0,0,w,h);else if(tint&&IMG[A.mask])ga.drawImage(tinted(IMG[A.mask],tint,w,h),0,0);
 const[cw,gw]=cv2d(w,h);const wi=IMG[A.weapon[wp.id]];
 if(wi)gw.drawImage(wi,0,0,w,h);else if(wp.id!=='branch'){const[t,tg]=mk();drawWeapon(tg,wp.id);
  if(kind==='roll')gw.drawImage(t,0,0,w,h);else{gw.save();gw.translate(512,318);gw.rotate(-.55);gw.drawImage(t,-70*1.25,-190*1.25,320,320);gw.restore()}} // 立ち絵の仮表示：右手に持たせる
 const[cx,gx]=cv2d(w,h);if(sv.acc&&sv.acc!=='none'){const xi=IMG[A.acc[sv.acc]];if(xi)gx.drawImage(xi,0,0,w,h);else drawAccFallback(gx,sv.acc,kind)}
 const[cc,gc]=cv2d(w,h);gc.drawImage(cb,0,0);gc.drawImage(ca,0,0);gc.drawImage(cx,0,0);gc.drawImage(cw,0,0);
 let live=null;
 if(kind==='stand'&&IMG[A.notails]&&IMG[A.tailL]&&IMG[A.tailR]){
  // 動く立ち絵：毛束（後ろ）→ 毛束なしの素体 → 防具（スカート揺れ）→ 胸の揺れパッチ → 表情・まばたき → 小物 → 武器
  const[cbd,gbd]=cv2d(w,h);gbd.drawImage(IMG[A.notails],0,0,w,h);gbd.drawImage(ca,0,0);
  const outfitId=sk?sk.id:ar.id,phys=STAND_PHYS[outfitId]||{bust:1,skirt:.8,y0:458,y1:670};
  const[bp,bpg]=cv2d(BUST_BOX.w,BUST_BOX.h);
  bpg.drawImage(cbd,-BUST_BOX.x,-BUST_BOX.y);
  bpg.save();bpg.globalCompositeOperation='destination-in';
  bpg.translate(BUST_BOX.w/2,BUST_BOX.h/2);bpg.scale(1,BUST_BOX.h/BUST_BOX.w);
  const rg=bpg.createRadialGradient(0,0,BUST_BOX.w*.18,0,0,BUST_BOX.w*.5);
  rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(.55,'rgba(0,0,0,1)');rg.addColorStop(1,'rgba(0,0,0,0)');
  bpg.fillStyle=rg;bpg.fillRect(-BUST_BOX.w,-BUST_BOX.w,BUST_BOX.w*2,BUST_BOX.w*2);bpg.restore();
  // 毛束の付け根（顔側）の静止コピー。揺れた毛束と横髪のすき間から背景が透けないよう、毛束より後ろに敷く
  const[ctb,gtb]=cv2d(w,h);
  for(const k of['l','r']){const[px,py]=TAIL_PIVOT[k],[cq,gq]=cv2d(w,h);gq.drawImage(IMG[k==='l'?A.tailL:A.tailR],0,0,w,h);
   gq.globalCompositeOperation='destination-in';const rg2=gq.createRadialGradient(px,py,0,px,py,260);rg2.addColorStop(0,'#000');rg2.addColorStop(.75,'#000');rg2.addColorStop(1,'rgba(0,0,0,0)');
   gq.fillStyle=rg2;if(k==='l')gq.fillRect(px-12,0,w,h);else gq.fillRect(0,0,px+12,h);gtb.drawImage(cq,0,0)}
  live={tback:ctb,body:cbd,notails:IMG[A.notails],armor:ca,bust:bp,phys,acc:cx,weapon:cw,tailL:IMG[A.tailL],tailR:IMG[A.tailR],half:IMG[A.blinkHalf]||null,closed:IMG[A.blinkClosed]||null};
 }
 return{base:cb,armor:ca,acc:cx,weapon:cw,comp:cc,live};
}
let standCache=null,standLive=null;
// ===== 拠点の立ち絵を動かす：ツインテール・胸・スカートの揺れ（ばね）とまばたき =====
const TAIL_PIVOT={l:[275.2,133.7],r:[427.3,122.1]};   // tools/art/make_layers.py が出力する、リボンの宝石の位置
const BUST_BOX={x:272,y:316,w:152,h:124,ax:348,ay:342};   // 立ち絵586x1000の胸部領域と支点
const STAND_PHYS={
 traveler:{bust:1,skirt:.85,y0:458,y1:658},raincoat:{bust:.6,skirt:.75,y0:458,y1:672},dress:{bust:1,skirt:1.15,y0:456,y1:686},
 spike:{bust:0,skirt:0,y0:458,y1:660},plush:{bust:.35,skirt:0,y0:458,y1:660},maid:{bust:1,skirt:1.05,y0:456,y1:832},hero:{bust:0,skirt:.65,y0:458,y1:765},
 magical:{bust:1,skirt:1.15,y0:456,y1:686},starry:{bust:1,skirt:1.15,y0:456,y1:760},miko:{bust:1,skirt:.9,y0:456,y1:780},
 catpj:{bust:.8,skirt:.4,y0:458,y1:650},santa:{bust:1,skirt:1,y0:456,y1:686},sailor:{bust:1,skirt:1.1,y0:456,y1:680},
 yukata:{bust:.7,skirt:.6,y0:456,y1:810},jersey:{bust:.9,skirt:0,y0:458,y1:650}};
const TAIL={l:{a:0,v:0},r:{a:0,v:0}};
const BUST={x:0,vx:0,y:0,vy:0};
const SKIRT={x:0,vx:0,f:0,vf:0};
const BLINK={next:0,seq:[],t0:0};
const _standRMQ=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
let _standReduced=!!(_standRMQ&&_standRMQ.matches),standDirty=true;
if(_standRMQ){const _onRMQ=e=>{_standReduced=!!e.matches;standDirty=true;if(_standReduced){TAIL.l.a=TAIL.l.v=TAIL.r.a=TAIL.r.v=0;BUST.x=BUST.vx=BUST.y=BUST.vy=0;SKIRT.x=SKIRT.vx=SKIRT.f=SKIRT.vf=0;BLINK.seq=[]}};
 if(_standRMQ.addEventListener)_standRMQ.addEventListener('change',_onRMQ);else if(_standRMQ.addListener)_standRMQ.addListener(_onRMQ)}
// 跳ねる・回るときに毛束・胸・スカートを揺らす（dir：1＝外へ開く、-1＝内へ）
function tailKick(pow,dir=1){if(_standReduced)return;TAIL.l.v-=pow*dir;TAIL.r.v+=pow*dir}
function tailSpin(pow){if(_standReduced)return;TAIL.l.v+=pow;TAIL.r.v+=pow}
function bustKick(vx,vy){if(_standReduced)return;BUST.vx+=vx;BUST.vy+=vy}
function skirtKick(vx,vf=0){if(_standReduced)return;SKIRT.vx+=vx;SKIRT.vf+=vf}
function standPhysKick(name){
 if(_standReduced)return;
 if(name==='hop'){tailKick(75);bustKick(0,62);skirtKick(26,.85)}
 else if(name==='spin'){tailSpin(135);bustKick(36,48);skirtKick(135,1.35)}
 else if(name==='surprise'){tailKick(115);bustKick(0,86);skirtKick(45,1.15)}
 else if(name==='guts'){tailKick(110);bustKick(0,78);skirtKick(38,1)}
 else if(name==='dizzy'){tailSpin(165);bustKick(45,52);skirtKick(115,.95)}
 else if(name==='sway'){tailKick(40,-1);bustKick(28,26);skirtKick(58,.35)}
 else if(name==='shy'){tailKick(32,-1);bustKick(-24,22);skirtKick(-48,.25)}
 else if(name==='nod'){tailKick(38);bustKick(0,46);skirtKick(20,.3)}
 else if(name==='wink'){tailKick(44);bustKick(16,42);skirtKick(28,.35)}
 else if(name==='stretch'){tailKick(35,-1);bustKick(0,-34);skirtKick(18,.45)}
 else if(name==='sleepy'){tailKick(18,-1);bustKick(0,18);skirtKick(10,.05)}
}
function drawStand(now,dt){
 const shopEl=$('#shop'),storyEl=$('#story'),movieEl=$('#movie');
 if(state!=='shop'||!shopEl||!shopEl.classList.contains('on')||(storyEl&&storyEl.classList.contains('on'))||(movieEl&&movieEl.classList.contains('on')))return;
 const L_=standLive;if(!L_)return;
 const c=$('#standCv'),g=c.getContext('2d');
 dt=Math.min(.05,Math.max(0,dt||0));
 // prefers-reduced-motion: 揺れ・まばたきを止め、初回・openShop・装備変更時のみ静止1フレームを描画
 if(_standReduced){
  if(!standDirty)return;
  standDirty=false;
  g.clearRect(0,0,c.width,c.height);
  g.drawImage(L_.tailL,0,0,c.width,c.height);
  g.drawImage(L_.tailR,0,0,c.width,c.height);
  g.drawImage(L_.body,0,0);
  g.drawImage(L_.acc,0,0);g.drawImage(L_.weapon,0,0);
  return;
 }
 standDirty=false;
 const t=now/1000;
 // 再生中のアクションに合わせた連続的な揺れ入力
 const act=typeof STAND_ACT!=='undefined'&&standActive()?STAND_ACT.name:'';
 const at=act?(now-STAND_ACT.t0)/1000:0;
 let waveX=0,waveY=0;
 if(act==='sway'){waveX=Math.sin(at*Math.PI*2/.8);waveY=Math.abs(Math.sin(at*Math.PI/.8))*.5}
 else if(act==='dizzy'){waveX=Math.sin(at*9.5)*1.25;waveY=Math.cos(at*9.5)*.6}
 else if(act==='shy'){waveX=-Math.sin(Math.min(1,at/.7)*Math.PI)*.7}
 else if(act==='sleepy'){waveX=Math.sin(at*1.96)*.35;waveY=Math.sin(at*1.96)*.6}
 else if(act==='stretch'){waveY=-Math.sin(Math.min(1,at/1.4)*Math.PI)*.8}
 // ツインテールばね：呼吸（3.4秒周期）とアクションに連動して揺れる（角度は度）
 for(const[k,s]of[['l',TAIL.l],['r',TAIL.r]]){
  const target=(k==='l'?-1:1)*Math.sin(t*1.848+(k==='l'?-.5:.6))*2.0-waveX*5.0+(k==='l'?-1:1)*waveY*2.5;
  const acc=-42*(s.a-target)-5.2*s.v;s.v+=acc*dt;s.a+=s.v*dt;s.a=Math.max(-8,Math.min(8,s.a));   // 大きく振ると毛束と横髪のすき間が見えるので ±8°まで
 }
 // 胸ばね：呼吸と動きにわずかに遅れて弾む（減衰5.0・揺れ倍率1.5x）
 const bTy=Math.sin(t*1.848-.7)*1.5+waveY*2.4,bTx=waveX*1.8;
 BUST.vy+=(-130*(BUST.y-bTy)-5.0*BUST.vy)*dt;BUST.y=Math.max(-6,Math.min(6,BUST.y+BUST.vy*dt));
 BUST.vx+=(-110*(BUST.x-bTx)-5.3*BUST.vx)*dt;BUST.x=Math.max(-4,Math.min(4,BUST.x+BUST.vx*dt));
 // スカートばね：腰を固定し裾に向かって左右スイング＋広がり
 const sTx=Math.sin(t*1.35+.4)*2.2-waveX*7.5;
 const sTf=Math.max(0,Math.sin(t*1.848-.8))*.012+Math.abs(waveY)*.025;
 SKIRT.vx+=(-52*(SKIRT.x-sTx)-4.8*SKIRT.vx)*dt;SKIRT.x=Math.max(-15,Math.min(15,SKIRT.x+SKIRT.vx*dt));
 SKIRT.vf+=(-65*(SKIRT.f-sTf)-6.0*SKIRT.vf)*dt;SKIRT.f=Math.max(-.04,Math.min(.10,SKIRT.f+SKIRT.vf*dt));
 // まばたき：3〜5秒おき。半目→閉じ目→半目（ときどき2回）
 if(!BLINK.seq.length&&now>BLINK.next){BLINK.t0=now;BLINK.seq=Math.random()<.2?['h','c','h',0,'h','c','h']:['h','c','h'];BLINK.next=now+2500+Math.random()*2500}
 let eye=null;if(BLINK.seq.length){const i=Math.floor((now-BLINK.t0)/55);if(i>=BLINK.seq.length)BLINK.seq=[];else eye=BLINK.seq[i]}
 g.clearRect(0,0,c.width,c.height);
 if(L_.tback)g.drawImage(L_.tback,0,0);
 for(const[k,img]of[['l',L_.tailL],['r',L_.tailR]]){
  const[px,py]=TAIL_PIVOT[k];g.save();g.translate(px,py);g.rotate(TAIL[k].a*Math.PI/180);g.translate(-px,-py);g.drawImage(img,0,0,c.width,c.height);g.restore();
 }
 g.drawImage(L_.notails,0,0,c.width,c.height);
 const ph=L_.phys;
 if(ph&&ph.skirt>0){
  const y0=ph.y0,y1=ph.y1,sx=SKIRT.x*ph.skirt,sf=SKIRT.f*ph.skirt,N=16,sh=(y1-y0)/N,cx=348;
  g.drawImage(L_.armor,0,0,c.width,y0,0,0,c.width,y0);
  for(let i=0;i<N;i++){
   const sy=y0+i*sh,p=(i+.5)/N,dx=sx*p*p,scX=1+(sf+Math.abs(sx)*.0025)*p,dy=-sf*16*p*p,dw=c.width*scX;
   g.drawImage(L_.armor,0,sy,c.width,sh+1,cx+dx-cx*scX,sy+dy,dw,sh+1);
  }
  if(y1<c.height)g.drawImage(L_.armor,0,y1,c.width,c.height-y1,0,y1,c.width,c.height-y1);
 }else g.drawImage(L_.armor,0,0);
 if(ph&&ph.bust>0&&L_.bust){
  const bx=BUST.x*ph.bust*1.5,by=BUST.y*ph.bust*1.5,scX=1-by*.007,scY=1+by*.013;
  g.save();g.translate(BUST_BOX.ax+bx,BUST_BOX.ay+by);g.scale(scX,scY);
  g.drawImage(L_.bust,BUST_BOX.x-BUST_BOX.ax,BUST_BOX.y-BUST_BOX.ay);g.restore();
 }
 const ex=standExpr();   // 表情の差分があればそれを、なければまばたき
 if(ex)g.drawImage(ex,0,0,c.width,c.height);
 else{if(eye==='h'&&L_.half)g.drawImage(L_.half,0,0,c.width,c.height);
  if(eye==='c'&&L_.closed)g.drawImage(L_.closed,0,0,c.width,c.height)}
 g.drawImage(L_.acc,0,0);g.drawImage(L_.weapon,0,0);
 drawStandFX(g,now);
}
const L={base:[],armor:null,weapon:null};let cache=[];
function compose(){
 const roll=buildSet('roll'),stand=buildSet('stand');
 if(stand){standCache=stand.comp;standLive=stand.live;standDirty=true;const c=$('#standCv'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(standCache,0,0)}
 if(roll){
  const n=ART.roll.size,faces=ART.roll.faces.map(f=>IMG[f]).map(f=>{if(!f)return roll.comp;const[c,g]=cv2d(n,n);g.drawImage(f,0,0,n,n);g.drawImage(roll.armor,0,0);g.drawImage(roll.acc,0,0);g.drawImage(roll.weapon,0,0);return c});
  L.base=[roll.base,roll.base,roll.base];L.armor=roll.armor;L.weapon=roll.weapon;cache=[roll.comp,...faces];
  for(const[id,img]of[['tBase',L.base[0]],['tArmor',L.armor],['tWeapon',L.weapon],['tComp',cache[0]]]){
   const c=$('#'+id),g=c.getContext('2d');g.clearRect(0,0,128,128);g.drawImage(img,0,0,128,128)}
  return}
 // 画像が読めないときは簡易グラフィックで代用
 for(let t=0;t<3;t++){const[c,g]=mk();drawBase(g,t);L.base[t]=c}
 {const[c,g]=mk();drawArmor(g,sv.a);L.armor=c}
 {const[c,g]=mk();drawWeapon(g,sv.w);L.weapon=c}
 cache=L.base.map(b=>{const[c,g]=mk();g.drawImage(b,0,0);g.drawImage(L.armor,0,0);g.drawImage(L.weapon,0,0);return c});
 for(const[id,img]of[['tBase',L.base[0]],['tArmor',L.armor],['tWeapon',L.weapon],['tComp',cache[0]]]){
  const c=$('#'+id),g=c.getContext('2d');g.clearRect(0,0,128,128);g.drawImage(img,0,0,128,128)}
}
