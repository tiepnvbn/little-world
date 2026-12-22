"use client";

import { Icon3D } from "./Icon3D";
import { useEffect, useState } from "react";
import { getGame } from "@/game-engine/registry";
import type { Trip } from "@/game-engine/trip";

/** After this long at one stop, a "go on" button shows (games that never end, a stop the child doesn't like). */
export const SKIP_AFTER_MS = 75_000;

/**
 * The train ride in a game's header: the stops as small icons, the one being
 * played ringed, and after a while a ⏭ button to go on to the next stop.
 * On a narrow phone only the current stop shows, so the ⏭ button still fits.
 */
export function TripStrip({
  trip,
  at,
  onSkip,
  label,
  reducedMotion,
  icon = "🚂",
  skipAfter = SKIP_AFTER_MS,
}: {
  trip: Trip;
  at: number;
  onSkip?: () => void;
  label: string;
  reducedMotion: boolean;
  /** The ride's picture: the train, or a school bag for a lesson. */
  icon?: string;
  skipAfter?: number;
}) {
  const [canSkip, setCanSkip] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setCanSkip(true), skipAfter);
    return () => clearTimeout(id);
  }, [skipAfter]);
  return (
    <div className="flex items-center gap-1.5" aria-label={`${label} ${at + 1}/${trip.stops.length}`}>
      <span className="text-lg leading-none max-[400px]:hidden sm:text-xl" aria-hidden>
        <Icon3D e={icon} />
      </span>
      <ol className="flex items-center gap-1" aria-hidden>
        {trip.stops.map((s, i) => (
          <li
            key={i}
            className={`grid place-items-center rounded-full leading-none ${
              i === at ? "size-7 bg-white text-base shadow ring-2 ring-amber-400 sm:size-8 sm:text-lg" : "size-5 text-xs max-[400px]:hidden sm:size-6 sm:text-sm"
            } ${i < at ? "opacity-90" : i > at ? "opacity-40 grayscale" : ""}`}
          >
            <Icon3D e={i < at ? "✅" : (getGame(s.id)?.icon ?? "⭐")} />
          </li>
        ))}
        <li className="text-xs opacity-50 max-[400px]:hidden sm:text-sm"><Icon3D e="🏁" /></li>
      </ol>
      {canSkip && onSkip && (
        <button
          type="button"
          onClick={onSkip}
          aria-label={label}
          className={`kid-btn ml-1 grid h-9 shrink-0 place-items-center rounded-full bg-amber-400 px-3 text-lg text-white shadow ${reducedMotion ? "" : "animate-bob"}`}
        >
          <Icon3D e="⏭" />
        </button>
      )}
    </div>
  );
}
