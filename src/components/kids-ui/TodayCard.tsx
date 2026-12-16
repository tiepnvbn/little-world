"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { gameTitle } from "@/game-engine/registry";
import { placeTitle } from "@/game-engine/world";
import { todayPick } from "@/game-engine/today";
import { useI18n } from "@/game-engine/settings";
import type { AgeGroup } from "@/game-engine/types";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { usePremium } from "@/services/premium/premium";
import { dayKey } from "@/services/parent/activity";
import { PlaceArt } from "./PlaceArt";

const noop = () => () => {};
/** Today's date as a string, only on the device (the server's clock and time zone differ). */
const useToday = () => useSyncExternalStore(noop, () => dayKey(), () => null);

const LAYER_ICON = { learn: "👂", find: "🔎", play: "🎭" } as const;

/** "Hôm nay chơi gì?": one big suggestion at the top of the home screen. */
export function TodayCard({ age, reducedMotion }: { age: AgeGroup; reducedMotion: boolean }) {
  const today = useToday();
  const premium = usePremium();
  const { t, ui, lang } = useI18n();
  if (!today) return null;
  const [y, m, d] = today.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const pick = todayPick(date, age, (p) => !!p.free || !!premium?.unlocked, !!premium?.unlocked);

  const title = pick.kind === "place" ? placeTitle(pick.place, lang) : gameTitle(pick.game, lang);
  const sub = pick.kind === "place" ? `${LAYER_ICON[pick.layer]} ${{ learn: ui.learnMode, find: ui.findMode, play: ui.playMode }[pick.layer]}` : null;
  const theme = pick.kind === "place" ? pick.place.theme : pick.game.theme;

  return (
    <section aria-label={ui.today}>
      <Link
        href={pick.href}
        onClick={() => {
          unlockAudio();
          playSfx("pop");
          void speakParts(pick.kind === "place" ? t.placeTitle(pick.place) : t.gameTitle(pick.game));
        }}
        className="kid-card theme-frame theme-border relative flex items-center gap-4 rounded-[2rem] border-4 border-white px-4 pt-5 pb-3 shadow-lg sm:gap-6 sm:px-6 sm:pt-6 sm:pb-4"
        style={{ background: theme.bg }}
      >
        {pick.kind === "place" ? (
          <PlaceArt place={pick.place} className={`h-20 w-20 shrink-0 sm:h-24 sm:w-24 ${reducedMotion ? "" : "animate-bob"}`} />
        ) : (
          <span className={`text-6xl leading-none drop-shadow-sm sm:text-7xl ${reducedMotion ? "" : "animate-bob"}`} aria-hidden>
            {pick.game.icon}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-extrabold tracking-wide text-slate-500 uppercase sm:text-base">⭐ {ui.today}</span>
          <span className="truncate text-2xl font-extrabold text-slate-700 sm:text-3xl">{title}</span>
          {sub && <span className="text-base font-bold text-slate-600 sm:text-lg">{sub}</span>}
        </span>
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-3xl text-white shadow-md sm:h-20 sm:w-20 sm:text-4xl"
          style={{ background: theme.accent }}
          aria-hidden
        >
          ▶
        </span>
      </Link>
    </section>
  );
}
