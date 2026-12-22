// ===== 拠点 =====
function renderShop(){
 const s=stats(),d=derive(s);
 $('#coinPill').textContent=sv.coins+' G';
 {const t=ACHS.find(a=>a.id===sv.title);$('#titleTxt').textContent=t?'称号「'+t.name+'」':''}
 renderExtra();renderQuality();renderGacha();renderTabs();
 $('#bestTxt').textContent=(sv.cleared>=STAGES.length?'全ステージクリア！ ':'')+(sv.best?`ベスト記録 ${sv.best} m・ベストスコア ${(sv.bestScore||0).toLocaleString()} pt`:'まずは一回転がってみよう');
 const rows=[['atk','攻撃力',s.atk,'敵を吹き飛ばす基礎威力'],['spd','スピード',s.spd,`最高速 ${d.top}・減速耐性 ${Math.round(d.keep*100)}%`],['cute','かわいさ',s.cute,`おひねり ×${d.mult.toFixed(2)}・応援${s.cute>=10?'＋回復':''}`]];
 $('#stats').innerHTML=rows.map(([k,n,v,desc])=>{const c=upCost(sv.L[k]);return`<div class="row"><b>${n} ${v}</b><span>Lv${sv.L[k]}・${desc}</span><button class="up" data-up="${k}" ${sv.coins<c?'disabled':''}>強化 ${c}G</button></div>`}).join('');
 const chip=(it,kind)=>{const own=sv.own.includes(it.id),eq=(kind==='w'?sv.w:sv.a)===it.id;
  const sg=v=>(v>0?'+':'')+v,eff=[it.atk&&'攻'+sg(it.atk),it.spd&&'速'+sg(it.spd),it.cute&&'かわ'+sg(it.cute),it.hp&&'体力+'+it.hp,it.bounce&&'減速しにくい',it.note].filter(Boolean).join(' ')||'初期装備';
  const lock=!own&&it.req&&sv.cleared<it.req;
  return`<button class="chip${eq?' eq':''}" data-eq="${kind}:${it.id}" ${lock||(!own&&sv.coins<it.cost)?'disabled style="opacity:.5"':''}>${it.name}<em>${eq?'装備中':own?'装備する':lock?'ステージ'+it.req+'クリアで解放':it.cost+'Gで購入'}・${eff}</em></button>`};
 $('#sList').innerHTML=STAGES.map(st=>{const open=st.id<=sv.cleared+1,on=sv.stage===st.id;
  const sr=starsOf(st.id).map(x=>x?'★':'☆').join('');
  return`<button class="chip${on?' eq':''}" data-st="${st.id}" ${open?'':'disabled style="opacity:.5"'}>${st.id}. ${st.name}${open?' <span style="color:#e0a000">'+sr+'</span>':''}<em>${!open?'前のステージをクリアで解放':sv.cleared>=st.id?'クリア済み・ボス '+BOSSES[st.boss].name:'ボスまで '+st.bossAt+' m'}</em></button>`}).join('');
 $('#optList').innerHTML=[['vib','振動（対応端末のみ）'],['shake','画面の揺れ'],['big','文字を大きく'],['left','左手モード（ボタンを左右入れかえ）']].map(([k,n])=>`<button class="chip${sv.opt[k]?' eq':''}" data-opt="${k}">${n}<em>${sv.opt[k]?'ON':'OFF'}</em></button>`).join('');
 $('#wList').innerHTML=WEAPONS.map(x=>chip(x,'w')).join('');
 $('#aList').innerHTML=ARMORS.map(x=>chip(x,'a')).join('');
}
function openShop(){state='shop';compose();standDirty=true;renderShop();$('#result').classList.remove('on');$('#shop').classList.add('on');setTab('stage');setTimeout(()=>{lastTouch=Date.now();standWake();if(Math.random()<.35)standAct('dizzy',false);else elisMove('hop');elisSay(pick(SAY.back))},350)}
// ===== 拠点の立ち絵：待機の揺れ（CSS）・タッチで跳ねてしゃべる・着替えでくるっと回る・ときどきひとりごと =====
const SAY={
 tap:['いってきまーす！','転がるのは得意だよ！','止まれないんだってば〜','つんつんしないで〜！','魔王なんて、わたしがやっつけるもん！','つまずかないように……って、無理か'],
 equip:['似合う？','どうかな？','これで強くなった……はず！','ふふん、かわいいでしょ'],
 idle:['今日はどこまで転がれるかな','魔王城まで、ずっと下り坂……','強化したら、もっと遠くまで行けるかも'],
 back:['ただいま〜！','目が回った〜','もう一回、転がろっか！']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
let sayT=0,lastTouch=0;
// セリフはホーム下のセリフ窓に出す（B案）。1文字ずつ表示し、次のセリフまで残す
function elisSay(t){const b=$('#elisSay');b.classList.remove('idle');clearInterval(sayT);let i=0;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){b.textContent=t;return}
 b.textContent='';sayT=setInterval(()=>{i++;b.textContent=t.slice(0,i);if(i>=t.length)clearInterval(sayT)},35)}
function elisMove(cls){standWake();standAct(cls==='spin'?'spin':'hop',false)}   // 動きは 87_stand_act.js の standAct にまとめた
// #shop の縦スクロールと競合しない 10px 閾値・長押し除外のタップ判定
{const scv=$('#standCv');scv.style.touchAction='pan-y';let tap=null;
 scv.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),ng:false}});
 scv.addEventListener('pointermove',e=>{if(!tap||tap.id!==e.pointerId||tap.ng)return;if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=10)tap.ng=true});
 scv.addEventListener('pointerup',e=>{if(!tap||tap.id!==e.pointerId)return;const ok=!tap.ng&&(performance.now()-tap.t<=350);tap=null;
  if(ok){audioInit();lastTouch=Date.now();standTap();affAdd(1,'tap');tone(660,.08,'square',.08,1.5)}});
 scv.addEventListener('pointercancel',()=>{tap=null});}
setInterval(()=>{if(state==='shop'&&$('#shop').classList.contains('on')&&Date.now()-lastTouch>8000&&Math.random()<.35)elisSay(homeLine())},6000);
$('#shop').addEventListener('click',e=>{
 const u=e.target.closest('[data-up]'),q=e.target.closest('[data-eq]'),st=e.target.closest('[data-st]');
 if(st){sv.stage=+st.dataset.st;sv.mode='stage';ST=STAGES[sv.stage-1];save();renderShop();SE.ui()}
 const op=e.target.closest('[data-opt]');if(op){const k=op.dataset.opt;sv.opt[k]=sv.opt[k]?0:1;save();applyOpts();renderShop();SE.ui();if(k==='vib')vib(60)}
 if(e.target.closest('#replayOP'))playOpening(true);
 audioInit();
 if(u){const k=u.dataset.up,c=upCost(sv.L[k]);if(sv.coins>=c){sv.coins-=c;sv.L[k]++;sv.guideUp=1;save();renderShop();SE.buy();lastTouch=Date.now();standWake();standAct('guts')}}
 if(q){const[kind,id]=q.dataset.eq.split(':'),it=(kind==='w'?WEAPONS:ARMORS).find(x=>x.id===id);
  if(!sv.own.includes(id)){if(sv.coins<it.cost||(it.req&&sv.cleared<it.req))return;sv.coins-=it.cost;sv.own.push(id);toastAch(checkAch())}
  sv[kind]=id;save();compose();renderShop();SE.ui();lastTouch=Date.now();elisMove('spin');elisSay(pick(SAY.equip))}
});
$('#reset').addEventListener('click',()=>{sv=JSON.parse(JSON.stringify(DEF));save();compose();renderShop()});
// ===== 紙芝居（オープニング・ボスの掛け合い・エンディング共通）=====
// 絵が assets/ にあればその絵、なければ scene の指定から場面を自動で作る。絵も scene もないページは飛ばす
let opAfter=null,opIdx=0,opTyping=null,opPages=[];
const opReady=HAVE.has(STORY[0].img);$('#replayOP').hidden=!opReady;
function playOpening(replay,after){
 if(!opReady){after&&after();return}
 playStory(STORY,after);
}
function playStory(pages,after){
 opPages=pages.map(p=>HAVE.has(p.img)?Object.assign({},p,{src:p.img}):p.scene?Object.assign({},p,{src:sceneURL(p.scene)}):null).filter(Boolean);
 if(!opPages.length){after&&after();return}
 opPages.forEach(p=>{if(p.src===p.img){const i=new Image();i.src=p.img}});
 opAfter=after||null;opIdx=-1;$('#story').classList.add('on');nextPage();
}
function typeText(t){clearInterval(opTyping);const el=$('#storyTxt');let k=0;el.textContent='';
 opTyping=setInterval(()=>{k++;el.textContent=t.slice(0,k);if(k>=t.length){clearInterval(opTyping);opTyping=null}},45)}
function showPage(i){
 const p=opPages[i],el=$(i%2?'#pgB':'#pgA'),other=$(i%2?'#pgA':'#pgB');
 el.style.backgroundImage=`url("${p.src}")`;el.style.setProperty('--dx',p.dx||'0');el.style.setProperty('--dy',p.dy||'0');
 el.classList.remove('on');void el.offsetWidth;el.classList.add('on');other.classList.remove('on');
 $('#storyWho').textContent=p.who||'';typeText(p.text);tone(520,.06,'triangle',.08);
}
function nextPage(){
 if(opTyping){clearInterval(opTyping);opTyping=null;$('#storyTxt').textContent=opPages[opIdx].text;return} // 文字送り中のタップは全文表示
 opIdx++;if(opIdx>=opPages.length){endOpening();return}showPage(opIdx);
}
function endOpening(){clearInterval(opTyping);opTyping=null;$('#story').classList.remove('on');if(opPages[0]&&opPages[0].img===STORY[0].img&&!sv.seenOP){sv.seenOP=1;save()}const f=opAfter;opAfter=null;f&&f()}
$('#story').addEventListener('click',e=>{if(e.target.closest('#storySkip'))return;audioInit();nextPage()});
$('#storySkip').addEventListener('click',()=>endOpening());
// テスト版（セーブのキーが dev のとき）だけ、ゴールドを増やすボタンを出す
const IS_DEV=KEY.indexOf('dev')>=0;
if(IS_DEV){const b=$('#devGold');b.hidden=false;b.addEventListener('click',()=>{audioInit();sv.coins+=10000;save();renderShop();SE.buy()})}
$('#start').addEventListener('click',()=>{audioInit();if(!sv.seenOP&&opReady&&sv.mode==='stage')playOpening(false,newRun);else newRun()});
$('#retry').addEventListener('click',newRun);
$('#toShop').addEventListener('click',openShop);

// プレビュー（ゆっくり回転）
const pv=$('#pv'),pg=pv.getContext('2d');
function drawPreview(t){if(!cache[0])return;pg.clearRect(0,0,340,340);pg.save();pg.translate(170,170);pg.rotate(Math.sin(t/900)*.35);pg.drawImage(cache[0],-150,-150,300,300);pg.restore()}
