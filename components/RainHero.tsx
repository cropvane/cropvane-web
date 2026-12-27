"use client";

import { useState, type ReactNode } from "react";
import { FarmScene } from "@/components/FarmScene";
import { RainExplorer } from "@/components/RainExplorer";

/** The home hero: the headline, the rain slider, and the farm they both sit over. */
export function RainHero({ children }: { children: ReactNode }) {
  const [rain, setRain] = useState(4120);

  return (
    <section className="sky relative isolate overflow-hidden border-b border-line">
      <div className="relative z-10 mx-auto grid max-w-5xl items-start gap-10 px-4 pt-8 sm:px-6 md:grid-cols-[1.25fr_1fr] md:pt-10">
        {children}
        <RainExplorer rain={rain} onRain={setRain} />
      </div>
      <FarmScene mmX10={rain} />
    </section>
  );
}
