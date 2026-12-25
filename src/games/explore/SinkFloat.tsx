"use client";

import { useMemo } from "react";
import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { PickGame, type PickSpec } from "@/games/shared/PickGame";
import { FLOAT, FLOAT_TEXT, floatAsk, floatRight, floatRounds, thingById, type FloatRound } from "./data";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** Chìm hay nổi?: drop a thing in the water; does it sink or float? */
export default function SinkFloat(props: GameProps) {
  const { t, lang } = useI18n();
  const spec = useMemo<PickSpec<FloatRound>>(
    () => ({
      accent: "#0284C7",
      build: (level, asked) => floatRounds(level, Math.random, asked),
      keyOf: (r) => r.thing,
      prompt: (r) => t.line(floatAsk(thingById(r.thing))),
      right: (r) => t.line(floatRight(thingById(r.thing))),
      wrong: () => t.line(FLOAT_TEXT.wrong),
      detail: (_, r) => ({ thing: r.thing }),
      label: (id) => (lang === "en" ? (id === FLOAT ? FLOAT_TEXT.float.en : FLOAT_TEXT.sink.en) : id === FLOAT ? FLOAT_TEXT.float.vi : FLOAT_TEXT.sink.vi),
      max: 220,
      top: (r, solved) => {
        const th = thingById(r.thing);
        const down = solved && !th.floats;
        return (
          <div className="relative flex h-[min(30vh,220px)] w-[min(80vw,420px)] flex-col short:h-[min(50vh,170px)] short:w-[min(38vw,300px)] overflow-hidden rounded-3xl bg-sky-100 shadow">
            <span
              className="absolute left-1/2 -translate-x-1/2 leading-none transition-all duration-700"
              style={{ fontSize: "min(12vw, 12vh, 84px)", top: down ? "70%" : solved ? "28%" : "4%" }}
              aria-hidden
            >
              <Icon3D e={th.emoji} />
            </span>
            <div className="mt-auto h-3/5 bg-sky-400/60" />
          </div>
        );
      },
      option: (id, size) => (
        <span className="flex flex-col items-center leading-none font-extrabold text-slate-700" style={{ fontSize: size * 0.18 }}>
          <span style={{ fontSize: size * 0.4 }} aria-hidden>
            {id === FLOAT ? "⬆️" : "⬇️"}
          </span>
          {lang === "en" ? (id === FLOAT ? FLOAT_TEXT.float.en : FLOAT_TEXT.sink.en) : id === FLOAT ? FLOAT_TEXT.float.vi : FLOAT_TEXT.sink.vi}
        </span>
      ),
    }),
    [t, lang],
  );
  return <PickGame {...props} spec={spec} />;
}
