/* components/lightbox/Lightbox.tsx: full-screen photo viewer.
   Next / previous buttons, arrow keys, swipe on phones (swipe down to close), Esc, a big Close
   button, focus kept inside while open and returned to the photo you clicked when it closes. */

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { PhotoRef } from "../../content/types";
import { pad2 } from "../../lib/dom";
import { motion } from "../../lib/motion";
import { imgAttrs, photoUrl } from "../../lib/photos";

type OpenArgs = { list: PhotoRef[]; start: number; trigger?: HTMLElement | null };

type LightboxApi = (list: PhotoRef[], start: number, trigger?: HTMLElement | null) => void;

const LightboxContext = createContext<LightboxApi>(() => {});

export function useLightbox(): LightboxApi {
  return useContext(LightboxContext);
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(OpenArgs & { isOpen: boolean }) | null>(null);
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const open = useCallback<LightboxApi>((list, start, trigger) => {
    if (!list.length) return;
    triggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setIndex(Math.max(0, start));
    setState({ list, start, trigger, isOpen: false });
  }, []);

  const close = useCallback(() => {
    setState((s) => (s ? { ...s, isOpen: false } : s));
    document.documentElement.classList.remove("lb-open");
    const shell = document.getElementById("app-shell");
    if (shell) shell.removeAttribute("inert");
    const menu = document.getElementById("mobile-menu");
    if (menu && !menu.classList.contains("is-open")) menu.setAttribute("inert", "");
    triggerRef.current?.focus({ preventScroll: true });
    if (motion.enabled) window.setTimeout(() => setState(null), 280);
    else setState(null);
  }, []);

  /* open: lock the page behind and move focus into the viewer */
  useEffect(() => {
    if (!state) return;
    const shell = document.getElementById("app-shell");
    if (shell) shell.setAttribute("inert", "");
    document.documentElement.classList.add("lb-open");
    requestAnimationFrame(() => {
      setState((s) => (s ? { ...s, isOpen: true } : s));
      closeRef.current?.focus({ preventScroll: true });
    });
  }, [state?.list]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = state?.list ?? [];
  const total = list.length;
  const item = list[index];

  const go = useCallback(
    (step: number) => {
      if (total < 2) return;
      setIndex((i) => (i + step + total) % total);
    },
    [total],
  );

  /* keyboard: arrows, Esc, and Tab stays inside the viewer */
  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Tab") {
        const items = [closeRef.current, prevRef.current, nextRef.current].filter(
          (b): b is HTMLButtonElement => !!b && !b.hidden,
        );
        const i = items.indexOf(document.activeElement as HTMLButtonElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && (i === items.length - 1 || i < 0)) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state, close, go]);

  /* a new photo slides in */
  useEffect(() => {
    if (!state || !item || !imgRef.current) return;
    if (motion.enabled && imgRef.current.animate) {
      imgRef.current.animate(
        [
          { opacity: 0, transform: "scale(1.04)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }
  }, [index, state, item]);

  /* swipe: left/right for next/previous, down to close */
  useEffect(() => {
    const stage = stageRef.current;
    if (!state || !stage) return;
    let sx = 0;
    let sy = 0;
    let dx = 0;
    let dy = 0;
    let tracking = false;
    let axis = "";

    const down = (e: PointerEvent) => {
      const img = imgRef.current;
      if (e.pointerType === "mouse" || !img || e.target !== img) return;
      tracking = true;
      axis = "";
      sx = e.clientX;
      sy = e.clientY;
      dx = dy = 0;
      stage.setPointerCapture(e.pointerId);
      img.style.transition = "none";
    };
    const move = (e: PointerEvent) => {
      const img = imgRef.current;
      if (!tracking || !img) return;
      dx = e.clientX - sx;
      dy = e.clientY - sy;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis === "x") img.style.transform = `translate3d(${dx}px,0,0)`;
      else if (axis === "y" && dy > 0) {
        img.style.transform = `translate3d(0,${dy}px,0) scale(${1 - Math.min(dy, 300) / 1500})`;
        rootRef.current?.style.setProperty("--fade", String(1 - Math.min(dy, 260) / 400));
      }
    };
    const end = () => {
      const img = imgRef.current;
      if (!tracking || !img) return;
      tracking = false;
      img.style.transition = "transform .3s cubic-bezier(.2,.8,.2,1)";
      rootRef.current?.style.removeProperty("--fade");
      if (axis === "x" && Math.abs(dx) > 60) {
        img.style.transform = "";
        go(dx < 0 ? 1 : -1);
      } else if (axis === "y" && dy > 110) {
        img.style.transform = "";
        close();
      } else img.style.transform = "";
      window.setTimeout(() => {
        if (img) img.style.transition = "";
      }, 320);
    };
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    return () => {
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", end);
      stage.removeEventListener("pointercancel", end);
    };
  }, [state, go, close]);

  return (
    <LightboxContext.Provider value={open}>
      {children}
      {state && item ? (
        <div
          className={`lb${state.isOpen ? " is-open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          ref={rootRef}
          style={{ "--accent": item.sport.accent } as React.CSSProperties}
        >
          <div className="lb__backdrop" onClick={close} />
          <div className="lb__stage" ref={stageRef} onClick={(e) => e.target === e.currentTarget && close()}>
            <img
              className="lb__img"
              ref={imgRef}
              key={item.photo.src}
              {...imgAttrs(item.photo, { eager: true })}
            />
          </div>
          <button className="lb__close" type="button" aria-label="Close photo viewer" ref={closeRef} onClick={close}>
            <span className="lb__close-text">Close</span>
            <span className="lb__x" aria-hidden="true">
              ✕
            </span>
          </button>
          <button
            className="lb__nav lb__prev"
            type="button"
            aria-label="Previous photo"
            ref={prevRef}
            hidden={total < 2}
            onClick={() => go(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            className="lb__nav lb__next"
            type="button"
            aria-label="Next photo"
            ref={nextRef}
            hidden={total < 2}
            onClick={() => go(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
          <div className="lb__bar">
            <p className="lb__caption">
              {item.sport.name} {pad2(item.index + 1)}
            </p>
            <p className="lb__count">
              {pad2(index + 1)} / {pad2(total)}
            </p>
          </div>
          <p className="sr-only" aria-live="polite">
            Photo {index + 1} of {total}. {item.photo.alt}
          </p>
        </div>
      ) : null}
    </LightboxContext.Provider>
  );
}

/** Small helper: the full-size URL of one photo (used for preloading neighbours). */
export function preload(photo: PhotoRef["photo"]): void {
  const img = new Image();
  img.src = photoUrl(photo);
}
