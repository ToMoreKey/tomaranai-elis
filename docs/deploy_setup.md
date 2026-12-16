# 公開の仕組みと設定手順（本番とテスト版）

## 1. 仕組み

1つの GitHub Pages サイトに、本番とテスト版を並べて公開する（`.github/workflows/pages.yml`）。

| | URL | 元のブランチ | セーブ | 画面 |
|---|---|---|---|---|
| 本番 | https://tomorekey.github.io/tomaranai-elis/ | `main` | `elis-mvp-v1` | 通常 |
| テスト版 | https://tomorekey.github.io/tomaranai-elis/dev/ | `dev` | `elis-dev-v1`（本番と別） | 上部に「TEST版」 |

- `dev` に push すると、約1分でテスト版が更新される。`main` へのマージで本番が更新される。
- テスト版のビルドは `python3 tools/build.py <出力先> --variant dev`。サイトの組み立ては `tools/make_site.py`。

## 2. 最初の設定（運営者が1回だけ。2026-12-16 に完了・動作確認済み）

1. GitHub で `ToMoreKey/tomaranai-elis` を開く → **Settings** → 左メニュー **Pages** → **Build and deployment** の **Source** を **GitHub Actions** にする。
2. **Settings** → **Environments** → **github-pages** → **Deployment branches and tags** に、`main` に加えて **`dev`** を追加する（手順1のあとに github-pages が作られる）。
3. リポジトリ上部の **Actions** タブ（Settings の中の Actions ではない）→ 左の **Deploy Pages** → 右上の **Run workflow** → 緑の **Run workflow** で実行する（初回のみ。以後は push で自動）。
   - どのブランチを選んで実行しても、main と dev の両方を組み立てて公開する。
4. 緑のチェックになったら、本番とテスト版のURLを開いて確認する。

## 3. うまくいかないとき

- 「Branch "dev" is not allowed to deploy to github-pages」：手順2で `dev` を許可していない。
- Deployment branches and tags のルールを全部消してしまった場合：ルールが0件だと全ブランチが許可される（公開は動く）。元に戻すなら `main` と `dev` を1つずつ追加する。
- 設定前のpushで自動実行された分が赤い×で残っていても、設定後に実行し直して緑になれば問題ない。
- それ以外で赤くなる場合：Actions の実行ログで、失敗した手順の名前を確認する。
