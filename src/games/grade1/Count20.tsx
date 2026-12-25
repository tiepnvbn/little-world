"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { COUNT20_TEXT, count20Rounds, type CountRound20 } from "./data";

/** Two rows of ten: the first full row is "mười", then count on. */
function TenFrames({ n }: { n: number }) {
  const rows = [Math.min(n, 10), Math.max(0, n - 10)];
  return (
    <div className="flex flex-col gap-2 rounded-3xl bg-white/80 p-3 shadow" role="img" aria-label={`${n}`}>
      {rows.map((filled, r) => (
        <div key={r} className="grid grid-cols-10 gap-1.5 sm:gap-2">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="block rounded-full border-2 border-slate-200"
              style={{ width: "min(6vw, 5vh, 40px)", height: "min(6vw, 5vh, 40px)", background: i < filled ? (r === 0 ? "#F97316" : "#3B82F6") : "transparent" }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Đếm đến 20: count dots in ten-frames, pick the number. */
export default function Count20(props: GameProps) {
  const spec = useMemo<PickSpec<CountRound20>>(
    () => ({
      accent: "#F97316",
      build: (level, asked) => count20Rounds(level, Math.random, asked),
      keyOf: (r) => r.answer,
      prompt: () => [COUNT20_TEXT.find],
      right: (r) => [COUNT20_TEXT.right(r.n)],
      wrong: () => [COUNT20_TEXT.wrong],
      detail: (id) => ({ answer: Number(id) }),
      label: (id) => id,
      max: 150,
      top: (r) => <TenFrames n={r.n} />,
      option: (id, size) => (
        <span className="leading-none font-extrabold text-slate-700" style={{ fontSize: size * 0.5 }}>
          {id}
        </span>
      ),
    }),
    [],
  );
  return <PickGame {...props} spec={spec} />;
}
