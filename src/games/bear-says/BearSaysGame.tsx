"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { moveById } from "./data";
import { bearConfig, buildBearRounds } from "./logic";
import { Mover } from "./Mover";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#EA580C";

/**
 * Bear says: a whole-body game. Bear names a move, the child does it and taps
 * the green button. For 5-year-olds Bunny sometimes gives the move instead,
 * and then the child stays still and taps red.
 */
export default function BearSaysGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => bearConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildBearRounds(cfg, Math.random, asked),
    keysOf: (r) => r.move,
    savedState,
    api,
    starsFor,
  });
  const move = moveById(round.move);
  const tricks = cfg.tricks > 0;
  const [readyFor, setReadyFor] = useState(-1);
  const [answered, setAnswered] = useState<{ index: number; still: boolean; ok: boolean } | null>(null);
  const ready = readyFor === index;
  const mine = answered?.index === index ? answered : null;

  const command = useMemo(() => (round.trick ? t.bunnySays(move) : t.bearSays(move)), [t, round.trick, move]);
  useEffect(() => {
    if (paused || done) return;
    const first = index === 0;
    const t1 = setTimeout(() => void speakParts(first ? [...t.bearIntro(tricks), ...command] : command), 350);
    // Time to move before the buttons show: longer after the first round's intro.
    const t2 = setTimeout(() => setReadyFor(index), (first ? 7000 : 2600) + cfg.moveSecs * 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [index, paused, done, t, tricks, command, cfg.moveSecs]);

  const choose = (still: boolean) => {
    if (paused || !ready || mine?.ok) return;
    const ok = still === round.trick;
    setAnswered({ index, still, ok });
    if (ok) {
      playSfx("correct");
      api.correct({ move: move.id, trick: round.trick });
      timers.afterSpeech(speakParts(round.trick ? t.bearTrickRight : t.bearGood), next, round.trick ? 2800 : 1800);
    } else if (round.trick) {
      // The child already moved: say why, then go on.
      playSfx("wrong");
      addMistake();
      api.incorrect({ move: move.id, trick: true });
      timers.afterSpeech(speakParts(t.bearTrickWrong), next, 3200);
    } else {
      playSfx("wrong");
      addMistake();
      api.incorrect({ move: move.id, trick: false });
      void speakParts([...t.bearNotTrick, ...command]);
      timers.schedule(() => setAnswered(null), 900);
    }
  };

  const leader = round.trick ? "🐰" : "🐻";
  const say = lang === "en" ? `${round.trick ? "Bunny" : "Bear"} says: ${move.en}` : `${round.trick ? "Thỏ" : "Gấu"} bảo bé ${move.vi}`;

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6 short:flex-row short:justify-center short:gap-6 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3">
          <SpeakerButton onClick={() => void speakParts(command)} accent={ACCENT} label={ui.listen} />
          <div
            key={index}
            className={`flex h-[min(38dvh,clamp(180px,52vw,400px))] items-center justify-center gap-[clamp(4px,2vw,16px)] rounded-[2rem] px-[clamp(10px,3vw,24px)] shadow-inner short:h-[52vh] ${
              round.trick ? "bg-pink-50" : "bg-orange-50"
            } ${reducedMotion ? "" : "animate-bounce-in"}`}
            role="img"
            aria-label={say}
          >
            {/* The leader says the move: the move's picture sits in a speech bubble, not under the head. */}
            <div className="flex flex-col items-center" aria-hidden>
              <span className="relative mb-2 rounded-[1.2rem] border-4 border-white bg-white px-[clamp(6px,1.5vw,12px)] py-1 shadow-md">
                <span className={`block text-[clamp(32px,9vw,64px)] leading-none short:text-[8vh] ${reducedMotion ? "" : "animate-bob"}`}><Icon3D e={move.emoji} /></span>
                <span className="absolute -bottom-3 left-1/2 size-4 -translate-x-1/2 rotate-45 bg-white" />
              </span>
              <span className="text-[clamp(56px,15vw,110px)] leading-none short:text-[14vh]">{leader}</span>
            </div>
            <Mover move={move.id} paused={paused} still={reducedMotion} className="h-full w-auto py-2" />
          </div>
        </div>
        <p className="max-w-md text-center text-[clamp(18px,4.5vw,28px)] font-bold short:max-w-[350px] short:text-[clamp(18px,6vh,26px)] short:leading-tight text-orange-900">{say}</p>
      </div>
      <div className="flex min-h-[clamp(112px,min(34vw,24dvh),200px)] flex-1 items-center justify-center gap-[clamp(16px,5vw,48px)] short:flex-none">
        {ready ? (
          <>
            <button
              type="button"
              onClick={() => choose(false)}
              aria-label={lang === "en" ? "I did it" : "Bé làm xong rồi"}
              className={`kid-btn flex aspect-square w-[clamp(112px,min(32vw,24dvh),200px)] flex-col items-center justify-center gap-1 rounded-[2rem] border-4 bg-green-100 text-green-800 shadow-lg ${
                reducedMotion ? "" : "animate-bounce-in"
              } ${mine && !mine.still ? (mine.ok ? "border-green-500" : "border-rose-400") : "border-white"}`}
            >
              <span className="text-[clamp(56px,14vw,100px)] leading-none" aria-hidden>
                <Icon3D e="✅" />
              </span>
              <span className="text-[clamp(18px,4vw,26px)] font-black">{lang === "en" ? "Done!" : "Xong rồi!"}</span>
            </button>
            {tricks && (
              <button
                type="button"
                onClick={() => choose(true)}
                aria-label={lang === "en" ? "I stayed still" : "Bé đứng yên"}
                className={`kid-btn flex aspect-square w-[clamp(112px,min(32vw,24dvh),200px)] flex-col items-center justify-center gap-1 rounded-[2rem] border-4 bg-rose-100 text-rose-800 shadow-lg ${
                  reducedMotion ? "" : "animate-bounce-in"
                } ${mine?.still ? (mine.ok ? "border-green-500" : "border-rose-400") : "border-white"} ${!reducedMotion && mine?.still && !mine.ok ? "animate-wiggle" : ""}`}
              >
                <span className="text-[clamp(56px,14vw,100px)] leading-none" aria-hidden>
                  <Icon3D e="🛑" />
                </span>
                <span className="text-[clamp(18px,4vw,26px)] font-black">{lang === "en" ? "Stayed still" : "Đứng yên"}</span>
              </button>
            )}
          </>
        ) : (
          <p className="text-[clamp(20px,5vw,32px)] font-black text-orange-400" aria-live="polite">
            {lang === "en" ? "Let's move!" : "Nào, cùng làm nhé!"}
          </p>
        )}
      </div>
    </div>
  );
}
