"use client";

import { getSettings } from "@/game-engine/settings";
import { getActivity, recentWords } from "@/services/parent/activity";
import { picturesFor, type PlacePicture } from "./placePictures";

/** How far back a met word still comes back in the skill games. */
const DAYS = 14;

/** Pictures of the place words this child met in the last two weeks, most recent first. Client only. */
export function metPictures(): PlacePicture[] {
  if (typeof window === "undefined") return [];
  return picturesFor(recentWords(getActivity(getSettings().child.id), DAYS, new Date()));
}
