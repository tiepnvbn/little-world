"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { PickGame, type PickRound, type PickSpec } from "@/games/shared/PickGame";
import { LETTER_TEXT, letterRounds, vnLetter } from "./data";

const COLORS = ["#E4572E", "#2E86DE", "#3FB466", "#9B5DE5", "#F08C2E", "#14A08E"];

/** Chữ cái tiếng Việt: hear "bờ", tap b. */
export default function VnLetters(props: GameProps) {
  const spec = useMemo<PickSpec<PickRound>>(
    () => ({
      accent: "#E4572E",
      build: (level, asked) => letterRounds(level, Math.random, asked),
      keyOf: (r) => r.answer,
      prompt: (r) => [LETTER_TEXT.find(vnLetter(r.answer))],
      right: (r) => [LETTER_TEXT.right(vnLetter(r.answer))],
      wrong: (_, id) => [LETTER_TEXT.wrong(vnLetter(id))],
      detail: (id) => ({ vnletter: id }),
      label: (id) => id,
      top: (r, solved) => (
        <div className="min-w-28 rounded-3xl bg-white px-5 py-2 text-center text-xl font-extrabold text-slate-700 shadow-md sm:text-3xl">
          {solved ? `${vnLetter(r.answer).emoji} ${vnLetter(r.answer).word}` : "❓"}
        </div>
      ),
      option: (id, size) => (
        <span className="leading-none font-extrabold" style={{ fontSize: size * 0.5, color: COLORS[id.charCodeAt(0) % COLORS.length] }}>
          {id.toUpperCase()}
          <span style={{ fontSize: size * 0.32 }}>{id}</span>
        </span>
      ),
    }),
    [],
  );
  return <PickGame {...props} spec={spec} />;
}
