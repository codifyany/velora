"use client";

import { useState } from "react";

const links = [
  { href: "#top", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
];

export default function MobileMenu({ ctaHref }: { ctaHref: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((v) => !v)}
        className="-ml-2 flex h-11 w-11 items-center justify-center text-ivory"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full border-b border-white/10 bg-ink px-6 pb-4 pt-1 shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-white/10 py-4 text-base font-medium text-ivory/90 last:border-b-0 hover:text-white"
            >
              {l.label}
            </a>
          ))}
          <a
            href={ctaHref}
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-full bg-brand py-3 text-center text-base font-semibold text-white transition hover:bg-brand-dark"
          >
            Get Started
          </a>
        </nav>
      )}
    </div>
  );
}
