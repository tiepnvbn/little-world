"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { ROOM_BUILDERS } from "@/games/vocab/home/rooms";
import { RolePlayDay } from "../day/RolePlayDay";
import { HOME_DAY } from "./script";

/** "A Day at Home": mum talks the child through a day in the four 3D rooms. */
export default function DayAtHome(props: GameProps) {
  const { t } = useI18n();
  return <RolePlayDay script={HOME_DAY} builders={ROOM_BUILDERS} intro={t.dayIntro} game={props} />;
}
