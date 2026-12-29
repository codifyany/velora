import { steps, CLIENT, CONTACT_URL } from "@/lib/content";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#f4ebdd] px-6 py-24 text-espresso md:px-[8%]">
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-espresso/60">How it works</p>
        <h2 className="max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
          Four simple steps. We do the heavy lifting.
        </h2>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="rounded-3xl bg-white p-7 shadow-[0_8px_30px_rgba(42,27,19,0.07)]">
              <span className="font-display text-4xl text-brand">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-espresso/75">{s.body}</p>
            </li>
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
          className="mt-6 inline-block rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          Get your restaurant online
        </a>
      </div>
    </section>
  );
}
