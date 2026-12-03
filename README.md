# cropvane-web

The web app for **CropVane**: parametric crop insurance on Stellar. Farmers choose and buy a rainfall cover and follow their season on a rain gauge; liquidity providers fund the pool; admins manage products and oracles.

> Status: in development on testnet. Not audited. Do not use with real funds.

## Status

| Milestone | State |
| --- | --- |
| M0 bootstrap: project, design direction, formatting, home page, CI | done |
| M3 products, buy flow, policies, pool, admin with wallets | after the contracts' M1 and the adapter's M2 |

What works now: the home page explains how a cover works with an example rain gauge, in light and dark themes, at phone and desktop widths. Money, rainfall and percentage formatting is exact (no floating point), and the app refuses any network but testnet. See [`docs/SCREENS.md`](docs/SCREENS.md) for every screen and its milestone, and [`HANDOFF.md`](HANDOFF.md) for the next step.

## Quick start

Requirements: Node.js 22 or newer.

```bash
git clone https://github.com/cropvane/cropvane-web.git
cd cropvane-web
npm ci
cp .env.example .env.local   # testnet defaults; optional
npm run dev                  # http://localhost:3000
```

## Checks

```bash
npm run lint        # Next.js ESLint rules, no warnings allowed
npm run typecheck   # tsc --noEmit
npm test            # vitest
npm run build       # production build
```

## Documents

| Document | What it holds |
| --- | --- |
| [`docs/SCREENS.md`](docs/SCREENS.md) | Routes, screens and shared behaviour: the source of truth |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Design direction, palette (contrast checked), type, space and copy rules |
| [`docs/PRD.md`](docs/PRD.md) | What the product must do and for whom |
| [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) | Every CropVane repo, milestones and starter issues |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the app fits into CropVane |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Dated decisions |
| [`docs/standards/`](docs/standards/) | Engineering standards shared by every CropVane repo |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to pick an issue and open a pull request |
| [`AGENTS.md`](AGENTS.md) | Rules for anyone, human or agent, changing this repo |

## Other CropVane repos

- [`cropvane-contracts`](https://github.com/cropvane/cropvane-contracts): the `index`, `pool` and `policy` Soroban contracts
- [`cropvane-oracle-adapter`](https://github.com/cropvane/cropvane-oracle-adapter): rainfall data, oracle submissions and the settlement keeper

## License

[Apache-2.0](LICENSE)
