// ===== イラスト素材（assets/ 以下の透過WebP）=====
const ART={
 roll:{size:320,base:'assets/elis/roll_base.webp',mask:'assets/elis/roll_inner_mask.webp',
  faces:['assets/elis/roll_face_mid.webp','assets/elis/roll_face_fast.webp'], // 中速：目が回る／超高速：真顔
  armor:{traveler:'assets/armor/roll_armor_00_traveler.webp',raincoat:'assets/armor/roll_armor_01_raincoat.webp',dress:'assets/armor/roll_armor_02_dress.webp',
   spike:'assets/armor/roll_armor_03_spike.webp',plush:'assets/armor/roll_armor_04_plush.webp'},
  weapon:{branch:'assets/weapon/roll_weapon_00_branch.webp',pointy:'assets/weapon/roll_weapon_01_pointy.webp'}},
 stand:{w:586,h:1000,base:'assets/elis/stand_base.webp',mask:'assets/elis/stand_inner_mask.webp',
  armor:{traveler:'assets/armor/stand_armor_00_traveler.webp',raincoat:'assets/armor/stand_armor_01_raincoat.webp',dress:'assets/armor/stand_armor_02_dress.webp',
   spike:'assets/armor/stand_armor_03_spike.webp',plush:'assets/armor/stand_armor_04_plush.webp'},
  weapon:{branch:'assets/weapon/stand_weapon_00_branch.webp',pointy:'assets/weapon/stand_weapon_01_pointy.webp',lance:'assets/weapon/stand_weapon_02_lance.webp',
   stick:'assets/weapon/stand_weapon_03_stick.webp',sword:'assets/weapon/stand_weapon_04_sword.webp'}}};
const IMG={};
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
 return{base:cb,armor:ca,weapon:cw,comp:cc};
}
let standCache=null;
const L={base:[],armor:null,weapon:null};let cache=[];
function compose(){
 const roll=buildSet('roll'),stand=buildSet('stand');
 if(stand){standCache=stand.comp;const c=$('#standCv'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(standCache,0,0)}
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
