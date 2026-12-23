"use client";

/**
 * Whole-body characters for "Phim cùng Gấu", drawn in SVG so they can walk,
 * jump, wave and show feelings (an emoji is only a head). One skeleton
 * (legs, body, arms, head) dressed per animal; the moves are CSS on the parts
 * (see .cr-* in globals.css).
 */
export type Species = "bear" | "rabbit" | "frog" | "dog" | "cat" | "panda";
export type Pose = "idle" | "walk" | "jump" | "wave" | "dance" | "breathe";
export type Mood = "happy" | "sad" | "sleep" | "cheer";

/** Which emoji in the episode data are played by a character. */
export const CRITTER_OF: Record<string, Species> = {
  "🐻": "bear",
  "🐰": "rabbit",
  "🐸": "frog",
  "🐶": "dog",
  "🐱": "cat",
  "🐼": "panda",
};

interface Look {
  fur: string;
  dark: string;
  belly: string;
  muzzle?: string;
}

const LOOK: Record<Species, Look> = {
  bear: { fur: "#A0673F", dark: "#7A4A2A", belly: "#E8C39E", muzzle: "#F1D3B0" },
  rabbit: { fur: "#E7E5E4", dark: "#C9C5C2", belly: "#FFFFFF", muzzle: "#FFFFFF" },
  frog: { fur: "#4CC26A", dark: "#2F9A4C", belly: "#C8F2C2" },
  dog: { fur: "#E0A96D", dark: "#9C6237", belly: "#F8E1C4", muzzle: "#F8E1C4" },
  cat: { fur: "#F5A742", dark: "#D9822B", belly: "#FFE8C7", muzzle: "#FFF3E0" },
  panda: { fur: "#FAFAFA", dark: "#2B2B2B", belly: "#FFFFFF", muzzle: "#FFFFFF" },
};

/** Transform origin in the SVG's own units, for a part that swings. */
const pivot = (x: number, y: number) => ({ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" as const });

function Ears({ s, l }: { s: Species; l: Look }) {
  switch (s) {
    case "bear":
      return (
        <>
          <circle cx="29" cy="28" r="10" fill={l.fur} />
          <circle cx="71" cy="28" r="10" fill={l.fur} />
          <circle cx="29" cy="28" r="5" fill={l.belly} />
          <circle cx="71" cy="28" r="5" fill={l.belly} />
        </>
      );
    case "panda":
      return (
        <>
          <circle cx="29" cy="28" r="10" fill={l.dark} />
          <circle cx="71" cy="28" r="10" fill={l.dark} />
        </>
      );
    case "rabbit":
      return (
        <>
          <g className="cr-ear-l" style={pivot(40, 30)}>
            <ellipse cx="38" cy="8" rx="7" ry="22" fill={l.fur} />
            <ellipse cx="38" cy="9" rx="3.5" ry="16" fill="#F9A8C0" />
          </g>
          <g className="cr-ear-r" style={pivot(60, 30)}>
            <ellipse cx="62" cy="8" rx="7" ry="22" fill={l.fur} />
            <ellipse cx="62" cy="9" rx="3.5" ry="16" fill="#F9A8C0" />
          </g>
        </>
      );
    case "cat":
      return (
        <>
          <path d="M26 38 L30 14 L46 28 Z" fill={l.fur} />
          <path d="M74 38 L70 14 L54 28 Z" fill={l.fur} />
          <path d="M31 31 L32 20 L40 28 Z" fill="#F9A8C0" />
          <path d="M69 31 L68 20 L60 28 Z" fill="#F9A8C0" />
        </>
      );
    case "dog":
      return (
        <>
          <g className="cr-ear-l" style={pivot(30, 32)}>
            <ellipse cx="24" cy="48" rx="8" ry="17" fill={l.dark} transform="rotate(15 24 48)" />
          </g>
          <g className="cr-ear-r" style={pivot(70, 32)}>
            <ellipse cx="76" cy="48" rx="8" ry="17" fill={l.dark} transform="rotate(-15 76 48)" />
          </g>
        </>
      );
    default:
      return null;
  }
}

function Face({ s, l, mood }: { s: Species; l: Look; mood: Mood }) {
  const frog = s === "frog";
  const eyeY = frog ? 28 : 46;
  const eyeX = frog ? [36, 64] : [40, 60];
  const eyes =
    mood === "sleep" ? (
      <>
        <path d={`M${eyeX[0] - 4} ${eyeY} q4 3 8 0`} stroke="#222" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d={`M${eyeX[1] - 4} ${eyeY} q4 3 8 0`} stroke="#222" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ) : mood === "cheer" ? (
      <>
        <path d={`M${eyeX[0] - 4} ${eyeY + 1} q4 -5 8 0`} stroke="#222" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d={`M${eyeX[1] - 4} ${eyeY + 1} q4 -5 8 0`} stroke="#222" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <g className="cr-blink" style={pivot(50, eyeY)}>
        <ellipse cx={eyeX[0]} cy={eyeY} rx="3.4" ry="4.2" fill="#222" />
        <ellipse cx={eyeX[1]} cy={eyeY} rx="3.4" ry="4.2" fill="#222" />
        <circle cx={eyeX[0] + 1.2} cy={eyeY - 1.6} r="1.2" fill="#fff" />
        <circle cx={eyeX[1] + 1.2} cy={eyeY - 1.6} r="1.2" fill="#fff" />
      </g>
    );
  const mouth =
    mood === "sad" ? (
      <path d={frog ? "M38 60 q12 -7 24 0" : "M44 63 q6 -5 12 0"} stroke="#5B2B1A" strokeWidth="2" fill="none" strokeLinecap="round" />
    ) : mood === "sleep" ? (
      <ellipse cx="50" cy={frog ? 58 : 62} rx="2.5" ry="2" fill="#5B2B1A" />
    ) : (
      <path
        d={frog ? "M34 55 q16 12 32 0" : mood === "cheer" ? "M43 59 q7 9 14 0 Z" : "M44 60 q6 6 12 0"}
        stroke="#5B2B1A"
        strokeWidth="2"
        fill={mood === "cheer" ? "#E8607A" : "none"}
        strokeLinecap="round"
      />
    );
  return (
    <>
      {frog && (
        <>
          <circle cx="36" cy="28" r="11" fill={l.fur} />
          <circle cx="64" cy="28" r="11" fill={l.fur} />
          <circle cx="36" cy="28" r="7.5" fill="#fff" />
          <circle cx="64" cy="28" r="7.5" fill="#fff" />
        </>
      )}
      {s === "panda" && (
        <>
          <ellipse cx="39" cy="47" rx="7" ry="8" fill={l.dark} transform="rotate(-20 39 47)" />
          <ellipse cx="61" cy="47" rx="7" ry="8" fill={l.dark} transform="rotate(20 61 47)" />
        </>
      )}
      {l.muzzle && <ellipse cx="50" cy="58" rx={s === "rabbit" || s === "cat" ? 9 : 12} ry={s === "rabbit" || s === "cat" ? 7 : 9} fill={l.muzzle} />}
      {s === "panda" && (mood === "sleep" || mood === "cheer") ? (
        <path d={mood === "sleep" ? "M36 47 q3 3 6 0 M58 47 q3 3 6 0" : "M36 48 q3 -4 6 0 M58 48 q3 -4 6 0"} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : s === "panda" ? (
        <>
          <ellipse cx="39" cy="47" rx="2.6" ry="3.2" fill="#fff" />
          <ellipse cx="61" cy="47" rx="2.6" ry="3.2" fill="#fff" />
        </>
      ) : (
        eyes
      )}
      {!frog && <ellipse cx="50" cy="55" rx={s === "rabbit" || s === "cat" ? 2.6 : 4} ry="3" fill={s === "rabbit" || s === "cat" ? "#F48FB1" : "#3B2416"} />}
      {mouth}
      {(s === "cat" || s === "rabbit") && (
        <g stroke="#8D8D8D" strokeWidth="0.8">
          <line x1="30" y1="56" x2="41" y2="57" />
          <line x1="30" y1="60" x2="41" y2="59" />
          <line x1="70" y1="56" x2="59" y2="57" />
          <line x1="70" y1="60" x2="59" y2="59" />
        </g>
      )}
      {mood !== "sleep" && <ellipse cx="32" cy="58" rx="5" ry="3" fill="#F9A8B4" opacity="0.6" />}
      {mood !== "sleep" && <ellipse cx="68" cy="58" rx="5" ry="3" fill="#F9A8B4" opacity="0.6" />}
      {mood === "sad" && <path className="cr-tear" d="M62 52 q-3 6 0 8 q3 -2 0 -8 Z" fill="#60A5FA" />}
    </>
  );
}

/**
 * One character. The box is 100 × 140 SVG units; the head's centre sits a
 * third of the way down, so placing it by its head works like the emoji did.
 */
export function Critter({ species, pose = "idle", mood = "happy", reducedMotion }: { species: Species; pose?: Pose; mood?: Mood; reducedMotion?: boolean }) {
  const l = LOOK[species];
  const frog = species === "frog";
  const headY = frog ? 46 : 48;
  return (
    <svg viewBox="0 0 100 140" className={`block h-full w-full overflow-visible ${reducedMotion ? "" : `cr-${pose}`}`} aria-hidden>
      {/* Shadow on the ground. */}
      <ellipse className="cr-shadow" cx="50" cy="137" rx="26" ry="4" fill="#000" opacity="0.15" style={pivot(50, 137)} />
      <g className="cr-all" style={pivot(50, 137)}>
        {/* Legs swing from the hips. */}
        <g className="cr-leg-l" style={pivot(40, 108)}>
          <rect x="33" y="104" width="13" height={frog ? 26 : 30} rx="6.5" fill={l.dark} />
          <ellipse cx={frog ? 35 : 39} cy="134" rx={frog ? 11 : 9} ry="5" fill={l.dark} />
        </g>
        <g className="cr-leg-r" style={pivot(60, 108)}>
          <rect x="54" y="104" width="13" height={frog ? 26 : 30} rx="6.5" fill={l.dark} />
          <ellipse cx={frog ? 65 : 61} cy="134" rx={frog ? 11 : 9} ry="5" fill={l.dark} />
        </g>
        <g className="cr-torso" style={pivot(50, 125)}>
          <ellipse cx="50" cy="96" rx="25" ry="26" fill={species === "panda" ? l.fur : l.fur} />
          {species === "panda" && <path d="M27 86 q23 -14 46 0 v8 q-23 -10 -46 0 Z" fill={l.dark} />}
          <ellipse cx="50" cy="101" rx="15" ry="17" fill={l.belly} />
          {/* Arms swing from the shoulders. */}
          <g className="cr-arm-l" style={pivot(30, 82)}>
            <rect x="19" y="80" width="11" height="30" rx="5.5" fill={species === "panda" ? l.dark : l.dark} transform="rotate(14 30 82)" />
          </g>
          <g className="cr-arm-r" style={pivot(70, 82)}>
            <rect x="70" y="80" width="11" height="30" rx="5.5" fill={species === "panda" ? l.dark : l.dark} transform="rotate(-14 70 82)" />
          </g>
          <g className="cr-head" style={pivot(50, 70)}>
            <Ears s={species} l={l} />
            {frog ? <ellipse cx="50" cy={headY} rx="30" ry="22" fill={l.fur} /> : <circle cx="50" cy={headY} r="27" fill={l.fur} />}
            {species === "cat" && <path d="M44 24 q6 6 12 0" stroke={l.dark} strokeWidth="2.5" fill="none" />}
            <Face s={species} l={l} mood={mood} />
          </g>
        </g>
      </g>
    </svg>
  );
}
