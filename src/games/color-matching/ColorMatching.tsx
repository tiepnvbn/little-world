"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Draggable } from "@/components/kids-ui/Draggable";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { buildColorRounds, colorKey, colorById, colorConfig, colorStars } from "./logic";
import { OBJECTS } from "./data";
import { Cute, ObjectArt } from "./ObjectArt";

const ACCENT = "#4D8DF7";

function Balloon({ hex }: { hex: string }) {
  return (
    <svg viewBox="0 0 100 130" className="h-full w-full" aria-hidden>
      <path d="M50 96 q-4 14 2 30" stroke="#94a3b8" strokeWidth="2.5" fill="none" />
      <ellipse cx="50" cy="50" rx="38" ry="46" fill={hex} />
      <path d="M44 94 h12 l-6 8 z" fill={hex} />
      <ellipse cx="36" cy="32" rx="8" ry="13" fill="#fff" opacity="0.45" />
      <Cute x={50} y={52} k={0.9} />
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
  const { t, lang, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildColorRounds(cfg, Math.random, asked),
    keysOf: colorKey,
    savedState,
    api,
    starsFor: colorStars,
  });
  const [result, setResult] = useState<{ basket: string; ok: boolean } | null>(null);
  const color = colorById(round.color);
  // Rounds saved before objects had ids only carry the name.
  const objectId = round.object ? (round.object.id ?? OBJECTS.find((o) => o.name === round.object?.name)?.id) : undefined;
  const art = objectId ? <ObjectArt id={objectId} hex={color.hex} /> : <Balloon hex={color.hex} />;

  // Look names up by id: rounds saved before English names existed carry only the Vietnamese name.
  const object = objectId ? (OBJECTS.find((o) => o.id === objectId) ?? null) : null;
  const colorLabel = lang === "en" ? color.en : color.name;

  const prompt = useCallback(() => {
    const o = objectId ? (OBJECTS.find((x) => x.id === objectId) ?? null) : null;
    void speakParts(t.colorPrompt(colorById(round.color), o));
  }, [round.color, objectId, t]);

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
      timers.afterSpeech(speakParts(t.colorCorrect(color)), () => {
        setResult(null);
        next();
      }, 1800);
    } else {
      setResult({ basket, ok: false });
      addMistake();
      api.incorrect({ color: basket, expected: round.color });
      void speakParts(t.colorWrong(colorById(basket)));
      timers.schedule(() => setResult((r) => (r?.ok ? r : null)), 700);
    }
  };

  const solved = result?.ok;

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-4 sm:gap-3 sm:px-4 sm:pb-6 short:pb-2">
      <RoundDots total={total} done={index} accent={ACCENT} />
      <div className="flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center gap-4 sm:gap-6">
        <SpeakerButton onClick={prompt} accent={ACCENT} label={ui.listen} />
        {!solved && (
          <Draggable
            key={index}
            label={object ? (lang === "en" ? object.en : object.name) : ui.balloon(colorLabel)}
            onDrop={drop}
            onTap={() => {
              playSfx("pop");
              prompt();
            }}
            className="grid size-[min(26dvh,40vw,15rem)] place-items-center rounded-full"
          >
            {art}
          </Draggable>
        )}
        {solved && <div className="size-[min(26dvh,40vw,15rem)]" />}
      </div>
      <p className="text-center text-base font-bold text-slate-500 sm:text-lg short:hidden">{ui.colorHint}</p>
      <div className="flex w-full max-w-5xl shrink-0 flex-wrap items-end justify-center gap-x-3 gap-y-5 pt-6 sm:gap-x-6">
        {round.baskets.map((id) => {
          const c = colorById(id);
          const r = result?.basket === id ? result : null;
          return (
            <button
              type="button"
              key={`${index}-${id}`}
              data-drop={id}
              aria-label={ui.basket(lang === "en" ? c.en : c.name)}
              onClick={() => drop(id)}
              className={`kid-btn relative aspect-[6/5] w-[min(20dvh,29vw,11rem)] ${
                !reducedMotion && r && !r.ok ? "animate-wiggle" : ""
              } ${!reducedMotion && r?.ok ? "animate-bounce-in" : ""}`}
            >
              <Basket hex={c.hex} glow={!!r?.ok} />
              {mode === "bi" && <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-2 text-sm font-extrabold whitespace-nowrap text-slate-600 sm:text-base">{c.en}</span>}
              {r?.ok && <span className="absolute -top-8 left-1/2 h-3/4 w-3/4 -translate-x-1/2">{art}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
