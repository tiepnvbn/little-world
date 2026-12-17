/**
 * Whole-body figures for the "Chơi cùng bố mẹ" demos (original inline SVG),
 * so the child sees the whole move to copy: the frog crouches and leaps
 * with its legs stretched out, the child walks over and hugs Mum, stands on
 * one leg with arms up like a tree. Used in demos.ts as "@frog:jump",
 * "@kid:hug", "@mum:open".
 */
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
          <path d="M44 74 L22 100 L8 112" stroke="#4CAF50" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 74 L98 100 L112 112" stroke="#4CAF50" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="6" cy="113" rx="9" ry="4" fill="#388E3C" />
          <ellipse cx="114" cy="113" rx="9" ry="4" fill="#388E3C" />
          {/* front legs reaching up */}
          <path d="M44 50 L30 24" stroke="#4CAF50" strokeWidth="9" strokeLinecap="round" />
          <path d="M76 50 L90 24" stroke="#4CAF50" strokeWidth="9" strokeLinecap="round" />
          <circle cx="29" cy="21" r="6" fill="#388E3C" />
          <circle cx="91" cy="21" r="6" fill="#388E3C" />
          <ellipse cx="60" cy="62" rx="26" ry="30" fill="#66BB6A" />
          <ellipse cx="60" cy="70" rx="15" ry="18" fill="#C5E1A5" />
        </>
      ) : (
        <>
          {/* sitting: back legs folded at the sides, ready to jump */}
          <ellipse cx="26" cy="92" rx="20" ry="14" fill="#4CAF50" />
          <ellipse cx="94" cy="92" rx="20" ry="14" fill="#4CAF50" />
          <ellipse cx="14" cy="106" rx="13" ry="5" fill="#388E3C" />
          <ellipse cx="106" cy="106" rx="13" ry="5" fill="#388E3C" />
          <ellipse cx="60" cy="80" rx="36" ry="28" fill="#66BB6A" />
          <ellipse cx="60" cy="88" rx="20" ry="16" fill="#C5E1A5" />
          <path d="M46 96 v12 M74 96 v12" stroke="#4CAF50" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="46" cy="110" rx="8" ry="4" fill="#388E3C" />
          <ellipse cx="74" cy="110" rx="8" ry="4" fill="#388E3C" />
        </>
      )}
      {/* head with big eyes on top */}
      <g transform={jump ? "translate(0 -16)" : "translate(0 4)"}>
        <ellipse cx="60" cy="48" rx="30" ry="22" fill="#66BB6A" />
        <circle cx="44" cy="30" r="12" fill="#66BB6A" />
        <circle cx="76" cy="30" r="12" fill="#66BB6A" />
        <circle cx="44" cy="29" r="8" fill="#fff" />
        <circle cx="76" cy="29" r="8" fill="#fff" />
        <circle cx="45" cy="30" r="4.5" fill="#1B2A1B" />
        <circle cx="77" cy="30" r="4.5" fill="#1B2A1B" />
        <path d={jump ? "M48 54 q12 12 24 0" : "M46 54 q14 8 28 0"} stroke="#1B5E20" strokeWidth="3.5" fill={jump ? "#E57373" : "none"} strokeLinecap="round" />
        <circle cx="38" cy="50" r="4" fill="#FF8A80" opacity="0.7" />
        <circle cx="82" cy="50" r="4" fill="#FF8A80" opacity="0.7" />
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
  const s = adult ? { head: 15, top: 22, body: 42, leg: 38, arm: 30 } : { head: 17, top: 28, body: 32, leg: 28, arm: 24 };
  const neckY = s.top + s.head * 2 - 2;
  const hipY = neckY + s.body;
  const skin = "#F6C9A0";
  const shirt = adult ? "#EC407A" : "#42A5F5";
  const trousers = adult ? "#6D4C41" : "#1E88E5";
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
        <ellipse cx={f.x + 3} cy={f.y + 2} rx="7" ry="4" fill="#37474F" />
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
      {/* head */}
      {adult && <path d={`M${50 - s.head - 3} ${s.top + s.head} q0 ${s.head * 2.2} 6 ${s.head * 2.4} h${s.head * 2 - 6} q6 -${s.head * 0.2} 6 -${s.head * 2.4}z`} fill="#5D4037" />}
      <circle cx="50" cy={s.top + s.head} r={s.head} fill={skin} />
      <path d={`M${50 - s.head} ${s.top + s.head - 2} q${s.head} -${s.head * 1.6} ${s.head * 2} 0 q-${s.head * 0.4} -${s.head * 0.5} -${s.head} -${s.head * 0.55} q-${s.head * 0.7} 0 -${s.head} ${s.head * 0.55}z`} fill={adult ? "#5D4037" : "#3E2723"} />
      <circle cx="44" cy={s.top + s.head + 1} r="2.2" fill="#2B1B12" />
      <circle cx="56" cy={s.top + s.head + 1} r="2.2" fill="#2B1B12" />
      <path d={`M44 ${s.top + s.head + 7} q6 5 12 0`} stroke="#B23A48" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="40" cy={s.top + s.head + 6} r="2.6" fill="#FF9AA2" opacity="0.7" />
      <circle cx="60" cy={s.top + s.head + 6} r="2.6" fill="#FF9AA2" opacity="0.7" />
    </svg>
  );
}
