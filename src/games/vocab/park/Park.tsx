"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { PARK } from "../words";
import { SceneLesson } from "../SceneLesson";
import { PARK_BUILDERS } from "./park";

/** "The Park": the pond, the flower garden and a picnic in 3D; tap a thing to hear its name. */
export default function Park(props: GameProps) {
  const { t, ui } = useI18n();
  return <SceneLesson places={PARK} builders={PARK_BUILDERS} intro={t.parkIntro} done={t.parkDone} hint={ui.marketHint} game={props} />;
}
