"use client";

import { useCallback, useEffect, useState } from "react";
import type { Chain } from "./chain";
import { useChain } from "./chain-context";

export type Load<T> =
  | { status: "loading" }
  | { status: "failed"; error: unknown }
  | { status: "ready"; data: T };

/**
 * Reads from the chain once it is available and again whenever `deps` change
 * or `reload` is called. Stale answers from an earlier call are dropped.
 */
export function useLoad<T>(read: (chain: Chain) => Promise<T>, deps: readonly unknown[]) {
  const chain = useChain();
  const [state, setState] = useState<Load<T>>({ status: "loading" });
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!chain) return;
    let live = true;
    void read(chain).then(
      (data) => live && setState({ status: "ready", data }),
      (error: unknown) => live && setState({ status: "failed", error }),
    );
    return () => {
      live = false;
    };
    // `read` is recreated every render; `deps` says when its inputs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chain, round, ...deps]);

  const reload = useCallback(() => setRound((r) => r + 1), []);
  return { state, reload };
}
