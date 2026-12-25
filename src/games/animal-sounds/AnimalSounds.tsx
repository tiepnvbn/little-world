"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playClipToEnd, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { animalById, animalConfig, buildAnimalRounds, starsFor } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#FF8A5B";

export default function AnimalSounds({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => animalConfig(age), [age]);
  const { t, lang, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildAnimalRounds(cfg, Math.random, asked),
    keysOf: (r) => r.answer,
    savedState,
    api,
    starsFor,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const answer = animalById(round.answer);

  const playPrompt = useCallback(async () => {
    // The real sound first, then the voice says it and asks.
    if (answer.clip) await playClipToEnd(answer.clip);
    await speakParts(t.animalPrompt(answer, cfg.nameHint));
  }, [answer, cfg.nameHint, t]);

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
      timers.afterSpeech(speakParts(t.animalCorrect(a)), () => {
        setPicked(null);
        next();
      }, 2200);
    } else {
      setPicked({ id, ok: false });
      addMistake();
      api.incorrect({ animal: id, expected: round.answer });
      void speakParts(t.animalWrong(a));
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const { ref: gridRef, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 300 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-44 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 sm:gap-4 short:flex-col">
          <SpeakerButton onClick={() => void playPrompt()} accent={ACCENT} label={ui.listen} />
          <div className="rounded-3xl bg-white px-5 py-2 text-center text-xl font-extrabold text-slate-700 shadow-md sm:px-6 sm:py-3 sm:text-3xl short:text-lg">
            “{lang === "en" ? answer.en.sound : answer.sound}”
          </div>
        </div>
      </div>
      <div ref={gridRef} className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
        {round.options.map((id) => {
          const a = animalById(id);
          const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
          return (
            <button
              key={`${index}-${id}`}
              type="button"
              onClick={() => choose(id)}
              aria-label={lang === "en" ? a.en.name : a.name}
              style={{ width: size, height: size }}
              className={`kid-btn relative flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
              } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
            >
              <span className="leading-none" style={{ fontSize: size * 0.6 }}>
                <Icon3D e={a.emoji} />
              </span>
              {mode === "bi" && <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-2 text-sm font-extrabold whitespace-nowrap text-slate-600 sm:text-base">{a.en.name}</span>}
            </button>
          );
        })}
        </div>
      </div>
    </div>
  );
}
