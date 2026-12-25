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
import { toolById } from "./data";
import { buildRiddleRounds, riddleConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#7C3AED";

/** "What do we use to cut paper?": the bear asks, the child picks the thing. */
export default function RiddleGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => riddleConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildRiddleRounds(cfg, Math.random, asked),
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
  const tool = toolById(round.answer);

  const prompt = useCallback(() => speakParts(t.riddleAsk(tool)), [t, tool]);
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
      api.correct({ tool: id });
      timers.afterSpeech(speakParts(t.riddleRight(tool)), next, 2600);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ tool: id, expected: round.answer });
      void speakParts(t.riddleWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const solved = picked?.ok === true;
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 260 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          <div
            className="flex h-[clamp(110px,28vw,200px)] items-center justify-center gap-2 rounded-[2rem] bg-white px-4 shadow-inner short:h-32"
            role="img"
            aria-label={lang === "en" ? `What do we use to ${tool.useEn}?` : `Cái gì dùng để ${tool.useVi}?`}
          >
            {/* The job to do (paper to cut, rain to keep off), then the thing that does it. */}
            <span className="text-[clamp(64px,16vw,120px)] leading-none short:text-[76px]" aria-hidden>
              <Icon3D e={tool.cue} />
            </span>
            <span className="text-[clamp(28px,7vw,52px)] leading-none font-black text-violet-300" aria-hidden>
              +
            </span>
            <span
              key={`${index}-${solved}`}
              className={`flex h-[clamp(70px,18vw,130px)] w-[clamp(70px,18vw,130px)] items-center justify-center rounded-3xl leading-none short:h-[84px] short:w-[84px] ${
                solved ? "" : "border-4 border-dashed border-violet-300 text-5xl font-black text-violet-400"
              } ${!reducedMotion ? "animate-bounce-in" : ""}`}
              style={solved ? { fontSize: "clamp(64px,16vw,120px)" } : undefined}
              aria-hidden
            >
              <Icon3D e={(solved ? tool.emoji : "?") ?? ""} />
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const x = toolById(id);
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lang === "en" ? x.en : x.vi}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: size * 0.6 }}>
                  <Icon3D e={x.emoji} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
