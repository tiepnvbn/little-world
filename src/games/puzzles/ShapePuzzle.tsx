"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speak } from "@/game-engine/audio";
import { P } from "@/voice/phrases";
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
  const timers = usePausableTimers(paused);
  const { round: board, index, total, done, next, addMistake } = useRoundGame({
    build: () => buildBoards(cfg),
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
    const t = setTimeout(() => void speak(P.puzzleIntro), 350);
    return () => clearTimeout(t);
  }, [index, paused, done]);

  const attempt = (piece: string, slot: string | null) => {
    if (paused || !slot || placed.includes(piece)) return;
    if (piece === slot) {
      const nowPlaced = [...placed, piece];
      setPlaced(nowPlaced);
      setSelected(null);
      setJustPlaced(piece);
      playSfx("snap");
      api.correct({ shape: piece });
      void speak(P.shapeName(shapeById(piece).name));
      if (nowPlaced.length === board.slots.length) {
        timers.schedule(() => {
          playSfx("correct");
          void speak(P.puzzleDone);
        }, 900);
        timers.schedule(() => {
          setPlaced([]);
          setJustPlaced(null);
          next();
        }, 2600);
      }
    } else {
      setWrong(slot);
      addMistake();
      api.incorrect({ shape: piece, slot });
      void speak(P.puzzleWrong(shapeById(slot).name));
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
              aria-label={`Chỗ của ${shapeById(id).name}`}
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
              label={shapeById(id).name}
              onDrop={(slot) => attempt(id, slot)}
              onTap={() => {
                playSfx("tap");
                setSelected((s) => (s === id ? null : id));
                void speak(P.shapeLabel(shapeById(id).name));
              }}
              className={`${pieceSize} rounded-3xl ${selected === id ? "ring-8 ring-amber-300" : ""}`}
            >
              <ShapeSvg id={id} mode="piece" />
            </Draggable>
          ),
        )}
      </div>
    </div>
  );
}
