import { describe, expect, it } from "vitest";
import {
  ContractError,
  WalletRejectedError,
  contractCode,
  errorMessage,
  isPickerClosed,
} from "@/lib/errors";
import messages from "@/messages/en.json";

describe("contract errors", () => {
  it("reads the code out of a host error", () => {
    expect(contractCode(new Error('HostError: Error(Contract, #4)\n\nEvent log...'))).toBe(4);
    expect(contractCode(new Error("Error(WasmVm, InvalidAction)"))).toBeUndefined();
  });

  it("has a message for every code of every contract", () => {
    const counts = { index: 12, pool: 10, policy: 12 } as const;
    for (const [contract, count] of Object.entries(counts)) {
      for (let code = 1; code <= count; code++) {
        const message = errorMessage(new ContractError(contract as keyof typeof counts, code));
        expect(message, `${contract} ${String(code)}`).not.toMatch(/Something went wrong/);
      }
    }
  });

  it("names the contract, since codes repeat across contracts", () => {
    expect(errorMessage(new ContractError("policy", 4))).toBe(messages.errors.policy["4"]);
    expect(errorMessage(new ContractError("pool", 4))).toBe(messages.errors.pool["4"]);
  });

  it("explains a declined signature, a network failure and anything else", () => {
    expect(errorMessage(new WalletRejectedError())).toBe(messages.errors.walletRejected);
    expect(errorMessage(new TypeError("Failed to fetch"))).toBe(messages.errors.network);
    expect(errorMessage(new Error("Account not found: GABC"))).toBe(messages.errors.accountNotFound);
    expect(errorMessage(new Error("odd"))).toBe("Something went wrong: odd");
    expect(errorMessage(new ContractError("pool", 99))).toMatch(/^Something went wrong: pool contract error 99/);
  });
});

describe("wallet picker", () => {
  it("treats closing the picker as a choice, not a failure", () => {
    expect(isPickerClosed({ code: -1, message: "The user closed the modal." })).toBe(true);
  });

  it("still reports real connection failures", () => {
    expect(isPickerClosed({ code: -3, message: "Wallet is locked" })).toBe(false);
    expect(isPickerClosed(new Error("network down"))).toBe(false);
    expect(isPickerClosed(undefined)).toBe(false);
  });
});
