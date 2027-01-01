"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
  "inline-block rounded-full bg-[#3a2218] px-8 py-4 text-base font-semibold text-ivory transition hover:bg-[#5a3828]";

function ChapterText({ i }: { i: number }) {
  const c = chapters[i];
  return (
    <div className="relative max-w-xl">
      <div className="card relative flex flex-col justify-start px-1 max-md:pt-1 md:p-2">
        <div className="mb-4 flex items-center gap-4 md:mb-6">
          <span className="font-display text-3xl font-semibold leading-none text-[#3a2218] md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
          <span aria-hidden className="h-px w-10 bg-[#3a2218] md:w-16" />
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#3a2820] md:text-sm">{c.eyebrow}</p>
        </div>
        <h2 className="font-display text-[clamp(28px,3.9vw,64px)] font-semibold leading-[1.02] tracking-tight text-[#5a3d30]">
          {c.title.split(c.highlight).map((part, k, arr) => (
            <span key={k}>
              {part}
              {k < arr.length - 1 && <span className="text-[#3a2218]">{c.highlight}</span>}
            </span>
          ))}
        </h2>
        <p className="mt-3 max-w-md text-[15px] font-medium leading-snug text-[#3a2820] md:mt-5 md:text-lg md:leading-relaxed">{c.body}</p>
        <ul className="mt-5 hidden space-y-2 md:block">
          {c.points.map((pt) => (
            <li key={pt} className="flex items-start gap-3 text-[15px] font-medium text-[#3a2820]">
              <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-[#3a2218]" />
              {pt}
            </li>
          ))}
        </ul>
        <a href={c.cta.href} className={`${pill} mt-4 self-start md:mt-8`}>
          {c.cta.label}
        </a>
      </div>
    </div>
  );
}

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
    // Chapters cross-fade: the old text fades up and out, then the next one fades up into place.
    const panels = chapters.map((_, i) => el.querySelector<HTMLElement>(`.ch${i}`));
    const exitOf = (i: number, p: number) =>
      i >= chapters.length - 1 ? 0 : clamp01((p - (CHAPTER_THRESHOLDS[i + 1] - 0.08)) / 0.075);
    const layoutPanels = (p: number) => {
      panels.forEach((node, i) => {
        if (!node) return;
        const out = clamp01(exitOf(i, p) * 2);
        const inn = i === 0 ? 1 : clamp01(exitOf(i - 1, p) * 2 - 1);
        gsap.set(node, { autoAlpha: Math.min(1 - out, inn), y: (1 - inn) * 28 - out * 28, zIndex: chapters.length - i });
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

  return (
    <section
      ref={section}
      id="top"
      className="relative h-[600vh] bg-stage pt-24"
      style={{ ["--hero-fg" as string]: "#2a1b13", ["--hero-bg" as string]: "#b79a7e", ["--hero-hl" as string]: "#6d5600" }}
    >
      <div className="sticky top-24 h-[calc(100vh-6rem)] [height:calc(100dvh-6rem)] overflow-hidden md:[height:calc(100vh-6rem)]">
        <canvas
          ref={canvas}
          role="img"
          aria-label="A customer orders a burger in the Velora app, it is assembled, boxed and handed over as you scroll"
          className="absolute inset-x-0 top-0 h-[calc(100%-var(--card-h,58%))] w-full md:h-full"
        />

        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-[5] hidden w-[52%] bg-gradient-to-l from-[#f3ead9]/95 via-[#f3ead9]/75 to-transparent md:block" />

        <div className="absolute inset-x-0 bottom-0 z-10 h-[var(--card-h,58%)] px-5 pb-3 pt-2 md:inset-y-0 md:left-[60%] md:right-0 md:h-auto md:px-0 md:pb-0 md:pr-[6%] md:pt-0">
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
