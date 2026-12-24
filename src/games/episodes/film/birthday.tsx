/** "Sinh nhật Thỏ con": a present to wrap, a cake with four candles, and a spilled cup. */
import type { ReactNode } from "react";
import { CAST, Head, Person, type Face, type PersonProps } from "@/games/shared/action-pic/people";
import { Car, Heart, Notes } from "@/games/shared/action-pic/props";
import { Hearts, W, Walker, blink, ease, hop, mix, mixLimb, swing, talking } from "@/games/stories/film/kit";
import { Balloon, Under } from "@/games/stories/film/sets";
import { inOut, pop, type Play, type Pt, type Rub, type Scene } from "./play";
import { Balloons, Basket, Bone, CANDLES, Cake, Carrot, Confetti, FLOOR, KID, PAPERS, PartyBalloon, PartyHat, PartyRoom, PartyTable, Present, Roll, Sparkles, TALL, upTo } from "./things";

const paperOf = (p: Play) => p.keep.paper ?? 0;
const face = (who: keyof typeof CAST, mood: Face, s = 0.6) => (
  <g transform={`scale(${s})`}>
    <Head look={CAST[who]} face={mood} />
  </g>
);

const PLAYROOM = (
  <>
    <rect width={W} height={256} fill="#FFF0D6" />
    {upTo(13).map((i) => <rect key={i} x={i * 40} width={18} height={256} fill="#FFE6C0" />)}
    <rect y={254} width={W} height={66} fill="#D9A06B" />
    <path d="M0 278 H480 M0 300 H480 M80 256 V278 M220 256 V278 M360 256 V278 M150 278 V300 M300 278 V300 M430 278 V300" stroke="#C78C58" strokeWidth={2} />
    <rect y={248} width={W} height={9} fill="#FFFFFF" />
    <rect x={60} y={40} width={104} height={96} rx={8} fill="#FFFFFF" />
    <rect x={67} y={47} width={90} height={82} rx={4} fill="#BFE8FF" />
    <path d="M67 108 Q96 90 120 104 T157 98 V125 Q157 129 153 129 H71 Q67 129 67 125Z" fill="#A9E09A" />
    <path d="M112 47 V129 M67 88 H157" stroke="#FFFFFF" strokeWidth={4} />
    <path d="M50 34 H78 Q76 92 56 142 H44Z M174 34 H146 Q148 92 168 142 H180Z" fill="#7FC4F8" />
    <rect x={360} y={104} width={100} height={8} rx={4} fill="#A56B45" />
    <rect x={370} y={74} width={11} height={30} rx={2} fill="#4DB6E8" />
    <rect x={383} y={80} width={10} height={24} rx={2} fill="#FF7A59" />
    <rect x={395} y={70} width={12} height={34} rx={2} fill="#5CC98B" />
    <circle cx={434} cy={90} r={14} fill="#FFD23F" />
    <path d="M422 84 q12 7 24 0" stroke="#FF7A59" strokeWidth={4} fill="none" />
    <ellipse cx={236} cy={300} rx={170} ry={14} fill="#7FC4F8" />
    <ellipse cx={236} cy={300} rx={136} ry={9.5} fill="#BFE3FF" />
  </>
);
const LowTable = ({ x = 232, w = 178 }: { x?: number; w?: number }) => (
  <>
    <path d={`M${x + 16} 246 V300 M${x + w - 16} 246 V300`} stroke="#A56B45" strokeWidth={12} strokeLinecap="round" />
    <rect x={x} y={232} width={w} height={16} rx={8} fill="#C98A58" />
  </>
);

/** He puts his best toy car into a box, thinking of Rabbit. */
function aPresent({ t }: Play): ReactNode {
  const inside = t > 3;
  return (
    <>
      {PLAYROOM}
      <Walker
        who="bear"
        t={t}
        t1={1.9}
        from={60}
        to={222}
        y={FLOOR}
        s={KID}
        face={inside ? "smile" : "joy"}
        gaze={inside ? [0.6, -0.7] : [0.9, 0.4]}
        shut={inside && blink(t)}
        front={mixLimb([34, -76, 6], [88, -128, 8], inOut(t, 1.9, 2.4, 3, 3.5))}
        hold={!inside && <Car x={6} y={2} s={0.36} />}
      />
      <LowTable />
      <Present x={318} y={234} wrap={0} bow={0} open={1 - ease(t, 3.4, 4)} />
      {inside && t < 3.5 && <Car x={318} y={mix(178, 204, ease(t, 3, 3.3))} s={0.36} />}
      {inside && t < 4 && <path d="M280 182 h76 v52 h-76z" fill="#DDAE78" opacity={ease(t, 3, 3.2)} />}
      <Balloon x={230} y={84} r={38} tx={226} ty={156} thought k={ease(t, 3.8, 4.3)}>
        <g transform={`translate(0 14) rotate(${swing(t, 2) * 5})`}>{face("rabbit", "joy", 0.5)}</g>
        <Heart x={36} y={-14} s={0.8} />
      </Balloon>
    </>
  );
}

/** The chosen paper goes round the box, then the ribbon and the bow. */
function wrapping(p: Play): ReactNode {
  const { t, picked } = p;
  const paper = p.pick >= 0 ? p.pick : paperOf(p);
  const wrap = ease(picked, 0.3, 1.3);
  const bow = pop(picked, 1.4, 0.5);
  const done = picked > 1.8;
  const roll = mix(280, 356, wrap);
  return (
    <>
      {PLAYROOM}
      <Under x={222} y={296} />
      <Person
        who="bear"
        x={222}
        y={FLOOR - (done ? hop((picked - 1.8) % 0.8, 0, 0.45) * 10 : 0)}
        s={KID}
        face={done ? "joy" : "smile"}
        gaze={done ? undefined : [0.9, 0.5]}
        shut={blink(t)}
        {...(done ? { front: [40, -124, 8] as const, back: [-40, -124, -8] as const } : picked > 0 ? { reach: [roll - 8, 190, 8] as const } : { front: mixLimb([34, -72, 6], [58, -92, 6], 0.5 + 0.5 * swing(t, 2.4)) })}
      />
      <LowTable />
      <Present x={318} y={234} paper={paper} wrap={wrap} bow={bow} />
      <Sparkles x={318} y={200} k={(picked - 1.5) / 1} r={62} n={8} fill={PAPERS[paper].ribbon === "#FFFFFF" ? "#FFE169" : PAPERS[paper].ribbon} />
    </>
  );
}

const KITCHEN = (
  <>
    <rect width={W} height={256} fill="#D9F1E4" />
    <path d={`${upTo(12).map((i) => `M${i * 42} 120 V256`).join(" ")} M0 162 H480 M0 204 H480`} stroke="#EAF8F0" strokeWidth={4} />
    <rect y={114} width={W} height={7} fill="#FFFFFF" />
    <rect y={254} width={W} height={66} fill="#E3B27E" />
    <rect x={26} y={26} width={120} height={66} rx={8} fill="#8FCBB0" />
    <path d="M86 26 V92" stroke="#79B89B" strokeWidth={4} />
    <circle cx={78} cy={62} r={4} fill="#FFFFFF" />
    <circle cx={94} cy={62} r={4} fill="#FFFFFF" />
    <path d="M300 54 H440" stroke="#A56B45" strokeWidth={6} strokeLinecap="round" />
    <path d="M326 54 v16 M368 54 v14 M410 54 v18" stroke="#8A93A8" strokeWidth={5} strokeLinecap="round" />
    <circle cx={326} cy={84} r={15} fill="#8A93A8" />
    <path d="M356 68 h24 v18 q0 7 -7 7 h-10 q-7 0 -7 -7z" fill="#FF7A59" />
    <ellipse cx={410} cy={84} rx={9} ry={13} fill="#C98A58" />
  </>
);
const COUNTER = (
  <>
    <rect x={178} y={226} width={310} height={94} fill="#F7DDB5" />
    <rect x={170} y={218} width={320} height={16} rx={6} fill="#C98A58" />
    <path d="M280 234 V320 M384 234 V320" stroke="#E5C391" strokeWidth={4} />
    <circle cx={268} cy={270} r={4.5} fill="#C98A58" />
    <circle cx={372} cy={270} r={4.5} fill="#C98A58" />
  </>
);

/** Into the basket for Rabbit: carrots. A bone makes him think of Puppy. */
function carrots(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const bone = p.wrong === 0;
  const show = bone ? inOut(oops, 0.2, 0.6, 2.6, 3) : picked >= 0 ? ease(picked, 1.2, 1.6) : ease(t, 0.6, 1);
  const glad = picked > 1.2;
  return (
    <>
      {KITCHEN}
      <Person
        who="bear"
        x={142}
        y={FLOOR}
        s={KID}
        face={glad ? "joy" : bone ? "o" : "smile"}
        gaze={bone || picked >= 0 ? [0.9, 0.3] : [0.5, -0.8]}
        tilt={bone ? swing(oops, 0.6) * 8 : 0}
        shut={blink(t)}
        front={bone ? [48, -96, 6] : picked >= 0 ? mixLimb([44, -86, 8], [86, -106, 8], hop(picked, 0, 1.4)) : [22, -100 + swing(t, 1.6) * 3, 16]}
        hold={bone && <Bone x={4} y={-8} s={0.6} />}
      />
      {COUNTER}
      <Present x={404} y={220} s={0.95} paper={paperOf(p)} />
      <Basket x={262} y={138} s={1.25}>
        {upTo(3).map((i) => {
          const k = ease(picked, 0.15 + i * 0.35, 0.65 + i * 0.35);
          return k > 0 && <Carrot key={i} x={mix(-70, (i - 1) * 13, k)} y={mix(0, 18 + (i % 2) * 3, k) - Math.sin(k * Math.PI) * 26} s={0.85} r={mix(-60, 180 + (i - 1) * 16, k)} />;
        })}
      </Basket>
      <Balloon x={226} y={74} r={40} tx={164} ty={150} thought k={show}>
        {bone ? (
          <>
            <g transform="translate(-10 4)">{face("puppy", "joy", 0.5)}</g>
            <Bone x={28} y={16} s={0.6} />
          </>
        ) : (
          <>
            <g transform={`translate(-8 14) rotate(${glad ? swing(t, 0.8) * 7 : 0})`}>{face("rabbit", glad ? "joy" : "o", 0.46)}</g>
            {glad ? <Carrot x={28} y={12} s={0.75} r={40} /> : <text x={30} y={18} fontSize={34} fontWeight={900} fill="#8F7BF0" textAnchor="middle">?</text>}
          </>
        )}
      </Balloon>
    </>
  );
}

const HATS = { rabbit: "#FF5C7A", bear: "#4DB6E8", puppy: "#FFB52E", kitten: "#5CC98B" } as const;
/** A guest in a party hat. */
const Guest = ({ who, ...rest }: { who: keyof typeof HATS } & Omit<PersonProps, "who">) => <Person who={who} s={KID} onHead={<PartyHat c={HATS[who]} x={who === "rabbit" ? 0 : 8} />} {...rest} />;

/** Puppy and Kitten come in with balloons, and Rabbit waves. */
function guests({ t }: Play): ReactNode {
  return (
    <PartyRoom t={t}>
      <Under x={128} />
      <Guest who="rabbit" x={128} y={FLOOR - hop(t % 1.2, 0, 0.5) * 12} face="joy" front={[42, -122 + swing(t, 0.6) * 10, 8]} back={[-30, -66, -7]} />
      <Walker who="kitten" t={t} t0={1.2} t1={3.4} from={530} to={376} y={FLOOR} s={KID} flip face="joy" wag={swing(t, 1.2) * 8} onHead={<PartyHat c={HATS.kitten} x={8} />} front={[40, -94, 6]} hold={<g transform="translate(10 -108)"><PartyBalloon x={0} y={0} c="#B79BF2" string={108} t={t} /></g>} />
      <Walker who="puppy" t={t} t0={0.3} t1={2.4} from={500} to={258} y={FLOOR} s={KID} flip face="joy" talk={talking(t, 2.6, 4)} wag={swing(t, 0.5) * 14} onHead={<PartyHat c={HATS.puppy} x={8} />} front={[40, -94, 6]} hold={<g transform="translate(10 -108)"><PartyBalloon x={0} y={0} c="#4DB6E8" string={108} t={t} /></g>} />
    </PartyRoom>
  );
}

/** The present, in the paper the child chose, goes from his paws to hers. */
function giving(p: Play): ReactNode {
  const { t } = p;
  const give = ease(t, 2, 2.8);
  const hers = t > 2.8;
  const bx = mix(60, 184, Math.min(1, t / 1.6));
  const gx = mix(bx + 40, 262, give);
  return (
    <PartyRoom t={t}>
      <Guest who="puppy" x={404} y={280} s={0.6} flip face="joy" wag={swing(t, 0.6) * 12} />
      <Guest who="kitten" x={360} y={276} s={0.6} flip face="smile" shut={blink(t, 1)} />
      <Under x={bx} />
      <Under x={300} />
      <Walker
        who="bear"
        t={t}
        t1={1.6}
        from={60}
        to={184}
        y={FLOOR}
        s={KID}
        onHead={<PartyHat c={HATS.bear} x={8} />}
        face="smile"
        talk={talking(t, 1.7, 3.6)}
        shut={blink(t)}
        lean={give * 5}
        {...(hers ? { front: mixLimb([60, -70, 6], [30, -58, 6], ease(t, 2.9, 3.4)), back: [-28, -56, -6] as const } : { bothInFront: true, reach: [gx - 20, 236, 6] as const, reachBack: [gx - 24, 228, -8] as const })}
      />
      <Guest who="rabbit" x={300} y={FLOOR - (hers ? hop((t - 2.8) % 1.4, 0, 0.45) * 10 : 0)} flip face={hers ? "joy" : t > 1.6 ? "o" : "smile"} talk={hers ? talking(t, 4, 6.2) : 0} tilt={hers ? 6 : 0} bothInFront reach={[mix(280, gx + 18, give), 238, -6]} reachBack={[mix(292, gx + 24, give), 230, 8]} />
      <Present x={gx} y={248 - Math.sin(give * Math.PI) * 6 - (hers ? hop((t - 2.8) % 1.4, 0, 0.45) * 10 : 0)} s={0.66} paper={paperOf(p)} />
      {[gx - 18, gx + 18].map((x, i) => (i === 0 ? !hers : give > 0.5) && <circle key={x} cx={x} cy={238} r={5.6} fill={i ? "#F6F1EC" : "#C98A58"} />)}
      <Hearts t={t - 3.2} x={250} y={150} n={4} />
    </PartyRoom>
  );
}

const Table = ({ children }: { children?: ReactNode }) => (
  <>
    <PartyTable />
    {children}
  </>
);

/** Mum lights the candle the child points at, with a long lighter. */
function lighting(p: Play): ReactNode {
  const { t, done, last } = p;
  const rest = 392;
  const at = (i: number) => CANDLES[i][0] + 74;
  const from = done.length > 1 ? at(done[done.length - 2]) : rest;
  const x = done.length ? mix(from, at(done[done.length - 1]), ease(last, 0, 0.35)) : rest;
  const away = p.over >= 0 ? ease(p.over, 0.3, 1) : 0;
  const mx = mix(x, rest, away);
  const lit = (i: number) => pop(p.ago(i), 0.3, 0.3);
  const tip: Pt = [mx - 74 + (done.length && !away ? 6 : 14), done.length && !away ? 162 : 176];
  return (
    <PartyRoom t={t}>
      <Balloons t={t} />
      <Person who="rabbitMum" x={mx} y={298} s={TALL} flip face={away ? "smile" : "soft"} gaze={[0.6, 0.6]} shut={blink(t, 1)} reach={[tip[0] + 42, tip[1] + 10, 10]} />
      <Guest who="rabbit" x={114} y={282 - (p.over >= 0 ? hop(p.over % 0.8, 0, 0.45) * 12 : 0)} face={done.length ? "joy" : "smile"} front={p.over >= 0 ? [40, -122, 8] : [30, -84, 8]} back={p.over >= 0 ? [-40, -122, -8] : [-28, -56, -6]} />
      <Table>
        <Cake t={t} lit={lit} />
      </Table>
      {/* The lighter, over the cake. */}
      <path d={`M${tip[0] + 40} ${tip[1] + 10} L${tip[0] + 22} ${tip[1] + 5}`} stroke="#4DB6E8" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${tip[0] + 22} ${tip[1] + 5} L${tip[0]} ${tip[1]}`} stroke="#8A93A8" strokeWidth={5} strokeLinecap="round" />
      {!away && <path d={`M${tip[0]} ${tip[1]} q-6 -5 -1 -13 q7 7 1 13z`} fill="#FF9F3F" />}
      <circle cx={tip[0] + 42} cy={tip[1] + 10} r={6.5} fill="#EFE6DD" />
    </PartyRoom>
  );
}

/** Rabbit leans in and blows; with each puff one candle goes out. */
function blowing(p: Play): ReactNode {
  const { t, n, last } = p;
  const puff = inOut(last, 0, 0.12, 0.45, 0.7);
  const glad = p.over > 0.7;
  const target = n ? CANDLES[n - 1] : CANDLES[0];
  const cheer = glad ? hop((p.over - 0.7) % 0.8, 0, 0.45) * 12 : 0;
  return (
    <PartyRoom t={t}>
      <Balloons t={t} />
      <Guest who="bear" x={340} y={276 - cheer} s={0.64} flip face="joy" front={glad ? [40, -122, 8] : [22, -80, 10]} back={glad ? [-40, -122, -8] : [-22, -80, -10]} />
      <Guest who="kitten" x={404} y={280 - cheer * 0.8} s={0.64} flip face="joy" wag={swing(t, 1.2) * 8} />
      <Guest who="rabbit" x={mix(110, 118, puff)} y={282 - cheer} face={glad ? "joy" : "smile"} talk={puff > 0.2 ? 0.35 : 0} lean={puff * 12} tilt={-6 + puff * 6} front={glad ? [40, -122, 8] : [28, -70, 7]} back={glad ? [-40, -122, -8] : [-28, -60, -6]} />
      <Table>
        <Cake t={t} lit={(i) => (i < n ? 1 - ease(p.ago(i), 0.22, 0.42) : 1 - (n && i === n - 1 ? puff * 0.3 : 0))} smoke={(i) => (i < n ? p.ago(i) - 0.4 : -1)} />
      </Table>
      {/* Her breath. */}
      {last >= 0 && last < 0.7 &&
        upTo(3).map((i) => {
          const k = Math.min(1, last / 0.55 + i * 0.12);
          return <path key={i} d={`M${mix(150, target[0] - 16, k) - 20} ${mix(182, 158, k) + (i - 1) * 10} q8 -6 14 0 t14 0`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.sin(Math.min(1, last / 0.7) * Math.PI)} />;
        })}
      {glad && <Confetti t={p.over - 0.7} />}
    </PartyRoom>
  );
}

/** Where the water lies on the table: what the child wipes in the next scene. */
const POOL: [number, number, number][] = [[176, 252, 34], [226, 246, 38], [278, 254, 38], [330, 248, 32]];
const Water = ({ k, clean }: { k: number; clean: number[] }) => (
  <g>
    {POOL.map(([x, y, r], i) => {
      const s = Math.max(0, Math.min(1, k * 1.8 - (3 - i) * 0.25)) * (1 - (clean[i] ?? 0));
      return s > 0.02 && <ellipse key={i} cx={x} cy={y} rx={r * 1.15 * s} ry={13 * s} fill="#6CC5EE" />;
    })}
    {POOL.map(([x, y, r], i) => {
      const s = Math.max(0, Math.min(1, k * 1.8 - (3 - i) * 0.25)) * (1 - (clean[i] ?? 0));
      return s > 0.4 && <path key={i} d={`M${x - r * 0.5 * s} ${y - 4} q${r * 0.4 * s} -5 ${r * 0.8 * s} -2`} stroke="#D3F0FF" strokeWidth={3.5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/** A table seen from a little above, so that there is room for a puddle. */
const WIDE_TABLE = (
  <>
    <path d="M96 226 H384 L418 276 H62Z" fill="#FFF7FA" />
    <path d="M62 276 H418 V288 Q400 298 382 288 Q364 298 346 288 Q328 298 310 288 Q292 298 274 288 Q256 298 240 288 Q222 298 204 288 Q186 298 168 288 Q150 298 132 288 Q114 298 96 288 Q78 298 62 288Z" fill="#FFB3C4" />
    <path d="M76 292 V320 M404 292 V320" stroke="#A56B45" strokeWidth={13} strokeLinecap="round" />
  </>
);
const Glass = ({ x, y, r = 0, full = 1 }: { x: number; y: number; r?: number; full?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-14 -40 H14 L11 0 H-11Z" fill="#E4F6FF" stroke="#A9CFE4" strokeWidth={2.5} strokeLinejoin="round" />
    {full > 0 && <path d={`M${-12.5} ${-28 * full - 2} H12.5 L10.5 -2 H-10.5Z`} fill="#6CC5EE" />}
    <path d="M-7 -33 L-6 -10" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

/** Reaching for a cookie, Puppy knocks the glass over; water runs over the table. */
function spilled(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const bump = ease(t, 0.7, 1.1);
  const fall = ease(t, 1.05, 1.4);
  const spread = ease(t, 1.3, 2.6);
  const sad = t > 1.4;
  const no = p.wrong === 0;
  const calm = ease(picked, 0.8, 1.6);
  const near = ease(picked, 0.1, 0.9);
  return (
    <PartyRoom t={t}>
      <Balloons t={t} />
      <Person
        who="puppy"
        x={238}
        y={276}
        s={0.82}
        onHead={<PartyHat c={HATS.puppy} x={8} />}
        face={!sad ? "smile" : calm > 0.6 ? "soft" : no ? "cry" : t > 2 ? "sad" : "o"}
        gaze={!sad ? [0.9, 0.7] : calm > 0.6 ? [-0.9, 0] : [0.2, 0.9]}
        tilt={no ? swing(oops, 0.6) * 9 : sad ? 9 * (1 - calm) : 0}
        shut={blink(t)}
        wag={sad ? 0 : swing(t, 0.6) * 12}
        bothInFront={sad}
        front={sad ? mixLimb([64, -78, 6], [12, -72, 14], ease(t, 1.5, 2)) : mixLimb([26, -58, 5], [66, -78, 6], bump)}
        back={sad ? mixLimb([-26, -52, -5], [-4, -70, -14], ease(t, 1.5, 2)) : [-26, -52, -5]}
      />
      {sad && calm < 0.6 && !no && <path d={`M${230 + 3} ${172 + ((t * 14) % 16)} q-5 8 0 10 q5 -2 0 -10z`} fill="#4DB8F0" opacity={1 - ((t * 14) % 16) / 18} />}
      <Guest who="bear" x={mix(108, 158, near)} y={284} s={0.72} face={picked >= 0 ? "soft" : sad ? "o" : "smile"} talk={talking(picked, 0.9, 3)} gaze={[0.9, 0.2]} shut={blink(t, 1.3)} {...(near > 0.6 ? { reach: [mix(180, 212, near), 208, 6] as const } : {})} />
      {WIDE_TABLE}
      <ellipse cx={362} cy={246} rx={34} ry={9} fill="#E3EAF2" />
      {[[350, 240], [372, 241], [361, 234]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx={12} ry={7} fill="#E8B173" />
          <circle cx={-3} cy={-1} r={1.8} fill="#7A4B35" />
          <circle cx={4} cy={1} r={1.8} fill="#7A4B35" />
        </g>
      ))}
      <Water k={spread} clean={[]} />
      <Glass x={mix(300, 306, fall)} y={mix(256, 262, fall)} r={mix(0, -84, fall)} full={1 - ease(t, 1.1, 1.8)} />
      {/* It drips off the edge. */}
      {spread > 0.8 && upTo(2).map((i) => <ellipse key={i} cx={214 + i * 50} cy={280 + (((t + i * 0.5) % 1) ** 2) * 44} rx={3.6} ry={5.5} fill="#6CC5EE" />)}
      <Hearts t={picked - 1.6} x={206} y={110} />
    </PartyRoom>
  );
}

/** The cloth follows the finger, and the water is gone where it went. */
function wiping(p: Play): ReactNode {
  const { t } = p;
  const dry = p.over >= 0;
  const [cx, cy] = p.at ?? [120, 252];
  const up = dry ? ease(p.over, 0, 0.5) : 0;
  const cheer = dry ? hop(p.over % 0.9, 0, 0.45) * 10 : 0;
  const sum = p.clean.reduce((a, b) => a + b, 0) / POOL.length;
  return (
    <PartyRoom t={t}>
      <Balloons t={t} />
      <Person who="puppy" x={250} y={276 - cheer} s={0.82} onHead={<PartyHat c={HATS.puppy} x={8} />} face={dry ? "joy" : sum > 0.4 ? "smile" : "worried"} gaze={dry ? undefined : [(cx - 250) / 160, 0.9]} shut={blink(t)} wag={dry ? swing(t, 0.45) * 16 : 0} front={dry ? [42, -124, 8] : [22, -70, 9]} back={dry ? [-42, -124, -8] : [-20, -70, -9]} />
      <Guest who="bear" x={138} y={284 - cheer} s={0.72} face={dry ? "joy" : "smile"} gaze={dry ? undefined : [0.9, 0.8]} shut={blink(t, 1.3)} />
      {WIDE_TABLE}
      <Water k={1} clean={p.clean} />
      <Glass x={mix(368, 372, up)} y={mix(256, 250, up)} r={mix(-84, 0, up)} full={0} />
      {!dry && (
        <g transform={`translate(${cx} ${Math.max(236, cy)}) rotate(${swing(cx, 40) * 8})`}>
          <path d="M-30 -9 q15 -9 30 -2 q16 -7 30 3 q5 11 -3 18 q-15 7 -28 1 q-15 6 -28 -1 q-7 -9 -1 -19z" fill="#FFD23F" />
          <path d="M-22 4 q12 -6 22 0 t22 0" stroke="#EBAE25" strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      )}
      {dry && upTo(3).map((i) => <Sparkles key={i} x={170 + i * 70} y={248} k={((p.over + i * 0.2) % 1.3) / 1.2} r={20} n={4} fill="#FFFFFF" />)}
    </PartyRoom>
  );
}

const FLOATING: { x: number; y: number; c: string; heart?: boolean }[] = [
  { x: 176, y: 134, c: "#4DB6E8" },
  { x: 252, y: 108, c: "#FFD23F" },
  { x: 326, y: 138, c: "#FF5C7A", heart: true },
  { x: 398, y: 112, c: "#5CC98B" },
];

/** Four balloons under the ceiling; the heart comes down into her paws. */
function heartBalloon(p: Play): ReactNode {
  const { t, over } = p;
  const come = ease(over, 0.1, 1.2);
  const glad = over > 1.2;
  return (
    <PartyRoom t={t}>
      <Under x={112} />
      {FLOATING.map((b, i) => {
        const nudge = p.wrong === i ? swing(p.oops, 0.4) * 8 * Math.max(0, 1 - p.oops) : 0;
        const mine = b.heart && over >= 0;
        return <PartyBalloon key={i} x={mine ? mix(b.x, 148, come) : b.x + nudge + come * 30} y={mine ? mix(b.y, 152, come) : b.y + swing(t, 3, i) * 5 - come * 22} c={b.c} heart={b.heart} t={t} string={mine ? mix(60, 62, come) : 60} s={1.05} />;
      })}
      <Guest who="rabbit" x={112} y={FLOOR - (glad ? hop((over - 1.2) % 0.9, 0, 0.45) * 8 : 0)} face={over >= 0 ? "joy" : "smile"} gaze={over >= 0 ? undefined : [0.8, -0.9]} shut={blink(t)} tilt={over < 0 ? -8 : 0} front={over >= 0 ? mixLimb([34, -150, 8], [50, -110, 7], come) : [30 + swing(t, 1.4) * 4, -146, 10]} back={over >= 0 ? [-30, -70, -7] : [-24, -142, -10]} />
      {glad && <Hearts t={over - 1.2} x={112} y={120} />}
    </PartyRoom>
  );
}

/** Everyone sings round the cake. */
function singing({ t }: Play): ReactNode {
  const sing = (shift: number) => Math.max(0, swing(t, 0.7, shift)) * 0.8;
  const sway = (shift: number) => swing(t, 1.6, shift) * 6;
  const up = (shift: number) => hop((t + shift) % 1.6, 0, 0.5) * 9;
  return (
    <PartyRoom t={t}>
      <Balloons t={t} />
      <Person who="rabbitMum" x={338} y={284} s={0.72} flip face="soft" talk={sing(0.2)} tilt={sway(0.4)} front={[18, -128, 10]} back={[-6, -126, -10]} bothInFront />
      <Guest who="bear" x={166} y={270 - up(0)} s={0.68} face="joy" talk={sing(0.3)} tilt={sway(0)} front={[36, -120, 8]} back={[-36, -120, -8]} />
      <Guest who="rabbit" x={244} y={270 - up(0.8)} s={0.74} face="joy" talk={sing(0)} tilt={sway(0.8)} front={[42, -124, 8]} back={[-42, -124, -8]} />
      <Table>
        <Cake t={t} lit={() => 0} />
      </Table>
      <Guest who="puppy" x={78} y={312 - up(0.4)} s={0.72} face="joy" talk={sing(0.5)} tilt={sway(0.2)} wag={swing(t, 0.5) * 14} front={[40, -110, 8]} />
      <Guest who="kitten" x={404} y={312 - up(1.2)} s={0.72} flip face="joy" talk={sing(0.1)} tilt={sway(0.6)} wag={swing(t, 1.2) * 8} front={[40, -110, 8]} />
      <g opacity={0.9} transform={`translate(${108 + swing(t, 2) * 6} ${92 + swing(t, 1.4) * 5}) scale(0.7)`}><Notes x={0} y={0} /></g>
      <g opacity={0.9} transform={`translate(${372 + swing(t, 2.2) * 6} ${84 - swing(t, 1.4) * 5}) scale(0.6)`}><Notes x={0} y={0} /></g>
      <Confetti t={t} />
    </PartyRoom>
  );
}

const RUBS: Rub[] = POOL.map(([x, y, r]) => ({ x, y, r: r + 4, step: 0, need: 90 }));

export const BIRTHDAY_SCENES: Scene[] = [
  { min: 5.6, draw: aPresent },
  { min: 2, draw: wrapping, hold: 3.6, cam: ({ t }) => ({ x: 276, y: 196, z: mix(1.1, 1.35, ease(t, 0, 1.2)) }), options: PAPERS.map((_, i) => <Roll key={i} paper={i} />) },
  { min: 2, draw: carrots, hold: 3.4, options: [<Bone key="bone" s={1} />, <Carrot key="carrot" s={1.35} y={-2} r={24} />] },
  { min: 4.8, draw: guests },
  { min: 6.4, draw: giving, cam: ({ t }) => ({ x: 250, y: 200, z: mix(1.05, 1.3, ease(t, 0.8, 2.4)) }) },
  { min: 1, draw: lighting, hold: 2.4, cam: () => ({ x: 236, y: 210, z: 1.18 }), spots: () => CANDLES.map(([x, y]) => ({ x, y: y - 28, r: 30 })) },
  { min: 1, draw: blowing, hold: 4, cam: () => ({ x: 236, y: 210, z: 1.12 }), spots: () => [{ x: 240, y: 205, r: 84 }] },
  {
    min: 3,
    ready: 2.6,
    draw: spilled,
    hold: 4,
    cam: (p) => ({ x: 240, y: mix(200, 190, p.wrong === 0 ? 1 : 0), z: mix(1.05, 1.18, ease(p.t, 1.4, 3)) }),
    options: [<g key="happy" transform="translate(0 4)">{face("puppy", "joy", 0.86)}</g>, <g key="sad" transform="translate(0 4)">{face("puppy", "cry", 0.86)}</g>],
  },
  { min: 1, draw: wiping, hold: 3, cam: () => ({ x: 240, y: 214, z: 1.18 }), rubs: RUBS },
  { min: 1, draw: heartBalloon, hold: 3.6, spots: () => FLOATING.map(({ x, y }) => ({ x, y: y - 34, r: 37 })) },
  { min: 7, draw: singing },
];
