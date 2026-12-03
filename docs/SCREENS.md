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
| Wallet | Stellar Wallets Kit with Freighter, xBull, Albedo, LOBSTR, Rabet and Hana, loaded only when someone presses "Connect wallet"; the address and network are shown in the header once connected. Only the chosen wallet's id and public address are kept in the browser | M3 |
| Transaction flow | Four visible states: preparing, waiting for your wallet, submitted, confirmed; or failed with the contract error in plain words | M3 |
| Contract errors | Every `IndexError`, `PoolError` and `PolicyError` code maps to a message in `messages/en.json` | M3 |
| Network | Testnet only; a fixed banner says so on every page | M0 |
| Language | All text in `messages/en.json`; French and Swahili follow as issues | M0 |

## Where the data comes from (M3)

| Data | Source |
| --- | --- |
| Products | `config/products.json` lists product ids; each is read with `policy.get_product`. The contract has no list function and RPC keeps events for 7 days only, so the catalog is the list (see `docs/DECISIONS.md`). Ids that return nothing are skipped |
| A wallet's policies | `policy.get_policy(id)` from 1 upward until an id returns nothing, at most 1,000 ids, keeping those whose `farmer` is the wallet |
| Season rainfall on `/policies` | `index.finalized(region, period)` when final; before that, the sum so far from each oracle in `NEXT_PUBLIC_ORACLE_URLS` (`GET /readings/:region/:period`); "not measured yet" when neither has it |
| Pool figures | `pool.total_assets`, `total_shares`, `reserved`, `free_liquidity`, `shares_of(wallet)`; a share is worth `total_assets / total_shares` |
| USDC balance | the asset contract's `balance(wallet)`; the buy and deposit buttons say so when it is too low |

Reads are simulations and need no wallet. Writes are simulated, signed by the wallet, submitted and followed until confirmed; the four states of "Transaction flow" are shown throughout.

On `/policies`, a policy whose season has ended and whose index is final, but that is not settled yet, has a "Settle now" button: anyone may settle, and the oracle keeper does it within the hour anyway.

On `/pool`, withdrawals are entered in USDC and converted to shares rounded down, so the provider never asks for more than the shares are worth; "Withdraw all" uses every share.

On `/admin`, the page compares the connected wallet with `policy.admin()` and `index.admin()`. The form checks the contract's product rules before signing (season start in the future and before the end, drought line below the flood line, percentages from 0.01% to 100%) and shows the product id to add to `config/products.json`. The oracle list is read from `index.is_oracle` for the addresses in `config/oracles.json`; adding and removing call `index.add_oracle` and `index.remove_oracle`.

## Configuration (M3)

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_STELLAR_NETWORK`, `NEXT_PUBLIC_STELLAR_RPC_URL`, `NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE` | network, testnet only (M0) |
| `NEXT_PUBLIC_POLICY_ID`, `NEXT_PUBLIC_POOL_ID`, `NEXT_PUBLIC_INDEX_ID` | contract ids from cropvane-contracts `deployments/testnet.json` |
| `NEXT_PUBLIC_USDC_ID` | the pool asset's Stellar Asset Contract id |
| `NEXT_PUBLIC_ORACLE_URLS` | optional, comma-separated base URLs of oracle adapters |
| `NEXT_PUBLIC_CROPVANE_MOCK` | `1` builds the app against an in-memory copy of the contracts' rules with test wallet accounts, for the end-to-end tests only; never set in a deployment |

## Accessibility and performance

- WCAG 2.2 AA contrast in light and dark themes, keyboard reachable controls, visible focus, labelled inputs, `prefers-reduced-motion` respected.
- Works at 400 px wide; touch targets at least 44 px.
- Budgets from `docs/standards/07-performance-checklist.md`: Lighthouse performance 90+, LCP under 2.5 s, CLS under 0.1, under 200 KB of JavaScript per route.
