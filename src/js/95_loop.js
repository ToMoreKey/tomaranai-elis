// ===== ループ =====
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop); // 先に次のフレームを予約（途中でエラーが出ても画面が止まらないように）
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state==='run'){
  {const ox=R.tx;if(keys.ArrowLeft)R.tx=clampX(R.tx-W*1.1*dt);if(keys.ArrowRight)R.tx=clampX(R.tx+W*1.1*dt);if(R.tut)R.tut.moved+=Math.abs(R.tx-ox)}
  if(R.cut){R.cut.t+=dt;if(R.cut.t>R.cut.dur)R.cut=null}
  step(R.cut?dt*.3:dt)}
 if(state==='mini'&&MG)stepMini(dt);
 render();
 if(state==='shop'){drawPreview(now);drawStand(now,dt)}
}
compose();renderShop();
{const b=$('#start');b.disabled=true;b.textContent='読み込み中…';
 loadArt().then(()=>{compose();renderShop();toastAch(checkAch());renderShop();b.disabled=false;b.textContent='つまずいて出発！'})}
requestAnimationFrame(loop);
