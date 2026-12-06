import { useEffect, useId, useRef, useState, forwardRef } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { addPropertyControls, ControlType } from "framer";
import ButtonMain from "./ButtonMain.jsx";
import ButtonPillButton from "./ButtonPillButton.jsx";
import ElementsEmailHover from "./ElementsEmailHover.jsx";

const springCard = { bounce: 0.14, delay: 0, duration: 0.55, type: "spring" };
const springAvatar = { bounce: 0.2, delay: 0.08, duration: 0.5, type: "spring" };
const springDetails = { bounce: 0.12, delay: 0.12, duration: 0.5, type: "spring" };

const VerifiedBadge = () => (
  <svg
    aria-hidden="true"
    width="29"
    height="29"
    viewBox="0 0 29 29"
    style={{
      position: "absolute",
      right: "-6px",
      bottom: "-4px",
      width: "26px",
      height: "26px",
      pointerEvents: "none",
    }}
  >
    <path
      d="M 18.38 0 L 20.749 3.666 L 25.113 3.88 L 25.334 8.244 L 29 10.613 L 27.011 14.5 L 29 18.38 L 25.334 20.749 L 25.12 25.113 L 20.756 25.334 L 18.387 29 L 14.5 27.011 L 10.62 29 L 8.251 25.334 L 3.887 25.12 L 3.666 20.756 L 0 18.387 L 1.989 14.5 L 0 10.62 L 3.666 8.251 L 3.88 3.887 L 8.244 3.666 L 10.613 0 L 14.5 1.989 Z"
      fill="rgb(66,165,245)"
    />
    <path
      d="M 12.701 19.994 L 8.22 15.512 L 9.684 14.049 L 12.729 17.087 L 19.33 10.686 L 20.773 12.17 Z"
      fill="rgb(255,255,255)"
    />
  </svg>
);

const ContactButton = forwardRef(function ContactButton(
  {
    buttonTextDefault = "Contact",
    iconDefaultIconColor = "rgb(0, 0, 0)",
    buttonColorDefault = "rgb(0, 0, 0)",
    buttonBGColorDefault = "rgb(255, 255, 255)",
    buttonDefaultBackgroundBlur = 8,
    buttonHoverTextHover = "Let's Talk",
    iconHoverIconColor = "rgb(255, 255, 255)",
    buttonHoverColorHover = "rgb(255, 255, 255)",
    buttonHoverBGColorHover = "rgb(0, 0, 0)",
    buttonHoverBorder = {
      borderColor: "rgb(227, 227, 227)",
      borderStyle: "solid",
      borderWidth: 1,
    },
    cardName = "Kamande Muiruri",
    cardNameColor = "rgb(0, 0, 0)",
    cardTitleText = "Website Designer & Developer",
    cardTitleColor = "rgb(115, 115, 115)",
    cardEmail = "kamandemuiruri101@gmail.com",
    cardEmailColor = "rgb(0, 0, 0)",
    cardEmailSize = 21,
    cardEmailLabelColor = "rgb(115, 115, 115)",
    cardAvatar = "/images/avatar.svg",
    cardBGColor = "rgb(255, 255, 255)",
    cardBGBlurDefault = 8,
    cardRadius = 32,
    cardBorder = {
      borderColor: "rgb(227, 227, 227)",
      borderStyle: "solid",
      borderWidth: 1,
    },
    ctaText = "WhatsApp @L3ntils",
    ctaUrl = "https://wa.me/L3ntils",
    className = "",
    style,
  },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const layoutId = useId();
  const cardId = `${layoutId}-contact-card`;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  const avatarSrc =
    typeof cardAvatar === "string" ? cardAvatar : cardAvatar?.src || "/images/avatar.svg";
  const avatarAlt =
    (typeof cardAvatar === "object" && cardAvatar?.alt) || `${cardName} avatar`;

  return (
    <LayoutGroup id={layoutId}>
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={className}
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "min(374px, calc(100vw - 32px))",
          fontFamily: "var(--font-hero, inherit)",
          ...style,
        }}
      >
        <div style={{ zIndex: 2 }}>
          <ButtonMain
            isOpen={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            textDefault={buttonTextDefault}
            textHover={buttonHoverTextHover}
            colorDefault={buttonColorDefault}
            bgColorDefault={buttonBGColorDefault}
            colorHover={buttonHoverColorHover}
            bgColorHover={buttonHoverBGColorHover}
            iconDefaultColor={iconDefaultIconColor}
            iconHoverColor={iconHoverIconColor}
            borderDefault={buttonHoverBorder}
            backgroundBlur={buttonDefaultBackgroundBlur}
            ariaControls={cardId}
          />
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id={cardId}
              role="region"
              aria-label={`Contact card for ${cardName}`}
              initial={{ opacity: 0, y: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={springCard}
              style={{
                marginTop: "14px",
                width: "100%",
                padding: "22px",
                borderRadius: `${cardRadius}px`,
                backgroundColor: cardBGColor,
                backdropFilter: cardBGBlurDefault
                  ? `blur(${cardBGBlurDefault}px)`
                  : undefined,
                WebkitBackdropFilter: cardBGBlurDefault
                  ? `blur(${cardBGBlurDefault}px)`
                  : undefined,
                border: `${cardBorder.borderWidth}px ${cardBorder.borderStyle} ${cardBorder.borderColor}`,
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.48)",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: "24px",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "14px",
                  width: "100%",
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={springAvatar}
                  style={{
                    position: "relative",
                    width: "clamp(88px, 24vw, 118px)",
                    height: "clamp(88px, 24vw, 118px)",
                    flexShrink: 0,
                  }}
                >
                  <motion.img
                    src={avatarSrc}
                    alt={avatarAlt}
                    whileHover={{ scale: 1.06 }}
                    transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "28px",
                      border: "1px solid rgb(212, 212, 212)",
                      display: "block",
                    }}
                  />
                  <VerifiedBadge />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={springDetails}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    gap: "12px",
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: "4px",
                      textAlign: "right",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "7px",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "999px",
                          backgroundColor: "rgb(45, 200, 75)",
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          color: cardNameColor,
                          fontFamily: "var(--font-hero, inherit)",
                          fontSize: "20px",
                          letterSpacing: "0.02em",
                          lineHeight: 1.15,
                        }}
                      >
                        {cardName}
                      </span>
                    </div>
                    <span
                      style={{
                        color: cardTitleColor,
                        fontFamily: "var(--font-hero, inherit)",
                        fontSize: "13px",
                        letterSpacing: "0.03em",
                        lineHeight: 1.25,
                      }}
                    >
                      {cardTitleText}
                    </span>
                  </div>

                  <ButtonPillButton label={ctaText} href={ctaUrl} />
                </motion.div>
              </div>

              <ElementsEmailHover
                email={cardEmail}
                color={cardEmailColor}
                labelColor={cardEmailLabelColor}
                size={cardEmailSize}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
});

ContactButton.displayName = "Contact Button NJSB";

addPropertyControls(ContactButton, {
  buttonTextDefault: {
    type: ControlType.String,
    title: "Button = Text Default",
    defaultValue: "Contact",
  },
  buttonHoverTextHover: {
    type: ControlType.String,
    title: "Button Hover = Text Hover",
    defaultValue: "Let's Talk",
  },
  cardName: {
    type: ControlType.String,
    title: "Card = Name",
    defaultValue: "Kamande Muiruri",
  },
  cardTitleText: {
    type: ControlType.String,
    title: "Card = Title Text",
    defaultValue: "Website Designer & Developer",
  },
  cardEmail: {
    type: ControlType.String,
    title: "Card = Email",
    defaultValue: "kamandemuiruri101@gmail.com",
  },
  cardBGColor: {
    type: ControlType.Color,
    title: "Card = BG Color",
    defaultValue: "rgb(255, 255, 255)",
  },
  cardRadius: {
    type: ControlType.Number,
    title: "Card = Radius",
    defaultValue: 32,
  },
});

export default ContactButton;
