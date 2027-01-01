import Reveal from "@/components/Reveal";
import { steps, CLIENT, CONTACT_URL } from "@/lib/content";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-[#e6d8c2] px-6 py-24 text-espresso md:px-[8%]">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-24 h-80 w-80 rounded-full bg-accent/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-[#b79a7e]/60 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-espresso/60">How it works</p>
        <h2 className="max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
          Four simple steps. We do the heavy lifting.
        </h2>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 110}>
              <div className="h-full rounded-3xl border border-white/50 bg-white/30 p-7 shadow-[0_20px_60px_rgba(42,27,19,0.12)] backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 hover:bg-white/40 hover:shadow-[0_26px_70px_rgba(42,27,19,0.18)]">
                <span className="font-display text-4xl text-brand">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-espresso/75">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <p className="mt-10 text-sm text-espresso/75">
          Already live with{" "}
          <a href={CLIENT.href} className="font-semibold underline underline-offset-4 hover:text-brand">
            {CLIENT.name}
          </a>
          .
        </p>
        <a
          href={CONTACT_URL}
          className="mt-6 inline-block rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-brand hover:text-white"
        >
          Get your restaurant online
        </a>
      </div>
    </section>
  );
}
