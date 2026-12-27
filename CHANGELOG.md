# Changelog

All notable changes to this repo are recorded here. The format follows Keep a Changelog.

## [Unreleased]

### Changed (home page)

- The home page opens on a farm illustration and a rainfall slider that shows what the example cover pays.
- A single dark theme with an orange glow; the home page adds a glowing arc and lit cards.

### Added (M3 web app)

- `/products`, `/products/[id]`, `/policies`, `/pool` and `/admin` from `docs/SCREENS.md`, reading and writing the testnet contracts.
- Stellar Wallets Kit (Freighter, xBull, Albedo, LOBSTR, Rabet, Hana), loaded on connect; the header shows the address and network.
- The four transaction stages and a plain-words message for every contract error.
- `lib/cropvane.ts` (premiums, payouts, product rules, share values), `lib/rpc-chain.ts` (contract calls over RPC), `lib/oracles.ts` (rainfall so far from the oracle adapters).
- A product catalog (`config/products.json`) with the 2027 seasons of three regions, created on testnet.
- End-to-end tests with Playwright on a phone and a desktop against an in-memory copy of the contracts; a first-load JavaScript budget check; both in CI.

### Added (M0 bootstrap)

- `docs/SCREENS.md` with every route, screen and shared rule, each marked with its milestone; `docs/DESIGN.md` with the rain-gauge direction, a contrast-checked palette, type, space and copy rules.
- Next.js 16 project with React 19, Tailwind 4, strict TypeScript, the Next ESLint rules and vitest, all pinned; security headers on every response.
- `lib/format.ts`: exact bigint amount formatting and parsing, rainfall and basis-point formatting.
- `lib/stellar.ts`: testnet-only network configuration with validation.
- `lib/gauge.ts` and `RainGauge`: the rain gauge with drought and flood lines and an accessible summary.
- Home page with a testnet banner, the example gauge, how a cover works, basis risk and the pool, all text in `messages/en.json`, light and dark themes.
- CI: lint, typecheck, tests, build, `npm audit` and a gitleaks history scan, with actions pinned to commit SHAs.
- Apache-2.0 licence and Contributor Covenant code of conduct.
