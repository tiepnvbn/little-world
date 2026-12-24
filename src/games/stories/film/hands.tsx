/** "Mèo con rửa tay": muddy paws, supper, and the washbasin in between. */
import type { ReactNode } from "react";
import { Person } from "@/games/shared/action-pic/people";
import { Ball } from "@/games/shared/action-pic/props";
import { Camera, H, Star, TUCKED, W, Walker, blink, ease, hop, mix, mixLimb, swing, talking, type Shot } from "./kit";
import { Dining, Table, Under, Yard } from "./sets";

const S = 0.7;
const FLOOR = 292;
const MUD = "#7B5233";

const Puddle = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x - 50} ${y} q-6 -10 14 -11 q8 -8 28 -5 q22 -6 32 3 q26 0 24 10 q-4 11 -30 10 q-20 6 -40 0 q-26 2 -28 -7z`} fill="#8A5F3C" />
    <ellipse cx={x - 8} cy={y - 5} rx={18} ry={3} fill="#A97B52" />
  </>
);

const Spots = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g fill={MUD} opacity={k}>
    <ellipse cx={x - 8} cy={y} rx={5} ry={4} />
    <circle cx={x + 7} cy={y + 9} r={3.4} />
    <circle cx={x + 1} cy={y - 12} r={2.6} />
  </g>
);

/** A small green germ that wobbles and pulls a cheeky face. */
const Germ = ({ x, y, s = 1, t, c = "#8BC34A" }: { x: number; y: number; s?: number; t: number; c?: string }) => (
  <g transform={`translate(${x} ${y + swing(t, 0.9, x) * 2}) rotate(${swing(t, 1.3, y) * 12}) scale(${s})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M0 -9 V-15" transform={`rotate(${a})`} stroke={c} strokeWidth={4} strokeLinecap="round" />
    ))}
    <circle r={11} fill={c} />
    <circle cx={-4} cy={-2} r={2.8} fill="#FFFFFF" />
    <circle cx={4} cy={-2} r={2.8} fill="#FFFFFF" />
    <circle cx={-3.4} cy={-1.6} r={1.4} fill="#2F4A1E" />
    <circle cx={4.6} cy={-1.6} r={1.4} fill="#2F4A1E" />
    <path d="M-4 4 q4 4 8 0" stroke="#2F4A1E" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </g>
);

/** The ball bounces into a puddle; she picks it up, and look at those paws. */
function ballInMud(t: number): ReactNode {
  const roll = ease(t, 0.9, 2.2);
  const lift = ease(t, 3.2, 3.8);
  const dirty = t > 3;
  const walked = ease(t, 1.7, 2.7);
  const x = mix(150, 238, walked);
  const bx = t < 0.9 ? 190 : mix(190, 286, roll);
  const by = t < 0.9 ? 262 - hop(t, 0.1, 0.9) * 70 : 282 - Math.abs(Math.cos(roll * Math.PI * 1.5)) * 34 * (1 - roll);
  return (
    <Camera x={mix(230, 256, ease(t, 2.6, 4))} y={mix(170, 208, ease(t, 2.6, 4))} z={mix(1.05, 1.65, ease(t, 2.6, 4))}>
      <Yard t={t}>
        <Puddle x={300} y={294} />
        <Under x={x} />
        {!dirty && (
          <>
            <Ball x={bx} y={by} r={14} />
            {t < 1.7 ? (
              <Person who="kitten" x={150} y={FLOOR} s={S} face="joy" wag={swing(t, 1.4) * 8} front={mixLimb([30, -58, 6], [36, -112, 8], hop(t, 0, 0.8))} back={[-30, -88, -8]} />
            ) : (
              <Walker who="kitten" t={t} t0={1.7} t1={2.7} from={150} to={238} y={FLOOR} s={S} pace={2.2} face="joy" wag={swing(t, 1) * 8} lean={ease(t, 2.6, 3) * 22} />
            )}
          </>
        )}
        {dirty && (
          <>
            <Person
              who="kitten"
              x={238}
              y={FLOOR}
              s={S}
              hands={MUD}
              lean={mix(24, 0, lift)}
              face={t > 4.4 ? "o" : "smile"}
              tilt={t > 4.4 ? 8 : 0}
              gaze={t > 4.4 ? [0.3, 0.9] : undefined}
              wag={swing(t, 1.6) * 6}
              bothInFront
              front={mixLimb([54, -14, 4], [30, -70, 8], lift)}
              back={mixLimb([44, -10, -4], [-4, -66, -10], lift)}
              hold={<g transform={`translate(${mix(4, -18, lift)} ${mix(2, -2, lift)})`}><Ball x={0} y={0} r={19} /><Spots x={0} y={0} /></g>}
            />
            <Spots x={236} y={246} k={lift} />
            {t < 3.7 && [0, 1, 2, 3].map((i) => <circle key={i} cx={290 + (i - 1.5) * 22 * ease(t, 3, 3.5)} cy={284 - hop(t, 3, 3.7) * (18 + (i % 2) * 10)} r={3.4} fill={MUD} />)}
          </>
        )}
      </Yard>
    </Camera>
  );
}

const Gran = ({ t, x = 312, ...rest }: { t: number; x?: number } & Partial<Parameters<typeof Person>[0]>) => (
  <Person who="catGran" x={x} y={302} s={0.72} flip face="smile" shut={blink(t, 1.2)} {...rest} />
);

/** Supper smells good, and she runs straight to the table. */
function toTable(t: number): ReactNode {
  const seated = t > 1.7;
  const grab = ease(t, 2.3, 3);
  return (
    <Camera x={mix(240, 214, ease(t, 1.4, 3))} y={mix(165, 180, ease(t, 1.4, 3))} z={mix(1.05, 1.45, ease(t, 1.4, 3))}>
      <Dining>
        <Gran t={t} front={[34, -90, 8]} gaze={[0.8, 0.3]} face={t > 2.6 ? "o" : "smile"} />
        {seated ? (
          <Person who="kitten" x={178} y={254 - hop(t, 1.7, 2.1) * 16} s={S} legs={TUCKED} face="joy" hands={MUD} lean={grab * 6} wag={0} front={mixLimb([26, -70, 6], [24, -62, 6], grab)} back={mixLimb([-26, -70, -6], [-10, -62, -6], grab)} />
        ) : (
          <Walker who="kitten" t={t} t1={1.7} from={20} to={150} y={FLOOR} s={S} pace={2.4} face="joy" hands={MUD} wag={swing(t, 0.8) * 9} />
        )}
      </Dining>
      <Table t={t} steam={!seated} />
      {seated && <MudHands k={grab} />}
    </Camera>
  );
}

/** Muddy paws reaching over the table's edge for the bowl. */
const MudHands = ({ k }: { k: number }) => (
  <g opacity={k > 0.1 ? 1 : 0}>
    <circle cx={mix(160, 164, k)} cy={mix(226, 214, k)} r={6.5} fill={MUD} />
    <circle cx={mix(214, 208, k)} cy={mix(226, 214, k)} r={6.5} fill={MUD} />
  </g>
);

/** Gran holds up her hand; through the magnifying glass there are germs. */
function germs(t: number): ReactNode {
  const glass = ease(t, 1.8, 2.5);
  return (
    <Camera x={mix(240, 232, ease(t, 0, 2))} y={170} z={mix(1.2, 1.3, ease(t, 0, 2))}>
      <Dining>
        <Gran t={t} x={336} face="soft" talk={talking(t, 0.3, 3)} front={mixLimb([24, -80, 5], [52, -146, 10], ease(t, 0.1, 0.6))} />
        <Person who="kitten" x={178} y={254} s={S} legs={TUCKED} face={t > 2.2 ? "worried" : "o"} hands={MUD} gaze={t > 2 ? [0.6, 0.9] : [0.9, -0.3]} shut={blink(t)} bothInFront front={[34, -76, 8]} back={[-32, -76, -8]} />
      </Dining>
      <Table t={t} steam={false} />
      {glass > 0 && (
        <g transform={`translate(${mix(202, 246, glass)} ${mix(200, 212, glass)}) scale(${glass * 0.92})`}>
          <path d="M34 34 L62 64" stroke="#8A5A3C" strokeWidth={13} strokeLinecap="round" />
          <circle r={50} fill="#FFFFFF" />
          <circle r={43} fill="#E4F6FF" />
          {/* One big paw with mud on it, and who lives there. */}
          <path d="M-26 43 Q-32 8 -18 0 V-14 a7 7 0 0 1 14 0 V-20 a7 7 0 0 1 14 0 V-14 a7 7 0 0 1 14 0 V4 Q30 20 22 40 Q0 48 -26 43Z" fill="#F7AE55" />
          <path d="M-14 12 q10 -8 20 0 q10 10 -4 14 q-20 4 -16 -14z" fill={MUD} />
          <Germ x={-20} y={-20} s={0.75} t={t} />
          <Germ x={22} y={-14} s={0.7} t={t} c="#B08BE8" />
          <Germ x={-2} y={18} s={0.85} t={t} />
          <Germ x={24} y={22} s={0.6} t={t} c="#5CC0C9" />
          <circle r={46} fill="none" stroke="#8A5A3C" strokeWidth={7} />
          <path d="M-32 -16 Q-26 -32 -10 -36" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      )}
    </Camera>
  );
}

/** The bathroom wall and floor. */
export const TILES = (
  <>
    <rect width={W} height={H} fill="#CDEFF7" />
    <path d={`${Array.from({ length: 12 }, (_, i) => `M${i * 42} 0 V250`).join(" ")} ${Array.from({ length: 6 }, (_, i) => `M0 ${i * 42 + 20} H480`).join(" ")}`} stroke="#E6F8FC" strokeWidth={4} />
    <rect y={248} width={W} height={72} fill="#8CCBDD" />
    <rect y={242} width={W} height={9} fill="#FFFFFF" />
    <rect x={262} y={36} width={96} height={104} rx={46} fill="#FFFFFF" />
    <rect x={269} y={43} width={82} height={90} rx={39} fill="#E8F8FF" />
    <path d="M286 78 L312 54 M288 102 L336 58" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
    {/* A towel on its rail. */}
    <path d="M58 104 H142" stroke="#A56B45" strokeWidth={6} strokeLinecap="round" />
    <path d="M72 104 H126 V176 H72Z" fill="#FFB35C" />
    <path d="M72 158 H126 M72 166 H126" stroke="#FFFFFF" strokeWidth={3} />
  </>
);

export const Bubble = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.75} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#9FDCF0" strokeWidth={1.5} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#FFFFFF" />
  </g>
);

/** On her step at the basin: soap, rub every finger, and off go the germs. */
function washing(t: number): ReactNode {
  const rub = swing(t, 0.6) * 5;
  const foam = ease(t, 0.8, 2);
  const rinse = ease(t, 3.8, 4.8);
  const hx = 286;
  const hy = 190;
  return (
    <Camera x={mix(240, 266, ease(t, 0.3, 2.4))} y={mix(170, 184, ease(t, 0.3, 2.4))} z={mix(1.1, 1.7, ease(t, 0.3, 2.4))}>
      {TILES}
      <path d="M176 270 H252 V312 H176Z" fill="#FFD23F" />
      <rect x={168} y={262} width={92} height={12} rx={5} fill="#FFE27A" />
      <Person
        who="kitten"
        x={214}
        y={262}
        s={S}
        face={rinse > 0.4 ? "joy" : "smile"}
        shut={blink(t)}
        gaze={[0.7, 0.8]}
        lean={7}
        wag={swing(t, 1.6) * 8}
        bothInFront
        hands={foam < 0.3 ? MUD : undefined}
        reachBack={[hx - 5 + rub, hy + 1, -8]}
        reach={[hx + 6 - rub, hy - 3, 9]}
      />
      {/* Tap and running water. */}
      <path d={`M${hx + 1} 168 V214`} stroke="#6CC5EE" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
      <path d={`M${hx - 1} ${170 + ((t * 90) % 40)} v8`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
      <path d="M336 206 V172 Q336 156 318 156 H290 V166" stroke="#A9B7C6" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={336} cy={160} r={8} fill="#FF7A59" />
      <circle cx={hx - 5 + rub} cy={hy + 1} r={6} fill={foam < 0.3 ? MUD : "#F7AE55"} />
      <g opacity={foam * (1 - rinse)}>
        {[[-13, 4, 7], [-4, -8, 8], [8, -9, 7], [15, 2, 7], [3, 7, 8]].map(([x, y, r], i) => (
          <Bubble key={i} x={hx + x + (i % 2 ? rub : -rub) * 0.5} y={hy + y} r={r} />
        ))}
      </g>
      {/* Germs tumble off into the basin. */}
      {[0, 1, 2].map((i) => {
        const k = ease(t, 1.8 + i * 0.6, 2.8 + i * 0.6);
        if (k <= 0 || k >= 1) return null;
        return <Germ key={i} x={hx + (i - 1) * 26 * k * 1.3} y={hy - Math.sin(k * Math.PI) * 30 + k * 34} s={0.6} t={t * 3} c={["#8BC34A", "#B08BE8", "#5CC0C9"][i]} />;
      })}
      <path d="M238 210 H352 Q348 248 316 250 H274 Q242 248 238 210Z" fill="#FFFFFF" />
      <rect x={232} y={203} width={126} height={12} rx={6} fill="#F1F8FC" />
      <path d="M282 250 H310 L316 306 H276Z" fill="#E2EEF5" />
      <rect x={344} y={190} width={24} height={13} rx={5} fill="#FF8FAE" />
      {[0, 1, 2, 3, 4].map((i) => {
        const k = (t / 3 + i / 5) % 1;
        return t > 1.4 ? <Bubble key={i} x={hx - 40 + i * 24 + swing(t, 2, i) * 6} y={186 - k * 110} r={(4 + (i % 3) * 2) * Math.min(1, (1 - k) * 4)} /> : null;
      })}
    </Camera>
  );
}

/** Clean paws that sparkle, and supper at last. */
function yummy(t: number): ReactNode {
  const show = 1 - ease(t, 1.6, 2.1);
  const bite = t < 2.1 ? 0 : Math.max(0, swing(t - 2.1, 1.5));
  return (
    <Camera x={mix(214, 236, ease(t, 1.6, 4))} y={mix(172, 168, ease(t, 1.6, 4))} z={mix(1.6, 1.2, ease(t, 1.6, 4))}>
      <Dining>
        <Gran t={t} face="smile" x={314} tilt={6 + swing(t, 1.6) * 3} front={mixLimb([26, -84, 6], [16, -100, 8], ease(t, 1.8, 2.4))} />
        <Person
          who="kitten"
          x={184}
          y={254}
          s={S}
          legs={TUCKED}
          face="joy"
          talk={bite > 0.75 ? 0.9 : 0}
          tilt={swing(t, 1.5) * 4}
          bothInFront
          front={mixLimb(mixLimb([40, -66, 6], [30, -100, 16], bite), [40, -98, 8], show)}
          back={mixLimb([-22, -60, -6], [-40, -98, -8], show)}
          hold={
            show < 0.4 && (
              <g transform="rotate(-38)">
                <path d="M0 4 V-18" stroke="#A9B7C6" strokeWidth={4} strokeLinecap="round" />
                <ellipse cy={-22} rx={6} ry={7.5} fill="#C3CEDA" />
                <circle cy={-24} r={5} fill="#FFFFFF" />
              </g>
            )
          }
        />
        {show > 0.1 && [[150, 170], [220, 172], [140, 188], [232, 192]].map(([x, y], i) => <Star key={i} x={x} y={y} r={6 * show * (0.6 + 0.4 * swing(t, 0.8, i * 0.3))} fill="#FFFFFF" />)}
      </Dining>
      <Table t={t} steam={false} left={mix(1, 0.45, ease(t, 2.2, 6))} />
    </Camera>
  );
}

export const HANDS_SHOTS: Shot[] = [
  { min: 5.4, draw: ballInMud },
  { min: 4.4, draw: toTable },
  { min: 5, draw: germs },
  { min: 6, draw: washing },
  { min: 5.4, draw: yummy },
];
