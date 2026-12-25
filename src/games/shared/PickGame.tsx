"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Asked } from "@/game-engine/deck";
import type { GameProps, PlayLevel } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { speakParts, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";

/** One question: the right option id among the options shown. */
export interface PickRound {
  answer: string;
  options: string[];
}

export interface PickSpec<R extends PickRound> {
  accent: string;
  build(level: PlayLevel, asked: Asked): R[];
  /** What a question is remembered by, so a replay asks others (deck.ts). */
  keyOf(round: R): string;
  prompt(round: R): SpeechPart[];
  right(round: R): SpeechPart[];
  wrong(round: R, picked: string): SpeechPart[];
  /** What a question tests, for the parent report: { vnletter: "b" }. Called with the right answer. */
  detail(answer: string, round: R): Record<string, unknown>;
  option(id: string, size: number): ReactNode;
  label(id: string): string;
  /** Shown above the options (a picture to count, the word once found...). */
  top?(round: R, solved: boolean): ReactNode;
  /** Largest option tile, in pixels. */
  max?: number;
}

const starsFor = (mistakes: number, rounds: number) => (mistakes <= rounds * 0.2 ? 3 : mistakes <= rounds * 0.6 ? 2 : 1);

/** Hear a question, tap the right tile: the shared screen of the "ready for school" games. */
export function PickGame<R extends PickRound>({ spec, age, paused, savedState, api, reducedMotion }: GameProps & { spec: PickSpec<R> }) {
  const { ui } = useI18n();
  const timers = usePausableTimers(paused);
  const build = useMemo(() => (asked: Asked) => spec.build(age, asked), [spec, age]);
  const { round, index, total, done, next, addMistake } = useRoundGame<R>({ build, keysOf: spec.keyOf, savedState, api, starsFor });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);

  const prompt = useCallback(() => void speakParts(spec.prompt(round)), [spec, round]);
  useEffect(() => {
    if (paused || done) return;
    const id = setTimeout(prompt, 350);
    return () => clearTimeout(id);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.answer) {
      setPicked({ id, ok: true });
      api.correct(spec.detail(round.answer, round));
      void speakParts(spec.right(round)).then(() =>
        timers.schedule(() => {
          setPicked(null);
          next();
        }, 500),
      );
    } else {
      setPicked({ id, ok: false });
      addMistake();
      api.incorrect({ ...spec.detail(round.answer, round), picked: id });
      void speakParts(spec.wrong(round, id));
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 800);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: spec.max ?? 280 });

  return (
    // A phone on its side (short): the question on the left, the answers beside it, so the answers keep their size.
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:pb-2">
      <div className="flex shrink-0 flex-col items-center gap-3 sm:gap-4 short:max-w-[45%]">
        <div className="flex shrink-0 items-center gap-3">
          <SpeakerButton onClick={prompt} accent={spec.accent} label={ui.listen} />
          <RoundDots total={total} done={index} accent={spec.accent} />
        </div>
        {spec.top && <div className="flex shrink-0 justify-center">{spec.top(round, !!picked?.ok)}</div>}
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={spec.label(id)}
                style={{ width: size, height: size }}
                className={`kid-btn flex flex-col items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                {spec.option(id, size)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
