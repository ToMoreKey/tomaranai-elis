"""生成画像が元画像（素体）とずれていないかを確認するスクリプト。

使い方:
    pip install numpy opencv-python pillow
    python tools/check_alignment.py            # jobs.json の全ジョブを確認
    python tools/check_alignment.py roll_armor_01_raincoat   # 1件だけ確認

合格条件（すべて満たすこと）:
  1. 縦横比が元画像と同じ（立ち絵 3:4 / 転がり 1:1、誤差2%以内）
  2. 元画像とのずれが画像幅の1.5%以内（位相相関で測定）
  3. 背景が白（四隅の明るさが平均240以上）
  4. 顔のまわりが元画像から変わっている（表情を変えたか）
  5. 顔以外がほとんど変わっていない（髪・体・ポーズを描き直していないか）
結果は output/check_report.json に書き出す。
"""
import json, sys, os
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 元画像（refs/stand_base.png）に対する顔の楕円：中心x・中心y・横半径・縦半径（画像の幅・高さに対する割合）
FACE = (0.5005, 0.2272, 0.1187, 0.0755)


def gray(path, size=None):
    im = Image.open(path).convert('RGB')
    if size:
        im = im.resize(size, Image.LANCZOS)
    return np.asarray(im), cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY).astype(np.float32)


def check(job):
    out = os.path.join(ROOT, job['output'])
    r = {'name': job['name'], 'ok': False, 'reasons': []}
    if not os.path.exists(out):
        r['reasons'].append('出力ファイルがない')
        return r
    if not job.get('base_image'):  # 新しく描く絵：縦9:16かどうかだけ確認
        ow, oh = Image.open(out).size
        if abs(ow / oh - 9 / 16) > 0.06:
            r['reasons'].append(f'縦9:16になっていない（{ow}x{oh}）')
        r['ok'] = not r['reasons']
        return r
    base = os.path.join(ROOT, job['base_image'])
    bw, bh = Image.open(base).size
    ow, oh = Image.open(out).size
    if abs((ow / oh) - (bw / bh)) > 0.02 * (bw / bh):
        r['reasons'].append(f'縦横比が違う（元 {bw}x{bh} / 出力 {ow}x{oh}）')
    rgb, g = gray(out, (bw, bh))
    _, gb = gray(base)
    win = cv2.createHanningWindow((bw, bh), cv2.CV_32F)
    (dx, dy), resp = cv2.phaseCorrelate(gb, g, win)
    shift = (dx * dx + dy * dy) ** 0.5
    r.update(shift_px=round(shift, 1), shift_pct=round(shift / bw * 100, 2), response=round(resp, 3))
    if shift > bw * 0.015:
        r['reasons'].append(f'元画像から {shift:.0f}px ずれている（許容 {bw*0.015:.0f}px）')
    c = max(8, bw // 40)
    corners = np.concatenate([rgb[:c, :c], rgb[:c, -c:], rgb[-c:, :c], rgb[-c:, -c:]]).mean()
    if corners < 240:
        r['reasons'].append(f'背景が白くない（四隅の明るさ {corners:.0f}）')
    # 表情の確認：顔の楕円（元画像に対する割合）の中は変わり、外はほとんど変わらないこと
    rgb_b, _ = gray(base)
    d = np.abs(rgb.astype(np.int16) - rgb_b.astype(np.int16)).sum(2)
    yy, xx = np.mgrid[0:bh, 0:bw]
    fx, fy, rx, ry = FACE
    inside = ((xx - fx * bw) / (rx * bw)) ** 2 + ((yy - fy * bh) / (ry * bh)) ** 2 <= 1
    din, dout = float(d[inside].mean()), float(d[~inside].mean())
    r.update(face_change=round(din, 1), other_change=round(dout, 1))
    if din < 12:
        r['reasons'].append(f'顔がほとんど変わっていない（顔の変化 {din:.0f}）')
    if dout > 18:
        r['reasons'].append(f'顔以外も大きく変わっている（顔以外の変化 {dout:.0f}）')
    r['ok'] = not r['reasons']
    return r


def main():
    jobs = json.load(open(os.path.join(ROOT, 'jobs.json'), encoding='utf-8'))
    if len(sys.argv) > 1:
        jobs = [j for j in jobs if j['name'] in sys.argv[1:]]
    res = [check(j) for j in jobs]
    rp = os.path.join(ROOT, 'output', 'check_report.json')
    old = {}
    if os.path.exists(rp):
        old = {x['name']: x for x in json.load(open(rp, encoding='utf-8'))}
    for x in res:
        old[x['name']] = x
    json.dump(list(old.values()), open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    for x in res:
        print(('OK  ' if x['ok'] else 'NG  ') + x['name'] + ('' if x['ok'] else '  ' + ' / '.join(x['reasons'])))
    sys.exit(0 if all(x['ok'] for x in res) else 1)


if __name__ == '__main__':
    main()
