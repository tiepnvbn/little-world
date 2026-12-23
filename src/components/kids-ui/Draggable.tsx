"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Touch-first drag source. On release it finds the element under the finger
 * marked with `data-drop="<id>"` and reports it. A plain tap (no movement)
 * calls `onTap` instead, so every drag game also works tap-tap.
 */
export function Draggable({
  children,
  onDrop,
  onTap,
  disabled,
  className = "",
  style,
  label,
}: {
  children: ReactNode;
  onDrop: (targetId: string | null) => void;
  onTap?: () => void;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  label: string;
}) {
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const origin = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);

  return (
    <div
      role="button"
      aria-label={label}
      tabIndex={disabled ? -1 : 0}
      className={`touch-none select-none ${className}`}
      style={{
        ...style,
        transform: offset ? `translate(${offset.x}px, ${offset.y}px) scale(1.1)` : undefined,
        transition: offset ? "none" : "transform 200ms ease",
        zIndex: offset ? 50 : undefined,
        position: "relative",
        cursor: disabled ? "default" : "grab",
        pointerEvents: disabled ? "none" : undefined,
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTap?.();
        }
      }}
      onPointerDown={(e) => {
        if (disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        moved.current = false;
      }}
      onPointerMove={(e) => {
        const o = origin.current;
        if (!o || o.id !== e.pointerId) return;
        const dx = e.clientX - o.x;
        const dy = e.clientY - o.y;
        if (!moved.current && Math.hypot(dx, dy) < 10) return;
        moved.current = true;
        setOffset({ x: dx, y: dy });
      }}
      onPointerUp={(e) => {
        const o = origin.current;
        if (!o || o.id !== e.pointerId) return;
        origin.current = null;
        if (!moved.current) {
          setOffset(null);
          onTap?.();
          return;
        }
        const el = e.currentTarget;
        // What lies under the finger, below the thing being dragged. (Hiding the dragged thing for the
        // look-up fails with reduced motion on: its 1 ms transition keeps it visible for that moment.)
        const under = document.elementsFromPoint(e.clientX, e.clientY).find((x) => !el.contains(x));
        const target = under?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;
        setOffset(null);
        onDrop(target);
      }}
      onPointerCancel={() => {
        origin.current = null;
        setOffset(null);
      }}
    >
      {children}
    </div>
  );
}
