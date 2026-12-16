"""難易度確認BOT：障害物を避け、倒せる敵とコインを狙って自動で転がる（3倍速）。
使い方: python3 tools/bot_difficulty.py index.html <ステージ> <回数> [攻撃Lv スピードLv かわいさLv]
結果は 距離・時間・被弾・列/秒（障害物の出現密度）・被弾/分 を表示する。
"""
import sys, json, re, os, statistics
from playwright.sync_api import sync_playwright

html, stage, runs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
L = [int(x) for x in sys.argv[4:7]] if len(sys.argv) > 6 else [3, 4, 2]
src = open(html, encoding='utf-8').read()
src = src.replace("requestAnimationFrame(loop);\n}", "requestAnimationFrame(loop);\nwindow.__G=()=>({R,D,S,ST,W,H,EY,ER,road,state});\n}")
src = src.replace("function hurt(msg){", "function hurt(msg){if(R.inv<=0)R.hits=(R.hits||0)+1;")
src = src.replace("function spawnRow(){", "function spawnRow(){R.rows=(R.rows||0)+1;")
# 3倍速で進める（物理の刻みは同じ）
src = re.sub(r"step\(R\.cut\?dt\*\.3:dt\)\}", "for(let i=0;i<3&&state==='run';i++)step(R.cut?dt*.3:dt)}", src)
d = os.path.dirname(os.path.abspath(html))
tp = os.path.join(d, '_bot.html'); open(tp, 'w', encoding='utf-8').write(src)

BOT = r"""
()=>{ if(window.__bot) return; window.__bot=setInterval(()=>{
 const G=__G(); if(G.state!=='run'||!G.R) return; const R=G.R;
 const n=5,lw=(G.road.r-G.road.l)/n,lx=i=>G.road.l+(i+.5)*lw;
 const dmg=G.S.atk*(1+R.v/300); const OB=['rock','crate','cow','shell','stall','spear','orb','fire'];
 let best=0,bc=1e9; const cur=Math.round((R.ex-G.road.l)/lw-.5);
 for(let i=0;i<n;i++){ let c=Math.abs(i-cur)*0.4; const x=lx(i);
  for(const o of R.objs){ if(o.dead||o.hit||o.fly) continue;
   const dy=G.EY-o.y; if(dy<-G.ER||dy>G.H*.5) continue;
   const near=Math.abs(o.x-x)<lw*.55+(o.r||0)*.5; if(!near) continue; const w=1+ (G.H*.5-dy)/(G.H*.5)*3;
   if(OB.includes(o.k)) c+=10*w; else if(o.k==='coin'||o.k==='heart') c-=1*w; else if(o.k==='wind'||o.k==='rail') c-=2*w;
   else if(o.hp!==undefined){ c+= dmg>=o.hp ? -2*w : 8*w; } }
  if(c<bc){bc=c;best=i} }
 R.tx=lx(best);
 },40)}
"""
res = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 780})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + tp); pg.wait_for_timeout(800)
    save = {"coins": 0, "L": {"atk": L[0], "spd": L[1], "cute": L[2]}, "stage": stage, "cleared": stage - 1, "tut": 1, "seenOP": 1, "best": 1}
    pg.evaluate(f"localStorage.setItem('elis-mvp-v1',JSON.stringify({json.dumps(save)}))"); pg.reload(); pg.wait_for_timeout(800)
    for r in range(runs):
        pg.evaluate("()=>{document.querySelector('#shop').classList.remove('on');document.querySelector('#result').classList.remove('on')}")
        pg.evaluate("()=>document.querySelector('#start').click()")
        pg.evaluate(BOT)
        t0 = None
        for i in range(1200):
            pg.wait_for_timeout(100)
            g = pg.evaluate("()=>{const G=__G();return {st:G.state,d:G.R.dist/40,t:G.R.t,h:G.R.hits||0,rows:G.R.rows||0,boss:!!G.R.boss,clear:G.R.clear,v:G.R.v}}")
            if g['st'] != 'run':
                break
        res.append(g)
        pg.evaluate("()=>document.querySelector('#toShop').click()")
    print(json.dumps({'html': os.path.basename(html), 'stage': stage, 'L': L, 'errors': errs}, ensure_ascii=False))
    for g in res:
        print(f"  距離 {g['d']:6.0f}m  時間 {g['t']:5.1f}s  被弾 {g['h']:2d}  列/秒 {g['rows']/max(1,g['t']):.2f}  被弾/分 {g['h']/max(1,g['t'])*60:5.1f}  ボス到達 {g['boss']}  クリア {bool(g['clear'])}")
    print('  平均距離', round(statistics.mean(g['d'] for g in res)), ' 平均 被弾/分', round(statistics.mean(g['h']/max(1, g['t'])*60 for g in res), 1))
os.remove(tp)
