import type { Chain, Signer, TxResult, WriteOptions } from "./chain";
import { type Policy, type PoolState, type Product, payoutFor, productProblems, quote } from "./cropvane";
import { ContractError, type ContractName } from "./errors";

/**
 * The contracts in memory, for the end-to-end build only
 * (NEXT_PUBLIC_CROPVANE_MOCK=1). It applies the rules of cropvane-contracts
 * SPEC.md that the screens depend on, with named test accounts and a clock
 * the tests can move. Nothing here touches a network.
 */

const USDC = 10_000_000n;
const DAY = 86_400;

export const MOCK_ACCOUNTS = {
  admin: "GCIPMBP7MQBGNQF24YYE6454XIBY7LJEWM3UGSD2R5LPJNXLIUART5TR",
  farmer: "GBIYCJM4XWPTP4NDUR3V6LVZZYZSQKP37GK36LRSSU7PA3KUMWNSH5FZ",
  provider: "GD3NCUCHO6GRFXSEH5XBQB4LJTERM3LXOIX3YA6GO73XGKLBWUF7JP4R",
  oracle: "GA3MV4BIZ5D4RLZPFKOFU2TPK3Y4C7HVTSIBGXP2BV4RPYADJXMOC576",
} as const;

/** Names shown in the test wallet picker. */
export const MOCK_ACCOUNT_NAMES: Record<string, string> = {
  [MOCK_ACCOUNTS.admin]: "Admin",
  [MOCK_ACCOUNTS.farmer]: "Farmer",
  [MOCK_ACCOUNTS.provider]: "Liquidity provider",
  [MOCK_ACCOUNTS.oracle]: "Oracle",
};

/** The mock's fixed start: 2026-12-01 00:00 UTC. */
export const MOCK_START = 1_796_083_200;

export interface MockChain extends Chain {
  /** Moves the clock forward. */
  advance(seconds: number): void;
  /** Records a final index, as the oracles would. */
  finalize(region: string, period: number, rainfallMmX10: number): void;
}

function seededProducts(now: number): Product[] {
  const base = { droughtPayoutBps: 5000, floodPayoutBps: 3000, premiumBps: 500 };
  return [
    {
      ...base,
      id: "KE_MACHAK_LR2027",
      region: "KE_MACHAK",
      period: 202701,
      seasonStart: now + 90 * DAY,
      seasonEnd: now + 182 * DAY,
      droughtTriggerMmX10: 3000,
      floodTriggerMmX10: 9000,
    },
    {
      ...base,
      id: "TZ_DODOMA_MS2027",
      region: "TZ_DODOMA",
      period: 202701,
      seasonStart: now + 31 * DAY,
      seasonEnd: now + 151 * DAY,
      droughtTriggerMmX10: 3500,
      floodTriggerMmX10: 10000,
    },
    {
      ...base,
      id: "KE_KITUI_SR2026",
      region: "KE_KITUI",
      period: 202602,
      seasonStart: now - 61 * DAY,
      seasonEnd: now - 1 * DAY,
      droughtTriggerMmX10: 2500,
      floodTriggerMmX10: 8000,
    },
  ];
}

export function mockChain(): MockChain {
  let now = MOCK_START;
  let hashes = 0;
  const products = new Map(seededProducts(now).map((p) => [p.id, p]));
  const policies: Policy[] = [];
  const finals = new Map<string, number>();
  const oracles = new Set<string>([MOCK_ACCOUNTS.oracle]);
  const balances = new Map<string, bigint>([
    [MOCK_ACCOUNTS.farmer, 500n * USDC],
    [MOCK_ACCOUNTS.provider, 5_000n * USDC],
    [MOCK_ACCOUNTS.admin, 0n],
    [MOCK_ACCOUNTS.oracle, 0n],
  ]);
  const shares = new Map<string, bigint>();
  const pool: PoolState = { totalAssets: 0n, totalShares: 0n, reserved: 0n, freeLiquidity: 0n };

  const fail = (contract: ContractName, code: number): never => {
    throw new ContractError(contract, code);
  };
  const balance = (a: string) => balances.get(a) ?? 0n;
  const move = (from: string, to: string | null, amount: bigint) => {
    balances.set(from, balance(from) - amount);
    if (to) balances.set(to, balance(to) + amount);
  };
  const refresh = () => {
    pool.freeLiquidity = pool.totalAssets - pool.reserved;
  };

  // Seed: a provider's deposit, and a farmer's policy in a season that has ended.
  const seedDeposit = 2_000n * USDC;
  move(MOCK_ACCOUNTS.provider, null, seedDeposit);
  pool.totalAssets = seedDeposit;
  pool.totalShares = seedDeposit;
  shares.set(MOCK_ACCOUNTS.provider, seedDeposit);
  const ended = products.get("KE_KITUI_SR2026") as Product;
  const endedQuote = quote(ended, 200n * USDC);
  policies.push({
    id: 1,
    farmer: MOCK_ACCOUNTS.farmer,
    product: ended.id,
    sumInsured: 200n * USDC,
    premium: endedQuote.premium,
    maxPayout: endedQuote.maxPayout,
    boughtAt: ended.seasonStart - 10 * DAY,
    settled: false,
    payout: 0n,
  });
  move(MOCK_ACCOUNTS.farmer, null, endedQuote.premium);
  pool.totalAssets += endedQuote.premium;
  pool.reserved += endedQuote.maxPayout;
  refresh();

  async function write<T>(options: WriteOptions | undefined, apply: () => T): Promise<TxResult<T>> {
    options?.onStage?.("preparing");
    await Promise.resolve();
    const value = apply(); // throws like a failed simulation, before the wallet is asked
    options?.onStage?.("signing");
    await new Promise((resolve) => setTimeout(resolve, 50));
    options?.onStage?.("submitted");
    await new Promise((resolve) => setTimeout(resolve, 50));
    options?.onStage?.("confirmed");
    return { hash: `mock${String(++hashes).padStart(60, "0")}`, value };
  }

  const requireAdmin = (signer: Signer, contract: ContractName) => {
    // The real contract fails the auth check; the page never offers this to others.
    if (signer.address !== MOCK_ACCOUNTS.admin) throw new Error(`${contract}: only the admin may do this`);
  };

  return {
    now: () => Promise.resolve(now),
    product: (id) => Promise.resolve(products.get(id) ?? null),
    policiesOf: (farmer) => Promise.resolve(policies.filter((p) => p.farmer === farmer).map((p) => ({ ...p }))),
    pool: () => Promise.resolve({ ...pool }),
    sharesOf: (a) => Promise.resolve(shares.get(a) ?? 0n),
    usdcBalance: (a) => Promise.resolve(balance(a)),
    finalized: (region, period) => Promise.resolve(finals.get(`${region}/${String(period)}`) ?? null),
    policyAdmin: () => Promise.resolve(MOCK_ACCOUNTS.admin),
    indexAdmin: () => Promise.resolve(MOCK_ACCOUNTS.admin),
    isOracle: (a) => Promise.resolve(oracles.has(a)),

    buyPolicy: (signer, productId, sumInsured, options) =>
      write(options, () => {
        const product = products.get(productId) ?? fail("policy", 3);
        if (now >= product.seasonStart) fail("policy", 4);
        const { premium, maxPayout } = quote(product, sumInsured);
        if (sumInsured <= 0n || premium <= 0n || maxPayout <= 0n) fail("policy", 5);
        if (maxPayout > pool.freeLiquidity) fail("policy", 6);
        if (balance(signer.address) < premium) throw new Error("balance is not sufficient to spend");
        move(signer.address, null, premium);
        pool.totalAssets += premium;
        pool.reserved += maxPayout;
        refresh();
        const id = policies.length + 1;
        policies.push({ id, farmer: signer.address, product: productId, sumInsured, premium, maxPayout, boughtAt: now, settled: false, payout: 0n });
        return id;
      }),

    settle: (_signer, policyId, options) =>
      write(options, () => {
        const policy = policies.find((p) => p.id === policyId) ?? fail("policy", 7);
        if (policy.settled) fail("policy", 10);
        const product = products.get(policy.product) as Product;
        if (now < product.seasonEnd) fail("policy", 8);
        const rainfall = finals.get(`${product.region}/${String(product.period)}`) ?? fail("policy", 9);
        const payout = payoutFor(product, policy.sumInsured, rainfall);
        policy.settled = true;
        policy.payout = payout;
        pool.totalAssets -= payout;
        pool.reserved -= policy.maxPayout;
        move(policy.farmer, null, -payout);
        refresh();
        return null;
      }),

    deposit: (signer, amount, options) =>
      write(options, () => {
        if (amount <= 0n) fail("pool", 1);
        if (pool.totalShares > 0n && pool.totalAssets === 0n) fail("pool", 10);
        const minted = pool.totalShares === 0n ? amount : (amount * pool.totalShares) / pool.totalAssets;
        if (minted <= 0n) fail("pool", 1);
        if (balance(signer.address) < amount) throw new Error("balance is not sufficient to spend");
        move(signer.address, null, amount);
        pool.totalAssets += amount;
        pool.totalShares += minted;
        shares.set(signer.address, (shares.get(signer.address) ?? 0n) + minted);
        refresh();
        return minted;
      }),

    withdraw: (signer, count, options) =>
      write(options, () => {
        if (count <= 0n) fail("pool", 1);
        const held = shares.get(signer.address) ?? 0n;
        if (count > held) fail("pool", 3);
        const amount = (count * pool.totalAssets) / pool.totalShares;
        if (amount > pool.freeLiquidity) fail("pool", 4);
        shares.set(signer.address, held - count);
        pool.totalShares -= count;
        pool.totalAssets -= amount;
        move(signer.address, null, -amount);
        refresh();
        return amount;
      }),

    createProduct: (signer, product, options) =>
      write(options, () => {
        requireAdmin(signer, "policy");
        if (products.has(product.id)) fail("policy", 1);
        if (productProblems(product, now).length > 0) fail("policy", 2);
        products.set(product.id, { ...product });
        return null;
      }),

    addOracle: (signer, oracle, options) =>
      write(options, () => {
        requireAdmin(signer, "index");
        if (oracles.has(oracle)) fail("index", 2);
        if (oracles.size >= 10) fail("index", 4);
        oracles.add(oracle);
        return null;
      }),

    removeOracle: (signer, oracle, options) =>
      write(options, () => {
        requireAdmin(signer, "index");
        if (!oracles.has(oracle)) fail("index", 3);
        if (oracles.size - 1 < 1) fail("index", 5);
        oracles.delete(oracle);
        return null;
      }),

    advance: (seconds) => {
      now += seconds;
    },
    finalize: (region, period, rainfallMmX10) => {
      finals.set(`${region}/${String(period)}`, rainfallMmX10);
    },
  };
}
