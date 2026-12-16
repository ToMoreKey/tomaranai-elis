# オープニング紙芝居の絵（Gemini用プロンプト）

初めて「出発」を押したときに流れる、5ページの紙芝居です。
ゲームが、絵をゆっくりズームさせ、下の枠に文字を1文字ずつ表示します。タップでページが進み、スキップもできます。

## 依頼のしかた

- Gemini（画像生成）に、毎回 **`docs/opening_ref_elis.png`**（旅人の服と木の枝のエリス）と **`art_src/design_ref.png`** を添付し、下のプロンプトを1枚ずつ貼る。
- できた絵を `op_01.png` 〜 `op_05.png` の名前で保存して送る（形式はPNG・JPGどちらでも可）。
- 受け取った側の作業：`art_src/story/` に置き、`python3 tools/art/make_story.py` で `assets/story/op_01.webp` 〜 に変換する（縦9:16・720×1280）。5枚すべてそろうと、ゲームに紙芝居が出る。

## 共通の注意
- 縦長9:16。**文字・吹き出し・ロゴは入れない**（文字はゲームが表示する）。
- 画面の下1/4には文字の枠が重なるので、顔や大事なものは上3/4に置く。
- エリスの見た目は参照画像のまま。かわいく、コミカルに。性的な強調はしない。

---

### op_01 はじまりのまち
文字：「はじまりのまち。今日は、エリスが旅立つ日。」
```
Japanese anime illustration, vertical 9:16, bright morning, wholesome and cheerful.
A cozy medieval fantasy starting town with a stone gate, colorful houses, flower boxes and flags. Friendly townspeople gather near the gate to see her off, waving.
In the middle stands the girl from the reference images: fluffy blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, a green traveler's tunic with a brown belt, brown boots, holding a small leafy tree branch. Keep her design exactly the same as the reference. She is small in the frame but clearly visible, full body.
Keep important things in the upper three quarters; the bottom quarter can be simple ground. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_02 いってきまーす！
文字：「いってきまーす！ 魔王なんて、わたしがやっつけちゃうんだから！」
```
Japanese anime illustration, vertical 9:16, bright daylight, energetic and cute.
Upper-body shot of the girl from the reference images, just outside the stone town gate: fluffy blonde twin tails with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, green traveler's tunic with a brown belt. Keep her design exactly the same as the reference.
She raises the small leafy tree branch high like a sword with a big confident smile and a wink, the other hand in a fist pump. Behind her, a grassy road slopes gently downhill toward a tiny dark castle far on the horizon.
Her face in the upper half of the frame. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_03 ……あっ。
文字：「……あっ。」
```
Japanese anime illustration, vertical 9:16, comedic manga-style moment.
The girl from the reference images trips: her brown boot catches on a tiny pebble on the dirt road, her body tilting forward, arms flailing, the leafy branch flying out of her hand, twin tails flipping up. Her face shows a blank, surprised "oops" expression with small sweat drops. Keep her design exactly the same as the reference (blonde twin tails with red ribbons, amber eyes, green traveler's tunic, brown boots).
Dynamic diagonal composition, small motion lines, the tiny pebble clearly visible. Keep her face in the upper three quarters. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_04 止まらないーーっ！
文字：「わわわっ!? と、止まらないーーっ！」
```
Japanese anime illustration, vertical 9:16, comedic and full of speed.
The girl from the reference images has curled into a ball, hugging her knees, rolling head over heels down a grassy slope like a forward roll. Her face peeks out between her knees with a panicked, teary, wide-eyed expression. Blonde twin tails with red ribbons swirl around her, dust clouds and speed lines behind her, small sparkling hearts flying. Keep her design exactly the same as the reference (blonde twin tails with red ribbons, amber eyes, green traveler's tunic, brown boots).
She is large in the frame, slightly above center. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_05 止まらない冒険のはじまり
文字：「世界は、魔王城までずっと下り坂。こうして、止まらない冒険が始まった。」
```
Japanese anime illustration, vertical 9:16, epic but funny wide landscape, late afternoon sky.
A very long road winds downhill from a small town at the top of the image, through meadows, a forest, a mine entrance and a royal capital, all the way down to a dark demon castle at the far end. A tiny rolling ball (the girl with blonde twin tails and red ribbons, curled up) speeds down the road leaving a long trail of dust and sparkles.
Storybook map-like composition, vivid and readable. Keep the castle and the rolling girl in the upper three quarters. No text, no logos. Clean cel shading, thick outlines, vivid colors.
```
