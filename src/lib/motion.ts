/* lib/motion.ts: is motion allowed? (the system setting, or the footer switch).
   Every component asks this module instead of reading the media query itself.
   Motion is ON unless the visitor's system asks for reduced motion OR they
   switch it off. When it is off the page uses a calm version: no parallax, no
   moving band, no reveal animations, nothing hidden. */

const STORAGE_KEY = "mv-motion";
const query = window.matchMedia("(prefers-reduced-motion: reduce)");

let userOff = false;
try {
  userOff = localStorage.getItem(STORAGE_KEY) === "off";
} catch {
  /* storage blocked: fine */
}

let enabled = !(query.matches || userOff);
const listeners = new Set<() => void>();

function sync(): void {
  enabled = !(query.matches || userOff);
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
  toggle(): void {
    userOff = !userOff;
    try {
      localStorage.setItem(STORAGE_KEY, userOff ? "off" : "on");
    } catch {
      /* ignore */
    }
    sync();
  },
};

/** True on a normal mouse or trackpad (not touch). Used for hover effects. */
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

/** Call fn once, after the browser has drawn the current frame. */
export function nextFrame(fn: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}
