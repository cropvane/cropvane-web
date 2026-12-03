/**
 * CropVane's on-chain types and the arithmetic the contracts do, so screens
 * can show a premium or a payout before anyone signs. Every rule here mirrors
 * cropvane-contracts SPEC.md; amounts are bigint in the asset's smallest unit.
 */

export const BPS_DENOMINATOR = 10_000n;

export interface Product {
  id: string;
  region: string;
  period: number;
  /** Unix seconds. */
  seasonStart: number;
  seasonEnd: number;
  droughtTriggerMmX10: number;
  droughtPayoutBps: number;
  floodTriggerMmX10: number;
  floodPayoutBps: number;
  premiumBps: number;
}

export interface Policy {
  id: number;
  farmer: string;
  product: string;
  sumInsured: bigint;
  premium: bigint;
  maxPayout: bigint;
  /** Unix seconds. */
  boughtAt: number;
  settled: boolean;
  payout: bigint;
}

export interface PoolState {
  totalAssets: bigint;
  totalShares: bigint;
  reserved: bigint;
  freeLiquidity: bigint;
}

/** `amount * bps / 10000`, rounded down, as the contracts' `bps_of`. */
export function bpsOf(amount: bigint, bps: number): bigint {
  if (amount < 0n) throw new RangeError("negative amount");
  return (amount * BigInt(bps)) / BPS_DENOMINATOR;
}

export interface Quote {
  premium: bigint;
  maxPayout: bigint;
  droughtPayout: bigint;
  floodPayout: bigint;
}

/** What `buy_policy` will charge and reserve for a sum insured. */
export function quote(product: Product, sumInsured: bigint): Quote {
  const droughtPayout = bpsOf(sumInsured, product.droughtPayoutBps);
  const floodPayout = bpsOf(sumInsured, product.floodPayoutBps);
  return {
    premium: bpsOf(sumInsured, product.premiumBps),
    maxPayout: droughtPayout > floodPayout ? droughtPayout : floodPayout,
    droughtPayout,
    floodPayout,
  };
}

/** Why `buy_policy` would refuse, before asking the wallet; null if it would not. */
export function buyProblem(
  product: Product,
  sumInsured: bigint,
  now: number,
  freeLiquidity: bigint,
): "SaleClosed" | "InvalidAmount" | "InsufficientFreeLiquidity" | null {
  if (now >= product.seasonStart) return "SaleClosed";
  const { premium, maxPayout } = quote(product, sumInsured);
  if (sumInsured <= 0n || premium <= 0n || maxPayout <= 0n) return "InvalidAmount";
  if (maxPayout > freeLiquidity) return "InsufficientFreeLiquidity";
  return null;
}

/** What `settle` pays for a final season rainfall. */
export function payoutFor(product: Product, sumInsured: bigint, rainfallMmX10: number): bigint {
  if (rainfallMmX10 < product.droughtTriggerMmX10) return bpsOf(sumInsured, product.droughtPayoutBps);
  if (rainfallMmX10 > product.floodTriggerMmX10) return bpsOf(sumInsured, product.floodPayoutBps);
  return 0n;
}

export type SaleState = "onSale" | "inSeason" | "ended";

export function saleState(product: Product, now: number): SaleState {
  if (now < product.seasonStart) return "onSale";
  if (now < product.seasonEnd) return "inSeason";
  return "ended";
}

/** Product fields that break the contract's `create_product` rules. */
export function productProblems(product: Product, now: number): (keyof Product)[] {
  const problems: (keyof Product)[] = [];
  const validBps = (bps: number) => Number.isInteger(bps) && bps >= 1 && bps <= 10_000;
  if (!/^[A-Za-z0-9_]{1,32}$/.test(product.id)) problems.push("id");
  if (!/^[A-Za-z0-9_]{1,32}$/.test(product.region)) problems.push("region");
  if (!Number.isInteger(product.period) || product.period < 0 || product.period > 4_294_967_295) problems.push("period");
  if (!(product.seasonStart > now)) problems.push("seasonStart");
  if (!(product.seasonEnd > product.seasonStart)) problems.push("seasonEnd");
  if (!Number.isInteger(product.droughtTriggerMmX10) || product.droughtTriggerMmX10 < 0) problems.push("droughtTriggerMmX10");
  if (!(Number.isInteger(product.floodTriggerMmX10) && product.floodTriggerMmX10 > product.droughtTriggerMmX10)) {
    problems.push("floodTriggerMmX10");
  }
  if (!validBps(product.droughtPayoutBps)) problems.push("droughtPayoutBps");
  if (!validBps(product.floodPayoutBps)) problems.push("floodPayoutBps");
  if (!validBps(product.premiumBps)) problems.push("premiumBps");
  return problems;
}

/** The value of `shares`, rounded down, as the pool pays on `withdraw`. */
export function sharesValue(pool: PoolState, shares: bigint): bigint {
  return pool.totalShares === 0n ? 0n : (shares * pool.totalAssets) / pool.totalShares;
}

/** Shares to withdraw for at most `amount`, rounded down so it never asks for more than they are worth. */
export function sharesFor(pool: PoolState, amount: bigint): bigint {
  return pool.totalAssets === 0n ? 0n : (amount * pool.totalShares) / pool.totalAssets;
}

/** Share of the pool's assets reserved for unsettled policies, in basis points. */
export function utilizationBps(pool: PoolState): number {
  return pool.totalAssets === 0n ? 0 : Number((pool.reserved * BPS_DENOMINATOR) / pool.totalAssets);
}
