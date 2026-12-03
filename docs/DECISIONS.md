# Decisions

Architecture and product decisions for this repo, newest first. Add an entry whenever a choice is made that the PRD, SPEC or standards do not already settle. Never edit an old entry; if a decision changes, add a new entry that supersedes it.

## 2026-11-29: Rain gauge as the visual identity; Atkinson Hyperlegible for text

- Status: accepted
- Context: `docs/standards/08-ui-and-design.md` requires a design grounded in the subject and readable for the audience.
- Decision: the rain gauge with drought and flood lines is the one characteristic element; earth-and-sky palette; Bricolage Grotesque for headings and Atkinson Hyperlegible for body text, self-hosted through `next/font`.
- Reason: farmers already read rain gauges; Atkinson Hyperlegible was designed for low-vision readers and holds up on cheap screens and for second-language readers.
- Consequences: every colour pair is checked for WCAG AA in both themes (the light drought colour was darkened to `#a05819` after the check failed at 3.94:1).

## 2026-11-29: Next.js 16, React 19, Tailwind 4; no UI kit or effects library at M0

- Status: accepted
- Context: The standards name Next.js and Tailwind; the approved libraries (ECharts, Anime.js, React Bits, Watermelon UI) are optional.
- Decision: Next.js 16 App Router with static rendering where possible, Tailwind 4 with design tokens, no component kit. ECharts and Anime.js are added only when a screen needs them (M3).
- Reason: the home page is static text and one SVG; any library would only add JavaScript.
- Consequences: Lighthouse budgets are easier to hold; M3 adds libraries in the pull request that uses them.

## 2026-11-28: Project and repo names

- Status: accepted
- Context: The first names proposed were already used on GitHub.
- Options: keep the original names; choose new names that are free.
- Decision: `cropvane` for the organization and `cropvane-web` for this repo.
- Reason: on 2026-11-28 no GitHub account, organization or repo used the name, and no Stellar Wave repo did.
- Consequences: re-check right before creating the organization; names can be taken at any time.
