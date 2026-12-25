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
import { findItem } from "@/games/sorting/logic";
import { buildOddRounds, oddKeys, oddConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#E4572E";

/** Which one doesn't belong? All pictures but one share a group. */
export default function OddOneOut({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => oddConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildOddRounds(cfg, Math.random, asked),
    keysOf: oddKeys,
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

  const prompt = useCallback(() => speakParts(t.oddIntro), [t]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.odd) {
      const { item, group } = findItem(id);
      setPicked({ id, ok: true });
      playSfx("correct");
      api.correct({ item: id, word: item.en });
      timers.afterSpeech(speakParts(t.sortRight(item, group)), next, 2600);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ item: id, expected: round.odd });
      void speakParts(t.oddWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const solved = picked?.ok === true;
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.items.length, { gap: 16, max: 210 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="flex flex-wrap justify-center gap-4" style={{ width: cols * size + (cols - 1) * 16, visibility: size ? "visible" : "hidden" }}>
          {round.items.map((id) => {
            const { item, group } = findItem(id);
            const isOdd = id === round.odd;
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lang === "en" ? item.en : item.vi}
                style={{ width: size, height: size }}
                className={`kid-btn relative flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg transition-opacity duration-500 ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${solved && !isOdd ? "opacity-60" : ""} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""} ${
                  !reducedMotion && state === "ok" ? "animate-bounce-in" : ""
                }`}
              >
                <span className="leading-none" style={{ fontSize: size * 0.55 }} aria-hidden>
                  <Icon3D e={item.emoji} />
                </span>
                {solved && (
                  <span
                    className="absolute -right-2 -top-2 flex items-center justify-center rounded-full bg-white shadow"
                    style={{ width: size * 0.32, height: size * 0.32, fontSize: size * 0.2 }}
                    aria-hidden
                  >
                    <Icon3D e={group.emoji} />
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
