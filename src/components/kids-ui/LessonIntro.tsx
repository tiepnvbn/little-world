"use client";

import { useEffect } from "react";
import { speak } from "@/game-engine/audio";
import { T } from "@/games/path/text";
import { WEEKS, lessonPlace, lessonTopic } from "@/games/path/plan";
import { Icon3D } from "./Icon3D";

/** "Tuần 2 · Ngày 1", for the start screen and the header of every step. */
export function lessonLabel(lesson: number): string {
  const { week, day } = lessonPlace(lesson);
  return `Tuần ${week} · Ngày ${day}`;
}

/** Opens a lesson of the twelve-week path: which week and day it is, and what is new today. */
export function LessonIntro({ lesson, accent, reducedMotion, onStart }: { lesson: number; accent: string; reducedMotion: boolean; onStart: () => void }) {
  useEffect(() => {
    const id = setTimeout(() => void speak(T.opening(lesson)), 400);
    return () => clearTimeout(id);
  }, [lesson]);
  const { week, unit } = lessonPlace(lesson);
  const topic = lessonTopic(lesson);
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-violet-50 px-6 text-center short:flex-row short:gap-12" role="group" aria-label={T.opening(lesson)}>
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <span className="text-7xl leading-none sm:text-8xl short:text-6xl" aria-hidden>
          <Icon3D e={WEEKS[week - 1].icon} />
        </span>
        <p className="rounded-full bg-white px-5 py-2 text-2xl font-extrabold text-violet-700 shadow-sm sm:text-3xl">{lessonLabel(lesson)}</p>
        <p className="text-xl font-bold text-slate-500 sm:text-2xl">{WEEKS[week - 1].title}</p>
      </div>
      <div className="flex flex-col items-center gap-5 short:gap-3">
        <p className="text-lg font-bold text-slate-500 sm:text-xl">Hôm nay mình học</p>
        <p className={`rounded-[2rem] bg-white px-8 py-5 leading-tight font-extrabold text-slate-700 shadow-lg ${unit?.graphemes.length ? "text-6xl sm:text-8xl" : "text-3xl sm:text-5xl"} short:py-3`}>{topic}</p>
        <button
          type="button"
          onClick={onStart}
          aria-label="Bắt đầu"
          className={`kid-btn grid h-24 w-24 place-items-center rounded-full text-5xl text-white shadow-lg short:h-20 short:w-20 ${reducedMotion ? "" : "animate-bob"}`}
          style={{ background: accent }}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
