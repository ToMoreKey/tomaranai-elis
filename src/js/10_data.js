// ===== データ =====
const WEAPONS=[
 {id:'branch',name:'木の枝',atk:0,spd:0,cute:0,cost:0},
 {id:'pointy',name:'とんがり棒',atk:3,spd:0,cute:0,cost:60},
 {id:'lance',name:'回転ドリルランス',atk:7,spd:1,cute:0,cost:120},
 {id:'stick',name:'マジカルステッキ',atk:2,spd:0,cute:6,cost:150},
 {id:'sword',name:'伝説の聖剣',atk:18,spd:2,cute:2,cost:900,note:'なぜか頭に刺さっている'},
 {id:'hammer',name:'ピコピコハンマー',atk:10,spd:0,cute:3,cost:450,pico:1,note:'吹き飛ばすとピコッと鳴る'},
 {id:'broom',name:'空とぶほうき',atk:3,spd:3,cute:1,cost:300,wind:1.6,note:'追い風が長持ち'}];
const ARMORS=[
 {id:'traveler',name:'旅人の服',atk:0,spd:0,cute:0,cost:0},
 {id:'raincoat',name:'よく滑るレインコート',atk:0,spd:4,cute:1,cost:100,tint:'#ffd23f'},
 {id:'dress',name:'フリフリのドレス',atk:0,spd:1,cute:8,cost:180,tint:'#ff8fb8'},
 {id:'spike',name:'トゲ付きアーマー',atk:4,spd:0,cute:-4,hp:1,cost:400,tint:'#a9b2bd'},
 {id:'plush',name:'ふわふわぬいぐるみ着ぐるみ',atk:0,spd:1,cute:5,bounce:.2,cost:600,tint:'#d9a877'},
 {id:'maid',name:'メイド服',atk:0,spd:2,cute:6,cost:500,magnet:1,tint:'#3d3d4f',note:'コインを引き寄せる'},
 {id:'hero',name:'勇者の鎧（修理済み）',atk:6,spd:2,cute:2,hp:1,cost:1500,req:4,tint:'#4f7bd8',note:'あの日こわれた鎧が、直って戻ってきた'}];
// コスチューム（見た目だけ。ガチャで手に入る。着ている防具の性能はそのまま、見た目だけ差し替える）
// rar：3＝★★★（いちばん出にくい）。tint はイラストが届くまでの仮表示の色
const SKINS=[
 {id:'magical',name:'魔法少女ドレス',rar:3,tint:'#ff8fc8'},
 {id:'starry',name:'星空のお姫さまドレス',rar:3,tint:'#3b4fa8'},
 {id:'miko',name:'巫女服',rar:2,tint:'#e0464a'},
 {id:'catpj',name:'ねこパジャマ',rar:2,tint:'#f4c98a'},
 {id:'santa',name:'サンタ服',rar:2,tint:'#d8333c'},
 {id:'sailor',name:'セーラー服',rar:1,tint:'#2f4a8a'},
 {id:'yukata',name:'ゆかた',rar:1,tint:'#6d8fe0'},
 {id:'jersey',name:'ジャージ',rar:1,tint:'#3aa36b'},
 {id:'saint',name:'聖女のローブ',rar:3,tint:'#f2efe6'},
 {id:'dragoon',name:'竜騎士',rar:3,tint:'#3a4a7a'},
 {id:'witch',name:'魔女っ子',rar:2,tint:'#4b2f6e'},
 {id:'bard',name:'吟遊詩人',rar:2,tint:'#2f7a6a'},
 {id:'elf',name:'森のエルフ',rar:2,tint:'#4f9a55'},
 {id:'villager',name:'村娘',rar:1,tint:'#c9a77a'},
 {id:'adventurer',name:'冒険者',rar:1,tint:'#8a6a3a'},
 {id:'maou_dress',name:'魔王ごっこドレス',rar:3,tint:'#4a2a6a'},
 {id:'slime_hoodie',name:'スライムパーカー',rar:2,tint:'#6ad0c0'},
 {id:'goblin_work',name:'ゴブリンの作業服',rar:1,tint:'#6a8a3a'},
 {id:'knight_uni',name:'騎士団の制服',rar:2,tint:'#2a3a6a'},
 {id:'golem_overall',name:'ゴーレムのオーバーオール',rar:1,tint:'#8a8a80'},
 {id:'sakura_furisode',name:'桜の振袖',rar:3,tint:'#f2a0b8'},
 {id:'halloween',name:'ハロウィンの仮装',rar:2,tint:'#e07a20'},
 {id:'snowman',name:'雪だるまコーデ',rar:1,tint:'#e8f0f8'},
 {id:'newyear',name:'お正月の晴れ着',rar:2,tint:'#c83a3a'},
 {id:'summer_overall',name:'夏のサロペット',rar:1,tint:'#5aa0d8'},
 {id:'autumn_knit',name:'秋のニットコーデ',rar:1,tint:'#b86a2a'},
 {id:'rabbit_kigu',name:'うさぎの着ぐるみ',rar:3,tint:'#f4f0f0'},
 {id:'penguin_kigu',name:'ペンギンの着ぐるみ',rar:2,tint:'#2a3040'},
 {id:'chick_poncho',name:'ひよこポンチョ',rar:1,tint:'#f8d848'},
 {id:'hamster_overall',name:'ハムスターのオーバーオール',rar:1,tint:'#d8a868'},
 {id:'bear_hoodie',name:'くまパーカー',rar:2,tint:'#9a6a3a'},
 {id:'donut_dress',name:'ドーナツワンピース',rar:1,tint:'#f8e8c8'}];
// 小物（見た目だけ。性能は変わらない）。cost があれば購入、ach があれば実績の報酬で手に入る
const ACCS=[
 {id:'none',name:'なし'},
 {id:'ribbon',name:'おおきなリボン',cost:200},
 {id:'glasses',name:'まんまるメガネ',cost:250},
 {id:'flower',name:'花かんむり',cost:300},
 {id:'crown',name:'スライムの王冠',ach:'star1'},
 {id:'catears',name:'ねこみみ',ach:'daily5'},
 {id:'horns',name:'魔王のつの',ach:'end2000'}];
const STAGES=[
 {id:1,name:'はじまりの下り坂',bossAt:300,boss:'king',coin:1,bg:['#8fd16a','#6fb850','#e9c98c','#d9b06f','#d4ad6d']},
 {id:2,name:'そよかぜの草原街道',bossAt:450,boss:'tank',coin:1.5,bg:['#a6dc6e','#86c455','#ddd5bf','#b9b19a','#c6bea6']},
 {id:3,name:'ころころ鉱山トンネル',bossAt:550,boss:'golem',coin:2,bg:['#3a3540','#2a2630','#6e5a46','#4e4034','#5d4c3c']},
 {id:4,name:'王都のメインストリート',bossAt:650,boss:'knight',coin:3,bg:['#cbbfa4','#b4a688','#e8dfca','#a89878','#d6cbb2']},
 {id:5,name:'魔王城・大階段',bossAt:750,boss:'maou',coin:4,bg:['#2a1f3a','#3a2c50','#9a2c40','#d4ae3c','#7c2234']}];
const BOSSES={
 king:{name:'キングスライム',hp:60,guard:0,r:.2,idle:1.7,cushion:1,gold:60},
 tank:{name:'ゴブリン戦車隊',hp:150,guard:16,r:.2,idle:1.4,cushion:0,gold:120,shotK:'shell'},
 golem:{name:'岩ゴーレム',hp:230,guard:0,minV:480,r:.22,idle:1.6,cushion:0,gold:200,shotK:'rock',line:'ゴゴゴ…'},
 knight:{name:'誤解した騎士団長',hp:330,guard:26,r:.18,idle:1.2,cushion:0,gold:300,shotK:'spear',line:'止まれ、曲者め！'},
 maou:{name:'魔王',hp:520,guard:38,r:.22,idle:1.1,cushion:0,gold:500,shotK:'orb',line:'よくぞ来た…いや、来すぎだ！'}};
// オープニング紙芝居（初回の出発前に流す。1ページ目の絵があれば流し、絵が未着のページは飛ばす）
const STORY=[
 {img:'assets/story/op_01.webp',who:'',text:'はじまりのまち。今日は、勇者エリスが旅立つ日。',dx:'0',dy:'4%'},
 {img:'assets/story/op_02.webp',who:'エリス',text:'見て見て、このピカピカの装備！ 魔王なんて、わたしがやっつけちゃうんだから！',dx:'-3%',dy:'0'},
 {img:'assets/story/op_03.webp',who:'エリス',text:'……あっ。',dx:'0',dy:'-3%'},
 {img:'assets/story/op_04.webp',who:'',text:'ガッシャーン！ 自慢の装備は、こなごなに。残ったのは、旅人の服と……木の枝？',dx:'2%',dy:'-2%'},
 {img:'assets/story/op_05.webp',who:'エリス',text:'わわわっ!? と、止まらないーーっ！',dx:'3%',dy:'2%'},
 {img:'assets/story/op_06.webp',who:'',text:'世界は、魔王城までずっと下り坂。こうして、止まらない冒険が始まった。',dx:'0',dy:'3%'}];
const KEY='elis-mvp-v1';
const DEF={coins:0,L:{atk:0,spd:0,cute:0},own:['branch','traveler','none'],w:'branch',a:'traveler',acc:'none',best:0,stage:1,cleared:0,tut:0,seenOP:0,opt:{se:1,vib:1,sev:.8,bgm:.5,shake:1,big:0,left:0},
 mode:'stage',stars:{},stat:{dist:0,kills:0,runs:0,combo:0,winds:0},dex:{},ach:[],title:'',endBest:0,daily:{day:'',done:0,count:0},talk:{},seenED:0,bestScore:0,skins:[],skin:'',gacha:{n:0},aff:0,affDay:null,homeBg:'auto',week:null,dexDone:0,guideUp:0};
let sv=null;
try{sv=JSON.parse(localStorage.getItem(KEY))}catch(e){}
sv=Object.assign(JSON.parse(JSON.stringify(DEF)),sv||{});sv.opt=Object.assign({se:1,vib:1,sev:.8,bgm:.5,shake:1,big:0,left:0},sv.opt||{});if(sv.opt.se===0){sv.opt.sev=0;sv.opt.se=1}
sv.stat=Object.assign({},DEF.stat,sv.stat||{});sv.daily=Object.assign({},DEF.daily,sv.daily||{});if(!sv.own.includes('none'))sv.own.push('none');
if(sv.L.atk+sv.L.spd+sv.L.cute>0)sv.guideUp=1;
// 既存のセーブ（チュートリアル導入前）で遊んだ人には、チュートリアルを出さない
try{if(sv.best>0&&!('tut' in (JSON.parse(localStorage.getItem(KEY)||'{}')||{})))sv.tut=1}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv))}catch(e){}};
const W_=()=>WEAPONS.find(x=>x.id===sv.w)||WEAPONS[0],A_=()=>ARMORS.find(x=>x.id===sv.a)||ARMORS[0];
function stats(){const w=W_(),a=A_();return{
 atk:5+3*sv.L.atk+w.atk+a.atk, spd:1+sv.L.spd+w.spd+a.spd, cute:Math.max(0,2*sv.L.cute+w.cute+a.cute), hp:3+(a.hp||0), bounce:a.bounce||0, magnet:a.magnet||0, wind:w.wind||1, pico:w.pico||0}}
// スピードは上げすぎると速すぎるので、6を超えた分は伸びをゆるやかにし、最高速は640で頭打ち
const spdUp=(s,a,b)=>a*Math.min(s,6)+b*Math.max(0,s-6);
const derive=s=>({top:Math.min(640,360+spdUp(s.spd,22,8)),acc:70+spdUp(s.spd,6,2),keep:Math.min(.92,.5+.025*s.spd+s.bounce),mult:1+s.cute*.08,charm:Math.min(.3,s.cute*.015)});
const upCost=l=>Math.round(15*Math.pow(1.38,l));
