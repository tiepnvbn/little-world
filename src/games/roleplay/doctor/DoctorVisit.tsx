"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { DOCTOR_BUILDERS } from "@/games/vocab/doctor/doctor";
import { RolePlayDay } from "../day/RolePlayDay";
import { DOCTOR_DAY } from "./script";

/** "A Visit to the Doctor": a gentle check-up with a friendly doctor. */
export default function DoctorVisit(props: GameProps) {
  const { t } = useI18n();
  return <RolePlayDay script={DOCTOR_DAY} builders={DOCTOR_BUILDERS} intro={t.doctorDayIntro} game={props} />;
}
