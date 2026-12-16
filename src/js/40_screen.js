// ===== 画面サイズ =====
// 転がり画像の中で「丸まった体（ツインテール・アホ毛を除く）」が占める円：中心(fx,fy)と半径fr（画像サイズ比）
const FIT_ART={fx:.5625,fy:.578,fr:.3875},FIT_OLD={fx:.53,fy:.55,fr:.27};
const fit=()=>IMG[ART.roll.base]?FIT_ART:FIT_OLD;
let W=0,H=0,U=1,dpr=1,PS=110,ES=80,ER=28,EY=0,road={l:0,r:0};
function resize(){
 dpr=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;
 cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 U=H/800;ES=Math.min(W*.22,96);ER=ES*.36;EY=H*.74;road={l:W*.09,r:W*.91};
}
new ResizeObserver(resize).observe(cv);resize();
