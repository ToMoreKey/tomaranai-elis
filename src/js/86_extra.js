// ===== やりこみ要素：あそびかた（ステージ／エンドレス／デイリー）・小物・図鑑・実績・掛け合い =====
const DEXK=new Set(DEX.map(d=>d.k));

// 実績のチェック：新しく達成したものを返す（ゴールドと小物はここで渡す）
function checkAch(){
 const got=[];
 for(const a of ACHS){if(sv.ach.includes(a.id))continue;if(a.cur()>=a.max){sv.ach.push(a.id);sv.coins+=a.gold;if(a.acc&&!sv.own.includes(a.acc))sv.own.push(a.acc);got.push(a)}}
 if(got.length)save();return got;
}
let toastQ=[],toastOn=false;
function toast(t){toastQ.push(t);if(!toastOn)toastNext()}
function toastNext(){const t=toastQ.shift(),el=$('#toast');if(!t){toastOn=false;return}toastOn=true;el.textContent=t;el.classList.add('on');SE.ach();
 setTimeout(()=>{el.classList.remove('on');setTimeout(toastNext,350)},2200)}
const toastAch=list=>list.forEach(a=>toast(`実績「${a.name}」 +${a.gold} G`));

// 拠点：あそびかた・小物・コレクションの表示
function renderExtra(){
 const open=sv.cleared>=1;if(!open)sv.mode='stage';
 const dd=open?dailyToday():null;
 const modes=[['stage','ステージ','ボスを倒して先へ進む'],
  ['endless','エンドレス',open?`ボスなし・どこまで転がれるか（記録 ${sv.endBest} m）`:'ステージ1クリアで解放'],
  ['relax','のんびり',open?'ダメージなし・止まらない・景色がめぐる（ゴールド0.3倍）':'ステージ1クリアで解放'],
  ['daily','デイリー',open?`ステージ${dd.stage}＋「${dd.mod.name}」：${dd.mod.desc}・${sv.daily.done?'今日はクリア済み ✓':'クリアで +'+Math.round(dd.gold*STAGES[dd.stage-1].coin)+' G'}`:'ステージ1クリアで解放']];
 $('#mList').innerHTML=modes.map(([id,n,d])=>`<button class="chip${sv.mode===id?' eq':''}" data-mode="${id}" ${id!=='stage'&&!open?'disabled style="opacity:.5"':''}>${n}<em>${d}</em></button>`).join('');
 $('#stageBox').hidden=sv.mode!=='stage';
 $('#xList').innerHTML=ACCS.map(x=>{const own=sv.own.includes(x.id),eq=sv.acc===x.id,a=x.ach&&ACHS.find(q=>q.id===x.ach);
  const how=eq?'装備中':own?'つける':a?'実績「'+a.name+'」で入手':x.cost+'Gで購入';
  return`<button class="chip${eq?' eq':''}" data-acc="${x.id}" ${!own&&(a||sv.coins<x.cost)?'disabled style="opacity:.5"':''}>${x.name}<em>${how}</em></button>`}).join('');
 $('#dexN').textContent=dexCount()+' / '+DEX.length;
 $('#achN').textContent=sv.ach.length+' / '+ACHS.length;
 $('#openED').hidden=!sv.seenED;
}
$('#shop').addEventListener('click',e=>{
 const md=e.target.closest('[data-mode]');if(md){sv.mode=md.dataset.mode;save();renderShop();SE.ui()}
 const ac=e.target.closest('[data-acc]');
 if(ac){const id=ac.dataset.acc,x=ACCS.find(q=>q.id===id);
  if(!sv.own.includes(id)){if(x.ach||sv.coins<x.cost)return;sv.coins-=x.cost;sv.own.push(id)}
  sv.acc=id;save();compose();renderShop();SE.ui();lastTouch=Date.now();elisMove('spin');tailSpin(120);elisSay(pick(SAY.equip))}
 if(e.target.closest('#openDex'))openDex();
 if(e.target.closest('#openAch'))openAch();
 if(e.target.closest('#openED'))playStory(ENDING);
});

// パネル（図鑑・実績）
function panel(title,html){$('#panelT').textContent=title;$('#panelC').innerHTML=html;$('#panelC').scrollTop=0;$('#panel').classList.add('on');SE.ui()}
$('#panelClose').addEventListener('click',()=>{$('#panel').classList.remove('on');SE.ui()});
$('#panel').addEventListener('click',e=>{if(e.target.id==='panel')$('#panel').classList.remove('on')});

function openDex(){
 panel('図鑑　'+dexCount()+' / '+DEX.length,'<div class="dexD" id="dexD">さわると説明が出ます。ボスは掛け合いをもう一度見られます。</div><div class="dex">'+
  DEX.map((d,i)=>{const e=sv.dex[d.k];return`<button data-dex="${i}" class="${e?'':'no'}"><canvas width="120" height="120" id="dx${i}"></canvas><b>${e?d.name:'？？？'}</b>${e?(d.cat==='敵'||d.cat==='ボス'?'倒した数 '+e.n:d.cat):d.cat}</button>`}).join('')+'</div>');
 DEX.forEach((d,i)=>drawDexIcon($('#dx'+i),d,!!sv.dex[d.k]));
}
function drawDexIcon(c,d,known){
 const g=c.getContext('2d');g.clearRect(0,0,120,120);
 if(d.boss){const bi=IMG[ART.boss[d.boss]];if(bi){g.drawImage(bi,6,6,108,108)}else{g.font='800 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText('👑',60,64)}}
 else{const keep=ctx;ctx=g;try{drawObj({k:d.k,x:60,y:d.k==='rail'?14:62,r:d.k==='rail'?16:30,dir:1,len:92,hp:1,max:1})}catch(e){}ctx=keep}
 if(!known){g.globalCompositeOperation='source-in';g.fillStyle='#3b2b40';g.fillRect(0,0,120,120);g.globalCompositeOperation='source-over'}
}
$('#panelC').addEventListener('click',e=>{
 const b=e.target.closest('[data-dex]');if(b){const d=DEX[+b.dataset.dex],en=sv.dex[d.k];
  $('#dexD').innerHTML=en?`<b>${d.name}</b>（${d.cat}）<br>${d.desc}`+(d.boss&&sv.talk[d.boss+'_pre']?`<br><button class="up" data-talk="${d.boss}" style="margin-top:8px">掛け合いを見る</button>`:''):'まだ出会っていない。';SE.ui()}
 const t=e.target.closest('[data-talk]');if(t){const k=t.dataset.talk;playStory([...talkPages(k,'pre'),...(sv.talk[k+'_post']?talkPages(k,'post'):[])])}
 const a=e.target.closest('[data-ach]');if(a&&sv.ach.includes(a.dataset.ach)){sv.title=sv.title===a.dataset.ach?'':a.dataset.ach;save();renderShop();openAch()}
});
function openAch(){
 panel('実績・称号　'+sv.ach.length+' / '+ACHS.length,'<p class="note" style="margin:0 0 10px">達成した実績をさわると、称号として拠点に表示されます。</p><div class="ach">'+
  ACHS.map(a=>{const got=sv.ach.includes(a.id),cur=Math.min(a.max,a.cur());
   return`<button data-ach="${a.id}" class="${got?'got':''}${sv.title===a.id?' sel':''}"><b>${got?'🏅 ':''}${a.name}</b><span>${got?(sv.title===a.id?'称号に設定中':'達成'):cur.toLocaleString()+' / '+a.max.toLocaleString()}</span><i>${a.desc}・報酬 ${a.gold} G${a.acc?'＋小物「'+ACCS.find(x=>x.id===a.acc).name+'」':''}</i><span class="bar"><span style="width:${cur/a.max*100}%"></span></span></button>`}).join('')+'</div>');
}

// ボス出現前の掛け合い（初回のみ）：ランを止めて紙芝居を流し、終わったらボス戦へ
function bossTalk(kind){
 state='talk';rollStop();sv.talk[kind+'_pre']=1;save();
 playStory(talkPages(kind,'pre'),()=>{state='run';last=performance.now();rollStart();startBoss()});
}

// 掛け合い・エンディングの絵が届くまでの場面：ステージの色＋ボス＋エリスの立ち絵（720×1280）
function sceneURL(sc){
 const[c,g]=cv2d(720,1280),st=STAGES[(sc.stage||1)-1],bg=st.bg;
 const gr=g.createLinearGradient(0,0,0,1280);gr.addColorStop(0,bg[1]);gr.addColorStop(1,bg[0]);g.fillStyle=gr;g.fillRect(0,0,720,1280);
 g.fillStyle=bg[2];g.beginPath();g.moveTo(250,0);g.lineTo(470,0);g.lineTo(760,1280);g.lineTo(-40,1280);g.closePath();g.fill();
 g.fillStyle='#ffffff22';for(let i=0;i<14;i++){g.beginPath();g.arc((i*173)%720,(i*311)%1280,18+(i%4)*10,0,7);g.fill()}
 const bi=sc.boss&&IMG[ART.boss[sc.boss]];
 if(bi){const s=sc.elis?520:600;g.drawImage(bi,360-s/2+(sc.elis?60:0),sc.elis?120:300,s,s)}
 if(sc.elis&&standCache){if(bi)g.drawImage(standCache,-30,560,410,700);else g.drawImage(standCache,360-293*1.05,180,586*1.05,1000*1.05)}
 return c.toDataURL('image/jpeg',.86);
}
