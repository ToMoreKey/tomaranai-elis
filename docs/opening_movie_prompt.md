# オープニング動画の作り方（Gemini / Veo）

初めて「出発」を押したときに流れる、約8秒の動画です。
できた動画は `assets/movie/opening.mp4` に置くだけで、ゲームが自動で再生します（スキップ可）。

## 仕様

| 項目 | 内容 |
| --- | --- |
| 長さ | 6〜8秒（1本） |
| 向き | 縦長 9:16（スマホの縦画面いっぱい） |
| 形式 | MP4（H.264）。容量は5MB以下が目安 |
| 音 | あり（効果音がOFFの人には消音で再生する） |
| 文字 | 入れない（タイトルや台詞の文字は、生成すると崩れやすいため） |

## 依頼のしかた

1. Geminiで動画生成（Veo）を選ぶ。
2. 参考画像として `docs/opening_ref_elis.png`（旅人の服と木の枝のエリス）と、`art_src/design_ref.png` を添付する。
3. 下のプロンプトをそのまま貼る（英語のほうが、動きの指示が通りやすい）。
4. 気に入った1本をダウンロードし、`opening.mp4` に名前を変えて送る。

## プロンプト（そのまま貼る）

```
A cheerful Japanese anime-style opening scene, vertical 9:16, about 8 seconds, bright fantasy daylight.
The girl in the reference images: a young adventurer with fluffy blonde twin tails tied with red ribbons with blue gems, an ahoge, amber eyes, a green traveler's tunic with a brown belt, brown boots, holding a small leafy tree branch. Keep her design exactly the same as the reference.
Shot 1 (0-3s): She marches happily out through the stone gate of a small medieval starting town, waving goodbye, with a gentle grassy road sloping downhill ahead.
Shot 2 (3-5s): Close-up of her boot catching on a tiny pebble. She trips with a comical surprised face, arms flailing.
Shot 3 (5-8s): She curls into a ball, hugging her knees, and starts rolling down the long gentle slope, faster and faster, leaving a trail of dust and small sparkling hearts, the camera following from behind as she shrinks into the distance toward a faraway dark castle on the horizon.
Comedic, energetic, cute, wholesome. Clean cel shading, thick outlines, vivid colors. No text, no subtitles, no logos.
Sound: light cheerful fantasy fanfare, a small "boing" when she trips, rolling rumble that speeds up.
```

## うまくいかないとき

- **顔や髪型が参考画像と違う**：プロンプトの2文目の後に `Her face and hairstyle must match the reference exactly.` を足して作り直す。
- **3つの場面を1本に収めきれない**：場面ごとに3本に分け、Shot 1〜3をそれぞれ1本として作る。3本を送ってもらえれば、こちらでつなぎます。
- **転がり方が違う（体を伸ばしたまま横に転がる など）**：Shot 3 の文を `She tucks into a tight ball like a forward roll, and keeps somersaulting downhill.` に差し替える。
