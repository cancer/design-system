# design-system

個人プロジェクト横断で使う自分用デザインシステムの**正（source of truth）リポジトリ**。

`DESIGN.md` がデザイントークンの単一の正。各プロジェクトはこの `DESIGN.md` をルートへコピーして使う（コピー先はプロジェクト都合で書き換えてよい）。`DESIGN.md` 自体はツール非依存・machine 非依存の可搬な仕様として保つ ── 運用コマンドやローカルパスは書かない。それらはこの CLAUDE.md が持つ。

## ツール

`DESIGN.md` はトークンの正、`catalog.html` はそこから機械生成される派生物。値を書くのはフロントマターだけで、`catalog.html` は手編集しない。

- `npm run build:catalog` — `DESIGN.md` から `catalog.html` と `examples/tokens.css` を再生成する。DESIGN.md のトークンを触ったら必ず実行する
- `npm run check:contrast` — `components` の文字色×地色（4.5:1）を検証する。操作部品（card / input）の border×隣接色（自身の surface・screen-background、3:1）も検証する。色のペアを足す・変えたら実行する。`disabled` は WCAG inactive 例外で対象外
- `npm run preview` — `catalog.html` と `examples/` だけを 127.0.0.1 で配信する（既定ポート 8791、`PREVIEW_PORT` で変更）。`PREVIEW_TUNNEL` があれば cloudflared の名前付きトンネルも起動し、`PREVIEW_HOSTNAME` があれば公開 URL を表示する。レスポンスは `Cache-Control: no-store`
  - リモートから見る起動: `PREVIEW_TUNNEL=design-preview PREVIEW_HOSTNAME=design.talava.party npm run preview`。作例は <https://design.talava.party/examples/card-list-screen.html>
  - トンネルの認証ファイルは作者のマシンの `~/.cloudflared/` にだけあるので、トンネル付きの起動はそのマシンからしかできない
- `npm run lint:md` / `npm run lint` — Markdown（rumdl）と文章（textlint）の lint
- `npm run lint:md:fix` / `npm run lint:fix` — 自動修正

DESIGN.md のトークンを変更する作業は `update-design-system` スキルの手順に従う（再生成・整合検証・lint・Artifact 公開まで）。

## 配布

配布物は `DESIGN.md` 1 枚。生成器（`scripts/`）・`catalog.html`・`examples/`・スキルはこの正リポジトリに属し、配らない。配布先はコピーした `DESIGN.md` を仕様として読む。
