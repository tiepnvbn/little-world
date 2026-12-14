"use client";

import { useRef } from "react";
import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { BODY_PARTS, type VocabWord } from "../words";
import { WordCard, WordChips } from "../WordPanel";
import { TapScene, type TapSceneHandle, type TapView } from "../TapScene";
import { useVocabLesson } from "../useVocabLesson";
import { buildBody } from "./bodyModel";

const WORDS = BODY_PARTS.words;
const VIEW: TapView = { fit: [2.8, 5], center: [0, 0.45, 0], elevation: 0.03, step: Math.PI / 2 };

/**
 * "My Body": a cartoon child the kid can spin all the way round (swipe or the
 * arrow buttons) and tap anywhere to hear the English name of that part
 * ("Nose!" then "cái mũi"). The word list works the other way round: tap a
 * word and the figure turns to show it. Done once every part was heard.
 */
export default function BodyParts({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const { heard, current, learn } = useVocabLesson({ words: WORDS, savedState, api, paused, intro: t.bodyIntro, done: t.bodyDone });

  const pickWord = (w: VocabWord) => {
    if (paused) return;
    scene.current?.show(w.id, true);
    learn(w.id);
  };

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <WordCard word={current} hint={ui.bodyHint} count={heard.length} total={WORDS.length} showMeaning={mode !== "en"} />
      <TapScene
        ref={scene}
        build={buildBody}
        view={VIEW}
        word={current?.en ?? null}
        paused={paused}
        reducedMotion={reducedMotion}
        labels={ui}
        onPart={learn}
      />
      <WordChips words={WORDS} heard={heard} current={current?.id ?? null} showMeaning={mode !== "en"} onPick={pickWord} />
    </div>
  );
}
