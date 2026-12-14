/* components/layout/RouteEffects.tsx: the effects that depend on the page markup.
   Parallax reads each [data-parallax] box once per frame and only writes when the value
   changes. Magnetic buttons lean towards the pointer. In-page links glide to their section. */

import { useEffect } from "react";
import { clamp, lerp } from "../../lib/dom";
import { finePointer, motion } from "../../lib/motion";
import { scroll, addTask, removeTask } from "../../lib/ticker";

function setupParallax(): () => void {
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]")).map((el) => ({
    el,
    speed: parseFloat(el.getAttribute("data-parallax") || "0") || 0,
    on: false,
    last: null as number | null,
  }));
  if (!items.length) return () => {};

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const item = items.find((p) => p.el === e.target);
        if (item) item.on = e.isIntersecting;
      }
    },
    { rootMargin: "20% 0px 20% 0px" },
  );
  items.forEach((p) => io.observe(p.el));

  const task = () => {
    if (!motion.enabled) return;
    const vh = scroll.vh;
    for (const item of items) {
      if (!item.on) continue;
      const r = item.el.getBoundingClientRect();
      const offset = r.top + r.height / 2 - vh / 2;
      const v = Math.round(clamp(-offset * item.speed, -90, 90) * 10) / 10;
      if (v === item.last) continue;
      item.el.style.setProperty("--py", v + "px");
      item.last = v;
    }
  };
  addTask(task);

  const off = motion.subscribe(() => {
    if (motion.enabled) return;
    for (const item of items) {
      item.el.style.setProperty("--py", "0px");
      item.last = null;
    }
  });

  return () => {
    io.disconnect();
    removeTask(task);
    off();
  };
}

function setupMagnetic(): () => void {
  if (!finePointer.matches) return () => {};
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]")).map((el) => ({
    el,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    last: "",
  }));
  if (!items.length) return () => {};

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !motion.enabled) return;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const reach = Math.max(r.width, r.height) * 0.85;
      if (Math.hypot(dx, dy) < reach) {
        it.tx = clamp(dx * 0.28, -16, 16);
        it.ty = clamp(dy * 0.28, -12, 12);
      } else {
        it.tx = 0;
        it.ty = 0;
      }
    }
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const task = () => {
    for (const it of items) {
      if (!motion.enabled) {
        it.tx = it.ty = 0;
      }
      it.x = lerp(it.x, it.tx, 0.18);
      it.y = lerp(it.y, it.ty, 0.18);
      if (Math.abs(it.x - it.tx) < 0.05 && Math.abs(it.y - it.ty) < 0.05 && it.tx === 0) it.x = it.y = 0;
      // the offset goes into custom properties, so the stylesheet's transform (lift + press) stays in charge
      const t = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
      if (t !== it.last) {
        it.el.style.setProperty("--mx", `${it.x.toFixed(2)}px`);
        it.el.style.setProperty("--my", `${it.y.toFixed(2)}px`);
        it.last = t;
      }
    }
  };
  addTask(task);

  return () => {
    window.removeEventListener("pointermove", onMove);
    removeTask(task);
  };
}

/** In-page links glide to their section; everything else is native scrolling. */
function useAnchorLinks(): void {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const hash = a.getAttribute("href") || "";
      const section = document.getElementById(hash.slice(1));
      if (!section) return;
      e.preventDefault();
      section.scrollIntoView({ behavior: motion.enabled ? "smooth" : "auto", block: "start" });
      if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
      try {
        history.replaceState(null, "", hash);
      } catch {
        /* ignore */
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

export function RouteEffects({ route }: { route: string }) {
  useAnchorLinks();
  useEffect(() => {
    const stopParallax = setupParallax();
    const stopMagnetic = setupMagnetic();
    return () => {
      stopParallax();
      stopMagnetic();
    };
  }, [route]);
  return null;
}
