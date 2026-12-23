/**
 * Animal heads for the same bodies as the people (see ./people): Little Bear and
 * his friends wear clothes, walk on two feet and use their hands like the children
 * do. Same size as a child's head: about 40 wide and 37 high around (0, 0).
 */
import type { ReactNode } from "react";

export type Species = "bear" | "rabbit" | "squirrel" | "cat" | "pig" | "frog" | "dog" | "panda";

/** Fur, its darker tone (inner ears, soles, tail) and the light muzzle. */
export type Fur = readonly [fur: string, dark: string, light: string];

const NOSE = "#4A2C20";

function Ears({ species, fur: [fur, dark] }: { species: Species; fur: Fur }) {
  switch (species) {
    case "bear":
    case "panda":
      return [-29, 29].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-29} r={13.5} fill={species === "panda" ? dark : fur} />
          {species === "bear" && <circle cx={x} cy={-28} r={7} fill="#F3B9A0" />}
        </g>
      ));
    case "rabbit":
      return [-1, 1].map((d) => (
        <g key={d} transform={`rotate(${d * 13} ${d * 16} -28)`}>
          <ellipse cx={d * 16} cy={-58} rx={10.5} ry={33} fill={fur} />
          <ellipse cx={d * 16} cy={-56} rx={5} ry={24} fill="#FFB3C4" />
        </g>
      ));
    case "cat":
      return [-1, 1].map((d) => (
        <g key={d} strokeLinejoin="round">
          <path d={`M${d * 38} -8 L${d * 34} -46 L${d * 9} -31Z`} fill={fur} stroke={fur} strokeWidth={6} />
          <path d={`M${d * 33} -20 L${d * 31} -38 L${d * 18} -30Z`} fill="#FFB3C4" />
        </g>
      ));
    case "squirrel":
      return [-1, 1].map((d) => (
        <g key={d} transform={`rotate(${d * 24} ${d * 24} -28)`}>
          <ellipse cx={d * 24} cy={-37} rx={10} ry={14} fill={fur} />
          <ellipse cx={d * 24} cy={-36} rx={5} ry={8.5} fill="#F6C6A0" />
          <path d={`M${d * 24 - 4} -49 l2 -9 M${d * 24 + 1} -50 l1 -10 M${d * 24 + 5} -48 l5 -8`} stroke={dark} strokeWidth={3} strokeLinecap="round" />
        </g>
      ));
    case "pig":
      return [-1, 1].map((d) => (
        <path key={d} d={`M${d * 12} -33 Q${d * 28} -54 ${d * 43} -40 Q${d * 44} -20 ${d * 34} -16Z`} fill={dark} />
      ));
    case "dog":
      return null;
    case "frog":
      return [-20, 20].map((x) => <circle key={x} cx={x + 3} cy={-27} r={16} fill={fur} />);
  }
}

/** How far the painted face moves from where a child's is. */
export const FACE_AT: Record<Species, { eyes: [number, number]; mouth: number }> = {
  bear: { eyes: [0, -2], mouth: 5 },
  panda: { eyes: [0, -1], mouth: 5 },
  rabbit: { eyes: [0, -2], mouth: 3 },
  squirrel: { eyes: [0, -2], mouth: 3 },
  cat: { eyes: [0, -2], mouth: 3 },
  dog: { eyes: [0, -3], mouth: 5 },
  pig: { eyes: [0, -5], mouth: 9 },
  frog: { eyes: [0, -30], mouth: -2 },
};

/** The head without its eyes and mouth, which come in as children. */
export function AnimalHead({ species, fur, children }: { species: Species; fur: Fur; children: ReactNode }) {
  const [main, dark, light] = fur;
  return (
    <>
      <Ears species={species} fur={fur} />
      <ellipse rx={species === "frog" ? 43 : 41} ry={species === "frog" ? 32 : 37} fill={main} />
      {species === "dog" &&
        [-1, 1].map((d) => <path key={d} d={`M${d * 24} -32 C${d * 48} -42 ${d * 58} -8 ${d * 47} 18 C${d * 36} 24 ${d * 32} 0 ${d * 24} -32Z`} fill={dark} />)}
      <g transform="translate(6 0)">
        {species === "panda" && [-1, 1].map((d) => <ellipse key={d} cx={d * 15} cy={4} rx={10} ry={12} fill={dark} transform={`rotate(${d * 25} ${d * 15} 4)`} />)}
        {species === "frog" && [-20, 20].map((x) => <circle key={x} cx={x - 3} cy={-27} r={11} fill="#FFFFFF" />)}
        {species === "squirrel" && <path d="M-34 8 Q-20 -2 0 8 Q20 -2 30 8 Q26 34 -3 34 Q-28 32 -34 8Z" fill={light} />}
        {(species === "bear" || species === "dog" || species === "panda") && <ellipse cy={18} rx={19} ry={14.5} fill={light} />}
        {(species === "rabbit" || species === "cat") && <ellipse cy={17} rx={16} ry={11} fill={light} />}
        {species === "pig" ? (
          <>
            <ellipse cy={10} rx={14} ry={10} fill={dark} />
            <ellipse cx={-5} cy={10} rx={2.4} ry={3.6} fill="#A8475C" />
            <ellipse cx={5} cy={10} rx={2.4} ry={3.6} fill="#A8475C" />
          </>
        ) : species === "frog" ? (
          <path d="M-4 0 v.1 M5 0 v.1" stroke={dark} strokeWidth={3} strokeLinecap="round" />
        ) : species === "rabbit" || species === "cat" || species === "squirrel" ? (
          <path d="M-4.5 8.5 h9 q0 3 -4.5 6 q-4.5 -3 -4.5 -6z" fill={species === "squirrel" ? NOSE : "#F2708F"} strokeLinejoin="round" />
        ) : (
          <ellipse cy={10} rx={6.5} ry={4.5} fill={NOSE} />
        )}
        {(species === "cat" || species === "rabbit") && (
          <path d="M-20 15 l-19 -3 M-20 20 l-18 3 M20 15 l17 -3 M20 20 l16 3" stroke={dark} strokeWidth={1.8} strokeLinecap="round" />
        )}
      </g>
      {children}
    </>
  );
}

/** Behind the body, from the hips (0, 0), facing right. */
export function Tail({ species, fur: [fur, dark, light], wag = 0 }: { species: Species; fur: Fur; wag?: number }) {
  switch (species) {
    case "squirrel":
      return (
        <g transform={`rotate(${wag})`}>
          <path d="M-8 6 C-62 14 -72 -44 -46 -72 C-34 -86 -12 -74 -18 -58 C-22 -46 -34 -48 -30 -30 C-28 -16 -12 -14 -8 6Z" fill={dark} />
          <path d="M-20 0 C-52 0 -56 -40 -40 -62" stroke={fur} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    case "cat":
      return <path d="M-10 0 C-40 8 -46 -18 -36 -36" transform={`rotate(${wag})`} stroke={fur} strokeWidth={9} fill="none" strokeLinecap="round" />;
    case "dog":
      return <path d="M-12 0 Q-34 -4 -36 -24" transform={`rotate(${wag})`} stroke={fur} strokeWidth={10} fill="none" strokeLinecap="round" />;
    case "rabbit":
      return <circle cx={-23} cy={-2} r={10} fill={light} />;
    case "pig":
      return <path d="M-20 -4 q-14 2 -10 -8 q6 -6 6 2 q-4 8 -14 2" stroke={dark} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case "bear":
    case "panda":
      return <circle cx={-22} cy={0} r={8} fill={dark} />;
    default:
      return null;
  }
}
