"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { deedById } from "./data";
import { isActionPic, Scene } from "@/games/shared/ActionPic";
import { buildSafetyRounds, safetyRounds } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#15803D";

/** Should you do it? One moment from a child's day; green for yes, red for no. */
export default function SafetyGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const rounds = useMemo(() => safetyRounds(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildSafetyRounds(rounds, Math.random, asked),
    keysOf: (deed) => deed,
    savedState,
    api,
    starsFor,
  });
  const deed = deedById(round);
  const [picked, setPicked] = useState<{ yes: boolean; ok: boolean } | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
  }

  const prompt = useCallback(() => speakParts(t.safetyAsk(deed)), [t, deed]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void speakParts(index === 0 ? [...t.safetyIntro, ...t.safetyAsk(deed)] : t.safetyAsk(deed)), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, t, deed]);

  const choose = (yes: boolean) => {
    if (paused || picked?.ok) return;
    if (yes === deed.good) {
      setPicked({ yes, ok: true });
      playSfx("correct");
      api.correct({ deed: deed.id });
      timers.afterSpeech(speakParts(t.safetyRight(deed)), next, 3600);
    } else {
      setPicked({ yes, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ deed: deed.id });
      void speakParts(t.safetyWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 800);
    }
  };

  const btn = (yes: boolean) => {
    const state = picked?.yes === yes ? (picked.ok ? "ok" : "no") : null;
    return (
      <button
        key={String(yes)}
        type="button"
        onClick={() => choose(yes)}
        aria-label={yes ? (lang === "en" ? "Yes, do it" : "Nên làm") : lang === "en" ? "No, don't" : "Không nên"}
        className={`kid-btn flex aspect-square w-[clamp(120px,34vw,220px)] flex-col items-center justify-center gap-1 rounded-[2rem] border-4 shadow-lg short:w-[clamp(100px,26vh,180px)] ${
          yes ? "bg-green-100 text-green-800" : "bg-rose-100 text-rose-800"
        } ${state === "ok" ? "border-green-500" : state === "no" ? "border-rose-400" : "border-white"} ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
      >
        <span className="text-[clamp(56px,15vw,110px)] leading-none" aria-hidden>
          {yes ? "👍" : "✋"}
        </span>
        <span className="text-[clamp(18px,4vw,28px)] font-black">{yes ? (lang === "en" ? "Yes" : "Nên") : lang === "en" ? "No" : "Không nên"}</span>
      </button>
    );
  };

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6 short:flex-row short:justify-center short:gap-6 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          <div
            key={index}
            className={`flex items-center justify-center rounded-[2rem] shadow-inner ${
              // A drawn scene has small details, so it gets a bigger card than two emojis.
              isActionPic(deed.emoji) ? "h-[clamp(180px,50vw,320px)] p-2 short:h-[46vh]" : "h-[clamp(130px,34vw,230px)] px-6 short:h-[34vh]"
            } ${
              picked?.ok ? (deed.good ? "bg-green-50" : "bg-rose-50") : "bg-white"
            } ${reducedMotion ? "" : "animate-bounce-in"}`}
            role="img"
            aria-label={lang === "en" ? deed.en : deed.vi}
          >
            {isActionPic(deed.emoji) ? (
              <svg viewBox="0 0 160 160" className="h-full w-auto" aria-hidden>
                <Scene id={deed.emoji} />
              </svg>
            ) : (
              <span className="text-[clamp(72px,20vw,150px)] leading-none tracking-tight short:text-[16vh]" aria-hidden>
                <Icon3D e={deed.emoji} />
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center gap-[clamp(16px,5vw,48px)] short:flex-none">
        {btn(true)}
        {btn(false)}
      </div>
    </div>
  );
}
