import { useState, forwardRef } from "react";
import { motion } from "framer-motion";

const transition1 = { bounce: 0.2, delay: 0, duration: 0.4, type: "spring" };

const ElementsEmailHover = forwardRef(function ElementsEmailHover(
  {
    email = "kamandemuiruri101@gmail.com",
    color = "rgb(0, 0, 0)",
    labelColor = "rgb(115, 115, 115)",
    size = 20,
    className = "",
    style,
  },
  ref
) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        width: "100%",
        fontFamily: "var(--font-hero, inherit)",
        ...style,
      }}
    >
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: hovered ? 1 : 0,
          x: hovered ? 0 : 12,
        }}
        transition={transition1}
        style={{
          fontSize: "12px",
          letterSpacing: "0.03em",
          color: labelColor,
          marginBottom: "2px",
          pointerEvents: "none",
        }}
      >
        Almost There!
      </motion.span>
      <a
        href={`mailto:${email}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label={`Send email to ${email}`}
        style={{
          color,
          fontFamily: "var(--font-hero, inherit)",
          fontSize: `clamp(16px, 4.4vw, ${size}px)`,
          letterSpacing: "0.02em",
          lineHeight: 1.25,
          textDecoration: hovered ? "underline" : "none",
          textDecorationThickness: "2px",
          textUnderlineOffset: "4px",
          wordBreak: "break-word",
          maxWidth: "100%",
          textAlign: "right",
          display: "inline-block",
        }}
      >
        {email}
      </a>
    </div>
  );
});

ElementsEmailHover.displayName = "Elements/Email Hover";
export default ElementsEmailHover;
