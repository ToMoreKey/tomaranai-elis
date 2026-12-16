// ===== 終了・リザルト =====
function finish(){
 state='result';rollStop();if(R.clear)setTimeout(()=>SE.clear(),150);
 {const c=$('#rArt'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(standCache)g.drawImage(standCache,0,0,566,430,0,0,566,430)}
 const m=Math.floor(R.dist/40),g=Math.floor(R.coins);
 sv.coins+=g;const nb=m>sv.best;sv.best=Math.max(sv.best,m);save();
 const next=STAGES[ST.id];
 if(R.clear){sv.cleared=Math.max(sv.cleared,ST.id);if(next)sv.stage=next.id;save();
  $('#rTitle').textContent='ステージクリア！';
  $('#rMsg').textContent=next?BOSSES[ST.boss].name+`は空の彼方へ飛んでいった。「${next.name}」が解放された！`:'魔王は玉座ごと空の彼方へ。転がり続けたエリスは、ついに世界を救って……やっと止まった。おしまい！';
  if(!next)$('#rTitle').textContent='エンディング';
  $('#retry').textContent=next?'次のステージへ':'もう一回転がる';
 }else{
  $('#rTitle').textContent=nb?'ベスト更新！':'ストップ！';
  $('#rMsg').textContent=(R.hp<=0?'目を回して倒れたところを、':'勢いがなくなったところを、')+(Math.random()<.5?'村の宿屋に回収された。':'行商人の馬車に回収された。');
  $('#retry').textContent='もう一回転がる';
 }
 $('#rDist').textContent=m;$('#rKill').textContent=R.kills;$('#rCoin').textContent=g;$('#rBest').textContent=sv.best;
 $('#result').classList.add('on');
}
