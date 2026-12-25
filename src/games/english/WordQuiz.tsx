"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { wordById } from "./vocab";
import { WordArt } from "./WordArt";
import { buildQuizRounds, quizKeys, lessonStars, quizConfig } from "./logic";

const ACCENT = "#5B6CF0";

/** Hear an English word, tap its picture. */
export default function WordQuiz({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => quizConfig(age), [age]);
  const { t, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildQuizRounds(cfg, Math.random, asked),
    keysOf: quizKeys,
    savedState,
    api,
    starsFor: lessonStars,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const answer = wordById(round.topic, round.answer);

  const prompt = useCallback(() => void speakParts(t.wordFind(answer)), [answer, t]);

  useEffect(() => {
    if (paused || done) return;
    const timer = setTimeout(prompt, 350);
    return () => clearTimeout(timer);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.answer) {
      setPicked({ id, ok: true });
      api.correct({ word: id });
      timers.afterSpeech(speakParts(t.vocabCorrect(answer)), () => {
        setPicked(null);
        next();
      }, 2400);
    } else {
      setPicked({ id, ok: false });
      addMistake();
      api.incorrect({ word: id, expected: round.answer });
      void speakParts(t.vocabWrong(wordById(round.topic, id)));
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 800);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 260 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-44 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 sm:gap-4 short:flex-col">
          <SpeakerButton onClick={prompt} accent={ACCENT} label={ui.listen} />
          <div className="min-w-28 rounded-3xl bg-white px-5 py-2 text-center text-xl font-extrabold text-slate-700 shadow-md sm:px-6 sm:py-3 sm:text-3xl short:text-lg">
            {picked?.ok ? (
              <>
                {answer.en}
                {mode !== "en" && <span className="block text-base font-bold text-slate-500">{answer.vi}</span>}
              </>
            ) : (
              "❓"
            )}
          </div>
        </div>
      </div>
      <div ref={ref} className="grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {round.options.map((id) => {
            const w = wordById(round.topic, id);
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={w.en}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <WordArt word={w} size={size} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
