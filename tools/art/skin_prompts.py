#!/usr/bin/env python3
"""コスチューム（ガチャの見た目装備）8着 × 立ち絵・転がり＝16枚の生成依頼を作る。

  python3 tools/art/skin_prompts.py
    → tools/skin_kit/jobs.json・TASK.md と refs/（Antigravity にまとめて渡すキット）
    → docs/skin_prompts.md（1枚ずつ Gemini に頼むとき用）
ファイル名の番号は src/js/10_data.js の SKINS の順（1から）。
"""
import json, os, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from content_prompts import STAND_HEAD, ROLL_HEAD, STAND_BASE, ROLL_BASE, ROOT

COMMON = '露出はしない。体の線や胸・おしりを強調しない。頭（髪・ツインテール・リボン・ヘアピン）には何も足さない（帽子・フード・ティアラなし）。武器は持たせない。'
# (番号_id, 名前, ★, 衣装の説明)
SKINS = [
    ('01_magical', '魔法少女ドレス', 3, 'ピンクと白のふんわりした膝下丈のワンピース型の魔法少女衣装。パフスリーブ、胸元に大きなリボン飾り、白い長手袋、白いタイツ、ピンクのブーツ、小さなハートの飾り。'),
    ('02_starry', '星空のお姫さまドレス', 3, '紺から紫へのグラデーションのくるぶし丈の長袖ドレス。金色の星の刺しゅうがちりばめられ、肩に小さなケープ、銀色の靴。'),
    ('03_miko', '巫女服', 2, '白い着物（白衣）に、くるぶし丈の赤い袴。白い足袋とわらじ。'),
    ('04_catpj', 'ねこパジャマ', 2, 'クリーム色の長袖・長ズボンのパジャマ。胸にねこの顔のワッペン、肉球の柄、足はねこの足の形のスリッパ。フードはなし。'),
    ('05_santa', 'サンタ服', 2, '赤い長袖のワンピース（膝下丈）に白いふわふわの縁取り、黒いベルト、黒いタイツ、赤いブーツ。帽子はなし。'),
    ('06_sailor', 'セーラー服', 1, '紺のセーラー襟の長袖の上着に赤いスカーフ、膝下丈の紺のプリーツスカート、黒いタイツ、茶色のローファー。'),
    ('07_yukata', 'ゆかた', 1, '水色の地に朝顔の柄のゆかた（くるぶし丈）、ピンクの帯、げた。'),
    ('08_jersey', 'ジャージ', 1, '緑色の長袖・長ズボンのジャージ上下（袖とズボンに白い2本線）、白いスニーカー。'),
]


def jobs():
    out = []
    for nid, name, rar, desc in SKINS:
        for kind in ('stand', 'roll'):
            head, base = (STAND_HEAD, STAND_BASE) if kind == 'stand' else (ROLL_HEAD, ROLL_BASE)
            pose = '' if kind == 'stand' else '丸まったポーズのまま、'
            out.append({'task': len(out) + 1, 'name': f'{kind}_skin_{nid}', 'title': f'タスク{len(out)+1}：{name}（{"立ち絵" if kind=="stand" else "転がり"}）',
                        'kind': kind, 'base_image': f'refs/{kind}_base.png', 'reference_images': ['refs/design_ref.png', f'refs/{kind}_base.png'],
                        'aspect': '3:4' if kind == 'stand' else '1:1', 'output': f'output/{kind}_skin_{nid}.png',
                        'prompt': head + base + pose + '次の衣装を着せる：' + desc + COMMON, 'status': 'todo'})
    return out


TASK = '''# 作業指示：「止まらないエリス！」コスチューム16枚の生成（16のタスクに分けて実行）

このフォルダの中だけで作業してください。ゲーム本体やほかのファイルは触りません。

## 目的
ガチャで手に入る「見た目だけの衣装」8着を、立ち絵（3:4）と転がり（1:1）の2種類ずつ、合計16枚つくって `output/` に保存する。
ゲーム側では元画像との差分を取り出して着せ替えレイヤーにするので、**元画像とポーズ・大きさ・位置・髪・顔が完全に一致していること**が何より大事。

## フォルダの中身
| パス | 内容 |
| --- | --- |
| `jobs.json` | 16枚分のタスク（番号・名前・プロンプト・参照画像・保存先・縦横比・進み具合） |
| `refs/stand_base.png` / `refs/roll_base.png` | 元画像（紺のインナー姿）。これを**編集**して作る |
| `refs/design_ref.png` | キャラクターデザインの参考 |
| `tools/check_alignment.py` | できた画像の確認スクリプト |
| `output/` | 保存先（なければ作る） |

## タスクの分け方
`jobs.json` の16件を、**それぞれ独立したタスクとして1件ずつ**作成・実行してください（タスク1〜16）。1つのタスクでは、その画像1枚だけを扱います。

%(table)s

## 各タスクの手順
1. 最初のタスクを始める前に一度だけ `pip install numpy opencv-python pillow` を実行する。
2. `jobs.json` から自分のタスク（`task` の番号）を読む。`status` が `"done"` なら何もしないで終わる。
3. 画像生成（Nano Banana）で、`base_image` の元画像を**編集する形**で1枚つくる。ゼロから描き直さない。`reference_images` をすべて渡し、プロンプトは `prompt` をそのまま使う（勝手に要約・翻訳・追記しない）。縦横比は `aspect`、できるだけ高い解像度で。
4. `output` のパスへPNGで保存し、`python tools/check_alignment.py <名前>` を実行する（縦横比・元画像とのずれ・白背景を確認）。
5. OKなら `status` を `"done"` にして終わる。NGなら、プロンプトの末尾に「元画像とポーズ・大きさ・位置・構図を1ピクセルもずらさないこと。背景は真っ白。」を足して作り直す（最大3回。3回NGなら `status` を `"ng"`）。

## 全タスクが終わったら
`output/` の中身（PNG16枚と `check_report.json`）を1つのzipにまとめ、このフォルダ直下に `elis_skin_output.zip` として保存し、OK・NGの件数とNGのタスク名を報告する。

## 守ること
- 背景の切り抜き・トリミング・リサイズ・色調整はしない（後処理はこちらで行う）。
- エリスの顔・髪型・ツインテール・リボン・ヘアピン・目の色は元画像のまま。頭には何も足さない。
- エリスは少女なので、露出・体の線や胸・おしりの強調はしない。
- 画像生成の回数制限に達したら、そこで止めて、どのタスクまで終わったかを報告する（再開時は `status` が `"done"` のタスクを飛ばす）。
'''


def main():
    js = jobs()
    kit = os.path.join(ROOT, 'tools', 'skin_kit')
    os.makedirs(os.path.join(kit, 'refs'), exist_ok=True); os.makedirs(os.path.join(kit, 'tools'), exist_ok=True)
    json.dump(js, open(os.path.join(kit, 'jobs.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    table = '| タスク | 名前 | 衣装 |\n| --- | --- | --- |\n' + '\n'.join(f"| {j['task']} | `{j['name']}` | {j['title'].split('：')[1]} |" for j in js)
    open(os.path.join(kit, 'TASK.md'), 'w', encoding='utf-8').write(TASK % {'table': table})
    for src, dst in [('art_src/design_ref.png', 'design_ref.png'), ('art_src/stand_base.png', 'stand_base.png'), ('art_src/roll_base.png', 'roll_base.png')]:
        shutil.copy(os.path.join(ROOT, src), os.path.join(kit, 'refs', dst))
    shutil.copy(os.path.join(ROOT, 'tools', 'content_kit', 'tools', 'check_alignment.py'), os.path.join(kit, 'tools', 'check_alignment.py'))
    L = ['# コスチューム16枚のプロンプト', '', '`python3 tools/art/skin_prompts.py` で作るファイル（手で直さない）。Antigravity には `tools/skin_kit/` をまとめて渡す。',
         'できた画像は `art_src/` に見出しの名前で置き、`python3 tools/art/make_layers.py` を実行する。', '']
    for j in js:
        L += [f"### {j['name']}", f"添付：{os.path.basename(j['base_image'])}・design_ref.png", '```', j['prompt'], '```', '']
    open(os.path.join(ROOT, 'docs', 'skin_prompts.md'), 'w', encoding='utf-8').write('\n'.join(L))
    print(len(js), 'jobs → tools/skin_kit/, docs/skin_prompts.md')


if __name__ == '__main__':
    main()
