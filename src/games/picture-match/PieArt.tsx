"use client";

import { useId, type ReactNode } from "react";

/**
 * Round "foods" for the missing-slice game, drawn as flat SVG in a 100×100
 * box (centre 50,50, radius 46). Angles are degrees clockwise from 12 o'clock.
 */
const R = 46;
const C = 50;

function point(angle: number, r = R): [number, number] {
  const a = (angle * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
}

export function wedgePath(start: number, sweep: number, r = R): string {
  if (sweep >= 360) return `M${C - r} ${C}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const [x1, y1] = point(start, r);
  const [x2, y2] = point(start + sweep, r);
  return `M${C} ${C}L${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
}

/** Bounding box of a wedge: [x, y, width, height]. */
export function wedgeBox(start: number, sweep: number): [number, number, number, number] {
  const pts: [number, number][] = [[C, C], point(start), point(start + sweep)];
  for (let a = 0; a < 720; a += 90) if (a > start && a < start + sweep) pts.push(point(a));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

const SEEDS: [number, number][] = [
  [50, 22], [70, 30], [78, 50], [70, 70], [50, 78], [30, 70], [22, 50], [30, 30], [50, 40], [60, 52], [42, 60], [38, 44],
];

/** Each theme: the whole disk, and the colour of the cut lines. */
const THEMES: Record<string, { disk: ReactNode; line: string }> = {
  pizza: {
    line: "#B45309",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#E9A23B" />
        <circle cx={C} cy={C} r={39} fill="#FCD34D" />
        {SEEDS.filter((_, i) => i % 2 === 0).map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" fill="#DC2626" />
        ))}
        {SEEDS.filter((_, i) => i % 2 === 1).map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 3} ${y} q3 -4 6 0`} stroke="#16A34A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ))}
      </>
    ),
  },
  orange: {
    line: "#FFF7ED",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#F97316" />
        <circle cx={C} cy={C} r={41} fill="#FDBA74" />
        <circle cx={C} cy={C} r={6} fill="#FFF7ED" />
      </>
    ),
  },
  watermelon: {
    line: "#065F46",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#16A34A" />
        <circle cx={C} cy={C} r={41} fill="#ECFCCB" />
        <circle cx={C} cy={C} r={37} fill="#F43F5E" />
        {SEEDS.map(([x, y]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.8" ry="3" fill="#1E293B" transform={`rotate(${Math.atan2(y - C, x - C) * 57.3 + 90} ${x} ${y})`} />
        ))}
      </>
    ),
  },
  cake: {
    line: "#BE185D",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#F472B6" />
        <circle cx={C} cy={C} r={38} fill="#FCE7F3" />
        {SEEDS.map(([x, y], i) => (
          <rect
            key={`${x}-${y}`}
            x={x - 3}
            y={y - 1}
            width="6"
            height="2.2"
            rx="1"
            fill={["#3B82F6", "#FACC15", "#22C55E", "#A855F7"][i % 4]}
            transform={`rotate(${i * 47} ${x} ${y})`}
          />
        ))}
        <circle cx={C} cy={C} r="5" fill="#EF4444" />
      </>
    ),
  },
  blue: {
    line: "#FFFFFF",
    disk: <circle cx={C} cy={C} r={R} fill="#2F5BA8" />,
  },
};

/** The whole shape with its cut lines and, unless `filled`, one slice missing. */
export function Pie({ theme, slices, missing, filled }: { theme: string; slices: number; missing: number; filled: boolean }) {
  const t = THEMES[theme] ?? THEMES.blue;
  const step = 360 / slices;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-md" aria-hidden>
      {t.disk}
      {Array.from({ length: slices }, (_, i) => {
        const [x, y] = point(i * step);
        return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke={t.line} strokeWidth="1.8" />;
      })}
      {!filled && (
        <path
          d={wedgePath(missing * step, step, R - 0.5)}
          fill="#F8FAFC"
          stroke="#94A3B8"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/**
 * One slice (1/n of the shape) cut from `start`. `frame` is the side of the
 * square shown around it, shared by all choices so sizes stay comparable.
 */
export function Slice({ theme, n, start, frame }: { theme: string; n: number; start: number; frame: number }) {
  const t = THEMES[theme] ?? THEMES.blue;
  const clip = useId();
  const sweep = 360 / n;
  const [x, y, w, h] = wedgeBox(start, sweep);
  const vb = `${(x + w / 2 - frame / 2).toFixed(2)} ${(y + h / 2 - frame / 2).toFixed(2)} ${frame} ${frame}`;
  return (
    <svg viewBox={vb} className="h-full w-full drop-shadow-md" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d={wedgePath(start, sweep)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{t.disk}</g>
      <path d={wedgePath(start, sweep)} fill="none" stroke={t.line} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Square frame big enough for every slice offered in a round. */
export function sliceFrame(start: number, sizes: number[]): number {
  return Math.max(...sizes.flatMap((n) => wedgeBox(start, 360 / n).slice(2))) + 6;
}
