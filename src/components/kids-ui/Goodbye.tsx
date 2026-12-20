"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getGame } from "@/game-engine/registry";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { endSitting, giveMoreTime, type SittingState } from "@/game-engine/session";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useActivity } from "@/services/parent/activity";
import { growStage, sayGoodnight, useCompanion, useDay } from "@/services/comeback/companion";
import { BYE } from "@/services/comeback/lines";
import { todayChallenge } from "@/games/together/data";
import type { Line } from "@/voice/lines";
import { Mascot } from "./Mascot";
import { MyFriendFace } from "./Avatar";
import { ParentCheck } from "./ParentGate";
import { PetFigure } from "@/games/pet/PetFigure";
import { Icon3D } from "./Icon3D";

const NIGHT = "linear-gradient(180deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%)";
const STARS = [
  [8, 12], [22, 6], [38, 15], [55, 5], [70, 13], [86, 8], [93, 22], [14, 30], [80, 34], [4, 52], [95, 55], [30, 26],
];

/**
 * The end of a sitting (session.ts). "over": Gấu Nhỏ is sleepy, sums up what
 * the child did, teases tomorrow's gift and asks for a goodnight (or one
 * bedtime story first). "sleeping": the bear sleeps until the next sitting;
 * the screen suggests something to do with Mum or Dad away from it. A parent
 * can always give ten more minutes behind the grown-up question.
 */
export function Goodbye({ state }: { state: Exclude<SittingState, "playing"> }) {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const day = useDay() ?? "";
  const today = useActivity(childId)[day];
  const companion = useCompanion(childId);
  const [askParent, setAskParent] = useState(false);
  const stage = growStage(companion.careDays);
  const played = Object.keys(today?.games ?? {})
    .map((id) => (id === "calm" ? "📺" : getGame(id)?.icon))
    .filter(Boolean)
    .slice(0, 8);
  const challenge = todayChallenge(settings.child.age, day);

  useEffect(() => {
    const id = setTimeout(() => void speakParts(state === "over" ? [...t.line(BYE.sleepy), ...t.line(BYE.tomorrow)] : t.line(BYE.sleeping)), 500);
    return () => clearTimeout(id);
  }, [state, t]);

  const goodnight = () => {
    playSfx("pop");
    sayGoodnight(childId);
    endSitting(childId);
    void speakParts(t.line(BYE.goodnight));
  };

  const sleeping = state === "sleeping";

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-5 overflow-hidden px-5 py-8 text-center short:gap-2 short:py-3" style={{ background: NIGHT }}>
      {STARS.map(([x, y], i) => (
        <span
          key={i}
          className={`absolute text-xl ${reduce ? "" : "animate-twinkle"}`}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.4}s` }}
          aria-hidden
        >
          ✦
        </span>
      ))}
      <span className="absolute top-6 right-8 text-6xl sm:text-7xl short:top-2 short:text-5xl" aria-hidden>
        <Icon3D e="🌙" />
      </span>

      <button
        type="button"
        onClick={() => void speakParts(sleeping ? t.line(BYE.sleeping) : [...t.line(BYE.sleepy), ...t.line(BYE.tomorrow)])}
        className="relative flex items-end"
        aria-label={tx(sleeping ? BYE.sleeping : BYE.sleepy)}
      >
        <Mascot size={170} mood="sleepy" className={`short:h-28 short:w-28 ${reduce ? "" : "animate-breathe"}`} />
        {!sleeping && <MyFriendFace size={110} className="-ml-6 h-28 w-28 drop-shadow short:h-20 short:w-20" />}
        {companion.pet && <PetFigure kind={companion.pet} stage={stage} pose={sleeping ? "happy" : "idle"} className="-ml-4 w-24 short:w-16" />}
        {sleeping &&
          [0, 1, 2].map((i) => (
            <span
              key={i}
              className={`absolute top-2 right-2 text-3xl font-black text-indigo-200 ${reduce ? "hidden" : "animate-zzz"}`}
              style={{ animationDelay: `${i * 0.9}s` }}
              aria-hidden
            >
              z
            </span>
          ))}
      </button>

      <p className="max-w-xl text-2xl leading-snug font-extrabold text-white sm:text-3xl short:text-xl">{tx(sleeping ? BYE.sleeping : BYE.sleepy)}</p>

      {!sleeping && played.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 rounded-3xl bg-white/15 px-4 py-2 text-3xl short:text-2xl" aria-hidden>
          {played.map((icon, i) => (
            <span key={i}>{icon}</span>
          ))}
        </div>
      )}

      {!sleeping ? (
        <>
          <p className="flex items-center gap-2 text-xl font-bold text-amber-200 sm:text-2xl short:text-lg">
            <span className={`text-4xl ${reduce ? "" : "animate-shake"}`} aria-hidden>
              <Icon3D e="🎁" />
            </span>
            {tx(BYE.tomorrow)}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/calm/bedtime"
              onClick={() => playSfx("tap")}
              aria-label={tx(BYE.storyFirst)}
              className="kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg short:h-20 short:w-20"
            >
              <Icon3D e="📖" />
            </Link>
            <button
              type="button"
              onClick={goodnight}
              aria-label={tx(BYE.goodnight)}
              className={`kid-btn flex h-24 items-center gap-2 rounded-full bg-amber-300 px-8 text-5xl shadow-lg short:h-20 ${reduce ? "" : "animate-bob"}`}
            >
              🌙<span className="text-4xl"><Icon3D e="💤" /></span>
            </button>
          </div>
        </>
      ) : (
        <Link
          href="/together"
          onClick={() => playSfx("tap")}
          className="kid-btn flex max-w-lg items-center gap-4 rounded-[2rem] bg-white/90 px-5 py-3 text-left shadow-lg"
        >
          <span className="text-5xl" aria-hidden>
            <Icon3D e="👨‍👩‍👧" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-extrabold tracking-wide text-indigo-500 uppercase">{lang === "en" ? "Play with Mum or Dad" : "Chơi cùng bố mẹ"}</span>
            <span className="text-lg leading-snug font-bold text-slate-700">
              {challenge.scene} {tx(challenge.say)}
            </span>
          </span>
        </Link>
      )}

      <button type="button" onClick={() => setAskParent(true)} className="mt-2 min-h-11 rounded-full bg-white/20 px-4 text-sm font-bold text-indigo-100">
        ⚙️ Bố mẹ: cho chơi thêm 10 phút
      </button>
      {askParent && (
        <ParentCheck
          title="Cho bé chơi thêm 10 phút?"
          onPass={() => {
            setAskParent(false);
            giveMoreTime(childId, settings.sessionLimit, 10 * 60);
          }}
          onCancel={() => setAskParent(false)}
        />
      )}
    </div>
  );
}
