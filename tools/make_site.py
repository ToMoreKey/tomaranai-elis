#!/usr/bin/env python3
"""公開用サイトを組み立てる（GitHub Actions から使う）。標準ライブラリのみ。

  python3 tools/make_site.py --main <mainのチェックアウト> --dev <devのチェックアウト> --out <出力先>

  出力先/        … 本番（main の index.html と assets/ をそのまま）
  出力先/dev/    … テスト版（dev をテスト版ビルドしたもの。セーブを本番と分け、右上に「TEST版」）
"""
import argparse, os, shutil, subprocess, sys

FILES = ['index.html', '.nojekyll', 'manifest.webmanifest', 'sw.js']


def copy_common(src, dst):
    os.makedirs(dst, exist_ok=True)
    for f in FILES:
        sp = os.path.join(src, f)
        if os.path.exists(sp):
            shutil.copy2(sp, os.path.join(dst, f))
    ad = os.path.join(src, 'assets')
    if os.path.isdir(ad):
        shutil.copytree(ad, os.path.join(dst, 'assets'), dirs_exist_ok=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--dev', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    if os.path.exists(a.out):
        shutil.rmtree(a.out)
    copy_common(a.main, a.out)
    dev_out = os.path.join(a.out, 'dev')
    copy_common(a.dev, dev_out)
    subprocess.check_call([sys.executable, os.path.join(a.dev, 'tools', 'build.py'),
                           os.path.join(dev_out, 'index.html'), '--variant', 'dev'])
    print('site built:', a.out)


if __name__ == '__main__':
    main()
