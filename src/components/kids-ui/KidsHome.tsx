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
      <header className="flex items-center gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <button type="button" onClick={greet} aria-label="Gấu Nhỏ chào bé" className="kid-btn shrink-0">
          <Mascot size={96} className={reduce ? "" : "animate-bob"} />
        </button>
        <button
          type="button"
          onClick={greet}
          className="relative min-w-0 flex-1 rounded-3xl bg-white px-5 py-3 text-left text-xl font-extrabold text-slate-700 shadow-md sm:text-2xl"
        >
          <span className="absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white" aria-hidden />
          Chào {settings.child.nickname}! Hôm nay mình chơi gì nào?
        </button>
        <SoundToggle className="shrink-0" />
      </header>

      <main className="px-4 py-6 sm:px-8">
        <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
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
                  className="kid-card relative flex aspect-[5/4] flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white p-4 shadow-lg"
                  style={{ background: g.theme.bg }}
                >
                  <span className="text-[clamp(3.5rem,11vw,7rem)] leading-none drop-shadow-sm" aria-hidden>
                    {g.icon}
                  </span>
                  <span className="text-center text-xl font-extrabold text-slate-700 sm:text-2xl">{g.title}</span>
                  <span className="flex gap-1 text-lg" aria-hidden>
                    {g.categories.map((c) => (
                      <span key={c} title={CATEGORY_LABELS[c].label}>
                        {CATEGORY_LABELS[c].icon}
                      </span>
                    ))}
                  </span>
                  {rec && (
                    <span
                      className="absolute top-3 left-3 rounded-full px-2 py-1 text-sm font-bold text-white"
                      style={{ background: g.theme.accent }}
                    >
                      ⭐ Hợp với bé
                    </span>
                  )}
                  {inProgress && (
                    <span className="absolute top-3 right-3 rounded-full bg-white px-2 py-1 text-sm font-bold text-slate-600">
                      ▶ Chơi tiếp
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </main>

      <footer className="flex justify-end px-4 pb-6 sm:px-8">
        <ParentGate onOpen={() => setShowSettings(true)} />
      </footer>

      {showSettings && <SettingsSheet onClose={() => setShowSettings(false)} />}
    </div>
  );
}
