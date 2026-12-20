"use client";

import type { Backdrop } from "./data";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/**
 * The painted set behind each scene of "Phim cùng Gấu": sky, hills, sun and
 * drifting clouds, a room with a window, a party with bunting... Drawn in SVG
 * and plain shapes so it is crisp at any size. Nothing here can be tapped, and
 * it never draws a thing the child is asked to find or count (no sun when the
 * story asks for the sun, no moon at night, only faint dots for stars).
 */

const SKY: Record<Backdrop, string> = {
  meadow: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 45%, #e0f2fe 70%)",
  rain: "linear-gradient(180deg, #64748b 0%, #94a3b8 50%, #cbd5e1 75%)",
  rainbow: "linear-gradient(180deg, #93c5fd 0%, #e0f2fe 55%, #fef9c3 75%)",
  party: "linear-gradient(180deg, #fce7f3 0%, #fdf2f8 60%)",
  evening: "linear-gradient(180deg, #7c3aed 0%, #f472b6 40%, #fb923c 62%, #fde68a 75%)",
  night: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #312e81 75%)",
  room: "linear-gradient(180deg, #fef3c7 0%, #fde68a 70%)",
};

export const sceneSky = (bg: Backdrop) => SKY[bg];

/** A fluffy cloud, sized in the stage's own units. */
function Cloud({ x, y, w, dark, drift, reduce = false, delay = 0 }: { x: number; y: number; w: number; dark?: boolean; drift?: boolean; reduce?: boolean; delay?: number }) {
  const fill = dark ? "#64748b" : "#ffffff";
  const shade = dark ? "#475569" : "#e2e8f0";
  return (
    <svg
      viewBox="0 0 120 60"
      className={`absolute ${drift && !reduce ? "ep-drift" : ""}`}
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}cqmin`, animationDelay: `${delay}s` }}
      aria-hidden
    >
      <ellipse cx="60" cy="44" rx="54" ry="14" fill={shade} />
      <circle cx="34" cy="34" r="20" fill={fill} />
      <circle cx="62" cy="24" r="24" fill={fill} />
      <circle cx="88" cy="34" r="18" fill={fill} />
      <ellipse cx="60" cy="40" rx="50" ry="13" fill={fill} />
    </svg>
  );
}

/** Rolling hills: the far ones lighter, the near ground where everyone stands. */
function Hills({ far, near, top = 52 }: { far: string; near: string; top?: number }) {
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full" style={{ height: `${100 - top}%` }} aria-hidden>
      <path d="M0 14 C14 2 26 4 38 12 C50 20 62 0 78 6 C88 10 94 8 100 4 V50 H0 Z" fill={far} />
      <path d="M0 22 C20 14 40 18 56 20 C72 22 86 14 100 18 V50 H0 Z" fill={near} />
    </svg>
  );
}

/** Small flowers and grass along the front edge. */
function Flowers({ night }: { night?: boolean }) {
  const spots = [6, 19, 33, 47, 61, 74, 88, 96];
  const pick = ["🌼", "🌷", "🌱", "🌸", "🌼", "🌱", "🌷", "🌼"];
  return (
    <div aria-hidden className={`absolute inset-x-0 bottom-0 h-[10%] ${night ? "opacity-40" : ""}`}>
      {spots.map((x, i) => (
        <span key={i} className="absolute bottom-[8%] -translate-x-1/2 text-[5cqmin] leading-none" style={{ left: `${x}%` }}>
          {pick[i]}
        </span>
      ))}
    </div>
  );
}

function Sun({ x, y, size, low }: { x: number; y: number; size: number; low?: boolean }) {
  return (
    <div
      aria-hidden
      className="absolute rounded-full"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}cqmin`,
        height: `${size}cqmin`,
        background: low ? "radial-gradient(circle, #fde047 0%, #fb923c 70%)" : "radial-gradient(circle, #fef08a 0%, #facc15 70%)",
        boxShadow: low ? "0 0 6cqmin 2cqmin rgba(251,146,60,0.55)" : "0 0 6cqmin 2cqmin rgba(250,204,21,0.5)",
        transform: "translate(-50%, -50%)",
      }}
    />
  );
}

/** Faint dots of light: not the stars the child counts. */
function Dots() {
  return (
    <div aria-hidden className="absolute inset-0">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/60"
          style={{ left: `${(i * 37 + 7) % 98}%`, top: `${(i * 23 + 3) % 48}%`, width: "0.8cqmin", height: "0.8cqmin" }}
        />
      ))}
    </div>
  );
}

/** A row of little houses on the horizon, windows lit at dusk and night. */
function Houses({ lit, wall, roof }: { lit: string; wall: string; roof: string }) {
  const houses = [
    { x: 58, w: 9, h: 9 },
    { x: 68, w: 7, h: 12 },
    { x: 76, w: 10, h: 8 },
    { x: 88, w: 8, h: 11 },
  ];
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 w-full" style={{ bottom: "40%", height: "18%" }} aria-hidden>
      {houses.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={30 - h.h} width={h.w} height={h.h} fill={wall} />
          <path d={`M${h.x - 1} ${30 - h.h} L${h.x + h.w / 2} ${30 - h.h - 5} L${h.x + h.w + 1} ${30 - h.h} Z`} fill={roof} />
          <rect x={h.x + h.w / 2 - 1.5} y={30 - h.h + 2.5} width="3" height="3" fill={lit} />
        </g>
      ))}
    </svg>
  );
}

/** Bedroom-ish wall and floor for indoor scenes. */
function Room({ party }: { party?: boolean }) {
  return (
    <>
      {/* Wallpaper stripes. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[63%]"
        style={{
          background: party
            ? "repeating-linear-gradient(90deg, rgba(244,114,182,0.12) 0 4cqmin, transparent 4cqmin 8cqmin)"
            : "repeating-linear-gradient(90deg, rgba(217,119,6,0.10) 0 4cqmin, transparent 4cqmin 8cqmin)",
        }}
      />
      {/* Floor boards and a rug. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[37%]"
        style={{
          background: party
            ? "linear-gradient(180deg, #f9a8d4 0%, #f472b6 100%)"
            : "repeating-linear-gradient(90deg, #c08457 0 12cqmin, #b7784a 12cqmin 12.6cqmin), linear-gradient(180deg, #c08457, #a76b40)",
        }}
      />
      <div aria-hidden className="absolute inset-x-0 top-[62%] h-[1.6cqmin] bg-white/70" />
      <div aria-hidden className="absolute left-1/2 bottom-[6%] h-[16%] w-[70%] -translate-x-1/2 rounded-[50%] opacity-80" style={{ background: party ? "#fbcfe8" : "radial-gradient(ellipse, #fca5a5 0 40%, #f87171 41% 55%, #fecaca 56%)" }} />
      {!party && (
        <>
          {/* A window with sky and curtains. */}
          <div aria-hidden className="absolute top-[10%] left-[6%] h-[32cqmin] w-[26cqmin] rounded-t-[13cqmin] border-[1.6cqmin] border-white bg-gradient-to-b from-sky-300 to-sky-100 shadow-inner">
            <div className="absolute inset-y-0 left-1/2 w-[1.2cqmin] -translate-x-1/2 bg-white" />
            <div className="absolute inset-x-0 top-1/2 h-[1.2cqmin] -translate-y-1/2 bg-white" />
          </div>
          <div aria-hidden className="absolute top-[8%] left-[3%] h-[38cqmin] w-[7cqmin] rounded-b-[3cqmin] bg-rose-300/90" />
          <div aria-hidden className="absolute top-[8%] left-[28cqmin] h-[38cqmin] w-[7cqmin] rounded-b-[3cqmin] bg-rose-300/90" />
          {/* A picture on the wall. */}
          <div aria-hidden className="absolute top-[14%] right-[10%] grid h-[14cqmin] w-[18cqmin] place-items-center rounded-[1cqmin] border-[1.4cqmin] border-amber-700 bg-amber-50 text-[8cqmin] leading-none">
            <Icon3D e="🌻" />
          </div>
        </>
      )}
      {party && <Bunting />}
    </>
  );
}

function Bunting() {
  const colours = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];
  return (
    <svg viewBox="0 0 100 14" preserveAspectRatio="none" className="absolute inset-x-0 top-[3%] h-[14%] w-full" aria-hidden>
      <path d="M0 2 Q50 10 100 2" stroke="#a16207" strokeWidth="0.4" fill="none" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 3 + i * 9;
        const y = 2 + 8 * (1 - ((x - 50) / 50) ** 2) * 0.5;
        return <path key={i} d={`M${x - 3} ${y} L${x + 3} ${y} L${x} ${y + 7} Z`} fill={colours[i % colours.length]} />;
      })}
    </svg>
  );
}

/** Puddles on the ground in the rain (the bear jumps over them). */
export const PUDDLES = [27, 49, 71];

export function Scenery({ bg, reduce }: { bg: Backdrop; reduce: boolean }) {
  switch (bg) {
    case "meadow":
      return (
        <>
          <Sun x={84} y={14} size={15} />
          <Cloud x={8} y={6} w={24} drift reduce={reduce} />
          <Cloud x={46} y={14} w={18} drift reduce={reduce} delay={-8} />
          <Hills far="#86efac" near="#4ade80" />
          <Flowers />
        </>
      );
    case "rainbow":
      return (
        <>
          <Cloud x={4} y={8} w={20} drift reduce={reduce} />
          <Hills far="#86efac" near="#4ade80" />
          <Flowers />
        </>
      );
    case "rain":
      return (
        <>
          <Cloud x={-4} y={-2} w={40} dark />
          <Cloud x={34} y={-4} w={44} dark />
          <Cloud x={70} y={0} w={36} dark />
          <Hills far="#6ee7b7" near="#34d399" />
          {PUDDLES.map((x) => (
            <div
              key={x}
              aria-hidden
              className="absolute h-[5%] w-[16%] -translate-x-1/2 rounded-[50%] border-[0.6cqmin] border-sky-200/80 bg-sky-400/80"
              style={{ left: `${x}%`, bottom: "17%" }}
            />
          ))}
          {!reduce && (
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {Array.from({ length: 24 }, (_, i) => (
                <span
                  key={i}
                  className="ep-rain absolute h-[6cqmin] w-[0.6cqmin] rounded-full bg-sky-100/80"
                  style={{ left: `${(i * 4.3 + 2) % 100}%`, animationDelay: `${(i % 6) * 0.19}s` }}
                />
              ))}
            </div>
          )}
        </>
      );
    case "evening":
      return (
        <>
          <Sun x={30} y={56} size={22} low />
          <Hills far="#c084fc" near="#7c3aed" top={54} />
          <Houses lit="#fde047" wall="#6d28d9" roof="#4c1d95" />
        </>
      );
    case "night":
      return (
        <>
          <Dots />
          <Hills far="#3730a3" near="#312e81" top={56} />
          <Houses lit="#fde047" wall="#1e1b4b" roof="#0f172a" />
          <Flowers night />
        </>
      );
    case "room":
      return <Room />;
    case "party":
      return <Room party />;
  }
}
