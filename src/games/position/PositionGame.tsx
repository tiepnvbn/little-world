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
import { friendById, spotById, type Spot, type Thing } from "./data";
import { buildPositionRounds, positionKey, positionConfig } from "./logic";
import { Icon3D, SvgIcon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#B45309";
const LOOK: Record<string, { body: string; dark: string; line: string }> = {
  box: { body: "#D9A066", dark: "#A86B32", line: "#8A5424" },
  basket: { body: "#E8C27A", dark: "#B8893A", line: "#8F6623" },
};

/** A box or basket on little legs, so a friend can be on it, under it, in it or next to it. */
export function Scene({ thing, holder, spot }: { thing: Thing; holder: Thing; spot: Spot["id"] }) {
  const c = LOOK[holder.id] ?? LOOK.box;
  const x0 = spot === "next" ? 6 : 24;
  const w = 52;
  const emoji = (x: number, y: number, size: number) => (
    <SvgIcon3D e={thing.emoji} x={x} y={y} size={size} />
  );
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <rect x="0" y="92" width="100" height="8" fill="#E5E7EB" />
      {/* Legs */}
      <rect x={x0 + 4} y="66" width="5" height="26" rx="2" fill={c.line} />
      <rect x={x0 + w - 9} y="66" width="5" height="26" rx="2" fill={c.line} />
      {/* Back wall: the inside of the box shows behind a friend sitting in it. */}
      <rect x={x0} y="38" width={w} height="30" rx="3" fill={c.dark} />
      {/* "In": the box stands open (flaps up) and the friend sinks into it, only its top showing. */}
      {spot === "in" && holder.id !== "basket" && (
        <>
          <path d={`M${x0} 39 L${x0 - 9} 26 L${x0 + 6} 26 L${x0 + 14} 39 Z`} fill={c.body} stroke={c.line} strokeWidth="1.2" />
          <path d={`M${x0 + w} 39 L${x0 + w + 9} 26 L${x0 + w - 6} 26 L${x0 + w - 14} 39 Z`} fill={c.body} stroke={c.line} strokeWidth="1.2" />
        </>
      )}
      {spot === "in" && emoji(x0 + w / 2, 46, 26)}
      {/* Front wall, lower than the back so the box looks open. */}
      <rect x={x0} y="46" width={w} height="22" rx="3" fill={c.body} stroke={c.line} strokeWidth="1.5" />
      {holder.id === "basket" ? (
        <>
          <path d={`M${x0 + 4} 53 H${x0 + w - 4} M${x0 + 4} 60 H${x0 + w - 4}`} stroke={c.line} strokeWidth="1.2" />
          <path d={`M${x0 + 8} 39 Q${x0 + w / 2} 14 ${x0 + w - 8} 39`} fill="none" stroke={c.line} strokeWidth="2.5" opacity={spot === "on" ? 0 : 1} />
        </>
      ) : (
        <rect x={x0 + w / 2 - 4} y="46" width="8" height="22" fill={c.dark} opacity="0.5" />
      )}
      {spot === "on" && emoji(x0 + w / 2, 22, 30)}
      {spot === "under" && emoji(x0 + w / 2, 80, 20)}
      {spot === "next" && emoji(80, 76, 30)}
    </svg>
  );
}

/** "Find the cat on the box": pick the picture that shows the right place. */
export default function PositionGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => positionConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildPositionRounds(cfg, Math.random, asked),
    keysOf: positionKey,
    savedState,
    api,
    starsFor,
  });
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
  }
  const { thing, holder } = friendById(round.friend);
  const spot = spotById(round.spot);

  const prompt = useCallback(() => speakParts(t.posAsk(thing, spot, holder)), [t, thing, spot, holder]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (id: Spot["id"]) => {
    if (paused || picked?.ok) return;
    if (id === round.spot) {
      setPicked({ id, ok: true });
      playSfx("correct");
      api.correct({ spot: id });
      timers.afterSpeech(speakParts(t.posRight(thing, spot, holder)), next, 2400);
    } else {
      setPicked({ id, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ spot: id, expected: round.spot });
      void speakParts(t.posWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 240 });
  const label = (id: Spot["id"]) => {
    const s = spotById(id);
    return lang === "en" ? `${thing.en} ${s.en} the ${holder.en}` : `${thing.vi} ở ${s.vi} ${holder.vi}`;
  };

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          <div
            key={index}
            className={`flex h-[clamp(96px,24vw,160px)] items-center gap-2 rounded-[2rem] bg-white px-5 shadow-inner short:h-28 ${reducedMotion ? "" : "animate-bounce-in"}`}
            role="img"
            aria-label={label(round.spot)}
          >
            <span className="text-[clamp(56px,14vw,104px)] leading-none short:text-[64px]" aria-hidden>
              <Icon3D e={thing.emoji} />
            </span>
            <span className="rounded-full bg-amber-100 px-4 py-2 text-[clamp(22px,5vw,36px)] font-black text-amber-800" aria-hidden>
              {lang === "en" ? spot.en : spot.vi}
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const state = picked?.id === id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={label(id)}
                style={{ width: size, height: size }}
                className={`kid-btn overflow-hidden rounded-[2rem] border-4 bg-white p-2 shadow-lg ${
                  state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <Scene thing={thing} holder={holder} spot={id} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
