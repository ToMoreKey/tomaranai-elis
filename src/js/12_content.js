// ===== やりこみ要素のデータ（★目標・デイリー・実績・図鑑・ボスの掛け合い・エンディング）=====
// ★目標：各ステージ3つ。r はそのランの結果（clear, hits, kills, maxCombo, winds, bossT）
const STAR_GOALS={
 1:[['ボスを倒す',r=>r.clear],['被弾1回以内でクリア',r=>r.clear&&r.hits<=1],['8コンボ以上を出してクリア',r=>r.clear&&r.maxCombo>=8]],
 2:[['ボスを倒す',r=>r.clear],['被弾1回以内でクリア',r=>r.clear&&r.hits<=1],['追い風に3回乗ってクリア',r=>r.clear&&r.winds>=3]],
 3:[['ボスを倒す',r=>r.clear],['被弾1回以内でクリア',r=>r.clear&&r.hits<=1],['岩ゴーレムを40秒以内に倒す',r=>r.clear&&r.bossT<=40]],
 4:[['ボスを倒す',r=>r.clear],['被弾1回以内でクリア',r=>r.clear&&r.hits<=1],['敵を40体吹き飛ばしてクリア',r=>r.clear&&r.kills>=40]],
 5:[['ボスを倒す',r=>r.clear],['被弾1回以内でクリア',r=>r.clear&&r.hits<=1],['魔王を45秒以内に倒す',r=>r.clear&&r.bossT<=45]]};
const STAR_GOLD=[40,60,100];   // ★ごとの初回ボーナス（×ステージのゴールド倍率）
const starsOf=id=>sv.stars[id]||[0,0,0];
const starTotal=()=>STAGES.reduce((n,st)=>n+starsOf(st.id).filter(Boolean).length,0);

// エンドレス：400mごとに次のステージの景色へ。ボスなし、ゴールドは0.7倍
const ENDLESS={seg:400,coin:.7};

// デイリーチャレンジ：日付で決まるステージと「しばり」。クリアで1日1回ボーナス
const DAILY_MODS=[
 {id:'glass',name:'ハート1つ',desc:'ハートが1つだけ。そのかわりゴールド2倍',coin:2},
 {id:'turbo',name:'ターボ',desc:'最高速と加速が大きく上がる',coin:1.2},
 {id:'rain',name:'コインの雨',desc:'コインの列がたくさん出る',coin:1},
 {id:'tough',name:'かたい敵',desc:'敵のHPが1.5倍。そのかわりゴールド1.5倍',coin:1.5}];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dailyToday(){
 const day=today();let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;
 const open=Math.max(1,Math.min(STAGES.length,sv.cleared));   // クリア済みのステージから選ぶ
 if(sv.daily.day!==day){sv.daily.day=day;sv.daily.done=0}
 return{day,stage:1+h%open,mod:DAILY_MODS[(h>>>4)%DAILY_MODS.length],gold:120}}

// 実績：達成でゴールド（と小物）。達成した実績は称号として選べる
const ACHS=[
 {id:'run1',name:'はじめの一転がり',desc:'はじめて転がる',max:1,cur:()=>sv.stat.runs,gold:20},
 {id:'run50',name:'ころがり常連',desc:'50回転がる',max:50,cur:()=>sv.stat.runs,gold:300},
 {id:'dist1k',name:'坂道ビギナー',desc:'累計1,000m転がる',max:1000,cur:()=>sv.stat.dist,gold:50},
 {id:'dist10k',name:'坂道マスター',desc:'累計10,000m転がる',max:10000,cur:()=>sv.stat.dist,gold:400},
 {id:'dist50k',name:'地球一周（気分）',desc:'累計50,000m転がる',max:50000,cur:()=>sv.stat.dist,gold:1500},
 {id:'kill100',name:'ふきとばし屋',desc:'敵を累計100体吹き飛ばす',max:100,cur:()=>sv.stat.kills,gold:100},
 {id:'kill1000',name:'歩く災害',desc:'敵を累計1,000体吹き飛ばす',max:1000,cur:()=>sv.stat.kills,gold:800},
 {id:'combo10',name:'れんぞくころころ',desc:'10コンボを出す',max:10,cur:()=>sv.stat.combo,gold:100},
 {id:'combo30',name:'止まらない連鎖',desc:'30コンボを出す',max:30,cur:()=>sv.stat.combo,gold:600},
 {id:'star1',name:'スライムの王様（仮）',desc:'ステージ1で★を3つ集める',max:3,cur:()=>starsOf(1).filter(Boolean).length,gold:100,acc:'crown'},
 {id:'starAll',name:'★コレクター',desc:'★を全部（15個）集める',max:15,cur:starTotal,gold:3000},
 {id:'boss5',name:'魔王をころがした者',desc:'魔王を倒す',max:5,cur:()=>sv.cleared,gold:500},
 {id:'end1000',name:'果てなき坂道',desc:'エンドレスで1,000m',max:1000,cur:()=>sv.endBest,gold:300},
 {id:'end2000',name:'坂の向こう側',desc:'エンドレスで2,000m',max:2000,cur:()=>sv.endBest,gold:800,acc:'horns'},
 {id:'daily1',name:'きょうのエリス',desc:'デイリーチャレンジを1回クリア',max:1,cur:()=>sv.daily.count,gold:100},
 {id:'daily5',name:'毎日ころころ',desc:'デイリーチャレンジを5回クリア',max:5,cur:()=>sv.daily.count,gold:500,acc:'catears'},
 {id:'equip',name:'衣装持ち',desc:'武器と防具を全部そろえる',max:WEAPONS.length+ARMORS.length,cur:()=>[...WEAPONS,...ARMORS].filter(x=>sv.own.includes(x.id)).length,gold:1000},
 {id:'dex',name:'坂道はかせ',desc:'図鑑を全部うめる',max:0,cur:()=>dexCount(),gold:1000}];

// 図鑑：出会ったもの（敵・障害物・ボス）。k：吹き飛ばした数
const DEX=[
 {k:'slime',name:'スライム',cat:'敵',desc:'坂道のどこにでもいる。体当たりで気持ちよく飛んでいく。'},
 {k:'hard',name:'よろいスライム',cat:'敵',desc:'かぶとをかぶったスライム。勢いが足りないとはね返される。'},
 {k:'guard',name:'王都の衛兵',cat:'敵',desc:'左右に行ったり来たり。かわいい子には少し手加減してくれる。'},
 {k:'imp',name:'魔王城のインプ',cat:'敵',desc:'魔王城の大階段に住みつく小悪魔。'},
 {k:'rock',name:'岩',cat:'障害物',desc:'つまずきの元凶。よけよう。'},
 {k:'crate',name:'木箱',cat:'障害物',desc:'行商人の落とし物。ぶつかると勢いが落ちる。'},
 {k:'cow',name:'ウシの群れ',cat:'障害物',desc:'草原街道を横切っていく。モォ〜。'},
 {k:'wind',name:'追い風',cat:'しかけ',desc:'乗るとぐんと加速する。'},
 {k:'rail',name:'トロッコのレール',cat:'しかけ',desc:'鉱山トンネルの近道。乗ると超加速。'},
 {k:'stall',name:'屋台',cat:'障害物',desc:'王都の名物。突っ込むとお店の人に怒られる。'},
 {k:'fire',name:'鬼火',cat:'障害物',desc:'魔王城をさまよう火の玉。アチッ。'},
 ...STAGES.map(st=>({k:'boss_'+st.boss,boss:st.boss,name:BOSSES[st.boss].name,cat:'ボス',desc:''}))];
DEX.find(d=>d.k==='boss_king').desc='坂のふもとを縄張りにする、ぷるぷるの王様。王冠が自慢。';
DEX.find(d=>d.k==='boss_tank').desc='ゴブリンたちの自慢の戦車。バックは苦手。';
DEX.find(d=>d.k==='boss_golem').desc='鉱山の番人。ゆっくり当たっても傷ひとつつかない。';
DEX.find(d=>d.k==='boss_knight').desc='王都を守る騎士団長。エリスを曲者だと思いこんでいる。';
DEX.find(d=>d.k==='boss_maou').desc='世界を下り坂にした張本人。まさか転がってくるとは思っていなかった。';
const dexSeen=k=>{if(!sv.dex[k])sv.dex[k]={s:1,n:0}};
const dexKill=k=>{dexSeen(k);sv.dex[k].n++};
function dexCount(){return DEX.filter(d=>sv.dex[d.k]).length}
ACHS.find(a=>a.id==='dex').max=DEX.length;

// ボスの掛け合い（ボス出現前と撃破後。初めてのときだけ流す。図鑑からもう一度見られる）
// img が届いていないときは、ボスとエリスのイラストを並べた場面を自動で作って表示する
const BOSS_TALK={
 king:{pre:[['キングスライム','ぷるるん！ この坂はワシの縄張りじゃ！ 通りたければ王冠に頭を下げい！'],['エリス','どいてどいてー！ 止まれないのー！']],
  post:[['キングスライム','ワシの王冠がぁぁ〜……'],['エリス','ごめんねーー！ ……もう見えないや']]},
 tank:{pre:[['ゴブリン','戦車隊、かまえ！ 転がってくる小娘を止めろー！'],['エリス','それ、こっちに向けないでーー！']],
  post:[['ゴブリン','バ、バックだ！ バックしろー！'],['エリス','戦車ごと飛んでっちゃった……']]},
 golem:{pre:[['岩ゴーレム','ゴゴゴ……ヨワイ イキオイ デハ キズ ヒトツ ツカヌ……'],['エリス','じゃあ、思いっきり勢いつけていくね！']],
  post:[['岩ゴーレム','ミゴト……ナ……コロガリ……'],['エリス','トンネルの出口、見えてきた！']]},
 knight:{pre:[['騎士団長','止まれ、曲者め！ 王都での暴走は許さん！'],['エリス','曲者じゃないよ、勇者だよー！'],['騎士団長','勇者がそんな転がり方をするものか！']],
  post:[['騎士団長','ま、まさか本当に勇者だったとは……!?'],['エリス','だから言ったのにー！']]},
 maou:{pre:[['魔王','よくぞ来た、勇者よ……いや、来すぎだ！ 止まれ！'],['エリス','止まれないんだってばーー！']],
  post:[['魔王','この私が……転がされる……とは……']]}};
const talkPages=(kind,when)=>BOSS_TALK[kind][when].map(([who,text],i)=>({img:`assets/story/boss_${kind}_${when}.webp`,who,text,scene:{boss:kind,stage:STAGES.find(s=>s.boss===kind).id,elis:1},dx:i%2?'2%':'-2%',dy:'0'}));

// エンディング紙芝居（ステージ5クリアの初回。拠点からもう一度見られる）
const ENDING=[
 {img:'assets/story/ed_01.webp',who:'',text:'魔王城の大階段を、エリスは魔王ごと転がり抜けた。',scene:{stage:5,elis:1}},
 {img:'assets/story/ed_02.webp',who:'',text:'ドーン！ 魔王は玉座ごと、空の彼方へ。……キラーン。',scene:{stage:5,boss:'maou'}},
 {img:'assets/story/ed_03.webp',who:'',text:'長い長い下り坂の、いちばん下。ころころ……ころ……。',scene:{stage:1,elis:1}},
 {img:'assets/story/ed_04.webp',who:'エリス',text:'……と、止まった。やっと、止まったーー！',scene:{stage:1,elis:1}},
 {img:'assets/story/ed_05.webp',who:'町のみんな',text:'おかえり、勇者エリス！ 世界を救ってくれてありがとう！',scene:{stage:4,elis:1}},
 {img:'assets/story/ed_06.webp',who:'エリス',text:'えへへ、ただいま！ ……でも世界には、まだまだ下り坂がいっぱいあるんだって。',scene:{stage:2,elis:1}}];

// ===== スコアとランク =====
// スコア＝距離×10＋（吹き飛ばし100×コンボ）＋ギリギリ回避200＋ボスへのダメージ×5＋ボス撃破2000×ステージ。被弾なしなら最後に×1.5
const curScore=()=>R?R.score+Math.floor(R.dist/40)*10:0;
const finalScore=()=>Math.round(curScore()*(R.hits===0&&R.dist/40>=50?1.5:1));
// ランク：スコア÷基準（ステージのボスまでの距離×10。エンドレスは4000）
const RANKS=[['S',7,'#ff5c8a'],['A',4,'#ffb02e'],['B',2,'#4fa3e0'],['C',0,'#8a8a99']];
const rankOf=(score,mode,st)=>{const base=mode==='endless'?4000:st.bossAt*10;return RANKS.find(r=>score>=base*r[1])};
// ぴったりストップ：止まった場所の倍率（崖に近いほど高い）。ランクが高いほど×3の帯が広い
const STOP_ZONE3={S:.15,A:.11,B:.08,C:.06};
