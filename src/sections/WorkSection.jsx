import { useEffect, useRef } from "react";
import CapsulePal from "../framer/CapsulePal.jsx";
import HyperiuxArcFlowCarousel from "../framer/HyperiuxArcFlowCarousel.jsx";
import { siteConfig } from "../config.js";

export default function WorkSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const { work } = siteConfig;

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const tryPlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
      }
    };

    tryPlay();

    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tryPlay();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Selected websites"
      className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden"
      style={{ backgroundColor: "#0A080B" }}
    >
      {/* 1. Background video */}
      <video
        ref={videoRef}
        src={work.video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Light dark scrim (< 30%) so cards & captions remain crisp over the bright sunset */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.24)" }}
      />

      {/* 2. Concentric arc carousel of the 4 project cards */}
      <div className="relative z-10 w-full h-full">
        <HyperiuxArcFlowCarousel
          items={work.projects}
          concentric={true}
          arcOffset={0.5}
          radiusRatio={0.335}
          cardRatio={0.225}
          minCardWidth={94}
          maxCardWidth={216}
          cardAspect={1.25}
          overlap={-0.14}
          maxArcAngle={1.6}
          initialOffsetSteps={1.5}
          cardRadius={14}
          smoothing={5.5}
          dragSensitivity={1.2}
          momentum={1}
          snap={false}
          wheelControl="horizontal"
          autoRotateSpeed={0.07}
          pauseOnHover={true}
          showCaptions={true}
          surfaceColor="transparent"
        />
      </div>

      {/* 3. Capsule Pal centered over the section with pointer-events: none */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
        style={{
          width: "clamp(104px, 26vmin, 250px)",
          height: "clamp(104px, 26vmin, 250px)",
        }}
      >
        <CapsulePal
          face="big"
          mouth="smile"
          follow="page"
          reactions={false}
          scale={130}
          background="#09070a"
          coreColor="#FF6A3D"
          frost={8}
          reach={10}
          lean={10}
          blink={10}
          floatAmount={7}
          quality="high"
        />
      </div>
    </section>
  );
}
