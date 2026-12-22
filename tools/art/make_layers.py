#!/usr/bin/env python3
"""art_src/ の生成イラストから、ゲーム用の透過レイヤー（assets/*.webp）を作る。

使い方:
    pip install numpy opencv-python pillow
    python3 tools/art/make_layers.py            # art_src/ にあるものを全部作り直す

art_src/ の命名規則（拡張子は .png / .jpg どちらでも可）
    stand_base            立ち絵の素体（紺のインナー姿）。すべての立ち絵の基準
    roll_base             転がりの素体。すべての転がりの基準
    stand_armor_NN_xxx    素体に防具を着せた全身画像  → assets/armor/stand_armor_NN_xxx.webp（差分だけ）
    stand_weapon_NN_xxx   素体に武器を持たせた全身画像 → assets/weapon/stand_weapon_NN_xxx.webp（差分だけ）
    stand_expr_xxx        素体の表情だけを変えた全身画像 → assets/elis/stand_expr_xxx.webp（顔の差分だけ。smile・wink・surprised・dizzy・sleepy）
    stand_skin_NN_xxx     素体にコスチューム（ガチャの見た目装備）を着せた全身画像 → assets/skin/（差分だけ。防具と同じ作り方）
    stand_acc_NN_xxx      素体に小物（頭の飾りなど）をつけた全身画像 → assets/acc/stand_acc_NN_xxx.webp（差分だけ）
    roll_armor_NN_xxx / roll_weapon_NN_xxx / roll_acc_NN_xxx  転がりの同上
    roll_face_mid / roll_face_fast         転がりの表情差分（全体をそのまま使う）

切り抜き枠は固定（CROP_*）。枠を変えると、ゲーム側の FIT_ART（転がりの体の中心と半径）も測り直しが必要。
"""
import os
import tempfile, re, glob, subprocess, sys
import numpy as np, cv2
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'art_src')
OUT = os.path.join(ROOT, 'assets')
TMP = os.path.join(ROOT, '.tmp_art')
CUTOUT = os.path.join(os.path.dirname(__file__), 'cutout.py')

# 立ち絵: 元画像(1752x2336)の (x0,y0,x1,y1) を切り出し、高さ1000pxに縮小
CROP_STAND = (86, 29, 1410, 2289); STAND_H = 1000   # 2026-12-16 ドリルランスの先端・聖剣の柄が入るよう広げた
# 転がり: 元画像(2048x2048)の (x0,y0) から一辺 side の正方形を切り出し、320pxに縮小
CROP_ROLL = (127, 121, 1794); ROLL_SIZE = 320


def find(name):
    for ext in ('.png', '.jpg', '.jpeg', '.webp'):
        p = os.path.join(SRC, name + ext)
        if os.path.exists(p):
            return p
    return None


def cut(name):
    os.makedirs(TMP, exist_ok=True)
    dst = os.path.join(TMP, name + '.png')
    subprocess.run([sys.executable, CUTOUT, find(name), dst], check=True)
    return np.array(Image.open(dst))


def diff_layer(base, full, min_area, drop_navy=False, open_k=3, hole_max=None):
    A = base[..., :3].astype(int); B = full[..., :3].astype(int); fa = full[..., 3]
    d = np.abs(A - B).sum(2)
    m = (d > 45).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((open_k, open_k), np.uint8))   # 細い線だけの差分を捨てる
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > min_area:
            keep[lab == i] = 1
    if hole_max is None:
        cnts, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        fill = np.zeros_like(keep); cv2.drawContours(fill, cnts, -1, 1, -1)
    else:
        # 外周での塗りつぶしはしない（フードや武器が頭を囲むと、頭全体を拾ってしまうため）。小さな穴だけ埋める
        fill = keep.copy()
        hn, hl, hs, _ = cv2.connectedComponentsWithStats((keep == 0).astype(np.uint8))
        for i in range(1, hn):
            x, y, w, h, area = hs[i]
            if area <= hole_max and x > 0 and y > 0 and x + w < keep.shape[1] and y + h < keep.shape[0]:
                fill[hl == i] = 1
    fill[(d < 25) & (keep == 0)] = 0           # 両方で同じ部分（髪・インナー）は素体に任せる
    if drop_navy:                               # 武器レイヤーに素体の紺の袖を入れない
        hsv = cv2.cvtColor(np.ascontiguousarray(full[..., :3]), cv2.COLOR_RGB2HSV)
        fill[(hsv[..., 0] > 100) & (hsv[..., 0] < 135) & (hsv[..., 1] > 50) & (hsv[..., 2] < 130)] = 0
    a = cv2.GaussianBlur((fill * 255).astype(np.uint8), (5, 5), 0)
    return np.dstack([full[..., :3], np.minimum(a, fa)])


def shade_mask(base):
    """インナー（紺）部分の陰影マスク。イラスト未作成の防具を、この部分を染めて仮表示する。"""
    hsv = cv2.cvtColor(np.ascontiguousarray(base[..., :3]), cv2.COLOR_RGB2HSV)
    navy = (hsv[..., 0] > 100) & (hsv[..., 0] < 135) & (hsv[..., 1] > 45) & (hsv[..., 2] < 140) & (base[..., 3] > 0)
    navy = cv2.morphologyEx(navy.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    v = hsv[..., 2].astype(float)
    g = (np.clip(0.45 + (v - 30) / 90 * 0.6, 0.4, 1.0) * 255).astype(np.uint8)
    return np.dstack([g, g, g, cv2.GaussianBlur(navy * 255, (3, 3), 0)])


def save_stand(arr, path):
    x0, y0, x1, y1 = CROP_STAND
    sc = STAND_H / (y1 - y0)
    im = Image.fromarray(arr[y0:y1, x0:x1].astype(np.uint8), 'RGBA').resize((round((x1 - x0) * sc), STAND_H), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path, quality=88, method=4)


def save_roll(arr, path):
    X0, Y0, side = CROP_ROLL
    out = np.zeros((side, side, 4), np.uint8); src = arr.astype(np.uint8)
    sx0, sy0 = max(0, X0), max(0, Y0); sx1, sy1 = min(src.shape[1], X0 + side), min(src.shape[0], Y0 + side)
    out[sy0 - Y0:sy1 - Y0, sx0 - X0:sx1 - X0] = src[sy0:sy1, sx0:sx1]
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(out, 'RGBA').resize((ROLL_SIZE, ROLL_SIZE), Image.LANCZOS).save(path, quality=88, method=4)


# まばたきの差分は、目のまわりだけ残す（生成AIの描き直しで髪・リボン・フードの縁にも差分が出て、
# 防具や小物の上に古い髪がチラついて見えるため）。座標は完成後の立ち絵（586×1000）での目の位置
EYES = [(318, 191, 31, 29), (384, 191, 33, 29)]   # (中心x, 中心y, 横半径, 縦半径)


# 表情の差分は、顔（まゆ・目・ほお・口）の範囲だけ残す。座標は完成後の立ち絵（586×1000）
FACE = (350, 222, 72, 74)   # (中心x, 中心y, 横半径, 縦半径)


def face_only(path):
    im = np.array(Image.open(path).convert('RGBA'))
    m = np.zeros(im.shape[:2], np.uint8)
    x, y, rx, ry = FACE
    cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    m = cv2.GaussianBlur(m, (0, 0), 5)
    im[:, :, 3] = (im[:, :, 3].astype(np.uint16) * m // 255).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def mouth_fill(path, expr_full, base_img):
    """表情パッチの口もと：素体の大きく開いた口を、表情の絵で不透明に覆う。
    表情の絵に素体の口の輪郭が薄く残っている（口のまわりのひげのような線）ので、
    表情の口そのもの以外は周りの肌の色で塗りつぶして（インペイント）から重ねる"""
    im = np.array(Image.open(path).convert('RGBA'))
    x0, x1, y0, y1 = 318, 382, 220, 258                # 口のまわり（あご先の線は入れない）
    ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
    # 顔の肌（素体で不透明・肌色）の範囲。輪郭線と首の外の透明部分を口と取り違えないように
    hb = cv2.cvtColor(np.ascontiguousarray(base_img[..., :3]), cv2.COLOR_RGB2HSV)
    face = ((base_img[..., 3] > 240) & (hb[..., 2] > 200) & (hb[..., 1] < 90)).astype(np.uint8)
    face = cv2.morphologyEx(face, cv2.MORPH_CLOSE, ell(7))
    ff = face.copy(); fm = np.zeros((face.shape[0] + 2, face.shape[1] + 2), np.uint8); cv2.floodFill(ff, fm, (0, 0), 1)
    face = face | (1 - ff)                                  # 口の中（肌色でない）も顔に含める
    face[:y0 - 20] = 0; face[y1 + 12:] = 0
    def core(img, sat, val):
        hsv = cv2.cvtColor(np.ascontiguousarray(img[..., :3]), cv2.COLOR_RGB2HSV)
        m = np.zeros(img.shape[:2], np.uint8)
        m[y0:y1, x0:x1] = (((hsv[y0:y1, x0:x1, 1] > sat) | (hsv[y0:y1, x0:x1, 2] < val)) & (img[y0:y1, x0:x1, 3] > 200)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if n <= 1:
            return m
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        best = max(range(1, n), key=lambda i: st[i, 4] - 3 * (abs(st[i, 0] + st[i, 2] / 2 - cx) + abs(st[i, 1] + st[i, 3] / 2 - cy)))
        m = (lab == best).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ell(7))
        ff = m.copy(); fm = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); cv2.floodFill(ff, fm, (0, 0), 1)
        return m | (1 - ff)
    mb = cv2.dilate(core(base_img, 70, 170), ell(13))          # 素体の口（＋まわり）
    me = cv2.dilate(core(expr_full, 80, 150), ell(7))         # 表情の口
    rgb = np.ascontiguousarray(expr_full[..., :3])
    fixed = cv2.inpaint(rgb, ((mb > 0) & (me == 0)).astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)
    reg = cv2.GaussianBlur((cv2.dilate(((mb | me) > 0).astype(np.uint8), ell(9)) & cv2.erode(face, ell(5))) * 255, (0, 0), 3)
    a = reg.astype(np.float32)[..., None] / 255
    old_a = im[..., 3:4].astype(np.float32) / 255
    out_a = np.maximum(old_a, a)
    im[..., :3] = np.clip((im[..., :3] * old_a * (1 - a) + fixed * a) / np.maximum(out_a, 1e-3), 0, 255).astype(np.uint8)
    im[..., 3] = (out_a[..., 0] * 255).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def fill_small_holes(path, full, max_area=350, under=None):
    """衣装の差分にあいた小さな穴（白いフリルや金属のハイライトが背景の白と間違われて抜けた所）を、
    衣装の絵の色で埋めて不透明にする。腕と体のすき間のような大きなすき間は残す"""
    im = np.array(Image.open(path).convert('RGBA'))
    m = (im[..., 3] > 128).astype(np.uint8)
    if under is not None:                # 下に重なる素体もふくめて囲まれている穴を探す
        m = m | (under[..., 3] > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m, 4)
    fill = np.zeros_like(m)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a > max_area or x == 0 or y == 0 or x + w >= m.shape[1] or y + h >= m.shape[0]:
            continue
        fill[lab == i] = 1
    if not fill.any():
        return 0
    fill = cv2.dilate(fill, np.ones((3, 3), np.uint8)) & (full[..., 3] > 128)
    sel = fill > 0
    im[sel, :3] = full[sel, :3]; im[sel, 3] = 255
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)
    return int(sel.sum())


def eyes_only(path):
    im = np.array(Image.open(path).convert('RGBA'))
    m = np.zeros(im.shape[:2], np.uint8)
    for x, y, rx, ry in EYES:
        cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    m = cv2.GaussianBlur(m, (0, 0), 3)
    im[:, :, 3] = (im[:, :, 3].astype(np.uint16) * m // 255).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def clear_lenses(path):
    """メガネのレンズの内側を透明にする。内側には描き直された目が入っていて、
    まばたきや表情の差し替えの上に古い目が残ってしまうため。左右のレンズは、枠の範囲を半分に分けて求める"""
    im = np.array(Image.open(path).convert('RGBA'))
    ys, xs = np.nonzero(im[:, :, 3] > 40)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    cx, cy, hw, hh = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 4, (y1 - y0) / 2
    m = np.zeros(im.shape[:2], np.uint8)
    for lx in (x0 + hw, x1 - hw):
        cv2.ellipse(m, (int(lx), int(cy)), (int(hw * .7), int(hh * .7)), 0, 0, 360, 255, -1)
    im[m > 0, 3] = 0
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def drop_thin(path, thin_any=False, top=None, rel=None, hairish=False):
    """完成した差分から、細い線だけのかけら（生成AIの描き直しで出る素体の輪郭のずれ）を消す。
    3×3で1回削ってほぼ消える小さなかけら＝線とみなす。武器の本体や太い部品は残る"""
    im = np.array(Image.open(path).convert('RGBA'))
    m = (im[:, :, 3] > 8).astype(np.uint8)
    er = cv2.erode(m, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    for i in range(1, n):
        area = st[i, 4]
        core = int(er[lab == i].sum())
        if (area < 400 or thin_any) and core < area * 0.2:
            im[lab == i, 3] = 0
    if top is not None:          # 小物：頭のあたりより下は捨てる
        im[int(im.shape[0] * top):, :, 3] = 0
    if rel is not None:          # 小物：太い部分（本体）から離れた細い線（髪の輪郭のずれ）を捨てる
        m = (im[:, :, 3] > 8).astype(np.uint8)
        core = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        if core.sum() < m.sum() * 0.2:   # メガネのように細い小物は、弱めに
            core = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        near = cv2.dilate(core, np.ones((9, 9), np.uint8))
        im[near == 0, 3] = 0
    if rel is not None:          # 小物：いちばん大きい部品の rel 倍より小さいかけら（髪の描き直しのずれ）は捨てる
        m = (im[:, :, 3] > 8).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        if n > 1:
            big = st[1:, 4].max()
            for i in range(1, n):
                if st[i, 4] < big * rel:
                    im[lab == i, 3] = 0
    if hairish:                  # 防具：髪の色の小さなかけら（髪の描き直しのずれ）は捨てる
        m = (im[:, :, 3] > 8).astype(np.uint8)
        hsv = cv2.cvtColor(np.ascontiguousarray(im[:, :, :3]), cv2.COLOR_RGB2HSV)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        for i in range(1, n):
            if st[i, 4] > 3000:
                continue
            sel = lab == i
            h, s_, v = hsv[..., 0][sel].mean(), hsv[..., 1][sel].mean(), hsv[..., 2][sel].mean()
            if 8 <= h <= 32 and s_ > 60 and v > 150:
                im[sel, 3] = 0
    Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def fix_wave_hand():
    """毛束なし画像（AIで描き直し）の振っている手は、素体の手と位置がずれている。
    そのままだと毛束に残る素体の手と合わせて手が二つに見えるので、
    毛束なし画像の腕と手を素体の腕と手に置き換え、毛束からは手を消して髪の色で塗りつぶす"""
    d = os.path.join(OUT, 'elis')
    rd = lambda n: np.array(Image.open(os.path.join(d, n + '.webp')).convert('RGBA'))
    base, nt = rd('stand_base'), rd('stand_base_notails')
    x0, x1, y0, y1 = 430, base.shape[1], 230, 380                     # 振っている手と袖のまわり
    ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
    def part(img, cond):
        m = np.zeros(img.shape[:2], np.uint8); m[y0:y1, x0:x1] = cond[y0:y1, x0:x1]
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if n <= 1: return m
        m = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ell(9))
        ff = m.copy(); fm = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); cv2.floodFill(ff, fm, (0, 0), 1)
        return cv2.dilate(m | (1 - ff), ell(5))                      # 輪郭線までふくめる
    def masks(img):
        hs = cv2.cvtColor(np.ascontiguousarray(img[..., :3]), cv2.COLOR_RGB2HSV); op = img[..., 3] > 200
        skin = (hs[..., 1] < 70) & (hs[..., 2] > 200) & op
        sleeve = (hs[..., 0] > 95) & (hs[..., 0] < 135) & (hs[..., 2] < 140) & op
        return part(img, skin.astype(np.uint8)), part(img, sleeve.astype(np.uint8))
    bh, bs = masks(base); nh, ns = masks(nt)
    body = (bh | bs) > 0
    out = nt.copy()
    out[((cv2.dilate(nh, ell(11)) | ns) > 0) & ~body, 3] = 0         # ずれた手（輪郭線まで）と袖を消す
    out[body] = base[body]                                            # 素体の手・袖を入れる
    sub = (out[y0:y1, x0:x1, 3] > 20).astype(np.uint8)                # 消し残りの小さなかけら（指先など）を消す
    n, lab, st, _ = cv2.connectedComponentsWithStats(sub)
    for i in range(1, n):
        if st[i, 4] < 120: out[y0:y1, x0:x1, 3][lab == i] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(d, 'stand_base_notails.webp'), quality=88, method=4)
    hide = cv2.dilate(body.astype(np.uint8), ell(7))
    for side in 'lr':
        t = rd('stand_tail_' + side)
        n4, l4, s4, _ = cv2.connectedComponentsWithStats((t[..., 3] > 20).astype(np.uint8))
        for i4 in range(1, n4):                                       # 毛束から離れた小さなかけらを消す（揺れると浮いて見える）
            if s4[i4, 4] < 400: t[l4 == i4, 3] = 0
        h2 = hide & (t[..., 3] > 0)
        if not h2.any():
            Image.fromarray(t, 'RGBA').save(os.path.join(d, 'stand_tail_' + side + '.webp'), quality=88, method=4); continue
        t[..., :3] = cv2.inpaint(np.ascontiguousarray(t[..., :3]), h2 * 255, 9, cv2.INPAINT_TELEA)
        Image.fromarray(t, 'RGBA').save(os.path.join(d, 'stand_tail_' + side + '.webp'), quality=88, method=4)

    # 止まっているときに素体と同じ見た目になるよう、毛束のまわり（25px・肩より上）では、毛束なし素体を素体の髪に置き換え、
    # 毛束と素体のすき間（素体では髪がある所）も素体の髪で埋める。毛束なし素体（描き直し）の横髪の線がずれて、
    # 髪が二重に見えたり、すき間から背景が透けたりしないように
    nt3, tl3, tr3 = rd('stand_base_notails'), rd('stand_tail_l'), rd('stand_tail_r')
    tm = ((tl3[..., 3] > 20) | (tr3[..., 3] > 20)).astype(np.uint8)
    zone2 = cv2.dilate(tm, ell(51)) > 0; zone2[380:] = False
    rest_a = np.maximum(np.maximum(tl3[..., 3], tr3[..., 3]), nt3[..., 3])
    core = cv2.erode(tm, ell(9)) > 0
    side = zone2 & ~core & (base[..., 3] > 128) & (nt3[..., 3] > 60)       # 毛束なし素体の横髪 → 素体の色・線にそろえる
    holes = zone2 & (base[..., 3] > 128) & (rest_a < 160) & ~(cv2.dilate(body.astype(np.uint8), ell(15)) > 0)   # すき間 → 動く毛束のほうに足す（手のまわりは除く）
    nt3[side] = base[side]
    Image.fromarray(nt3, 'RGBA').save(os.path.join(d, 'stand_base_notails.webp'), quality=88, method=4)
    xs = np.arange(base.shape[1])[None, :]
    for side_k, t3, sel in (('l', tl3, holes & (xs < base.shape[1] // 2)), ('r', tr3, holes & (xs >= base.shape[1] // 2))):
        t3[sel] = base[sel]
        Image.fromarray(t3, 'RGBA').save(os.path.join(d, 'stand_tail_' + side_k + '.webp'), quality=88, method=4)
    # 毛束の付け根の静止コピー（揺れた毛束と横髪のすき間を埋める）。毛束なし素体の頭のすぐ近く（15px・肩より上）だけにして、
    # 毛束が揺れても外側に「二重の髪」が見えないようにする
    nt2, tl, tr = rd('stand_base_notails'), rd('stand_tail_l'), rd('stand_tail_r')
    near = cv2.dilate((nt2[..., 3] > 128).astype(np.uint8), ell(31)) > 0
    near[240:] = False                      # 頭のまわりだけ（肩より下は揺れた毛束の外に残って二重に見える）
    back = np.zeros_like(tl)
    for t in (tl, tr):
        sel = near & (t[..., 3] > 0)
        back[sel] = t[sel]
    back[..., 3] = (back[..., 3] * cv2.GaussianBlur(near.astype(np.float32), (0, 0), 4)).astype(np.uint8)
    Image.fromarray(back, 'RGBA').save(os.path.join(d, 'stand_tail_back.webp'), quality=88, method=4)

def strip_hair_bits():
    """防具・武器・コスチュームの立ち絵の差分に混じった髪のかけら（衣装の絵で毛束の描き方が違った所）を消す。
    静止したまま残ると、揺れる毛束と合わせて髪が二重に見えるため。毛束のある範囲にある、
    服や武器の本体とつながっていない小さなかけらだけを消す"""
    d = os.path.join(OUT, 'elis')
    rd = lambda p: np.array(Image.open(p).convert('RGBA'))
    tails = np.zeros(rd(os.path.join(d, 'stand_base.webp')).shape[:2], np.uint8)
    for side in 'lr':
        tails |= (rd(os.path.join(d, 'stand_tail_' + side + '.webp'))[..., 3] > 20).astype(np.uint8)
    base = rd(os.path.join(d, 'stand_base.webp'))
    hb = cv2.cvtColor(np.ascontiguousarray(base[..., :3]), cv2.COLOR_RGB2HSV)
    hair_base = ((hb[..., 0] >= 10) & (hb[..., 0] <= 34) & (hb[..., 1] > 50) & (hb[..., 2] > 120) & (base[..., 3] > 128))
    zone = cv2.dilate(tails | (hair_base & (np.arange(base.shape[0])[:, None] < 300)).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    for folder in ('armor', 'weapon', 'skin'):     # 小物は頭の上にあって小さいので対象にしない
        for path in glob.glob(os.path.join(OUT, folder, 'stand_*.webp')):
            im = rd(path)
            # 服や武器の本体とつながっていない、毛束の範囲にある小さなかけら（髪の筋）だけを消す。
            # 色では消さない（レインコートの黄色や着ぐるみの茶色を髪と間違えるため）
            n, lab, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 20).astype(np.uint8))
            for i in range(1, n):
                if st[i, 4] >= 1500: continue
                comp = lab == i
                if (comp & zone).sum() >= .7 * st[i, 4]: im[comp, 3] = 0
            Image.fromarray(im, 'RGBA').save(path, quality=88, method=4)


def main():
    made = []
    for kind, saver in (('stand', save_stand), ('roll', save_roll)):
        if not find(kind + '_base'):
            continue
        base = cut(kind + '_base')
        if kind == 'roll':  # 生成AIの出力サイズが違っても、基準に合わせる
            pass
        saver(base, os.path.join(OUT, 'elis', kind + '_base.webp')); made.append(kind + '_base')
        saver(shade_mask(base), os.path.join(OUT, 'elis', kind + '_inner_mask.webp')); made.append(kind + '_inner_mask')
        names = sorted({os.path.splitext(os.path.basename(p))[0] for p in glob.glob(os.path.join(SRC, kind + '_*'))})
        for nm in names:
            if nm == kind + '_base':
                continue
            full = cut(nm)
            # 解像度が違う画像（生成AIの出力サイズ違い）は、小さいほうの解像度で差分を取ってから基準サイズに戻す。
            # 大きいほうに引き伸ばして比べると、線のぼやけが差分として拾われ、輪郭線がレイヤーに混ざるため。
            small = full.shape[:2] != base.shape[:2]
            ref = np.array(Image.fromarray(base.astype(np.uint8), 'RGBA').resize((full.shape[1], full.shape[0]), Image.LANCZOS)) if small else base
            k = full.shape[1] / base.shape[1]
            up = lambda a: np.array(Image.fromarray(a.astype(np.uint8), 'RGBA').resize((base.shape[1], base.shape[0]), Image.LANCZOS)) if small else a
            if re.match(kind + r'_armor_', nm):
                lay = diff_layer(ref, full, int(3000 * k * k), open_k=7 if small else 3, hole_max=1500 if small else None)
                # 服は素体の紺のインナーを覆うので、インナーの範囲は全部レイヤーに入れる（黒い服など、紺との差が小さい色が抜けないように）
                inner = (shade_mask(ref)[..., 3] > 0).astype(np.uint8)
                inner = cv2.morphologyEx(inner, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
                lay[..., 3] = np.maximum(lay[..., 3], np.minimum(cv2.GaussianBlur(inner * 255, (5, 5), 0), full[..., 3]))
                saver(up(lay), os.path.join(OUT, 'armor', nm + '.webp'))
                drop_thin(os.path.join(OUT, 'armor', nm + '.webp'), thin_any=True, hairish=True)
                tmpf = os.path.join(tempfile.gettempdir(), nm + '_full.png'); saver(up(full), tmpf)
                tmpr = os.path.join(tempfile.gettempdir(), nm + '_ref.png'); saver(up(ref), tmpr)
                fill_small_holes(os.path.join(OUT, 'armor', nm + '.webp'), np.array(Image.open(tmpf).convert('RGBA')),
                                 under=np.array(Image.open(tmpr).convert('RGBA')))
            elif re.match(kind + r'_weapon_', nm):
                saver(up(diff_layer(ref, full, int(1500 * k * k), drop_navy=(kind == 'roll'), open_k=7 if small else 3, hole_max=1500 if small else None)), os.path.join(OUT, 'weapon', nm + '.webp'))
                drop_thin(os.path.join(OUT, 'weapon', nm + '.webp'), thin_any=True)   # 体の輪郭のずれ（細い線）は大きくても消す
            elif re.match(kind + r'_skin_', nm):
                # コスチューム（見た目だけの衣装）：防具と同じ作り方
                lay = diff_layer(ref, full, int(3000 * k * k), open_k=7 if small else 3, hole_max=1500 if small else None)
                inner = (shade_mask(ref)[..., 3] > 0).astype(np.uint8)
                inner = cv2.morphologyEx(inner, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
                lay[..., 3] = np.maximum(lay[..., 3], np.minimum(cv2.GaussianBlur(inner * 255, (5, 5), 0), full[..., 3]))
                saver(up(lay), os.path.join(OUT, 'skin', nm + '.webp'))
                drop_thin(os.path.join(OUT, 'skin', nm + '.webp'), thin_any=True, hairish=True)
                tmpf = os.path.join(tempfile.gettempdir(), nm + '_full.png'); saver(up(full), tmpf)
                tmpr = os.path.join(tempfile.gettempdir(), nm + '_ref.png'); saver(up(ref), tmpr)
                fill_small_holes(os.path.join(OUT, 'skin', nm + '.webp'), np.array(Image.open(tmpf).convert('RGBA')),
                                 under=np.array(Image.open(tmpr).convert('RGBA')))
            elif re.match(kind + r'_acc_', nm):
                saver(up(diff_layer(ref, full, int(150 * k * k), open_k=3, hole_max=1500 if small else None)), os.path.join(OUT, 'acc', nm + '.webp'))
                drop_thin(os.path.join(OUT, 'acc', nm + '.webp'), thin_any=True, top=.3 if kind == 'stand' else .5, rel=.3)
                if 'glasses' in nm:
                    clear_lenses(os.path.join(OUT, 'acc', nm + '.webp'))
            elif kind == 'roll' and re.match(r'roll_face_', nm):
                saver(up(full), os.path.join(OUT, 'elis', nm + '.webp'))
            elif kind == 'stand' and re.match(r'stand_expr_', nm):
                # 表情：顔のまわりの差分だけを、上に重ねるパッチとして取り出す（拠点の立ち絵の動き用）
                lay = up(diff_layer(ref, full, int(120 * k * k), open_k=3))
                saver(lay, os.path.join(OUT, 'elis', nm + '.webp'))
                face_only(os.path.join(OUT, 'elis', nm + '.webp'))
                drop_thin(os.path.join(OUT, 'elis', nm + '.webp'), thin_any=True)   # 髪の輪郭のずれ（細い線）を消す
                tmpf = os.path.join(tempfile.gettempdir(), nm + '_full.png'); saver(up(full), tmpf)
                mouth_fill(os.path.join(OUT, 'elis', nm + '.webp'), np.array(Image.open(tmpf).convert('RGBA')),
                           np.array(Image.open(os.path.join(OUT, 'elis', 'stand_base.webp')).convert('RGBA')))
            elif kind == 'stand' and re.match(r'stand_face_', nm):
                # まばたき：目のまわりの差分だけを、上に重ねるパッチとして取り出す
                lay = up(diff_layer(ref, full, int(200 * k * k), open_k=5 if small else 3))
                lay[int(lay.shape[0] * 0.3):, :, 3] = 0          # 顔より下の差分（ノイズ）は捨てる
                saver(lay, os.path.join(OUT, 'elis', nm + '.webp'))
                eyes_only(os.path.join(OUT, 'elis', nm + '.webp'))
            elif nm == 'stand_base_notails':
                # ツインテール：揺らすために、毛束だけを左右別のレイヤーにする
                saver(up(full), os.path.join(OUT, 'elis', 'stand_base_notails.webp'))
                nt = np.array(Image.fromarray(full.astype(np.uint8), 'RGBA').resize((base.shape[1], base.shape[0]), Image.LANCZOS)) if small else full
                tails = diff_layer(nt, base, 3000)               # 素体にあって、毛束なし画像にない部分＝毛束
                # 髪の色（金〜オレンジ）とその輪郭線だけを残す。描き直されたリボン・宝石・指が混ざらないように
                hsv = cv2.cvtColor(np.ascontiguousarray(base[..., :3]), cv2.COLOR_RGB2HSV)
                hair = ((hsv[..., 0] >= 8) & (hsv[..., 0] <= 35) & (hsv[..., 1] > 35) & (hsv[..., 2] > 110)).astype(np.uint8)
                hair = cv2.morphologyEx(hair, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
                hair = cv2.dilate(hair, np.ones((5, 5), np.uint8))
                n_, lab_, st_, _ = cv2.connectedComponentsWithStats(hair)
                big = np.zeros_like(hair)
                for i in range(1, n_):
                    if st_[i, 4] > 20000: big[lab_ == i] = 1
                tails[..., 3] = np.where(big > 0, tails[..., 3], 0)
                # 毛束は素体より後ろに描く（手や顔が手前になり、混ざった指の線などは隠れる）
                # 揺れの軸：リボンの宝石（青）の位置
                gem = (hsv[..., 0] > 85) & (hsv[..., 0] < 115) & (hsv[..., 1] > 80) & (hsv[..., 2] > 120)
                cx = base.shape[1] // 2
                for side, sl in (('l', slice(0, cx)), ('r', slice(cx, None))):
                    t = tails.copy(); mask = np.zeros(t.shape[:2], bool); mask[:, sl] = True; t[~mask, 3] = 0
                    saver(t, os.path.join(OUT, 'elis', f'stand_tail_{side}.webp'))
                    # 左右それぞれ、いちばん大きな塊（毛束本体）だけを残す
                    am = (t[..., 3] > 20).astype(np.uint8)
                    n2, l2, s2, _ = cv2.connectedComponentsWithStats(cv2.dilate(am, np.ones((7, 7), np.uint8)))
                    if n2 > 1:
                        keep_i = 1 + int(np.argmax(s2[1:, 4])); t[l2 != keep_i, 3] = 0
                    # 揺らしたときに透けないよう、毛束の中の穴（毛束なし画像と同じだった所）を素体の色で埋めて不透明にする。
                    # 輪郭だけ素体のアルファに合わせ、リボンの赤は毛束に入れない（揺れるとリボンが二重に見えるため）
                    solid = (t[..., 3] > 20).astype(np.uint8)
                    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
                    ff = solid.copy(); hh, ww = ff.shape; m2 = np.zeros((hh + 2, ww + 2), np.uint8)
                    cv2.floodFill(ff, m2, (0, 0), 1); solid = solid | (1 - ff)      # 囲まれた穴を埋める
                    solid[~mask] = 0
                    red = ((hsv[..., 0] < 7) | (hsv[..., 0] > 165)) & (hsv[..., 1] > 130) & (hsv[..., 2] > 120)
                    solid[cv2.dilate(red.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
                    # 毛束に重なっている手・腕・体（毛束なし画像で不透明で、髪の色でない所）は、毛束と一緒に動くと
                    # 手が二重に見えるので、まわりの髪の色で塗りつぶす（インペイント）
                    bh = (hsv[..., 0] >= 8) & (hsv[..., 0] <= 35) & (hsv[..., 1] > 35) & (hsv[..., 2] > 110)   # 素体の髪の色
                    keep = cv2.dilate(bh.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0                   # 髪とその輪郭線
                    occl = (((nt[..., 3] > 200) | ~keep) & (solid > 0)).astype(np.uint8)   # 毛束なし画像で隠れる所は全部（手や顔が描かれている）
                    occl = cv2.morphologyEx(occl, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
                    n3, l3, s3, _ = cv2.connectedComponentsWithStats(occl)
                    for i3 in range(1, n3):
                        if s3[i3, 4] < 60: occl[l3 == i3] = 0           # 髪の細い影は残す
                    occl = cv2.dilate(occl, np.ones((7, 7), np.uint8))
                    t = base.copy()
                    t[..., :3] = cv2.inpaint(np.ascontiguousarray(base[..., :3]), occl * 255, 9, cv2.INPAINT_TELEA)
                    t[..., 3] = np.minimum(base[..., 3], solid * 255)
                    saver(t, os.path.join(OUT, 'elis', f'stand_tail_{side}.webp'))
                    g_ = gem.copy(); g_[~mask] = False; g_[int(base.shape[0] * 0.2):, :] = False
                    gy, gx = np.where(g_)
                    x0, y0, x1, y1 = CROP_STAND; sc = STAND_H / (y1 - y0)
                    print(f'TAIL_PIVOT_{side} 出力座標', round((gx.mean() - x0) * sc, 1), round((gy.mean() - y0) * sc, 1))
            else:
                print('skip (命名規則外):', nm); continue
            made.append(nm)
    if 'stand_base_notails' in made:
        fix_wave_hand()
        strip_hair_bits()
    for nm in made:
        print('ok', nm)


if __name__ == '__main__':
    main()
