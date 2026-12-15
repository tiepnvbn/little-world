"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { GameApi } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Draggable } from "@/components/kids-ui/Draggable";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";

export interface Choice {
  key: string;
  label: string;
  art: ReactNode;
}

/**
 * Shared screen for the three "find the piece that fits" games: a big board
 * with a gap and a row of choices. A choice can be tapped or dragged onto the
 * board. Board on top in portrait, side by side on a phone held sideways.
 */
export function MatchShell({
  accent,
  index,
  total,
  done,
  paused,
  reducedMotion,
  api,
  prompt,
  answer,
  choices,
  board,
  onCorrect,
  onMistake,
  next,
}: {
  accent: string;
  index: number;
  total: number;
  done: boolean;
  paused: boolean;
  reducedMotion: boolean;
  api: GameApi;
  /** Spoken at the start of each round and on the speaker button. */
  prompt: SpeechPart[];
  answer: string;
  choices: Choice[];
  /** Draws the board; `solved` is true once the right piece is in. */
  board: (solved: boolean) => ReactNode;
  /** What to say when the right piece goes in. */
  onCorrect: () => SpeechPart[];
  onMistake: () => void;
  next: () => void;
}) {
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const [picked, setPicked] = useState<{ key: string; ok: boolean } | null>(null);
  const solved = picked?.ok === true;

  const playPrompt = useCallback(() => void speakParts(prompt), [prompt]);

  useEffect(() => {
    if (paused || done) return;
    const timer = setTimeout(playPrompt, 350);
    return () => clearTimeout(timer);
    // Only when the round changes (or after resume), not when `prompt` is rebuilt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, done]);

  const choose = (key: string) => {
    if (paused || solved) return;
    if (key === answer) {
      setPicked({ key, ok: true });
      playSfx("snap");
      api.correct({ piece: key });
      timers.schedule(() => {
        playSfx("correct");
        void speakParts(onCorrect());
      }, 250);
      timers.schedule(() => {
        setPicked(null);
        next();
      }, 2600);
    } else {
      setPicked({ key, ok: false });
      onMistake();
      api.incorrect({ piece: key, expected: answer });
      playSfx("wrong");
      void speakParts(t.notFit);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const { ref: gridRef, cols, size } = useFitGrid<HTMLDivElement>(choices.length, { gap: 14, max: 220 });

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-4">
      <div className="flex shrink-0 flex-col items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-3">
          <SpeakerButton onClick={playPrompt} accent={accent} label={ui.listen} />
          <RoundDots total={total} done={index} accent={accent} />
        </div>
        <div
          data-drop="board"
          role="img"
          aria-label={ui.gap}
          className={`size-[min(44dvh,86vw,30rem)] rounded-[2rem] bg-white p-3 shadow-lg sm:p-4 short:size-[min(calc(100dvh-10rem),44vw)] ${
            !reducedMotion && solved ? "animate-bounce-in" : ""
          }`}
        >
          {board(solved)}
        </div>
      </div>
      <div ref={gridRef} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-[14px]"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {choices.map((c) => {
            const state = picked?.key === c.key ? (picked.ok ? "ok" : "no") : null;
            return (
              <Draggable
                key={`${index}-${c.key}`}
                label={c.label}
                disabled={solved}
                onTap={() => choose(c.key)}
                onDrop={(target) => target === "board" && choose(c.key)}
                style={{ width: size, height: size, opacity: solved && state !== "ok" ? 0.35 : 1 }}
                className={`rounded-[1.75rem] border-4 bg-white p-2 shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                {c.art}
              </Draggable>
            );
          })}
        </div>
      </div>
    </div>
  );
}
