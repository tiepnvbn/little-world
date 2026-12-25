"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { PickGame, type PickRound, type PickSpec } from "@/games/shared/PickGame";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { JOB_TEXT, jobById, jobRounds } from "./data";

/** Ai làm nghề này?: see a tool, tap the person who uses it. */
export default function Jobs(props: GameProps) {
  const { t, lang } = useI18n();
  const spec = useMemo<PickSpec<PickRound>>(
    () => ({
      accent: "#7C3AED",
      build: (level, asked) => jobRounds(level, Math.random, asked),
      keyOf: (r) => r.answer,
      prompt: (r) => t.line(jobById(r.answer).ask),
      right: (r) => t.line(jobById(r.answer).right),
      wrong: (_, id) => t.line(JOB_TEXT.wrong(jobById(id))),
      detail: (id) => ({ job: id }),
      label: (id) => (lang === "en" ? jobById(id).name.en : jobById(id).name.vi),
      top: (r) => (
        <div className="rounded-3xl bg-white/80 px-6 py-2 leading-none shadow" style={{ fontSize: "min(14vw, 16vh, 110px)" }} aria-hidden>
          <Icon3D e={jobById(r.answer).tool} />
        </div>
      ),
      option: (id, size) => (
        <span className="leading-none" style={{ fontSize: size * 0.55 }} aria-hidden>
          <Icon3D e={jobById(id).person} />
        </span>
      ),
    }),
    [t, lang],
  );
  return <PickGame {...props} spec={spec} />;
}
