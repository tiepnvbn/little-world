"use client";

import { useMemo } from "react";
import { usePremium } from "@/services/premium/premium";
import { useMastery } from "@/services/parent/mastery";
import { roadmapShown, useRoadmap } from "@/services/parent/roadmap";
import { useProgress } from "./progress";
import { useI18n, useSettings } from "./settings";
import { weakGames, type LegContext } from "./journey";

/** What the legs of the journey are made from for the child playing now; null until the device's state is read. */
export function useLegContext(): LegContext | null {
  const { child } = useSettings();
  const { mode, lang } = useI18n();
  const premium = usePremium();
  const progress = useProgress(child.id);
  const mastery = useMastery(child.id);
  const lesson = roadmapShown(useRoadmap(child.id), child.age, lang);
  const pack = premium?.unlocked;
  return useMemo(
    () => (pack == null ? null : { age: child.age, lang: mode, pack, lesson: lesson && pack, progress, practice: weakGames(mastery) }),
    [child.age, mode, pack, lesson, progress, mastery],
  );
}
