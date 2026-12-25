"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { TraceBoard } from "@/games/tracing/TraceBoard";
import { P } from "@/voice/phrases";
import { lessonPlace, UNITS } from "./plan";
import { pathGlyph } from "./glyphs";
import { T } from "./text";

const ACCENT = "#F08A24";
/** The finger may stray this far: kind to a hand that is just learning. */
const TOLERANCE = 13;

interface Round {
  id: string;
  lesson: number;
}

/** What to say for a glyph: "Nét móc xuôi.", "Số năm.", "Bé tìm chữ…" is for finding, so letters are taught. */
const say = (id: string) => (id.startsWith("~") ? T.stroke(id) : /\d/.test(id) ? P.traceNumber(Number(id)) : T.teach(id));

/** Tập viết: the day's strokes, letters and digit, on writing lines. */
export default function PathWrite({ paused, savedState, api, reducedMotion, lesson = 1 }: GameProps) {
  const { ui } = useI18n();
  const timers = usePausableTimers(paused);
  const [saved] = useState(() => ((savedState as { rounds?: Round[] } | undefined)?.rounds?.[0]?.lesson === lesson ? savedState : undefined));
  const build = () => UNITS[lessonPlace(lesson).lastUnit - 1].trace.map((id) => ({ id, lesson }));
  const { round, index, total, done, next } = useRoundGame<Round>({ build, keysOf: () => [], savedState: saved, api, starsFor: () => 3 });
  const glyph = pathGlyph(round.id);

  const prompt = useCallback(() => void speakParts(index === 0 ? [T.writeIntro, say(round.id)] : [say(round.id)]), [index, round.id]);
  useEffect(() => {
    if (paused || done) return;
    const id = setTimeout(prompt, 350);
    return () => clearTimeout(id);
  }, [index, paused, done, prompt]);

  const [finishedAt, setFinishedAt] = useState(-1);
  // Once per glyph, whichever comes first: the praise ending, a tap, or coming back to the app.
  const movedOn = useRef(-1);
  const goNext = useCallback(() => {
    if (movedOn.current === index) return;
    movedOn.current = index;
    next();
  }, [index, next]);
  const finish = () => {
    setFinishedAt(index);
    playSfx("correct");
    api.correct({ glyph: round.id.startsWith("~") ? undefined : round.id });
    timers.afterSpeech(speakParts([T.wrote]), goNext, 1800);
  };
  useEffect(() => {
    if (paused || finishedAt !== index || done) return;
    const id = setTimeout(goNext, 5000);
    return () => clearTimeout(id);
  }, [paused, finishedAt, index, done, goNext]);

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:pb-3">
      <div className="flex shrink-0 items-center gap-3 short:w-40 short:flex-col short:justify-center">
        <SpeakerButton onClick={prompt} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>
      <div className="relative mx-auto min-h-0 w-full max-w-xl flex-1 short:max-w-none short:self-stretch">
        <TraceBoard
          key={index}
          glyph={glyph}
          guides={glyph.guides}
          tolerance={TOLERANCE}
          paused={paused}
          accent={ACCENT}
          reducedMotion={reducedMotion}
          label={`${ui.traceBoard}: ${round.id.startsWith("~") ? T.stroke(round.id) : round.id}`}
          onDone={finish}
          onNext={goNext}
        />
      </div>
    </div>
  );
}
