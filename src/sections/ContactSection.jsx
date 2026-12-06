import ContactButton from "../framer/ContactButton.jsx";
import { siteConfig } from "../config.js";

export default function ContactSection() {
  const { hero, contact } = siteConfig;

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="relative w-full min-h-[100svh] flex items-center justify-center px-4 py-12 overflow-hidden"
      style={{ backgroundColor: hero.darkestTone }}
    >
      <ContactButton
        buttonTextDefault="Contact"
        buttonHoverTextHover="Let's Talk"
        cardName={contact.name}
        cardTitleText={contact.role}
        cardEmail={contact.email}
        cardAvatar={contact.avatar}
        ctaText={contact.whatsappLabel}
        ctaUrl={contact.whatsappUrl}
      />
    </section>
  );
}
