"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speak, unlockAudio } from "@/game-engine/audio";
import { useMinuteClock } from "@/game-engine/session";
import { usePremium } from "@/services/premium/premium";
import { lessonState, openLesson, useRoadmap } from "@/services/parent/roadmap";
import { dayKey } from "@/services/parent/activity";
import { DAYS_PER_WEEK, LESSON_COUNT, WEEKS, firstLessonOf, lessonTopic } from "@/games/path/plan";
import { T } from "@/games/path/text";
import { Icon3D } from "./Icon3D";
import { LoadingBear } from "./LoadingBear";
import { LockedPlace } from "./LockedPlace";
import { PageShell } from "./PageShell";

/** The whole way to first grade: twelve weeks, six stars each. Done lessons can be played again. */
export function RoadmapPath() {
  const router = useRouter();
  const premium = usePremium();
  const reduce = useReducedMotion();
  const { ui } = useI18n();
  const childId = useSettings().child.id;
  const state = useRoadmap(childId);
  const minute = useMinuteClock();
  const here = useRef<HTMLLIElement>(null);
  const ready = premium != null && premium.unlocked && !!minute;
  useEffect(() => {
    if (ready) here.current?.scrollIntoView({ block: "center" });
  }, [ready]);

  if (premium == null || !minute)
    return (
      <div className="h-dvh">
        <LoadingBear />
      </div>
    );
  if (!premium.unlocked) return <LockedPlace gameId="path-sound" title="12 tuần vào lớp 1" icon="🎒" />;

  const today = dayKey(new Date(minute * 60000));
  const nowWeek = Math.ceil(Math.min(state.next, LESSON_COUNT) / DAYS_PER_WEEK);
  const tap = (lesson: number) => {
    unlockAudio();
    const s = lessonState(state, lesson, today);
    if (s === "done" || s === "open") {
      playSfx("whoosh");
      const step = openLesson(childId, lesson);
      // The first step opens with the lesson's own line.
      if (!step.href.includes("step=0")) void speak(T.start);
      router.push(step.href);
      return;
    }
    playSfx("tap");
    void speak(s === "tomorrow" ? T.wait : T.map);
  };

  return (
    <PageShell title="12 tuần vào lớp 1" home={ui.home} bg="#F5F3FF">
      <ol className="grid w-full max-w-5xl gap-3 overflow-y-auto pb-6 sm:gap-4 lg:grid-cols-2">
        {WEEKS.map((w) => {
          const first = firstLessonOf(w.n);
          const doneAll = Array.from({ length: DAYS_PER_WEEK }, (_, i) => state.done[first + i]).every(Boolean);
          return (
            <li
              key={w.n}
              ref={w.n === nowWeek ? here : undefined}
              className={`rounded-[2rem] border-4 bg-white p-3 shadow-md sm:p-4 ${w.n === nowWeek ? "border-violet-400" : "border-white"} ${w.n > nowWeek ? "opacity-70" : ""}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
                  <Icon3D e={w.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold text-slate-400 uppercase">Tuần {w.n}</span>
                  <span className="block text-xl leading-tight font-extrabold text-slate-700 sm:text-2xl">{w.title}</span>
                </span>
                {doneAll && (
                  <span className="text-4xl" aria-label="Xong tuần này">
                    <Icon3D e="🏆" />
                  </span>
                )}
              </div>
              <ul className="mt-3 grid grid-cols-6 gap-1.5 sm:gap-2">
                {Array.from({ length: DAYS_PER_WEEK }, (_, i) => {
                  const lesson = first + i;
                  const s = lessonState(state, lesson, today);
                  const topic = lessonTopic(lesson);
                  return (
                    <li key={lesson}>
                      <button
                        type="button"
                        onClick={() => tap(lesson)}
                        aria-label={`Tuần ${w.n}, ngày ${i + 1}: ${topic}${s === "done" ? ", đã học" : s === "open" ? ", học hôm nay" : ", chưa mở"}`}
                        className={`kid-btn flex aspect-square w-full flex-col items-center justify-center rounded-2xl leading-none font-extrabold shadow-sm ${
                          s === "done" ? "bg-amber-200 text-amber-900" : s === "open" ? `bg-violet-500 text-white ring-4 ring-violet-200 ${reduce ? "" : "animate-pulse"}` : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <span className="text-xl sm:text-3xl" aria-hidden>
                          {s === "done" ? <Icon3D e="⭐" /> : s === "open" ? "▶" : i === 5 ? <Icon3D e="📖" /> : i + 1}
                        </span>
                        <span className="mt-1 max-w-full truncate px-0.5 text-[11px] sm:text-sm" aria-hidden>
                          {i === 5 ? "Truyện" : topic.replace(/^Dấu .*/, "Dấu").replace("Đọc câu", "Câu")}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </PageShell>
  );
}
