import { describe, expect, it } from "vitest";
import {
  type PoolState,
  type Product,
  bpsOf,
  buyProblem,
  payoutFor,
  productProblems,
  quote,
  saleState,
  sharesFor,
  sharesValue,
  utilizationBps,
} from "@/lib/cropvane";

const USDC = 10_000_000n;
const product: Product = {
  id: "KE_MACHAK_LR2027",
  region: "KE_MACHAK",
  period: 202701,
  seasonStart: 1_803_945_600,
  seasonEnd: 1_811_894_400,
  droughtTriggerMmX10: 3000,
  droughtPayoutBps: 5000,
  floodTriggerMmX10: 9000,
  floodPayoutBps: 3000,
  premiumBps: 500,
};

describe("contract arithmetic", () => {
  it("rounds basis points down like bps_of", () => {
    expect(bpsOf(999n, 5000)).toBe(499n);
    expect(() => bpsOf(-1n, 1)).toThrow(RangeError);
  });

  it("quotes the premium and the larger of the two payouts", () => {
    expect(quote(product, 100n * USDC)).toEqual({
      premium: 5n * USDC,
      maxPayout: 50n * USDC,
      droughtPayout: 50n * USDC,
      floodPayout: 30n * USDC,
    });
  });

  it("pays from the final rainfall: below drought, above flood, otherwise nothing", () => {
    expect(payoutFor(product, 100n * USDC, 2671)).toBe(50n * USDC);
    expect(payoutFor(product, 100n * USDC, 3000)).toBe(0n);
    expect(payoutFor(product, 100n * USDC, 9000)).toBe(0n);
    expect(payoutFor(product, 100n * USDC, 9001)).toBe(30n * USDC);
  });

  it("says why buy_policy would refuse", () => {
    const before = product.seasonStart - 1;
    expect(buyProblem(product, 100n * USDC, before, 1000n * USDC)).toBeNull();
    expect(buyProblem(product, 100n * USDC, product.seasonStart, 1000n * USDC)).toBe("SaleClosed");
    expect(buyProblem(product, 19n, before, 1000n * USDC)).toBe("InvalidAmount"); // premium rounds to 0
    expect(buyProblem(product, 100n * USDC, before, 49n * USDC)).toBe("InsufficientFreeLiquidity");
  });

  it("knows when a product is on sale, in season or ended", () => {
    expect(saleState(product, product.seasonStart - 1)).toBe("onSale");
    expect(saleState(product, product.seasonStart)).toBe("inSeason");
    expect(saleState(product, product.seasonEnd)).toBe("ended");
  });
});

describe("productProblems", () => {
  const now = product.seasonStart - 86_400;

  it("accepts a product the contract accepts", () => {
    expect(productProblems(product, now)).toEqual([]);
  });

  it("names every field that breaks a create_product rule", () => {
    expect(
      productProblems(
        {
          ...product,
          id: "has space",
          seasonStart: now,
          seasonEnd: now,
          floodTriggerMmX10: 3000,
          droughtPayoutBps: 0,
          floodPayoutBps: 10_001,
          premiumBps: 1.5,
        },
        now,
      ),
    ).toEqual(["id", "seasonStart", "seasonEnd", "floodTriggerMmX10", "droughtPayoutBps", "floodPayoutBps", "premiumBps"]);
  });
});

describe("pool shares", () => {
  const pool: PoolState = { totalAssets: 1_050n, totalShares: 1_000n, reserved: 210n, freeLiquidity: 840n };

  it("values shares and converts amounts to shares, both rounded down", () => {
    expect(sharesValue(pool, 100n)).toBe(105n);
    expect(sharesFor(pool, 105n)).toBe(100n);
    expect(sharesFor(pool, 104n)).toBe(99n);
    expect(sharesValue(pool, sharesFor(pool, 104n))).toBeLessThanOrEqual(104n);
  });

  it("reports utilization and handles an empty pool", () => {
    expect(utilizationBps(pool)).toBe(2000);
    const empty = { totalAssets: 0n, totalShares: 0n, reserved: 0n, freeLiquidity: 0n };
    expect([sharesValue(empty, 5n), sharesFor(empty, 5n), utilizationBps(empty)]).toEqual([0n, 0n, 0]);
  });
});
