/* hooks/useMotion.ts: read the motion switch from React and re-render on change. */

import { useSyncExternalStore } from "react";
import { motion } from "../lib/motion";

export function useMotionEnabled(): boolean {
  return useSyncExternalStore(
    motion.subscribe,
    () => motion.enabled,
    () => true,
  );
}

export function useMotionSystemReduced(): boolean {
  return useSyncExternalStore(
    motion.subscribe,
    () => motion.systemReduced,
    () => false,
  );
}
