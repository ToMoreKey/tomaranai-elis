# 止まらないエリス！

石ころにつまずいて止まれなくなった少女エリスが、魔王城まで転がり続ける、縦画面・片手操作の加速アクションRPG（ブラウザで遊べるプロトタイプ）。

- 本番: https://tomorekey.github.io/tomaranai-elis/
- テスト版（dev）: https://tomorekey.github.io/tomaranai-elis/dev/
- スマホの縦画面向け。画面のどこでも、左右にドラッグして操作します。セーブはブラウザ内に保存されます。

## 構成
- `index.html` … ゲーム本体（**ビルドで生成される単一ファイル**。直接は編集しない）
- `assets/` … イラスト素材（透過WebP）。`tools/art/make_layers.py` で `art_src/` から生成する
  - `elis/` 素体・表情差分・インナーのマスク／`armor/` 防具／`weapon/` 武器／`story/` オープニング紙芝居（6枚そろうと表示）
- `art_src/` … 生成AIで作った元画像（素材の作り直しに使う原本）。`design_ref.png` がキャラクターデザインの正
- `src/` … `index.html` の元になるソース
  - `index.template.html` … HTMLとCSSの骨組み（`{{JS}}` の位置にJSが結合される）
  - `js/10_data.js` … 数値・定義データ（ステージ・ボス・武器・防具・セーブ初期値）。**ステージや装備の追加・数値調整は、基本的にここ**
  - `js/*.js` … ロジック（`25_audio.js` 効果音、`30_art.js` 素材の読み込みと着せ替え合成、`50_run.js` 出現、`55_boss.js` ボス、`60_tutorial_step.js` チュートリアルと1フレームの進行、`70_render.js` 描画、`85_shop.js` 拠点）
- `tools/build.py` … `src/` から `index.html` を生成（`--variant dev` でテスト版）
- `tools/make_site.py` … 本番とテスト版をまとめた公開サイトを組み立てる（GitHub Actions 用）
- `tools/art/` … 素材パイプライン（`cutout.py` 背景の切り抜き、`make_layers.py` 差分レイヤーの生成、`make_story.py` 紙芝居の絵の変換、`make_bosses.py` ボスのイラストの変換）
- `tools/art/content_prompts.py` … 追加イラスト（新装備・小物・掛け合い・エンディング）のプロンプトと Antigravity キット（`tools/content_kit/`）を作る
- `tools/art/make_icons.py` … ホーム画面用アイコン（PWA）を作る
- `tools/antigravity_kit/` … 残りの装備イラスト16枚を Antigravity で一括生成するための指示書・ジョブ一覧・ずれ判定
- `tools/test_smoke.py` … 基本動作テスト（本番／テスト版）
- `tools/bot_difficulty.py` … 自動で転がるBOT（難易度の確認用）

## ドキュメント
- `docs/spec.md` … **仕様書（開発の正本。他のAI・メンバーもこれを参照）**
- `docs/art_pipeline.md` … イラスト素材の作り方（着せ替えレイヤー）
- `docs/opening_story_prompts.md` … オープニング紙芝居の絵（6枚）をGeminiで作るためのプロンプト
- `docs/dev_notes_balance.md` … バランス調整メモ（BOTの比較結果）
- `docs/deploy_setup.md` … 公開の仕組み（本番とテスト版）と最初の設定
- 方針: 設計や仕様を決めたら `docs/` にMarkdownで保存してコミットする

## ビルド手順
Python 3 だけで動きます（標準ライブラリのみ）。

```
python3 tools/build.py      # src/ から index.html を生成
```

- `src/js/` にファイルを足したら、`tools/build.py` の `JS_ORDER` にも追記してください（未登録だとビルドが止まります）。
- ゲーム全体は1つのブロックに結合されるため、各ファイルの定数・関数は互いに見えます。

## テスト手順
初回のみ: `pip install playwright` と `playwright install chromium`。

```
python3 tools/test_smoke.py                           # 本番・テスト版の基本動作（素材の読み込み・チュートリアル・リザルト）
python3 tools/bot_difficulty.py index.html 2 3 3 4 2  # ステージ2をBOTで3回（強化Lv 攻3・速4・かわ2）
```
- `test_smoke.py` は最後に `RESULT: OK` が出れば成功です。

## 素材の更新
```
pip install numpy opencv-python pillow
python3 tools/art/make_layers.py
```
詳しくは `docs/art_pipeline.md`。

## セーブ形式
- 保存先は `localStorage` の `elis-mvp-v1`（テスト版は `elis-dev-v1`）。
- 読み込み時に初期値と合成するので、項目を足しても古いセーブはそのまま読めます。
