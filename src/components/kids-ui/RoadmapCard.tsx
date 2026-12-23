"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n, useSettings } from "@/game-engine/settings";
import { playSfx, speak, speakParts, unlockAudio } from "@/game-engine/audio";
import { useMinuteClock } from "@/game-engine/session";
import { useTrip } from "@/game-engine/trip";
import { lessonState, openLesson, useRoadmap } from "@/services/parent/roadmap";
import { dayKey } from "@/services/parent/activity";
import { DAYS_PER_WEEK, LESSON_COUNT, lessonPlace, lessonTopic } from "@/games/path/plan";
import { T } from "@/games/path/text";
import { Icon3D } from "./Icon3D";

/**
 * "12 tuần vào lớp 1" on the home screen: the day's lesson opens with one tap,
 * and the six days of this week show how far the child has come. The small
 * button opens the whole path.
 */
export function RoadmapCard({ reducedMotion, locked = false }: { reducedMotion: boolean; locked?: boolean }) {
  const router = useRouter();
  const childId = useSettings().child.id;
  const { t } = useI18n();
  const state = useRoadmap(childId);
  const ride = useTrip(childId, "lesson");
  const minute = useMinuteClock();
  if (!minute) return null;
  const today = dayKey(new Date(minute * 60000));
  const finished = state.next > LESSON_COUNT;
  const now = finished ? "done" : lessonState(state, state.next, today);
  // After today's lesson the card still shows the lesson just done.
  const lesson = finished ? LESSON_COUNT : now === "tomorrow" ? Math.max(1, state.next - 1) : state.next;
  const { week, day } = lessonPlace(lesson);
  const under = now === "open" && ride?.lesson === lesson && ride.at > 0 && ride.at < ride.stops.length;

  const go = () => {
    unlockAudio();
    if (locked) {
      playSfx("tap");
      void speakParts(t.placeLocked);
      router.push("/roadmap");
      return;
    }
    if (now !== "open") {
      playSfx("tap");
      router.push("/roadmap");
      return;
    }
    playSfx("whoosh");
    const step = openLesson(childId, lesson);
    // The first step opens with the lesson's own line.
    if (!step.href.includes("step=0")) void speak(T.start);
    router.push(step.href);
  };

  return (
    <section aria-label="12 tuần vào lớp 1" className="relative">
      <button
        type="button"
        onClick={go}
        className="kid-card theme-frame theme-border relative flex w-full flex-col gap-2 rounded-[2rem] border-4 border-white bg-gradient-to-br from-rose-100 to-violet-100 px-3 pt-4 pb-3 text-left shadow-lg min-[400px]:px-4 sm:gap-3 sm:px-6 sm:pt-5 sm:pb-4"
      >
        <span className="flex items-center gap-3 sm:gap-4">
          <span className={`text-5xl leading-none drop-shadow-sm min-[400px]:text-6xl sm:text-7xl ${reducedMotion || now !== "open" ? "" : "animate-bob"}`} aria-hidden>
            <Icon3D e="🎒" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-extrabold tracking-wide text-slate-500 uppercase min-[400px]:text-sm sm:text-base">
              {finished ? "12 tuần vào lớp 1" : locked ? "Mỗi ngày 10–15 phút" : `Tuần ${week} · ngày ${day}${now === "tomorrow" ? " ✅" : ""}`}
            </span>
            <span className="text-xl leading-tight font-extrabold text-slate-700 min-[400px]:text-2xl sm:text-3xl">
              {finished ? "Bé sẵn sàng rồi!" : locked ? "12 tuần vào lớp 1" : now === "tomorrow" ? "Hôm nay học xong rồi!" : under ? "Học tiếp bài hôm nay" : "Bài học hôm nay"}
            </span>
            {!finished && !locked && now === "open" && <span className="truncate text-base font-bold text-violet-700 sm:text-xl">{lessonTopic(lesson)}</span>}
          </span>
          <span
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-full bg-violet-500 text-3xl text-white shadow-md min-[400px]:h-16 min-[400px]:w-16 sm:h-20 sm:w-20 sm:text-4xl ${now !== "open" || locked || reducedMotion ? "" : "animate-bob"}`}
            aria-hidden
          >
            {locked ? <Icon3D e="🔒" /> : now === "open" ? "▶" : <Icon3D e="🌟" />}
          </span>
        </span>
        {!locked && (
          <span className="flex items-center gap-1.5 pr-28 sm:gap-2 sm:pr-40" aria-hidden>
            {Array.from({ length: DAYS_PER_WEEK }, (_, i) => {
              const l = lesson - day + 1 + i;
              const done = !!state.done[l];
              return (
                <span key={l} className={`grid size-7 place-items-center rounded-full text-sm font-black shadow-sm sm:size-10 sm:text-lg ${done ? "bg-amber-300" : "bg-white text-slate-400"} ${l === lesson && now === "open" ? "ring-4 ring-violet-400" : ""}`}>
                  {done ? <Icon3D e="⭐" /> : i + 1}
                </span>
              );
            })}
          </span>
        )}
      </button>
      {!locked && (
        <Link
          href="/roadmap"
          onClick={() => {
            unlockAudio();
            playSfx("tap");
            void speak(T.map);
          }}
          className="kid-btn absolute right-4 bottom-3 flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-extrabold text-slate-600 shadow-md sm:right-6 sm:bottom-4 sm:text-lg"
        >
          <Icon3D e="🗺️" /> 12 tuần
        </Link>
      )}
    </section>
  );
}
