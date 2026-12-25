import type { ReactNode } from "react";

/**
 * Flat illustrations for the colour game, drawn in the exact palette colour
 * the voice names, with the same little faces as the app's other icons
 * (scripts/art/icons), which come in fixed colours. Small details (stems,
 * leaves) use neutral or secondary colours; the large body is always `hex`,
 * and a darker side is the same colour under a thin veil of black.
 */
const INK = "#4A2C20";
const LEAF = "#6CC961";
const LEAF_DARK = "#4AA853";
const STEM = "#8A5636";
const VEIL = { fill: "#000000", opacity: 0.12 };

type Art = (hex: string) => ReactNode;

/** Eyes, cheeks and a smile around (x, y), `k` times the usual size. */
export function Cute({ x, y, k = 1, gap = 11 }: { x: number; y: number; k?: number; gap?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[-gap, gap].map((d) => (
        <g key={d}>
          <ellipse cx={d} cy={0} rx={4.2} ry={5.2} fill={INK} />
          <circle cx={d + 1.4} cy={-2} r={1.6} fill="#FFFFFF" />
          <ellipse cx={d * 1.72} cy={8} rx={6} ry={4.2} fill="#FF8D8D" opacity={0.6} />
        </g>
      ))}
      <path d="M-5.5 7 q5.5 5.5 11 0" stroke={INK} strokeWidth={2.8} strokeLinecap="round" fill="none" />
    </g>
  );
}

const Shine = ({ x, y, rx = 5, ry = 9 }: { x: number; y: number; rx?: number; ry?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#FFFFFF" opacity={0.45} transform={`rotate(22 ${x} ${y})`} />
);
const Stem = ({ d, w = 6 }: { d: string; w?: number }) => <path d={d} stroke={STEM} strokeWidth={w} strokeLinecap="round" fill="none" />;
const Leaf = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y} q8 -20 32 -16 q-6 22 -32 16z`} fill={LEAF} />;
const spin = (n: number, cx: number, cy: number, draw: ReactNode) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(360 / n) * i} ${cx} ${cy})`}>
      {draw}
    </g>
  ));

/** Each drawing fills a 128 x 128 box. */
const ART: Record<string, Art> = {
  apple: (hex) => (
    <>
      <path d="M64 36 C44 18 8 28 8 70 C8 104 32 128 50 125 C58 124 60 122 64 122 C68 122 70 124 78 125 C96 128 120 104 120 70 C120 28 84 18 64 36Z" fill={hex} />
      <path d="M107 40 C120 78 104 112 78 125 C96 128 120 104 120 70 C120 57 115 47 107 40Z" {...VEIL} />
      <Stem d="M64 38 q-1 -16 8 -26" w={7} />
      <Leaf x={74} y={24} />
      <Shine x={28} y={56} rx={6} ry={12} />
      <Cute x={64} y={74} k={1.15} />
    </>
  ),
  strawberry: (hex) => (
    <>
      <path d="M64 124 C30 112 8 70 18 44 C26 26 52 24 64 34 C76 24 102 26 110 44 C120 70 98 112 64 124Z" fill={hex} />
      {[[34, 54], [92, 54], [28, 76], [100, 76], [46, 104], [82, 104], [64, 112], [64, 52]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={2.4} ry={3.8} fill="#FFD85C" />
      ))}
      <path d="M64 38 L40 48 L44 32 L24 26 L46 20 L60 26 L64 8 L70 26 L84 20 L104 26 L84 32 L88 48Z" fill={LEAF} />
      <Cute x={64} y={76} k={1.1} />
    </>
  ),
  banana: (hex) => (
    <>
      <path d="M30 12 C36 8 44 10 46 16 C44 58 72 86 112 88 C120 90 120 100 114 104 C66 126 12 86 30 12Z" fill={hex} />
      <path d="M38 40 C44 82 76 106 114 104 C66 126 12 86 32 26 C32 32 36 36 38 40Z" {...VEIL} />
      <path d="M30 12 C36 8 44 10 46 16 L45 24 L30 20Z M112 88 C120 90 120 100 114 104 L106 100Z" fill={STEM} />
      <g transform="rotate(28 52 80)">
        <Cute x={52} y={74} k={0.85} />
      </g>
    </>
  ),
  sunflower: (hex) => (
    <>
      {spin(12, 64, 64, <ellipse cx={64} cy={24} rx={11} ry={22} fill={hex} />)}
      {spin(12, 64, 64, <path d="M64 34 V18" stroke="#000000" strokeWidth={2.5} strokeLinecap="round" opacity={0.12} />)}
      <circle cx={64} cy={64} r={30} fill="#A9683F" />
      <Cute x={64} y={60} k={1.05} />
    </>
  ),
  whale: (hex) => (
    <>
      <path d="M52 30 C52 18 40 12 34 20 M52 30 C52 18 64 12 70 20 M52 30 V18" stroke="#8FD3F7" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path
        d="M8 76 C8 46 34 36 56 40 C80 46 82 70 96 68 C104 66 104 56 100 46 C90 46 82 38 82 28 C94 26 104 30 108 38 C110 28 118 22 128 22 C130 34 124 44 114 48 C122 84 100 118 56 118 C24 118 8 100 8 76Z"
        fill={hex}
      />
      <path d="M9 84 C30 98 62 96 84 88 C92 98 86 112 56 118 C26 118 10 102 9 84Z" fill="#E4F5FD" />
      <path d="M60 84 C72 80 84 88 86 100 C74 102 62 98 60 84Z" fill={hex} />
      <path d="M60 84 C72 80 84 88 86 100 C74 102 62 98 60 84Z" fill="#000000" opacity={0.18} />
      <Cute x={40} y={70} gap={13} />
    </>
  ),
  frog: (hex) => (
    <>
      <ellipse cx={64} cy={74} rx={52} ry={40} fill={hex} />
      {[34, 94].map((x) => (
        <g key={x}>
          <circle cx={x} cy={34} r={20} fill={hex} />
          <circle cx={x} cy={33} r={13} fill="#FFFFFF" />
          <circle cx={x} cy={34} r={7} fill={INK} />
          <circle cx={x + 2} cy={31} r={2.4} fill="#FFFFFF" />
        </g>
      ))}
      <path d="M40 78 Q64 100 88 78" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
      <ellipse cx={26} cy={80} rx={7} ry={5} fill="#FF8D8D" opacity={0.7} />
      <ellipse cx={102} cy={80} rx={7} ry={5} fill="#FF8D8D" opacity={0.7} />
    </>
  ),
  broccoli: (hex) => (
    <>
      <path d="M50 70 H80 C78 90 84 104 82 114 Q64 124 46 114 C46 104 52 90 50 70Z" fill="#A5D977" />
      {[[30, 56, 21], [98, 56, 21], [48, 34, 22], [80, 34, 22], [64, 58, 22]].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={hex} />
      ))}
      {[[34, 48], [54, 26], [86, 28], [100, 50]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill="#FFFFFF" opacity={0.25} />
      ))}
      <Cute x={64} y={62} k={0.95} />
    </>
  ),
  orange: (hex) => (
    <>
      <circle cx={64} cy={70} r={50} fill={hex} />
      {[[30, 60], [38, 96], [92, 100], [100, 62], [64, 110], [84, 38]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2.4} {...VEIL} />
      ))}
      <Stem d="M64 24 V14" />
      <Leaf x={66} y={22} />
      <Shine x={36} y={46} />
      <Cute x={64} y={72} k={1.15} />
    </>
  ),
  carrot: (hex) => (
    <>
      <path
        d="M84 46 C70 34 64 14 72 4 C84 8 90 26 88 44Z M88 44 C86 24 96 6 110 4 C114 18 106 36 92 48Z M90 48 C98 34 114 26 126 32 C122 46 106 54 92 52Z"
        fill={LEAF_DARK}
      />
      <path d="M86 46 C78 32 80 16 90 10 C98 18 98 34 90 48Z M90 50 C98 40 110 40 122 50 C114 60 100 60 90 54Z" fill={LEAF} />
      <path d="M58 42 C70 26 92 32 96 46 C104 62 92 74 82 84 C64 100 38 114 10 122 Q4 122 6 114 C20 88 36 64 58 42Z" fill={hex} />
      <path
        d="M50 52 q8 2 12 8 M36 72 q7 1 11 7 M50 98 q-1 -7 -6 -10 M80 82 q-2 -7 -8 -9 M24 90 q5 1 8 5"
        stroke="#000000"
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
        opacity={0.15}
      />
      <g transform="rotate(-8 70 60)">
        <Cute x={72} y={58} k={0.85} />
      </g>
    </>
  ),
  grapes: (hex) => (
    <>
      <Stem d="M64 34 V12" />
      <Leaf x={66} y={26} />
      {[[34, 46], [94, 46], [64, 42], [34, 70], [94, 70], [44, 92], [84, 92], [64, 112], [48, 68], [80, 68], [64, 88]].map(([x, y], i) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={16.5} fill={hex} />
          {i % 2 === 0 && <circle cx={x} cy={y} r={16.5} {...VEIL} />}
          <Shine x={x - 6} y={y - 6} rx={2.4} ry={4} />
        </g>
      ))}
      <Cute x={64} y={70} k={0.95} />
    </>
  ),
  eggplant: (hex) => (
    <>
      <path d="M88 34 C108 44 114 76 90 102 C70 122 34 124 20 106 C8 88 20 72 40 64 C60 56 64 46 70 36Z" fill={hex} />
      <path d="M106 58 C104 88 74 118 24 110 C40 124 72 120 90 102 C104 88 108 72 106 58Z" {...VEIL} />
      <path d="M60 44 C62 26 74 22 84 22 L92 8 L102 14 L96 26 C106 34 104 46 102 52 C92 44 84 44 80 52 C74 42 68 42 60 44Z" fill={LEAF} />
      <g transform="rotate(-30 52 86)">
        <Cute x={52} y={84} k={0.95} />
      </g>
    </>
  ),
  blossom: (hex) => (
    <>
      {spin(5, 64, 66, <ellipse cx={64} cy={36} rx={21} ry={25} fill={hex} />)}
      {spin(5, 64, 66, <ellipse cx={64} cy={42} rx={5} ry={13} fill="#FFFFFF" opacity={0.35} />)}
      <circle cx={64} cy={66} r={17} fill="#FFD85C" />
      <Cute x={64} y={64} k={0.62} />
    </>
  ),
  pig: (hex) => (
    <>
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? "translate(128 0) scale(-1 1)" : undefined}>
          <path d="M24 52 C14 30 22 16 30 16 C42 18 50 26 52 34Z" fill={hex} />
          <path d="M24 52 C14 30 22 16 30 16 C42 18 50 26 52 34Z" {...VEIL} />
        </g>
      ))}
      <ellipse cx={64} cy={70} rx={47} ry={43} fill={hex} />
      <ellipse cx={64} cy={80} rx={19} ry={14} fill="#FFFFFF" opacity={0.4} />
      <ellipse cx={57} cy={80} rx={3.6} ry={5.4} fill={INK} opacity={0.6} />
      <ellipse cx={71} cy={80} rx={3.6} ry={5.4} fill={INK} opacity={0.6} />
      {[44, 84].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={60} rx={4.8} ry={6} fill={INK} />
          <circle cx={x + 1.6} cy={57.6} r={1.8} fill="#FFFFFF" />
        </g>
      ))}
      <path d="M57 99 q7 7 14 0" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
    </>
  ),
  tomato: (hex) => (
    <>
      <path d="M64 34 C92 18 122 38 120 74 C118 106 94 122 64 122 C34 122 10 106 8 74 C6 38 36 18 64 34Z" fill={hex} />
      <path d="M110 44 C118 82 96 112 50 121 C54 122 59 122 64 122 C94 122 118 106 120 74 C121 62 117 51 110 44Z" {...VEIL} />
      <path d="M64 40 L42 54 L46 38 L26 32 L48 26 L58 12 L64 26 L70 12 L80 26 L102 32 L82 38 L86 54Z" fill={LEAF_DARK} />
      <Stem d="M64 28 q0 -10 4 -18" w={6} />
      <Shine x={26} y={62} />
      <Cute x={64} y={78} k={1.15} />
    </>
  ),
  chick: (hex) => (
    <>
      <path d="M48 108 v12 M80 108 v12 M38 122 h18 M72 122 h18" stroke="#FF9130" strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M58 22 q2 -16 14 -16 q-4 8 0 16z" fill={hex} />
      <ellipse cx={64} cy={66} rx={46} ry={48} fill={hex} />
      <path d="M20 62 q-16 16 -8 30 q18 0 24 -16z M108 62 q16 16 8 30 q-18 0 -24 -16z" fill={hex} />
      <path d="M20 62 q-16 16 -8 30 q18 0 24 -16z M108 62 q16 16 8 30 q-18 0 -24 -16z" {...VEIL} />
      {[46, 82].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={54} rx={5} ry={6.2} fill={INK} />
          <circle cx={x + 1.6} cy={51.6} r={1.9} fill="#FFFFFF" />
        </g>
      ))}
      <path d="M52 66 Q64 54 76 66 Q64 82 52 66Z" fill="#FF9130" />
      <ellipse cx={34} cy={68} rx={7} ry={5} fill="#FF8D8D" opacity={0.6} />
      <ellipse cx={94} cy={68} rx={7} ry={5} fill="#FF8D8D" opacity={0.6} />
    </>
  ),
  drop: (hex) => (
    <>
      <path d="M64 6 C82 36 108 58 108 84 A44 40 0 0 1 20 84 C20 58 46 36 64 6Z" fill={hex} />
      <path d="M97 58 C104 92 82 116 48 121 A44 40 0 0 0 108 84 C108 75 104 66 97 58Z" {...VEIL} />
      <Shine x={38} y={70} rx={6} ry={12} />
      <Cute x={64} y={84} k={1.15} />
    </>
  ),
  jeans: (hex) => (
    <>
      <path d="M28 10 H100 L114 120 H74 L64 56 L54 120 H14Z" fill={hex} />
      <path d="M90 26 L104 120 H114 L102 26Z M42 60 L30 120 H54 L62 68Z" {...VEIL} />
      <path d="M28 10 H100 L102 26 H26Z" fill="#000000" opacity={0.2} />
      <path d="M31 32 q2 16 20 16 M97 32 q-2 16 -20 16 M64 28 V50" stroke="#FFD85C" strokeWidth={3} strokeLinecap="round" strokeDasharray="5 5" fill="none" />
      <circle cx={64} cy={18} r={4.5} fill="#FFD85C" />
      <path d="M15 108 H56 L54 120 H14Z M72 108 H113 L114 120 H74Z" fill="#FFFFFF" opacity={0.35} />
    </>
  ),
  leaf: (hex) => (
    <>
      <Stem d="M64 98 V124" w={7} />
      <path d="M64 4 C104 26 118 62 100 88 C90 102 76 106 64 106 C52 106 38 102 28 88 C10 62 24 26 64 4Z" fill={hex} />
      <path d="M64 4 C104 26 118 62 100 88 C90 102 76 106 64 106Z" {...VEIL} />
      <path d="M64 20 V104 M64 42 L44 30 M64 42 L84 30 M64 98 L42 88 M64 98 L86 88" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} fill="none" />
      <Cute x={64} y={64} k={1.05} />
    </>
  ),
  pumpkin: (hex) => (
    <>
      <path d="M58 34 C58 20 62 10 76 6 L82 16 C74 20 72 26 72 34Z" fill={LEAF_DARK} />
      <ellipse cx={34} cy={76} rx={28} ry={40} fill={hex} />
      <ellipse cx={94} cy={76} rx={28} ry={40} fill={hex} />
      <ellipse cx={34} cy={76} rx={28} ry={40} {...VEIL} />
      <ellipse cx={94} cy={76} rx={28} ry={40} {...VEIL} />
      <ellipse cx={64} cy={76} rx={34} ry={45} fill={hex} />
      <path d="M48 38 C34 58 34 94 48 114 M80 38 C94 58 94 94 80 114" stroke="#000000" strokeWidth={3} strokeLinecap="round" opacity={0.12} fill="none" />
      <Shine x={18} y={62} />
      <Cute x={64} y={76} k={1.15} />
    </>
  ),
  fox: (hex) => (
    <>
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? "translate(128 0) scale(-1 1)" : undefined}>
          <path d="M18 58 C8 28 14 8 24 8 C38 12 52 26 56 36Z" fill={hex} />
          <path d="M24 42 C20 28 22 20 27 20 C34 24 40 31 44 36Z" fill="#6B3D26" />
        </g>
      ))}
      <path d="M64 26 C100 26 116 48 112 68 C104 94 80 118 64 118 C48 118 24 94 16 68 C12 48 28 26 64 26Z" fill={hex} />
      <path d="M16 70 C32 62 56 68 64 92 C72 68 96 62 112 70 C104 94 80 118 64 118 C48 118 24 94 16 70Z" fill="#FFF6E6" />
      <ellipse cx={64} cy={110} rx={8} ry={6} fill={INK} />
      {[42, 86].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={72} rx={4.8} ry={6} fill={INK} />
          <circle cx={x + 1.6} cy={69.6} r={1.8} fill="#FFFFFF" />
        </g>
      ))}
    </>
  ),
  lavender: (hex) => (
    <>
      <path d="M64 62 V126" stroke={LEAF_DARK} strokeWidth={6} strokeLinecap="round" />
      <path d="M64 122 C44 120 34 108 32 92 C50 94 62 106 64 122Z M64 122 C84 120 94 108 96 92 C78 94 66 106 64 122Z" fill={LEAF} />
      {[[82, 22], [64, 26], [46, 24], [30, 18]].map(([y, dx]) => (
        <g key={y}>
          <ellipse cx={64 - dx} cy={y} rx={15} ry={11} fill={hex} transform={`rotate(28 ${64 - dx} ${y})`} />
          <ellipse cx={64 + dx} cy={y} rx={15} ry={11} fill={hex} transform={`rotate(-28 ${64 + dx} ${y})`} />
          <ellipse cx={64 + dx} cy={y} rx={15} ry={11} {...VEIL} transform={`rotate(-28 ${64 + dx} ${y})`} />
        </g>
      ))}
      <ellipse cx={64} cy={52} rx={24} ry={42} fill={hex} />
      <ellipse cx={64} cy={13} rx={10} ry={11} fill={hex} />
      <Cute x={64} y={54} k={0.9} />
    </>
  ),
  flamingo: (hex) => (
    <>
      <path d="M70 90 V122 M70 122 h-12 M84 90 L92 104 L80 112" stroke="#E8608F" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M50 78 C20 72 52 48 42 32" stroke={hex} strokeWidth={15} strokeLinecap="round" fill="none" />
      <path d="M38 74 C46 50 84 44 122 62 C116 88 92 100 68 98 C50 96 36 88 38 74Z" fill={hex} />
      <path d="M62 70 C80 58 104 60 122 62 C116 80 96 90 78 86 C68 84 62 78 62 70Z" {...VEIL} />
      <circle cx={38} cy={26} r={19} fill={hex} />
      <path d="M22 20 C8 20 2 32 8 46 C14 46 18 40 26 38Z" fill="#FFF1DC" />
      <path d="M5 34 C4 40 6 44 8 46 C13 46 16 42 20 39Z" fill={INK} />
      <ellipse cx={38} cy={22} rx={4.4} ry={5.4} fill={INK} />
      <circle cx={39.4} cy={20} r={1.7} fill="#FFFFFF" />
      <ellipse cx={42} cy={34} rx={5.5} ry={3.8} fill="#FF8D8D" opacity={0.7} />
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
      <g transform="scale(0.78125)">{art(hex)}</g>
    </svg>
  );
}

/** The drawing placed inside another SVG, in a `size`×`size` box at x, y. */
export function ObjectArtAt({ id, hex, x, y, size }: { id: string; hex: string; x: number; y: number; size: number }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <g transform="scale(0.78125)">{art(hex)}</g>
    </svg>
  );
}
