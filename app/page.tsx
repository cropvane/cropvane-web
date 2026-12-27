import Link from "next/link";
import { RainHero } from "@/components/RainHero";
import messages from "@/messages/en.json";

const home = messages.home;

export default function HomePage() {
  return (
    <main>
      <RainHero>
        <p className="badge">
          <span>{home.badge}</span> {home.badgeText}
        </p>
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">{home.title}</h1>
        <p className="max-w-[58ch] text-lg text-soil-muted">{home.lead}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#how" className="btn btn-quiet">
            {home.howTitle}
          </a>
          <Link href="/products" className="btn btn-glow">
            {home.cta}
          </Link>
        </div>
      </RainHero>

      <div className="mx-auto flex max-w-5xl flex-col gap-24 px-4 py-24 sm:px-6">
        <section aria-labelledby="how" className="flex flex-col gap-10">
          <h2 id="how" className="scroll-mt-6 text-center text-4xl font-semibold sm:text-5xl">
            {home.howTitle}
          </h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {home.steps.map((step, index) => (
              <li key={step.title} className="panel flex flex-col gap-3 p-7">
                <span className="step-number" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="text-2xl font-semibold">{step.title}</h3>
                <p className="text-soil-muted">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto max-w-[70ch] rounded-[14px] border border-drought/40 bg-drought/10 px-5 py-4">{home.basisRisk}</p>
        </section>

        <section aria-labelledby="pool" className="panel flex flex-col items-center gap-4 px-6 py-14 text-center">
          <h2 id="pool" className="text-4xl font-semibold">
            {home.lpTitle}
          </h2>
          <p className="max-w-[62ch] text-lg text-soil-muted">{home.lpBody}</p>
          <Link href="/pool" className="btn btn-glow">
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
