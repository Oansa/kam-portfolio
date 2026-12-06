import { forwardRef } from "react";
import { motion } from "framer-motion";

const transition1 = { bounce: 0.2, delay: 0, duration: 0.45, type: "spring" };

const ButtonPillButton = forwardRef(function ButtonPillButton(
  {
    label = "WhatsApp @L3ntils",
    href = "https://wa.me/L3ntils",
    bgColor = "rgb(0, 0, 0)",
    textColor = "rgb(255, 255, 255)",
    iconBgColor = "rgb(255, 255, 255)",
    iconColor = "rgb(0, 0, 0)",
    className = "",
    style,
  },
  ref
) {
  return (
    <motion.a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.04, rotate: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={transition1}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "6px 12px 6px 6px",
        borderRadius: "500px",
        backgroundColor: bgColor,
        color: textColor,
        textDecoration: "none",
        fontFamily: "var(--font-hero, inherit)",
        fontSize: "13px",
        fontWeight: 400,
        letterSpacing: "0.03em",
        lineHeight: 1,
        cursor: "pointer",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          backgroundColor: iconBgColor,
          color: iconColor,
          flexShrink: 0,
        }}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      </span>
      <span>{label}</span>
    </motion.a>
  );
});

ButtonPillButton.displayName = "Button/Pill Button";
export default ButtonPillButton;
