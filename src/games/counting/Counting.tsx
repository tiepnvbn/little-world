"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { metPictures } from "@/games/shared/metPictures";
import { COUNT_ITEMS, NUMBER_WORDS, NUMBER_WORDS_EN, buildCountRounds, countKeys, countConfig, countIndices, countStars } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#F2B705";

function Dots({ n }: { n: number }) {
  return (
    <span className="flex max-w-[5.5rem] flex-wrap justify-center gap-1" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-3 w-3 rounded-full bg-amber-500" />
      ))}
    </span>
  );
}

export default function Counting({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => countConfig(age), [age]);
  const { t, lang, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildCountRounds(cfg, Math.random, countIndices(metPictures()), asked),
    keysOf: countKeys,
    savedState,
    api,
    starsFor: countStars,
  });
  const item = COUNT_ITEMS[round.item] ?? COUNT_ITEMS[0];
  const [tapped, setTapped] = useState<number[]>([]);
  const [picked, setPicked] = useState<{ n: number; ok: boolean } | null>(null);
  const isAdd = round.groups.length > 1;

  const prompt = useCallback(() => {
    if (isAdd) {
      const [a, b] = round.groups;
      void speakParts(t.addPrompt(item, a, b));
    } else {
      void speakParts(t.countPrompt(item));
    }
  }, [isAdd, round, item, t]);

  useEffect(() => {
    if (paused || done) return;
    const t = setTimeout(prompt, 350);
    return () => clearTimeout(t);
  }, [index, paused, done, prompt]);

  const tapItem = (k: number) => {
    if (paused || tapped.includes(k)) return;
    const count = tapped.length + 1;
    setTapped((t) => [...t, k]);
    playSfx("pop");
    void speakParts(t.number(count));
  };

  const choose = (n: number) => {
    if (paused || picked?.ok) return;
    if (n === round.answer) {
      setPicked({ n, ok: true });
      api.correct(item.word ? { answer: n, word: item.word } : { answer: n });
      timers.afterSpeech(speakParts(t.countCorrect(item, n)), () => {
        setPicked(null);
        setTapped([]);
        next();
      }, 2200);
    } else {
      setPicked({ n, ok: false });
      addMistake();
      api.incorrect({ answer: n, expected: round.answer });
      void speakParts(t.countWrong);
      timers.schedule(() => {
        setTapped([]);
        setPicked((p) => (p?.ok ? p : null));
      }, 900);
    }
  };

  let k = 0;
  // Size the items from the space they actually get (phone, tablet or desktop).
  const tiles = round.groups.reduce((a, b) => a + b, 0) + (isAdd ? 1 : 0);
  const { ref: fitRef, size: tileSize } = useFitGrid<HTMLDivElement>(tiles, { gap: 24, max: 150 });
  const emojiPx = Math.max(32, Math.round(tileSize * 0.78));

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:px-4 sm:pb-6 short:pb-3">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 short:flex-row short:gap-4">
      <div className="flex min-h-0 w-full flex-1 items-center gap-3 sm:gap-4">
        <SpeakerButton onClick={prompt} accent={ACCENT} label={ui.listen} />
        <div
          ref={fitRef}
          className="flex h-full max-h-[34rem] min-w-0 flex-1 flex-wrap content-center items-center justify-center gap-4 rounded-[2rem] bg-white/70 p-4 shadow-inner"
        >
          {round.groups.map((g, gi) => (
            <div key={gi} className="flex items-center gap-4">
              {gi > 0 && (
                <span className="font-extrabold text-amber-500" style={{ fontSize: Math.min(64, emojiPx * 0.8) }}>
                  +
                </span>
              )}
              <div className="flex max-w-[34rem] flex-wrap justify-center gap-2">
                {Array.from({ length: g }, () => {
                  const id = k++;
                  const order = tapped.indexOf(id);
                  return (
                    <button
                      key={`${index}-${id}`}
                      type="button"
                      aria-label={lang === "en" ? item.en : item.name}
                      onClick={() => tapItem(id)}
                      style={{ fontSize: emojiPx }}
                      className={`kid-btn relative leading-none ${order >= 0 ? "opacity-60" : ""} ${
                        order >= 0 && !reducedMotion ? "animate-bounce-in" : ""
                      }`}
                    >
                      <Icon3D e={item.emoji} />
                      {order >= 0 && (
                        <span className="absolute -top-2 -right-2 grid h-10 w-10 place-items-center rounded-full bg-amber-500 text-xl font-extrabold text-white">
                          {order + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        className="flex shrink-0 justify-center gap-3 sm:gap-4 short:grid short:grid-cols-2 short:content-center"
        style={{ "--n": round.options.length } as React.CSSProperties}
      >
        {round.options.map((n) => {
          const p = picked?.n === n ? picked : null;
          return (
            <button
              key={`${index}-${n}`}
              type="button"
              onClick={() => choose(n)}
              aria-label={ui.number(lang === "en" ? NUMBER_WORDS_EN[n] : NUMBER_WORDS[n])}
              className={`kid-btn flex size-[min(8rem,calc((100vw_-_2rem)/var(--n)_-_1rem),20dvh)] flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white shadow-lg short:size-[min(7.5rem,calc((100dvh_-_8.5rem)/2))] ${
                p?.ok ? "border-green-400" : p ? "border-rose-300" : "border-white"
              } ${!reducedMotion && p && !p.ok ? "animate-wiggle" : ""}`}
            >
              <span className="text-4xl font-extrabold text-slate-700 sm:text-6xl short:text-4xl">{n}</span>
              {n <= 5 && <Dots n={n} />}
              {mode === "bi" && <span className="text-sm font-extrabold text-slate-500">{NUMBER_WORDS_EN[n]}</span>}
            </button>
          );
        })}
      </div>
      </div>
    </div>
  );
}
