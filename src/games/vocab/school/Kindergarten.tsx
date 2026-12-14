"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { SCHOOL } from "../words";
import { SceneLesson } from "../SceneLesson";
import { SCHOOL_BUILDERS } from "./school";

/** "Kindergarten": the classroom, the art and music corner and the playground in 3D. */
export default function Kindergarten(props: GameProps) {
  const { t, ui } = useI18n();
  return <SceneLesson places={SCHOOL} builders={SCHOOL_BUILDERS} intro={t.schoolIntro} done={t.schoolDone} hint={ui.marketHint} game={props} />;
}
