# Architecture: cropvane-web

How this repo fits into CropVane and how it is built inside. Update it in the same pull request as any change that adds a component, a dependency between repos, or a trust boundary.

## The project as a whole

```mermaid
flowchart LR
  Farmer[Farmer wallet] -->|buy_policy| Policy
  LP[Liquidity provider] -->|deposit / withdraw| Pool
  Oracle1[Oracle adapter A] -->|submit_reading| Index
  Oracle2[Oracle adapter B] -->|submit_reading| Index
  Policy -->|reserve / pay| Pool
  Policy -->|read index| Index
  Keeper[Settlement keeper] -->|settle| Policy
  Web[cropvane-web] --> Policy
  Web --> Pool
```

| Repo | What it is |
| --- | --- |
| [`cropvane-contracts`](https://github.com/cropvane/cropvane-contracts) | Soroban smart contracts (Rust) |
| [`cropvane-oracle-adapter`](https://github.com/cropvane/cropvane-oracle-adapter) | TypeScript service (Fastify, PostgreSQL) |
| [`cropvane-web`](https://github.com/cropvane/cropvane-web) | Web front end (Next.js, TypeScript) |

This repo: **cropvane-web** (Web front end (Next.js, TypeScript)).

## Inside this repo

| Component | Path | Responsibility | M |
| --- | --- | --- | --- |
| Routes | `app/` | Next.js App Router pages; the layout carries fonts, theme tokens and the testnet banner | M0 (home), M3 (others) |
| Components | `components/` | `RainGauge` and, from M3, wallet button, transaction status, amount input | M0, M3 |
| Formatting | `lib/format.ts` | Exact bigint amounts, rainfall in tenths of a millimetre, basis points | M0 |
| Gauge geometry | `lib/gauge.ts` | Scale and positions for the rain gauge | M0 |
| Network | `lib/stellar.ts` | The only module that touches Stellar: network config (M0), wallet kit, bindings and transaction flows (M3) | M0, M3 |
| Text | `messages/en.json` | Every user-facing string; translations add files beside it | M0 |
| Styles | `app/globals.css` | Design tokens from `docs/DESIGN.md`, light and dark | M0 |

## Data flow

Filled in at M1: step by step for the main flow, naming which component does each step.

## Trust boundaries

| Boundary | What crosses it | How it is checked |
| --- | --- | --- |
| User wallet to contract | signed invocation | `require_auth` on the acting address; the app never holds keys and the wallet shows every transaction before signing (M3) |
| Browser to app | page requests | security headers on every response (`next.config.ts`); full CSP with nonces in M3 |
| App to network | RPC reads and simulations | testnet only, https only, passphrase checked (`lib/stellar.ts`) |

## State

| Where | What is stored | Who can change it |
| --- | --- | --- |
| The contracts | products, policies, pool, readings | through signed transactions only |
| Browser | the connected wallet's address while the page is open (M3) | the user |

## External dependencies

| Dependency | Used for | What happens if it is down |
| --- | --- | --- |
| Stellar RPC (testnet) | reads, simulation, submission (M3) | screens show a clear error and keep the last data; no transaction is sent |
| Wallet extension or app (M3) | signing | the flow stops at "waiting for your wallet" with a way to cancel |
| Google Fonts | font files at build time only | the build fails; no runtime dependency |

## Deployment

Testnet only until the mainnet milestone. Contract ids are recorded in `deployments/testnet.json` in the contracts repo.
