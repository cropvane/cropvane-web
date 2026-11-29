# Handoff

The state of this repo for whoever works on it next, human or agent. Rewrite this file at the end of every working session; do not append a diary. Keep it under one screen.

Last updated: 2026-11-29 (M0 bootstrap session)

## Status

Current milestone: M0 bootstrap, done on branch `m0-bootstrap`; M3 (this repo's next milestone) waits for the contracts' M1 and the adapter's M2.
Default branch is green: `main` holds only the project documents; `m0-bootstrap` passes lint, typecheck, 21 tests and the production build locally.

## Done in the last session

- `docs/SCREENS.md` and `docs/DESIGN.md` (palette contrast calculated; one colour fixed).
- `lib/format.ts`, `lib/stellar.ts`, `lib/gauge.ts`, `RainGauge`, home page, tokens, fonts, testnet banner, security headers.
- Checked in a browser at 1280 px light and 400 px dark: no horizontal overflow, both fonts served by the app.
- CI, LICENSE, CODE_OF_CONDUCT, README, ARCHITECTURE, DECISIONS, CHANGELOG.

## In progress

- Nothing. `m0-bootstrap` is ready to push and open as a pull request into `main` (merge commit, not squash).

## Next step

When the contracts' M1 is deployed: add Stellar Wallets Kit and generated contract bindings to `lib/stellar.ts`, then build `/products` from `docs/SCREENS.md` with its tests, one screen per batch.

## Open questions

- Hosting for the web app (Vercel, Netlify or Cloudflare Pages), which decides how the CDN and Brotli items of the performance checklist are met.

## Things that will bite you

- Lighthouse was not measured at M0: running it through `npx` timed out on the maintainer's machine. Add a Lighthouse CI job in M3, when there are real screens, and record numbers in each page-changing pull request.
- `next/font/google` downloads fonts at build time, so `npm run build` needs network access.
- A full Content-Security-Policy with script nonces is still to do; it belongs with the wallet integration in M3.

## Do not change without asking

- The palette values and their contrast claim in `docs/DESIGN.md` without re-running the contrast check.
- The repo and organization names (checked as free on 2026-11-28).
