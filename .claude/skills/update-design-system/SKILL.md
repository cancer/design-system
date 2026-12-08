---
name: update-design-system
description: このリポジトリの DESIGN.md（デザイントークンの正）を変更したら、派生物 catalog.html を build-catalog.mjs で必ず再生成して乖離を防ぐ。`colors` の primitive スケール・`roles` の役割→スケール参照・`components` の component トークン・typography・spacing・rounded・shadow・target-size を足す/変える、色を調整する、「DESIGN.md を更新」「トークンを追加」「カタログを更新/作り直して」と言われたら必ず使う。catalog.html は派生物なので手編集しない。DESIGN.md を読むだけ・カタログを眺めるだけなら発火しない。
argument-hint: [変更したいトークンや意図。例: spacing に 2xs を追加 / warning の色相をオレンジ寄りに]
allowed-tools: Read, Write, Edit, Bash
user-invocable: true
---

# update-design-system

`DESIGN.md` はトークンの**単一の真実の源（SoT）**。`catalog.html` はそこから機械生成される**派生物**。
両者が乖離するとカタログが嘘をつくため、DESIGN.md を触ったら必ずこの手順で catalog を作り直す。

## 前提（このデザインシステムの形）

層は **primitive → 役割 → component**。持つのは3つ。

- **primitive スケール**（`colors`。`blue-500` のように色相＋段）。OKLCH で生成し、値の源はここだけ
- **role → スケールの薄い参照**（`roles`。`primary: blue` のように役割へ色相族を割り当てる。役割層トークン `<役割>-color-<段>` はここから機械的に導出される）
- **component トークン**（`components`。意味の完成点。横断 component（screen / button / note …）×部位で値が一意に決まる行を明示定義する。行は条件（theme・state）ごとに値を持ち、キーにはその値を決める条件を書く。色の行は役割層トークンだけを参照する。非色（typography / rounded / spacing / shadow / border-width / target-size）は尺度のキーを参照する。cursor の値には CSS の cursor キーワードを書く）

現時点で役割が定義されているのは色（色相族への割り当て）だけ。役割の無い値種別には役割層トークンが存在しないため、非色の行は尺度を直接参照する（非色の役割が必要になれば `roles` に足して拡張する）。役割と component の間の共有結合（semantic）層は、複数 component が変更理由を共有する行が現れるまで作らない。プロジェクト固有 component の resolve は消費側の範囲で、DESIGN.md には持ち込まない。詳細は `DESIGN.md` のデザイントークンの層・Colors（Roles）・Components の各章と Maintenance 章を正とする。フロントマターは層の順（尺度 → roles → components）に並べ、本文の章は仕様の章順に並べる（Roles は色の役割なので Colors 章に置く）。

## 鉄則（なぜ守るか）

- **値を書くのは DESIGN.md のフロントマターだけ。** `catalog.html` と生成スクリプトのテンプレートに値を直書きすると SoT が二重化し、乖離の温床になる
- **`catalog.html` を手編集しない。** 次回生成で必ず上書きされ、手の変更は消える。直したいなら DESIGN.md か生成器を直す
- **トークンを足す基準は「抽象的な役割を名指すか」**（`DESIGN.md` の Maintenance 章）。使用箇所の数ではない。特定用途の具体値はローカル CSS へ

## 手順

1. **変更を DESIGN.md に入れる。** トークンはフロントマター（`colors` / `roles` / `components` / `typography` / `rounded` / `spacing`）へ書く。shadow・border-width・target-size は本文の CSS フェンスへ書く（フロントマター仕様に該当する型が無いため）。`target-size` は `--target-size-<段>` の形で書き、操作部品の `-target-size` 行が段を参照する
   - primitive を足すときは OKLCH で、色相 H 固定・明度 L を既存の段に合わせる（`DESIGN.md` の Colors 章）
   - role は `roles` に「役割: スケール名」で書く。段は書かない
   - component トークンは `components` に「`<component>(-<variant>)(-<部位>)-<値種別>`」で書く。**component（×variant）単位で完結させ、variant 間で行を共有しない**（非色も variant ごとに定義する）。中身（文字と icon）の色は別の形 `on-<component>(-<variant>)-color` をとり、その component の上に置かれる中身の色を表す。控えめな段は `on-<component>-muted-color`。色の行は役割層トークン `<役割>-color-<段>` への参照のみ（primitive 直接参照は不可）。state を持つ色の行は `<state>-<theme>:` の形とし、`enabled-light:` / `enabled-dark:` を必ず含める。state を持たない色の行は `light:` / `dark:` を使う。色でない行は文字列または state 名のキーを使い、state を持つ行には `enabled:` を必ず含める。cursor の値には CSS の cursor キーワードを書く
2. **カタログを再生成する。** リポジトリルートで `npm run build:catalog`（= `node scripts/build-catalog.mjs`）
3. **整合を検証する。** 次がすべて満たされること
   - ログ件数（primitive/roles/components/type/spacing/radius/shadow/border-width/target-size）が意図と一致
   - `grep undefined catalog.html` が空（欠落・未解決の参照が無い）
   - `grep '{colors' catalog.html` が空（未解決の参照が残っていない）
   - `npm run check:contrast` が全ペア PASS（文字色×地色 4.5:1・操作部品の border×隣接色 3:1）
4. **lint を通す。** DESIGN.md を触ったら `npm run lint:md`（rumdl）と `npm run lint`（textlint）
5. **カタログを claude.ai Artifact に上書き公開する（対話セッションのみ）。** `catalog.html` を Artifact ツールで publish する。**既存 URL を必ず `url` に渡して同一 artifact を上書き**する（渡さないと URL が散らばる）
   - 現在の公開先: `https://claude.ai/artifact/A8bLnrbTcHJwpfRvEo6Nrw`
   - URL を見失ったら Artifact の `action:"list"` でタイトル「Design Token Catalog」から拾い、この行を最新 URL に直す
   - headless/cron ではこの手順を飛ばし、ローカルの `catalog.html` 再生成までで完了とする

## 成果物

- 更新された `DESIGN.md`（変更点）
- 再生成された `catalog.html`（`npm run build:catalog` の出力そのまま。手編集なし）
- 対話セッションなら同一 URL に更新された Artifact
- ユーザーへの報告: 変更したトークン、生成ログの件数、lint 結果、（公開したなら）URL

## 完了前チェックリスト

- [ ] 値の変更は DESIGN.md のみに入れた（catalog.html / スクリプトに値を書いていない）
- [ ] `npm run build:catalog` を実行し、件数が意図と一致した
- [ ] `grep undefined catalog.html` と `grep '{colors' catalog.html` が両方とも空
- [ ] `npm run check:contrast` が全ペア PASS（文字色×地色 4.5:1・操作部品の border×隣接色 3:1）
- [ ] `npm run lint:md` / `npm run lint` が通った
- [ ] 対話セッションなら Artifact を既存 URL に `url` 指定で上書きした／headless なら意図的に飛ばした

## Red Flags — 手が止まったら疑う

- catalog.html を直接開いて値を書き換えようとしている → DESIGN.md に戻る
- 「便利だから」と特定用途の具体値をトークン化しようとしている → 抽象的な役割でなければローカル CSS へ（`DESIGN.md` の Maintenance 章）
- 生成器のテンプレート文字列に oklch 値や rem 値を直書きしようとしている → その値は DESIGN.md から読ませる
- `roles` に段を書こうとしている（例 `primary: blue-700`） → 段が一意になるのは component×部位が揃った点。roles は族まで、具体値は `components` の行で
- component トークンの値に primitive（`blue-700` 等）を直接書こうとしている → 役割層トークン（`primary-color-700` 等）経由に直す
- 役割と component の間に共有の semantic 層を作ろうとしている → 複数 component が変更理由を共有する行が現れるまで作らない

## 仕組み（参照）

- 生成器: `scripts/build-catalog.mjs`。DESIGN.md のフロントマターから依存パッケージ無しで `catalog.html` を生成する。カタログ自身の chrome 色は screen component トークンを参照する。トークン値は一切ハードコードしない
- 同じ `build:catalog` の実行で `examples/tokens.css` も生成する。DESIGN.md からの派生物なので手編集しない
- AA 検証器: `scripts/check-contrast.mjs`。`components` から文字色×地色を抽出し、4.5:1 を検証する。中身の色は `on` / `on-muted`、前景部位は `text` / `accent` / `placeholder`。card / input は border と隣接色（surface・screen-background）の比を 3:1 で検証する。OKLCH→sRGB 変換で比を計算する
- 生成器のテンプレートを直す必要が出た場合（新しいトークン「型」を足す等）は、値ではなく構造だけを足す
