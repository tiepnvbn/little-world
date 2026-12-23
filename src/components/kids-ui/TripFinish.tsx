"use client";

import { Icon3D } from "./Icon3D";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gameTitle, getGame } from "@/game-engine/registry";
import { finishLeg, type FinishedLeg } from "@/game-engine/journey";
import { useLegContext } from "@/game-engine/useLeg";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { GIFT, JOURNEY, TRIP } from "@/services/comeback/lines";
import { Mascot } from "./Mascot";
import { MyFriendFace } from "./Avatar";
import { Confetti } from "./Confetti";

/**
 * The end of a leg of the journey: every stop with its stars, the gift, the game
 * that opened in the play corner, and a clear end (home), so the ride stops on a happy
 * note instead of rolling on to the next thing.
 */
export function TripFinish() {
  const childId = useSettings().child.id;
  const reduce = useReducedMotion();
  const { t, ui, lang } = useI18n();
  const context = useLegContext();
  const [leg, setLeg] = useState<FinishedLeg | null>(null);
  const latest = useRef(context);
  useEffect(() => {
    latest.current = context;
  });
  const ready = context != null;

  useEffect(() => {
    if (!latest.current) return;
    const l = finishLeg(childId, latest.current);
    // The gift is opened by arriving here; what was in it is only known then.
    setLeg(l);
    if (!l) return;
    playSfx("tada");
    void speakParts([...t.line(TRIP.done), ...t.line(GIFT.got), ...(l.opened ? t.line(JOURNEY.opened) : [])]);
    // Once, each time the finish opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, childId]);

  const opened = leg?.opened ? getGame(leg.opened) : undefined;
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-b from-sky-200 to-amber-100 px-4 py-8 short:flex-row short:gap-10">
      {leg && !reduce && <Confetti count={48} />}
      <div className="flex items-end">
        <Mascot size={170} mood="cheer" className={`short:h-32 short:w-32 ${reduce ? "" : "animate-bob"}`} />
        <MyFriendFace size={120} className={`-ml-4 h-28 w-28 drop-shadow ${reduce ? "" : "animate-bob [animation-delay:200ms]"}`} />
      </div>
      <div className="flex flex-col items-center gap-5">
        <h1 className="text-center text-4xl font-extrabold text-slate-700 sm:text-5xl">
          🏁 {lang === "en" ? "We made it!" : "Về đích rồi!"}
        </h1>
        {leg && (
          <ol className="flex flex-wrap justify-center gap-3" aria-label={lang === "en" ? "Stops" : "Các trạm"}>
            {leg.stops.map((s, i) => {
              const g = getGame(s.id);
              return (
                <li key={i} className="flex flex-col items-center gap-1 rounded-2xl bg-white px-3 py-2 shadow-md">
                  <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
                    <Icon3D e={g?.icon ?? "⭐"} />
                  </span>
                  <span className="text-sm leading-none" aria-label={ui.stars(leg.stars[i] ?? 0)}>
                    {leg.stars[i] > 0 ? "⭐".repeat(leg.stars[i]) : "👣"}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        {leg && (
          <div className="flex flex-wrap items-stretch justify-center gap-3">
            <p className={`flex items-center gap-3 rounded-3xl bg-amber-50 px-5 py-2 text-xl font-extrabold text-amber-700 shadow-md sm:text-2xl ${reduce ? "" : "animate-bounce-in"}`}>
              <span aria-hidden>
                <Icon3D e="🎁" />
              </span>
              {ui.newSticker}
              <span className="text-5xl leading-none" aria-hidden>
                {leg.gift}
              </span>
            </p>
            {opened && (
              <Link href="/play" onClick={() => playSfx("pop")} className="kid-btn flex items-center gap-3 rounded-3xl bg-violet-50 px-5 py-2 text-xl font-extrabold text-violet-700 shadow-md sm:text-2xl">
                <span className="text-5xl leading-none" aria-hidden>
                  <Icon3D e={opened.icon} />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-sm sm:text-base">{lang === "en" ? "New in your play corner" : "Mới trong Góc chơi"}</span>
                  {gameTitle(opened, lang)}
                </span>
              </Link>
            )}
          </div>
        )}
        <Link
          href="/"
          aria-label={ui.home}
          onClick={() => playSfx("tap")}
          className={`kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg ${reduce ? "" : "animate-bob"}`}
        >
          <Icon3D e="🏠" />
        </Link>
      </div>
    </div>
  );
}
