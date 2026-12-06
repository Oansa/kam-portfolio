import * as React from "react";
import { forwardRef } from "react";
import { cx, withCSS } from "framer";

const mask =
  'url(\'data:image/svg+xml,<svg display="block" role="presentation" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M 0 10 L 10 0 M 0 0 L 10 0 L 10 10" fill="transparent" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" stroke="rgb(0,0,0)" transform="translate(7 7)"/></svg>\') alpha no-repeat center / contain';

const Component = forwardRef(function ArrowUpRight(
  { style, className, color, n2nHSaXfp, stroke, ...restProps },
  ref
) {
  const iconColor = color ?? stroke ?? n2nHSaXfp ?? "currentColor";
  return (
    <div
      {...restProps}
      ref={ref}
      aria-hidden="true"
      className={cx("framer-u4Slx", className)}
      style={{
        "--1df8v9o": iconColor,
        ...style,
      }}
    />
  );
});

const css = [
  `.framer-u4Slx { -webkit-mask: ${mask}; mask: ${mask}; aspect-ratio: 1; background-color: var(--1df8v9o, currentColor); width: 20px; height: 20px; flex-shrink: 0; }`,
];

const ArrowUpRight = withCSS(Component, css, "framer-u4Slx");
ArrowUpRight.displayName = "Arrow Up Right";
export default ArrowUpRight;
