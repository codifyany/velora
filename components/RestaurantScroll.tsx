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
  "inline-block rounded-full bg-espresso px-6 py-3 text-sm font-medium text-ivory transition hover:bg-gold";

function ChapterText({ i }: { i: number }) {
  const c = chapters[i];
  return (
    <>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-espresso/60">{c.eyebrow}</p>
      <h2 className="font-display text-[clamp(34px,3.9vw,64px)] font-medium leading-[1.02] tracking-tight text-espresso">
        {c.title}
      </h2>
      <p className="mt-5 max-w-sm text-sm leading-relaxed text-espresso/75">{c.body}</p>
      <a href={c.cta.href} className={`${pill} mt-7`}>
        {c.cta.label}
      </a>
    </>
  );
}

function RestaurantScrub() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const stRef = useRef<ScrollTrigger | null>(null);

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

    // ---- headline transitions ----
    const show = (to: number, from: number) => {
      const out = el.querySelector<HTMLElement>(`.ch${from}`);
      const inn = el.querySelector<HTMLElement>(`.ch${to}`);
      if (out) {
        gsap.killTweensOf(out);
        gsap.to(out, { y: -36, autoAlpha: 0, duration: 0.35, ease: "power3.out" });
      }
      if (inn) {
        gsap.killTweensOf(inn);
        gsap.fromTo(inn, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", delay: 0.1 });
      }
    };
    gsap.set(el.querySelectorAll(".ch"), { autoAlpha: 0 });
    gsap.set(el.querySelector(".ch0"), { autoAlpha: 1 });

    // ---- scroll mapping: frames play over the first part, the final frame holds after ----
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const f = Math.min(1, self.progress / FRAMES_DONE_AT);
        current = Math.round(f * (FRAME_COUNT - 1));
        if (current !== drawn) schedule();
        const c = chapterAt(self.progress);
        if (c !== chapter) {
          show(c, chapter);
          chapter = c;
          setActive(c);
        }
      },
    });
    stRef.current = st;

    const ro = new ResizeObserver(() => draw(current));
    ro.observe(cv);
    return () => {
      ro.disconnect();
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
    <section ref={section} id="top" className="relative h-[800vh] bg-stage">
      <div className="sticky top-0 h-screen overflow-hidden bg-stage">
        {/* poster = first frame, so there is no blank flash while frames load */}
        <canvas
          ref={canvas}
          role="img"
          aria-label="A customer orders a burger in the Velora app, it is assembled, boxed and handed over as you scroll"
          className="absolute inset-x-0 top-0 h-[58%] w-full bg-cover bg-left md:h-full"
          style={{ backgroundImage: `url(${frameUrl(0)})` }}
        />
        {/* soft seam between the canvas and the text area on mobile */}
        <div className="pointer-events-none absolute inset-x-0 top-[58%] h-16 -translate-y-full bg-gradient-to-b from-transparent to-stage md:hidden" />

        <div className="absolute inset-x-0 bottom-0 z-10 h-[42%] px-6 pt-2 md:inset-y-0 md:left-[60%] md:right-0 md:h-auto md:px-0 md:pr-[7%] md:pt-0">
          <div className="relative h-full w-full max-w-lg md:flex md:items-center">
            <div className="relative h-full w-full md:h-[440px]">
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

        <nav aria-label="Chapters" className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3 md:right-8">
          {chapters.map((c, i) => (
            <button
              key={c.title}
              onClick={() => goTo(i)}
              aria-label={`Go to: ${c.eyebrow}`}
              aria-current={i === active}
              className={`h-2.5 w-2.5 rounded-full border border-espresso transition ${i === active ? "bg-espresso" : "bg-transparent"}`}
            />
          ))}
        </nav>
        <p className="absolute bottom-5 right-6 hidden text-[11px] uppercase tracking-[0.3em] text-espresso/50 md:block">Scroll</p>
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
