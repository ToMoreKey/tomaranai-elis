// ===== 遊び心地と続ける理由：一時停止・音量・手触り・パワーアップ・ミッション・復活・ログインボーナス・シェア・景色・のんびり =====

// ---------- 音量（拠点の設定と一時停止メニューの両方にあるスライダー）----------
function syncVols(){document.querySelectorAll('[data-vol]').forEach(el=>{el.value=Math.round((sv.opt[el.dataset.vol]??.5)*100)})}
document.addEventListener('input',e=>{const el=e.target.closest&&e.target.closest('[data-vol]');if(!el)return;
 sv.opt[el.dataset.vol]=el.value/100;audioInit();if(el.dataset.vol==='sev')seApplyVol();else bgmApplyVol();syncVols()});
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-vol]');if(!el)return;save();if(el.dataset.vol==='sev')SE.coin()});
syncVols();

// ---------- 一時停止（ボタン・アプリの切り替えで自動）----------
function pauseGame(){if(state!=='run')return;state='pause';rollStop();bgmDuck(1);syncVols();$('#pauseOv').classList.add('on');$('#pauseBtn').classList.remove('on')}
function resumeGame(){if(state!=='pause')return;$('#pauseOv').classList.remove('on');state='run';last=performance.now();audioInit();rollStart();bgmDuck(0);$('#pauseBtn').classList.add('on')}
$('#pauseBtn').addEventListener('click',e=>{e.stopPropagation();audioInit();pauseGame()});
$('#resumeBtn').addEventListener('click',()=>{SE.ui();resumeGame()});
$('#quitBtn').addEventListener('click',()=>{$('#pauseOv').classList.remove('on');bgmDuck(0);state='run';finish()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pauseGame();if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend().catch(()=>{})}
 else if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{})});
addEventListener('blur',()=>pauseGame());
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(state==='run')pauseGame();else if(state==='pause')resumeGame()}});
// ラン中だけ一時停止ボタンを出す
function syncPauseBtn(){$('#pauseBtn').classList.toggle('on',state==='run'&&!!R&&R.intro<=0&&R.end<=0)}

// ---------- 手触り：画面の揺れ・ヒットストップ・ゴールドの吸い込み ----------
const FX={shake:0,amp:0,stop:0};
function shake(amp,t){if(sv.opt.shake===0)return;   // 設定「画面の揺れ」OFF
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)amp*=.3;FX.amp=Math.max(FX.amp*(FX.shake>0?1:0),amp);FX.shake=Math.max(FX.shake,t)}
function hitstop(t){FX.stop=Math.max(FX.stop,t)}
function shakeOffset(dt){if(FX.shake<=0)return[0,0];FX.shake=Math.max(0,FX.shake-dt);const k=FX.amp*Math.min(1,FX.shake*6);return[(Math.random()*2-1)*k,(Math.random()*2-1)*k]}
// 拾ったゴールドが右上の所持金へ飛んでいく
function coinFly(x,y){if(R)R.parts.push({x,y,vx:0,vy:0,t:0,life:.45,c:'#ffd23f',r:5,hud:{x0:x,y0:y}})}
function stepHudParts(){for(const p of R.parts)if(p.hud){const k=Math.min(1,p.t/p.life),e=k*k;p.x=p.hud.x0+(W-44-p.hud.x0)*e;p.y=p.hud.y0+(26-p.hud.y0)*e-Math.sin(k*Math.PI)*40;p.vx=p.vy=0;if(k>=1)R.coinPop=.18}}
// 速いときの風の線
function drawSpeedLines(){if(!R||R.v<D.top*.92||R.end>0)return;const k=Math.min(1,(R.v-D.top*.92)/(D.top*.4));ctx.save();ctx.strokeStyle=`rgba(255,255,255,${.25+.35*k})`;ctx.lineWidth=2;
 for(let i=0;i<10;i++){const x=(i*97+R.t*37)%W,y=((i*173+R.scroll*1.6)%(H+200))-100;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+40+60*k);ctx.stroke()}ctx.restore()}

// ---------- 道中のパワーアップ ----------
const PU={
 magnet:{name:'コイン磁石',short:'磁石',t:9,c:'#ff6b6b',w:3},
 shield:{name:'シールド',short:'盾',t:20,c:'#5cc8ff',w:3},
 x2:{name:'コイン2倍',short:'×2',t:10,c:'#ffd23f',w:3},
 giant:{name:'ころころ大玉',short:'大玉',t:5,c:'#c77dff',w:2}};
function puPick(){const all=Object.entries(PU),tot=all.reduce((n,[,p])=>n+p.w,0);let r=Math.random()*tot;for(const[k,p]of all){if((r-=p.w)<0)return k}return'magnet'}
function getPU(k,x,y){
 const p=PU[k];R.pu[k]=p.t;R.puGot++;if(k==='shield')R.shield=1;
 txt(x,y-10,p.name+'！',p.c,24);burst(x,y,p.c,14,260);tone(660,.08,'square',.12,1.6);tone(990,.14,'square',.1,1.3,.07);vib(25);
 if(k==='giant'){R.v=Math.max(R.v,D.top*1.15);shake(4,.2)}
}
function stepPU(dt){for(const k in R.pu){R.pu[k]=Math.max(0,R.pu[k]-dt);if(k==='shield'&&R.pu.shield<=0)R.shield=0}}
// シールドで防いだら true
function useShield(){if(!R.shield)return false;R.shield=0;R.pu.shield=0;R.inv=1;txt(R.ex,EY-ES*.6,'シールドで防いだ！','#5cc8ff',22);burst(R.ex,EY,'#5cc8ff',16,300);shake(5,.15);tone(880,.12,'triangle',.15,.6);return true}
function drawPU(o){
 const p=PU[o.type],r=o.r,b=Math.sin(R.t*5+o.x)*3;ctx.translate(0,b);
 const g=ctx.createRadialGradient(0,0,r*.2,0,0,r*1.5);g.addColorStop(0,p.c+'88');g.addColorStop(1,p.c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.5,0,7);ctx.fill();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
 ctx.fillStyle=p.c;ctx.strokeStyle=INK;ctx.lineWidth=2.5;
 if(o.type==='magnet'){ctx.lineWidth=r*.28;ctx.strokeStyle=p.c;ctx.beginPath();ctx.arc(0,-r*.05,r*.42,Math.PI,0,true);ctx.stroke();ctx.fillStyle='#ddd';ctx.fillRect(-r*.56,-r*.1,r*.28,r*.3);ctx.fillRect(r*.28,-r*.1,r*.28,r*.3)}
 else if(o.type==='shield'){ctx.beginPath();ctx.moveTo(0,-r*.6);ctx.lineTo(r*.5,-r*.4);ctx.quadraticCurveTo(r*.48,r*.3,0,r*.62);ctx.quadraticCurveTo(-r*.48,r*.3,-r*.5,-r*.4);ctx.closePath();ctx.fill();ctx.stroke()}
 else if(o.type==='x2'){ctx.font=`800 ${Math.round(r*.95)}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeText('×2',0,r*.05);ctx.fillText('×2',0,r*.05)}
 else{star(ctx,0,0,r*.62,p.c,0)}
}
// 効き目の残り（ハートの下）
function drawPUHud(){
 let x=64;const y=106;
 for(const k in PU){if(!(R.pu[k]>0))continue;const p=PU[k],f=R.pu[k]/p.t;
  ctx.fillStyle='#0006';ctx.beginPath();ctx.roundRect(x,y-14,62,28,10);ctx.fill();
  ctx.fillStyle=p.c;ctx.beginPath();ctx.roundRect(x+2,y+8,58*f,4,2);ctx.fill();
  ctx.font='800 13px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(p.short,x+31,y-2);x+=68}
}
// 大玉・シールド中のエリスのまわり
function drawPUAura(){
 if(R.pu.giant>0){const r=ER*(1.55+.08*Math.sin(R.t*14)),g=ctx.createRadialGradient(R.ex,EY,ER*.6,R.ex,EY,r);g.addColorStop(0,'#c77dff00');g.addColorStop(.7,'#c77dff66');g.addColorStop(1,'#ff8fb800');ctx.fillStyle=g;ctx.beginPath();ctx.arc(R.ex,EY,r,0,7);ctx.fill();
  if(Math.random()<.5)R.parts.push({x:R.ex+rnd(-ER,ER),y:EY+rnd(-ER,ER),vx:rnd(-60,60),vy:rnd(40,140),t:0,life:.4,c:Math.random()<.5?'#fff':'#ffd23f',r:3})}
 if(R.shield){ctx.save();ctx.strokeStyle='#5cc8ffcc';ctx.lineWidth=4;ctx.setLineDash([8,6]);ctx.lineDashOffset=-R.t*30;ctx.beginPath();ctx.arc(R.ex,EY,ER*1.3,0,7);ctx.stroke();ctx.restore()}
}

// ---------- ミッション（いつも3つ。3つ達成ごとにランクが上がり、ゴールド倍率が上がる）----------
// run：1回のランの値で判定 ／ add：毎回足していく
const MIS_POOL=[
 {id:'dist',run:1,n:r=>250+r*100,t:n=>`1回のランで ${n} m 転がる`,v:s=>s.dist},
 {id:'kills',run:1,n:r=>12+r*4,t:n=>`1回のランで敵を ${n} 体吹き飛ばす`,v:s=>s.kills},
 {id:'coins',run:1,n:r=>60+r*40,t:n=>`1回のランで ${n} G 拾う（ジャンプ前）`,v:s=>s.coins},
 {id:'combo',run:1,n:r=>5+r,t:n=>`${n} コンボを出す`,v:s=>s.combo},
 {id:'score',run:1,n:r=>3000+r*2500,t:n=>`1回のランで ${n.toLocaleString()} 点`,v:s=>s.score},
 {id:'nohit',run:1,n:r=>80+r*40,t:n=>`ダメージを受けずに ${n} m 転がる`,v:s=>s.nohit},
 {id:'jump',run:1,n:r=>150+r*50,t:n=>`つみあげ大ジャンプで ${n} m 飛ぶ`,v:s=>s.jump},
 {id:'near',add:1,n:r=>4+r*2,t:n=>`ギリギリ回避を合計 ${n} 回`,v:s=>s.nears},
 {id:'pu',add:1,n:r=>3+r,t:n=>`パワーアップを合計 ${n} 個拾う`,v:s=>s.pu},
 {id:'wind',add:1,n:r=>3+r,t:n=>`追い風・トロッコに合計 ${n} 回乗る`,v:s=>s.winds},
 {id:'nice',add:1,n:r=>4+r*2,t:n=>`ジャンプの「ナイス！」を合計 ${n} 回`,v:s=>s.nice},
 {id:'boss',add:1,n:r=>1+Math.floor(r/4),t:n=>`ボスを合計 ${n} 回倒す`,v:s=>s.boss}];
const misRank=()=>1+Math.floor((sv.mis.done||0)/3);
const misMult=()=>Math.min(2,1+.05*(misRank()-1));
function misNew(except){const r=misRank(),ids=new Set(except);const pool=MIS_POOL.filter(m=>!ids.has(m.id));const m=pool[Math.floor(Math.random()*pool.length)];return{id:m.id,n:m.n(r),p:0}}
function misEnsure(){if(!sv.mis)sv.mis={done:0,slots:[]};while(sv.mis.slots.length<3)sv.mis.slots.push(misNew(sv.mis.slots.map(s=>s.id)))}
// ラン（とジャンプ）の結果でミッションを進める。達成したものを返す
function misUpdate(st){
 misEnsure();const got=[];
 sv.mis.slots=sv.mis.slots.map(sl=>{const m=MIS_POOL.find(q=>q.id===sl.id);if(!m)return misNew([]);
  const v=m.v(st)||0;sl.p=m.add?sl.p+v:Math.max(sl.p,v);
  if(sl.p>=sl.n){const r=misRank(),gold=40*r;sv.coins+=gold;sv.mis.done++;got.push({text:m.t(sl.n),gold});
   if(sv.mis.done%3===0){const b=150*misRank();sv.coins+=b;got.push({text:`ミッションランク ${misRank()} に上がった！（ゴールド×${misMult().toFixed(2)}）`,gold:b,rank:1})}
   return null}
  return sl}).filter(Boolean);
 misEnsure();return got;
}
function renderMis(){
 misEnsure();$('#misRank').textContent=`ランク ${misRank()}・ゴールド×${misMult().toFixed(2)}・次のランクまであと ${3-(sv.mis.done%3)} 個`;
 $('#misList').innerHTML='<div class="mis">'+sv.mis.slots.map(sl=>{const m=MIS_POOL.find(q=>q.id===sl.id);const p=Math.min(sl.n,Math.floor(sl.p));
  return`<div><b><span>${m.t(sl.n)}</span><span>${m.run?(p?'最高 ':'')+p.toLocaleString():p.toLocaleString()} / ${sl.n.toLocaleString()}</span></b><div class="bar"><span style="width:${p/sl.n*100}%"></span></div></div>`}).join('')+'</div>';
}

// ---------- 復活（1回のランで1回だけ、ゴールドを払ってその場から）----------
const reviveCost=()=>R.mode==='endless'?100+60*(R.seg+1):80+60*ST.id;
function offerRevive(){
 if(R.revived||R.tut||R.mode==='relax'||sv.coins<reviveCost())return false;
 state='revive';rollStop();bgmDuck(1);$('#pauseBtn').classList.remove('on');
 $('#reviveTxt').innerHTML=`${R.hp<=0?'目を回しちゃった…':'勢いがなくなっちゃった…'}<br><b>${reviveCost()} G</b> で、ハート全回復・勢いを取り戻して続きから（このランで1回だけ）。<br><small>所持金 ${sv.coins} G</small>`;
 $('#reviveOv').classList.add('on');return true;
}
$('#reviveYes').addEventListener('click',()=>{
 sv.coins-=reviveCost();save();R.revived=1;R.hp=R.hpMax;R.v=Math.max(R.v,D.top*.75);R.inv=2.2;
 for(const o of R.objs)if(HAZ.has(o.k)&&o.y<EY+ER&&o.y>-H){o.dead=1;burst(o.x,o.y,'#fff',6,160)}
 $('#reviveOv').classList.remove('on');state='run';last=performance.now();rollStart();bgmDuck(0);
 txt(R.ex,EY-ES*.8,'復活！','#ffd23f',34);SE.heal();SE.trip();shake(6,.3);
});
$('#reviveNo').addEventListener('click',()=>{
 $('#reviveOv').classList.remove('on');state='run';last=performance.now();bgmDuck(0);R.revived=1;
 R.end=1.2;txt(R.ex,EY-ES,'ストップ…','#fff',30);SE.stop();
});

// ---------- ログインボーナス（7日で1周。1日でも空くと1日目から）----------
const LOGIN_GOLD=[100,150,200,250,300,400,1000];
const dayStr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function checkLogin(){
 if(!sv.tut)return; // チュートリアルが終わってから
 const now=new Date(),td=dayStr(now),y=new Date(now);y.setDate(y.getDate()-1);
 sv.login=sv.login||{last:'',streak:0};if(sv.login.last===td)return;
 sv.login.streak=sv.login.last===dayStr(y)?sv.login.streak%7+1:1;sv.login.last=td;
 const day=sv.login.streak,g=LOGIN_GOLD[day-1];sv.coins+=g;save();renderShop();
 panel('ログインボーナス',`<p style="margin:0 0 10px;text-align:center;font-weight:800">${day}日目！ <span style="color:var(--pink)">+${g} G</span></p><div class="dex" style="grid-template-columns:repeat(4,minmax(0,1fr))">`+
  LOGIN_GOLD.map((v,i)=>`<button disabled style="${i<day?'background:#fff6d6;border-color:#ffd23f;':''}${i===day-1?'outline:3px solid var(--pink);':''}opacity:1"><b>${i+1}日目</b>${i<day?'✓ ':''}${v} G</button>`).join('')+
  `</div><p class="note" style="margin:10px 0 0">毎日ひらくと少しずつ増えて、7日目は ${LOGIN_GOLD[6]} G。1日でも空くと1日目にもどります。</p>`);
 SE.ach();
}

// ---------- 記録を画像で保存・シェア ----------
let lastShare=null;
async function makeShareImage(){
 const s=lastShare;if(!s)return null;const[c,g]=cv2d(1080,1350),st=s.st,bg=st.bg;
 const gr=g.createLinearGradient(0,0,0,1350);gr.addColorStop(0,bg[1]);gr.addColorStop(1,bg[0]);g.fillStyle=gr;g.fillRect(0,0,1080,1350);
 g.fillStyle=bg[2];g.beginPath();g.moveTo(380,0);g.lineTo(700,0);g.lineTo(1180,1350);g.lineTo(-100,1350);g.closePath();g.fill();
 if(standCache)g.drawImage(standCache,40,330,586*1.02,1000*1.02);
 const out=(t,x,y,size,col='#fff',al='left')=>{g.font=`800 ${size}px "M PLUS Rounded 1c",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle='#3b2b40';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
 out('止まらないエリス！',540,110,92,'#ffd23f','center');
 out(s.title,540,215,56,'#fff','center');
 const rows=[['ころがった距離',s.m+' m'],['スコア',s.score.toLocaleString()+' pt'],['ランク',s.rank],['吹き飛ばした敵',s.kills+' 体'],['かせいだゴールド',s.gold+' G']];
 rows.forEach(([k,v],i)=>{out(k,610,420+i*150,40,'#fff');out(v,1040,480+i*150,64,i===2?'#ff5c8a':'#ffd23f','right')});
 out(s.where,540,1240,38,'#fff','center');
 out(location.hostname.endsWith('github.io')?location.href.replace(/[#?].*$/,''):'', 540,1300,26,'#fff','center');
 return new Promise(res=>c.toBlob(res,'image/png'));
}
$('#shareBtn').addEventListener('click',async()=>{
 SE.ui();const blob=await makeShareImage();if(!blob)return;
 const file=new File([blob],'elis_record.png',{type:'image/png'}),text=`止まらないエリス！で ${lastShare.m} m 転がって ${lastShare.score.toLocaleString()} 点（ランク${lastShare.rank}）！`;
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='elis_record.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 toast('画像を保存しました');
});

// ---------- 景色の変化（エンドレス・のんびり）：昼→夕方→夜→朝、ときどき雨・雪・花びら ----------
const TOD_LEN=1600; // m で1日
function todOf(){const p=(R.dist/40%TOD_LEN)/TOD_LEN;return p}
function weatherFor(seg){return['','','rain','petal','snow',''][seg%6]}
function drawSky(){
 if(!R||(R.mode!=='endless'&&R.mode!=='relax')||ST.id===3)return;
 const p=todOf();let col=null,a=0;
 if(p>.42&&p<.55){col='255,120,60';a=.2*Math.sin((p-.42)/.13*Math.PI)}
 else if(p>=.55&&p<.9){col='18,20,70';a=.42*Math.min(1,(p-.55)/.06,(.9-p)/.06)}
 else if(p>=.9){col='255,170,200';a=.14*Math.sin((p-.9)/.1*Math.PI)}
 if(col&&a>0){ctx.fillStyle=`rgba(${col},${a})`;ctx.fillRect(0,0,W,H);
  if(col==='18,20,70'){ctx.fillStyle=`rgba(255,255,255,${a*1.6})`;for(let i=0;i<30;i++){const x=(i*131)%W,y=((i*211+R.scroll*.15)%H);ctx.fillRect(x,y,2,2)}
   const gl=ctx.createRadialGradient(R.ex,EY,ER,R.ex,EY,ER*4);gl.addColorStop(0,`rgba(255,240,200,${a*.6})`);gl.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(R.ex,EY,ER*4,0,7);ctx.fill()}}
 const w=R.weather;if(!w)return;ctx.save();
 for(let i=0;i<(w==='rain'?60:34);i++){const sx=(i*67.3)%W,sy=(i*151.7+R.t*(w==='rain'?900:w==='snow'?70:110)+R.scroll*.6)%(H+40)-20,x=(sx+(w==='rain'?-sy*.2:Math.sin(R.t*1.5+i)*18)+W)%W;
  if(w==='rain'){ctx.strokeStyle='rgba(200,225,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,sy);ctx.lineTo(x-4,sy+16);ctx.stroke()}
  else if(w==='snow'){ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(x,sy,2.4,0,7);ctx.fill()}
  else{ctx.fillStyle='rgba(255,170,200,.8)';ctx.beginPath();ctx.ellipse(x,sy,4,2.4,R.t+i,0,7);ctx.fill()}}
 ctx.restore();
}

// ---------- 拠点の表示に足す ----------
function renderQuality(){renderMis();syncVols()}

// ---------- ホーム画面に追加（PWA）----------
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('#installBtn').hidden=false});
$('#installBtn').addEventListener('click',async()=>{if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;$('#installBtn').hidden=true});
{const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(ios&&!standalone){$('#installNote').hidden=false;$('#installNote').textContent='ホーム画面に置くには：Safari の共有ボタン →「ホーム画面に追加」。オフラインでも遊べます。'}}
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io')&&!/[?&]nosw\b/.test(location.search)){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
