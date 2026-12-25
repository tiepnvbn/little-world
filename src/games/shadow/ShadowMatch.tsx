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
import { animalById, starsFor } from "@/games/animal-sounds/logic";
import { buildShadowRounds, shadowConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#475569";

/** Whose shadow is this? A dark silhouette on top, the animals below. */
export default function ShadowMatch({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => shadowConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildShadowRounds(cfg, Math.random, asked),
    keysOf: (r) => r.answer,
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
  const answer = animalById(round.answer);

  const prompt = useCallback(() => speakParts(t.shadowIntro), [t]);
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
      api.correct({ animal: id });
      timers.afterSpeech(speakParts(t.shadowRight(answer)), next, 2200);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ animal: id, expected: round.answer });
      void speakParts(t.shadowWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const solved = picked?.ok === true;
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 200 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          <div
            className="flex aspect-square w-[clamp(120px,32vw,220px)] items-center justify-center rounded-[2rem] bg-amber-50 shadow-inner short:w-40"
            role="img"
            aria-label={solved ? (lang === "en" ? answer.en.name : answer.name) : ui.shadow}
          >
            <span
              className={`text-[clamp(84px,22vw,160px)] leading-none transition-[filter] duration-700 short:text-[110px] ${
                solved && !reducedMotion ? "animate-bounce-in" : ""
              }`}
              style={{ filter: solved ? "none" : "brightness(0) opacity(0.78)" }}
              aria-hidden
            >
              <Icon3D e={answer.emoji} />
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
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
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: size * 0.6 }}>
                  <Icon3D e={a.emoji} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
