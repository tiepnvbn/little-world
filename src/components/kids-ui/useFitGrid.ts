"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Picks the column count that gives `n` square tiles the biggest size that
 * still fits the measured box, so answer cards fill a phone in portrait, a
 * phone on its side, a tablet or a desktop window without scrolling.
 */
export function bestFit(n: number, width: number, height: number, gap: number, max: number) {
  let best = { cols: Math.min(n, 1), size: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    // Same number of rows with one column less is more balanced (2×2, not 3+1).
    if (cols > 1 && Math.ceil(n / (cols - 1)) === rows) continue;
    const size = Math.min((width - gap * (cols - 1)) / cols, (height - gap * (rows - 1)) / rows, max);
    // On a tie (both capped by `max`) prefer more columns: a squat block sits better.
    if (size >= best.size - 0.5) best = { cols, size };
  }
  return { cols: best.cols, size: Math.max(0, Math.floor(best.size)) };
}

export function useFitGrid<T extends HTMLElement>(n: number, { gap = 16, max = 320 } = {}) {
  const ref = useRef<T>(null);
  const [fit, setFit] = useState({ cols: Math.min(n, 3), size: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const next = bestFit(n, r.width, r.height, gap, max);
      setFit((f) => (f.cols === next.cols && f.size === next.size ? f : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [n, gap, max]);

  return { ref, ...fit };
}
