import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  Keypair,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { type Chain, POLICY_SCAN_LIMIT, type Signer, type TxResult, type WriteOptions } from "./chain";
import type { AppConfig } from "./config";
import type { Policy, PoolState, Product } from "./cropvane";
import { ContractError, type ContractName, WalletRejectedError, contractCode } from "./errors";

/**
 * The Chain over Stellar RPC. Reads simulate from a throwaway account and need
 * no wallet. Writes are prepared by RPC (footprint, fees and the signer's auth
 * entry, satisfied because the signer is the source account), signed by the
 * wallet, sent, and followed until the ledger includes them.
 */

// ---- encoding (exported for tests) ----------------------------------------

const u32 = (n: number) => nativeToScVal(n, { type: "u32" });
const u64 = (n: number | bigint) => nativeToScVal(BigInt(n), { type: "u64" });
const i128 = (n: bigint) => nativeToScVal(n, { type: "i128" });
const symbol = (s: string) => nativeToScVal(s, { type: "symbol" });
const address = (a: string) => new Address(a).toScVal();

/** A contract struct: a map whose keys the host requires in sorted order. */
function struct(fields: Record<string, xdr.ScVal>): xdr.ScVal {
  return xdr.ScVal.scvMap(
    Object.keys(fields)
      .sort()
      .map((key) => new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val: fields[key] as xdr.ScVal })),
  );
}

export function encodeProduct(p: Product): xdr.ScVal {
  return struct({
    id: symbol(p.id),
    region: symbol(p.region),
    period: u32(p.period),
    season_start: u64(p.seasonStart),
    season_end: u64(p.seasonEnd),
    drought_trigger_mm_x10: u32(p.droughtTriggerMmX10),
    drought_payout_bps: u32(p.droughtPayoutBps),
    flood_trigger_mm_x10: u32(p.floodTriggerMmX10),
    flood_payout_bps: u32(p.floodPayoutBps),
    premium_bps: u32(p.premiumBps),
  });
}

type Native = Record<string, unknown>;
const num = (v: unknown) => Number(v as number | bigint);
const big = (v: unknown) => BigInt(v as number | bigint);

export function decodeProduct(raw: unknown): Product | null {
  if (raw === null || raw === undefined) return null;
  const v = raw as Native;
  return {
    id: String(v.id),
    region: String(v.region),
    period: num(v.period),
    seasonStart: num(v.season_start),
    seasonEnd: num(v.season_end),
    droughtTriggerMmX10: num(v.drought_trigger_mm_x10),
    droughtPayoutBps: num(v.drought_payout_bps),
    floodTriggerMmX10: num(v.flood_trigger_mm_x10),
    floodPayoutBps: num(v.flood_payout_bps),
    premiumBps: num(v.premium_bps),
  };
}

export function decodePolicy(raw: unknown): Policy | null {
  if (raw === null || raw === undefined) return null;
  const v = raw as Native;
  return {
    id: num(v.id),
    farmer: String(v.farmer),
    product: String(v.product),
    sumInsured: big(v.sum_insured),
    premium: big(v.premium),
    maxPayout: big(v.max_payout),
    boughtAt: num(v.bought_at),
    settled: Boolean(v.settled),
    payout: big(v.payout),
  };
}

// ---- RPC ------------------------------------------------------------------

const POLL_MS = 1_000;
const POLL_LIMIT = 40;

export function rpcChain(config: AppConfig, server?: rpc.Server): Chain {
  const rpcServer = server ?? new rpc.Server(config.rpcUrl);
  const passphrase = config.passphrase;
  const contracts: Record<ContractName | "usdc", Contract> = {
    policy: new Contract(config.policyId),
    pool: new Contract(config.poolId),
    index: new Contract(config.indexId),
    usdc: new Contract(config.usdcId),
  };
  // Any well-formed account can be the source of a read-only simulation.
  const reader = new Account(Keypair.random().publicKey(), "0");

  const fail = (name: ContractName | "usdc", error: unknown): Error => {
    const code = contractCode(error);
    if (code !== undefined && name !== "usdc") return new ContractError(name, code);
    return error instanceof Error ? error : new Error(String(error));
  };

  async function read(name: ContractName | "usdc", method: string, ...args: xdr.ScVal[]): Promise<unknown> {
    const tx = new TransactionBuilder(reader, { fee: BASE_FEE, networkPassphrase: passphrase })
      .addOperation(contracts[name].call(method, ...args))
      .setTimeout(30)
      .build();
    const sim = await rpcServer.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim)) throw fail(name, sim.error);
    const retval = sim.result?.retval;
    return retval ? scValToNative(retval) : null;
  }

  async function write<T>(
    signer: Signer,
    name: ContractName,
    method: string,
    args: xdr.ScVal[],
    decode: (value: unknown) => T,
    options: WriteOptions = {},
  ): Promise<TxResult<T>> {
    options.onStage?.("preparing");
    let prepared;
    try {
      const source = await rpcServer.getAccount(signer.address);
      const tx = new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: passphrase })
        .addOperation(contracts[name].call(method, ...args))
        .setTimeout(120)
        .build();
      prepared = await rpcServer.prepareTransaction(tx);
    } catch (error) {
      throw fail(name, error);
    }

    options.onStage?.("signing");
    let signedXdr: string;
    try {
      signedXdr = await signer.signTransaction(prepared.toXDR(), { networkPassphrase: passphrase, address: signer.address });
    } catch {
      throw new WalletRejectedError();
    }

    const signed = TransactionBuilder.fromXDR(signedXdr, passphrase);
    const sent = await rpcServer.sendTransaction(signed);
    if (sent.status === "ERROR") throw fail(name, new Error(`submission refused: ${JSON.stringify(sent.errorResult)}`));
    options.onStage?.("submitted");

    for (let attempt = 0; attempt < POLL_LIMIT; attempt++) {
      const got = await rpcServer.getTransaction(sent.hash);
      if (got.status === rpc.Api.GetTransactionStatus.SUCCESS) {
        options.onStage?.("confirmed");
        const value = got.returnValue ? scValToNative(got.returnValue) : null;
        return { hash: sent.hash, value: decode(value) };
      }
      if (got.status === rpc.Api.GetTransactionStatus.FAILED) {
        throw fail(name, new Error(`transaction ${sent.hash} failed: ${JSON.stringify(got.resultXdr)}`));
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    }
    throw new Error(`transaction ${sent.hash} was not confirmed in time; check it in an explorer`);
  }

  const none = () => null;

  return {
    now: () => Promise.resolve(Math.floor(Date.now() / 1000)),

    product: async (id) => decodeProduct(await read("policy", "get_product", symbol(id))),

    policiesOf: async (farmer, limit = POLICY_SCAN_LIMIT) => {
      const found: Policy[] = [];
      for (let id = 1; id <= limit; id++) {
        const policy = decodePolicy(await read("policy", "get_policy", u64(id)));
        if (!policy) break;
        if (policy.farmer === farmer) found.push(policy);
      }
      return found;
    },

    pool: async (): Promise<PoolState> => {
      const [totalAssets, totalShares, reserved, freeLiquidity] = await Promise.all(
        ["total_assets", "total_shares", "reserved", "free_liquidity"].map((m) => read("pool", m)),
      );
      return {
        totalAssets: big(totalAssets),
        totalShares: big(totalShares),
        reserved: big(reserved),
        freeLiquidity: big(freeLiquidity),
      };
    },
    sharesOf: async (a) => big(await read("pool", "shares_of", address(a))),
    usdcBalance: async (a) => big(await read("usdc", "balance", address(a))),
    finalized: async (region, period) => {
      const value = await read("index", "finalized", symbol(region), u32(period));
      return value === null || value === undefined ? null : num(value);
    },
    policyAdmin: async () => String(await read("policy", "admin")),
    indexAdmin: async () => String(await read("index", "admin")),
    isOracle: async (a) => Boolean(await read("index", "is_oracle", address(a))),

    buyPolicy: (signer, product, sumInsured, options) =>
      write(signer, "policy", "buy_policy", [address(signer.address), symbol(product), i128(sumInsured)], num, options),
    settle: (signer, policyId, options) => write(signer, "policy", "settle", [u64(policyId)], none, options),
    deposit: (signer, amount, options) =>
      write(signer, "pool", "deposit", [address(signer.address), i128(amount)], big, options),
    withdraw: (signer, shares, options) =>
      write(signer, "pool", "withdraw", [address(signer.address), i128(shares)], big, options),
    createProduct: (signer, product, options) =>
      write(signer, "policy", "create_product", [encodeProduct(product)], none, options),
    addOracle: (signer, oracle, options) => write(signer, "index", "add_oracle", [address(oracle)], none, options),
    removeOracle: (signer, oracle, options) => write(signer, "index", "remove_oracle", [address(oracle)], none, options),
  };
}
