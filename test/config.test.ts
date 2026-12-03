import { describe, expect, it } from "vitest";
import { readAppConfig } from "@/lib/config";

const env = {
  NEXT_PUBLIC_POLICY_ID: "CBC4IS7EFMFIBRDNYMV4BFKQMP4P4NPXYQYL3PVQMALIF7VNCMXOQI7E",
  NEXT_PUBLIC_POOL_ID: "CBNITB33NZ3M7YLP5GB44IYEB76YZLCQDV33CEVXUT7AELAMNEVGX76N",
  NEXT_PUBLIC_INDEX_ID: "CCTUCYF6ABAMA7JDDLT44F6I27O6PQCKUXSQNDOZ4INUDK7TLZHFORRQ",
  NEXT_PUBLIC_USDC_ID: "CDR4YVA35GUPPNST5K2NDIL2GUHR273UTXOFABP4X4SRZCQTBO5NTN5Q",
};

describe("readAppConfig", () => {
  it("reads the contract ids and defaults to no oracles and the real contracts", () => {
    expect(readAppConfig(env)).toMatchObject({
      network: "testnet",
      policyId: env.NEXT_PUBLIC_POLICY_ID,
      usdcId: env.NEXT_PUBLIC_USDC_ID,
      oracleUrls: [],
      mock: false,
    });
  });

  it("refuses a missing or malformed contract id, naming the variable", () => {
    expect(() => readAppConfig({ ...env, NEXT_PUBLIC_POOL_ID: undefined })).toThrow(/NEXT_PUBLIC_POOL_ID/);
    expect(() => readAppConfig({ ...env, NEXT_PUBLIC_INDEX_ID: "GABC" })).toThrow(/NEXT_PUBLIC_INDEX_ID/);
  });

  it("splits oracle URLs, trims slashes, and allows http only on localhost", () => {
    const config = readAppConfig({ ...env, NEXT_PUBLIC_ORACLE_URLS: "https://a.example.org/, http://localhost:8080" });
    expect(config.oracleUrls).toEqual(["https://a.example.org", "http://localhost:8080"]);
    expect(() => readAppConfig({ ...env, NEXT_PUBLIC_ORACLE_URLS: "http://a.example.org" })).toThrow(/https/);
    expect(() => readAppConfig({ ...env, NEXT_PUBLIC_ORACLE_URLS: "nope" })).toThrow(/not a URL/);
  });

  it("turns on the mock build only for exactly 1", () => {
    expect(readAppConfig({ ...env, NEXT_PUBLIC_CROPVANE_MOCK: "1" }).mock).toBe(true);
    expect(readAppConfig({ ...env, NEXT_PUBLIC_CROPVANE_MOCK: "true" }).mock).toBe(false);
  });
});
