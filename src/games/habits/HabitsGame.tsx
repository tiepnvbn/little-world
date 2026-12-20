"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { getSettings, useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { getHabitLog } from "@/services/parent/habits";
import { HABITS, HABIT_TEXT, type Habit, type HabitStep } from "./data";
import { choiceCount, habitStars, stepChoices } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#0F9D8A";

/**
 * Thói quen của bé: pick a routine, then tap its steps in order while the bear
 * says each one. Ends with an idea to do it for real today.
 */
export default function HabitsGame({ age, paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const n = choiceCount(age);
  // The habit a parent picked for this week comes first.
  const [focus] = useState(() => (typeof window === "undefined" ? undefined : getHabitLog(getSettings().child.id).focus));
  const list = useMemo(() => [...HABITS].sort((a, b) => Number(b.id === focus) - Number(a.id === focus)), [focus]);

  const [habit, setHabit] = useState<Habit | null>(null);
  const [at, setAt] = useState(0);
  const [choices, setChoices] = useState<HabitStep[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [missedHere, setMissedHere] = useState(false);
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setHabit(null);
  }
  const finished = !!habit && at >= habit.steps.length;

  useEffect(() => {
    if (paused || habit) return;
    const id = setTimeout(() => void speakParts(t.line(HABIT_TEXT.pick)), 350);
    return () => clearTimeout(id);
    // Once when the list shows (and again after resume).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habit, paused, playId]);

  const start = (h: Habit) => {
    if (paused) return;
    playSfx("tap");
    setHabit(h);
    setAt(0);
    setMistakes(0);
    setMissedHere(false);
    setChoices(stepChoices(h, 0, n));
    void speakParts([...t.line(h.title), ...t.line(h.intro)]);
  };

  const choose = (step: HabitStep) => {
    if (!habit || paused || finished) return;
    const right = habit.steps[at];
    if (step !== right) {
      setWrong(step.emoji);
      playSfx("wrong");
      setMistakes((m) => m + 1);
      if (!missedHere) api.incorrect({ habit: habit.id, expected: habit.id, step: at });
      setMissedHere(true);
      void speakParts(t.line(HABIT_TEXT.wrong));
      timers.schedule(() => setWrong(null), 700);
      return;
    }
    const next = at + 1;
    setAt(next);
    if (next < habit.steps.length) {
      playSfx("pop");
      setChoices(stepChoices(habit, next, n));
      void speakParts(t.line(right.say));
      return;
    }
    playSfx("correct");
    api.correct({ habit: habit.id });
    void speakParts([...t.line(right.say), ...t.line(HABIT_TEXT.done), ...t.line(habit.real)]).then(() =>
      timers.schedule(() => api.complete({ stars: habitStars(mistakes) }), 600),
    );
  };

  if (!habit) {
    return (
      <div className="flex h-full flex-col items-center gap-3 overflow-y-auto px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
        <SpeakerButton onClick={() => void speakParts(t.line(HABIT_TEXT.pick))} accent={ACCENT} label={ui.listen} />
        <ul className="grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {list.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => start(h)}
                className={`kid-btn relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-[1.75rem] border-4 bg-white shadow-lg ${
                  h.id === focus ? "border-amber-300" : "border-white"
                }`}
              >
                {h.id === focus && (
                  <span className="absolute top-2 right-3 text-2xl" aria-hidden>
                    <Icon3D e="⭐" />
                  </span>
                )}
                <span className="leading-none" style={{ fontSize: "min(14vw, 15vh, 96px)" }} aria-hidden>
                  <Icon3D e={h.icon} />
                </span>
                <span className="px-2 text-center text-[clamp(14px,2.6vw,22px)] font-bold text-slate-700">{lang === "en" ? h.title.en : h.title.vi}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const total = habit.steps.length;
  const say = (s: HabitStep) => (lang === "en" ? s.say.en : s.say.vi);
  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton
          onClick={() => void speakParts(t.line(at === 0 ? habit.intro : HABIT_TEXT.wrong))}
          accent={ACCENT}
          label={ui.listen}
        />
        <span className="text-xl font-bold text-slate-700">
          <Icon3D e={habit.icon} /> {lang === "en" ? habit.title.en : habit.title.vi}
        </span>
      </div>
      <div className="flex min-h-0 w-full max-w-5xl flex-1 flex-col justify-center gap-4 sm:gap-8">
        <ol
          className="mx-auto grid w-full gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`, maxWidth: `calc(${total} * min(24vh, 170px))` }}
        >
          {habit.steps.map((s, i) => (
            <li
              key={i}
              aria-label={i < at ? say(s) : `${i + 1}`}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-[1.25rem] border-4 ${
                i < at ? "border-teal-300 bg-white shadow-md" : "border-dashed border-teal-300/70 bg-white/40"
              }`}
            >
              <span className="absolute top-1 left-2 text-sm font-black text-teal-500 sm:text-lg">{i + 1}</span>
              {i < at && (
                <span className={`leading-none ${reducedMotion ? "" : "animate-bounce-in"}`} style={{ fontSize: "min(10vw, 13vh, 84px)" }} aria-hidden>
                  <Icon3D e={s.emoji} />
                </span>
              )}
            </li>
          ))}
        </ol>
        {finished ? (
          <p className="mx-auto max-w-xl rounded-3xl bg-white/80 px-5 py-3 text-center text-[clamp(16px,2.6vw,24px)] font-bold text-teal-800 shadow">
            🏡 {lang === "en" ? habit.real.en : habit.real.vi}
          </p>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
            {choices.map((s) => (
              <button
                key={`${at}-${s.emoji}`}
                type="button"
                onClick={() => choose(s)}
                aria-label={say(s)}
                style={{ width: "min(24vw, 26vh, 170px)" }}
                className={`kid-btn flex aspect-square items-center justify-center rounded-[1.5rem] border-4 bg-white shadow-lg ${
                  wrong === s.emoji ? "border-rose-300" : "border-white"
                } ${!reducedMotion && wrong === s.emoji ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: "min(14vw, 16vh, 110px)" }} aria-hidden>
                  <Icon3D e={s.emoji} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

