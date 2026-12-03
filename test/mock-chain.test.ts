import { describe, expect, it } from "vitest";
import type { Signer } from "@/lib/chain";
import { ContractError } from "@/lib/errors";
import { MOCK_ACCOUNTS, mockChain } from "@/lib/mock-chain";

const USDC = 10_000_000n;
const DAY = 86_400;
const as = (address: string): Signer => ({ address, signTransaction: (xdr) => Promise.resolve(xdr) });
const farmer = as(MOCK_ACCOUNTS.farmer);
const provider = as(MOCK_ACCOUNTS.provider);
const admin = as(MOCK_ACCOUNTS.admin);

async function rejects(promise: Promise<unknown>, contract: string, code: number) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(ContractError);
  expect(error).toMatchObject({ contract, code });
}

describe("mock chain", () => {
  it("sells a policy: premium into the pool, maximum payout reserved", async () => {
    const chain = mockChain();
    const before = await chain.pool();
    const stages: string[] = [];

    const bought = await chain.buyPolicy(farmer, "KE_MACHAK_LR2027", 100n * USDC, { onStage: (s) => stages.push(s) });

    expect(bought.value).toBe(2);
    expect(stages).toEqual(["preparing", "signing", "submitted", "confirmed"]);
    const after = await chain.pool();
    expect(after.totalAssets - before.totalAssets).toBe(5n * USDC);
    expect(after.reserved - before.reserved).toBe(50n * USDC);
    expect(await chain.usdcBalance(MOCK_ACCOUNTS.farmer)).toBe(500n * USDC - 10n * USDC - 5n * USDC);
  });

  it("refuses like the contract: closed sale, zero premium, unknown product", async () => {
    const chain = mockChain();
    await rejects(chain.buyPolicy(farmer, "KE_KITUI_SR2026", 100n * USDC), "policy", 4);
    await rejects(chain.buyPolicy(farmer, "KE_MACHAK_LR2027", 19n), "policy", 5);
    await rejects(chain.buyPolicy(farmer, "NOPE", 100n * USDC), "policy", 3);
  });

  it("settles only once the index is final, paying the drought share", async () => {
    const chain = mockChain();
    await rejects(chain.settle(farmer, 1), "policy", 9);
    chain.finalize("KE_KITUI", 202602, 2100);

    await chain.settle(farmer, 1);

    const [policy] = await chain.policiesOf(MOCK_ACCOUNTS.farmer);
    expect(policy).toMatchObject({ settled: true, payout: 100n * USDC });
    expect((await chain.pool()).reserved).toBe(0n);
    await rejects(chain.settle(farmer, 1), "policy", 10);
  });

  it("refuses to settle before the season ends", async () => {
    const chain = mockChain();
    const { value: id } = await chain.buyPolicy(farmer, "TZ_DODOMA_MS2027", 10n * USDC);
    chain.finalize("TZ_DODOMA", 202701, 2000);
    await rejects(chain.settle(farmer, id), "policy", 8);
    chain.advance(151 * DAY);
    await chain.settle(farmer, id);
  });

  it("mints and redeems shares at the pool's value, keeping reserved money in", async () => {
    const chain = mockChain();
    const pool = await chain.pool();
    const { value: minted } = await chain.deposit(provider, 1_000n * USDC);
    expect(minted).toBe((1_000n * USDC * pool.totalShares) / pool.totalAssets);

    const held = await chain.sharesOf(MOCK_ACCOUNTS.provider);
    await rejects(chain.withdraw(provider, held + 1n), "pool", 3);
    await rejects(chain.withdraw(provider, held), "pool", 4); // 100 USDC is reserved
    const { value: paid } = await chain.withdraw(provider, minted);
    expect(paid).toBeLessThanOrEqual(1_000n * USDC);
  });

  it("lets only the admin create products and manage oracles", async () => {
    const chain = mockChain();
    const product = { ...(await chain.product("KE_MACHAK_LR2027"))!, id: "NEW_ONE" };
    await expect(chain.createProduct(farmer, product)).rejects.toThrow(/admin/);
    await chain.createProduct(admin, product);
    await rejects(chain.createProduct(admin, product), "policy", 1);
    await rejects(chain.createProduct(admin, { ...product, id: "BAD", premiumBps: 0 }), "policy", 2);

    await rejects(chain.removeOracle(admin, MOCK_ACCOUNTS.oracle), "index", 5);
    await chain.addOracle(admin, MOCK_ACCOUNTS.provider);
    await rejects(chain.addOracle(admin, MOCK_ACCOUNTS.provider), "index", 2);
    await chain.removeOracle(admin, MOCK_ACCOUNTS.oracle);
    expect(await chain.isOracle(MOCK_ACCOUNTS.oracle)).toBe(false);
  });
});
