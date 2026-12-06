import { useId, forwardRef } from "react";
import { LayoutGroup, motion } from "framer-motion";
import GlassCapsule from "./GlassCapsule.js";

const CapsulePal = forwardRef(function CapsulePal(
  {
    face = "big",
    mouth = "smile",
    follow = "page",
    reactions = false,
    background = "#09070a",
    coreColor = "#FF6A3D",
    scale = 130,
    frost = 8,
    reach = 10,
    lean = 10,
    blink = 10,
    floatAmount = 7,
    quality = "high",
    ariaLabel = "Interactive glowing character in a glass capsule following the cursor",
    advanced,
    className = "",
    style,
    ...rest
  },
  ref
) {
  const layoutId = useId();
  return (
    <LayoutGroup id={layoutId}>
      <motion.div
        ref={ref}
        className={className}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          overflow: "hidden",
          ...style,
        }}
        {...rest}
      >
        <GlassCapsule
          face={face}
          mouth={mouth}
          follow={follow}
          reactions={reactions}
          background={background}
          coreColor={coreColor}
          scale={scale}
          frost={frost}
          reach={reach}
          lean={lean}
          blink={blink}
          floatAmount={floatAmount}
          quality={quality}
          ariaLabel={ariaLabel}
          advanced={{
            blinkMs: 140,
            coreGloss: 22,
            coreSize: 56,
            eyeColor: "rgb(255, 246, 236)",
            eyeSize: 9,
            eyeSpacing: 40,
            followMs: 100,
            gloss: 100,
            glow: 100,
            grain: 100,
            inkColor: "rgb(43, 15, 8)",
            lightAngle: 0,
            maxTurn: 36,
            restX: 8,
            restY: 6,
            seamAngle: 60,
            seamOffset: -4,
            seamTilt: 62,
            wall: 8,
            ...advanced,
          }}
          style={{ width: "100%", height: "100%", borderRadius: "50%" }}
        />
      </motion.div>
    </LayoutGroup>
  );
});

CapsulePal.displayName = "Capsule Pal";
export default CapsulePal;
