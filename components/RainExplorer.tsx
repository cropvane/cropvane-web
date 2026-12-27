"use client";

import { RainGauge } from "@/components/RainGauge";
import { payoutFor, type Product } from "@/lib/cropvane";
import { formatRainfall } from "@/lib/format";
import messages from "@/messages/en.json";

const home = messages.home;

/** The example cover on the home page: Machakos long rains 2026. */
const EXAMPLE = {
  droughtTriggerMmX10: 3000,
  floodTriggerMmX10: 9000,
  droughtPayoutBps: 5000,
  floodPayoutBps: 3000,
} as Product;

/** Lets a visitor move the season's rainfall and see what the example cover pays. */
export function RainExplorer({ rain, onRain }: { rain: number; onRain: (mmX10: number) => void }) {
  const pays = payoutFor(EXAMPLE, 100n, rain);
  const dry = rain < EXAMPLE.droughtTriggerMmX10;
  const verdict = pays === 0n ? home.verdictNone : dry ? home.verdictDrought : home.verdictFlood;
  const tone = pays === 0n ? "text-crop" : dry ? "text-drought" : "text-flood";

  return (
    <div className="grid items-center gap-6 p-5 text-left sm:p-8 md:grid-cols-[1fr_1.4fr]">
      <div className="mx-auto w-full max-w-[280px]">
        <RainGauge droughtMmX10={3000} floodMmX10={9000} rainfallMmX10={rain} label={home.gaugeLabel} />
      </div>
      <div>
        <p className="font-display text-2xl font-bold">{home.tryTitle}</p>
        <label htmlFor="rain" className="mt-4 flex items-baseline justify-between gap-3">
          <span>{home.rainLabel}</span>
          <span className="text-2xl font-bold tabular-nums">{formatRainfall(rain)}</span>
        </label>
        <input
          id="rain"
          type="range"
          min={0}
          max={12000}
          step={10}
          value={rain}
          onChange={(event) => onRain(Number(event.target.value))}
          aria-valuetext={formatRainfall(rain)}
          className="h-11 w-full cursor-pointer"
        />
        <div aria-live="polite" className="mt-3 border-t border-line pt-4">
          <p className="text-soil-muted">{home.paysLabel}</p>
          <p className={`font-display text-6xl font-bold tabular-nums ${tone}`}>{String(pays)} USDC</p>
          <p className={tone}>{verdict}</p>
        </div>
        <p className="mt-3 text-sm text-soil-muted">{home.exampleNote}</p>
      </div>
    </div>
  );
}
