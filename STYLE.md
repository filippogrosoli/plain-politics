# Plain Politics design system: "Full stop"

A calm tool for reading political text. White sheets on a cool grey page, black ink, one clear next step. The brand is
the full stop: a plain statement, ended. (17 Dec 2026; it replaced "Broadsheet", the newspaper look of the hackathon
entry. The iPhone app still has the old look.)

Everything lives in `src/style.css`, for all five pages. `vite.config.ts` writes one header and footer into every page.

## Principles
1. **One next step.** One filled button per view. Everything else is outlined or plain.
2. **Paste, explain, read.** One column in that order, on every screen. Wide screens add columns inside a section.
3. **Neutral colour.** Red, blue, orange, yellow, green and turquoise each read as a UK party, so ink carries the design.
4. **One accent, one meaning.** Rust means "pay attention": a claim to check, a loaded word, personal details, an error.
5. **Say where the AI ran.** Always, on the label above the explainer.
6. **Phone first.** Explain is on the first screen; every control is at least 44 px tall.

## Tokens
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#f3f4f6` | `#0f1115` | Page |
| `--surface` | `#ffffff` | `#181b21` | Sheets, header, fields |
| `--sunken` | `#f3f4f6` | `#22262e` | Quiet fill inside a sheet |
| `--ink` / `--ink-2` / `--muted` | `#14161a` / `#3d434d` / `#5b6270` | `#f1f2f4` / `#c9cdd5` / `#9aa1ae` | Text, three levels |
| `--line` / `--line-2` | `#dde0e6` / `#868d9b` | `#2c313a` / `#727a89` | Dividers / edges of controls |
| `--warn` / `--warn-soft` | `#a13f17` / `#fbeee7` | `#ee9a72` / `#38231a` | Pay attention |
| `--cloud` | `#3e4a5b` | `#a9b9cf` | "Ran in the cloud" only |
| `--stop` | `#c4562a` | `#e0784b` | The full stop in the name, nothing else |

Space: 4, 8, 12, 16, 24, 32, 48, 72 (`--s1` to `--s8`). Corners: 8 px on controls, 14 px on sheets, round on chips.
One shadow (`--lift`), on the composer and the printable sheets.

## Type (bundled with the site, OFL)
- **Libre Franklin**: the interface and headlines. Headlines 800-850, tight. Labels in sentence case, never all capitals.
- **Literata**: text people read (the explainer's points, the original text), 16-18 px.

## Components
- **Composer:** kind of text, the box, photo / video / link, privacy line, detail, Explain.
- **Segmented control** (`.seg`): pick one. The choice is raised and outlined, never filled, so it can't be mistaken for the button.
- **Sheet:** a white surface for each part: the explainer, numbers check, Spot the spin, practice, reading age and actions.
- **Claim tile:** the claim in bold, what to check, then "Check this claim".
- **Label** (`.stamp`): a spinner while it works; then which AI wrote it, where, and how long it took.
- **Chips:** samples and the kinds of loaded word.

## Icon
An ink rounded square; four lines of uneven length curve into one line ending in a rust full stop.
