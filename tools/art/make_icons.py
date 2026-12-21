#!/usr/bin/env python3
"""ホーム画面用アイコン（PWA）を作る：緑の角丸に、転がるエリス（旅人の服＋木の枝）。

  python3 tools/art/make_icons.py   → assets/icon/icon-180.png・icon-192.png・icon-512.png・icon-512-maskable.png
転がり用の素材（assets/elis・armor・weapon）から作るので、make_layers.py のあとに実行する。
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
A = os.path.join(ROOT, 'assets')


def main():
    spr = Image.open(os.path.join(A, 'elis', 'roll_base.webp')).convert('RGBA')
    for p in ('armor/roll_armor_00_traveler.webp', 'weapon/roll_weapon_00_branch.webp'):
        spr.alpha_composite(Image.open(os.path.join(A, p)).convert('RGBA'))

    def icon(n, mask=False):
        im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        if mask:   # マスク可能アイコンは端まで塗り、絵を小さめに（OSが丸や角丸に切り抜くため）
            d.rectangle([0, 0, n, n], fill=(143, 209, 106, 255))
        else:
            d.rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * .22), fill=(143, 209, 106, 255))
        d.ellipse([n * .12, n * .62, n * .88, n * .9], fill=(47, 107, 69, 90))
        s = int(n * (.72 if mask else .9)); sp = spr.resize((s, s), Image.LANCZOS)
        im.alpha_composite(sp, ((n - s) // 2, int((n - s) * .45)))
        return im

    os.makedirs(os.path.join(A, 'icon'), exist_ok=True)
    icon(192).save(os.path.join(A, 'icon', 'icon-192.png'))
    icon(512).save(os.path.join(A, 'icon', 'icon-512.png'))
    icon(512, True).save(os.path.join(A, 'icon', 'icon-512-maskable.png'))
    icon(180, True).convert('RGB').save(os.path.join(A, 'icon', 'icon-180.png'))
    print('icons ok')


if __name__ == '__main__':
    main()
