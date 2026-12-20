"use client";

import { Icon3D } from "./Icon3D";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { getGame } from "@/game-engine/registry";
import { buildTrip, startTrip, todaysTrip, useTrip } from "@/game-engine/trip";
import { useI18n, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { usePremium } from "@/services/premium/premium";
import { TRIP } from "@/services/comeback/lines";

const noop = () => () => {};
/** Today's date (day precision), only on the device. */
const useDay = () => useSyncExternalStore(noop, () => new Date().toDateString(), () => null);

/**
 * "Chuyến tàu hôm nay": the big button at the top of the home screen. One tap
 * and the child rides through today's stops, one game after another, to the
 * finish (trip.ts). Shows how far the ride has gone, and a tick once it is done.
 */
export function TripCard({ reducedMotion }: { reducedMotion: boolean }) {
  const day = useDay();
  const settings = useSettings();
  const premium = usePremium();
  const router = useRouter();
  const { t, lang } = useI18n();
  const stored = useTrip(settings.child.id);
  if (!day) return null;
  const now = new Date(day);
  const unlocked = !!premium?.unlocked;
  const trip = todaysTrip(stored, now);
  const stops = trip?.stops ?? buildTrip(now, settings.child.age, (p) => !!p.free || unlocked, unlocked, lang);
  const at = trip?.at ?? 0;
  const done = at >= stops.length;
  const en = lang === "en";

  const ride = () => {
    unlockAudio();
    playSfx("whoosh");
    const live = trip && !done ? trip : startTrip(settings.child.id, stops);
    void speakParts(t.line(live.at === 0 ? TRIP.start : TRIP.next));
    router.push(live.stops[live.at].href);
  };

  return (
    <section aria-label={en ? "Today's train ride" : "Chuyến tàu hôm nay"}>
      <button
        type="button"
        onClick={ride}
        className="kid-card theme-frame theme-border relative flex w-full flex-col gap-2 rounded-[2rem] border-4 border-white bg-gradient-to-br from-sky-100 to-amber-100 px-3 pt-4 pb-3 text-left shadow-lg min-[400px]:px-4 sm:gap-3 sm:px-6 sm:pt-5 sm:pb-4"
      >
        <span className="flex items-center gap-3 sm:gap-4">
          <span className={`text-5xl leading-none drop-shadow-sm min-[400px]:text-6xl sm:text-7xl ${reducedMotion ? "" : "animate-bob"}`} aria-hidden>
            <Icon3D e="🚂" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-extrabold tracking-wide text-slate-500 uppercase min-[400px]:text-sm sm:text-base">
              {done ? (en ? "Done for today ✅" : "Hôm nay đã về đích ✅") : en ? `${stops.length} stops · about 15 minutes` : `${stops.length} trạm · khoảng 15 phút`}
            </span>
            <span className="text-xl leading-tight font-extrabold text-slate-700 min-[400px]:text-2xl sm:text-3xl">
              {done ? (en ? "Ride again" : "Đi lại chuyến tàu") : at > 0 ? (en ? "Keep riding" : "Đi tiếp chuyến tàu") : en ? "Today's train ride" : "Chuyến tàu hôm nay"}
            </span>
          </span>
          <span
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-full bg-orange-400 text-3xl text-white shadow-md min-[400px]:h-16 min-[400px]:w-16 sm:h-20 sm:w-20 sm:text-4xl ${done || reducedMotion ? "" : "animate-bob"}`}
            aria-hidden
          >
            {done ? "🔁" : "▶"}
          </span>
        </span>
        {/* The stops, as wagons. */}
        <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-hidden>
          {stops.map((s, i) => (
            <li
              key={i}
              className={`grid size-10 place-items-center rounded-xl bg-white text-2xl shadow-sm sm:size-12 sm:text-3xl ${i < at ? "opacity-50" : ""} ${i === at && !done ? "ring-4 ring-orange-400" : ""}`}
            >
              <Icon3D e={i < at ? "✅" : (getGame(s.id)?.icon ?? "⭐")} />
            </li>
          ))}
          <li className="text-2xl sm:text-3xl">
            <Icon3D e="🏁" />
          </li>
        </ol>
      </button>
    </section>
  );
}
