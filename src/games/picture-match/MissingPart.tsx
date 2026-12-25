"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { useI18n } from "@/game-engine/settings";
import { MatchShell } from "./MatchShell";
import { Pie, Slice, sliceFrame } from "./PieArt";
import { buildSliceRounds, sliceKeys, matchStars, sliceConfig } from "./logic";

const ACCENT = "#F08C2E";

/** Ghép phần còn thiếu: a pizza / cake / fruit with one slice cut out; pick the slice that fits. */
export default function MissingPart({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => sliceConfig(age), [age]);
  const { t, ui } = useI18n();
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildSliceRounds(cfg, Math.random, asked),
    keysOf: sliceKeys,
    savedState,
    api,
    starsFor: matchStars,
  });
  const start = (round.missing * 360) / round.slices;
  const frame = sliceFrame(start, round.options);

  return (
    <MatchShell
      accent={ACCENT}
      index={index}
      total={total}
      done={done}
      paused={paused}
      reducedMotion={reducedMotion}
      api={api}
      prompt={t.partIntro}
      answer={String(round.slices)}
      choices={round.options.map((n) => ({
        key: String(n),
        label: ui.sliceOf(n),
        art: <Slice theme={round.theme} n={n} start={start} frame={frame} />,
      }))}
      board={(solved) => <Pie theme={round.theme} slices={round.slices} missing={round.missing} filled={solved} />}
      onCorrect={() => t.fits}
      onMistake={addMistake}
      next={next}
    />
  );
}
