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
import { TILE_COLORS } from "@/games/alphabet/letters";
import { blendByWord } from "./blend";
import { blendConfig, buildBlendRounds, lessonStars } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#2E9E57";

/** Sound out a three-letter word (c-a-t), then tap its picture. */
export default function Blending({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => blendConfig(age), [age]);
  const { t, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildBlendRounds(cfg, Math.random, asked),
    keysOf: (r) => r.answer,
    savedState,
    api,
    starsFor: lessonStars,
  });
  const [picked, setPicked] = useState<{ word: string; ok: boolean } | null>(null);
  const answer = blendByWord(round.answer);

  const prompt = useCallback(
    (intro = false) => void speakParts([...(intro ? t.blendIntro : []), ...t.blend(answer)]),
    [answer, t],
  );

  useEffect(() => {
    if (paused || done) return;
    const timer = setTimeout(() => prompt(index === 0), 350);
    return () => clearTimeout(timer);
  }, [index, paused, done, prompt]);

  const choose = (word: string) => {
    if (paused || picked?.ok) return;
    if (word === round.answer) {
      setPicked({ word, ok: true });
      api.correct({ word });
      timers.afterSpeech(speakParts(t.blendCorrect(answer)), () => {
        setPicked(null);
        next();
      }, 2600);
    } else {
      setPicked({ word, ok: false });
      addMistake();
      api.incorrect({ word, expected: round.answer });
      void speakParts(t.blendWrong(blendByWord(word)));
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 800);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 220 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-52 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 sm:gap-4 short:flex-col short:gap-2">
          <SpeakerButton onClick={() => prompt()} accent={ACCENT} label={ui.listen} />
          <div className="flex gap-2">
            {[...answer.word].map((c, i) => (
              <button
                key={`${index}-${i}`}
                type="button"
                aria-label={c}
                onClick={() => {
                  if (paused) return;
                  playSfx("tap");
                  void speakParts(t.letterSound(c.toUpperCase()));
                }}
                className="kid-btn grid size-16 place-items-center rounded-2xl border-4 border-white text-4xl font-extrabold text-white shadow-md sm:size-20 sm:text-5xl short:size-14 short:text-3xl"
                style={{ background: TILE_COLORS[(c.charCodeAt(0) - 97) % TILE_COLORS.length] }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {picked?.ok && mode !== "en" && <p className="text-lg font-bold text-slate-500">{answer.vi}</p>}
      </div>
      <div ref={ref} className="grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {round.options.map((word) => {
            const b = blendByWord(word);
            const state = picked?.word === word ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${word}`}
                type="button"
                onClick={() => choose(word)}
                aria-label={word}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "ok" ? "animate-bounce-in" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span aria-hidden className="leading-none" style={{ fontSize: size * 0.55 }}>
                  <Icon3D e={b.emoji} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
