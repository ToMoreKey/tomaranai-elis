// ===== 拠点のタブ（ホーム／ステージ／強化／装備／ガチャ／記録）=====
// ホームはエリスを眺める画面。出発はステージタブだけ。アプリを開いたらホーム、ランから戻ったらステージ
const TABS=['home','stage','up','eq','gacha','rec'];
function setTab(t){
 if(!TABS.includes(t))t='home';
 $('#shop').dataset.tab=t;
 document.querySelectorAll('#tabBar [data-tab]').forEach(b=>{const on=b.dataset.tab===t;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('#tabc').scrollTop=0;if(t!=='home')setZen(false);updSky();renderTabs();
}
function setZen(on){$('#shop').classList.toggle('zen',on);$('#zenBtn').setAttribute('aria-pressed',on?'true':'false');homeMenu(false)}
function homeMenu(open){const m=$('#homeMenu');m.hidden=!open;$('#homeMenuBtn').setAttribute('aria-expanded',open?'true':'false')}
// 空の色：朝5〜9時・昼9〜16時・夕方16〜19時・夜19〜5時（端末の時計）
function skyOf(h){return h>=5&&h<9?'morning':h>=9&&h<16?'day':h>=16&&h<19?'evening':'night'}
function updSky(){const el=$('#homeSky'),k='sky-'+skyOf(new Date().getHours());if(!el.classList.contains(k)){el.classList.remove('sky-morning','sky-day','sky-evening','sky-night');el.classList.add(k)}}
// ホームの衣装名・ステージタブのミッション1行・やることがあるタブの赤い点
function renderTabs(){
 if(document.querySelector('#eqNow'))renderEqNow();
 renderAff();applyHomeBg();renderGoals();
 if(guideCheck()&&$('#shop').dataset.tab==='stage'&&!guideCheck.said){guideCheck.said=1;setTimeout(()=>toast('ゴールドがたまったよ！ 下の「強化」で攻撃力を上げてみよう'),600)}
 const sk=sv.skin&&sv.skins.includes(sv.skin)?SKINS.find(x=>x.id===sv.skin):null,ar=ARMORS.find(x=>x.id===sv.a);
 $('#homeSkin').textContent='👗 着替える（'+(sk?sk.name:ar?ar.name:'')+'）';
 if(sv.mis&&sv.mis.slots)$('#misMini').textContent=`📋 ミッション ${sv.mis.slots.length}つ挑戦中（ランク ${misRank()}）＞`;
 const dot={
  up:['atk','spd','cute'].some(k=>sv.coins>=upCost(sv.L[k])),
  eq:[...WEAPONS,...ARMORS].some(it=>!sv.own.includes(it.id)&&!(it.req&&sv.cleared<it.req)&&sv.coins>=it.cost),
  gacha:sv.coins>=GACHA.cost&&sv.skins.length<SKINS.length};
 document.querySelectorAll('#tabBar [data-tab]').forEach(b=>b.classList.toggle('dot',!!dot[b.dataset.tab]&&!b.classList.contains('on')));
}
// 装備タブの中の切り替え。最後に見た種類を覚えておく（セーブには入れない）
let eqSub='w';
function setSub(k){eqSub=k;document.querySelectorAll('#eqSeg [data-sub]').forEach(b=>{const on=b.dataset.sub===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
 document.querySelectorAll('.pane[data-pane=eq] .eqSub').forEach(d=>d.classList.toggle('on',d.dataset.sub===k));renderEqNow()}
function renderEqNow(){
 const w=WEAPONS.find(x=>x.id===sv.w),a=ARMORS.find(x=>x.id===sv.a),sk=sv.skin&&sv.skins.includes(sv.skin)?SKINS.find(x=>x.id===sv.skin):null;
 const xa=ACCS.find(x=>x.id===sv.acc&&x.id!=='none');
 const buy=it=>!sv.own.includes(it.id)&&!(it.req&&sv.cleared<it.req)&&!it.ach&&it.cost&&sv.coins>=it.cost;
 const d={w:WEAPONS.some(buy),a:ARMORS.some(buy),x:ACCS.some(buy)};
 document.querySelectorAll('#eqSeg [data-sub]').forEach(b=>b.classList.toggle('dot',!!d[b.dataset.sub]));
 $('#eqNow').textContent='いまの装備：'+[w&&w.name,a&&a.name,xa&&xa.name,sk&&'（見た目 '+sk.name+'）'].filter(Boolean).join('・');
}
// 装備・ガチャのタブでは、拠点の立ち絵をそのまま小さく映す（着替えの結果がその場で見える）
function drawMirror(){
 const t=$('#shop').dataset.tab;if(t!=='eq'&&t!=='gacha')return;
 const c=document.querySelector(`.pane[data-pane=${t}] .mirror`),g=c.getContext('2d');
 g.clearRect(0,0,c.width,c.height);g.drawImage($('#standCv'),0,0,c.width,c.height);
}
$('#eqSeg').addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;setSub(b.dataset.sub);$('#tabc').scrollTop=0;SE.ui()});
$('#tabBar').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;audioInit();setTab(b.dataset.tab);SE.ui()});
$('#shop').addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g){setTab(g.dataset.go);if(g.dataset.sub)setSub(g.dataset.sub);SE.ui();return}
 if(e.target.closest('#homeMenuBtn')){homeMenu($('#homeMenu').hidden);SE.ui();return}
 if(!e.target.closest('#homeMenu'))homeMenu(false);
 if(e.target.closest('#zenBack')){setZen(false);SE.ui();return}
 if(e.target.closest('#misMini')){setTab('rec');SE.ui();return}
 if(e.target.closest('#homeSkin')){homeMenu(false);setTab('eq');setSub('s');SE.ui();return}
 if(e.target.closest('#bgBtn')){nextHomeBg();homeMenu(false);SE.ui();return}
 if(e.target.closest('#zenBtn')){setZen(true);SE.ui();return}
 if($('#shop').classList.contains('zen')&&e.target.closest('#homeSky')&&!e.target.closest('#standCv'))setZen(false);
});
if(IS_DEV)$('#layerSec').hidden=false;   // レイヤーの確認はテスト版だけ
setInterval(updSky,60000);
setSub('w');setTab('home');applyOpts();
