"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playClip, speak } from "@/game-engine/audio";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { animalById, animalConfig, buildAnimalRounds, starsFor } from "./logic";

const ACCENT = "#FF8A5B";

export default function AnimalSounds({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => animalConfig(age), [age]);
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: () => buildAnimalRounds(cfg),
    savedState,
    api,
    starsFor,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const answer = animalById(round.answer);

  const playPrompt = useCallback(async () => {
    if (answer.clip && (await playClip(answer.clip))) return;
    const prompt = cfg.nameHint
      ? `${answer.sound}! ${answer.name} kêu ${answer.sound}. ${answer.name} đâu nhỉ?`
      : `${answer.sound}! Con nào kêu ${answer.sound}?`;
    await speak(prompt);
  }, [answer, cfg.nameHint]);

  // Ask the question at the start of each round (and again after resume).
  useEffect(() => {
    if (paused || done) return;
    const t = setTimeout(() => void playPrompt(), 350);
    return () => clearTimeout(t);
  }, [index, paused, done, playPrompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    const a = animalById(id);
    if (id === round.answer) {
      setPicked({ id, ok: true });
      api.correct({ animal: id });
      void speak(`Đúng rồi! ${a.name} kêu ${a.sound}!`);
      timers.schedule(() => {
        setPicked(null);
        next();
      }, 2200);
    } else {
      setPicked({ id, ok: false });
      addMistake();
      api.incorrect({ animal: id, expected: round.answer });
      void speak(`Đây là ${a.name}. Thử lại nhé!`);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const cardSize =
    round.options.length <= 4 ? "w-[min(22vw,40dvh)] min-w-36" : "w-[min(26vw,28dvh)] min-w-32";

  return (
    <div className="flex h-full flex-col items-center gap-4 px-4 pb-6">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex items-center gap-4">
        <SpeakerButton onClick={() => void playPrompt()} accent={ACCENT} />
        <div className="rounded-3xl bg-white px-6 py-3 text-2xl font-extrabold text-slate-700 shadow-md sm:text-3xl">
          “{answer.sound}”
        </div>
      </div>
      <div className="flex w-full max-w-5xl flex-1 flex-wrap content-center items-center justify-center gap-4 sm:gap-6">
        {round.options.map((id) => {
          const a = animalById(id);
          const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
          return (
            <button
              key={`${index}-${id}`}
              type="button"
              onClick={() => choose(id)}
              aria-label={a.name}
              className={`kid-btn flex aspect-square ${cardSize} items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
              } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
            >
              <span className="text-[clamp(4rem,14vw,9rem)] leading-none">{a.emoji}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
