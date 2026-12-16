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
  armor:{traveler:'assets/armor/stand_armor_00_traveler.webp',raincoat:'assets/armor/stand_armor_01_raincoat.webp',dress:'assets/armor/stand_armor_02_dress.webp',
   spike:'assets/armor/stand_armor_03_spike.webp',plush:'assets/armor/stand_armor_04_plush.webp'},
  weapon:{branch:'assets/weapon/stand_weapon_00_branch.webp',pointy:'assets/weapon/stand_weapon_01_pointy.webp',lance:'assets/weapon/stand_weapon_02_lance.webp',
   stick:'assets/weapon/stand_weapon_03_stick.webp',sword:'assets/weapon/stand_weapon_04_sword.webp'}}};
// ボスのイラスト（tools/art/make_bosses.py で作る。読めないときは簡易グラフィック）
ART.boss={king:'assets/boss/boss_king.webp',tank:'assets/boss/boss_tank.webp',golem:'assets/boss/boss_golem.webp',
 knight:'assets/boss/boss_knight.webp',maou:'assets/boss/boss_maou.webp'};
const IMG={};
// 当たったときに白く光らせるための、白いシルエット（ボスごとに1回だけ作る）
const WHITE={};
function whiteOf(key,img){if(!WHITE[key]){const[c,g]=cv2d(img.width,img.height);g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);WHITE[key]=c}return WHITE[key]}
function loadArt(){const list=[];(function walk(o){for(const k in o){const v=o[k];if(typeof v==='string')list.push(v);else if(typeof v==='object')walk(v)}})(ART);
 return Promise.all(list.map(src=>new Promise(res=>{const i=new Image();i.onload=()=>{IMG[src]=i;res()};i.onerror=()=>res();i.src=src})))}
function cv2d(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function tinted(mask,col,w,h){const[c,g]=cv2d(w,h);g.drawImage(mask,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,w,h);return c}
function buildSet(kind){
 const A=ART[kind],base=IMG[A.base];if(!base)return null;
 const w=kind==='roll'?A.size:A.w,h=kind==='roll'?A.size:A.h,ar=A_(),wp=W_();
 const[cb,gb]=cv2d(w,h);gb.drawImage(base,0,0,w,h);
 const[ca,ga]=cv2d(w,h);const ai=IMG[A.armor[ar.id]];
 if(ai)ga.drawImage(ai,0,0,w,h);else if(ar.tint&&IMG[A.mask])ga.drawImage(tinted(IMG[A.mask],ar.tint,w,h),0,0);
 const[cw,gw]=cv2d(w,h);const wi=IMG[A.weapon[wp.id]];
 if(wi)gw.drawImage(wi,0,0,w,h);else if(kind==='roll'&&wp.id!=='branch'){const[t,tg]=mk();drawWeapon(tg,wp.id);gw.drawImage(t,0,0,w,h)}
 const[cc,gc]=cv2d(w,h);gc.drawImage(cb,0,0);gc.drawImage(ca,0,0);gc.drawImage(cw,0,0);
 let live=null;
 if(kind==='stand'&&IMG[A.notails]&&IMG[A.tailL]&&IMG[A.tailR]){
  // 動く立ち絵：毛束（後ろ）→ ツインテールなしの素体＋防具（体）→ まばたき → 武器 の順に重ねる
  const[cbd,gbd]=cv2d(w,h);gbd.drawImage(IMG[A.notails],0,0,w,h);gbd.drawImage(ca,0,0);
  live={body:cbd,weapon:cw,tailL:IMG[A.tailL],tailR:IMG[A.tailR],half:IMG[A.blinkHalf]||null,closed:IMG[A.blinkClosed]||null};
 }
 return{base:cb,armor:ca,weapon:cw,comp:cc,live};
}
let standCache=null,standLive=null;
// ===== 拠点の立ち絵を動かす：ツインテールの揺れ（ばね）とまばたき =====
const TAIL_PIVOT={l:[275.2,133.7],r:[427.3,122.1]};   // tools/art/make_layers.py が出力する、リボンの宝石の位置
const TAIL={l:{a:0,v:0},r:{a:0,v:0}};
const BLINK={next:0,seq:[],t0:0};
// 跳ねる・回るときに毛束を揺らす（dir：1＝外へ開く、-1＝内へ）
function tailKick(pow,dir=1){TAIL.l.v-=pow*dir;TAIL.r.v+=pow*dir}
function tailSpin(pow){TAIL.l.v+=pow;TAIL.r.v+=pow}
function drawStand(now,dt){
 const L_=standLive;if(!L_)return;
 const c=$('#standCv'),g=c.getContext('2d'),t=now/1000;
 // ばね：ゆったりした揺れを目標に、蹴られた勢いが減衰しながら戻る（角度は度）
 for(const[k,s]of[['l',TAIL.l],['r',TAIL.r]]){
  const target=Math.sin(t*1.25+(k==='l'?0:1.1))*1.6*(k==='l'?-1:1);
  const acc=-40*(s.a-target)-5.5*s.v;s.v+=acc*dt;s.a+=s.v*dt;s.a=Math.max(-12,Math.min(12,s.a));
 }
 // まばたき：3〜5秒おき。半目→閉じ目→半目（ときどき2回）
 if(!BLINK.seq.length&&now>BLINK.next){BLINK.t0=now;BLINK.seq=Math.random()<.2?['h','c','h',0,'h','c','h']:['h','c','h'];BLINK.next=now+2500+Math.random()*2500}
 let eye=null;if(BLINK.seq.length){const i=Math.floor((now-BLINK.t0)/55);if(i>=BLINK.seq.length)BLINK.seq=[];else eye=BLINK.seq[i]}
 g.clearRect(0,0,c.width,c.height);
 for(const[k,img]of[['l',L_.tailL],['r',L_.tailR]]){
  const[px,py]=TAIL_PIVOT[k];g.save();g.translate(px,py);g.rotate(TAIL[k].a*Math.PI/180);g.translate(-px,-py);g.drawImage(img,0,0,c.width,c.height);g.restore();
 }
 g.drawImage(L_.body,0,0);
 if(eye==='h'&&L_.half)g.drawImage(L_.half,0,0,c.width,c.height);
 if(eye==='c'&&L_.closed)g.drawImage(L_.closed,0,0,c.width,c.height);
 g.drawImage(L_.weapon,0,0);
}
const L={base:[],armor:null,weapon:null};let cache=[];
function compose(){
 const roll=buildSet('roll'),stand=buildSet('stand');
 if(stand){standCache=stand.comp;standLive=stand.live;const c=$('#standCv'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(standCache,0,0)}
 if(roll){
  const n=ART.roll.size,faces=ART.roll.faces.map(f=>IMG[f]).map(f=>{if(!f)return roll.comp;const[c,g]=cv2d(n,n);g.drawImage(f,0,0,n,n);g.drawImage(roll.armor,0,0);g.drawImage(roll.weapon,0,0);return c});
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
