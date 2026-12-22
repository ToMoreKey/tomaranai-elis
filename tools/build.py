#!/usr/bin/env python3
"""src/ から単一の index.html を生成する。標準ライブラリのみ。

使い方: python3 tools/build.py [出力先(省略時 index.html)] [--variant prod|dev]
  prod(既定): 本番ビルド。リポジトリの index.html はこれ。
  dev: テスト版ビルド。セーブのキーを本番と分け、画面右上に「TEST版」を出す。

結合順は下の JS_ORDER が正本。ファイルを足したらここへ追記する。
  src/index.template.html … HTMLとCSSの骨組み（{{JS}} の位置にJSが入る）
  src/js/10_data.js       … 数値・定義データ（ステージ・ボス・装備・セーブ初期値）
  src/js/*.js             … ロジック
ゲーム全体は1つのブロック { ... } に結合されるため、各ファイルの定数・関数は互いに見える。
画像は assets/ に別ファイルとして置き、相対パスで読み込む（埋め込まない）。
"""
import os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'src')

JS_ORDER = [
    'js/00_util.js',
    'js/10_data.js',
    'js/12_content.js',
    'js/20_procedural_art.js',
    'js/25_audio.js',
    'js/26_bgm.js',
    'js/30_art.js',
    'js/40_screen.js',
    'js/50_run.js',
    'js/55_boss.js',
    'js/60_tutorial_step.js',
    'js/70_render.js',
    'js/80_result.js',
    'js/82_mini.js',
    'js/83_polish.js',
    'js/85_shop.js',
    'js/86_extra.js',
    'js/87_stand_act.js',
    'js/88_quality.js',
    'js/89_gacha.js',
    'js/84_tabs.js',
    'js/90_input.js',
    'js/95_loop.js',
]

PROD_KEY = "const KEY='elis-mvp-v1';"
DEV_KEY = "const KEY='elis-dev-v1';"
DEV_BADGE = ('<div id="devBadge" style="position:fixed;left:6px;bottom:calc(126px + env(safe-area-inset-bottom));z-index:9;opacity:.85;'
             'background:#ff5c8a;color:#fff;font:800 10px sans-serif;padding:2px 8px;border-radius:8px;'
             'pointer-events:none;white-space:nowrap">TEST版 <span class="ver" style="font-weight:500;opacity:.9">__BUILD_VER__</span></div>')
# __BUILD_VER__ は公開時に tools/make_site.py が「コミットの短いID・日時（日本時間）」に置き換える。手元のビルドでは「手元ビルド」と表示


def build(variant='prod'):
    tpl = open(os.path.join(SRC, 'index.template.html'), encoding='utf-8').read()
    listed = set(JS_ORDER)
    for f in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if f.endswith('.js') and 'js/' + f not in listed:
            sys.exit(f'src/js/{f} が JS_ORDER に登録されていません（tools/build.py）')
    js = ''.join(open(os.path.join(SRC, p), encoding='utf-8').read() for p in JS_ORDER)
    if tpl.count('{{JS}}') != 1:
        sys.exit('テンプレートに {{JS}} が1つだけ必要です')
    # assets/ にある画像の一覧を埋め込む。一覧にない画像（まだ届いていない絵）は読みに行かず、仮表示にする
    have = []
    for d, _, fs in os.walk(os.path.join(ROOT, 'assets')):
        for f in fs:
            have.append(os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/'))
    js = 'const HAVE=new Set(' + repr(sorted(have)).replace("'", '"') + ');\n' + js
    html = tpl.replace('{{JS}}', '\n{\n' + js + '}\n')
    if variant == 'dev':
        if html.count(PROD_KEY) != 1:
            sys.exit('セーブのキーが見つかりません')
        html = html.replace(PROD_KEY, DEV_KEY)
        html = html.replace('<title>', '<title>[TEST] ', 1)
        html = html.replace('<div id="app">', '<div id="app">' + DEV_BADGE, 1)
    return html


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    variant = 'dev' if '--variant' in sys.argv and sys.argv[sys.argv.index('--variant') + 1] == 'dev' else 'prod'
    args = [a for a in args if a not in ('prod', 'dev')]
    out = args[0] if args else os.path.join(ROOT, 'index.html')
    html = build(variant)
    open(out, 'w', encoding='utf-8', newline='\n').write(html)
    write_pwa(os.path.dirname(os.path.abspath(out)), variant, html)
    print(f'built {variant}: {out} ({len(html):,} bytes)')


def write_pwa(d, variant, html):
    """ホーム画面に追加（PWA）用の manifest と service worker を index.html の隣に書く。
    service worker のキャッシュ名に index.html と素材の中身のハッシュを入れ、更新したら古いキャッシュを捨てる"""
    import hashlib, json
    test = variant == 'dev'
    man = {'name': ('[TEST] ' if test else '') + '止まらないエリス！', 'short_name': ('TEST ' if test else '') + 'エリス',
           'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'portrait',
           'background_color': '#2f6b45', 'theme_color': '#2f6b45', 'lang': 'ja',
           'icons': [{'src': 'assets/icon/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                     {'src': 'assets/icon/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                     {'src': 'assets/icon/icon-512-maskable.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    open(os.path.join(d, 'manifest.webmanifest'), 'w', encoding='utf-8', newline='\n').write(json.dumps(man, ensure_ascii=False, indent=1))
    have = []
    for dd, _, fs in os.walk(os.path.join(ROOT, 'assets')):
        for f in fs:
            have.append(os.path.relpath(os.path.join(dd, f), ROOT).replace(os.sep, '/'))
    # 画像だけ直したとき（index.html が同じとき）も古い画像のキャッシュを捨てるよう、素材の中身もハッシュに入れる
    hs = hashlib.sha1(html.encode('utf-8'))
    for f in sorted(have):
        hs.update(f.encode('utf-8')); hs.update(open(os.path.join(ROOT, f), 'rb').read())
    ver = hs.hexdigest()[:10]
    sw = '''// ビルドで自動生成（tools/build.py）。直接編集しない
const CACHE='elis-%(ver)s';
const PRE=%(pre)s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('elis-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// ページ本体は「ネット優先（だめならキャッシュ）」、画像などは「キャッシュ優先」
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./',c));return r}).catch(()=>caches.match('./')));return}
 e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r})));
});
''' % {'ver': ver, 'pre': json.dumps(['./', 'manifest.webmanifest'] + sorted(have), ensure_ascii=False)}
    open(os.path.join(d, 'sw.js'), 'w', encoding='utf-8', newline='\n').write(sw)


if __name__ == '__main__':
    main()
