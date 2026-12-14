/* components/ui/Reveal.tsx: the element slides or opens up when it first comes into view. */

import { createElement, useCallback, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useInView } from "../../hooks/useInView";

type RevealProps = {
  as?: ElementType;
  kind?: "up" | "mask";
  /** a small stagger between neighbours */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Reveal({ as = "div", kind = "up", delay = 0, className = "", style, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  /* A mask starts fully clipped, and a fully clipped element counts as invisible, so for a mask
     we watch the (unclipped) parent and reveal the mask itself. */
  const target = useCallback(
    () => (kind === "mask" ? (ref.current?.parentElement ?? null) : ref.current),
    [kind],
  );
  const show = useCallback(() => setShown(true), []);
  useInView(target, show);

  return createElement(
    as,
    {
      ref,
      "data-reveal": kind,
      className: (className + (shown ? " is-in" : "")).trim(),
      style: { ...style, ...(delay ? { "--i": delay } : {}) } as CSSProperties,
    },
    children,
  );
}
