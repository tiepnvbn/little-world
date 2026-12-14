"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { MARKET } from "../words";
import { SceneLesson } from "../SceneLesson";
import { MARKET_BUILDERS } from "./market";

/** "At the Supermarket": fruit and veg, food, toys and the checkout in 3D; tap a thing to hear its name. */
export default function Supermarket(props: GameProps) {
  const { t, ui } = useI18n();
  return <SceneLesson places={MARKET} builders={MARKET_BUILDERS} intro={t.marketIntro} done={t.marketDone} hint={ui.marketHint} game={props} />;
}
