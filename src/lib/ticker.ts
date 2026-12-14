/* lib/ticker.ts: one shared animation loop and one shared scroll state.
   Every moving thing registers here instead of running its own
   requestAnimationFrame, and reads the scroll values instead of measuring the
   page again. The loop sleeps when the tab is hidden or nothing is registered. */

export type Frame = (dt: number, now: number) => void;

const tasks: Frame[] = [];
let running = false;
let last = 0;

export const scroll = {
  y: typeof window === "undefined" ? 0 : window.scrollY,
  vy: 0,
  dir: 1,
  vh: typeof window === "undefined" ? 0 : window.innerHeight,
  vw: typeof window === "undefined" ? 0 : window.innerWidth,
};

function start(): void {
  if (running || document.hidden) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function frame(now: number): void {
  const dt = Math.min(64, now - last);
  last = now;
  for (const task of tasks) task(dt, now);
  if (tasks.length && !document.hidden) requestAnimationFrame(frame);
  else running = false;
}

export function addTask(fn: Frame): Frame {
  if (!tasks.includes(fn)) tasks.push(fn);
  start();
  return fn;
}

export function removeTask(fn: Frame): void {
  const i = tasks.indexOf(fn);
  if (i >= 0) tasks.splice(i, 1);
}

let lastY = scroll.y;

addTask(() => {
  const y = window.scrollY || 0;
  const d = y - lastY;
  lastY = y;
  scroll.y = y;
  scroll.vy = scroll.vy + (d - scroll.vy) * 0.2; // smoothed pixels per frame
  if (Math.abs(d) > 0.5) scroll.dir = d > 0 ? 1 : -1;
  scroll.vh = window.innerHeight;
  scroll.vw = window.innerWidth;
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) start();
});
