"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Draggable } from "@/components/kids-ui/Draggable";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { buildBoards, puzzleConfig, puzzleStars } from "./logic";
import { shapeById } from "./shapes";

const ACCENT = "#3FB466";

function ShapeSvg({ id, mode, hint }: { id: string; mode: "piece" | "slot" | "filled"; hint?: boolean }) {
  const s = shapeById(id);
  return (
    <svg viewBox="-4 -4 108 108" className="h-full w-full" aria-hidden>
      {mode === "slot" ? (
        <path
          d={s.d}
          fill={hint ? `${s.color}33` : "#e2e8f0"}
          stroke={hint ? s.color : "#94a3b8"}
          strokeWidth="4"
          strokeDasharray="10 7"
          strokeLinejoin="round"
        />
      ) : (
        <path d={s.d} fill={s.color} stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export default function ShapePuzzle({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => puzzleConfig(age), [age]);
  const { t, lang, ui, mode } = useI18n();
  const shapeLabel = (id: string) => (lang === "en" ? shapeById(id).en : shapeById(id).name);
  const timers = usePausableTimers(paused);
  const { round: board, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildBoards(cfg, Math.random, asked),
    keysOf: (b) => b.slots,
    savedState,
    api,
    starsFor: puzzleStars,
  });
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [justPlaced, setJustPlaced] = useState<string | null>(null);

  useEffect(() => {
    if (paused || done) return;
    const timer = setTimeout(() => void speakParts(t.puzzleIntro), 350);
    return () => clearTimeout(timer);
  }, [index, paused, done, t]);

  const attempt = (piece: string, slot: string | null) => {
    if (paused || !slot || placed.includes(piece)) return;
    if (piece === slot) {
      const nowPlaced = [...placed, piece];
      setPlaced(nowPlaced);
      setSelected(null);
      setJustPlaced(piece);
      playSfx("snap");
      api.correct({ shape: piece });
      const name = speakParts(t.shapeName(shapeById(piece)));
      if (nowPlaced.length === board.slots.length) {
        // Let the shape's name finish, then the praise, then the next board.
        timers.afterSpeech(name, () => {
          playSfx("correct");
          timers.afterSpeech(speakParts(t.puzzleDone), () => {
            setPlaced([]);
            setJustPlaced(null);
            next();
          }, 1700);
        }, 900, { gap: 150 });
      }
    } else {
      setWrong(slot);
      addMistake();
      api.incorrect({ shape: piece, slot });
      void speakParts(t.puzzleWrong(shapeById(slot)));
      timers.schedule(() => setWrong(null), 600);
    }
  };

  // Shapes shrink with whichever side of the screen is tighter.
  const slotSize = board.slots.length <= 3 ? "size-[min(24dvh,27vw,15rem)]" : "size-[min(19dvh,20vw,12rem)]";
  const pieceSize = board.slots.length <= 3 ? "size-[min(17dvh,26vw,11rem)]" : "size-[min(15dvh,17vw,10rem)]";

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex min-h-0 w-full max-w-5xl flex-1 flex-wrap content-center items-center justify-center gap-3 rounded-[2rem] bg-white/60 p-3 shadow-inner sm:gap-8 sm:p-4">
        {board.slots.map((id) => {
          const filled = placed.includes(id);
          return (
            <button
              key={`${index}-${id}`}
              type="button"
              data-drop={id}
              aria-label={ui.slotOf(shapeLabel(id))}
              onClick={() => selected && attempt(selected, id)}
              className={`${slotSize} ${!reducedMotion && wrong === id ? "animate-wiggle" : ""} ${
                !reducedMotion && justPlaced === id ? "animate-bounce-in" : ""
              }`}
            >
              <ShapeSvg id={id} mode={filled ? "filled" : "slot"} hint={cfg.colorHint} />
            </button>
          );
        })}
      </div>
      <div className="flex w-full max-w-5xl shrink-0 flex-wrap items-center justify-center gap-3 sm:gap-8">
        {board.tray.map((id) =>
          placed.includes(id) ? (
            <div key={`${index}-${id}`} className={pieceSize} />
          ) : (
            <Draggable
              key={`${index}-${id}`}
              label={shapeLabel(id)}
              onDrop={(slot) => attempt(id, slot)}
              onTap={() => {
                playSfx("tap");
                setSelected((s) => (s === id ? null : id));
                void speakParts(t.shapeLabel(shapeById(id)));
              }}
              className={`${pieceSize} relative rounded-3xl ${selected === id ? "ring-8 ring-amber-300" : ""}`}
            >
              <ShapeSvg id={id} mode="piece" />
              {mode === "bi" && <span className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-2 text-sm font-extrabold whitespace-nowrap text-slate-600 sm:text-base">{shapeById(id).en}</span>}
            </Draggable>
          ),
        )}
      </div>
    </div>
  );
}
