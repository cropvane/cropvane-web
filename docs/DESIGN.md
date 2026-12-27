# Design direction

Written at M0, before any screen, as `docs/standards/08-ui-and-design.md` requires. Tokens below are implemented in `app/globals.css`; components use the tokens, never literal colours.

## Subject, audience, job

- **Subject:** rainfall cover for a growing season. The world it comes from is the field, the sky over it and the rain gauge at its edge: a cylinder with millimetre marks that a farmer reads every morning.
- **Audience:** smallholder farmers, often on a low-end Android phone, sometimes reading in a second language; and liquidity providers on a laptop.
- **Main screen's one job:** let a farmer see, at a glance, what their cover pays and how this season's rain compares with the points where it pays.

## The characteristic element

The **rain gauge**: a vertical measure filled to the season's rainfall so far, with the drought trigger and the flood trigger marked as lines on its scale. It appears on product cards (triggers only), on each policy (rain so far against triggers), and once on the home page explaining how cover works. Everything else stays quiet around it.

## Palette

One dark theme: a near-black field, one warm glow, lit cards. Every colour is a token in `app/globals.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--soil` | `#f5f3f0` | Text |
| `--soil-muted` | `#a7a5ab` | Secondary text |
| `--field` | `#070a11` | Page background |
| `--surface` | `#101218` | Cards, inputs |
| `--line` | `#262a35` | Borders, gauge scale |
| `--rain` | `#ff8a3d` | Primary actions, the gauge fill, links, the glow |
| `--crop` | `#7fc27a` | Positive states: covered, paid, confirmed |
| `--drought` | `#f2b84b` | Drought trigger line, warnings |
| `--flood` | `#8f9df0` | Flood trigger line |
| `--danger` | `#f08a84` | Errors, failed transactions |

The home page adds an arc and a farm scene that take the season's colour (orange, gold in drought, blue in flood). Every text colour meets WCAG AA on `--field` and `--surface`; the lowest calculated ratio is 7.35:1.

## Type

| Role | Family | Why |
| --- | --- | --- |
| Display and headings | Bricolage Grotesque, 600-700 | Warm, slightly irregular grotesque that reads as human, not corporate |
| Body, numbers, forms | Atkinson Hyperlegible, 400 and 700 | Designed by the Braille Institute for low-vision readers: clear letterforms that hold up on cheap screens and for second-language readers |

Both are loaded through `next/font/google`, which downloads them at build time and serves them from the app (no runtime request to Google), with `display: swap`. Fallback stacks: `system-ui, sans-serif`.

Scale (rem): 0.875 caption, 1 body, 1.25 lead, 1.5 h3, 2 h2, 2.75 h1. Line height 1.55 for body, 1.15 for headings. Numbers use `font-variant-numeric: tabular-nums`.

## Space, shape, motion

- Spacing scale (rem): 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4.
- Radius: 6 px on inputs, 14 px on home buttons, 20 px on home panels; the home badge is the one pill.
- Shadows: soft coloured glow on home panels and primary buttons; borders only elsewhere.
- Motion: the gauge fills once when a policy comes into view (400 ms, Anime.js, skipped under `prefers-reduced-motion`); transaction states change without animation. No effects library on transaction screens.

## References

- A standard 100 mm rain gauge's printed scale: thin marks every millimetre, heavier every 10.
- Agricultural extension leaflets: short sentences, one idea per panel, pictures of the thing itself.
- Mobile money apps used by the same farmers: big amounts, the fee always visible, one action per screen.

## Copy rules

Plain words over insurance terms: "your cover", "pays out", "season rainfall", not "indemnity", "parametric trigger", "loss event". Every amount shows its asset ("12.50 USDC"). Buttons say what will happen ("Pay 12.50 USDC").
