#!/usr/bin/env python3
"""オープニング紙芝居の絵を、ゲーム用（縦9:16・720×1280のWebP）に変換する。

  art_src/story/op_01〜06・boss_<ボス>_pre/post・ed_01〜06（.png/.jpg） → assets/story/<同名>.webp
  python3 tools/art/make_story.py

縦横比が9:16でない絵は、中央を基準に9:16へ切り詰める（左右または上下が少し切れる）。
"""
import glob, os
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, H = 720, 1280


def main():
    out = os.path.join(ROOT, 'assets', 'story'); os.makedirs(out, exist_ok=True)
    for p in sorted(glob.glob(os.path.join(ROOT, 'art_src', 'story', '*'))):
        im = Image.open(p).convert('RGB'); w, h = im.size
        if w / h > W / H:   # 横に広い → 左右を切る
            nw = round(h * W / H); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:               # 縦に長い → 上下を切る（上を少し多めに残す）
            nh = round(w * H / W); top = (h - nh) // 3; im = im.crop((0, top, w, top + nh))
        name = os.path.splitext(os.path.basename(p))[0] + '.webp'
        im.resize((W, H), Image.LANCZOS).save(os.path.join(out, name), quality=85, method=4)
        print('ok', name)


if __name__ == '__main__':
    main()
