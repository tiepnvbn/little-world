"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import type { Help } from "./trips";
import { useTimers } from "./kit";

/**
 * The ways a child helps a friend on a trip. All are touch only, made for two
 * to five year olds: big targets, any order (or the next one glows), nothing
 * is ever wrong and nothing runs out of time.
 */
interface HelpProps {
  onDone: () => void;
  /** The pet, for the game where it hops along. */
  pet: ReactNode;
}

const at = (x: number, y: number): CSSProperties => ({ left: `${x}%`, top: `${y}%` });
const TARGET = "absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center leading-none touch-none";
const SIZE = "size-[max(16cqmin,4.25rem)] text-[max(12cqmin,3.2rem)]";

/** Counts what the child has done, out loud when asked, and finishes after the last one. */
function useCount(total: number, onDone: () => void, aloud = true) {
  const { t } = useI18n();
  const after = useTimers();
  const n = useRef(0);
  return () => {
    n.current++;
    if (n.current > total) return;
    if (aloud) void speakParts(t.number(n.current));
    if (n.current === total) after(1300, onDone);
  };
}

const APPLES = [[24, 34], [42, 25], [60, 33], [76, 26], [50, 46]] as const;

/** Tap the apples: each falls into the basket and is counted. */
function Pick({ onDone }: HelpProps) {
  const [got, setGot] = useState<number[]>([]);
  const count = useCount(APPLES.length, onDone);
  return (
    <>
      <span className={`${TARGET} text-[max(20cqmin,5rem)]`} style={at(50, 86)} aria-hidden>
        <Icon3D e="🧺" />
      </span>
      {APPLES.map(([x, y], i) => {
        const down = got.includes(i);
        return (
          <button
            key={i}
            type="button"
            aria-label="🍎"
            disabled={down}
            onClick={() => {
              if (got.includes(i)) return;
              playSfx("pop");
              setGot((g) => [...g, i]);
              count();
            }}
            className={`${TARGET} ${SIZE} transition-all duration-700 ease-in`}
            style={down ? { ...at(42 + i * 4, 80), transform: "translate(-50%,-50%) scale(0.55)" } : at(x, y)}
          >
            <span className={down ? "" : "animate-bob"} style={{ animationDelay: `${i * 0.3}s` }}>
              <Icon3D e="🍎" />
            </span>
          </button>
        );
      })}
    </>
  );
}

const PILES = [[20, 56], [50, 46], [79, 57]] as const;
/** Which pile wiggles, round by round. */
const HIDDEN = [1, 2, 0];

function Leaves() {
  return (
    <svg viewBox="0 0 120 80" className="w-full" overflow="visible" aria-hidden>
      <path d="M4 76 Q14 34 44 26 Q60 8 80 26 Q108 36 116 76 Z" fill="#D9772B" />
      {[[24, 60, "#F2A03D"], [44, 40, "#C2511F"], [62, 26, "#F6B84A"], [82, 42, "#E58A2E"], [98, 62, "#C2511F"], [60, 56, "#F2A03D"], [40, 68, "#F6B84A"], [80, 68, "#C2511F"]].map(([x, y, c], i) => (
        <path key={i} d={`M${x} ${y} q8 -12 16 0 q-8 12 -16 0`} fill={c as string} stroke="#8A3A12" strokeOpacity="0.35" transform={`rotate(${i * 47} ${+x + 8} ${y})`} />
      ))}
    </svg>
  );
}

/** The pile that wiggles hides a chestnut; tapping another pile only rustles it. */
function Seek({ onDone }: HelpProps) {
  const [round, setRound] = useState(0);
  const [out, setOut] = useState(false);
  const [bump, setBump] = useState<number | null>(null);
  const after = useTimers();
  const count = useCount(HIDDEN.length, onDone);
  const tap = (i: number) => {
    if (out || round >= HIDDEN.length) return;
    if (i !== HIDDEN[round]) {
      playSfx("tap");
      setBump(i);
      return after(400, () => setBump(null));
    }
    playSfx("correct");
    setOut(true);
    count();
    after(1200, () => {
      setOut(false);
      setRound((r) => r + 1);
    });
  };
  return (
    <>
      <div className="absolute inset-x-0 top-[26%] flex justify-center gap-2 text-4xl" aria-hidden>
        {HIDDEN.map((_, i) => (
          <span key={i} className={i < round || (i === round && out) ? "" : "opacity-30 grayscale"}>
            <Icon3D e="🌰" />
          </span>
        ))}
      </div>
      {PILES.map(([x, y], i) => {
        const here = HIDDEN[round] === i;
        return (
          <button key={i} type="button" aria-label="🍂" onClick={() => tap(i)} className={`${TARGET} w-[max(25cqmin,6rem)]`} style={at(x, y)}>
            <span className={`absolute left-1/2 -translate-x-1/2 text-5xl transition-all duration-300 ${here && out ? "-top-[45%] opacity-100" : "top-[20%] opacity-0"}`}>
              <Icon3D e="🌰" />
            </span>
            <span className={`block w-full ${(here && !out) || bump === i ? "pet-rustle" : ""}`}>
              <Leaves />
            </span>
          </button>
        );
      })}
    </>
  );
}

const MOUNDS = [
  { x: 22, y: 62, e: "🐚" },
  { x: 50, y: 56, e: "🦀" },
  { x: 79, y: 64, e: "⭐" },
];
const RUB = 5;

/** Rub (or tap) the sand away. The star is always under the last mound opened. */
function Rub({ onDone }: HelpProps) {
  const [left, setLeft] = useState<number[]>(MOUNDS.map(() => RUB));
  /** Mounds opened, in order: what comes out follows the order, so the star is last. */
  const [opened, setOpened] = useState<number[]>([]);
  const live = useRef({ left: MOUNDS.map(() => RUB), last: [0, 0] });
  const count = useCount(MOUNDS.length, onDone, false);
  const rub = (i: number) => {
    const l = live.current.left;
    if (l[i] <= 0) return;
    l[i]--;
    setLeft([...l]);
    if (l[i] > 0) return playSfx("tap");
    playSfx("correct");
    setOpened((o) => [...o, i]);
    count();
  };
  const move = (i: number, e: PointerEvent) => {
    const [x, y] = live.current.last;
    if (Math.hypot(e.clientX - x, e.clientY - y) < 16) return;
    live.current.last = [e.clientX, e.clientY];
    rub(i);
  };
  return (
    <>
      {MOUNDS.map((m, i) => {
        const k = left[i] / RUB;
        const order = opened.indexOf(i);
        return (
          <button
            key={i}
            type="button"
            aria-label="🏖️"
            onPointerDown={(e) => {
              // Keep a finger's moves free to pass from one mound to the next.
              if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
              live.current.last = [e.clientX, e.clientY];
              rub(i);
            }}
            onPointerMove={(e) => move(i, e)}
            className={`${TARGET} aspect-[4/3] w-[max(26cqmin,6.2rem)]`}
            style={at(m.x, m.y)}
          >
            {order >= 0 && (
              <span className={`text-[max(13cqmin,3.6rem)] ${order === 2 ? "pet-glow" : ""}`}>
                <Icon3D e={MOUNDS[order].e} />
              </span>
            )}
            <svg viewBox="0 0 120 80" className="absolute inset-x-0 bottom-0 w-full origin-bottom transition-all duration-200" style={{ transform: `scale(${0.75 + k * 0.25}, ${k})`, opacity: k ? 1 : 0 }} aria-hidden>
              <path d="M2 78 Q20 20 60 14 Q100 20 118 78 Z" fill="#E9BE74" />
              <path d="M20 66 q18 -10 34 0 M58 44 q14 -8 28 2 M74 68 q14 -8 26 0" stroke="#CC9A4B" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </button>
        );
      })}
    </>
  );
}

const PADS = [[27, 74], [45, 64], [29, 50], [50, 41], [68, 52]] as const;

/** The next lily pad shines: tap it and the pet hops there. */
function Hop({ onDone, pet }: HelpProps) {
  const [on, setOn] = useState(-1);
  const count = useCount(PADS.length, onDone);
  const [x, y] = on < 0 ? [12, 90] : PADS[on];
  return (
    <>
      {PADS.map(([px, py], i) => (
        <button
          key={i}
          type="button"
          aria-label="🌿"
          onClick={() => {
            if (i !== on + 1) return playSfx("tap");
            playSfx("whoosh");
            setOn(i);
            count();
          }}
          className={`${TARGET} aspect-[2/1] w-[max(22cqmin,5.6rem)]`}
          style={at(px, py)}
        >
          <svg viewBox="0 0 100 50" className={`w-full overflow-visible ${i === on + 1 ? "pet-glow" : ""}`} aria-hidden>
            {i === on + 1 && <ellipse cx="50" cy="26" rx="54" ry="29" fill="#FFF3A3" opacity="0.9" />}
            <ellipse cx="50" cy="28" rx="46" ry="21" fill="#2F8F46" />
            <path d="M50 25 L92 16 A46 21 0 1 1 78 9 Z" fill="#5CC46E" />
            <path d="M50 25 L14 22 M50 25 L38 42 M50 25 L70 40 M50 25 L34 9" stroke="#3FA653" strokeWidth="2.5" />
          </svg>
        </button>
      ))}
      <span className="pointer-events-none absolute w-[max(22cqmin,5.6rem)] -translate-x-1/2 -translate-y-[88%] transition-all duration-700 ease-in-out" style={at(x, y)}>
        <span key={on} className={`block ${on >= 0 ? "pet-hop-over" : ""}`}>{pet}</span>
      </span>
    </>
  );
}

const CLOUDS = [[34, 38], [64, 36], [40, 55], [66, 56]] as const;

/** Swipe (or tap) each cloud and it floats off, uncovering the nest. */
function Sweep({ onDone }: HelpProps) {
  const [gone, setGone] = useState<Record<number, number>>({});
  const [drag, setDrag] = useState<{ i: number; dx: number; dy: number } | null>(null);
  const start = useRef([0, 0]);
  const count = useCount(CLOUDS.length, onDone);
  const away = (i: number, dir: number) => {
    setDrag(null);
    if (gone[i]) return;
    playSfx("whoosh");
    setGone((g) => ({ ...g, [i]: dir }));
    count();
  };
  return (
    <>
      <span className={`${TARGET} text-[max(20cqmin,5.2rem)]`} style={at(50, 47)} aria-hidden>
        <svg viewBox="0 0 120 80" className="w-[max(36cqmin,9rem)]" overflow="visible">
          <ellipse cx="42" cy="34" rx="14" ry="19" fill="#FFF7E6" stroke="#E7D3AC" strokeWidth="2" />
          <ellipse cx="78" cy="34" rx="14" ry="19" fill="#E0F2FE" stroke="#A5D3EE" strokeWidth="2" />
          <ellipse cx="60" cy="30" rx="14" ry="19" fill="#FFE4EC" stroke="#F0B6C6" strokeWidth="2" />
          <path d="M8 38 Q60 58 112 38 Q108 78 60 78 Q12 78 8 38 Z" fill="#A8713D" />
          <path d="M14 50 L52 62 M30 72 L74 56 M60 74 L104 50 M46 52 L92 70" stroke="#7A4A22" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      {CLOUDS.map(([x, y], i) => {
        const mine = drag?.i === i ? drag : null;
        return (
          <button
            key={i}
            type="button"
            aria-label="☁️"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              start.current = [e.clientX, e.clientY];
              setDrag({ i, dx: 0, dy: 0 });
            }}
            onPointerMove={(e) => mine && setDrag({ i, dx: e.clientX - start.current[0], dy: e.clientY - start.current[1] })}
            onPointerUp={() => mine && away(i, Math.abs(mine.dx) > 12 ? Math.sign(mine.dx) : x < 50 ? -1 : 1)}
            onPointerCancel={() => setDrag(null)}
            className={`${TARGET} w-[max(38cqmin,9.5rem)] ${mine ? "" : "transition-all duration-1000 ease-in"} ${gone[i] ? "pointer-events-none opacity-0" : ""}`}
            style={{ ...at(gone[i] ? (gone[i] > 0 ? 130 : -30) : x, y), ...(mine ? { transform: `translate(calc(-50% + ${mine.dx}px), calc(-50% + ${mine.dy}px))` } : {}) }}
          >
            <svg viewBox="0 0 120 64" className="w-full" aria-hidden>
              <ellipse cx="60" cy="48" rx="54" ry="14" fill="#DCEBF7" />
              <circle cx="34" cy="36" r="20" fill="#fff" />
              <circle cx="62" cy="26" r="24" fill="#fff" />
              <circle cx="88" cy="36" r="18" fill="#fff" />
              <ellipse cx="60" cy="43" rx="50" ry="13" fill="#fff" />
            </svg>
          </button>
        );
      })}
    </>
  );
}

const STARS = [[20, 34], [40, 26], [62, 32], [80, 25], [32, 50], [70, 50]] as const;

/** Tap each star to switch it on; the night gets lighter with every one. */
function Light({ onDone }: HelpProps) {
  const [on, setOn] = useState<number[]>([]);
  const count = useCount(STARS.length, onDone);
  return (
    <>
      <span className="pointer-events-none absolute inset-0 bg-[#050A24] transition-opacity duration-700" style={{ opacity: 0.55 * (1 - on.length / STARS.length) }} aria-hidden />
      {STARS.map(([x, y], i) => {
        const lit = on.includes(i);
        return (
          <button
            key={i}
            type="button"
            aria-label="⭐"
            onClick={() => {
              if (lit) return;
              playSfx("snap");
              setOn((s) => [...s, i]);
              count();
            }}
            className={`${TARGET} ${SIZE}`}
            style={at(x, y)}
          >
            {lit ? (
              <span className="animate-twinkle drop-shadow-[0_0_14px_#FDE68A]" style={{ animationDelay: `${i * 0.3}s` }}>
                <Icon3D e="⭐" />
              </span>
            ) : (
              <svg viewBox="0 0 100 100" className="pet-glow w-3/4" aria-hidden>
                <path d="M50 8 L62 37 L93 39 L69 59 L77 90 L50 73 L23 90 L31 59 L7 39 L38 37 Z" fill="#54619E" stroke="#AEB9EE" strokeWidth="5" strokeLinejoin="round" strokeDasharray="9 7" />
              </svg>
            )}
          </button>
        );
      })}
    </>
  );
}

const BUDS = [[18, 54], [40, 44], [62, 54], [82, 43]] as const;
const TAPS = 3;

function Bud({ k }: { k: number }) {
  return (
    <svg viewBox="0 0 100 130" className="w-full overflow-visible" aria-hidden>
      <path d="M50 128 V62" stroke="#2F9A4C" strokeWidth="8" strokeLinecap="round" />
      <path d="M50 106 q-26 -4 -30 -26 q26 2 30 26 M50 100 q24 -6 28 -26 q-24 4 -28 26" fill="#4CC26A" />
      {k < TAPS ? (
        <g style={{ transform: `scale(${0.8 + k * 0.22})`, transformOrigin: "50px 64px" }} className="transition-transform duration-300">
          <path d="M50 66 q-26 -10 -14 -40 q10 6 14 -8 q4 14 14 8 q12 30 -14 40" fill="#A66BE8" />
          <path d="M50 68 q-20 -6 -17 -24 q12 4 17 24 q5 -20 17 -24 q3 18 -17 24" fill="#4CC26A" />
        </g>
      ) : (
        <g className="pet-glow" style={{ transformOrigin: "50px 44px" }}>
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <ellipse key={r} cx="50" cy="18" rx="16" ry="23" fill={r % 120 ? "#B884F2" : "#9B5DE5"} transform={`rotate(${r} 50 44)`} />
          ))}
          <circle cx="50" cy="44" r="14" fill="#FFD23F" />
        </g>
      )}
    </svg>
  );
}

/** Every tap opens a bud a little more. */
function Bloom({ onDone }: HelpProps) {
  const [k, setK] = useState<number[]>(BUDS.map(() => 0));
  const live = useRef(BUDS.map(() => 0));
  const count = useCount(BUDS.length, onDone);
  return (
    <>
      {BUDS.map(([x, y], i) => (
        <button
          key={i}
          type="button"
          aria-label="🌸"
          onClick={() => {
            const l = live.current;
            if (l[i] >= TAPS) return;
            l[i]++;
            setK([...l]);
            playSfx(l[i] === TAPS ? "correct" : "pop");
            if (l[i] === TAPS) count();
          }}
          className={`${TARGET} w-[max(19cqmin,4.8rem)]`}
          style={at(x, y)}
        >
          <Bud k={k[i]} />
        </button>
      ))}
    </>
  );
}

const GAMES: Record<Help, (p: HelpProps) => ReactNode> = { pick: Pick, seek: Seek, rub: Rub, hop: Hop, sweep: Sweep, light: Light, bloom: Bloom };

export function TripHelp({ help, ...rest }: HelpProps & { help: Help }) {
  const Game = GAMES[help];
  return <Game {...rest} />;
}
