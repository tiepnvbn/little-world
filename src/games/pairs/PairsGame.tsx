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
import { pairById } from "./data";
import { buildPairsRounds, pairsConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#D97706";

/** What goes with this? One thing on top, its partner among the choices below. */
export default function PairsGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => pairsConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildPairsRounds(cfg, Math.random, asked),
    keysOf: (r) => r.pair,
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
  const pair = pairById(round.pair);

  const prompt = useCallback(() => speakParts(t.pairsAsk(pair)), [t, pair]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || picked?.ok) return;
    if (id === round.pair) {
      setPicked({ id, ok: true });
      playSfx("correct");
      api.correct({ pair: id });
      timers.afterSpeech(speakParts(t.pairsRight(pair)), next, 2200);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ pair: id, expected: round.pair });
      void speakParts(t.oddWrong);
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
            className="flex h-[clamp(110px,28vw,200px)] items-center justify-center gap-2 rounded-[2rem] bg-white px-4 shadow-inner short:h-32"
            role="img"
            aria-label={lang === "en" ? pair.a.en : pair.a.vi}
          >
            <span className="text-[clamp(70px,18vw,130px)] leading-none short:text-[84px]" aria-hidden>
              <Icon3D e={pair.a.emoji} />
            </span>
            <span className="text-4xl font-black text-amber-500" aria-hidden>
              +
            </span>
            <span
              className={`flex h-[clamp(70px,18vw,130px)] w-[clamp(70px,18vw,130px)] items-center justify-center rounded-3xl leading-none short:h-[84px] short:w-[84px] ${
                solved ? "" : "border-4 border-dashed border-amber-300 text-5xl font-black text-amber-400"
              } ${solved && !reducedMotion ? "animate-bounce-in" : ""}`}
              style={solved ? { fontSize: "clamp(70px,18vw,130px)" } : undefined}
              aria-hidden
            >
              <Icon3D e={(solved ? pair.b.emoji : "?") ?? ""} />
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const b = pairById(id).b;
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lang === "en" ? b.en : b.vi}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: size * 0.6 }}>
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
