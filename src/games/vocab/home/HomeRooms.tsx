"use client";

import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { ROOMS } from "../words";
import { SceneLesson } from "../SceneLesson";
import { ROOM_BUILDERS } from "./rooms";

/** "My Home": living room, bedroom, kitchen and bathroom in 3D; tap a thing to hear its name. */
export default function HomeRooms(props: GameProps) {
  const { t, ui } = useI18n();
  return <SceneLesson places={ROOMS} builders={ROOM_BUILDERS} intro={t.homeIntro} done={t.homeDone} hint={ui.homeHint} game={props} />;
}
