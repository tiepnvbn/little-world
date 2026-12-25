"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Shell } from "@/games/toddler/Shell";
import { mirrorById, mirrorRounds, MIRROR_TEXT, PAINTS, type MirrorRound } from "./data";
import { useBox, type RoundProps } from "./shared";

const ACCENT = "#9B5DE5";
const PAINT_NAMES: Record<string, { vi: string; en: string }> = {
  R: { vi: "đỏ", en: "red" }, Y: { vi: "vàng", en: "yellow" }, G: { vi: "xanh lá", en: "green" }, B: { vi: "xanh dương", en: "blue" },
  V: { vi: "tím", en: "purple" }, O: { vi: "cam", en: "orange" }, K: { vi: "xám", en: "grey" }, N: { vi: "nâu", en: "brown" },
};
/** A picture has many squares, so a few slips are fine. */
const stars = (mistakes: number, rounds: number) => (mistakes <= rounds * 2 ? 3 : mistakes <= rounds * 5 ? 2 : 1);

/** Tô nửa còn lại: half a picture is painted; the child paints the other half as in a mirror. */
export default function MirrorGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => mirrorRounds(age, Math.random, asked), keysOf: (r) => r.pic, savedState, api, starsFor: stars });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={MIRROR_TEXT.ask} quiet={paused || done}>
      <Canvas key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Canvas({ round, paused, still, api, onMiss, onDone }: RoundProps<MirrorRound> & { api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const { ref, w, h } = useBox<HTMLDivElement>();
  const pic = mirrorById(round.pic);
  const half = pic.half[0].length;
  const colors = [...new Set(pic.half.join("").replaceAll(".", ""))];
  const [color, setColor] = useState(colors[0]);
  const [painted, setPainted] = useState<string[]>([]);
  /** The square just missed; its partner on the painted side lights up. */
  const [miss, setMiss] = useState<{ row: number; col: number } | null>(null);
  const drawing = useRef(false);
  const need = pic.half.join("").replaceAll(".", "").length;
  const complete = painted.length === need;

  /** The colour a square must have; `col` counts over the whole picture. */
  const want = (row: number, col: number) => pic.half[row][col < half ? col : 2 * half - 1 - col];

  const paint = (row: number, col: number, press: boolean) => {
    if (paused || complete || col < half) return;
    const key = `${row}:${col}`;
    if (painted.includes(key)) return;
    if (want(row, col) !== color) {
      // Sliding over a wrong square is not a mistake, only pressing one.
      if (!press) return;
      setMiss({ row, col });
      timers.schedule(() => setMiss(null), 1400);
      playSfx("wrong");
      onMiss();
      api.incorrect({ picture: pic.id }, { explore: true });
      void speakParts(t.line(MIRROR_TEXT.wrong));
      return;
    }
    const now = [...painted, key];
    setPainted(now);
    playSfx("pop");
    if (now.length < need) return;
    api.correct({ picture: pic.id });
    timers.afterSpeech(speakParts(t.line(pic.done)), onDone, 2200);
  };

  const squareAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const at = el?.dataset.at?.split(":").map(Number);
    return at ? { row: at[0], col: at[1] } : null;
  };

  const wide = w > h * 1.2;
  const pot = Math.max(52, Math.min(84, (wide ? h : w) / 6));
  const cell = Math.floor(Math.min(((wide ? w - pot - 24 : w) - 16) / (half * 2), ((wide ? h : h - pot - 24) - 16) / pic.half.length, 96));

  return (
    <div ref={ref} className={`flex h-full w-full items-center justify-center gap-4 ${wide ? "flex-row" : "flex-col"}`} style={{ visibility: w ? "visible" : "hidden" }}>
      <div
        className="relative grid touch-none overflow-hidden rounded-2xl bg-white shadow-xl select-none"
        style={{ gridTemplateColumns: `repeat(${half * 2}, ${cell}px)` }}
        onPointerDown={(e) => {
          drawing.current = true;
          const at = squareAt(e);
          if (at) paint(at.row, at.col, true);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const at = squareAt(e);
          if (at) paint(at.row, at.col, false);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerLeave={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      >
        {pic.half.flatMap((_, row) =>
          Array.from({ length: half * 2 }, (_, col) => {
            const c = want(row, col);
            const filled = c !== "." && (col < half || painted.includes(`${row}:${col}`));
            const partner = miss && row === miss.row && col === 2 * half - 1 - miss.col;
            const wrong = miss && row === miss.row && col === miss.col;
            return (
              <span
                key={`${row}:${col}`}
                data-at={`${row}:${col}`}
                role={col >= half ? "button" : undefined}
                aria-label={col >= half ? `${row + 1}, ${col - half + 1}` : undefined}
                className={`block ${complete ? "" : "border border-slate-200"} ${partner ? "z-10 ring-4 ring-amber-400 ring-inset" : ""} ${wrong ? "ring-4 ring-rose-300 ring-inset" : ""} ${!still && partner ? "animate-pulse" : ""}`}
                style={{ width: cell, height: cell, background: filled ? PAINTS[c] : col < half ? "#F8FAFC" : "#fff" }}
              />
            );
          }),
        )}
        {!complete && <span className="pointer-events-none absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-violet-400" aria-hidden />}
      </div>
      <div className={`flex shrink-0 justify-center gap-3 ${wide ? "flex-col" : "flex-row"}`}>
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              playSfx("tap");
              setColor(c);
            }}
            aria-pressed={c === color}
            aria-label={lang === "en" ? PAINT_NAMES[c].en : `Màu ${PAINT_NAMES[c].vi}`}
            className={`kid-btn rounded-full border-4 shadow-md ${c === color ? "scale-110 border-slate-700" : "border-white"}`}
            style={{ width: pot, height: pot, background: PAINTS[c] }}
          />
        ))}
      </div>
    </div>
  );
}
