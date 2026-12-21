# 運用ルール（止まらないエリス！）

- 返信は日本語で簡潔に。
- 役割: 仕様作成・実装・検証・テスト修正は Claude、実機確認と判断はユーザー。
- 仕様の正本は `docs/spec.md`。仕様や数値を変えたら、同じコミットで `docs/spec.md` も更新する。
- 変更は `dev` ブランチに push してユーザーが TEST 版で確認する。`main`（本番）へのマージは、ユーザーが「公開して」と言った後のみ。マージ前に `python3 tools/test_smoke.py` を実行する。
- `index.html` はビルド生成物。`src/` を直して `python3 tools/build.py` で作り直す（直接編集しない）。
- イラスト素材は `art_src/` の原本から `python3 tools/art/make_layers.py` で作る。`assets/` を手で描き換えない。
- エリスは18歳以上のキャラクターとして扱う（`docs/spec.md` 8.1）。

## クリーン開発ルール
- 外部ライブラリ・CDN・第三者リポジトリのコード断片は事前承認なしに追加・コピーしない（素の HTML/CSS/Canvas 2D 完結を維持）。
- アセットは自作キャラ由来の素材のみ使用し、デバッグ用プレビュー画像や一時出力ファイルはコミットしない。
- 作業開始前に `origin/dev` の最新状態を確認し、変更後は `python tools/build.py` と `python tools/test_smoke.py` の確認を行う。

## 確認依頼のときは必ず起動URLを添える
ユーザーに確認・動作チェックを依頼するメッセージには、毎回ゲームを起動するURLをそのまま本文に出力する（URLを省略しない）。

- TEST版（dev・確認用）: https://tomorekey.github.io/tomaranai-elis/dev/
- 本番（main・公開後の確認用）: https://tomorekey.github.io/tomaranai-elis/
- 当たり判定の確認: URLの最後に `#hitbox` を付ける
