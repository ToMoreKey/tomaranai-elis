// ===== 終了・リザルト =====
function finish(){
 state='result';rollStop();
 {const c=$('#rArt'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(standCache)g.drawImage(standCache,0,0,586,430,0,0,586,430)}
 const m=Math.floor(R.dist/40),g0=Math.floor(R.coins);let g=0;const extra=[],pages=[];
 const relax=R.mode==='relax';
 const score=relax?0:finalScore(),rank=rankOf(score,R.mode,ST),nbs=!relax&&score>(sv.bestScore||0);if(!relax)sv.bestScore=Math.max(sv.bestScore||0,score);
 const nb=!relax&&m>sv.best;if(!relax)sv.best=Math.max(sv.best,m);
 // 累計の記録（実績・図鑑用）
 const st=sv.stat;st.runs++;st.dist+=m;st.kills+=R.kills;st.combo=Math.max(st.combo,R.maxCombo);st.winds+=R.winds;
 const next=STAGES[ST.id];
 $('#retry').textContent='もう一回転がる';
 if(relax){
  $('#rTitle').textContent='のんびりおしまい';
  $('#rMsg').textContent=`景色をめぐって ${m} m。エリスは満足そうに、まだ転がっている。`;
 }else if(R.mode==='endless'){
  const nr=m>sv.endBest;sv.endBest=Math.max(sv.endBest,m);R.newRec=nr;
  if(weekRecord(m))extra.push(`今週のベスト更新！　${m} m（先週 ${sv.week.prev} m）`);
  $('#rTitle').textContent=nr?'エンドレス新記録！':'エンドレス終了';
  $('#rMsg').textContent=`エリア${R.seg+1}「${ST.name}」まで転がった。`;
 }else if(R.clear){
  if(R.mode==='stage'){
   sv.cleared=Math.max(sv.cleared,ST.id);if(next)sv.stage=next.id;
   // ★目標
   const have=starsOf(ST.id).slice(),res={clear:1,hits:R.hits,kills:R.kills,maxCombo:R.maxCombo,winds:R.winds,bossT:R.bossT};
   STAR_GOALS[ST.id].forEach(([name,ok],i)=>{if(!have[i]&&ok(res)){have[i]=1;const b=Math.round(STAR_GOLD[i]*ST.coin);g+=b;extra.push(`★ ${name}　+${b} G`)}});
   sv.stars[ST.id]=have;
   if(next)$('#retry').textContent='次のステージへ';
   // ボス撃破後の掛け合い・エンディング（初回のみ）
   if(!sv.talk[ST.boss+'_post']){sv.talk[ST.boss+'_post']=1;pages.push(...talkPages(ST.boss,'post'))}
   if(!next&&!sv.seenED){sv.seenED=1;pages.push(...ENDING)}
  }
  if(R.daily){
   if(!sv.daily.done){const b=Math.round(R.daily.gold*ST.coin);g+=b;sv.daily.done=1;sv.daily.count++;extra.push(`デイリークリア！　+${b} G`)}
   else extra.push('デイリーは今日はクリア済み（ボーナスは1日1回）');
  }
  $('#rTitle').textContent=R.daily?'デイリークリア！':next?'ステージクリア！':'エンディング';
  $('#rMsg').textContent=R.daily?`しばり「${R.daily.mod.name}」でボスを倒した！`:next?BOSSES[ST.boss].name+`は空の彼方へ飛んでいった。「${next.name}」が解放された！`:'魔王は玉座ごと空の彼方へ。転がり続けたエリスは、ついに世界を救って……やっと止まった。おしまい！';
  if(!R.daily&&!next&&sv.cleared>=STAGES.length)extra.push('エンドレスとデイリーで、まだまだ転がれる！');
 }else{
  $('#rTitle').textContent=nb?'ベスト更新！':'ストップ！';
  $('#rMsg').textContent=(R.hp<=0?'目を回して倒れたところを、':'勢いがなくなったところを、')+(Math.random()<.5?'村の宿屋に回収された。':'行商人の馬車に回収された。');
 }
 if(!relax&&(nb||nbs))R.newRec=1;
 affAdd(R.clear?8:3,'run');   // なかよし度：遊ぶと上がる（クリアで多め）
 save();   // 進行（クリア・★・記録）はここで保存。ゴールドはミニゲームのあとで足す
 const bonusG=g,sBonus=Math.floor(score/200);
 const settle=(mult,js={jump:0,nice:0})=>{
  const run=Math.round(g0*mult),total=run+sBonus+bonusG;sv.coins+=total;
  const head=relax?[`のんびりのゴールド　+${run} G`]:[`つみあげ大ジャンプ ×${mult}　${g0} → ${run} G`,`スコアボーナス（${score.toLocaleString()}÷200）　+${sBonus} G`];
  // ミッション（のんびりは対象外）
  if(!relax){const ms={dist:m,kills:R.kills,coins:g0,combo:R.maxCombo,score,nohit:R.nohitD===null?m:Math.floor(R.nohitD),jump:js.jump,nears:R.nears,pu:R.puGot,winds:R.windsAll||0,nice:js.nice,boss:R.clear?1:0};
   for(const q of misUpdate(ms))extra.push(q.rank?`🎖 ${q.text}　+${q.gold} G`:`ミッション達成「${q.text}」　+${q.gold} G`)}
  lastShare={st:ST,m,score,rank:relax?'-':rank[0],kills:R.kills,gold:total,title:$('#rTitle').textContent,where:R.mode==='endless'?`エンドレス エリア${R.seg+1}「${ST.name}」`:relax?'のんびりモード':`ステージ${ST.id}「${ST.name}」`};
  {const dc=dexComplete();if(dc)extra.push(dc)}
  for(const a of checkAch())extra.push(`実績「${a.name}」　+${a.gold} G${a.acc?'・小物「'+ACCS.find(x=>x.id===a.acc).name+'」':''}`);
  save();
  $('#rScore').innerHTML=relax?'':`<b>${score.toLocaleString()}</b> pt　<span class="rk" style="background:${rank[2]}">${rank[0]}</span>${nbs?'<em>スコア自己ベスト！</em>':''}`;
  $('#rDist').textContent=m;$('#rKill').textContent=R.kills;$('#rCoin').textContent=total;$('#rBest').textContent=R.mode==='endless'?sv.endBest:sv.best;
  extra.unshift(...head);finishShow(extra);
 };
 const mini=()=>{if(g0>0&&!relax)playMini({m,g:g0,rank,kills:R.kills},settle);else settle(1)};
 if(pages.length)playStory(pages,mini);else mini();
}
function finishShow(extra){
 state='result';
 $('#rBestL').textContent=R.mode==='endless'?'エンドレス記録 (m)':'ベスト記録 (m)';
 $('#rExtra').innerHTML=extra.map(x=>`<li>${x}</li>`).join('');$('#rExtra').hidden=!extra.length;
 $('#result').classList.add('on');resultFx(R.newRec||R.clear);if(R.clear)setTimeout(()=>SE.clear(),150);if(extra.length>2)setTimeout(()=>SE.ach(),700);
}
