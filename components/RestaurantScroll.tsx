"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import {
  restaurantChapters as chapters,
  RESTAURANT_THRESHOLDS as CHAPTER_THRESHOLDS,
  RESTAURANT_FRAME_COUNT as FRAME_COUNT,
  RESTAURANT_FRAMES_DONE_AT as FRAMES_DONE_AT,
} from "@/lib/content";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Where the subject sits horizontally in the video (0..1). The crop keeps it in view on narrow screens.
const FOCAL_X = 0.28; // narrow screens
// On wide screens the text sits on the right, so shift the picture a little to the left.
const FOCAL_X_WIDE = 0.46;

const frameUrl = (i: number) => `/scroll/restaurant/f_${String(i + 1).padStart(4, "0")}.webp`;

const chapterAt = (p: number) => {
  let c = 0;
  CHAPTER_THRESHOLDS.forEach((t, i) => {
    if (p >= t) c = i;
  });
  return c;
};

const pill =
  "inline-block rounded-full bg-brand px-8 py-4 text-base font-semibold text-white transition hover:bg-brand-dark";

function ChapterText({ i }: { i: number }) {
  const c = chapters[i];
  return (
    <div className="peel relative max-w-xl">
      <div className="card relative flex flex-col justify-start rounded-3xl md:min-h-[600px] border border-white/50 bg-white/25 p-5 shadow-[0_20px_60px_rgba(42,27,19,0.22)] backdrop-blur-2xl max-md:p-4 md:p-10">
        <div className="mb-4 flex items-center gap-4 md:mb-6">
          <span className="font-display text-3xl font-semibold leading-none text-brand md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
          <span aria-hidden className="h-px w-10 bg-brand md:w-16" />
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[color:var(--hero-fg)] md:text-sm">{c.eyebrow}</p>
        </div>
        <h2 className="font-display text-[clamp(28px,3.9vw,64px)] font-semibold leading-[1.02] tracking-tight text-[color:var(--hero-fg)]">
          {c.title.split(c.highlight).map((part, k, arr) => (
            <span key={k}>
              {part}
              {k < arr.length - 1 && <span className="text-brand">{c.highlight}</span>}
            </span>
          ))}
        </h2>
        <p className="mt-3 max-w-md text-[15px] font-medium leading-snug md:text-lg md:leading-relaxed text-[color:var(--hero-fg)] md:mt-5">{c.body}</p>
        <ul className="mt-5 hidden space-y-2 md:block">
          {c.points.map((pt) => (
            <li key={pt} className="flex items-start gap-3 text-[15px] font-medium text-[color:var(--hero-fg)]">
              <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-brand" />
              {pt}
            </li>
          ))}
        </ul>
        <a href={c.cta.href} className={`${pill} mt-4 self-start md:mt-8`}>
          {c.cta.label}
        </a>
        <div aria-hidden className="shade pointer-events-none absolute inset-0 hidden rounded-3xl" />
      </div>
      {/* the folded-back glass corner of the page while it peels (hidden otherwise) */}
      <div aria-hidden className="flapwrap pointer-events-none absolute inset-0 hidden">
        <div className="absolute inset-0" style={{ filter: "blur(11px)", transform: "translate(8px, 11px)" }}>
          <div className="flapshadow absolute inset-0 rounded-3xl" style={{ background: "rgba(42,27,19,0.5)" }} />
        </div>
        <div
          className="flap absolute inset-0 rounded-3xl"
          style={{ backdropFilter: "blur(14px) saturate(1.3)", WebkitBackdropFilter: "blur(14px) saturate(1.3)" }}
        />
      </div>
    </div>
  );
}

type Pt = [number, number];
// keep the part of a polygon where a*x + b*y <= k (Sutherland-Hodgman, one half-plane)
function clipHalf(poly: Pt[], a: number, b: number, k: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const dp = a * p[0] + b * p[1] - k;
    const dq = a * q[0] + b * q[1] - k;
    if (dp <= 0) out.push(p);
    if (dp <= 0 !== dq <= 0) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}
const toPolygon = (pts: Pt[]) =>
  pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;

function RestaurantScrub() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const stRef = useRef<ScrollTrigger | null>(null);

  // Mobile: the card area is exactly as tall as the tallest card; the video fills the rest.
  useEffect(() => {
    const el = section.current!;
    const mq = window.matchMedia("(min-width: 768px)");
    const fit = () => {
      if (mq.matches) {
        el.style.removeProperty("--card-h");
        return;
      }
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".card"));
      const tallest = Math.max(0, ...cards.map((c) => c.offsetHeight));
      const sticky = el.firstElementChild as HTMLElement | null;
      const max = sticky ? sticky.clientHeight * 0.7 : tallest;
      if (tallest) el.style.setProperty("--card-h", `${Math.min(tallest + 20, max)}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const el = section.current!;
    const cv = canvas.current!;
    const ctx2d = cv.getContext("2d")!;
    const imgs: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    let current = 0;
    let drawn = -1;
    let raf = 0;
    let chapter = 0;

    // ---- drawing: object-fit: cover, centred ----
    const draw = (idx: number) => {
      let img = imgs[idx];
      for (let k = idx; !img && k >= 0; k--) img = imgs[k];
      for (let k = idx; !img && k < FRAME_COUNT; k++) img = imgs[k];
      if (!img) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      const focal = w >= 768 ? FOCAL_X_WIDE : FOCAL_X;
      const ox = Math.min(0, Math.max(w - dw, w / 2 - focal * dw));
      ctx2d.drawImage(img, ox, (h - dh) / 2, dw, dh);
      drawn = idx;
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (current !== drawn) draw(current);
      });
    };

    // ---- loading: first 30 eager, the rest in idle time ----
    const load = (i: number) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        imgs[i] = img;
        if (i === current || drawn === -1) schedule();
      };
      img.src = frameUrl(i);
    };
    for (let i = 0; i < 30; i++) load(i);
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb);
      else setTimeout(cb, 60);
    };
    let next = 30;
    const pump = () => {
      for (let k = 0; k < 8 && next < FRAME_COUNT; k++) load(next++);
      if (next < FRAME_COUNT) idle(pump);
    };
    idle(pump);

    // ---- panels: each one slides up into place as you scroll, the previous one lifts away ----
    const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
    // Page peel: the top card peels away from its bottom-right corner toward the top-left,
    // revealing the next card that already lies flat underneath.
    const panels = chapters.map((_, i) => el.querySelector<HTMLElement>(`.ch${i}`));
    const smooth = (x: number) => x * x * (3 - 2 * x);
    const exitOf = (i: number, p: number) =>
      i >= chapters.length - 1 ? 0 : clamp01((p - (CHAPTER_THRESHOLDS[i + 1] - 0.08)) / 0.075);
    const layoutPanels = (p: number) => {
      panels.forEach((node, i) => {
        if (!node) return;
        const exit = exitOf(i, p);
        const prevExit = i === 0 ? 1 : exitOf(i - 1, p);
        const visible = prevExit > 0 && exit < 1;
        gsap.set(node, { autoAlpha: visible ? 1 : 0, zIndex: chapters.length - i });
        const card = node.querySelector<HTMLElement>(".card");
        const flapWrap = node.querySelector<HTMLElement>(".flapwrap");
        const flap = node.querySelector<HTMLElement>(".flap");
        const flapShadow = node.querySelector<HTMLElement>(".flapshadow");
        const shade = node.querySelector<HTMLElement>(".shade");
        if (!card || !flapWrap || !flap || !flapShadow || !shade) return;
        const peeling = exit > 0 && exit < 1;
        // the peeling page is solid paper from the first pixel
        card.style.backgroundColor = peeling ? "#e4d2b8" : "";
        if (!peeling) {
          card.style.clipPath = "none";
          flapWrap.classList.add("hidden");
          shade.classList.add("hidden");
          return;
        }
        // Natural curl: the page rolls over a cylinder of radius r whose axis runs across the diagonal.
        // s = distance from the bottom-right corner along the diagonal; the curl axis sits at s0.
        const W = card.offsetWidth;
        const H = card.offsetHeight;
        const R2 = Math.SQRT2;
        const S = (W + H) / R2;
        const Rmax = Math.min(90, Math.min(W, H) * 0.2);
        const s0 = smooth(exit) * (S + Rmax);
        const r = Math.min(Rmax, 0.3 * s0);
        const pct = (sv: number) => (100 * (1 - (R2 * sv) / (W + H))).toFixed(2);
        const rect: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
        // 1) the flat page, plus the part still rising, up to the silhouette of the curl
        const sClip = s0 - r;
        card.style.clipPath = toPolygon(sClip <= 0 ? rect : clipHalf(rect, 1, 1, W + H - R2 * sClip));
        shade.classList.remove("hidden");
        shade.style.background = `linear-gradient(135deg, rgba(60,40,20,0) ${pct(s0 + 0.3 * r)}%, rgba(60,40,20,0.34) ${pct(sClip)}%)`;
        // 2) the back of the page: the rolled-over part, then the flap lying back over the page
        // extent of the page along the line at distance sv, using a rounded rectangle (radius 24px)
        const RR = Math.min(24, W / 2, H / 2);
        const inside = (x: number, y: number) => {
          const cx = Math.min(W - RR, Math.max(RR, x));
          const cy = Math.min(H - RR, Math.max(RR, y));
          return (x - cx) ** 2 + (y - cy) ** 2 <= RR * RR + 0.01;
        };
        const ext = (sv: number): [number, number] | null => {
          const m = R2 * sv;
          const aMin = Math.max(0, m - H);
          const aMax = Math.min(W, m);
          if (aMin > aMax) return null;
          const at = (a: number) => inside(W - a, H - (m - a));
          const mid = (aMin + aMax) / 2;
          if (!at(mid)) return null;
          const edge = (out: number) => {
            if (at(out)) return out;
            let inn = mid;
            let o = out;
            for (let i = 0; i < 18; i++) {
              const c = (inn + o) / 2;
              if (at(c)) inn = c;
              else o = c;
            }
            return inn;
          };
          const lo = edge(aMin);
          const hi = edge(aMax);
          return [(2 * lo - m) / R2, (2 * hi - m) / R2];
        };
        const toXY = (sv: number, pv: number): Pt => [W - (sv + pv) / R2, H - (sv - pv) / R2];
        const uStart = (Math.PI * r) / 2;
        const sides: { a: Pt[]; b: Pt[] } = { a: [], b: [] };
        const N = 40;
        const uList: number[] = [];
        for (let k = 0; k <= N; k++) uList.push(uStart + ((s0 - uStart) * k) / N);
        if (s0 > Math.PI * r && uStart < Math.PI * r) uList.push(Math.PI * r);
        // extra samples near the page's own corner (sv close to 0) so its rounding is smooth
        for (let k = 1; k <= 28; k++) {
          const u = s0 - (k / 28) * 40 * (k / 28);
          if (u >= uStart && u <= s0) uList.push(u);
        }
        uList.sort((m, n) => m - n);
        uList.forEach((u) => {
          const sv = s0 - u;
          const e = ext(sv);
          if (!e) return;
          const sp = u <= Math.PI * r ? s0 - r * Math.sin(u / r) : s0 + (u - Math.PI * r);
          sides.a.push(toXY(sp, e[1]));
          sides.b.push(toXY(sp, e[0]));
        });
        let flapPoly: Pt[] = [...sides.a, ...sides.b.reverse()];
        flapPoly = clipHalf(flapPoly, -1, 0, 0);
        flapPoly = clipHalf(flapPoly, 0, -1, 0);
        flapPoly = clipHalf(flapPoly, 1, 0, W);
        flapPoly = clipHalf(flapPoly, 0, 1, H);
        flap.style.clipPath = toPolygon(flapPoly);
        flapShadow.style.clipPath = toPolygon(flapPoly);
        const tip = Math.max(2 * s0 - Math.PI * r, s0 + 0.3 * r);
        flap.style.background = `linear-gradient(135deg, rgba(255,253,248,0.66) ${pct(tip)}%, rgba(251,246,234,0.5) ${pct(s0 + 0.2 * r)}%, rgba(240,230,212,0.4) ${pct(s0 - 0.45 * r)}%, rgba(110,92,64,0.6) ${pct(sClip)}%)`;
        flapWrap.classList.remove("hidden");
      });
    };
    layoutPanels(0);

    // ---- scroll mapping: frames play over the first part, the final frame holds after ----
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const f = Math.min(1, self.progress / FRAMES_DONE_AT);
        current = Math.round(f * (FRAME_COUNT - 1));
        if (current !== drawn) schedule();
        layoutPanels(self.progress);
        const c = chapterAt(self.progress);
        if (c !== chapter) {
          chapter = c;
          setActive(c);
        }
      },
    });
    stRef.current = st;
    const onResize = () => layoutPanels(st.progress);
    window.addEventListener("resize", onResize);

    const ro = new ResizeObserver(() => draw(current));
    ro.observe(cv);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      st.kill();
      cancelAnimationFrame(raf);
      gsap.killTweensOf(el.querySelectorAll(".ch"));
    };
  }, []);

  const goTo = (i: number) => {
    const st = stRef.current;
    if (!st) return;
    const y = st.start + (CHAPTER_THRESHOLDS[i] + 0.004) * (st.end - st.start);
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section
      ref={section}
      id="top"
      className="relative h-[600vh] bg-stage pt-24"
      style={{ ["--hero-fg" as string]: "#2a1b13", ["--hero-bg" as string]: "#b79a7e", ["--hero-hl" as string]: "#da291c" }}
    >
      <div className="sticky top-24 h-[calc(100vh-6rem)] [height:calc(100dvh-6rem)] overflow-hidden md:[height:calc(100vh-6rem)]">
        <canvas
          ref={canvas}
          role="img"
          aria-label="A customer orders a burger in the Velora app, it is assembled, boxed and handed over as you scroll"
          className="absolute inset-x-0 top-0 h-[calc(100%-var(--card-h,58%))] w-full md:h-full"
        />

        <div className="absolute inset-x-0 bottom-0 z-10 h-[var(--card-h,58%)] px-5 pb-3 pt-2 md:inset-y-0 md:left-[50%] md:right-0 md:h-auto md:px-0 md:pb-0 md:pr-[6%] md:pt-0">
          <div className="relative h-full w-full max-w-2xl md:flex md:items-center">
            <div className="relative h-full w-full md:h-[560px]">
              {chapters.map((c, i) => (
                <div
                  key={c.title}
                  className={`ch ch${i} absolute inset-0 flex flex-col items-start justify-start md:justify-center`}
                  style={{ pointerEvents: i === active ? "auto" : "none" }}
                  aria-hidden={i !== active}
                >
                  <ChapterText i={i} />
                </div>
              ))}
            </div>
          </div>
        </div>


        <nav
          aria-label="Chapters"
          className="absolute inset-x-5 bottom-[calc(var(--card-h,58%)+10px)] z-20 flex items-center gap-3 md:inset-x-auto md:bottom-auto md:right-6 md:top-1/2 md:-translate-y-1/2 md:flex-col md:gap-3 md:rounded-full md:border md:border-white/40 md:bg-white/25 md:px-2.5 md:py-4 md:backdrop-blur-md"
        >
          <span className="font-display text-sm font-semibold tabular-nums text-[color:var(--hero-fg)]">
            <span className="text-brand">{String(active + 1).padStart(2, "0")}</span>
            <span className="opacity-50"> / {String(chapters.length).padStart(2, "0")}</span>
          </span>
          <div className="relative h-[3px] flex-1 rounded-full bg-[color:var(--hero-fg)]/20 md:h-24 md:w-[3px] md:flex-none">
            <div
              className="absolute left-0 top-0 h-full w-[var(--p)] rounded-full bg-brand transition-all duration-500 md:h-[var(--p)] md:w-full"
              style={{ ["--p" as string]: `${((active + 1) / chapters.length) * 100}%` }}
            />
            <div className="absolute -inset-y-3 inset-x-0 flex md:-inset-x-3 md:inset-y-0 md:flex-col">
              {chapters.map((c, i) => (
                <button
                  key={c.title}
                  onClick={() => goTo(i)}
                  aria-label={`Go to: ${c.eyebrow}`}
                  aria-current={i === active}
                  className="flex-1"
                />
              ))}
            </div>
          </div>
        </nav>
        <p className="absolute bottom-5 right-6 hidden text-[11px] uppercase tracking-[0.3em] text-[color:var(--hero-fg)] opacity-60 md:block">Scroll</p>
      </div>
    </section>
  );
}

// Reduced motion: no scrubbing. Final frame plus the chapters stacked.
function RestaurantStatic() {
  return (
    <section id="top" className="bg-stage px-6 py-28 md:px-[8%]">
      <div className="grid gap-12 md:grid-cols-[1fr_1.2fr] md:items-start">
        <div className="space-y-16">
          {chapters.map((c, i) => (
            <div key={c.title} className="flex flex-col items-start">
              <ChapterText i={i} />
            </div>
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={frameUrl(FRAME_COUNT - 1)}
          alt="A smiling customer holding her boxed burger"
          className="h-auto w-full rounded-2xl md:sticky md:top-24"
        />
      </div>
    </section>
  );
}

export default function RestaurantScroll() {
  return useReducedMotion() ? <RestaurantStatic /> : <RestaurantScrub />;
}
