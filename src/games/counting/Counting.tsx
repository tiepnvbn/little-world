"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speak } from "@/game-engine/audio";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { ITEMS, NUMBER_WORDS, buildCountRounds, countConfig, countStars } from "./logic";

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
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: () => buildCountRounds(cfg),
    savedState,
    api,
    starsFor: countStars,
  });
  const item = ITEMS[round.item];
  const [tapped, setTapped] = useState<number[]>([]);
  const [picked, setPicked] = useState<{ n: number; ok: boolean } | null>(null);
  const isAdd = round.groups.length > 1;

  const prompt = useCallback(() => {
    if (isAdd) {
      const [a, b] = round.groups;
      void speak(
        `Có ${NUMBER_WORDS[a]} ${item.name}, thêm ${NUMBER_WORDS[b]} ${item.name}. Có tất cả bao nhiêu ${item.name}?`,
      );
    } else {
      void speak(`Có bao nhiêu ${item.name}? Chạm vào từng ${item.name} để đếm nhé!`);
    }
  }, [isAdd, round, item]);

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
    void speak(NUMBER_WORDS[count] ?? String(count));
  };

  const choose = (n: number) => {
    if (paused || picked?.ok) return;
    if (n === round.answer) {
      setPicked({ n, ok: true });
      api.correct({ answer: n });
      void speak(`Đúng rồi! Có ${NUMBER_WORDS[n]} ${item.name}!`);
      timers.schedule(() => {
        setPicked(null);
        setTapped([]);
        next();
      }, 2200);
    } else {
      setPicked({ n, ok: false });
      addMistake();
      api.incorrect({ answer: n, expected: round.answer });
      void speak(`Chưa đúng rồi. Mình cùng đếm lại nhé!`);
      timers.schedule(() => {
        setTapped([]);
        setPicked((p) => (p?.ok ? p : null));
      }, 900);
    }
  };

  let k = 0;
  const size = round.answer <= 3 ? "text-[clamp(4rem,12vw,8rem)]" : round.answer <= 6 ? "text-[clamp(3rem,9vw,6rem)]" : "text-[clamp(2.5rem,7vw,4.5rem)]";

  return (
    <div className="flex h-full flex-col items-center gap-3 px-4 pb-6">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex w-full max-w-5xl flex-1 items-center gap-4">
        <SpeakerButton onClick={prompt} accent={ACCENT} />
        <div className="flex flex-1 flex-wrap items-center justify-center gap-4 rounded-[2rem] bg-white/70 p-4 shadow-inner">
          {round.groups.map((g, gi) => (
            <div key={gi} className="flex items-center gap-4">
              {gi > 0 && <span className="text-6xl font-extrabold text-amber-500">+</span>}
              <div className="flex max-w-[34rem] flex-wrap justify-center gap-2">
                {Array.from({ length: g }, () => {
                  const id = k++;
                  const order = tapped.indexOf(id);
                  return (
                    <button
                      key={`${index}-${id}`}
                      type="button"
                      aria-label={item.name}
                      onClick={() => tapItem(id)}
                      className={`kid-btn relative leading-none ${size} ${order >= 0 ? "opacity-60" : ""} ${
                        order >= 0 && !reducedMotion ? "animate-bounce-in" : ""
                      }`}
                    >
                      {item.emoji}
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
      <div className="flex flex-wrap justify-center gap-4">
        {round.options.map((n) => {
          const p = picked?.n === n ? picked : null;
          return (
            <button
              key={`${index}-${n}`}
              type="button"
              onClick={() => choose(n)}
              aria-label={`Số ${NUMBER_WORDS[n]}`}
              className={`kid-btn flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white shadow-lg sm:h-32 sm:w-32 ${
                p?.ok ? "border-green-400" : p ? "border-rose-300" : "border-white"
              } ${!reducedMotion && p && !p.ok ? "animate-wiggle" : ""}`}
            >
              <span className="text-5xl font-extrabold text-slate-700 sm:text-6xl">{n}</span>
              {n <= 5 && <Dots n={n} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
