"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Signer } from "./chain";
import { appConfig } from "./config";
import { isPickerClosed } from "./errors";

/**
 * The connected wallet (docs/SCREENS.md, "Wallet"). Real builds use Stellar
 * Wallets Kit, loaded only when someone connects, so it never weighs on a
 * page's first load. The end-to-end build offers named test accounts instead.
 *
 * The browser keeps only the chosen wallet's id and public address, so a
 * reload does not ask again. Keys never pass through this app: the wallet
 * signs.
 */

const STORAGE_KEY = "cropvane.wallet";
const MOCK_WALLET = "mock";

interface Saved {
  walletId: string;
  address: string;
}

export interface WalletValue {
  /** False until the page is interactive and any saved wallet is restored. */
  ready: boolean;
  address: string | null;
  connecting: boolean;
  /** Set when the last connect attempt failed or was cancelled. */
  failed: boolean;
  /** Opens the wallet picker (real build). */
  connect(): Promise<void>;
  /** Connects a test account (end-to-end build only). */
  connectAs(address: string): void;
  disconnect(): void;
  signer: Signer | null;
}

type Kit = typeof import("@creit.tech/stellar-wallets-kit/sdk").StellarWalletsKit;
let kitPromise: Promise<Kit> | null = null;

function loadKit(): Promise<Kit> {
  kitPromise ??= (async () => {
    const [{ StellarWalletsKit }, freighter, xbull, albedo, lobstr, rabet, hana] = await Promise.all([
      import("@creit.tech/stellar-wallets-kit/sdk"),
      import("@creit.tech/stellar-wallets-kit/modules/freighter"),
      import("@creit.tech/stellar-wallets-kit/modules/xbull"),
      import("@creit.tech/stellar-wallets-kit/modules/albedo"),
      import("@creit.tech/stellar-wallets-kit/modules/lobstr"),
      import("@creit.tech/stellar-wallets-kit/modules/rabet"),
      import("@creit.tech/stellar-wallets-kit/modules/hana"),
    ]);
    StellarWalletsKit.init({
      modules: [
        new freighter.FreighterModule(),
        new xbull.xBullModule(),
        new albedo.AlbedoModule(),
        new lobstr.LobstrModule(),
        new rabet.RabetModule(),
        new hana.HanaModule(),
      ],
      // The kit's Networks values are the network passphrases.
      network: appConfig().passphrase as never,
    });
    return StellarWalletsKit;
  })();
  return kitPromise;
}

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const value = raw ? (JSON.parse(raw) as Partial<Saved>) : null;
    if (typeof value?.walletId === "string" && typeof value.address === "string" && /^G[A-Z2-7]{55}$/.test(value.address)) {
      return { walletId: value.walletId, address: value.address };
    }
  } catch {
    // No storage, or something unreadable in it: start disconnected.
  }
  return null;
}

const WalletContext = createContext<WalletValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [ready, setReady] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Restored after hydration, so the server and the first client render match.
    const restored = readSaved();
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      setSaved(restored);
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const remember = useCallback((next: Saved | null) => {
    setSaved(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Not remembering only means asking again after a reload.
    }
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setFailed(false);
    try {
      const kit = await loadKit();
      const { address } = await kit.authModal();
      remember({ walletId: kit.selectedModule.productId, address });
    } catch (error) {
      if (!isPickerClosed(error)) setFailed(true);
    } finally {
      setConnecting(false);
    }
  }, [remember]);

  const connectAs = useCallback((address: string) => {
    remember({ walletId: MOCK_WALLET, address });
  }, [remember]);

  const disconnect = useCallback(() => {
    if (saved && saved.walletId !== MOCK_WALLET) {
      void loadKit()
        .then((kit) => kit.disconnect())
        .catch(() => undefined);
    }
    remember(null);
  }, [saved, remember]);

  const signer = useMemo<Signer | null>(() => {
    if (!saved) return null;
    if (saved.walletId === MOCK_WALLET) {
      return { address: saved.address, signTransaction: (txXdr) => Promise.resolve(txXdr) };
    }
    return {
      address: saved.address,
      signTransaction: async (txXdr, opts) => {
        const kit = await loadKit();
        kit.setWallet(saved.walletId);
        const { signedTxXdr } = await kit.signTransaction(txXdr, opts);
        return signedTxXdr;
      },
    };
  }, [saved]);

  const value: WalletValue = {
    ready,
    address: saved?.address ?? null,
    connecting,
    failed,
    connect,
    connectAs,
    disconnect,
    signer,
  };
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletValue {
  const value = useContext(WalletContext);
  if (!value) throw new Error("useWallet() must be used inside <WalletProvider>");
  return value;
}
