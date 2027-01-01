"use client";

import { useEffect, useRef } from "react";

// Thin cream bar under the header that fills as the page is scrolled.
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full h-[3px] bg-white/10">
      <div ref={bar} style={{ transform: "scaleX(0)" }} className="h-full origin-left bg-accent" />
    </div>
  );
}
