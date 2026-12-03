"use client";

import { useState } from "react";
import { AmountField } from "@/components/AmountField";
import { LoadState } from "@/components/LoadState";
import { TxStatus } from "@/components/TxStatus";
import { useChain } from "@/lib/chain-context";
import { sharesFor, sharesValue, utilizationBps } from "@/lib/cropvane";
import { formatAmount, formatBps, parseAmount } from "@/lib/format";
import { fill } from "@/lib/text";
import { useLoad } from "@/lib/use-load";
import { useTx } from "@/lib/use-tx";
import { useWallet } from "@/lib/wallet";
import messages from "@/messages/en.json";

const t = messages.pool;
const usdc = (amount: bigint) => formatAmount(amount, messages.common.usdc);
const card = "flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-5";
const submit = "min-h-11 self-start rounded-[6px] bg-rain px-5 font-bold text-on-rain disabled:opacity-50";

export default function PoolPage() {
  const chain = useChain();
  const wallet = useWallet();
  const depositTx = useTx();
  const withdrawTx = useTx();
  const [depositInput, setDepositInput] = useState("");
  const [withdrawInput, setWithdrawInput] = useState("");
  const [minted, setMinted] = useState<bigint | null>(null);
  const [paid, setPaid] = useState<bigint | null>(null);

  const { state, reload } = useLoad(
    async (c) => {
      const [pool, shares, balance] = await Promise.all([
        c.pool(),
        wallet.address ? c.sharesOf(wallet.address) : Promise.resolve(0n),
        wallet.address ? c.usdcBalance(wallet.address) : Promise.resolve(null),
      ]);
      return { pool, shares, balance };
    },
    [wallet.address],
  );

  if (state.status !== "ready") {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <LoadState state={state} onRetry={reload} />
      </main>
    );
  }
  const { pool, shares, balance } = state.data;
  const value = sharesValue(pool, shares);
  const withdrawable = value < pool.freeLiquidity ? value : pool.freeLiquidity;

  const depositAmount = parseAmount(depositInput);
  const depositLow = depositAmount !== null && balance !== null && depositAmount > balance;
  const withdrawAll = withdrawInput === "all";
  const withdrawAmount = withdrawAll ? value : parseAmount(withdrawInput);
  const withdrawShares = withdrawAll ? shares : withdrawAmount === null ? null : sharesFor(pool, withdrawAmount);
  const withdrawTooMuch = withdrawAmount !== null && withdrawAmount > withdrawable;

  const deposit = async () => {
    if (!chain || !wallet.signer || depositAmount === null) return;
    const signer = wallet.signer;
    const result = await depositTx.run((options) => chain.deposit(signer, depositAmount, options));
    if (result !== undefined) {
      setMinted(result);
      setDepositInput("");
      reload();
    }
  };
  const withdraw = async () => {
    if (!chain || !wallet.signer || withdrawShares === null) return;
    const signer = wallet.signer;
    const result = await withdrawTx.run((options) => chain.withdraw(signer, withdrawShares, options));
    if (result !== undefined) {
      setPaid(result);
      setWithdrawInput("");
      reload();
    }
  };

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">{t.title}</h1>
        <p className="max-w-[62ch] text-lg">{t.lead}</p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [t.totalAssets, usdc(pool.totalAssets), "total-assets"],
          [t.reserved, usdc(pool.reserved), "reserved"],
          [t.free, usdc(pool.freeLiquidity), "free"],
          [t.utilization, formatBps(utilizationBps(pool)), "utilization"],
        ].map(([label, shown, testId]) => (
          <div key={testId} className="flex flex-col gap-1 rounded-[10px] border border-line bg-surface p-4">
            <dt className="text-sm text-soil-muted">{label}</dt>
            <dd className="font-display text-2xl font-bold" data-testid={testId}>
              {shown}
            </dd>
          </div>
        ))}
      </dl>

      {!wallet.address ? (
        <p>{t.connect}</p>
      ) : (
        <>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            <dt>{t.yourShares}</dt>
            <dd className="font-bold" data-testid="your-shares">
              {formatAmount(shares)}
            </dd>
            <dt>{t.yourValue}</dt>
            <dd className="font-bold" data-testid="your-value">
              {usdc(value)}
            </dd>
          </dl>
          <div className="grid gap-4 md:grid-cols-2">
            <form
              aria-labelledby="deposit-title"
              className={card}
              onSubmit={(event) => {
                event.preventDefault();
                void deposit();
              }}
            >
              <h2 id="deposit-title" className="text-2xl font-bold">
                {t.depositTitle}
              </h2>
              <AmountField
                label={t.depositAmount}
                value={depositInput}
                onChange={(v) => {
                  setDepositInput(v);
                  depositTx.reset();
                }}
                invalid={depositInput !== "" && (depositAmount === null || depositLow)}
                help={
                  depositInput !== "" && depositAmount === null
                    ? t.invalid
                    : depositLow && balance !== null
                      ? fill(t.lowBalance, { balance: usdc(balance) })
                      : fill(t.balance, { balance: balance === null ? "" : usdc(balance) })
                }
              />
              <button
                type="submit"
                className={submit}
                disabled={depositAmount === null || depositAmount <= 0n || depositLow || depositTx.busy}
              >
                {fill(t.depositSubmit, { amount: depositAmount ? usdc(depositAmount) : "" })}
              </button>
              <TxStatus
                state={depositTx.state}
                done={minted === null ? undefined : fill(t.depositDone, { shares: formatAmount(minted) })}
              />
            </form>

            <form
              aria-labelledby="withdraw-title"
              className={card}
              onSubmit={(event) => {
                event.preventDefault();
                void withdraw();
              }}
            >
              <h2 id="withdraw-title" className="text-2xl font-bold">
                {t.withdrawTitle}
              </h2>
              <AmountField
                label={t.withdrawAmount}
                value={withdrawAll ? formatAmount(value) : withdrawInput}
                onChange={(v) => {
                  setWithdrawInput(v);
                  withdrawTx.reset();
                }}
                invalid={withdrawInput !== "" && (withdrawAmount === null || withdrawTooMuch)}
                help={
                  withdrawInput !== "" && withdrawAmount === null
                    ? t.invalid
                    : withdrawTooMuch
                      ? fill(t.tooMuch, { amount: usdc(withdrawable) })
                      : t.withdrawHelp
                }
              />
              <button
                type="button"
                className="min-h-11 self-start rounded-[6px] border border-line px-4 font-bold"
                disabled={shares === 0n}
                onClick={() => {
                  setWithdrawInput("all");
                  withdrawTx.reset();
                }}
              >
                {t.withdrawAll}
              </button>
              <button
                type="submit"
                className={submit}
                disabled={
                  withdrawShares === null || withdrawShares <= 0n || withdrawTooMuch || withdrawTx.busy
                }
              >
                {fill(t.withdrawSubmit, { amount: withdrawAmount ? usdc(withdrawAmount) : "" })}
              </button>
              <TxStatus
                state={withdrawTx.state}
                done={paid === null ? undefined : fill(t.withdrawDone, { amount: usdc(paid) })}
              />
            </form>
          </div>
        </>
      )}
    </main>
  );
}
