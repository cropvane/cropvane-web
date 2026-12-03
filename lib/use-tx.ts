"use client";

import { useCallback, useState } from "react";
import type { TxResult, TxStage, WriteOptions } from "./chain";

export type TxState =
  | { status: "idle" }
  | { status: "active"; stage: TxStage }
  | { status: "done"; hash: string }
  | { status: "failed"; error: unknown };

/**
 * Runs one write at a time and tracks its stage for <TxStatus>. `run` resolves
 * to the write's value, or undefined when it failed (the error is in `state`).
 */
export function useTx() {
  const [state, setState] = useState<TxState>({ status: "idle" });

  const run = useCallback(async <T>(write: (options: WriteOptions) => Promise<TxResult<T>>): Promise<T | undefined> => {
    setState({ status: "active", stage: "preparing" });
    try {
      const result = await write({ onStage: (stage) => setState({ status: "active", stage }) });
      setState({ status: "done", hash: result.hash });
      return result.value;
    } catch (error) {
      setState({ status: "failed", error });
      return undefined;
    }
  }, []);

  const reset = useCallback(() => setState({ status: "idle" }), []);
  return { state, run, reset, busy: state.status === "active" };
}
