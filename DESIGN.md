---
version: alpha
name: Personal Design System
description: 個人プロジェクト横断で使う自分用デザインシステム。各プロジェクトのルートにコピーし、コピー先ではプロジェクトに合わせて書き換えてそのプロジェクトの正として使う。
omitted:
  - section: motion
    reason: "正の component は動きを持たない。動きが要るプロジェクトは自分の DESIGN.md で定義する。"
colors:
  # === Primitive（トーナルスケール。このシステムが持つ唯一の「色」）===
  # OKLCH で生成。色相ごとに H を固定し、L を全色相共通の段で刻む。
  # C は各 (L,H) で sRGB gamut に収まる範囲でタペール（中間で最大）。
  gray-50: "oklch(0.985 0.004 270)"
  gray-100: "oklch(0.965 0.004 270)"
  gray-200: "oklch(0.925 0.004 270)"
  gray-300: "oklch(0.87 0.004 270)"
  gray-400: "oklch(0.79 0.004 270)"
  gray-500: "oklch(0.68 0.004 270)"
  gray-600: "oklch(0.585 0.004 270)"
  gray-700: "oklch(0.49 0.004 270)"
  gray-800: "oklch(0.395 0.004 270)"
  gray-900: "oklch(0.3 0.004 270)"
  gray-950: "oklch(0.21 0.004 270)"
  blue-50: "oklch(0.985 0.0069 264)"
  blue-100: "oklch(0.965 0.0161 264)"
  blue-200: "oklch(0.925 0.0351 264)"
  blue-300: "oklch(0.87 0.0621 264)"
  blue-400: "oklch(0.79 0.1036 264)"
  blue-500: "oklch(0.68 0.1648 264)"
  blue-600: "oklch(0.585 0.17 264)"
  blue-700: "oklch(0.49 0.1496 264)"
  blue-800: "oklch(0.395 0.119 264)"
  blue-900: "oklch(0.3 0.0884 264)"
  blue-950: "oklch(0.21 0.0612 264)"
  green-50: "oklch(0.985 0.018 150)"
  green-100: "oklch(0.965 0.033 150)"
  green-200: "oklch(0.925 0.063 150)"
  green-300: "oklch(0.87 0.099 150)"
  green-400: "oklch(0.79 0.135 150)"
  green-500: "oklch(0.68 0.15 150)"
  green-600: "oklch(0.585 0.15 150)"
  green-700: "oklch(0.49 0.132 150)"
  green-800: "oklch(0.395 0.105 150)"
  green-900: "oklch(0.3 0.078 150)"
  green-950: "oklch(0.21 0.054 150)"
  amber-50: "oklch(0.985 0.0117 75)"
  amber-100: "oklch(0.965 0.0276 75)"
  amber-200: "oklch(0.925 0.0604 75)"
  amber-300: "oklch(0.87 0.099 75)"
  amber-400: "oklch(0.79 0.135 75)"
  amber-500: "oklch(0.68 0.1406 75)"
  amber-600: "oklch(0.585 0.1209 75)"
  amber-700: "oklch(0.49 0.1013 75)"
  amber-800: "oklch(0.395 0.0817 75)"
  amber-900: "oklch(0.3 0.062 75)"
  amber-950: "oklch(0.21 0.0434 75)"
  red-50: "oklch(0.985 0.0071 25)"
  red-100: "oklch(0.965 0.0168 25)"
  red-200: "oklch(0.925 0.0373 25)"
  red-300: "oklch(0.87 0.068 25)"
  red-400: "oklch(0.79 0.1188 25)"
  red-500: "oklch(0.68 0.19 25)"
  red-600: "oklch(0.585 0.19 25)"
  red-700: "oklch(0.49 0.1672 25)"
  red-800: "oklch(0.395 0.133 25)"
  red-900: "oklch(0.3 0.0988 25)"
  red-950: "oklch(0.21 0.0684 25)"
typography:
  # fontSize は調和数列 1rem × 8/n の項（小数点第3位で丸め）。lineHeight は全サイズで本文と同じ比率。
  display-strong:
    fontFamily: system-ui
    fontSize: 2.667rem
    fontWeight: 700
    lineHeight: 1.75
  heading-strong:
    fontFamily: system-ui
    fontSize: 1.6rem
    fontWeight: 700
    lineHeight: 1.75
  heading-regular:
    fontFamily: system-ui
    fontSize: 1.143rem
    fontWeight: 500
    lineHeight: 1.75
  body-regular:
    fontFamily: system-ui
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.75
  body-weak:
    fontFamily: system-ui
    fontSize: 0.889rem
    fontWeight: 400
    lineHeight: 1.75
  caption-weak:
    fontFamily: system-ui
    fontSize: 0.8rem
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: system-ui
    fontSize: 0.889rem
    fontWeight: 500
    lineHeight: 1.75
  code:
    fontFamily: ui-monospace, monospace
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.75
rounded:
  sm: 0.25rem
  md: 0.5rem
  lg: 0.75rem
  full: 9999px
spacing:
  # 和文組版の単位から算出する。2xs〜md は適用先自身の文字に対するアキ（em）、
  # lg〜3xl は本文（body-regular）の行送りの行数（body-regular の fontSize × lineHeight × n）。
  2xs: 0.125em
  xs: 0.25em
  sm: 0.5em
  md: 1em
  lg: 1.75rem
  xl: 3.5rem
  2xl: 5.25rem
  3xl: 7rem
roles:
  # 役割 → スケールの薄い参照。どの色相族がその役割を担うかだけを決め、段（具体値）は決めない。
  # 役割層のトークン <役割>-color-<段>（例 danger-color-700 = red-700）はこの表から機械的に導出される。
  # 段が一意になるのは component×部位×役割が揃った点。横断 component の行は下の components で定義し、
  # プロジェクト固有 component の resolve は消費側の責務（このファイルの外）。
  primary: blue      # 主要アクション・強調
  danger: red        # 破壊的・エラー状態
  warning: amber     # 注意・警告状態
  success: green     # 成功・肯定状態
  neutral: gray      # 意味を主張しない既定。screen に限らず button-neutral 等、多数の行が参照する
components:
  # === Component（意味の完成点）===
  # トークンは component（variant があれば variant まで）を単位に完結して定義する。
  # variant 間で行を共有しない（束ねるのは、変更理由の共有が確認できた行だけ＝共有結合層の条件）。
  # 名前は <component>(-<variant>)(-<部位>)-<値種別>。
  # 中身（文字と icon）の色は別の形 on-<component>(-<variant>)-color。その component の上に置かれる中身の色。
  # 控えめな段は on-<component>-muted-color。
  # 色の行: 値は役割層トークン <役割>-color-<段>（roles から導出）への参照。primitive を直接参照しない。
  # キーはその行の値を決める条件を示す。theme と state のどちらも基本の軸にしない。
  # 行のキーは次の3形式のいずれかにそろえ、1行の中で混ぜない。
  #   theme だけ: light: / dark: を各1つ。
  #   state だけ: state 名を並べ、enabled: を含める。
  #   state × theme: <state>-light: / <state>-dark: をそろえる。
  #                  enabled-light: / enabled-dark: も必須。
  # 色の行は theme だけ、または state × theme の形にする。
  # 値は役割層トークン <役割>-color-<段> への参照。primitive は直接参照しない。
  # 色でない行は文字列、または state だけの形にする。
  # typography / rounded / spacing / border-width / target-size は尺度のキーを参照する。
  # cursor は尺度を持たず、CSS cursor のキーワードを値にする。
  on-screen-color:
    light: neutral-color-900
    dark: neutral-color-50
  on-screen-muted-color:
    light: neutral-color-700
    dark: neutral-color-400
  screen-background-color:
    light: neutral-color-100
    dark: neutral-color-950
  screen-surface-color:
    light: neutral-color-50
    dark: neutral-color-900
  screen-border-color:
    light: neutral-color-200
    dark: neutral-color-700
  screen-border-width: thin
  screen-accent-color:
    light: primary-color-700
    dark: primary-color-500
  section-gap-spacing: 3xl
  section-group-gap-spacing: lg
  paragraph-text-typography: body-regular
  paragraph-indent-spacing: md
  heading-display-text-typography: display-strong
  heading-display-block-size-spacing: 3xl
  heading-strong-text-typography: heading-strong
  heading-strong-block-size-spacing: 2xl
  heading-regular-text-typography: heading-regular
  heading-regular-block-size-spacing: xl
  link-text-color:
    enabled-light: primary-color-700
    enabled-dark: primary-color-500
    hover-light: primary-color-800
    hover-dark: primary-color-400
    active-light: primary-color-900
    active-dark: primary-color-300
  code-text-typography: code
  button-primary-surface-color:
    enabled-light: primary-color-700
    enabled-dark: primary-color-500
    hover-light: primary-color-800
    hover-dark: primary-color-400
    active-light: primary-color-900
    active-dark: primary-color-300
    disabled-light: primary-color-100
    disabled-dark: primary-color-900
  on-button-primary-color:
    enabled-light: neutral-color-50
    enabled-dark: neutral-color-950
    disabled-light: primary-color-400
    disabled-dark: primary-color-700
  button-primary-text-typography: label
  button-primary-rounded: md
  button-primary-padding-block-spacing: 2xs
  button-primary-padding-inline-spacing: sm
  button-primary-cursor:
    enabled: pointer
    disabled: default
  button-primary-target-size: minimum
  button-danger-surface-color:
    enabled-light: danger-color-700
    enabled-dark: danger-color-500
    hover-light: danger-color-800
    hover-dark: danger-color-400
    active-light: danger-color-900
    active-dark: danger-color-300
    disabled-light: danger-color-100
    disabled-dark: danger-color-900
  on-button-danger-color:
    enabled-light: neutral-color-50
    enabled-dark: neutral-color-950
    disabled-light: danger-color-400
    disabled-dark: danger-color-700
  button-danger-text-typography: label
  button-danger-rounded: md
  button-danger-padding-block-spacing: 2xs
  button-danger-padding-inline-spacing: sm
  button-danger-cursor:
    enabled: pointer
    disabled: default
  button-danger-target-size: minimum
  button-neutral-surface-color:
    enabled-light: neutral-color-200
    enabled-dark: neutral-color-800
    hover-light: neutral-color-300
    hover-dark: neutral-color-700
    active-light: neutral-color-400
    active-dark: neutral-color-900
    disabled-light: neutral-color-100
    disabled-dark: neutral-color-900
  on-button-neutral-color:
    enabled-light: neutral-color-900
    enabled-dark: neutral-color-50
    disabled-light: neutral-color-400
    disabled-dark: neutral-color-700
  button-neutral-text-typography: label
  button-neutral-rounded: md
  button-neutral-padding-block-spacing: 2xs
  button-neutral-padding-inline-spacing: sm
  button-neutral-cursor:
    enabled: pointer
    disabled: default
  button-neutral-target-size: minimum
  note-success-surface-color:
    light: success-color-100
    dark: success-color-950
  note-success-border-color:
    light: success-color-300
    dark: success-color-800
  note-success-border-width: thin
  on-note-success-color:
    light: success-color-900
    dark: success-color-200
  note-success-text-typography: body-weak
  note-success-rounded: md
  note-success-padding-block-spacing: 2xs
  note-success-padding-inline-spacing: sm
  note-warning-surface-color:
    light: warning-color-100
    dark: warning-color-950
  note-warning-border-color:
    light: warning-color-300
    dark: warning-color-800
  note-warning-border-width: thin
  on-note-warning-color:
    light: warning-color-900
    dark: warning-color-200
  note-warning-text-typography: body-weak
  note-warning-rounded: md
  note-warning-padding-block-spacing: 2xs
  note-warning-padding-inline-spacing: sm
  note-danger-surface-color:
    light: danger-color-100
    dark: danger-color-950
  note-danger-border-color:
    light: danger-color-300
    dark: danger-color-800
  note-danger-border-width: thin
  on-note-danger-color:
    light: danger-color-900
    dark: danger-color-200
  note-danger-text-typography: body-weak
  note-danger-rounded: md
  note-danger-padding-block-spacing: 2xs
  note-danger-padding-inline-spacing: sm
  note-neutral-surface-color:
    light: neutral-color-100
    dark: neutral-color-950
  note-neutral-border-color:
    light: neutral-color-300
    dark: neutral-color-800
  note-neutral-border-width: thin
  on-note-neutral-color:
    light: neutral-color-900
    dark: neutral-color-200
  note-neutral-text-typography: body-weak
  note-neutral-rounded: md
  note-neutral-padding-block-spacing: 2xs
  note-neutral-padding-inline-spacing: sm
  list-vertical-gap-spacing: lg
  list-horizontal-gap-spacing: lg
  card-surface-color:
    light: neutral-color-50
    dark: neutral-color-900
  on-card-color:
    light: neutral-color-900
    dark: neutral-color-50
  on-card-muted-color:
    light: neutral-color-700
    dark: neutral-color-400
  card-border-color:
    enabled-light: neutral-color-600
    enabled-dark: neutral-color-600
    hover-light: neutral-color-700
    hover-dark: neutral-color-500
    active-light: neutral-color-800
    active-dark: neutral-color-400
  card-border-width: thin
  card-rounded: md
  card-padding-spacing: md
  badge-success-surface-color:
    light: success-color-100
    dark: success-color-950
  on-badge-success-color:
    light: success-color-900
    dark: success-color-200
  badge-success-text-typography: caption-weak
  badge-success-rounded: sm
  badge-success-padding-block-spacing: 2xs
  badge-success-padding-inline-spacing: sm
  badge-warning-surface-color:
    light: warning-color-100
    dark: warning-color-950
  on-badge-warning-color:
    light: warning-color-900
    dark: warning-color-200
  badge-warning-text-typography: caption-weak
  badge-warning-rounded: sm
  badge-warning-padding-block-spacing: 2xs
  badge-warning-padding-inline-spacing: sm
  badge-danger-surface-color:
    light: danger-color-100
    dark: danger-color-950
  on-badge-danger-color:
    light: danger-color-900
    dark: danger-color-200
  badge-danger-text-typography: caption-weak
  badge-danger-rounded: sm
  badge-danger-padding-block-spacing: 2xs
  badge-danger-padding-inline-spacing: sm
  badge-neutral-surface-color:
    light: neutral-color-100
    dark: neutral-color-950
  on-badge-neutral-color:
    light: neutral-color-900
    dark: neutral-color-200
  badge-neutral-text-typography: caption-weak
  badge-neutral-rounded: sm
  badge-neutral-padding-block-spacing: 2xs
  badge-neutral-padding-inline-spacing: sm
  input-surface-color:
    enabled-light: neutral-color-50
    enabled-dark: neutral-color-900
    disabled-light: neutral-color-200
    disabled-dark: neutral-color-800
  input-border-color:
    enabled-light: neutral-color-600
    enabled-dark: neutral-color-600
    hover-light: neutral-color-700
    hover-dark: neutral-color-500
    disabled-light: neutral-color-200
    disabled-dark: neutral-color-800
    invalid-light: danger-color-700
    invalid-dark: danger-color-500
  input-border-width: thin
  on-input-color:
    enabled-light: neutral-color-900
    enabled-dark: neutral-color-50
    disabled-light: neutral-color-500
    disabled-dark: neutral-color-600
  input-placeholder-color:
    light: neutral-color-700
    dark: neutral-color-400
  input-text-typography: body-regular
  input-rounded: sm
  input-padding-block-spacing: 2xs
  input-padding-inline-spacing: sm
  input-target-size: minimum
---

# Personal Design System

個人プロジェクト横断で使う自分用デザインシステム。形式は [google-labs-code/design.md](https://github.com/google-labs-code/design.md)（alpha）に準拠する。運用は**各プロジェクトのルートへこのファイルをコピー**する（正は [cancer/design-system](https://github.com/cancer/design-system)）。コピー先ではプロジェクトに合わせて書き換えてよく、そのプロジェクトの DESIGN.md を正として扱う。

本文の章はすべて `##` とし、仕様の章順に並べる。造形の原則はトークンの章から独立させ、混ぜて語らない。

- **Overview** — このシステムで組んだ画面の見え方（印象・組む姿勢・特徴）と、複数の章にまたがる土台の方針
- **造形の原則** — 人間の知覚に由来する一般法則。このシステムから独立に成り立ち、トークンに依存しない
- **デザイントークンの層** — 値の尺度・役割・component の層構造と、共有結合層を作らない方針
- **Colors 〜 Components** — 仕様章群（Shapes と Components の間に Voice & Content Strategy を含む）。このシステムの設計判断を扱い、フロントマターが機械可読な定義、章本文がその意味を示す
- **Do's and Don'ts** — 原則とトークンを画面へ適用するときの用法のガードレール
- **Iteration Guide** — 正を使って画面を組む手順
- **Known Gaps** — 正が決めていないことと、決める場所
- **Maintenance** — このファイル自体の保守方針

Motion の章は設けず、フロントマターの `omitted` で省略を宣言する。

## Overview

静かで実用的な画面を組む。紙の本のように落ち着いて読め、迷わず操作できることを目指す。組版は和文を基準にする。本文（`{typography.body-regular}`）の行送りを縦の単位にし、画面全体に本文の行のリズムを通す。

ゆったり組む。行間は欧文組版より広く取る。見出しは本文の 2〜4 行分の領域の中央に置く。異なる見出しが続くときは、間隔が揃うよう行取りを調整する。まとまりの間は `{spacing.lg}`、セクションの間は `{spacing.3xl}` を空け、本文の行を単位にする。見える境界を持つ部品の内側は字面に沿った二分アキ（`{spacing.sm}`）を基本とする。複数の段落や見出しを含むカードは広く取る。

画面は無彩色を基調にし、`{roles.primary}` を強調の役割に使う。主要アクションにはその色を使い、画面に 1 つだけ置く。状態色は状態表示に限り、装飾には使わない。影は使わず、面は地の色の差と枠線で区切る。フォーカスリングはブラウザ既定のまま変えない。

**Key Characteristics:**

- **和文組版が基準** — 本文の行送りを縦の単位にし、見出しは行取りで置き、段落の間は空けない
- **書体は OS に委ねる** — 文章は `system-ui` を使い、コードは `{typography.code}` の等幅書体にする。強調は太さと大きさで付ける
- **無彩色が基調で primary は画面に 1 つ** — 画面を無彩色中心にし、主要アクションに `{roles.primary}` を使って 1 つに絞る
- **状態色は状態表示専用** — `success` / `warning` / `danger` の色相を装飾に使わない
- **影を使わない平らな面** — 影は使わず、地の色の差と枠線で領域を区切る
- **控えめな角丸** — カードとボタンは `{rounded.md}`、小要素と入力欄は `{rounded.sm}` とし、用途に応じた段を選ぶ
- **フォーカスリングはブラウザ既定** — リングを消したり、独自の色に塗り替えたりしない

## 造形の原則

造形の原則（principles of design）は、特定製品のローカルルールではなく、人間の知覚に接地した一般法則。発明せず適用する。

### 4大原則

- 近接（Proximity）は、関係の近い要素を近づけ、関係のない要素を離す。グループの区切りは線や色より余白で示す
- 整列（Alignment）は、すべての要素に共通の見えない基準線を通し、無意識に伝わる秩序をつくる
- 反復（Repetition）は、同じ視覚特徴を繰り返し、一貫性と読み方・使い方の学習可能性を生む
- コントラスト（Contrast）は、差を中途半端にせずはっきりつける。似て非なる状態をつくらない

### 発展

- 階層（Hierarchy）は、情報の重要度を視覚的な強さの順序に対応させる
- 余白（Whitespace）は「空き」ではなく能動的な要素で、詰め込まず余白そのもので意味を持たせる
- リズム（Rhythm）は、繰り返しの間隔に規則を持たせ、視線の流れを導く
- 強調（Emphasis）は、注目点を1つに絞る。すべてを強調することは何も強調しないことと同じ

## デザイントークンの層

このシステムの設計判断。上部の YAML フロントマターが機械可読な定義、Colors から Components までの章がその意味。用法は Do's and Don'ts、画面を組む手順は Iteration Guide、正が決めていないことは Known Gaps、保守は Maintenance が扱う。

トークンは層をなす。**値の尺度（primitive）→ 役割 → component**。フロントマターは層の順、本文の章は仕様の章順。Roles は色の役割なので Colors に置く。意味（値を選ぶ理由・同時に変わる範囲）は役割の層で発生し、component の層で完成する。

役割と component の間の**共有結合層（いわゆる semantic 層）は作らない**。この層の実体は意味ではなく、複数の component が共有する「役割×部位」の行を束ねた重複除去の表であり、変更理由を共有する行が現れて初めて足す。1つの component からしか参照されない行は component の定義に直接書く。

値の尺度（primitive）は値の候補集合を提供し、後続の判断が参照する範囲を狭める。それ自体は UI 上の意味を持たない。

## Colors

色の尺度は primitive トーナルスケール（`colors`）だけ。色は値であって意味そのものを持たないため、`primary` を「色」としては持たない。`blue-500` のように色相＋段で名指す。個別に hex を決めず、OKLCH（知覚的に均一な色空間）で生成する。色相ごとに H を固定し、明度 L を全色相共通の段（`50`〜`950`）で刻む。彩度 C は各段が sRGB gamut に収まる範囲で中間段を最大にタペールする。これにより段が視覚的に均一になり、色相間で明度が揃う。

### Roles（役割層）

役割層（`roles`）は、`primary → blue` のように役割へどの色相族を割り当てるかを決める。利用者が画面から学習するのはこの対応であり、**意味の発生源はここ**。ただし役割は適用対象を決めないため、役割だけでは段（具体値）は決まらない。

役割層のトークンは `<役割>-color-<段>`（例 `danger-color-700` = `red-700`）として `roles` から機械的に導出する。名前に値種別 `color` を含めるのは、役割が色以外の尺度とも結びつきうるため、`danger-700` からは何の尺度を引いているか復元できないから。

現時点でこのシステムが定義する役割は、色相族への割り当てだけ。役割自体は複数の値種別と結びつきうる（名前に値種別を含めるのはそのため）。非色の役割（密度・強弱のような）はまだ定義していないので、非色の尺度には導出される役割層トークンが存在しない。必要になれば `roles` に足して同じ形で導出する。

役割へ色相を割り当てるときは、状態色（`danger`=red / `warning`=amber / `success`=green）が地やキーカラーから際立つようにする。そのため `primary` の色相をそれらと衝突させない。暖色をキーにすると、状態色の際立ちが落ちる。

## Typography

typography のトークンは、色と違い**最初から適用対象（文章階層・UI 部品）付きの意味単位**。サイズという尺度は各トークンの中に埋まっており、primitive として独立させていない。組版の原則は**和文（日本語の文章に欧字が混植される組版）**を基準にする。行間・見出し・段落の扱いは欧文組版と原則が異なり、根拠は W3C の JLREQ（日本語の組版処理の要件）に置く。フォントは `system-ui` を既定にし、OS ネイティブの見た目に委ねる（読み込みコスト0・怠惰）。特定フォントに寄せたいプロジェクトは `fontFamily` だけ上書きする。

- 名前は `{階層}-{目立ち方}`（社内方針）。階層は `display` / `heading` / `body` / `caption`、目立ち方は `strong` / `regular` / `weak`。大小ではなく目立ち方で名付けるので、スケールを作り直しても名前を保てる。用途のない組み合わせは作らない
- UI 部品のラベル用に `label` を足す。`body-weak` を強調したもので、サイズと行高は `body-weak` と同じ、太さだけ 500
- コード（ソースコード・識別子など）の表示には `code` を使う。`label` と同じく適用対象を名指す例外なので、`{階層}-{目立ち方}` の命名には従わない。サイズ・太さ・行高は `body-regular` と同じ。段は n 8 で空き段を消費せず、行高の比率 1.75 を保ってボックス組を崩さない。`fontFamily` は `ui-monospace, monospace`。`system-ui` と同じく OS ネイティブの書体に委ね、読み込みコスト0。`ui-monospace` に対応するブラウザは限られ、非対応のブラウザでは汎用ファミリー `monospace` に落ちる
- `fontSize` は調和数列型で生成する（社内方針「Webの文字サイズスケールの選定方針」）。日本語本文が中心で、ボックス組と縦方向のリズムを重視するため。式は `X_n = B × h / n`、パラメーターは本文の基準サイズ B = 16px（1rem）、本文の段 h = 8。値は小数点第3位で丸め、それより粗く整数へ寄せない
- 候補は n = 2〜10 の9段。大きい側は n 2: 4rem、3: 2.667rem、4: 2rem、5: 1.6rem、6: 1.333rem。小さい側は n 7: 1.143rem、8: 1rem、9: 0.889rem、10: 0.8rem。採用は方針の初期値に従う。見出しは display-strong = n 3、heading-strong = n 5、heading-regular = n 7。本文は body-regular = n 8、小さな文字は caption-weak = n 10。body-weak と label には本文より一段小さい文字が要るので、空き段の n 9 を当てた。未採用の空き段は n 2・4・6。サイズを足すときは、先にこの空き段から選ぶ
- 全角ベタ組みでは、異なるサイズの文字列の幅が字数ごとに揃う（本文8字 = display-strong 3字 = caption-weak 10字）
- `lineHeight` は 1 + 行間（em）。本文（body-regular）の行間は 0.75em（1.75）。JLREQ §2.4.2 は本文の行間を「二分アキ以上、全角アキ以下」とし、行長が35字を超えるなら全角寄りにする。行長はこのファイルで決めないため、範囲の中央を既定にする。欧文の行間（三分アキ以下）より広いのは、和文と欧文の文字設計の違いによる
- 本文以外も同じ比率（1.75）にする。行高の比率が揃っていれば、n 段のサイズで n 行組んだ高さが本文 8 行と一致し、ボックス組が成り立つ（社内方針）。JLREQ は見出しの折り返しや注の行間を本文より詰めるとする（§4.1.6、§4.2.5）。このシステムはボックス組を優先する
- 字間はベタ組（JLREQ §2.1.3）。欧文の見出しで行う字間の詰め（負の `letterSpacing`）は持たない

### トークンと用途

| トークン | 用途 | 参照する component の行 |
| --- | --- | --- |
| `display-strong` | display の見出し | `heading-display-text-typography` |
| `heading-strong` | strong の見出し | `heading-strong-text-typography` |
| `heading-regular` | regular の見出し | `heading-regular-text-typography` |
| `body-regular` | 段落・入力欄の文字 | `paragraph-text-typography`、`input-text-typography` |
| `body-weak` | note の状態告知 | `note-success-text-typography`、`note-warning-text-typography`、`note-danger-text-typography`、`note-neutral-text-typography` |
| `caption-weak` | badge の小さな状態表示 | `badge-success-text-typography`、`badge-warning-text-typography`、`badge-danger-text-typography`、`badge-neutral-text-typography` |
| `label` | button の文字 | `button-primary-text-typography`、`button-danger-text-typography`、`button-neutral-text-typography` |
| `code` | コード・識別子などの表示 | `code-text-typography` |

## Layout & Spacing

`spacing` の値は、和文組版の単位（字・行送り・アキ）で文字から算出する。名前は段の大きさの順を表すだけで、値の導き方は名前に出さない。要素間の余白はこのスケールからのみ選ぶ。中間値が必要になったら、まず隣の段で足りるか疑う。

- `2xs`〜`md` は字に対するアキで、八分（0.125em）・四分（0.25em）・二分（0.5em）・全角（1em）。em なので**適用先自身の文字**が基準になる。JLREQ は、表のこまの余白をこま内容の文字サイズで（§4.4.3）、段落の字下げをその段落の文字サイズで（§3.5.1）決める
- `lg`〜`3xl` は本文の行送りの1〜4行分。body-regular の fontSize × lineHeight（1rem × 1.75）の整数倍で、**本文**が基準になる。JLREQ は段落間の空きを行数で指定し、見出しでは基本版面の文字サイズと行間を基準にする（§4.5.2）。body-regular を変えたら、この4段も算出し直す

段落と見出しは次のように組む。

- 段落の間は空けない（行間のみ）。段落の先頭は全角で字下げする（`paragraph-indent-spacing` = `md`。JLREQ §3.5.1、§4.5.2）
- 見出しは行取りで置く。見出しが占める縦の領域を本文の行数で決め、その中央に置く（JLREQ §4.1.6）。単独で掲げるときの行取りは JLREQ Figure 213 に従う。行取りの領域は `heading-<variant>-block-size-spacing` が持つ。display = 4行取り（`3xl`）、strong = 3行取り（`2xl`）、regular = 2行取り（`xl`）。CSS では行取りの領域から見出し1行の高さを引き、上下に等分する。例: `margin-block: calc((var(--heading-strong-block-size-spacing) - 1lh) / 2)`。レベルの異なる見出しが連続する場合は、空きを揃えるために行取りを減らす（同図）

部品の内側の余白は、JLREQ §4.4.3 の表組の規定を当てはめる。表のこまでは、見える罫線と内容との空きを内容の文字サイズの二分アキとし、列の左右にも二分アキを取る。境界（枠線・地の色）の中に文字を置く部品は同じ構造なので、見える境界を持つ部品の内側は二分アキとする。

- 字詰め方向（`padding-inline`）は二分アキ（`sm`）
- 行送り方向（`padding-block`）は字面から二分アキを取る。そのため、CSS の行の高さに含まれるハーフレディング（(lineHeight − 1) / 2）を差し引く。行間はすべて 1.75 なので、0.5 − 0.375 = 八分アキ（`2xs`）になる
- card は複数の段落や見出しを含むため、表のこまの規定は当てはまらない。内側は全角アキ（`md`。card の文字は本文なので 1rem）とする。これは資料に根拠のない既定値で、目視で調整してよい

### タッチターゲット

操作部品の最小寸法は WCAG 2.5.8 Target Size (Minimum)（AA）の 24×24 CSS px とする。コントラストと同じく AA を採る。
WCAG 2.5.5 Target Size (Enhanced)（AAA）の 44×44 CSS px は採らない。今の button の高さは余白から約 28px で決まる。44px にすると、この高さを上書きするためである。

`target-size` はフロントマター仕様に該当する型がないため、`border-width` と同じくここで値を定義する。
段名 `minimum` は WCAG の基準名 `Target Size (Minimum)` から取った。

```css
--target-size-minimum: 24px;
```

部品の寸法は今のとおり `padding-block` / `padding-inline` から決まり、`target-size` は最小寸法の下限だけを持つ。
button の各 variant と input は component 行で段を参照する。CSS では、その値を `min-block-size` と `min-inline-size` に当てる。

link は component 行を持たない。文中のリンクは WCAG 2.5.8 の Inline 例外に該当し、周囲の行の高さに従うためである。
card も component 行を持たない。内側の余白 `md` は上下だけで 2em（本文は 1rem のため 32px）となり、常に 24px を超えるためである。

### グリッドと画面幅

ブレークポイントの値は持たない。列数は画面幅から決める。

列は `repeat(auto-fill, minmax(min(<列の最小幅>, 100%), 1fr))` で並べる。狭い画面では列数が自動で1列まで減る。`min(..., 100%)` により、列の最小幅より画面が狭くてもはみ出さない。

列の最小幅は、中身に必要な字数を `em` で表す。書影を含む card なら16字分の `16em` が一例である。列間のガターには `list-horizontal-gap-spacing`（=`lg`）を使う。card の幅は列が決める（Components 章）。

ブレークポイントを使う場合の値、コンテンツの最大幅、行長、ナビの畳み方、列の最小幅はプロジェクトで決める。行長は Typography 章の方針どおり、このファイルでは決めない。列の最小幅は中身に固有であるため、トークンにしない。

### 要素とセクションの間隔

セクション（見出しで始まるまとまり）同士の間は `section-gap-spacing` を使う。セクション内のまとまり同士の間は `section-group-gap-spacing` を使う。縦に積む項目の間は `list-vertical-gap-spacing` を使う。

まとまりの中の密接な要素（見出しと本文、card の見出しと要約など）の間は空けない。

セクション間の `section-gap-spacing` はセクションの外側の空きである。見出しの行取りはセクションの内側で見出しが持つ。両者は足し合わさる。

## Elevation & Depth

このシステムは影を使わない。背景から浮いて見せる奥行きは装飾なので、目的にしない。定義するのは2つの分離で、どちらも枠線と地の色で示す。

面の分離は領域の境目を示す。地の色の差と枠線で示す。card は `screen-background` と異なる段の `surface` を地に持つ。`border-width`（=`thin`）の枠線で囲む。

周囲とのコンテキストの分離は、枠線と自身の地で示す。ドロップダウンなど、周囲と別のコンテキストが重なる要素を指す。自身の地で下の内容を覆う。枠線で周囲との境目を示す。

枠線と地の色は light / dark の両テーマで同じように効く。影はダークで弱く見え、テーマごとに補う必要がある。操作部品の枠線は、Components 章のコントラストの検証規則で隣接色との 3:1 を確かめる。

## Shapes

角丸は `rounded` の4段（`sm` / `md` / `lg` / `full`）。`sm`=小要素（バッジ・入力）、`md`=カード・ボタン、`lg`=大きな面、`full`=円/ピル。

境界線の太さは `border-width` の1段。フロントマター仕様に該当する型が無いため、値はここで定義する。

```css
--border-width-thin: 1px;
```

見える境界を持つ component（screen / note / card / input）は `-border-width` の行でこの段を参照する。色は、操作部品として使う card / input の縁には隣接色とのコントラストが 3:1 以上となる段を使い、screen / note の縁には `neutral` 等の淡い段を使う。

## Voice & Content Strategy

- UI の文は敬体にする（例: `保存しました。`）
- 操作の文言は結果を表す短い動詞句にする（例: `本を追加`・`読み終えた`）。`OK`・`送信` のような汎用語は使わない
- 状態は色だけで伝えず、文言で示す（link の「色だけでリンクを示さない」と同じ考え）
- エラーの文言には、何が失敗したかと次の操作を書く
- 口調と用語はプロジェクトで決める（Known Gaps）

## Components

値が一意に決まるのは component・部位・役割が揃った点で、ここが**意味の完成点**である。名前から値は導出できないため、1行ずつ明示定義する。トークンは **component（variant があれば variant まで）を単位に完結して定義し、variant 間で行を共有しない**。束ねてよいのは変更理由の共有が確認できた行だけ（共有結合層の条件）。横断で使う component のトークンだけを foundation に置き、プロジェクト固有の component はここへ足さず、消費側で役割層トークン・各尺度を参照して定義する。

- **screen** — 画面。UI 部品ではなく画面上の構造。中身の色は `on-screen-color`、控えめな段は `on-screen-muted-color`。ほかの色の部位は `background` / `surface` / `border` / `accent`（強調テキスト）。非色は `border-width`（=`thin`）
- **section** — 見出しで始まる画面上のまとまり。非色は `gap-spacing`（=`3xl`。セクション同士の間）と `group-gap-spacing`（=`lg`。セクション内のまとまり同士の間）。まとまりの中は空けない
- **paragraph** — 本文の段落。非色は `text-typography`（=`body-regular`）・`indent-spacing`（=`md`。全角の字下げ）。段落の間は空けない
- **heading** — 見出し。variant は `display` / `strong` / `regular`。非色は `text-typography` と `block-size-spacing`（行取りの領域）。値は variant の順に `display-strong` / `heading-strong` / `heading-regular` と `3xl` / `2xl` / `xl`
- **link** — 本文中の遷移。部位は `text` のみで、書体・サイズは周囲の文に従う（トークンを持たない）。下線を保ち、色だけでリンクを示さない。link の state は `hover` / `active` / `focus`。`visited` は定義しない。慣習の紫に対応する色相族が尺度に無く、`visited` を区別する必要が生じたら族ごと追加する
- **code** — 文中・ブロックのコード。非色は `text-typography`（=`code`）
- **icon** — 文中・UI 部品内の図像。色の行は持たず、置かれた component の `on-…-color` を使う。サイズとグリフの語彙・セットは Known Gaps で扱う。プロジェクトで使う場合は `icon-<意味>-glyph` の行を定義し、値にはグリフを一意に指す ID（例 `lucide:thumbs-up`）を使う。描画スタイルの揃った1 セットから選び、混在させない。装飾目的のアイコンは支援技術から隠す（`aria-hidden`）。手順は Iteration Guide に従う
- **image** — 書影・写真などの画像。正はトークンを持たない。縦横比は中身のドメインで決まり、たとえば書影は文庫判の 1:√2 である。画像を使うプロジェクトは、自分の DESIGN.md の `components` に縦横比・面の色・中身の色の行を定義する（手順は Iteration Guide）。装飾の画像は `aria-hidden` にする。`card-rounded` など他の component の行は借りない
- **button** — 操作。variant は役割そのもの（`primary` / `danger` / `neutral`）。中身の色は `on-button-<variant>-color`。背景の色の部位は `surface`。非色は `text-typography`（=`label`）・`rounded`（=`md`）・`target-size`（=`minimum`）。余白は `padding-block` / `padding-inline`（=`2xs` / `sm`）。button の state は `hover` / `active` / `focus` / `disabled`
- **note** — 状態の告知面。variant は状態役割（`success` / `warning` / `danger` / `neutral`）。中身の色は `on-note-<variant>-color`。ほかの色の部位は `surface` / `border`。非色は `text-typography`（=`body-weak`）・`rounded`（=`md`）・`border-width`（=`thin`）。余白は `padding-block` / `padding-inline`（=`2xs` / `sm`）
- **list** — 項目の集まり。variant は項目の並ぶ向きで、`vertical`（縦に積む）/ `horizontal`（横に並べ、置き場所に収まらなければ折り返す）。項目の大きさや見た目は項目の側が決める。非色は `vertical-gap-spacing`（=`lg`。縦に積む項目の間）と `horizontal-gap-spacing`（=`lg`。横に並ぶ項目の間で、グリッドのガターでもある）
- **card** — 1つの対象を要約し、その対象への操作の入り口となるまとまり。幅は、置かれたレイアウトのグリッドの列が決める（要約の中身からは決めない）。中身の色は `on-card-color`、控えめな段は `on-card-muted-color`。card 自身が操作部品のときは、state として `hover` / `active` を持ち、`border` の色で示す。部位は `surface` / `border`。screen の地からの分離は `surface` の地と `border` で示す（Elevation & Depth の面の分離）。非色は `rounded`（=`md`）・`border-width`（=`thin`）・`padding`（=`md`）
- **badge** — 小さな状態表示。variant は状態役割（note と同じ4種）。中身の色は `on-badge-<variant>-color`。背景の色の部位は `surface`。非色は `text-typography`（=`caption-weak`）、`rounded`（=`sm`。Shapes の「小要素」）。余白は `padding-block` / `padding-inline`（=`2xs` / `sm`）
- **input** — 入力欄。中身の色は `on-input-color`。ほかの色の部位は `surface` / `border` / `placeholder`。非色は `text-typography`（=`body-regular`）・`rounded`（=`sm`）・`border-width`（=`thin`）・`target-size`（=`minimum`）。余白は `padding-block` / `padding-inline`（=`2xs` / `sm`）。input の state は `hover` / `focus` / `disabled` / `invalid`
- **loading** — クライアントサイドで要素が後から届くまでの待機表示（spinner / skeleton / progress）。定義は読み込みが必須だという要件の主張であり、見た目の選択ではない。横断で非同期に届く要素は無いため、正はトークンを持たない。何が・どこから・どの契機で後から届くかを示せるときに限り定義し、示せないなら作らない。待機表示は要素ごとに置き、後から届かない要素まで画面全体で覆わない。定義の手順は Iteration Guide に従う

値の参照先は、その値種別に役割が定義されているかで変わる。**色は役割層トークンを経由し、primitive を直接参照しない**。族の付け替えを `roles` の1行に閉じ、component に色相族を知らせないためである。**typography / rounded / spacing / border-width / target-size は尺度のキーを直接参照する**。これらの値種別にはまだ役割を定義しておらず、経由すべき役割層トークンが存在しない（Colors 章の Roles）。cursor は尺度を持たず、CSS cursor の値を直接書く。

行は条件ごとに値を持つ。条件には theme の `light` / `dark` と、state の `enabled` / `hover` / `disabled` などがある。
条件の名前はトークン名に含めず、キーで表す。
キーは次の3形式のいずれかにする。

- theme だけ: `light:` / `dark:`
- state だけ: `enabled:` / `disabled:`
- state × theme: `<state>-<theme>:`。例は `enabled-light:` / `hover-dark:`

`enabled` は state の1つで、ほかの state に当たらないときの値を表す。
theme と state のどちらも基本の軸にしない。
色の行は theme だけか state × theme にする。色以外の行は文字列か state だけにする。

focus は**ブラウザ既定のフォーカスリングに委ねる**（typography を `system-ui` に委ねるのと同じ判断）。既定リングは UA が地とのコントラストを自動確保する（Chrome の二色リング等）。WCAG 1.4.11 も「外観が user agent によって決まり作者が変更していない場合」を非テキストコントラスト要件から除外しており、変更した瞬間に 3:1 の立証責任が作者へ移る。よってリングは消さない・塗り替えない。focus の色トークンは持たない。`disabled` の文字×地は WCAG の inactive 例外によりコントラスト要件（AA）の対象外で、AA 検証からも除外する。ただし **disabled でも役割の色相族は保つ**（button-danger の disabled は danger の淡い段）。無彩へ落とすと variant 間の区別が消え、利用者が学習した役割⇔色相の対応（意味の発生源）を state が破壊してしまうため。

### コントラストの検証規則

文字色×地色のペアは、theme・state の各条件で比べる。前景は中身の色と前景部位に分かれる。中身の色は `on-<component>(-<variant>)-color` / `on-<component>-muted-color`。前景部位は `text` / `accent` / `placeholder`。前景を地の部位（`surface` / `background`）と組み合わせる。地を持たない component は screen の `surface` / `background` の上で比べる。文字の閾値は 4.5:1。

非テキストでは、操作できる部品として使う場合、その部品を見分ける手がかり（枠線または地の色）を隣接色と比べて 3:1 以上にする。装飾は対象外（WCAG 1.4.11）。card はリンクとして使う場合があるため、card と input の border を対象とする。screen（画面上の構造）と note（告知面）は操作部品にならないため対象外。

card / input の border は、部品自身の `surface` と `screen-background` の両方に対して比べる。
値は、その state の値、同じ theme の `enabled` の値、theme の値の順に探す。
hover などの state では、その state の手がかりが隣接色に対して 3:1 を下回らなければよい。
state 間の差に 3:1 は要らない。

`disabled` は WCAG の inactive 例外により対象外とする。作者が変更していないブラウザ既定のフォーカスリングも対象外とする。

段の選定パターン: button の有彩色 surface は light=700段＋`neutral-color-50` 文字・dark=500段＋`neutral-color-950` 文字。note は淡い地（light=100 / dark=950）に濃い文字（light=900 / dark=200）・中間の縁（light=300 / dark=800）。

## Do's and Don'ts

この見た目をどう当てるか。視覚と用法のガードレール。

### Do

- `primary`（強調の役割）は主要アクション1つに集中させる。画面内で多用すると主張が薄まる
- 縦に要素を積む間は、セクション間に `section-gap-spacing`、まとまり同士に `section-group-gap-spacing` を使い、まとまりの中は空けない。本文の行の位置を崩さない
- 書体は sans（`system-ui`）+ mono（`code` の `ui-monospace`）の2種に留める。強調は太さ（`fontWeight`）と大きさで作る
- 角丸は `rounded` スケールに揃える。近い要素で半径を変えない

### Don't

- 純黒 `#000` をテキストに直接使わない。`neutral` の最暗ではない段を使う
- `primary` のボタンを隣り合わせに2つ置かない。主要アクションは画面に1つ
- `success` / `warning` / `danger` の色相を装飾目的に使わない。状態表示専用
- スケール外の中間サイズ（余白・文字・角丸）を持ち込まない。まず隣の段で足りるか疑う
- 値が同じだからと、別の適用対象のトークンを借りない（例: input の縁に `screen-border-color` を使う）。値の一致は意味の一致を保証せず、借り先の変更に巻き込まれる
- フォーカスリングを変更しない。`outline: none` で消すことも、独自色への塗り替えもしない（既定＝UA 責務、変更＝作者が 3:1 を負う）

## Iteration Guide

正を使って画面を組むエージェントの手順であり、正そのものの保守は Maintenance が扱う。

1. 画面を組む前に[作例](https://github.com/cancer/design-system/tree/main/examples)を読み、原則とトークンの当て方を作例に揃える
2. 値は component の行から引く。生の 16 進カラーや px 値を component に直書きせず、トークン経由で引く
3. 未定義の variant・state・色・component（icon / loading / image / 動きなど）は、その場で作らない。自プロジェクトの DESIGN.md の `components` に行を定義してから使う。色の行は役割層トークンから選び、他の component の行を借りない
4. 正が決めていないことは Known Gaps で確かめ、3 と同じ手順で定義する

## Known Gaps

正が決めていないことを示す。各項目は自プロジェクトの DESIGN.md で決め、手順は Iteration Guide に従う。

- **icon** — サイズは用途の要件で決まり、グリフの語彙とセットはプロジェクト固有の要件である。自プロジェクトの DESIGN.md の `components` に `icon-<意味>-glyph` の行を定義する
- **loading** — 横断で非同期に届く要素は無いため、正はトークンを持たない。定義条件は Components 章の loading の項目に従い、自プロジェクトの DESIGN.md の `components` に定義する
- **image** — 縦横比・面の色・中身の色は画像のドメインで決まる。使う場合は自プロジェクトの DESIGN.md の `components` にこれらの行を定義する
- **navigation** — 構成はプロジェクトごとに大きく異なり、横断 component に当たらない。list の `horizontal` と link で組める。畳み方は画面幅の扱いに依存するため、自プロジェクトの DESIGN.md で決める
- **画面幅** — ブレークポイントの値、コンテンツの最大幅、行長、ナビの畳み方、列の最小幅は画面や内容で変わる。自プロジェクトの DESIGN.md で決め、Layout & Spacing 章の「グリッドと画面幅」を参照する
- **動き** — 正の component は動きを持たず、フロントマターの `omitted` で宣言している。動きが要る場合は自プロジェクトの DESIGN.md で定義し、`prefers-reduced-motion` を尊重する
- **文言の口調と用語** — 利用者と扱う領域で決まる。自プロジェクトの DESIGN.md で決め、Voice & Content Strategy 章の横断の規則を守る

## Maintenance

このファイル自体の運用ルール（デザインの見た目ではなく、システムの保守方針）。画面を組む手順は Iteration Guide、正が決めていないことは Known Gaps が扱う。

- このファイルは、primitive スケール・role→スケール参照・**横断 component のトークン**（意味の完成点）を持つ。役割と component の間の共有結合層（semantic 層）は、複数 component が変更理由を共有する行が現れるまで作らない。プロジェクト固有の component は消費側に属し、ここへ足さない
- トークンを**足す**基準は「抽象的な役割を名指すか」。ドメインに依存しない設計上の役割（変更理由を1つ持つ知識の単位）なら、使用が1箇所でも足す。使用箇所の数・場所は基準にしない。特定ドメイン・用途に固有の具体指示は、値が2箇所以上で一致してもトークンにしない（それはローカルCSSへ）
- component トークンの値は、色なら役割層トークン（`<役割>-color-<段>`）を参照し、primitive を直接参照しない。非色は尺度のキーを直接参照する（typography / rounded / spacing / border-width / target-size）。役割を定義していない値種別には、経由すべき役割層トークンが無い。cursor は尺度を持たず、CSS cursor の値を直接書く
- theme・state をトークン名へ焼き付けず（`-dark` のように）、component トークンのキーで表す
- 文字色×地色は 4.5:1、操作部品の手がかり×隣接色は 3:1 を満たすことを検証する
- プロジェクト固有の微調整は、そのプロジェクトのローカルCSSで吸収する。ここには持ち込まない
- 正リポジトリ（cancer/design-system）の DESIGN.md は1プロジェクトの都合で書き換えない。横断でコピーされる正のため、変更は全プロジェクトへ波及する前提で扱う。コピー先の DESIGN.md の書き換えはこの制約の対象外
- Web の UI デザインの根拠には、Web の UI デザインで使われているものだけを使う
