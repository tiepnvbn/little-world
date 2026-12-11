"use client";

import { useEffect } from "react";
import { unlockAudio } from "@/game-engine/audio";
import { useReducedMotion } from "@/game-engine/settings";

/**
 * App-wide side effects: unlock audio on first touch, mirror the motion
 * preference onto <html>, and register the service worker in production.
 */
export function AppEffects() {
  const reduce = useReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduce ? "true" : "false";
  }, [reduce]);

  useEffect(() => {
    const onFirst = () => unlockAudio();
    window.addEventListener("pointerdown", onFirst, { passive: true });
    return () => window.removeEventListener("pointerdown", onFirst);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      /* offline support is best-effort */
    });
  }, []);

  return null;
}
