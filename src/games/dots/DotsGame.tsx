"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { LETTERS } from "@/games/alphabet/letters";
import { shapeById } from "./shapes";
import { buildDotsRounds, dotLabel, dotsConfig } from "./logic";
import { SvgIcon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#0EA5E9";

/** Connect the dots in order (1, 2, 3… or A, B, C…) to reveal a picture. */
export default function DotsGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => dotsConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next } = useRoundGame({
    build: (asked) => buildDotsRounds(cfg, Math.random, asked),
    keysOf: (r) => r.shape,
    savedState,
    api,
    starsFor,
  });
  const shape = shapeById(round.shape);
  const n = shape.dots.length;
  /** Dots joined so far (the first dot counts once touched). */
  const [joined, setJoined] = useState(0);
  const [finger, setFinger] = useState<[number, number] | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setJoined(0);
    setFinger(null);
  }
  const finished = joined > n;
  const svgRef = useRef<SVGSVGElement>(null);
  const pressed = useRef(false);

  const prompt = () => speakParts(t.dotsIntro);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void (index === 0 ? prompt() : undefined), 350);
    return () => clearTimeout(t1);
    // Once at the start (and again after resume).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, done]);

  const sayDot = (i: number) => {
    if (round.letters) {
      const l = LETTERS.find((x) => x.id === dotLabel(i, true));
      if (l) void speakParts(t.traceLetter(l));
    } else void speakParts(t.number(i + 1));
  };

  const toBox = (e: PointerEvent<SVGSVGElement>): [number, number] | null => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  /** Joins the next dot (or closes the shape) when the finger is on it. */
  const reach = (x: number, y: number) => {
    if (finished) return;
    const target = shape.dots[joined % n];
    if (Math.hypot(target[0] - x, target[1] - y) > cfg.reach) return;
    const now = joined + 1;
    setJoined(now);
    if (now > n) {
      pressed.current = false;
      setFinger(null);
      playSfx("correct");
      api.correct({ shape: shape.id });
      timers.afterSpeech(speakParts(t.dotsReveal(shape)), next, 2800);
    } else {
      playSfx("pop");
      if (now <= n) sayDot(now - 1);
    }
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (paused || finished) return;
    const p = toBox(e);
    if (!p) return;
    pressed.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFinger(p);
    reach(p[0], p[1]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!pressed.current || paused || finished) return;
    const p = toBox(e);
    if (!p) return;
    setFinger(p);
    reach(p[0], p[1]);
  };
  const up = () => {
    pressed.current = false;
    setFinger(null);
  };

  const pts = shape.dots;
  const path = pts.slice(0, Math.min(joined, n)).map(([x, y]) => `${x},${y}`).join(" ");
  const last = joined > 0 && joined <= n ? pts[joined - 1] : null;
  const nextDot = finished ? null : pts[joined % n];

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 items-center gap-3 short:w-40 short:flex-col">
        <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>
      <div className="relative mx-auto min-h-0 w-full max-w-2xl flex-1 short:max-w-none short:self-stretch">
        <svg
          ref={svgRef}
          viewBox="-4 -4 108 108"
          role="img"
          aria-label={finished ? (lang === "en" ? shape.en : shape.vi) : ui.dotsBoard}
          className="absolute inset-0 h-full w-full touch-none select-none drop-shadow-lg"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <rect x={-3} y={-3} width={106} height={106} rx={10} fill="white" />
          {finished && <polygon points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill={shape.color} className="transition-opacity duration-700" />}
          {joined > 1 && <polyline points={path} fill="none" stroke={ACCENT} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
          {finished && (
            <polygon points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={ACCENT} strokeWidth={2.2} strokeLinejoin="round" />
          )}
          {last && finger && (
            <line x1={last[0]} y1={last[1]} x2={finger[0]} y2={finger[1]} stroke={ACCENT} strokeWidth={1.4} strokeDasharray="2 2" strokeLinecap="round" opacity={0.7} />
          )}
          {pts.map(([x, y], i) => {
            const isNext = nextDot === pts[i] && !finished;
            const isDone = i < joined;
            // Labels sit just outside the picture, away from its centre.
            const dx = x - 50;
            const dy = y - 50;
            const len = Math.hypot(dx, dy) || 1;
            return (
              <g key={i}>
                {isNext && !reducedMotion && <circle cx={x} cy={y} r={6.5} fill="#22C55E" opacity={0.35} className="animate-ping" style={{ transformOrigin: `${x}px ${y}px` }} />}
                <circle cx={x} cy={y} r={isNext ? 4.2 : 3.2} fill={isNext ? "#22C55E" : isDone ? ACCENT : "#94A3B8"} />
                <text
                  x={x + (dx / len) * 7.5}
                  y={y + (dy / len) * 7.5 + 2}
                  textAnchor="middle"
                  fontSize={6}
                  fontWeight={800}
                  fill={isDone ? ACCENT : "#475569"}
                >
                  {dotLabel(i, round.letters)}
                </text>
              </g>
            );
          })}
          {finished && (
            <g className={reducedMotion ? "" : "animate-bounce-in"} style={{ transformOrigin: "50px 50px" }}>
              <SvgIcon3D e={shape.emoji} x={50} y={50} size={30} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
