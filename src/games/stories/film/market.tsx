/** "Đi siêu thị cùng bà": a list, three oranges, some milk, and no sweets today. */
import type { ReactNode } from "react";
import { Person } from "@/games/shared/action-pic/people";
import { Candy, Rays, Tree } from "@/games/shared/action-pic/props";
import { Camera, H, Hearts, Shade, W, Walker, blink, ease, hop, mix, mixLimb, swing, talking, walk, type Shot } from "./kit";
import { Balloon, Cloud, Sun, Under } from "./sets";

const KID = 0.66;
const TALL = 0.74;
const FLOOR = 296;

const Orange = ({ x, y, r = 10 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <circle r={10} fill="#FF9F2E" />
    <path d="M-5 -4 q3 -4 7 -3" stroke="#FFD08A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <path d="M0 -9 q6 -7 11 -3 q-4 6 -11 3z" fill="#5CB85C" />
  </g>
);

const Milk = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 0 V-24 L-6 -34 H6 L10 -24 V0Z" fill="#FFFFFF" stroke="#C9DBEA" strokeWidth={1.5} strokeLinejoin="round" />
    <rect x={-6} y={-39} width={12} height={6} rx={2} fill="#4DB6E8" />
    <rect x={-10} y={-20} width={20} height={14} fill="#4DB6E8" />
    <path d="M0 -18 q-5 6 0 8 q5 -2 0 -8z" fill="#FFFFFF" />
  </g>
);

/** Grandma's list, in pictures. */
const List = ({ x, y, s = 1, r = 0, done = 0 }: { x: number; y: number; s?: number; r?: number; done?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-30} y={-38} width={60} height={76} rx={5} fill="#FFFBEA" stroke="#E9D9A8" strokeWidth={2} />
    <path d="M-22 0 H22" stroke="#E9D9A8" strokeWidth={2} />
    {[-17, 0, 17].map((d) => (
      <Orange key={d} x={d} y={-18} r={7.5} />
    ))}
    <Milk x={0} y={33} s={0.72} />
    {done > 0 && <path d="M12 22 l6 7 l11 -15" stroke="#3DB67E" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={done} />}
    {done > 0 && <path d="M14 -28 l6 7 l11 -15" stroke="#3DB67E" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={done} />}
  </g>
);

/** The trolley, handle on the left; `n` oranges and maybe the milk inside. */
const Trolley = ({ x, n = 0, milk = false, roll = 0 }: { x: number; n?: number; milk?: boolean; roll?: number }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <Under x={36} y={0} r={42} />
    {milk && <Milk x={56} y={-36} s={0.95} />}
    {Array.from({ length: n }, (_, i) => (
      <Orange key={i} x={14 + i * 16} y={-46 - (i % 2) * 3} />
    ))}
    <path d="M-14 -86 H-2 L10 -26 H68" stroke="#7C8FA6" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0 -68 H78 L70 -34 H8Z" fill="#FFFFFF" opacity={0.1} />
    <path d="M0 -68 H78 L70 -34 H8Z M20 -68 L24 -34 M40 -68 L41 -34 M59 -68 L56 -34 M4 -51 H74" stroke="#7C8FA6" strokeWidth={3} fill="none" strokeLinejoin="round" />
    <path d="M-20 -86 H-6" stroke="#FF6B57" strokeWidth={7} strokeLinecap="round" />
    {[18, 62].map((cx) => (
      <g key={cx} transform={`translate(${cx} -9) rotate(${roll})`}>
        <circle r={9} fill="#3F4A5E" />
        <path d="M-5 0 H5 M0 -5 V5" stroke="#C3CEDA" strokeWidth={2.4} />
      </g>
    ))}
  </g>
);

const STOREFRONT = (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    <path d="M0 206 Q120 170 260 196 T480 186 V320 H0Z" fill="#BFE9A9" />
    <Tree x={44} y={240} s={1.3} />
    <rect x={120} y={70} width={350} height={186} rx={8} fill="#FFF3DC" />
    <rect x={120} y={70} width={350} height={42} rx={8} fill="#3DB67E" />
    {/* The sign is a trolley full of food, no reading needed. */}
    <g transform="translate(276 101) scale(0.42)">
      <path d="M-26 -52 H-8 L8 -8 H60 L72 -44 H-4" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={16} cy={8} r={9} fill="#FFFFFF" />
      <circle cx={52} cy={8} r={9} fill="#FFFFFF" />
    </g>
    <Orange x={236} y={92} r={9} />
    <Orange x={338} y={92} r={9} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M${123 + i * 29} 112 h29 v18 a14.5 12 0 0 1 -29 0z`} fill={i % 2 ? "#FFFFFF" : "#FF6B57"} />
    ))}
    <rect x={138} y={152} width={110} height={76} rx={6} fill="#C9F0F7" />
    <rect x={352} y={152} width={104} height={76} rx={6} fill="#C9F0F7" />
    <path d="M146 228 v-24 h28 v24z M178 228 v-34 h26 v34z M208 228 v-20 h32 v20z" fill="#FFB35C" />
    <path d="M362 228 v-30 h26 v30z M392 228 v-18 h28 v18z M424 228 v-34 h24 v34z" fill="#8FD3A8" />
    <rect y={256} width={W} height={64} fill="#D9DEE8" />
    <path d="M0 262 H480" stroke="#C3CAD8" strokeWidth={5} />
  </>
);

/** Shelves of the shop: boxes, tins and bottles in rows. */
const GOODS = ["#FF8FAE", "#FFD23F", "#4DB6E8", "#5CC98B", "#B79BF2", "#FF9F6B"];
const Shelves = ({ x, w }: { x: number; w: number }) => (
  <g>
    <rect x={x} y={58} width={w} height={194} rx={6} fill="#E8EDF5" />
    {[0, 1, 2].map((row) => (
      <g key={row}>
        {Array.from({ length: Math.floor((w - 12) / 19) }, (_, i) => {
          const c = GOODS[(i * 2 + row * 3) % GOODS.length];
          const h = 26 + ((i + row) % 3) * 6;
          const y = 116 + row * 60;
          return (i + row) % 4 === 3 ? (
            <g key={i}>
              <circle cx={x + 15 + i * 19} cy={y - 12} r={8} fill={c} />
              <rect x={x + 11 + i * 19} y={y - 30} width={8} height={12} rx={2} fill="#FFFFFF" />
              <rect x={x + 7 + i * 19} y={y - 12} width={16} height={12} fill={c} />
            </g>
          ) : (
            <g key={i}>
              <rect x={x + 7 + i * 19} y={y - h} width={16} height={h} rx={3} fill={c} />
              <rect x={x + 7 + i * 19} y={y - h * 0.62} width={16} height={h * 0.3} fill="#FFFFFF" opacity={0.75} />
            </g>
          );
        })}
        <rect x={x - 3} y={116 + row * 60} width={w + 6} height={8} rx={3} fill="#B9C4D6" />
      </g>
    ))}
  </g>
);

const SHOP_BACK = (
  <>
    <rect width={W} height={256} fill="#FFF3DC" />
    <rect width={W} height={30} fill="#3DB67E" />
    <path d="M60 42 H180 M300 42 H420" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
    <rect y={252} width={W} height={68} fill="#DDE6EE" />
    <path d="M0 252 H480 M0 284 H480 M60 252 L30 320 M180 252 L165 320 M300 252 L315 320 M420 252 L450 320" stroke="#CAD5E0" strokeWidth={2} />
  </>
);

const AISLE = (
  <>
    {SHOP_BACK}
    <Shelves x={10} w={212} />
    <Shelves x={258} w={212} />
  </>
);

type Extra = Partial<Parameters<typeof Person>[0]>;

/** Gran pushing the trolley and Little Pig beside it, from `from` to `to`. */
function Pair({ t, t1, from, to, n = 0, milk = false, gran, pig }: { t: number; t1: number; from: number; to: number; n?: number; milk?: boolean; gran?: Extra; pig?: Extra }) {
  const k = Math.min(1, t / t1);
  const x = mix(from, to, k);
  const going = k < 1;
  const g = walk(t * 1.15, true);
  const p = walk(t * 1.7);
  return (
    <>
      <Under x={x} y={FLOOR} />
      <Person who="pigGran" x={x} y={FLOOR + (going ? g.bob : 0)} s={TALL} face="smile" shut={blink(t, 1)} reach={[x + 40, 212, 6]} reachBack={[x + 34, 214, 6]} {...(going ? { legs: g.legs } : {})} {...gran} />
      <Trolley x={x + 52} n={n} milk={milk} roll={going ? x * 6 : 0} />
      <Under x={x + 156} y={FLOOR + 4} />
      <Person who="piglet" x={x + 156} y={FLOOR + 4 + (going ? p.bob : 0)} s={KID} face="joy" {...(going ? { legs: p.legs, front: p.front, back: p.back } : {})} {...pig} />
    </>
  );
}

/** Off to the shop together, then in among the shelves. */
function toShop(t: number): ReactNode {
  if (t < 2.6) {
    return (
      <Camera x={mix(180, 260, ease(t, 0, 2.6))} y={mix(160, 180, ease(t, 0, 2.6))} z={mix(1, 1.18, ease(t, 0, 2.6))}>
        {STOREFRONT}
        <Sun x={84} y={42} t={t} />
        <Cloud x={34 + t * 4} y={92} s={0.7} />
        <rect x={262} y={146} width={78} height={110} rx={5} fill="#3DB67E" />
        <rect x={268} y={152} width={66} height={104} fill="#FFF9E8" />
        <rect x={mix(268, 246, ease(t, 1.2, 2.2))} y={152} width={33} height={104} fill="#C9F0F7" opacity={mix(0.95, 0.2, ease(t, 1.2, 2.2))} />
        <rect x={mix(301, 323, ease(t, 1.2, 2.2))} y={152} width={33} height={104} fill="#C9F0F7" opacity={mix(0.95, 0.2, ease(t, 1.2, 2.2))} />
        <Walker who="pigGran" t={t} t1={2.8} from={70} to={250} y={FLOOR} s={TALL} pace={1.1} face="smile" />
        <Walker who="piglet" t={t} t1={2.8} from={126} to={310} y={FLOOR + 8} s={KID} pace={1.8} face="joy" />
      </Camera>
    );
  }
  const h = t - 2.6;
  return (
    <Camera x={mix(180, 250, ease(h, 0, 2.6))} y={180} z={1.2}>
      {AISLE}
      <Pair t={h} t1={2.8} from={50} to={150} pig={h > 2.8 ? { front: [36, -112, 8], tilt: -5, gaze: [0.4, -0.7], face: "o" } : undefined} />
    </Camera>
  );
}

/** Gran bends down with the list: three oranges and a carton of milk. */
function theList(t: number): ReactNode {
  const big = ease(t, 1, 1.8);
  return (
    <Camera x={248} y={mix(174, 180, ease(t, 0, 1.6))} z={mix(1.2, 1.38, ease(t, 0, 1.6))}>
      {AISLE}
      <Under x={330} y={FLOOR} />
      <Under x={178} y={FLOOR + 4} />
      <Person who="pigGran" x={334} y={FLOOR} s={TALL} flip face="smile" lean={9} tilt={4} gaze={[0.6, 0.5]} talk={talking(t, 0.4, 4.4)} reach={[284, 206, 6]} />
      <Person who="piglet" x={176} y={FLOOR + 4} s={KID} face={t > 3.4 ? "joy" : "o"} shut={blink(t)} gaze={t > 3.4 ? undefined : [0.9, -0.2]} tilt={hop((t - 3.4) % 0.7, 0, 0.5) * (t > 3.4 && t < 4.8 ? 7 : 0)} front={mixLimb([20, -48, 5], [30, -82, 9], ease(t, 0.8, 1.3))} />
      <List x={mix(278, 240, big)} y={mix(198, 122, big)} s={mix(0.45, 1.25, big)} r={mix(-8, swing(t, 4) * 2, big)} />
    </Camera>
  );
}

const FRUIT_STAND = (
  <>
    {SHOP_BACK}
    <Shelves x={332} w={150} />
    <path d="M60 60 H318 V84 Q296 98 275 84 Q254 98 232 84 Q211 98 189 84 Q168 98 146 84 Q125 98 103 84 Q82 98 60 84Z" fill="#5CC98B" />
    <path d="M70 90 V250 M308 90 V250" stroke="#A56B45" strokeWidth={8} />
    <path d="M58 250 L66 172 H312 L320 250Z" fill="#C98A58" />
    <path d="M62 214 H316" stroke="#A96D40" strokeWidth={5} />
    <path d="M189 172 V250 M127 172 V250 M250 172 V250" stroke="#A96D40" strokeWidth={5} />
    {/* Apples, bananas, oranges, grapes. */}
    {[[80, 164], [98, 164], [115, 164], [89, 151], [107, 151]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={10} fill="#F2554A" />
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${136 + i * 13} 146 q-4 22 22 24 q-14 -8 -14 -25z`} fill="#FFD23F" stroke="#E7B422" strokeWidth={1.5} />
    ))}
    {[[262, 164], [276, 164], [290, 164], [304, 164], [269, 153], [283, 153], [297, 153], [276, 142], [290, 142]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r={8} fill="#9A6BD6" />
    ))}
  </>
);

const PILE: [number, number][] = [[200, 164], [219, 164], [238, 164], [210, 148], [229, 148], [219, 133]];

/** One, two, three oranges, counted into the trolley. */
function threeOranges(t: number): ReactNode {
  const each = 1.35;
  const at = (i: number) => 0.7 + i * each;
  const n = [0, 1, 2].filter((i) => t > at(i) + 0.95).length;
  const i = Math.min(2, Math.max(0, Math.floor((t - 0.7) / each)));
  const k = t < 0.7 || t > at(2) + 1 ? 0 : (t - at(i)) / 0.95;
  const carry = Math.min(1, Math.max(0, k));
  const from = PILE[5 - i];
  const hx = k <= 0 || k >= 1 ? 250 : mix(from[0] + 4, 330, ease(carry, 0.25, 1));
  const hy = k <= 0 || k >= 1 ? 222 : mix(from[1] + 4, 236, ease(carry, 0.25, 1)) - hop(carry, 0.25, 1) * 34;
  const done = t > at(2) + 1.1;
  return (
    <Camera x={mix(236, 262, ease(t, 0, 1.2))} y={mix(170, 182, ease(t, 0, 1.2))} z={mix(1.15, 1.42, ease(t, 0, 1.2))}>
      {FRUIT_STAND}
      {PILE.slice(0, 6 - [0, 1, 2].filter((j) => t > at(j) + 0.2).length).map(([x, y]) => (
        <Orange key={`${x}${y}`} x={x} y={y} />
      ))}
      <Trolley x={308} n={n} />
      <Person
        who="piglet"
        x={272}
        y={FLOOR - 4}
        s={KID}
        flip={!done && hx < 268}
        face="joy"
        talk={done ? 0 : talking(t, 0.9, 4.6)}
        reach={done ? undefined : [hx, hy, 6]}
        {...(done ? { front: [36, -116, 8] as const, back: [-36, -116, -8] as const } : {})}
        hold={!done && k > 0.2 && k < 1 && <Orange x={0} y={-9} />}
      />
      {n > 0 && (
        <g key={n} transform={`translate(346 ${126 - hop(t, at(n - 1) + 0.95, at(n - 1) + 1.3) * 10}) scale(${1 + hop(t, at(n - 1) + 0.95, at(n - 1) + 1.3) * 0.25})`}>
          <circle r={27} fill="#FFFFFF" />
          <text y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill="#F2811D">
            {n}
          </text>
        </g>
      )}
    </Camera>
  );
}

const SWEETS = (
  <>
    {SHOP_BACK}
    <Shelves x={-40} w={150} />
    <Shelves x={378} w={150} />
    <rect x={204} y={66} width={164} height={186} rx={12} fill="#FFB3C9" />
    <path d="M196 66 H376 V84 Q361 96 346 84 Q331 96 316 84 Q301 96 286 84 Q271 96 256 84 Q241 96 226 84 Q211 96 196 84Z" fill="#FF6F91" />
    {[0, 1, 2].map((row) => (
      <g key={row}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${234 + i * 52} ${136 + row * 50})`}>
            {(i + row) % 3 === 0 ? (
              <g transform="translate(0 -4) scale(0.95)">
                <Candy />
              </g>
            ) : (i + row) % 3 === 1 ? (
              <>
                <path d="M0 0 V-16" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
                <circle cy={-24} r={12} fill={row === 1 ? "#5CC98B" : "#8F7BF0"} />
                <path d="M0 -24 a4 4 0 0 1 4 4 a7 7 0 0 1 -11 -5 a9 9 0 0 1 12 -7" stroke="#FFFFFF" strokeWidth={2.6} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M-13 -22 H13 V-4 Q13 0 9 0 H-9 Q-13 0 -13 -4Z" fill="#FFFFFF" opacity={0.85} />
                {[[-7, -5, "#FF5C7A"], [1, -6, "#FFD23F"], [8, -5, "#4DB6E8"], [-3, -13, "#5CC98B"], [5, -14, "#FF9F6B"]].map(([x, y, c]) => (
                  <circle key={`${x}`} cx={x as number} cy={y as number} r={4} fill={c as string} />
                ))}
                <rect x={-15} y={-29} width={30} height={8} rx={3} fill="#FF6F91" />
              </>
            )}
          </g>
        ))}
        <rect x={210} y={137 + row * 50} width={152} height={7} rx={3} fill="#FF6F91" />
      </g>
    ))}
  </>
);

/** Sweets! He tugs at Gran and points: that one, please. */
function wantsSweets(t: number): ReactNode {
  const want = ease(t, 0.8, 1.3);
  return (
    <Camera x={236} y={mix(172, 178, ease(t, 0.4, 1.8))} z={mix(1.12, 1.36, ease(t, 0.4, 1.8))}>
      {SWEETS}
      <Under x={226} y={FLOOR + 4} />
      <Under x={134} y={FLOOR} />
      <Person who="pigGran" x={134} y={FLOOR} s={TALL} face="soft" tilt={5 * ease(t, 1.4, 2)} gaze={[0.8, 0.5]} shut={blink(t)} reach={mixLimb([166, 236, 5], [196, 246, 6], want)} />
      <Person
        who="piglet"
        x={222}
        y={FLOOR + 4 - (t > 0.9 ? hop((t - 0.9) % 0.7, 0, 0.45) * 8 : 0)}
        s={KID}
        face={t > 0.8 ? "joy" : "o"}
        talk={talking(t, 1.8, 4)}
        front={mixLimb([20, -48, 5], [44, -114, 6], want)}
        reachBack={mixLimb([206, 262, -4], [196, 246, -5], want)}
      />
      {/* The sweet he has set his heart on. */}
      {t > 1.2 && (
        <g transform={`translate(286 176) scale(${1.25 + swing(t, 0.9) * 0.12})`}>
          <circle cy={-8} r={25} fill="#FFFFFF" opacity={0.75} />
          <Candy />
        </g>
      )}
    </Camera>
  );
}

/** A tooth: happy, or with a hole in it and sore. */
const Tooth = ({ sore }: { sore: boolean }) => (
  <g>
    <path d="M0 -17 C10 -25 24 -19 22 -3 C21 9 17 23 11 23 C6 23 7 9 0 9 C-7 9 -6 23 -11 23 C-17 23 -21 9 -22 -3 C-24 -19 -10 -25 0 -17Z" fill="#FFFFFF" stroke="#C9DBEA" strokeWidth={2} />
    {sore && <path d="M9 -15 q9 -1 8 7 q-5 5 -9 0 q-3 -4 1 -7z" fill="#7B5233" />}
    <circle cx={-7} cy={-4} r={2.4} fill="#4A2C20" />
    <circle cx={5} cy={-4} r={2.4} fill="#4A2C20" />
    <path d={sore ? "M-6 5 q5 -5 10 0" : "M-6 2 q5 5 10 0"} stroke="#4A2C20" strokeWidth={2.2} fill="none" strokeLinecap="round" />
    {sore && <path d="M-11 -1 q-4 7 0 9 q4 -2 0 -9z" fill="#4DB8F0" />}
  </g>
);

/** Gran bends down to him and explains: teeth first, then the list. */
function granExplains(t: number): ReactNode {
  const down = ease(t, 0.2, 1);
  const sore = t > 2.4;
  const list = ease(t, 4.4, 5);
  const throb = sore ? swing(t, 0.5) * 3 : 0;
  return (
    <Camera x={238} y={mix(172, 176, down)} z={mix(1.2, 1.34, down)}>
      {SWEETS}
      <Shade a={0.18} fill="#FFF3DC" />
      <Under x={144} y={FLOOR} />
      <Under x={256} y={FLOOR + 4} />
      <Person who="pigGran" x={140} y={FLOOR} s={TALL} face="smile" lean={12 * down} tilt={6 * down} gaze={[0.6, 0.6]} talk={talking(t, 0.5, 7)} shut={blink(t)} reach={mixLimb([176, 220, 6], [238, 236, 8], down)} />
      <Person who="piglet" x={260} y={FLOOR + 4} s={KID} flip face={list > 0.5 ? "soft" : sore ? "worried" : "o"} gaze={[0.6, -0.8]} shut={blink(t, 0.7)} />
      <Balloon x={228} y={98} r={34} tx={186} ty={138} k={ease(t, 1, 1.4) * (1 - list)}>
        <g transform={`translate(15 1) rotate(${throb})`}>
          <Tooth sore={sore} />
        </g>
        <g transform={`translate(${mix(-34, -25, ease(t, 1.6, 2.4))} 7) scale(0.7)`}>
          <Candy />
        </g>
      </Balloon>
      {list > 0 && (
        <g transform={`translate(240 100) scale(${list})`}>
          <List x={0} y={0} s={1.1} r={swing(t, 4) * 2} />
          <g transform="translate(56 6)">
            <circle r={20} fill="#FFFFFF" />
            <g transform="translate(0 6) scale(0.76)">
              <Candy />
            </g>
            <circle r={18.5} fill="none" stroke="#F2554A" strokeWidth={4} />
            <path d="M-13 -13 L13 13" stroke="#F2554A" strokeWidth={4} />
          </g>
        </g>
      )}
    </Camera>
  );
}

/** He thinks it over, nods, and remembers the oranges are sweet as well. */
function heAgrees(t: number): ReactNode {
  const yes = t > 1.8;
  const nod = yes && t < 3.2 ? Math.abs(swing(t, 0.9)) * 12 : 0;
  const glad = ease(t, 2.8, 3.3);
  return (
    <Camera x={226} y={mix(178, 190, ease(t, 0, 1.6))} z={mix(1.34, 1.5, ease(t, 0, 1.6))}>
      {SWEETS}
      <Shade a={0.18} fill="#FFF3DC" />
      <Person who="pigGran" x={148} y={FLOOR} s={TALL} face={glad > 0.5 ? "joy" : "soft"} tilt={7} gaze={[0.8, 0.5]} shut={blink(t)} front={[24, -88, 7]} />
      <Person
        who="piglet"
        x={236}
        y={FLOOR + 4 - (glad > 0.5 ? hop((t - 3.2) % 1.2, 0, 0.4) * 7 : 0)}
        s={KID}
        flip
        face={glad > 0.5 ? "joy" : yes ? "smile" : "soft"}
        tilt={nod}
        gaze={yes ? [0.5, -0.4] : [-0.6, -0.9]}
        talk={talking(t, 2, 5)}
        front={mixLimb([8, -98, 14], [32, -70, 7], ease(t, 1.7, 2.1))}
      />
      <Balloon x={270} y={116} r={30} tx={250} ty={166} thought k={ease(t, 0.4, 0.8)}>
        {yes ? (
          <g transform={`scale(${1 + glad * 0.2})`}>
            <Orange x={0} y={2} r={16} />
          </g>
        ) : (
          <g transform="translate(0 8) scale(1.3)">
            <Candy />
          </g>
        )}
      </Balloon>
    </Camera>
  );
}

const DAIRY = (
  <>
    {SHOP_BACK}
    <Shelves x={-30} w={150} />
    <rect x={250} y={56} width={176} height={196} rx={12} fill="#4DB6E8" />
    <rect x={260} y={82} width={156} height={160} rx={6} fill="#E4F6FF" />
    <path d="M286 69 h104" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
    {[0, 1, 2].map((row) => (
      <g key={row}>
        {[0, 1, 2, 3, 4].map((i) => (row === 1 && i === 0 ? null : <Milk key={i} x={278 + i * 30} y={132 + row * 50} />))}
        <rect x={260} y={132 + row * 50} width={156} height={6} fill="#A9D8F0" />
      </g>
    ))}
  </>
);

/** Praise from Gran, the milk goes in the trolley, and the list is done. */
function wellDone(t: number): ReactNode {
  const pat = 1 - ease(t, 2.6, 3);
  const take = ease(t, 3, 3.8);
  const drop = ease(t, 3.9, 4.7);
  const x = mix(mix(236, 270, take), 208, drop);
  const y = mix(mix(230, 180, take), 214, drop) - hop(drop, 0, 1) * 26;
  const inside = drop >= 1;
  return (
    <Camera x={mix(214, 236, ease(t, 2.4, 3.4))} y={mix(184, 176, ease(t, 2.4, 3.4))} z={mix(1.44, 1.24, ease(t, 2.4, 3.4))}>
      {DAIRY}
      <Under x={96} y={FLOOR} />
      <Person who="pigGran" x={98} y={FLOOR} s={TALL} face="joy" talk={talking(t, 0.4, 5.4)} tilt={5} lean={pat * 8} reach={pat > 0.02 ? mixLimb([136, 212, 6], [218, 188 + swing(t, 0.7) * 5, 12], pat) : [136, 212, 6]} />
      <Trolley x={150} n={3} milk={inside} />
      {/* She strokes his head first; then he fetches the milk. */}
      <Person who="piglet" x={248} y={FLOOR + 4} s={KID} flip={take <= 0 || drop > 0.05} face={t < 2.6 || inside ? "joy" : "smile"} reach={take > 0 && !inside ? [x, y, 6] : undefined} {...(inside ? { front: [36, -112, 8] as const, back: [-36, -112, -8] as const } : {})} hold={take > 0.9 && !inside && <Milk x={0} y={6} s={0.95} />} />
      <List x={336} y={106} s={1.02 * ease(t, 3, 3.5)} r={swing(t, 4) * 2} done={ease(t, 4.8, 5.2)} />
      <Hearts t={t < 3 ? t - 0.8 : -1} x={196} y={140} n={2} />
    </Camera>
  );
}

const Note = () => (
  <g transform="rotate(-10)">
    <rect x={-16} y={-20} width={32} height={18} rx={3} fill="#8FD3A8" />
    <circle cy={-11} r={5} fill="#D9F7E6" />
  </g>
);

const Bag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Milk x={10} y={-26} s={0.85} />
    <Orange x={-9} y={-42} r={9} />
    <Orange x={-1} y={-37} r={9} />
    <path d="M-21 -38 H21 L18 0 H-18Z" fill="#E3B27E" />
    <path d="M-21 -38 l7 5 l7 -5 l7 5 l7 -5 l7 5 l7 -5 v6 h-42z" fill="#D09C66" />
    <path d="M0 -12 C-9 -19 -5 -26 0 -21 C5 -26 9 -19 0 -12Z" fill="#FF6F91" />
  </g>
);

/** At the till: Gran pays, and Little Pig says thank you. */
function paying(t: number): ReactNode {
  const pay = ease(t, 0.5, 1.2);
  const taken = t > 1.6;
  const thanks = ease(t, 2.2, 2.7);
  return (
    <Camera x={mix(240, 250, ease(t, 0, 2))} y={mix(172, 180, ease(t, 0, 2.6))} z={mix(1.12, 1.32, ease(t, 0, 2.6))}>
      {SHOP_BACK}
      <Shelves x={14} w={150} />
      <Shelves x={180} w={130} />
      <rect x={336} y={60} width={120} height={80} rx={10} fill="#FFFFFF" />
      <Orange x={372} y={102} r={16} />
      <Milk x={418} y={126} s={1.3} />
      <Person
        who="dogCashier"
        x={336}
        y={286}
        s={TALL}
        flip
        face={thanks > 0.3 ? "joy" : "smile"}
        shut={blink(t, 0.5)}
        tilt={thanks * 8 * hop((t - 2.6) % 1.4, 0, 1)}
        reach={taken ? undefined : mixLimb([312, 206, 5], [262, 196, 6], pay)}
        {...(taken ? { front: mixLimb([26, -110, 6], [34, -164 + swing(t, 0.7) * 8, 8], thanks) } : {})}
        back={[20, -108, 4]}
      />
      {/* The counter with the till on it. */}
      <path d="M236 224 H452 V300 H244 Z" fill="#4FB98A" />
      <rect x={226} y={212} width={236} height={14} rx={6} fill="#FFFFFF" />
      <path d="M252 246 H440 V256 H252Z" fill="#FFFFFF" opacity={0.4} />
      <rect x={374} y={180} width={62} height={32} rx={6} fill="#5B6478" />
      <path d="M380 180 L386 154 H424 L430 180Z" fill="#7C8FA6" />
      <rect x={390} y={159} width={30} height={14} rx={3} fill="#C9F0F7" />
      <Bag x={290} y={214} />
      <Under x={130} y={FLOOR} />
      <Under x={202} y={FLOOR + 8} />
      <Person who="pigGran" x={134} y={FLOOR} s={TALL} face="smile" shut={blink(t)} lean={taken ? 0 : pay * 6} {...(taken ? {} : { reach: mixLimb([170, 214, 5], [252, 200, 6], pay) })} hold={!taken && <Note />} />
      <Person
        who="piglet"
        x={204}
        y={FLOOR + 8}
        s={KID}
        face={thanks > 0.2 ? "joy" : "smile"}
        talk={talking(t, 2.4, 4)}
        lean={hop(t, 2.3, 3.5) * 16}
        front={mixLimb([20, -48, 5], [24, -72, 10], thanks)}
        back={mixLimb([-22, -48, -5], [16, -68, -10], thanks)}
        bothInFront
      />
      <Hearts t={t - 2.6} x={264} y={132} />
      {taken && t < 2.2 && <Rays x={404} y={150} color="#FFD23F" />}
      <Balloon x={222} y={122} r={24} tx={214} ty={170} k={ease(t, 2.4, 2.8)}>
        <path d="M0 11 C-20 -3 -11 -17 0 -6 C11 -17 20 -3 0 11Z" fill="#FF5C7A" />
      </Balloon>
    </Camera>
  );
}

export const MARKET_SHOTS: Shot[] = [
  { min: 6, draw: toShop },
  { min: 5, draw: theList },
  { min: 5.8, draw: threeOranges },
  { min: 4.6, draw: wantsSweets },
  { min: 7, draw: granExplains },
  { min: 5, draw: heAgrees },
  { min: 6, draw: wellDone },
  { min: 5.2, draw: paying },
];
