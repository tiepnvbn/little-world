"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { starsFor } from "@/games/animal-sounds/logic";
import { Shell } from "@/games/toddler/Shell";
import { basketFor, RULE_COLORS, RULE_TEXT, ruleRounds, ruleKeys, type Rule, type RuleCard, type RuleRound } from "./data";
import type { RoundProps } from "./shared";

const ACCENT = "#7C3AED";

const SHAPE: Record<RuleCard["shape"], string> = {
  star: "M50 8 L62 37 L93 39 L69 59 L77 90 L50 73 L23 90 L31 59 L7 39 L38 37 Z",
  heart: "M50 88 C10 60 6 40 12 27 C20 10 42 12 50 30 C58 12 80 10 88 27 C94 40 90 60 50 88 Z",
  flower: "M50 34 C44 4 82 8 70 38 C100 30 100 66 70 60 C84 90 46 96 50 68 C44 96 8 86 30 60 C0 66 2 28 30 38 C18 10 54 4 50 34 Z",
  moon: "M64 8 C34 8 14 28 14 52 C14 78 36 94 62 92 C76 91 86 84 90 76 C62 80 46 64 46 44 C46 28 52 16 64 8 Z",
};

function Card({ card, grey }: { card: RuleCard; grey?: "color" | "shape" }) {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
      <path d={SHAPE[card.shape]} fill={grey === "color" ? "#CBD5E1" : RULE_COLORS[card.color]} stroke="#00000018" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/** The rule in force, for eyes that do not read: spots of paint, or shapes without a colour. */
function RuleSign({ rule }: { rule: Rule }) {
  return rule === "color" ? (
    <svg viewBox="0 0 130 40" className="h-full" aria-hidden>
      {Object.values(RULE_COLORS).map((c, i) => (
        <circle key={c} cx={20 + i * 30} cy="20" r="13" fill={c} />
      ))}
    </svg>
  ) : (
    <svg viewBox="0 0 130 40" className="h-full" aria-hidden>
      {(["star", "heart", "flower", "moon"] as const).map((s, i) => (
        <path key={s} d={SHAPE[s]} transform={`translate(${5 + i * 31} 6) scale(.28)`} fill="none" stroke="#475569" strokeWidth="10" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** Đổi luật rồi!: sort by colour, then the rule changes to shape (and back). */
export default function RuleGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => ruleRounds(age, Math.random, asked), keysOf: ruleKeys, savedState, api, starsFor });
  const say = round.rule === "color" ? (round.switched ? RULE_TEXT.toColor : RULE_TEXT.color) : round.switched ? RULE_TEXT.toShape : RULE_TEXT.shape;
  return (
    // The rule is said when it starts and when it changes; the speaker button says it again.
    <Shell total={total} index={index} accent={ACCENT} ask={say} quiet={paused || done || (index > 0 && !round.switched)}>
      <Baskets key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Baskets({ round, paused, still, api, onMiss, onDone }: RoundProps<RuleRound> & { api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const [picked, setPicked] = useState<{ i: number; ok: boolean } | null>(null);

  const drop = (i: number) => {
    if (paused || picked?.ok) return;
    const ok = i === basketFor(round);
    setPicked({ i, ok });
    if (ok) {
      api.correct({ rule: round.rule });
      timers.schedule(onDone, 850);
      return;
    }
    onMiss();
    api.incorrect({ rule: round.rule });
    void speakParts(t.line(round.rule === "color" ? RULE_TEXT.notColor : RULE_TEXT.notShape));
    timers.schedule(() => setPicked(null), 800);
  };

  const name = lang === "en" ? (round.rule === "color" ? "Colour" : "Shape") : round.rule === "color" ? "Màu" : "Hình";
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly gap-3 short:flex-row">
      <div className="flex shrink-0 flex-col items-center gap-3">
        <div className={`flex h-14 items-center gap-3 rounded-full border-4 border-violet-300 bg-white px-5 shadow ${round.switched && !still ? "animate-bounce-in" : ""}`}>
          <span className="text-2xl font-black text-violet-700">{name}</span>
          <span className="h-8">
            <RuleSign rule={round.rule} />
          </span>
        </div>
        <div
          className={`w-[clamp(120px,min(42vw,26dvh),230px)] rounded-[2rem] bg-white p-5 shadow-xl transition duration-500 short:w-[38vh] ${picked?.ok ? "scale-50 opacity-0" : still ? "" : "animate-bounce-in"}`}
        >
          <Card card={round.card} />
        </div>
      </div>
      <div className="flex w-full max-w-2xl justify-center gap-4 short:w-auto">
        {round.baskets.map((b, i) => {
          const state = picked?.i === i ? (picked.ok ? "ok" : "no") : null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => drop(i)}
              aria-label={`${lang === "en" ? "Basket" : "Giỏ"} ${i + 1}`}
              className={`kid-btn relative w-[clamp(130px,min(44vw,30dvh),270px)] ${!still && state === "no" ? "animate-wiggle" : ""} short:w-[44vh]`}
              style={{ aspectRatio: "1 / 1" }}
            >
              <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden>
                <path d="M24 48 C24 -2 96 -2 96 48" fill="none" stroke="#A16207" strokeWidth="8" />
                <path d="M8 44 H112 L100 108 Q98 116 90 116 H30 Q22 116 20 108 Z" fill={state === "ok" ? "#86EFAC" : state === "no" ? "#FDA4AF" : "#F2C879"} />
                <rect x="3" y="38" width="114" height="14" rx="7" fill="#D99A4E" />
              </svg>
              <span className="absolute top-[47%] left-1/2 w-[44%] -translate-x-1/2 rounded-2xl bg-white p-[5%]">
                <Card card={b} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
