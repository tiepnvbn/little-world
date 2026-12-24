/** Places the story films share: a sunny yard and a dining room. */
import type { ReactNode } from "react";
import { Tree } from "@/games/shared/action-pic/props";
import { H, W, swing } from "./kit";

export const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-40 13 q-16 -1 -13 -16 q5 -13 19 -8 q6 -20 27 -16 q14 3 16 16 q19 -6 25 8 q3 14 -12 16z" fill="#FFFFFF" />
);

export const Sun = ({ x, y, r = 24, t = 0 }: { x: number; y: number; r?: number; t?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 24})`}>
    <circle r={40 + swing(t, 4) * 2} fill="#FFE27A" opacity={0.3} />
    <circle r={24} fill="#FFD23F" />
    <path d="M-9 -2 q2 -4 5 0 M4 -2 q2 -4 5 0 M-6 6 q6 6 12 0" stroke="#C77F1A" strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <circle cx={-13} cy={5} r={3} fill="#FFA75A" />
    <circle cx={13} cy={5} r={3} fill="#FFA75A" />
  </g>
);

export const Flower = ({ x, y, c, s = 1, t = 0 }: { x: number; y: number; c: string; s?: number; t?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${swing(t, 3, x * 0.05) * 4})`}>
    <path d="M0 0 V-15" stroke="#4FAE5B" strokeWidth={3} strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={-19 + Math.sin((a * Math.PI) / 180) * 5} r={4} fill={c} />
    ))}
    <circle cy={-19} r={3} fill="#FFF3C4" />
  </g>
);

/** Hills, trees and the fence of the yard, without the sky. */
export const FIELD = (
  <>
    <path d="M0 190 Q110 142 240 180 T480 168 V320 H0Z" fill="#BFE9A9" />
    <Tree x={52} y={222} s={1.25} />
    <Tree x={436} y={218} s={1.45} />
    <Tree x={388} y={208} s={0.8} />
    {/* A white fence across the back. */}
    {Array.from({ length: 21 }, (_, i) => (
      <path key={i} d={`M${i * 24 + 2} 236 V206 l6 -7 l6 7 V236Z`} fill="#FFFFFF" />
    ))}
    <path d="M0 214 H480 M0 227 H480" stroke="#FFFFFF" strokeWidth={5} />
    <path d="M0 236 Q240 224 480 236 V320 H0Z" fill="#98D882" />
    <path d="M0 304 Q240 292 480 304 V320 H0Z" fill="#83CB6D" />
  </>
);

/** Green yard under a blue sky; `back` stands behind the fence line, before the people. */
export const Yard = ({ t, children }: { t: number; children?: ReactNode }) => (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    <Sun x={104} y={46} t={t} />
    <Cloud x={190 + ((t * 3) % 60)} y={52} s={0.9} />
    <Cloud x={330 + ((t * 2) % 60)} y={38} s={0.7} />
    {FIELD}
    <Flower x={26} y={262} c="#FF8FAE" t={t} />
    <Flower x={94} y={256} c="#FFFFFF" s={0.8} t={t} />
    <Flower x={300} y={254} c="#FFD23F" s={0.8} t={t} />
    <Flower x={384} y={262} c="#FF8FAE" s={0.9} t={t} />
    <Flower x={456} y={268} c="#B79BF2" t={t} />
    {children}
  </>
);

/** A soft shadow on the ground under someone. */
export const Under = ({ x, y = 292, r = 30 }: { x: number; y?: number; r?: number }) => <ellipse cx={x} cy={y} rx={r} ry={r / 6} fill="#23443A" opacity={0.17} />;

const DINING = (
  <>
    <rect width={W} height={250} fill="#D9F1E4" />
    {Array.from({ length: 13 }, (_, i) => (
      <rect key={i} x={i * 40} width={18} height={250} fill="#CBE9DA" />
    ))}
    <rect y={246} width={W} height={74} fill="#E3B27E" />
    <path d="M0 270 H480 M0 296 H480 M60 250 V270 M200 250 V270 M340 250 V270 M130 270 V296 M270 270 V296 M410 270 V296" stroke="#D09C66" strokeWidth={2} />
    <rect y={240} width={W} height={9} fill="#FFFFFF" />
    <rect x={186} y={38} width={108} height={84} rx={8} fill="#FFFFFF" />
    <rect x={193} y={45} width={94} height={70} rx={4} fill="#BFE8FF" />
    <path d="M193 96 Q220 82 246 94 T287 90 V111 Q287 115 283 115 H197 Q193 115 193 111Z" fill="#A9E09A" />
    <path d="M240 45 V115 M193 80 H287" stroke="#FFFFFF" strokeWidth={4} />
    <path d="M178 34 H302 V54 Q292 64 281 54 Q271 64 260 54 Q250 64 240 54 Q230 64 219 54 Q209 64 198 54 Q188 64 178 54Z" fill="#FFB35C" />
    {/* A dresser with plates. */}
    <rect x={372} y={76} width={92} height={7} rx={3} fill="#A56B45" />
    <rect x={372} y={122} width={92} height={7} rx={3} fill="#A56B45" />
    <circle cx={392} cy={60} r={15} fill="#FFFFFF" />
    <circle cx={392} cy={60} r={9} fill="#9CD3F5" />
    <circle cx={426} cy={60} r={15} fill="#FFFFFF" />
    <circle cx={426} cy={60} r={9} fill="#FFB3C4" />
    <path d="M384 100 h18 v16 q0 6 -9 6 q-9 0 -9 -6z M402 104 q9 0 0 11" fill="#FF7A59" stroke="#FF7A59" strokeWidth={3} />
    <path d="M420 100 h18 v16 q0 6 -9 6 q-9 0 -9 -6z M438 104 q9 0 0 11" fill="#FFD23F" stroke="#FFD23F" strokeWidth={3} />
    <circle cx={74} cy={74} r={22} fill="#FFFFFF" />
    <circle cx={74} cy={74} r={17} fill="#FFF7E0" />
    <path d="M74 74 V62 M74 74 H83" stroke="#4A2C20" strokeWidth={3} strokeLinecap="round" />
  </>
);

/** The dining room; people at the table are drawn between it and <Table>. */
export const Dining = ({ children }: { children?: ReactNode }) => (
  <>
    {DINING}
    {children}
  </>
);

const Steam = ({ x, y, t }: { x: number; y: number; t: number }) =>
  [0, 1].map((i) => {
    const k = (t / 2.4 + i / 2) % 1;
    return <path key={i} d={`M${x + i * 9 - 4} ${y - k * 20} q5 -6 0 -11 q-5 -5 0 -10`} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={Math.sin(k * Math.PI) * 0.9} />;
  });

export const RiceBowl = ({ x, y, left = 1 }: { x: number; y: number; left?: number }) => (
  <g transform={`translate(${x} ${y}) scale(0.8)`}>
    <path d={`M-19 -17 Q-15 ${-17 - 16 * left} 0 ${-17 - 17 * left} Q15 ${-17 - 16 * left} 19 -17Z`} fill="#FFFFFF" stroke="#E6EDF4" strokeWidth={1.5} />
    <path d="M-21 -18 H21 Q19 0 7 0 H-7 Q-19 0 -21 -18Z" fill="#4DB6E8" />
    <path d="M-19 -10 Q0 -5 19 -10" stroke="#FFFFFF" strokeWidth={2.5} fill="none" />
  </g>
);

/** The laid table, in front of whoever sits at it. */
export const Table = ({ t, left = 1, steam = true }: { t: number; left?: number; steam?: boolean }) => (
  <>
    <path d="M124 236 V300 M356 236 V300" stroke="#A56B45" strokeWidth={13} strokeLinecap="round" />
    <rect x={98} y={222} width={284} height={18} rx={9} fill="#C98A58" />
    <path d="M108 222 H372 L366 244 Q350 252 336 244 Q320 252 304 244 Q288 252 272 244 Q256 252 240 244 Q224 252 208 244 Q192 252 176 244 Q160 252 144 244 Q128 252 114 244Z" fill="#FFFFFF" />
    <path d="M110 230 H370" stroke="#FFB3C4" strokeWidth={4} />
    {steam && <Steam x={186} y={192} t={t} />}
    <RiceBowl x={186} y={224} left={left} />
    {/* A grilled fish and a dish of greens. */}
    <ellipse cx={252} cy={221} rx={32} ry={7} fill="#EDF3F9" />
    <path d="M228 214 Q246 200 264 213 L276 205 V222 L264 216 Q246 226 228 214Z" fill="#F2A25C" />
    <circle cx={237} cy={212} r={1.8} fill="#4A2C20" />
    <path d="M246 208 l4 8 M254 208 l3 8" stroke="#D5803A" strokeWidth={2} strokeLinecap="round" />
    <path d="M298 214 q6 -14 14 -4 q8 -12 14 0 q9 -6 8 6z" fill="#69BF5C" />
    <path d="M292 213 H340 Q336 225 326 225 H306 Q296 225 292 213Z" fill="#FF9F6B" />
  </>
);

/** A thought or speech bubble with a picture in it; the tail points to (tx, ty). */
export const Balloon = ({ x, y, r = 36, tx, ty, k = 1, thought = false, fill = "#FFFFFF", children }: { x: number; y: number; r?: number; tx: number; ty: number; k?: number; thought?: boolean; fill?: string; children: ReactNode }) =>
  k < 0.02 ? null : (
    <g opacity={Math.min(1, k * 1.5)}>
      {thought ? (
        <>
          <circle cx={x + (tx - x) * 0.72} cy={y + (ty - y) * 0.72} r={6} fill={fill} />
          <circle cx={x + (tx - x) * 0.9} cy={y + (ty - y) * 0.9} r={3.6} fill={fill} />
        </>
      ) : (
        <path d={`M${x - 9} ${y + r * 0.6} L${tx} ${ty} L${x + 9} ${y + r * 0.6}Z`} fill={fill} />
      )}
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <ellipse rx={r * 1.25} ry={r} fill={fill} />
        {children}
      </g>
    </g>
  );
