# Plain Politics design system

A calm tool for reading political text. One look, two themes: **light** (white, deep navy, one indigo accent) and
**dark** (near-black blue-grey, off-white, one mint accent). The page follows the device's setting; the sun/moon
button in the header switches it and remembers the choice. (18 Dec 2026. The iPhone app still has the first,
newspaper look.)

Everything lives in `src/style.css`, used by all five pages, the print layouts and the Chrome side panel.
`vite.config.ts` writes one header and footer into every page, plus `src/head.js` (theme and phone menu).

## Principles
1. **One next step.** One filled button per view (the accent). Everything else is outlined or plain.
2. **Paste, explain, read.** One column in that order on every screen; wide screens add columns inside a section.
3. **One accent.** Buttons, links, the active menu item, icons and the key words of a headline. No party colours.
4. **Warm brown means stop.** Only for errors and personal details found by the privacy guard.
5. **Say where the AI ran.** Always, on the label above the explainer.
6. **Phone first.** Explain is on the first screen; every control is at least 44 px tall; no sideways scrolling from 320 px.

## Tokens (each colour is `light-dark(light, dark)`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#ffffff` | `#0a1017` | Page |
| `--surface` | `#fdfdff` | `#121a23` | Cards, fields |
| `--sunken` | `#f4f5fb` | `#1a242f` | Quiet fill inside a card |
| `--ink` / `--ink-2` / `--muted` | `#0f1437` / `#3b4163` / `#5c6383` | `#f2f5f7` / `#c3ccd4` / `#94a1ad` | Text, three levels |
| `--line` / `--line-2` | `#e0e2ef` / `#8a90ae` | `#27323d` / `#5f6d7c` | Card edges / edges of controls |
| `--accent` / `--on-accent` | `#3f35e5` / `#ffffff` | `#5eecc8` / `#04231b` | The accent, and text on it |
| `--accent-soft` / `--accent-line` | `#ecebfc` / `#c9c6f7` | `#12302b` / `#2a6a5c` | Chosen option, badge, marked words |
| `--warn` / `--warn-soft` | `#a3400c` / `#fdf0e7` | `#ffb38a` / `#33200f` | Errors, personal details |

Every text pair meets WCAG AA (4.5:1); control edges meet 3:1. Printing always uses the light theme, with the accent in ink.

- **Space:** 4, 8, 12, 16, 24, 32, 48, 64 (`--s1` to `--s8`).
- **Corners:** 10 px controls, 14 px cards, 16 px the paste box, round chips and badges.
- **Shadow:** one, soft, on the paste box and the worksheet previews, in the light theme only.
- **Motion:** 160 ms colour and chevron changes; none when the device asks for less motion.

## Type
**Inter** (variable, bundled with the site, OFL; the Latin file is preloaded). Sizes: 13 caption, 14 small, 16 body,
17 reading text, 18 titles, 22 headings, 28 display, and the hero headline (34 to 64). Headlines are 800 and tight.
In the dark theme the section names are small capitals in the system's fixed-width font; Easy reading keeps them plain.

## Components
- **Header:** mark and name; Explain, Teacher pack, For teachers, Plans; library and theme buttons; a menu button on phones.
- **Badge:** "Neutral · takes no side".
- **Paste box:** the text, photo / video / link, and the Explain button inside it.
- **Segmented control** (`.seg`): pick one (kind of text, detail, exam board). The choice is tinted, never filled.
- **Section card:** icon, name and a chevron that folds it away. "In one sentence" is the lead card and never folds.
- **Claim tile, label of where it ran, chips, notices, errors:** see `src/style.css`, part 4 and 6.

## Icons
One outline set (24 px grid, 1.75 stroke, round ends), kept in `tools/build-css-icons.py`, which writes them into
`src/style.css` as masks, so every icon takes the colour of its text. No emoji as icons.

## Mark
A speech bubble holding two lines of text, in the accent colour.
