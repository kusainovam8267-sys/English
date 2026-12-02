// Collects every emoji used in src/ and writes it as an SVG from Google's Noto
// Emoji set (Apache-2.0) into public/emoji/<codepoints>.svg, so the app shows
// the same cartoon pictures on every device and works offline.
// Runs automatically before `next build`; run manually with `npm run emoji`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("@iconify-json/noto/package.json"));
const icons = JSON.parse(readFileSync(join(pkgDir, "icons.json"), "utf8"));
const chars = JSON.parse(readFileSync(join(pkgDir, "chars.json"), "utf8"));

// Keep in sync with src/lib/emoji.ts
const EMOJI_RE = /(?:[0-9#*]️?⃣)|(?:\p{Regional_Indicator}{2})|(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)/gu;
const key = (e) => [...e].filter((c) => c !== "️").map((c) => c.codePointAt(0).toString(16)).join("-");

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(f)) out.push(p);
  }
  return out;
}

const found = new Set();
for (const file of walk(join(root, "src"))) for (const m of readFileSync(file, "utf8").matchAll(EMOJI_RE)) found.add(m[0]);

function iconName(e) {
  const k = key(e);
  const candidates = [k, k.split("-").map((p) => p.padStart(4, "0")).join("-"), [...e].map((c) => c.codePointAt(0).toString(16)).join("-")];
  for (const c of candidates) if (chars[c]) return chars[c];
  return null;
}

function svgFor(name) {
  let icon = icons.icons[name];
  const alias = icons.aliases?.[name];
  if (!icon && alias) icon = { ...icons.icons[alias.parent], ...alias };
  if (!icon) return null;
  const w = icon.width ?? icons.width ?? 128;
  const h = icon.height ?? icons.height ?? 128;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.left ?? 0} ${icon.top ?? 0} ${w} ${h}">${icon.body}</svg>`;
}

const outDir = join(root, "public", "emoji");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const missing = [];
for (const e of found) {
  const name = iconName(e);
  const svg = name && svgFor(name);
  if (!svg) { missing.push(e); continue; }
  writeFileSync(join(outDir, `${key(e)}.svg`), svg);
}
writeFileSync(
  join(outDir, "LICENSE.txt"),
  "Emoji artwork: Noto Emoji by Google, licensed under the Apache License 2.0\nhttps://github.com/googlefonts/noto-emoji\nExtracted via @iconify-json/noto.\n",
);
console.log(`emoji: wrote ${found.size - missing.length} SVGs to public/emoji` + (missing.length ? `; missing: ${missing.join(" ")}` : ""));
