"use client";

import { useState, type ReactNode } from "react";
import { FarmScene } from "@/components/FarmScene";
import { RainExplorer } from "@/components/RainExplorer";

/** The home hero: the headline, a glowing arc that takes the season's colour, then the rain slider over the farm. */
export function RainHero({ children }: { children: ReactNode }) {
  const [rain, setRain] = useState(4120);
  const weather = rain < 3000 ? "drought" : rain > 9000 ? "flood" : "season";

  return (
    <section className="hero relative isolate overflow-hidden" data-weather={weather}>
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 pt-14 text-center sm:px-6">{children}</div>
      <div className="arc" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <div className="panel overflow-hidden">
          <RainExplorer rain={rain} onRain={setRain} />
          <FarmScene mmX10={rain} />
        </div>
      </div>
    </section>
  );
}
