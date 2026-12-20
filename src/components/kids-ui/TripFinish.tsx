"use client";

import { Icon3D } from "./Icon3D";
import Link from "next/link";
import { useEffect } from "react";
import { getGame } from "@/game-engine/registry";
import { todaysTrip, useTrip } from "@/game-engine/trip";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { TRIP } from "@/services/comeback/lines";
import { Mascot } from "./Mascot";
import { MyFriendFace } from "./Avatar";
import { Confetti } from "./Confetti";

/**
 * The finish line of today's train ride: every stop with its stars, Gấu Nhỏ
 * cheering, and a clear end (home), so the ride stops on a happy note instead
 * of rolling on to the next thing.
 */
export function TripFinish() {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const { t, ui, lang } = useI18n();
  const stored = useTrip(settings.child.id);
  const trip = stored ? todaysTrip(stored, new Date()) : null;
  const done = !!trip && trip.at >= trip.stops.length;

  useEffect(() => {
    if (!done) return;
    playSfx("tada");
    void speakParts([...t.line(TRIP.done), ...t.line(TRIP.tomorrow)]);
    // Once, when the finish opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-b from-sky-200 to-amber-100 px-4 py-8 short:flex-row short:gap-10">
      {done && !reduce && <Confetti count={48} />}
      <div className="flex items-end">
        <Mascot size={170} mood="cheer" className={`short:h-32 short:w-32 ${reduce ? "" : "animate-bob"}`} />
        <MyFriendFace size={120} className={`-ml-4 h-28 w-28 drop-shadow ${reduce ? "" : "animate-bob [animation-delay:200ms]"}`} />
      </div>
      <div className="flex flex-col items-center gap-5">
        <h1 className="text-center text-4xl font-extrabold text-slate-700 sm:text-5xl">
          🏁 {done ? (lang === "en" ? "We made it!" : "Về đích rồi!") : lang === "en" ? "Today's train ride" : "Chuyến tàu hôm nay"}
        </h1>
        {trip && (
          <ol className="flex flex-wrap justify-center gap-3" aria-label={lang === "en" ? "Stops" : "Các trạm"}>
            {trip.stops.map((s, i) => {
              const g = getGame(s.id);
              return (
                <li key={i} className="flex flex-col items-center gap-1 rounded-2xl bg-white px-3 py-2 shadow-md">
                  <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
                    <Icon3D e={g?.icon ?? "⭐"} />
                  </span>
                  <span className="text-sm leading-none" aria-label={ui.stars(trip.stars[i] ?? 0)}>
                    {i < trip.at ? "⭐".repeat(Math.max(1, trip.stars[i] ?? 0)) : "·"}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        <Link
          href="/"
          aria-label={ui.home}
          onClick={() => playSfx("tap")}
          className={`kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg ${reduce ? "" : "animate-bob"}`}
        >
          <Icon3D e="🏠" />
        </Link>
      </div>
    </div>
  );
}
