"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useId, useState } from "react";
import { LoadState } from "@/components/LoadState";
import { ProductTerms } from "@/components/ProductTerms";
import { TxStatus } from "@/components/TxStatus";
import { useChain } from "@/lib/chain-context";
import { buyProblem, quote, saleState } from "@/lib/cropvane";
import { formatAmount, formatRainfall, parseAmount } from "@/lib/format";
import { fill, regionName } from "@/lib/text";
import { useLoad } from "@/lib/use-load";
import { useTx } from "@/lib/use-tx";
import { useWallet } from "@/lib/wallet";
import messages from "@/messages/en.json";

const t = messages.buy;
const usdc = (amount: bigint) => formatAmount(amount, messages.common.usdc);

export default function BuyPage() {
  const { id } = useParams<{ id: string }>();
  const chain = useChain();
  const wallet = useWallet();
  const tx = useTx();
  const inputId = useId();
  const [input, setInput] = useState("100");
  const [boughtId, setBoughtId] = useState<number | null>(null);

  const { state, reload } = useLoad(
    async (c) => {
      const [product, now, pool, balance] = await Promise.all([
        c.product(id),
        c.now(),
        c.pool(),
        wallet.address ? c.usdcBalance(wallet.address) : Promise.resolve(null),
      ]);
      return { product, now, pool, balance };
    },
    [id, wallet.address],
  );

  if (state.status !== "ready") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <LoadState state={state} onRetry={reload} />
      </main>
    );
  }
  const { product, now, pool, balance } = state.data;
  if (!product) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p>{t.notFound}</p>
        <Link href="/products" className="text-rain underline underline-offset-4">
          {t.back}
        </Link>
      </main>
    );
  }

  const sumInsured = parseAmount(input);
  const q = sumInsured === null ? null : quote(product, sumInsured);
  const problem = sumInsured === null ? null : buyProblem(product, sumInsured, now, pool.freeLiquidity);
  const lowBalance = q !== null && balance !== null && balance < q.premium;
  const closed = saleState(product, now) !== "onSale";
  const canBuy = !closed && q !== null && problem === null && !lowBalance && wallet.signer !== null && !tx.busy;

  const buy = async () => {
    if (!chain || !wallet.signer || sumInsured === null) return;
    const signer = wallet.signer;
    const policyId = await tx.run((options) => chain.buyPolicy(signer, product.id, sumInsured, options));
    if (policyId !== undefined) {
      setBoughtId(policyId);
      reload();
    }
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6">
      <Link href="/products" className="text-rain underline underline-offset-4">
        {t.back}
      </Link>
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold">{regionName(product.region)}</h1>
        <ProductTerms product={product} />
      </div>

      {closed ? (
        <p className="font-bold">{t.closed}</p>
      ) : (
        <form
          className="flex flex-col gap-5 rounded-[10px] border border-line bg-surface p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void buy();
          }}
        >
          <div className="flex flex-col gap-1">
            <label htmlFor={inputId} className="font-bold">
              {t.sumInsured}
            </label>
            <input
              id={inputId}
              inputMode="decimal"
              autoComplete="off"
              className="min-h-11 max-w-xs rounded-[6px] border border-line bg-field px-3 text-lg"
              value={input}
              aria-describedby={`${inputId}-help`}
              aria-invalid={sumInsured === null}
              onChange={(event) => {
                setInput(event.target.value);
                tx.reset();
              }}
            />
            <p id={`${inputId}-help`} className="text-sm text-soil-muted">
              {sumInsured === null ? t.invalid : t.sumInsuredHelp}
            </p>
          </div>

          {q ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              <dt>{t.premium}</dt>
              <dd className="font-bold" data-testid="premium">
                {usdc(q.premium)}
              </dd>
              <dt>{t.maxPayout}</dt>
              <dd className="font-bold">{usdc(q.maxPayout)}</dd>
              <dt className="text-soil-muted">{fill(t.ifDrought, { trigger: formatRainfall(product.droughtTriggerMmX10) })}</dt>
              <dd>{usdc(q.droughtPayout)}</dd>
              <dt className="text-soil-muted">{fill(t.ifFlood, { trigger: formatRainfall(product.floodTriggerMmX10) })}</dt>
              <dd>{usdc(q.floodPayout)}</dd>
            </dl>
          ) : null}

          <p className="max-w-[70ch] rounded-[10px] border border-drought/40 bg-drought/10 px-5 py-4">{messages.home.basisRisk}</p>

          {balance !== null ? <p>{fill(t.balance, { balance: usdc(balance) })}</p> : null}
          {problem ? <p className="text-danger">{t.problems[problem]}</p> : null}
          {lowBalance ? <p className="text-danger">{t.lowBalance}</p> : null}
          {!wallet.address ? <p>{messages.wallet.needed}</p> : null}

          <button
            type="submit"
            disabled={!canBuy}
            className="min-h-11 self-start rounded-[6px] bg-rain px-5 font-bold text-on-rain disabled:opacity-50"
          >
            {fill(t.submit, { premium: q ? usdc(q.premium) : "" })}
          </button>
          <TxStatus state={tx.state} done={boughtId === null ? undefined : fill(t.done, { id: boughtId })} />
          {boughtId !== null && tx.state.status === "done" ? (
            <Link href="/policies" className="text-rain underline underline-offset-4">
              {t.seePolicies}
            </Link>
          ) : null}
        </form>
      )}
    </main>
  );
}
