#!/usr/bin/env python3
"""基本動作テスト（本番ビルドとテスト版ビルド）。
  初回のみ: pip install playwright && playwright install chromium
  python3 tools/test_smoke.py
確認すること:
  - ページエラーが出ない／イラスト素材がすべて読み込める
  - 新規セーブで、出発時にオープニング紙芝居が出て、スキップできる
  - 新規セーブでチュートリアルが最後まで進み、完了フラグが保存される
  - ランが始まり、止まるとリザルトが出る
  - テスト版はセーブのキーが本番と別で、「TEST版」が出る。本番にはテスト版の印がない
"""
import functools, http.server, os, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
fails = []


def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({info})' if info else ''))
    if not ok:
        fails.append(name)


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def run_page(pg, url, key, dev=False):
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    bad = []
    pg.on('response', lambda r: r.status >= 400 and '/assets/' in r.url and '/story/' not in r.url and bad.append(r.url))
    pg.goto(url); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(1500)
    check('素材の読み込み', not bad, ', '.join(bad))
    check('出発ボタンが有効', pg.is_enabled('#start'))
    check('拠点は下タブ6つで、開いたらホーム', pg.evaluate("document.querySelectorAll('#tabBar [data-tab]').length==6&&document.querySelector('#shop').dataset.tab=='home'&&!document.querySelector('#start').offsetParent"))
    pg.evaluate("document.querySelector('#tabBar [data-tab=rec]').click()")
    check('ホームになかよし度と背景ボタン・ステージタブに★目標の欄がある', pg.evaluate("!!document.querySelector('#affChip')&&!!document.querySelector('#bgBtn')&&!!document.querySelector('#goalBox')"))
    check('設定に画面の揺れ・文字の大きさ・左手モードがある', pg.evaluate("['shake','big','left'].every(k=>document.querySelector('[data-opt='+k+']'))"))
    if dev:
        before = pg.evaluate(f"()=>JSON.parse(localStorage.getItem('{key}')||'{{}}').coins||0")
        pg.click('#devGold'); pg.wait_for_timeout(200)
        after = pg.evaluate(f"()=>JSON.parse(localStorage.getItem('{key}')||'{{}}').coins||0")
        check('テスト版：ゴールド＋10,000ボタン', after - before == 10000, f'{before}→{after}')
    else:
        check('本番：ゴールドボタンは出ない', not pg.is_visible('#devGold'))
    pg.evaluate("document.querySelector('#tabBar [data-tab=stage]').click()")
    check('ステージタブに出発ボタンが出る', pg.is_visible('#start'))
    pg.click('#start'); pg.wait_for_timeout(800)
    story = pg.evaluate("document.querySelector('#story').classList.contains('on')")
    check('初回はオープニング紙芝居が出る', story)
    if story:
        pg.click('#story', position={'x': 195, 'y': 300}); pg.wait_for_timeout(300)   # タップで進められる
        pg.click('#storySkip'); pg.wait_for_timeout(300)
        check('スキップでランが始まる', not pg.evaluate("document.querySelector('#story').classList.contains('on')"))
    pg.wait_for_timeout(1200)
    for _ in range(3):
        pg.mouse.move(200, 600); pg.mouse.down(); pg.mouse.move(60, 600, steps=8); pg.mouse.move(330, 600, steps=12); pg.mouse.up()
    done = 0
    for _ in range(250):
        pg.wait_for_timeout(100)
        done = pg.evaluate(f"()=>{{try{{return (JSON.parse(localStorage.getItem('{key}')||'{{}}').tut)||0}}catch(e){{return 0}}}}")
        if done:
            break
    check('チュートリアル完了', bool(done))
    talk = False; revive = False
    for _ in range(900):   # 操作しなければいずれ止まる（ボスまで行ったら掛け合いをスキップ）
        pg.wait_for_timeout(100)
        if pg.evaluate("document.querySelector('#story').classList.contains('on')"):
            talk = True; pg.evaluate("document.querySelector('#storySkip').click()")
        if pg.evaluate("document.querySelector('#reviveOv').classList.contains('on')"):
            revive = True; pg.evaluate("document.querySelector('#reviveNo').click()")
        if pg.evaluate("document.querySelector('#result').classList.contains('on')"):
            break
    check('リザルト表示', pg.evaluate("document.querySelector('#result').classList.contains('on')"))
    if talk:
        check('ボス前の掛け合いが出てスキップできる', True)
    check('実績「はじめの一転がり」が達成される', 'run1' in pg.evaluate(f"()=>JSON.parse(localStorage.getItem('{key}')).ach"))
    pg.click('#toShop'); pg.wait_for_timeout(400)
    check('ランから戻るとステージタブ', pg.evaluate("document.querySelector('#shop').dataset.tab=='stage'"))
    # ステージ1はやさしくしたので、最初のランでクリアすることがある。クリア済みならエンドレスが選べ、未クリアなら選べない
    cl1 = pg.evaluate(f"()=>JSON.parse(localStorage.getItem('{key}')).cleared>=1")
    check('あそびかたの選択が出る（ステージ1未クリアならエンドレス・デイリーが無効、クリア済みなら有効）', pg.evaluate("document.querySelectorAll('#mList [data-mode]').length==4") and pg.evaluate("document.querySelector('[data-mode=endless]').disabled") == (not cl1))
    pg.evaluate("document.querySelector('#openDex').click()"); pg.wait_for_timeout(300)
    check('図鑑が開く', pg.evaluate("document.querySelector('#panel').classList.contains('on')&&document.querySelectorAll('[data-dex]').length==16"))
    pg.evaluate("document.querySelector('#panelClose').click()"); pg.evaluate("document.querySelector('#openAch').click()"); pg.wait_for_timeout(300)
    check('実績が開く', pg.evaluate("document.querySelectorAll('[data-ach]').length==18"))
    pg.evaluate("document.querySelector('#panelClose').click()")
    # 全ステージとエンドレスを少しずつ走らせて、途中でエラー（フリーズ）が出ないか確かめる
    sweep = {'coins': 0, 'cleared': 5, 'stage': 1, 'tut': 1, 'seenOP': 1, 'L': {'atk': 40, 'spd': 6, 'cute': 4},
             'talk': {k + w: 1 for k in ['king', 'tank', 'golem', 'knight', 'maou'] for w in ['_pre', '_post']}, 'seenED': 1}
    for mode, st in [('stage', 1), ('stage', 2), ('stage', 3), ('stage', 4), ('stage', 5), ('endless', 1)]:
        sweep.update(mode=mode, stage=st)
        pg.evaluate(f"s=>localStorage.setItem('{key}',JSON.stringify(s))", sweep); pg.reload(); pg.wait_for_timeout(800)
        pg.evaluate("document.querySelector('#start').click()")
        for i in range(40):
            pg.wait_for_timeout(250)
            if i % 4 == 0:
                pg.mouse.move(195, 600); pg.mouse.down(); pg.mouse.move(120 + (i * 37) % 160, 600, steps=4); pg.mouse.up()
    check('全ステージ・エンドレスを走ってもエラーなし', not errs, ' / '.join(errs[:3]))
    # 一時停止・のんびり・ミッション・PWA
    sweep.update(mode='relax', stage=1, coins=0)
    pg.evaluate(f"s=>localStorage.setItem('{key}',JSON.stringify(s))", sweep); pg.reload(); pg.wait_for_timeout(800)
    check('ミッションが3つ出る', pg.evaluate("document.querySelectorAll('#misList .mis > div').length==3"))
    check('音量スライダー（拠点）', pg.evaluate("document.querySelectorAll('#shop [data-vol]').length==2"))
    pg.evaluate("document.querySelector('#panel').classList.remove('on');document.querySelector('#start').click()"); pg.wait_for_timeout(2500)
    pg.evaluate("document.querySelector('#pauseBtn').click()"); pg.wait_for_timeout(300)
    check('一時停止できる', pg.evaluate("document.querySelector('#pauseOv').classList.contains('on')"))
    pg.evaluate("document.querySelector('#resumeBtn').click()"); pg.wait_for_timeout(300)
    check('一時停止から再開できる', not pg.evaluate("document.querySelector('#pauseOv').classList.contains('on')"))
    pg.wait_for_timeout(1500); pg.evaluate("document.querySelector('#pauseBtn').click()"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#quitBtn').click()"); pg.wait_for_timeout(1200)
    check('のんびりを途中で終えてリザルト', pg.evaluate("document.querySelector('#result').classList.contains('on')") and 'のんびり' in pg.inner_text('#rTitle'))
    check('manifest と sw.js がある', pg.evaluate("fetch('manifest.webmanifest').then(r=>r.ok)") and pg.evaluate("fetch('sw.js').then(r=>r.ok)"))
    check('一時停止後もエラーなし', not errs, ' / '.join(errs[:3]))


def main():
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'build.py')])
    tmp = os.path.join(ROOT, '.tmp_test_dev.html')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), tmp, '--variant', 'dev'])
    prod = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    check('本番にテスト版の印がない', 'elis-dev-v1' not in prod and 'devBadge' not in prod)
    dev = open(tmp, encoding='utf-8').read()
    check('テスト版はセーブが別', "const KEY='elis-dev-v1';" in dev and 'TEST版' in dev)
    s = serve(); base = f'http://127.0.0.1:{s.server_address[1]}/'
    with sync_playwright() as p:
        b = p.chromium.launch()
        print('--- 本番ビルド'); run_page(b.new_page(viewport={'width': 390, 'height': 780}), base + 'index.html', 'elis-mvp-v1')
        print('--- テスト版ビルド'); run_page(b.new_page(viewport={'width': 390, 'height': 780}), base + '.tmp_test_dev.html', 'elis-dev-v1', dev=True)
        b.close()
    s.shutdown(); os.remove(tmp)
    print('RESULT:', 'OK' if not fails else 'NG ' + ', '.join(fails))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
