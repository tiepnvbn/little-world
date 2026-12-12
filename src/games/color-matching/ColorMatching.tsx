"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speak } from "@/game-engine/audio";
import { P } from "@/voice/phrases";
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
    void speak(P.colorPrompt(color.name, round.object?.name ?? null));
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
      void speak(P.colorCorrect(color.name));
      timers.schedule(() => {
        setResult(null);
        next();
      }, 1800);
    } else {
      setResult({ basket, ok: false });
      addMistake();
      api.incorrect({ color: basket, expected: round.color });
      void speak(P.colorWrong(colorById(basket).name));
      timers.schedule(() => setResult((r) => (r?.ok ? r : null)), 700);
    }
  };

  const solved = result?.ok;

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-4 sm:gap-3 sm:px-4 sm:pb-6 short:pb-2">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center gap-4 sm:gap-6">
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
            className="grid size-[min(28dvh,45vw,18rem)] place-items-center rounded-full"
          >
            {round.object ? (
              <span className="text-[min(22dvh,36vw,9rem)] leading-none drop-shadow-lg">{round.object.emoji}</span>
            ) : (
              <Balloon hex={color.hex} />
            )}
          </Draggable>
        )}
        {solved && <div className="size-[min(28dvh,45vw,18rem)]" />}
      </div>
      <p className="text-center text-base font-bold text-slate-500 sm:text-lg short:hidden">Kéo vào giỏ hoặc chạm vào giỏ cùng màu</p>
      <div className="flex w-full max-w-5xl shrink-0 items-end justify-center gap-2 sm:gap-6">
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
              style={{ "--n": round.baskets.length } as React.CSSProperties}
              className={`kid-btn relative aspect-[6/5] w-[min(22dvh,calc((100vw_-_1.5rem)/var(--n)_-_0.5rem),12rem)] ${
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
