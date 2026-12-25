"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { flowerById, WATER_TEXT, waterRounds, type WaterRound } from "./data";
import { FlowerPot, WateringCan } from "./FlowerArt";
import { Shell } from "./Shell";

const ACCENT = "#22A35A";
const POUR_MS = 650;

/** Tưới hoa cho nở: each touch waters a pot; a few drops and the flower opens. Nothing can go wrong. */
export default function WaterFlowersGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next } = useRoundGame({ build: () => waterRounds(age), keysOf: () => [], savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={WATER_TEXT.ask} quiet={paused || done}>
      <Garden key={index} round={round} paused={paused} still={reducedMotion} api={api} onDone={next} />
    </Shell>
  );
}

function Garden({ round, paused, still, api, onDone }: { round: WaterRound; paused: boolean; still: boolean; api: GameProps["api"]; onDone: () => void }) {
  const { t } = useI18n();
  const timers = usePausableTimers(paused);
  const [drops, setDrops] = useState(() => round.flowers.map(() => 0));
  const [pouring, setPouring] = useState<number | null>(null);
  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.flowers.length, { gap: 12, max: 250 });
  const finished = drops.every((d) => d >= round.drops);

  const water = (i: number) => {
    if (paused || pouring !== null || drops[i] >= round.drops) return;
    setPouring(i);
    playSfx("whoosh");
    timers.schedule(() => {
      const now = drops.map((d, k) => (k === i ? d + 1 : d));
      setDrops(now);
      setPouring(null);
      if (now[i] < round.drops) return playSfx("pop");
      const opened = t.line(flowerById(round.flowers[i]).open);
      if (now.some((d) => d < round.drops)) {
        playSfx("snap");
        void speakParts(opened);
        return;
      }
      api.correct({ flowers: round.flowers.length });
      timers.afterSpeech(speakParts(opened), () => timers.afterSpeech(speakParts(t.line(WATER_TEXT.done)), onDone, 2000), 600);
    }, POUR_MS);
  };

  return (
    <div ref={ref} className="relative grid h-full w-full place-items-center">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
        {round.flowers.map((id, i) => (
          <button
            key={i}
            type="button"
            onPointerDown={() => water(i)}
            onClick={(e) => e.detail === 0 && water(i)}
            aria-label={flowerById(id).open.vi}
            className="relative flex touch-none items-end justify-center rounded-[2rem] bg-white/60"
            style={{ width: size, height: size }}
          >
            <span className="block" style={{ width: size * 0.66, height: size * 0.92 }}>
              <FlowerPot kind={id} water={drops[i] / round.drops} still={still} />
            </span>
            {pouring === i && (
              <span className="pointer-events-none absolute right-0 -top-2 z-10 w-[52%]">
                <WateringCan />
              </span>
            )}
          </button>
        ))}
      </div>
      {finished && (
        <span className={`pointer-events-none absolute left-1/2 top-2 text-[clamp(56px,14vw,96px)] leading-none ${still ? "" : "td-float"}`} aria-hidden>
          <Icon3D e="🦋" />
        </span>
      )}
    </div>
  );
}
