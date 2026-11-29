# cropvane-web specification

The screens, routes and behaviour of the CropVane web app. Change this file first, in its own commit, then the code, then the tests. The **M** column says which milestone builds each part. Design direction and tokens are in [`DESIGN.md`](DESIGN.md).

## Users

| User | Comes to | Main job |
| --- | --- | --- |
| Farmer | `/products`, `/policies` | Understand a cover in plain words, buy it, see how the season's rainfall compares with the triggers |
| Liquidity provider | `/pool` | See the pool's size, use and returns; deposit and withdraw |
| Product admin | `/admin` | Create products and manage oracles |

## Routes

| Route | Screen | Shows | M |
| --- | --- | --- | --- |
| `/` | Home | What CropVane is, how a policy works in three steps, the testnet warning, links to products and the pool | M0 |
| `/products` | Products | Each product as a card: region, season dates, and its triggers in plain words ("pays 50% of your cover if season rainfall is below 300 mm") | M3 |
| `/products/[id]` | Buy | Sum insured input, live premium and maximum payout, the basis-risk notice, then the buy flow | M3 |
| `/policies` | My policies | The connected wallet's policies; for each, a rain gauge of the season's rainfall against the drought and flood triggers, and the settlement result | M3 |
| `/pool` | Pool | Total assets, reserved and free liquidity, utilization, the connected wallet's shares and value; deposit and withdraw flows | M3 |
| `/admin` | Admin | Create product form with validation matching the contract; add and remove oracles. Visible only to the admin address, enforced by the contract | M3 |

## Shared behaviour

| Part | Rule | M |
| --- | --- | --- |
| Money display | Amounts are `bigint` in the asset's smallest unit (7 decimals), formatted with `lib/format.ts`; never parsed through floating point | M0 |
| Rainfall display | Tenths of a millimetre from the contract, shown in millimetres with one decimal at most | M0 |
| Basis points | Shown as percentages (`5000` bps is "50%") | M0 |
| Wallet | Stellar Wallets Kit (Freighter, xBull, Albedo, LOBSTR and others); the address and network are shown in the header once connected | M3 |
| Transaction flow | Four visible states: preparing, waiting for your wallet, submitted, confirmed; or failed with the contract error in plain words | M3 |
| Contract errors | Every `IndexError`, `PoolError` and `PolicyError` code maps to a message in `messages/en.json` | M3 |
| Network | Testnet only; a fixed banner says so on every page | M0 |
| Language | All text in `messages/en.json`; French and Swahili follow as issues | M0 |

## Accessibility and performance

- WCAG 2.2 AA contrast in light and dark themes, keyboard reachable controls, visible focus, labelled inputs, `prefers-reduced-motion` respected.
- Works at 400 px wide; touch targets at least 44 px.
- Budgets from `docs/standards/07-performance-checklist.md`: Lighthouse performance 90+, LCP under 2.5 s, CLS under 0.1, under 200 KB of JavaScript per route.
