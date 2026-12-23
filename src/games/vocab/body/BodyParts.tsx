"use client";

import { startsInFind } from "@/game-engine/world";
import { useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, stopSpeech } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { BODY_PARTS, type VocabWord } from "../words";
import { FindCard, ModeTabs, WordCard, WordChips, bubble, type LessonMode } from "../WordPanel";
import { TapScene, type TapSceneHandle, type TapView } from "../TapScene";
import { useVocabLesson } from "../useVocabLesson";
import { useFindGame } from "../useFindGame";
import { EASY_BODY_PARTS } from "../findLogic";
import { buildBody } from "./bodyModel";

const WORDS = BODY_PARTS.words;
const VIEW: TapView = { fit: [2.8, 5], center: [0, 0.45, 0], elevation: 0.03, step: Math.PI / 2, softLight: true };

/**
 * "My Body": a sculpted cartoon child the kid can spin all the way round (swipe or the
 * arrow buttons) and tap anywhere to hear the English name of that part
 * ("Nose!" then "cái mũi"). The word list works the other way round: tap a
 * word and the figure turns to show it. Done once every part was heard.
 * "Find it" mode asks for a part ("Find the nose!") and the child taps it.
 */
export default function BodyParts({ age, paused, savedState, api, reducedMotion, next }: GameProps) {
  const { t, ui, mode: lang } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const [mode, setMode] = useState<LessonMode>(() => (startsInFind() ? "find" : "learn"));
  const { heard, current, learn } = useVocabLesson({ words: WORDS, savedState, api, paused, intro: t.bodyIntro, done: t.bodyDone, active: mode === "learn" });
  const find = useFindGame({
    words: WORDS,
    age,
    easy: EASY_BODY_PARTS,
    active: mode === "find",
    paused,
    api,
    onHint: (id) => scene.current?.show(id, true),
  });
  const showMeaning = lang !== "en";
  const found = find.feedback ? WORDS.find((w) => w.id === find.feedback?.id) ?? null : null;

  const switchMode = (m: LessonMode) => {
    if (paused || m === mode) return;
    stopSpeech();
    playSfx("whoosh");
    setMode(m);
  };

  const pickWord = (w: VocabWord) => {
    if (paused) return;
    scene.current?.show(w.id, true);
    learn(w.id);
  };

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <div className="flex w-full max-w-4xl shrink-0 flex-col items-center gap-2 short:w-40 short:self-stretch">
        <ModeTabs mode={mode} labels={ui} onChange={switchMode} hidden={age <= 3} />
        {mode === "learn" ? (
          <WordCard word={current} hint={ui.bodyHint} count={heard.length} total={WORDS.length} showMeaning={showMeaning} more={{ label: ui.findMode, go: () => switchMode("find") }} />
        ) : (
          <FindCard
            found={found}
            ok={find.feedback?.ok ?? false}
            index={find.index}
            total={find.total}
            stars={find.stars}
            hint={ui.findWordHint}
            showMeaning={showMeaning}
            listenLabel={ui.listen}
            againLabel={ui.replay}
            onListen={find.prompt}
            onAgain={find.again}
            next={next}
            nextLabel={ui.nextGame}
          />
        )}
      </div>
      <TapScene
        ref={scene}
        build={buildBody}
        view={VIEW}
        word={bubble(mode === "learn" ? current : found, lang)}
        paused={paused}
        reducedMotion={reducedMotion}
        labels={ui}
        onPart={mode === "learn" ? learn : find.answer}
      />
      {mode === "learn" && (
        <WordChips words={WORDS} heard={heard} current={current?.id ?? null} showMeaning={showMeaning} onPick={pickWord} />
      )}
    </div>
  );
}
