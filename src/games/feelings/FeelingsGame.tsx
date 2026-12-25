"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { feelingById, situationById } from "./data";
import { buildFeelingsRounds, feelingsKey, feelingsConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#E0A800";

/** Feelings: find the face that matches a feeling, or how you'd feel in a little story. */
export default function FeelingsGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => feelingsConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildFeelingsRounds(cfg, Math.random, asked),
    keysOf: feelingsKey,
    savedState,
    api,
    starsFor,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
  }
  const answer = feelingById(round.answer);
  const story = round.story ? situationById(round.story) : null;

  const prompt = useCallback(() => speakParts(story ? t.feelStory(story) : t.feelFind(answer)), [t, story, answer]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.answer) {
      setPicked({ id, ok: true });
      playSfx("correct");
      api.correct({ feeling: id, story: round.story ?? null });
      timers.afterSpeech(speakParts(t.feelRight(answer)), next, 3600);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ feeling: id, expected: round.answer });
      void speakParts(t.feelWrong(feelingById(id)));
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 900);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 200 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          {story && (
            <div
              key={index}
              className={`flex aspect-square w-[clamp(110px,28vw,190px)] items-center justify-center rounded-[2rem] bg-white shadow-inner short:w-36 ${
                reducedMotion ? "" : "animate-bounce-in"
              }`}
              role="img"
              aria-label={lang === "en" ? story.en : story.vi}
            >
              <span className="text-[clamp(70px,18vw,130px)] leading-none short:text-[90px]" aria-hidden>
                <Icon3D e={story.emoji} />
              </span>
            </div>
          )}
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const f = feelingById(id);
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lang === "en" ? f.en : f.vi}
                style={{ width: size, height: size }}
                className={`kid-btn flex flex-col items-center justify-center gap-1 rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""} ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: size * (state ? 0.5 : 0.62) }} aria-hidden>
                  <Icon3D e={f.emoji} />
                </span>
                {state && (
                  <span className="font-bold text-slate-700" style={{ fontSize: Math.max(14, size * 0.12) }}>
                    {lang === "en" ? f.en : f.vi}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
