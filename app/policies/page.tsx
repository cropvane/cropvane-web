"use client";

import Link from "next/link";
import { LoadState } from "@/components/LoadState";
import { RainGauge } from "@/components/RainGauge";
import { TxStatus } from "@/components/TxStatus";
import type { Chain } from "@/lib/chain";
import { useChain } from "@/lib/chain-context";
import { appConfig } from "@/lib/config";
import { type Policy, type Product, payoutFor, saleState } from "@/lib/cropvane";
import { formatAmount, formatDate, formatRainfall } from "@/lib/format";
import { rainfallSoFar } from "@/lib/oracles";
import { fill, regionName } from "@/lib/text";
import { useLoad } from "@/lib/use-load";
import { useTx } from "@/lib/use-tx";
import { useWallet } from "@/lib/wallet";
import messages from "@/messages/en.json";

const t = messages.policies;
const usdc = (amount: bigint) => formatAmount(amount, messages.common.usdc);

interface Row {
  policy: Policy;
  product: Product;
  final: number | null;
  soFar: number | null;
}

async function loadRows(chain: Chain, farmer: string): Promise<{ rows: Row[]; now: number }> {
  const [policies, now] = await Promise.all([chain.policiesOf(farmer), chain.now()]);
  const products = new Map<string, Product | null>();
  for (const id of new Set(policies.map((p) => p.product))) products.set(id, await chain.product(id));
  const rows = await Promise.all(
    policies.map(async (policy): Promise<Row | null> => {
      const product = products.get(policy.product);
      if (!product) return null;
      const final = await chain.finalized(product.region, product.period);
      const soFar =
        final === null && saleState(product, now) !== "onSale"
          ? await rainfallSoFar(appConfig().oracleUrls, product.region, product.period)
          : null;
      return { policy, product, final, soFar };
    }),
  );
  return { rows: rows.filter((r): r is Row => r !== null).reverse(), now };
}

function PolicyCard({ row, now, onSettled }: { row: Row; now: number; onSettled: () => void }) {
  const chain = useChain();
  const wallet = useWallet();
  const tx = useTx();
  const { policy, product, final, soFar } = row;
  const sale = saleState(product, now);
  const due = final === null ? null : payoutFor(product, policy.sumInsured, final);
  const canSettle = !policy.settled && sale === "ended" && final !== null;

  const settle = async () => {
    if (!chain || !wallet.signer) return;
    const signer = wallet.signer;
    const done = await tx.run((options) => chain.settle(signer, policy.id, options));
    if (done !== undefined) onSettled();
  };

  let status: string;
  if (policy.settled) status = policy.payout > 0n ? fill(t.settledPaid, { amount: usdc(policy.payout) }) : t.settledNone;
  else if (sale === "onSale") status = fill(t.beforeSeason, { date: formatDate(product.seasonStart) });
  else if (sale === "inSeason") status = fill(t.inSeason, { date: formatDate(product.seasonEnd - 1) });
  else if (due === null) status = t.awaitingIndex;
  else status = due > 0n ? fill(t.due, { amount: usdc(due) }) : t.noneDue;

  const rainfall =
    final !== null
      ? fill(t.final, { rainfall: formatRainfall(final) })
      : soFar !== null
        ? fill(t.soFar, { rainfall: formatRainfall(soFar) })
        : t.notMeasured;

  return (
    <li
      className="grid gap-6 rounded-[10px] border border-line bg-surface p-5 md:grid-cols-[1fr_240px]"
      aria-labelledby={`policy-${String(policy.id)}`}
    >
      <div className="flex flex-col gap-3">
        <div>
          <h2 id={`policy-${String(policy.id)}`} className="text-2xl font-bold">
            {regionName(product.region)}
          </h2>
          <p className="text-soil-muted">{fill(t.policy, { id: policy.id })}</p>
        </div>
        <p>{fill(t.covered, { amount: usdc(policy.sumInsured), premium: usdc(policy.premium) })}</p>
        <p>{rainfall}</p>
        <p className="font-bold" data-testid={`policy-${String(policy.id)}-status`}>
          {status}
        </p>
        {canSettle ? (
          <div className="flex flex-col items-start gap-2">
            <button
              type="button"
              className="min-h-11 rounded-[6px] bg-rain px-5 font-bold text-on-rain disabled:opacity-50"
              disabled={!wallet.signer || tx.busy}
              onClick={() => void settle()}
            >
              {t.settle}
            </button>
            <p className="text-sm text-soil-muted">{t.settleHelp}</p>
          </div>
        ) : null}
        <TxStatus state={tx.state} done={t.settleDone} />
      </div>
      <RainGauge
        droughtMmX10={product.droughtTriggerMmX10}
        floodMmX10={product.floodTriggerMmX10}
        label={fill(t.gaugeLabel, { id: policy.id })}
        {...((final ?? soFar) === null ? {} : { rainfallMmX10: (final ?? soFar) as number })}
      />
    </li>
  );
}

export default function PoliciesPage() {
  const wallet = useWallet();
  const address = wallet.address;
  const { state, reload } = useLoad(
    (chain) => (address ? loadRows(chain, address) : Promise.resolve({ rows: [], now: 0 })),
    [address],
  );

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold">{t.title}</h1>
      {!wallet.ready ? null : !address ? (
        <p>{t.connect}</p>
      ) : (
        <>
          <LoadState state={state} onRetry={reload} />
          {state.status === "ready" ? (
            state.data.rows.length === 0 ? (
              <div className="flex flex-col items-start gap-2">
                <p>{t.empty}</p>
                <Link href="/products" className="text-rain underline underline-offset-4">
                  {t.browse}
                </Link>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {state.data.rows.map((row) => (
                  <PolicyCard key={row.policy.id} row={row} now={state.data.now} onSettled={reload} />
                ))}
              </ul>
            )
          ) : null}
        </>
      )}
    </main>
  );
}
