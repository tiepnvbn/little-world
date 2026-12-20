"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { dayKey } from "@/services/parent/activity";
import {
  GIFT_STICKERS,
  MEALS_A_DAY,
  PETS,
  TREATS,
  giftOpened,
  giftWeek,
  growStage,
  openGift,
  todayOf,
  useCompanion,
} from "@/services/comeback/companion";
import { GIFT, CALM } from "@/services/comeback/lines";
import { TOGETHER_TEXT } from "@/games/together/data";
import type { Line } from "@/voice/lines";
import { Confetti } from "./Confetti";
import { PetFigure } from "@/games/pet/PetFigure";
import { Icon3D } from "./Icon3D";

const noop = () => () => {};
const useToday = () => useSyncExternalStore(noop, () => dayKey(), () => null);

const TILE = "kid-card theme-frame theme-border relative flex flex-col items-center justify-center gap-1 rounded-[1.75rem] border-4 border-white px-2 py-3 shadow-lg aspect-[5/4] sm:aspect-[4/3] short:aspect-[2/1]";
const RECENT_TILE = { borderColor: "#334155", borderWidth: 6 };
const LABEL = "text-center text-[clamp(0.95rem,2.4vw,1.4rem)] leading-tight font-extrabold text-slate-700";

/** The "Vừa chơi" ribbon over a tile the child just came back from. */
function JustPlayed({ on, label }: { on: boolean; label: string }) {
  if (!on) return null;
  return (
    <span className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 rounded-full border-[3px] border-white bg-slate-700 px-3 py-1 text-sm font-black whitespace-nowrap text-white shadow-md">
      👋 {label}
    </span>
  );
}

/**
 * "Góc của bé" on the home screen: today's gift, the child's pet, the calm
 * corner and things to do with Mum or Dad. These are the reasons to come
 * back that are not lessons.
 */
export function ComebackRow({ justPlayed }: { justPlayed: string | null }) {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { t, lang, ui } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const today = useToday();
  const c = useCompanion(childId);
  const [gift, setGift] = useState(false);
  if (!today) return null;
  const unopened = !giftOpened(c, today);
  const pet = c.pet ? PETS[c.pet] : null;
  const stage = growStage(c.careDays);
  const hungry = !!pet && todayOf(c, today).fed < MEALS_A_DAY;

  return (
    <section aria-label={lang === "en" ? "My corner" : "Góc của bé"}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        <li>
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playSfx("pop");
              setGift(true);
            }}
            className={`${TILE} w-full`}
            style={{ background: unopened ? "#FFE7F0" : "#F5F0FF" }}
          >
            <span className={`text-[clamp(2.5rem,8vw,4.5rem)] leading-none ${unopened && !reduce ? "animate-shake" : ""}`} aria-hidden>
              <Icon3D e="🎁" />
            </span>
            <span className={LABEL}>{lang === "en" ? "Today's gift" : "Quà hôm nay"}</span>
            {unopened && (
              <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-rose-500 text-sm font-black text-white shadow" aria-hidden>
                1
              </span>
            )}
          </button>
        </li>
        <li>
          <Link href="/pet" onClick={() => playSfx("pop")} className={`${TILE} w-full`} style={{ background: "#E8F7EC", ...(justPlayed === "pet" ? RECENT_TILE : {}) }}>
            <JustPlayed on={justPlayed === "pet"} label={ui.justPlayed} />
            {c.pet ? (
              <PetFigure kind={c.pet} stage={stage} pose="idle" className="w-[clamp(3.5rem,14vw,6rem)]" />
            ) : (
              <span className={`text-[clamp(2.5rem,8vw,4.5rem)] leading-none ${reduce ? "" : "animate-bob"}`} aria-hidden>
                <Icon3D e="🥚" />
              </span>
            )}
            <span className={LABEL}>{pet ? (lang === "en" ? pet.en : pet.vi) : lang === "en" ? "My pet" : "Thú cưng"}</span>
            {hungry && (
              <span className="absolute top-2 right-2 rounded-full bg-white px-1.5 text-xl shadow" aria-hidden>
                {pet.food}
              </span>
            )}
          </Link>
        </li>
        <li>
          <Link href="/calm" onClick={() => playSfx("pop")} aria-label={tx(CALM.intro)} className={`${TILE} w-full`} style={{ background: "#E6EEFF", ...(justPlayed === "calm" ? RECENT_TILE : {}) }}>
            <JustPlayed on={justPlayed === "calm"} label={ui.justPlayed} />
            <span className="text-[clamp(2.5rem,8vw,4.5rem)] leading-none" aria-hidden>
              <Icon3D e="📺" />
            </span>
            <span className={LABEL}>{lang === "en" ? "Watch with Bear" : "Xem cùng Gấu"}</span>
          </Link>
        </li>
        <li>
          <Link href="/together" onClick={() => playSfx("pop")} aria-label={tx(TOGETHER_TEXT.intro)} className={`${TILE} w-full`} style={{ background: "#FFF4D6", ...(justPlayed === "together" ? RECENT_TILE : {}) }}>
            <JustPlayed on={justPlayed === "together"} label={ui.justPlayed} />
            <span className="text-[clamp(2.5rem,8vw,4.5rem)] leading-none" aria-hidden>
              <Icon3D e="👨‍👩‍👧" />
            </span>
            <span className={LABEL}>{lang === "en" ? "Play with Mum & Dad" : "Chơi cùng bố mẹ"}</span>
          </Link>
        </li>
      </ul>
      {gift && <GiftSheet today={today} onClose={() => setGift(false)} speak={(l) => void speakParts(t.line(l))} />}
    </section>
  );
}

function GiftSheet({ today, onClose, speak }: { today: string; onClose: () => void; speak: (l: Line) => void }) {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { lang } = useI18n();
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
