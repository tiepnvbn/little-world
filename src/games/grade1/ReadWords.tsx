"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { READ_TEXT, readRounds, readWord, type ReadRound } from "./more";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** Đọc chữ: a picture, and its name written among other words; the bear reads the right one out. */
export default function ReadWords(props: GameProps) {
  const spec = useMemo<PickSpec<ReadRound>>(
    () => ({
      accent: "#0EA5E9",
      build: (level, asked) => readRounds(level, Math.random, asked),
      keyOf: (r) => r.word,
      prompt: () => [READ_TEXT.find],
      right: (r) => [READ_TEXT.right(readWord(r.word)!)],
      wrong: (_, id) => [READ_TEXT.wrong(id)],
      detail: (id) => ({ word: id }),
      label: (id) => id,
      top: (r) => (
        <span className="rounded-[2rem] bg-white/90 px-6 py-2 leading-none shadow" style={{ fontSize: "min(22vw, 18vh, 140px)" }} aria-hidden>
          <Icon3D e={(readWord(r.word)?.emoji) ?? ""} />
        </span>
      ),
      option: (id, size) => (
        <span className="leading-none font-extrabold text-slate-700" style={{ fontSize: size * 0.36 }}>
          {id}
        </span>
      ),
    }),
    [],
  );
  return <PickGame {...props} spec={spec} />;
}
