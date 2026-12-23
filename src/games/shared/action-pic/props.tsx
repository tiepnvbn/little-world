/** Places and things in the action pictures, in the same flat style as the people. */
import { useId, type ReactNode } from "react";
import { useSettings } from "@/game-engine/settings";
import { INK } from "./people";

/** The picture's rounded card, filled with `sky`. */
export function Frame({ sky, children }: { sky: string; children: ReactNode }) {
  const id = `ap${useId().replace(/[^\w-]/g, "")}`;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect width={320} height={320} rx={34} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={320} height={320} fill={sky} />
        {children}
      </g>
    </>
  );
}

export const Shadow = ({ x, y = 292, r = 42 }: { x: number; y?: number; r?: number }) => <ellipse cx={x} cy={y} rx={r} ry={7} fill="#2F4A4A" opacity={0.16} />;

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-26 8 q-10 -1 -8 -10 q3 -8 12 -5 q4 -13 17 -10 q9 2 10 10 q12 -4 16 5 q2 9 -8 10z" fill="#FFFFFF" />
);

export const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-40} width={10} height={42} rx={4} fill="#B98056" />
    <circle cy={-62} r={27} fill="#7CCF8A" />
    <circle cx={-19} cy={-46} r={18} fill="#7CCF8A" />
    <circle cx={19} cy={-46} r={18} fill="#7CCF8A" />
    <circle cx={-8} cy={-68} r={6} fill="#FFFFFF" opacity={0.25} />
  </g>
);

export const Park = ({ children }: { children: ReactNode }) => (
  <Frame sky="#D8F1FF">
    <Cloud x={62} y={44} />
    <Cloud x={264} y={34} s={0.8} />
    <path d="M0 214 Q70 178 160 208 T320 198 V320 H0Z" fill="#C4ECB4" />
    <Tree x={294} y={224} s={0.9} />
    <Tree x={22} y={226} s={0.75} />
    <path d="M0 252 Q160 232 320 252 V320 H0Z" fill="#A9E09A" />
    {children}
  </Frame>
);

/** A room; `window` is where its window goes, or none. */
export const Room = ({ wall = "#FFF0D6", window: win = 28, children }: { wall?: string; window?: number | null; children: ReactNode }) => (
  <Frame sky={wall}>
    <rect y={256} width={320} height={64} fill="#F0C896" />
    <rect y={252} width={320} height={7} fill="#FFFFFF" />
    {win !== null && (
      <>
        <rect x={win} y={36} width={62} height={62} rx={10} fill="#FFFFFF" />
        <rect x={win + 6} y={42} width={50} height={50} rx={6} fill="#BFE6FB" />
        <path d={`M${win + 31} 42 v50 M${win + 6} 67 h50`} stroke="#FFFFFF" strokeWidth={4} />
      </>
    )}
    {children}
  </Frame>
);

/** The slide, its ladder on the right; children wait at the ladder. */
export const Slide = ({ x = 0 }: { x?: number }) => (
  <g transform={`translate(${x} 0)`} fill="none" strokeLinecap="round">
    <ellipse cx={112} cy={292} rx={66} ry={7} fill="#2F4A4A" opacity={0.16} />
    <path d="M112 150 V290 M160 150 V290" stroke="#FF7A59" strokeWidth={9} />
    <path d="M112 182 h48 M112 210 h48 M112 238 h48 M112 266 h48" stroke="#FFB52E" strokeWidth={8} />
    <path d="M118 158 C78 176 76 270 22 280" stroke="#2497DF" strokeWidth={26} />
    <path d="M118 155 C78 173 76 267 22 277" stroke="#54BDF7" strokeWidth={18} />
    <rect x={102} y={144} width={68} height={12} rx={6} fill="#FFD23F" />
  </g>
);

export const Teddy = ({ x = 0, y = 0, s = 1, r = 0 }: { x?: number; y?: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
    <ellipse cx={-11} cy={34} rx={8} ry={6} fill="#B9794A" />
    <ellipse cx={11} cy={34} rx={8} ry={6} fill="#B9794A" />
    <ellipse cy={20} rx={16} ry={17} fill="#C98A58" />
    <ellipse cy={22} rx={9} ry={10} fill="#F3D2A8" />
    <ellipse cx={-17} cy={15} rx={6} ry={9} fill="#B9794A" transform="rotate(25 -17 15)" />
    <ellipse cx={17} cy={15} rx={6} ry={9} fill="#B9794A" transform="rotate(-25 17 15)" />
    {[-14, 14].map((ear) => (
      <g key={ear}>
        <circle cx={ear} cy={-18} r={7.5} fill="#C98A58" />
        <circle cx={ear} cy={-18} r={4} fill="#F3B9A0" />
      </g>
    ))}
    <ellipse cy={-6} rx={19} ry={17} fill="#C98A58" />
    <ellipse rx={8.5} ry={6.5} fill="#F3D2A8" />
    <ellipse cy={-3} rx={3.2} ry={2.3} fill={INK} />
    <path d="M-3.5 1.5 q3.5 3.5 7 0" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <circle cx={-8} cy={-8} r={2.3} fill={INK} />
    <circle cx={8} cy={-8} r={2.3} fill={INK} />
  </g>
);

export const Gift = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -20 q-18 -18 -20 -4 q8 6 20 4 q12 2 20 -4 q-2 -14 -20 4z" fill="#FFD23F" />
    <rect x={-22} y={-12} width={44} height={34} rx={5} fill="#FF6B57" />
    <rect x={-26} y={-20} width={52} height={13} rx={5} fill="#FF8573" />
    <rect x={-5} y={-20} width={10} height={42} fill="#FFD23F" />
  </g>
);

/** A yellow mug in pieces, in a puddle. */
export const BrokenCup = ({ x, y, puddle = true }: { x: number; y: number; puddle?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(1.3)`}>
    {puddle && <ellipse cy={3} rx={38} ry={7} fill="#8FD3F7" opacity={0.75} />}
    <path d="M-28 2 l5 -26 l7 7 l6 -5 l1 11 l-6 13z" fill="#FFD23F" />
    <path d="M-2 3 l6 -20 l7 4 l8 -9 l5 25z" fill="#FFD23F" />
    <path d="M22 -14 q15 -1 11 13" stroke="#EEB91C" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-28 2 l1.5 -8 l14 1 l-3.5 7z M-2 3 l2 -7 h23 l1 7z" fill="#EEB91C" />
  </g>
);

export const Ball = ({ x, y, r = 16 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 15}) rotate(20)`}>
    <circle r={15} fill="#FFFFFF" />
    <path d="M0 -15 a15 15 0 0 1 13 7.5 L0 0Z M-13 7.5 a15 15 0 0 1 0 -15 L0 0Z M13 7.5 a15 15 0 0 1 -13 7.5 L0 0Z" fill="#FF6B57" />
  </g>
);

/** Red crayon scribbles on the wall; `wiped` leaves a faint trace and suds. */
export const Scribble = ({ x, y, wiped = false }: { x: number; y: number; wiped?: boolean }) => (
  <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g opacity={wiped ? 0.28 : 1} strokeWidth={7}>
      <circle cx={34} cy={18} r={17} stroke="#FF5C7A" />
      <path d="M2 62 q12 -20 24 0 t24 0 t24 0" stroke="#3FA9F5" />
      <path d="M4 100 l18 -18 l8 18 l18 -18 l8 18 l16 -16" stroke="#FF6B57" />
    </g>
    {wiped && (
      <g fill="#FFFFFF">
        {[[8, 44, 9], [22, 36, 12], [38, 42, 10], [50, 34, 7], [30, 54, 7]].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    )}
  </g>
);

export const Door = ({ x, y = 292, open = false }: { x: number; y?: number; open?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-222} width={112} height={222} rx={8} fill="#A56B45" />
    {open ? (
      <>
        <rect y={-214} width={96} height={214} fill="#FFF8E6" />
        <rect y={-34} width={96} height={34} fill="#E9BE88" />
        <path d="M96 -214 L70 -196 V-10 L96 0Z" fill="#D39A6A" />
        <circle cx={76} cy={-100} r={4} fill="#FFD23F" />
      </>
    ) : (
      <>
        <rect y={-214} width={96} height={214} rx={4} fill="#D39A6A" />
        <rect x={16} y={-198} width={64} height={78} rx={8} fill="#C48856" />
        <rect x={16} y={-84} width={64} height={68} rx={8} fill="#C48856" />
        <circle cx={14} cy={-102} r={6} fill="#FFD23F" />
      </>
    )}
  </g>
);

export const Laptop = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-30} y={-40} width={60} height={38} rx={5} fill="#5B6478" />
    <circle cy={-21} r={5} fill="#8A93A8" />
    <rect x={-38} y={-4} width={76} height={6} rx={3} fill="#3A4152" />
  </g>
);

export const Car = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 -42 Q-34 -78 -14 -78 H14 Q30 -78 40 -42Z" fill="#FF6B57" />
    <path d="M-28 -44 Q-25 -68 -12 -68 H-3 V-44Z M5 -68 H13 Q21 -68 27 -44 H5Z" fill="#CDEEFF" />
    {children}
    <rect x={-62} y={-46} width={124} height={42} rx={18} fill="#FF6B57" />
    <path d="M-62 -20 H62 Q62 -4 44 -4 H-44 Q-62 -4 -62 -20Z" fill="#E85240" />
    <circle cx={-50} cy={-28} r={7} fill="#FFE169" />
    {[-32, 32].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-4} r={17} fill="#3F4A5E" />
        <circle cx={cx} cy={-4} r={7.5} fill="#E6EBF2" />
      </g>
    ))}
  </g>
);

/** A cross dog facing left. */
export const CrossDog = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M44 -56 q24 -8 20 -36" stroke="#C98A58" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M-22 -30 V-6 M-6 -30 V-6 M24 -30 V-6 M40 -30 V-6" stroke="#B9794A" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={10} cy={-48} rx={44} ry={27} fill="#C98A58" />
    <g transform="translate(-34 -86)">
      <ellipse rx={36} ry={32} fill="#C98A58" />
      <path d="M12 -28 C38 -34 44 -8 36 12 C26 16 20 2 18 -6Z M-16 -28 C-38 -34 -48 -12 -40 6 C-30 8 -24 -4 -22 -10Z" fill="#8F5A38" />
      <ellipse cx={-10} cy={12} rx={21} ry={15} fill="#FFF0DA" />
      <ellipse cx={-12} cy={4} rx={7} ry={5} fill={INK} />
      <path d="M-26 17 q14 -8 28 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-22 15 l4 8 l4 -10z M-6 13 l4 9 l4 -7z" fill="#FFFFFF" />
      <circle cx={-21} cy={-7} r={4} fill={INK} />
      <circle cx={2} cy={-7} r={4} fill={INK} />
      <path d="M-29 -17 L-17 -12 M11 -17 L-2 -12" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
    </g>
  </g>
);

export const Candy = () => (
  <g>
    <path d="M-10 -8 l-13 -8 v18z M10 -8 l13 -8 v18z" fill="#FF9DB8" />
    <circle cy={-8} r={12} fill="#FF5C7A" />
    <path d="M-6 -14 q6 -5 11 0" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);

export const Sponge = () => (
  <g transform="rotate(-12)">
    <rect x={-16} y={-14} width={32} height={21} rx={6} fill="#FFD23F" />
    <circle cx={-6} cy={-6} r={2.5} fill="#EEB91C" />
    <circle cx={6} cy={-1} r={2.5} fill="#EEB91C" />
    <circle cx={8} cy={-9} r={2} fill="#EEB91C" />
  </g>
);

export const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 9 C-16 -2 -9 -13 0 -5 C9 -13 16 -2 0 9Z" fill="#FF5C7A" />
);

/** Short rays: a bump, a bark, a knock. */
export const Rays = ({ x, y, r = 0, color = "#FF9F1C" }: { x: number; y: number; r?: number; color?: string }) => (
  <path transform={`translate(${x} ${y}) rotate(${r})`} d="M-15 -8 L-22 -18 M0 -13 V-26 M15 -8 L22 -18" stroke={color} strokeWidth={6} strokeLinecap="round" fill="none" />
);

/** Speed lines behind someone who hurries; `flip` for running left. */
export const Speed = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <path transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} d="M0 0 h-24 M-6 22 h-32 M0 44 h-24" stroke="#8FA3BF" strokeWidth={6} strokeLinecap="round" fill="none" />
);

/** A speech bubble; `en` is what it says when the app speaks English. */
export function Bubble({ x, y, w = 80, children, en, tail = -1 }: { x: number; y: number; w?: number; children: ReactNode; en?: string; tail?: 1 | -1 }) {
  const english = useSettings().language === "en" && en;
  const width = english ? Math.max(w, en.length * 17 + 30) : w;
  // A longer English line stays inside the card.
  const cx = Math.max(x, width / 2 + 8);
  return (
    <g>
      <path d={`M${x + tail * 4} ${y + 18} h${tail * 20} l${tail * 2} 26z`} fill="#FFFFFF" />
      <rect x={cx - width / 2} y={y - 27} width={width} height={52} rx={24} fill="#FFFFFF" />
      <text x={cx} y={y + 9} textAnchor="middle" fontSize={29} fontWeight={800} fill="#2F3E56" fontFamily="inherit">
        {english || children}
      </text>
    </g>
  );
}
