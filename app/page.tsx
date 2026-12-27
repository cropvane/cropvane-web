import Link from "next/link";
import { RainHero } from "@/components/RainHero";
import messages from "@/messages/en.json";

const home = messages.home;

const button = "inline-flex min-h-12 items-center rounded-[6px] px-6 text-lg font-bold";

export default function HomePage() {
  return (
    <main>
      <RainHero>
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl font-bold tracking-tight lg:text-6xl">{home.title}</h1>
          <p className="max-w-[46ch] text-xl">{home.lead}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/products" className={`${button} bg-rain text-on-rain hover:brightness-110`}>
              {home.cta}
            </Link>
            <a href="#how" className={`${button} border border-line bg-surface hover:border-rain`}>
              {home.howTitle}
            </a>
          </div>
        </div>
      </RainHero>

      <div className="mx-auto flex max-w-5xl flex-col gap-24 px-4 py-20 sm:px-6">
        <section aria-labelledby="how" className="flex flex-col gap-10">
          <h2 id="how" className="max-w-[18ch] scroll-mt-6 text-4xl font-bold sm:text-5xl">
            {home.howTitle}
          </h2>
          <ol className="flex flex-col">
            {home.steps.map((step, index) => (
              <li key={step.title} className="grid gap-2 border-t border-line py-8 sm:grid-cols-[5rem_1fr_1.4fr] sm:gap-8">
                <span className="font-display text-5xl font-bold tabular-nums text-rain" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="text-2xl font-bold">{step.title}</h3>
                <p className="max-w-[52ch] text-lg text-soil-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="max-w-[70ch] rounded-[10px] border border-drought/40 bg-drought/10 px-5 py-4">{home.basisRisk}</p>
        </section>

        <section aria-labelledby="pool" className="rounded-[10px] bg-soil px-6 py-10 text-field sm:px-10 sm:py-14">
          <h2 id="pool" className="text-4xl font-bold">
            {home.lpTitle}
          </h2>
          <p className="mt-4 max-w-[62ch] text-lg">{home.lpBody}</p>
          <Link href="/pool" className={`${button} mt-6 bg-field text-soil hover:brightness-110`}>
            {home.lpLink}
          </Link>
        </section>

        <footer className="flex flex-col gap-2 border-t border-line pt-6 text-sm text-soil-muted">
          <p className="text-soil">{home.buildTitle}</p>
          <p>
            {home.buildBody}{" "}
            <a className="text-rain underline underline-offset-4" href="https://github.com/cropvane">
              {home.buildLink}
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
