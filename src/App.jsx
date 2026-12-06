import HeroSection from "./sections/HeroSection.jsx";
import WorkSection from "./sections/WorkSection.jsx";
import ContactSection from "./sections/ContactSection.jsx";

export default function App() {
  return (
    <main className="w-full min-h-screen overflow-x-clip">
      <HeroSection />
      <WorkSection />
      <ContactSection />
    </main>
  );
}
