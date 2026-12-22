// ===== ループ =====
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop); // 先に次のフレームを予約（途中でエラーが出ても画面が止まらないように）
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(AU.ctx&&AU.ctx.state==='running'){const want=bgmForState();if(want&&want!==BG.name)playBGM(want)}
 syncPauseBtn();
 if(state==='run'&&FX.stop>0){FX.stop-=dt}  // ヒットストップ：一瞬だけ止める
 else if(state==='run'){
  {const ox=R.tx;if(keys.ArrowLeft)R.tx=clampX(R.tx-W*1.1*dt);if(keys.ArrowRight)R.tx=clampX(R.tx+W*1.1*dt);if(R.tut)R.tut.moved+=Math.abs(R.tx-ox)}
  if(R.cut){R.cut.t+=dt;if(R.cut.t>R.cut.dur)R.cut=null}
  step(R.cut?dt*.3:dt)}
 if(state==='mini'&&MG)stepMini(dt);
 render(dt);
 if(state==='shop'){drawPreview(now);drawStand(now,dt);drawMirror()}
}
compose();renderShop();
{const b=$('#start');b.disabled=true;b.textContent='読み込み中…';
 loadArt(true).then(()=>{loadArt(false).then(()=>{compose();standDirty=true;if(state==='shop')renderShop()});compose();renderShop();toastAch(checkAch());renderShop();b.disabled=false;b.textContent='つまずいて出発！';setTimeout(()=>{if(state==='shop'&&!$('#story').classList.contains('on'))checkLogin()},600)})}
document.querySelectorAll('.ver').forEach(el=>{if(el.textContent.startsWith('__'))el.textContent='手元ビルド'});
requestAnimationFrame(loop);
