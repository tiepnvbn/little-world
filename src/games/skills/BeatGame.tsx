"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playNote, speakParts, whenSpeechDone } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { BEAT_TEXT, beatRounds, beatKey, PADS, type BeatRound } from "./data";
import type { AgainHandle, RoundProps } from "./shared";

const ACCENT = "#F08A24";
const BEAT_MS = 750;

/** Gõ theo Gấu: Bear plays a few sounds, the child plays them back in the same order. */
export default function BeatGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => beatRounds(age, Math.random, asked), keysOf: beatKey, savedState, api, starsFor });
  const field = useRef<AgainHandle>(null);
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={BEAT_TEXT.listen} quiet={paused || done} onAgain={() => field.current?.again()}>
      <Band key={index} ref={field} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Band({ ref, round, paused, still, api, onMiss, onDone }: RoundProps<BeatRound> & { ref: Ref<AgainHandle>; api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const [lit, setLit] = useState<number | null>(null);
  const [mine, setMine] = useState(false);
  const [at, setAt] = useState(0);
  const [won, setWon] = useState(false);
  const { ref: grid, cols, size } = useFitGrid<HTMLDivElement>(round.pads, { gap: 16, max: 240 });
  const flash = useRef(0);

  const hit = (pad: number) => {
    playNote(PADS[pad].freq);
    setLit(pad);
    const n = ++flash.current;
    timers.schedule(() => flash.current === n && setLit(null), BEAT_MS * 0.6);
  };

  /** Bear plays the pattern, then it is the child's turn. */
  const show = () => {
    setMine(false);
    setAt(0);
    const play = (i: number) => {
      if (i >= round.notes.length)
        return timers.schedule(() => {
          setAt(0);
          setMine(true);
          void speakParts(t.line(BEAT_TEXT.turn));
        }, BEAT_MS * 0.4);
      setAt(i + 1);
      hit(round.notes[i]);
      timers.schedule(() => play(i + 1), BEAT_MS);
    };
    play(0);
  };

  useEffect(() => {
    timers.schedule(() => timers.afterSpeech(whenSpeechDone(), show, 0, { gap: 250 }), 700);
    // Once a round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The question and the whole pattern once more, from any point in the round. */
  useImperativeHandle(ref, () => ({
    again() {
      if (paused || won) return;
      timers.clearAll();
      setMine(false);
      setAt(0);
      setLit(null);
      timers.afterSpeech(speakParts(t.line(BEAT_TEXT.listen)), show, 0, { gap: 250 });
    },
  }));

  const tap = (pad: number) => {
    if (paused || !mine || won) return;
    hit(pad);
    if (pad !== round.notes[at]) {
      setMine(false);
      onMiss();
      api.incorrect({ beat: round.notes.length }, { explore: true });
      timers.afterSpeech(speakParts(t.line(BEAT_TEXT.again)), show, 1200, { gap: 250 });
      return;
    }
    const now = at + 1;
    setAt(now);
    if (now < round.notes.length) return;
    setWon(true);
    timers.schedule(() => {
      api.correct({ beat: round.notes.length });
      timers.afterSpeech(speakParts(t.line(BEAT_TEXT.right)), onDone, 1600);
    }, BEAT_MS * 0.6);
  };

  return (
    <div className="flex h-full w-full flex-col items-center gap-3 short:flex-row">
      <div className={`flex shrink-0 flex-col items-center gap-2 rounded-[2rem] px-6 py-3 transition-colors ${mine || won ? "bg-white/50" : "bg-orange-100"}`}>
        <span className="h-[clamp(120px,24dvh,230px)] short:h-[52vh]" style={{ aspectRatio: "100 / 140" }}>
          <Critter species="bear" pose={won || (!mine && lit !== null) ? "dance" : "idle"} mood={won ? "cheer" : "happy"} reducedMotion={still} />
        </span>
        {/* One dot for each sound; no hint which one it is. */}
        <span className="flex gap-2" aria-hidden>
          {round.notes.map((_, i) => (
            <span key={i} className={`size-5 rounded-full border-4 border-orange-400 ${i < at ? "bg-orange-400" : "bg-white"}`} />
          ))}
        </span>
      </div>
      <div ref={grid} className="grid min-h-0 w-full min-w-0 flex-1 place-items-center short:h-full short:w-auto">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {PADS.slice(0, round.pads).map((p, i) => (
            <button
              key={p.id}
              type="button"
              onPointerDown={() => tap(i)}
              onClick={(e) => e.detail === 0 && tap(i)}
              aria-label={lang === "en" ? p.name.en : p.name.vi}
              className={`flex touch-none items-center justify-center rounded-[2rem] border-8 leading-none shadow-lg transition-transform select-none ${lit === i ? "scale-105 border-white" : "border-transparent"} ${mine || won || lit === i ? "" : "opacity-60"}`}
              style={{ width: size, height: size, fontSize: size * 0.5, background: p.color, boxShadow: lit === i ? `0 0 0 8px ${p.color}` : undefined }}
            >
              <Icon3D e={p.emoji} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
