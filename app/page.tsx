import Image from "next/image";
import RestaurantScroll from "@/components/RestaurantScroll";
import Pricing from "@/components/Pricing";
import { CONTACT_URL } from "@/lib/content";

export default function Home() {
  return (
    <main>
      <a href="#top" aria-label="Velora home" className="fixed left-6 top-5 z-50 md:left-[8%]">
        <Image
          src="/velora-logo-main.png"
          alt="Velora, restaurant management platform"
          width={1536}
          height={1024}
          priority
          className="h-24 w-auto mix-blend-screen md:h-28"
        />
      </a>
      <a
        href={CONTACT_URL}
        className="fixed right-6 top-6 z-50 rounded-full bg-espresso px-5 py-2 text-sm font-semibold text-ivory ring-1 ring-white/20 transition hover:bg-gold md:right-[8%]"
      >
        Get Started
      </a>
      <RestaurantScroll />
      <Pricing />
      <footer className="bg-ink px-6 py-8 text-center text-xs text-ivory/50">
        <Image
          src="/velora-logo-main.png"
          alt="Velora"
          width={1536}
          height={1024}
          className="mx-auto mb-4 h-32 w-auto mix-blend-screen"
        />
        Velora is a CodifyAny product. Trial build.
      </footer>
    </main>
  );
}
