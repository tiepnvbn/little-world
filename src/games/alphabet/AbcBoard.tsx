"use client";

import { useEffect, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { LETTERS, TILE_COLORS, type Letter } from "./letters";
import { heardFrom } from "./logic";

/**
 * ABC board: tap a letter to hear its name and a picture word ("A. apple!").
 * The "Sound" button beside it plays the phonics sound ("a, a, apple!").
 * Finishes once every letter has been heard.
 */
export default function AbcBoard({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const [heard, setHeard] = useState<string[]>(() => heardFrom(savedState));
  const [current, setCurrent] = useState<Letter | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => void speakParts(t.abcIntro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const tap = (l: Letter) => {
    if (paused || finished) return;
    playSfx("pop");
    setCurrent(l);
    const next = heard.includes(l.id) ? heard : [...heard, l.id];
    setHeard(next);
    api.correct({ letter: l.id });
    if (next.length === LETTERS.length) {
      setFinished(true);
      api.clearState();
      void speakParts(t.letterTap(l)).then(() => {
        timers.schedule(() => {
          void speakParts(t.abcDone).then(() => api.complete({ stars: 3 }));
        }, 300);
      });
    } else {
      api.saveState({ heard: next });
      void speakParts(t.letterTap(l));
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(LETTERS.length, { gap: 10, max: 150 });

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-4">
      <div className="flex shrink-0 items-center gap-3 rounded-3xl bg-white px-4 py-2 shadow-md short:w-44 short:flex-col short:py-4">
        {current ? (
          <>
            <span className="text-5xl leading-none short:text-6xl" aria-hidden>
              {current.emoji}
            </span>
            <span className="text-center">
              <span className="block text-2xl font-extrabold text-slate-700 sm:text-3xl">
                {current.id}
                {current.id.toLowerCase()} · {current.word}
              </span>
              <span className="block text-base font-bold text-slate-500">
                {current.ipa}
                {mode !== "en" && ` · ${current.vi}`}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (paused) return;
                playSfx("tap");
                void speakParts(t.letterSound(current));
              }}
              className="kid-btn flex min-h-12 items-center gap-1 rounded-full bg-sky-500 px-4 text-lg font-extrabold text-white shadow"
            >
              <span aria-hidden>🔊</span> {ui.abcSound}
            </button>
          </>
        ) : (
          <span className="text-lg font-bold text-slate-500 sm:text-xl">{ui.abcHint}</span>
        )}
        <span className="text-sm font-bold text-slate-400 short:mt-auto">
          {heard.length}/{LETTERS.length}
        </span>
      </div>
      <div ref={ref} className="grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-[10px]"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {LETTERS.map((l, i) => {
            const done = heard.includes(l.id);
            const active = current?.id === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => tap(l)}
                aria-label={`${l.id}, ${l.word}`}
                style={{ width: size, height: size, background: TILE_COLORS[i % TILE_COLORS.length] }}
                className={`kid-btn relative flex flex-col items-center justify-center rounded-2xl border-4 text-white shadow-md ${
                  active ? "border-amber-300" : "border-white"
                } ${active && !reducedMotion ? "animate-bounce-in" : ""}`}
              >
                <span className="leading-none font-extrabold" style={{ fontSize: size * 0.5 }}>
                  {l.id}
                  <span style={{ fontSize: size * 0.32 }}>{l.id.toLowerCase()}</span>
                </span>
                {done && (
                  <span className="absolute top-0.5 right-1 leading-none" style={{ fontSize: Math.max(12, size * 0.16) }} aria-hidden>
                    ⭐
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
