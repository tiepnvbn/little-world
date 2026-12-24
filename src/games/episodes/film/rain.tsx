/** "Trời mưa rồi!": caught in the rain, an umbrella and boots, puddles, and the sun again. */
import type { ReactNode } from "react";
import { CAST, Head, Person, type Footwear, type Leg, type PersonProps } from "@/games/shared/action-pic/people";
import { Ball } from "@/games/shared/action-pic/props";
import { Bubble, TILES } from "@/games/stories/film/hands";
import { H, TUCKED, W, blink, ease, hop, mix, mixLimb, swing, talking, walk } from "@/games/stories/film/kit";
import { Balloon, Cloud, Dining, FIELD, Flower, Sun, Table, Under, Yard } from "@/games/stories/film/sets";
import { inOut, pop, type Play, type Pt, type Scene } from "./play";
import { FLOOR, KID, On, Puddle, Rain, Sparkles, Splash, TALL, Umbrella, WetYard, upTo } from "./things";

const BOOTED: Footwear = { kind: "boots", on: [1, 1] };
/** The hand that holds the umbrella, and where its cloth keeps the rain off. */
const GRIP: [number, number, number] = [52, -76, 7];
const dryAt = (x: number, y = FLOOR) => ({ x: x + 14, y: y - 164, w: 58 });

/** Little Bear dressed for the rain: the umbrella and the boots he was given stay on. */
const RainBear = ({ x, y = FLOOR, ...rest }: { x: number; y?: number } & Partial<PersonProps>) => (
  <Person who="bear" x={x} y={y} s={KID} face="smile" shoes={BOOTED} front={GRIP} hold={<Umbrella />} {...rest} />
);

/** One foot kicks the ball up, again and again; then the sky turns grey. */
function playing(p: Play): ReactNode {
  const { t } = p;
  const beat = 1.3;
  const k = (t % beat) / beat;
  const kick = Math.max(0, 1 - Math.min(k, 1 - k) * 6);
  const grey = ease(t, 3.2, 5);
  const legs: [Leg, Leg] = [[[-10, -46], [-11, -27], [-12, -8]], [[10, -46], [mix(11, 28, kick), mix(-27, -34, kick)], [mix(12, 34, kick), mix(-8, -22, kick)]]];
  const body = (
    <>
      <Under x={200} />
      <Under x={232} r={mix(18, 10, Math.sin(k * Math.PI))} />
      <Person who="bear" x={200} y={FLOOR} s={KID} legs={legs} face={grey > 0.6 ? "o" : "joy"} gaze={grey > 0.6 ? [0.3, -1] : [0.7, mix(0.6, -0.8, Math.sin(k * Math.PI))]} tilt={grey > 0.6 ? -8 : 0} front={[30, -66 - kick * 12, 8]} back={[-32, -72 - kick * 10, -8]} />
      <Ball x={230 + Math.sin(k * Math.PI) * 5} y={264 - Math.sin(k * Math.PI) * 120} r={14} />
    </>
  );
  return grey > 0 ? <WetYard t={t} k={grey}>{body}</WetYard> : <Yard t={t}>{body}</Yard>;
}

/** Down it comes: both paws over his head, and he hops from foot to foot. */
function pouring({ t }: Play): ReactNode {
  const cover = ease(t, 0.5, 1);
  const step = walk(t * 1.4, false, false);
  return (
    <WetYard t={t}>
      <Puddle x={330} />
      <Under x={210} />
      <Ball x={278} y={280} r={14} />
      <Person
        who="bear"
        x={210}
        y={FLOOR + (cover > 0.9 ? step.bob : 0)}
        s={KID}
        {...(cover > 0.9 ? { legs: step.legs } : {})}
        bothInFront
        face={t < 0.9 ? "o" : "worried"}
        gaze={t < 0.9 ? [0.2, -1] : undefined}
        tilt={swing(t, 1.4) * 4}
        front={mixLimb([24, -46, 5], [34, -170, 20], cover)}
        back={mixLimb([-26, -46, -5], [-27, -173, -20], cover)}
      />
      <Rain t={t} a={ease(t, 0, 0.6)} />
      {upTo(3).map((i) => <Splash key={i} x={206 + (i - 1) * 16} y={166} k={((t + i * 0.24) % 0.7) / 0.7} s={0.45} ring={false} />)}
    </WetYard>
  );
}

const PORCH = (
  <>
    <rect y={92} width={176} height={172} fill="#FFE3C2" />
    <path d="M0 128 H176 M0 164 H176 M0 200 H176 M0 236 H176" stroke="#F6D0A6" strokeWidth={3} />
    <rect x={72} y={134} width={66} height={128} rx={6} fill="#A56B45" />
    <rect x={78} y={140} width={54} height={122} rx={4} fill="#5BB0A6" />
    <circle cx={122} cy={204} r={4} fill="#FFD23F" />
    <circle cx={105} cy={168} r={13} fill="#FFF3C4" />
    <path d="M105 155 V181 M92 168 H118" stroke="#5BB0A6" strokeWidth={3} />
    <rect y={258} width={214} height={42} rx={4} fill="#C99B76" />
    <path d="M0 270 H214 M0 284 H214" stroke="#B48560" strokeWidth={2} />
    <rect x={194} y={104} width={9} height={160} rx={3} fill="#FFFFFF" />
    <path d="M-10 60 H196 L224 104 H-10Z" fill="#D9685E" />
    <path d="M-10 60 H196 L201 68 H-10Z" fill="#E98078" />
    <rect x={-10} y={102} width={238} height={9} rx={4} fill="#FFFFFF" />
  </>
);

/** The rain only falls past the edge of the porch roof. */
const OutsideRain = ({ t, x, open = 0 }: { t: number; x: number; open?: number }) => (
  <>
    <defs>
      <clipPath id="ep-past-porch">
        <path d="M228 0 H480 V320 H214 V112 H228Z" />
      </clipPath>
    </defs>
    <g clipPath="url(#ep-past-porch)">
      <Rain t={t} dry={open > 0.5 ? dryAt(x) : null} />
    </g>
  </>
);

const Shades = ({ y = 0, a = 1 }: { y?: number; a?: number }) => (
  <g transform={`translate(6 ${y})`} opacity={a}>
    <path d="M-27 -6 H27 L25 6 Q22 14 13 14 Q4 14 2 4 H-2 Q-4 14 -13 14 Q-22 14 -25 6Z" fill="#2E2A33" />
    <path d="M-21 -1 l7 9 M7 -1 l7 9" stroke="#8A93A8" strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** Under the porch roof. The umbrella opens in his paw and he walks out dry; with sunglasses he gets wet. */
function umbrella(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const sun = p.wrong === 0;
  const opened = pop(picked, 0.35, 0.5);
  const out = ease(picked, 1, 2.2);
  const wet = sun ? inOut(oops, 0.5, 1, 2.2, 2.9) : 0;
  const x = sun ? mix(158, 262, wet) : mix(158, 292, out);
  const walking = (picked > 1 && picked < 2.2) || (sun && ((oops > 0.5 && oops < 1) || (oops > 2.2 && oops < 2.9)));
  const { bob, legs } = walk((picked > 0 ? picked : oops) * 1.7, false, false);
  return (
    <WetYard t={t}>
      {PORCH}
      <Puddle x={330} />
      <Puddle x={420} y={280} r={24} />
      <Under x={x} />
      <Person
        who="bear"
        x={x}
        y={FLOOR - 2 + (walking ? bob : 0)}
        s={KID}
        {...(walking ? { legs } : {})}
        flip={sun && oops > 2.2}
        face={picked > 0 ? "joy" : wet > 0.4 ? "worried" : "sad"}
        gaze={picked > 0 ? [0.2, -0.8] : [0.8, -0.5]}
        shut={blink(t)}
        tilt={wet > 0.9 ? swing(oops, 0.5) * 8 : 0}
        back={[-28, -52, -6]}
        front={picked > 0 ? mixLimb([24, -46, 5], GRIP, ease(picked, 0, 0.35)) : mixLimb([24, -46, 5], [46, -96, 8], (0.5 + 0.5 * swing(t, 2.6)) * (sun ? 0 : 1))}
        hold={picked > 0.1 && <Umbrella open={opened} />}
        onHead={sun && <Shades y={mix(-50, 3, ease(oops, 0, 0.35))} a={fadeOut(oops)} />}
      />
      <OutsideRain t={t} x={x} open={picked > 0 ? opened * out : 0} />
      {wet > 0.8 && upTo(3).map((i) => <Splash key={i} x={x + (i - 1) * 16} y={166} k={((oops + i * 0.2) % 0.6) / 0.6} s={0.5} ring={false} />)}
    </WetYard>
  );
}
const fadeOut = (oops: number) => 1 - ease(oops, 2.6, 3);

/** Bare paws in the wet; boots go on one after the other, and then he stamps in a puddle. */
function boots(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const sandals = p.wrong === 1;
  const one = ease(picked, 0.2, 0.6);
  const two = ease(picked, 0.8, 1.2);
  const lift1 = hop(picked, 0.1, 0.7);
  const lift2 = hop(picked, 0.7, 1.3);
  const stamp = picked > 1.6 ? hop((picked - 1.6) % 0.9, 0, 0.45) : 0;
  const cold = picked < 0 ? Math.max(0, swing(t, 1.6)) : 0;
  const splash = sandals ? (oops % 0.8) / 0.8 : picked > 1.9 ? ((picked - 2.05) % 0.9) / 0.6 : 0;
  const legs: [Leg, Leg] = [
    [[-10, -46], [-13 - lift1 * 4, -28 - lift1 * 8], [-14, -8 - lift1 * 18 - stamp * 6]],
    [[10, -46], [13 + (lift2 + cold) * 7, -28 - (lift2 + cold) * 8], [14, -8 - (lift2 + cold * 0.8) * 18 - stamp * 6]],
  ];
  return (
    <WetYard t={t}>
      <Puddle x={236} y={298} r={64} />
      <Person
        who="bear"
        x={236}
        y={FLOOR - stamp * 15}
        s={KID}
        legs={legs}
        face={picked > 1 ? "joy" : picked > 0 ? "smile" : sandals ? "worried" : "sad"}
        gaze={picked > 1.4 ? undefined : [0.3, 1]}
        tilt={picked > 1.4 ? 0 : 7}
        shut={blink(t)}
        front={GRIP}
        back={mixLimb([-26, -46, -5], [-36, -96, -8], picked > 1.5 ? 1 : 0)}
        hold={<Umbrella />}
        shoes={sandals ? { kind: "sandals", on: [1, 1] } : { kind: "boots", on: [one, two] }}
      />
      {/* Cold water round bare toes. */}
      {picked < 0 && !sandals && <path d={`M206 ${276 + cold * 3} l-9 -6 M204 286 h-11 M270 ${276 - cold * 3} l9 -6 M272 286 h11`} stroke="#E4F4FF" strokeWidth={3.5} strokeLinecap="round" />}
      <Splash x={236} y={292} k={splash} s={sandals ? 1 : 1.3} />
      <Rain t={t} dry={dryAt(236)} />
      <Sparkles x={236} y={276} k={(picked - 1.1) / 0.8} r={44} />
    </WetYard>
  );
}

const Froglet = ({ x, y = FLOOR, s = 0.56, ...rest }: { x: number; y?: number; s?: number } & Partial<PersonProps>) => <Person who="froglet" x={x} y={y} s={s} flip face="joy" {...rest} />;

/** Frog comes hopping along and points at the puddles. */
function frogAsks({ t }: Play): ReactNode {
  const come = ease(t, 0.3, 1.9);
  const hops = t < 1.9 ? Math.abs(Math.sin(come * Math.PI * 3)) * 26 : 0;
  const fx = mix(470, 330, come);
  const ask = ease(t, 2.1, 2.6);
  return (
    <WetYard t={t}>
      <Puddle x={258} y={300} r={28} />
      <Under x={150} />
      <Under x={fx} r={24} />
      <RainBear x={150} gaze={[0.9, 0.2]} shut={blink(t)} face={t > 2.6 ? "joy" : "smile"} back={mixLimb([-26, -46, -5], [-40, -104 + swing(t, 0.6) * 10, -8], ease(t, 2.8, 3.2))} />
      <Froglet x={fx} y={FLOOR - hops} legs={hops > 6 ? [[[-10, -44], [-22, -30], [-20, -14]], [[10, -44], [26, -30], [18, -12]]] : undefined} talk={talking(t, 1.9, 4.6)} front={mixLimb([24, -46, 5], [52, -44, 6], ask)} back={mixLimb([-26, -46, -5], [-36, -100, -8], ask)} />
      <Rain t={t} dry={dryAt(150)} />
      <Balloon x={350} y={106} r={34} tx={336} ty={184} k={ease(t, 2.4, 2.9)}>
        <g transform="translate(0 14)">
          <Puddle x={0} y={6} r={26} />
          <g transform={`translate(${swing(t, 1.4) * 16} ${-20 - Math.abs(Math.cos((t / 1.4) * Math.PI * 2)) * 10}) scale(0.34)`}>
            <Head look={CAST.bear} face="joy" />
          </g>
        </g>
      </Balloon>
    </WetYard>
  );
}

const PUDDLES = [142, 240, 338];
const STANDS = [92, 191, 289, 386];
const JUMP = 0.8;

/** One jump for each tap, over the next puddle, with a splash behind him. */
function puddleJumps(p: Play): ReactNode {
  const { t, n, last } = p;
  const k = last < 0 ? 1 : Math.min(1, last / JUMP);
  const flying = n > 0 && k < 1;
  const from = STANDS[Math.max(0, n - 1)];
  const x = mix(from, STANDS[n], n ? k : 1);
  const up = flying ? Math.sin(k * Math.PI) * 46 : 0;
  const cheer = p.over > JUMP ? hop((p.over - JUMP) % 0.8, 0, 0.5) * 12 : 0;
  // Frog leaps ahead on the grass behind.
  const fx = mix(STANDS[Math.min(3, Math.max(1, n))], STANDS[Math.min(3, n + 1)], n ? ease(last, 0.35, 0.95) : 1) - 6;
  const fh = n && n < 3 ? hop(last, 0.35, 0.95) * 34 : Math.max(0, swing(t, 1.1)) * 8;
  return (
    <WetYard t={t}>
      {n < 3 && <Froglet x={fx} y={262 - fh} s={0.44} />}
      {n >= 3 && <Froglet x={mix(380, 286, ease(last, 0.3, 1))} y={262 - hop(last, 0.3, 1) * 30 - cheer} s={0.44} flip={false} />}
      {PUDDLES.map((px, i) => <Puddle key={px} x={px} y={300} r={i === n ? 33 + swing(t, 1.4) * 1.5 : 33} />)}
      <Under x={x} y={296} r={30 - up * 0.2} />
      <RainBear
        x={x}
        y={FLOOR - up - cheer}
        face={flying || p.over >= 0 ? "joy" : "smile"}
        gaze={flying || p.over >= 0 ? undefined : [0.8, 0.6]}
        shut={!flying && blink(t)}
        lean={flying ? 7 : 0}
        legs={flying ? [[[-8, -46], [-22, -34], [-30, -18]], [[8, -46], [28, -40], [30, -18]]] : undefined}
        back={flying || cheer ? [-42, -96, -8] : [-28, -50, -5]}
      />
      {n > 0 && <Splash x={PUDDLES[n - 1]} y={296} k={(last - 0.15) / 0.8} s={1.4} />}
      {n > 0 && <Splash x={STANDS[n]} y={296} k={(last - JUMP) / 0.6} s={0.9} />}
      <Rain t={t} dry={dryAt(x, FLOOR - up)} />
    </WetYard>
  );
}

const PADS: Pt[] = [[196, 224], [276, 190], [318, 252], [392, 208]];

/** A frog sitting on a lily pad: hops and croaks when it is counted. */
const PadFrog = ({ x, y, t, ago, i }: { x: number; y: number; t: number; ago: number; i: number }) => {
  const up = hop(ago, 0, 0.55) * 34;
  const croak = ago >= 0 ? Math.max(0, swing(ago, 0.5)) * (ago < 1.6 ? 1 : 0) : Math.max(0, swing(t, 3.2, i * 0.9) - 0.8) * 4;
  return (
    <g transform={`translate(${x} ${y + swing(t, 3, i) * 1.5})`}>
      <ellipse cy={10} rx={35} ry={10} fill="#3F9E6B" />
      <path d="M0 10 L34 4 L35 13Z" fill="#4C9FD0" />
      <ellipse cy={8} rx={33} ry={8.5} fill="#63C083" opacity={0.7} />
      <g transform={`translate(0 ${-up})`}>
        <ellipse cx={-17} cy={0} rx={11} ry={7} fill="#4C9F3B" transform="rotate(-24 -17 0)" />
        <ellipse cx={17} cy={0} rx={11} ry={7} fill="#4C9F3B" transform="rotate(24 17 0)" />
        <ellipse cy={-6} rx={18} ry={15} fill="#7BD166" />
        <ellipse cy={-3} rx={11} ry={10} fill="#D8F5C8" />
        <ellipse cx={0} cy={-13} rx={9 + croak * 7} ry={6 + croak * 5} fill="#E9FBDD" />
        <path d="M-9 7 v3 M9 7 v3" stroke="#4C9F3B" strokeWidth={7} strokeLinecap="round" />
        <g transform="translate(0 -26) scale(0.5)">
          <Head look={CAST.froglet} face={ago >= 0 ? "joy" : "smile"} talk={croak > 0.3 ? croak * 0.7 : 0} shut={blink(t, i * 0.7)} />
        </g>
      </g>
    </g>
  );
};

/** Four frogs on the pond; each one hops when it is counted. */
function frogPond(p: Play): ReactNode {
  const { t } = p;
  const glad = p.over >= 0;
  return (
    <WetYard t={t}>
      <path d="M150 238 Q168 172 300 168 Q450 168 470 226 Q474 290 330 292 Q160 292 150 238Z" fill="#6FB45C" />
      <path d="M160 236 Q178 180 300 176 Q440 176 460 226 Q464 282 330 284 Q170 284 160 236Z" fill="#5BAFE3" />
      <path d="M220 262 h30 M340 184 h26 M400 252 h28 M236 206 h18" stroke="#A9DBFA" strokeWidth={4} strokeLinecap="round" />
      <Under x={104} />
      <RainBear x={104} gaze={[0.9, p.last >= 0 && p.last < 0.6 ? -0.3 : 0.2]} shut={blink(t)} face={glad ? "joy" : "smile"} back={mixLimb([-26, -46, -5], [-38, -104 + swing(t, 0.6) * 8, -8], glad ? 1 : 0)} />
      {[1, 3, 0, 2].map((i) => <PadFrog key={i} x={PADS[i][0]} y={PADS[i][1]} t={t} ago={glad && p.over > 0.2 ? (p.over - 0.2 + i * 0.12) % 1.1 : p.ago(i)} i={i} />)}
      <Rain t={t} dry={dryAt(104)} />
    </WetYard>
  );
}

const RAINBOW = ["#F0524B", "#FF9F3F", "#FFD23F", "#5CC98B", "#4DB6E8", "#8F7BF0"];
const SKY_ITEMS: Pt[] = [[204, 78], [342, 78], [262, 134]];

/** The rain has stopped. The sun peeps from behind its cloud, then comes out with a rainbow. */
function sunAgain(p: Play): ReactNode {
  const { t } = p;
  const out = ease(p.over, 0, 1.1);
  const arc = ease(p.over, 0.8, 2.4);
  const shake = (i: number) => (p.wrong === i ? swing(p.oops, 0.35) * 7 * Math.max(0, 1 - p.oops) : 0);
  return (
    <>
      <rect width={W} height={H} fill={out > 0 ? "#BFE8FF" : "#B4CFE2"} />
      <g fill="none" strokeWidth={9} opacity={0.85}>
        {RAINBOW.map((c, i) => <path key={c} d={`M${40 + i * 9} 236 A${200 - i * 9} ${176 - i * 9} 0 0 1 ${440 - i * 9} 236`} stroke={c} pathLength={100} strokeDasharray={`${arc * 100} 200`} opacity={arc > 0 ? 1 : 0} />)}
      </g>
      <g transform={`translate(${mix(352, 340, out)} ${mix(62, 74, out)})`}>
        {upTo(10).map((i) => <path key={i} d={`M0 ${-mix(33, 40, out)} V${-mix(41, 56, out) - swing(t, 1.6) * 3}`} transform={`rotate(${i * 36 + t * 8})`} stroke="#FFC933" strokeWidth={6} strokeLinecap="round" />)}
        <Sun x={0} y={0} r={mix(27, 33, out)} t={t} />
      </g>
      <Cloud x={SKY_ITEMS[1][0] + shake(1) + out * 170} y={SKY_ITEMS[1][1] + 14} s={1.05} />
      <Cloud x={SKY_ITEMS[0][0] + shake(0) + swing(t, 5) * 3 - out * 90} y={SKY_ITEMS[0][1]} s={1} />
      <Cloud x={SKY_ITEMS[2][0] + shake(2) - swing(t, 6) * 3 - out * 200} y={SKY_ITEMS[2][1]} s={0.85} />
      {FIELD}
      {[[26, "#FF8FAE"], [94, "#FFFFFF"], [300, "#FFD23F"], [456, "#B79BF2"]].map(([x, c]) => <Flower key={x} x={x as number} y={264} c={c as string} t={t} />)}
      <Puddle x={318} y={300} r={36} />
      <Under x={150} />
      <Person
        who="bear"
        x={150}
        y={FLOOR - (p.over > 1 ? hop((p.over - 1) % 0.9, 0, 0.5) * 14 : 0)}
        s={KID}
        shoes={BOOTED}
        face={p.over >= 0 ? "joy" : "smile"}
        tilt={-8}
        gaze={p.over >= 0 ? undefined : [0.8 + swing(t, 3) * 0.2, -1]}
        front={p.over >= 0 ? [40, -122, 8] : mixLimb([30, -60, 6], [22, -132, 14], ease(t, 0.8, 1.3))}
        back={[-40, -97, -7]}
      />
      {/* The umbrella is folded now, its tip on the ground. */}
      <g transform="translate(122 204) scale(0.55) rotate(180)">
        <Umbrella open={0} />
      </g>
      <circle cx={122} cy={224} r={5.6} fill="#C98A58" />
      {p.over >= 0 && <Sparkles x={340} y={74} k={(p.over - 0.4) / 1} r={64} />}
    </>
  );
}

const HALL = (
  <>
    <rect width={W} height={256} fill="#D9F1E4" />
    {upTo(13).map((i) => <rect key={i} x={i * 40} width={18} height={256} fill="#CBE9DA" />)}
    <rect y={254} width={W} height={66} fill="#E3B27E" />
    <rect y={248} width={W} height={9} fill="#FFFFFF" />
    <rect x={62} y={78} width={92} height={178} rx={6} fill="#A56B45" />
    <rect x={70} y={86} width={76} height={170} rx={4} fill="#5BB0A6" />
    <circle cx={132} cy={176} r={5} fill="#FFD23F" />
    <path d="M296 118 H410" stroke="#A56B45" strokeWidth={9} strokeLinecap="round" />
    <path d="M318 118 v10 M388 118 v10" stroke="#8A5A3C" strokeWidth={6} strokeLinecap="round" />
    <path d="M336 128 q17 -9 34 0 l12 66 q-29 12 -58 0z" fill="#F2C14E" />
    <rect x={196} y={290} width={180} height={16} rx={8} fill="#7FB8E8" />
    <path d="M206 298 h160" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="8 8" />
    <path d="M396 222 h36 l-4 70 h-28z" fill="#8FA3BF" />
  </>
);
const EmptyBoot = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(0.78)`}>
    <path d="M-12 -34 h24 v20 q19 2 20 14 q0 4 -4 4 h-36 q-4 0 -4 -4z" fill="#FFD23F" />
    <path d="M-14 -38 h28 v9 h-28z M-12 0 h44 q0 6 -5 6 h-34 q-5 0 -5 -6z" fill="#EBAE25" />
  </g>
);

/** Home again: boots off by the door, clean paws, and warm milk with Mum. */
function backHome({ t }: Play): ReactNode {
  if (t < 3) {
    const a = ease(t, 0.5, 1.1);
    const b = ease(t, 1.4, 2);
    return (
      <>
        {HALL}
        <g transform="translate(422 198) scale(0.5) rotate(180)">
          <Umbrella open={0} />
        </g>
        <path d="M396 222 h36 l-4 70 h-28z" fill="#8FA3BF" />
        <path d="M399 240 h30" stroke="#DCE6FF" strokeWidth={4} />
        <Under x={240} y={300} />
        <Person
          who="bear"
          x={240}
          y={298}
          s={KID}
          shoes={{ kind: "boots", on: [1 - a, 1 - b] }}
          legs={[[[-10, -46], [-13, -28 - hop(t, 0.4, 1.2) * 8], [-13, -8 - hop(t, 0.4, 1.2) * 16]], [[10, -46], [15, -28 - hop(t, 1.3, 2.1) * 8], [15, -8 - hop(t, 1.3, 2.1) * 16]]]}
          face={t > 2.1 ? "joy" : "smile"}
          gaze={[0.4, 0.9]}
          lean={6}
          front={[36, -60, 8]}
          back={[-30, -72, -8]}
        />
        {a > 0.3 && <EmptyBoot x={mix(236, 300, a)} y={mix(286, 298, a) - hop(t, 0.6, 1.1) * 16} />}
        {b > 0.3 && <EmptyBoot x={mix(250, 332, b)} y={mix(286, 298, b) - hop(t, 1.5, 2) * 16} />}
      </>
    );
  }
  if (t < 5.6) {
    const h = t - 3;
    const rub = swing(h, 0.6) * 5;
    return (
      <g transform="translate(-160 -96) scale(1.5)">
        {TILES}
        <path d="M176 270 H252 V312 H176Z" fill="#FFD23F" />
        <rect x={168} y={262} width={92} height={12} rx={5} fill="#FFE27A" />
        <Person who="bear" x={214} y={262} s={KID} face="joy" gaze={[0.7, 0.8]} lean={7} bothInFront reachBack={[281 + rub, 191, -8]} reach={[292 - rub, 187, 9]} />
        <path d="M287 168 V214" stroke="#6CC5EE" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
        <path d="M336 206 V172 Q336 156 318 156 H290 V166" stroke="#A9B7C6" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={281 + rub} cy={191} r={6} fill="#C98A58" />
        {[[-13, 4, 7], [-4, -8, 8], [8, -9, 7], [15, 2, 7], [3, 7, 8]].map(([x, y, r], i) => <Bubble key={i} x={286 + x + (i % 2 ? rub : -rub) * 0.5} y={190 + y} r={r} />)}
        <path d="M238 210 H352 Q348 248 316 250 H274 Q242 248 238 210Z" fill="#FFFFFF" />
        <rect x={232} y={203} width={126} height={12} rx={6} fill="#F1F8FC" />
        <path d="M282 250 H310 L316 306 H276Z" fill="#E2EEF5" />
      </g>
    );
  }
  const h = t - 5.6;
  const drink = inOut(h, 0.4, 1, 2.4, 2.9);
  const bye = ease(h, 3, 3.4);
  return (
    <>
      <Dining>
        <Person who="bearMum" x={318} y={302} s={TALL} flip face="soft" shut={blink(t, 1.2)} tilt={swing(t, 3) * 3} />
        <Person
          who="bear"
          x={200}
          y={254}
          s={KID}
          legs={TUCKED}
          face={drink > 0.5 ? "hug" : "joy"}
          tilt={-drink * 8}
          bothInFront={bye < 0.5}
          front={mixLimb([26, -68, 6], [20, -104, 12], drink)}
          back={bye > 0 ? mixLimb([-10, -66, -8], [-42, -124 + swing(t, 0.6) * 10, -8], bye) : mixLimb([0, -66, -8], [-6, -102, -10], drink)}
          hold={
            <g transform={`translate(-8 -4) rotate(${-drink * 22})`}>
              <path d="M-13 -17 H13 V9 Q13 15 7 15 H-7 Q-13 15 -13 9Z" fill="#FF7A59" />
              <ellipse cy={-17} rx={13} ry={4} fill="#FFFFFF" />
              <path d="M13 -10 q11 0 9 9 q-2 7 -9 6" stroke="#FF7A59" strokeWidth={4} fill="none" />
            </g>
          }
        />
      </Dining>
      <Table t={t} steam={false} />
    </>
  );
}

const bearAt = (x: number, r = 46) => ({ x, y: FLOOR - 66, r });

export const RAIN_SCENES: Scene[] = [
  { min: 5, draw: playing, cam: ({ t }) => ({ x: 220, y: mix(200, 160, ease(t, 0, 5)), z: mix(1.35, 1.05, ease(t, 0, 5)) }), still: 2 },
  { min: 3.6, draw: pouring, cam: ({ t }) => ({ x: 220, y: 200, z: mix(1, 1.25, ease(t, 0.4, 3)) }) },
  {
    min: 2,
    draw: umbrella,
    ready: 0.5,
    hold: 3.6,
    options: [
      <On key="shades" s={1.35} x={-8} y={-4}><Shades /></On>,
      <On key="umbrella" s={0.42} x={8} y={36}><Umbrella /></On>,
    ],
  },
  {
    min: 2,
    draw: boots,
    ready: 0.5,
    hold: 3.8,
    cam: ({ t }) => ({ x: 236, y: 220, z: mix(1.1, 1.4, ease(t, 0, 1.4)) }),
    options: [
      <On key="boots"><EmptyBoot x={-26} y={16} r={-4} /><EmptyBoot x={6} y={22} r={4} /></On>,
      <On key="sandals" s={1.05}>
        {[-20, 20].map((x) => (
          <g key={x} transform={`translate(${x} 0) rotate(${x / 3})`}>
            <ellipse rx={13} ry={27} fill="#FF5C7A" />
            <ellipse rx={9.5} ry={23} fill="#FFD1DA" />
            <path d="M0 -14 Q-9 -4 -11 4 M0 -14 Q9 -4 11 4" stroke="#C93A5A" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </On>,
    ],
  },
  { min: 5, draw: frogAsks },
  { min: 1, draw: puddleJumps, hold: 3, spots: ({ n }) => [{ x: PUDDLES[Math.min(2, n)], y: 292, r: 40 }, bearAt(STANDS[Math.min(3, n)])] },
  { min: 1, draw: frogPond, hold: 2.6, spots: () => PADS.map(([x, y]) => ({ x, y: y - 14, r: 36 })) },
  { min: 1, draw: sunAgain, hold: 4.4, spots: () => SKY_ITEMS.map(([x, y]) => ({ x, y, r: 42 })) },
  { min: 9.4, draw: backHome },
];
