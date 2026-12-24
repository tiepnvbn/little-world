/** Things and places the episodes share, in the flat style of the story films. */
import type { ReactNode } from "react";
import { Tree } from "@/games/shared/action-pic/props";
import { H, Star, W, ease, mix, swing } from "@/games/stories/film/kit";
import { Cloud, FIELD, Flower, Sun } from "@/games/stories/film/sets";
import { pop, type Pt } from "./play";

export const FLOOR = 292;
export const KID = 0.7;
export const TALL = 0.76;
const INK = "#4A2C20";

/** Numbers 0..n-1. */
export const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Someone at (x, y) and how big, on an answer button. */
export const On = ({ x = 0, y = 0, s = 1, children }: { x?: number; y?: number; s?: number; children: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;

/** Little stars that pop out around a point and fade. */
export const Sparkles = ({ x, y, k, r = 46, n = 6, fill = "#FFE169" }: { x: number; y: number; k: number; r?: number; n?: number; fill?: string }) =>
  k <= 0 || k >= 1 ? null : (
    <>
      {upTo(n).map((i) => {
        const a = (i / n) * Math.PI * 2 + 0.4;
        return <Star key={i} x={x + Math.cos(a) * r * (0.5 + k * 0.7)} y={y + Math.sin(a) * r * (0.5 + k * 0.7)} r={8 * Math.sin(k * Math.PI)} fill={fill} />;
      })}
    </>
  );

/** Drops thrown up by a splash; `k` runs from 0 to 1. */
export const Splash = ({ x, y, k, s = 1, ring = true }: { x: number; y: number; k: number; s?: number; ring?: boolean }) =>
  k <= 0 || k >= 1 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#7FCBF5">
      {[-34, -20, -7, 7, 20, 34].map((dx, i) => (
        <ellipse key={dx} cx={dx * (0.5 + k)} cy={-Math.sin(k * Math.PI) * (34 + (i % 2) * 14)} rx={3.6} ry={5} opacity={1 - k * 0.6} />
      ))}
      {ring && <ellipse rx={20 + k * 34} ry={(20 + k * 34) / 5} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - k} />}
    </g>
  );

/** Bits of coloured paper falling. */
export const Confetti = ({ t }: { t: number }) =>
  t < 0 ? null : (
    <>
      {upTo(26).map((i) => {
        const k = (t / 4 + ((i * 37) % 26) / 26) % 1;
        const from = t / 4 < k - ((i * 37) % 26) / 26 ? 0 : 1;
        return (
          <rect
            key={i}
            x={-4}
            y={-2.5}
            width={8}
            height={5}
            rx={1.5}
            fill={["#FF5C7A", "#FFD23F", "#4DB6E8", "#5CC98B", "#B79BF2"][i % 5]}
            opacity={from}
            transform={`translate(${((i * 53) % 470) + 5 + swing(t, 2.4, i) * 10} ${k * 350 - 15}) rotate(${t * 140 + i * 40})`}
          />
        );
      })}
    </>
  );

// --- Out of doors --------------------------------------------------------------------------

const DARK_CLOUD = "M-40 13 q-16 -1 -13 -16 q5 -13 19 -8 q6 -20 27 -16 q14 3 16 16 q19 -6 25 8 q3 14 -12 16z";

/** The yard under grey clouds; `k` is how far the weather has turned. */
export const WetYard = ({ t, k = 1, children }: { t: number; k?: number; children?: ReactNode }) => (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    {k < 1 && <Sun x={104} y={mix(46, -40, k)} t={t} />}
    <rect width={W} height={H} fill="#8FA3BF" opacity={k} />
    {FIELD}
    <Flower x={26} y={262} c="#FF8FAE" t={t} />
    <Flower x={456} y={268} c="#B79BF2" t={t} />
    <rect width={W} height={H} fill="#46618C" opacity={k * 0.24} />
    {([[60, 34, 1.7], [190, 24, 2], [330, 32, 1.9], [440, 22, 1.6]] as const).map(([x, y, s], i) => (
      <path key={x} transform={`translate(${x + (1 - k) * (i < 2 ? -260 : 260) + swing(t, 6, i) * 4} ${y}) scale(${s})`} d={DARK_CLOUD} fill={i % 2 ? "#6D7D99" : "#7C8CA8"} />
    ))}
    {children}
  </>
);

/** Rain over the whole picture; it stops at the umbrella and bounces off. */
export const Rain = ({ t, a = 1, dry }: { t: number; a?: number; dry?: { x: number; y: number; w: number } | null }) =>
  a <= 0 ? null : (
    <g opacity={a}>
      {upTo(46).map((i) => {
        // Spread evenly without a pattern (golden-ratio steps).
        const x = ((i * 0.618) % 1) * 490;
        const k = (t * 1.5 + i * 0.7549) % 1;
        const y = k * 350 - 20;
        const under = dry && Math.abs(x - dry.x) < dry.w && y > dry.y - 8;
        if (under)
          return y < dry.y + 14 ? (
            <path key={i} d={`M${x} ${dry.y - 10} l-6 -8 M${x} ${dry.y - 10} l6 -8`} stroke="#E4F4FF" strokeWidth={2.6} strokeLinecap="round" />
          ) : null;
        return y > 280 + (i % 4) * 9 ? (
          <ellipse key={i} cx={x} cy={280 + (i % 4) * 9} rx={7} ry={2} fill="none" stroke="#E4F4FF" strokeWidth={1.6} opacity={0.8} />
        ) : (
          <path key={i} d={`M${x} ${y} l-2.5 15`} stroke="#D3ECFF" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
        );
      })}
    </g>
  );

export const Puddle = ({ x, y = 296, r = 34 }: { x: number; y?: number; r?: number }) => (
  <>
    <path transform={`translate(${x} ${y}) scale(${r / 34})`} d="M-34 1 q-6 -9 12 -10 q10 -6 24 -3 q18 -4 26 4 q14 2 8 9 q-6 8 -26 7 q-18 4 -32 0 q-12 0 -12 -7z" fill="#5BAFE3" />
    <path transform={`translate(${x} ${y}) scale(${r / 34})`} d="M-20 -3 q12 -5 24 -3 M10 4 h12" stroke="#BFE6FF" strokeWidth={3} fill="none" strokeLinecap="round" />
  </>
);

/** An umbrella held at (0, 0); `open` from 0 (rolled up) to 1. */
export const Umbrella = ({ open = 1 }: { open?: number }) => {
  const w = mix(9, 82, open);
  const h = mix(8, 50, open);
  const seg = (w * 2) / 4;
  const wave = mix(-26, 9, open);
  const hem = upTo(4).map(() => `q${-seg / 2} ${-wave} ${-seg} 0`).join(" ");
  return (
    <g transform="rotate(-14)">
      <path d="M0 -168 V10 q0 11 -9 11 q-8 0 -8 -8" stroke="#8A5A3C" strokeWidth={5.5} fill="none" strokeLinecap="round" />
      <g transform="translate(0 -118)">
        <path d={`M${-w} 0 C${-w} ${-h * 1.3} ${w} ${-h * 1.3} ${w} 0 ${hem}Z`} fill="#8F7BF0" />
        {open > 0.3 && (
          <>
            <path d={`M${-seg} 0 Q${-seg * 0.8} ${-h * 0.9} 0 ${-h * 0.98} Q${seg * 0.8} ${-h * 0.9} ${seg} 0 q${-seg / 2} ${-wave} ${-seg} 0 q${-seg / 2} ${-wave} ${-seg} 0Z`} fill="#B7A8FA" />
            <path d={`M0 0 V${-h * 0.98}`} stroke="#8F7BF0" strokeWidth={2.5} />
          </>
        )}
      </g>
    </g>
  );
};

// --- Apples --------------------------------------------------------------------------------

export const RED = "#F0524B";
export const GREEN = "#9CCB4B";

/** An apple whole, bitten once, and bitten twice. */
const BODY = [
  "M0 -10 C-5 -15 -16 -13 -16 0 C-16 10 -8 16 0 13 C8 16 16 10 16 0 C16 -13 5 -15 0 -10Z",
  "M0 -10 C-5 -15 -16 -13 -16 0 C-16 10 -8 16 0 13 C6 15 11 12 13 7 Q4 6 5 0 Q3 -7 14 -7 C10 -13 4 -14 0 -10Z",
  "M0 -10 C-5 -15 -16 -13 -16 0 C-16 10 -8 16 0 13 Q5 14 8 11 Q-5 8 -2 -1 Q-4 -9 9 -10 Q5 -14 0 -10Z",
];
/** An apple around (x, y); `bites` takes pieces out of its right side. */
export const Apple = ({ x = 0, y = 0, r = 12, c = RED, bites = 0 }: { x?: number; y?: number; r?: number; c?: string; bites?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 14})`}>
    <path d={BODY[Math.min(2, bites)]} fill={c} />
    {bites > 0 && <path d={bites > 1 ? "M9 -10 Q-4 -9 -2 -1 Q-5 8 8 11" : "M14 -7 Q3 -7 5 0 Q4 6 13 7"} stroke="#FFF3D0" strokeWidth={4} fill="none" strokeLinecap="round" />}
    <path d="M0 -10 Q0 -16 3 -19" stroke="#7A4B35" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M3 -15 q7 -7 13 -2 q-5 6 -13 2z" fill="#62BE55" />
    <ellipse cx={-8} cy={-4} rx={2.8} ry={4.5} fill="#FFFFFF" opacity={0.55} transform="rotate(20 -8 -4)" />
  </g>
);

const HEAP: Pt[] = [[-13, 4], [13, 4], [0, 2], [-7, -7], [8, -7]];
/** A wicker basket hanging from the hand at (0, 0), with `n` apples in it. */
export const Basket = ({ x = 0, y = 0, s = 1, n = 0, children }: { x?: number; y?: number; s?: number; n?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-25 34 C-24 -11 24 -11 25 34" stroke="#A8703F" strokeWidth={5} fill="none" strokeLinecap="round" />
    {children}
    {HEAP.slice(0, n).map(([ax, ay], i) => <Apple key={i} x={ax} y={ay + 24} r={10.5} />)}
    <path d="M-30 32 H30 L25 60 Q24 65 19 65 H-19 Q-24 65 -25 60Z" fill="#D9A066" />
    <path d="M-27 42 H27 M-26 52 H26 M-14 34 L-12 64 M0 34 V64 M14 34 L12 64" stroke="#B97F48" strokeWidth={2.4} />
    <rect x={-33} y={28} width={66} height={8} rx={4} fill="#B97F48" />
  </g>
);

const LEAVES: [number, number, number][] = [[-96, 6, 46], [-52, -34, 54], [6, -46, 60], [64, -30, 54], [102, 8, 44], [-40, 18, 56], [44, 20, 58], [0, 0, 60]];
/** The big apple tree; its trunk stands at (x, 258) and its crown is round (x, 82). */
export const AppleTree = ({ x, t, children }: { x: number; t: number; children?: ReactNode }) => (
  <g>
    <ellipse cx={x} cy={262} rx={64} ry={9} fill="#23443A" opacity={0.17} />
    <path d={`M${x - 17} 262 Q${x - 11} 200 ${x - 16} 130 H${x + 16} Q${x + 11} 200 ${x + 19} 262Z`} fill="#A56B45" />
    <path d={`M${x - 8} 176 Q${x - 40} 150 ${x - 56} 118 M${x + 8} 170 Q${x + 40} 146 ${x + 58} 116`} stroke="#A56B45" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d={`M${x - 5} 240 q3 -26 0 -46 M${x + 6} 226 q2 -20 0 -36`} stroke="#8E5736" strokeWidth={3} fill="none" strokeLinecap="round" />
    <g transform={`translate(${x + swing(t, 5) * 1.5} 80)`}>
      {LEAVES.map(([lx, ly, r]) => <circle key={`${lx}`} cx={lx} cy={ly + 5} r={r} fill="#57B36B" />)}
      {LEAVES.map(([lx, ly, r]) => <circle key={`${lx}`} cx={lx} cy={ly} r={r * 0.94} fill="#6CC77D" />)}
      {[[-70, -14], [-22, -50], [40, -44], [84, 0], [10, 22], [-52, 30]].map(([a, b]) => <path key={a} d={`M${a} ${b} q8 -8 16 0 M${a + 10} ${b + 12} q8 -8 16 0`} stroke="#8ED99B" strokeWidth={4} fill="none" strokeLinecap="round" />)}
    </g>
    {children}
  </g>
);

/** A sunny orchard; the same field as the yard, without its fence of trees. */
export const Orchard = ({ t, children }: { t: number; children?: ReactNode }) => (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    <Sun x={74} y={44} t={t} />
    <Cloud x={176 + ((t * 3) % 60)} y={46} s={0.8} />
    <path d="M0 196 Q120 150 250 186 T480 176 V320 H0Z" fill="#BFE9A9" />
    <Tree x={40} y={222} s={1} />
    <Tree x={104} y={214} s={0.75} />
    <path d="M0 238 Q240 222 480 238 V320 H0Z" fill="#98D882" />
    <path d="M0 304 Q240 292 480 304 V320 H0Z" fill="#83CB6D" />
    <Flower x={30} y={268} c="#FF8FAE" t={t} />
    <Flower x={150} y={258} c="#FFFFFF" s={0.8} t={t} />
    <Flower x={452} y={266} c="#FFD23F" t={t} />
    {children}
  </>
);

// --- The birthday --------------------------------------------------------------------------

/** Wrapping papers, in the order of the answers: the paper, its edge, dots, and the ribbon. */
export const PAPERS = [
  { c: "#F0524B", dark: "#CB3B37", dot: "#FF9A8F", ribbon: "#FFE169" },
  { c: "#3F9BF0", dark: "#2678CC", dot: "#A5D3FF", ribbon: "#FFFFFF" },
  { c: "#FFCB2E", dark: "#E6A91A", dot: "#FFF0B0", ribbon: "#FF5C7A" },
];

/**
 * The present, standing on (x, y): a plain cardboard box until paper `paper` goes
 * round it (`wrap`), then a ribbon and a bow (`bow`).
 */
export const Present = ({ x = 0, y = 0, s = 1, paper = 0, wrap = 1, bow = 1, open = 0 }: { x?: number; y?: number; s?: number; paper?: number; wrap?: number; bow?: number; open?: number }) => {
  const p = PAPERS[paper] ?? PAPERS[0];
  const w = 76 * wrap;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {open > 0.02 && <path d={`M-38 -52 L${-38 - 26 * open} ${-52 - 14 * open} M38 -52 L${38 + 26 * open} ${-52 - 14 * open}`} stroke="#C99660" strokeWidth={8} strokeLinecap="round" />}
      <rect x={-38} y={-54} width={76} height={54} rx={5} fill="#DDAE78" />
      <path d="M-38 -40 H38" stroke="#C99660" strokeWidth={3} />
      <path d="M-9 -54 V-26 H9 V-54Z" fill="#F0D3A8" opacity={open > 0.5 ? 0 : 1} />
      {wrap > 0 && (
        <>
          <rect x={-39} y={-55} width={w + 2} height={56} rx={5} fill={p.c} />
          {[[-28, -14], [-16, -34], [-26, -46], [18, -12], [28, -30], [17, -46], [30, -8]].map(([a, b]) => (a < -34 + w ? <circle key={a} cx={a} cy={b} r={4} fill={p.dot} /> : null))}
          <rect x={-39} y={-6} width={w + 2} height={7} rx={3} fill={p.dark} />
          {wrap < 1 && <rect x={-39 + w - 2} y={-60} width={11} height={66} rx={5.5} fill={p.dark} />}
        </>
      )}
      {bow > 0 && (
        <>
          <rect x={-6} y={-55} width={12} height={56 * Math.min(1, bow * 1.4)} fill={p.ribbon} />
          <g transform={`translate(0 -55) scale(${bow})`}>
            <path d="M0 0 C-10 -26 -36 -22 -28 -6 C-24 2 -10 2 0 0 C10 -26 36 -22 28 -6 C24 2 10 2 0 0Z" fill={p.ribbon} />
            <path d="M-6 -4 q-10 -9 -16 -5 M6 -4 q10 -9 16 -5" stroke={INK} strokeWidth={2} fill="none" opacity={0.18} strokeLinecap="round" />
            <circle cy={-3} r={6.5} fill={p.ribbon} stroke={p.dark} strokeWidth={1.5} />
          </g>
        </>
      )}
    </g>
  );
};

/** A roll of wrapping paper. */
export const Roll = ({ paper }: { paper: number }) => {
  const p = PAPERS[paper];
  return (
    <g transform="rotate(-24)">
      <path d="M-34 -8 H34 V30 q-9 6 -17 0 t-17 0 t-17 0 t-17 0Z" fill={p.c} />
      {[[-22, 12], [-6, 20], [8, 10], [22, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={4} fill={p.dot} />)}
      <rect x={-40} y={-26} width={80} height={24} rx={12} fill={p.c} />
      <rect x={-34} y={-10} width={68} height={7} rx={3} fill={p.dark} opacity={0.6} />
      <ellipse cx={36} cy={-14} rx={6} ry={12} fill={p.dark} />
      <ellipse cx={36} cy={-14} rx={2.6} ry={6} fill="#FFF3DC" />
    </g>
  );
};

export const Carrot = ({ x = 0, y = 0, s = 1, r = 0 }: { x?: number; y?: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 -16 q-14 -8 -12 -20 q9 1 12 14 q-1 -16 5 -22 q7 9 1 22 q5 -11 14 -10 q-1 12 -16 16z" fill="#5CC06A" />
    <path d="M-12 -14 Q0 -22 12 -14 Q10 14 0 34 Q-10 14 -12 -14Z" fill="#FF8F3F" />
    <path d="M-9 -4 h8 M2 6 h6 M-5 14 h6" stroke="#E27326" strokeWidth={2.6} strokeLinecap="round" />
  </g>
);

export const Bone = ({ x = 0, y = 0, s = 1, r = -24 }: { x?: number; y?: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="#FFFFFF" stroke="#D9CBB8" strokeWidth={2.4}>
    <path d="M-20 -7 C-22 -20 -38 -16 -34 -4 C-42 4 -32 16 -22 7 H22 C32 16 42 4 34 -4 C38 -16 22 -20 20 -7Z" />
  </g>
);

/** Round the head's centre: a party hat. */
export const PartyHat = ({ c = "#FF5C7A", x = 0 }: { c?: string; x?: number }) => (
  <g transform={`translate(${x} -30) rotate(${x ? 14 : 0})`}>
    <path d="M-17 4 L0 -36 L17 4 Q0 10 -17 4Z" fill={c} />
    <path d="M-12 -6 Q0 0 12 -6 M-7 -18 Q0 -14 7 -18" stroke="#FFFFFF" strokeWidth={3.5} fill="none" />
    <circle cy={-37} r={6} fill="#FFE169" />
  </g>
);

/** One candle standing on (x, y); `lit` 0 to 1, `smoke` seconds since it was blown out. */
export const Candle = ({ x, y, lit, t, smoke = -1, c = "#4DB6E8" }: { x: number; y: number; lit: number; t: number; smoke?: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-4.5} y={-32} width={9} height={34} rx={3} fill={c} />
    <path d="M-4.5 -20 l9 -6 M-4.5 -9 l9 -6" stroke="#FFFFFF" strokeWidth={3} />
    <path d="M0 -32 V-38" stroke={INK} strokeWidth={2} strokeLinecap="round" />
    {lit > 0 && (
      <g transform={`translate(0 -37) scale(${lit * (1 + swing(t, 0.5, x) * 0.06)}) rotate(${swing(t, 0.7, x) * 5})`}>
        <circle cy={-9} r={19} fill="#FFE27A" opacity={0.35} />
        <path d="M0 2 C-9 -4 -6 -14 0 -23 C6 -14 9 -4 0 2Z" fill="#FF9F3F" />
        <path d="M0 0 C-4 -4 -3 -9 0 -14 C3 -9 4 -4 0 0Z" fill="#FFE87A" />
      </g>
    )}
    {smoke >= 0 && smoke < 1.6 && <path d={`M0 ${-42 - smoke * 16} q6 -6 0 -12 q-6 -6 0 -12`} stroke="#B9B3C4" strokeWidth={3} fill="none" strokeLinecap="round" opacity={1 - smoke / 1.6} />}
  </g>
);

/** Where the four candles stand on the cake at (240, 252). */
export const CANDLES: Pt[] = [[174, 200], [218, 204], [262, 204], [306, 200]];
const CANDLE_COLOURS = ["#4DB6E8", "#5CC98B", "#B79BF2", "#FF8FAE"];

export const Cake = ({ t, lit, smoke }: { t: number; lit: (i: number) => number; smoke?: (i: number) => number }) => (
  <g>
    <ellipse cx={240} cy={254} rx={112} ry={11} fill="#FFFFFF" />
    <ellipse cx={240} cy={252} rx={104} ry={8} fill="#E3EAF2" />
    <path d="M150 200 V246 Q240 264 330 246 V200Z" fill="#F7C98B" />
    <path d="M150 220 Q240 238 330 220 V228 Q240 246 150 228Z" fill="#FF8FAE" />
    <ellipse cx={240} cy={200} rx={90} ry={13} fill="#FFF3F6" />
    <path d="M150 200 q0 16 9 16 q8 0 9 -10 q3 17 13 17 q9 0 10 -13 q5 16 15 16 q10 0 11 -13 q5 15 13 15 q9 0 13 -15 q3 13 11 13 q10 0 14 -16 q3 13 11 13 q10 0 12 -17 q3 10 10 10 q9 0 9 -16 Q330 213 240 213 Q150 213 150 200Z" fill="#FFF3F6" />
    {[196, 240, 284].map((x) => <circle key={x} cx={x} cy={208} r={6} fill="#F0524B" />)}
    {CANDLES.map(([x, y], i) => <Candle key={x} x={x} y={y} t={t} lit={lit(i)} smoke={smoke?.(i)} c={CANDLE_COLOURS[i]} />)}
  </g>
);

/** A round balloon, or a heart, with its string; the knot is at (x, y). */
export const PartyBalloon = ({ x, y, c, heart = false, s = 1, string = 60, t = 0 }: { x: number; y: number; c: string; heart?: boolean; s?: number; string?: number; t?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${swing(t, 3.4, x) * 3}) scale(${s})`}>
    <path d={`M0 0 q${8 + swing(t, 2.6, x) * 3} ${string * 0.35} 0 ${string * 0.6} t0 ${string * 0.4}`} stroke="#8A93A8" strokeWidth={2} fill="none" />
    {heart ? <path d="M0 0 C-44 -30 -38 -66 -17 -66 Q-5 -66 0 -54 Q5 -66 17 -66 C38 -66 44 -30 0 0Z" fill={c} /> : <ellipse cy={-34} rx={27} ry={33} fill={c} />}
    <path d="M-5 4 L0 -3 L5 4Z" fill={c} />
    <ellipse cx={heart ? -17 : -10} cy={-48} rx={4.5} ry={8} fill="#FFFFFF" opacity={0.55} transform={`rotate(24 ${heart ? -17 : -10} -48)`} />
  </g>
);

const FLAGS = ["#F0524B", "#FFB52E", "#5CC98B", "#4DB6E8", "#B79BF2"];
/** The room dressed for the party. */
export const PartyRoom = ({ t, children }: { t: number; children?: ReactNode }) => (
  <>
    <rect width={W} height={256} fill="#FFE9EF" />
    {upTo(13).map((i) => <rect key={i} x={i * 40} width={18} height={256} fill="#FFDCE6" />)}
    <rect y={254} width={W} height={66} fill="#E3B27E" />
    <path d="M0 276 H480 M0 300 H480 M60 256 V276 M200 256 V276 M340 256 V276 M130 276 V300 M270 276 V300 M410 276 V300" stroke="#D09C66" strokeWidth={2} />
    <rect y={248} width={W} height={9} fill="#FFFFFF" />
    <path d="M-10 14 Q120 62 240 30 T490 14" stroke="#C98A58" strokeWidth={3} fill="none" />
    {upTo(14).map((i) => {
      const x = 6 + i * 36;
      const y = i < 7 ? 20 + Math.sin(((x + 10) / 250) * Math.PI) * 21 : 27 - Math.sin(((x - 240) / 240) * Math.PI) * 3;
      return <path key={i} d={`M${x - 13} ${y} h26 l-13 ${25 + swing(t, 2.8, i) * 1.5}z`} fill={FLAGS[i % 5]} />;
    })}
    {children}
  </>
);

/** A table with a cloth down to the floor; things stand on it at about y = 254. */
export const PartyTable = ({ x = 92, w = 296, y = 246 }: { x?: number; w?: number; y?: number }) => (
  <g>
    <path d={`M${x} ${y} H${x + w} L${x + w + 8} 320 H${x - 8}Z`} fill="#FFFFFF" />
    <path d={`M${x + 34} ${y + 18} L${x + 30} 320 M${x + w * 0.35} ${y + 18} V320 M${x + w * 0.65} ${y + 18} V320 M${x + w - 34} ${y + 18} L${x + w - 30} 320`} stroke="#EFE3EA" strokeWidth={5} />
    <rect x={x - 6} y={y} width={w + 12} height={18} rx={9} fill="#FFF7FA" />
    <path d={`M${x} ${y + 24} H${x + w}`} stroke="#FFB3C4" strokeWidth={5} />
  </g>
);

export const Balloons = ({ t }: { t: number }) => (
  <>
    <PartyBalloon x={34} y={150} c="#4DB6E8" t={t} s={0.8} />
    <PartyBalloon x={66} y={128} c="#FFD23F" t={t} s={0.8} />
    <PartyBalloon x={414} y={130} c="#5CC98B" t={t} s={0.8} />
    <PartyBalloon x={448} y={152} c="#F0524B" t={t} s={0.8} />
  </>
);

// --- Bedtime -------------------------------------------------------------------------------

/** A toothbrush with its bristles at (0, 0), pointing up; `paste` is on them. */
export const Toothbrush = ({ x = 0, y = 0, s = 1, r = 0, paste = true, up = true }: { x?: number; y?: number; s?: number; r?: number; paste?: boolean; up?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${up ? s : -s})`}>
    <path d="M-22 14 H26 Q44 14 60 19 H128" stroke="#2F9FE8" strokeWidth={11} strokeLinecap="round" fill="none" />
    <path d="M72 17 H122" stroke="#7FCBF5" strokeWidth={4} strokeLinecap="round" />
    {upTo(6).map((i) => <rect key={i} x={-22 + i * 7.4} y={-6} width={6} height={16} rx={2} fill={i % 2 ? "#FFFFFF" : "#BFE6FF"} />)}
    {paste && <path d="M-20 -6 q5 -11 11 -3 q6 -9 12 -1 q7 -8 15 4z" fill="#FF8FAE" />}
  </g>
);

export const Lolly = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 V34" stroke="#D9C6AC" strokeWidth={5} strokeLinecap="round" />
    <circle cy={-14} r={19} fill="#FF5C7A" />
    <path d="M0 -14 q6 -6 9 2 q1 11 -11 9 q-13 -4 -9 -17 q6 -12 20 -6" stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinecap="round" />
  </g>
);

/** A tooth with a face: sore, or clean and glad. */
export const Tooth = ({ sore = false }: { sore?: boolean }) => (
  <g>
    <path d="M-19 -18 Q-9 -25 0 -19 Q9 -25 19 -18 Q25 -4 15 10 Q13 25 8 25 Q3 25 2 10 H-2 Q-3 25 -8 25 Q-13 25 -15 10 Q-25 -4 -19 -18Z" fill="#FFFFFF" stroke="#D5E2EE" strokeWidth={2.5} />
    {sore && <path d="M4 -20 q9 -2 14 4 q-1 7 -8 6 q-8 -2 -6 -10z" fill="#7B5233" />}
    <circle cx={-7} cy={-6} r={2.6} fill={INK} />
    <circle cx={7} cy={-6} r={2.6} fill={INK} />
    <path d={sore ? "M-5 5 q5 -5 10 0" : "M-6 1 q6 7 12 0"} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
  </g>
);

/** Grows in, then stays: for a thing put into the picture. */
export const Pop = ({ t, x, y, children }: { t: number; x: number; y: number; children: ReactNode }) => (t <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${pop(t)})`}>{children}</g>);

export const fade = (t: number, a: number, b: number) => 1 - ease(t, a, b);
