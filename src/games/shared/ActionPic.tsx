/**
 * Pictures of what someone DOES, drawn as small scenes (original inline SVG),
 * for the questions where an emoji was too vague: "đỡ bạn dậy" used to be 🤝,
 * which reads as a handshake. Here one child pulls the other up by the hand,
 * with an arrow pointing up. Vector, so they stay sharp at any size.
 *
 * Use as an option or picture id: "@help-up". `isActionPic` tells them apart
 * from emoji.
 */
import type { ReactNode } from "react";
import { useSettings } from "@/game-engine/settings";

export const isActionPic = (id: string) => id.startsWith("@");

/** Draws "@help-up" (or any emoji string, as text) at `size` pixels. */
export function Pic({ id, size, className }: { id: string; size: number; className?: string }) {
  if (!isActionPic(id)) {
    return (
      <span className={`leading-none ${className ?? ""}`} style={{ fontSize: size }} aria-hidden>
        {id}
      </span>
    );
  }
  const scene = SCENES[id.slice(1)];
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} className={className} aria-hidden style={{ display: "block", overflow: "visible" }}>
      {scene ? scene() : null}
    </svg>
  );
}

// --- People -----------------------------------------------------------------------------

type Face = "smile" | "sad" | "cry" | "laugh" | "o" | "shy" | "angry" | "worried";

interface Body {
  /** Feet position in the scene. */
  x: number;
  y: number;
  /** 1 = a child about 70 units tall. */
  s?: number;
  /** Which way the person looks: 1 right, -1 left. */
  dir?: 1 | -1;
  /**
   * Limb angles in degrees, seen from the front the person faces:
   * 0 straight down, 90 straight forward, 180 straight up, -90 straight back.
   */
  fa?: number;
  ba?: number;
  /** Forearm bend for the front and back arm (added to the upper arm angle). */
  fe?: number;
  be?: number;
  fl?: number;
  bl?: number;
  /** Knee bend for the front and back leg. */
  fk?: number;
  bk?: number;
  /** Lean of the whole body, degrees forward. */
  lean?: number;
  /** Sitting on the ground: legs straight out. */
  sit?: boolean;
  face?: Face;
  shirt?: string;
  pants?: string;
  hair?: string;
  /** Mum, Dad or Grandma: taller, different hair. */
  kind?: "kid" | "girl" | "mum" | "dad" | "gran";
  /** Point the front (or back) arm at this spot in the scene, stretched to reach it. */
  reach?: { x: number; y: number };
  reachBack?: { x: number; y: number };
  /** Something held in the front hand. */
  hold?: ReactNode;
  /** Something held in the back hand. */
  holdBack?: ReactNode;
}

const SKIN = "#F6C9A0";
const rad = (d: number) => (d * Math.PI) / 180;
/** Point at `len` from (x, y) along angle `deg` (0 down, 90 forward = +x). */
const at = (x: number, y: number, len: number, deg: number) => ({ x: x + Math.sin(rad(deg)) * len, y: y + Math.cos(rad(deg)) * len });

function eyes(cx: number, cy: number, face: Face) {
  if (face === "laugh" || face === "shy")
    return <path d={`M${cx - 9} ${cy} q3 -3.5 6 0 M${cx + 3} ${cy} q3 -3.5 6 0`} stroke="#2B1B12" strokeWidth="2.2" fill="none" strokeLinecap="round" />;
  if (face === "angry")
    return (
      <>
        <path d={`M${cx - 10} ${cy - 5} l7 3 M${cx + 10} ${cy - 5} l-7 3`} stroke="#2B1B12" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx={cx - 5} cy={cy + 1} r="2.2" fill="#2B1B12" />
        <circle cx={cx + 5} cy={cy + 1} r="2.2" fill="#2B1B12" />
      </>
    );
  return (
    <>
      {(face === "sad" || face === "cry" || face === "worried") && (
        <path d={`M${cx - 10} ${cy - 4} l6 -2 M${cx + 10} ${cy - 4} l-6 -2`} stroke="#2B1B12" strokeWidth="1.8" strokeLinecap="round" />
      )}
      <circle cx={cx - 5} cy={cy + 1} r="2.3" fill="#2B1B12" />
      <circle cx={cx + 5} cy={cy + 1} r="2.3" fill="#2B1B12" />
    </>
  );
}

function mouth(cx: number, cy: number, face: Face) {
  switch (face) {
    case "laugh":
      return <path d={`M${cx - 6} ${cy} h12 q0 8 -6 8 q-6 0 -6 -8z`} fill="#B23A48" />;
    case "sad":
    case "worried":
      return <path d={`M${cx - 5} ${cy + 4} q5 -5 10 0`} stroke="#B23A48" strokeWidth="2.2" fill="none" strokeLinecap="round" />;
    case "cry":
      return <ellipse cx={cx} cy={cy + 3} rx="4" ry="3" fill="#B23A48" />;
    case "o":
      return <ellipse cx={cx} cy={cy + 2} rx="2.6" ry="3.2" fill="#B23A48" />;
    case "angry":
      return <path d={`M${cx - 5} ${cy + 3} h10`} stroke="#B23A48" strokeWidth="2.4" strokeLinecap="round" />;
    case "shy":
      return <path d={`M${cx - 3} ${cy + 2} h6`} stroke="#B23A48" strokeWidth="2.2" strokeLinecap="round" />;
    default:
      return <path d={`M${cx - 6} ${cy} q6 6 12 0`} stroke="#B23A48" strokeWidth="2.2" fill="none" strokeLinecap="round" />;
  }
}

/** A whole person, drawn from their feet up. */
export function Person(b: Body) {
  const { x, y, s = 1, dir = 1, face = "smile", kind = "kid", lean = 0, sit = false } = b;
  const adult = kind === "mum" || kind === "dad" || kind === "gran";
  const g = adult
    ? { head: 14, body: 40, leg: 38, arm: 30, w: 26 }
    : { head: 16, body: 28, leg: 26, arm: 23, w: 26 };
  const shirt = b.shirt ?? (kind === "mum" ? "#EC407A" : kind === "dad" ? "#26A69A" : kind === "gran" ? "#8E24AA" : kind === "girl" ? "#FFA726" : "#42A5F5");
  const pants = b.pants ?? (kind === "mum" || kind === "gran" ? shirt : kind === "dad" ? "#455A64" : "#1E63B5");
  const hair = b.hair ?? (kind === "gran" ? "#E0E0E0" : kind === "girl" || kind === "mum" ? "#5D4037" : "#3E2723");
  // Local coordinates: feet at (0, 0), up is negative y, forward is +x.
  const hipY = sit ? -8 : -g.leg;
  const neckY = hipY - g.body;
  const headY = neckY - g.head + 2;
  const shY = neckY + 5;
  const legs = (deg: number, knee = 0, dx: number) => {
    const h = { x: dx, y: hipY };
    const d = sit ? 90 : deg;
    const k = at(h.x, h.y, g.leg * 0.52, d);
    const f = at(k.x, k.y, g.leg * 0.52, d - knee);
    return (
      <g>
        <path d={`M${h.x} ${h.y} L${k.x} ${k.y} L${f.x} ${f.y}`} stroke={pants} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={f.x + 3} cy={f.y + 1} rx="7" ry="4" fill="#37474F" transform={`rotate(${sit ? -70 : -(d - knee) * 0.3} ${f.x} ${f.y})`} />
      </g>
    );
  };
  // A spot in the scene, in this person's own coordinates (undoing scale, facing and lean).
  const local = (p: { x: number; y: number }) => {
    const lx = (p.x - x) / (s * dir);
    const ly = (p.y - y) / s;
    const r = rad(-lean);
    const dy = ly - hipY;
    return { x: lx * Math.cos(r) - dy * Math.sin(r), y: hipY + lx * Math.sin(r) + dy * Math.cos(r) };
  };
  const arm = (deg: number, elbow = 0, dx: number, held?: ReactNode, target?: { x: number; y: number }) => {
    const sh = { x: dx, y: shY };
    let len = g.arm * 0.52;
    if (target) {
      const t = local(target);
      deg = (Math.atan2(t.x - sh.x, t.y - sh.y) * 180) / Math.PI;
      elbow = 0;
      len = Math.min(Math.max(Math.hypot(t.x - sh.x, t.y - sh.y), g.arm * 0.6), g.arm * 1.4) / 2;
    }
    const e = at(sh.x, sh.y, len, deg);
    const h = at(e.x, e.y, len, deg + elbow);
    return (
      <g>
        <path d={`M${sh.x} ${sh.y} L${e.x} ${e.y} L${h.x} ${h.y}`} stroke={shirt} strokeWidth="8.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={h.x} cy={h.y} r="5" fill={SKIN} />
        {held && <g transform={`translate(${h.x} ${h.y})`}>{held}</g>}
      </g>
    );
  };
  const hx = 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${lean} 0 ${hipY})`}>
      {/* back limbs first, then body, then front limbs */}
      {/* long hair hangs behind the body */}
      {(kind === "mum" || kind === "girl") && <path d={`M${hx - g.head - 2} ${headY} q-3 ${g.head * 1.3} 2 ${g.head * 1.5} h${g.head * 2 - 4} q4 -${g.head * 0.2} 4 -${g.head * 1.5}z`} fill={hair} />}
      {legs(b.bl ?? -6, b.bk, -4)}
      {arm(b.ba ?? -12, b.be, -3, b.holdBack, b.reachBack)}
      {kind === "mum" || kind === "gran" ? (
        <path d={`M${-g.w / 2 + 2} ${neckY} h${g.w - 4} l6 ${g.body + 6} h${-g.w - 8} z`} fill={shirt} />
      ) : (
        <rect x={-g.w / 2} y={neckY} width={g.w} height={g.body + 2} rx="9" fill={shirt} />
      )}
      {legs(b.fl ?? 6, b.fk, 4)}
      {/* head */}
      <circle cx={hx} cy={headY} r={g.head} fill={SKIN} />
      {kind === "gran" ? (
        <>
          <circle cx={hx - 4} cy={headY - g.head + 1} r="8" fill={hair} />
          <path d={`M${hx - g.head} ${headY - 2} q${g.head} -${g.head * 1.5} ${g.head * 2} 0 q-${g.head * 0.5} -${g.head * 0.5} -${g.head} -${g.head * 0.5} q-${g.head * 0.6} 0 -${g.head} ${g.head * 0.5}z`} fill={hair} />
          <circle cx={hx + 3} cy={headY + 1} r="4.5" fill="none" stroke="#5D4037" strokeWidth="1.3" />
          <circle cx={hx + 13} cy={headY + 1} r="4.5" fill="none" stroke="#5D4037" strokeWidth="1.3" />
        </>
      ) : (
        <path d={`M${hx - g.head} ${headY - 2} q${g.head} -${g.head * 1.6} ${g.head * 2} 0 q-${g.head * 0.4} -${g.head * 0.5} -${g.head} -${g.head * 0.55} q-${g.head * 0.7} 0 -${g.head} ${g.head * 0.55}z`} fill={hair} />
      )}
      {kind === "dad" && <path d={`M${hx - 4} ${headY + 8} q6 3 12 0`} stroke="#5D4037" strokeWidth="2" fill="none" />}
      {/* face, turned a little towards where the person looks */}
      <g transform={`translate(${hx + 5} ${headY})`}>
        {eyes(0, -1, face)}
        {mouth(0, 6, face)}
        {face !== "angry" && <circle cx={-9} cy={6} r="2.6" fill="#FF9AA2" opacity="0.7" />}
        {face === "cry" && (
          <>
            <path d="M-6 3 q-2 6 0 9 q2 -3 0 -9z" fill="#4FC3F7" />
            <path d="M5 3 q-2 6 0 9 q2 -3 0 -9z" fill="#4FC3F7" />
          </>
        )}
      </g>
      {arm(b.fa ?? 12, b.fe, 3, b.hold, b.reach)}
    </g>
  );
}

// --- Things ------------------------------------------------------------------------------

const Ground = ({ y = 146, color = "#C8E6C9" }: { y?: number; color?: string }) => <ellipse cx="80" cy={y + 4} rx="76" ry="9" fill={color} />;
const Floor = () => <rect x="4" y="142" width="152" height="12" rx="6" fill="#E8D5B5" />;

/** A curved arrow showing which way a move goes. */
const Arrow = ({ d, color = "#16A34A" }: { d: string; color?: string }) => (
  <g>
    <defs>
      <marker id={`ah-${color.slice(1)}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={color} />
      </marker>
    </defs>
    <path d={d} stroke={color} strokeWidth="4.5" fill="none" strokeLinecap="round" markerEnd={`url(#ah-${color.slice(1)})`} />
  </g>
);

const Lines = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <path
    d={`M${x} ${y} h${flip ? 14 : -14} M${x + (flip ? 2 : -2)} ${y + 9} h${flip ? 18 : -18} M${x} ${y + 18} h${flip ? 14 : -14}`}
    stroke="#94A3B8"
    strokeWidth="3"
    strokeLinecap="round"
  />
);

/** A speech bubble; `en` is what it says when the app speaks English. */
const Bubble = ({ x, y, w = 40, children, en, tail = -1 }: { x: number; y: number; w?: number; children: ReactNode; en?: string; tail?: 1 | -1 }) => {
  const english = useSettings().language === "en" && en;
  if (english) w = Math.max(w, en.length * 10 + 16);
  return (
    <g>
      <rect x={x - w / 2} y={y - 14} width={w} height={28} rx="12" fill="#fff" stroke="#CBD5E1" strokeWidth="2" />
      <path d={`M${x + tail * 4} ${y + 13} l${tail * 8} 10 l${tail * -2} -10z`} fill="#fff" stroke="#CBD5E1" strokeWidth="2" strokeLinejoin="round" />
      <rect x={x - w / 2 + 2} y={y + 8} width={w - 4} height="5" fill="#fff" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#334155" fontFamily="inherit">
        {english || children}
      </text>
    </g>
  );
};

const Heart = ({ x, y, r = 6, c = "#F43F5E" }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y + r} C${x - r * 2} ${y - r * 0.2} ${x - r * 0.9} ${y - r * 1.6} ${x} ${y - r * 0.5} C${x + r * 0.9} ${y - r * 1.6} ${x + r * 2} ${y - r * 0.2} ${x} ${y + r}z`} fill={c} />
);

const Teddy = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s}) translate(-2 -4)`}>
    <circle cx="-7" cy="-16" r="4.5" fill="#A1887F" />
    <circle cx="7" cy="-16" r="4.5" fill="#A1887F" />
    <ellipse cx="0" cy="4" rx="9" ry="10" fill="#A1887F" />
    <circle cx="0" cy="-10" r="8.5" fill="#A1887F" />
    <ellipse cx="0" cy="-7" rx="4" ry="3" fill="#D7CCC8" />
    <circle cx="-3" cy="-12" r="1.3" fill="#3E2723" />
    <circle cx="3" cy="-12" r="1.3" fill="#3E2723" />
  </g>
);

const Gift = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <rect x="-11" y="-10" width="22" height="18" rx="2" fill="#EF5350" />
    <rect x="-13" y="-14" width="26" height="6" rx="2" fill="#E53935" />
    <rect x="-2.5" y="-14" width="5" height="22" fill="#FFD54F" />
    <path d="M0 -14 q-9 -9 -10 -2 q4 3 10 2 q6 1 10 -2 q-1 -7 -10 2z" fill="#FFD54F" />
  </g>
);

const Cup = ({ broken = false }: { broken?: boolean }) =>
  broken ? (
    <g>
      <path d="M-14 0 l5 -14 l7 4 l-3 10z" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="1.5" />
      <path d="M0 0 l2 -12 l9 -2 l3 14z" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="1.5" />
      <path d="M16 0 l3 -6 l5 3 l-1 3z" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="1.5" />
      <path d="M-20 1 q22 6 46 0" stroke="#90CAF9" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ) : (
    <g>
      <path d="M-7 -16 h14 l-2 16 h-10z" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="1.5" />
    </g>
  );

const Sponge = () => (
  <g transform="rotate(-15)">
    <rect x="-9" y="-7" width="18" height="12" rx="3" fill="#FDD835" />
    <circle cx="-3" cy="-2" r="1.4" fill="#F9A825" />
    <circle cx="4" cy="1" r="1.4" fill="#F9A825" />
  </g>
);

/** A wall with crayon scribbles; `clean` 0..1 is how much is wiped off. */
const Wall = ({ x = 92, w = 64, wiped = false }: { x?: number; w?: number; wiped?: boolean }) => (
  <g>
    <rect x={x} y="22" width={w} height="124" fill="#FFF3E0" stroke="#FFE0B2" strokeWidth="2" />
    <path d={`M${x + 8} 62 q10 -18 20 0 t20 0 M${x + 10} 84 l14 -12 l6 14 l12 -14 M${x + 14} 104 q16 10 30 -6`} stroke="#E53935" strokeWidth="4" fill="none" strokeLinecap="round" opacity={wiped ? 0.25 : 1} />
    {wiped && <path d={`M${x + 6} 54 q22 -10 44 4`} stroke="#FFFFFF" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.9" />}
  </g>
);

const Slide = () => (
  <g>
    <path d="M100 146 V60" stroke="#EF5350" strokeWidth="5" />
    <path d="M128 146 V60" stroke="#EF5350" strokeWidth="5" />
    <path d="M100 74 h28 M100 94 h28 M100 114 h28 M100 134 h28" stroke="#EF5350" strokeWidth="4" />
    <path d="M96 58 h36 v6 h-36z" fill="#FFB300" />
    <path d="M100 62 q-40 30 -70 84" stroke="#29B6F6" strokeWidth="9" fill="none" strokeLinecap="round" />
  </g>
);

/** A door seen from the front: `open` swings it inward. */
const Door = ({ x = 104, open = false }: { x?: number; open?: boolean }) => (
  <g>
    <rect x={x - 4} y="34" width="54" height="112" fill="#8D6E63" />
    {open ? (
      <>
        <rect x={x} y="38" width="46" height="108" fill="#FFF8E1" />
        <path d={`M${x} 38 l14 8 v92 l-14 8z`} fill="#A1887F" stroke="#6D4C41" strokeWidth="1.5" />
        <rect x={x + 22} y="70" width="20" height="14" rx="2" fill="#90A4AE" />
        <rect x={x + 24} y="84" width="16" height="18" fill="#B0BEC5" />
      </>
    ) : (
      <>
        <rect x={x} y="38" width="46" height="108" fill="#A1887F" stroke="#6D4C41" strokeWidth="1.5" />
        <rect x={x + 7} y="48" width="32" height="36" rx="3" fill="none" stroke="#6D4C41" strokeWidth="2" />
        <rect x={x + 7} y="94" width="32" height="40" rx="3" fill="none" stroke="#6D4C41" strokeWidth="2" />
        <circle cx={x + 10} cy="92" r="3.5" fill="#FFD54F" />
      </>
    )}
  </g>
);

/** "Cốc cốc": little arcs next to a knocking hand. */
const Knock = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y - 10} q6 10 0 20 M${x + 7} ${y - 15} q9 15 0 30`} stroke="#F59E0B" strokeWidth="3.5" fill="none" strokeLinecap="round" />
);

// --- Scenes -------------------------------------------------------------------------------

const SCENES: Record<string, () => ReactNode> = {
  // Bé sẽ làm gì?: the situations...
  fall: () => (
    <>
      <Ground />
      <Person x={70} y={146} sit face="cry" fa={150} fe={10} ba={-140} />
      <path d="M40 112 l-8 -6 M42 102 l-10 -2 M50 96 l-6 -8" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <circle cx="104" cy="140" r="7" fill="#90A4AE" />
    </>
  ),
  broke: () => (
    <>
      <Floor />
      <Person x={60} y={142} face="worried" fa={40} fe={50} ba={-20} />
      <g transform="translate(110 140)">
        <Cup broken />
      </g>
    </>
  ),
  slide: () => (
    <>
      <Ground />
      <Slide />
      <Person x={114} y={60} s={0.7} face="laugh" fa={120} ba={-100} />
      <Person x={36} y={146} s={0.85} kind="girl" face="smile" />
    </>
  ),
  teddy: () => (
    <>
      <Floor />
      <Person x={104} y={142} kind="girl" dir={-1} face="smile" fa={60} fe={40} hold={<Teddy />} />
      <Person x={42} y={142} face="o" fa={20} />
    </>
  ),
  crying: () => (
    <>
      <Ground />
      <Person x={80} y={146} face="cry" kind="girl" fa={160} fe={30} ba={-160} />
    </>
  ),
  "dad-working": () => (
    <>
      <Floor />
      <Door x={20} />
      <rect x="100" y="98" width="52" height="8" rx="2" fill="#8D6E63" />
      <path d="M106 106 v36 M146 106 v36" stroke="#6D4C41" strokeWidth="5" />
      <rect x="112" y="76" width="30" height="20" rx="2" fill="#455A64" />
      <rect x="108" y="95" width="38" height="4" rx="2" fill="#607D8B" />
      <Person x={100} y={142} kind="dad" face="smile" reach={{ x: 116, y: 94 }} reachBack={{ x: 114, y: 96 }} />
    </>
  ),
  "gran-gift": () => (
    <>
      <Floor />
      <Person x={110} y={142} kind="gran" dir={-1} face="smile" fa={80} fe={-10} hold={<Gift />} />
      <Person x={44} y={142} face="o" />
    </>
  ),
  "wall-mess": () => (
    <>
      <Floor />
      <Wall />
      <Person x={60} y={142} face="o" fa={110} fe={-10} hold={<rect x="-2" y="-12" width="5" height="14" rx="2" fill="#E53935" />} />
    </>
  ),

  // ...and what the child could do.
  "help-up": () => (
    <>
      <Ground />
      {/* the friend on the ground holds up a hand; the child takes it with both hands and pulls up */}
      <Person x={36} y={146} sit face="sad" reach={{ x: 72, y: 98 }} ba={-120} />
      <Person x={104} y={146} dir={-1} lean={-12} face="smile" reach={{ x: 73, y: 98 }} reachBack={{ x: 75, y: 101 }} fl={14} bl={-14} />
      <circle cx="73" cy="99" r="6" fill={SKIN} />
      <Arrow d="M58 84 q-2 -24 12 -46" />
    </>
  ),

  "laugh-at": () => (
    <>
      <Ground />
      <Person x={44} y={146} sit face="cry" fa={140} fe={10} ba={-120} />
      <Person x={116} y={146} dir={-1} face="laugh" fa={80} ba={-30} be={-120} />
      <Bubble x={116} y={22} w={60} tail={1}>
        Ha ha!
      </Bubble>
    </>
  ),
  "say-sorry": () => (
    <>
      <Floor />
      <g transform="translate(78 142) scale(0.8)">
        <Cup broken />
      </g>
      <Person x={44} y={142} lean={18} face="sad" fa={10} ba={-8} />
      <Person x={124} y={142} kind="mum" dir={-1} face="smile" fa={60} fe={40} />
      <Bubble x={56} y={26} w={64} en="Sorry">
        Xin lỗi
      </Bubble>
    </>
  ),
  "hide-it": () => (
    <>
      <Floor />
      <Person x={72} y={142} face="worried" fa={-40} fe={-60} ba={-50} be={-50} />
      <g transform="translate(46 112)">
        <path d="M-6 -6 l4 -10 l6 3 l-2 8z M2 -4 l2 -8 l7 -1 l2 9z" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="1.5" />
      </g>
      <path d="M116 60 q8 -16 22 -10" stroke="#94A3B8" strokeWidth="3" fill="none" strokeLinecap="round" />
      <text x="128" y="94" fontSize="30" fontWeight="900" fill="#94A3B8" textAnchor="middle" fontFamily="inherit">
        ?
      </text>
    </>
  ),
  "wait-turn": () => (
    <>
      <Ground />
      <Slide />
      <Person x={114} y={60} s={0.7} face="laugh" fa={120} ba={-100} />
      <Person x={70} y={146} s={0.85} face="smile" />
      <Person x={30} y={146} s={0.85} kind="girl" face="smile" />
    </>
  ),
  push: () => (
    <>
      <Ground />
      <Slide />
      <Person x={72} y={146} s={0.85} kind="girl" face="o" lean={16} fa={40} ba={-40} />
      <Person x={34} y={146} s={0.85} face="angry" lean={18} reach={{ x: 62, y: 104 }} reachBack={{ x: 60, y: 112 }} fl={22} bl={-22} />
      <Lines x={16} y={96} />
    </>
  ),

  "ask-borrow": () => (
    <>
      <Floor />
      <Person x={112} y={142} kind="girl" dir={-1} face="smile" fa={60} fe={40} hold={<Teddy />} />
      <Person x={44} y={142} face="smile" fa={70} fe={30} ba={60} be={30} />
      <Bubble x={46} y={24} w={40}>
        ?
      </Bubble>
    </>
  ),
  grab: () => (
    <>
      <Floor />
      <g transform="translate(80 98)">
        <Teddy s={1.2} />
      </g>
      <Person x={120} y={142} kind="girl" dir={-1} face="cry" lean={8} reach={{ x: 88, y: 98 }} reachBack={{ x: 88, y: 104 }} />
      <Person x={40} y={142} face="angry" lean={-14} reach={{ x: 72, y: 98 }} reachBack={{ x: 72, y: 104 }} fl={18} bl={-18} />
      <Arrow d="M64 70 q-14 -6 -26 0" color="#DC2626" />
    </>
  ),

  hug: () => (
    <>
      <Ground />
      <Person x={100} y={146} kind="girl" dir={-1} face="shy" fa={70} fe={50} />
      <Person x={62} y={146} face="smile" fa={80} fe={70} ba={70} be={70} />
      <Heart x={82} y={30} r={8} />
    </>
  ),
  "walk-away": () => (
    <>
      <Ground />
      <Person x={44} y={146} kind="girl" face="cry" fa={150} fe={30} ba={-150} />
      <Person x={118} y={146} face="smile" fa={-30} ba={30} fl={24} bl={-20} />
      <Lines x={98} y={92} />
    </>
  ),
  knock: () => (
    <>
      <Floor />
      <Door x={98} />
      <Person x={66} y={142} face="smile" fa={100} fe={40} />
      <Knock x={92} y={84} />
    </>
  ),
  "run-in": () => (
    <>
      <Floor />
      <Door x={98} open />
      <Person x={90} y={142} lean={14} face="laugh" fa={70} fe={-40} ba={-70} fl={50} fk={60} bl={-40} bk={-30} />
      <Lines x={54} y={88} />
    </>
  ),
  "say-thanks": () => (
    <>
      <Floor />
      <Person x={116} y={142} kind="gran" dir={-1} face="smile" fa={40} />
      <Person x={50} y={142} face="smile" fa={60} fe={40} hold={<Gift s={0.9} />} />
      <Heart x={116} y={30} r={6} />
      <Bubble x={54} y={24} w={70} en="Thank you">
        Cảm ơn
      </Bubble>
    </>
  ),
  "say-nothing": () => (
    <>
      <Floor />
      <Person x={116} y={142} kind="gran" dir={-1} face="sad" fa={40} />
      <Person x={50} y={142} dir={-1} face="shy" fa={60} fe={40} hold={<Gift s={0.9} />} />
      <Bubble x={54} y={24} w={44}>
        ...
      </Bubble>
    </>
  ),
  "wipe-wall": () => (
    <>
      <Floor />
      <Wall wiped />
      <Person x={70} y={142} face="smile" fa={130} fe={10} hold={<Sponge />} />
      <path d="M118 46 l4 -6 M128 50 l6 -4" stroke="#4FC3F7" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "run-off": () => (
    <>
      <Floor />
      <Wall x={104} w={52} />
      <Person x={52} y={142} dir={-1} lean={14} face="laugh" fa={70} fe={-40} ba={-70} fl={50} fk={60} bl={-40} bk={-30} />
      <Lines x={76} y={86} flip />
    </>
  ),

  // Bé có nên...? (safety and kind habits)
  share: () => (
    <>
      <Floor />
      <Person x={46} y={142} face="smile" fa={80} fe={0} hold={<Teddy />} />
      <Person x={118} y={142} kind="girl" dir={-1} face="smile" fa={70} fe={10} />
      <Heart x={82} y={34} />
    </>
  ),
  "take-turns": () => (
    <>
      <Ground />
      <Slide />
      <Person x={114} y={60} s={0.7} kind="girl" face="laugh" fa={120} ba={-100} />
      <Person x={66} y={146} s={0.85} face="smile" />
      <g transform="translate(34 118)">
        <path d="M-10 -16 h20 M-10 16 h20" stroke="#8D6E63" strokeWidth="4" strokeLinecap="round" />
        <path d="M-8 -14 q0 10 8 14 q-8 4 -8 14 h16 q0 -10 -8 -14 q8 -4 8 -14z" fill="#E3F2FD" stroke="#90A4AE" strokeWidth="1.5" />
        <path d="M-5 12 h10 l-5 -6z" fill="#FFB300" />
      </g>
    </>
  ),
  sorry: () => (
    <>
      <Ground />
      <Person x={112} y={146} kind="girl" dir={-1} face="sad" fa={150} fe={20} />
      <Person x={46} y={146} lean={14} face="sad" fa={70} fe={30} />
      <Bubble x={50} y={26} w={64} en="Sorry">
        Xin lỗi
      </Bubble>
    </>
  ),
  "stranger-candy": () => (
    <>
      <Ground />
      <Person x={114} y={146} kind="dad" shirt="#424242" pants="#212121" dir={-1} face="smile" fa={70} hold={<g><circle r="7" fill="#EC407A" /><path d="M-7 0 l-6 -5 v10z M7 0 l6 -5 v10z" fill="#F48FB1" /></g>} />
      <rect x="96" y="40" width="34" height="8" rx="4" fill="#212121" />
      <Person x={44} y={146} face="o" fa={40} />
      <text x="104" y="22" fontSize="24" fontWeight="900" fill="#94A3B8" textAnchor="middle" fontFamily="inherit">
        ?
      </text>
    </>
  ),
  "car-window": () => (
    <>
      <rect x="4" y="60" width="152" height="70" rx="18" fill="#42A5F5" />
      <rect x="30" y="68" width="60" height="34" rx="6" fill="#E3F2FD" />
      <circle cx="40" cy="132" r="14" fill="#37474F" />
      <circle cx="124" cy="132" r="14" fill="#37474F" />
      <circle cx="58" cy="86" r="12" fill={SKIN} />
      <path d="M46 84 q12 -18 24 0 q-6 -6 -12 -6 q-6 0 -12 6z" fill="#3E2723" />
      <circle cx="62" cy="86" r="1.8" fill="#2B1B12" />
      <path d="M70 92 l26 -12" stroke="#42A5F5" strokeWidth="8" strokeLinecap="round" />
      <path d="M70 92 l40 -20" stroke="#64B5F6" strokeWidth="7" strokeLinecap="round" />
      <circle cx="112" cy="70" r="6" fill={SKIN} />
      <Lines x={150} y={90} flip />
    </>
  ),
  "learn-phone": () => (
    <>
      <Floor />
      <Person x={48} y={142} face="smile" fa={120} fe={20} />
      <rect x="86" y="30" width="44" height="72" rx="7" fill="#37474F" />
      <rect x="90" y="38" width="36" height="56" rx="3" fill="#E3F2FD" />
      <text x="108" y="58" fontSize="12" fontWeight="800" textAnchor="middle" fill="#1E3A8A" fontFamily="inherit">
        09...
      </text>
      <Person x={108} y={88} s={0.35} kind="mum" />
    </>
  ),
  "deep-water": () => (
    <>
      <rect x="0" y="96" width="160" height="64" fill="#29B6F6" />
      <path d="M0 100 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#B3E5FC" strokeWidth="4" fill="none" />
      <path d="M0 96 h52 l10 50 h-62z" fill="#FFE082" />
      <Person x={46} y={98} s={0.85} face="smile" lean={10} reach={{ x: 76, y: 92 }} fl={20} bl={-14} />
      <path d="M90 124 q10 -6 20 0 M104 140 q10 -6 20 0" stroke="#0277BD" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  "ball-road": () => (
    <>
      <rect x="0" y="100" width="160" height="50" fill="#546E7A" />
      <path d="M8 125 h20 M44 125 h20 M80 125 h20 M116 125 h20" stroke="#fff" strokeWidth="4" />
      <rect x="0" y="146" width="160" height="10" fill="#BDBDBD" />
      <circle cx="80" cy="134" r="8" fill="#fff" stroke="#37474F" strokeWidth="2" />
      <path d="M74 130 l6 4 l6 -4 M80 134 v7" stroke="#37474F" strokeWidth="1.5" fill="none" />
      <g transform="translate(104 94)">
        <rect x="0" y="0" width="56" height="26" rx="8" fill="#EF5350" />
        <rect x="10" y="-14" width="34" height="18" rx="6" fill="#EF5350" />
        <rect x="14" y="-10" width="12" height="10" rx="2" fill="#E3F2FD" />
        <circle cx="12" cy="28" r="7" fill="#263238" />
        <circle cx="44" cy="28" r="7" fill="#263238" />
      </g>
      <Person x={36} y={150} s={0.8} lean={16} face="o" reach={{ x: 70, y: 126 }} fl={40} fk={50} bl={-30} bk={-30} />
    </>
  ),
  "tease-dog": () => (
    <>
      <Ground />
      <g transform="translate(112 146)">
        <ellipse cx="0" cy="-22" rx="22" ry="14" fill="#A1887F" />
        <path d="M-16 -12 v12 M-6 -12 v12 M8 -12 v12 M16 -12 v12" stroke="#8D6E63" strokeWidth="6" strokeLinecap="round" />
        <circle cx="-22" cy="-38" r="13" fill="#A1887F" />
        <path d="M-30 -48 l-6 14 l8 -4z" fill="#6D4C41" />
        <path d="M-34 -32 h8 l-4 4z" fill="#fff" />
        <path d="M-26 -42 l6 2" stroke="#3E2723" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20 -28 q10 -10 6 -20" stroke="#A1887F" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <Person x={40} y={146} face="laugh" reach={{ x: 76, y: 104 }} ba={-30} be={-120} hold={<path d="M0 0 l16 -4" stroke="#8D6E63" strokeWidth="3" strokeLinecap="round" />} />
      <path d="M118 84 l6 -8 M126 90 l10 -4" stroke="#E53935" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "hit-friend": () => (
    <>
      <Ground />
      <Person x={112} y={146} kind="girl" dir={-1} face="cry" lean={-10} fa={60} ba={150} />
      <Person x={46} y={146} face="angry" lean={10} reach={{ x: 92, y: 92 }} ba={-40} fl={16} bl={-16} />
      <path d="M96 78 l-6 -8 M102 82 l4 -10 M100 92 l10 -2" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "tv-close": () => (
    <>
      <Floor />
      <rect x="96" y="56" width="60" height="44" rx="5" fill="#37474F" />
      <rect x="100" y="60" width="52" height="36" rx="2" fill="#81D4FA" />
      <path d="M118 100 v30 M134 100 v30 M110 132 h32" stroke="#607D8B" strokeWidth="4" />
      <Person x={84} y={142} sit s={0.95} face="o" fa={20} ba={-20} />
      <path d="M40 120 h30" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
    </>
  ),
  "cross-hand": () => (
    <>
      <rect x="0" y="118" width="160" height="34" fill="#546E7A" />
      <path d="M20 124 h18 M50 124 h18 M80 124 h18 M110 124 h18 M140 124 h18" stroke="#fff" strokeWidth="5" />
      <path d="M20 138 h18 M50 138 h18 M80 138 h18 M110 138 h18 M140 138 h18" stroke="#fff" strokeWidth="5" />
      <Person x={60} y={146} kind="mum" face="smile" fa={30} />
      <Person x={96} y={146} face="smile" ba={-40} />
      <path d="M76 98 q4 2 8 0" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
    </>
  ),
  "climb-rail": () => (
    <>
      {/* a high balcony: sky and tiny trees far below, the child climbing the railing */}
      <rect x="0" y="0" width="160" height="160" fill="#E3F2FD" />
      <circle cx="132" cy="150" r="10" fill="#81C784" />
      <circle cx="150" cy="154" r="8" fill="#66BB6A" />
      <rect x="0" y="0" width="26" height="160" fill="#FFCC80" />
      <rect x="0" y="128" width="116" height="10" fill="#90A4AE" />
      <path d="M36 128 V76 M58 128 V76 M80 128 V76 M102 128 V76" stroke="#546E7A" strokeWidth="4" />
      <path d="M30 76 h80 M30 104 h80" stroke="#546E7A" strokeWidth="5" strokeLinecap="round" />
      <Person x={70} y={104} s={0.85} face="o" reach={{ x: 64, y: 76 }} reachBack={{ x: 82, y: 76 }} fl={60} fk={80} bl={-8} />
      <path d="M128 60 l8 -8 M132 72 l12 -2" stroke="#E53935" strokeWidth="3" strokeLinecap="round" />
    </>
  ),

};

/** Just the drawing, for an <svg viewBox="0 0 160 160"> sized by its parent. */
export function Scene({ id }: { id: string }) {
  const scene = SCENES[id.slice(1)];
  return <>{scene ? scene() : null}</>;
}

/** Every scene id, for tests. */
export const ACTION_PICS = Object.keys(SCENES).map((k) => `@${k}`);
