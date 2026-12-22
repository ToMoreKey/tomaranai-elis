// ===== クオリティ向上：道中の山場・フィーバー・ゴール演出・景色の層・感情マーク・ステージ名・リザルト演出・
// ホームのセリフ・なかよし度・ホーム背景・★目標の表示・週間ベスト・図鑑コンプ・強化ガイド・設定 =====

// ---------- 道中の山場（ステージ・デイリーで1回。ボスまでの55%地点）----------
const EVENTS={1:{name:'スライムの大行進！',rows:6},2:{name:'牛の大移動！',rows:4},3:{name:'落石ラッシュ！',rows:5},4:{name:'衛兵のパレード！',rows:5},5:{name:'インプの大群！',rows:6}};
const EVENT_GOLD=30;   // のりきったボーナス（×ステージのゴールド倍率）
function eventRow(n,lx,gap){
 if(R.mode==='endless'||R.mode==='relax'||R.tut||R.boss)return false;
 const ml=(R.dist-R.d0)/40;
 if(!R.ev&&!R.evDone&&ml>=ST.bossAt*.55){R.ev={left:EVENTS[ST.id].rows,hits:R.hits};cutin(EVENTS[ST.id].name,'#ff8a3d');SE.warn();R.next+=gap(1);return true}
 if(!R.ev)return false;
 const lanes=[...Array(n).keys()].sort(()=>Math.random()-.5),id=ST.id;
 if(id===1||id===5){const k=id===1?'slime':'imp';for(let j=0;j<3;j++)R.objs.push(mkObj(k,lx(lanes[j]),-40-j*14*U));
  for(let c=0;c<3;c++)R.objs.push({k:'coin',x:lx(lanes[3]),y:-40-c*36*U,r:ES*.14})}
 else if(id===2){const dir=R.ev.left%2?1:-1,sp=rnd(95,125)*W/390;
  for(let j=0;j<3;j++)R.objs.push({k:'cow',x:(dir>0?-40:W+40)-dir*j*ES*.95,y:-50,r:ES*.32,vx2:dir*sp,dir});
  R.objs.push(mkObj('slime',lx(lanes[0]),-60))}
 else if(id===3){const hole=lanes[0];for(let i=0;i<n;i++)if(i!==hole)R.objs.push(mkObj('rock',lx(i),-40));
  for(let c=0;c<3;c++)R.objs.push({k:'coin',x:lx(hole),y:-40-c*36*U,r:ES*.14})}
 else{for(let j=0;j<3;j++)R.objs.push(mkObj('guard',lx(lanes[j]),-40))}
 R.ev.left--;R.next+=gap(id===2||id===3?1.1:.8);
 if(R.ev.left<=0){R.evDone=1;R.evBonusAt=R.dist+H*1.1;R.evHits=R.ev.hits;R.ev=null}
 return true;
}

// ---------- フィーバー（10コンボごと・6秒。敵のゴールド2倍）----------
const FEVER_T=6;
function feverCheck(){if(R.mode==='relax'||R.combo<10||R.combo%10)return;
 const first=!(R.fever>0);R.fever=FEVER_T;if(first){cutin('フィーバー！','#ff4fd8');tone(988,.1,'square',.1,1.4);tone(1319,.14,'square',.1,1.4,.1);vib([20,30,20])}}
const feverMul=()=>R&&R.fever>0?2:1;

// ---------- 毎フレーム（ラン中）----------
function polishStep(dt){
 if(R.fever>0)R.fever=Math.max(0,R.fever-dt);
 if(R.evBonusAt&&R.dist>=R.evBonusAt){R.evBonusAt=0;const b=Math.round(EVENT_GOLD*ST.coin*D.mult*(R.hits===R.evHits?2:1));R.coins+=b;
  txt(W/2,H*.36,R.hits===R.evHits?'ノーダメージでのりきった！':'のりきった！','#ffd23f',26);txt(W/2,H*.36+30,'+'+b+' G','#fff',22);SE.ach&&SE.ach()}
 // 感情マーク：被弾で汗、速いときはキラキラ、5コンボごとに音符
 if(R.hits!==(R.emoH||0)){R.emoH=R.hits;R.emo={k:'sweat',t:0}}
 else if(R.combo>=5&&R.combo%5===0&&R.combo!==R.emoC){R.emoC=R.combo;R.emo={k:'note',t:0}}
 else if(!R.emo&&R.v>=D.top*.95&&R.end<=0&&Math.random()<dt*.6)R.emo={k:'spark',t:0};
 if(R.emo){R.emo.t+=dt;if(R.emo.t>1.1)R.emo=null}
 // ゴール：ボスを倒したら、城門などを突き破って締める（エンドレス以外）
 if(R.clear&&R.end>0&&!R.gateBroke&&R.mode!=='endless'){const t=GOAL_T-R.end;if(t>=1.55){R.gateBroke=1;gateBreak()}}
}
const GOAL_T=3.2;   // ボス撃破後の余韻（秒）。この間に門が来て、エリスが突き破る

// ---------- ゴールの門 ----------
const GATES={1:['#a7784a','#7a5634','村の門'],2:['#c9a46a','#8a6b3c','街道の関所'],3:['#7d6f63','#4e443c','鉱山の出口'],4:['#d8cfbf','#9c8f78','王都の城門'],5:['#5b3d78','#2d1d3e','魔王城の扉']};
function gateY(){const t=GOAL_T-R.end;return -ES*2+Math.min(1,Math.max(0,(t-.6)/.95))*(EY+ES*2-ES*.9)}
function drawGate(){
 if(!(R.clear&&R.mode!=='endless'&&R.end>0)||R.gateBroke)return;const t=GOAL_T-R.end;if(t<.6)return;
 const[c1,c2,name]=GATES[ST.id]||GATES[1],y=gateY(),l=road.l-ES*.2,r=road.r+ES*.2,h=ES*1.5,pw=ES*.55;
 ctx.save();ctx.lineWidth=4;ctx.strokeStyle=INK;ctx.lineJoin='round';
 ctx.fillStyle=c2;ctx.fillRect(l,y-h,pw,h*1.15);ctx.strokeRect(l,y-h,pw,h*1.15);ctx.fillRect(r-pw,y-h,pw,h*1.15);ctx.strokeRect(r-pw,y-h,pw,h*1.15);
 ctx.fillStyle=c1;ctx.beginPath();ctx.roundRect(l+pw,y-h*.85,r-l-2*pw,h,10);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#0004';for(let i=1;i<5;i++){const x=l+pw+(r-l-2*pw)*i/5;ctx.beginPath();ctx.moveTo(x,y-h*.8);ctx.lineTo(x,y+h*.1);ctx.stroke()}
 ctx.fillStyle=c2;ctx.beginPath();ctx.roundRect(l-6,y-h*1.15,r-l+12,h*.32,8);ctx.fill();ctx.strokeStyle=INK;ctx.stroke();
 ctx.font='800 16px "M PLUS Rounded 1c",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(name,W/2,y-h*.99);
 ctx.restore();
}
function gateBreak(){const[c1,c2]=GATES[ST.id]||GATES[1],y=EY-ES*.9;
 for(let i=0;i<26;i++){const a=-Math.PI*rnd(.1,.9);R.parts.push({x:rnd(road.l,road.r),y:y+rnd(-ES*.6,ES*.3),vx:Math.cos(a)*rnd(200,520)*(Math.random()<.5?-1:1),vy:Math.sin(a)*rnd(300,700),t:0,life:rnd(.7,1.2),c:Math.random()<.5?c1:c2,r:rnd(5,10)})}
 shake(12,.45);hitstop(.12);txt(W/2,y-ES*.6,'ドーーン！','#fff',40);cutin('止まらなーい！','#ff5c8a');SE.kill();vib([40,40,80])}

// ---------- 景色の層（道の上をゆっくり流れる雲の影・花びら・砂ぼこり・紙吹雪・火の粉）----------
function drawAmbient(){
 const s=R?R.scroll:0,t=R?R.t:performance.now()/1000,id=ST.id;ctx.save();
 if(id!==3){ctx.fillStyle=id===5?'rgba(20,0,30,.18)':'rgba(30,40,60,.10)';   // 雲の影：地面より遅く流れて奥行きが出る
  for(let i=0;i<4;i++){const y=((i*260+s*.45)%(H+360))-180,x=((i*173+t*12)%(W+300))-150;ctx.beginPath();ctx.ellipse(x,y,W*.32,H*.07,0,0,7);ctx.fill()}}
 const pc=id===2?['#ffd1e6','#fff']:id===3?['#c8b89a','#8f7f66']:id===4?['#ff8fb8','#8fd3ff','#ffd23f','#b9e58a']:id===5?['#ffb02e','#ff6a3d']:['#fff6c8','#d9f2b0'];
 for(let i=0;i<14;i++){const sp=id===5?-.25:.7,y=((i*83+s*sp+t*(id===5?-40:8))%(H+40)+H+40)%(H+40)-20,x=(i*61+Math.sin(t*.8+i)*18+W)%W;
  ctx.globalAlpha=id===3?.35:.55;ctx.fillStyle=pc[i%pc.length];ctx.beginPath();
  if(id===4)ctx.fillRect(x,y,5,8);else ctx.ellipse(x,y,id===5?2.5:3.5,id===5?2.5:2.2,t+i,0,7);ctx.fill()}
 ctx.restore();
}

// ---------- 感情マーク（転がっているエリスの頭の上）----------
function drawEmo(){
 if(!R.emo||R.end>0&&!R.clear)return;const e=R.emo,k=Math.min(1,e.t*5),a=Math.min(1,(1.1-e.t)*4),x=R.ex+ER*.9,y=EY-ER*1.7-e.t*14;
 ctx.save();ctx.globalAlpha=a;ctx.lineWidth=3;ctx.strokeStyle=INK;
 if(e.k==='sweat'){ctx.fillStyle='#8fd3ff';ctx.beginPath();ctx.moveTo(x,y-10*k);ctx.quadraticCurveTo(x+8*k,y+2,x,y+7*k);ctx.quadraticCurveTo(x-8*k,y+2,x,y-10*k);ctx.fill();ctx.stroke()}
 else if(e.k==='note'){ctx.font=`800 ${Math.round(26*k)}px "M PLUS Rounded 1c",sans-serif`;ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeText('♪',x,y);ctx.fillStyle='#ff5c8a';ctx.fillText('♪',x,y)}
 else star(ctx,x,y,10+6*Math.sin(e.t*12),'#ffd23f',0);
 ctx.restore();
}

const pout=(s,x,y,al='left',c='#fff')=>{ctx.textAlign=al;ctx.lineWidth=6;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
// ---------- ステージ名の表示（スタート時）・フィーバーの画面 ----------
function drawPolishHUD(){
 if(R.mode!=='relax'&&R.t<2.6){const t=R.t,a=Math.min(1,t*4,(2.6-t)*2.5),x=W/2+(1-Math.min(1,t*3))*W*.6;
  const head=R.mode==='endless'?'ENDLESS':R.daily?'DAILY':'STAGE '+ST.id,sub=R.mode==='endless'?'どこまでも転がれ！':ST.name;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#0007';ctx.fillRect(0,H*.2,W,78);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 30px "M PLUS Rounded 1c",sans-serif';pout(head,x,H*.2+26,'center','#ffd23f');
  ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';pout(sub,x,H*.2+56,'center','#fff');ctx.restore()}
 if(R.fever>0){const k=Math.min(1,R.fever/1.2),hue=(R.t*240)%360;ctx.save();
  ctx.strokeStyle=`hsla(${hue},95%,65%,${.55*k})`;ctx.lineWidth=10;ctx.strokeRect(5,5,W-10,H-10);
  ctx.font='800 18px "M PLUS Rounded 1c",sans-serif';ctx.textBaseline='top';pout('FEVER ×2  '+R.fever.toFixed(1),W/2,H*.12,'center',`hsl(${hue},95%,70%)`);ctx.restore()}
}

// ---------- リザルト：数字のカウントアップ・ランクのはんこ・新記録の紙吹雪 ----------
function resultFx(newRec){
 const els=['#rDist','#rKill','#rCoin'].map(s=>$(s)),goal=els.map(e=>+e.textContent||0),sb=$('#rScore b'),sg=sb?+sb.textContent.replace(/,/g,''):0,t0=performance.now();
 const tick=()=>{const k=Math.min(1,(performance.now()-t0)/900),e=1-Math.pow(1-k,3);
  els.forEach((el,i)=>el.textContent=Math.round(goal[i]*e));if(sb)sb.textContent=Math.round(sg*e).toLocaleString();
  if(k<1)requestAnimationFrame(tick)};tick();
 const rk=$('#rScore .rk');if(rk){rk.classList.remove('stamp');void rk.offsetWidth;rk.classList.add('stamp')}
 if(newRec)confetti();
}
function confetti(){
 const c=$('#confetti'),g=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight,ps=[];
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let i=0;i<90;i++)ps.push({x:Math.random()*w,y:-Math.random()*h*.5,vx:rnd(-40,40),vy:rnd(120,260),a:Math.random()*6,va:rnd(-6,6),c:['#ff5c8a','#ffd23f','#8fd3ff','#7fe07a','#c79bff'][i%5],s:rnd(6,11)});
 const t0=performance.now();let last=t0;c.hidden=false;
 const f=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;g.clearRect(0,0,w,h);
  for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}
  if(now-t0<2600)requestAnimationFrame(f);else{g.clearRect(0,0,w,h);c.hidden=true}};
 requestAnimationFrame(f);
}

// ---------- なかよし度 ----------
const AFF_LV=[0,10,30,60,100,160,240,340,460,600];
const affLv=()=>{let l=1;AFF_LV.forEach((v,i)=>{if((sv.aff||0)>=v)l=i+1});return l};
function affAdd(n,why){
 const today=new Date().toDateString();if(!sv.affDay||sv.affDay.d!==today)sv.affDay={d:today,n:0};
 if(why==='tap'){if(sv.affDay.n>=20)return;sv.affDay.n++}
 const before=affLv();sv.aff=(sv.aff||0)+n;save();const after=affLv();
 if(after>before){setTimeout(()=>{if(state==='shop'){standAct('shy',false);elisSay(pick(AFF_UP))}toast&&toast(`なかよし度が Lv${after} になった！`)},why==='tap'?200:900)}
 renderAff();
}
const AFF_UP=['もっとなかよくなれた気がする！','えへへ、いつもありがとう','あなたといると、転がるのも楽しいな'];
function renderAff(){const el=$('#affChip');if(!el)return;const l=affLv(),nx=AFF_LV[l]||null;
 el.innerHTML=`♥ なかよし Lv${l}`+(nx?`<i style="width:${Math.round(100*((sv.aff||0)-AFF_LV[l-1])/(nx-AFF_LV[l-1]))}%"></i>`:'<i style="width:100%"></i>')}

// ---------- ホームのセリフ（時間帯・進み具合・衣装・記念日・なかよし度）----------
function homeLine(){
 const d=new Date(),h=d.getHours(),md=(d.getMonth()+1)*100+d.getDate(),l=affLv(),c=sv.cleared||0,pool=[...SAY.idle];
 if(h>=5&&h<10)pool.push('おはよう！ 朝の下り坂は気持ちいいよ','朝ごはん食べた？ わたしはまだ……');
 else if(h>=11&&h<14)pool.push('お昼の時間だね。転がる前に腹ごしらえ！');
 else if(h>=17&&h<20)pool.push('夕焼けがきれい……','今日もいっぱい転がったね');
 else if(h>=22||h<5)pool.push('夜ふかしはほどほどにね','ふわぁ……ちょっと眠いかも');
 if(md===1224||md===1225)pool.push('メリークリスマス！ サンタさん、坂の下まで来てくれるかな');
 if(md>=101&&md<=103)pool.push('あけましておめでとう！ 今年もよろしくね');
 if(md===1031)pool.push('トリック・オア・トリート！ お菓子くれないと転がっちゃうぞ');
 if(md===214)pool.push('チョコ、転がしながら持ってきたら溶けちゃった……');
 if(c===0)pool.push('まずはキングスライムをやっつけなきゃ！');
 else if(c<5)pool.push(`次は「${(STAGES[c]||STAGES[0]).name}」だね！`,'ボスはどんどん強くなるから、強化もわすれずに');
 else pool.push('魔王をやっつけたのに、まだ転がりたくなっちゃう','エンドレスで、どこまで行けるか勝負しよ！');
 const sk=sv.skin&&(sv.skins||[]).includes(sv.skin)?SKINS.find(x=>x.id===sv.skin):null;
 if(sk)pool.push(`この${sk.name}、どうかな？`,'見た目が変わると、気分も変わるね！');
 if(sv.a==='maid')pool.push('お掃除しながら転がるのは得意です！');
 if(sv.a==='plush')pool.push('もこもこで、ぶつかっても痛くない……気がする');
 if(sv.a==='hero')pool.push('この鎧、直ってよかった……');
 if(l>=3)pool.push('ねえねえ、今日は何して遊ぶ？');
 if(l>=5)pool.push('あなたが見ててくれると、がんばれるんだ','いつも応援ありがとう！');
 if(l>=8)pool.push('ずっといっしょに転がってくれる？','……これからも、よろしくね');
 return pick(pool);
}

// ---------- ホームの背景 ----------
const HOME_BG=[
 {id:'auto',name:'空（時間で変わる）',ok:()=>true},
 {id:'meadow',name:'草原',ok:()=>true},
 {id:'inn',name:'村の宿屋',ok:()=>(sv.cleared||0)>=2,hint:'ステージ2クリア'},
 {id:'castle',name:'王都のお城',ok:()=>(sv.cleared||0)>=4,hint:'ステージ4クリア'},
 {id:'stars',name:'星空',ok:()=>affLv()>=5,hint:'なかよし Lv5'}];
function applyHomeBg(){const el=$('#homeSky');if(!el)return;const id=(HOME_BG.find(b=>b.id===sv.homeBg&&b.ok())||HOME_BG[0]).id;
 el.classList.remove(...HOME_BG.map(b=>'hb-'+b.id));if(id!=='auto')el.classList.add('hb-'+id);el.classList.toggle('hbFixed',id!=='auto')}
function nextHomeBg(){const ok=HOME_BG.filter(b=>b.ok()),i=ok.findIndex(b=>b.id===(sv.homeBg||'auto'));const b=ok[(i+1)%ok.length];
 sv.homeBg=b.id;save();applyHomeBg();const lock=HOME_BG.filter(x=>!x.ok());
 elisSay(b.name+'にしたよ！');if(lock.length&&!nextHomeBg.told){nextHomeBg.told=1;setTimeout(()=>toast(`背景はあと${lock.length}種類。${lock[0].hint}で増えるよ`),400)}}

// ---------- ★目標の表示・週間ベスト ----------
const weekKey=()=>Math.floor((Date.now()/864e5+3)/7);   // 月曜はじまりの週番号（端末の時計）
function weekRoll(){const k=weekKey();if(!sv.week)sv.week={k,best:0,prev:0};
 if(sv.week.k!==k){sv.week={k,best:0,prev:sv.week.k===k-1?sv.week.best:0}}}
function weekRecord(m){weekRoll();const nr=m>sv.week.best;sv.week.best=Math.max(sv.week.best,m);return nr}
function renderGoals(){const el=$('#goalBox');if(!el)return;const mode=sv.cleared>=1?sv.mode:'stage';
 if(mode==='endless'){weekRoll();el.innerHTML=`<b>今週のベスト</b> ${sv.week.best} m <span>（先週 ${sv.week.prev} m・自己ベスト ${sv.endBest} m）</span>`;el.hidden=false;return}
 if(mode!=='stage'){el.hidden=true;return}
 const st=STAGES[(sv.stage||1)-1],have=starsOf(st.id);
 el.innerHTML=`<b>★目標（${st.name}）</b>`+STAR_GOALS[st.id].map(([n],i)=>`<div class="${have[i]?'ok':''}">${have[i]?'★':'☆'} ${n}${have[i]?'':`<em>+${Math.round(STAR_GOLD[i]*st.coin)} G</em>`}</div>`).join('');el.hidden=false}

// ---------- 図鑑コンプ ----------
const DEX_GOLD=2000;
function dexComplete(){if(sv.dexDone||dexCount()<DEX.length)return null;sv.dexDone=1;sv.coins+=DEX_GOLD;save();return`図鑑コンプリート！　+${DEX_GOLD} G`}

// ---------- 初めての強化ガイド ----------
function guideCheck(){
 const need=!sv.guideUp&&sv.stat&&sv.stat.runs>=1&&sv.L.atk+sv.L.spd+sv.L.cute===0&&sv.coins>=upCost(0);
 const b=document.querySelector('#tabBar [data-tab=up]');if(b)b.classList.toggle('guide',!!need);
 const a=document.querySelector('#stats [data-up=atk]');if(a)a.classList.toggle('guide',!!need);
 return need;
}

// ---------- 設定（画面の揺れ・文字の大きさ・左手モード）----------
function applyOpts(){const o=sv.opt;document.documentElement.classList.toggle('bigtext',!!o.big);document.documentElement.classList.toggle('lefty',!!o.left)}
