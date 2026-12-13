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
