"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { SUM_TEXT, sumRounds, sumKey, type SumRound } from "./more";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** The story as a picture: the apples there first, then the ones added (green) or eaten (faded, crossed). */
function Apples({ r, solved }: { r: SumRound; solved: boolean }) {
  const apple = (key: string, cls = "") => (
    <span key={key} className={`leading-none ${cls}`} style={{ fontSize: "min(9vw, 7vh, 56px)" }}>
      <Icon3D e="🍎" />
    </span>
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-white/85 px-4 py-3 shadow" role="img" aria-label={`${r.a} ${r.op} ${r.b}`}>
      {r.op === "+" ? (
        <>
          <span className="flex flex-wrap gap-1">{Array.from({ length: r.a }, (_, i) => apple(`a${i}`))}</span>
          <span className="text-4xl font-black text-slate-500">+</span>
          <span className="flex flex-wrap gap-1 rounded-2xl bg-green-100 px-1">{Array.from({ length: r.b }, (_, i) => apple(`b${i}`))}</span>
        </>
      ) : (
        <span className="flex flex-wrap gap-1">
          {Array.from({ length: r.a }, (_, i) => (i >= r.a - r.b ? apple(`x${i}`, "opacity-30 grayscale") : apple(`k${i}`)))}
          <span className="ml-2 text-4xl" aria-hidden>
            <Icon3D e="🐻" />
          </span>
        </span>
      )}
      {solved && <span className="ml-2 text-3xl font-black text-slate-600">= {r.answer}</span>}
    </div>
  );
}

/** Thêm và bớt: little apple stories, adding within 5 (four) or 10 and taking away (five). */
export default function AddTake(props: GameProps) {
  const spec = useMemo<PickSpec<SumRound>>(
    () => ({
      accent: "#16A34A",
      build: (level, asked) => sumRounds(level, Math.random, asked),
      keyOf: sumKey,
      prompt: (r) => [SUM_TEXT.ask(r.a, r.b, r.op)],
      right: (r) => [SUM_TEXT.right(Number(r.answer))],
      wrong: () => [SUM_TEXT.wrong],
      detail: (id, r) => ({ answer: Number(id), op: r.op }),
      label: (id) => id,
      max: 140,
      top: (r, solved) => <Apples r={r} solved={solved} />,
      option: (id, size) => (
        <span className="leading-none font-black text-slate-700" style={{ fontSize: size * 0.5 }}>
          {id}
        </span>
      ),
    }),
    [],
  );
  return <PickGame {...props} spec={spec} />;
}
