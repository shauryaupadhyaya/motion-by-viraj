/* lib/motion.ts: is motion allowed?
   Motion is ON unless the visitor's own system asks for reduced motion.
   There is no site switch. A saved "off" value from the old footer button
   must not turn the moving banner, camera, reveals, timeline or photo
   preview off, so it is cleared here and never read. */

const query = window.matchMedia("(prefers-reduced-motion: reduce)");

try {
  localStorage.removeItem("mv-motion");
} catch {
  /* storage blocked: fine */
}

let enabled = !query.matches;
const listeners = new Set<() => void>();

function sync(): void {
  enabled = !query.matches;
  document.documentElement.classList.toggle("reduce-motion", !enabled);
  for (const fn of listeners) fn();
}
sync();

query.addEventListener("change", sync);

export const motion = {
  get enabled(): boolean {
    return enabled;
  },
  get systemReduced(): boolean {
    return query.matches;
  },
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /* Kept for old callers. Motion follows the system setting only. */
  toggle(): void {
    sync();
  },
};

/** True on a normal mouse or trackpad (not touch). Used for hover effects. */
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

/** Call fn once, after the browser has drawn the current frame. */
export function nextFrame(fn: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}
