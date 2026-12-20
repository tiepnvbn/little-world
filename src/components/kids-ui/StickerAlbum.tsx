"use client";

import Link from "next/link";
import { useEffect } from "react";
import { GAMES, gameTitle } from "@/game-engine/registry";
import { useProgress, type ProgressMap } from "@/game-engine/progress";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { isStaged, stagePath, stickerFor } from "@/game-engine/stages";
import { playSfx, speakParts } from "@/game-engine/audio";
import type { AgeGroup } from "@/game-engine/types";
import { SoundToggle } from "./SoundToggle";
import { useAppTheme } from "./Seasonal";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const STAGED = GAMES.filter(isStaged);

/** Stickers earned and still to win, over every staged game, for the child's age. */
export function albumCount(progress: ProgressMap, age: AgeGroup) {
  const slots = stagePath(age).length;
  let got = 0;
  for (const g of STAGED) got += Math.min(slots, progress[g.id]?.stagesCleared ?? 0);
  return { got, total: slots * STAGED.length };
}

/** The child's sticker album: one row per game, a sticker for each stage cleared. */
export function StickerAlbum() {
  const settings = useSettings();
  const progress = useProgress(settings.child.id);
  const reduce = useReducedMotion();
  const { theme } = useAppTheme();
  const { t, ui, lang } = useI18n();
  const age = settings.child.age;
  const slots = stagePath(age).length;
  const { got, total } = albumCount(progress, age);

  useEffect(() => {
    const t1 = setTimeout(() => void speakParts(t.albumIntro), 400);
    return () => clearTimeout(t1);
  }, [t]);

  // Games with stickers first, then the rest in their usual order.
  const games = [...STAGED].sort((a, b) => (progress[b.id]?.stagesCleared ?? 0) - (progress[a.id]?.stagesCleared ?? 0));

  return (
    <div className="min-h-dvh" style={{ background: theme.bg }}>
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <Link
          href="/"
          aria-label={ui.home}
          onClick={() => playSfx("tap")}
          className="kid-btn grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl"
        >
          <Icon3D e="🏠" />
        </Link>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="theme-ink truncate text-2xl font-extrabold text-slate-700 sm:text-3xl">📒 {ui.album}</h1>
          <p className="text-lg font-bold text-amber-700">{ui.albumCount(got, total)}</p>
        </div>
        <SoundToggle className="shrink-0" />
      </header>
      <main className="mx-auto grid max-w-5xl gap-3 px-4 py-5 sm:grid-cols-2 sm:gap-4 sm:px-8 lg:grid-cols-3">
        {games.map((g) => {
          const cleared = Math.min(slots, progress[g.id]?.stagesCleared ?? 0);
          return (
            <Link
              key={g.id}
              href={`/games/${g.id}`}
              onClick={() => playSfx("tap")}
              className="kid-btn theme-frame relative flex flex-col gap-2 rounded-3xl bg-white p-3 pt-4 shadow-md"
              style={{ boxShadow: cleared === slots ? `0 0 0 3px ${g.theme.accent}` : undefined }}
            >
              <span className="flex items-center gap-2 text-lg font-extrabold text-slate-700">
                <span className="text-2xl" aria-hidden>
                  <Icon3D e={g.icon} />
                </span>
                <span className="truncate">{gameTitle(g, lang)}</span>
              </span>
              <span className="flex gap-2" aria-label={ui.albumCount(cleared, slots)}>
                {Array.from({ length: slots }, (_, i) => (
                  <span
                    key={i}
                    className={`grid aspect-square flex-1 place-items-center rounded-2xl text-[clamp(26px,7vw,40px)] leading-none ${
                      i < cleared ? `bg-amber-50 ${reduce ? "" : "animate-pop"}` : "border-2 border-dashed border-slate-200 text-xl font-black text-slate-300"
                    }`}
                    aria-hidden
                  >
                    {i < cleared ? stickerFor(g.id, i) : "?"}
                  </span>
                ))}
              </span>
            </Link>
          );
        })}
      </main>
    </div>
  );
}
