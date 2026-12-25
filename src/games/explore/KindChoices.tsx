"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { Pic } from "@/games/shared/ActionPic";
import { kindRounds, situationById, type KindRound } from "./data";

/** Bé sẽ làm gì?: a little situation, two things to do; pick the kind one. */
export default function KindChoices(props: GameProps) {
  const { t } = useI18n();
  const spec = useMemo<PickSpec<KindRound>>(
    () => ({
      accent: "#DB2777",
      build: (level, asked) => kindRounds(level, Math.random, asked),
      keyOf: (r) => r.situation,
      prompt: (r) => t.line(situationById(r.situation).ask),
      right: (r) => t.line(situationById(r.situation).why),
      wrong: (r) => t.line(situationById(r.situation).oops),
      detail: (_, r) => ({ situation: r.situation }),
      label: () => "",
      max: 240,
      top: (r) => (
        <div className="rounded-3xl bg-white/80 p-1 shadow" aria-hidden>
          <Pic id={situationById(r.situation).scene} size={280} className="size-[min(56vw,30vh,300px)]" />
        </div>
      ),
      option: (id, size) => (
        <Pic id={id} size={Math.round(size * 0.92)} />
      ),
    }),
    [t],
  );
  return <PickGame {...props} spec={spec} />;
}
