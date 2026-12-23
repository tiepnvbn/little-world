/**
 * Whole-body figures for the "Chơi cùng bố mẹ" demos (original inline SVG),
 * so the child sees the whole move to copy: the frog crouches and leaps
 * with its legs stretched out, the child walks over and hugs Mum, stands on
 * one leg with arms up like a tree. Used in demos.ts as "@frog:jump",
 * "@kid:hug", "@mum:open".
 */
import { BackHair, CAST, Head } from "@/games/shared/action-pic/people";

export type FigureName = "frog" | "kid" | "mum";

export function Figure({ name, pose }: { name: FigureName; pose: string }) {
  if (name === "frog") return <Frog pose={pose} />;
  return <Person adult={name === "mum"} pose={pose} />;
}

function Frog({ pose }: { pose: string }) {
  const jump = pose === "jump";
  return (
    <svg viewBox="0 0 120 120" width="1em" height="1em" overflow="visible" style={{ display: "block" }}>
      {jump ? (
        <>
          {/* back legs stretched out behind and down */}
          <path d="M44 74 L22 100 L8 112" stroke="#57B356" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 74 L98 100 L112 112" stroke="#57B356" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="6" cy="113" rx="9" ry="4" fill="#3F9A3C" />
          <ellipse cx="114" cy="113" rx="9" ry="4" fill="#3F9A3C" />
          {/* front legs reaching up */}
          <path d="M44 50 L30 24" stroke="#57B356" strokeWidth="9" strokeLinecap="round" />
          <path d="M76 50 L90 24" stroke="#57B356" strokeWidth="9" strokeLinecap="round" />
          <circle cx="29" cy="21" r="6" fill="#3F9A3C" />
          <circle cx="91" cy="21" r="6" fill="#3F9A3C" />
          <ellipse cx="60" cy="62" rx="26" ry="30" fill="#6CC961" />
          <ellipse cx="60" cy="70" rx="15" ry="18" fill="#B9EAA2" />
        </>
      ) : (
        <>
          {/* sitting: back legs folded at the sides, ready to jump */}
          <ellipse cx="26" cy="92" rx="20" ry="14" fill="#57B356" />
          <ellipse cx="94" cy="92" rx="20" ry="14" fill="#57B356" />
          <ellipse cx="14" cy="106" rx="13" ry="5" fill="#3F9A3C" />
          <ellipse cx="106" cy="106" rx="13" ry="5" fill="#3F9A3C" />
          <ellipse cx="60" cy="80" rx="36" ry="28" fill="#6CC961" />
          <ellipse cx="60" cy="88" rx="20" ry="16" fill="#B9EAA2" />
          <path d="M46 96 v12 M74 96 v12" stroke="#57B356" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="46" cy="110" rx="8" ry="4" fill="#3F9A3C" />
          <ellipse cx="74" cy="110" rx="8" ry="4" fill="#3F9A3C" />
        </>
      )}
      {/* head with big eyes on top */}
      <g transform={jump ? "translate(0 -16)" : "translate(0 4)"}>
        <ellipse cx="60" cy="48" rx="30" ry="22" fill="#6CC961" />
        <circle cx="44" cy="30" r="12" fill="#6CC961" />
        <circle cx="76" cy="30" r="12" fill="#6CC961" />
        <circle cx="44" cy="29" r="8" fill="#fff" />
        <circle cx="76" cy="29" r="8" fill="#fff" />
        <circle cx="45" cy="30" r="4.5" fill="#4A2C20" />
        <circle cx="77" cy="30" r="4.5" fill="#4A2C20" />
        <path d={jump ? "M48 54 q12 12 24 0" : "M46 54 q14 8 28 0"} stroke="#4A2C20" strokeWidth="3.5" fill={jump ? "#A8323E" : "none"} strokeLinecap="round" />
        <circle cx="38" cy="50" r="4" fill="#FF8D8D" opacity="0.7" />
        <circle cx="82" cy="50" r="4" fill="#FF8D8D" opacity="0.7" />
      </g>
    </svg>
  );
}

/** Arm and leg angles (degrees, 0 = straight down, positive = towards the front/right) for each pose. */
const POSES: Record<string, { la: number; ra: number; ll: number; rl: number; lk?: number; rk?: number }> = {
  // Angles: 0 = straight down, 90 = straight out to the side, 180 = straight up; negative = across the body.
  stand: { la: 14, ra: 14, ll: 4, rl: 4 },
  walk: { la: 35, ra: -20, ll: 22, rl: -12 },
  walk2: { la: -20, ra: 35, ll: -12, rl: 22 },
  // Both arms reach forward (to the right) to hug.
  hug: { la: -80, ra: 95, ll: 6, rl: 6 },
  open: { la: 120, ra: 120, ll: 8, rl: 8 },
  up: { la: 145, ra: 145, ll: 6, rl: 6 },
  oneleg: { la: 120, ra: 120, ll: 4, rl: 70, rk: -115 },
  point: { la: 14, ra: 90, ll: 4, rl: 4 },
  ask: { la: 14, ra: 140, ll: 4, rl: 4 },
  trunk: { la: -150, ra: 20, ll: 10, rl: 10 },
};

/** End of a limb from (x, y); `side` -1 for the left limb, so a positive angle always points outward. */
function limb(x: number, y: number, len: number, deg: number, side = 1) {
  const r = (deg * Math.PI) / 180;
  return { x: x + side * Math.sin(r) * len, y: y + Math.cos(r) * len };
}

function Person({ adult, pose }: { adult: boolean; pose: string }) {
  const p = POSES[pose] ?? POSES.stand;
  // Adults are taller, with longer legs.
  const s = adult ? { head: 18, top: 16, body: 42, leg: 38, arm: 30 } : { head: 20, top: 22, body: 32, leg: 28, arm: 24 };
  const neckY = s.top + s.head * 2 - 2;
  const hipY = neckY + s.body;
  const skin = "#FFD3AE";
  const shirt = adult ? "#FF7FA3" : "#3FA9F5";
  const trousers = adult ? "#8D5FD3" : "#34589C";
  const leg = (dx: number, deg: number, knee?: number) => {
    const hip = { x: 50 + dx, y: hipY - 2 };
    if (knee) {
      const side = Math.sign(dx) || 1;
      const k = limb(hip.x, hip.y, s.leg * 0.55, deg, side);
      const f = limb(k.x, k.y, s.leg * 0.5, deg + knee, side);
      return <path d={`M${hip.x} ${hip.y} L${k.x} ${k.y} L${f.x} ${f.y}`} stroke={trousers} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    }
    const f = limb(hip.x, hip.y, s.leg, deg, Math.sign(dx) || 1);
    return (
      <>
        <path d={`M${hip.x} ${hip.y} L${f.x} ${f.y}`} stroke={trousers} strokeWidth="11" strokeLinecap="round" />
        <ellipse cx={f.x + 3} cy={f.y + 2} rx="7" ry="4" fill={adult ? "#7A4B35" : "#FF6B57"} />
      </>
    );
  };
  const arm = (dx: number, deg: number) => {
    const sh = { x: 50 + dx, y: neckY + 6 };
    const h = limb(sh.x, sh.y, s.arm, deg, Math.sign(dx) || 1);
    return (
      <>
        <path d={`M${sh.x} ${sh.y} L${h.x} ${h.y}`} stroke={shirt} strokeWidth="9.5" strokeLinecap="round" />
        <circle cx={h.x} cy={h.y} r="5.5" fill={skin} />
      </>
    );
  };
  return (
    <svg viewBox="0 0 100 150" width="0.67em" height="1em" overflow="visible" style={{ display: "block" }}>
      {leg(-7, p.ll, p.lk)}
      {leg(7, p.rl, p.rk)}
      {/* body */}
      {adult ? (
        <path d={`M38 ${neckY} h24 l8 ${s.body + 4} h-40 z`} fill={shirt} />
      ) : (
        <rect x="36" y={neckY} width="28" height={s.body} rx="9" fill={shirt} />
      )}
      {arm(-14, p.la)}
      {arm(14, p.ra)}
      {/* the same heads as in the action pictures */}
      <g transform={`translate(50 ${s.top + s.head}) scale(${s.head / 38})`}>
        <BackHair look={adult ? CAST.mum : CAST.boy} />
        <Head look={adult ? CAST.mum : CAST.boy} face="smile" />
      </g>
    </svg>
  );
}
