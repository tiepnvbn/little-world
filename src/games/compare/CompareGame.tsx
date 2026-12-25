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
import { isCount, answerOf, buildCompareRounds, compareKeys, compareConfig, orderOf, type CompareRound } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#2E86DE";

/** Big or small, more or fewer: tap the right one, or line pictures up from small to big. */
export default function CompareGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => compareConfig(age), [age]);
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame<CompareRound>({
    build: (asked) => buildCompareRounds(cfg, Math.random, asked),
    keysOf: compareKeys,
    savedState,
    api,
    starsFor,
  });
  const [picked, setPicked] = useState<{ i: number; ok: boolean } | null>(null);
  /** Order rounds: picture indexes put in the tray so far. */
  const [placed, setPlaced] = useState<number[]>([]);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
    setPlaced([]);
  }

  const promptFor = useCallback(
    (r: CompareRound) =>
      r.kind === "big" ? t.compareBig : r.kind === "small" ? t.compareSmall : r.kind === "order" ? t.compareOrder : r.kind === "more" ? t.compareMore : t.compareFewer,
    [t],
  );
  const prompt = useCallback(() => speakParts(promptFor(round)), [promptFor, round]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
    // Once per round (and again after resume).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, done]);

  const win = (extra: ReturnType<typeof t.number> = []) => {
    playSfx("correct");
    api.correct({ kind: round.kind });
    timers.afterSpeech(speakParts([...t.compareRight, ...extra]), next, 2000);
  };
  const miss = (i: number) => {
    setPicked({ i, ok: false });
    playSfx("wrong");
    addMistake();
    api.incorrect({ kind: round.kind });
    void speakParts(t.oddWrong);
    timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
  };

  const choose = (i: number) => {
    if (paused || picked?.ok) return;
    if (!isCount(round) && round.kind === "order") {
      if (placed.includes(i)) return;
      const want = orderOf(round.sizes)[placed.length];
      if (i !== want) return miss(i);
      const now = [...placed, i];
      setPlaced(now);
      if (now.length === round.sizes.length) {
        setPicked({ i, ok: true });
        win();
      } else playSfx("pop");
      return;
    }
    if (i !== answerOf(round)) return miss(i);
    setPicked({ i, ok: true });
    win(isCount(round) ? t.number(round.counts[i]) : []);
  };

  const ring = (i: number) =>
    picked?.i === i ? (picked.ok ? "border-green-400 bg-green-50" : "border-rose-300") : "border-transparent";
  const wiggle = (i: number) => (!reducedMotion && picked?.i === i && !picked.ok ? "animate-wiggle" : "");

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>

      {isCount(round) ? (
        <div key={index} className="grid min-h-0 w-full max-w-4xl flex-1 grid-cols-2 gap-3 sm:gap-6">
          {round.counts.map((n, i) => (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              aria-label={`${n}`}
              className={`kid-btn flex flex-wrap content-center items-center justify-center gap-1 rounded-[2rem] border-4 bg-white/80 p-3 shadow-lg sm:gap-3 ${ring(i)} ${wiggle(i)}`}
            >
              {Array.from({ length: n }, (_, k) => (
                <span key={k} className="text-[clamp(30px,10vmin,72px)] leading-none" aria-hidden>
                  <Icon3D e={round.emoji} />
                </span>
              ))}
            </button>
          ))}
        </div>
      ) : (
        <div key={index} className="flex min-h-0 w-full max-w-4xl flex-1 flex-col">
          <Shelf sizes={round.sizes} emoji={round.emoji} hidden={round.kind === "order" ? placed : []} onTap={choose} ring={ring} wiggle={wiggle} />
          {round.kind === "order" && (
            <div className="flex h-[clamp(70px,16vmin,130px)] shrink-0 items-end justify-center gap-2 pt-2 sm:gap-4" aria-hidden>
              {round.sizes.map((_, k) => {
                const i = placed[k];
                return (
                  <div key={k} className="flex h-full w-[clamp(60px,16vmin,130px)] items-end justify-center rounded-2xl bg-white/60">
                    {i !== undefined && (
                      <span
                        className={`leading-none ${reducedMotion ? "" : "animate-bounce-in"}`}
                        style={{ fontSize: `${(round.sizes[i] * 13).toFixed(1)}vmin` }}
                      >
                        <Icon3D e={round.emoji} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Pictures of one thing in different sizes, each standing on a shelf, laid out to fill the screen. */
function Shelf({
  sizes,
  emoji,
  hidden,
  onTap,
  ring,
  wiggle,
}: {
  sizes: number[];
  emoji: string;
  hidden: number[];
  onTap: (i: number) => void;
  ring: (i: number) => string;
  wiggle: (i: number) => string;
}) {
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(sizes.length, { gap: 12, max: 300 });
  return (
    <div ref={ref} className="grid min-h-0 flex-1 place-items-center">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
        {sizes.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onTap(i)}
            disabled={hidden.includes(i)}
            aria-label={`${Math.round(s * 100)}%`}
            style={{ width: size, height: size }}
            className={`kid-btn flex items-end justify-center rounded-[1.5rem] border-4 border-b-8 !border-b-amber-200 pb-1 transition-opacity ${ring(i)} ${wiggle(i)} ${
              hidden.includes(i) ? "opacity-0" : ""
            }`}
          >
            <span className="leading-none" style={{ fontSize: size * 0.78 * s }} aria-hidden>
              <Icon3D e={emoji} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
