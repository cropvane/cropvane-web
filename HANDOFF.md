# Handoff

The state of this repo for whoever works on it next, human or agent. Rewrite this file at the end of every working session; do not append a diary. Keep it under one screen.

Last updated: 2026-12-03 (M3 web app session)

## Status

Current milestone: M3 web app, done on branch `m3-web`, which starts from `m0-bootstrap` (M0 pull request #1 still open). Locally: lint, typecheck, 57 unit tests, the production build, 10 end-to-end tests (phone and desktop) and the JavaScript budget (180 to 185 KB gzip per route) pass.
On testnet: every read was checked against the deployment. Buying (policy 3), depositing and withdrawing went through `lib/rpc-chain.ts` signed with CLI keys, and a contract refusal came back as its error. The kit's picker opens on Connect wallet. A person has not yet connected a real wallet and signed in the browser.

## Done in the last session

- Spec additions in `docs/SCREENS.md`; the five M3 screens; wallet, chain and transaction layers; error messages; mock contracts; Playwright; budget script; CI jobs.
- Three 2027 products created on testnet and listed in `config/products.json`.
- Decisions: product catalog, wallet kit overrides, hand-encoded calls, mock end-to-end build.

## In progress

- Nothing. Open the M3 pull request once M0 (#1) is merged, into `main` with a merge commit.

## Next step

A maintainer connects Freighter (Varial in the kit) and one other wallet on the deployed or local app, buys a small cover and deposits, and records it in the M3 pull request: the acceptance criterion names real wallets. Then M4: Wave issues and the threat model.

## Open questions

- Hosting for the web app (Vercel, Netlify or Cloudflare Pages).
- How testers get test USDC (an issue template, or a faucet page that the admin key backs).

## Things that will bite you

- Testnet RPC sometimes answers "Account not found" for an existing account; a retry works. The app now explains the message for unfunded wallets.
- `npm run e2e` builds into `.next-e2e`; a server left running on its port is reused locally (`reuseExistingServer`), so stop it after changing code.
- A Content-Security-Policy with script nonces is still to do; the wallet kit's popups (Albedo) and fonts need checking under it.
- Lighthouse was not run; the budget script measures JavaScript only.

## Do not change without asking

- The palette values and their contrast claim in `docs/DESIGN.md` without re-running the contrast check.
- The repo and organization names (checked as free on 2026-11-28).
