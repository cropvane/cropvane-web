"use client";

import { ChainProvider } from "@/lib/chain-context";
import { WalletProvider } from "@/lib/wallet";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WalletProvider>
      <ChainProvider>{children}</ChainProvider>
    </WalletProvider>
  );
}
