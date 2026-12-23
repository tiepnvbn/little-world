/** "Gấu Nhỏ đi khám bệnh": a cough at home, the clinic, and well again. */
import type { ReactNode } from "react";
import { CAST, Head, Person } from "@/games/shared/action-pic/people";
import { Ball, Heart, Tree } from "@/games/shared/action-pic/props";
import { Bedroom, Quilt } from "./dark";
import { Camera, H, Hearts, Star, TUCKED, W, Walker, blink, ease, hop, mix, mixLimb, swing, talking, walk, type Shot } from "./kit";
import { Balloon, Cloud, Flower, Sun, Under, Yard } from "./sets";

const KID = 0.66;
const TALL = 0.76;

/** The warm red of a fever over his cheeks. */
const Fever = ({ x, y, a = 0.5 }: { x: number; y: number; a?: number }) => (
  <g opacity={a} fill="#FF5A4E">
    <ellipse cx={x - 13} cy={y} rx={8} ry={5} />
    <ellipse cx={x + 21} cy={y} rx={8} ry={5} />
  </g>
);

/** Morning in the bedroom: he coughs, and Mum feels his forehead. */
function cough(t: number): ReactNode {
  const c = Math.max(hop(t, 1, 1.35), hop(t, 1.6, 1.95), hop((t - 4.6) % 2.6, 0, 0.35));
  const feel = ease(t, 2.6, 3.2);
  return (
    <Camera x={250} y={mix(165, 182, ease(t, 0.5, 3))} z={mix(1.05, 1.42, ease(t, 0.5, 3))}>
      <Bedroom
        t={t}
        day
        curtain={1}
        door={1}
        bed={
          <>
            <Person
              who="bearPyjamas"
              x={222}
              y={254}
              s={KID}
              legs={TUCKED}
              face={c > 0.2 ? "hug" : "sad"}
              talk={c}
              shut={blink(t)}
              lean={c * 12}
              tilt={c * 8 - 4}
              front={mixLimb([20, -52, 5], [22, -92, 16], ease(t, 0.7, 1) * (1 - ease(t, 2.1, 2.5)))}
            />
            {c < 0.2 && <Fever x={222} y={168} />}
          </>
        }
        quilt={<Quilt body={0.8} from={212} />}
      >
        {c > 0.1 && [0, 1, 2].map((i) => <circle key={i} cx={262 + c * 14 + i * 9} cy={176 - i * 7} r={3 + c * 3} fill="#FFFFFF" opacity={c * 0.9} />)}
        <Walker who="bearMum" t={t} t0={0.8} t1={2.6} from={440} to={302} y={302} s={TALL} pace={1.1} flip face="worried" {...(t > 2.6 ? { lean: 8 * feel, reach: mixLimb([290, 230, 5], [240, 144, 10], feel) } : {})} />
      </Bedroom>
    </Camera>
  );
}

const CLINIC = (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    <path d="M0 200 Q120 160 260 190 T480 180 V320 H0Z" fill="#BFE9A9" />
    <Tree x={60} y={236} s={1.3} />
    <Tree x={130} y={232} s={0.9} />
    <rect x={218} y={100} width={230} height={160} rx={8} fill="#FFFFFF" />
    <rect x={218} y={226} width={230} height={34} fill="#BFE6EE" />
    <rect x={206} y={86} width={254} height={22} rx={8} fill="#4FB9C9" />
    <circle cx={332} cy={74} r={29} fill="#FFFFFF" />
    <circle cx={332} cy={74} r={24} fill="#FF6B6B" />
    <path d="M332 60 V88 M318 74 H346" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
    {[236, 396].map((x) => (
      <g key={x}>
        <rect x={x} y={134} width={36} height={44} rx={6} fill="#4FB9C9" />
        <rect x={x + 4} y={138} width={28} height={36} rx={4} fill="#DDF5FA" />
        <path d={`M${x + 18} 138 V174`} stroke="#4FB9C9" strokeWidth={3} />
        <path d={`M${x - 2} 178 h40 v8 h-40z`} fill="#A56B45" />
        <circle cx={x + 6} cy={176} r={5} fill="#FF8FAE" />
        <circle cx={x + 18} cy={175} r={5} fill="#FFD23F" />
        <circle cx={x + 30} cy={176} r={5} fill="#FF8FAE" />
      </g>
    ))}
    <path d="M0 260 H480 V320 H0Z" fill="#98D882" />
    <path d="M0 278 H480 V308 H0Z" fill="#EFE3CF" />
    <path d="M296 260 H368 L380 280 H284Z" fill="#EFE3CF" />
  </>
);

/** Hand in hand up to the clinic; the glass doors slide open. */
function toClinic(t: number): ReactNode {
  const k = Math.min(1, t / 3);
  const going = k < 1;
  const x = mix(60, 268, k);
  const open = ease(t, 2, 2.9);
  const kid = walk(t * 1.6);
  const mum = walk(t * 1.15, true);
  const hold: [number, number] = [x - 24, 236];
  return (
    <Camera x={mix(200, 280, ease(t, 0.4, 3))} y={mix(150, 176, ease(t, 0.4, 3))} z={mix(1.05, 1.3, ease(t, 0.4, 3))}>
      {CLINIC}
      <Sun x={70} y={48} t={t} />
      <Cloud x={160 + t * 3} y={48} s={0.8} />
      <rect x={294} y={146} width={76} height={114} rx={5} fill="#4FB9C9" />
      <rect x={300} y={152} width={64} height={108} fill="#FFF4D6" />
      <path d="M300 236 H364 V260 H300Z" fill="#E3B27E" />
      <circle cx={332} cy={186} r={11} fill="#FF9DB0" />
      <Heart x={332} y={186} s={0.7} />
      <rect x={mix(300, 274, open)} y={152} width={32} height={108} fill="#C9F0F7" opacity={mix(0.95, 0.15, open)} />
      <rect x={mix(332, 358, open)} y={152} width={32} height={108} fill="#C9F0F7" opacity={mix(0.95, 0.15, open)} />
      <Under x={x} y={298} />
      <Under x={x - 56} y={298} />
      <Person who="bearMum" x={x} y={296 + (going ? mum.bob : 0)} s={TALL} face="soft" {...(going ? { legs: mum.legs, front: mum.front } : { front: mixLimb([20, -80, 5], [46, -122, 8], open) })} shut={blink(t)} reachBack={[hold[0], hold[1], -5]} />
      <Person who="bear" x={x - 56} y={298 + (going ? kid.bob : 0)} s={KID} face={t > 3 ? "o" : "sad"} {...(going ? { legs: kid.legs, back: kid.back } : {})} tilt={t > 3 ? -8 : 6} gaze={t > 3 ? [0.6, -0.8] : undefined} reach={[hold[0], hold[1], 5]} />
    </Camera>
  );
}

const SURGERY = (
  <>
    <rect width={W} height={250} fill="#C6EAF0" />
    <rect y={196} width={W} height={54} fill="#A9DBE6" />
    <rect y={192} width={W} height={6} fill="#FFFFFF" />
    <rect y={248} width={W} height={72} fill="#F0DDBE" />
    <rect y={244} width={W} height={8} fill="#FFFFFF" />
    {/* A height chart with a giraffe's neck, an eye chart, and a cupboard. */}
    <rect x={98} y={46} width={34} height={146} rx={6} fill="#FFFFFF" />
    <path d="M108 188 V88 q0 -14 14 -14 h4 v114z" fill="#FFD23F" />
    <ellipse cx={121} cy={72} rx={13} ry={9} fill="#FFD23F" />
    <circle cx={118} cy={70} r={2} fill="#4A2C20" />
    <path d="M112 64 v-9 M120 63 v-9" stroke="#C98A3A" strokeWidth={3} strokeLinecap="round" />
    <circle cx={116} cy={104} r={4} fill="#E0962F" />
    <circle cx={121} cy={126} r={5} fill="#E0962F" />
    <circle cx={115} cy={150} r={4} fill="#E0962F" />
    <rect x={12} y={66} width={72} height={70} rx={6} fill="#FFFFFF" />
    <Heart x={48} y={86} s={1} />
    <circle cx={30} cy={114} r={7} fill="#4DB6E8" />
    <path d="M48 106 l8 14 h-16z" fill="#5CC98B" />
    <rect x={60} y={107} width={13} height={13} rx={2} fill="#FFB35C" />
    <rect x={376} y={52} width={92} height={90} rx={8} fill="#FFFFFF" />
    <path d="M376 97 H468 M422 52 V142" stroke="#BFE6EE" strokeWidth={4} />
    <rect x={388} y={72} width={10} height={24} rx={3} fill="#FF8FAE" />
    <rect x={402} y={78} width={12} height={18} rx={3} fill="#FFD23F" />
    <rect x={432} y={74} width={12} height={22} rx={3} fill="#5CC98B" />
    <rect x={390} y={118} width={20} height={22} rx={3} fill="#4DB6E8" />
    <rect x={432} y={122} width={24} height={18} rx={3} fill="#FFB35C" />
  </>
);

const COUCH = (
  <>
    <path d="M152 246 V296 M284 246 V296" stroke="#8FB4C2" strokeWidth={9} strokeLinecap="round" />
    <rect x={136} y={232} width={164} height={18} rx={9} fill="#5CC0C9" />
    <rect x={136} y={228} width={164} height={9} rx={4.5} fill="#FFFFFF" />
  </>
);

/** Legs hanging over the edge of the couch, swinging a little. */
const dangling = (t: number): Parameters<typeof Person>[0]["legs"] => {
  const s = swing(t, 1.8) * 5;
  return [[[4, -46], [24, -46], [26 + s, -14]], [[12, -44], [34, -44], [38 - s, -12]]];
};

const Surgery = ({ children }: { children: ReactNode }) => (
  <>
    {SURGERY}
    <Person who="bearMum" x={144} y={298} s={TALL} face="soft" front={[22, -92, 8]} back={[-14, -90, -8]} />
    {COUCH}
    {children}
  </>
);

const Doctor = ({ t, x, ...rest }: { t: number; x: number } & Partial<Parameters<typeof Person>[0]>) => (
  <Person who="pandaDoctor" x={x} y={302} s={TALL} flip face="smile" shut={blink(t, 1)} {...rest} />
);

/** Thump, thump: the stethoscope on his chest, and the heart it hears. */
function heartbeat(t: number): ReactNode {
  const on = ease(t, 0.9, 1.6);
  const beat = Math.max(hop((t - 1.8) % 1, 0, 0.22), hop((t - 1.8) % 1, 0.28, 0.5) * 0.7);
  const px = mix(286, 222, on);
  const py = mix(214, 208, on);
  return (
    <Camera x={mix(240, 256, ease(t, 0.5, 2.2))} y={mix(168, 176, ease(t, 0.5, 2.2))} z={mix(1.05, 1.42, ease(t, 0.5, 2.2))}>
      <Surgery>
        <Person who="bear" x={208} y={262} s={KID} legs={dangling(t)} face={t > 2 ? "smile" : "o"} shut={blink(t)} gaze={t > 1 ? [0.3, 0.8] : [0.8, 0]} back={[-26, -46, -5]} front={[14, -40, 5]} />
        <Doctor t={t} x={320} lean={5 * on} gaze={[0.6, 0.4]} reach={[px + 8, py, 6]} />
        <path d={`M306 176 Q300 ${214 + swing(t, 2) * 2} 284 226 Q250 244 ${px + 2} ${py + 3}`} stroke="#3F5B8C" strokeWidth={3.6} fill="none" strokeLinecap="round" />
        <path d="M304 178 Q318 192 334 178" stroke="#3F5B8C" strokeWidth={3.6} fill="none" strokeLinecap="round" />
        <circle cx={px} cy={py} r={7} fill="#A9B7C6" />
        <circle cx={px} cy={py} r={4} fill="#E6EDF4" />
        <Balloon x={264} y={102} r={31} tx={228} ty={150} thought k={ease(t, 1.7, 2.1)}>
          <g transform={`scale(${1 + beat * 0.28})`}>
            <Heart x={0} y={0} s={1.7} />
          </g>
          {beat > 0.3 && <path d="M-28 -8 q-6 8 0 16 M28 -8 q6 8 0 16" stroke="#FF9DB0" strokeWidth={3.5} fill="none" strokeLinecap="round" />}
        </Balloon>
      </Surgery>
    </Camera>
  );
}

/** The thermometer in his mouth: he sits still, and nothing hurts. */
function temperature(t: number): ReactNode {
  const put = ease(t, 0.7, 1.4) * (1 - ease(t, 4.4, 4.9));
  const rise = ease(t, 1.5, 3);
  const tipX = mix(262, 226, put);
  const tipY = mix(206, 182, put);
  return (
    <Camera x={246} y={mix(172, 178, ease(t, 0, 1.6))} z={mix(1.2, 1.52, ease(t, 0, 1.6))}>
      <Surgery>
        <Person who="bear" x={208} y={262} s={KID} legs={dangling(t)} face="smile" shut={blink(t)} gaze={put > 0.5 ? [0.7, 0.5] : [0.7, 0]} back={[-26, -46, -5]} front={[14, -40, 5]} />
        <g transform={`translate(${tipX} ${tipY}) rotate(18)`}>
          <rect x={0} y={-3.5} width={40} height={7} rx={3.5} fill="#FFFFFF" stroke="#A9B7C6" strokeWidth={1.5} />
          <rect x={2} y={-1.5} width={mix(4, 26, rise)} height={3} rx={1.5} fill="#FF5A4E" />
        </g>
        <Doctor t={t} x={326} gaze={[0.6, 0.3]} lean={4} reach={[tipX + 40, tipY + 13, 7]} />
        <Balloon x={266} y={112} r={31} tx={236} ty={150} thought k={ease(t, 1.4, 1.8)}>
          <rect x={-6} y={-22} width={12} height={36} rx={6} fill="#EDF3F9" stroke="#A9B7C6" strokeWidth={2} />
          <circle cy={15} r={9} fill="#FF5A4E" />
          <rect x={-3} y={mix(8, -14, rise)} width={6} height={mix(6, 28, rise)} rx={3} fill="#FF5A4E" />
          <path d="M10 -14 h7 M10 -6 h5 M10 2 h7" stroke="#A9B7C6" strokeWidth={2.4} strokeLinecap="round" />
        </Balloon>
      </Surgery>
    </Camera>
  );
}

/** The doctor tells what is wrong: a cold, and only a little fever. */
function itIsACold(t: number): ReactNode {
  const show = ease(t, 0.8, 1.3);
  const sneeze = hop((t - 1.6) % 2.4, 0, 0.5) * (t > 1.6 ? 1 : 0);
  const relief = t > 4.4;
  return (
    <Camera x={244} y={mix(170, 166, ease(t, 0, 2))} z={mix(1.12, 1.24, ease(t, 0, 2))}>
      <Surgery>
        <Person who="bear" x={208} y={262} s={KID} legs={dangling(t)} face={relief ? "smile" : "o"} shut={blink(t)} gaze={[0.9, -0.4]} back={[-26, -46, -5]} front={[14, -40, 5]} />
        <Doctor t={t} x={322} talk={talking(t, 0.4, 5.6)} gaze={[0.6, 0.3]} lean={4} front={mixLimb([24, -80, 6], [42, -122 + swing(t, 1.6) * 4, 9], ease(t, 0.4, 0.9))} />
        {/* What a cold is: a red nose, a warm face and a scarf. */}
        <Balloon x={234} y={88} r={43} tx={292} ty={140} k={show}>
          <g transform={`translate(-14 6) rotate(${sneeze * 10}) scale(0.62)`}>
            <path d="M-26 32 Q0 48 28 32 V44 Q0 58 -26 44Z" fill="#4DB6E8" />
            <Head look={CAST.bear} face={sneeze > 0.3 ? "hug" : "sad"} talk={sneeze} />
            <ellipse cx={6} cy={10} rx={7.5} ry={5.5} fill="#F2554A" />
            <g opacity={0.55} fill="#FF5A4E">
              <ellipse cx={-20} cy={14} rx={9} ry={6} />
              <ellipse cx={33} cy={14} rx={9} ry={6} />
            </g>
          </g>
          {sneeze > 0.1 && [0, 1, 2].map((i) => <circle key={i} cx={14 + sneeze * 10 + i * 4} cy={16 + (i - 1) * 7} r={2.4} fill="#8AD4F7" />)}
          {/* Only a little over the green. */}
          <g transform="translate(38 -2)">
            <rect x={-5} y={-22} width={10} height={34} rx={5} fill="#EDF3F9" stroke="#A9B7C6" strokeWidth={2} />
            <circle cy={14} r={8} fill="#FF9A3C" />
            <rect x={-2.5} y={mix(8, -6, ease(t, 1.4, 2.6))} width={5} height={mix(6, 20, ease(t, 1.4, 2.6))} rx={2.5} fill="#FF9A3C" />
          </g>
        </Balloon>
      </Surgery>
    </Camera>
  );
}

/** What helps: the medicine Mum gives, warm water, and an early night. */
function advice(t: number): ReactNode {
  const pop = (at: number) => ease(t, at, at + 0.4) * (1 + hop(t, at + 0.2, at + 0.7) * 0.12);
  const nod = t > 5.6 ? swing(t, 0.8) * 5 : 0;
  return (
    <Camera x={236} y={164} z={1.16}>
      <Surgery>
        <Person who="bear" x={208} y={262} s={KID} legs={dangling(t)} face="smile" tilt={nod} shut={blink(t)} gaze={[0.6, -0.8]} back={[-26, -46, -5]} front={[14, -40, 5]} />
        <Doctor t={t} x={322} talk={talking(t, 0.3, 6)} gaze={[0.6, 0.1]} front={[38, -128 + swing(t, 1.1) * 5, 9]} />
        <Balloon x={128} y={78} r={29} tx={128} ty={106} fill="#FFF3C4" k={pop(1)}>
          <rect x={-13} y={-10} width={20} height={28} rx={5} fill="#FF6F91" />
          <rect x={-10} y={-19} width={14} height={9} rx={3} fill="#4DB6E8" />
          <rect x={-13} y={-3} width={20} height={12} fill="#FFFFFF" />
          <path d="M-3 -1 v8 M-7 3 h8" stroke="#FF6F91" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M18 18 V0" stroke="#A9B7C6" strokeWidth={3.6} strokeLinecap="round" />
          <ellipse cx={18} cy={-6} rx={6} ry={8} fill="#C3CEDA" />
          <ellipse cx={18} cy={-6} rx={4} ry={5.6} fill="#FF6F91" />
        </Balloon>
        <Balloon x={210} y={70} r={29} tx={210} ty={98} fill="#FFF3C4" k={pop(2.7)}>
          <path d="M-14 -5 H12 V9 Q12 19 3 19 H-5 Q-14 19 -14 9Z" fill="#4DB6E8" />
          <path d="M12 -1 q11 0 9 8 q-2 6 -10 5" stroke="#4DB6E8" strokeWidth={4} fill="none" />
          <path d={`M-7 -9 q4 -5 0 -9 M3 -9 q4 -5 0 -9`} transform={`translate(0 ${swing(t, 1.4) * 1.5})`} stroke="#B9C9DA" strokeWidth={3} fill="none" strokeLinecap="round" />
        </Balloon>
        <Balloon x={292} y={78} r={29} tx={292} ty={106} fill="#34458F" k={pop(4.3)}>
          <path d="M20 -20 a10 10 0 1 0 8 14 a9 9 0 0 1 -8 -14z" fill="#FFE58A" />
          <path d="M-26 -2 V18 M-26 13 H22 V18" stroke="#C08457" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <ellipse cx={-15} cy={5} rx={9} ry={5} fill="#FFFFFF" />
          <g transform="translate(-13 -2) rotate(-14) scale(0.22)">
            <Head look={CAST.bear} face="hug" />
          </g>
          <path d="M-7 10 Q-4 -2 8 0 Q22 2 22 12Z" fill="#7FA2F5" />
        </Balloon>
      </Surgery>
    </Camera>
  );
}

/** He folds his arms and bows, as polite children do, and gets a star. */
function thankYou(t: number): ReactNode {
  const fold = ease(t, 0.3, 0.8);
  const bow = hop(t, 1, 2.6);
  const star = ease(t, 3, 3.6);
  return (
    <Camera x={236} y={mix(172, 186, ease(t, 0, 1.4))} z={mix(1.2, 1.42, ease(t, 0, 1.4))}>
      {SURGERY}
      <Person who="bearMum" x={136} y={298} s={TALL} face="smile" shut={blink(t, 0.4)} tilt={6} front={[22, -92, 8]} back={[-14, -90, -8]} />
      <Under x={214} y={300} />
      <Person
        who="bear"
        x={214}
        y={299}
        s={KID}
        face={star > 0.6 ? "joy" : bow > 0.4 ? "hug" : "smile"}
        talk={talking(t, 1, 3)}
        lean={bow * 26}
        bothInFront
        front={mixLimb([20, -48, 5], [-9 + bow * 20, -70 + bow * 8, 14], fold)}
        back={mixLimb([-22, -48, -5], [13 + bow * 20, -66 + bow * 6, -12], fold)}
      />
      <Under x={312} y={302} />
      <Doctor t={t} x={314} face={t > 2 ? "joy" : "smile"} lean={star * 9} {...(t > 2.8 ? { reach: mixLimb([276, 220, 6], [232, 246, 8], star) } : { front: [22, -92, 8] as const })} back={[-20, -84, -5]} />
      {t > 2.8 && <Star x={mix(272, 222, star)} y={mix(214, 246, star)} r={9} fill="#FFD23F" />}
      <Hearts t={t - 3.6} x={262} y={140} n={2} />
    </Camera>
  );
}

/** Medicine from Mum's spoon, a good sleep, and out to play again. */
function better(t: number): ReactNode {
  if (t < 2.6) {
    const give = ease(t, 0.5, 1.2);
    const gulp = t > 1.2 && t < 1.9;
    return (
      <Camera x={256} y={180} z={mix(1.42, 1.55, ease(t, 0, 2.6))}>
        <Bedroom
          t={t}
          day
          curtain={1}
          bed={<Person who="bearPyjamas" x={222} y={254} s={KID} legs={TUCKED} face={t > 1.9 ? "smile" : "soft"} talk={t > 0.8 && t < 1.2 ? 0.9 : gulp ? 0.3 : 0} shut={gulp} tilt={-3} />}
          quilt={<Quilt body={0.8} from={212} />}
        >
          <Person
            who="bearMum"
            x={320}
            y={302}
            s={TALL}
            flip
            face="smile"
            lean={6 * give}
            reach={mixLimb([286, 206, 6], [264, 188, 7], give)}
            reachBack={[300, 226, 4]}
            hold={
              <g transform="rotate(-90)">
                <path d="M0 4 V24" stroke="#A9B7C6" strokeWidth={4.5} strokeLinecap="round" />
                <ellipse cy={29} rx={7} ry={9} fill="#C3CEDA" />
                {t < 1.4 && <ellipse cy={29} rx={5} ry={6.5} fill="#FF6F91" />}
              </g>
            }
          />
          {/* The bottle in her other hand. */}
          <g transform="translate(298 218)">
            <rect x={-9} y={-10} width={18} height={26} rx={5} fill="#FF6F91" />
            <rect x={-6} y={-18} width={12} height={9} rx={3} fill="#FFFFFF" />
            <rect x={-9} y={-3} width={18} height={11} fill="#FFFFFF" />
            <path d="M0 -1 v7 M-3.5 2.5 h7" stroke="#FF6F91" strokeWidth={2.4} strokeLinecap="round" />
          </g>
        </Bedroom>
      </Camera>
    );
  }
  if (t < 4.6) {
    const h = t - 2.6;
    return (
      <Camera x={236} y={194} z={mix(1.5, 1.62, h / 2)}>
        <Bedroom
          t={t}
          day
          curtain={0.3}
          dark={0.22}
          bed={
            <g transform={`translate(208 ${186 + swing(h, 3)}) rotate(-14) scale(0.68)`}>
              <Head look={CAST.bearPyjamas} face="hug" />
            </g>
          }
          quilt={<Quilt body={1} from={210} breath={swing(h, 3)} />}
        >
          {[0, 1].map((i) => {
            const k = (h / 2.4 + i / 2) % 1;
            return (
              <text key={i} x={244 + k * 26} y={160 - k * 40} fontSize={11 + k * 11} fontWeight={900} fill="#FFFFFF" opacity={Math.sin(k * Math.PI)}>
                z
              </text>
            );
          })}
        </Bedroom>
      </Camera>
    );
  }
  const h = t - 4.6;
  const up = hop(h % 1.1, 0, 0.7);
  return (
    <Camera x={240} y={mix(200, 180, ease(h, 0, 1.6))} z={mix(1.4, 1.2, ease(h, 0, 1.6))}>
      <Yard t={t}>
        <Flower x={150} y={286} c="#FF8FAE" t={t} />
        <Under x={218} r={30 - up * 10} />
        <Person who="bear" x={218} y={292 - up * 32} s={KID} face="joy" front={[38, -122, 8]} back={[-38, -122, -8]} />
        <Under x={318} />
        <Person who="bearMum" x={326} y={296} s={TALL} flip face="joy" front={[24, -112, 9]} back={[4, -110, -12]} bothInFront />
        <Ball x={268} y={278 - hop((h + 0.3) % 1.1, 0, 0.7) * 50} r={13} />
        <Hearts t={h} x={270} y={120} />
      </Yard>
    </Camera>
  );
}

export const DOCTOR_SHOTS: Shot[] = [
  { min: 5.4, draw: cough },
  { min: 4.6, draw: toClinic },
  { min: 5.6, draw: heartbeat },
  { min: 5.4, draw: temperature },
  { min: 6, draw: itIsACold },
  { min: 7, draw: advice },
  { min: 5.2, draw: thankYou },
  { min: 7.4, draw: better },
];
