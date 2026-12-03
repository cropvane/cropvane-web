import type { Product } from "@/lib/cropvane";
import { formatBps, formatDate, formatRainfall } from "@/lib/format";
import { fill } from "@/lib/text";
import messages from "@/messages/en.json";

/** A product's season and triggers in plain words (docs/SCREENS.md, "/products"). */
export function ProductTerms({ product }: { product: Product }) {
  const t = messages.products;
  return (
    <ul className="flex flex-col gap-1">
      <li>{fill(t.season, { start: formatDate(product.seasonStart), end: formatDate(product.seasonEnd - 1) })}</li>
      <li>
        {fill(t.drought, {
          payout: formatBps(product.droughtPayoutBps),
          trigger: formatRainfall(product.droughtTriggerMmX10),
        })}
      </li>
      <li>
        {fill(t.flood, { payout: formatBps(product.floodPayoutBps), trigger: formatRainfall(product.floodTriggerMmX10) })}
      </li>
      <li className="text-soil-muted">{fill(t.premium, { premium: formatBps(product.premiumBps) })}</li>
    </ul>
  );
}
