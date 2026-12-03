"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { appConfig } from "@/lib/config";
import { MOCK_ACCOUNT_NAMES } from "@/lib/mock-accounts";
import { useWallet } from "@/lib/wallet";
import messages from "@/messages/en.json";

const LINKS = [
  { href: "/products", label: messages.nav.products },
  { href: "/policies", label: messages.nav.policies },
  { href: "/pool", label: messages.nav.pool },
  { href: "/admin", label: messages.nav.admin },
] as const;

export const shortAddress = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`;

function WalletButton() {
  const wallet = useWallet();
  const button =
    "min-h-11 rounded-[6px] px-4 font-bold disabled:opacity-60";

  if (!wallet.ready) return <span className="min-h-11" aria-hidden="true" />;

  if (wallet.address) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-sm"
          title={messages.wallet.connected.replace("{address}", wallet.address).replace("{network}", "testnet")}
        >
          <span className="font-bold">{shortAddress(wallet.address)}</span>{" "}
          <span className="text-soil-muted">testnet</span>
        </span>
        <button type="button" className={`${button} border border-line`} onClick={wallet.disconnect}>
          {messages.wallet.disconnect}
        </button>
      </div>
    );
  }

  if (appConfig().mock) {
    return (
      <details className="relative">
        <summary className={`${button} flex cursor-pointer items-center bg-rain text-on-rain`}>
          {messages.wallet.connect}
        </summary>
        <div className="absolute right-0 z-10 mt-2 flex w-60 flex-col gap-1 rounded-[10px] border border-line bg-surface p-2 shadow">
          <p className="px-2 text-sm text-soil-muted">{messages.wallet.testAccounts}</p>
          {Object.entries(MOCK_ACCOUNT_NAMES).map(([address, name]) => (
            <button
              key={address}
              type="button"
              className="min-h-11 rounded-[6px] px-2 text-left hover:bg-field"
              onClick={() => wallet.connectAs(address)}
            >
              {name} <span className="text-sm text-soil-muted">{shortAddress(address)}</span>
            </button>
          ))}
        </div>
      </details>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        className={`${button} bg-rain text-on-rain`}
        disabled={wallet.connecting}
        onClick={() => void wallet.connect()}
      >
        {wallet.connecting ? messages.wallet.connecting : messages.wallet.connect}
      </button>
      {wallet.failed ? (
        <p role="alert" className="text-sm text-danger">
          {messages.wallet.failed}
        </p>
      ) : null}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-xl font-bold text-rain">
          {messages.site.name}
        </Link>
        <nav aria-label={messages.nav.label} className="order-3 w-full sm:order-2 sm:w-auto">
          <ul className="flex flex-wrap gap-1">
            {LINKS.map((link) => {
              const current = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-[6px] px-3 ${current ? "bg-field font-bold" : "hover:bg-field"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="order-2 sm:order-3">
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
