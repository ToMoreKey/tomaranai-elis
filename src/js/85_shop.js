// ===== 拠点 =====
function renderShop(){
 const s=stats(),d=derive(s);
 $('#coinPill').textContent=sv.coins+' G';
 $('#bestTxt').textContent=(sv.cleared>=STAGES.length?'全ステージクリア！ ':'')+(sv.best?`ベスト記録 ${sv.best} m`:'まずは一回転がってみよう');
 const rows=[['atk','攻撃力',s.atk,'敵を吹き飛ばす基礎威力'],['spd','スピード',s.spd,`最高速 ${d.top}・減速耐性 ${Math.round(d.keep*100)}%`],['cute','かわいさ',s.cute,`おひねり ×${d.mult.toFixed(2)}・応援${s.cute>=10?'＋回復':''}`]];
 $('#stats').innerHTML=rows.map(([k,n,v,desc])=>{const c=upCost(sv.L[k]);return`<div class="row"><b>${n} ${v}</b><span>Lv${sv.L[k]}・${desc}</span><button class="up" data-up="${k}" ${sv.coins<c?'disabled':''}>強化 ${c}G</button></div>`}).join('');
 const chip=(it,kind)=>{const own=sv.own.includes(it.id),eq=(kind==='w'?sv.w:sv.a)===it.id;
  const sg=v=>(v>0?'+':'')+v,eff=[it.atk&&'攻'+sg(it.atk),it.spd&&'速'+sg(it.spd),it.cute&&'かわ'+sg(it.cute),it.hp&&'体力+'+it.hp,it.bounce&&'減速しにくい',it.note].filter(Boolean).join(' ')||'初期装備';
  return`<button class="chip${eq?' eq':''}" data-eq="${kind}:${it.id}" ${!own&&sv.coins<it.cost?'disabled style="opacity:.5"':''}>${it.name}<em>${eq?'装備中':own?'装備する':it.cost+'Gで購入'}・${eff}</em></button>`};
 $('#sList').innerHTML=STAGES.map(st=>{const open=st.id<=sv.cleared+1,on=sv.stage===st.id;
  return`<button class="chip${on?' eq':''}" data-st="${st.id}" ${open?'':'disabled style="opacity:.5"'}>${st.id}. ${st.name}<em>${!open?'前のステージをクリアで解放':sv.cleared>=st.id?'クリア済み・ボス '+BOSSES[st.boss].name:'ボスまで '+st.bossAt+' m'}</em></button>`}).join('');
 $('#optList').innerHTML=[['se','効果音'],['vib','振動（対応端末のみ）']].map(([k,n])=>`<button class="chip${sv.opt[k]?' eq':''}" data-opt="${k}">${n}<em>${sv.opt[k]?'ON':'OFF'}</em></button>`).join('');
 $('#wList').innerHTML=WEAPONS.map(x=>chip(x,'w')).join('');
 $('#aList').innerHTML=ARMORS.map(x=>chip(x,'a')).join('');
}
function openShop(){state='shop';compose();renderShop();$('#result').classList.remove('on');$('#shop').classList.add('on');$('#shop').scrollTop=0;setTimeout(()=>{elisMove('hop');tailKick(70);elisSay(pick(SAY.back))},350)}
// ===== 拠点の立ち絵：待機の揺れ（CSS）・タッチで跳ねてしゃべる・着替えでくるっと回る・ときどきひとりごと =====
const SAY={
 tap:['いってきまーす！','転がるのは得意だよ！','止まれないんだってば〜','つんつんしないで〜！','魔王なんて、わたしがやっつけるもん！','つまずかないように……って、無理か'],
 equip:['似合う？','どうかな？','これで強くなった……はず！','ふふん、かわいいでしょ'],
 idle:['今日はどこまで転がれるかな','魔王城まで、ずっと下り坂……','強化したら、もっと遠くまで行けるかも'],
 back:['ただいま〜！','目が回った〜','もう一回、転がろっか！']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
let sayT=0,lastTouch=0;
function elisSay(t){const b=$('#elisSay');b.textContent=t;b.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>b.classList.remove('on'),2400)}
function elisMove(cls){const c=$('#standCv');c.classList.remove('hop','spin');void c.offsetWidth;c.classList.add(cls);c.addEventListener('animationend',()=>c.classList.remove(cls),{once:true})}
$('#standCv').addEventListener('click',()=>{audioInit();lastTouch=Date.now();elisMove('hop');tailKick(70);elisSay(pick(SAY.tap));tone(660,.08,'square',.08,1.5)});
setInterval(()=>{if(state==='shop'&&$('#shop').classList.contains('on')&&Date.now()-lastTouch>8000&&Math.random()<.35)elisSay(pick(SAY.idle))},6000);
$('#shop').addEventListener('click',e=>{
 const u=e.target.closest('[data-up]'),q=e.target.closest('[data-eq]'),st=e.target.closest('[data-st]');
 if(st){sv.stage=+st.dataset.st;ST=STAGES[sv.stage-1];save();renderShop();SE.ui()}
 const op=e.target.closest('[data-opt]');if(op){const k=op.dataset.opt;sv.opt[k]=sv.opt[k]?0:1;save();renderShop();SE.ui();if(k==='vib')vib(60)}
 if(e.target.closest('#replayOP'))playOpening(true);
 audioInit();
 if(u){const k=u.dataset.up,c=upCost(sv.L[k]);if(sv.coins>=c){sv.coins-=c;sv.L[k]++;save();renderShop();SE.buy()}}
 if(q){const[kind,id]=q.dataset.eq.split(':'),it=(kind==='w'?WEAPONS:ARMORS).find(x=>x.id===id);
  if(!sv.own.includes(id)){if(sv.coins<it.cost)return;sv.coins-=it.cost;sv.own.push(id)}
  sv[kind]=id;save();compose();renderShop();SE.ui();lastTouch=Date.now();elisMove('spin');tailSpin(120);elisSay(pick(SAY.equip))}
});
$('#reset').addEventListener('click',()=>{sv=JSON.parse(JSON.stringify(DEF));save();compose();renderShop()});
let opReady=false,opAfter=null,opIdx=0,opTyping=null,opPages=[];
// 紙芝居の画像を先読みし、全部そろっていれば使えるようにする
// 絵が届いていないページは飛ばす（1ページ目がそろっていれば流す）
{let n=0;const done=()=>{if(++n===STORY.length){opPages=STORY.filter(p=>p.ok);opReady=!!STORY[0].ok;$('#replayOP').hidden=!opReady}};
 STORY.forEach(p=>{const i=new Image();i.onload=()=>{p.ok=1;done()};i.onerror=done;i.src=p.img})}
function playOpening(replay,after){
 if(!opReady){after&&after();return}
 opAfter=after||null;opIdx=-1;$('#story').classList.add('on');nextPage();
}
function typeText(t){clearInterval(opTyping);const el=$('#storyTxt');let k=0;el.textContent='';
 opTyping=setInterval(()=>{k++;el.textContent=t.slice(0,k);if(k>=t.length){clearInterval(opTyping);opTyping=null}},45)}
function showPage(i){
 const p=opPages[i],el=$(i%2?'#pgB':'#pgA'),other=$(i%2?'#pgA':'#pgB');
 el.style.backgroundImage=`url("${p.img}")`;el.style.setProperty('--dx',p.dx||'0');el.style.setProperty('--dy',p.dy||'0');
 el.classList.remove('on');void el.offsetWidth;el.classList.add('on');other.classList.remove('on');
 $('#storyWho').textContent=p.who||'';typeText(p.text);tone(520,.06,'triangle',.08);
}
function nextPage(){
 if(opTyping){clearInterval(opTyping);opTyping=null;$('#storyTxt').textContent=opPages[opIdx].text;return} // 文字送り中のタップは全文表示
 opIdx++;if(opIdx>=opPages.length){endOpening();return}showPage(opIdx);
}
function endOpening(){clearInterval(opTyping);opTyping=null;$('#story').classList.remove('on');if(!sv.seenOP){sv.seenOP=1;save()}const f=opAfter;opAfter=null;f&&f()}
$('#story').addEventListener('click',e=>{if(e.target.closest('#storySkip'))return;audioInit();nextPage()});
$('#storySkip').addEventListener('click',()=>endOpening());
// テスト版（セーブのキーが dev のとき）だけ、ゴールドを増やすボタンを出す
const IS_DEV=KEY.indexOf('dev')>=0;
if(IS_DEV){const b=$('#devGold');b.hidden=false;b.addEventListener('click',()=>{audioInit();sv.coins+=10000;save();renderShop();SE.buy()})}
$('#start').addEventListener('click',()=>{audioInit();if(!sv.seenOP&&opReady)playOpening(false,newRun);else newRun()});
$('#retry').addEventListener('click',newRun);
$('#toShop').addEventListener('click',openShop);

// プレビュー（ゆっくり回転）
const pv=$('#pv'),pg=pv.getContext('2d');
function drawPreview(t){if(!cache[0])return;pg.clearRect(0,0,340,340);pg.save();pg.translate(170,170);pg.rotate(Math.sin(t/900)*.35);pg.drawImage(cache[0],-150,-150,300,300);pg.restore()}
