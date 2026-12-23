/** "Thỏ con biết chia sẻ": one red car, two friends, a sunny yard. */
import type { ReactNode } from "react";
import { Person } from "@/games/shared/action-pic/people";
import { Car, Speed } from "@/games/shared/action-pic/props";
import { Camera, Hearts, Walker, blink, ease, hop, mix, mixLimb, swing, talking, type Shot } from "./kit";
import { Balloon, Under, Yard } from "./sets";

const S = 0.7;
const FLOOR = 292;

const ToyCar = ({ x, y = FLOOR, r = 0 }: { x: number; y?: number; r?: number }) => (
  <g transform={`translate(${x} ${y - 7}) rotate(${r})`}>
    <Car x={0} y={0} s={0.46} />
  </g>
);

/** Rabbit sits on the grass and drives the car to and fro. */
const Driving = ({ x, t, face = "joy" }: { x: number; t: number; face?: "joy" | "smile" }) => {
  const at = x + 86 + swing(t, 2.2) * 14;
  return (
    <>
      <Under x={x + 20} r={46} />
      <Under x={at} r={28} />
      <Person who="rabbit" x={x} y={FLOOR} s={S} pose="sit" face={face} shut={face === "smile" && blink(t)} lean={10 + swing(t, 2.2) * 5} tilt={4} reach={[at - 14, FLOOR - 36, 5]} back={[-22, -8, -4]} />
      <ToyCar x={at} />
    </>
  );
};

/** He comes into the yard with his car held high, and sits down to play. */
function redCar(t: number): ReactNode {
  if (t < 2.6) {
    return (
      <Camera x={240} y={mix(130, 170, ease(t, 0, 2.4))} z={mix(1, 1.12, ease(t, 0, 2.4))}>
        <Yard t={t}>
          <Walker who="rabbit" t={t} t1={2.6} from={40} to={210} y={FLOOR} s={S} face="joy" front={[44, -112, 8]} back={[-22, -52, -5]} hold={<Car x={8} y={-6} s={0.6} />} />
        </Yard>
      </Camera>
    );
  }
  const h = t - 2.6;
  const puff = (h % 1.1) / 1.1;
  return (
    <Camera x={mix(240, 250, ease(h, 0, 2))} y={mix(180, 220, ease(h, 0, 2.5))} z={mix(1.3, 1.7, ease(h, 0, 2.5))}>
      <Yard t={t}>
        <Driving x={186} t={h} />
        {[0, 1].map((i) => (
          <circle key={i} cx={236 - puff * 20 - i * 10} cy={284 - puff * 10 - i * 6} r={4 + puff * 5} fill="#FFFFFF" opacity={(1 - puff) * 0.85} />
        ))}
      </Yard>
    </Camera>
  );
}

/** Squirrel stops by the tree and looks on, with nothing to play with. */
function squirrelWatches(t: number): ReactNode {
  const close = ease(t, 2, 3.4);
  const there = t > 1.7;
  return (
    <Camera x={mix(240, 268, close)} y={mix(180, 196, close)} z={mix(1.1, 1.36, close)}>
      <Yard t={t}>
        <Driving x={126} t={t} face="smile" />
        <Under x={mix(450, 340, ease(t, 0, 1.7))} />
        <Walker
          who="squirrel"
          t={t}
          t1={1.7}
          from={450}
          to={340}
          y={FLOOR}
          s={S}
          flip
          wag={swing(t, 2.6) * 4}
          face={there ? "sad" : "smile"}
          tilt={there ? 9 : 0}
          gaze={there ? [0.8, 0.7] : undefined}
          shut={blink(t, 0.4)}
          {...(there ? { bothInFront: true, front: [8, -58, 9] as const, back: [2, -56, -9] as const } : {})}
        />
        <Balloon x={312} y={118} r={32} tx={330} ty={164} thought k={ease(t, 2.3, 2.8)}>
          <Car x={0} y={16} s={0.5} />
        </Balloon>
      </Yard>
    </Camera>
  );
}

/** Rabbit gets up, walks over and holds the car out. */
function letsPlay(t: number): ReactNode {
  const offer = ease(t, 1.5, 2.2);
  const glad = t > 2.2;
  return (
    <Camera x={mix(240, 262, ease(t, 1, 2.4))} y={mix(180, 202, ease(t, 1, 2.4))} z={mix(1.12, 1.55, ease(t, 1, 2.4))}>
      <Yard t={t}>
        <Under x={mix(130, 214, ease(t, 0, 1.4))} />
        <Under x={332} />
        <Person
          who="squirrel"
          x={332}
          y={FLOOR - (glad ? hop((t - 2.2) % 1.5, 0, 0.45) * 14 : 0)}
          s={S}
          flip
          wag={glad ? swing(t, 0.8) * 9 : 0}
          face={glad ? "joy" : t > 1.4 ? "o" : "sad"}
          front={mixLimb([20, -48, 5], [32, -74, 6], ease(t, 2.3, 2.7))}
          back={mixLimb([-22, -48, -5], [-34, -98, -8], ease(t, 2.3, 2.7))}
        />
        <Walker
          who="rabbit"
          t={t}
          t1={1.4}
          from={130}
          to={214}
          y={FLOOR}
          s={S}
          face="smile"
          talk={talking(t, 1.6, 3.2)}
          shut={blink(t)}
          lean={5 * offer}
          front={mixLimb([20, -62, 6], [56, -72, 5], offer)}
          back={[-22, -50, -5]}
          hold={<Car x={6} y={-6} s={0.6} />}
        />
      </Yard>
    </Camera>
  );
}

/** They sit face to face and send the car back and forth. */
function takeTurns(t: number): ReactNode {
  const k = (1 - Math.cos((t / 1.5) * Math.PI)) / 2;
  const x = mix(212, 288, k);
  const right = Math.sin((t / 1.5) * Math.PI) > 0;
  const near = (from: number) => Math.max(0, 1 - Math.abs(x - from) / 34);
  const l = near(212);
  const r = near(288);
  return (
    <Camera x={250} y={mix(190, 212, ease(t, 0, 3))} z={mix(1.2, 1.5, ease(t, 0, 3))}>
      <Yard t={t}>
        <Under x={160} r={46} />
        <Under x={340} r={46} />
        <Person who="rabbit" x={136} y={FLOOR} s={S} pose="sit" face="joy" lean={4 + l * 14} tilt={right ? -6 : 0} reach={mixLimb([176, 226, 6], [x - 20, 262, 5], l)} back={mixLimb([-24, -8, -4], [-34, -96, -8], r)} />
        <Person who="squirrel" x={364} y={FLOOR} s={S} pose="sit" flip face="joy" lean={4 + r * 14} tilt={right ? 0 : -6} wag={swing(t, 1.5) * 6} reach={mixLimb([324, 226, 6], [x + 20, 262, 5], r)} back={mixLimb([-24, -8, -4], [-34, -96, -8], l)} />
        <Under x={x} r={26} />
        <ToyCar x={x} r={right ? -2 : 2} />
        {Math.abs(Math.sin((t / 1.5) * Math.PI)) > 0.5 && (
          <g transform={`translate(${x + (right ? -34 : 34)} 264) scale(0.42)`}>
            <Speed x={0} y={0} flip={!right} />
          </g>
        )}
      </Yard>
    </Camera>
  );
}

/** Side by side, arms round each other: both are happy. */
function bothHappy(t: number): ReactNode {
  const up = (shift: number) => hop((t + shift) % 1.6, 0, 0.5) * 10 * ease(t, 1, 1.4);
  return (
    <Camera x={240} y={mix(206, 176, ease(t, 0, 3.5))} z={mix(1.6, 1.15, ease(t, 0, 3.5))}>
      <Yard t={t}>
        <Under x={206} />
        <Under x={276} />
        <Person who="squirrel" x={276} y={FLOOR - up(0)} s={S} flip face="joy" tilt={8} wag={swing(t, 1.2) * 7} front={[34, -78, 2]} back={mixLimb([-24, -48, -5], [-42, -124 + swing(t, 0.8) * 8, -8], ease(t, 0.8, 1.3))} />
        <Person who="rabbit" x={206} y={FLOOR - up(0)} s={S} face="joy" tilt={6} front={[44, -80, 3]} back={mixLimb([-24, -48, -5], [-42, -124 - swing(t, 0.8) * 8, -8], ease(t, 0.8, 1.3))} />
        <ToyCar x={240} y={308} />
        <Hearts t={t - 0.6} x={240} y={150} n={4} />
      </Yard>
    </Camera>
  );
}

export const SHARE_SHOTS: Shot[] = [
  { min: 6, draw: redCar },
  { min: 5.4, draw: squirrelWatches },
  { min: 4.8, draw: letsPlay },
  { min: 5.6, draw: takeTurns },
  { min: 5, draw: bothHappy },
];
