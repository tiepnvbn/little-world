/** "Gấu Nhỏ đi hái táo": a full basket, a friend who cannot reach, and apples for two. */
import type { ReactNode } from "react";
import { CAST, Head, Person, type Leg, type PersonProps } from "@/games/shared/action-pic/people";
import { Heart } from "@/games/shared/action-pic/props";
import { Hearts, Star, Walker, blink, ease, hop, mix, mixLimb, swing, talking, walk } from "@/games/stories/film/kit";
import { Balloon, Under } from "@/games/stories/film/sets";
import { inOut, type Play, type Pt, type Scene } from "./play";
import { Apple, AppleTree, Basket, FLOOR, GREEN, KID, On, Orchard, RED, Sparkles, upTo } from "./things";

const Bear = ({ x, y = FLOOR, ...rest }: { x: number; y?: number } & Partial<PersonProps>) => <Person who="bear" x={x} y={y} s={KID} {...rest} />;
const Rabbit = ({ x, y = FLOOR, ...rest }: { x: number; y?: number } & Partial<PersonProps>) => <Person who="rabbit" x={x} y={y} s={KID} flip {...rest} />;

/** Apples high in the crown, only to look at. */
const HIGH: Pt[] = [[-88, -10], [-34, -44], [24, -28], [78, -36], [104, 14]];
const Crown = ({ x, t, n = 5 }: { x: number; t: number; n?: number }) => HIGH.slice(0, n).map(([dx, dy], i) => <Apple key={dx} x={x + dx + swing(t, 5) * 1.5} y={80 + dy + swing(t, 2.6, i) * 1.5} r={11} />);

/** Off he goes with his basket. */
function settingOff({ t }: Play): ReactNode {
  return (
    <Orchard t={t}>
      <AppleTree x={440} t={t}>
        <Crown x={440} t={t} />
      </AppleTree>
      <Under x={mix(50, 268, Math.min(1, t / 5))} />
      <Walker who="bear" t={t} t1={5} from={50} to={268} y={FLOOR} s={KID} pace={1.1} face="joy" tilt={swing(t, 1.8) * 4} front={[36, -66 + swing(t, 0.9) * 3, 6]} hold={<Basket y={4} s={0.9} />} />
    </Orchard>
  );
}

/** So many red apples! */
function whatATree({ t }: Play): ReactNode {
  const wow = ease(t, 0.8, 1.3);
  return (
    <Orchard t={t}>
      <AppleTree x={300} t={t}>
        <Crown x={300} t={t} />
        {[[-60, 40], [8, 52], [66, 42]].map(([dx, dy], i) => <Apple key={dx} x={300 + dx} y={80 + dy + swing(t, 2.2, i) * 2} r={13} />)}
      </AppleTree>
      <Under x={136} />
      <Bear x={136} y={FLOOR - hop((t - 1) % 1.4, 0, 0.45) * 12 * wow} face={t < 0.8 ? "o" : "joy"} tilt={-10} gaze={[0.7, -1]} front={mixLimb([28, -56, 6], [46, -130, 8], wow)} back={mixLimb([-28, -56, -6], [-42, -112, -8], wow)} />
      <Basket x={70} y={236} s={0.95} />
      {upTo(3).map((i) => <Sparkles key={i} x={240 + i * 62} y={60 + (i % 2) * 50} k={((t + i * 0.6) % 1.9) / 1.2} r={22} n={4} fill="#FFFFFF" />)}
    </Orchard>
  );
}

const LOW: Pt[] = [[204, 128], [290, 142], [376, 128]];
const BASKET: Pt = [84, 234];
/** Under the apple by now: he runs there, jumps, and throws it into the basket. */
function picking(p: Play): ReactNode {
  const { t, done, last } = p;
  const home = 140;
  const at = (i: number) => LOW[i][0] - 14;
  const to = done.length ? at(done[done.length - 1]) : home;
  const from = done.length > 1 ? at(done[done.length - 2]) : home;
  const back = p.over >= 0 ? ease(p.over, 0.6, 1.4) : 0;
  const x = back ? mix(to, home, back) : mix(from, to, done.length ? ease(last, 0, 0.35) : 1);
  const jump = done.length ? hop(last, 0.3, 0.85) : 0;
  const reach = done.length ? inOut(last, 0.2, 0.45, 0.6, 1) : 0;
  const goal = done.length ? LOW[done[done.length - 1]] : LOW[0];
  const running = (last >= 0 && last < 0.3) || (back > 0 && back < 1);
  const { legs } = walk((back ? p.over : last) * 2.6, false, false);
  const cheer = back === 1 ? hop((p.over - 1.4) % 0.8, 0, 0.45) * 12 : 0;
  const landed = done.filter((i) => p.ago(i) > 1.1).length;
  return (
    <Orchard t={t}>
      <AppleTree x={290} t={t}>
        <Crown x={290} t={t} />
      </AppleTree>
      <Basket x={BASKET[0]} y={BASKET[1]} s={0.95} n={landed} />
      <Under x={x} r={30 - jump * 8} />
      <Bear
        x={x}
        y={FLOOR - jump * 26 - cheer}
        flip={to < from || back > 0}
        {...(running ? { legs } : {})}
        face={done.length ? "joy" : "smile"}
        gaze={done.length ? undefined : [0.8, -1]}
        shut={!done.length && blink(t)}
        tilt={done.length ? 0 : -8}
        {...(reach > 0.05 ? { reach: [mix(x + 20, goal[0], reach), mix(236, goal[1] + 6, reach), 6] as const } : cheer ? { front: [40, -122, 8] as const, back: [-40, -122, -8] as const } : {})}
      />
      {LOW.map(([ax, ay], i) => {
        const k = ease(p.ago(i), 0.5, 1.1);
        if (k >= 1) return null;
        return <Apple key={i} x={mix(ax, BASKET[0], k)} y={mix(ay + swing(t, 2.2, i) * 2, BASKET[1] + 24, k) - Math.sin(k * Math.PI) * 64} r={mix(18, 11, k)} />;
      })}
      <Sparkles x={BASKET[0]} y={254} k={p.over >= 0 ? (p.over - 1) / 1 : -1} r={48} />
    </Orchard>
  );
}

const PAIR: Pt[] = [[236, 138], [352, 138]];
/** Close to a low branch: one apple is still green, the other is red and ripe. */
function ripe(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const green = p.wrong === 0;
  const take = ease(picked, 0.2, 0.9);
  const bite = picked > 1.8 ? 2 : picked > 1.3 ? 1 : 0;
  const munch = picked > 1.3 ? Math.abs(swing(picked, 0.7)) * 0.7 : 0;
  const sway = (i: number) => swing(t, 2.6, i) * 2;
  return (
    <Orchard t={t}>
      <path d="M490 40 Q400 76 330 66 T170 84" stroke="#A56B45" strokeWidth={15} fill="none" strokeLinecap="round" />
      <path d="M236 74 Q240 92 236 110 M352 66 Q356 90 352 110" stroke="#8E5736" strokeWidth={5} fill="none" strokeLinecap="round" />
      {[[186, 70, -20], [210, 98, 30], [284, 56, -10], [300, 88, 24], [392, 58, -24], [414, 84, 20], [450, 38, -10]].map(([x, y, r]) => <path key={x} transform={`translate(${x} ${y}) rotate(${r})`} d="M-24 0 Q0 -22 26 0 Q0 18 -24 0Z M-14 0 H16" fill="#6CC77D" stroke="#57B36B" strokeWidth={2.5} />)}
      <Person
        who="bear"
        x={122}
        y={330}
        s={1.05}
        face={picked > 0.8 ? "joy" : green ? "worried" : "smile"}
        talk={munch}
        gaze={green ? [0.7, -0.6] : picked >= 0 ? undefined : [0.9, -0.5 + swing(t, 3) * 0.2]}
        tilt={green ? swing(oops, 0.6) * 9 : -6}
        shut={blink(t)}
        front={picked >= 0 ? mixLimb([60, -104, 8], [36, -112, 14], ease(picked, 0.7, 1.2)) : green ? mixLimb([30, -60, 6], [66, -118, 8], inOut(oops, 0, 0.4, 1.8, 2.4)) : [32, -64, 6]}
      />
      <Apple x={PAIR[0][0] + sway(0) + (green ? swing(oops, 0.4) * 6 * Math.max(0, 1 - oops) : 0)} y={PAIR[0][1]} r={31} c={GREEN} />
      {picked < 0 ? <Apple x={PAIR[1][0] + sway(1)} y={PAIR[1][1]} r={31} /> : <Apple x={mix(PAIR[1][0], picked > 0.7 ? mix(192, 168, ease(picked, 0.7, 1.2)) : 192, take)} y={mix(PAIR[1][1], picked > 0.7 ? mix(214, 200, ease(picked, 0.7, 1.2)) : 214, take) + Math.sin(take * Math.PI) * 20} r={mix(31, 21, take)} bites={bite} />}
      <Sparkles x={172} y={196} k={(picked - 0.8) / 0.9} r={48} />
    </Orchard>
  );
}

/** Rabbit jumps and jumps; the last apple hangs too high. */
function tooHigh({ t }: Play): ReactNode {
  const up = t < 3.2 ? hop((t - 0.4) % 1.2, 0, 0.6) : 0;
  const sad = t > 3;
  return (
    <Orchard t={t}>
      <AppleTree x={340} t={t}>
        <Crown x={340} t={t} />
        <Apple x={300} y={112 + swing(t, 2) * 2} r={14} />
      </AppleTree>
      <Under x={118} />
      <Under x={322} r={30 - up * 8} />
      <Bear x={118} face={sad ? "worried" : "smile"} gaze={[0.9, -0.2]} shut={blink(t, 0.7)} front={[34, -64, 6]} hold={<Basket y={4} s={0.85} n={5} />} />
      <Rabbit x={322} y={FLOOR - up * 26} face={sad ? "sad" : "o"} tilt={sad ? 10 : -10} gaze={sad ? [0.3, 0.9] : [0.4, -1]} shut={sad && blink(t)} front={mixLimb([22, -146, 10], [20, -50, 6], ease(t, 2.9, 3.3))} back={mixLimb([-14, -142, -10], [-24, -48, -6], ease(t, 2.9, 3.3))} />
      <Balloon x={246} y={150} r={27} tx={292} ty={186} thought k={ease(t, 3.4, 3.9)}>
        <Apple r={15} />
      </Balloon>
    </Orchard>
  );
}

/** Sharing: he brings her an apple. Running off leaves her crying. */
function whatToDo(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const away = p.wrong === 1;
  const gone = away ? inOut(oops, 0.1, 1, 2, 2.9) : 0;
  const come = ease(picked, 0.1, 1);
  const give = ease(picked, 1.1, 1.7);
  const hers = picked > 1.8;
  const x = away ? mix(118, -70, gone) : mix(118, 226, come);
  const step = walk((away ? oops : picked) * 2, false, false);
  const moving = (away && gone > 0.02 && gone < 1) || (come > 0 && come < 1);
  const ax = mix(x + 26, 300, give);
  return (
    <Orchard t={t}>
      <AppleTree x={360} t={t}>
        <Crown x={360} t={t} />
      </AppleTree>
      <Under x={x} />
      <Under x={330} />
      <Bear x={x} y={FLOOR + (moving ? step.bob : 0)} flip={away && oops < 1.5} {...(moving ? { legs: step.legs } : {})} face={hers ? "joy" : "smile"} talk={talking(picked, 1.1, 2.2)} shut={blink(t)} back={[-32, -60, -6]} front={picked > 1 ? mixLimb([28, -66, 6], [70, -80, 5], inOut(picked, 1, 1.6, 2.2, 2.6)) : [32, -64, 6]} hold={away && <Basket y={4} s={0.8} n={5} />} />
      {!away && <Basket x={x - 22} y={250} s={0.6} n={picked > 1 ? 4 : 5} />}
      <Rabbit x={330} y={FLOOR - (hers ? hop((picked - 1.8) % 0.9, 0, 0.45) * 12 : 0)} face={hers ? "joy" : away && oops > 0.6 ? "cry" : picked > 1 ? "o" : "sad"} tilt={hers ? 0 : 8} shut={blink(t, 1)} gaze={hers ? undefined : [0.6, 0.6]} front={hers ? [40, -96, 7] : mixLimb([22, -48, 6], [40, -74, 6], give)} back={hers ? [-34, -106, -8] : [-24, -48, -6]} />
      {picked > 1.1 && <Apple x={hers ? 302 : ax} y={hers ? 222 - hop((picked - 1.8) % 0.9, 0, 0.45) * 12 : 234} r={12} />}
      <Hearts t={picked - 2} x={280} y={150} />
    </Orchard>
  );
}

const SITTING: [Leg, Leg] = [[[10, -22], [38, -44], [58, -14]], [[-2, -20], [26, -16], [46, -4]]];
/** Side by side under the tree, bite after bite. */
function eating({ t }: Play): ReactNode {
  const chew = (shift: number) => Math.max(0, swing(t, 1.5, shift));
  const eater = (who: "bear" | "rabbit", x: number, flip: boolean, shift: number) => {
    const k = chew(shift);
    const s = KID * 1.1;
    const hand: Pt = [mix(40, 27, k), mix(-58, -80, k)];
    return (
      <>
        <Person who={who} x={x} y={FLOOR} s={s} flip={flip} pose="sit" legs={SITTING} face="joy" talk={k > 0.7 ? 0.8 : 0} tilt={swing(t, 2.4, shift) * 4} front={[hand[0], hand[1], 10]} back={[-26, -14, -5]} hold={<Apple x={2} y={-9} r={13} bites={t < 1.4 ? 0 : t < 3.2 ? 1 : 2} />} />
      </>
    );
  };
  return (
    <Orchard t={t}>
      <AppleTree x={240} t={t}>
        <Crown x={240} t={t} />
      </AppleTree>
      <Under x={172} r={50} />
      <Under x={314} r={50} />
      {eater("bear", 160, false, 0)}
      {eater("rabbit", 326, true, 0.7)}
      <Basket x={243} y={238} s={0.72} n={3} />
      <Hearts t={t - 1.2} x={243} y={180} n={4} />
    </Orchard>
  );
}

/** Each tap is a jump, both of them, higher every time. */
function jumping(p: Play): ReactNode {
  const { t, n, last } = p;
  const k = last >= 0 ? hop(last, 0, 0.75) : 0;
  const again = p.over > 1 ? hop((p.over - 1) % 0.8, 0, 0.5) * 0.5 : 0;
  const up = (k * (0.75 + n * 0.16) + again) * 62;
  const squat = up > 2 ? 0 : Math.max(0, swing(t, 1.4)) * 3;
  const air = up > 5;
  const legs: [Leg, Leg] | undefined = air ? [[[-10, -46], [-24, -32], [-20, -14]], [[10, -46], [26, -32], [20, -14]]] : undefined;
  const pose = { legs, face: "joy" as const, front: mixLimb([28, -52, 6], [40, -126, 8], Math.min(1, up / 20)), back: mixLimb([-28, -52, -6], [-40, -126, -8], Math.min(1, up / 20)) };
  return (
    <Orchard t={t}>
      <Under x={196} y={294} r={32 - up * 0.16} />
      <Under x={312} y={294} r={32 - up * 0.16} />
      <Bear x={196} y={FLOOR - up + squat} {...pose} />
      <Rabbit x={312} y={FLOOR - up * 0.9 + squat} {...pose} />
      {last >= 0 && last < 1 && [[126, 150], [254, 112], [386, 146], [170, 90], [340, 84]].map(([x, y], i) => <Star key={x} x={x} y={y - last * 26} r={11 * Math.sin(last * Math.PI)} fill={["#FFD23F", "#FF8FAE", "#8F7BF0", "#5CC98B", "#FFD23F"][i]} />)}
    </Orchard>
  );
}

/** Arm in arm, waving goodbye. */
function goodbye({ t }: Play): ReactNode {
  const wave = swing(t, 0.7) * 12;
  return (
    <Orchard t={t}>
      <AppleTree x={420} t={t}>
        <Crown x={420} t={t} />
      </AppleTree>
      <Under x={196} />
      <Under x={276} />
      <Rabbit x={276} face="joy" tilt={7} front={[36, -78, 3]} back={[-44, -124 - wave, -8]} shut={false} />
      <Bear x={196} face={t % 4 > 2.4 ? "joy" : "smile"} talk={talking(t, 0.6, 5)} tilt={6} shut={blink(t)} front={[40, -80, 3]} back={[-44, -124 + wave, -8]} />
      <Basket x={128} y={244} s={0.8} n={4} />
      <Hearts t={t - 1} x={236} y={140} n={3} />
    </Orchard>
  );
}

export const APPLES_SCENES: Scene[] = [
  { min: 5.4, draw: settingOff, cam: ({ t }) => ({ x: mix(150, 300, Math.min(1, t / 5)), y: 200, z: 1.2 }), still: 2.6 },
  { min: 4, draw: whatATree },
  { min: 1, draw: picking, hold: 3.2, spots: () => LOW.map(([x, y]) => ({ x, y, r: 40 })) },
  { min: 1, draw: ripe, hold: 3.4, spots: () => PAIR.map(([x, y]) => ({ x, y, r: 52 })) },
  { min: 5.4, draw: tooHigh, cam: ({ t }) => ({ x: mix(240, 290, ease(t, 2.8, 4.4)), y: mix(160, 200, ease(t, 2.8, 4.4)), z: mix(1, 1.25, ease(t, 2.8, 4.4)) }) },
  {
    min: 1,
    draw: whatToDo,
    ready: 0.4,
    hold: 4,
    cam: () => ({ x: 230, y: 210, z: 1.15 }),
    options: [
      <g key="share">
        <On x={-26} y={-2} s={0.42}><Head look={CAST.bear} face="joy" /></On>
        <On x={26} y={2} s={0.42}><Head look={CAST.rabbit} face="joy" /></On>
        <Apple x={0} y={30} r={11} c={RED} />
        <Heart x={0} y={-28} s={0.9} />
      </g>,
      <g key="run">
        <Person who="bear" x={6} y={42} s={0.43} pose="run" lean={14} face="smile" front={[34, -78, 8]} back={[-36, -62, -8]} />
        <path d="M-42 -6 h16 M-46 10 h18 M-42 26 h14" stroke="#A9A3C6" strokeWidth={4} strokeLinecap="round" />
      </g>,
    ],
  },
  { min: 6, draw: eating, cam: ({ t }) => ({ x: 243, y: 215, z: mix(1.1, 1.4, ease(t, 0, 3)) }) },
  { min: 1, draw: jumping, hold: 2.8, spots: () => [{ x: 196, y: 220, r: 56 }, { x: 312, y: 220, r: 56 }] },
  { min: 6, draw: goodbye, cam: ({ t }) => ({ x: 236, y: mix(200, 170, ease(t, 0, 5)), z: mix(1.4, 1.1, ease(t, 0, 5)) }) },
];
