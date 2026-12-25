"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { useI18n } from "@/game-engine/settings";
import { ObjectArt } from "@/games/color-matching/ObjectArt";
import { MatchShell } from "./MatchShell";
import { buildHalvesRounds, halvesConfig, matchStars, objectById, objectHex, type Split } from "./logic";

const ACCENT = "#E25555";

/** viewBox of the first (left / top) or second (right / bottom) half. */
const half = (split: Split, second: boolean) =>
  split === "v" ? (second ? "50 0 50 100" : "0 0 50 100") : second ? "0 50 100 50" : "0 0 100 50";

function Half({ id, split, second }: { id: string; split: Split; second: boolean }) {
  return <ObjectArt id={id} hex={objectHex(id)} viewBox={half(split, second)} className="h-full w-full" />;
}

/** Ghép hai nửa: half a picture is shown; pick its other half. */
export default function TwoHalves({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => halvesConfig(age), [age]);
  const { t, ui, lang } = useI18n();
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildHalvesRounds(cfg, Math.random, asked),
    keysOf: (r) => r.object,
    savedState,
    api,
    starsFor: matchStars,
  });
  const object = objectById(round.object);
  const name = (id: string) => (lang === "en" ? objectById(id).en : objectById(id).name);
  const vertical = round.split === "v";
  const prompt = useMemo(() => t.halvesPrompt(object), [t, object]);

  return (
    <MatchShell
      accent={ACCENT}
      index={index}
      total={total}
      done={done}
      paused={paused}
      reducedMotion={reducedMotion}
      api={api}
      prompt={prompt}
      answer={round.object}
      choices={round.options.map((id) => ({
        key: id,
        label: ui.halfOf(name(id)),
        art: (
          <div className={`mx-auto h-full ${vertical ? "w-1/2" : "flex w-full items-center"}`}>
            <div className={vertical ? "h-full w-full" : "h-1/2 w-full"}>
              <Half id={id} split={round.split} second />
            </div>
          </div>
        ),
      }))}
      board={(solved) => (
        <div className={`flex h-full w-full ${vertical ? "flex-row" : "flex-col"}`}>
          <div className="min-h-0 min-w-0 flex-1">
            <Half id={round.object} split={round.split} second={false} />
          </div>
          <div
            className={`min-h-0 min-w-0 flex-1 rounded-2xl ${
              solved ? "" : "border-4 border-dashed border-slate-300 bg-slate-50"
            } grid place-items-center`}
          >
            {solved ? (
              <Half id={round.object} split={round.split} second />
            ) : (
              <span className="text-5xl font-black text-slate-300 sm:text-7xl">?</span>
            )}
          </div>
        </div>
      )}
      onCorrect={() => t.halvesCorrect(object)}
      onMistake={addMistake}
      next={next}
    />
  );
}
