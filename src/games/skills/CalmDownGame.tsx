"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { CALM_TEXT, calmRounds, upsetById, WAYS, type CalmRound, type Way } from "./data";
import type { RoundProps } from "./shared";

const ACCENT = "#0F9D8A";
const IN_MS = 3000;
const OUT_MS = 3600;
const STEPS: Partial<Record<Way, number>> = { breathe: 3, count: 5, hug: 3 };

/** Giúp bạn bình tĩnh: a cross friend, and ways to calm down that the child does along: breathing, counting, a long hug. */
export default function CalmDownGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => calmRounds(age, Math.random, asked), keysOf: (r) => r.upset, savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={upsetById(round.upset).ask} quiet={paused || done}>
      <Calming key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Calming({ round, paused, still, api, onMiss, onDone }: RoundProps<CalmRound> & { api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const u = upsetById(round.upset);
  const [way, setWay] = useState<Way | null>(null);
  const [tried, setTried] = useState<Way[]>([]);
  const [step, setStep] = useState(0);
  /** A step takes its time: calm cannot be rushed. */
  const [busy, setBusy] = useState(false);
  const [big, setBig] = useState(false);
  const need = way ? STEPS[way]! : 1;
  const calm = way !== null && step >= need;

  const choose = (id: Way) => {
    if (paused || way || tried.includes(id)) return;
    const said = speakParts(t.line(WAYS[id].say));
    if (!WAYS[id].helps) {
      setTried([...tried, id]);
      playSfx("wrong");
      onMiss();
      api.incorrect({ calm: id });
      return;
    }
    playSfx("pop");
    setWay(id);
    setBusy(true);
    timers.afterSpeech(said, () => setBusy(false), 600, { gap: 100 });
  };

  const finishStep = (now: number) => {
    setStep(now);
    setBusy(false);
    if (now < need) return;
    api.correct({ calm: way, upset: u.id });
    timers.afterSpeech(speakParts(t.line(u.better)), onDone, 2200);
  };

  const act = () => {
    if (paused || busy || calm || !way) return;
    setBusy(true);
    const now = step + 1;
    if (way === "breathe") {
      setBig(true);
      void speakParts(t.line(CALM_TEXT.in));
      timers.schedule(() => {
        setBig(false);
        void speakParts(t.line(CALM_TEXT.out));
        timers.schedule(() => finishStep(now), OUT_MS);
      }, IN_MS);
    } else if (way === "count") {
      playSfx("tap");
      timers.afterSpeech(speakParts(t.number(now)), () => finishStep(now), 900, { gap: 100 });
      setStep(now);
    } else {
      playSfx("pop");
      setBig(true);
      timers.schedule(() => setBig(false), 1000);
      timers.schedule(() => finishStep(now), 1500);
    }
  };

  // The red of anger fades with every step.
  const heat = calm ? 0 : way ? 1 - step / need : 1;
  return (
    <div className="flex h-full w-full flex-col items-center gap-3 short:flex-row">
      <div className="relative flex min-h-0 w-full flex-1 items-end justify-center overflow-hidden rounded-[2rem] bg-teal-100 pb-3 short:h-full">
        <div className="absolute inset-0 bg-red-300 transition-opacity duration-1000" style={{ opacity: heat * 0.75 }} />
        {!calm && (
          <span className="absolute top-3 right-3 rounded-[1.4rem] bg-white/90 p-2 text-[clamp(44px,min(13vw,10dvh),84px)] leading-none" aria-hidden>
            <Icon3D e={u.emoji} />
          </span>
        )}
        <div className={`relative h-[78%] max-h-[340px] ${heat === 1 && !still ? "td-shiver" : ""}`} style={{ aspectRatio: "100 / 140" }}>
          <Critter species={u.friend} mood={calm ? "cheer" : way && step > 0 ? "happy" : "sad"} pose={calm ? "dance" : way ? "breathe" : "idle"} reducedMotion={still} />
          {/* Puffs of steam while the friend is cross. */}
          <svg viewBox="0 0 100 40" className="absolute -top-[13%] left-0 w-full transition-opacity duration-700" style={{ opacity: heat > 0.7 ? 1 : 0 }} aria-hidden>
            {[14, 86].map((x) => (
              <g key={x} fill="#fff" stroke="#F87171" strokeWidth="2">
                <circle cx={x} cy="28" r="7" />
                <circle cx={x + (x < 50 ? -4 : 4)} cy="15" r="5" />
              </g>
            ))}
          </svg>
          {way === "hug" && step > 0 && !calm && (
            <span className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-[clamp(40px,9vh,80px)] leading-none" aria-hidden>
              <Icon3D e="🤗" />
            </span>
          )}
        </div>
      </div>
      <div className="flex min-h-[clamp(140px,27dvh,250px)] w-full shrink-0 items-center justify-center gap-4 short:h-full short:w-[46%] short:flex-wrap short:content-center">
        {!way ? (
          round.ways.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              disabled={tried.includes(id)}
              className={`kid-btn flex aspect-square w-[min(29vw,24dvh,180px)] flex-col items-center justify-center gap-1 rounded-[2rem] border-4 border-white bg-white shadow-lg short:w-[29vh] ${tried.includes(id) ? "opacity-25" : ""}`}
            >
              <span className="text-[clamp(44px,min(14vw,11dvh),92px)] leading-none short:text-[13vh]" aria-hidden>
                <Icon3D e={WAYS[id].emoji} />
              </span>
              <span className="px-1 text-center text-[clamp(14px,min(3.8vw,2.6dvh),22px)] leading-tight font-black text-teal-900 short:text-[4.4vh]">{lang === "en" ? WAYS[id].name.en : WAYS[id].name.vi}</span>
            </button>
          ))
        ) : way === "count" ? (
          Array.from({ length: 5 }, (_, i) => (
            <button key={i} type="button" onClick={act} aria-label={`${i + 1}`} className={`kid-btn w-[min(16vw,16dvh,110px)] transition-opacity short:w-[24vh] ${i > step ? "opacity-40" : ""}`} disabled={i !== step}>
              <svg viewBox="0 0 100 100" aria-hidden>
                <path d="M50 6 L63 36 L95 39 L71 60 L78 92 L50 75 L22 92 L29 60 L5 39 L37 36 Z" fill={i < step ? "#FACC15" : "#fff"} stroke="#F59E0B" strokeWidth="5" strokeLinejoin="round" />
                <text x="50" y="66" fontSize="34" fontWeight="900" textAnchor="middle" fill="#92400E">
                  {i + 1}
                </text>
              </svg>
            </button>
          ))
        ) : (
          <button type="button" onClick={act} aria-label={lang === "en" ? WAYS[way].name.en : WAYS[way].name.vi} className="flex h-[clamp(140px,27dvh,250px)] w-[clamp(140px,27dvh,250px)] items-center justify-center short:h-[70vh] short:w-[70vh]">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full"
              style={{ transform: `scale(${big ? 1 : 0.55})`, transition: way === "breathe" ? `transform ${big ? IN_MS : OUT_MS}ms ease-in-out` : "transform 500ms ease-out" }}
              aria-hidden
            >
              {way === "breathe" ? (
                <>
                  <path d="M50 88 q-6 8 0 12" stroke="#64748B" strokeWidth="2" fill="none" />
                  <ellipse cx="50" cy="46" rx="38" ry="42" fill="#2DD4BF" />
                  <path d="M44 90 L50 84 L56 90 Z" fill="#0F9D8A" />
                  <ellipse cx="36" cy="30" rx="8" ry="13" fill="#fff" opacity="0.55" transform="rotate(25 36 30)" />
                </>
              ) : (
                <path d="M50 92 C8 62 4 40 10 27 C19 8 42 11 50 30 C58 11 81 8 90 27 C96 40 92 62 50 92 Z" fill="#FB7185" />
              )}
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
