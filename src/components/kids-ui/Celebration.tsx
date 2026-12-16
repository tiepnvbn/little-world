"use client";

import Link from "next/link";
import { Mascot } from "./Mascot";
import { Confetti } from "./Confetti";
import { MyFriendFace } from "./Avatar";
import { ItemPicture } from "@/games/dressup/ItemPicture";
import { ITEM_BY_ID } from "@/games/dressup/wardrobe";
import type { UiStrings } from "@/i18n/ui";

export function Celebration({
  stars,
  accent,
  reducedMotion,
  onReplay,
  sticker,
  onNext,
  newItem,
  bedtime,
  ui,
}: {
  stars: number;
  accent: string;
  reducedMotion: boolean;
  onReplay: () => void;
  /** A sticker earned for clearing a stage. */
  sticker?: string;
  /** Go on to the next stage, when one just opened. */
  onNext?: () => void;
  /** A wardrobe item earned by this play (see rewards.ts). */
  newItem?: string;
  /** The sitting is over (session.ts): the only way on is to say goodnight to the bear. */
  bedtime?: boolean;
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
      <div className="mt-2 flex gap-6 short:mt-0">
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label={ui.nextStage}
            className={`kid-btn grid h-28 w-28 place-items-center rounded-full text-5xl text-white shadow-lg short:h-20 short:w-20 short:text-4xl ${reducedMotion ? "" : "animate-bob"}`}
            style={{ background: accent }}
          >
            ▶
          </button>
        )}
        <button
          type="button"
          onClick={onReplay}
          aria-label={ui.replay}
          className={`kid-btn grid h-28 w-28 place-items-center rounded-full text-5xl shadow-lg short:h-20 short:w-20 short:text-4xl ${onNext ? "bg-white" : "text-white"}`}
          style={onNext ? undefined : { background: accent }}
        >
          🔁
        </button>
        <Link
          href="/"
          aria-label={ui.home}
          className="kid-btn grid h-28 w-28 place-items-center rounded-full bg-white text-5xl shadow-lg short:h-20 short:w-20 short:text-4xl"
        >
          🏠
        </Link>
      </div>
      )}
      </div>
    </div>
  );
}
