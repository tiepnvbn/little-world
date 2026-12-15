"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { SCHOOL_BUILDERS } from "@/games/vocab/school/school";
import { RolePlayDay } from "../day/RolePlayDay";
import { SCHOOL_DAY } from "./script";

/** "A Day at School": the teacher talks the child through a kindergarten day. */
export default function SchoolDay(props: GameProps) {
  const { t } = useI18n();
  return <RolePlayDay script={SCHOOL_DAY} builders={SCHOOL_BUILDERS} intro={t.schoolDayIntro} game={props} />;
}
