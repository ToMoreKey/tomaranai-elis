#!/usr/bin/env python3
"""ボスのイラストを、ゲーム用（透過・正方形・400pxのWebP）に変換する。

  art_src/boss/boss_king.jpg など → assets/boss/boss_king.webp
  python3 tools/art/make_bosses.py

白い背景を切り抜き、絵の範囲に合わせて正方形に収める（中心を合わせ、余白6%）。
"""
import glob, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SIZE = 400


def main():
    out = os.path.join(ROOT, 'assets', 'boss'); os.makedirs(out, exist_ok=True)
    tmp = os.path.join(ROOT, '.tmp_art'); os.makedirs(tmp, exist_ok=True)
    for p in sorted(glob.glob(os.path.join(ROOT, 'art_src', 'boss', 'boss_*'))):
        name = os.path.splitext(os.path.basename(p))[0]
        cut = os.path.join(tmp, name + '.png')
        subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'cutout.py'), p, cut], check=True)
        im = Image.open(cut); a = np.array(im)[..., 3] > 20
        ys, xs = np.where(a); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        side = int(max(x1 - x0, y1 - y0) * 1.06); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        sq.paste(im.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)), (0, 0))
        sq.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(out, name + '.webp'), quality=88, method=4)
        print('ok', name)


if __name__ == '__main__':
    main()
