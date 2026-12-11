"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speak } from "@/game-engine/audio";
import { Draggable } from "@/components/kids-ui/Draggable";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { buildColorRounds, colorById, colorConfig, colorStars } from "./logic";

const ACCENT = "#4D8DF7";

function Balloon({ hex }: { hex: string }) {
  return (
    <svg viewBox="0 0 100 130" className="h-full w-full" aria-hidden>
      <path d="M50 96 q-4 14 2 30" stroke="#94a3b8" strokeWidth="2.5" fill="none" />
      <ellipse cx="50" cy="50" rx="38" ry="46" fill={hex} />
      <path d="M44 94 h12 l-6 8 z" fill={hex} />
      <ellipse cx="36" cy="32" rx="8" ry="13" fill="#fff" opacity="0.45" />
    </svg>
  );
}

function Basket({ hex, glow }: { hex: string; glow: boolean }) {
  return (
    <svg viewBox="0 0 120 100" className="h-full w-full drop-shadow-md" aria-hidden>
      <path d="M22 34 q38 -40 76 0" stroke={hex} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M8 36 h104 l-12 58 h-80 z" fill={hex} stroke={glow ? "#22c55e" : "#fff"} strokeWidth="5" strokeLinejoin="round" />
      <path d="M20 52 h80 M24 70 h72" stroke="#fff" strokeWidth="3" opacity="0.5" />
    </svg>
  );
}

export default function ColorMatching({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => colorConfig(age), [age]);
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: () => buildColorRounds(cfg),
    savedState,
    api,
    starsFor: colorStars,
  });
  const [result, setResult] = useState<{ basket: string; ok: boolean } | null>(null);
  const color = colorById(round.color);

  const prompt = useCallback(() => {
    const what = round.object ? `${round.object.name} màu ${color.name}` : `Quả bóng màu ${color.name}`;
    void speak(`${what}. Bỏ vào giỏ màu ${color.name} nhé!`);
  }, [round, color]);

  useEffect(() => {
    if (paused || done) return;
    const t = setTimeout(prompt, 350);
    return () => clearTimeout(t);
  }, [index, paused, done, prompt]);

  const drop = (basket: string | null) => {
    if (paused || result?.ok || !basket) return;
    if (basket === round.color) {
      setResult({ basket, ok: true });
      api.correct({ color: basket });
      void speak(`Đúng rồi! Màu ${color.name}!`);
      timers.schedule(() => {
        setResult(null);
        next();
      }, 1800);
    } else {
      setResult({ basket, ok: false });
      addMistake();
      api.incorrect({ color: basket, expected: round.color });
      void speak(`Đây là màu ${colorById(basket).name}. Thử lại nhé!`);
      timers.schedule(() => setResult((r) => (r?.ok ? r : null)), 700);
    }
  };

  const solved = result?.ok;

  return (
    <div className="flex h-full flex-col items-center gap-3 px-4 pb-6">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex w-full max-w-4xl flex-1 items-center justify-center gap-6">
        <SpeakerButton onClick={prompt} accent={ACCENT} />
        {!solved && (
          <Draggable
            key={index}
            label={round.object ? round.object.name : `Quả bóng màu ${color.name}`}
            onDrop={drop}
            onTap={() => {
              playSfx("pop");
              prompt();
            }}
            className="grid h-[28dvh] w-[28dvh] place-items-center rounded-full"
          >
            {round.object ? (
              <span className="text-[min(22dvh,9rem)] leading-none drop-shadow-lg">{round.object.emoji}</span>
            ) : (
              <Balloon hex={color.hex} />
            )}
          </Draggable>
        )}
        {solved && <div className="h-[28dvh] w-[28dvh]" />}
      </div>
      <p className="text-center text-lg font-bold text-slate-500">Kéo vào giỏ hoặc chạm vào giỏ cùng màu</p>
      <div className="flex w-full max-w-5xl flex-wrap items-end justify-center gap-3 sm:gap-6">
        {round.baskets.map((id) => {
          const c = colorById(id);
          const r = result?.basket === id ? result : null;
          return (
            <button
              type="button"
              key={`${index}-${id}`}
              data-drop={id}
              aria-label={`Giỏ màu ${c.name}`}
              onClick={() => drop(id)}
              className={`kid-btn relative h-[20dvh] max-h-40 w-[22dvh] max-w-48 ${
                !reducedMotion && r && !r.ok ? "animate-wiggle" : ""
              } ${!reducedMotion && r?.ok ? "animate-bounce-in" : ""}`}
            >
              <Basket hex={c.hex} glow={!!r?.ok} />
              {r?.ok &&
                (round.object ? (
                  <span className="absolute inset-x-0 -top-6 text-center text-6xl">{round.object.emoji}</span>
                ) : (
                  <span className="absolute -top-10 left-1/2 h-20 w-16 -translate-x-1/2">
                    <Balloon hex={color.hex} />
                  </span>
                ))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
