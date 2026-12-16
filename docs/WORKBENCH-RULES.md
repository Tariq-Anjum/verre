# Workbench rules: dense screens for tools and agents

Verre's glass suits calm screens with a few cards. A tool that shows many live things at once (agents, terminals,
lists of files) needs a flat, solid mode instead. These rules come from Mindbook 0.4, which uses Verre tokens for a
browser workbench and a phone app.

## Layout

- **Sidebar + tabs + main + drawer.** Sidebar on the left (search, actions, grouped lists), tabs across the top of
  the main area, an optional drawer on the right for details (changes, files). On narrow screens the sidebar slides
  over the content and the drawer becomes a bottom sheet.
- **Solid surfaces.** Use `--vr-surface` and `--vr-border` with no blur behind dense content: blur costs frame time
  on every scroll and lowers text contrast. Set `data-glass="off"` on the root when most of the screen is dense.
- **Overview first.** The first tab is a board of everything live, sorted so what needs the person comes first.

## Status dots

Four states, always with a word next to the dot (colour alone is not enough):

| State | Dark | Light | Word |
| --- | --- | --- | --- |
| working | #82aaff, slow pulse | #1f5fbf | working |
| needs you | #ffb454 | #b35c00 | needs you |
| finished | #7fd88f | #2e7d32 | finished |
| idle | #8b96a8 | #6b7385 | ready |

Respect `prefers-reduced-motion`: no pulse.

## Terminals

- **Always dark**, in every theme. Programs in terminals draw their own dark backgrounds with 256-colour codes; on a
  light background those blocks make text unreadable.
- Monospace stack: `ui-monospace, "JetBrains Mono", "Cascadia Mono", "DejaVu Sans Mono", monospace`.
- Map the 16 ANSI colours to tokens (`--c0` … `--c15`); set 256-colour and true-colour values through CSSOM
  (`el.style.color = …`), which a strict `style-src 'self'` policy allows, never through inline `style` attributes.
- Under each terminal: a row of quick-reply chips, the message box with a primary **Send**, and a key row
  (Esc, Tab, Shift+Tab, arrows, Enter, Ctrl-C, Ctrl-D, PgUp, PgDn). Chips are at least 38 px high, 44 px on touch.
- A command the person must run themselves gets a chip with the warning border colour and asks before sending.

## Phone

- Bottom navigation with 4 items, icon + label, the active one in `--vr-primary`.
- Lists: 60 dp rows, dot or icon, title, one muted meta line, a small badge on the right.
- Dialogs follow the app's own light or dark choice, not the system's.
