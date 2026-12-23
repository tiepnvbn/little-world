"use client";

import { Icon3D } from "./Icon3D";
import Link from "next/link";
import { Mascot } from "./Mascot";
import { Confetti } from "./Confetti";
import { MyFriendFace } from "./Avatar";
import { ItemPicture } from "@/games/dressup/ItemPicture";
import { ITEM_BY_ID } from "@/games/dressup/wardrobe";
import type { UiStrings } from "@/i18n/ui";
import { AUTO_SECONDS, CountdownFill as Fill, useCountdown } from "./countdown";

export interface GameLink {
  icon: string;
  title: string;
  go: () => void;
}

/**
 * "Trò tiếp": the next game, so the child goes on without the home screen.
 * Once the whole game is done it counts down and opens by itself; any tap
 * on the card goes now.
 */
function NextGame({ icon, title, go, auto, prev, reducedMotion, ui }: GameLink & { auto: boolean; prev?: GameLink; reducedMotion: boolean; ui: UiStrings }) {
  const [left] = useCountdown(auto ? AUTO_SECONDS.game : null, go);
  return (
    <div className="flex items-center gap-3">
      {prev && (
        <button
          type="button"
          onClick={prev.go}
          aria-label={`${ui.prevGame}: ${prev.title}`}
          className="kid-btn flex h-16 items-center gap-1 rounded-full bg-white/90 px-3 text-3xl shadow-md short:h-12 short:text-2xl"
        >
          <span className="text-xl text-slate-500"><Icon3D e="⏮" /></span>
          <span aria-hidden><Icon3D e={prev.icon} /></span>
        </button>
      )}
      <button
        type="button"
        onClick={go}
        aria-label={`${ui.nextGame}: ${title}`}
        className={`kid-btn relative flex h-20 items-center gap-3 overflow-hidden rounded-full border-4 border-white bg-gradient-to-r from-amber-300 to-orange-400 pr-6 pl-3 shadow-lg short:h-16 ${auto && !reducedMotion ? "animate-bob" : ""}`}
      >
        <Fill left={left} from={auto ? AUTO_SECONDS.game : 0} />
        <span className="relative grid size-14 place-items-center rounded-full bg-white text-4xl shadow short:size-11 short:text-3xl" aria-hidden>
          <Icon3D e={icon} />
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
  const [left] = useCountdown(auto ? AUTO_SECONDS.round : null, go);
  return (
    <button
      type="button"
      onClick={go}
      aria-label={ui.nextRound}
      className={`kid-btn relative flex h-28 flex-col items-center justify-center overflow-hidden rounded-full px-6 text-white shadow-lg low:h-24 short:h-20 ${reducedMotion ? "" : "animate-bob"}`}
      style={{ background: accent }}
    >
      <Fill left={left} from={AUTO_SECONDS.round} />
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
  simple = false,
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
  /** Little ones (2–3): only "play more" and the next game, no going back a stage or a game. */
  simple?: boolean;
  ui: UiStrings;
}) {
  const backStage = simple ? undefined : onPrevStage;
  const backGame = simple ? undefined : prevGame;
  const showReplay = !(simple && onNext);
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-white/85 backdrop-blur-sm low:gap-3 short:flex-row short:gap-8"
      role="dialog"
      aria-label={ui.great}
    >
      {!reducedMotion && <Confetti />}
      <div className={`flex items-end ${sticker || newItem ? "tiny:hidden" : ""}`}>
        <Mascot size={150} mood="cheer" className={`low:h-24 low:w-24 short:h-28 short:w-28 ${reducedMotion ? "" : "animate-bob"}`} />
        {/* The child's own character cheers too, once they have one. */}
        <MyFriendFace size={110} className={`-ml-4 h-28 w-28 drop-shadow low:h-18 low:w-18 short:h-20 short:w-20 ${reducedMotion ? "" : "animate-bob [animation-delay:200ms]"}`} />
      </div>
      <div className="flex flex-col items-center gap-5 low:gap-3 short:gap-3">
      <div className="flex flex-col items-center gap-[inherit] short:flex-row short:gap-5">
      <p className="text-4xl font-extrabold text-slate-700 short:text-3xl">{ui.great}</p>
      <div className="flex gap-2 text-6xl short:text-5xl" aria-label={ui.stars(stars)}>
        {[1, 2, 3].map((i) => (
          <span key={i} className={i <= stars ? (reducedMotion ? "" : "animate-pop") : "opacity-25 grayscale"}>
            <Icon3D e="⭐" />
          </span>
        ))}
      </div>
      </div>
      <div className="flex flex-col items-center gap-[inherit] empty:hidden short:flex-row">
      {sticker && (
        <div className={`flex items-center gap-3 rounded-3xl bg-amber-50 px-5 py-2 shadow-inner ${reducedMotion ? "" : "animate-bounce-in"}`}>
          <span className="text-2xl font-extrabold text-amber-700 short:text-xl">{ui.newSticker}</span>
          <span className="text-6xl leading-none drop-shadow low:text-5xl short:text-5xl" aria-hidden>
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
          <ItemPicture id={newItem} className="size-16 low:size-14 short:size-12" />
        </Link>
      )}
      </div>
      {bedtime ? (
        <Link
          href="/"
          aria-label={ui.home}
          className={`kid-btn flex items-center gap-3 rounded-full px-8 py-4 text-3xl font-extrabold text-white shadow-lg short:py-2 ${reducedMotion ? "" : "animate-bob"}`}
          style={{ background: "linear-gradient(#312e81, #6366f1)" }}
        >
          <span aria-hidden><Icon3D e="🌙" /></span>
          <span aria-hidden><Icon3D e="💤" /></span>
        </Link>
      ) : (
      <div className={`flex flex-col items-center gap-[inherit] ${simple ? "short:flex-row short:gap-4" : ""}`}>
      <div className="mt-1 flex items-center gap-4 sm:gap-6 low:mt-0 short:mt-0">
        {backStage && (
          <button
            type="button"
            onClick={backStage}
            aria-label={ui.prevStage}
            className="kid-btn grid h-20 w-20 place-items-center rounded-full bg-white text-4xl shadow-lg short:h-16 short:w-16 short:text-3xl"
          >
            ◀
          </button>
        )}
        {showReplay && (
        <button
          type="button"
          onClick={onReplay}
          aria-label={ui.replay}
          className={`kid-btn grid h-24 w-24 place-items-center rounded-full text-5xl shadow-lg short:h-18 short:w-18 short:text-4xl ${onNext ? "bg-white" : "text-white"}`}
          style={onNext ? undefined : { background: accent }}
        >
          <Icon3D e="🔁" />
        </button>
        )}
        {onNext && <NextRound go={onNext} auto={nextAuto} accent={accent} reducedMotion={reducedMotion} ui={ui} />}
      </div>
      {nextGame && <NextGame {...nextGame} prev={backGame} reducedMotion={reducedMotion} ui={ui} />}
      </div>
      )}
      </div>
    </div>
  );
}
