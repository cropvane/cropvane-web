import Link from "next/link";
import { RainGauge } from "@/components/RainGauge";
import messages from "@/messages/en.json";

const home = messages.home;

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-5">
          <h1 className="text-4xl font-bold sm:text-5xl">{home.title}</h1>
          <p className="max-w-[62ch] text-lg">{home.lead}</p>
        </div>
        <figure className="flex flex-col items-center gap-3">
          <RainGauge droughtMmX10={3000} floodMmX10={9000} rainfallMmX10={4120} label={home.gaugeLabel} />
          <figcaption className="max-w-[36ch] text-center text-sm text-soil-muted">{home.gaugeCaption}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-6">
        <h2 id="how" className="text-3xl font-bold">
          {home.howTitle}
        </h2>
        <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
          {home.steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2 border-t border-line pt-4">
              <span className="font-display text-2xl font-bold tabular-nums text-rain" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="text-xl font-bold">{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="max-w-[70ch] rounded-[10px] border border-drought/40 bg-drought/10 px-5 py-4">{home.basisRisk}</p>
      </section>

      <section aria-labelledby="pool" className="flex max-w-[70ch] flex-col gap-3">
        <h2 id="pool" className="text-3xl font-bold">
          {home.lpTitle}
        </h2>
        <p>{home.lpBody}</p>
        <Link className="self-start text-rain underline underline-offset-4 hover:decoration-2" href="/pool">
          {home.lpLink}
        </Link>
      </section>

      <footer className="flex flex-col gap-2 border-t border-line pt-6 text-sm text-soil-muted">
        <p className="font-bold text-soil">{home.buildTitle}</p>
        <p>
          {home.buildBody}{" "}
          <a className="text-rain underline underline-offset-4" href="https://github.com/cropvane">
            {home.buildLink}
          </a>
        </p>
      </footer>
    </main>
  );
}
