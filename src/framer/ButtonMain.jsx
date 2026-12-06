import { forwardRef } from "react";
import { motion } from "framer-motion";
import ArrowUpRight from "./ArrowUpRight.jsx";

const transition1 = { bounce: 0.1, delay: 0, duration: 0.45, type: "spring" };

const ButtonMain = forwardRef(function ButtonMain(
  {
    isOpen = false,
    onClick,
    textDefault = "Contact",
    textHover = "Let's Talk",
    colorDefault = "rgb(0, 0, 0)",
    bgColorDefault = "rgb(255, 255, 255)",
    colorHover = "rgb(255, 255, 255)",
    bgColorHover = "rgb(0, 0, 0)",
    iconDefaultColor = "rgb(0, 0, 0)",
    iconHoverColor = "rgb(255, 255, 255)",
    borderDefault = {
      borderColor: "rgb(227, 227, 227)",
      borderStyle: "solid",
      borderWidth: 1,
    },
    backgroundBlur = 8,
    ariaControls,
    className = "",
    style,
  },
  ref
) {
  const activeBg = isOpen ? bgColorHover : bgColorDefault;
  const activeColor = isOpen ? colorHover : colorDefault;
  const activeIconColor = isOpen ? iconHoverColor : iconDefaultColor;
  const label = isOpen ? textHover : textDefault;

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-controls={ariaControls}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={transition1}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "12px 18px",
        borderRadius: "500px",
        border: `${borderDefault.borderWidth}px ${borderDefault.borderStyle} ${borderDefault.borderColor}`,
        backgroundColor: activeBg,
        color: activeColor,
        backdropFilter: backgroundBlur ? `blur(${backgroundBlur}px)` : undefined,
        WebkitBackdropFilter: backgroundBlur
          ? `blur(${backgroundBlur}px)`
          : undefined,
        cursor: "pointer",
        fontFamily: "var(--font-hero, inherit)",
        fontSize: "18px",
        fontWeight: 400,
        letterSpacing: "0.02em",
        lineHeight: 1,
        textTransform: "uppercase",
        position: "relative",
        overflow: "hidden",
        transition:
          "background-color 0.35s cubic-bezier(0.22, 1, 0.36, 1), color 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        ...style,
      }}
    >
      <span
        style={{
          display: "inline-flex",
          order: isOpen ? 1 : 0,
          transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
          transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
        }}
      >
        <ArrowUpRight
          color={activeIconColor}
          style={{ width: "20px", height: "20px" }}
        />
      </span>
      <span style={{ order: isOpen ? 0 : 1, paddingTop: "1px" }}>{label}</span>
    </motion.button>
  );
});

ButtonMain.displayName = "Button/Main";
export default ButtonMain;
