import ScrollProgress from "@/components/ScrollProgress";
import MobileMenu from "@/components/MobileMenu";
import Image from "next/image";
import RestaurantScroll from "@/components/RestaurantScroll";
import HowItWorks from "@/components/HowItWorks";
import Pricing from "@/components/Pricing";
import { CONTACT_URL } from "@/lib/content";

export default function Home() {
  return (
    <main>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink">
        <div className="mx-auto grid h-24 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 md:px-[6%]">
          <MobileMenu ctaHref={CONTACT_URL} />
          <nav aria-label="Main" className="hidden items-center gap-8 text-[15px] font-medium text-ivory/90 md:flex">
            <a href="#top" className="transition hover:text-white">Features</a>
            <a href="#how-it-works" className="transition hover:text-white">How it works</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
          </nav>
          <a href="#top" aria-label="Velora home" className="col-start-2 flex h-24 items-center justify-center overflow-hidden">
            <Image
              src="/velora-logo-main.png"
              alt="Velora, restaurant management platform"
              width={1536}
              height={1024}
              priority
              className="h-24 w-auto shrink-0 mix-blend-screen invert brightness-125"
            />
          </a>
          <div className="col-start-3 hidden justify-end md:flex">
            <a
              href={CONTACT_URL}
              className="whitespace-nowrap rounded-full bg-accent px-4 py-2 text-sm font-semibold text-[#3a2218] transition hover:bg-white md:px-6 md:py-2.5 md:text-[15px]"
            >
              Get Started
            </a>
          </div>
        </div>
        <ScrollProgress />
      </header>
      <RestaurantScroll />
      <HowItWorks />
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
