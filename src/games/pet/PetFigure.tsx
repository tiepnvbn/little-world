"use client";

import type { PetKind } from "@/services/comeback/companion";
import { Icon3D } from "@/components/kids-ui/Icon3D";

export type PetPose = "idle" | "eat" | "bath" | "happy" | "play";

const COLORS: Record<PetKind, { fur: string; dark: string; light: string; inner: string }> = {
  dog: { fur: "#D9A066", dark: "#8B5A2B", light: "#F6DDBF", inner: "#F4B6A6" },
  cat: { fur: "#F4A261", dark: "#C2410C", light: "#FDE7D3", inner: "#F9A8B8" },
  chick: { fur: "#FFD23F", dark: "#F59E0B", light: "#FFF1A8", inner: "#FB923C" },
};

/**
 * The child's pet, drawn as an original inline SVG so it can move: it
 * blinks and wags while waiting, lowers its head and chews when fed, shuts
 * its eyes happily in the bath and jumps for the ball. It grows from a
 * round-headed baby to a grown-up wearing a bow, a scarf, then a crown.
 */
export function PetFigure({ kind, stage, pose, className = "", style }: { kind: PetKind; stage: number; pose: PetPose; className?: string; style?: React.CSSProperties }) {
  const c = COLORS[kind];
  const happy = pose === "happy" || pose === "bath" || pose === "play";
  const eating = pose === "eat";
  // Babies have bigger heads and shorter bodies.
  const headR = [44, 41, 38, 36][stage] ?? 38;
  const bodyRy = [26, 30, 34, 36][stage] ?? 34;
  const headY = eating ? 104 : 78;

  const eyes = happy ? (
    <g stroke="#3B2618" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d={`M${84 - 10} ${headY - 2} q10 -10 20 0`} />
      <path d={`M${116 - 10} ${headY - 2} q10 -10 20 0`} />
    </g>
  ) : eating ? (
    <g stroke="#3B2618" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d={`M${84 - 9} ${headY - 4} q9 7 18 0`} />
      <path d={`M${116 - 9} ${headY - 4} q9 7 18 0`} />
    </g>
  ) : (
    <g className="pet-blink" style={{ transformOrigin: `100px ${headY - 4}px` }}>
      <circle cx="84" cy={headY - 4} r="7" fill="#3B2618" />
      <circle cx="116" cy={headY - 4} r="7" fill="#3B2618" />
      <circle cx="86.5" cy={headY - 6.5} r="2.4" fill="#fff" />
      <circle cx="118.5" cy={headY - 6.5} r="2.4" fill="#fff" />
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
        <path className={`pet-wag ${happy ? "pet-wag-fast" : ""}`} d="M142 140 q26 -8 24 -34" stroke={c.fur} strokeWidth="11" fill="none" strokeLinecap="round" />
      )}
      {kind === "cat" && (
        <path className={`pet-wag ${happy ? "pet-wag-fast" : ""}`} d="M144 150 q34 0 30 -38 q-2 -14 -12 -12" stroke={c.fur} strokeWidth="10" fill="none" strokeLinecap="round" />
      )}
      {kind === "chick" && <path className="pet-wag" d="M150 128 l16 -10 l-4 16 z" fill={c.dark} />}

      {/* body */}
      <g className="pet-breathe">
        {kind === "chick" ? (
          <>
            <ellipse cx="100" cy="138" rx="50" ry={bodyRy + 12} fill={c.fur} />
            <ellipse cx="100" cy="148" rx="30" ry={bodyRy - 4} fill={c.light} />
            <ellipse className={happy ? "pet-flap" : ""} cx="54" cy="136" rx="12" ry="22" fill={c.dark} opacity="0.55" transform="rotate(20 54 136)" />
            <ellipse className={happy ? "pet-flap pet-flap-r" : ""} cx="146" cy="136" rx="12" ry="22" fill={c.dark} opacity="0.55" transform="rotate(-20 146 136)" />
            <path d="M84 176 l-6 12 m6 -12 l0 13 m0 -13 l6 12 M116 176 l-6 12 m6 -12 l0 13 m0 -13 l6 12" stroke={c.inner} strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="100" cy="146" rx="48" ry={bodyRy} fill={c.fur} />
            <ellipse cx="100" cy="152" rx="26" ry={bodyRy - 10} fill={c.light} />
            {kind === "cat" && (
              <g stroke={c.dark} strokeWidth="5" strokeLinecap="round" opacity="0.5">
                <path d="M62 132 q8 6 6 16" fill="none" />
                <path d="M138 132 q-8 6 -6 16" fill="none" />
              </g>
            )}
            {[70, 88, 112, 130].map((x) => (
              <rect key={x} x={x - 8} y={164} width="16" height="22" rx="8" fill={c.fur} stroke={c.dark} strokeOpacity="0.25" strokeWidth="2" />
            ))}
          </>
        )}
      </g>

      {/* scarf, from the third stage */}
      {stage >= 2 && kind !== "chick" && (
        <g>
          <path d={`M66 ${headY + 34} q34 18 68 0 l0 10 q-34 18 -68 0 z`} fill="#3B82F6" />
          <rect x="114" y={headY + 40} width="12" height="24" rx="4" fill="#2563EB" transform={`rotate(-12 120 ${headY + 40})`} />
        </g>
      )}

      {/* head */}
      <g className={eating ? "pet-nod" : happy ? "" : "pet-tilt"} style={{ transformOrigin: `100px ${headY + 30}px` }}>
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
      <div className="absolute inset-x-[18%] -top-[42%] flex justify-center gap-0 text-[min(7vw,2.6rem)] leading-none">
        {Array.from({ length: left }, (_, i) => (
          <span key={i} className="pet-food-drop" style={{ animationDelay: `${i * 0.12}s` }}>
            {food}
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
      <span className={`absolute -top-[18%] left-[10%] text-[min(9vw,3rem)] leading-none ${reduce ? "" : "animate-bob"}`}><Icon3D e="🦆" /></span>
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
