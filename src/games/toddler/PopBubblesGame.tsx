"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { bubbleById, POP_TEXT, popRounds, type PopRound } from "./data";
import { Shell } from "./Shell";

const ACCENT = "#0EA5E9";

/** Chạm vỡ bong bóng: every touch pops one and counts it; older children pop one colour. */
export default function PopBubblesGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => popRounds(age, Math.random, asked), keysOf: (r) => r.color ?? [], savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={round.color ? bubbleById(round.color).ask : POP_TEXT.all} quiet={paused || done}>
      <Bubbles key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Bubbles({ round, paused, still, api, onMiss, onDone }: { round: PopRound; paused: boolean; still: boolean; api: GameProps["api"]; onMiss: () => void; onDone: () => void }) {
  const { t } = useI18n();
  const timers = usePausableTimers(paused);
  const [popped, setPopped] = useState<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.bubbles.length, { gap: 14, max: 190 });
  const wanted = round.bubbles.filter((c) => !round.color || c === round.color).length;

  const touch = (i: number) => {
    if (paused || popped.includes(i) || popped.length === wanted) return;
    const color = round.bubbles[i];
    if (round.color && color !== round.color) {
      setWobble(i);
      playSfx("tap");
      onMiss();
      api.incorrect({ color, expected: round.color });
      void speakParts(t.line(bubbleById(color).name));
      timers.schedule(() => setWobble(null), 700);
      return;
    }
    const now = [...popped, i];
    setPopped(now);
    playSfx("pop");
    const count = speakParts(t.number(now.length));
    if (now.length < wanted) return;
    timers.afterSpeech(count, () => {
      api.correct({ color: round.color ?? null, count: wanted });
      timers.afterSpeech(speakParts(t.line(POP_TEXT.done)), onDone, 1400);
    });
  };

  return (
    <div ref={ref} className="grid h-full w-full place-items-center">
      <div className="grid gap-3.5" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
        {round.bubbles.map((id, i) => {
          const at = popped.indexOf(i);
          const { hex, name } = bubbleById(id);
          return (
            <button
              key={i}
              type="button"
              disabled={at >= 0}
              // On touch, not on release: small fingers rest and slide.
              onPointerDown={() => touch(i)}
              onClick={(e) => e.detail === 0 && touch(i)}
              aria-label={name.vi}
              className="relative touch-none"
              style={{ width: size, height: size }}
            >
              {at < 0 ? (
                <span className={`block h-full w-full ${still ? "" : wobble === i ? "animate-wiggle" : "td-float"}`} style={{ animationDelay: `${-(i * 0.7)}s` }}>
                  <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
                    <circle cx="50" cy="50" r="44" fill={hex} opacity="0.55" />
                    <circle cx="50" cy="50" r="44" fill="none" stroke={hex} strokeWidth="5" />
                    <path d="M20 44 A32 32 0 0 1 44 19" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.9" />
                    <circle cx="72" cy="72" r="5" fill="#fff" opacity="0.7" />
                  </svg>
                </span>
              ) : (
                <span className={`flex h-full w-full items-center justify-center font-extrabold ${still ? "" : "animate-bounce-in"}`} style={{ color: hex, fontSize: size * 0.5, WebkitTextStroke: "2px #fff", paintOrder: "stroke" }}>
                  {at + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
