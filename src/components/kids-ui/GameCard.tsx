"use client";

import Link from "next/link";
import { gameTitle, isBestAge, isRecommended } from "@/game-engine/registry";
import type { GameDefinition } from "@/game-engine/types";
import type { GameProgress } from "@/game-engine/progress";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { TONE_COLOR, cardStatus } from "@/game-engine/cardStatus";
import { isStaged } from "@/game-engine/stages";
import { isGameFree } from "@/game-engine/world";
import { setCameFrom } from "@/game-engine/journey";
import { usePremium } from "@/services/premium/premium";
import { Icon3D } from "./Icon3D";

export const toneLabels = (lang: "vi" | "en") =>
  lang === "en" ? { perfect: "Perfect", good: "Good", try: "Try again" } : { perfect: "Hoàn hảo", good: "Tốt", try: "Thử lại nhé" };

const SHAPE = {
  // In the long list of every game.
  list: { card: "@container aspect-square rounded-[1.75rem] pt-7 pb-3 sm:aspect-[5/4] sm:gap-2 sm:rounded-[2rem] lg:landscape:aspect-[4/5] short:aspect-[5/4]", icon: "text-[clamp(2.5rem,34cqw,7rem)]", title: "text-[clamp(1rem,9cqw,1.75rem)]" },
  // Fills its cell of a page of six, whatever the screen.
  page: { card: "[container-type:size] h-full w-full rounded-[1.75rem] py-2", icon: "text-[clamp(2rem,min(40cqw,46cqh),9rem)]", title: "text-[clamp(1rem,min(10cqw,15cqh),1.9rem)]" },
};

/** A game to pick: its picture, name, how far the child has come, and whether it is new or was just played. */
export function GameCard({ game: g, progress: p, recent, fresh, shape }: { game: GameDefinition; progress?: GameProgress; recent: boolean; fresh?: boolean; shape: keyof typeof SHAPE }) {
  const { t, ui, lang, mode } = useI18n();
  const age = useSettings().child.age;
  const reduce = useReducedMotion();
  const premium = usePremium();
  const page = shape === "page";
  const best = !page && isRecommended(g, age) && isBestAge(g, age);
  const locked = premium != null && !premium.unlocked && !isGameFree(g.id);
  const status = cardStatus(p, age, isStaged(g));
  const ring = status.tone ? TONE_COLOR[status.tone] : status.played ? "#64748B" : null;
  return (
    <Link
      href={`/games/${g.id}`}
      onClick={() => {
        unlockAudio();
        playSfx("pop");
        setCameFrom("/play");
        void speakParts(t.gameTitle(g));
      }}
      className={`kid-card theme-frame theme-border relative flex flex-col items-center justify-center gap-1 border-4 border-white px-2 shadow-lg ${SHAPE[shape].card} ${!isRecommended(g, age) && !status.played ? "opacity-60 saturate-50" : ""} ${recent && !reduce ? "animate-recent" : ""}`}
      style={{
        background: g.theme.bg,
        // Played games get a ring in the colour of the last result; the one just played, a thick one.
        // Drawn as the card's own border, so it never reaches the next card.
        ...(ring ? { borderColor: ring, borderWidth: recent ? 7 : 5 } : {}),
        ...(recent ? { boxShadow: `0 0 0 3px #fff, 0 10px 28px -4px ${ring ?? "#64748B"}` } : {}),
      }}
      aria-label={[gameTitle(g, lang), fresh ? ui.newGame : "", status.percent != null ? `${status.percent}%` : "", status.tone ? toneLabels(lang)[status.tone] : "", recent ? ui.justPlayed : ""].filter(Boolean).join(", ")}
    >
      <span className={`leading-none drop-shadow-sm ${SHAPE[shape].icon}`} aria-hidden>
        <Icon3D e={g.icon} />
      </span>
      <span className={`text-center leading-tight font-extrabold text-slate-700 ${SHAPE[shape].title}`}>{gameTitle(g, lang)}</span>
      {mode === "bi" && <span className="-mt-1 text-center text-[clamp(0.75rem,6cqw,1.1rem)] leading-tight font-bold text-slate-500">{g.en.title}</span>}
      {status.percent != null && (
        // How much of the game is done: stages cleared, in the colour of the last result.
        <span className="flex w-4/5 max-w-60 items-center gap-1.5" aria-hidden>
          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/80 shadow-inner @[11rem]:h-3">
            <span className="block h-full rounded-full" style={{ width: `${Math.max(status.percent, 6)}%`, background: ring ?? "#64748B" }} />
          </span>
          <span className="text-xs font-black text-slate-600 @[11rem]:text-sm">{status.percent}%</span>
        </span>
      )}
      {best && (
        <span className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white @[13rem]:top-3 @[13rem]:left-3 @[13rem]:py-1 @[13rem]:text-sm" style={{ background: g.theme.accent }}>
          ⭐<span className="hidden @[11rem]:inline"> {ui.recommended}</span>
        </span>
      )}
      {locked && (
        <span className="absolute right-2 bottom-2 text-2xl @[13rem]:right-3 @[13rem]:bottom-3" aria-hidden>
          <Icon3D e="🔒" />
        </span>
      )}
      {(recent || fresh) && (
        // A ribbon over the top edge: the game the child just came back from, or one not opened yet.
        <span className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 rounded-full border-[3px] border-white px-3 py-0.5 text-sm font-black whitespace-nowrap text-white shadow-md" style={{ background: recent ? (ring ?? "#64748B") : "#16A34A" }} aria-hidden>
          {recent ? `👋 ${ui.justPlayed}` : `✨ ${ui.newGame}`}
        </span>
      )}
      {p?.savedState != null && (
        <span className="absolute top-2 right-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold whitespace-nowrap text-slate-600">
          ▶<span className="hidden @[11rem]:inline"> {ui.continue}</span>
        </span>
      )}
    </Link>
  );
}
