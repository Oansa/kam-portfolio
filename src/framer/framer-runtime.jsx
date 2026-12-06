import * as React from "react";
import { forwardRef, useEffect, useState } from "react";

export const ControlType = {
  Array: "array",
  Boolean: "boolean",
  Color: "color",
  Enum: "enum",
  EventHandler: "eventhandler",
  File: "file",
  Image: "image",
  Link: "link",
  Number: "number",
  Object: "object",
  ResponsiveImage: "responsiveimage",
  String: "string",
  Border: "border",
  VectorSetItem: "vectorsetitem",
  ChangeHandler: "changehandler",
};

export const RenderTarget = {
  canvas: "CANVAS",
  preview: "PREVIEW",
  export: "EXPORT",
  thumbnail: "THUMBNAIL",
  current() {
    return RenderTarget.preview;
  },
};

export function useIsStaticRenderer() {
  return false;
}

export function addPropertyControls() {}
export function addFonts() {}
export function getFonts() {
  return [];
}
export function patchBorderRadiusScaleCorrector() {
  return () => {};
}
export function getLoadingLazyAtYPosition() {
  return "eager";
}
export function forwardLoader() {
  return Promise.resolve();
}

export function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function useLocaleInfo() {
  return {
    activeLocale: null,
    contentLocale: null,
    setLocale: () => {},
  };
}

export function useComponentViewport() {
  return { x: 0, y: 0, width: 1440, height: 900 };
}

export function ComponentViewportProvider({ children }) {
  return <>{children}</>;
}

export const SmartComponentScopedContainer = forwardRef(
  function SmartComponentScopedContainer(
    { children, className, style, id },
    ref
  ) {
    return (
      <div ref={ref} id={id} className={className} style={style}>
        {children}
      </div>
    );
  }
);

const injectedCssIds = new Set();

export function withCSS(Component, css, scopingClass) {
  const Wrapped = forwardRef(function WithCSSWrapper(props, ref) {
    useEffect(() => {
      if (typeof document === "undefined" || !css || injectedCssIds.has(scopingClass)) {
        return;
      }
      injectedCssIds.add(scopingClass);
      const styleEl = document.createElement("style");
      styleEl.setAttribute("data-framer-css", scopingClass || "framer");
      styleEl.textContent = Array.isArray(css) ? css.join("\n") : String(css);
      document.head.appendChild(styleEl);
    }, []);

    return <Component {...props} ref={ref} className={cx(scopingClass, props.className)} />;
  });
  Wrapped.displayName = Component.displayName || Component.name || "WithCSS";
  return Wrapped;
}

export function withFX(Component) {
  return Component;
}

export function useVariantState({
  cycleOrder = [],
  defaultVariant,
  enabledGestures = {},
  variant,
  variantClassNames = {},
}) {
  const [internalVariant, setInternalVariant] = useState(
    variant || defaultVariant || cycleOrder[0]
  );
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const baseVariant = variant ?? internalVariant;
  const hoverKey = `${baseVariant}-hover`;
  const hasHover = Boolean(enabledGestures?.[baseVariant]?.hover);
  const gestureVariant = hovered && hasHover ? hoverKey : undefined;

  const variants = gestureVariant ? [baseVariant, gestureVariant] : [baseVariant];
  const classNames = cx(
    variantClassNames[baseVariant],
    hovered && hasHover ? "hover" : ""
  );

  const gestureHandlers = hasHover
    ? {
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => {
          setHovered(false);
          setPressed(false);
        },
        onPointerDown: () => setPressed(true),
        onPointerUp: () => setPressed(false),
      }
    : {};

  return {
    baseVariant,
    classNames,
    clearLoadingGesture: () => {},
    gestureHandlers,
    gestureVariant,
    isLoading: false,
    setGestureState: ({ isHovered, isPressed } = {}) => {
      if (typeof isHovered === "boolean") setHovered(isHovered);
      if (typeof isPressed === "boolean") setPressed(isPressed);
    },
    setVariant: setInternalVariant,
    variants,
    pressed,
  };
}

export function useActiveVariantCallback() {
  return {
    activeVariantCallback: (fn) => (...args) => fn?.(...args),
    delay: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

export function useOverlayState() {
  return useState(false);
}

export function Floating({ children, className, style }) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

export function RichText({ children, className, style }) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

export const Image = forwardRef(function FramerImage(
  { background, src, alt, className, style },
  ref
) {
  const resolvedSrc = background?.src || src;
  const resolvedAlt = background?.alt ?? alt ?? "";
  return (
    <img
      ref={ref}
      src={resolvedSrc}
      alt={resolvedAlt}
      className={className}
      style={{ objectFit: "cover", display: "block", ...style }}
    />
  );
});

export function SVG({ className, style, svg }) {
  return (
    <div
      className={className}
      style={style}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg || "" }}
    />
  );
}

export function Instance({ Component, ...props }) {
  if (!Component) return null;
  return <Component {...props} />;
}

export function Link({ href, openInNewTab, children }) {
  if (React.isValidElement(children)) {
    if (!href) return children;
    return React.cloneElement(children, {
      href,
      target: openInNewTab ? "_blank" : children.props?.target,
      rel: openInNewTab ? "noopener noreferrer" : children.props?.rel,
    });
  }
  return (
    <a
      href={href}
      target={openInNewTab ? "_blank" : undefined}
      rel={openInNewTab ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
