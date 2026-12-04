import messages from "@/messages/en.json";

/**
 * Failures a screen can show. Contract errors carry the contract they came
 * from, because each contract numbers its errors from 1 (docs/SCREENS.md,
 * "Contract errors").
 */

export type ContractName = "index" | "pool" | "policy";

export class ContractError extends Error {
  readonly contract: ContractName;
  readonly code: number;

  constructor(contract: ContractName, code: number) {
    super(`${contract} contract error ${String(code)}`);
    this.name = "ContractError";
    this.contract = contract;
    this.code = code;
  }
}

/** The wallet declined or failed to sign; nothing was sent. */
export class WalletRejectedError extends Error {
  constructor() {
    super("The wallet did not sign.");
    this.name = "WalletRejectedError";
  }
}

/** Reads `Error(Contract, #N)` out of a simulation or submission failure. */
export function contractCode(error: unknown): number | undefined {
  const text = error instanceof Error ? error.message : String(error);
  const match = /Error\(Contract, #(\d+)\)/.exec(text);
  return match ? Number(match[1]) : undefined;
}

/** The plain-words message for any failure of a contract call. */
export function errorMessage(error: unknown): string {
  if (error instanceof WalletRejectedError) return messages.errors.walletRejected;
  if (error instanceof ContractError) {
    const table: Record<string, string> = messages.errors[error.contract];
    return table[String(error.code)] ?? messages.errors.unknown.replace("{message}", error.message);
  }
  const text = error instanceof Error ? error.message : String(error);
  if (/Account not found/.test(text)) return messages.errors.accountNotFound;
  if (/fetch failed|Failed to fetch|NetworkError|ECONNREFUSED|timeout/i.test(text)) return messages.errors.network;
  return messages.errors.unknown.replace("{message}", text);
}

/**
 * True when the person closed the wallet picker themselves. Stellar Wallets
 * Kit rejects `authModal()` with `{ code: -1 }` then; that is a choice, not a
 * failure, so no error is shown.
 */
export function isPickerClosed(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === -1
  );
}
