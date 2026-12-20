"use client";

import Link from "next/link";
import { PlaceArt } from "./PlaceArt";
import { useState } from "react";
import { LAYERS, PLACES, layerHref, placeTitle, type Layer, type Place } from "@/game-engine/world";
import { getGame } from "@/game-engine/registry";
import { useI18n } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { usePremium } from "@/services/premium/premium";
import { useProgress, type ProgressMap } from "@/game-engine/progress";
import { useSettings } from "@/game-engine/settings";
import { MyFriendFace } from "./Avatar";
import { recentId, useLastVisit } from "@/game-engine/lastVisit";
import { useMinuteClock } from "@/game-engine/session";
import { Icon3D } from "./Icon3D";

/** The place the child played in last, where their character stands on the map. */
export function lastPlace(progress: ProgressMap): string | undefined {
  let best: { id: string; at: string } | undefined;
  for (const pl of PLACES) {
    for (const l of LAYERS) {
      const at = pl[l] ? progress[pl[l]!]?.lastPlayedAt : undefined;
      if (at && (!best || at > best.at)) best = { id: pl.id, at };
    }
  }
  return best?.id;
}

const LAYER_ICON: Record<Layer, string> = { learn: "👂", find: "🔎", play: "🎭" };

/**
 * "Thế giới của bé": the places a child knows, as a small map. Tapping a place
 * opens its layers (learn the words, find it, pretend play). Places that are
 * not built yet are shown greyed with a "soon" tag.
 */
export function WorldMap({ reducedMotion }: { reducedMotion: boolean }) {
  const { t, ui, mode } = useI18n();
  const [open, setOpen] = useState<Place | null>(null);
  const premium = usePremium();
  const here = lastPlace(useProgress(useSettings().child.id));
  const minute = useMinuteClock();
  const recent = recentId(useLastVisit(), minute * 60000);
  const justHere = (pl: Place) => !!recent && LAYERS.some((l) => pl[l] === recent);
  const locked = (pl: Place) => !pl.free && !pl.soon && premium?.unlocked !== true;

  const choose = (pl: Place) => {
    unlockAudio();
    if (pl.soon) {
      playSfx("tap");
      void speakParts([...t.placeTitle(pl), ...t.placeSoon]);
      return;
    }
    playSfx("whoosh");
    setOpen(pl);
    void speakParts(t.placeTitle(pl));
  };

  const layerLabel = (l: Layer) => (l === "learn" ? ui.learnMode : l === "find" ? ui.findMode : ui.playMode);

  return (
    <section aria-label={ui.world} className="flex flex-col gap-3">
      <h2 className="theme-ink flex items-center gap-2 text-xl font-extrabold text-slate-600 sm:text-2xl">
        <span aria-hidden><Icon3D e="🗺️" /></span> {ui.world}
      </h2>
      <div className="theme-frame theme-map theme-border relative rounded-[2rem] border-4 border-white bg-[radial-gradient(circle_at_15%_20%,#DFF5D8_0,transparent_40%),radial-gradient(circle_at_85%_80%,#D7EEFF_0,transparent_45%),linear-gradient(135deg,#EAF7E1,#F4FBEA)] p-3 shadow-lg sm:p-5">
        <ul className="grid grid-cols-3 gap-3 sm:gap-5 lg:landscape:grid-cols-6">
          {PLACES.map((pl) => (
            <li key={pl.id}>
              <button
                type="button"
                onClick={() => choose(pl)}
                aria-label={placeTitle(pl, mode)}
                className={`kid-card theme-round theme-border @container relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-full border-4 border-white shadow-md ${
                  pl.soon ? "opacity-55 grayscale-[60%]" : ""
                }`}
                style={{ background: pl.theme.bg, ...(justHere(pl) ? { borderColor: pl.theme.accent, borderWidth: 6 } : {}) }}
              >
                {justHere(pl) && (
                  <span className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 rounded-full border-2 border-white px-2 py-0.5 text-xs font-black whitespace-nowrap text-white shadow-md sm:text-sm" style={{ background: pl.theme.accent }}>
                    👋 {ui.justPlayed}
                  </span>
                )}
                <PlaceArt place={pl} className="h-[58%] w-[58%]" />
                <span className="px-1 text-center text-[clamp(0.75rem,10cqw,1.35rem)] leading-tight font-extrabold text-slate-700">
                  {placeTitle(pl, mode)}
                </span>
                {locked(pl) && (
                  <span className="absolute -top-1 right-1 text-xl sm:text-2xl" aria-hidden>
                    <Icon3D e="🔒" />
                  </span>
                )}
                {here === pl.id && (
                  <span className={`absolute -top-2 -left-1 drop-shadow-md ${reducedMotion ? "" : "animate-bob"}`} aria-hidden>
                    <MyFriendFace size={64} className="size-12 sm:size-16" />
                  </span>
                )}
                {pl.soon && (
                  <span className="absolute -top-1 right-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-500 shadow-sm sm:text-sm">
                    {ui.soon}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal
          aria-label={placeTitle(open, mode)}
          onClick={() => setOpen(null)}
        >
          <div
            className={`flex w-full max-w-2xl flex-col items-center gap-4 rounded-[2rem] border-4 border-white p-5 shadow-2xl sm:p-7 ${reducedMotion ? "" : "animate-bounce-in"}`}
            style={{ background: open.theme.bg }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center gap-3">
              <PlaceArt place={open} className="h-16 w-16 sm:h-20 sm:w-20" />
              <h3 className="flex-1 text-2xl font-extrabold text-slate-700 sm:text-3xl">{placeTitle(open, mode)}</h3>
              <button
                type="button"
                aria-label={ui.close}
                onClick={() => {
                  playSfx("tap");
                  setOpen(null);
                }}
                className="kid-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md"
              >
                <Icon3D e="✖️" />
              </button>
            </div>
            <div className="grid w-full grid-cols-3 gap-3 sm:gap-4">
              {LAYERS.map((l) => {
                const href = layerHref(open, l);
                const game = open[l] ? getGame(open[l]!) : undefined;
                if (!href || !game) return <div key={l} />;
                return (
                  <Link
                    key={l}
                    href={href}
                    onClick={() => {
                      unlockAudio();
                      playSfx("pop");
                    }}
                    className="kid-card flex aspect-square flex-col items-center justify-center gap-1 rounded-[1.5rem] border-4 border-white bg-white shadow-lg"
                  >
                    <span className="relative text-5xl sm:text-6xl" aria-hidden>
                      <Icon3D e={(l === "play" ? game.icon : LAYER_ICON[l]) ?? ""} />
                      {locked(open) && <span className="absolute -right-3 -bottom-1 text-2xl"><Icon3D e="🔒" /></span>}
                    </span>
                    <span className="text-center text-base leading-tight font-extrabold text-slate-700 sm:text-xl">{layerLabel(l)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
