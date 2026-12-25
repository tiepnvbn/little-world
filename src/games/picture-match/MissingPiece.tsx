"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { useI18n } from "@/game-engine/settings";
import { MatchShell } from "./MatchShell";
import { SceneArt } from "./SceneArt";
import { buildPieceRounds, pieceKeys, matchStars, pieceConfig } from "./logic";

const ACCENT = "#2F86D6";

/** Mảnh ghép còn thiếu: a picture cut 2×2 (3×3 for 5+) with one piece missing. */
export default function MissingPiece({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => pieceConfig(age), [age]);
  const { t, ui } = useI18n();
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildPieceRounds(cfg, Math.random, asked),
    keysOf: pieceKeys,
    savedState,
    api,
    starsFor: matchStars,
  });
  const cells = round.grid * round.grid;
  const key = (p: { scene: string; cell: number }) => `${p.scene}:${p.cell}`;

  return (
    <MatchShell
      accent={ACCENT}
      index={index}
      total={total}
      done={done}
      paused={paused}
      reducedMotion={reducedMotion}
      api={api}
      prompt={t.pieceIntro}
      answer={key({ scene: round.scene, cell: round.missing })}
      choices={round.options.map((p, i) => ({
        key: key(p),
        label: ui.piece(i + 1),
        art: (
          <div className="h-full w-full overflow-hidden rounded-xl">
            <SceneArt scene={p.scene} grid={round.grid} cell={p.cell} />
          </div>
        ),
      }))}
      board={(solved) => (
        <div
          className="grid h-full w-full gap-1 overflow-hidden rounded-2xl"
          style={{ gridTemplateColumns: `repeat(${round.grid}, 1fr)`, gridTemplateRows: `repeat(${round.grid}, 1fr)` }}
        >
          {Array.from({ length: cells }, (_, cell) =>
            cell === round.missing && !solved ? (
              <div key={cell} className="grid place-items-center rounded-lg border-4 border-dashed border-slate-300 bg-slate-50">
                <span className="grid size-[45%] place-items-center rounded-full text-2xl font-black text-white sm:text-4xl" style={{ background: ACCENT }}>
                  ?
                </span>
              </div>
            ) : (
              <div key={cell} className={`overflow-hidden ${cell === round.missing && !reducedMotion ? "animate-bounce-in" : ""}`}>
                <SceneArt scene={round.scene} grid={round.grid} cell={cell} />
              </div>
            ),
          )}
        </div>
      )}
      onCorrect={() => t.fits}
      onMistake={addMistake}
      next={next}
    />
  );
}
