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

/** `n` spots evenly round the middle, `r` from it: [x, y, angle]. */
const ring = (n: number, r: number): [number, number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) * 360) / n;
    const [x, y] = point(a, r);
    return [+x.toFixed(2), +y.toFixed(2), a];
  });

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
  donut: {
    line: "#9D174D",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#E0A15B" />
        <circle cx={C} cy={C} r={41} fill="#F9A8D4" />
        {SEEDS.slice(0, 8).map(([x, y], i) => (
          <rect key={`${x}-${y}`} x={x - 3.5} y={y - 1.2} width="7" height="2.6" rx="1.3" fill={["#FFFFFF", "#3B82F6", "#FACC15", "#22C55E"][i % 4]} transform={`rotate(${i * 53} ${x} ${y})`} />
        ))}
        <circle cx={C} cy={C} r={13} fill="#E0A15B" />
        <circle cx={C} cy={C} r={10} fill="#FFF7ED" />
      </>
    ),
  },
  kiwi: {
    line: "#4D7C0F",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#8B5E34" />
        <circle cx={C} cy={C} r={42} fill="#84CC16" />
        <circle cx={C} cy={C} r={24} fill="#BEF264" />
        {ring(16, 20).map(([x, y, a]) => (
          <ellipse key={a} cx={x} cy={y} rx="1.6" ry="3" fill="#1E293B" transform={`rotate(${a} ${x} ${y})`} />
        ))}
        <circle cx={C} cy={C} r={10} fill="#FEFCE8" />
      </>
    ),
  },
  lemon: {
    line: "#CA8A04",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#FACC15" />
        <circle cx={C} cy={C} r={41} fill="#FEFCE8" />
        <circle cx={C} cy={C} r={37} fill="#FDE047" />
        {ring(12, 25).map(([x, y, a]) => (
          <ellipse key={a} cx={x} cy={y} rx="1.6" ry="5" fill="#FEF9C3" transform={`rotate(${a} ${x} ${y})`} />
        ))}
        <circle cx={C} cy={C} r={5} fill="#FEFCE8" />
      </>
    ),
  },
  egg: {
    line: "#94A3B8",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#CBD5E1" />
        <circle cx={C} cy={C} r={43} fill="#FFFFFF" />
        <circle cx={C} cy={C} r={20} fill="#F59E0B" />
        <circle cx={C} cy={C} r={17} fill="#FBBF24" />
      </>
    ),
  },
  cookie: {
    line: "#78350F",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#C98A4B" />
        <circle cx={C} cy={C} r={42} fill="#E2AC6B" />
        {SEEDS.map(([x, y], i) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3.6} fill="#5B341C" />
        ))}
      </>
    ),
  },
  tomato: {
    line: "#7F1D1D",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#DC2626" />
        <circle cx={C} cy={C} r={41} fill="#F87171" />
        {ring(8, 25).map(([x, y, a]) => (
          <g key={a} transform={`rotate(${a} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="6" ry="9" fill="#FCA5A5" />
            <ellipse cx={x} cy={y} rx="1.8" ry="3.2" fill="#FEF3C7" />
          </g>
        ))}
        <circle cx={C} cy={C} r={7} fill="#DC2626" />
      </>
    ),
  },
  ball: {
    line: "#1E3A8A",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#FFFFFF" />
        {["#EF4444", "#FACC15", "#3B82F6", "#22C55E"].map((fill, i) => (
          <path key={fill} d={wedgePath(i * 90 + 22.5, 45)} fill={fill} />
        ))}
        <circle cx={C} cy={C} r={9} fill="#F472B6" />
      </>
    ),
  },
  target: {
    line: "#1E293B",
    disk: (
      <>
        {[[R, "#EF4444"], [36, "#FFFFFF"], [26, "#3B82F6"], [16, "#FFFFFF"], [8, "#FACC15"]].map(([r, fill]) => (
          <circle key={r} cx={C} cy={C} r={r} fill={String(fill)} />
        ))}
      </>
    ),
  },
  wheel: {
    line: "#F8FAFC",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#334155" />
        <circle cx={C} cy={C} r={31} fill="#CBD5E1" />
        {ring(8, 21).map(([x, y, a]) => (
          <circle key={a} cx={x} cy={y} r="4.5" fill="#64748B" />
        ))}
        <circle cx={C} cy={C} r={9} fill="#F97316" />
      </>
    ),
  },
  ladybug: {
    line: "#FFF7ED",
    disk: (
      <>
        <circle cx={C} cy={C} r={R} fill="#1E293B" />
        <circle cx={C} cy={C} r={42} fill="#EF4444" />
        {[...ring(6, 28), ...ring(3, 12)].map(([x, y, a], i) => (
          <circle key={`${a}-${i}`} cx={x} cy={y} r={i < 6 ? 6.5 : 4} fill="#1E293B" />
        ))}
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
