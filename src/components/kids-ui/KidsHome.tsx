"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORY_LABELS, GAMES, isRecommended, sortForAge } from "@/game-engine/registry";
import { useProgress } from "@/game-engine/progress";
import { useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speak, speakParts, unlockAudio } from "@/game-engine/audio";
import { useNameRecording } from "@/services/storage/name-recording";
import { greetingParts } from "@/voice/greeting";
import { P } from "@/voice/phrases";
import { preloadAllGames } from "@/game-engine/loaders";
import { Mascot } from "./Mascot";
import { SoundToggle } from "./SoundToggle";
import { ParentGate } from "./ParentGate";
import { SettingsSheet } from "./SettingsSheet";

export function KidsHome() {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const progress = useProgress(settings.child.id);
  const nameRecording = useNameRecording(settings.child.id);
  const [showSettings, setShowSettings] = useState(false);
  const age = settings.child.age;
  const games = sortForAge(GAMES, age);

  useEffect(() => {
    // Warm game chunks so they are cached for offline play.
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(preloadAllGames) : window.setTimeout(preloadAllGames, 1500);
    return () => {
      if (!w.requestIdleCallback) clearTimeout(id);
    };
  }, []);

  const greet = () => {
    unlockAudio();
    playSfx("pop");
    void speakParts(greetingParts(settings.child.nickname, nameRecording));
  };

  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_20%_0%,#FFF1C9_0,transparent_45%),radial-gradient(circle_at_100%_30%,#DDEBFF_0,transparent_40%),linear-gradient(#FFF8EE,#FDEFF6)]">
      <header className="mx-auto flex max-w-7xl 2xl:max-w-[96rem] items-center gap-3 px-4 pt-4 sm:px-8 sm:pt-6 short:pt-2">
        <button type="button" onClick={greet} aria-label="Gấu Nhỏ chào bé" className="kid-btn shrink-0">
          <Mascot size={96} className={`h-18 w-18 sm:h-24 sm:w-24 short:h-16 short:w-16 ${reduce ? "" : "animate-bob"}`} />
        </button>
        <button
          type="button"
          onClick={greet}
          className="relative min-w-0 flex-1 rounded-3xl bg-white px-4 py-2.5 text-left text-lg leading-snug font-extrabold text-slate-700 shadow-md sm:px-5 sm:py-3 sm:text-2xl short:py-2 short:text-xl"
        >
          <span className="absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white" aria-hidden />
          Chào {settings.child.nickname}! Hôm nay mình chơi gì nào?
        </button>
        <SoundToggle className="shrink-0" />
      </header>

      <main className="mx-auto max-w-7xl 2xl:max-w-[96rem] px-4 py-5 sm:px-8 sm:py-6 short:py-3">
        {/* 2 columns held upright, 3 sideways, all 5 in one row on wide screens. */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 landscape:grid-cols-3 lg:portrait:grid-cols-3 lg:landscape:grid-cols-5 short:gap-4">
          {games.map((g) => {
            const rec = isRecommended(g, age);
            const inProgress = progress[g.id]?.savedState != null;
            return (
              <li key={g.id}>
                <Link
                  href={`/games/${g.id}`}
                  onClick={() => {
                    unlockAudio();
                    playSfx("pop");
                    void speak(P.gameTitle(g.title));
                  }}
                  className="kid-card @container relative flex aspect-square flex-col items-center justify-center gap-1 rounded-[1.75rem] border-4 border-white px-2 pt-7 pb-3 shadow-lg sm:aspect-[5/4] sm:gap-2 sm:rounded-[2rem] lg:landscape:aspect-[4/5] short:aspect-[5/4]"
                  style={{ background: g.theme.bg }}
                >
                  <span className="text-[clamp(2.5rem,34cqw,7rem)] leading-none drop-shadow-sm" aria-hidden>
                    {g.icon}
                  </span>
                  <span className="text-center text-[clamp(1rem,9cqw,1.75rem)] leading-tight font-extrabold text-slate-700">{g.title}</span>
                  <span className="flex gap-1 text-base sm:text-lg" aria-hidden>
                    {g.categories.map((c) => (
                      <span key={c} title={CATEGORY_LABELS[c].label}>
                        {CATEGORY_LABELS[c].icon}
                      </span>
                    ))}
                  </span>
                  {rec && (
                    <span
                      className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white @[13rem]:top-3 @[13rem]:left-3 @[13rem]:py-1 @[13rem]:text-sm"
                      style={{ background: g.theme.accent }}
                    >
                      ⭐<span className="hidden @[11rem]:inline"> Hợp với bé</span>
                    </span>
                  )}
                  {inProgress && (
                    <span className="absolute top-2 right-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold whitespace-nowrap text-slate-600 @[13rem]:top-3 @[13rem]:right-3 @[13rem]:py-1 @[13rem]:text-sm">
                      ▶<span className="hidden @[11rem]:inline"> Chơi tiếp</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </main>

      <footer className="mx-auto flex max-w-7xl 2xl:max-w-[96rem] justify-end px-4 pb-6 sm:px-8 short:pb-3">
        <ParentGate onOpen={() => setShowSettings(true)} />
      </footer>

      {showSettings && <SettingsSheet onClose={() => setShowSettings(false)} />}
    </div>
  );
}
