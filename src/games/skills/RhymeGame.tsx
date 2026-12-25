"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { speakParts, whenSpeechDone, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { Shell } from "@/games/toddler/Shell";
import { RHYME_TEXT, rhymeRounds, rhymeKeys, rhymeWord, sayRhyme, type RhymeRound } from "./data";
import type { AgainHandle, RoundProps } from "./shared";

const ACCENT = "#EA580C";
const say = (r: RhymeRound, word: string): SpeechPart => (r.lang === "en" ? { lang: "en", text: sayRhyme("en", word) } : sayRhyme("vi", word));

/** Nghe vần: which word ends like this one? Every word is said aloud, nothing has to be read. */
export default function RhymeGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { t, lang } = useI18n();
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => rhymeRounds(age, lang, Math.random, asked), keysOf: rhymeKeys, savedState, api, starsFor });
  const ask = useMemo(() => [...t.line(RHYME_TEXT.ask), say(round, round.word)], [t, round]);
  const field = useRef<AgainHandle>(null);
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={ask} quiet={paused || done} onAgain={() => field.current?.again()}>
      <Words key={index} ref={field} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Words({ ref, round, paused, still, api, onMiss, onDone }: RoundProps<RhymeRound> & { ref: Ref<AgainHandle>; api: GameProps["api"] }) {
  const { t } = useI18n();
  const timers = usePausableTimers(paused);
  const [lit, setLit] = useState<string | null>(null);
  const [picked, setPicked] = useState<{ word: string; ok: boolean } | null>(null);
  /** The child has touched something: Bear stops reading the answers out. */
  const busy = useRef(false);
  const { ref: grid, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 14, max: 230 });

  const read = (i: number) => {
    if (busy.current) return;
    if (i >= round.options.length) return setLit(null);
    setLit(round.options[i]);
    timers.afterSpeech(speakParts([say(round, round.options[i])]), () => read(i + 1), 900, { gap: 200 });
  };

  useEffect(() => {
    timers.schedule(() => timers.afterSpeech(whenSpeechDone(), () => read(0), 0, { gap: 300 }), 700);
    // Once a round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The question, the word and every answer once more. */
  useImperativeHandle(ref, () => ({
    again() {
      if (paused || picked?.ok) return;
      timers.clearAll();
      busy.current = false;
      setLit(null);
      setPicked(null);
      timers.afterSpeech(speakParts([...t.line(RHYME_TEXT.ask), say(round, round.word)]), () => read(0), 0, { gap: 300 });
    },
  }));

  const choose = (word: string) => {
    if (paused || picked?.ok) return;
    busy.current = true;
    setLit(null);
    const ok = word === round.answer;
    setPicked({ word, ok });
    if (ok) {
      api.correct({ rhyme: word });
      timers.afterSpeech(speakParts([say(round, round.word), say(round, word), ...t.line(RHYME_TEXT.right)]), onDone, 1800);
      return;
    }
    onMiss();
    api.incorrect({ rhyme: word });
    void speakParts([say(round, round.word), say(round, word), ...t.line(RHYME_TEXT.wrong)]);
    timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 900);
  };

  const target = rhymeWord(round.lang, round.word);
  return (
    <div className="flex h-full w-full flex-col items-center gap-4 short:flex-row">
      <button
        type="button"
        onClick={() => {
          if (paused || picked?.ok) return;
          busy.current = true;
          setLit(null);
          void speakParts([say(round, round.word)]);
        }}
        aria-label={round.word}
        className="kid-btn flex shrink-0 flex-col items-center rounded-[2rem] border-4 border-orange-300 bg-orange-50 px-6 py-3 shadow-lg"
      >
        <span className="text-[clamp(72px,min(24vw,16dvh),150px)] leading-none short:text-[34vh]" aria-hidden>
          <Icon3D e={target.emoji} />
        </span>
        <span className="text-[clamp(24px,6vw,40px)] font-black text-orange-900">{round.word}</span>
      </button>
      <div ref={grid} className="grid min-h-0 w-full min-w-0 flex-1 place-items-center short:h-full short:w-auto">
        <div className="grid gap-3.5" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((word) => {
            const state = picked?.word === word ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={word}
                type="button"
                onClick={() => choose(word)}
                aria-label={word}
                className={`kid-btn flex flex-col items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg ${state === "ok" ? "border-green-400" : state === "no" ? "border-rose-300" : lit === word ? "scale-105 border-orange-400" : "border-white"} ${
                  !still && state === "no" ? "animate-wiggle" : ""
                }`}
                style={{ width: size, height: size }}
              >
                <span className="leading-none" style={{ fontSize: size * 0.5 }} aria-hidden>
                  <Icon3D e={rhymeWord(round.lang, word).emoji} />
                </span>
                <span className="font-black text-slate-700" style={{ fontSize: size * 0.16 }}>
                  {word}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
