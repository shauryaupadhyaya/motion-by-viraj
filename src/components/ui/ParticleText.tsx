/* components/ui/ParticleText.tsx: the letters are made of particles. A hidden copy of the text is drawn off-screen, particles are placed on its pixels, and the solid copy stays invisible. In reduced-motion mode the canvas hides and the solid text shows. */

import { useEffect, useRef } from "react";

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
}

export function ParticleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const label = textRef.current;
    if (!root || !canvas || !label) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.classList.contains("reduce-motion")) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let raf = 0;
    let particles: Particle[] = [];
    let pointer: { x: number; y: number } | null = null;

    function buildParticles(w: number, h: number) {
      const style = getComputedStyle(label!);
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.round(w * dpr));
      off.height = Math.max(1, Math.round(h * dpr));
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.scale(dpr, dpr);
      octx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      try {
        (octx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing =
          style.letterSpacing;
      } catch {
        /* older browsers ignore this */
      }
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#fff";
      octx.fillText(text, w / 2, h / 2);

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const gap = Math.max(4, Math.min(9, w / 180));
      const step = Math.max(1, Math.round(gap * dpr));
      const next: Particle[] = [];
      for (let py = 0; py < off.height; py += step) {
        for (let px = 0; px < off.width; px += step) {
          if (data[(py * off.width + px) * 4 + 3] < 128) continue;
          const hx = px / dpr + (Math.random() - 0.5) * 1.5;
          const hy = py / dpr + (Math.random() - 0.5) * 1.5;
          next.push({
            hx,
            hy,
            x: hx + (Math.random() - 0.5) * 24,
            y: hy + (Math.random() - 0.5) * 24,
            vx: 0,
            vy: 0,
            size: Math.max(1, gap * 0.3) + Math.random() * 0.8,
            phase: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 0.8,
          });
        }
      }
      particles = next;
    }

    function resize() {
      const w = root!.clientWidth;
      const h = root!.clientHeight;
      if (!w || !h) return;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles(w, h);
    }

    function animate(now: number) {
      const w = root!.clientWidth;
      const h = root!.clientHeight;
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = "#fff";
      for (const p of particles) {
        const tx = p.hx + Math.sin(now * 0.001 * p.speed + p.phase) * 1.3;
        const ty = p.hy + Math.cos(now * 0.0012 * p.speed + p.phase) * 1.3;
        p.vx = (p.vx + (tx - p.x) * 0.06) * 0.86;
        p.vy = (p.vy + (ty - p.y) * 0.06) * 0.86;
        if (pointer) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.01 && dist < 90) {
            const force = (1 - dist / 90) * 2.2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fill();
      }
      raf = requestAnimationFrame(animate);
    }

    function onPointerMove(e: PointerEvent) {
      const rect = root!.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function onPointerLeave() {
      pointer = null;
    }

    resize();
    raf = requestAnimationFrame(animate);
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerleave", onPointerLeave);
    // Rebuild once the real font is in, so particles sit on the right letter shapes.
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) resize();
    });
    return () => {
      cancelled = true;
      ro.disconnect();
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [text]);

  return (
    <div ref={rootRef} className={`particle-text ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <span ref={textRef} className="particle-text__text">
        {text}
      </span>
    </div>
  );
}
