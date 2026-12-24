/**
 * The people in the action pictures: flat cartoon children and grown-ups with a
 * big round head, dot eyes and rosy cheeks. No outlines; limbs are thick curves.
 *
 * Everyone is drawn facing right with their feet at (0, 0), up being negative y,
 * then placed in the 320 × 320 scene with `x`, `y`, `s` and `flip`.
 */
import type { ReactNode } from "react";
import { AnimalHead, FACE_AT, Tail, type Fur, type Species } from "./animals";

export const INK = "#4A2C20";
export type Pt = [number, number];
/** Hand or foot position, and how far the elbow or knee bows out sideways. */
export type Limb = [x: number, y: number, bend?: number];
/** Hip, knee and ankle. */
export type Leg = [Pt, Pt, Pt];

export type Face = "smile" | "joy" | "soft" | "hug" | "sad" | "cry" | "worried" | "o" | "angry" | "quiet";
type Hair = "tuft" | "curly" | "bob" | "pigtails" | "bun" | "short";

interface Look {
  hair: Hair;
  hairColor: string;
  tie?: string;
  skin?: "light" | "tan";
  shirt: string;
  /** A darker tone of the shirt, for the edge of the sleeves. */
  shade: string;
  stripe?: string;
  /** Shorts or trousers; a dress when `dress` is set. */
  pants: string;
  /** Length of the skirt below the hips. */
  dress?: number;
  trim?: string;
  shoe: string;
  adult?: boolean;
  /** Long sleeves and long trousers. */
  long?: boolean;
  extra?: "glasses" | "moustache" | "hat";
  /** An animal in clothes: its own head, fur and tail on the same body. */
  animal?: Species;
  fur?: Fur;
}

const BROWN: Fur = ["#C98A58", "#A96D40", "#F6DDB8"];
const WHITE: Fur = ["#F6F1EC", "#D5C8C0", "#FFFFFF"];
const ORANGE: Fur = ["#F7AE55", "#DE8B33", "#FFF1DA"];
const PINK: Fur = ["#FFC0CB", "#F799AC", "#FFD9E0"];

/** The same few people in every picture, so a child gets to know them. */
export const CAST = {
  /** The child the questions talk to ("bé"). */
  boy: { hair: "tuft", hairColor: "#5A3524", shirt: "#3FA9F5", shade: "#258DDB", stripe: "#FFFFFF", pants: "#34589C", shoe: "#FF6B57" },
  girl: { hair: "pigtails", hairColor: "#6B3D26", tie: "#FF5C7A", shirt: "#FFB52E", shade: "#EE9B12", pants: "#FF7F6B", shoe: "#8F7BF0" },
  curly: { hair: "curly", hairColor: "#3F2A22", skin: "tan", shirt: "#4CC38A", shade: "#34A872", stripe: "#D9F7E6", pants: "#7A5BD0", shoe: "#FFD23F" },
  bob: { hair: "bob", hairColor: "#4A2C20", tie: "#FF5C7A", shirt: "#8F7BF0", shade: "#7561DC", pants: "#8F7BF0", dress: 20, shoe: "#FF5C7A" },
  mum: { hair: "bun", hairColor: "#7A4630", shirt: "#FF7FA3", shade: "#EA6088", pants: "#FF7FA3", dress: 22, shoe: "#8D5FD3", adult: true },
  dad: { hair: "short", hairColor: "#4A2C20", shirt: "#2BB7A9", shade: "#1D9C90", pants: "#4A5F85", shoe: "#7A4B35", adult: true, long: true, extra: "moustache" },
  gran: { hair: "bun", hairColor: "#D9DCE6", shirt: "#A77BDB", shade: "#8F61C6", trim: "#FFE169", pants: "#A77BDB", dress: 30, shoe: "#7A4B35", adult: true, extra: "glasses" },
  stranger: { hair: "short", hairColor: "#2E2A33", shirt: "#5B6478", shade: "#474F61", pants: "#3A4152", shoe: "#23262F", adult: true, long: true, extra: "hat" },
  // Little Bear and his friends, in the story films.
  bear: { animal: "bear", fur: BROWN, hair: "short", hairColor: "", shirt: "#FF7A59", shade: "#E45F40", stripe: "#FFD9A8", pants: "#3F6FB5", shoe: "#A96D40" },
  bearPyjamas: { animal: "bear", fur: BROWN, hair: "short", hairColor: "", shirt: "#7FC4F8", shade: "#5FA9E2", stripe: "#FFFFFF", pants: "#7FC4F8", shoe: "#A96D40", long: true },
  bearMum: { animal: "bear", fur: ["#B97B4B", "#94602F", "#F6DDB8"], hair: "short", hairColor: "", shirt: "#FF8FAE", shade: "#EE6F93", trim: "#FFF3C4", pants: "#FF8FAE", dress: 26, shoe: "#94602F", adult: true },
  rabbit: { animal: "rabbit", fur: WHITE, hair: "short", hairColor: "", shirt: "#59B8F2", shade: "#3C9DDA", stripe: "#FFFFFF", pants: "#F2A03D", shoe: "#D5C8C0" },
  squirrel: { animal: "squirrel", fur: ["#D9793F", "#B65D29", "#FBE3C6"], hair: "short", hairColor: "", shirt: "#5CC98B", shade: "#40AE71", pants: "#7A5BD0", shoe: "#B65D29" },
  kitten: { animal: "cat", fur: ORANGE, hair: "short", hairColor: "", shirt: "#8F7BF0", shade: "#7561DC", trim: "#FFE169", pants: "#8F7BF0", dress: 18, shoe: "#DE8B33" },
  catGran: { animal: "cat", fur: ["#CFCBD6", "#A9A3B5", "#FFFFFF"], hair: "short", hairColor: "", shirt: "#4FB9A8", shade: "#379C8C", trim: "#FFE169", pants: "#4FB9A8", dress: 30, shoe: "#A9A3B5", adult: true, extra: "glasses" },
  piglet: { animal: "pig", fur: PINK, hair: "short", hairColor: "", shirt: "#4DB6E8", shade: "#339BCE", stripe: "#FFFFFF", pants: "#E8604C", shoe: "#F799AC" },
  pigGran: { animal: "pig", fur: ["#F9B4C0", "#E98DA0", "#FFD9E0"], hair: "short", hairColor: "", shirt: "#A77BDB", shade: "#8F61C6", trim: "#FFE169", pants: "#A77BDB", dress: 30, shoe: "#E98DA0", adult: true, extra: "glasses" },
  pandaDoctor: { animal: "panda", fur: ["#FBFAF7", "#3B3642", "#FFFFFF"], hair: "short", hairColor: "", shirt: "#FFFFFF", shade: "#DDE8EF", trim: "#7FD0E0", pants: "#FFFFFF", dress: 26, shoe: "#3B3642", adult: true, long: true },
  dogCashier: { animal: "dog", fur: ["#E9BC86", "#A8703F", "#FFF3DF"], hair: "short", hairColor: "", shirt: "#3DB67E", shade: "#2B9A67", trim: "#FFFFFF", pants: "#3DB67E", dress: 24, shoe: "#A8703F", adult: true },
  // Guests in "Phim cùng Gấu".
  puppy: { animal: "dog", fur: ["#EDC08A", "#A8703F", "#FFF3DF"], hair: "short", hairColor: "", shirt: "#5CC98B", shade: "#40AE71", stripe: "#E4F9EC", pants: "#3F6FB5", shoe: "#C98F55" },
  froglet: { animal: "frog", fur: ["#7BD166", "#4C9F3B", "#D8F5C8"], hair: "short", hairColor: "", shirt: "#FF9F6B", shade: "#E98450", pants: "#5C7BD0", shoe: "#4C9F3B" },
  rabbitMum: { animal: "rabbit", fur: ["#EFE6DD", "#CDBDB0", "#FFFFFF"], hair: "short", hairColor: "", shirt: "#8F7BF0", shade: "#7561DC", trim: "#FFE169", pants: "#8F7BF0", dress: 26, shoe: "#CDBDB0", adult: true },
  frogUncle: { animal: "frog", fur: ["#74C95F", "#4C9F3B", "#D8F5C8"], hair: "short", hairColor: "", shirt: "#FFC94A", shade: "#EBAE25", pants: "#8A6142", shoe: "#4C9F3B", adult: true, long: true },
} satisfies Record<string, Look>;

const SKIN = { light: ["#FFD3AE", "#F6B98E"], tan: ["#F7C295", "#E8A573"] } as const;
const skinOf = (look: Look): readonly string[] => look.fur ?? SKIN[look.skin ?? "light"];

// --- Head -------------------------------------------------------------------------------

/** What moves in a face from one moment to the next, in the films. */
export interface Live {
  /** Where the eyes look, -1 to 1 each way. */
  gaze?: Pt;
  /** Eyes shut for a blink. */
  shut?: boolean;
  /** Mouth open while talking, 0 to 1. */
  talk?: number;
}

function Eyes({ face, gaze, shut }: { face: Face } & Live) {
  const line = { stroke: INK, strokeWidth: 3.4, fill: "none", strokeLinecap: "round" } as const;
  if (face === "joy") return <path d="M-19.5 6 q5.5 -8 11 0 M8.5 6 q5.5 -8 11 0" {...line} />;
  if (face === "hug") return <path d="M-19.5 4 q5.5 6 11 0 M8.5 4 q5.5 6 11 0" {...line} />;
  if (shut) return <path d="M-19 5 h10 M9 5 h10" {...line} />;
  // Eyes turned away, for a child who keeps quiet or hides something.
  const dx = face === "quiet" ? -2.5 : 1.4;
  const [gx, gy] = gaze ?? [0, 0];
  return (
    <>
      {[-14, 14].map((x) => (
        <g key={x} transform={gaze && `translate(${gx * 4} ${gy * 3.5})`}>
          <ellipse cx={x} cy={4} rx={4} ry={face === "o" ? 5.6 : 5} fill={INK} />
          <circle cx={x + dx} cy={2} r={1.5} fill="#FFFFFF" />
        </g>
      ))}
    </>
  );
}

const BROWS: Record<Face, string> = {
  smile: "M-20 -9 q5 -4 10 -2 M20 -9 q-5 -4 -10 -2",
  joy: "M-20 -8 q5 -4 10 -2 M20 -8 q-5 -4 -10 -2",
  soft: "M-20 -9 q5 -4 10 -2 M20 -9 q-5 -4 -10 -2",
  hug: "M-20 -8 q5 -4 10 -2 M20 -8 q-5 -4 -10 -2",
  quiet: "M-20 -9 q5 -4 10 -2 M20 -9 q-5 -4 -10 -2",
  o: "M-20 -11 q5 -5 10 -3 M20 -11 q-5 -5 -10 -3",
  sad: "M-21 -8 q5 -5 10 -5.5 M21 -8 q-5 -5 -10 -5.5",
  cry: "M-21 -8 q5 -5 10 -5.5 M21 -8 q-5 -5 -10 -5.5",
  worried: "M-21 -8 q5 -5 10 -5.5 M21 -8 q-5 -5 -10 -5.5",
  angry: "M-21 -11 L-8 -5 M21 -11 L8 -5",
};

function Mouth({ face, talk = 0 }: { face: Face; talk?: number }) {
  const line = { stroke: INK, strokeWidth: 3, fill: "none", strokeLinecap: "round" } as const;
  if (talk > 0.08) {
    const h = 3 + talk * 11;
    return <path d={`M-8 15 q8 2.5 16 0 q-1 ${h} -8 ${h} q-7 0 -8 ${-h}z`} fill="#A8323E" />;
  }
  switch (face) {
    case "smile":
      return (
        <>
          <path d="M-9 14 q9 3 18 0 q-1 12 -9 12 q-8 0 -9 -12z" fill="#A8323E" />
          <path d="M-5 23.5 q5 -4 10 0 q-2 2.5 -5 2.5 q-3 0 -5 -2.5z" fill="#FF8F8F" />
        </>
      );
    case "joy":
      return (
        <>
          <path d="M-11 13 q11 3 22 0 q-1 15 -11 15 q-10 0 -11 -15z" fill="#A8323E" />
          <path d="M-6 25 q6 -5 12 0 q-2 3 -6 3 q-4 0 -6 -3z" fill="#FF8F8F" />
        </>
      );
    case "cry":
      return <path d="M-8 25 q1 -11 8 -11 q7 0 8 11 q-8 -4 -16 0z" fill="#A8323E" />;
    case "o":
      return <ellipse cx={0} cy={19} rx={4.5} ry={5.5} fill="#A8323E" />;
    case "sad":
    case "worried":
      return <path d="M-6 21 q6 -6 12 0" {...line} />;
    case "angry":
      return <path d="M-7 21 q7 -5 14 0" {...line} />;
    case "quiet":
      return <path d="M-5 18 h10" {...line} />;
    default:
      return <path d="M-8 15 q8 8 16 0" {...line} />;
  }
}

const CURLS: [number, number, number][] = [
  [-36, -12, 11], [-30, -27, 12], [-15, -37, 13], [3, -41, 13], [20, -35, 13],
  [33, -23, 12], [38, -9, 9], [-14, -23, 11], [5, -26, 12], [21, -21, 9],
];
const FRINGE = "M-41 4 C-46 -32 -22 -45 0 -45 C24 -45 46 -32 41 4 C38 -8 32 -16 23 -23 C8 -10 -22 -8 -41 4Z";
const CROP = "M-41 3 C-46 -30 -22 -46 2 -45 C30 -45 46 -26 41 4 C39 -5 36 -11 30 -16 C17 -9 0 -11 -9 -20 C-14 -11 -27 -7 -33 -6 C-37 -4 -39 0 -41 3Z";

/** Hair that hangs behind the body. */
export function BackHair({ look: { hair, hairColor: c } }: { look: Look }) {
  if (hair === "bob") return <path d="M-45 0 C-50 -62 50 -62 45 0 C49 24 46 38 34 39 L-34 39 C-46 38 -49 24 -45 0Z" fill={c} />;
  if (hair === "pigtails") return <path d="M-42 -8 C-72 -24 -74 26 -56 36 C-46 28 -48 8 -40 2Z M42 -8 C72 -24 74 26 56 36 C46 28 48 8 40 2Z" fill={c} />;
  if (hair === "bun")
    return (
      <>
        <circle cx={0} cy={-50} r={17} fill={c} />
        <path d="M-44 0 C-50 -62 50 -62 44 0 C45 14 41 24 34 27 L-34 27 C-41 24 -45 14 -44 0Z" fill={c} />
      </>
    );
  return null;
}

export function Head({ look, face, gaze, shut, talk }: { look: Look; face: Face } & Live) {
  if (look.animal && look.fur) {
    const at = FACE_AT[look.animal];
    return (
      <AnimalHead species={look.animal} fur={look.fur}>
        <g transform="translate(6 0)">
          <g transform={`translate(${at.eyes})`}>
            {look.animal !== "panda" && <path d={BROWS[face]} stroke={look.fur[1]} strokeWidth={3} fill="none" strokeLinecap="round" />}
            {look.animal === "panda" && [-14, 14].map((x) => <circle key={x} cx={x} cy={4} r={6.5} fill="#FFFFFF" />)}
            <Eyes face={face} gaze={gaze} shut={shut} />
          </g>
          <ellipse cx={-28} cy={15} rx={6.5} ry={4.5} fill="#FF8D8D" opacity={0.55} />
          <ellipse cx={26} cy={15} rx={6.5} ry={4.5} fill="#FF8D8D" opacity={0.55} />
          <g transform={`translate(0 ${at.mouth})`}>
            <Mouth face={face} talk={talk} />
          </g>
          {look.extra === "glasses" && (
            <path d="M-25 2 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M3 2 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M-3 1 q3 -3 6 0" stroke="#7A5BD0" strokeWidth={2.4} fill="none" />
          )}
          {face === "cry" && <path d="M-21 10 q-6 9 0 12 q6 -3 0 -12z M21 10 q-6 9 0 12 q6 -3 0 -12z" fill="#4DB8F0" />}
        </g>
      </AnimalHead>
    );
  }
  const [skin, skin2] = skinOf(look);
  const c = look.hairColor;
  return (
    <>
      {[-41, 37].map((x) => (
        <g key={x}>
          <circle cx={x} cy={7} r={7.5} fill={skin} />
          <circle cx={x} cy={7} r={3.5} fill={skin2} />
        </g>
      ))}
      <ellipse rx={40} ry={37} fill={skin} />
      {look.hair === "curly" ? (
        CURLS.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={c} />)
      ) : (
        <path d={look.hair === "tuft" || look.hair === "short" ? CROP : FRINGE} fill={c} />
      )}
      {look.hair === "tuft" && <path d="M0 -43 q2 -10 11 -9 M-5 -43 q-3 -7 -10 -7" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />}
      {look.hair === "bob" && (
        <>
          <circle cx={29} cy={-27} r={6} fill={look.tie} />
          <circle cx={24} cy={-32} r={3.5} fill="#FFFFFF" />
        </>
      )}
      {look.hair === "pigtails" && [-43, 43].map((x) => <circle key={x} cx={x} cy={-7} r={6} fill={look.tie} />)}
      <g transform="translate(6 0)">
        <path d={BROWS[face]} stroke={INK} strokeWidth={face === "angry" ? 3.4 : 2.5} fill="none" strokeLinecap="round" />
        <Eyes face={face} gaze={gaze} shut={shut} />
        <ellipse cx={-25} cy={15} rx={6.5} ry={4.5} fill="#FF8D8D" opacity={0.6} />
        <ellipse cx={25} cy={15} rx={6.5} ry={4.5} fill="#FF8D8D" opacity={0.6} />
        <Mouth face={face} talk={talk} />
        {look.extra === "moustache" && <path d="M0 11 q-7 -5 -13 2 q7 3 13 0 q6 3 13 0 q-6 -7 -13 -2z" fill={c} />}
        {look.extra === "glasses" && (
          <path d="M-24 4 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M4 4 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M-4 3 q4 -3 8 0" stroke="#7A5BD0" strokeWidth={2.4} fill="none" />
        )}
        {face === "cry" && <path d="M-21 10 q-6 9 0 12 q6 -3 0 -12z M21 10 q-6 9 0 12 q6 -3 0 -12z" fill="#4DB8F0" />}
      </g>
      {look.extra === "hat" && (
        <>
          <path d="M-31 -20 Q-31 -56 0 -56 Q31 -56 31 -20Z" fill="#3A4152" />
          <rect x={-31} y={-31} width={62} height={9} fill="#8A93A8" />
          <rect x={-50} y={-24} width={100} height={9} rx={4.5} fill="#2C3240" />
        </>
      )}
    </>
  );
}

// --- Body -------------------------------------------------------------------------------

/** A dash that covers the first `pct` percent of a path with pathLength 100. */
const first = (pct: number) => ({ pathLength: 100, strokeDasharray: `${pct} 200` });

function Arm({ from, to, look, hold, hand }: { from: Pt; to: Limb; look: Look; hold?: ReactNode; hand?: string }) {
  const [skin] = skinOf(look);
  const [x, y, bend = 0] = to;
  const len = Math.hypot(x - from[0], y - from[1]) || 1;
  // The elbow sits beside the middle of the arm, `bend` units to its side.
  const cx = (from[0] + x) / 2 - ((y - from[1]) / len) * bend * 2;
  const cy = (from[1] + y) / 2 + ((x - from[0]) / len) * bend * 2;
  const d = `M${from[0]} ${from[1]} Q${cx} ${cy} ${x} ${y}`;
  const sleeve = look.long ? 88 : 42;
  return (
    <g fill="none">
      <path d={d} stroke={skin} strokeWidth={13} strokeLinecap="round" />
      <path d={d} stroke={look.shade} strokeWidth={18} {...first(sleeve + 1.5)} />
      <path d={d} stroke={look.shirt} strokeWidth={16.5} {...first(sleeve)} />
      <circle cx={from[0]} cy={from[1]} r={8.25} fill={look.shirt} />
      {hold && <g transform={`translate(${x} ${y})`}>{hold}</g>}
      <circle cx={x} cy={y} r={8} fill={hand ?? skin} />
    </g>
  );
}

/** What someone can put on their feet; the number is how far it is on, 0 to 1. */
export interface Footwear {
  kind: "boots" | "sandals";
  on: [number, number];
}
const BOOT = ["#FFD23F", "#EBAE25"];

function LegShape({ leg: [hip, knee, foot], look, turn = 0, wear, on = 0 }: { leg: Leg; look: Look; turn?: number; wear?: Footwear["kind"]; on?: number }) {
  const [skin] = skinOf(look);
  const d = `M${hip} Q${knee} ${foot}`;
  const cloth = look.long ? 96 : look.dress ? 6 : 45;
  return (
    <g fill="none">
      <path d={d} stroke={skin} strokeWidth={14} />
      {!look.adult && !look.animal && <path d={d} stroke="#FFFFFF" strokeWidth={15} pathLength={100} strokeDasharray="0 78 40 100" />}
      <path d={d} stroke={look.pants} strokeWidth={look.long ? 20 : 19} {...first(cloth)} />
      <circle cx={hip[0]} cy={hip[1]} r={9.5} fill={look.pants} />
      <g transform={`translate(${foot}) rotate(${turn})`}>
        {look.animal ? (
          <path d="M-9 -7 h14 q15 2 15 11 q0 4 -4 4 h-24 q-5 0 -5 -5z" fill={look.shoe} />
        ) : (
          <>
            <path d="M-9 -8 h13 q3 5 10 6 q8 1 8 8 q0 2 -2 2 h-28 q-3 0 -3 -3z" fill={look.shoe} />
            <path d="M-11 5 h33 q0 3 -2 3 h-28 q-3 0 -3 -3z" fill="#FFFFFF" />
          </>
        )}
        {wear === "sandals" && on > 0.5 && (
          <>
            <path d="M-12 5 h34 q0 4 -3 4 h-28 q-3 0 -3 -4z" fill="#FF5C7A" />
            <path d="M0 5 Q6 -10 14 5" stroke="#FF5C7A" strokeWidth={4} />
          </>
        )}
      </g>
      {/* A rubber boot, pulled up over the foot and the shin. */}
      {wear === "boots" && on > 0.02 && (
        <g transform={`translate(0 ${(1 - on) * 26})`} opacity={Math.min(1, on * 3)}>
          <path d={d} stroke={BOOT[0]} strokeWidth={23} pathLength={100} strokeDasharray="0 50 60 100" />
          <path d={d} stroke={BOOT[1]} strokeWidth={26} pathLength={100} strokeDasharray="0 50 9 200" />
          <g transform={`translate(${foot}) rotate(${turn})`}>
            <path d="M-12 -12 h18 q19 2 20 16 q0 4 -4 4 h-30 q-5 0 -5 -5z" fill={BOOT[0]} />
            <path d="M-13 4 h39 q1 6 -4 6 h-31 q-4 0 -4 -6z" fill={BOOT[1]} />
          </g>
        </g>
      )}
    </g>
  );
}

export interface PersonProps extends Live {
  who: keyof typeof CAST;
  /** Where the feet are in the scene. */
  x: number;
  y: number;
  s?: number;
  /** Face left instead of right. */
  flip?: boolean;
  face?: Face;
  /** Lean of the upper body, degrees forward. */
  lean?: number;
  /** Extra tilt of the head, degrees forward. */
  tilt?: number;
  /** "sit" is on the ground with the legs out, "run" is mid-stride. */
  pose?: "stand" | "walk" | "run" | "sit";
  /** Own legs instead of the pose's, in the person's coordinates. */
  legs?: [Leg, Leg];
  /** Hands, in the person's coordinates (forward is +x). */
  front?: Limb;
  back?: Limb;
  /** Hands at a spot in the scene instead, e.g. on a door or in a friend's hand. */
  reach?: Limb;
  reachBack?: Limb;
  /** Draw the back arm over the body, for two hands held together. */
  bothInFront?: boolean;
  /** Something in the front hand. */
  hold?: ReactNode;
  /** Swing of an animal's tail, degrees. */
  wag?: number;
  /** Hands of another colour: mud, soap. */
  hands?: string;
  /** Boots or sandals on the feet. */
  shoes?: Footwear;
  /** Something worn on the head or the face, drawn around the head's centre. */
  onHead?: ReactNode;
}

const KID = { hip: 50, body: 56, neckToHead: 40, head: 1, w: 1 };
const ADULT = { hip: 84, body: 78, neckToHead: 36, head: 0.92, w: 1.12 };

export function Person(p: PersonProps) {
  const { who, x, y, s = 1, flip = false, face = "smile", lean = 0, tilt = 0, pose = "stand" } = p;
  const look: Look = CAST[who];
  const g = look.adult ? ADULT : KID;
  const [skin, skin2] = skinOf(look);
  const dir = flip ? -1 : 1;
  const hip: Pt = [0, pose === "sit" ? -26 : -g.hip];
  const r = (lean * Math.PI) / 180;
  /** A point given relative to the hips, leaning with the upper body. */
  const up = (dx: number, dy: number): Pt => [hip[0] + dx * Math.cos(r) + dy * Math.sin(r), hip[1] - dy * Math.cos(r) + dx * Math.sin(r)];
  const head = up(2, g.body + g.neckToHead);
  const L = g.body;
  const w = g.w;
  const local = (l: Limb): Limb => [(l[0] - x) / (s * dir), (l[1] - y) / s, l[2]];

  const top = -g.hip + 4;
  const poses: Record<NonNullable<PersonProps["pose"]>, [Leg, Leg]> = {
    stand: [[[-10, top], [-11, top / 2 - 4], [-12, -8]], [[10, top], [11, top / 2 - 4], [12, -8]]],
    walk: [[[-9, top], [-14, top / 2], [-24, -9]], [[9, top], [20, top / 2 - 4], [20, -8]]],
    run: [[[-8, top], [-14, top / 2 + 4], [-40, top / 2 - 4]], [[8, top], [36, top + 4], [28, -8]]],
    sit: [[[10, -22], [38, -48], [62, -20]], [[-2, -20], [26, -14], [50, -5]]],
  };
  const turns = pose === "run" ? [50, 0] : pose === "walk" ? [16, 0] : pose === "sit" ? [-8, -30] : [0, 0];
  const legs = p.legs ?? poses[pose];

  const front = p.reach ? local(p.reach) : (p.front ?? ([24, hip[1] + (look.adult ? 2 : 4), 5] as Limb));
  const back = p.reachBack ? local(p.reachBack) : (p.back ?? ([-26, hip[1] + (look.adult ? 2 : 4), -5] as Limb));
  const shoulder = L - 14;
  const backArm = <Arm from={up(-14 * w, shoulder)} to={back} look={look} hand={p.hands} />;

  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <g transform={`translate(${head}) rotate(${lean * 0.6 + tilt}) scale(${g.head})`}>
        {!look.animal && <BackHair look={look} />}
      </g>
      {look.animal && look.fur && (
        <g transform={`translate(${hip})`}>
          <Tail species={look.animal} fur={look.fur} wag={p.wag} />
        </g>
      )}
      <LegShape leg={legs[0]} look={look} turn={turns[0]} wear={p.shoes?.kind} on={p.shoes?.on[0]} />
      <LegShape leg={legs[1]} look={look} turn={turns[1]} wear={p.shoes?.kind} on={p.shoes?.on[1]} />
      {!p.bothInFront && backArm}
      <g transform={`translate(${up(0, L)}) rotate(${lean})`}>
        <rect x={-7 * w} y={-12} width={14 * w} height={20} rx={6} fill={skin2} />
        {look.dress ? (
          <>
            <path
              d={`M${-9 * w} -2 Q0 1 ${9 * w} -2 Q${19 * w} 1 ${20 * w} 14 Q${21 * w} ${L * 0.5} ${31 * w} ${L + look.dress} Q0 ${L + look.dress + 9} ${-31 * w} ${L + look.dress} Q${-21 * w} ${L * 0.5} ${-20 * w} 14 Q${-19 * w} 1 ${-9 * w} -2Z`}
              fill={look.shirt}
            />
            <path d={`M${-28.5 * w} ${L + look.dress - 7} Q0 ${L + look.dress + 2} ${28.5 * w} ${L + look.dress - 7}`} stroke={look.trim ?? "#FFFFFF"} strokeWidth={4} fill="none" opacity={0.85} />
          </>
        ) : (
          <>
            <path d={`M${-21 * w} ${L - 10} h${42 * w} q3 14 -5 17 h${-42 * w + 10} q-8 -3 -5 -17z`} fill={look.pants} />
            <path
              d={`M${-9 * w} -2 Q0 1 ${9 * w} -2 Q${20 * w} 1 ${21 * w} 14 L${22 * w} ${L - 6} Q0 ${L + 1} ${-22 * w} ${L - 6} L${-21 * w} 14 Q${-20 * w} 1 ${-9 * w} -2Z`}
              fill={look.shirt}
            />
            {look.stripe &&
              [0.38, 0.64].map((k) => <path key={k} d={`M${-21 * w} ${L * k} Q0 ${L * k + 5} ${21 * w} ${L * k}`} stroke={look.stripe} strokeWidth={5} fill="none" />)}
          </>
        )}
        <path d={`M${-8 * w} -1.5 Q0 9 ${8 * w} -1.5z`} fill={skin} />
      </g>
      <g transform={`translate(${head}) rotate(${lean * 0.6 + tilt}) scale(${g.head})`}>
        <Head look={look} face={face} gaze={p.gaze} shut={p.shut} talk={p.talk} />
        {p.onHead}
      </g>
      {p.bothInFront && backArm}
      <Arm from={up(14 * w, shoulder)} to={front} look={look} hold={p.hold} hand={p.hands} />
    </g>
  );
}
