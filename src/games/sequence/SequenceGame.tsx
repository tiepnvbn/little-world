"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { storyById } from "./data";
import { buildSeqRounds, seqConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#7C3AED";

/** Put the pictures of a little story in order: what happens first, next, last. */
export default function SequenceGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => seqConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildSeqRounds(cfg, Math.random, asked),
    keysOf: (r) => r.story,
    savedState,
    api,
    starsFor,
  });
  const story = storyById(round.story);
  const n = story.steps.length;
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPlaced(0);
    setWrong(null);
  }
  const finished = placed >= n;

  const prompt = () => speakParts(t.seqIntro);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
    // Once per story (and again after resume).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, done]);

  const choose = (step: number) => {
    if (paused || finished || step < placed) return;
    if (step !== placed) {
      setWrong(step);
      playSfx("wrong");
      addMistake();
      api.incorrect({ story: story.id, step });
      void speakParts(t.seqWrong);
      timers.schedule(() => setWrong(null), 700);
      return;
    }
    const now = placed + 1;
    setPlaced(now);
    if (now < n) {
      playSfx("pop");
      void speakParts(t.seqStep(story.steps[step]));
    } else {
      playSfx("correct");
      api.correct({ story: story.id });
      timers.afterSpeech(speakParts(t.seqStory(story)), next, 1500 + n * 1400);
    }
  };

  const label = (i: number) => (lang === "en" ? story.steps[i].en : story.steps[i].vi);

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>
      <div className="flex min-h-0 w-full max-w-4xl flex-1 flex-col justify-center gap-4 sm:gap-8">
        <ol className="mx-auto grid w-full gap-2 sm:gap-4" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, maxWidth: `calc(${n} * min(30vh, 200px))` }}>
          {story.steps.map((_, i) => (
            <li
              key={`${index}-slot-${i}`}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-[1.5rem] border-4 ${
                i < placed ? "border-violet-300 bg-white shadow-md" : "border-dashed border-violet-300/70 bg-white/40"
              }`}
              aria-label={i < placed ? label(i) : `${i + 1}`}
            >
              <span className="absolute top-1 left-2 text-sm font-black text-violet-400 sm:text-lg">{i + 1}</span>
              {i < placed ? (
                <span className={`leading-none ${reducedMotion ? "" : "animate-bounce-in"}`} style={{ fontSize: "min(12vw, 16vh, 96px)" }} aria-hidden>
                  <Icon3D e={story.steps[i].emoji} />
                </span>
              ) : null}
              {i < placed && finished && (
                <span className="mt-1 px-1 text-center text-[clamp(12px,2.4vw,16px)] leading-tight font-bold text-slate-600">{label(i)}</span>
              )}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
          {round.deck.map((step) => {
            const used = step < placed;
            return (
              <button
                key={`${index}-card-${step}`}
                type="button"
                onClick={() => choose(step)}
                disabled={used}
                aria-label={label(step)}
                style={{ width: `min(${n > 3 ? 20 : 27}vw, 26vh, 150px)` }}
                className={`kid-btn flex aspect-square items-center justify-center rounded-[1.5rem] border-4 bg-white shadow-lg transition-opacity ${
                  wrong === step ? "border-rose-300" : "border-white"
                } ${!reducedMotion && wrong === step ? "animate-wiggle" : ""} ${used ? "opacity-0" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: `min(${n > 3 ? 13 : 18}vw, 16vh, 100px)` }} aria-hidden>
                  <Icon3D e={story.steps[step].emoji} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
