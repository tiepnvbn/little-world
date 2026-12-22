"use client";

import Link from "next/link";
import { useEffect } from "react";
import { getGame } from "@/game-engine/registry";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useTrip } from "@/game-engine/trip";
import { DAYS_PER_WEEK, LESSON_COUNT, WEEKS, lessonPlace } from "@/games/path/plan";
import { T } from "@/games/path/text";
import { Icon3D } from "./Icon3D";
import { Mascot } from "./Mascot";
import { MyFriendFace } from "./Avatar";
import { Confetti } from "./Confetti";

/** The end of a lesson: what was done today, a star for the day, and a clear stop until tomorrow. */
export function RoadmapDone() {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const { ui } = useI18n();
  const ride = useTrip(settings.child.id, "lesson");
  const lesson = ride && ride.at >= ride.stops.length ? ride.lesson : undefined;
  const place = lesson ? lessonPlace(lesson) : null;
  const all = lesson === LESSON_COUNT;

  useEffect(() => {
    if (!lesson) return;
    playSfx("tada");
    void speakParts(lesson === LESSON_COUNT ? [T.allDone] : lesson % DAYS_PER_WEEK === 0 ? [T.weekDone, T.tomorrow] : [T.done, T.tomorrow]);
  }, [lesson]);

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-b from-violet-200 to-amber-100 px-4 py-8 short:flex-row short:gap-10">
      {!!lesson && !reduce && <Confetti count={all ? 90 : 48} />}
      <div className="flex items-end">
        <Mascot size={170} mood="cheer" className={`short:h-32 short:w-32 ${reduce ? "" : "animate-bob"}`} />
        <MyFriendFace size={120} className={`-ml-4 h-28 w-28 drop-shadow ${reduce ? "" : "animate-bob [animation-delay:200ms]"}`} />
      </div>
      <div className="flex flex-col items-center gap-5">
        <h1 className="text-center text-4xl font-extrabold text-balance text-slate-700 sm:text-5xl">{all ? "Bé sẵn sàng vào lớp 1!" : place ? "Xong bài hôm nay!" : "12 tuần vào lớp 1"}</h1>
        {place && (
          <p className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xl font-extrabold text-violet-700 shadow">
            <Icon3D e={all ? "🏆" : WEEKS[place.week - 1].icon} /> {all ? "Đủ 12 tuần" : `Tuần ${place.week} · ngày ${place.day}`}
          </p>
        )}
        {ride && place && (
          <ol className="flex flex-wrap justify-center gap-3" aria-label="Các phần của bài">
            {ride.stops.map((s, i) => (
              <li key={i} className="flex flex-col items-center gap-1 rounded-2xl bg-white px-3 py-2 shadow-md">
                <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
                  <Icon3D e={getGame(s.id)?.icon ?? "⭐"} />
                </span>
                <span className="text-sm leading-none" aria-label={ui.stars(ride.stars[i] ?? 0)}>
                  {"⭐".repeat(Math.max(1, ride.stars[i] ?? 0))}
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="flex items-center gap-5">
          <Link
            href="/roadmap"
            aria-label="Đường đến lớp 1"
            onClick={() => playSfx("tap")}
            className="kid-btn grid h-20 w-20 place-items-center rounded-full bg-white text-4xl shadow-lg"
          >
            <Icon3D e="🗺️" />
          </Link>
          <Link href="/" aria-label={ui.home} onClick={() => playSfx("tap")} className={`kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg ${reduce ? "" : "animate-bob"}`}>
            <Icon3D e="🏠" />
          </Link>
        </div>
      </div>
    </div>
  );
}
