"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { DOCTOR } from "../words";
import { SceneLesson } from "../SceneLesson";
import { DOCTOR_BUILDERS } from "./doctor";

/** "The Doctor": the check-up room, the waiting room and the pharmacy in 3D. */
export default function Clinic(props: GameProps) {
  const { t, ui } = useI18n();
  return <SceneLesson places={DOCTOR} builders={DOCTOR_BUILDERS} intro={t.doctorIntro} done={t.doctorDone} hint={ui.marketHint} game={props} />;
}
