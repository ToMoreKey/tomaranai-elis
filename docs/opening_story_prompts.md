# オープニング紙芝居の絵（Gemini用プロンプト）

初めて「出発」を押したときに流れる、6ページの紙芝居です。
ゲームが、絵をゆっくりズームさせ、下の枠に文字を1文字ずつ表示します。タップでページが進み、スキップもできます。

**あらすじ**：ピカピカの勇者装備で旅立ったエリスが、町を出てすぐ小石につまずく。自慢の装備はこなごなに壊れて外れ、残ったのは旅人の服と木の枝だけ。そのまま丸まって、魔王城まで続く下り坂を転がり出す（＝ゲームの初期装備の理由）。

## 依頼のしかた

- 添付する参考画像はページで違う。
  - op_01・op_02（壊れる前）：**`art_src/design_ref.png`**（鎧・赤いマント・聖剣・盾の勇者姿）
  - op_03・op_04（壊れる瞬間）：**`art_src/design_ref.png`** と **`docs/opening_ref_elis.png`** の両方
  - op_05・op_06（壊れた後）：**`docs/opening_ref_elis.png`**（旅人の服と木の枝）
- 下のプロンプトを1枚ずつ貼り、`op_01.png` 〜 `op_06.png` の名前で保存する（PNG・JPGどちらでも可）。
- 受け取った側の作業：`art_src/story/` に置き、`python3 tools/art/make_story.py` で `assets/story/op_01.webp` 〜 に変換する（縦9:16・720×1280）。1ページ目の絵があれば紙芝居が出る（絵が届いていないページは飛ばす）。

## 共通の注意
- 縦長9:16。**文字・吹き出し・ロゴは入れない**（文字はゲームが表示する）。
- 画面の下1/4には文字の枠が重なるので、顔や大事なものは上3/4に置く。
- エリスの顔・髪型は参照画像のまま。かわいく、コミカルに。装備が壊れても下には旅人の服を着ている（肌の露出や性的な強調はしない）。

---

### op_01 はじまりのまち
文字：「はじまりのまち。今日は、勇者エリスが旅立つ日。」
```
Japanese anime illustration, vertical 9:16, bright morning, wholesome and cheerful.
A cozy medieval fantasy starting town with a stone gate, colorful houses, flower boxes and flags. Friendly townspeople gather near the gate to see her off, waving and cheering.
In the middle stands the girl from the reference image, dressed exactly as in the reference: shining silver armor, a red cape, a sword and a red-and-blue shield, fluffy blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes. She is small in the frame but clearly visible, full body, proudly waving.
Keep important things in the upper three quarters; the bottom quarter can be simple ground. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_02 ピカピカの装備
文字：「（エリス）見て見て、このピカピカの装備！ 魔王なんて、わたしがやっつけちゃうんだから！」
```
Japanese anime illustration, vertical 9:16, bright daylight, energetic and cute.
Upper-body shot of the girl from the reference image just outside the stone town gate, dressed exactly as in the reference: shining silver armor, red cape, fluffy blonde twin tails with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes.
She raises her gleaming sword high with a big confident smile and a wink, holding her shield proudly, sparkles around the armor. Behind her, a grassy road slopes gently downhill toward a tiny dark castle far on the horizon.
Her face in the upper half of the frame. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_03 ……あっ。
文字：「（エリス）……あっ。」
```
Japanese anime illustration, vertical 9:16, comedic manga-style moment.
The girl from the first reference image, still in her shining silver armor and red cape, trips on the dirt road: the toe of her armored boot catches on a tiny pebble, her body tilting forward, arms flailing, sword and shield starting to slip from her hands, twin tails flipping up. Her face shows a blank, surprised "oops" expression with small sweat drops. Keep her face and hair exactly as in the references (blonde twin tails with red ribbons, amber eyes).
Dynamic diagonal composition, small motion lines, the tiny pebble clearly visible. Keep her face in the upper three quarters. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_04 ガッシャーン！
文字：「ガッシャーン！ 自慢の装備は、こなごなに。残ったのは、旅人の服と……木の枝？」
```
Japanese anime illustration, vertical 9:16, slapstick comedy explosion moment.
The girl has fallen forward onto the road and her whole set of equipment bursts apart comically: silver armor plates, the red cape, the shield and pieces of the broken sword scatter and fly off in all directions with a cartoon impact burst and stars. Underneath she is wearing the outfit from the second reference image: a green traveler's tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). She sits on the ground dazed with swirly eyes, and in her hand is only a small leafy tree branch. Keep her face and hair exactly as in the references (blonde twin tails with red ribbons with blue gems, X-shaped hair clips, ahoge, amber eyes).
Keep her face in the upper three quarters. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_05 止まらないーーっ！
（採用版は、下の初版プロンプトでは体が画面の中心になったため、顔を主役にする指定を足して作り直したもの）
文字：「（エリス）わわわっ!? と、止まらないーーっ！」
```
Japanese anime illustration, vertical 9:16, comedic and full of speed.
The girl from the reference image, wearing the green traveler's tunic, brown belt and brown boots, has curled into a ball hugging her knees and the small leafy branch, rolling head over heels down a grassy slope like a forward roll. Her face peeks out between her knees with a panicked, teary, wide-eyed expression. Blonde twin tails with red ribbons swirl around her, dust clouds and speed lines behind her, small sparkling hearts flying. Keep her design exactly the same as the reference.
She is large in the frame, slightly above center. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors.
```

### op_06 止まらない冒険のはじまり
文字：「世界は、魔王城までずっと下り坂。こうして、止まらない冒険が始まった。」
```
Japanese anime illustration, vertical 9:16, epic but funny wide landscape, late afternoon sky.
A very long road winds downhill from a small town at the top of the image, through meadows, a forest, a mine entrance and a royal capital, all the way down to a dark demon castle at the far end. A tiny rolling ball (the girl with blonde twin tails, red ribbons and a green tunic, curled up) speeds down the road leaving a long trail of dust and sparkles. Near the town gate, small pieces of broken silver armor lie scattered on the road.
Storybook map-like composition, vivid and readable. Keep the castle and the rolling girl in the upper three quarters. No text, no logos. Clean cel shading, thick outlines, vivid colors.
```
