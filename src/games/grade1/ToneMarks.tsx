"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { TONE_TEXT, baseOf, toneOf, toneRounds, type ToneRound } from "./data";

/** Dấu thanh: hear "bà", tap the syllable with the right mark; the bear spells it, "bờ a ba, huyền bà". */
export default function ToneMarks(props: GameProps) {
  const spec = useMemo<PickSpec<ToneRound>>(
    () => ({
      accent: "#2E86DE",
      build: (level, asked) => toneRounds(level, Math.random, asked),
      keyOf: (r) => r.answer,
      prompt: (r) => [TONE_TEXT.find(r.answer)],
      right: (r) => [TONE_TEXT.right(baseOf(r.base), toneOf(r.tone))],
      wrong: (_, id) => [TONE_TEXT.wrong(id)],
      detail: (id) => ({ syllable: id }),
      label: (id) => id,
      option: (id, size) => (
        <span className="leading-none font-extrabold text-slate-700" style={{ fontSize: size * 0.42 }}>
          {id}
        </span>
      ),
    }),
    [],
  );
  return <PickGame {...props} spec={spec} />;
}
