import type { ReactNode } from "react";

/**
 * Flat illustrations for the colour game, drawn in the exact palette colour
 * the voice names. Emoji were used before, but each phone draws them its own
 * way (a blueberry looks purple on Android) and they blur when scaled up.
 * Small details (stems, leaves) use neutral or secondary colours; the large
 * body is always `hex`.
 */
const LEAF = "#16A34A";
const STEM = "#7C4A1E";
const SHINE = <ellipse cx="34" cy="38" rx="7" ry="11" fill="#fff" opacity="0.35" />;

type Art = (hex: string) => ReactNode;

const ART: Record<string, Art> = {
  apple: (hex) => (
    <>
      <path d="M50 26 Q52 14 58 8" stroke={STEM} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M57 18 C66 8 80 10 82 14 C76 22 64 24 57 18Z" fill={LEAF} />
      <path d="M50 30 C36 18 12 22 12 50 C12 76 32 94 50 86 C68 94 88 76 88 50 C88 22 64 18 50 30Z" fill={hex} />
      {SHINE}
    </>
  ),
  strawberry: (hex) => (
    <>
      <path d="M50 94 C28 82 12 56 16 38 C20 26 38 26 50 30 C62 26 80 26 84 38 C88 56 72 82 50 94Z" fill={hex} />
      {[
        [34, 44], [50, 42], [66, 44], [28, 58], [42, 58], [58, 58], [72, 58], [36, 72], [50, 72], [64, 72], [50, 84],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2" ry="3" fill="#FEF3C7" />
      ))}
      <path d="M50 32 L36 20 L44 30 L28 28 L42 36 L50 30 L58 36 L72 28 L56 30 L64 20Z" fill={LEAF} />
      <path d="M50 30 L50 14" stroke={LEAF} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  banana: (hex) => (
    <>
      <path
        d="M16 28 C18 70 54 92 88 72 C90 68 88 63 84 64 C58 74 34 58 30 28 C29 22 16 22 16 28Z"
        fill={hex}
        stroke="#CA8A04"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M22 30 C26 60 50 76 80 70" stroke="#CA8A04" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M17 28 L18 18 L28 19 L29 27Z" fill={STEM} />
      <circle cx="87" cy="68" r="3" fill={STEM} />
    </>
  ),
  sunflower: (hex) => (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="50" cy="20" rx="9" ry="17" fill={hex} stroke="#EAB308" strokeWidth="1.5" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="17" fill="#92400E" />
      {[
        [44, 44], [56, 44], [50, 50], [44, 56], [56, 56], [50, 40], [50, 60], [40, 50], [60, 50],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#451A03" />
      ))}
    </>
  ),
  whale: (hex) => (
    <>
      <path d="M44 26 Q40 14 34 10 M44 26 Q46 14 52 8 M44 26 Q44 16 44 10" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M78 54 L95 38 Q98 36 97 40 L92 56 L97 72 Q98 76 95 74 L78 62Z" fill={hex} />
      <path d="M8 56 C8 36 32 28 52 30 C72 32 84 44 84 58 C84 74 62 82 40 80 C20 78 8 72 8 56Z" fill={hex} />
      <path d="M12 64 C22 76 50 80 72 70 C64 80 30 82 16 72Z" fill="#fff" opacity="0.55" />
      <circle cx="28" cy="52" r="4" fill="#1E293B" />
      <circle cx="29.5" cy="50.5" r="1.3" fill="#fff" />
      <path d="M14 62 Q22 66 30 62" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </>
  ),
  frog: (hex) => (
    <>
      <circle cx="30" cy="32" r="14" fill={hex} />
      <circle cx="70" cy="32" r="14" fill={hex} />
      <ellipse cx="50" cy="60" rx="40" ry="28" fill={hex} />
      <circle cx="30" cy="31" r="8" fill="#fff" />
      <circle cx="70" cy="31" r="8" fill="#fff" />
      <circle cx="31" cy="32" r="4" fill="#1E293B" />
      <circle cx="69" cy="32" r="4" fill="#1E293B" />
      <path d="M28 62 Q50 80 72 62" stroke="#14532D" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="22" cy="62" r="5" fill="#F9A8D4" opacity="0.8" />
      <circle cx="78" cy="62" r="5" fill="#F9A8D4" opacity="0.8" />
    </>
  ),
  broccoli: (hex) => (
    <>
      <path d="M42 58 L38 92 Q50 96 62 92 L58 58Z" fill="#86EFAC" stroke="#15803D" strokeWidth="2" strokeLinejoin="round" />
      {[
        [30, 46, 16], [50, 36, 18], [70, 46, 16], [40, 58, 14], [60, 58, 14], [50, 22, 12],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={hex} stroke="#15803D" strokeWidth="2" />
      ))}
    </>
  ),
  orange: (hex) => (
    <>
      <circle cx="50" cy="56" r="36" fill={hex} />
      <path d="M50 22 C56 12 70 10 74 14 C68 22 58 24 50 22Z" fill={LEAF} />
      <circle cx="50" cy="22" r="3" fill={STEM} />
      {[
        [64, 46], [70, 60], [60, 72], [42, 74], [66, 70],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#C2410C" opacity="0.5" />
      ))}
      {SHINE}
    </>
  ),
  carrot: (hex) => (
    <>
      <path d="M44 22 Q36 6 30 4 M50 22 Q50 6 50 2 M56 22 Q64 6 70 4" stroke={LEAF} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M30 26 Q50 18 70 26 L54 92 Q50 98 46 92Z" fill={hex} />
      <path d="M38 40 L48 41 M56 54 L64 52 M42 64 L50 65 M54 78 L58 77" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  grapes: (hex) => (
    <>
      <path d="M50 22 Q52 12 58 6" stroke={STEM} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M54 14 C62 4 78 6 80 10 C74 18 62 20 54 14Z" fill={LEAF} />
      {[
        [34, 32], [50, 30], [66, 32], [26, 48], [42, 46], [58, 46], [74, 48], [34, 62], [50, 62], [66, 62], [42, 76], [58, 76], [50, 90],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="9.5" fill={hex} stroke="#7E22CE" strokeWidth="1.5" />
          <circle cx={x - 3} cy={y - 3} r="2.5" fill="#fff" opacity="0.4" />
        </g>
      ))}
    </>
  ),
  eggplant: (hex) => (
    <>
      <path d="M26 22 C14 34 16 56 28 72 C40 88 64 96 80 88 C94 80 90 60 76 50 C62 40 50 34 42 22Z" fill={hex} />
      <path d="M22 18 Q30 32 46 24 Q40 34 32 32 Q30 40 20 36 Q26 28 22 18Z" fill={LEAF} />
      <path d="M32 24 Q28 12 34 4" stroke={LEAF} strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="30" cy="54" rx="4" ry="13" fill="#fff" opacity="0.3" transform="rotate(-25 30 54)" />
    </>
  ),
  blossom: (hex) => (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d="M50 50 C36 40 34 20 44 12 L50 18 L56 12 C66 20 64 40 50 50Z"
          fill={hex}
          stroke="#DB2777"
          strokeWidth="1.5"
          strokeLinejoin="round"
          transform={`rotate(${i * 72} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8" fill="#FDE68A" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx="50" cy="38" r="2" fill="#B45309" transform={`rotate(${i * 72 + 36} 50 50)`} />
      ))}
    </>
  ),
  pig: (hex) => (
    <>
      <path d="M20 34 L18 10 L40 22Z" fill={hex} stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
      <path d="M80 34 L82 10 L60 22Z" fill={hex} stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="50" cy="54" r="36" fill={hex} />
      <ellipse cx="50" cy="64" rx="15" ry="11" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
      <ellipse cx="44" cy="64" rx="3" ry="4.5" fill="#9D174D" />
      <ellipse cx="56" cy="64" rx="3" ry="4.5" fill="#9D174D" />
      <circle cx="36" cy="44" r="4" fill="#1E293B" />
      <circle cx="64" cy="44" r="4" fill="#1E293B" />
    </>
  ),
};

export const OBJECT_ART_IDS = Object.keys(ART);

export function ObjectArt({
  id,
  hex,
  className = "h-full w-full",
  viewBox = "0 0 100 100",
}: {
  id: string;
  hex: string;
  className?: string;
  /** Crop to part of the 100×100 drawing (the halves game shows one half). */
  viewBox?: string;
}) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg viewBox={viewBox} className={`drop-shadow-md ${className}`} aria-hidden>
      {art(hex)}
    </svg>
  );
}

/** The drawing placed inside another SVG, in a `size`×`size` box at x, y. */
export function ObjectArtAt({ id, hex, x, y, size }: { id: string; hex: string; x: number; y: number; size: number }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      {art(hex)}
    </svg>
  );
}
