// ===== 入力（相対ドラッグ）=====
let drag=null;
const clampX=x=>Math.max(road.l+ER*.4,Math.min(road.r-ER*.4,x));
cv.addEventListener('pointerdown',e=>{if(state!=='run')return;cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,sx:e.clientX,x0:R.tx}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const nx=clampX(drag.x0+(e.clientX-drag.sx)*1.2);if(R.tut)R.tut.moved+=Math.abs(nx-R.tx);R.tx=nx});
const up=e=>{if(drag&&drag.id===e.pointerId)drag=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
let DEBUG_HIT=false;try{DEBUG_HIT=location.hash==='#hitbox'}catch(e){}
addEventListener('hashchange',()=>{DEBUG_HIT=location.hash==='#hitbox'});
const keys={};addEventListener('keydown',e=>{keys[e.key]=1});addEventListener('keyup',e=>{keys[e.key]=0});
