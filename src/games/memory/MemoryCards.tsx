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
import { metPictures } from "@/games/shared/metPictures";
import { buildBoards, cardFace, memoryConfig, memoryStars } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#9B5DE5";

/**
 * Memory: turn over two cards at a time and find the pairs. Little ones get a
 * short peek at every card first. Each found pair is named aloud.
 */
export default function MemoryCards({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => memoryConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildBoards(cfg, Math.random, metPictures(), asked),
    keysOf: (b) => b.cards,
    savedState,
    api,
    starsFor: (misses) => memoryStars(misses, cfg.pairs),
  });
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [peek, setPeek] = useState(cfg.peek > 0);
  const [board, setBoard] = useState(index);

  // New board: start face down again (adjusting state during render, not in an effect).
  if (board !== index) {
    setBoard(index);
    setOpen([]);
    setFound([]);
    setPeek(cfg.peek > 0);
  }

  const intro = useCallback(() => speakParts(t.memoryIntro), [t]);

  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void intro(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, intro]);

  useEffect(() => {
    if (!peek || paused) return;
    const t1 = setTimeout(() => setPeek(false), 600 + cfg.peek * 1000);
    return () => clearTimeout(t1);
  }, [peek, paused, cfg.peek, index]);

  const flip = (i: number) => {
    if (paused || done || peek || open.length >= 2 || open.includes(i) || found.includes(round.cards[i])) return;
    playSfx("tap");
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    const [a, b] = now.map((k) => round.cards[k]);
    if (a === b) {
      const all = [...found, a];
      const face = cardFace(a);
      api.correct(face.kind === "word" ? { item: a, word: face.pic.word } : { item: a });
      timers.schedule(() => {
        setFound(all);
        setOpen([]);
        playSfx("correct");
        const said = speakParts(face.kind === "word" ? t.memoryMatchThing(face.pic) : t.memoryMatch(face.animal));
        if (all.length === cfg.pairs) timers.afterSpeech(said, () => { playSfx("tada"); next(); }, 1800);
      }, 450);
    } else {
      addMistake();
      api.incorrect({ item: a, other: b }, { explore: true });
      timers.schedule(() => setOpen([]), 1000);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.cards.length, { gap: 12, max: 220 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-44 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <SpeakerButton onClick={() => void intro()} accent={ACCENT} label={ui.listen} />
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {round.cards.map((id, i) => {
            const a = cardFace(id);
            const label = a.kind === "word" ? (lang === "en" ? a.pic.en : a.pic.name) : lang === "en" ? a.animal.en.name : a.animal.name;
            const isFound = found.includes(id);
            const up = peek || isFound || open.includes(i);
            return (
              <button
                key={`${index}-${i}`}
                type="button"
                onClick={() => flip(i)}
                aria-label={up ? label : ui.memoryCard}
                aria-pressed={up}
                style={{ width: size, height: size, perspective: 800 }}
                className="kid-btn relative"
              >
                <span
                  className="absolute inset-0 block"
                  style={{
                    transformStyle: "preserve-3d",
                    transition: reducedMotion ? undefined : "transform 0.35s ease",
                    transform: up ? "rotateY(180deg)" : undefined,
                  }}
                >
                  <span
                    className="absolute inset-0 flex items-center justify-center rounded-3xl border-4 border-white shadow-lg"
                    style={{ backfaceVisibility: "hidden", background: `linear-gradient(135deg, ${ACCENT}, #F472B6)` }}
                  >
                    <span className="font-extrabold text-white/90" style={{ fontSize: size * 0.42 }} aria-hidden>
                      ?
                    </span>
                  </span>
                  <span
                    className={`absolute inset-0 flex items-center justify-center rounded-3xl border-4 bg-white shadow-lg ${
                      isFound ? "border-green-400" : "border-white"
                    }`}
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <span className={`leading-none ${isFound && !reducedMotion ? "animate-bounce-in" : ""}`} style={{ fontSize: size * 0.58 }} aria-hidden>
                      <Icon3D e={a.emoji} />
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
