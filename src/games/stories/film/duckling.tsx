/** "Vịt con đi lạc": a butterfly, a wood that looks big, and staying in one place. */
import type { ReactNode } from "react";
import { Person } from "@/games/shared/action-pic/people";
import { Tree } from "@/games/shared/action-pic/props";
import { Camera, H, Hearts, Star, W, blink, ease, hop, mix, mixLimb, swing, steady, talking, type Shot } from "./kit";
import { Balloon, Cloud, Flower, Sun, Under } from "./sets";

const INK = "#4A2C20";

interface DuckProps {
  /** Between the feet, on the ground (or the water line). */
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  /** Little and yellow; else Mother Duck with her blue scarf. */
  baby?: boolean;
  t: number;
  /** Steps per second while waddling. */
  walk?: number;
  swim?: boolean;
  face?: "smile" | "joy" | "sad" | "hug" | "o";
  talk?: number;
  /** Wing lifted, 0 to 1. */
  wing?: number;
  /** Eyes, -1 to 1 each way. */
  gaze?: [number, number];
  headOnly?: boolean;
}

function Duck({ x, y, s = 1, flip = false, baby = false, t, walk = 0, swim = false, face = "smile", talk = 0, wing = 0, gaze = [0, 0], headOnly = false }: DuckProps) {
  const [body, shade, bill] = baby ? ["#FFD84D", "#F2BC2B", "#FF9A3C"] : ["#FFFFFF", "#DCE4EE", "#FFA63C"];
  const a = t * walk * Math.PI * 2;
  const rock = walk ? Math.sin(a) * 5 : swim ? swing(t, 2) * 2 : 0;
  const foot = (side: number) => (walk ? Math.sin(a) * side * 9 : 0);
  const lift = (side: number) => (walk ? Math.max(0, Math.cos(a) * side) * 5 : 0);
  const shut = blink(t, x * 0.01);
  const open = Math.max(talk * 7, face === "joy" ? 6 : face === "o" ? 4 : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {!headOnly &&
        !swim &&
        [-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * 9 + foot(d)} ${-lift(d)})`}>
            <path d="M0 -18 V-4" stroke={bill} strokeWidth={5} strokeLinecap="round" />
            <path d="M-5 0 Q-2 -7 3 -6 L14 -3 Q16 0 13 0Z" fill={bill} />
          </g>
        ))}
      <g transform={`rotate(${rock} 0 -10)`}>
        {!headOnly && (
          <>
            <path d="M-34 -40 Q-52 -52 -54 -62 Q-38 -62 -22 -52Z" fill={body} />
            <path d="M-44 -46 C-46 -12 -20 -8 2 -8 C28 -8 38 -24 34 -44 C24 -62 -30 -62 -44 -46Z" fill={body} />
            <path d="M-40 -34 C-34 -12 -14 -8 2 -8 C22 -8 32 -16 34 -30 C16 -16 -22 -16 -40 -34Z" fill={shade} />
          </>
        )}
        {/* The neck is short on a duckling. */}
        <path d={baby ? "M4 -48 L10 -62 H30 L34 -44Z" : "M4 -46 Q14 -66 10 -84 H32 Q34 -62 34 -42Z"} fill={body} />
        {!baby && <path d="M8 -64 Q22 -54 35 -63 L35 -53 Q22 -45 8 -54Z" fill="#4DB6E8" />}
        {!baby && !headOnly && <path d="M10 -58 L-6 -48 L0 -42 L14 -53Z" fill="#339BCE" />}
        <g transform={`translate(${baby ? "18 -74" : "20 -98"})`}>
          <path d={baby ? "M-2 -24 q-4 -10 4 -13 M3 -24 q2 -8 9 -8" : "M-4 -22 q-8 -8 -2 -14 M2 -23 q0 -8 7 -10"} stroke={body} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <circle r={25} fill={body} />
          <g transform={`translate(${gaze[0] * 2.5} ${gaze[1] * 2.5})`}>
            {face === "hug" || face === "joy" || shut ? (
              <path d={face === "hug" ? "M-6 -4 q4 5 8 0 M11 -4 q4 5 8 0" : shut && face !== "joy" ? "M-6 -3 h8 M11 -3 h8" : "M-6 -3 q4 -7 8 0 M11 -3 q4 -7 8 0"} stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
            ) : (
              [-2, 15].map((ex) => (
                <g key={ex}>
                  <ellipse cx={ex} cy={-4} rx={3.6} ry={4.6} fill={INK} />
                  <circle cx={ex + 1.2} cy={-6} r={1.4} fill="#FFFFFF" />
                </g>
              ))
            )}
          </g>
          {face === "sad" && <path d="M-7 -11 q4 -4 8 -4 M12 -15 q4 0 8 4" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />}
          <ellipse cx={-7} cy={6} rx={5} ry={3.4} fill="#FF8D8D" opacity={0.55} />
          {/* The bill opens downwards. */}
          {open > 0 && <path d={`M4 6 Q18 ${8 + open * 1.9} 30 6Z`} fill="#C4502B" />}
          {open > 0 && <path d={`M6 ${7 + open * 0.7} Q17 ${10 + open * 1.9} 27 ${7 + open * 0.7} Q17 ${7 + open} 6 ${7 + open * 0.7}Z`} fill={bill} />}
          <path d={face === "sad" ? "M2 8 Q8 -3 18 1 Q28 2 32 9 Q18 3 2 8Z" : "M2 4 Q10 -5 18 0 Q28 0 33 5 Q18 13 2 4Z"} fill={bill} />
          {face === "sad" && baby && <path d="M20 4 q-6 9 0 12 q6 -3 0 -12z" fill="#4DB8F0" transform={`translate(0 ${((t * 9) % 14) - 2})`} opacity={1 - ((t * 9) % 14) / 16} />}
        </g>
        {!headOnly && <g transform={`translate(-4 -44) rotate(${wing * -62 + (walk ? Math.sin(a) * 6 : 0)})`}>
          <path d="M8 -6 C2 14 -18 20 -32 8 C-28 6 -26 2 -26 -2 C-18 -12 0 -14 8 -6Z" fill={shade} />
        </g>}
      </g>
    </g>
  );
}

const Butterfly = ({ x, y, t }: { x: number; y: number; t: number }) => {
  const flap = 0.3 + 0.7 * Math.abs(swing(t, 0.42));
  return (
    <g transform={`translate(${x} ${y + swing(t, 1.1) * 6}) rotate(16)`}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d * flap} 1)`}>
          <ellipse cx={10} cy={-6} rx={10} ry={9} fill="#B06BE8" />
          <ellipse cx={8} cy={7} rx={7} ry={6} fill="#FF8FD0" />
          <circle cx={11} cy={-6} r={3.6} fill="#FFE27A" />
        </g>
      ))}
      <path d="M0 -10 V10 M-1 -10 q-3 -6 -6 -7 M1 -10 q3 -6 6 -7" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Reeds = ({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${swing(t, 3.6, x) * 2.5})`}>
    <path d="M-10 0 Q-12 -30 -18 -46 M0 0 V-58 M10 0 Q12 -26 20 -40" stroke="#4FA653" strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={-4.5} y={-74} width={9} height={24} rx={4.5} fill="#9A6340" />
    <rect x={-23} y={-60} width={8} height={20} rx={4} fill="#9A6340" transform="rotate(-10 -19 -50)" />
  </g>
);

const LAKE = (
  <>
    <rect width={W} height={H} fill="#BFE8FF" />
    <path d="M0 136 Q110 96 240 124 T480 112 V180 H0Z" fill="#BFE9A9" />
    <Tree x={40} y={156} s={0.95} />
    <Tree x={98} y={150} s={0.65} />
    <Tree x={438} y={150} s={1.05} />
    <Tree x={376} y={146} s={0.65} />
    <path d="M0 150 H480 V240 H0Z" fill="#7FCBEE" />
    <path d="M0 150 Q240 164 480 150 V146 H0Z" fill="#9BDA86" />
    <path d="M60 178 h46 M300 172 h56 M190 192 h40 M390 200 h40" stroke="#C6EBFA" strokeWidth={4} strokeLinecap="round" />
    {[[142, 184], [352, 192]].map(([x, y]) => (
      <g key={x}>
        <path d={`M${x} ${y} L${x + 21} ${y - 4} A21 7 0 1 1 ${x + 14} ${y - 6}Z`} fill="#5CB86A" />
        <path d={`M${x - 8} ${y - 3} q-8 -10 -1 -12 q2 -8 8 -9 q6 1 8 9 q7 2 -1 12z`} fill="#FF9DBB" />
      </g>
    ))}
    <path d="M0 230 Q120 214 260 226 T480 218 V320 H0Z" fill="#98D882" />
    <path d="M0 262 Q240 248 480 262 V304 Q240 290 0 304Z" fill="#EBDDB8" />
  </>
);

const Lake = ({ t, children }: { t: number; children: ReactNode }) => (
  <>
    {LAKE}
    <Sun x={150} y={44} t={t} />
    <Cloud x={226 + t * 3} y={52} s={0.85} />
    <Reeds x={64} y={238} t={t} />
    <Reeds x={420} y={232} s={0.9} t={t} />
    <Flower x={120} y={250} c="#FF8FAE" t={t} />
    <Flower x={330} y={246} c="#FFFFFF" t={t} />
    {children}
  </>
);

/** Mother Duck in front, three ducklings in a row behind her. */
function byThePond(t: number): ReactNode {
  const x = mix(196, 360, steady(t, 0, 7));
  return (
    <Camera x={x - 46} y={mix(160, 190, ease(t, 0.5, 4))} z={mix(1, 1.32, ease(t, 0.5, 4))}>
      <Lake t={t}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Under x={x - 68 - i * 38} y={292} r={18} />
            <Duck baby x={x - 68 - i * 38} y={290} s={0.46} t={t + i * 0.17} walk={2.2} face={i === 2 ? "joy" : "smile"} />
          </g>
        ))}
        <Under x={x} y={292} r={36} />
        <Duck x={x} y={290} s={0.98} t={t} walk={1.25} talk={talking(t, 2.2, 3.4)} />
      </Lake>
    </Camera>
  );
}

/** The last one sees a butterfly, and runs the other way. */
function butterfly(t: number): ReactNode {
  const chase = ease(t, 1.4, 5);
  const bx = t < 1.4 ? mix(300, 216, ease(t, 0, 1.2)) : mix(216, 392, chase);
  const x = mix(178, 330, ease(t, 1.7, 5.2));
  const family = mix(0, 200, steady(t, 0, 5));
  const running = t > 1.7;
  return (
    <Camera x={mix(232, 292, ease(t, 1.2, 4.6))} y={mix(170, 196, ease(t, 0, 2))} z={mix(1.12, 1.5, ease(t, 0, 2))}>
      <Lake t={t}>
        {/* The others walk on to the left and never notice. */}
        <Duck x={104 - family} y={278} s={0.86} flip t={t} walk={1.25} />
        <Duck baby x={150 - family} y={280} s={0.44} flip t={t} walk={2.2} />
        <Duck baby x={186 - family} y={280} s={0.44} flip t={t + 0.2} walk={2.2} />
        <Under x={x} y={296} r={22} />
        <Duck baby x={x} y={294 - (running ? hop(t % 0.75, 0, 0.45) * 16 : 0)} s={0.62} t={t} walk={running ? 3 : 0} wing={running ? 0.6 + 0.4 * swing(t, 0.3) : 0} face={t > 0.8 ? "joy" : "o"} gaze={[0.7, -0.9]} />
        <Butterfly x={bx} y={204 - hop(chase, 0, 1) * 26} t={t} />
      </Lake>
    </Camera>
  );
}

const Trunk = ({ x, w, c }: { x: number; w: number; c: string }) => <path d={`M${x} 0 H${x + w} Q${x + w - 3} 180 ${x + w + 12} 262 H${x - 12} Q${x + 3} 180 ${x} 0Z`} fill={c} />;

const WOOD = (
  <>
    <rect width={W} height={H} fill="#A9DCC0" />
    <path d="M0 60 Q120 30 240 60 T480 50 V262 H0Z" fill="#8ACBA3" />
    <Trunk x={66} w={24} c="#7FA48A" />
    <Trunk x={196} w={20} c="#7FA48A" />
    <Trunk x={342} w={22} c="#7FA48A" />
    <path d="M0 236 Q240 216 480 236 V320 H0Z" fill="#6DB777" />
    <Trunk x={4} w={44} c="#94694A" />
    <Trunk x={414} w={50} c="#94694A" />
    <circle cx={438} cy={168} r={9} fill="#6E4A33" />
    <path d="M-10 0 H490 V52 Q460 78 428 58 Q396 86 356 58 Q318 82 280 54 Q240 80 204 54 Q166 82 128 56 Q88 82 52 58 Q20 80 -10 56Z" fill="#4E9E5F" />
    <path d="M0 268 Q240 252 480 268 V320 H0Z" fill="#7FC884" />
    {/* Mushrooms and ferns. */}
    {[[96, 276, 1], [118, 282, 0.7], [372, 274, 0.9]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-6 0 V-14 H6 V0Z" fill="#FFF3DC" />
        <path d="M-17 -12 Q-15 -31 0 -31 Q15 -31 17 -12Z" fill="#F2695C" />
        <circle cx={-6} cy={-20} r={3} fill="#FFFFFF" />
        <circle cx={5} cy={-23} r={2.6} fill="#FFFFFF" />
      </g>
    ))}
    <path d="M330 262 q-6 -22 -22 -28 M330 262 q0 -26 2 -36 M330 262 q8 -20 24 -26" stroke="#4E9E5F" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M56 270 q-6 -18 -18 -24 M56 270 q2 -20 4 -30 M56 270 q8 -16 20 -18" stroke="#4E9E5F" strokeWidth={6} fill="none" strokeLinecap="round" />
  </>
);

/** Mother, for the balloon he thinks or speaks of her in. */
const MumFace = () => (
  <g transform="translate(-12 60) scale(0.64)">
    <Duck x={0} y={0} t={0.5} headOnly />
  </g>
);

/** Nobody there. He is scared, and remembers: stay where you are. */
function lost(t: number): ReactNode {
  const look = t < 1.2 ? -1 : t < 2.2 ? 1 : 0;
  const calm = ease(t, 2.6, 3.2);
  const shake = t < 2.6 ? swing(t, 0.18) * 0.8 : 0;
  return (
    <Camera x={240} y={mix(160, 206, ease(t, 0.4, 2.8))} z={mix(1, 1.55, ease(t, 0.4, 2.8))}>
      {WOOD}
      <ellipse cx={230} cy={290} rx={mix(24, 34, calm)} ry={8} fill="#A8E2A6" />
      <Under x={230} y={291} r={22} />
      <Duck baby x={(look < 0 ? 246 : 226) + shake} y={290} s={0.66} flip={look < 0} t={t} face={calm > 0.5 ? "smile" : "sad"} gaze={calm > 0.5 ? [0.5, -0.8] : [0.8, 0]} />
      <Balloon x={278} y={158} r={33} tx={248} ty={214} thought fill="#CDEBFF" k={calm}>
        <MumFace />
      </Balloon>
      {/* One leaf comes down: time goes by while he waits. */}
      <path transform={`translate(${170 + swing(t, 1.8) * 18} ${70 + ((t * 26) % 220)}) rotate(${swing(t, 1.8) * 40})`} d="M0 0 q9 -9 18 0 q-9 9 -18 0z" fill="#F2B84B" />
    </Camera>
  );
}

/** Uncle Frog hops up, crouches down and asks for Mum's name. */
function uncleFrog(t: number): ReactNode {
  const come = steady(t, 0, 1.4);
  const x = mix(440, 316, come);
  const up = come < 1 ? Math.abs(Math.sin(come * Math.PI * 2)) * 34 : 0;
  const ask = ease(t, 1.6, 2);
  return (
    <Camera x={mix(250, 260, ease(t, 0, 2))} y={mix(180, 194, ease(t, 0.6, 2.2))} z={mix(1.15, 1.4, ease(t, 0.6, 2.2))}>
      {WOOD}
      <Under x={204} y={291} r={22} />
      <Under x={x} y={296} r={34 - up * 0.3} />
      <Duck baby x={200} y={290} s={0.66} t={t} face={t > 1.4 ? "o" : "sad"} gaze={[0.7, -0.7]} />
      <Person
        who="frogUncle"
        x={x}
        y={294 - up}
        s={0.68}
        flip
        face="smile"
        talk={talking(t, 1.7, 5)}
        shut={blink(t)}
        gaze={[0.8, 0.9]}
        lean={ask * 14}
        tilt={ask * 5}
        {...(come < 1 ? { front: [30, -128, 6] as const, back: [-30, -128, -6] as const } : { front: mixLimb([24, -80, 6], [44, -88, 8], ask), back: mixLimb([-24, -80, -5], [14, -64, -8], ask) })}
      />
      <Balloon x={246} y={112} r={27} tx={284} ty={152} k={ask}>
        <text y={15} textAnchor="middle" fontSize={42} fontWeight={900} fill="#3DA35A">
          ?
        </text>
      </Balloon>
    </Camera>
  );
}

/** He tells her name, and Uncle Frog calls out for her through the wood. */
function callsMum(t: number): ReactNode {
  const call = ease(t, 3.4, 3.9);
  return (
    <Camera x={mix(256, 246, call)} y={mix(194, 184, call)} z={mix(1.42, 1.18, call)}>
      {WOOD}
      <Under x={204} y={291} r={22} />
      <Under x={316} y={296} r={34} />
      <Duck baby x={200} y={290} s={0.66} t={t} face={call > 0.5 ? "joy" : "smile"} talk={talking(t, 0.4, 3)} gaze={[0.7, -0.7]} wing={call > 0.5 ? 0.6 + 0.3 * swing(t, 0.4) : 0.5 * ease(t, 0.4, 0.8)} />
      <Balloon x={220} y={132} r={35} tx={216} ty={212} fill="#CDEBFF" k={ease(t, 0.6, 1) * (1 - call)}>
        <MumFace />
      </Balloon>
      {/* Hands round his mouth, and the sound goes out in rings. */}
      <Person
        who="frogUncle"
        x={316}
        y={294}
        s={0.68}
        flip
        face={call > 0.5 ? "joy" : "smile"}
        talk={call > 0.5 ? 0.75 + 0.25 * swing(t, 0.6) : 0}
        shut={blink(t)}
        gaze={[0.8, 0.6]}
        lean={mix(12, -5, call)}
        tilt={mix(5, -8, call)}
        bothInFront
        front={mixLimb([30, -76, 8], [34, -126, 12], call)}
        back={mixLimb([14, -64, -8], [10, -122, -14], call)}
      />
      {call > 0.8 &&
        [0, 1, 2].map((i) => {
          const k = (t * 0.8 + i / 3) % 1;
          return <path key={i} d={`M${262 - k * 130} ${166 - 12 - k * 34} Q${246 - k * 146} 166 ${262 - k * 130} ${166 + 12 + k * 34}`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(k * Math.PI)} />;
        })}
    </Camera>
  );
}

/** Mother comes running, and her wing goes round him. */
function found(t: number): ReactNode {
  if (t < 2) {
    const k = steady(t, 0.2, 2);
    return (
      <Camera x={mix(270, 232, k)} y={186} z={1.2}>
        {WOOD}
        <Person who="frogUncle" x={344} y={294} s={0.68} flip face="joy" front={[52, -118, 7]} back={[-24, -80, -5]} />
        <Under x={mix(40, 176, k)} y={294} r={34} />
        <Duck x={mix(40, 176, k)} y={292} s={0.96} t={t} walk={2.6} wing={0.8 + 0.2 * swing(t, 0.3)} face="joy" />
        <Under x={mix(276, 252, ease(t, 1, 2))} y={291} r={20} />
        <Duck baby x={mix(276, 252, ease(t, 1, 2))} y={290 - (t > 0.6 ? hop(t % 0.5, 0, 0.35) * 14 : 0)} s={0.62} flip t={t} walk={t > 1 ? 2.8 : 0} wing={t > 0.6 ? 0.9 : 0} face={t > 0.5 ? "joy" : "o"} />
      </Camera>
    );
  }
  const h = t - 2;
  const rock = swing(h, 3) * 1.8;
  const wrap = ease(h, 0, 0.6);
  return (
    <Camera x={mix(232, 226, ease(h, 0, 2))} y={mix(196, 206, ease(h, 0, 2))} z={mix(1.45, 1.66, ease(h, 0, 2.4))}>
      {WOOD}
      <Person who="frogUncle" x={330} y={294} s={0.68} flip face="smile" tilt={6} bothInFront front={[8, -104, 9]} back={[0, -100, -9]} />
      {[0, 1].map((i) => (
        <Duck key={i} baby x={118 - i * 34} y={288 - hop((h + i * 0.35) % 1.1, 0, 0.45) * 12} s={0.48} t={h + i} face="joy" wing={0.6} />
      ))}
      <Under x={210} y={294} r={52} />
      <g transform={`rotate(${rock} 210 292)`}>
        <Duck x={196} y={292} s={0.98} t={h} face="hug" gaze={[0.6, 1]} />
        <Duck baby x={238} y={291} s={0.62} flip t={h} face="hug" />
        {/* Mother's wing over his back. */}
        <path d={`M194 256 C${mix(204, 214, wrap)} 250 ${mix(214, 246, wrap)} 256 ${mix(212, 262, wrap)} 270 C${mix(212, 252, wrap)} 286 ${mix(200, 222, wrap)} 284 194 272Z`} fill="#EAF0F7" stroke="#DCE4EE" strokeWidth={2} />
      </g>
      <Hearts t={h - 0.5} x={226} y={176} />
    </Camera>
  );
}

/** Mother says thank you, and so does he, with a deep bow. */
function thankFrog(t: number): ReactNode {
  const mum = hop(t, 0.8, 2.6);
  const baby = hop(t, 3.6, 5.4);
  return (
    <Camera x={mix(236, 246, ease(t, 0, 3))} y={mix(186, 198, ease(t, 0, 3))} z={mix(1.24, 1.4, ease(t, 0, 3))}>
      {WOOD}
      <Under x={154} y={294} r={38} />
      <Under x={236} y={292} r={22} />
      <Under x={336} y={297} r={34} />
      <g transform={`rotate(${mum * 13} 154 292)`}>
        <Duck x={154} y={292} s={0.96} t={t} face={mum > 0.3 ? "hug" : "smile"} talk={talking(t, 0.6, 3)} wing={0.35 * ease(t, 0.4, 0.8)} />
      </g>
      <g transform={`rotate(${baby * 22} 236 290)`}>
        <Duck baby x={232} y={291} s={0.62} t={t} face={baby > 0.3 ? "hug" : "joy"} talk={talking(t, 3.6, 5.8)} />
      </g>
      <Person who="frogUncle" x={336} y={295} s={0.68} flip face="joy" lean={5} tilt={6} front={[38, -132 + swing(t, 0.8) * 8, 9]} back={[2, -100, -10]} bothInFront />
      <Balloon x={248} y={112} r={27} tx={mix(206, 246, ease(t, 3.2, 3.6))} ty={mix(182, 222, ease(t, 3.2, 3.6))} k={ease(t, 0.8, 1.2)}>
        <path d="M0 13 C-23 -3 -13 -20 0 -7 C13 -20 23 -3 0 13Z" fill="#FF5C7A" transform={`scale(${1 + swing(t, 1) * 0.08})`} />
      </Balloon>
    </Camera>
  );
}

/** Praise for waiting, one thing to remember, and home, close together. */
function closeToMum(t: number): ReactNode {
  if (t < 3.4) {
    return (
      <Camera x={226} y={200} z={mix(1.5, 1.62, ease(t, 0, 3))}>
        {WOOD}
        <Under x={196} y={294} r={38} />
        <Under x={276} y={292} r={22} />
        <g transform="rotate(7 196 292)">
          <Duck x={190} y={292} s={0.96} t={t} talk={talking(t, 0.3, 3.3)} gaze={[0.6, 1]} wing={0.3 + 0.15 * swing(t, 1.2)} />
        </g>
        <Duck baby x={276} y={291} s={0.64} flip t={t} face={t > 1.4 ? "joy" : "smile"} gaze={[0.6, -0.9]} wing={t > 1.4 ? 0.3 + 0.3 * swing(t, 0.4) : 0} />
        <Star x={286} y={mix(222, 206, ease(t, 1.4, 1.9))} r={10 * ease(t, 1.4, 1.9)} fill="#FFD23F" />
      </Camera>
    );
  }
  const h = t - 3.4;
  const x = mix(196, 330, steady(h, 0, 6));
  const going = h < 6;
  return (
    <Camera x={x - 30} y={186} z={1.28}>
      <Lake t={t}>
        {[1, 2].map((i) => (
          <g key={i}>
            <Under x={x - 34 - i * 38} y={292} r={18} />
            <Duck baby x={x - 34 - i * 38} y={290} s={0.46} t={t + i * 0.17} walk={going ? 2.2 : 0} />
          </g>
        ))}
        <Under x={x} y={292} r={36} />
        <Duck x={x} y={290} s={0.98} t={t} walk={going ? 1.25 : 0} talk={talking(h, 0.2, 2.6)} gaze={[0.5, 0.8]} />
        {/* The youngest walks right beside her now. */}
        <Under x={x + 22} y={300} r={20} />
        <Duck baby x={x + 20} y={299} s={0.54} t={t + 0.1} walk={going ? 2.2 : 0} face="joy" />
        <Hearts t={h - 0.4} x={x + 6} y={164} n={2} />
      </Lake>
    </Camera>
  );
}

export const DUCKLING_SHOTS: Shot[] = [
  { min: 5.6, draw: byThePond },
  { min: 5.4, draw: butterfly },
  { min: 5, draw: lost },
  { min: 5, draw: uncleFrog },
  { min: 6.4, draw: callsMum },
  { min: 5.6, draw: found },
  { min: 6.4, draw: thankFrog },
  { min: 8, draw: closeToMum },
];
