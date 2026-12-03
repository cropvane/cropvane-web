import { scValToNative, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/cropvane";
import { decodePolicy, decodeProduct, encodeProduct } from "@/lib/rpc-chain";

const product: Product = {
  id: "KE_MACHAK_LR2027",
  region: "KE_MACHAK",
  period: 202701,
  seasonStart: 1_803_859_200,
  seasonEnd: 1_811_808_000,
  droughtTriggerMmX10: 3000,
  droughtPayoutBps: 5000,
  floodTriggerMmX10: 9000,
  floodPayoutBps: 3000,
  premiumBps: 500,
};

describe("contract struct encoding", () => {
  it("encodes a product as a map with the contract's keys in sorted order", () => {
    const scVal = encodeProduct(product);
    // This SDK's XDR objects expose union arms and struct fields as plain properties.
    const entries = (scVal as unknown as { value: { key: { value: unknown }; val: xdr.ScVal }[] }).value;
    const keys = entries.map((entry) => String(entry.key.value));
    expect(keys).toEqual([...keys].sort());
    expect(keys).toContain("drought_trigger_mm_x10");
    const id = entries.find((entry) => entry.key.value === "id")?.val;
    expect(id?.toXDR("base64")).toBe(xdr.ScVal.scvSymbol("KE_MACHAK_LR2027").toXDR("base64"));
  });

  it("decodes what it encodes", () => {
    expect(decodeProduct(scValToNative(encodeProduct(product)))).toEqual(product);
  });

  it("decodes a policy, turning i128 and u64 into bigint and number", () => {
    expect(
      decodePolicy({
        id: 2n,
        farmer: "GBIYCJM4XWPTP4NDUR3V6LVZZYZSQKP37GK36LRSSU7PA3KUMWNSH5FZ",
        product: "KEEPER_1796296518",
        sum_insured: 1_000_000_000n,
        premium: 50_000_000n,
        max_payout: 500_000_000n,
        bought_at: 1_796_296_530n,
        settled: true,
        payout: 500_000_000n,
      }),
    ).toEqual({
      id: 2,
      farmer: "GBIYCJM4XWPTP4NDUR3V6LVZZYZSQKP37GK36LRSSU7PA3KUMWNSH5FZ",
      product: "KEEPER_1796296518",
      sumInsured: 1_000_000_000n,
      premium: 50_000_000n,
      maxPayout: 500_000_000n,
      boughtAt: 1_796_296_530,
      settled: true,
      payout: 500_000_000n,
    });
  });

  it("decodes a missing option as null", () => {
    expect(decodeProduct(null)).toBeNull();
    expect(decodePolicy(undefined)).toBeNull();
  });
});
