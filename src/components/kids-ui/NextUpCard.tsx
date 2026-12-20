"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gameTitle } from "@/game-engine/registry";
import { useI18n } from "@/game-engine/settings";
import { playSfx, speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import type { NextUp } from "@/game-engine/nextUp";
import { NEXT_UP } from "@/services/comeback/lines";
import { AUTO_SECONDS, CountdownFill, useCountdown } from "./countdown";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const REASON_ICON = { continue: "▶", practice: "💪", new: "✨" } as const;

/**
 * "Chơi tiếp": the game picked from what the child played before (nextUp.ts).
 * When the app has just opened it says so and opens the game after a short
 * countdown; ✕ stays on the home screen. Later it is a plain card. While the
 * child scrolls or touches the page the countdown waits and starts over, so the
 * game only opens once they have stopped.
 */
export function NextUpCard({
  pick,
  auto,
  onAutoEnd,
  reducedMotion,
}: {
  pick: NextUp;
  auto: boolean;
  /** The countdown ran out or was stopped: it does not start again on this visit. */
  onAutoEnd?: () => void;
  reducedMotion: boolean;
}) {
  const { t, ui, lang } = useI18n();
  const router = useRouter();
  const { game, reason } = pick;
  const go = () => {
    unlockAudio();
    playSfx("whoosh");
    stopSpeech();
    onAutoEnd?.();
    router.push(`/games/${game.id}`);
  };
  const [left, stop] = useCountdown(auto ? AUTO_SECONDS.open : null, go, { holdWhileBusy: true });
  const said = useRef(false);
  useEffect(() => {
    if (!auto || said.current) return;
    said.current = true;
    void speakParts([...t.line(NEXT_UP[reason]), ...t.gameTitle(game)]);
  }, [auto, reason, game, t]);
  const label = { continue: ui.continue, practice: ui.upPractice, new: ui.upNew }[reason];

  return (
    <section aria-label={label} className="relative">
      <button
        type="button"
        onClick={go}
        className={`kid-card relative flex w-full items-center gap-3 overflow-hidden rounded-[2rem] border-4 border-white px-3 py-3 min-[400px]:gap-4 min-[400px]:px-4 text-left shadow-lg sm:gap-6 sm:px-6 sm:py-4 ${left != null && !reducedMotion ? "animate-bob" : ""}`}
        style={{ background: game.theme.bg }}
      >
        <CountdownFill left={left} from={AUTO_SECONDS.open} />
        <span className="relative text-5xl leading-none drop-shadow-sm min-[400px]:text-6xl sm:text-7xl" aria-hidden>
          <Icon3D e={game.icon} />
        </span>
        <span className="relative flex min-w-0 flex-1 flex-col">
          <span className="truncate text-xs font-extrabold tracking-wide text-slate-500 uppercase min-[400px]:text-sm sm:text-base">
            {REASON_ICON[reason]} {label}
          </span>
          <span className="line-clamp-2 text-xl leading-tight font-extrabold break-words text-slate-700 min-[400px]:text-2xl sm:text-3xl">{gameTitle(game, lang)}</span>
        </span>
        <span
          className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl min-[400px]:h-16 min-[400px]:w-16 min-[400px]:text-3xl font-black text-white shadow-md sm:h-20 sm:w-20 sm:text-4xl"
          style={{ background: game.theme.accent }}
          aria-hidden
        >
          {left != null ? left : "▶"}
        </span>
      </button>
      {left != null && (
        <button
          type="button"
          onClick={() => {
            playSfx("tap");
            stopSpeech();
            stop();
            onAutoEnd?.();
          }}
          aria-label={ui.stayHome}
          className="kid-btn absolute -top-3 -right-2 z-10 grid size-11 place-items-center rounded-full bg-white text-xl font-black text-slate-500 shadow-md"
        >
          ✕
        </button>
      )}
    </section>
  );
}
