"use client";

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 2000;

/**
 * Small "Bố mẹ" button that only opens after a 2-second press-and-hold.
 * Toddlers tap; they rarely hold still. This is a light in-app guard only;
 * real parent auth (PIN / account) comes with the Parent Zone later.
 */
export function ParentGate({ onOpen }: { onOpen: () => void }) {
  const [progress, setProgress] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef<number | null>(null);

  const stop = () => {
    start.current = null;
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    setProgress(0);
  };

  useEffect(() => stop, []);

  return (
    <button
      type="button"
      aria-label="Dành cho bố mẹ: giữ 2 giây để mở cài đặt"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const t0 = performance.now();
        start.current = t0;
        const tick = () => {
          if (start.current !== t0) return;
          const p = Math.min(1, (performance.now() - t0) / HOLD_MS);
          setProgress(p);
          if (p >= 1) {
            stop();
            onOpen();
            return;
          }
          raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-12 items-center gap-2 overflow-hidden rounded-full bg-white/80 px-4 text-sm font-bold text-slate-500 shadow-sm select-none"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-amber-200"
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative">⚙️ Bố mẹ (giữ 2 giây)</span>
    </button>
  );
}
