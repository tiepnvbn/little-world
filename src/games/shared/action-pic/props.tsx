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

/** A green bin with a swing lid. */
export const Bin = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-30 -84 H30 L24 0 H-24Z" fill="#4CC38A" />
    <path d="M-14 -70 L-11 -12 M0 -70 V-12 M14 -70 L11 -12" stroke="#34A872" strokeWidth={5} strokeLinecap="round" />
    <rect x={-36} y={-94} width={72} height={14} rx={7} fill="#34A872" />
  </g>
);

export const BananaPeel = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <path d="M0 -14 Q-24 -14 -28 6 M0 -14 Q24 -14 28 6 M0 -14 Q-6 -2 -4 10" stroke="#FFD23F" strokeWidth={11} />
    <path d="M0 -14 V-22" stroke="#8F5A38" strokeWidth={6} />
  </g>
);

/** The toy box: open with toys looking out when `full`. */
export const ToyBox = ({ x, y, full = false }: { x: number; y: number; full?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {full && (
      <>
        <Teddy x={-20} y={-74} s={0.95} />
        <Ball x={24} y={-70} r={17} />
      </>
    )}
    <rect x={-50} y={-62} width={100} height={62} rx={9} fill="#54BDF7" />
    <rect x={-56} y={-68} width={112} height={15} rx={7} fill="#2497DF" />
    <path d="M0 -18 C-16 -29 -9 -40 0 -32 C9 -40 16 -29 0 -18Z" fill="#FFFFFF" />
  </g>
);

export const Block = ({ x, y, color, r = 0 }: { x: number; y: number; color: string; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-12} y={-12} width={24} height={24} rx={5} fill={color} />
    <circle r={5} fill="#FFFFFF" opacity={0.7} />
  </g>
);

export const Cookie = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={17} fill="#D99A58" />
    <circle r={14.5} fill="#E8B173" />
    {[[-6, -5], [5, -7], [7, 4], [-3, 6]].map(([a, b]) => (
      <circle key={`${a}${b}`} cx={a} cy={b} r={2.8} fill="#7A4B35" />
    ))}
  </g>
);

/** A cot with the baby in it: asleep, or awake and crying. */
export const Cot = ({ x, y, awake = false }: { x: number; y: number; awake?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-72} y={-54} width={144} height={30} rx={10} fill="#FFFFFF" />
    <g transform="translate(-36 -66)">
      <circle r={25} fill="#FFD3AE" />
      <path d="M0 -24 q0 -9 8 -8" stroke="#5A3524" strokeWidth={4} fill="none" strokeLinecap="round" />
      {awake ? (
        <>
          <path d="M-13 -5 l8 3 l-8 3 M13 -5 l-8 3 l8 3" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
          <ellipse cy={11} rx={7} ry={7} fill="#A8323E" />
          <path d="M-19 4 q-6 9 0 11 q6 -2 0 -11z M19 4 q-6 9 0 11 q6 -2 0 -11z" fill="#4DB8F0" />
        </>
      ) : (
        <path d="M-14 -1 q5 5 9 0 M5 -1 q5 5 9 0 M-4 10 q4 3 8 0" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      )}
      <circle cx={-15} cy={8} r={4} fill="#FF8D8D" opacity={0.6} />
      <circle cx={15} cy={8} r={4} fill="#FF8D8D" opacity={0.6} />
    </g>
    <path d="M-20 -46 Q0 -76 34 -66 Q66 -62 70 -40 V-24 H-20Z" fill="#8F7BF0" />
    <path d="M-76 -96 V4 M76 -96 V4" stroke="#D39A6A" strokeWidth={10} strokeLinecap="round" />
    <rect x={-80} y={-36} width={160} height={11} rx={5} fill="#D39A6A" />
    <rect x={-80} y={-8} width={160} height={11} rx={5} fill="#D39A6A" />
    <path d="M-50 -30 V-4 M-25 -30 V-4 M0 -30 V-4 M25 -30 V-4 M50 -30 V-4" stroke="#C48856" strokeWidth={7} />
  </g>
);

export const Drum = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-34 -48 V-8 Q0 12 34 -8 V-48Z" fill="#FF6B57" />
    <path d="M-32 -40 L-16 -4 L0 -36 L16 -4 L32 -40" stroke="#FFD23F" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <ellipse cy={-48} rx={35} ry={12} fill="#FFFFFF" />
    <ellipse cy={-48} rx={35} ry={12} fill="none" stroke="#FFD23F" strokeWidth={5} />
  </g>
);

/** A sitting cat with its tail out to the left; `cross` when someone hurts it. */
export const Cat = ({ x, y, cross = false }: { x: number; y: number; cross?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={cross ? "M-20 -14 Q-50 -10 -74 -40" : "M-20 -10 Q-58 0 -50 -34"} stroke="#EE9B45" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M-30 0 C-34 -52 -14 -66 4 -66 C26 -66 36 -46 32 0Z" fill="#F7AE5C" />
    <ellipse cx={3} cy={-16} rx={15} ry={18} fill="#FFF0DA" />
    <ellipse cx={-10} cy={-2} rx={11} ry={7} fill="#F7AE5C" />
    <ellipse cx={16} cy={-2} rx={11} ry={7} fill="#F7AE5C" />
    <g transform="translate(4 -82)">
      <path d="M-30 -8 L-26 -40 L-6 -26Z M30 -8 L26 -40 L6 -26Z" fill="#EE9B45" />
      <ellipse rx={33} ry={28} fill="#F7AE5C" />
      <path d="M-7 -26 V-16 M0 -28 V-15 M7 -26 V-16" stroke="#DD8630" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={0} cy={10} rx={13} ry={9} fill="#FFF0DA" />
      {cross ? (
        <path d="M-19 -9 L-8 -4 M19 -9 L8 -4 M-6 15 q6 -7 12 0" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M-18 -1 q5 -7 10 0 M8 -1 q5 -7 10 0 M-6 11 q3 4 6 0 q3 4 6 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {cross && [-13, 13].map((cx) => <circle key={cx} cx={cx} cy={0} r={3.6} fill={INK} />)}
      <ellipse cy={6} rx={3.4} ry={2.4} fill="#E8608F" />
      <path d="M-20 8 l-18 -3 M-20 13 l-17 4 M20 8 l18 -3 M20 13 l17 4" stroke="#DD8630" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  </g>
);

export const Flower = ({ x = 0, y = 0, s = 1, color = "#FF7FA3", stem = 46 }: { x?: number; y?: number; s?: number; color?: string; stem?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 V${-stem}`} stroke="#4AA853" strokeWidth={5} strokeLinecap="round" />
    <path d={`M0 ${-stem * 0.4} q14 -14 20 -2 q-10 9 -20 2z`} fill="#4AA853" />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={0} cy={-stem - 11} r={8.5} fill={color} transform={`rotate(${a} 0 ${-stem})`} />
    ))}
    <circle cy={-stem} r={6.5} fill="#FFD23F" />
  </g>
);

export const FlowerBed = ({ x, y }: { x: number; y: number }) => (
  <g>
    <ellipse cx={x + 40} cy={y} rx={78} ry={13} fill="#8A5A3C" />
    <Flower x={x - 14} y={y} color="#FF7FA3" stem={50} />
    <Flower x={x + 22} y={y + 3} color="#8F7BF0" stem={62} />
    <Flower x={x + 58} y={y} color="#FFB52E" stem={48} />
    <Flower x={x + 94} y={y + 3} color="#FF6B57" stem={58} />
  </g>
);

export const Bag = ({ x = 0, y = 0, s = 1, color = "#54BDF7" }: { x?: number; y?: number; s?: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 26 C-14 -4 14 -4 12 26" stroke="#7A4B35" strokeWidth={5} fill="none" />
    <path d="M8 24 q14 -26 26 -20 q0 12 -16 24z" fill="#4CC38A" />
    <circle cx={-10} cy={22} r={10} fill="#FF6B57" />
    <path d="M-28 22 H28 L24 72 Q24 76 19 76 H-19 Q-24 76 -24 72Z" fill={color} />
  </g>
);

/** The washbasin; `on` when water is running over. */
export const Basin = ({ x, y, on = false }: { x: number; y: number; on?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-12 -78 H12 L18 0 H-18Z" fill="#DCE8F5" />
    <path d="M22 -100 V-140 Q22 -156 4 -156 H-10 V-142" stroke="#9AA5B8" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M10 -164 H34" stroke="#FF6B57" strokeWidth={9} strokeLinecap="round" />
    {on && <path d="M-10 -138 V-94" stroke="#4DB8F0" strokeWidth={12} strokeLinecap="round" />}
    <path d="M-58 -104 H58 Q54 -66 20 -66 H-20 Q-54 -66 -58 -104Z" fill="#FFFFFF" stroke="#C3D0E3" strokeWidth={4} />
    <rect x={-64} y={-112} width={128} height={14} rx={7} fill="#FFFFFF" stroke="#C3D0E3" strokeWidth={4} />
    {on && (
      <>
        <path d="M-46 -102 Q-56 -70 -52 -34 M44 -102 Q56 -66 50 -20" stroke="#4DB8F0" strokeWidth={9} fill="none" strokeLinecap="round" />
        <ellipse cy={3} rx={76} ry={9} fill="#8FD3F7" />
      </>
    )}
  </g>
);

export const Phone = () => (
  <g transform="rotate(14)">
    <rect x={-8} y={-22} width={16} height={32} rx={5} fill="#3A4152" />
  </g>
);

export const Notes = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} fill="#F04444" stroke="#F04444">
    <ellipse cx={0} cy={0} rx={7} ry={5} />
    <path d="M6 -1 V-26 L28 -32 V-7" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <ellipse cx={22} cy={-6} rx={7} ry={5} />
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
