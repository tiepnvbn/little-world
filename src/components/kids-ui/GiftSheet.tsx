"use client";

import { useEffect, useState } from "react";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { GIFT_STICKERS, PETS, TREATS, giftOpened, giftWeek, openGift, useCompanion } from "@/services/comeback/companion";
import { GIFT } from "@/services/comeback/lines";
import type { Line } from "@/voice/lines";
import { Confetti } from "./Confetti";
import { Icon3D } from "./Icon3D";

/** The small gift of the day: a box to open, the sticker in it, and the stickers so far. */
export function GiftSheet({ today, onClose }: { today: string; onClose: () => void }) {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const speak = (l: Line) => void speakParts(t.line(l));
  const c = useCompanion(childId);
  const [got, setGot] = useState<string | null>(null);
  const opened = giftOpened(c, today);
  const week = giftWeek(c, new Date());

  useEffect(() => {
    speak(opened ? GIFT.done : GIFT.ready);
    // Only when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = () => {
    const s = openGift(childId, today);
    if (!s) return;
    playSfx("tada");
    setGot(s);
    speak(GIFT.got);
  };

  const pet = c.pet ? PETS[c.pet] : PETS.dog;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal aria-label={lang === "en" ? "Today's gift" : "Quà hôm nay"}>
      {got && !reduce && <Confetti />}
      <div className="relative flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] bg-white p-5 text-center shadow-2xl short:gap-2 short:p-3">
        <button type="button" onClick={onClose} aria-label={lang === "en" ? "Close" : "Đóng"} className="kid-btn absolute top-3 right-3 grid size-12 place-items-center rounded-full bg-slate-100 text-2xl">
          ✕
        </button>
        <ol className="flex gap-1 max-[400px]:mt-10 sm:gap-2" aria-hidden>
          {week.map((d) => (
            <li
              key={d.day}
              className={`grid size-10 place-items-center rounded-xl text-xl max-[400px]:size-8 max-[400px]:text-base sm:size-12 sm:text-2xl ${d.today ? "ring-4 ring-rose-300" : ""} ${d.opened ? "bg-amber-100" : "bg-slate-100 opacity-60"}`}
            >
              {d.opened ? "✓" : "🎁"}
            </li>
          ))}
        </ol>
        {got ? (
          <div className="flex flex-col items-center gap-2">
            <span className={`text-[7rem] leading-none drop-shadow short:text-7xl ${reduce ? "" : "animate-bounce-in"}`} aria-hidden>
              {got}
            </span>
            <p className="text-2xl font-extrabold text-rose-600">{lang === "en" ? GIFT.got.en : GIFT.got.vi}</p>
            <p className="text-3xl" aria-label={`+${TREATS.gift}`}>
              {pet.food} × {TREATS.gift}
            </p>
          </div>
        ) : opened ? (
          <div className="flex flex-col items-center gap-2">
            <span className="text-7xl" aria-hidden>
              📦✨
            </span>
            <p className="text-xl font-extrabold text-slate-600">{lang === "en" ? GIFT.done.en : GIFT.done.vi}</p>
          </div>
        ) : (
          <button type="button" onClick={open} aria-label={lang === "en" ? GIFT.ready.en : GIFT.ready.vi} className="kid-btn flex flex-col items-center gap-2">
            <span className={`text-[8rem] leading-none short:text-8xl ${reduce ? "" : "animate-shake"}`} aria-hidden>
              <Icon3D e="🎁" />
            </span>
            <span className="text-xl font-extrabold text-rose-600">{lang === "en" ? GIFT.ready.en : GIFT.ready.vi}</span>
          </button>
        )}
        <div className="w-full">
          <p className="mb-1 text-sm font-bold text-slate-400">
            {c.gifts.length}/{GIFT_STICKERS.length}
          </p>
          <div className="flex flex-wrap justify-center gap-1 text-2xl" aria-hidden>
            {GIFT_STICKERS.map((s) => (
              <span key={s} className={c.gifts.includes(s) ? "" : "opacity-20 grayscale"}>
                {c.gifts.includes(s) ? s : "❔"}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
