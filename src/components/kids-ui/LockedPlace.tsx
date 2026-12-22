"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getGame, gameTitle } from "@/game-engine/registry";
import { placeOfGame, placeTitle } from "@/game-engine/world";
import { useI18n } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { Mascot } from "./Mascot";
import { ParentGate } from "./ParentGate";
import { UnlockSheet } from "./UnlockSheet";
import { Icon3D } from "./Icon3D";

/**
 * Shown to the child instead of a lesson from a place that is not unlocked:
 * a friendly "ask Mum or Dad" (spoken), a way home, and the parent gate that
 * leads to the unlock sheet. Never a price or a buy button in front of a child.
 */
export function LockedPlace({ gameId, title, icon }: { gameId: string; /** Named after something bigger than the game, e.g. the path it is a step of. */ title?: string; icon?: string }) {
  const { t, ui, mode, lang } = useI18n();
  const [parents, setParents] = useState(false);
  const game = getGame(gameId)!;
  const place = placeOfGame(gameId);

  useEffect(() => {
    const timer = setTimeout(() => void speakParts(t.placeLocked), 400);
    return () => clearTimeout(timer);
  }, [t]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center" style={{ background: place?.theme.bg ?? game.theme.bg }}>
      <div className="relative">
        <span className="text-8xl" aria-hidden>
          <Icon3D e={icon ?? place?.icon ?? game.icon} />
        </span>
        <span className="absolute -right-3 -bottom-2 text-5xl" aria-hidden>
          <Icon3D e="🔒" />
        </span>
      </div>
      <h1 className="text-2xl font-extrabold text-slate-700 sm:text-3xl">{title ?? (place ? placeTitle(place, mode) : gameTitle(game, lang))}</h1>
      <button type="button" onClick={() => void speakParts(t.placeLocked)} className="kid-btn flex items-center gap-3 rounded-3xl bg-white px-5 py-3 shadow-md">
        <Mascot size={56} className="h-14 w-14" />
        <span className="text-lg font-bold text-slate-600 sm:text-xl">{lang === "en" ? "Ask Mum or Dad to open this place!" : "Bé nhờ bố mẹ mở nơi này nhé!"}</span>
      </button>
      <Link
        href="/"
        aria-label={ui.home}
        onClick={() => playSfx("tap")}
        className="kid-btn grid h-16 w-16 place-items-center rounded-full bg-white text-3xl shadow-md"
      >
        <Icon3D e="🏠" />
      </Link>
      <div className="fixed right-4 bottom-4">
        <ParentGate onOpen={() => setParents(true)} />
      </div>
      {parents && <UnlockSheet onClose={() => setParents(false)} />}
    </div>
  );
}
