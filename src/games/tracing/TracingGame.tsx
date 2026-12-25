"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { LETTERS } from "@/games/alphabet/letters";
import { glyphById } from "./glyphs";
import { buildTraceRounds, traceConfig } from "./logic";
import { TraceBoard } from "./TraceBoard";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#F08A24";

/** Trace a digit or letter with a finger, stroke by stroke, from the green dot. */
export default function TracingGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => traceConfig(age), [age]);
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next } = useRoundGame({
    build: (asked) => buildTraceRounds(cfg, Math.random, asked),
    keysOf: (glyph) => glyph,
    savedState,
    api,
    starsFor,
  });
  const glyph = glyphById(round);
  const letter = glyph.kind === "letter" ? LETTERS.find((l) => l.id === glyph.id) : undefined;

  const [finishedAt, setFinishedAt] = useState(-1);
  const finished = finishedAt === index;

  const name = useCallback(
    () => (glyph.kind === "digit" ? t.traceNumber(Number(glyph.id)) : t.traceLetter(letter!)),
    [glyph, letter, t],
  );
  const prompt = useCallback(() => speakParts(index === 0 ? [...t.traceIntro, ...name()] : name()), [index, name, t]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  // Goes on to the next glyph once per glyph, whichever comes first: the praise ending, a tap on
  // the finished board, or coming back to the app (a phone that sleeps mid-praise must not leave
  // the child stuck on a finished letter).
  const movedOn = useRef(-1);
  const goNext = useCallback(() => {
    if (movedOn.current === index) return;
    movedOn.current = index;
    next();
  }, [index, next]);

  const finishGlyph = () => {
    setFinishedAt(index);
    playSfx("correct");
    api.correct({ glyph: glyph.id });
    timers.afterSpeech(speakParts(glyph.kind === "digit" ? t.traceNumberDone(Number(glyph.id)) : t.findCorrect(letter!)), goNext, 2400);
  };
  useEffect(() => {
    if (paused || !finished || done) return;
    const id = setTimeout(goNext, 6000);
    return () => clearTimeout(id);
  }, [paused, finished, done, goNext]);

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-48 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          {letter && (
            <span
              className={`text-6xl leading-none transition-opacity duration-500 ${finished ? "opacity-100" : "opacity-0"} ${
                finished && !reducedMotion ? "animate-bounce-in" : ""
              }`}
              aria-hidden
            >
              <Icon3D e={letter.emoji} />
            </span>
          )}
        </div>
      </div>
      <div className="relative mx-auto min-h-0 w-full max-w-xl flex-1 short:max-w-none short:self-stretch">
        <TraceBoard
          key={index}
          glyph={glyph}
          tolerance={cfg.tolerance}
          paused={paused}
          accent={ACCENT}
          reducedMotion={reducedMotion}
          label={`${ui.traceBoard}: ${glyph.id}`}
          onDone={finishGlyph}
          onNext={goNext}
        />
      </div>
    </div>
  );
}
