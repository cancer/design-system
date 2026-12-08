#!/usr/bin/env node
// DESIGN.md を単一の真実の源として catalog.html を生成する。
// トークンの「値」はこのファイルに一切書かない。すべて DESIGN.md から読む。
// 依存パッケージ無し（怠惰: 新規 npm install を避ける）。
//
// 層は primitive（値の尺度）→ 役割（roles から <役割>-color-<段> を導出）→ component（意味の完成点）。
// 共有結合（semantic）層は共有される行が現れるまで作らない。
// このカタログ自身の chrome 色は screen component トークンを参照する（1 消費者としての利用）。
//
// usage: node scripts/build-catalog.mjs [path/to/DESIGN.md] [path/to/catalog.html] [path/to/tokens.css]
// If the fourth argument is omitted, tokens.css goes to <catalog output directory>/examples/tokens.css.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2] ? resolve(process.argv[2]) : resolve(ROOT, "DESIGN.md");
const OUT = process.argv[3] ? resolve(process.argv[3]) : resolve(ROOT, "catalog.html");
const TOKENS_OUT = process.argv[4]
  ? resolve(process.argv[4])
  : resolve(dirname(OUT), "examples/tokens.css");

// ── フロントマター抽出 ────────────────────────────────────────────────
const raw = readFileSync(SRC, "utf8");
const fm = raw.match(/^---\n([\s\S]*?)\n---/);
if (!fm) throw new Error(`frontmatter not found in ${SRC}`);
const body = raw.slice(fm[0].length);

// ── 最小 YAML パーサ（このファイルの 2 階層・2-space インデント構造専用）──
// トップキー: colors / roles / components / typography / rounded / spacing。
// colors|roles|rounded|spacing はフラット、components|typography は 2 階層。
const unquote = (v) => v.replace(/^["']|["']$/g, "");
// 値の末尾インラインコメントを落とす（引用符付きの値には触れない）。
const stripComment = (v) => {
  const s = v.trim();
  if (s.startsWith('"') || s.startsWith("'")) return s;
  return s.replace(/\s+#.*$/, "").trim();
};
function parseFrontmatter(text) {
  const lines = text.split("\n");
  const out = {};
  let topKey = null;
  let nestKey = null;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.length - line.trimStart().length;
    const content = line.trim();
    if (indent === 0) {
      const m = content.match(/^([\w-]+):\s*(.*)$/);
      if (!m) continue;
      topKey = m[1];
      out[topKey] = {};
      nestKey = null;
    } else if (indent === 2) {
      const m = content.match(/^([\w-]+):\s*(.*)$/);
      if (!m) continue;
      if (stripComment(m[2]) === "") {
        // ネストの親（typography の h1: 等）
        nestKey = m[1];
        out[topKey][nestKey] = {};
      } else {
        out[topKey][m[1]] = unquote(stripComment(m[2]));
        nestKey = null;
      }
    } else if (indent === 4 && nestKey) {
      const m = content.match(/^([\w-]+):\s*(.*)$/);
      if (!m) continue;
      out[topKey][nestKey][m[1]] = unquote(stripComment(m[2]));
    }
  }
  return out;
}

const data = parseFrontmatter(fm[1]);
const colors = data.colors || {};
const rolesMap = data.roles || {};
const components = data.components || {};
const typography = data.typography || {};
const rounded = data.rounded || {};
const spacing = data.spacing || {};

// ── border-width は本文の CSS フェンスに定義される（frontmatter に該当する型が無い）──
const borderWidths = {};
for (const m of body.matchAll(/--border-width-(\w+):\s*([^;]+);/g)) borderWidths[m[1]] = m[2].trim();
const targetSizes = {};
for (const m of body.matchAll(/--target-size-(\w+):\s*([^;]+);/g)) targetSizes[m[1]] = m[2].trim();

// ── primitive をスケール別に整理 ──────────────────────────────────────
const STEP_RE = /^([a-z]+)-(\d+)$/;
const scales = {};
for (const [k, v] of Object.entries(colors)) {
  const m = k.match(STEP_RE);
  if (!m) continue;
  const [, name, step] = m;
  (scales[name] ||= { steps: [] }).steps.push({ step: Number(step), key: k, value: v });
}
for (const s of Object.values(scales)) s.steps.sort((a, b) => a.step - b.step);
// 色相は oklch の 3 番目の成分から取る（値の重複定義を避ける）
const hueOf = (oklch) => (oklch.match(/oklch\([\d.]+\s+[\d.]+\s+([\d.]+)\)/) || [])[1] || "";
// スケール → それを担う role（roles から逆引き。注記の重複定義を避ける）
const scaleRole = {};
for (const [role, sc] of Object.entries(rolesMap)) scaleRole[sc] = role;
// 役割層の導出トークン（<役割>-color-<段>）。値は roles→primitive の解決結果
const roleScales = Object.entries(rolesMap).map(([role, family]) => {
  if (!scales[family]) throw new Error(`roles.${role}: 未定義のスケール "${family}"`);
  return { role, family, steps: scales[family].steps.map((st) => ({ step: st.step, key: `${role}-color-${st.step}`, value: st.value })) };
});
// component トークンを component 名でグループ化（screen / button / note …）
const compGroups = {};
const componentOf = (name) => name.startsWith("on-") ? name.split("-")[1] : name.split("-")[0];
for (const [k, t] of Object.entries(components)) (compGroups[componentOf(k)] ||= []).push([k, t]);
// button / note 等の variant は各 surface-color 行から抽出する。
const variantsOf = (comp) => [...new Set(Object.entries(components)
  .filter(([k, t]) => k.startsWith(comp + "-") && k.endsWith("-surface-color") && typeof t === "object").map(([k]) => k.split("-")[1]))];
// heading は色の行を持たないため、variant を text-typography の行から抽出する
const headingVariants = Object.keys(components).filter((k) => /^heading-.+-text-typography$/.test(k)).map((k) => k.slice("heading-".length, -"-text-typography".length));
const PARAGRAPH_SAMPLE = ["段落の先頭は全角で字下げする。段落の間は空けず、行間だけで続ける。", "次の段落も同じ字下げで始まる。"];
const NOTE_SAMPLE = { success: "保存しました。", warning: "未保存の変更があります。", danger: "この操作は取り消せません。", neutral: "補足: カタログは派生物。手編集しない。" };

// ── 役割層トークン <役割>-color-<段> を roles 経由で primitive へ解決 ──
const ROLE_TOKEN_RE = /^([a-z]+)-color-(\d+)$/;
function resolveRoleToken(ref, ctx) {
  const m = String(ref).match(ROLE_TOKEN_RE);
  if (!m) throw new Error(`${ctx}: 役割層トークンではない参照 "${ref}"（<役割>-color-<段> の形で書く）`);
  const family = rolesMap[m[1]];
  if (!family) throw new Error(`${ctx}: 未定義の役割 "${m[1]}"（${ref}）`);
  const value = colors[`${family}-${m[2]}`];
  if (!value) throw new Error(`${ctx}: 未定義の段 "${family}-${m[2]}"（${ref}）`);
  return value;
}

const CURSOR_VALUE_RE = /^[a-z]+(-[a-z]+)*$/;
function resolveCursorValue(name, value) {
  if (!CURSOR_VALUE_RE.test(String(value))) {
    throw new Error("components." + name + ": 不正な cursor 値 \"" + value + "\"");
  }
  return value;
}

function conditionShape(name, values) {
  const keys = Object.keys(values);
  const themeOnly = keys.length === 2 && ["light", "dark"].every((key) => keys.includes(key));
  const stateOnly = keys.length > 0
    && keys.includes("enabled")
    && keys.every((key) => /^[a-z]+$/.test(key) && !["light", "dark"].includes(key));
  const stateThemeKeys = keys.map((key) => key.match(/^([a-z]+)-(light|dark)$/));
  const states = [...new Set(stateThemeKeys.filter(Boolean).map((match) => match[1]))];
  const stateTheme = keys.length > 0
    && stateThemeKeys.every((match) => match && !["light", "dark"].includes(match[1]))
    && keys.includes("enabled-light")
    && keys.includes("enabled-dark")
    && states.every((state) => keys.includes(state + "-light") && keys.includes(state + "-dark"));
  const matches = [themeOnly, stateOnly, stateTheme].filter(Boolean).length;
  if (matches !== 1) {
    throw new Error("components." + name + ": キーを theme だけ、state だけ、state × theme のいずれかにそろえる");
  }
  return themeOnly ? "theme" : stateOnly ? "state" : "stateTheme";
}

// ── component トークンを CSS 変数へ ──────────────────────────────────
// 色の行は theme または state × theme の条件キーを持つ。
// 色でない行は文字列、または state のキーを持つ。
const fontShorthand = (t) => `${t.fontWeight} ${t.fontSize}/${t.lineHeight} ${/mono/.test(t.fontFamily) ? "var(--font-mono)" : "var(--font-sans)"}`;
function resolveScaleToken(name, key) {
  const pick = (scale, kind) => {
    if (!scale[key]) throw new Error(`components.${name}: 未定義の ${kind} キー "${key}"`);
    return scale[key];
  };
  if (name.endsWith("-typography")) return fontShorthand(pick(typography, "typography"));
  if (name.endsWith("-rounded")) return pick(rounded, "rounded");
  if (name.endsWith("-spacing")) return pick(spacing, "spacing");
  if (name.endsWith("-border-width")) return pick(borderWidths, "border-width");
  if (name.endsWith("-target-size")) return pick(targetSizes, "target-size");
  if (name.endsWith("-cursor")) return resolveCursorValue(name, key);
  if (name.endsWith("-color")) {
    throw new Error("components." + name + ": 色の行には theme または state × theme のキーが必要");
  }
  throw new Error("components." + name + ": 値種別を名前から特定できない（-color/-typography/-rounded/-spacing/-border-width/-target-size/-cursor のいずれかで終える）");
}
const conditionShapes = new Map();
for (const [name, values] of Object.entries(components)) {
  if (typeof values === "string") {
    if (name.endsWith("-color")) throw new Error("components." + name + ": 色の行に文字列は使えない");
    resolveScaleToken(name, values);
    conditionShapes.set(name, "static");
    continue;
  }

  const shape = conditionShape(name, values);
  const isColor = name.endsWith("-color");
  if (isColor ? !["theme", "stateTheme"].includes(shape) : shape !== "state") {
    throw new Error("components." + name + ": " + (isColor ? "色" : "色以外") + "の行に合わないキー形式 \"" + shape + "\"");
  }
  for (const [key, value] of Object.entries(values)) {
    if (isColor) resolveRoleToken(value, "components." + name + "." + key);
    else resolveScaleToken(name, value);
  }
  conditionShapes.set(name, shape);
}
const themed = Object.entries(components).filter(([, t]) => typeof t === "object");
const statics = Object.entries(components).filter(([, t]) => typeof t === "string");
const componentValue = (name, value) => name.endsWith("-color")
  ? resolveRoleToken(value, name)
  : resolveScaleToken(name, value);
const componentVars = (mode) => themed.flatMap(([name, values]) => {
  const shape = conditionShapes.get(name);
  if (shape === "state") return [];
  return Object.entries(values).flatMap(([key, value]) => {
    let state = "";
    if (shape === "theme") {
      if (key !== mode) return [];
    } else {
      const [, keyState, keyTheme] = key.match(/^([a-z]+)-(light|dark)$/);
      if (keyTheme !== mode) return [];
      if (keyState !== "enabled") state = "-" + keyState;
    }
    return ["    --" + name + state + ": " + componentValue(name, value) + ";"];
  });
}).join("\n");
const stateOnlyVars = themed.flatMap(([name, values]) => {
  if (conditionShapes.get(name) !== "state") return [];
  return Object.entries(values).map(([state, value]) =>
    "    --" + name + (state === "enabled" ? "" : "-" + state) + ": " + componentValue(name, value) + ";");
}).join("\n");
const staticVars = statics.map(([k, v]) => `    --${k}: ${resolveScaleToken(k, v)};`).join("\n");

// ── カタログ用スナップショット ─────────────────────────────────────────
// カタログは variant × theme × state の全条件を静的に描画し、動的な操作に頼らない。
// 各タイルは component 自身のトークンを resolve した値だけで組む。
function conditionCandidates(key) {
  const condition = key.match(/^([a-z]+)-(light|dark)$/);
  if (condition) {
    const [, state, theme] = condition;
    return [key, state, "enabled-" + theme, "enabled", theme];
  }
  if (key === "light" || key === "dark") return ["enabled-" + key, "enabled", key];
  if (/^[a-z]+$/.test(key)) return [key, "enabled"];
  throw new Error("不正な条件キー \"" + key + "\"");
}
function componentRef(name, condition) {
  const values = components[name];
  if (typeof values === "string") return values;
  for (const key of conditionCandidates(condition)) {
    if (values[key] !== undefined) return values[key];
  }
  throw new Error("components." + name + ": 条件 \"" + condition + "\" に対応する値が無い");
}
const cval = (name, key) => resolveRoleToken(componentRef(name, key), name);
const sval = (name) => resolveScaleToken(name, components[name]);
// 対象行が持つ条件キーの列挙（light → state-light → dark → state-dark の順）
const branchKeysOf = (names) => {
  const keys = new Set();
  for (const n of names) if (typeof components[n] === "object") for (const k of Object.keys(components[n])) keys.add(k);
  const states = [...new Set([...keys].filter((k) => k.includes("-")).map((k) => k.split("-")[0]))];
  return ["light", ...states.map((s) => `${s}-light`), "dark", ...states.map((s) => `${s}-dark`)];
};
// タイルの地は screen トークン（component は screen の上に置かれるため）
// そのタイルが使うトークン名 → この条件で実際に使われる参照。
// 色は役割層トークン、非色は尺度キーまたは CSS cursor の値。
const useRef = (name, key) => componentRef(name, key);
const snap = (key, inner, uses) => `      <div class="snap" style="background:${cval("screen-background-color", key)};color:${cval("on-screen-color", key)}"><div class="snap-cap">${key}</div>${inner}<div class="uses" style="color:${cval("on-screen-muted-color", key)}">${uses.map((n) => `<div><code>${n}</code><span>${useRef(n, key)}</span></div>`).join("")}</div></div>`;
// theme ごとに対になるため 2 カラム固定（light 系の行 → dark 系の行）。スクロールも任意折返しもしない
const snapGrid = (tiles) => `    <div class="snap-grid">\n${tiles.join("\n")}\n    </div>\n`;

const SNAPSHOTS = {
  screen: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="display:grid;gap:${spacing.xs};width:100%"><span>text</span><span style="color:${cval("on-screen-muted-color", key)}">text-muted</span><span style="color:${cval("screen-accent-color", key)}">accent</span><div style="background:${cval("screen-surface-color", key)};border:${sval("screen-border-width")} solid ${cval("screen-border-color", key)};border-radius:${rounded.sm};padding:${spacing.xs} ${spacing.sm}">surface / border</div></div>`, ["on-screen-color","on-screen-muted-color","screen-accent-color","screen-background-color","screen-surface-color","screen-border-color","screen-border-width"]))),
  section: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="width:100%"><section style="display:grid;gap:${sval("section-group-gap-spacing")};outline-style:dashed;outline-color:${cval("screen-border-color", key)}"><div><strong>セクションの見出し</strong><div>導入文</div></div><div>別のまとまり</div></section><section style="outline-style:dashed;outline-color:${cval("screen-border-color", key)};margin-block-start:${sval("section-gap-spacing")}"><strong>次のセクションの見出し</strong></section></div>`,
    ["screen-border-color", "section-gap-spacing", "section-group-gap-spacing"]))),
  link: () => ["light", "dark"].map((th) => snapGrid(["enabled", "hover", "active", "focus"].map((st) => {
    const key = st === "enabled" ? "enabled-" + th : st + "-" + th;
    const style = `color:${cval("link-text-color", key)};text-decoration:underline${st === "focus" ? ";outline:auto;outline-offset:2px" : ""}`;
    return snap(key, `本文の中の<a href="#link" style="${style}">リンク</a>はこう見える。`, ["link-text-color"]);
  }))).join(""),
  code: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `本文の中の<code style="font:${sval("code-text-typography")}">console.log(value)</code>を読む。`,
    ["code-text-typography"]))),
  button: () => variantsOf("button").map((v) => {
    const targetSizeName = `button-${v}-target-size`;
    const base = [`button-${v}-surface-color`, `on-button-${v}-color`, `button-${v}-text-typography`, `button-${v}-rounded`, `button-${v}-padding-block-spacing`, `button-${v}-padding-inline-spacing`, `button-${v}-cursor`];
    if (components[targetSizeName] !== undefined) base.push(targetSizeName);
    return ["light", "dark"].map((th) => snapGrid(["enabled", "hover", "active", "focus", "disabled"].map((st) => {
      const key = st === "enabled" ? "enabled-" + th : st + "-" + th;
      const focus = st === "focus";
      const cursor = resolveScaleToken("button-" + v + "-cursor", componentRef("button-" + v + "-cursor", key));
      const targetSize = components[targetSizeName] !== undefined ? sval(targetSizeName) : "";
      const sizeStyle = targetSize ? `;min-block-size:${targetSize};min-inline-size:${targetSize}` : "";
      const style = `background:${cval(`button-${v}-surface-color`, key)};color:${cval(`on-button-${v}-color`, key)};font:${sval(`button-${v}-text-typography`)};border:0;border-radius:${sval(`button-${v}-rounded`)};padding:${sval(`button-${v}-padding-block-spacing`)} ${sval(`button-${v}-padding-inline-spacing`)}${sizeStyle};cursor:${cursor}${focus ? ";outline:auto;outline-offset:2px" : ""}`;
      return snap(key, `<button style="${style}">${v}</button>`, base);
    }))).join("");
  }).join(""),
  note: () => variantsOf("note").map((v) => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="background:${cval(`note-${v}-surface-color`, key)};border:${sval(`note-${v}-border-width`)} solid ${cval(`note-${v}-border-color`, key)};color:${cval(`on-note-${v}-color`, key)};font:${sval(`note-${v}-text-typography`)};border-radius:${sval(`note-${v}-rounded`)};padding:${sval(`note-${v}-padding-block-spacing`)} ${sval(`note-${v}-padding-inline-spacing`)};width:100%"><b>${v}</b> — ${NOTE_SAMPLE[v] || ""}</div>`, [`note-${v}-surface-color`,`note-${v}-border-color`,`note-${v}-border-width`,`on-note-${v}-color`,`note-${v}-text-typography`,`note-${v}-rounded`,`note-${v}-padding-block-spacing`,`note-${v}-padding-inline-spacing`])))).join(""),
  list: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="display:grid;gap:${sval("list-vertical-gap-spacing")};width:100%"><div style="display:grid;gap:${sval("list-vertical-gap-spacing")}"><div style="outline-style:dashed;outline-color:${cval("screen-border-color", key)}">縦の項目 A</div><div style="outline-style:dashed;outline-color:${cval("screen-border-color", key)}">縦の項目 B</div></div><div style="display:flex;flex-wrap:wrap;gap:${sval("list-horizontal-gap-spacing")}"><div style="outline-style:dashed;outline-color:${cval("screen-border-color", key)}">横の項目 A</div><div style="outline-style:dashed;outline-color:${cval("screen-border-color", key)}">横の項目 B</div></div></div>`,
    ["screen-border-color", "list-vertical-gap-spacing", "list-horizontal-gap-spacing"]))),
  paragraph: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="width:100%">${PARAGRAPH_SAMPLE.map((t) => `<p style="font:${sval("paragraph-text-typography")};text-indent:${sval("paragraph-indent-spacing")};margin:0">${t}</p>`).join("")}</div>`,
    ["paragraph-text-typography", "paragraph-indent-spacing"]))),
  // 行取りの領域を破線で示し、見出し1行をその中央に置く（margin-block = (領域 − 1lh) / 2）
  heading: () => snapGrid(["light", "dark"].map((key) => snap(key,
    `<div style="width:100%">${headingVariants.map((v) => `<div style="outline:1px dashed ${cval("screen-border-color", key)}"><div style="font:${sval(`heading-${v}-text-typography`)};margin-block:calc((${sval(`heading-${v}-block-size-spacing`)} - 1lh) / 2)">heading-${v}</div></div>`).join("")}</div>`,
    headingVariants.flatMap((v) => [`heading-${v}-text-typography`, `heading-${v}-block-size-spacing`])))),
  card: () => snapGrid(["enabled-light", "hover-light", "active-light", "enabled-dark", "hover-dark", "active-dark"].map((key) => snap(key,
    `<div style="background:${cval("card-surface-color", key)};color:${cval("on-card-color", key)};border:${sval("card-border-width")} solid ${cval("card-border-color", key)};border-radius:${sval("card-rounded")};padding:${sval("card-padding-spacing")}">card — 対象の要約と詳細への入り口</div>`, ["on-card-color","card-surface-color","card-border-color","card-border-width","card-rounded","card-padding-spacing"]))),
  badge: () => variantsOf("badge").map((v) => snapGrid(["light", "dark"].map((key) => snap(key,
    `<span style="background:${cval(`badge-${v}-surface-color`, key)};color:${cval(`on-badge-${v}-color`, key)};font:${sval(`badge-${v}-text-typography`)};border-radius:${sval(`badge-${v}-rounded`)};padding:${sval(`badge-${v}-padding-block-spacing`)} ${sval(`badge-${v}-padding-inline-spacing`)}">${v}</span>`, [`badge-${v}-surface-color`,`on-badge-${v}-color`,`badge-${v}-text-typography`,`badge-${v}-rounded`,`badge-${v}-padding-block-spacing`,`badge-${v}-padding-inline-spacing`])))).join(""),
  input: () => ["light", "dark"].map((th) => snapGrid(["enabled", "hover", "focus", "disabled", "invalid"].map((st) => {
    const key = st === "enabled" ? "enabled-" + th : st + "-" + th;
    const focus = st === "focus";
    const base = ["input-surface-color", "input-border-color", "input-border-width", "on-input-color", "input-placeholder-color", "input-text-typography", "input-rounded", "input-padding-block-spacing", "input-padding-inline-spacing"];
    if (components["input-target-size"] !== undefined) base.push("input-target-size");
    const targetSize = components["input-target-size"] !== undefined ? sval("input-target-size") : "";
    const sizeStyle = targetSize ? `;min-block-size:${targetSize};min-inline-size:${targetSize}` : "";
    const style = `background:${cval("input-surface-color", key)};color:${cval("on-input-color", key)};border:${sval("input-border-width")} solid ${cval("input-border-color", key)};font:${sval("input-text-typography")};border-radius:${sval("input-rounded")};padding:${sval("input-padding-block-spacing")} ${sval("input-padding-inline-spacing")}${sizeStyle};width:100%;box-sizing:border-box${focus ? ";outline:auto;outline-offset:2px" : ""}`;
    return snap(key,
      `<input readonly value="入力済みの文字" style="${style}"><input readonly placeholder="placeholder" class="ph-${key.endsWith("dark") ? "dark" : "light"}" style="${style}">`,
      base);
  }))).join(""),
};

// ── カタログ自身の chrome は screen component トークンを参照する ─────────
const chromeVars = `    --color-background: var(--screen-background-color);
    --color-surface: var(--screen-surface-color);
    --color-border: var(--screen-border-color);
    --color-text: var(--on-screen-color);
    --color-text-muted: var(--on-screen-muted-color);
    --color-primary: var(--screen-accent-color);`;
const scaleVars = [
  ...Object.entries(spacing).map(([k, v]) => `    --spacing-${k}: ${v};`),
  ...Object.entries(rounded).map(([k, v]) => `    --rounded-${k}: ${v};`),
  ...Object.entries(typography).map(([k, v]) => `    --typography-${k}: ${fontShorthand(v)};`),
  ...Object.entries(borderWidths).map(([k, v]) => `    --border-width-${k}: ${v};`),
  ...Object.entries(targetSizes).map(([k, v]) => `    --target-size-${k}: ${v};`),
].join("\n");

// ── typography サンプル文（役割ごと。値ではなく体裁確認用の文言）─────────
const TYPE_SAMPLE = {
  "display-strong": "見出しレベル1 · Aa 亜", "heading-strong": "見出しレベル2 · Aa 亜", "heading-regular": "見出しレベル3 · Aa 亜",
  "body-regular": "本文。行長が伸びるほど行間を広げる。読みやすさは行長と行間で作る。",
  "body-weak": "補助本文。注釈やメタ情報など、主たる本文の一段下の情報に。",
  "caption-weak": "キャプション。図表の説明やタイムスタンプなど最小の補助テキスト。",
  label: "ラベル。ボタン・フォームラベル等の1行 UI テキスト。",
  code: "コード。const total = items.length; // 等幅で桁と記号を揃える",
};

const remToPx = (v) => { const m = String(v).match(/^([\d.]+)rem$/); return m ? `${Number(m[1]) * 16}px` : v; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const version = (fm[1].match(/^version:\s*(.+)$/m) || [])[1] || "";
const dsName = (fm[1].match(/^name:\s*(.+)$/m) || [])[1] || "Design System";

// スケール strip を描く（primitive と roles で共用）
const strip = (s) => `      <div class="steps">
${s.steps.map((st) => `        <div class="step"><div class="chip" style="background:${st.value}" title="${st.key}  ${st.value}"></div><div class="lbl">${st.step}</div></div>`).join("\n")}
      </div>`;

// ── HTML 生成 ─────────────────────────────────────────────────────────
const html = `<title>Design Token Catalog — ${esc(dsName)}</title>
<style>
  :root {
${componentVars("light")}
${stateOnlyVars}
${staticVars}
${chromeVars}
    --space-xs: ${spacing.xs}; --space-sm: ${spacing.sm}; --space-md: ${spacing.md};
    --space-lg: ${spacing.lg}; --space-xl: ${spacing.xl}; --space-2xl: ${spacing["2xl"]}; --space-3xl: ${spacing["3xl"]};
    --radius-sm: ${rounded.sm}; --radius-md: ${rounded.md}; --radius-lg: ${rounded.lg}; --radius-full: ${rounded.full};
    --font-sans: system-ui, sans-serif;
    --font-mono: ui-monospace, "SF Mono", Menlo, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root {
${componentVars("dark")}
    }
  }
  :root[data-theme="light"] {
${componentVars("light")}
  }
  :root[data-theme="dark"] {
${componentVars("dark")}
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--color-background); color: var(--color-text); font-family: var(--font-sans); line-height: 1.6; -webkit-font-smoothing: antialiased; }
  .wrap { max-width: 1080px; margin: 0 auto; padding: var(--space-2xl) var(--space-lg) var(--space-3xl); }
  header.masthead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-md); padding-bottom: var(--space-lg); border-bottom: 1px solid var(--color-border); margin-bottom: var(--space-2xl); }
  .masthead h1 { font-size: ${typography["display-strong"].fontSize}; font-weight: ${typography["display-strong"].fontWeight}; line-height: ${typography["display-strong"].lineHeight}; ${typography["display-strong"].letterSpacing ? `letter-spacing: ${typography["display-strong"].letterSpacing}; ` : ""}margin: 0; text-wrap: balance; }
  .masthead .sub { color: var(--color-text-muted); font-size: 0.875rem; margin-top: var(--space-xs); }
  .eyebrow { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-primary); margin: 0 0 var(--space-xs); }
  section, .scale[id], .sub-name[id] { scroll-margin-top: var(--space-lg); }
  section { margin-bottom: var(--space-3xl); }
  h2.section-title { font-size: ${typography["heading-strong"].fontSize}; font-weight: ${typography["heading-strong"].fontWeight}; line-height: ${typography["heading-strong"].lineHeight}; ${typography["heading-strong"].letterSpacing ? `letter-spacing: ${typography["heading-strong"].letterSpacing}; ` : ""}margin: 0 0 var(--space-xs); }
  .section-note { color: var(--color-text-muted); font-size: 0.875rem; max-width: 62ch; margin: 0 0 var(--space-lg); }
  code, .mono { font-family: var(--font-mono); font-size: 0.8125rem; }
  nav.toc { display: grid; gap: var(--space-sm); margin-bottom: var(--space-2xl); }
  .toc-group { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-sm); }
  .toc-label { font-family: var(--font-mono); font-size: 0.6875rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-muted); min-width: 10ch; }
  a.toc-label { text-decoration: none; }
  a.toc-label:hover { color: var(--color-primary); }
  nav.toc a:not(.toc-label) { font-family: var(--font-mono); font-size: 0.75rem; text-decoration: none; color: var(--color-text-muted); border: 1px solid var(--color-border); border-radius: var(--radius-full); padding: var(--space-xs) var(--space-md); transition: color .12s, border-color .12s; }
  nav.toc a:not(.toc-label):hover { color: var(--color-primary); border-color: var(--color-primary); }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: var(--radius-sm); }
  .scale { margin-bottom: var(--space-lg); }
  .scale-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: var(--space-sm); }
  .scale-head .name { font-weight: 700; font-size: 0.9375rem; margin: 0; }
  .scale-head .hue { font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-muted); }
  .steps { display: grid; grid-template-columns: repeat(11, 1fr); gap: 3px; }
  .step { display: flex; flex-direction: column; }
  .step .chip { aspect-ratio: 1 / 1.15; border-radius: var(--radius-sm); border: 1px solid rgb(0 0 0 / 0.06); }
  .step .lbl { font-family: var(--font-mono); font-size: 0.625rem; color: var(--color-text-muted); text-align: center; margin-top: 4px; }
  .type-row { display: grid; gap: var(--space-xs); padding: var(--space-md) 0; border-top: 1px solid var(--color-border); }
  .type-row .meta { font-family: var(--font-mono); font-size: 0.6875rem; color: var(--color-text-muted); }
  .type-row .specimen { margin: 0; }
  .space-row { display: grid; grid-template-columns: 4rem 7rem 1fr; align-items: center; gap: var(--space-md); padding: var(--space-xs) 0; }
  .space-row .k { font-family: var(--font-mono); font-weight: 700; font-size: 0.8125rem; }
  .space-row .v { font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
  .space-bar { height: 16px; background: var(--color-primary); border-radius: var(--radius-sm); }
  .radius-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--space-lg); }
  .radius-card { display: flex; flex-direction: column; align-items: center; gap: var(--space-sm); }
  .radius-demo { width: 96px; height: 96px; background: var(--color-primary); border: 1px solid var(--color-border); }
  .radius-card .cap { font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-muted); text-align: center; }
  .radius-card .cap b { color: var(--color-text); }
  .snap-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-sm); margin-bottom: var(--space-md); }
  .snap { border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: var(--space-md); display: grid; gap: var(--space-sm); justify-items: start; align-content: start; }
  .snap-cap { font-family: var(--font-mono); font-size: 0.625rem; opacity: 0.7; }
  .ph-light::placeholder { color: ${cval("input-placeholder-color", "light")}; opacity: 1; }
  .ph-dark::placeholder { color: ${cval("input-placeholder-color", "dark")}; opacity: 1; }
  .sub-name { font-size: ${typography["heading-regular"].fontSize}; font-weight: ${typography["heading-regular"].fontWeight}; line-height: ${typography["heading-regular"].lineHeight}; margin: var(--space-xl) 0 var(--space-xs); }
  .uses { font-family: var(--font-mono); font-size: 0.625rem; width: 100%; margin-top: var(--space-xs); }
  .uses div { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 var(--space-md); align-items: baseline; padding: 2px 0; border-top: 1px solid rgb(128 128 128 / 0.2); }
  .uses code { word-break: break-word; }
  .uses span { white-space: nowrap; }
  .theme-toggle { font-family: var(--font-mono); font-size: 0.75rem; background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius-full); padding: var(--space-xs) var(--space-md); }
  .theme-toggle:hover { border-color: var(--color-primary); color: var(--color-primary); }
  @media (max-width: 720px) { .masthead h1 { font-size: ${typography["heading-strong"].fontSize}; } }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>

<div class="wrap">
  <header class="masthead">
    <div>
      <p class="eyebrow">Token Catalog · version ${esc(version)}</p>
      <h1>${esc(dsName)}</h1>
      <p class="sub">DESIGN.md から自動生成。層は primitive → 役割 → component（意味の完成点）。共有結合（semantic）層は共有される行が現れるまで作らない。このページの chrome は screen component トークンの消費。</p>
    </div>
    <button class="theme-toggle" id="themeToggle" aria-label="テーマ切替">◐ theme</button>
  </header>

  <nav class="toc" aria-label="目次">
    <div class="toc-group"><a class="toc-label" href="#scale">scale</a><a href="#colors">colors</a><a href="#typography">typography</a><a href="#spacing">spacing</a><a href="#radius">radius</a></div>
    <div class="toc-group"><a class="toc-label" href="#roles">roles</a>${Object.keys(rolesMap).map((r) => `<a href="#role-${r}">${r}</a>`).join("")}</div>
    <div class="toc-group"><a class="toc-label" href="#components">components</a>${Object.keys(compGroups).map((g) => `<a href="#comp-${g}">${g}</a>`).join("")}</div>
  </nav>

  <section id="scale">
    <h2 class="section-title">Scale（値の尺度）</h2>
    <p class="section-note">尺度は値の候補集合を提供し、後続の判断が参照する範囲を狭める。それ自体は UI 上の意味を持たない。値が一意になるのは component×部位×役割が揃った点。</p>

    <h3 class="sub-name" id="colors">colors</h3>
    <p class="section-note">トーナルスケール。OKLCH で色相ごとに H を固定し、明度 L を全色相共通の段で刻む。<b>このシステムが持つ唯一の「色」。</b></p>
${Object.entries(scales).map(([name, s]) => `    <div class="scale">
      <div class="scale-head"><span class="name">${name}</span><span class="hue">H ${hueOf(s.steps[0].value)}°${scaleRole[name] ? ` · role: ${scaleRole[name]}` : ""}</span></div>
${strip(s)}
    </div>`).join("\n")}
    <h3 class="sub-name" id="typography">typography</h3>
    <p class="section-note">文字サイズは調和数列 1rem × 8/n の項。フォントは <code>system-ui</code> 既定で OS ネイティブに委ねる。</p>
${Object.entries(typography).map(([name, t]) => {
  const mono = /mono/.test(t.fontFamily);
  const ls = t.letterSpacing && t.letterSpacing !== "normal" ? ` · ls ${t.letterSpacing}` : "";
  const style = `font-size:${t.fontSize};font-weight:${t.fontWeight};line-height:${t.lineHeight};${t.letterSpacing ? `letter-spacing:${t.letterSpacing};` : ""}font-family:${mono ? "var(--font-mono)" : "var(--font-sans)"}`;
  return `    <div class="type-row"><div class="meta">${name} · ${t.fontSize} · ${t.fontWeight} · lh ${t.lineHeight}${ls} · ${t.fontFamily}</div><p class="specimen" style="${style}">${esc(TYPE_SAMPLE[name] || name)}</p></div>`;
}).join("\n")}
    <h3 class="sub-name" id="spacing">spacing</h3>
    <p class="section-note">和文組版の単位で文字から算出した余白。2xs〜md は自身の文字に対するアキ、lg〜3xl は本文の行送りの行数。</p>
${Object.entries(spacing).map(([k, v]) => `    <div class="space-row"><span class="k">${k}</span><span class="v">${v} / ${remToPx(v)}</span><div class="space-bar" style="width:${v}"></div></div>`).join("\n")}
    <h3 class="sub-name" id="radius">radius</h3>
    <p class="section-note">角丸4段。sm=小要素、md=カード・ボタン、lg=大きな面、full=円/ピル。</p>
    <div class="radius-grid">
${Object.entries(rounded).map(([k, v]) => `      <div class="radius-card"><div class="radius-demo" style="border-radius:${v}"></div><div class="cap"><b>${k}</b> · ${v}</div></div>`).join("\n")}
    </div>
  </section>
  <section id="roles">
    <h2 class="section-title">Roles（役割層）</h2>
    <p class="section-note">意味の発生源。役割→色相族の対応だけを決め、トークン <code>&lt;役割&gt;-color-&lt;段&gt;</code> は roles から機械的に導出される。component はこの名前だけを参照し、色相族を知らない（族の付け替えは roles の1行）。役割が定義されているのは現在色だけ。</p>
${roleScales.map(({ role, family, steps }) => `    <div class="scale" id="role-${role}">
      <div class="scale-head"><h3 class="name">${role}</h3><span class="hue">→ ${family}</span></div>
${strip({ steps })}
    </div>`).join("\n")}
  </section>

  <section id="components">
    <h2 class="section-title">Components（意味の完成点）</h2>
    <p class="section-note">component×部位（×variant）で値が一意に決まる行を明示定義する。色は役割層トークンを参照する。非色（typography / rounded / spacing / border-width / target-size）は尺度のキーを直接参照する。cursor は CSS cursor のキーワードを使う。theme / state は条件キーで表し、以下は全条件の静的スナップショット。</p>
${Object.keys(compGroups).map((g) => `    <h3 class="sub-name" id="comp-${g}">${g}</h3>
${SNAPSHOTS[g] ? SNAPSHOTS[g]() : ""}`).join("\n")}
  </section>

</div>

<script>
  const root = document.documentElement;
  document.getElementById("themeToggle").addEventListener("click", () => {
    const cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
  });
</script>
`;

// ── 作例用トークン CSS（catalog と同じ resolve 関数から生成）──────────
const tokensCss = `/* Generated from DESIGN.md. Do not edit by hand; regenerate with npm run build:catalog. */
:root {
${componentVars("light")}
${stateOnlyVars}
${staticVars}
${scaleVars}
    --font-sans: system-ui, sans-serif;
    --font-mono: ui-monospace, "SF Mono", Menlo, monospace;
}
@media (prefers-color-scheme: dark) {
  :root {
${componentVars("dark")}
  }
}
:root[data-theme="light"] {
${componentVars("light")}
}
:root[data-theme="dark"] {
${componentVars("dark")}
}
`;

writeFileSync(OUT, html);
mkdirSync(dirname(TOKENS_OUT), { recursive: true });
writeFileSync(TOKENS_OUT, tokensCss);
const primitiveCount = Object.values(scales).reduce((a, s) => a + s.steps.length, 0);
console.log(`✓ ${OUT}`);
console.log(`  primitive: ${primitiveCount} · roles: ${Object.keys(rolesMap).length} · components: ${Object.keys(components).length} · type: ${Object.keys(typography).length} · spacing: ${Object.keys(spacing).length} · radius: ${Object.keys(rounded).length} · border-width: ${Object.keys(borderWidths).length} · target-size: ${Object.keys(targetSizes).length}`);
console.log(`✓ ${TOKENS_OUT}`);
