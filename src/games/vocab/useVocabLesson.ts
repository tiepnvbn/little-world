"use client";

import { useEffect, useRef, useState } from "react";
import type { GameApi } from "@/game-engine/types";
import { useFreePlay, usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { heardFromIds, type VocabWord } from "./words";

/**
 * Shared state for the tap-to-learn lessons: which word was heard last, which
 * words were heard at all (saved so the child can continue), the intro line
 * and the cheer once every word was heard. It is free play: after the cheer the
 * child goes on tapping, and leaves when they like.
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
  /** Goes up with every tap (and mode change), so the cheer never talks over the next word. */
  const taps = useRef(0);
  useFreePlay(api, active);
  useEffect(() => {
    taps.current += 1;
  }, [active]);

  useEffect(() => {
    if (paused || !active) return;
    const timer = setTimeout(() => void speakParts(intro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const learn = (id: string) => {
    const w = words.find((x) => x.id === id);
    if (!w || paused) return;
    const tap = ++taps.current;
    playSfx("pop");
    setCurrent(w);
    const fresh = !heard.includes(w.id);
    const next = fresh ? [...heard, w.id] : heard;
    setHeard(next);
    api.correct({ word: w.id });
    const spoken = speakParts(t.vocabTap(w));
    if (next.length < words.length) return api.saveState({ heard: next });
    if (!fresh) return;
    // Every word heard: a cheer, and next time the stars start anew.
    api.clearState();
    const wear = api.cheer();
    void spoken.then(() =>
      timers.schedule(() => {
        if (tap === taps.current) void speakParts([...done, ...wear]);
      }, 300),
    );
  };

  return { heard, current, learn };
}
