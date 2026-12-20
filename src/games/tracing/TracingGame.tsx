"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { LETTERS } from "@/games/alphabet/letters";
import { glyphById, strokePath, type Stroke } from "./glyphs";
import { advance, buildTraceRounds, canStart, strokeDone, traceConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#F08A24";

/** Trace a digit or letter with a finger, stroke by stroke, from the green dot. */
export default function TracingGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => traceConfig(age), [age]);
  const { t, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next } = useRoundGame({
    build: () => buildTraceRounds(cfg),
    savedState,
    api,
    starsFor,
  });
  const glyph = glyphById(round);
  const letter = glyph.kind === "letter" ? LETTERS.find((l) => l.id === glyph.id) : undefined;

  // Which stroke is being traced and how far along it the finger got.
  const [pos, setPos] = useState({ stroke: 0, at: 0 });
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPos({ stroke: 0, at: 0 });
  }
  const finished = pos.stroke >= glyph.strokes.length;
  const svgRef = useRef<SVGSVGElement>(null);
  const tracing = useRef(false);
  const pressed = useRef(false);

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

  const toBox = (e: PointerEvent<SVGSVGElement>): [number, number] | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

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
    playSfx("correct");
    api.correct({ glyph: glyph.id });
    timers.afterSpeech(speakParts(glyph.kind === "digit" ? t.traceNumberDone(Number(glyph.id)) : t.findCorrect(letter!)), goNext, 2400);
  };
  useEffect(() => {
    if (paused || !finished || done) return;
    const id = setTimeout(goNext, 6000);
    return () => clearTimeout(id);
  }, [paused, finished, done, goNext]);

  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (paused || finished || !pressed.current) return;
    const p = toBox(e);
    if (!p) return;
    const stroke = glyph.strokes[pos.stroke];
    // A finger still down can slide straight on into the next stroke.
    if (!tracing.current) {
      if (!canStart(stroke, pos.at, p[0], p[1], cfg.tolerance)) return;
      tracing.current = true;
    }
    const at = advance(stroke, pos.at, p[0], p[1], cfg.tolerance);
    if (at === pos.at) return;
    if (strokeDone(stroke, at)) {
      tracing.current = false;
      const nextStroke = pos.stroke + 1;
      setPos({ stroke: nextStroke, at: 0 });
      if (nextStroke >= glyph.strokes.length) finishGlyph();
      else playSfx("pop");
    } else {
      setPos({ stroke: pos.stroke, at });
    }
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (paused) return;
    if (finished) {
      goNext();
      return;
    }
    const p = toBox(e);
    if (!p) return;
    pressed.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!canStart(glyph.strokes[pos.stroke], pos.at, p[0], p[1], cfg.tolerance)) {
      playSfx("tap");
      return;
    }
    tracing.current = true;
    move(e);
  };

  const up = () => {
    pressed.current = false;
    tracing.current = false;
  };

  const current: Stroke | undefined = glyph.strokes[pos.stroke];
  const head = current?.[Math.min(pos.at, current.length - 1)];
  const ahead = current?.[Math.min(pos.at + 5, current.length - 1)];
  const angle = head && ahead ? (Math.atan2(ahead[1] - head[1], ahead[0] - head[0]) * 180) / Math.PI : 0;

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
        <svg
          ref={svgRef}
          viewBox="0 0 100 120"
          role="img"
          aria-label={`${ui.traceBoard}: ${glyph.id}`}
          className="absolute inset-0 h-full w-full touch-none select-none drop-shadow-lg"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <rect x={1} y={1} width={98} height={118} rx={12} fill="white" />
          {glyph.strokes.map((s, i) => (
            <path key={`lane-${i}`} d={strokePath(s)} fill="none" stroke="#F4EBDD" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {glyph.strokes.map((s, i) => (
            <path
              key={`dots-${i}`}
              d={strokePath(s)}
              fill="none"
              stroke={i === pos.stroke ? "#C9A97C" : "#E2D3BC"}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeDasharray="0.1 5"
            />
          ))}
          {glyph.strokes.map((s, i) => {
            const shown = i < pos.stroke ? s : i === pos.stroke ? s.slice(0, pos.at + 1) : null;
            return shown && shown.length > 1 ? (
              <path
                key={`ink-${i}`}
                d={strokePath(shown)}
                fill="none"
                stroke={ACCENT}
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null;
          })}
          {!finished && head && (
            <g>
              <circle cx={head[0]} cy={head[1]} r={7} fill="#22C55E" className={reducedMotion ? "" : "animate-pulse"} />
              <g transform={`translate(${head[0]} ${head[1]}) rotate(${angle})`}>
                <path d="M-2.5 -3 L3.5 0 L-2.5 3 Z" fill="white" />
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
