# design-system

個人プロジェクト横断で使う自分用デザインシステムの正（source of truth）リポジトリ。

`DESIGN.md` がデザイントークンの単一の正。各プロジェクトはこの `DESIGN.md` をルートへコピーして使う（コピー先はプロジェクト都合で書き換えてよい）。配布物は `DESIGN.md` 1 枚で、生成器（`scripts/`）・`catalog.html`・`examples/`・スキル（`.claude/skills/`）はこのリポジトリに属し、配らない。配布先はコピーした `DESIGN.md` を仕様として読む。

`DESIGN.md` はツールにもマシンにも依存しない仕様として保つ。コマンドやローカルパスは `DESIGN.md` に書かず、この README に書く。

## 中身

- `DESIGN.md` — デザイントークンと用法の仕様。値を書くのはフロントマターだけ
- `catalog.html` — `DESIGN.md` から生成するトークンのカタログ。手編集しない
- `examples/` — デザインシステムで組んだ作例と、作例用に生成する `tokens.css`
- `scripts/` — 生成器・検証器・プレビュー用サーバー

## コマンド

- `npm run build:catalog` — `DESIGN.md` から `catalog.html` と `examples/tokens.css` を作り直す。`DESIGN.md` のトークンを変えたら必ず実行する
- `npm run check:contrast` — 文字色×地色（4.5:1）と、card / input の縁×隣接色（3:1）を検証する。色のペアを足す・変えたら実行する。`disabled` は WCAG の inactive 例外で対象外
- `npm run lint:md` / `npm run lint` — Markdown（rumdl）と文章（textlint）の lint
- `npm run lint:md:fix` / `npm run lint:fix` — 自動修正
- `npm run preview` — `catalog.html` と `examples/` だけを `127.0.0.1:8791` で配信する。ポートは `PREVIEW_PORT` で変えられる

## プレビューをリモートから見る

名前付きトンネル `design-preview` を付けて起動する。

```sh
PREVIEW_TUNNEL=design-preview PREVIEW_HOSTNAME=design.talava.party npm run preview
```

- 作例: <https://design.talava.party/examples/card-list-screen.html>
- カタログ: <https://design.talava.party/catalog.html>

トンネルの認証ファイルは作者のマシンの `~/.cloudflared/` にだけある。トンネル付きの起動は、そのマシンからしかできない。レスポンスは `Cache-Control: no-store` で返す。

main にマージした内容は GitHub Pages でも見られる: <https://cancer.github.io/design-system/examples/card-list-screen.html>
