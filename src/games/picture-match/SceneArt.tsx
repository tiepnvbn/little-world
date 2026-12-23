"use client";

import type { ReactNode } from "react";
import { ObjectArtAt } from "@/games/color-matching/ObjectArt";

/**
 * Pictures for the missing-piece game, in a 120×120 box (divides evenly into
 * 2×2 and 3×3). Each one has a different background and a big subject that
 * crosses the cuts, so every piece shows something recognisable.
 */
export const SCENE_SIZE = 120;

const RED = "#EF4444";
const YELLOW = "#FACC15";
const BLUE = "#3B82F6";
const GREEN = "#22C55E";
const ORANGE = "#FB923C";
const PURPLE = "#A855F7";
const PINK = "#F472B6";

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <circle cx="0" cy="0" r="7" />
      <circle cx="9" cy="-4" r="9" />
      <circle cx="19" cy="0" r="7" />
      <rect x="0" y="0" width="19" height="7" />
    </g>
  );
}

function Sun({ x, y, r = 11 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={x} y1={y - r - 3} x2={x} y2={y - r - 8} stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r} fill={YELLOW} stroke="#F59E0B" strokeWidth="2" />
    </g>
  );
}

const ART: Record<string, ReactNode> = {
  farm: (
    <>
      <rect width="120" height="74" fill="#BAE6FD" />
      <rect y="74" width="120" height="46" fill="#86EFAC" />
      <Sun x={20} y={20} />
      <Cloud x={78} y={16} />
      {[4, 16, 28].map((x) => (
        <rect key={x} x={x} y="64" width="6" height="34" rx="2" fill="#B45309" />
      ))}
      <rect x="0" y="72" width="38" height="5" fill="#92400E" />
      <rect x="0" y="86" width="38" height="5" fill="#92400E" />
      <ObjectArtAt id="pig" hex={PINK} x={38} y={40} size={72} />
      <ObjectArtAt id="blossom" hex={PINK} x={6} y={98} size={20} />
    </>
  ),
  sea: (
    <>
      <rect width="120" height="120" fill="#38BDF8" />
      <rect width="120" height="26" fill="#E0F2FE" />
      <path d="M0 26 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V34 H0Z" fill="#0EA5E9" />
      <rect y="102" width="120" height="18" fill="#FDE68A" />
      <path d="M96 104 q-8 -14 0 -26 q8 -12 0 -24" stroke="#16A34A" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M108 104 q-6 -10 0 -18" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[[100, 40, 4], [108, 30, 3], [94, 22, 2.5]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth="1.5" />
      ))}
      <ObjectArtAt id="whale" hex={BLUE} x={4} y={30} size={86} />
      <path d="M14 112 l6 -6 l6 6 l-6 3Z" fill={ORANGE} />
    </>
  ),
  pond: (
    <>
      <rect width="120" height="120" fill="#D9F99D" />
      <ellipse cx="60" cy="86" rx="58" ry="30" fill="#60A5FA" />
      <ellipse cx="60" cy="90" rx="34" ry="12" fill="#16A34A" />
      <path d="M60 90 L94 86 L92 92Z" fill="#60A5FA" />
      <ObjectArtAt id="frog" hex={GREEN} x={26} y={36} size={66} />
      <ObjectArtAt id="blossom" hex={PINK} x={86} y={4} size={30} />
      <ObjectArtAt id="blossom" hex={PINK} x={4} y={10} size={22} />
      {[[14, 104], [100, 106]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="8" ry="3" fill="#BFDBFE" />
      ))}
    </>
  ),
  garden: (
    <>
      <rect width="120" height="120" fill="#FEF9C3" />
      <rect y="96" width="120" height="24" fill="#A3E635" />
      <Cloud x={8} y={18} s={0.9} />
      <rect x="72" y="62" width="6" height="44" fill="#16A34A" />
      <path d="M78 84 q14 -10 22 -2 q-12 8 -22 2Z" fill="#16A34A" />
      <ObjectArtAt id="sunflower" hex={YELLOW} x={40} y={2} size={74} />
      <rect x="21" y="86" width="4" height="22" fill="#16A34A" />
      <ObjectArtAt id="sunflower" hex={YELLOW} x={6} y={62} size={34} />
      <path d="M100 104 q4 -8 8 0 q4 -8 8 0" stroke={RED} strokeWidth="3" fill="none" />
    </>
  ),
  fruits: (
    <>
      <rect width="120" height="120" fill="#FFEDD5" />
      <path d="M0 0 H34 Q28 26 0 36Z" fill="#FDA4AF" />
      <path d="M120 0 H86 Q92 26 120 36Z" fill="#86EFAC" />
      <rect y="92" width="120" height="28" fill="#B45309" />
      <rect y="92" width="120" height="4" fill="#92400E" />
      <path d="M10 80 Q60 120 110 80Z" fill="#FDBA74" stroke="#C2410C" strokeWidth="2" />
      <ObjectArtAt id="grapes" hex={PURPLE} x={36} y={6} size={46} />
      <ObjectArtAt id="apple" hex={RED} x={2} y={42} size={46} />
      <ObjectArtAt id="banana" hex={YELLOW} x={64} y={34} size={50} />
      <ObjectArtAt id="orange" hex={ORANGE} x={36} y={54} size={40} />
    </>
  ),
  veggies: (
    <>
      <rect width="120" height="44" fill="#E0F2FE" />
      <Sun x={104} y={16} r={9} />
      <rect y="44" width="120" height="76" fill="#A16207" />
      {[64, 84, 104].map((y) => (
        <path key={y} d={`M0 ${y} q30 -6 60 0 t60 0`} stroke="#854D0E" strokeWidth="3" fill="none" />
      ))}
      <ObjectArtAt id="broccoli" hex={GREEN} x={34} y={20} size={52} />
      <ObjectArtAt id="carrot" hex={ORANGE} x={0} y={46} size={52} />
      <ObjectArtAt id="eggplant" hex={PURPLE} x={66} y={56} size={52} />
    </>
  ),
  night: (
    <>
      <rect width="120" height="120" fill="#1E3A8A" />
      <path d="M0 92 Q34 70 70 88 T120 84 V120 H0Z" fill="#166534" />
      <path d="M52 8 A30 30 0 1 0 82 48 A25 25 0 1 1 52 8Z" fill={YELLOW} />
      {[[12, 16], [30, 56], [96, 14], [108, 48], [60, 62], [14, 78]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z`} fill="#FEF9C3" />
      ))}
      <path d="M66 100 V78 L84 62 L102 78 V100Z" fill="#92400E" />
      <path d="M60 80 L84 58 L108 80Z" fill={RED} />
      <rect x="77" y="82" width="14" height="13" rx="2" fill="#FDE68A" />
    </>
  ),
  snow: (
    <>
      <rect width="120" height="120" fill="#BAE6FD" />
      <path d="M0 88 Q40 72 120 86 V120 H0Z" fill="#fff" />
      <path d="M96 24 L116 56 H76Z M96 42 L120 80 H72Z" fill="#15803D" />
      <rect x="92" y="80" width="8" height="14" fill="#92400E" />
      <circle cx="46" cy="84" r="25" fill="#fff" stroke="#CBD5E1" strokeWidth="2" />
      <circle cx="46" cy="44" r="18" fill="#fff" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M30 30 h32 v-4 h-6 v-16 h-20 v16 h-6Z" fill="#334155" />
      <path d="M30 57 Q46 66 62 57 L60 65 Q46 72 32 65Z" fill={RED} />
      <circle cx="40" cy="42" r="2.4" fill="#1E293B" />
      <circle cx="53" cy="42" r="2.4" fill="#1E293B" />
      <path d="M46 47 l16 3 l-16 3Z" fill={ORANGE} />
      {[78, 90].map((y) => (
        <circle key={y} cx="46" cy={y} r="2.6" fill="#1E293B" />
      ))}
      {[[12, 20], [74, 14], [12, 66], [84, 100], [106, 12]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#fff" />
      ))}
    </>
  ),
  rainbow: (
    <>
      <rect width="120" height="120" fill="#E0F2FE" />
      {[RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE].map((c, i) => (
        <path key={c} d={`M${8 + i * 8} 96 A${52 - i * 8} ${52 - i * 8} 0 0 1 ${112 - i * 8} 96`} stroke={c} strokeWidth="8.4" fill="none" />
      ))}
      <rect y="92" width="120" height="28" fill="#86EFAC" />
      <Cloud x={2} y={88} s={1.2} />
      <Cloud x={90} y={90} s={1.2} />
      <Sun x={18} y={20} r={9} />
      <ObjectArtAt id="blossom" hex={PINK} x={48} y={92} size={24} />
    </>
  ),
  road: (
    <>
      <rect width="120" height="66" fill="#BFDBFE" />
      <Cloud x={14} y={18} />
      <rect x="70" y="14" width="22" height="52" fill={PURPLE} />
      <rect x="94" y="28" width="22" height="38" fill={ORANGE} />
      {[20, 32, 44].map((y) => (
        <path key={y} d={`M75 ${y} h5 M83 ${y} h5`} stroke="#FEF9C3" strokeWidth="6" />
      ))}
      <rect y="66" width="120" height="54" fill="#64748B" />
      <path d="M0 108 h22 M34 108 h22 M68 108 h22 M102 108 h18" stroke="#fff" strokeWidth="5" />
      <path d="M22 62 L34 40 H68 L82 62Z" fill="#DBEAFE" stroke={RED} strokeWidth="5" />
      <path d="M51 40 V62" stroke={RED} strokeWidth="5" />
      <rect x="8" y="60" width="90" height="28" rx="10" fill={RED} />
      <circle cx="93" cy="70" r="4" fill={YELLOW} />
      {[30, 76].map((x) => (
        <g key={x}>
          <circle cx={x} cy="88" r="11" fill="#1E293B" />
          <circle cx={x} cy="88" r="5" fill="#E2E8F0" />
        </g>
      ))}
    </>
  ),
  space: (
    <>
      <rect width="120" height="120" fill="#312E81" />
      {[[10, 12], [108, 60], [44, 8], [14, 66], [100, 108], [36, 108]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#FEF9C3" />
      ))}
      <circle cx="96" cy="24" r="16" fill={ORANGE} />
      <ellipse cx="96" cy="24" rx="25" ry="6" fill="none" stroke="#FDE68A" strokeWidth="4" transform="rotate(-18 96 24)" />
      <circle cx="16" cy="38" r="10" fill={GREEN} />
      <path d="M50 92 Q60 122 70 92Z" fill={YELLOW} />
      <path d="M44 66 L26 90 V98 L46 90Z M76 66 L94 90 V98 L74 90Z" fill={RED} />
      <path d="M60 20 C82 42 84 72 74 94 H46 C36 72 38 42 60 20Z" fill="#F1F5F9" />
      <path d="M60 20 C68 28 74 36 77 44 H43 C46 36 52 28 60 20Z" fill={RED} />
      <circle cx="60" cy="60" r="9" fill={BLUE} stroke="#94A3B8" strokeWidth="3" />
    </>
  ),
  beach: (
    <>
      <rect width="120" height="52" fill="#BAE6FD" />
      <rect y="46" width="120" height="26" fill="#0EA5E9" />
      <path d="M0 70 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V120 H0Z" fill="#FDE68A" />
      <Sun x={98} y={18} />
      <path d="M88 48 h26 l-5 9 h-16Z" fill="#92400E" />
      <path d="M100 34 V47 L112 45Z" fill="#fff" />
      <Cloud x={8} y={16} s={0.8} />
      <path d="M46 40 V104" stroke="#92400E" strokeWidth="4" />
      <path d="M12 52 Q18 24 46 24 Q74 24 80 52Z" fill={RED} />
      <path d="M34 52 Q34 28 46 24 Q58 28 58 52Z" fill="#fff" />
      <path d="M74 92 h28 l-4 22 h-20Z" fill={BLUE} />
      <path d="M76 92 q12 -22 24 0" stroke="#1D4ED8" strokeWidth="3" fill="none" />
      <path d="M20 96 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1Z" fill={ORANGE} />
    </>
  ),
  orchard: (
    <>
      <rect width="120" height="86" fill="#CFFAFE" />
      <rect y="86" width="120" height="34" fill="#84CC16" />
      <Cloud x={86} y={16} s={0.9} />
      <path d="M42 104 L46 58 H60 L64 104Z" fill="#92400E" />
      <circle cx="53" cy="36" r="33" fill="#16A34A" />
      <circle cx="24" cy="50" r="19" fill="#16A34A" />
      <circle cx="82" cy="50" r="19" fill="#16A34A" />
      {[[34, 26], [62, 18], [54, 44], [82, 48], [20, 52]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={RED} />
      ))}
      <ObjectArtAt id="apple" hex={RED} x={76} y={76} size={40} />
      <ObjectArtAt id="apple" hex={RED} x={4} y={88} size={26} />
    </>
  ),
  home: (
    <>
      <rect width="120" height="84" fill="#A5F3FC" />
      <rect y="84" width="120" height="36" fill="#4ADE80" />
      <path d="M46 120 L52 98 H68 L78 120Z" fill="#FDE68A" />
      <rect x="22" y="48" width="76" height="52" fill="#FEF3C7" />
      <path d="M12 52 L60 10 L108 52Z" fill="#EA580C" />
      <rect x="51" y="70" width="18" height="30" rx="3" fill="#92400E" />
      <circle cx="65" cy="86" r="1.8" fill={YELLOW} />
      {[28, 76].map((x) => (
        <g key={x}>
          <rect x={x} y="60" width="16" height="16" rx="2" fill={BLUE} />
          <path d={`M${x + 8} 60 v16 M${x} 68 h16`} stroke="#fff" strokeWidth="2.4" />
        </g>
      ))}
      <circle cx="60" cy="36" r="7" fill="#FEF9C3" />
      <ObjectArtAt id="blossom" hex={PINK} x={2} y={92} size={24} />
      <ObjectArtAt id="sunflower" hex={YELLOW} x={92} y={88} size={26} />
    </>
  ),
  birthday: (
    <>
      <rect width="120" height="120" fill="#FCE7F3" />
      <path d="M0 6 Q60 30 120 6" stroke={PURPLE} strokeWidth="2" fill="none" />
      {[[14, 10, RED], [36, 16, YELLOW], [60, 18, GREEN], [84, 16, BLUE], [106, 10, ORANGE]].map(([x, y, c]) => (
        <path key={x} d={`M${Number(x) - 8} ${y} h16 l-8 13Z`} fill={String(c)} />
      ))}
      <rect y="100" width="120" height="20" fill="#A855F7" />
      <rect x="20" y="72" width="80" height="30" rx="5" fill="#FBBF24" />
      <rect x="34" y="50" width="52" height="26" rx="5" fill="#FB7185" />
      <path d="M20 78 q8 10 16 0 t16 0 t16 0 t16 0 t16 0 V74 q0 -4 -5 -4 H25 q-5 0 -5 4Z" fill="#fff" />
      <path d="M34 56 q6.5 8 13 0 t13 0 t13 0 t13 0 V53 q0 -4 -5 -4 H39 q-5 0 -5 4Z" fill="#fff" />
      {[46, 60, 74].map((x, i) => (
        <g key={x}>
          <rect x={x - 2.5} y="36" width="5" height="14" fill={[BLUE, GREEN, PURPLE][i]} />
          <path d={`M${x} 25 q6 7 0 11 q-6 -4 0 -11Z`} fill={ORANGE} />
        </g>
      ))}
    </>
  ),
  autumn: (
    <>
      <rect width="120" height="80" fill="#FEF3C7" />
      <rect y="80" width="120" height="40" fill="#D97706" />
      <path d="M80 92 L84 44 H94 L98 92Z" fill="#78350F" />
      <circle cx="88" cy="28" r="26" fill={ORANGE} />
      <circle cx="66" cy="38" r="15" fill="#DC2626" />
      <circle cx="108" cy="42" r="16" fill={YELLOW} />
      {[[20, 22, RED], [40, 46, ORANGE], [14, 58, YELLOW], [44, 14, YELLOW]].map(([x, y, c]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y} q9 -9 15 0 q-6 9 -15 0Z`} fill={String(c)} />
      ))}
      <ellipse cx="22" cy="94" rx="15" ry="18" fill="#EA580C" />
      <ellipse cx="58" cy="94" rx="15" ry="18" fill="#EA580C" />
      <ellipse cx="40" cy="94" rx="17" ry="20" fill="#F97316" />
      <path d="M40 74 q0 -9 8 -11" stroke="#15803D" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
};

/** One cell of a scene cut into a `grid`×`grid` puzzle (the whole scene if cell is null). */
export function SceneArt({ scene, grid = 1, cell = 0 }: { scene: string; grid?: number; cell?: number }) {
  const s = SCENE_SIZE / grid;
  const x = (cell % grid) * s;
  const y = Math.floor(cell / grid) * s;
  return (
    <svg viewBox={`${x} ${y} ${s} ${s}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {ART[scene]}
    </svg>
  );
}
