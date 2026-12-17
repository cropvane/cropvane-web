# Handoff

The state of this repo for whoever works on it next, human or agent. Rewrite this file at the end of every working session; do not append a diary. Keep it under one screen.

Last updated: 2026-12-04 (M4 demo session)

## Status

M0 and M3 are merged into `main`. M4's demo recording script is merged; the video itself is kept local, not in the repo (owner's decision, 2026-12-04). A person checked Freighter on testnet in Edge (transactions in pull request #2). The second wallet is Wave issue #3.
Wave issues for this repo are #3 to #10. The threat model lives in cropvane-contracts (`docs/THREAT_MODEL.md`).

## Done in the last session

- `npm run demo`: a Playwright walk-through with captions against the mock build (`demo/demo.spec.ts`), turned into `docs/demo/cropvane-demo.mp4` by `scripts/make-demo-video.mjs`. `docs/demo/` is git-ignored.
- The lockfile is regenerated with npm 10 (the version CI uses); npm 11 left out optional peer dependencies and `npm ci` failed.

## In progress

- Nothing.

## Next step

Repo upkeep, spread out so the history grows steadily: security checks (Dependabot, dependency review, ClamAV scan) were added on 2026-12-17. Week of 2026-12-21: add a release workflow and tag `v0.1.0` (branch `chore/release-workflow`). Week of 2026-12-28: add `roadmap.md` (branch `docs/roadmap`). Both branches are prepared locally only.

Review contributors' pull requests for the Wave issues. The app is hosted on Vercel at https://cropvane-web.vercel.app (project `cropvane-web`, owner OTimileyin). It is not linked to GitHub, so `main` is not deployed automatically: after merging, run `npx vercel deploy --prod` from a checkout linked with `npx vercel link`, or connect the repo in the Vercel dashboard. Settings are the `NEXT_PUBLIC_*` values from `.env.example`, set for Production and Preview.

## Open questions

- How testers get test USDC (an issue template, or a faucet page that the admin key backs). Until then a maintainer mints it with the admin key.

## Things that will bite you

- Testnet RPC sometimes answers "Account not found" for an existing account; a retry works. The app now explains the message for unfunded wallets.
- `npm run e2e` builds into `.next-e2e`; a server left running on its port is reused locally (`reuseExistingServer`), so stop it after changing code.
- A Content-Security-Policy with script nonces is still to do (issue #6); the wallet kit's popups (Albedo) and fonts need checking under it.
- Lighthouse was not run; the budget script measures JavaScript only (issue #7).
- Lockfile changes must be made with npm 10 (`npx npm@10 install`), or CI's `npm ci` rejects them.

## Do not change without asking

- The palette values and their contrast claim in `docs/DESIGN.md` without re-running the contrast check.
- The repo and organization names (checked as free on 2026-11-28).
