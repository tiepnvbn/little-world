"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { PARK_BUILDERS } from "@/games/vocab/park/park";
import { RolePlayDay } from "../day/RolePlayDay";
import { PARK_DAY } from "./script";

/** "A Day at the Park": mum takes the child round the pond, the garden and a picnic. */
export default function ParkDay(props: GameProps) {
  const { t } = useI18n();
  return <RolePlayDay script={PARK_DAY} builders={PARK_BUILDERS} intro={t.parkDayIntro} game={props} />;
}
