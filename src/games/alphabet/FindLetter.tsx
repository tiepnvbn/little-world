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
import { letterById, LETTERS, TILE_COLORS } from "./letters";
import { buildFindRounds, findConfig, findStars } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#14A08E";

/** Listen to a letter name and tap the right letter. */
export default function FindLetter({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => findConfig(age), [age]);
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildFindRounds(cfg, Math.random, asked),
    keysOf: (r) => r.answer,
    savedState,
    api,
    starsFor: findStars,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const answer = letterById(round.answer);

  const lower = !!round.lower;
  const prompt = useCallback(() => void speakParts(lower ? t.findLowerPrompt(answer) : t.findPrompt(answer)), [answer, lower, t]);

  useEffect(() => {
    if (paused || done) return;
    const timer = setTimeout(prompt, 350);
    return () => clearTimeout(timer);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.answer) {
      setPicked({ id, ok: true });
      api.correct({ letter: id });
      timers.afterSpeech(speakParts(t.findCorrect(answer)), () => {
        setPicked(null);
        next();
      }, 2600);
    } else {
      setPicked({ id, ok: false });
      addMistake();
      api.incorrect({ letter: id, expected: round.answer });
      void speakParts(t.findWrong(letterById(id)));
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
            {picked?.ok ? `${answer.emoji} ${answer.word}` : "❓"}
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {round.options.map((id) => {
            const l = letterById(id);
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            const color = TILE_COLORS[LETTERS.indexOf(l) % TILE_COLORS.length];
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lower ? id.toLowerCase() : id}
                style={{ width: size, height: size }}
                className={`kid-btn flex flex-col items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none font-extrabold" style={{ fontSize: size * 0.5, color }}>
                  {lower ? (
                    id.toLowerCase()
                  ) : (
                    <>
                      {id}
                      <span style={{ fontSize: size * 0.3 }}>{id.toLowerCase()}</span>
                    </>
                  )}
                </span>
                {cfg.pictures && (
                  <span className="leading-none" style={{ fontSize: size * 0.2 }} aria-hidden>
                    <Icon3D e={l.emoji} />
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
