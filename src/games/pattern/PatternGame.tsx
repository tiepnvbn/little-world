"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { buildPatternRounds, patternKeys, patternConfig, patternStars } from "./logic";

const ACCENT = "#14B8A6";

/** What comes next? A row of pictures follows a rule; the child picks the next one. */
export default function PatternGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => patternConfig(age), [age]);
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildPatternRounds(cfg, Math.random, asked),
    keysOf: patternKeys,
    savedState,
    api,
    starsFor: patternStars,
  });
  const [picked, setPicked] = useState<{ pic: string; ok: boolean } | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
  }

  const prompt = useCallback(() => speakParts(t.patternIntro), [t]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (pic: string) => {
    if (paused || picked?.ok) return;
    if (pic === round.answer) {
      setPicked({ pic, ok: true });
      playSfx("correct");
      api.correct({ item: pic });
      timers.afterSpeech(speakParts(t.patternRight), next, 1800);
    } else {
      setPicked({ pic, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ item: pic, expected: round.answer });
      void speakParts(t.patternWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const filled = picked?.ok ? round.answer : null;
  const cell = "flex aspect-square w-[clamp(52px,15vw,92px)] items-center justify-center rounded-2xl bg-white shadow-md";

  return (
    <div className="flex h-full flex-col items-center gap-4 px-3 pb-4 sm:gap-6 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 flex-col items-center gap-3">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 sm:gap-12">
        <div className="flex max-w-5xl flex-wrap items-center justify-center gap-2 sm:gap-3" aria-label={ui.patternRow}>
          {round.shown.map((pic, i) => (
            <span key={`${index}-${i}`} className={cell}>
              <span className="text-[clamp(34px,10vw,60px)] leading-none" aria-hidden>
                {pic}
              </span>
            </span>
          ))}
          <span
            className={`${cell} border-4 ${filled ? "border-green-400" : "border-dashed border-teal-400 bg-teal-50"} ${
              filled && !reducedMotion ? "animate-bounce-in" : ""
            }`}
          >
            <span className="text-[clamp(34px,10vw,60px)] leading-none font-extrabold text-teal-500" aria-hidden>
              {filled ?? "?"}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {round.options.map((pic) => {
            const state = picked?.pic === pic ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${pic}`}
                type="button"
                onClick={() => choose(pic)}
                className={`kid-btn flex aspect-square w-[clamp(84px,20vw,150px)] items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="text-[clamp(52px,12vw,96px)] leading-none">{pic}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
