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
    'js/30_art.js',
    'js/40_screen.js',
    'js/50_run.js',
    'js/55_boss.js',
    'js/60_tutorial_step.js',
    'js/70_render.js',
    'js/80_result.js',
    'js/82_mini.js',
    'js/85_shop.js',
    'js/86_extra.js',
    'js/90_input.js',
    'js/95_loop.js',
]

PROD_KEY = "const KEY='elis-mvp-v1';"
DEV_KEY = "const KEY='elis-dev-v1';"
DEV_BADGE = ('<div id="devBadge" style="position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9;'
             'background:#ff5c8a;color:#fff;font:800 12px sans-serif;padding:2px 10px;border-radius:10px;'
             'pointer-events:none">TEST版</div>')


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
    print(f'built {variant}: {out} ({len(html):,} bytes)')


if __name__ == '__main__':
    main()
