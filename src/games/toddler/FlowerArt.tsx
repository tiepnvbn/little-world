"use client";

/** A pot whose plant grows with `water` from 0 (a thirsty little sprout) to 1 (open), 100 × 140 units. */
export function FlowerPot({ kind, water, still }: { kind: string; water: number; still: boolean }) {
  const grown = 0.3 + 0.7 * water;
  const dry = water === 0;
  const top = 98 - grown * 56;
  const open = grown >= 1;
  return (
    <svg viewBox="0 0 100 140" className="block h-full w-full overflow-visible" aria-hidden>
      <g className={open && !still ? "td-sway" : ""} style={{ transformOrigin: "50px 98px", transformBox: "view-box" }}>
        <path d={`M50 100 V${top}`} stroke={dry ? "#A8A24A" : "#3FA34D"} strokeWidth="5" strokeLinecap="round" />
        <path d={`M50 ${100 - grown * 14} q-20 -4 -22 -18 q18 0 22 18 Z M50 ${100 - grown * 22} q20 -4 22 -18 q-18 0 -22 18 Z`} fill={dry ? "#C9C16A" : "#6CC961"} />
        {!open && <ellipse cx="50" cy={top} rx={5 + grown * 5} ry={7 + grown * 7} fill={dry ? "#D8D08A" : "#8BD37B"} stroke={dry ? "#A8A24A" : "#3FA34D"} strokeWidth="2" />}
        {open && (
          <g className={still ? "" : "animate-bounce-in"} style={{ transformOrigin: "50px 36px", transformBox: "view-box" }}>
            <Head kind={kind} />
          </g>
        )}
      </g>
      <ellipse cx="50" cy="100" rx="30" ry="7" fill="#7A4A2A" />
      <path d="M22 102 H78 L71 134 Q70 138 66 138 H34 Q30 138 29 134 Z" fill="#E8794A" />
      <rect x="17" y="98" width="66" height="13" rx="6" fill="#F2935F" />
    </svg>
  );
}

function Head({ kind }: { kind: string }) {
  if (kind === "tulip")
    return (
      <>
        <path d="M28 18 Q30 58 50 58 Q70 58 72 18 L60 30 L50 12 L40 30 Z" fill="#F43F6E" />
        <path d="M40 30 L50 12 L60 30 Q62 52 50 58 Q38 52 40 30 Z" fill="#FF7A9C" />
      </>
    );
  const [n, petal, heart, long, wide, core] = kind === "sunflower" ? [14, "#FFC22E", "#8A5630", 13, 6.5, 14] : kind === "daisy" ? [10, "#FFFFFF", "#FFC22E", 13, 7, 9] : [5, "#FF9DBD", "#FFE08A", 14, 12, 7];
  return (
    <>
      {Array.from({ length: n as number }, (_, i) => (
        <ellipse key={i} cx="50" cy={36 - (core as number) - 5} rx={wide as number} ry={long as number} fill={petal as string} stroke="#00000022" strokeWidth="1.2" transform={`rotate(${(360 / (n as number)) * i} 50 36)`} />
      ))}
      <circle cx="50" cy="36" r={core as number} fill={heart as string} />
    </>
  );
}

/** A watering can tipped to the left, pouring. */
export function WateringCan() {
  return (
    <svg viewBox="0 0 120 100" className="block h-full w-full overflow-visible" aria-hidden>
      <g transform="rotate(-24 70 50)">
        <path d="M92 34 q24 2 18 26 q-4 14 -18 14" stroke="#2F7FC1" strokeWidth="7" fill="none" />
        <path d="M52 64 L22 34" stroke="#3B8FD9" strokeWidth="10" strokeLinecap="round" />
        <path d="M10 38 L28 22 L32 30 L18 44 Z" fill="#2F7FC1" />
        <rect x="48" y="28" width="46" height="50" rx="9" fill="#54AEF5" />
        <rect x="48" y="28" width="46" height="9" rx="4.5" fill="#8CCBFA" />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} className="pet-drop" style={{ animationDelay: `${i * -0.27}s`, transformBox: "fill-box" }} d={`M${14 + i * 9} ${64 + (i % 2) * 6} q-6 9 0 12 q6 -3 0 -12 Z`} fill="#38A8F0" />
      ))}
    </svg>
  );
}
