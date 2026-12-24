/** "Gấu Nhỏ không sợ tối": Little Bear's bedroom, from the lamp going off to sound asleep. */
import type { ReactNode } from "react";
import { CAST, Head, Person } from "@/games/shared/action-pic/people";
import { Teddy } from "@/games/shared/action-pic/props";
import { Camera, H, Hearts, Shade, Star, TUCKED, W, Walker, blink, ease, hop, mix, mixLimb, swing, talking, walk, type Shot } from "./kit";
import { Sun } from "./sets";

// --- The night outside --------------------------------------------------------------------

export const Moon = ({ x, y, r, sleepy = false }: { x: number; y: number; r: number; sleepy?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
    <circle r={34} fill="#FFF3B8" opacity={0.12} />
    <circle r={27} fill="#FFF3B8" opacity={0.18} />
    <circle r={20} fill="#FFE99A" />
    <circle cx={-9} cy={-9} r={3} fill="#F7D873" />
    <circle cx={11} cy={-10} r={2} fill="#F7D873" />
    <path d={sleepy ? "M-9 -1 q3 3 6 0 M3 -1 q3 3 6 0" : "M-8 -1 q2 -4 4 0 M4 -1 q2 -4 4 0"} stroke="#A8742A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <path d="M-5 5 q5 5 10 0" stroke="#A8742A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <circle cx={-11} cy={5} r={2.6} fill="#FFB98A" opacity={0.8} />
    <circle cx={11} cy={5} r={2.6} fill="#FFB98A" opacity={0.8} />
  </g>
);

const SPARKS: [number, number, number][] = [
  [34, 40, 4], [88, 82, 3], [122, 28, 5], [176, 62, 3], [214, 30, 4], [262, 74, 3], [300, 26, 4], [438, 96, 4], [462, 34, 5], [404, 128, 3], [60, 128, 3], [330, 96, 3],
];
const Sparks = ({ t }: { t: number }) => SPARKS.map(([x, y, r], i) => <Star key={i} x={x} y={y} r={r} opacity={0.65 + 0.35 * swing(t, 2.2, i * 0.7)} />);

const HOUSE = (
  <>
    <path d="M0 232 Q90 196 210 222 T480 208 V320 H0Z" fill="#2F4F6E" />
    <path d="M0 262 Q160 238 480 258 V320 H0Z" fill="#26425E" />
    {[[70, 262, 1.25], [118, 258, 0.9], [404, 262, 1.35]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-5} y={-34} width={10} height={38} rx={4} fill="#4A3F52" />
        <circle cy={-58} r={27} fill="#2C6358" />
        <circle cx={-18} cy={-42} r={18} fill="#2C6358" />
        <circle cx={18} cy={-42} r={18} fill="#2C6358" />
      </g>
    ))}
    <path d="M214 320 Q232 288 246 270 H270 Q276 292 306 320Z" fill="#8A7B78" />
    <rect x={306} y={104} width={20} height={42} rx={3} fill="#8E4A4F" />
    <rect x={176} y={164} width={162} height={106} rx={6} fill="#D9A877" />
    <path d="M176 252 H338 V264 Q338 270 332 270 H182 Q176 270 176 264Z" fill="#A8744E" />
    <path d="M160 170 L257 92 L354 170 Q356 178 348 178 H166 Q158 178 160 170Z" fill="#B4555B" />
    <path d="M160 170 L257 92 L354 170 Q356 178 348 178 H336 L257 112 L178 178 H166 Q158 178 160 170Z" fill="#8E4046" />
    <path d="M242 270 V222 Q242 206 258 206 Q274 206 274 222 V270Z" fill="#7A4B35" />
    <circle cx={268} cy={242} r={2.6} fill="#FFD23F" />
  </>
);

/** The house from outside; the bedroom window is the one with the light on. */
function Outside({ t, lit = 1 }: { t: number; lit?: number }) {
  return (
    <>
      <rect width={W} height={H} fill="#1F2A5C" />
      <rect y={110} width={W} height={130} fill="#33407E" opacity={0.6} />
      <Sparks t={t} />
      <Moon x={386} y={62} r={24} />
      {HOUSE}
      {[190, 288].map((x) => (
        <g key={x}>
          <circle cx={x + 18} cy={208} r={40} fill="#FFDF7E" opacity={0.16 * lit} />
          <rect x={x - 3} y={189} width={42} height={40} rx={6} fill="#FFF3DC" />
          <rect x={x} y={192} width={36} height={34} rx={4} fill="#28356B" />
          <rect x={x} y={192} width={36} height={34} rx={4} fill="#FFDF7E" opacity={lit} />
          <path d={`M${x + 18} 192 v34 M${x} 209 h36`} stroke="#FFF3DC" strokeWidth={3} />
        </g>
      ))}
    </>
  );
}

// --- The bedroom -------------------------------------------------------------------------

const DOTS = Array.from({ length: 40 }, (_, i) => [((i % 10) * 52 + (Math.floor(i / 10) % 2) * 26) - 4, Math.floor(i / 10) * 62 + 24] as const);

const WALLS = (
  <>
    <rect width={W} height={258} fill="#FFE3C2" />
    {DOTS.map(([x, y]) => (
      <circle key={`${x},${y}`} cx={x} cy={y} r={3.5} fill="#FFD2A4" />
    ))}
    <rect y={256} width={W} height={64} fill="#D9A06B" />
    <path d="M0 278 H480 M0 300 H480 M80 258 V278 M220 258 V278 M360 258 V278 M150 278 V300 M300 278 V300 M430 278 V300" stroke="#C78C58" strokeWidth={2} />
    <rect y={250} width={W} height={9} fill="#FFF7EA" />
    {/* A picture of a sailing boat, and a shelf of toys. */}
    <rect x={98} y={64} width={62} height={50} rx={5} fill="#FFFFFF" />
    <rect x={104} y={70} width={50} height={38} rx={3} fill="#BFE6FB" />
    <path d="M104 96 h50 v9 q0 3 -3 3 h-44 q-3 0 -3 -3z" fill="#5BB0E6" />
    <path d="M118 94 h24 l-5 7 h-14z" fill="#FF7A59" />
    <path d="M129 92 V74 L142 91Z" fill="#FFFFFF" />
    <rect x={14} y={128} width={66} height={7} rx={3} fill="#A56B45" />
    <rect x={20} y={104} width={9} height={24} rx={2} fill="#4DB6E8" />
    <rect x={30} y={108} width={8} height={20} rx={2} fill="#FF7A59" />
    <rect x={39} y={102} width={9} height={26} rx={2} fill="#5CC98B" />
    <circle cx={64} cy={118} r={10} fill="#FFD23F" />
    <path d="M55 114 q9 5 18 0" stroke="#FF7A59" strokeWidth={3} fill="none" />
  </>
);

/** Dad's hat and coat on their stand: just what it looks like when it is light. */
const COAT_STAND = (
  <g>
    <path d="M368 262 V104" stroke="#8A5A3C" strokeWidth={7} strokeLinecap="round" />
    <path d="M350 126 Q368 142 386 126" stroke="#8A5A3C" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M356 128 Q368 122 380 128 L396 148 L392 212 Q368 222 344 212 L340 148Z" fill="#6C7BB8" />
    <path d="M368 126 V216" stroke="#56649E" strokeWidth={3} />
    <circle cx={373} cy={158} r={2.6} fill="#FFE169" />
    <circle cx={373} cy={178} r={2.6} fill="#FFE169" />
    <path d="M350 108 Q350 84 368 84 Q386 84 386 108Z" fill="#8A6142" />
    <rect x={340} y={104} width={56} height={8} rx={4} fill="#75502F" />
  </g>
);

const BED_BACK = (
  <>
    <ellipse cx={252} cy={300} rx={170} ry={13} fill="#F2917F" />
    <ellipse cx={252} cy={300} rx={140} ry={9} fill="#FFC1A8" />
    <path d="M148 290 V178 Q148 164 162 164 H170 V290Z" fill="#A56B45" />
    <circle cx={156} cy={164} r={9} fill="#C08457" />
    <rect x={164} y={226} width={218} height={38} rx={8} fill="#FFFFFF" />
    <rect x={160} y={250} width={226} height={22} rx={6} fill="#B97B4B" />
    <ellipse cx={204} cy={216} rx={36} ry={17} fill="#FFFFFF" />
    <path d="M172 222 Q204 236 238 221" stroke="#DDE6F2" strokeWidth={4} fill="none" strokeLinecap="round" />
  </>
);
const BED_END = (
  <>
    <path d="M380 290 V208 Q380 198 390 198 Q400 198 400 208 V290Z" fill="#A56B45" />
    <circle cx={390} cy={198} r={8} fill="#C08457" />
  </>
);

/** The quilt; `body` is how much of a sleeper is under it (0 = flat). */
export const Quilt = ({ body = 0, from = 208, breath = 0 }: { body?: number; from?: number; breath?: number }) => {
  const h = 222 - body * (26 + breath * 2.5);
  return (
    <>
      <path d={`M${from} 226 Q${from + 4} ${h} ${from + 40} ${h} C${from + 90} ${h - 3} 330 ${mix(222, 206, body)} 356 ${mix(222, 212, body)} Q386 216 386 230 V262 Q296 272 ${from} 262Z`} fill="#6C8CE8" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Star x={from + 38 + i * 46} y={mix(240, 230 + i * 3, body)} r={7} fill="#FFE169" />
          <circle cx={from + 60 + i * 42} cy={252} r={4} fill="#A9BEF7" />
        </g>
      ))}
      <path d={`M${from} 226 Q${from + 4} ${h} ${from + 34} ${h} L${from + 28} ${h + 11} Q${from + 14} ${h + 12} ${from + 13} 262 L${from} 262Z`} fill="#DCE6FF" />
    </>
  );
};

const LAMP = (on: number) => (
  <>
    <rect x={92} y={228} width={48} height={8} rx={4} fill="#A56B45" />
    <path d="M98 236 H134 V290 H98Z" fill="#C08457" />
    <rect x={103} y={242} width={26} height={18} rx={4} fill="#A56B45" />
    <circle cx={116} cy={251} r={2.6} fill="#FFE169" />
    <path d="M116 228 V206" stroke="#FFFFFF" strokeWidth={6} />
    <ellipse cx={116} cy={228} rx={12} ry={4} fill="#FFFFFF" />
    <path d="M104 180 H128 L138 208 H94Z" fill={on > 0.5 ? "#FFE08A" : "#C9A8A0"} />
  </>
);

/** The window over the bed: `open` slides the curtains apart. */
export const RoomWindow = ({ open, t, day = false }: { open: number; t: number; day?: boolean }) => {
  const w = mix(54, 17, open);
  const wave = swing(t, 3) * 1.5;
  return (
    <>
      <rect x={236} y={42} width={104} height={104} rx={8} fill="#FFFFFF" />
      <rect x={243} y={49} width={90} height={90} rx={4} fill={day ? "#BFE8FF" : "#27356F"} />
      {day && (
        <>
          <Sun x={306} y={78} r={13} t={t} />
          <path d="M243 122 Q270 104 296 118 T333 112 V135 Q333 139 329 139 H247 Q243 139 243 135Z" fill="#A9E09A" />
        </>
      )}
      {!day && ([[256, 64, 4], [262, 104, 3], [274, 80, 2.5], [322, 118, 4], [296, 122, 3], [286, 60, 3], [324, 58, 2.5]] as const).map(([x, y, r], i) => (
        <Star key={x} x={x} y={y} r={r} opacity={0.65 + 0.35 * swing(t, 2, i * 0.6)} />
      ))}
      {!day && <Moon x={300} y={88} r={15} />}
      <path d="M288 49 V139 M243 104 H333" stroke="#FFFFFF" strokeWidth={4} opacity={0.9} />
      {[0, 1].map((side) => {
        const at = side ? 346 : 230;
        const d = side ? -1 : 1;
        return (
          <g key={side}>
            <path d={`M${at} 40 H${at + d * w * 1.08} Q${at + d * (w * 0.9 + wave)} 96 ${at + d * w * 1.05} 152 H${at - d * 3} Z`} fill="#F58FA6" />
            {[0.3, 0.62].map((k) => (
              <path key={k} d={`M${at + d * w * k} 42 Q${at + d * (w * k * 0.9 + wave)} 98 ${at + d * w * k} 151`} stroke="#E0708B" strokeWidth={3} fill="none" />
            ))}
          </g>
        );
      })}
      <path d="M222 38 H354" stroke="#A56B45" strokeWidth={7} strokeLinecap="round" />
    </>
  );
};

/** The door on the right, opening into the lit hall. */
const HallDoor = ({ open }: { open: number }) => (
  <>
    <rect x={410} y={78} width={66} height={176} rx={5} fill="#A56B45" />
    <rect x={416} y={84} width={54} height={170} fill="#FFE9A8" />
    <path d={`M470 84 H${mix(416, 458, open)} V${mix(254, 262, open)} H470Z`} fill="#D39A6A" />
    {open < 0.6 && <circle cx={mix(424, 460, open)} cy={172} r={4} fill="#FFD23F" />}
  </>
);
const HallLight = ({ open }: { open: number }) =>
  open > 0.02 ? <path d={`M${mix(470, 414, open)} 256 H470 L${mix(440, 400, open)} 320 H${mix(420, 180, open)}Z`} fill="#FFF0B0" opacity={0.4 * open} /> : null;

interface RoomState {
  t: number;
  /** Lamp on, 0 to 1. */
  lamp?: number;
  curtain?: number;
  /** Sunshine outside the window. */
  day?: boolean;
  door?: number;
  /** How dark the room around the bed is. */
  dark?: number;
  /** Over the shaded room, before the bed. */
  shadows?: ReactNode;
  /** Whoever is in bed, over the mattress and under the quilt. */
  bed?: ReactNode;
  quilt?: ReactNode;
  children?: ReactNode;
}

export function Bedroom({ t, lamp = 0, curtain = 0, day, door = 0, dark = 0, shadows, bed, quilt, children }: RoomState) {
  return (
    <>
      {WALLS}
      <RoomWindow open={curtain} t={t} day={day} />
      <HallDoor open={door} />
      {COAT_STAND}
      {LAMP(lamp)}
      {lamp > 0 && <circle cx={116} cy={196} r={70 + swing(t, 4) * 2} fill="#FFF0A8" opacity={0.28 * lamp} />}
      {lamp > 0 && <circle cx={116} cy={196} r={120} fill="#FFF0A8" opacity={0.16 * lamp} />}
      <Shade a={dark} />
      {door > 0 && <HallDoor open={door} />}
      <HallLight open={door} />
      {shadows}
      <g>
        {BED_BACK}
        {bed}
        {quilt ?? <Quilt />}
        {BED_END}
      </g>
      {children}
    </>
  );
}

/** A band of moonlight from the window down over the bed. */
export const Moonbeam = ({ a }: { a: number }) => (a > 0 ? <path d="M250 140 H328 L372 292 H150Z" fill="#DDE8FF" opacity={0.26 * a} /> : null);

/** Little Bear lying down: his head on the pillow, the rest is under the quilt. */
export const Lying = ({ t, face, asleep }: { t: number; face: "hug" | "smile"; asleep: number }) => (
  <g transform={`translate(${208} ${186 + swing(t, 4) * 0.8}) rotate(${-14 + swing(t, 4)}) scale(0.68)`}>
    <Head look={CAST.bearPyjamas} face={asleep > 0.5 ? "hug" : face} shut={asleep > 0.2 && asleep <= 0.5} />
  </g>
);

// --- The five shots ----------------------------------------------------------------------

/** Evening: the house under the moon, then Little Bear carries his teddy to bed. */
function toBed(t0: number): ReactNode {
  if (t0 < 2.4) {
    return (
      <Camera x={mix(240, 206, ease(t0, 0.5, 2.4))} y={mix(160, 209, ease(t0, 0.5, 2.4))} z={mix(1, 3.4, ease(t0, 0.5, 2.4) ** 2)}>
        <Outside t={t0} />
      </Camera>
    );
  }
  const t = t0 - 2.4;
  const teddy = <Teddy x={2} y={-14} s={0.95} r={8} />;
  const jump = ease(t, 1.75, 2.35);
  const inBed = t > 2.35;
  const yawn = hop(t, 3, 4.3);
  return (
    <Camera x={mix(270, 236, ease(t, 0.4, 3))} y={mix(170, 190, ease(t, 0.4, 3))} z={mix(1, 1.28, ease(t, 0.4, 3))}>
      <Bedroom
        t={t}
        lamp={1}
        door={1 - ease(t, 1.2, 2.2)}
        bed={
          inBed && (
            <Person
              who="bearPyjamas"
              x={236}
              y={252}
              s={0.66}
              legs={TUCKED}
              face={yawn > 0.25 ? "hug" : "smile"}
              talk={yawn > 0.25 ? yawn : 0}
              shut={blink(t)}
              tilt={-yawn * 9 + swing(t, 3) * 2}
              back={mixLimb([-22, -56, -6], [-6, -118, -14], yawn)}
              front={[24, -66, 8]}
              hold={teddy}
            />
          )
        }
        quilt={<Quilt body={ease(t, 2.2, 2.8) * 0.8} from={222} />}
      >
        {!inBed &&
          (t < 1.75 ? (
            <Walker who="bearPyjamas" t={t} t1={1.75} from={436} to={296} y={296} s={0.66} flip face="smile" front={[24, -66, 8]} hold={teddy} />
          ) : (
            <Person who="bearPyjamas" x={mix(296, 236, jump)} y={mix(296, 252, jump) - hop(t, 1.75, 2.35) * 34} s={0.66} flip face="joy" legs={walk(0.2).legs} front={[24, -66, 8]} hold={teddy} />
          ))}
      </Bedroom>
    </Camera>
  );
}

/** What the coat stand and the tree outside turn into when it is dark. */
const SpookyShadow = ({ t, a }: { t: number; a: number }) => (
  <g opacity={a * 0.82} transform={`translate(${swing(t, 3.4) * 3} 0)`}>
    <path
      d={`M326 264 Q318 176 338 140 Q340 ${114 + swing(t, 2.6) * 2} 326 112 Q334 104 346 104 Q346 78 369 78 Q392 78 392 104 Q404 104 412 112 Q398 ${114 + swing(t, 2.6) * 2} 400 140 Q420 176 412 264Z`}
      fill="#15164A"
    />
    {[359, 381].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={126} rx={7} ry={blink(t, 1.2) ? 1 : 7} fill="#F6EEC0" />
        {!blink(t, 1.2) && <circle cx={x - 2.5} cy={127} r={3} fill="#15164A" />}
      </g>
    ))}
  </g>
);

/** Click: the lamp goes off, and the corner of the room looks like someone. */
function lightsOff(t: number): ReactNode {
  const off = ease(t, 0.7, 1);
  const up = ease(t, 1.1, 1.7);
  const shiver = up * swing(t, 0.16) * 0.9;
  const look = t < 1.7 ? 0 : t < 2.9 ? 0.9 : t < 3.8 ? -0.7 : 0.9;
  return (
    <Camera x={mix(240, 272, ease(t, 1, 3.4))} y={mix(170, 178, ease(t, 1, 3.4))} z={mix(1.1, 1.45, ease(t, 1, 3.4))}>
      <Bedroom
        t={t}
        lamp={1 - off}
        dark={0.74 * off}
        shadows={<SpookyShadow t={t} a={ease(t, 1.1, 1.8)} />}
        bed={
          <Person
            who="bearPyjamas"
            x={226 + shiver}
            y={mix(258, 254, up)}
            s={0.66}
            legs={TUCKED}
            face={off > 0.5 ? (t > 2.9 && t < 3.8 ? "o" : "worried") : "smile"}
            gaze={[look, 0]}
            shut={blink(t, 0.6)}
            lean={-5 * up}
            tilt={look * 3}
          />
        }
        quilt={
          <>
            <Quilt body={0.85} from={214} />
            {/* Both hands pull the quilt up to his chin. */}
            <path d={`M${200 + shiver} 262 Q196 ${mix(224, 201, up)} ${208 + shiver} ${mix(222, 199, up)} Q230 ${mix(228, 207, up)} ${254 + shiver} ${mix(222, 199, up)} Q270 212 268 262Z`} fill="#DCE6FF" />
            {[212, 250].map((x) => (
              <circle key={x} cx={x + shiver} cy={mix(224, 202, up)} r={6} fill="#C98A58" />
            ))}
          </>
        }
      >
        <Shade a={0.3 * off} />
      </Bedroom>
    </Camera>
  );
}

/** The door opens, warm light falls in, and Mum comes to hold him. */
function mumHugs(t: number): ReactNode {
  const door = ease(t, 0.1, 0.9);
  if (t < 2.5) {
    return (
      <Camera x={mix(300, 270, ease(t, 0.4, 2.4))} y={176} z={1.12}>
        <Bedroom
          t={t}
          door={door}
          dark={mix(0.74, 0.46, door)}
          shadows={<SpookyShadow t={t} a={1 - ease(t, 0.3, 0.9)} />}
          bed={<Person who="bearPyjamas" x={232} y={254} s={0.66} legs={TUCKED} face={t > 0.9 ? "smile" : "worried"} gaze={[0.9, -0.1]} front={mixLimb([20, -48, 4], [44, -88, 6], ease(t, 1.2, 1.9))} />}
          quilt={<Quilt body={0.8} from={216} />}
        >
          <Shade a={0.12} />
          {t > 0.5 && <Walker who="bearMum" t={t} t0={0.5} t1={2.5} from={444} to={318} y={300} s={0.76} flip face="soft" pace={1.1} />}
        </Bedroom>
      </Camera>
    );
  }
  const h = t - 2.5;
  const rock = swing(h, 3.2) * 2;
  const hug = ease(h, 0, 0.5);
  return (
    <Camera x={250} y={mix(182, 176, ease(h, 0, 2))} z={mix(1.5, 1.72, ease(h, 0, 2.5))}>
      <Bedroom
        t={t}
        door={1}
        dark={0.44}
        quilt={<Quilt body={0.6} from={222} />}
        bed={
          <g transform={`rotate(${rock} 250 262)`}>
            {/* Mum sits on the edge of the bed, both arms round him. */}
            <Person who="bearMum" x={293} y={284} s={0.76} flip face="hug" talk={talking(h, 0.6, 2.6)} lean={5} tilt={10} reachBack={[232, 214, 10]} front={[20, -90, 4]} legs={TUCKED} />
            <Person who="bearPyjamas" x={234} y={262} s={0.66} legs={TUCKED} face="hug" lean={8} tilt={10} back={[24, -70, -4]} front={[36, -78, -4]} />
            <path d={`M302 182 Q286 ${mix(204, 222, hug)} ${mix(270, 224, hug)} ${mix(210, 220, hug)}`} stroke="#EE6F93" strokeWidth={13} fill="none" strokeLinecap="round" />
            <circle cx={mix(270, 222, hug)} cy={mix(210, 220, hug)} r={6.5} fill="#B97B4B" />
          </g>
        }
      >
        <Hearts t={h - 0.6} x={256} y={118} />
      </Bedroom>
    </Camera>
  );
}

/** Mum draws the curtains: the dark outside is full of light, and the monster is a coat. */
function curtains(t: number): ReactNode {
  const open = ease(t, 0.9, 2.1);
  const zoom = ease(t, 2, 3.6);
  const shoot = (t - 3.2) % 5;
  return (
    <Camera x={mix(270, 280, zoom)} y={mix(170, 134, zoom)} z={mix(1.15, 1.5, zoom)}>
      <Bedroom
        t={t}
        curtain={open}
        dark={mix(0.66, 0.42, open)}
        shadows={
          <>
            {/* The window is the bright spot of the room. */}
            {open > 0 && (
              <g opacity={open}>
                <RoomWindow open={open} t={t} />
                {shoot > 0 && shoot < 0.7 && <path d={`M${330 - shoot * 90} ${56 + shoot * 34} l22 -8`} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />}
              </g>
            )}
            <Moonbeam a={open} />
          </>
        }
        bed={
          <Person
            who="bearPyjamas"
            x={206}
            y={256 - Math.abs(swing(t, 1.2)) * 3 * ease(t, 2, 2.4)}
            s={0.66}
            legs={TUCKED}
            face={open > 0.4 ? "joy" : "smile"}
            tilt={-8 * open}
            gaze={[0.9, -0.9]}
            front={mixLimb([22, -52, 4], [52, -128, 6], ease(t, 1.8, 2.4))}
            back={[-24, -54, -5]}
          />
        }
        quilt={<Quilt body={0.55} from={210} />}
      >
        <Shade a={0.08} />
        <Person
          who="bearMum"
          x={mix(318, 364, open)}
          y={302}
          s={0.76}
          flip
          face="smile"
          talk={talking(t, 2.4, 4)}
          shut={blink(t, 1)}
          reachBack={mixLimb([284, 124, 5], [334, 104, 8], open)}
          front={[22, -80, 5]}
        />
      </Bedroom>
    </Camera>
  );
}

export const Zs = ({ t }: { t: number }) =>
  [0, 1, 2].map((i) => {
    const k = (t / 3.6 + i / 3) % 1;
    return (
      <text key={i} x={250 + k * 34 + swing(t, 2, i) * 3} y={166 - k * 60} fontSize={12 + k * 14} fontWeight={900} fill="#FFFFFF" opacity={Math.sin(k * Math.PI) * 0.9}>
        z
      </text>
    );
  });

/** Moonlight on the quilt, teddy in his arm, fast asleep. */
function asleep(t: number): ReactNode {
  const close = ease(t, 0.8, 5);
  const sleep = ease(t, 1, 1.8);
  return (
    <Camera x={mix(262, 232, close)} y={mix(168, 196, close)} z={mix(1.12, 1.75, close)}>
      <Bedroom
        t={t}
        curtain={1}
        dark={0.5}
        shadows={
          <>
            <RoomWindow open={1} t={t} />
            <Moonbeam a={1} />
          </>
        }
        bed={<Lying t={t} face="smile" asleep={sleep} />}
        quilt={
          <>
            <Quilt body={1} from={210} breath={swing(t, 4)} />
            <g transform={`translate(0 ${-swing(t, 4) * 1.2})`}>
              <Teddy x={270} y={198} s={0.92} r={16} />
              <path d="M234 224 Q254 231 275 216" stroke="#7FC4F8" strokeWidth={12} fill="none" strokeLinecap="round" />
              <circle cx={278} cy={214} r={6.5} fill="#C98A58" />
            </g>
          </>
        }
      >
        <Shade a={0.1} />
        {t > 1.8 && <Zs t={t - 1.8} />}
      </Bedroom>
    </Camera>
  );
}

export const DARK_SHOTS: Shot[] = [
  { min: 6.8, draw: toBed },
  { min: 5, draw: lightsOff },
  { min: 6, draw: mumHugs },
  { min: 5.5, draw: curtains },
  { min: 6, draw: asleep },
];
