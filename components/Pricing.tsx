import Reveal from "@/components/Reveal";
import { pricing, features, CONTACT_URL, FAQ_URL } from "@/lib/content";

export default function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-ink px-6 py-28 text-ivory md:px-[8%]">
      <div aria-hidden className="pointer-events-none absolute -left-20 top-40 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-24 h-96 w-96 rounded-full bg-gold-light/15 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold-light">Pricing</p>
        <h2 className="max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
          Your restaurant deserves its own digital presence.
        </h2>
        <p className="mt-4 text-lg text-ivory/80">NZD 1,450 to launch. NZD 50/month to keep running.</p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {pricing.map((p, i) => (
            <Reveal key={p.name} delay={i * 110}>
              <div className="h-full rounded-3xl border border-white/15 bg-white/[0.07] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 hover:bg-white/[0.11]">
                <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-gold-light">{p.name}</h3>
                <p className="mt-4 font-display text-5xl">{p.price}</p>
                <p className="mt-1 text-sm text-ivory/60">{p.note}</p>
                <ul className="mt-6 space-y-2 text-sm text-ivory/85">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-2">
                      <span aria-hidden className="text-gold-light">
                        •
                      </span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-2 text-sm text-ivory/80 sm:grid-cols-2">
          {features.map((f) => (
            <li key={f} className="flex gap-2">
              <span aria-hidden className="text-gold-light">
                ✓
              </span>
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <a
            href={CONTACT_URL}
            className="rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            Get your restaurant online
          </a>
          <a href={FAQ_URL} className="text-sm text-ivory/70 underline underline-offset-4 hover:text-ivory">
            Read the FAQ
          </a>
        </div>
      </div>
    </section>
  );
}
