#!/usr/bin/env python3
"""追加イラスト（新装備・小物・ボスの掛け合い・エンディング）の生成依頼を作る。

  python3 tools/art/content_prompts.py
    → docs/content_prompts.md           … 1枚ずつコピーして Gemini に貼る用
    → tools/content_kit/jobs.json        … Antigravity にまとめて任せる用（TASK.md と refs/ を同じフォルダに置く）

プロンプトの正本はこのファイル。文言を直したら、もう一度実行して両方を作り直す。
"""
import json, os, shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

ELIS = ('参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、'
        '青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。')
STAND_HEAD = ELIS + '\n通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。\n'
ROLL_HEAD = ELIS.replace('、元気な表情', '') + '\n2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。\n'
STAND_BASE = '元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、'
ROLL_BASE = '元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、'

# (ファイル名, 立ち絵の指示, 転がりの指示)。None は作らない
ITEMS = [
    # 以前からの残り（転がりの武器3本）
    ('weapon_02_lance', None, '抱えた腕に銀色の螺旋模様の円錐形ドリル槍を斜めに1本抱えさせる。持ち手は赤。武器が画面からはみ出さないように。服はインナーのまま変えない。'),
    ('weapon_03_stick', None, '抱えた腕に、ピンクの柄の先に金色の星がついた魔法少女のステッキを斜めに1本抱えさせる。小さなハートの飾り。武器が画面からはみ出さないように。服はインナーのまま変えない。'),
    ('weapon_04_sword', None, '頭のてっぺんに、金色の柄と青い宝石の伝説の聖剣が1本、ギャグ漫画のように刺さっている（血や傷は描かない、コミカルに）。服はインナーのまま変えない。'),
    # 新しい武器・防具
    ('weapon_05_hammer', '右手に、おもちゃの「ピコピコハンマー」を持たせる。頭の部分はピンクの蛇腹で両端が水色、柄は黄色。武器が画面からはみ出さないように。服はインナーのまま変えない。',
     '抱えた腕に、おもちゃの「ピコピコハンマー」（ピンクの蛇腹の頭、両端が水色、黄色い柄）を斜めに1本抱えさせる。武器が画面からはみ出さないように。服はインナーのまま変えない。'),
    ('weapon_06_broom', '右手に、魔女の「空とぶほうき」を持たせる。木の柄、わらの穂先、柄に赤いリボン。武器が画面からはみ出さないように。服はインナーのまま変えない。',
     '抱えた腕に、魔女の「空とぶほうき」（木の柄、わらの穂先、赤いリボン）を斜めに1本抱えさせる。武器が画面からはみ出さないように。服はインナーのまま変えない。'),
    ('armor_05_maid', 'クラシックなメイド服を着せる。黒いロング丈のワンピース（膝下丈）、白いエプロン、白いフリルのカチューシャ、黒い靴。露出はしない。武器は持たせない。',
     'クラシックなメイド服を着せる。黒いワンピース（長めの丈）、白いエプロン、白いフリルのカチューシャ。露出はしない。武器は持たせない。'),
    ('armor_06_hero', '銀色の勇者の鎧を着せる。胸当て・肩当て・籠手・すね当て、赤いマント。あちこちに継ぎはぎや修理したリベットの跡がある（一度こわれて直した鎧）。武器は持たせない。',
     '銀色の勇者の鎧を着せる。胸当て・肩当て・すね当て、赤いマント。継ぎはぎや修理したリベットの跡がある。武器は持たせない。'),
    # 小物（見た目だけ）
    ('acc_01_ribbon', '頭のてっぺんに、大きなピンクのリボンをつけさせる（ツインテールの赤いリボンはそのまま残す）。ほかは何も変えない。', None),
    ('acc_02_glasses', '丸いべっこう色フレームのメガネをかけさせる。レンズは透明で目が見える。ほかは何も変えない。', None),
    ('acc_03_flower', '頭に、白・ピンク・黄色の小花で作った花かんむりをのせる。ほかは何も変えない。', None),
    ('acc_04_crown', '頭のてっぺんに、少し傾いた小さな金色の王冠（緑の宝石つき、スライムの王様の王冠）をのせる。ほかは何も変えない。', None),
    ('acc_05_catears', '頭に、髪と同じ金色のねこみみカチューシャをつけさせる（耳の内側はピンク）。ほかは何も変えない。', None),
    ('acc_06_horns', '頭に、紫色の小さな巻きづののカチューシャ（魔王のつののおもちゃ）をつけさせる。ほかは何も変えない。', None),
]
# 小物は転がりにも同じものを作る
ITEMS = [(n, s, r if r is not None or not n.startswith('acc_') else s.replace('ほかは何も変えない。', '丸まったポーズのまま、ほかは何も変えない。')) for n, s, r in ITEMS]

ELIS_EN = ('the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, '
           'an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing)')
STORY_TAIL = ('Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. '
              'No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.')
BOSSES = {
    'king': ('キングスライム', 'a huge round green slime king wearing a golden crown, from the King Slime reference image', 'a sunny grassy downhill road'),
    'tank': ('ゴブリン戦車隊', 'a goblin crew riding a clunky wooden-and-iron tank, from the Goblin Tank reference image', 'a breezy meadow road with flowers'),
    'golem': ('岩ゴーレム', 'a giant rock golem with glowing green crystals, from the Rock Golem reference image', 'a dark mine tunnel lit by lanterns, with minecart rails'),
    'knight': ('誤解した騎士団長', 'a knight captain in silver armor with a red plume, spear and shield, from the Knight Captain reference image', 'a busy royal capital main street with market stalls'),
    'maou': ('魔王', 'the Demon Lord with horns and a dark cape on a throne, from the Demon Lord reference image', "the Demon Lord's castle grand staircase with a red carpet"),
}
TALK = {
    'king_pre': 'The King Slime blocks the road, puffing up proudly and pointing at his crown. In the foreground the girl tumbles downhill curled in a ball toward him, her face visible, panicking with tears flying.',
    'king_post': 'The King Slime flies away into the sky with a cartoon "twinkle" star, his crown spinning off. The girl, still rolling, glances back apologetically with a sweat drop.',
    'tank_pre': 'The goblin crew aims the tank cannon nervously; goblins shout orders from the hatch. The girl rolls straight at them in a ball, face visible, wide-eyed and flailing.',
    'tank_post': 'The tank flies backwards into the sky with goblins clinging on, comic stars around. The girl keeps rolling with a dazed amazed face.',
    'golem_pre': 'The rock golem crosses its huge arms, unimpressed, crystals glowing. The girl curls into a ball at the top of a minecart rail, determined, getting ready to build speed.',
    'golem_post': 'The golem crumbles comically into pebbles with a peaceful satisfied face. The girl rolls toward the bright tunnel exit in the background.',
    'knight_pre': 'The knight captain plants his shield and points his spear, shouting sternly. The girl rolls toward him, face visible, protesting with puffed cheeks. Townspeople watch from the stalls.',
    'knight_post': 'The knight captain sits on the street with his helmet askew, shocked and embarrassed. The girl rolls past waving, pouting "I told you so".',
    'maou_pre': 'The Demon Lord stands up from his throne in shock, one hand raised to say "stop!". The girl hurtles up the staircase rolling in a ball, face visible, shouting that she can\'t stop.',
    'maou_post': 'The Demon Lord and his throne are launched into the sky together, cape flapping, with a sparkling twinkle. Seen from below at the castle entrance.',
}
ENDING = {
    'ed_01': ('魔王城の大階段を、エリスは魔王ごと転がり抜けた。', 'The girl, curled into a glowing golden ball of speed, bursts down the grand staircase of the dark castle, the Demon Lord tumbling comically in front of her. Dramatic diagonal composition, speed lines.'),
    'ed_02': ('ドーン！ 魔王は玉座ごと、空の彼方へ。……キラーン。', 'Wide sky shot above the dark castle at dusk: the Demon Lord and his throne fly far away into the sky and become a tiny twinkling star. The castle clouds start to clear.'),
    'ed_03': ('長い長い下り坂の、いちばん下。ころころ……ころ……。', 'At the very bottom of a long gentle green hill at sunset, the girl rolls slowly to a halt in a little ball, dust puffs, dizzy swirls.'),
    'ed_04': ('……と、止まった。やっと、止まったーー！', 'The girl sits up on the grass at sunset, dizzy but overjoyed, both arms raised in a big cheer, sparkles and flower petals around her.'),
    'ed_05': ('おかえり、勇者エリス！', 'The starting town from the opening, decorated for a festival with flags and confetti. Townspeople cheer and welcome the girl home; she is lifted on their shoulders, laughing.'),
    'ed_06': ('えへへ、ただいま！ ……でも世界には、まだまだ下り坂がいっぱいあるんだって。', 'Next morning on a hilltop, the girl looks out at a wide fantasy world full of hills and downhill roads, grinning with a mischievous look, holding her little tree branch. Bright hopeful sky.'),
}


def jobs():
    out = []
    for name, stand, roll in ITEMS:
        for kind, txt in (('stand', stand), ('roll', roll)):
            if not txt:
                continue
            head, base = (STAND_HEAD, STAND_BASE) if kind == 'stand' else (ROLL_HEAD, ROLL_BASE)
            out.append({'name': f'{kind}_{name}', 'kind': kind, 'base_image': f'refs/{kind}_base.png',
                        'reference_images': ['refs/design_ref.png', f'refs/{kind}_base.png'],
                        'aspect': '3:4' if kind == 'stand' else '1:1', 'output': f'output/{kind}_{name}.png',
                        'prompt': head + base + txt, 'status': 'todo'})
    for key, scene in TALK.items():
        b = key.split('_')[0]; jp, desc, place = BOSSES[b]
        prompt = (f'Japanese anime illustration, vertical 9:16. Setting: {place}. Characters: {ELIS_EN}; and {desc}. '
                  f'{scene} Draw the boss faithfully from its reference image. {STORY_TAIL}')
        out.append({'name': f'boss_{key}', 'kind': 'story', 'base_image': None,
                    'reference_images': ['refs/opening_ref_elis.png', f'refs/boss_{b}.jpg'], 'aspect': '9:16',
                    'output': f'output/boss_{key}.png', 'prompt': prompt, 'status': 'todo'})
    for key, (jp, scene) in ENDING.items():
        refs = ['refs/opening_ref_elis.png'] + (['refs/boss_maou.jpg'] if key in ('ed_01', 'ed_02') else [])
        prompt = f'Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: {ELIS_EN}. {scene} {STORY_TAIL}'
        out.append({'name': key, 'kind': 'story', 'base_image': None, 'reference_images': refs, 'aspect': '9:16',
                    'output': f'output/{key}.png', 'prompt': prompt, 'status': 'todo', 'caption': jp})
    return out


def write_md(js):
    L = ['# 追加イラストのプロンプト（新装備・小物・ボスの掛け合い・エンディング）', '',
         '`python3 tools/art/content_prompts.py` で作るファイル（手で直さない）。全部で %d 枚。' % len(js), '',
         '## 依頼のしかた', '',
         '- **まとめて任せる**：`elis_content_kit.zip`（TASK.md・jobs.json・refs/・check_alignment.py）を Antigravity に渡す。',
         '- **1枚ずつ Gemini に頼む**：下のプロンプトを貼り、見出しの名前で保存する。添付する参考画像は各見出しの「添付」のとおり。',
         '  - 立ち絵・転がりは、素体（`stand_base.png` / `roll_base.png`）を**編集する形**で作る（ポーズと位置がずれると使えない）。',
         '  - 掛け合い・エンディングは新しく描く絵。縦9:16、文字なし。',
         '- 受け取った側の作業：',
         '  - 立ち絵・転がり → `art_src/` に置いて `python3 tools/art/make_layers.py`',
         '  - 掛け合い・エンディング → `art_src/story/` に置いて `python3 tools/art/make_story.py`',
         '  - 絵が届くまでは、ゲームが仮表示（防具は色だけ、武器と小物は簡単な絵、掛け合いはボスとエリスを並べた場面）を出す。', '']
    sec = None
    for j in js:
        s = {'stand': '立ち絵（3:4）', 'roll': '転がり（1:1）', 'story': '掛け合い・エンディング（9:16）'}[j['kind']]
        if s != sec:
            L += ['---', '', '## ' + s, '']; sec = s
        att = '・'.join(os.path.basename(r) for r in ([j['base_image']] if j['base_image'] else []) + [r for r in j['reference_images'] if r != j['base_image']])
        L += [f"### {j['name']}", f"添付：{att}" + (f"　／　文字：「{j['caption']}」" if j.get('caption') else ''), '```', j['prompt'], '```', '']
    open(os.path.join(ROOT, 'docs', 'content_prompts.md'), 'w', encoding='utf-8').write('\n'.join(L))


def write_kit(js):
    kit = os.path.join(ROOT, 'tools', 'content_kit'); os.makedirs(os.path.join(kit, 'refs'), exist_ok=True)
    json.dump(js, open(os.path.join(kit, 'jobs.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    for src, dst in [('art_src/design_ref.png', 'design_ref.png'), ('art_src/stand_base.png', 'stand_base.png'),
                     ('art_src/roll_base.png', 'roll_base.png'), ('docs/opening_ref_elis.png', 'opening_ref_elis.png')] + \
                    [(f'art_src/boss/boss_{b}.jpg', f'boss_{b}.jpg') for b in BOSSES]:
        shutil.copy(os.path.join(ROOT, src), os.path.join(kit, 'refs', dst))
    # 位置合わせの確認スクリプト（縦9:16の新しい絵は、縦横比と出力の有無だけを見る）
    os.makedirs(os.path.join(kit, 'tools'), exist_ok=True)
    src = open(os.path.join(ROOT, 'tools', 'antigravity_kit', 'check_alignment.py'), encoding='utf-8').read()
    src = src.replace("    base = os.path.join(ROOT, job['base_image'])\n    r = {'name': job['name'], 'ok': False, 'reasons': []}\n    if not os.path.exists(out):\n        r['reasons'].append('出力ファイルがない')\n        return r\n",
        "    r = {'name': job['name'], 'ok': False, 'reasons': []}\n    if not os.path.exists(out):\n        r['reasons'].append('出力ファイルがない')\n        return r\n"
        "    if not job.get('base_image'):  # 新しく描く絵：縦9:16かどうかだけ確認\n"
        "        ow, oh = Image.open(out).size\n"
        "        if abs(ow / oh - 9 / 16) > 0.06:\n            r['reasons'].append(f'縦9:16になっていない（{ow}x{oh}）')\n"
        "        r['ok'] = not r['reasons']\n        return r\n"
        "    base = os.path.join(ROOT, job['base_image'])\n")
    assert 'base_image\')' in src or "job.get('base_image')" in src
    open(os.path.join(kit, 'tools', 'check_alignment.py'), 'w', encoding='utf-8').write(src)
    old = os.path.join(kit, 'check_alignment.py')
    if os.path.exists(old): os.remove(old)


if __name__ == '__main__':
    js = jobs(); write_md(js); write_kit(js)
    print(f'{len(js)} jobs → docs/content_prompts.md, tools/content_kit/')
