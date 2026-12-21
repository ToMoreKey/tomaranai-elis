// ===== コスチュームガチャ（見た目だけの衣装。ゲーム内のゴールドだけで引ける）=====
const GACHA={cost:300,cost10:2700,rate:{3:.08,2:.30,1:.62},refund:{1:50,2:120,3:400},ceil:30};
const RAR=r=>'★'.repeat(r);
function gachaRoll(atLeast2){
 const g=sv.gacha;g.since3=(g.since3||0)+1;
 let r;if(g.since3>=GACHA.ceil)r=3;   // 30回引いて★★★が出ていなければ確定
 else{const x=Math.random();r=x<GACHA.rate[3]?3:x<GACHA.rate[3]+GACHA.rate[2]?2:1;if(atLeast2&&r<2)r=2}
 if(r===3)g.since3=0;
 const pool=SKINS.filter(s=>s.rar===r),s=pool[Math.floor(Math.random()*pool.length)];
 const isNew=!sv.skins.includes(s.id);if(isNew)sv.skins.push(s.id);else sv.coins+=GACHA.refund[r];
 g.n=(g.n||0)+1;return{s,isNew};
}
function gachaPull(n){
 const cost=n===10?GACHA.cost10:GACHA.cost;if(sv.coins<cost)return;
 sv.coins-=cost;const res=[];
 for(let i=0;i<n;i++)res.push(gachaRoll(n===10&&i===9&&!res.some(x=>x.s.rar>=2)));   // 10回なら★★以上を1つ確定
 save();renderShop();showGacha(res);
}
// 衣装を着たエリスの小さな絵（イラストが届いていなければ、仮の色で塗った姿）
function skinPreview(id,cw=150,ch=180){
 const A=ART.stand,[c,g]=cv2d(cw,ch),base=IMG[A.base];if(!base)return c;
 const s=SKINS.find(x=>x.id===id),img=IMG[A.skin[id]];
 const[t,tg]=cv2d(A.w,A.h);tg.drawImage(base,0,0,A.w,A.h);
 if(img)tg.drawImage(img,0,0,A.w,A.h);else if(IMG[A.mask])tg.drawImage(tinted(IMG[A.mask],s.tint,A.w,A.h),0,0);
 const sc=cw/A.w*1.25;g.drawImage(t,(cw-A.w*sc)/2,-10,A.w*sc,A.h*sc);return c;
}
function showGacha(res){
 const ov=$('#gachaOv'),box=$('#gachaBox');ov.classList.add('on');box.innerHTML='<div class="cap"></div><p>ガラガラ……</p>';
 const best=Math.max(...res.map(x=>x.s.rar));
 [0,.25,.5,.75].forEach(d=>tone(500+d*400,.08,'square',.08,1.2,d));vib(20);
 setTimeout(()=>{
  box.innerHTML=`<h2>${res.length===1?'でたよ！':'10回の結果'}</h2><div class="gres ${res.length===1?'one':''}"></div>
   <div class="gbtn">${res.length===1&&res[0].isNew?`<button class="big" id="gWear" data-skin="${res[0].s.id}">着てみる</button>`:''}<button class="sub" id="gClose">とじる</button></div>`;
  const wrap=box.querySelector('.gres');
  res.forEach(({s,isNew},i)=>{const d=document.createElement('div');d.className='gcard r'+s.rar;d.style.animationDelay=(i*.08)+'s';
   d.innerHTML=`<b>${RAR(s.rar)}</b><span>${s.name}</span><em>${isNew?'NEW!':'かぶり +'+GACHA.refund[s.rar]+' G'}</em>`;
   d.insertBefore(skinPreview(s.id,res.length===1?220:120,res.length===1?260:140),d.children[1]);wrap.appendChild(d)});
  if(best===3){SE.clear();vib([40,40,120])}else SE.ach();
  box.querySelector('#gClose').onclick=()=>{ov.classList.remove('on');SE.ui()};
  const w=box.querySelector('#gWear');if(w)w.onclick=()=>{ov.classList.remove('on');wearSkin(w.dataset.skin)};
 },1300);
}
function wearSkin(id){sv.skin=id;save();compose();renderShop();SE.ui();lastTouch=Date.now();standAct('spin',false);elisSay(pick(SAY.equip))}
function renderGacha(){
 const own=SKINS.filter(s=>sv.skins.includes(s.id));
 $('#skinList').innerHTML=[`<button class="chip${!sv.skin?' eq':''}" data-skin="">防具のまま<em>${!sv.skin?'着ている':'見た目を防具にもどす'}</em></button>`,
  ...SKINS.map(s=>{const has=sv.skins.includes(s.id),eq=sv.skin===s.id;
   return`<button class="chip${eq?' eq':''}" data-skin="${s.id}" ${has?'':'disabled style="opacity:.45"'}>${has?s.name:'？？？'}<em>${RAR(s.rar)}${has?(eq?'・着ている':'・着る'):'・ガチャで手に入る'}</em></button>`})].join('');
 $('#gachaInfo').textContent=`そろえた ${own.length} / ${SKINS.length}・出る確率 ★★★ ${GACHA.rate[3]*100}%・★★ ${GACHA.rate[2]*100}%・★ ${GACHA.rate[1]*100}%・あと ${GACHA.ceil-(sv.gacha.since3||0)} 回で★★★確定・かぶりはゴールドにもどる（★50・★★120・★★★400 G）`;
 $('#gacha1').disabled=sv.coins<GACHA.cost;$('#gacha10').disabled=sv.coins<GACHA.cost10;
}
$('#gacha1').addEventListener('click',()=>{audioInit();gachaPull(1)});
$('#gacha10').addEventListener('click',()=>{audioInit();gachaPull(10)});
$('#shop').addEventListener('click',e=>{const b=e.target.closest('#skinList [data-skin]');if(!b)return;const id=b.dataset.skin;if(id&&!sv.skins.includes(id))return;wearSkin(id)});
