"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Chain } from "./chain";
import { appConfig } from "./config";
import type { MockChain } from "./mock-chain";

declare global {
  interface Window {
    /** The end-to-end build's in-memory contracts, for the tests to move time and finalize seasons. */
    __cropvaneMock?: MockChain;
  }
}

/**
 * Provides the Chain. Its implementation is imported after the first render,
 * so the Stellar SDK (or the mock) is not part of any page's first load.
 */

const ChainContext = createContext<Chain | null>(null);

export function ChainProvider({ children }: { children: React.ReactNode }) {
  const [chain, setChain] = useState<Chain | null>(null);

  useEffect(() => {
    let live = true;
    const config = appConfig();
    const load = config.mock
      ? import("./mock-chain").then(({ mockChain }) => {
          window.__cropvaneMock ??= mockChain();
          return window.__cropvaneMock as Chain;
        })
      : import("./rpc-chain").then(({ rpcChain }) => rpcChain(config));
    void load.then((loaded) => {
      if (live) setChain(loaded);
    });
    return () => {
      live = false;
    };
  }, []);

  return <ChainContext.Provider value={chain}>{children}</ChainContext.Provider>;
}

/** The Chain, or null while it loads. */
export function useChain(): Chain | null {
  return useContext(ChainContext);
}
