"use client";

import { useEffect } from "react";
import { recordPlayTime } from "@/services/parent/activity";
import { recordSittingTime } from "@/game-engine/session";

/**
 * Counts screen time on pages outside the games (the calm corner), into the
 * parent's report, the daily limit and the sitting, while the page is shown.
 */
export function usePlayClock(childId: string, id: string, active = true) {
  useEffect(() => {
    if (!active) return;
    let since = document.visibilityState === "visible" ? Date.now() : null;
    const flush = () => {
      if (since == null) return;
      const secs = Math.round((Date.now() - since) / 1000);
      since = Date.now();
      if (secs > 0) {
        recordPlayTime(childId, id, secs);
        recordSittingTime(childId, secs);
      }
    };
    const onVis = () => {
      if (document.visibilityState === "visible") since = Date.now();
      else {
        flush();
        since = null;
      }
    };
    const timer = setInterval(flush, 15000);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      flush();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [childId, id, active]);
}
