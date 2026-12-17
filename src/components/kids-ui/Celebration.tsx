"use client";

import Link from "next/link";
import { Mascot } from "./Mascot";
import { Confetti } from "./Confetti";
import { MyFriendFace } from "./Avatar";
import { ItemPicture } from "@/games/dressup/ItemPicture";
import { ITEM_BY_ID } from "@/games/dressup/wardrobe";
import type { UiStrings } from "@/i18n/ui";
import { useEffect, useRef, useState } from "react";

export interface GameLink {
  icon: string;
  title: string;
  go: () => void;
}

/** Seconds before the next round (or, once a game is finished, the next game) starts by itself. */
const AUTO_SECONDS = 8;

/** Counts down from AUTO_SECONDS while `on`, then calls `go`; null when off. */
function useCountdown(on: boolean, go: () => void) {
  const [left, setLeft] = useState(on ? AUTO_SECONDS : null);
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    if (left == null) return;
    if (left <= 0) {
      goRef.current();
      return;
    }
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return left;
}

/** The countdown filling a button from the left. */
const Fill = ({ left }: { left: number | null }) =>
  left == null ? null : (
    <span className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${((AUTO_SECONDS - left) / AUTO_SECONDS) * 100}%`, transition: "width 1s linear" }} aria-hidden />
  );

/**
 * "Trò tiếp": the next game, so the child goes on without the home screen.
 * Once the whole game is done it counts down and opens by itself; any tap
 * on the card goes now.
 */
function NextGame({ icon, title, go, auto, prev, reducedMotion, ui }: GameLink & { auto: boolean; prev?: GameLink; reducedMotion: boolean; ui: UiStrings }) {
  const left = useCountdown(auto, go);
  return (
    <div className="flex items-center gap-3">
      {prev && (
        <button
          type="button"
          onClick={prev.go}
          aria-label={`${ui.prevGame}: ${prev.title}`}
          className="kid-btn flex h-16 items-center gap-1 rounded-full bg-white/90 px-3 text-3xl shadow-md short:h-12 short:text-2xl"
        >
          <span className="text-xl text-slate-500">⏮</span>
          <span aria-hidden>{prev.icon}</span>
        </button>
      )}
      <button
        type="button"
        onClick={go}
        aria-label={`${ui.nextGame}: ${title}`}
        className={`kid-btn relative flex h-20 items-center gap-3 overflow-hidden rounded-full border-4 border-white bg-gradient-to-r from-amber-300 to-orange-400 pr-6 pl-3 shadow-lg short:h-16 ${auto && !reducedMotion ? "animate-bob" : ""}`}
      >
        <Fill left={left} />
        <span className="relative grid size-14 place-items-center rounded-full bg-white text-4xl shadow short:size-11 short:text-3xl" aria-hidden>
          {icon}
        </span>
        <span className="relative flex flex-col items-start leading-tight">
          <span className="text-xs font-black tracking-wide text-orange-900/70 uppercase">{ui.nextGame} ⏭</span>
          <span className="max-w-[11rem] truncate text-xl font-extrabold text-white drop-shadow sm:max-w-[16rem]">{title}</span>
        </span>
      </button>
    </div>
  );
}

/** "Bài tiếp": the next round of this game, started by itself after a countdown unless the next game is. */
function NextRound({ go, auto, accent, reducedMotion, ui }: { go: () => void; auto: boolean; accent: string; reducedMotion: boolean; ui: UiStrings }) {
  const left = useCountdown(auto, go);
  return (
    <button
      type="button"
      onClick={go}
      aria-label={ui.nextRound}
      className={`kid-btn relative flex h-28 flex-col items-center justify-center overflow-hidden rounded-full px-6 text-white shadow-lg short:h-20 ${reducedMotion ? "" : "animate-bob"}`}
      style={{ background: accent }}
    >
      <Fill left={left} />
      <span className="relative text-5xl leading-none short:text-4xl" aria-hidden>
        ▶
      </span>
      <span className="relative mt-1 text-sm font-black tracking-wide uppercase drop-shadow short:text-xs">{ui.nextRound}</span>
    </button>
  );
}

export function Celebration({
  stars,
  accent,
  reducedMotion,
  onReplay,
  sticker,
  onNext,
  nextAuto = false,
  newItem,
  bedtime,
  onPrevStage,
  nextGame,
  prevGame,
  ui,
}: {
  stars: number;
  accent: string;
  reducedMotion: boolean;
  onReplay: () => void;
  /** A sticker earned for clearing a stage. */
  sticker?: string;
  /** Go on to the next round: the next stage when one is open, else a fresh round. */
  onNext?: () => void;
  /** Start the next round by itself after a countdown. */
  nextAuto?: boolean;
  /** A wardrobe item earned by this play (see rewards.ts). */
  newItem?: string;
  /** The sitting is over (session.ts): the only way on is to say goodnight to the bear. */
  bedtime?: boolean;
  /** Back to the stage before. */
  onPrevStage?: () => void;
  /** The next game, offered (and with `auto`, opened after a countdown). */
  nextGame?: GameLink & { auto: boolean };
  prevGame?: GameLink;
  ui: UiStrings;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-white/85 backdrop-blur-sm short:flex-row short:gap-10"
      role="dialog"
      aria-label={ui.great}
    >
      {!reducedMotion && <Confetti />}
      <div className="flex items-end">
        <Mascot size={150} mood="cheer" className={`short:h-28 short:w-28 ${reducedMotion ? "" : "animate-bob"}`} />
        {/* The child's own character cheers too, once they have one. */}
        <MyFriendFace size={110} className={`-ml-4 h-28 w-28 drop-shadow short:h-20 short:w-20 ${reducedMotion ? "" : "animate-bob [animation-delay:200ms]"}`} />
      </div>
      <div className="flex flex-col items-center gap-5 short:gap-3">
      <p className="text-4xl font-extrabold text-slate-700">{ui.great}</p>
      <div className="flex gap-2 text-6xl short:text-5xl" aria-label={ui.stars(stars)}>
        {[1, 2, 3].map((i) => (
          <span key={i} className={i <= stars ? (reducedMotion ? "" : "animate-pop") : "opacity-25 grayscale"}>
            ⭐
          </span>
        ))}
      </div>
      {sticker && (
        <div className={`flex items-center gap-3 rounded-3xl bg-amber-50 px-5 py-2 shadow-inner ${reducedMotion ? "" : "animate-bounce-in"}`}>
          <span className="text-2xl font-extrabold text-amber-700 short:text-xl">{ui.newSticker}</span>
          <span className="text-6xl leading-none drop-shadow short:text-5xl" aria-hidden>
            {sticker}
          </span>
        </div>
      )}
      {newItem && ITEM_BY_ID.get(newItem) && (
        <Link
          href="/games/dress-up"
          className={`flex items-center gap-3 rounded-3xl bg-pink-50 px-5 py-2 shadow-inner ${reducedMotion ? "" : "animate-bounce-in"}`}
        >
          <span className="text-2xl font-extrabold text-pink-700 short:text-xl">{ui.newItem}</span>
          <ItemPicture id={newItem} className="size-16 short:size-12" />
        </Link>
      )}
      {bedtime ? (
        <Link
          href="/"
          aria-label={ui.home}
          className={`kid-btn flex items-center gap-3 rounded-full px-8 py-4 text-3xl font-extrabold text-white shadow-lg short:py-2 ${reducedMotion ? "" : "animate-bob"}`}
          style={{ background: "linear-gradient(#312e81, #6366f1)" }}
        >
          <span aria-hidden>🌙</span>
          <span aria-hidden>💤</span>
        </Link>
      ) : (
      <>
      <div className="mt-1 flex items-center gap-4 sm:gap-6 short:mt-0">
        {onPrevStage && (
          <button
            type="button"
            onClick={onPrevStage}
            aria-label={ui.prevStage}
            className="kid-btn grid h-20 w-20 place-items-center rounded-full bg-white text-4xl shadow-lg short:h-16 short:w-16 short:text-3xl"
          >
            ◀
          </button>
        )}
        <button
          type="button"
          onClick={onReplay}
          aria-label={ui.replay}
          className={`kid-btn grid h-24 w-24 place-items-center rounded-full text-5xl shadow-lg short:h-18 short:w-18 short:text-4xl ${onNext ? "bg-white" : "text-white"}`}
          style={onNext ? undefined : { background: accent }}
        >
          🔁
        </button>
        {onNext && <NextRound go={onNext} auto={nextAuto} accent={accent} reducedMotion={reducedMotion} ui={ui} />}
        <Link
          href="/"
          aria-label={ui.home}
          className="kid-btn grid h-20 w-20 place-items-center rounded-full bg-white text-4xl shadow-lg short:h-16 short:w-16 short:text-3xl"
        >
          🏠
        </Link>
      </div>
      {nextGame && <NextGame {...nextGame} prev={prevGame} reducedMotion={reducedMotion} ui={ui} />}
      </>
      )}
      </div>
    </div>
  );
}
