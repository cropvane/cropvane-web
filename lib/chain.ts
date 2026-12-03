import type { Policy, PoolState, Product } from "./cropvane";

/**
 * Everything the screens read from and write to the contracts. Screens use
 * this interface only: `rpc-chain.ts` implements it over Stellar RPC, and
 * `mock-chain.ts` in memory for the end-to-end tests.
 */

/** Signs a transaction envelope (base64 XDR) and returns the signed envelope. */
export type SignTransaction = (txXdr: string, opts: { networkPassphrase: string; address: string }) => Promise<string>;

export interface Signer {
  address: string;
  signTransaction: SignTransaction;
}

/** The visible states of a write (docs/SCREENS.md, "Transaction flow"). */
export type TxStage = "preparing" | "signing" | "submitted" | "confirmed";

export interface WriteOptions {
  onStage?: (stage: TxStage) => void;
}

export interface TxResult<T> {
  hash: string;
  value: T;
}

export interface Chain {
  /** Unix seconds, as the contracts compare against. */
  now(): Promise<number>;

  product(id: string): Promise<Product | null>;
  /** At most `limit` policies by id from 1, keeping those of `farmer`. */
  policiesOf(farmer: string, limit?: number): Promise<Policy[]>;
  pool(): Promise<PoolState>;
  sharesOf(address: string): Promise<bigint>;
  usdcBalance(address: string): Promise<bigint>;
  finalized(region: string, period: number): Promise<number | null>;
  policyAdmin(): Promise<string>;
  indexAdmin(): Promise<string>;
  isOracle(address: string): Promise<boolean>;

  buyPolicy(signer: Signer, product: string, sumInsured: bigint, options?: WriteOptions): Promise<TxResult<number>>;
  settle(signer: Signer, policyId: number, options?: WriteOptions): Promise<TxResult<null>>;
  /** Returns the shares minted. */
  deposit(signer: Signer, amount: bigint, options?: WriteOptions): Promise<TxResult<bigint>>;
  /** Returns the amount paid. */
  withdraw(signer: Signer, shares: bigint, options?: WriteOptions): Promise<TxResult<bigint>>;
  createProduct(signer: Signer, product: Product, options?: WriteOptions): Promise<TxResult<null>>;
  addOracle(signer: Signer, oracle: string, options?: WriteOptions): Promise<TxResult<null>>;
  removeOracle(signer: Signer, oracle: string, options?: WriteOptions): Promise<TxResult<null>>;
}

/** The most policy ids `policiesOf` reads by default (docs/SCREENS.md). */
export const POLICY_SCAN_LIMIT = 1_000;
