# Changelog

All notable changes to this repo are recorded here. The format follows Keep a Changelog.

## [Unreleased]

### Added (M0 bootstrap)

- `docs/SCREENS.md` with every route, screen and shared rule, each marked with its milestone; `docs/DESIGN.md` with the rain-gauge direction, a contrast-checked palette, type, space and copy rules.
- Next.js 16 project with React 19, Tailwind 4, strict TypeScript, the Next ESLint rules and vitest, all pinned; security headers on every response.
- `lib/format.ts`: exact bigint amount formatting and parsing, rainfall and basis-point formatting.
- `lib/stellar.ts`: testnet-only network configuration with validation.
- `lib/gauge.ts` and `RainGauge`: the rain gauge with drought and flood lines and an accessible summary.
- Home page with a testnet banner, the example gauge, how a cover works, basis risk and the pool, all text in `messages/en.json`, light and dark themes.
- CI: lint, typecheck, tests, build, `npm audit` and a gitleaks history scan, with actions pinned to commit SHAs.
- Apache-2.0 licence and Contributor Covenant code of conduct.
