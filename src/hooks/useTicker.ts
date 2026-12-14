/* hooks/useTicker.ts: run a function on the shared animation loop while mounted. */

import { useEffect, useRef } from "react";
import { addTask, removeTask, type Frame } from "../lib/ticker";

export function useTicker(fn: Frame): void {
  const held = useRef(fn);
  held.current = fn;
  useEffect(() => {
    const task: Frame = (dt, now) => held.current(dt, now);
    addTask(task);
    return () => removeTask(task);
  }, []);
}
