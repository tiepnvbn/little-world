"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { HIDE_TEXT, hideRounds, type HideRound } from "./data";
import type { AgainHandle, RoundProps } from "./shared";

const ACCENT = "#3FB466";
/** Time to see who stands where before they duck. */
const LOOK_MS = 3000;
const PEEP_MS = 1600;

/** Ú òa, ai trốn đấy?: a friend ducks behind a bush; the child finds them. */
export default function HideGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => hideRounds(age, Math.random, asked), keysOf: (r) => r.who, savedState, api, starsFor });
  const [hiddenFor, setHiddenFor] = useState(-1);
  const hidden = hiddenFor === index;
  const field = useRef<AgainHandle>(null);
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={hidden ? HIDE_TEXT.ask[round.who] : HIDE_TEXT.hide[round.who]} quiet={paused || done} onAgain={() => field.current?.again()}>
      <Bushes key={index} ref={field} round={round} hidden={hidden} onHide={() => setHiddenFor(index)} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Bushes({ ref, round, hidden, onHide, paused, still, api, onMiss, onDone }: RoundProps<HideRound> & { ref: Ref<AgainHandle>; hidden: boolean; onHide: () => void; api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const [open, setOpen] = useState<number[]>([]);
  /** Everybody pops up for a moment, for a child who missed where they went. */
  const [peep, setPeep] = useState(false);
  const [shake, setShake] = useState<number | null>(null);
  const { ref: grid, cols, size } = useFitGrid<HTMLDivElement>(round.bushes.length, { gap: 12, max: 280 });
  const found = open.some((i) => round.bushes[i] === round.who);

  useEffect(() => {
    timers.schedule(() => {
      playSfx("whoosh");
      onHide();
    }, LOOK_MS);
    // Once a round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    again() {
      if (paused || found) return;
      void speakParts(t.line(hidden ? HIDE_TEXT.ask[round.who] : HIDE_TEXT.hide[round.who]));
      if (!hidden || peep) return;
      setPeep(true);
      timers.schedule(() => setPeep(false), PEEP_MS);
    },
  }));

  const look = (i: number) => {
    if (paused || !hidden || found || open.includes(i)) return;
    const who = round.bushes[i];
    setShake(i);
    timers.schedule(() => setShake(null), 600);
    if (who) setOpen([...open, i]);
    if (who === round.who) {
      api.correct({ friend: who });
      timers.afterSpeech(speakParts(t.line(HIDE_TEXT.found[who])), onDone, 1800);
      return;
    }
    playSfx("tap");
    onMiss();
    api.incorrect({ friend: who, expected: round.who }, { explore: true });
    void speakParts(t.line(who ? HIDE_TEXT.other : HIDE_TEXT.empty));
  };

  return (
    <div ref={grid} className="grid h-full w-full place-items-center rounded-[2rem] bg-gradient-to-b from-sky-100 to-lime-200">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
        {round.bushes.map((who, i) => {
          const up = !hidden || peep || open.includes(i);
          // How far the friend is above the bush: whole head, only the ears, or nothing.
          const lift = up ? 0 : round.peek && who === round.who ? 25 : 62;
          return (
            <button
              key={i}
              type="button"
              onClick={() => look(i)}
              aria-label={`${lang === "en" ? "Bush" : "Bụi cây"} ${i + 1}`}
              className="relative overflow-hidden rounded-[1.5rem]"
              style={{ width: size, height: size }}
            >
              {who && (
                <span className="absolute left-1/2 block -translate-x-1/2" style={{ width: size * 0.6, height: size * 0.84, top: size * 0.12 }}>
                  <span className="block h-full w-full" style={{ transform: `translateY(${lift}%)`, transition: still ? "none" : "transform 500ms ease-in-out" }}>
                    <Critter species={who} pose={up && hidden ? "wave" : "idle"} mood={open.includes(i) ? "cheer" : "happy"} reducedMotion={still} />
                  </span>
                </span>
              )}
              <svg viewBox="0 0 100 60" className={`absolute inset-x-0 bottom-0 w-full ${!still && shake === i ? "animate-wiggle" : ""}`} aria-hidden>
                <path d="M4 60 C-4 40 10 26 22 30 C26 12 46 10 52 20 C62 8 82 14 82 30 C96 28 102 46 96 60 Z" fill="#43A35A" />
                <path d="M14 60 C10 46 22 38 32 42 C38 30 54 30 60 42 C72 36 86 44 84 60 Z" fill="#5CC274" />
                {[[22, 44], [48, 32], [74, 40], [38, 52], [64, 54]].map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r="3" fill="#FFD6E7" />
                ))}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
