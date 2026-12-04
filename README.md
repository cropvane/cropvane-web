# cropvane-web

The web app for **CropVane**: parametric crop insurance on Stellar. Farmers choose and buy a rainfall cover and follow their season on a rain gauge; liquidity providers fund the pool; admins manage products and oracles.

> Status: in development on testnet. Not audited. Do not use with real funds.

**Live on testnet: [https://cropvane-web.vercel.app](https://cropvane-web.vercel.app)** (Vercel). Connect Freighter or another Stellar wallet set to Testnet.

## Demo

`npm run demo` records a one-minute captioned walk-through (a farmer buys a cover and settles a drought season, a provider deposits, the admin page) against the app's in-memory contracts, and writes it to `docs/demo/cropvane-demo.mp4`. It needs ffmpeg. The video is kept out of the repo. The same flows were run on testnet with Freighter: see the transactions in [pull request #2](https://github.com/cropvane/cropvane-web/pull/2).

## Status

| Milestone | State |
| --- | --- |
| M0 bootstrap: project, design direction, formatting, home page, CI | done |
| M3 products, buy flow, policies, pool, admin with wallets | done |
| M4 demo recording script, Wave issues | done |

What works now, against the testnet deployment:

- **Farmers:** see the covers on sale in plain words (`/products`) and buy one with a live quote (`/products/[id]`). On `/policies` they follow each season on a rain gauge and settle a finished season.
- **Liquidity providers:** see the pool's size and use, and deposit and withdraw (`/pool`).
- **Admins:** create products and add or remove oracles (`/admin`).

Wallets connect through Stellar Wallets Kit: Freighter, xBull, Albedo, LOBSTR, Rabet and Hana. Every contract error is shown in plain words. See [`docs/SCREENS.md`](docs/SCREENS.md) and [`HANDOFF.md`](HANDOFF.md).

## Quick start

Requirements: Node.js 22 or newer.

```bash
git clone https://github.com/cropvane/cropvane-web.git
cd cropvane-web
npm ci
cp .env.example .env.local   # testnet defaults; optional
npm run dev                  # http://localhost:3000
```

The contract ids in `.env.example` are the testnet deployment from cropvane-contracts. To try a cover, fund a testnet account with XLM, add a trustline to the test USDC (`USDC:GCIPMBP7MQBGNQF24YYE6454XIBY7LJEWM3UGSD2R5LPJNXLIUART5TR`) and ask a maintainer for test USDC in an issue.

### Test mode

`lib/mock-chain.ts` is an in-memory copy of the contracts' rules with test wallet accounts. It exists for the end-to-end tests and the demo recording, and it is loaded only when `NEXT_PUBLIC_CROPVANE_MOCK=1` is set at build time; otherwise the app talks to the testnet contracts through `lib/rpc-chain.ts` and never loads it (`lib/chain-context.tsx`).

### Rainfall from the oracle adapters

The policy page reads each season's rainfall so far from the oracle adapters (`NEXT_PUBLIC_ORACLE_URLS`) in the browser. Each adapter must list this app's origin in its `CORS_ORIGINS` setting (for local development, `http://localhost:3000`).

## Checks

```bash
npm run lint        # Next.js ESLint rules, no warnings allowed
npm run typecheck   # tsc --noEmit
npm test            # vitest
npm run build       # production build
npm run e2e         # Playwright against the in-memory contracts (first: npx playwright install chromium)
npm run budget -- http://localhost:3000   # first-load JavaScript per route, with `npm start` running
npm run demo        # record docs/demo/cropvane-demo.mp4 locally (needs ffmpeg; not committed)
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
| [Threat model](https://github.com/cropvane/cropvane-contracts/blob/main/docs/THREAT_MODEL.md) | What can go wrong across all three repos; lives in cropvane-contracts |
| [`docs/standards/`](docs/standards/) | Engineering standards shared by every CropVane repo |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to pick an issue and open a pull request |
| [`AGENTS.md`](AGENTS.md) | Rules for anyone, human or agent, changing this repo |

## Other CropVane repos

- [`cropvane-contracts`](https://github.com/cropvane/cropvane-contracts): the `index`, `pool` and `policy` Soroban contracts
- [`cropvane-oracle-adapter`](https://github.com/cropvane/cropvane-oracle-adapter): rainfall data, oracle submissions and the settlement keeper

## License

[Apache-2.0](LICENSE)
