# Design direction

Written at M0, before any screen, as `docs/standards/08-ui-and-design.md` requires. Tokens below are implemented in `app/globals.css`; components use the tokens, never literal colours.

## Subject, audience, job

- **Subject:** rainfall cover for a growing season. The world it comes from is the field, the sky over it and the rain gauge at its edge: a cylinder with millimetre marks that a farmer reads every morning.
- **Audience:** smallholder farmers, often on a low-end Android phone, sometimes reading in a second language; and liquidity providers on a laptop.
- **Main screen's one job:** let a farmer see, at a glance, what their cover pays and how this season's rain compares with the points where it pays.

## The characteristic element

The **rain gauge**: a vertical measure filled to the season's rainfall so far, with the drought trigger and the flood trigger marked as lines on its scale. It appears on product cards (triggers only), on each policy (rain so far against triggers), and once on the home page explaining how cover works. Everything else stays quiet around it.

## Palette

Earth and sky, not the usual fintech blue or the cream-and-terracotta look. Every colour is a token with a dark-theme value.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--soil` | `#2b2118` | `#f1ebe3` | Text |
| `--soil-muted` | `#6a5c4f` | `#b3a698` | Secondary text |
| `--field` | `#f6f4ef` | `#17130f` | Page background |
| `--surface` | `#ffffff` | `#221c16` | Cards, inputs |
| `--line` | `#ddd5c9` | `#3a3128` | Borders, gauge scale |
| `--rain` | `#1f6f8b` | `#5cb8d6` | Primary actions, the gauge fill, links |
| `--crop` | `#3f7d3a` | `#7fc27a` | Positive states: covered, paid, confirmed |
| `--drought` | `#a05819` | `#e3a25e` | Drought trigger line, warnings |
| `--flood` | `#3d4fa8` | `#8f9df0` | Flood trigger line |
| `--danger` | `#a8322d` | `#f08a84` | Errors, failed transactions |

Every text colour meets WCAG AA (4.5:1) on both `--field` and `--surface` in both themes; the lowest pair is `--crop` on `--field` in light mode at 4.54:1. Ratios were calculated, not estimated, at M0.

## Type

| Role | Family | Why |
| --- | --- | --- |
| Display and headings | Bricolage Grotesque, 600-700 | Warm, slightly irregular grotesque that reads as human, not corporate |
| Body, numbers, forms | Atkinson Hyperlegible, 400 and 700 | Designed by the Braille Institute for low-vision readers: clear letterforms that hold up on cheap screens and for second-language readers |

Both are loaded through `next/font/google`, which downloads them at build time and serves them from the app (no runtime request to Google), with `display: swap`. Fallback stacks: `system-ui, sans-serif`.

Scale (rem): 0.875 caption, 1 body, 1.25 lead, 1.5 h3, 2 h2, 2.75 h1. Line height 1.55 for body, 1.15 for headings. Numbers use `font-variant-numeric: tabular-nums`.

## Space, shape, motion

- Spacing scale (rem): 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4.
- Radius: 6 px on inputs and buttons, 10 px on cards; no pill shapes, no nested cards.
- Shadows: none on cards (borders only); one soft shadow on menus and dialogs.
- Motion: the gauge fills once when a policy comes into view (400 ms, Anime.js, skipped under `prefers-reduced-motion`); transaction states change without animation. No effects library on transaction screens.

## References

- A standard 100 mm rain gauge's printed scale: thin marks every millimetre, heavier every 10.
- Agricultural extension leaflets: short sentences, one idea per panel, pictures of the thing itself.
- Mobile money apps used by the same farmers: big amounts, the fee always visible, one action per screen.

## Copy rules

Plain words over insurance terms: "your cover", "pays out", "season rainfall", not "indemnity", "parametric trigger", "loss event". Every amount shows its asset ("12.50 USDC"). Buttons say what will happen ("Pay 12.50 USDC").
