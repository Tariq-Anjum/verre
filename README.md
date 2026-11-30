# verre

Small, free, open-source UI kit for AI-Tools apps (Snipt, Falak Console, future Tauri/Android apps).
Plain CSS custom properties plus a few copy-paste components. No build step, no npm package, no CDN.

- License: MIT (see LICENSE). Third-party ideas and the few values adapted from them: see NOTICE.md.
- Location: /mnt/MD/AI-tools/verre/ (own git repo, local-only until the owner approves a push).
- Why a new kit: daisyUI needs Tailwind and has no glass; opensourceui is React+Next.js+Tailwind v4
  (heavy); taste-skill and ui-ux-pro-max are agent rules, not tokens. We want tokens that work in
  a Tauri WebView on a phone, with a hard contrast rule for light mode.

## Layout

```
verre/
  README.md  LICENSE  NOTICE.md
  tokens/tokens.css          themes + glass tokens + .vr-* primitives (one file, <= 8 KB)
  docs/DESIGN-RULES.md       taste rules + contrast table + glass rules (agents read this first)
  components/                later: one .html snippet per component (tab bar, sheet, toast, list row)
  check/contrast.mjs         later: ~40-line Node script, computes WCAG ratios for every token pair
```

## Use

```html
<link rel="stylesheet" href="verre/tokens/tokens.css">
<html data-theme="light">            <!-- light | dark | oled ; add data-glass="off" for crisp solid -->
<nav class="vr-glass">...</nav>      <!-- glass only on chrome -->
<ul class="vr-surface">...</ul>      <!-- lists and reading text are solid -->
```

Tauri: copy tokens.css into the app's src/ at build time (do not link across repos at runtime).
Android WebView: same file; the app also sets data-glass="off" when battery saver is on.

## Rules in one breath

1. Light mode text is dark and bold: --vr-text on --vr-bg is 17:1, body weight 500, muted text >= 9:1.
2. Glass is for floating chrome only. Never behind long text, never per list row, at most 3 layers.
3. Every glass surface must have its solid fallback (reduced transparency, no backdrop-filter, battery saver).
4. 0 FPS when idle: transitions only, no infinite animations.
5. Touch targets >= 48px, visible focus ring, no information by colour alone.

## Roadmap (only when needed)

v0.1 tokens + rules (this). v0.2 five components + contrast script. v0.3 Snipt adopts it behind
data-theme (its current Crisp Solid / Liquid Glass / OLED modes map 1:1 to solid / light-dark / oled).
Anything bigger needs a measured reason (see AI-tools "no complexity for unmeasured savings").
