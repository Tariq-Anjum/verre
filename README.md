<div align="center">

<img src="docs/assets/banner.svg" alt="verre banner" width="720">

# 🪟 verre

**A small, free set of colours, shapes and spacing that makes apps look neat and easy to read.**

![Status](https://img.shields.io/badge/status-early%20v0.1-orange?style=for-the-badge)
![CSS](https://img.shields.io/badge/CSS-no%20build-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Themes](https://img.shields.io/badge/themes-light%20%7C%20dark%20%7C%20OLED-8AB4FF?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

</div>

## 🔎 What is this?

Verre is a single style file (CSS). It holds ready-made "design tokens". A token is just a named value, like a colour or a size, that you reuse everywhere so your app looks consistent.

It also has simple rules for good design, such as readable text and a soft frosted-glass look.

```mermaid
flowchart LR
  A["tokens.css"] --> B["Link it in your page"]
  B --> C["Pick a look: light, dark or oled"]
  C --> D["Use classes like vr-glass"]
  D --> E["A neat, readable app"]
```

## 👥 Who is it for?

- People building a small app or web page who want it to look tidy without extra tools.
- Helpers (people or AI agents) who need clear design rules to follow.

## ✨ What can it do?

| | Feature | What it means |
|---|---|---|
| 🌗 | Three looks | Light, dark and OLED (a pure black dark mode that suits phone screens). |
| 🧊 | Frosted glass | An effect for floating bars and panels. You can switch it off for a plain, solid look. |
| 🧩 | Ready components | Buttons, cards, text inputs, switches, badges/chips, list rows and top bar (`components/components.css`, preview in `demo/index.html`). |
| 👓 | Strong contrast | In light mode, text is easy to read. |
| 📦 | Nothing to install | Needs no build step, no package install and no internet link. |

### 🎨 The colours

These are the real token colours from `tokens/tokens.css`.

| Token | Light | Dark | OLED |
|---|---|---|---|
| Background (`--vr-bg`) | ![#F4F6FA](https://img.shields.io/badge/%20%20%20%20%20-F4F6FA-F4F6FA?style=flat-square) `#F4F6FA` | ![#0B1020](https://img.shields.io/badge/%20%20%20%20%20-0B1020-0B1020?style=flat-square) `#0B1020` | ![#000000](https://img.shields.io/badge/%20%20%20%20%20-000000-000000?style=flat-square) `#000000` |
| Surface (`--vr-surface`) | ![#FFFFFF](https://img.shields.io/badge/%20%20%20%20%20-FFFFFF-FFFFFF?style=flat-square) `#FFFFFF` | ![#161C30](https://img.shields.io/badge/%20%20%20%20%20-161C30-161C30?style=flat-square) `#161C30` | ![#0A0C14](https://img.shields.io/badge/%20%20%20%20%20-0A0C14-0A0C14?style=flat-square) `#0A0C14` |
| Text (`--vr-text`) | ![#0B1220](https://img.shields.io/badge/%20%20%20%20%20-0B1220-0B1220?style=flat-square) `#0B1220` | ![#F1F5F9](https://img.shields.io/badge/%20%20%20%20%20-F1F5F9-F1F5F9?style=flat-square) `#F1F5F9` | ![#FFFFFF](https://img.shields.io/badge/%20%20%20%20%20-FFFFFF-FFFFFF?style=flat-square) `#FFFFFF` |
| Muted text (`--vr-text-muted`) | ![#334155](https://img.shields.io/badge/%20%20%20%20%20-334155-334155?style=flat-square) `#334155` | ![#CBD5E1](https://img.shields.io/badge/%20%20%20%20%20-CBD5E1-CBD5E1?style=flat-square) `#CBD5E1` | ![#A8B3C7](https://img.shields.io/badge/%20%20%20%20%20-A8B3C7-A8B3C7?style=flat-square) `#A8B3C7` |
| Primary (`--vr-primary`) | ![#1D4ED8](https://img.shields.io/badge/%20%20%20%20%20-1D4ED8-1D4ED8?style=flat-square) `#1D4ED8` | ![#8AB4FF](https://img.shields.io/badge/%20%20%20%20%20-8AB4FF-8AB4FF?style=flat-square) `#8AB4FF` | ![#8AB4FF](https://img.shields.io/badge/%20%20%20%20%20-8AB4FF-8AB4FF?style=flat-square) `#8AB4FF` |
| Danger (`--vr-danger`) | ![#B91C1C](https://img.shields.io/badge/%20%20%20%20%20-B91C1C-B91C1C?style=flat-square) `#B91C1C` | ![#FF8A8A](https://img.shields.io/badge/%20%20%20%20%20-FF8A8A-FF8A8A?style=flat-square) `#FF8A8A` | ![#FF8A8A](https://img.shields.io/badge/%20%20%20%20%20-FF8A8A-FF8A8A?style=flat-square) `#FF8A8A` |
| Success (`--vr-success`) | ![#15803D](https://img.shields.io/badge/%20%20%20%20%20-15803D-15803D?style=flat-square) `#15803D` | ![#4ADE80](https://img.shields.io/badge/%20%20%20%20%20-4ADE80-4ADE80?style=flat-square) `#4ADE80` | ![#4ADE80](https://img.shields.io/badge/%20%20%20%20%20-4ADE80-4ADE80?style=flat-square) `#4ADE80` |
| Warning (`--vr-warning`) | ![#92400E](https://img.shields.io/badge/%20%20%20%20%20-92400E-92400E?style=flat-square) `#92400E` | ![#FBBF24](https://img.shields.io/badge/%20%20%20%20%20-FBBF24-FBBF24?style=flat-square) `#FBBF24` | ![#FBBF24](https://img.shields.io/badge/%20%20%20%20%20-FBBF24-FBBF24?style=flat-square) `#FBBF24` |

## 🚀 How to start

1. Copy the file `tokens/tokens.css` into your project.
2. Link it in your page:

```html
<link rel="stylesheet" href="tokens/tokens.css">
```

3. Pick a look on your page tag. Use `light`, `dark` or `oled`. Add `data-glass="off"` for a solid look with no glass:

```html
<html data-theme="light">
```

4. Use the ready classes:

```html
<nav class="vr-glass">...</nav>
<ul class="vr-surface">...</ul>
```

> [!TIP]
> Use glass only for bars that float over content. Keep lists and reading text solid.

## 🚧 Current status

> [!NOTE]
> Early version (v0.1): tokens (`tokens/tokens.css`), design rules (`docs/DESIGN-RULES.md`), ready-made components (`components/components.css`), a demo page (`demo/index.html`) and a contrast checker (`node check/contrast.mjs`) are available.

## 📚 Need more detail?

- Design rules: [docs/DESIGN-RULES.md](docs/DESIGN-RULES.md)
- Television rules (from LiQuiD): [docs/TV-RULES.md](docs/TV-RULES.md)
- Credits for ideas and values taken from other projects: [NOTICE.md](NOTICE.md)

## 💬 Questions, ideas or problems?

[Open an issue](https://github.com/Tariq-Anjum/verre/issues/new/choose): report something that looks wrong, or ask for a new colour, component or rule. Everyone is welcome to do that.

Verre is made and looked after by one person, so only the owner changes the files here. Pull requests are switched off; good ideas from issues are added by the owner, with credit. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

MIT: free to use, change and share in your own projects. See [LICENSE](LICENSE).

<details>
<summary><b>🛠️ For developers</b></summary>

- Plain CSS custom properties (`--vr-*`), no Tailwind, no npm package, no CDN.
- Works in a Tauri WebView and Android WebView. Copy `tokens.css` into the app at build time instead of linking across repositories. On Android, the app can set `data-glass="off"` when battery saver is on.
- Check contrast: `node check/contrast.mjs` — needs only Node; prints a ratio table per theme (light, dark, oled, solid) and exits 1 if any required pair fails.
- Rules in short:
  1. Light mode text is dark and bold: text on background is 17:1, body weight 500, muted text at least 9:1.
  2. Glass is for floating bars only. Never behind long text, never per list row, at most 3 layers.
  3. Every glass surface needs a solid fallback.
  4. No animation while idle: transitions only.
  5. Touch targets at least 48px, a visible focus ring, no meaning by colour alone.

</details>