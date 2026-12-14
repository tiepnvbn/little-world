"use client";

import { useEffect, useState } from "react";
import type { GameApi } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { heardFromIds, type VocabWord } from "./words";

/**
 * Shared state for the tap-to-learn lessons: which word was heard last, which
 * words were heard at all (saved so the child can continue), the intro line
 * and the "all done" ending once every word was heard.
 */
export function useVocabLesson({
  words,
  savedState,
  api,
  paused,
  intro,
  done,
  active = true,
}: {
  words: VocabWord[];
  savedState: unknown;
  api: GameApi;
  paused: boolean;
  intro: SpeechPart[];
  done: SpeechPart[];
  /** False while the lesson shows another mode (the intro is not said). */
  active?: boolean;
}) {
  const { t } = useI18n();
  const timers = usePausableTimers(paused);
  const [heard, setHeard] = useState<string[]>(() => heardFromIds(savedState, words));
  const [current, setCurrent] = useState<VocabWord | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (paused || !active) return;
    const timer = setTimeout(() => void speakParts(intro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const learn = (id: string) => {
    const w = words.find((x) => x.id === id);
    if (!w || finished || paused) return;
    playSfx("pop");
    setCurrent(w);
    const next = heard.includes(w.id) ? heard : [...heard, w.id];
    setHeard(next);
    api.correct({ word: w.id });
    if (next.length === words.length) {
      setFinished(true);
      api.clearState();
      void speakParts(t.vocabTap(w)).then(() => {
        timers.schedule(() => {
          void speakParts(done).then(() => api.complete({ stars: 3 }));
        }, 300);
      });
    } else {
      api.saveState({ heard: next });
      void speakParts(t.vocabTap(w));
    }
  };

  return { heard, current, learn };
}
