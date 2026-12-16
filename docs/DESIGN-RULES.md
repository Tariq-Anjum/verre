# verre design rules (taste + accessibility)

Agents building UI for AI-Tools apps read this file, then tokens/tokens.css. Short on purpose. For televisions also read TV-RULES.md.

## 1. Taste rules (adapted from taste-skill, ui-ux-pro-max, opensourceui; wording is ours)

1. One system. Every colour, radius, space and type size comes from a --vr-* token. No raw hex in components.
2. One accent. A single --vr-primary; status colours (danger/success/warning) only for status.
3. Plain copy. Say what the thing is or does; no filler headings, no marketing adjectives in app chrome.
4. One job per screen. One primary action, placed in the thumb zone (bottom third on phones).
5. Equal edges. Same outer padding left/right/top/bottom of a screen (--vr-s4); concentric radii
   (inner radius = outer radius - padding).
6. Real content in previews. Test with real long SMS text, 10k rows, RTL and large font scale, not lorem ipsum.
7. Quiet motion. 120-200 ms transitions on state change only; nothing moves while idle.
8. Hierarchy by size and weight first, colour second, shadow last.
9. Slop list (reject on review): gradient text, glowing neon borders, emoji as icons, equal-weight card
   grids with no focal point, decorative blobs, blur on every card, centered everything.

## 2. Glass rules (Liquid Glass / glassmorphism, web-safe subset)

Apple Liquid Glass is a native compositor material (lensing, refraction); CSS cannot reproduce it.
Verre therefore ships "glass-like chrome": blur + saturate + tinted fill + hairline border + 1px top highlight.
On Apple platforms use the system's own glass material (SwiftUI glassEffect); on Android, Linux and the web use verre.

1. Glass only on chrome that floats over content: tab bar, dock, sheet, toast, toolbar. Content layers
   (message rows, article text, tables) are solid --vr-surface.
2. Max 3 blurred layers on screen; never backdrop-filter per list row (it makes scrolling stutter).
3. Glass fill is opaque enough that text, muted text and primary keep >= 4.5:1 even over an all-white or all-black
   picture: light 83-92%, dark 82-88%, OLED 82-94%. `node check/contrast.mjs` checks both worst cases.
4. Blur 8-14 px; above 16 px costs GPU for no visible gain on phones.
5. Always ship fallbacks: no backdrop-filter support, prefers-reduced-transparency, prefers-contrast: more,
   Android battery saver (app sets data-glass="off"). Fallback is solid, same layout, same text colours.
6. Glass border and highlight carry the shape; shadow is optional. Border contrast >= 3:1 where it is the only edge cue.

## 3. Contrast table (WCAG 2.2 AA: text 4.5:1, large text and UI parts 3:1; computed with the WCAG formula)

| Pair | Ratio |
|---|---|
| light: text #0B1220 on bg #F4F6FA / surface #FFFFFF | 17.3 / 18.7 |
| light: muted #334155 on bg / surface | 9.6 / 10.4 |
| light: primary #1D4ED8 on white; white on primary | 6.7 |
| light: danger #B91C1C / success #15803D / warning #92400E on white | 6.5 / 5.0 / 7.1 |
| dark: text #F1F5F9 on #0B1020; muted #CBD5E1 on #0B1020 | 17.3 / 12.8 |
| dark: primary #8AB4FF on #0B1020; danger / success / warning on #0B1020 | 9.1; 8.3 / 10.9 / 11.3 |
| oled: white on #000; muted #A8B3C7 on #000 | 21.0 / 9.9 |

Light mode rule (owner): prefer darker, bolder text. Body weight 500, headings 700, muted never lighter than
#475569 (7.6:1 on white), no grey-on-glass captions. Any new colour pair must be added with its ratio before use.

## 4. Review checklist (run, do not assume)

- [ ] Light, dark, oled and data-glass="off" screenshots at 360 px and 412 px width, font scale 1.3.
- [ ] Contrast of every text/background pair measured (`node check/contrast.mjs`), glass included, over the worst backdrop.
- [ ] Idle test: app open 10 s, frame counter does not climb (adb dumpsys gfxinfo).
- [ ] Targets >= 48 px; keyboard/Tab order and visible focus; reduced motion honoured.
- [ ] No external request (fonts, icons, CDN): minimal-permissions verifier.

For dense tool screens (agents, terminals, many live lists) see [WORKBENCH-RULES.md](WORKBENCH-RULES.md).
