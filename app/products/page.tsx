"use client";

import Link from "next/link";
import catalog from "@/config/products.json";
import { LoadState } from "@/components/LoadState";
import { ProductTerms } from "@/components/ProductTerms";
import { type Product, saleState } from "@/lib/cropvane";
import { formatDate } from "@/lib/format";
import { fill, regionName } from "@/lib/text";
import { useLoad } from "@/lib/use-load";
import messages from "@/messages/en.json";

const t = messages.products;

export default function ProductsPage() {
  const { state, reload } = useLoad(async (chain) => {
    const [now, products] = await Promise.all([
      chain.now(),
      Promise.all(catalog.products.map((id) => chain.product(id))),
    ]);
    return { now, products: products.filter((p): p is Product => p !== null) };
  }, []);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold">{t.title}</h1>
        <p className="max-w-[62ch] text-lg">{t.lead}</p>
      </div>
      <LoadState state={state} onRetry={reload} />
      {state.status === "ready" ? (
        state.data.products.length === 0 ? (
          <p>{t.empty}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {state.data.products.map((product) => {
              const sale = saleState(product, state.data.now);
              return (
                <li key={product.id} className="flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-5">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-bold">{regionName(product.region)}</h2>
                    <p className={sale === "onSale" ? "font-bold text-crop" : "text-soil-muted"}>
                      {sale === "onSale" ? fill(t.onSale, { date: formatDate(product.seasonStart) }) : t[sale]}
                    </p>
                  </div>
                  <ProductTerms product={product} />
                  {sale === "onSale" ? (
                    <Link
                      href={`/products/${product.id}`}
                      className="flex min-h-11 items-center justify-center self-start rounded-[6px] bg-rain px-4 font-bold text-on-rain"
                      aria-label={`${t.choose}: ${regionName(product.region)}`}
                    >
                      {t.choose}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )
      ) : null}
    </main>
  );
}
