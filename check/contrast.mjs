#!/usr/bin/env node
// verre contrast checker: parses tokens/tokens.css, computes WCAG 2.x contrast
// ratios for every text/background and UI/background pair required by
// docs/DESIGN-RULES.md (section 3 + glass rules). No dependencies.
// Exit code: 0 all required pairs pass, 1 any required pair fails.

import { readFileSync } from 'node:fs';

const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
function ratio(fg, bg) {
  const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}
// composite a translucent colour over an opaque one before measuring
const over = (fg, bg) => fg.a >= 1 ? fg : {
  r: fg.a * fg.r + (1 - fg.a) * bg.r,
  g: fg.a * fg.g + (1 - fg.a) * bg.g,
  b: fg.a * fg.b + (1 - fg.a) * bg.b, a: 1,
};
const BLACK = { r: 0, g: 0, b: 0, a: 1 }, WHITE = { r: 255, g: 255, b: 255, a: 1 };

// --- self-check of the maths ---
if (Math.abs(ratio(WHITE, BLACK) - 21) > 0.01) throw new Error('self-check failed: white/black != 21');
if (Math.abs(ratio(over({ r: 255, g: 255, b: 255, a: 0.5 }, BLACK), BLACK) - 5.28) > 0.05)
  throw new Error('self-check failed: 50% white over black != 5.28');

// --- parse tokens.css ---
const css = readFileSync(new URL('../tokens/tokens.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(m => ({ sel: m[1].trim(), body: m[2] }))
  .filter(b => !b.sel.includes(':not(')); // skip @media prefers-color-scheme duplicate of dark

function decls(body) {
  const out = {};
  for (const d of body.split(';')) {
    const i = d.indexOf(':');
    if (i > 0) out[d.slice(0, i).trim()] = d.slice(i + 1).trim();
  }
  return out;
}

const globals = {}, theme = {};
let solidOver = null;
for (const b of blocks) {
  if (b.sel === ':root') Object.assign(globals, decls(b.body));
  else if (/data-theme="light"/.test(b.sel)) theme.light = { sel: b.sel, vars: decls(b.body) };
  else if (/data-theme="dark"/.test(b.sel)) theme.dark = { sel: b.sel, vars: decls(b.body) };
  else if (/data-theme="oled"/.test(b.sel)) theme.oled = { sel: b.sel, vars: decls(b.body) };
  else if (/data-glass="off"/.test(b.sel)) solidOver = decls(b.body);
}
for (const t of ['light', 'dark', 'oled']) {
  if (!theme[t]) { console.error(`error: theme block "${t}" not found in tokens/tokens.css`); process.exit(1); }
}

// resolve var() references inside a token value
function resolve(name, vars) {
  if (!(name in vars)) return null;
  let v = vars[name];
  for (let i = 0; i < 8 && /var\(--[\w-]+\)/.test(v); i++) {
    v = v.replace(/var\((--[\w-]+)\)/g, (m, n) => (n in vars ? vars[n] : ''));
  }
  return v;
}

function parseColor(v) {
  if (v == null) return null;
  let m = v.trim().match(/^#([0-9a-f]+)$/i);
  if (m) {
    const h = m[1];
    if (h.length === 3) return { r: parseInt(h[0], 16) * 17, g: parseInt(h[1], 16) * 17, b: parseInt(h[2], 16) * 17, a: 1 };
    if (h.length === 6 || h.length === 8) {
      const n = i => parseInt(h.slice(i, i + 2), 16);
      return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
    }
    return null;
  }
  m = v.trim().match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (p.length >= 3 && p.slice(0, 3).every(Number.isFinite)) {
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 && Number.isFinite(p[3]) ? p[3] : 1 };
    }
  }
  return null;
}

const hex = c => '#' + [c.r, c.g, c.b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');

// --- required pairs per theme ---
// [fgToken, bgToken, needed, opts] — opts.composite: bgToken the translucent bg sits over;
// opts.fgOver: token the translucent fg is painted on (composited over it before measuring)
const TEXT = 4.5, UI = 3.0;
function pairsFor(t) {
  const rows = [
    ['--vr-text', '--vr-bg', TEXT],
    ['--vr-text-muted', '--vr-bg', TEXT],
    ['--vr-primary', '--vr-bg', TEXT],
    ['--vr-on-primary', '--vr-primary', TEXT],
    ['--vr-danger', '--vr-bg', TEXT],
    ['--vr-success', '--vr-bg', TEXT],
    ['--vr-warning', '--vr-bg', TEXT],
    // --vr-border is only used as .vr-surface's border; CSS paints it over the element's
    // own fill (background-clip: border-box), so check the rendered line against both
    // --vr-surface (inside edge) and --vr-bg (outside edge)
    ['--vr-border', '--vr-surface', UI, { fgOver: '--vr-surface' }],
    ['--vr-border', '--vr-bg', UI, { fgOver: '--vr-surface' }],
    ['--vr-text', '--vr-surface', TEXT],
    ['--vr-text-muted', '--vr-surface', t === 'light' ? 9 : TEXT],
    ['--vr-primary', '--vr-surface', TEXT],
    ['--vr-danger', '--vr-surface', TEXT],
    ['--vr-success', '--vr-surface', TEXT],
    ['--vr-warning', '--vr-surface', TEXT],
    ['--vr-text', '--vr-glass-bg', TEXT, { composite: '--vr-bg' }],
    ['--vr-text', '--vr-glass-bg-strong', TEXT, { composite: '--vr-bg' }],
    ['--vr-glass-border', '--vr-glass-bg', UI, { composite: '--vr-bg', info: true }],
  ];
  // worst case: glass over an all-black or all-white picture (blur cannot help there)
  for (const glass of ['--vr-glass-bg', '--vr-glass-bg-strong'])
    for (const back of ['--x-black', '--x-white'])
      for (const [fg, needed] of [['--vr-text', TEXT], ['--vr-text-muted', TEXT], ['--vr-primary', TEXT], ['--vr-focus-ring', UI]])
        rows.push([fg, glass, needed, { composite: back }]);
  if (t === 'light') {
    // owner rule (README/DESIGN-RULES): light text 17:1 on bg, muted >= 9:1 — stricter than AA
    rows[0][2] = 17; rows[1][2] = 9;
  }
  return rows;
}

// --- run and print ---
let failures = 0, infos = 0;
const fmtRatio = r => r.toFixed(2).padStart(6) + ':1';
const printRow = (label, r, needed, verdict, detail) =>
  console.log(`  ${label.padEnd(52).slice(0, 70)}${fmtRatio(r)}  ${String(needed).padEnd(6)}${verdict}${detail ? `   [${detail}]` : ''}`);

for (const t of ['light', 'dark', 'oled']) {
  const vars = { ...globals, ...theme[t].vars, '--x-black': '#000000', '--x-white': '#FFFFFF' };
  const bgc = parseColor(resolve('--vr-bg', vars));
  console.log(`\ntheme: ${t}  (${theme[t].sel})`);
  console.log(`  note: translucent glass colours composited over --vr-bg (${bgc ? hex(bgc) : '?'}) before measuring (best-case backdrop; worst-case backdrop not simulated)`);
  console.log(`  ${'pair'.padEnd(52)}${'ratio'.padStart(8)}  ${'needed'.padEnd(6)} result`);
  for (const [fg, bg, needed, opt = {}] of pairsFor(t)) {
    let fgc = parseColor(resolve(fg, vars));
    let bgc2 = parseColor(resolve(bg, vars));
    // translucent background token (glass fill) composites over the theme's base background first
    if (opt.composite) {
      const base = parseColor(resolve(opt.composite, vars));
      if (bgc2 && base) bgc2 = over(bgc2, base); else bgc2 = null; // missing base = unmeasurable, not opaque
    }
    // a foreground painted on its own fill composites over that fill first
    if (opt.fgOver) {
      const fill = parseColor(resolve(opt.fgOver, vars));
      if (fgc && fill) fgc = over(fgc, fill); else fgc = null;
    }
    // any remaining translucent foreground composites over the background it sits on
    if (fgc && bgc2 && fgc.a < 1) fgc = over(fgc, bgc2);
    const label = `${fg} on ${bg}${opt.composite ? ` (over ${opt.composite})` : ''}${opt.fgOver ? ` (fg over ${opt.fgOver})` : ''}`;
    if (!fgc || !bgc2) {
      printRow(label, NaN, needed, 'SKIP (unparseable colour)');
      failures++;
      continue;
    }
    const r = ratio(fgc, bgc2);
    const ok = r >= needed - 1e-9;
    const verdict = opt.info ? 'info (border rule applies only when it is the sole edge cue)' : ok ? 'PASS' : 'FAIL';
    if (opt.info && !ok) infos++; else if (!ok && !opt.info) failures++;
    printRow(label, r, needed, verdict, `${hex(fgc)} on ${hex(bgc2)}`);
  }
}

// solid / glass-off block: glass vars resolve to the active theme's surface
if (solidOver) {
  console.log(`\ntheme: solid  ([data-glass="off"] — glass tokens resolve to the active theme's surface)`);
  console.log(`  ${'pair'.padEnd(52)}${'ratio'.padStart(8)}  ${'needed'.padEnd(6)} result`);
  for (const t of ['light', 'dark', 'oled']) {
    const vars = { ...globals, ...theme[t].vars, ...solidOver };
    for (const fg of ['--vr-text', '--vr-text-muted']) {
      const fgc = parseColor(resolve(fg, vars));
      const bgc2 = parseColor(resolve('--vr-glass-bg', vars));
      const label = `${t}: ${fg} on --vr-glass-bg`;
      const needed = t === 'light' && fg === '--vr-text-muted' ? 9 : TEXT; // owner light-muted rule
      if (!fgc || !bgc2) { printRow(label, NaN, needed, 'SKIP (unparseable)'); failures++; continue; }
      const r = ratio(fgc, bgc2);
      const ok = r >= needed - 1e-9;
      if (!ok) failures++;
      printRow(label, r, needed, ok ? 'PASS' : 'FAIL', `${hex(fgc)} on ${hex(bgc2)}`);
    }
  }
} else {
  console.log('\ntheme: solid  (no [data-glass="off"] block found — skipped)');
}

console.log(failures === 0
  ? `\nresult: all required pairs pass${infos ? ` (${infos} informational row(s) below 3:1, not required)` : ''}`
  : `\nresult: ${failures} required pair(s) FAIL`);
process.exit(failures === 0 ? 0 : 1);
