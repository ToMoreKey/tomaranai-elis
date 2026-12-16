# 追加イラストのプロンプト（新装備・小物・ボスの掛け合い・エンディング）

`python3 tools/art/content_prompts.py` で作るファイル（手で直さない）。全部で 39 枚。

## 依頼のしかた

- **まとめて任せる**：`elis_content_kit.zip`（TASK.md・jobs.json・refs/・check_alignment.py）を Antigravity に渡す。
- **1枚ずつ Gemini に頼む**：下のプロンプトを貼り、見出しの名前で保存する。添付する参考画像は各見出しの「添付」のとおり。
  - 立ち絵・転がりは、素体（`stand_base.png` / `roll_base.png`）を**編集する形**で作る（ポーズと位置がずれると使えない）。
  - 掛け合い・エンディングは新しく描く絵。縦9:16、文字なし。
- 受け取った側の作業：
  - 立ち絵・転がり → `art_src/` に置いて `python3 tools/art/make_layers.py`
  - 掛け合い・エンディング → `art_src/story/` に置いて `python3 tools/art/make_story.py`
  - 絵が届くまでは、ゲームが仮表示（防具は色だけ、武器と小物は簡単な絵、掛け合いはボスとエリスを並べた場面）を出す。

---

## 転がり（1:1）

### roll_weapon_02_lance
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、抱えた腕に銀色の螺旋模様の円錐形ドリル槍を斜めに1本抱えさせる。持ち手は赤。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

### roll_weapon_03_stick
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、抱えた腕に、ピンクの柄の先に金色の星がついた魔法少女のステッキを斜めに1本抱えさせる。小さなハートの飾り。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

### roll_weapon_04_sword
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭のてっぺんに、金色の柄と青い宝石の伝説の聖剣が1本、ギャグ漫画のように刺さっている（血や傷は描かない、コミカルに）。服はインナーのまま変えない。
```

---

## 立ち絵（3:4）

### stand_weapon_05_hammer
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、右手に、おもちゃの「ピコピコハンマー」を持たせる。頭の部分はピンクの蛇腹で両端が水色、柄は黄色。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

---

## 転がり（1:1）

### roll_weapon_05_hammer
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、抱えた腕に、おもちゃの「ピコピコハンマー」（ピンクの蛇腹の頭、両端が水色、黄色い柄）を斜めに1本抱えさせる。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

---

## 立ち絵（3:4）

### stand_weapon_06_broom
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、右手に、魔女の「空とぶほうき」を持たせる。木の柄、わらの穂先、柄に赤いリボン。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

---

## 転がり（1:1）

### roll_weapon_06_broom
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、抱えた腕に、魔女の「空とぶほうき」（木の柄、わらの穂先、赤いリボン）を斜めに1本抱えさせる。武器が画面からはみ出さないように。服はインナーのまま変えない。
```

---

## 立ち絵（3:4）

### stand_armor_05_maid
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、クラシックなメイド服を着せる。黒いロング丈のワンピース（膝下丈）、白いエプロン、白いフリルのカチューシャ、黒い靴。露出はしない。武器は持たせない。
```

---

## 転がり（1:1）

### roll_armor_05_maid
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、クラシックなメイド服を着せる。黒いワンピース（長めの丈）、白いエプロン、白いフリルのカチューシャ。露出はしない。武器は持たせない。
```

---

## 立ち絵（3:4）

### stand_armor_06_hero
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、銀色の勇者の鎧を着せる。胸当て・肩当て・籠手・すね当て、赤いマント。あちこちに継ぎはぎや修理したリベットの跡がある（一度こわれて直した鎧）。武器は持たせない。
```

---

## 転がり（1:1）

### roll_armor_06_hero
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、銀色の勇者の鎧を着せる。胸当て・肩当て・すね当て、赤いマント。継ぎはぎや修理したリベットの跡がある。武器は持たせない。
```

---

## 立ち絵（3:4）

### stand_acc_01_ribbon
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭のてっぺんに、大きなピンクのリボンをつけさせる（ツインテールの赤いリボンはそのまま残す）。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_01_ribbon
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭のてっぺんに、大きなピンクのリボンをつけさせる（ツインテールの赤いリボンはそのまま残す）。丸まったポーズのまま、ほかは何も変えない。
```

---

## 立ち絵（3:4）

### stand_acc_02_glasses
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、丸いべっこう色フレームのメガネをかけさせる。レンズは透明で目が見える。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_02_glasses
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、丸いべっこう色フレームのメガネをかけさせる。レンズは透明で目が見える。丸まったポーズのまま、ほかは何も変えない。
```

---

## 立ち絵（3:4）

### stand_acc_03_flower
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、白・ピンク・黄色の小花で作った花かんむりをのせる。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_03_flower
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、白・ピンク・黄色の小花で作った花かんむりをのせる。丸まったポーズのまま、ほかは何も変えない。
```

---

## 立ち絵（3:4）

### stand_acc_04_crown
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭のてっぺんに、少し傾いた小さな金色の王冠（緑の宝石つき、スライムの王様の王冠）をのせる。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_04_crown
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭のてっぺんに、少し傾いた小さな金色の王冠（緑の宝石つき、スライムの王様の王冠）をのせる。丸まったポーズのまま、ほかは何も変えない。
```

---

## 立ち絵（3:4）

### stand_acc_05_catears
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、髪と同じ金色のねこみみカチューシャをつけさせる（耳の内側はピンク）。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_05_catears
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、髪と同じ金色のねこみみカチューシャをつけさせる（耳の内側はピンク）。丸まったポーズのまま、ほかは何も変えない。
```

---

## 立ち絵（3:4）

### stand_acc_06_horns
添付：stand_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目、元気な表情。
通常の等身、ゲームの立ち絵用。正面向きの全身、足先まで画面内に収める。真っ白の単色背景、影・地面・効果線・小物なし。縦長（3:4）の画像。
元画像 refs/stand_base.png（紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、紫色の小さな巻きづののカチューシャ（魔王のつののおもちゃ）をつけさせる。ほかは何も変えない。
```

---

## 転がり（1:1）

### roll_acc_06_horns
添付：roll_base.png・design_ref.png
```
参考画像 refs/design_ref.png の少女「エリス」と同じキャラクターデザイン：明るい金髪のふんわりしたツインテール、青い宝石つきの赤いリボン、前髪に色つきのヘアピン（×の形）、アホ毛、琥珀色の目。
2〜3頭身にデフォルメ。太めの輪郭線、色数少なめのアニメ塗り。真っ白の単色背景、影・効果線なし。正方形（1:1）の画像。
元画像 refs/roll_base.png（丸まって転がっている紺色のインナー姿）と全く同じポーズ・大きさ・位置・表情・髪のまま、頭に、紫色の小さな巻きづののカチューシャ（魔王のつののおもちゃ）をつけさせる。丸まったポーズのまま、ほかは何も変えない。
```

---

## 掛け合い・エンディング（9:16）

### boss_king_pre
添付：opening_ref_elis.png・boss_king.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a sunny grassy downhill road. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a huge round green slime king wearing a golden crown, from the King Slime reference image. The King Slime blocks the road, puffing up proudly and pointing at his crown. In the foreground the girl tumbles downhill curled in a ball toward him, her face visible, panicking with tears flying. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_king_post
添付：opening_ref_elis.png・boss_king.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a sunny grassy downhill road. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a huge round green slime king wearing a golden crown, from the King Slime reference image. The King Slime flies away into the sky with a cartoon "twinkle" star, his crown spinning off. The girl, still rolling, glances back apologetically with a sweat drop. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_tank_pre
添付：opening_ref_elis.png・boss_tank.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a breezy meadow road with flowers. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a goblin crew riding a clunky wooden-and-iron tank, from the Goblin Tank reference image. The goblin crew aims the tank cannon nervously; goblins shout orders from the hatch. The girl rolls straight at them in a ball, face visible, wide-eyed and flailing. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_tank_post
添付：opening_ref_elis.png・boss_tank.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a breezy meadow road with flowers. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a goblin crew riding a clunky wooden-and-iron tank, from the Goblin Tank reference image. The tank flies backwards into the sky with goblins clinging on, comic stars around. The girl keeps rolling with a dazed amazed face. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_golem_pre
添付：opening_ref_elis.png・boss_golem.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a dark mine tunnel lit by lanterns, with minecart rails. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a giant rock golem with glowing green crystals, from the Rock Golem reference image. The rock golem crosses its huge arms, unimpressed, crystals glowing. The girl curls into a ball at the top of a minecart rail, determined, getting ready to build speed. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_golem_post
添付：opening_ref_elis.png・boss_golem.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a dark mine tunnel lit by lanterns, with minecart rails. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a giant rock golem with glowing green crystals, from the Rock Golem reference image. The golem crumbles comically into pebbles with a peaceful satisfied face. The girl rolls toward the bright tunnel exit in the background. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_knight_pre
添付：opening_ref_elis.png・boss_knight.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a busy royal capital main street with market stalls. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a knight captain in silver armor with a red plume, spear and shield, from the Knight Captain reference image. The knight captain plants his shield and points his spear, shouting sternly. The girl rolls toward him, face visible, protesting with puffed cheeks. Townspeople watch from the stalls. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_knight_post
添付：opening_ref_elis.png・boss_knight.jpg
```
Japanese anime illustration, vertical 9:16. Setting: a busy royal capital main street with market stalls. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and a knight captain in silver armor with a red plume, spear and shield, from the Knight Captain reference image. The knight captain sits on the street with his helmet askew, shocked and embarrassed. The girl rolls past waving, pouting "I told you so". Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_maou_pre
添付：opening_ref_elis.png・boss_maou.jpg
```
Japanese anime illustration, vertical 9:16. Setting: the Demon Lord's castle grand staircase with a red carpet. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and the Demon Lord with horns and a dark cape on a throne, from the Demon Lord reference image. The Demon Lord stands up from his throne in shock, one hand raised to say "stop!". The girl hurtles up the staircase rolling in a ball, face visible, shouting that she can't stop. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### boss_maou_post
添付：opening_ref_elis.png・boss_maou.jpg
```
Japanese anime illustration, vertical 9:16. Setting: the Demon Lord's castle grand staircase with a red carpet. Characters: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing); and the Demon Lord with horns and a dark cape on a throne, from the Demon Lord reference image. The Demon Lord and his throne are launched into the sky together, cape flapping, with a sparkling twinkle. Seen from below at the castle entrance. Draw the boss faithfully from its reference image. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_01
添付：opening_ref_elis.png・boss_maou.jpg　／　文字：「魔王城の大階段を、エリスは魔王ごと転がり抜けた。」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). The girl, curled into a glowing golden ball of speed, bursts down the grand staircase of the dark castle, the Demon Lord tumbling comically in front of her. Dramatic diagonal composition, speed lines. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_02
添付：opening_ref_elis.png・boss_maou.jpg　／　文字：「ドーン！ 魔王は玉座ごと、空の彼方へ。……キラーン。」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). Wide sky shot above the dark castle at dusk: the Demon Lord and his throne fly far away into the sky and become a tiny twinkling star. The castle clouds start to clear. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_03
添付：opening_ref_elis.png　／　文字：「長い長い下り坂の、いちばん下。ころころ……ころ……。」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). At the very bottom of a long gentle green hill at sunset, the girl rolls slowly to a halt in a little ball, dust puffs, dizzy swirls. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_04
添付：opening_ref_elis.png　／　文字：「……と、止まった。やっと、止まったーー！」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). The girl sits up on the grass at sunset, dizzy but overjoyed, both arms raised in a big cheer, sparkles and flower petals around her. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_05
添付：opening_ref_elis.png　／　文字：「おかえり、勇者エリス！」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). The starting town from the opening, decorated for a festival with flags and confetti. Townspeople cheer and welcome the girl home; she is lifted on their shoulders, laughing. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```

### ed_06
添付：opening_ref_elis.png　／　文字：「えへへ、ただいま！ ……でも世界には、まだまだ下り坂がいっぱいあるんだって。」
```
Japanese anime illustration, vertical 9:16, heartwarming ending of a comedy adventure. Main character: the girl from the Elis reference image: fluffy bright-blonde twin tails tied with red ribbons with blue gems, colored X-shaped hair clips, an ahoge, amber eyes, wearing a green traveler tunic with a brown belt, dark leggings and brown boots (fully clothed, nothing revealing). Next morning on a hilltop, the girl looks out at a wide fantasy world full of hills and downhill roads, grinning with a mischievous look, holding her little tree branch. Bright hopeful sky. Keep faces and important things in the upper three quarters; the bottom quarter is covered by a text box. No text, no speech bubbles, no logos. Clean cel shading, thick outlines, vivid colors, cute and comedic.
```
