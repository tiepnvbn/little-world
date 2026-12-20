"use client";

import { useSyncExternalStore } from "react";
import { useI18n, useSettings } from "@/game-engine/settings";
import { activeTheme, type AppTheme } from "@/game-engine/themes";
import { dayKey } from "@/services/parent/activity";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const noop = () => () => {};
/** Today's date, only on the device (the server's clock and time zone differ). */
const useTodayKey = () => useSyncExternalStore(noop, () => dayKey(), () => null);

/** The look to show now: a holiday's by itself, unless the parent switched back. */
export function useAppTheme() {
  const { theme, seasonal, skipSeason, holidayPick } = useSettings();
  const today = useTodayKey();
  let date: Date | null = null;
  if (today) {
    const [y, m, d] = today.split("-").map(Number);
    date = new Date(y, m - 1, d);
  }
  return activeTheme({ theme, seasonal, skipSeason, holidayPick }, date);
}

// Fixed spots so every render places the decorations the same way.
const SPOTS = [
  [6, 0, 1.6],
  [18, 3.2, 1.2],
  [31, 1.4, 2],
  [44, 5.1, 1.4],
  [57, 2.3, 1.8],
  [69, 6.4, 1.2],
  [81, 0.8, 1.6],
  [92, 4.2, 1.3],
  [12, 7.3, 1.1],
  [50, 8.6, 1.5],
  [75, 9.8, 1.2],
  [37, 10.9, 1.7],
] as const;

/** Snow, petals, lanterns or balloons drifting behind the home screen. */
export function SeasonDecor({ theme, reducedMotion }: { theme: AppTheme; reducedMotion: boolean }) {
  if (!theme.deco.length) return null;
  const count = theme.greeting ? SPOTS.length : 7;
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {SPOTS.slice(0, count).map(([left, delay, size], i) => (
        <span
          key={i}
          className={reducedMotion ? "absolute opacity-60" : `season-deco season-${theme.motion}`}
          style={{
            left: `${left}%`,
            top: reducedMotion || theme.motion === "twinkle" ? `${(i * 41) % 92}%` : undefined,
            fontSize: `${size}rem`,
            animationDelay: `${-delay * 1.3}s`,
            animationDuration: theme.motion === "twinkle" ? `${3 + (i % 4)}s` : `${11 + (i % 5) * 2}s`,
          }}
        >
          {theme.deco[i % theme.deco.length]}
        </span>
      ))}
    </div>
  );
}

/** A holiday wish under the header ("Giáng sinh vui vẻ!"). */
export function SeasonGreeting({ theme }: { theme: AppTheme }) {
  const { lang } = useI18n();
  if (!theme.greeting) return null;
  return (
    <p className="flex items-center justify-center gap-2 self-center rounded-full border-4 border-white bg-white/80 px-5 py-2 text-center text-lg font-extrabold text-slate-700 shadow-md sm:text-2xl short:py-1 short:text-lg">
      <span aria-hidden><Icon3D e={theme.icon} /></span>
      {lang === "en" ? theme.greeting.en : theme.greeting.vi}
      <span aria-hidden><Icon3D e={theme.icon} /></span>
    </p>
  );
}
