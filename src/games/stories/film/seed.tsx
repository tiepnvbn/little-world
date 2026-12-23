/** "Hạt mầm bé xíu": a garden cut open, so we see what the seed does under the ground. */
import type { ReactNode } from "react";
import { Person } from "@/games/shared/action-pic/people";
import { Tree } from "@/games/shared/action-pic/props";
import { Camera, H, Hearts, Shade, Star, W, Walker, blink, ease, hop, mix, mixLimb, steady, swing, type Shot } from "./kit";
import { Cloud, Flower, Sun } from "./sets";

/** Where the seed lies, and the top of the soil above it. */
const X = 292;
const TOP = 226;
const SEED = 264;
const S = 0.66;

const STONES: [number, number, number, string][] = [
  [40, 262, 9, "#C39A74"], [96, 296, 12, "#B98D66"], [160, 268, 7, "#C39A74"], [214, 304, 9, "#B98D66"], [372, 288, 11, "#C39A74"], [430, 262, 8, "#B98D66"], [340, 308, 7, "#C39A74"],
];

const BACK = (
  <>
    <path d="M0 176 Q120 128 250 164 T480 152 V240 H0Z" fill="#C6ECB1" />
    <Tree x={58} y={212} s={1.2} />
    <Tree x={440} y={206} s={1.35} />
    {/* A little house far away. */}
    <rect x={352} y={140} width={40} height={30} rx={3} fill="#FFF3DC" />
    <path d="M346 142 L372 120 L398 142Z" fill="#FF7A59" />
    <rect x={366} y={152} width={11} height={18} rx={2} fill="#A56B45" />
    <path d="M0 204 Q240 190 480 204 V236 H0Z" fill="#A6DF90" />
  </>
);

const SOIL = (
  <>
    <path d={`M0 ${TOP} H480 V320 H0Z`} fill="#9A6B45" />
    <path d="M0 286 Q120 276 240 288 T480 284 V320 H0Z" fill="#855937" />
    {STONES.map(([x, y, r, c]) => (
      <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill={c} />
    ))}
    <path d={`M0 ${TOP - 6} Q240 ${TOP - 12} 480 ${TOP - 6} V${TOP + 8} q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 H252 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 q-10 7 -20 0 H0Z`} fill="#6FC25E" />
  </>
);

/** A friendly earthworm who lives next door. */
const Worm = ({ t }: { t: number }) => {
  const a = swing(t, 2.4) * 3;
  return (
    <g>
      <path d={`M120 290 q8 ${-10 - a} 17 0 t17 0 t15 -4`} stroke="#F2A0A0" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={167} cy={283} r={1.7} fill="#4A2C20" />
      <circle cx={172} cy={283.5} r={1.7} fill="#4A2C20" />
      <path d="M166 288 q3 2.5 6 0" stroke="#4A2C20" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Garden = ({ t, sky = "#BFE8FF", fast = 1, sun, children }: { t: number; sky?: string; fast?: number; sun?: ReactNode; children: ReactNode }) => (
  <>
    <rect width={W} height={H} fill={sky} />
    {sun ?? <Sun x={112} y={48} t={t} />}
    <Cloud x={((240 + t * 5 * fast) % 600) - 60} y={54} s={0.85} />
    <Cloud x={((390 + t * 4 * fast) % 600) - 60} y={36} s={0.65} />
    {BACK}
    <Flower x={22} y={222} c="#FF8FAE" s={0.9} t={t} />
    <Flower x={404} y={222} c="#FFFFFF" s={0.9} t={t} />
    <Flower x={462} y={222} c="#B79BF2" s={0.9} t={t} />
    {SOIL}
    <Worm t={t} />
    {children}
  </>
);

/** The seed: asleep, awake, or split open for the sprout. */
const Seed = ({ x = X, y = SEED, t, awake = 0, s = 1 }: { x?: number; y?: number; t: number; awake?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${awake > 0 ? swing(t, 0.5) * 5 * awake : 0}) scale(${s})`}>
    <path d="M0 -15 C13 -8 13 11 0 13 C-13 11 -13 -8 0 -15Z" fill="#E5B269" />
    <path d="M0 -15 C5 -8 6 8 0 13" stroke="#C48D43" strokeWidth={2} fill="none" strokeLinecap="round" />
    <path d={awake > 0.5 ? "M-6 -1 v.1 M4 -1 v.1" : "M-8 -1 q2 2.5 4 0 M2 -1 q2 2.5 4 0"} stroke="#4A2C20" strokeWidth={awake > 0.5 ? 3.4 : 1.7} fill="none" strokeLinecap="round" />
    <path d="M-3.5 4 q2.5 2.5 5 0" stroke="#4A2C20" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </g>
);

/** The dark damp hole round the seed. */
const Hole = ({ open = 0, wet = 0 }: { open?: number; wet?: number }) => (
  <>
    <ellipse cx={X} cy={SEED} rx={26} ry={24} fill="#7A4F30" />
    {open > 0 && <path d={`M${X - 15 * open} ${TOP - 9} H${X + 15 * open} L${X + 18 * open} ${SEED} H${X - 18 * open}Z`} fill="#7A4F30" />}
    {wet > 0 && <ellipse cx={X} cy={SEED - 6} rx={46} ry={34} fill="#5B3A24" opacity={wet * 0.4} />}
  </>
);

/** A leaf to the right of (x, y); a negative `s` makes it grow to the left. */
const Leaf = ({ x, y, s, r, c = "#62BE55" }: { x: number; y: number; s: number; r: number; c?: string }) =>
  Math.abs(s) <= 0.02 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})`}>
      <path d="M0 0 C8 -15 30 -16 38 -3 C28 9 10 9 0 0Z" fill={c} />
      <path d="M3 0 Q18 -4 32 -3" stroke="#4AA244" strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  );

/** Roots and stem; `grow` 0 is just out of the seed, 1 is full height. */
const Plant = ({ t, grow, roots, leaves, bloom = 0, bud = 0 }: { t: number; grow: number; roots: number; leaves: number; bloom?: number; bud?: number }) => {
  const tall = mix(-24, 118, grow);
  const sway = swing(t, 3.4) * 4 * Math.max(0, grow);
  const tip = TOP - 6 - tall;
  const at = (k: number): [number, number] => [X + sway * k * k + Math.sin(k * 3) * 3, mix(TOP - 6, tip, k)];
  const [tx, ty] = at(1);
  return (
    <>
      <g stroke="#F2DDB8" fill="none" strokeLinecap="round" pathLength={1}>
        {["M292 274 Q290 292 293 312", "M291 278 Q276 284 268 304", "M293 278 Q308 286 318 302", "M290 290 Q280 300 279 314", "M294 292 Q302 300 304 314"].map((d, i) => (
          <path key={d} d={d} strokeWidth={i ? 3 : 4.5} pathLength={100} strokeDasharray={`${100 * ease(roots, i * 0.12, 0.5 + i * 0.12)} 200`} opacity={roots > i * 0.12 ? 1 : 0} />
        ))}
      </g>
      <path d={`M${X} ${SEED - 8} V${TOP - 6} Q${X + 3} ${mix(TOP - 6, ty, 0.5)} ${tx} ${ty}`} stroke="#5CB34E" strokeWidth={mix(5, 8, Math.max(0, grow))} fill="none" strokeLinecap="round" />
      {[0.16, 0.36, 0.56, 0.76].map((k, i) => {
        const s = ease(leaves, i * 0.2, 0.4 + i * 0.2) * (1.05 - i * 0.14);
        const [x, y] = at(k);
        return (
          <g key={k}>
            <Leaf x={x} y={y} s={s} r={-24 + swing(t, 2.6, i) * 4} />
            <Leaf x={x} y={y - 5} s={-s} r={24 - swing(t, 2.6, i + 0.4) * 4} c="#74CC64" />
          </g>
        );
      })}
      {bud > 0 && bloom < 0.35 && (
        <g transform={`translate(${tx} ${ty}) scale(${bud * (1 + bloom)})`}>
          <path d="M0 6 C-17 0 -14 -20 0 -29 C14 -20 17 0 0 6Z" fill="#FFC93C" />
          <path d="M0 8 C-18 4 -15 -10 -8 -17 C-4 -9 4 -9 8 -17 C15 -10 18 4 0 8Z" fill="#5CB34E" />
        </g>
      )}
      {bloom > 0 && (
        <g transform={`translate(${tx} ${ty - 10}) rotate(${(1 - bloom) * -60 + swing(t, 4) * 3}) scale(${bloom})`}>
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d="M0 -16 C10 -28 8 -42 0 -48 C-8 -42 -10 -28 0 -16Z" transform={`rotate(${(i * 360) / 14})`} fill={i % 2 ? "#FFB52E" : "#FFD23F"} />
          ))}
          <circle r={22} fill="#A5673A" />
          <circle r={17} fill="#BC7A48" />
          <path d="M-9 -3 q3 -5 6 0 M3 -3 q3 -5 6 0 M-6 5 q6 7 12 0" stroke="#4A2C20" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <circle cx={-11} cy={4} r={3} fill="#FF9F7A" />
          <circle cx={11} cy={4} r={3} fill="#FF9F7A" />
        </g>
      )}
    </>
  );
};

const G = TOP - 2;

/** She walks up with the seed, makes a hole and lets it drop in. */
function planting(t: number): ReactNode {
  const bend = ease(t, 2, 2.6);
  const drop = steady(t, 3, 3.5);
  const cover = ease(t, 4, 4.8);
  const hand: [number, number, number] = [mix(256, 284, bend), mix(168, 200, bend), 6];
  return (
    <Camera x={mix(220, 272, ease(t, 1.6, 3.6))} y={mix(150, 206, ease(t, 1.6, 3.6))} z={mix(1.02, 1.6, ease(t, 1.6, 3.6))}>
      <Garden t={t}>
        {t > 1.7 && <Hole open={ease(t, 1.7, 2.3) * (1 - cover)} />}
        {t < 1.8 ? (
          <Walker who="girl" t={t} t1={1.8} from={70} to={234} y={G} s={S} face="joy" front={[32, -84, 6]} back={[-22, -50, -5]} hold={<Seed x={2} y={-14} t={t} s={0.95} />} />
        ) : (
          <Person who="girl" x={234} y={G} s={S} face={t > 4.6 ? "joy" : "smile"} lean={bend * 26 * (1 - ease(t, 4.8, 5.3))} gaze={[0.6, 0.9]} shut={blink(t)} bothInFront reach={hand} reachBack={[mix(222, 270, bend), mix(194, 206, bend), -5]} hold={t < 3 && <Seed x={3} y={-11} t={t} s={0.95} />} />
        )}
        {t >= 3 && <Seed y={mix(192, SEED, drop * drop)} t={t} />}
        {cover > 0 && cover < 1 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={X - 12 + i * 6} cy={mix(204, 236, (cover * 2 + i * 0.2) % 1)} r={3.4} fill="#855937" />)}
        {cover > 0.5 && <path d={`M${X - 26} ${TOP - 7} Q${X} ${TOP - 7 - 14 * cover} ${X + 26} ${TOP - 7}Z`} fill="#855937" />}
      </Garden>
    </Camera>
  );
}

const Can = () => (
  <g transform="rotate(24) scale(0.9)">
    <path d="M-16 -8 H14 V18 Q14 22 10 22 H-12 Q-16 22 -16 18Z" fill="#4DB6E8" />
    <path d="M14 8 L36 -8" stroke="#4DB6E8" strokeWidth={7} strokeLinecap="round" />
    <path d="M30 -14 L42 0" stroke="#339BCE" strokeWidth={6} strokeLinecap="round" />
    <path d="M-12 -8 Q-2 -26 10 -8" stroke="#339BCE" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** Every day a little water; the sun and the moon go by. */
function watering(t: number): ReactNode {
  // Day, night, day: one turn of the sky in the middle.
  const night = ease(t, 2, 2.5) * (1 - ease(t, 3.1, 3.6));
  const pour = t < 1.9 ? ease(t, 0.5, 0.9) : t > 3.6 ? ease(t, 3.6, 3.9) : 0;
  const arc = t < 2.4 ? mix(110, 420, ease(t, 0.4, 2.4)) : mix(60, 130, ease(t, 3.1, 3.8));
  const wet = Math.min(1, ease(t, 1, 1.9) * 0.6 + ease(t, 3.8, 5) * 0.5);
  return (
    <Camera x={mix(250, 262, ease(t, 0, 5))} y={mix(170, 190, ease(t, 0, 5))} z={mix(1.12, 1.36, ease(t, 0, 5))}>
      <Garden t={t} sun={<Sun x={arc} y={t < 2.4 ? 62 - Math.sin(((arc - 110) / 310) * Math.PI) * 22 + ease(t, 1.8, 2.4) * 90 : mix(130, 56, ease(t, 3.1, 3.8))} t={t} />}>
        <Hole wet={wet} />
        <path d={`M${X - 26} ${TOP - 7} Q${X} ${TOP - 20} ${X + 26} ${TOP - 7}Z`} fill="#855937" />
        {/* She goes home for the night. */}
        <g opacity={1 - night}>
          <Person who="girl" x={214} y={G} s={S} face="smile" shut={blink(t)} gaze={[0.6, 0.7]} lean={pour * 8} reach={[256, 172 - pour * 6, 6]} back={[-24, -46, -5]} hold={<g transform={`rotate(${(1 - pour) * -26})`}><Can /></g>} />
        </g>
        {pour > 0.4 &&
          Array.from({ length: 9 }, (_, i) => {
            const k = (t * 1.6 + i / 9) % 1;
            return <path key={i} d={`M${288 + (i % 3) * 6} ${172 + k * 40} q-3 6 0 8 q3 -2 0 -8z`} fill="#4DB8F0" stroke="#4DB8F0" strokeWidth={2} strokeLinejoin="round" />;
          })}
        {wet > 0.1 &&
          [0, 1, 2, 3].map((i) => {
            const k = (t * 0.7 + i / 4) % 1;
            return <circle key={i} cx={X + (i - 1.5) * 12 * (1 - k * 0.5)} cy={mix(TOP + 4, SEED - 16, k)} r={3} fill="#8AD4F7" opacity={pour * (1 - k * 0.6)} />;
          })}
        <Seed t={t} awake={ease(t, 4.2, 4.8)} />
        {night > 0 && (
          <>
            <Shade a={night * 0.55} />
            <g opacity={night}>
              <circle cx={350} cy={58} r={19} fill="#FFE99A" />
              <circle cx={358} cy={52} r={16} fill="#5A6CB4" />
              {[[130, 44], [196, 74], [260, 38], [410, 90]].map(([x, y]) => (
                <Star key={x} x={x} y={y} r={5} />
              ))}
            </g>
          </>
        )}
      </Garden>
    </Camera>
  );
}

const SunRays = ({ a, t }: { a: number; t: number }) =>
  a <= 0 ? null : (
    <g opacity={a * (0.3 + swing(t, 2) * 0.06)} fill="#FFE27A">
      <path d="M210 76 L252 226 H306 L236 64Z" />
      <path d="M244 60 L318 226 H372 L262 46Z" />
    </g>
  );

/** The sun warms the ground, the seed wakes and a sprout pops up. */
function sprouting(t: number): ReactNode {
  const root = ease(t, 1.2, 3);
  const up = ease(t, 1.9, 3.3);
  const pop = ease(t, 3.1, 3.9);
  return (
    <Camera x={mix(256, 280, ease(t, 0.8, 3))} y={mix(150, 212, ease(t, 0.8, 3))} z={mix(1.05, 1.75, ease(t, 0.8, 3))}>
      <Garden t={t} sun={<Sun x={206} y={56} r={34} t={t} />}>
        <SunRays a={1} t={t} />
        <Hole wet={0.7} />
        <path d={`M${X - 26} ${TOP - 7} Q${X} ${TOP - 20} ${X + 26} ${TOP - 7}Z`} fill="#855937" />
        {root > 0 && <Plant t={t} grow={mix(-0.12, 0.2, up)} roots={root} leaves={0} />}
        <Seed t={t} awake={1} />
        {pop > 0 && (
          <g transform={`translate(${X + 2} ${TOP - 6 - mix(-24, 118, mix(-0.12, 0.2, up))})`}>
            <Leaf x={0} y={2} s={0.75 * pop} r={-26 + swing(t, 1.6) * 6} c="#74CC64" />
            <Leaf x={0} y={2} s={-0.75 * pop} r={26 - swing(t, 1.6) * 6} c="#74CC64" />
          </g>
        )}
        {t > 2.9 && t < 3.7 && [0, 1, 2, 3].map((i) => <circle key={i} cx={X + (i - 1.5) * 16 * ease(t, 2.9, 3.5)} cy={TOP - 10 - hop(t, 2.9, 3.7) * (14 + (i % 2) * 8)} r={3} fill="#855937" />)}
        {t > 3.6 && [0, 1, 2].map((i) => <Star key={i} x={X + (i - 1) * 34} y={184 - (i % 2) * 14} r={5 + swing(t, 0.9, i * 0.3) * 2} fill="#FFF3B0" />)}
      </Garden>
    </Camera>
  );
}

/** Clouds race, days pass, and leaf after leaf unfolds. */
function growing(t: number): ReactNode {
  const grow = ease(t, 0.2, 4.2);
  const h = mix(20, 118, grow);
  return (
    <Camera x={mix(282, 256, ease(t, 0.4, 4))} y={mix(196, 156, ease(t, 0.4, 4))} z={mix(1.6, 1.12, ease(t, 0.4, 4))}>
      <Garden t={t} fast={9}>
        <Hole wet={0.6} />
        <Plant t={t} grow={mix(0.17, 0.96, grow)} roots={1} leaves={mix(0.15, 1, grow)} />
        <Seed t={t} awake={1} s={0.8} />
        {/* She comes to measure herself against it. */}
        <Walker who="girl" t={t} t0={0.4} t1={2} from={70} to={196} y={G} s={S} face={t > 2 ? "joy" : "smile"} {...(t > 2 ? { reach: mixLimb([226, 190, 5], [246, TOP - 8 - h, 8], ease(t, 2.2, 3.4)), tilt: -6, gaze: [0.5, -0.6] as const } : {})} />
      </Garden>
    </Camera>
  );
}

const Butterfly = ({ x, y, t, c }: { x: number; y: number; t: number; c: string }) => {
  const flap = 0.35 + 0.65 * Math.abs(swing(t, 0.5));
  return (
    <g transform={`translate(${x + swing(t, 3) * 14} ${y + swing(t, 1.9) * 8}) rotate(14)`}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d * flap} 1)`}>
          <ellipse cx={8} cy={-5} rx={8} ry={7} fill={c} />
          <ellipse cx={6} cy={5} rx={5.5} ry={5} fill={c} opacity={0.8} />
        </g>
      ))}
      <path d="M0 -8 V8" stroke="#4A2C20" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

/** One morning the bud opens: a flower as big as a plate. */
function blooming(t: number): ReactNode {
  const open = ease(t, 1.4, 2.8);
  const wow = t > 1.8;
  return (
    <Camera x={mix(262, 250, ease(t, 0.6, 3.4))} y={mix(140, 152, ease(t, 0.6, 3.4))} z={mix(1.5, 1.12, ease(t, 0.6, 3.4))}>
      <Garden t={t} sky="#CDEBFF" sun={<Sun x={130} y={mix(120, 54, ease(t, 0, 2.2))} t={t} />}>
        <Hole wet={0.4} />
        <Plant t={t} grow={0.98} roots={1} leaves={1} bud={1} bloom={open} />
        <Seed t={t} awake={1} s={0.8} />
        <Person
          who="girl"
          x={194}
          y={G - (wow ? hop((t - 1.8) % 1.2, 0, 0.5) * 12 : 0)}
          s={S}
          face={wow ? "joy" : "o"}
          tilt={-7}
          gaze={wow ? undefined : [0.6, -0.8]}
          front={mixLimb([22, -52, 5], [38, -122, 8], ease(t, 1.7, 2.1))}
          back={mixLimb([-24, -50, -5], [-38, -122, -8], ease(t, 1.7, 2.1))}
        />
        {t > 2.4 && (
          <g opacity={ease(t, 2.4, 2.9)}>
            <Butterfly x={mix(420, 368, ease(t, 2.4, 3.8))} y={104} t={t} c="#FF8FAE" />
            <Butterfly x={mix(170, 222, ease(t, 2.4, 3.8))} y={62} t={t + 0.9} c="#8F7BF0" />
          </g>
        )}
        <Hearts t={t - 2.6} x={186} y={92} n={2} />
      </Garden>
    </Camera>
  );
}

export const SEED_SHOTS: Shot[] = [
  { min: 6.2, draw: planting },
  { min: 5.4, draw: watering },
  { min: 5, draw: sprouting },
  { min: 5, draw: growing },
  { min: 5.4, draw: blooming },
];
