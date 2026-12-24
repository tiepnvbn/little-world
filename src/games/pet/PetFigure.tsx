"use client";

import type { PetKind } from "@/services/comeback/companion";
import { Icon3D } from "@/components/kids-ui/Icon3D";

export type PetPose = "idle" | "eat" | "bath" | "happy" | "play" | "walk" | "sleep";

const COLORS: Record<PetKind, { fur: string; dark: string; light: string; inner: string }> = {
  dog: { fur: "#D9A066", dark: "#8B5A2B", light: "#F6DDBF", inner: "#F4B6A6" },
  cat: { fur: "#F4A261", dark: "#C2410C", light: "#FDE7D3", inner: "#F9A8B8" },
  chick: { fur: "#FFD23F", dark: "#F59E0B", light: "#FFF1A8", inner: "#FB923C" },
};

/** Head at each stage, in the drawing's 200 units: its centre's height and its radius. */
export const HEAD = [
  { y: 100, r: 47 },
  { y: 84, r: 42 },
  { y: 72, r: 38 },
  { y: 60, r: 36 },
];

/**
 * The child's pet, drawn as an original inline SVG so it can move: it
 * blinks and wags while waiting, lowers its head and chews when fed, shuts
 * its eyes happily in the bath, trots and naps. It grows from a round-headed
 * baby on short legs to a tall grown-up, wearing a bow, a scarf, then a crown.
 */
export function PetFigure({ kind, stage, pose, className = "", style }: { kind: PetKind; stage: number; pose: PetPose; className?: string; style?: React.CSSProperties }) {
  const c = COLORS[kind];
  const happy = pose === "happy" || pose === "bath" || pose === "play";
  const eating = pose === "eat";
  const asleep = pose === "sleep";
  // Babies have a big head, big eyes and a small body low to the ground; each stage stands taller.
  const s = Math.min(3, Math.max(0, stage));
  const headR = HEAD[s].r;
  const bodyRx = [37, 43, 48, 52][s];
  const bodyRy = [23, 29, 34, 38][s];
  const legTop = [170, 165, 160, 154][s];
  const bodyY = legTop + 8 - bodyRy;
  const eyeR = [9, 7.6, 7, 6.6][s];
  const headUp = HEAD[s].y;
  const headY = eating ? Math.min(118, headUp + 28) : asleep ? headUp + 14 : headUp;
  const legs = pose === "walk";

  const eyes = happy ? (
    <g stroke="#3B2618" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d={`M${84 - 10} ${headY - 2} q10 -10 20 0`} />
      <path d={`M${116 - 10} ${headY - 2} q10 -10 20 0`} />
    </g>
  ) : eating || asleep ? (
    <g stroke="#3B2618" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d={`M${84 - 9} ${headY - 4} q9 7 18 0`} />
      <path d={`M${116 - 9} ${headY - 4} q9 7 18 0`} />
    </g>
  ) : (
    <g className="pet-blink" style={{ transformOrigin: `100px ${headY - 4}px` }}>
      <circle cx="84" cy={headY - 4} r={eyeR} fill="#3B2618" />
      <circle cx="116" cy={headY - 4} r={eyeR} fill="#3B2618" />
      <circle cx="86.5" cy={headY - 6.5} r={eyeR / 2.9} fill="#fff" />
      <circle cx="118.5" cy={headY - 6.5} r={eyeR / 2.9} fill="#fff" />
    </g>
  );

  const mouthY = headY + (kind === "chick" ? 14 : 20);
  const mouth =
    kind === "chick" ? (
      <g className={eating ? "pet-chomp" : ""} style={{ transformOrigin: `100px ${mouthY - 4}px` }}>
        <path d={`M88 ${mouthY - 8} L112 ${mouthY - 8} L100 ${mouthY + 6} Z`} fill={c.inner} stroke={c.dark} strokeWidth="2" strokeLinejoin="round" />
      </g>
    ) : eating || happy ? (
      <ellipse className={eating ? "pet-chomp" : ""} style={{ transformOrigin: `100px ${mouthY}px` }} cx="100" cy={mouthY} rx="9" ry="8" fill="#B23A48" />
    ) : (
      <path d={`M90 ${mouthY - 2} q5 6 10 0 q5 6 10 0`} stroke="#3B2618" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    );

  return (
    <svg viewBox="0 0 200 200" className={className} style={style} role="img" aria-hidden overflow="visible">
      {/* tail */}
      {kind === "dog" && (
        <path className={`pet-wag ${happy ? "pet-wag-fast" : ""}`} d={`M${92 + bodyRx} ${bodyY} q26 -8 24 -34`} stroke={c.fur} strokeWidth="11" fill="none" strokeLinecap="round" />
      )}
      {kind === "cat" && (
        <path className={`pet-wag ${happy ? "pet-wag-fast" : ""}`} d={`M${94 + bodyRx} ${bodyY + 6} q34 0 30 -38 q-2 -14 -12 -12`} stroke={c.fur} strokeWidth="10" fill="none" strokeLinecap="round" />
      )}
      {kind === "chick" && s < 3 && <path className="pet-wag" d={`M${96 + bodyRx} ${bodyY - 8} l18 -10 l-4 18 z`} fill={c.dark} />}
      {kind === "chick" && s >= 3 && (
        <g className="pet-wag" strokeWidth="11" fill="none" strokeLinecap="round">
          <path d={`M${88 + bodyRx} ${bodyY} q34 -10 26 -52`} stroke="#EF4444" />
          <path d={`M${88 + bodyRx} ${bodyY + 4} q44 -6 42 -36`} stroke={c.dark} />
          <path d={`M${88 + bodyRx} ${bodyY + 10} q40 4 46 -14`} stroke="#3FB466" />
        </g>
      )}

      {/* body */}
      <g className="pet-breathe">
        {kind === "chick" ? (
          <>
            {[86, 114].map((x, i) => (
              <path key={x} className={legs ? (i ? "pet-leg pet-leg-b" : "pet-leg") : ""} d={`M${x} ${legTop + 2} V188 m-9 0 h18`} stroke={c.inner} strokeWidth="5" strokeLinecap="round" fill="none" />
            ))}
            <ellipse cx="100" cy={bodyY - 2} rx={bodyRx} ry={bodyRy + 8} fill={c.fur} />
            <ellipse cx="100" cy={bodyY + 6} rx={bodyRx * 0.6} ry={bodyRy - 6} fill={c.light} />
            <ellipse className={happy ? "pet-flap" : ""} cx={104 - bodyRx} cy={bodyY - 2} rx="12" ry={bodyRy * 0.62} fill={c.dark} opacity="0.55" transform={`rotate(20 ${104 - bodyRx} ${bodyY - 2})`} />
            <ellipse className={happy ? "pet-flap pet-flap-r" : ""} cx={96 + bodyRx} cy={bodyY - 2} rx="12" ry={bodyRy * 0.62} fill={c.dark} opacity="0.55" transform={`rotate(-20 ${96 + bodyRx} ${bodyY - 2})`} />
          </>
        ) : (
          <>
            {[-0.62, -0.24, 0.24, 0.62].map((k, i) => (
              <rect
                key={k}
                className={legs ? (i % 2 ? "pet-leg pet-leg-b" : "pet-leg") : ""}
                x={100 + k * bodyRx - 8}
                y={legTop}
                width="16"
                height={190 - legTop}
                rx="8"
                fill={c.fur}
                stroke={c.dark}
                strokeOpacity="0.25"
                strokeWidth="2"
              />
            ))}
            <ellipse cx="100" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={c.fur} />
            <ellipse cx="100" cy={bodyY + 5} rx={bodyRx * 0.55} ry={bodyRy * 0.7} fill={c.light} />
            {kind === "cat" && (
              <g stroke={c.dark} strokeWidth="5" strokeLinecap="round" opacity="0.5" fill="none">
                <path d={`M${110 - bodyRx} ${bodyY - 10} q8 6 6 16`} />
                <path d={`M${90 + bodyRx} ${bodyY - 10} q-8 6 -6 16`} />
              </g>
            )}
          </>
        )}
      </g>

      {/* scarf, from the third stage */}
      {stage >= 2 && (
        <g>
          <path d={`M66 ${headY + 34} q34 18 68 0 l0 10 q-34 18 -68 0 z`} fill="#3B82F6" />
          <rect x="114" y={headY + 40} width="12" height="24" rx="4" fill="#2563EB" transform={`rotate(-12 120 ${headY + 40})`} />
        </g>
      )}

      {/* head */}
      <g className={eating ? "pet-nod" : happy || asleep ? "" : "pet-tilt"} style={{ transformOrigin: `100px ${headY + 30}px` }}>
        {kind === "dog" && (
          <>
            <ellipse cx={100 - headR + 4} cy={headY - 6} rx="14" ry="28" fill={c.dark} transform={`rotate(18 ${100 - headR + 4} ${headY - 6})`} />
            <ellipse cx={100 + headR - 4} cy={headY - 6} rx="14" ry="28" fill={c.dark} transform={`rotate(-18 ${100 + headR - 4} ${headY - 6})`} />
          </>
        )}
        {kind === "cat" && (
          <>
            <path d={`M${100 - headR + 2} ${headY - 12} L${100 - headR + 6} ${headY - headR - 18} L${100 - 10} ${headY - headR + 2} Z`} fill={c.fur} />
            <path d={`M${100 + headR - 2} ${headY - 12} L${100 + headR - 6} ${headY - headR - 18} L${100 + 10} ${headY - headR + 2} Z`} fill={c.fur} />
            <path d={`M${100 - headR + 10} ${headY - 16} L${100 - headR + 10} ${headY - headR - 6} L${100 - 16} ${headY - headR + 6} Z`} fill={c.inner} />
            <path d={`M${100 + headR - 10} ${headY - 16} L${100 + headR - 10} ${headY - headR - 6} L${100 + 16} ${headY - headR + 6} Z`} fill={c.inner} />
          </>
        )}
        {kind === "chick" && stage < 3 && <path d={`M96 ${headY - headR + 4} q-6 -16 4 -18 q-2 8 6 14`} fill={c.dark} />}
        {kind === "chick" && stage >= 3 && (
          <path d={`M84 ${headY - headR + 8} q2 -18 10 -12 q4 -14 12 -2 q8 -10 10 8 z`} fill="#EF4444" />
        )}
        <circle cx="100" cy={headY} r={headR} fill={c.fur} />
        {kind !== "chick" && <ellipse cx="100" cy={headY + 16} rx="22" ry="16" fill={c.light} />}
        {kind === "dog" && <ellipse cx="100" cy={headY + 8} rx="9" ry="6.5" fill="#3B2618" />}
        {kind === "cat" && (
          <>
            <path d={`M95 ${headY + 7} h10 l-5 6 z`} fill="#E8798D" />
            <g stroke="#3B2618" strokeWidth="2" strokeLinecap="round" opacity="0.7">
              <path d={`M70 ${headY + 10} h-20 M70 ${headY + 16} l-19 5 M130 ${headY + 10} h20 M130 ${headY + 16} l19 5`} />
            </g>
          </>
        )}
        <circle cx="70" cy={headY + 12} r="7" fill="#FF9AA2" opacity="0.6" />
        <circle cx="130" cy={headY + 12} r="7" fill="#FF9AA2" opacity="0.6" />
        {eyes}
        {mouth}
        {/* bow from the second stage, crown when grown up */}
        {stage === 1 && (
          <g transform={`translate(${100 + headR * 0.55} ${headY - headR * 0.85}) rotate(15)`}>
            <path d="M0 0 l-16 -10 v20 z M0 0 l16 -10 v20 z" fill="#EC4899" />
            <circle r="5" fill="#BE185D" />
          </g>
        )}
        {stage >= 3 && kind !== "chick" && (
          <path
            d={`M${100 - 20} ${headY - headR + 4} l0 -18 l10 10 l10 -16 l10 16 l10 -10 l0 18 z`}
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}

/** A food bowl that empties as the pet eats. */
export function Bowl({ food, left, className = "" }: { food: string; left: number; className?: string }) {
  return (
    <div className={className || "relative"} aria-hidden>
      <div className="absolute inset-x-[18%] -top-[42%] flex justify-center gap-0 text-[min(7vw,7vh,2.6rem)] leading-none">
        {Array.from({ length: left }, (_, i) => (
          <span key={i} className="pet-food-drop" style={{ animationDelay: `${i * 0.12}s` }}>
            <Icon3D e={food} />
          </span>
        ))}
      </div>
      <svg viewBox="0 0 120 50" className="relative w-full" overflow="visible">
        <ellipse cx="60" cy="10" rx="56" ry="10" fill="#B91C1C" />
        <path d="M4 10 q4 38 56 38 q52 0 56 -38 q-56 16 -112 0z" fill="#EF4444" />
        <text x="60" y="36" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">
          ♥
        </text>
      </svg>
    </div>
  );
}

/** A bouncy ball for playing. */
export function Ball({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#EF4444" />
      <path d="M2 20 q18 -10 36 0" stroke="#FDE047" strokeWidth="6" fill="none" />
      <path d="M5 30 q15 -8 30 0" stroke="#3B82F6" strokeWidth="5" fill="none" />
      <circle cx="13" cy="11" r="4" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/** A bathtub with foam, bubbles, a shower and a rubber duck; the pet sits behind its front. */
export function BathTub({ reduce }: { reduce: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-[-12%] bottom-[-6%] h-[52%]" aria-hidden>
      {/* bubbles rising */}
      {!reduce &&
        [12, 26, 44, 61, 77, 88].map((x, i) => (
          <span
            key={x}
            className="pet-bubble absolute bottom-[70%] rounded-full border-2 border-white/90 bg-sky-100/60"
            style={{ left: `${x}%`, width: 14 + (i % 3) * 8, height: 14 + (i % 3) * 8, animationDelay: `${i * 0.35}s` }}
          />
        ))}
      <svg viewBox="0 0 240 110" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" overflow="visible">
        {/* foam */}
        {[20, 46, 74, 104, 136, 166, 196, 222].map((x, i) => (
          <circle key={x} cx={x} cy={18 + (i % 2) * 4} r={18 + (i % 3) * 4} fill="#fff" />
        ))}
        <rect x="4" y="22" width="232" height="70" rx="30" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="5" />
        <rect x="0" y="18" width="240" height="12" rx="6" fill="#BAE6FD" />
        <rect x="36" y="88" width="14" height="20" rx="6" fill="#94A3B8" />
        <rect x="190" y="88" width="14" height="20" rx="6" fill="#94A3B8" />
      </svg>
      <span className={`absolute -top-[18%] left-[10%] text-[min(9vw,8vh,3rem)] leading-none ${reduce ? "" : "animate-bob"}`}><Icon3D e="🦆" /></span>
    </div>
  );
}

/** A shower head with falling drops, over the bath. */
export function Shower({ reduce }: { reduce: boolean }) {
  return (
    <div className="pointer-events-none absolute -top-[20%] left-1/2 h-[55%] w-[60%] -translate-x-1/2" aria-hidden>
      <svg viewBox="0 0 120 30" className="mx-auto w-1/2" overflow="visible">
        <path d="M60 -30 v28" stroke="#94A3B8" strokeWidth="6" />
        <path d="M30 4 q30 -16 60 0 z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="3" />
      </svg>
      {!reduce &&
        [20, 32, 44, 56, 68, 80].map((x, i) => (
          <span key={x} className="pet-drop absolute top-[12%] text-lg" style={{ left: `${x}%`, animationDelay: `${(i * 0.17) % 0.8}s` }}>
            <Icon3D e="💧" />
          </span>
        ))}
    </div>
  );
}
