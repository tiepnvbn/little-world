/** "Gấu Nhỏ đi ngủ": teeth to brush, a story, stars, a blanket to pull up, and good night. */
import type { ReactNode } from "react";
import { CAST, Head, Person, type PersonProps } from "@/games/shared/action-pic/people";
import { Ball, Block, Teddy } from "@/games/shared/action-pic/props";
import { Bedroom, Moon, Moonbeam, Quilt, RoomWindow, Zs } from "@/games/stories/film/dark";
import { Bubble, TILES } from "@/games/stories/film/hands";
import { H, Hearts, Shade, Star, TUCKED, W, blink, ease, mix, mixLimb, swing, talking } from "@/games/stories/film/kit";
import { Balloon, Cloud } from "@/games/stories/film/sets";
import { inOut, pop, type Play, type Pt, type Rub, type Scene } from "./play";
import { FLOOR, Lolly, On, Sparkles, TALL, Tooth, Toothbrush, upTo } from "./things";

const S = 0.66;
const PAW = "#C98A58";

const LIVING = (
  <>
    <rect width={W} height={256} fill="#F6D9BE" />
    {upTo(13).map((i) => <rect key={i} x={i * 40} width={18} height={256} fill="#F2CFAF" />)}
    <rect y={254} width={W} height={66} fill="#C88F5E" />
    <path d="M0 278 H480 M0 300 H480 M80 256 V278 M220 256 V278 M360 256 V278 M150 278 V300 M300 278 V300" stroke="#B67D4C" strokeWidth={2} />
    <rect y={248} width={W} height={9} fill="#FFF3E2" />
    <rect x={176} y={34} width={150} height={118} rx={10} fill="#FFFFFF" />
    <rect x={184} y={42} width={134} height={102} rx={5} fill="#6B5BB0" />
    <rect x={184} y={84} width={134} height={34} fill="#C8709C" />
    <rect x={184} y={106} width={134} height={20} fill="#F59A6B" />
    <circle cx={284} cy={124} r={16} fill="#FFD98A" />
    <path d="M184 128 Q220 112 256 126 T318 122 V139 Q318 144 313 144 H189 Q184 144 184 139Z" fill="#4A5A8C" />
    <path d="M251 42 V144 M184 92 H318" stroke="#FFFFFF" strokeWidth={5} />
    <path d="M164 28 H196 Q194 100 168 160 H154Z M338 28 H306 Q308 100 334 160 H348Z" fill="#E8807A" />
    <path d="M150 28 H352" stroke="#A56B45" strokeWidth={7} strokeLinecap="round" />
    <path d="M420 256 V120" stroke="#8A5A3C" strokeWidth={6} />
    <ellipse cx={420} cy={258} rx={24} ry={6} fill="#8A5A3C" />
    <circle cx={420} cy={112} r={56} fill="#FFE9A0" opacity={0.35} />
    <path d="M404 88 H436 L450 126 H390Z" fill="#FFE08A" />
    <ellipse cx={240} cy={298} rx={170} ry={15} fill="#8F7BF0" />
    <ellipse cx={240} cy={298} rx={136} ry={10} fill="#C4B9FA" />
  </>
);

/** Dusk at the window; he plays with his blocks and has to yawn. */
function tired({ t }: Play): ReactNode {
  const yawn = Math.max(inOut(t, 1.4, 2, 3, 3.5), inOut(t, 5.4, 6, 7, 7.5));
  const rub = inOut(t, 3.7, 4.1, 5, 5.3);
  const nod = ease(t, 3.6, 4.4);
  return (
    <>
      {LIVING}
      <Ball x={118} y={286} r={14} />
      <Block x={308} y={286} color="#FF7A59" />
      <Block x={334} y={286} color="#4DB6E8" />
      <Block x={321} y={262} color="#FFD23F" />
      <Person
        who="bear"
        x={214}
        y={FLOOR + 2}
        s={0.8}
        pose="sit"
        face={yawn > 0.3 || rub > 0.4 ? "hug" : "soft"}
        talk={yawn > 0.3 ? yawn : 0}
        shut={nod > 0.6 && t % 1.8 > 1}
        tilt={-yawn * 10 + nod * (7 + swing(t, 2.6) * 4)}
        front={rub > 0.02 ? mixLimb([34, -30, 6], [28 + swing(t, 0.4) * 2, -112, 14], rub) : mixLimb([34, -30, 6], [18, -96, 14], yawn)}
        back={[-24, -10, -5]}
      />
    </>
  );
}

const BASIN = (
  <>
    <path d="M394 212 V176 Q394 160 376 160 H354 V172" stroke="#A9B7C6" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={394} cy={164} r={8} fill="#FF7A59" />
    <path d="M296 214 H416 Q412 252 378 254 H334 Q300 252 296 214Z" fill="#FFFFFF" />
    <rect x={290} y={207} width={132} height={12} rx={6} fill="#F1F8FC" />
    <path d="M342 254 H370 L376 308 H336Z" fill="#E2EEF5" />
    <path d="M302 184 h24 l-3 24 h-18z" fill="#FFD23F" />
  </>
);

/** In front of the basin: a sweet would hurt his teeth, a toothbrush is just right. */
function beforeBed(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const sweet = p.wrong === 0;
  const ache = sweet ? inOut(oops, 0.8, 1.2, 2.6, 3) : 0;
  const glad = picked > 0.7;
  return (
    <>
      {TILES}
      {BASIN}
      <Person
        who="bearPyjamas"
        x={214}
        y={FLOOR}
        s={0.86}
        face={glad ? "joy" : ache > 0.3 ? "worried" : sweet ? "o" : "smile"}
        gaze={picked >= 0 || sweet ? undefined : [0.7, -0.5]}
        tilt={ache * 10 + (glad ? swing(picked, 1) * 4 : 0)}
        shut={blink(t)}
        front={picked >= 0 ? mixLimb([30, -60, 6], [48, -104, 8], ease(picked, 0, 0.4)) : sweet ? mixLimb([48, -94, 8], [34, -70, 6], ache) : [20, -100 + swing(t, 1.6) * 3, 16]}
        back={sweet ? mixLimb([-26, -46, -5], [-38, -130, -10], ache) : [-26, -46, -5]}
        hold={picked >= 0 ? <g transform={`scale(${pop(picked, 0.1)})`}><Toothbrush x={2} y={-62} s={0.7} r={88} /></g> : sweet && <Lolly x={2} y={-30} s={0.95} />}
      />
      <Balloon x={122} y={84} r={38} tx={186} ty={148} thought k={ache}>
        <g transform={`rotate(${swing(t, 0.5) * 6})`}><Tooth sore /></g>
      </Balloon>
      <Sparkles x={256} y={150} k={(picked - 0.4) / 0.9} r={52} />
    </>
  );
}

// --- Brushing, close up --------------------------------------------------------------------

/** Where there is something to brush away: top teeth, bottom teeth, then far inside. */
const PLAQUE: [x: number, y: number, step: number][] = [
  [172, 172, 0], [218, 176, 0], [264, 176, 0], [310, 172, 0],
  [184, 226, 1], [240, 232, 1], [296, 226, 1],
  [178, 212, 2], [302, 212, 2], [240, 164, 2],
];
export const TEETH_RUBS: Rub[] = PLAQUE.map(([x, y, step]) => ({ x, y, r: 32, step, need: 130 }));

/** A row of teeth in the open mouth, `n` of them between x = 142 and 338. */
const TeethRow = ({ y, h, n, down }: { y: number; h: number; n: number; down: boolean }) => {
  const w = 196 / n;
  return (
    <>
      {upTo(n).map((i) => {
        const x = 142 + i * w;
        const side = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
        const dy = (down ? 1 : -1) * -side * side * 7;
        return <rect key={i} x={x + 1} y={y + dy} width={w - 2} height={h} rx={8} fill="#FFFFFF" stroke="#DCE6EF" strokeWidth={2} />;
      })}
    </>
  );
};
const Dirt = ({ x, y, k, t }: { x: number; y: number; k: number; t: number }) =>
  k <= 0.02 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.5 + k * 0.5})`} opacity={Math.min(1, k * 1.6)}>
      <path d="M-19 0 q-3 -12 9 -12 q7 -8 15 0 q13 -1 12 10 q2 12 -11 11 q-9 6 -16 0 q-10 0 -9 -9z" fill="#C9A23C" opacity={0.85} />
      <g transform={`translate(0 ${swing(t, 0.9, x) * 1.5}) rotate(${swing(t, 1.3, y) * 8})`}>
        <circle r={8.5} fill="#8BC34A" />
        <circle cx={-3} cy={-2} r={1.7} fill="#2F4A1E" />
        <circle cx={3} cy={-2} r={1.7} fill="#2F4A1E" />
        <path d={k > 0.6 ? "M-3 3 q3 3 6 0" : "M-3 5 q3 -3 6 0"} stroke="#2F4A1E" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );

/** Little Bear's face fills the picture; the toothbrush follows the finger over his teeth. */
function brushing(p: Play): ReactNode {
  const { t, n, clean } = p;
  const wide = n >= 2 ? ease(p.over >= 0 ? 9 : p.last, 0, 0.6) : 0;
  const done = p.over >= 0;
  const shine = ease(p.over, 0.3, 1.2);
  const [bx, by] = p.at ?? [mix(352, 330, 0.5 + 0.5 * swing(t, 2)), 262];
  const top = 146;
  const low = mix(252, 270, wide * (1 - shine));
  const foam = clean.reduce((a, b) => a + b, 0) / PLAQUE.length;
  const near = p.at ? [Math.max(-1, Math.min(1, (bx - 240) / 130)), Math.max(-0.4, Math.min(1, (by - 60) / 160))] as Pt : ([0.5, 0.9] as Pt);
  // Going over the bottom teeth, the brush turns upside down.
  const up = n !== 1;
  return (
    <>
      {TILES}
      <path d="M96 320 Q100 262 150 250 H330 Q380 262 384 320Z" fill="#7FC4F8" />
      {[116, 364].map((x) => (
        <g key={x}>
          <circle cx={x} cy={40} r={42} fill={PAW} />
          <circle cx={x} cy={43} r={22} fill="#F3B9A0" />
        </g>
      ))}
      <ellipse cx={240} cy={156} rx={170} ry={156} fill={PAW} />
      {[178, 302].map((x) => (
        <g key={x}>
          <path d={`M${x - 20} 34 q20 -13 40 0`} stroke="#A96D40" strokeWidth={6} fill="none" strokeLinecap="round" />
          {done ? (
            <path d={`M${x - 17} 72 q17 -22 34 0`} stroke="#4A2C20" strokeWidth={8} fill="none" strokeLinecap="round" />
          ) : blink(t) ? (
            <path d={`M${x - 15} 68 h30`} stroke="#4A2C20" strokeWidth={8} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={x + near[0] * 4} cy={66 + near[1] * 4} rx={12} ry={15} fill="#4A2C20" />
              <circle cx={x + 4 + near[0] * 4} cy={60 + near[1] * 4} r={4.5} fill="#FFFFFF" />
            </>
          )}
        </g>
      ))}
      <ellipse cx={104} cy={136} rx={22} ry={15} fill="#FF8D8D" opacity={0.55} />
      <ellipse cx={376} cy={136} rx={22} ry={15} fill="#FF8D8D" opacity={0.55} />
      <ellipse cx={240} cy={196} rx={134} ry={mix(98, 108, wide)} fill="#F6DDB8" />
      <ellipse cx={240} cy={112} rx={25} ry={17} fill="#4A2C20" />
      <ellipse cx={233} cy={106} rx={7} ry={4} fill="#FFFFFF" opacity={0.5} />
      {/* The open mouth. */}
      <path d={`M130 ${top + 6} Q240 ${top - 16} 350 ${top + 6} Q362 ${(top + low) / 2} 326 ${low} Q240 ${low + 24} 154 ${low} Q118 ${(top + low) / 2} 130 ${top + 6}Z`} fill="#A8323E" />
      <path d={`M178 ${low + 4} Q190 ${low - 34} 240 ${low - 34} Q290 ${low - 34} 302 ${low + 4} Q240 ${low + 20} 178 ${low + 4}Z`} fill="#FF8F8F" />
      {wide > 0 && !done && (
        <g opacity={wide}>
          {/* The back teeth on both sides, seen from inside. */}
          {[-1, 1].map((d) => <rect key={d} x={240 + d * 68 - 22} y={180} width={44} height={68} rx={16} fill="#E8707A" />)}
          {[-1, 1].map((d) => upTo(2).map((i) => <rect key={`${d}${i}`} x={240 + d * 62 - 17} y={190 + i * 26 - 2} width={34} height={25} rx={9} fill="#FFFFFF" stroke="#DCE6EF" strokeWidth={2} />))}
        </g>
      )}
      <TeethRow y={top + mix(6, 0, wide * (1 - shine))} h={mix(42, 26, wide * (1 - shine))} n={6} down />
      <TeethRow y={low - mix(42, 20, wide * (1 - shine))} h={mix(38, 24, wide * (1 - shine))} n={6} down={false} />
      {PLAQUE.map(([x, y, step], i) => step === n && !done && <Dirt key={i} x={x} y={y} k={1 - (clean[i] ?? 0)} t={t} />)}
      {/* Foam where the brush has been. */}
      {!done &&
        PLAQUE.map(([x, y, step], i) => {
          const k = clean[i] ?? 0;
          if (k <= 0.05 || step !== n) return null;
          return [[-14, 5, 9], [2, -7, 11], [15, 6, 8]].map(([dx, dy, r], j) => <Bubble key={`${i}${j}`} x={x + dx} y={y + dy} r={r * k} />);
        })}
      {foam > 0.15 && !done && [[150, 262, 10], [330, 258, 9], [168, 272, 7]].map(([x, y, r]) => <Bubble key={x} x={x} y={y + swing(t, 2, x) * 2} r={r * foam} />)}
      {!done && <Toothbrush x={bx} y={by + (up ? 4 : -4)} s={1.15} r={n === 1 ? -8 : 8} paste={foam < 0.12} up={up} />}
      {done && upTo(4).map((i) => <Star key={i} x={166 + i * 50} y={i % 2 ? 236 : 170} r={13 * Math.max(0, swing(p.over, 1.1, i * 0.27)) * shine} fill="#FFFFFF" />)}
      <Sparkles x={240} y={196} k={(p.over - 0.2) / 1.2} r={130} n={9} />
    </>
  );
}

// --- In the bedroom ------------------------------------------------------------------------

/** Sitting up in bed, the quilt over his legs. */
const SittingUp = (rest: Partial<PersonProps>) => <Person who="bearPyjamas" x={226} y={254} s={S} legs={TUCKED} {...rest} />;

/** Who comes to bed with him? */
function whichFriend(p: Play): ReactNode {
  const { t, picked, oops } = p;
  const ball = p.wrong === 0;
  const hug = ease(picked, 0.5, 1);
  const by = 222 - Math.abs(Math.cos(oops * Math.PI * 1.6)) * 44 * Math.max(0, 1 - oops / 2.4);
  return (
    <Bedroom
      t={t}
      lamp={1}
      curtain={0.3}
      bed={
        <SittingUp
          face={picked > 0.5 ? "hug" : ball ? "o" : "smile"}
          gaze={ball ? [0.9, Math.sin(oops * 8) * 0.5] : [0.6, -0.3]}
          shut={blink(t)}
          tilt={hug * 10 + (hug === 1 ? swing(t, 2.4) * 3 : 0)}
          bothInFront={picked >= 0}
          front={picked >= 0 ? mixLimb([46, -74, 6], [22, -62, 9], hug) : ball ? [40, -84, 7] : [34 + swing(t, 1.6) * 3, -76, 7]}
          back={picked >= 0 ? mixLimb([24, -66, -6], [6, -60, -10], hug) : [-26, -52, -6]}
        />
      }
      quilt={<Quilt body={0.7} from={222} />}
    >
      {picked >= 0 && (
        <g>
          <Teddy x={mix(270, 243, hug)} y={mix(188, 202, hug)} s={0.85 * pop(picked)} r={mix(10, -8, hug)} />
          <path d={`M${mix(262, 214, hug)} 212 Q${mix(262, 236, hug)} 230 ${mix(262, 254, hug)} ${mix(212, 218, hug)}`} stroke="#7FC4F8" strokeWidth={11} fill="none" strokeLinecap="round" opacity={hug} />
          <circle cx={mix(262, 256, hug)} cy={mix(212, 217, hug)} r={6} fill={PAW} opacity={hug} />
        </g>
      )}
      {ball && <Ball x={mix(286, 356, ease(oops, 0.4, 2.6))} y={oops > 2.3 ? mix(222, 330, ease(oops, 2.3, 3)) : by} r={13} />}
      <Hearts t={picked - 1} x={240} y={140} />
    </Bedroom>
  );
}

const Book = ({ turn }: { turn: number }) => (
  <g>
    <path d="M0 4 Q-20 -8 -42 0 V-32 Q-20 -40 0 -28 Q20 -40 42 -32 V0 Q20 -8 0 4Z" fill="#E8604C" />
    <path d="M0 0 Q-20 -12 -38 -4 V-32 Q-20 -40 0 -28 Q20 -40 38 -32 V-4 Q20 -12 0 0Z" fill="#FFFFFF" />
    <path d="M0 0 V-28" stroke="#DDE6F2" strokeWidth={2.5} />
    <circle cx={-20} cy={-22} r={6} fill="#FFD23F" />
    <path d="M10 -26 q10 -4 20 0 M10 -18 q10 -4 20 0" stroke="#A9B7C6" strokeWidth={2.4} fill="none" />
    {turn > 0 && turn < 1 && <path d={`M0 0 Q${mix(20, -20, turn)} ${-12 - Math.sin(turn * Math.PI) * 14} ${mix(38, -38, turn)} ${-4 - Math.sin(turn * Math.PI) * 16} V${-32 - Math.sin(turn * Math.PI) * 16} Q${mix(20, -20, turn)} ${-40 - Math.sin(turn * Math.PI) * 14} 0 -28Z`} fill="#F4F8FC" stroke="#DDE6F2" />}
  </g>
);

/** Mum sits by the bed with a book, and the story comes alive over their heads. */
function storyTime({ t }: Play): ReactNode {
  const show = ease(t, 1.4, 2);
  return (
    <Bedroom
      t={t}
      lamp={1}
      curtain={0.3}
      bed={<SittingUp face={t > 2 ? "smile" : "soft"} gaze={[0.9, 0.5]} shut={blink(t)} tilt={6 + swing(t, 3) * 2} bothInFront front={[22, -60, 9]} back={[4, -58, -10]} />}
      quilt={
        <>
          <Quilt body={0.7} from={222} />
          <Teddy x={246} y={204} s={0.8} r={8} />
          <path d="M212 214 Q232 232 254 220" stroke="#7FC4F8" strokeWidth={11} fill="none" strokeLinecap="round" />
          <circle cx={256} cy={219} r={6} fill={PAW} />
        </>
      }
    >
      <Person who="bearMum" x={352} y={300} s={TALL} flip face="soft" talk={talking(t, 0.3, 6)} gaze={[0.5, 0.6]} shut={blink(t, 1.4)} tilt={5} bothInFront reach={[296, 222, 8]} reachBack={[338, 224, -8]} />
      <g transform="translate(316 226) rotate(-5) scale(0.9)">
        <Book turn={((t - 1) % 3.2) / 0.8} />
      </g>
      <circle cx={280} cy={226} r={6.5} fill="#B97B4B" />
      <circle cx={353} cy={222} r={6.5} fill="#B97B4B" />
      <Balloon x={206} y={66} r={40} tx={300} ty={178} thought k={show}>
        <circle cx={24} cy={-14} r={10} fill="#FFE99A" />
        <path d="M-44 20 Q-20 8 0 18 T44 16 Q34 38 0 39 Q-34 38 -44 20Z" fill="#A9E09A" />
        <g transform={`translate(${swing(t, 3) * 20 - 4} ${10 - Math.abs(swing(t, 1.2)) * 9}) scale(0.32)`}>
          <Head look={CAST.rabbit} face="joy" />
        </g>
      </Balloon>
    </Bedroom>
  );
}

const SKY_STARS: Pt[] = [[208, 72], [262, 132], [302, 62], [356, 128], [398, 70]];

/** At the big window with Teddy; the dark sky outside is where the child taps. */
const NightWindow = ({ t, children, ...bear }: { t: number; children: ReactNode } & Partial<PersonProps>) => (
  <>
    <rect width={W} height={H} fill="#7C84BC" />
    {upTo(8).map((i) => <circle key={i} cx={20 + (i % 2) * 60 + Math.floor(i / 4) * 24} cy={36 + i * 32} r={4} fill="#8F97CB" />)}
    <rect x={150} y={8} width={304} height={224} rx={14} fill="#F4F1FF" />
    <rect x={161} y={19} width={282} height={202} rx={7} fill="#1F2A5C" />
    <rect x={161} y={130} width={282} height={60} fill="#33407E" opacity={0.6} />
    <path d="M161 206 Q230 180 300 198 T443 188 V214 Q443 221 436 221 H168 Q161 221 161 214Z" fill="#2F4F6E" />
    <path d="M206 202 v-14 l10 -8 l10 8 v14z M378 196 v-12 l9 -7 l9 7 v12z" fill="#4A4470" />
    <path d="M212 190 h7 v7 h-7z M384 186 h6 v6 h-6z" fill="#FFDF7E" />
    {children}
    <path d="M302 19 V221" stroke="#F4F1FF" strokeWidth={5} opacity={0.35} />
    <path d="M128 0 H176 Q174 130 146 250 H118Z M480 0 H444 Q446 130 466 250 H480Z" fill="#F58FA6" />
    <path d="M150 4 Q148 130 130 248 M466 4 Q466 120 476 240" stroke="#E0708B" strokeWidth={4} fill="none" />
    <rect x={138} y={228} width={330} height={16} rx={7} fill="#FFFFFF" />
    <Teddy x={330} y={202} s={0.8} r={4} />
    <Person who="bearPyjamas" x={104} y={330} s={0.95} face="smile" gaze={[0.9, -0.8]} shut={blink(t)} tilt={-9} {...bear} />
  </>
);

/** Five stars; each one lights up when it is counted. */
function countStars(p: Play): ReactNode {
  const { t } = p;
  const glad = p.over >= 0;
  return (
    <NightWindow t={t} face={glad ? "joy" : "smile"} front={p.last >= 0 && p.last < 1.2 ? [50, -128, 8] : [44, -84, 7]}>
      {SKY_STARS.map(([x, y], i) => {
        const on = pop(p.ago(i), 0, 0.5);
        const r = mix(13, 20, on) * (1 + swing(t, 1.6, i * 0.4) * 0.05);
        return (
          <g key={i}>
            {on > 0 && <circle cx={x} cy={y} r={34 * on} fill="#FFE58A" opacity={0.22 + swing(t, 1.4, i) * 0.05} />}
            <Star x={x} y={y} r={r} fill={on > 0 ? "#FFE169" : "#8C97CE"} />
            {on > 0.8 && <path d={`M${x - 6} ${y - 1} q2 -3 4 0 M${x + 2} ${y - 1} q2 -3 4 0 M${x - 3} ${y + 4} q3 3 6 0`} stroke="#A8742A" strokeWidth={1.8} fill="none" strokeLinecap="round" />}
            <Sparkles x={x} y={y} k={p.ago(i) / 0.9} r={32} />
          </g>
        );
      })}
    </NightWindow>
  );
}

const NIGHT_THINGS: Pt[] = [[204, 78], [262, 142], [366, 86], [290, 58]];
/** The moon peeps out from behind a cloud. */
function findMoon(p: Play): ReactNode {
  const { t, over } = p;
  const out = ease(over, 0, 1.2);
  const shake = (i: number) => (p.wrong === i ? swing(p.oops, 0.35) * 7 * Math.max(0, 1 - p.oops) : 0);
  const [mx, my] = NIGHT_THINGS[2];
  return (
    <NightWindow t={t} face={over >= 0 ? "joy" : "smile"} front={over >= 0 ? [52, -124 + swing(t, 0.8) * 8, 8] : [44, -84, 7]}>
      <Star x={NIGHT_THINGS[0][0] + shake(0)} y={NIGHT_THINGS[0][1]} r={17} fill="#FFE169" />
      <Star x={NIGHT_THINGS[3][0] + shake(3)} y={NIGHT_THINGS[3][1]} r={13} fill="#FFE169" />
      <Moon x={mx} y={my - out * 6} r={mix(27, 34, out)} sleepy={over > 1.4} />
      <g opacity={0.92}>
        <Cloud x={mix(mx + 14, 520, out)} y={my + 26} s={0.8} />
        <Cloud x={NIGHT_THINGS[1][0] + shake(1) + swing(t, 6) * 3} y={NIGHT_THINGS[1][1]} s={0.95} />
      </g>
      <Sparkles x={mx} y={my} k={(over - 0.6) / 1.1} r={62} n={8} />
    </NightWindow>
  );
}

/** Flat on his back in bed, head on the pillow, looking up; the arm holds Teddy. */
const LyingBear = ({ t, face = "soft", breath = 0, teddy = true, ...rest }: { t: number; breath?: number; teddy?: boolean } & Partial<PersonProps>) => (
  <g transform={`translate(312 ${214 - breath}) rotate(-86)`}>
    <Person who="bearPyjamas" x={0} y={0} s={S} face={face} shut={blink(t)} back={[-20, -50, -4]} front={[30, -62, 6]} hold={teddy && <g transform="translate(8 -6) rotate(70)"><Teddy s={0.95} /></g>} {...rest} />
  </g>
);
/** The blanket over someone who lies down: it covers from x = `from` to the foot of the bed. */
const Blanket = ({ from, breath = 0 }: { from: number; breath?: number }) => {
  const top = 189 - breath;
  const end = Math.max(from + 34, 340);
  return (
    <>
      <path d={`M${from} 262 V${top + 10} Q${from} ${top} ${from + 12} ${top} Q${(from + end) / 2} ${top - 3 - breath} ${end} ${top + 6} Q386 ${top + 14} 386 230 V262 Q${(from + 386) / 2} 272 ${from} 262Z`} fill="#6C8CE8" />
      {upTo(4).map((i) => {
        const x = 366 - i * 40;
        return x > from + 26 && <Star key={i} x={x} y={i % 2 ? 214 : 240} r={8} fill="#FFE169" />;
      })}
      <path d={`M${from - 3} 263 V${top + 10} Q${from - 2} ${top - 4} ${from + 10} ${top - 4} H${from + 18} V263Z`} fill="#DCE6FF" />
    </>
  );
};

const PULL = [334, 302, 270, 240];
/** The blanket lies at the foot of the bed; the finger pulls it up to his chin. */
function pullBlanket(p: Play): ReactNode {
  const { t } = p;
  const k = p.over >= 0 ? 1 : p.clean.reduce((a, b) => a + b, 0) / PULL.length;
  const from = mix(344, 252, k);
  const cold = k < 0.5 ? swing(t, 0.18) * 0.8 : 0;
  const arrow = 0.5 + 0.5 * swing(t, 1.2);
  return (
    <Bedroom t={t} lamp={0.6} curtain={1} dark={0.22} bed={<g transform={`translate(${cold} 0)`}><LyingBear t={t} face={p.over >= 0 ? "joy" : k > 0.5 ? "smile" : "worried"} /></g>} quilt={<Blanket from={from} />}>
      {p.over < 0 && <path d={`M${from - 14 - arrow * 8} 176 h-26 m9 -10 l-10 10 l10 10`} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + arrow * 0.4} />}
      <Hearts t={p.over - 0.4} x={236} y={150} />
    </Bedroom>
  );
}

/** In through the nose, and out: a tap for every breath out. */
function breathing(p: Play): ReactNode {
  const { t, last } = p;
  const blowing = last >= 0 && last < 2.4;
  const breath = blowing ? mix(7, 0, ease(last, 0, 1.8)) : ease(((last >= 0 ? last - 2.4 : t) % 5) / 5, 0, 0.6) * 7;
  return (
    <Bedroom t={t} lamp={0.4} curtain={1} dark={0.34} shadows={<RoomWindow open={1} t={t} />} bed={<LyingBear t={t} face={blowing ? "hug" : "soft"} talk={blowing ? 0.3 : 0} />} quilt={<Blanket from={252} breath={breath} />}>
      {blowing &&
        upTo(3).map((i) => {
          const k = Math.min(1, last / 2 + i * 0.1);
          return <path key={i} d={`M${216 + (i - 1) * 15} ${176 - k * 60} q9 -8 0 -16 q-9 -8 0 -16`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.sin(Math.min(1, last / 2.2) * Math.PI) * 0.9} />;
        })}
    </Bedroom>
  );
}

/** The lamp goes out, moonlight falls on the bed, and he sleeps. */
function goodNight({ t }: Play): ReactNode {
  const off = ease(t, 0.6, 1.2);
  const breath = 3 + swing(t, 4) * 3;
  return (
    <Bedroom
      t={t}
      lamp={0.4 * (1 - off)}
      curtain={1}
      dark={mix(0.34, 0.5, off)}
      shadows={
        <>
          <RoomWindow open={1} t={t} />
          <Moonbeam a={off} />
        </>
      }
      bed={<LyingBear t={0} face={t > 1.4 ? "hug" : "soft"} />}
      quilt={<Blanket from={252} breath={breath} />}
    >
      <Shade a={0.1 * off} />
      {t > 2 && (
        <g transform="translate(-34 0)">
          <Zs t={t - 2} />
        </g>
      )}
    </Bedroom>
  );
}

const close = { x: 262, y: 196, z: 1.4 };

export const BEDTIME_SCENES: Scene[] = [
  { min: 6, draw: tired, cam: ({ t }) => ({ x: 226, y: mix(170, 210, ease(t, 0.5, 4)), z: mix(1.05, 1.35, ease(t, 0.5, 4)) }), still: 2.4 },
  {
    min: 1,
    draw: beforeBed,
    ready: 0.4,
    hold: 2.4,
    options: [
      <Lolly key="sweet" x={0} y={0} s={1.2} />,
      <g key="brush">
        <On x={-16} y={8} s={1.05}><Tooth /></On>
        <Toothbrush x={8} y={-26} s={0.55} r={38} />
      </g>,
    ],
  },
  { min: 1, draw: brushing, hold: 3.4, rubs: TEETH_RUBS },
  {
    min: 1,
    draw: whichFriend,
    ready: 0.4,
    hold: 3,
    cam: () => ({ x: 256, y: 190, z: 1.3 }),
    options: [<Ball key="ball" x={0} y={0} r={32} />, <Teddy key="teddy" x={0} y={-8} s={1.15} />],
  },
  { min: 5, draw: storyTime, cam: ({ t }) => ({ x: 270, y: 150, z: mix(1.05, 1.22, ease(t, 0, 4)) }) },
  { min: 1, draw: countStars, hold: 2.4, spots: () => SKY_STARS.map(([x, y]) => ({ x, y, r: 33 })) },
  { min: 1, draw: findMoon, hold: 3.4, spots: () => NIGHT_THINGS.map(([x, y], i) => ({ x, y, r: i === 2 ? 44 : i === 1 ? 40 : 32 })) },
  { min: 1, draw: pullBlanket, hold: 2.8, cam: () => close, rubs: PULL.map((x) => ({ x, y: 216, r: 40, step: 0, need: 26 })) },
  { min: 1, draw: breathing, hold: 3, cam: () => close, spots: () => [{ x: 270, y: 210, r: 84 }] },
  { min: 7, draw: goodNight, cam: ({ t }) => ({ x: mix(262, 268, ease(t, 1, 6)), y: mix(196, 178, ease(t, 1, 6)), z: mix(1.4, 1.25, ease(t, 1, 6)) }) },
];
