import FlutedPrismHoverImage from "../framer/FlutedPrismHoverImage.js";
import { siteConfig } from "../config.js";

function renderHeadingLines(heading) {
  // Match result.png's 3-line typographic lockup: "WELCOME TO" / "Kamande’s" / "PORTFOLIO"
  const marker = "Kamande’s";
  const idx = heading.indexOf(marker);
  if (idx === -1) {
    return <span>{heading}</span>;
  }
  const before = heading.slice(0, idx).trim();
  const after = heading.slice(idx + marker.length).trim();

  return (
    <>
      {before && (
        <span
          className="block uppercase"
          style={{
            fontFamily: "var(--font-hero)",
            fontSize: "clamp(42px, 6.9vw, 100px)",
            lineHeight: 1.05,
            letterSpacing: "0.01em",
            fontWeight: 400,
          }}
        >
          {before}
        </span>
      )}
      <span
        className="block"
        style={{
          fontFamily: "var(--font-hero-serif)",
          fontSize: "clamp(38px, 6.1vw, 88px)",
          lineHeight: 1.18,
          letterSpacing: "-0.01em",
          fontWeight: 700,
        }}
      >
        {marker}
      </span>
      {after && (
        <span
          className="block uppercase"
          style={{
            fontFamily: "var(--font-hero)",
            fontSize: "clamp(42px, 6.9vw, 100px)",
            lineHeight: 1.05,
            letterSpacing: "0.01em",
            fontWeight: 400,
          }}
        >
          {after}
        </span>
      )}
    </>
  );
}

export default function HeroSection() {
  const { hero } = siteConfig;

  const handleScrollToWork = () => {
    const workEl = document.getElementById("work");
    if (!workEl) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    workEl.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative w-full min-h-[100svh] overflow-hidden select-none"
      style={{ backgroundColor: hero.themeColor }}
    >
      {/* Interactive Fluted Glass WebGL background */}
      <div className="absolute inset-0 w-full h-full">
        <FlutedPrismHoverImage
          image={{ src: hero.image, alt: hero.imageAlt }}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* Soft dark scrim for WCAG AA legibility over the bright orange backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.40) 0%, rgba(0,0,0,0.22) 34%, rgba(0,0,0,0) 58%), radial-gradient(ellipse at 100% 100%, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 42%)",
        }}
      />

      {/* Overlay text layer: pointer-events-none so the glass hover still tracks underneath */}
      <div className="pointer-events-none relative z-10 w-full min-h-[100svh] flex flex-col justify-between p-5 sm:p-8 md:block">
        {/* Heading lockup matching result.png: left-side vertical center on desktop, centered above/below on narrow mobile */}
        <div
          className="pt-6 md:pt-0 md:absolute md:top-1/2 md:-translate-y-1/2 md:left-[3vw] md:w-[35vw] text-center"
        >
          <h1
            className="m-0 text-white"
            style={{
              textShadow: "0 2px 18px rgba(0, 0, 0, 0.34)",
            }}
          >
            {renderHeadingLines(hero.heading)}
          </h1>
        </div>

        {/* Scroll CTA matching result.png bottom-right */}
        <div className="self-end md:absolute md:bottom-[3.5vh] md:right-[2vw]">
          <button
            type="button"
            onClick={handleScrollToWork}
            className="pointer-events-auto cursor-pointer bg-transparent border-0 p-2 text-white uppercase transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 rounded"
            style={{
              fontFamily: "var(--font-hero)",
              fontSize: "clamp(15px, 1.35vw, 20px)",
              letterSpacing: "0.03em",
              lineHeight: 1.1,
              textShadow: "0 2px 12px rgba(0, 0, 0, 0.45)",
            }}
          >
            {hero.scrollLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
