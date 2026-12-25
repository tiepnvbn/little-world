"use client";

import { useCallback, useEffect, useState } from "react";
import type { PlayLevel, GameApi } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import type { VocabWord } from "./words";
import { buildFindTargets, findPool, findRoundLength, findStars, HINT_AFTER } from "./findLogic";

/**
 * "Find it" round for a picture-word lesson: says an English word, the child
 * taps that thing in the scene. A wrong tap names what was tapped (so it still
 * teaches); after two wrong taps the scene shows where the word is. The round
 * ends inside the lesson (not with `api.complete`) so the words already heard
 * in "learn" mode stay saved.
 */
export function useFindGame({
  words,
  age,
  easy,
  active,
  paused,
  api,
  onHint,
}: {
  /** Words that can be asked (the current room, or the whole body). */
  words: VocabWord[];
  age: PlayLevel;
  /** Smaller word list for 2–3 year olds. */
  easy?: string[];
  /** Find mode is on. */
  active: boolean;
  paused: boolean;
  api: GameApi;
  /** Show the child where a word is. */
  onHint(id: string): void;
}) {
  const { t } = useI18n();
  const timers = usePausableTimers(paused);
  const [targets, setTargets] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [misses, setMisses] = useState(0);
  const [feedback, setFeedback] = useState<{ id: string; ok: boolean } | null>(null);
  const [stars, setStars] = useState<number | null>(null);
  /** Rounds started since find mode opened; the how-to-play line comes before the first. */
  const [roundNo, setRoundNo] = useState(0);

  const byId = useCallback((id: string) => words.find((w) => w.id === id), [words]);
  const target = targets[index] ? byId(targets[index]) ?? null : null;

  const start = () => {
    const pool = findPool(words.map((w) => w.id), age, easy);
    setTargets(buildFindTargets(pool, findRoundLength(age), Math.random, api.asked()));
    setIndex(0);
    setMistakes(0);
    setMisses(0);
    setFeedback(null);
    setStars(null);
  };

  // A new round each time find mode opens or the room changes (adjusting state while rendering).
  const roundKey = active ? words.map((w) => w.id).join(",") : "";
  const [seenKey, setSeenKey] = useState("");
  if (seenKey !== roundKey) {
    setSeenKey(roundKey);
    if (active) {
      start();
      setRoundNo(seenKey === "" ? 0 : (n) => n + 1);
    } else {
      setTargets([]);
    }
  }

  const prompt = useCallback(() => {
    if (target) void speakParts(t.vocabFind(target));
  }, [target, t]);

  useEffect(() => {
    if (target) api.markAsked([target.id]);
  }, [target, api]);

  // Ask each word (with the how-to-play line before the first one).
  useEffect(() => {
    if (!active || paused || !target || stars != null) return;
    const first = roundNo === 0 && index === 0;
    const timer = setTimeout(() => void speakParts(first ? [...t.vocabFindIntro, ...t.vocabFind(target)] : t.vocabFind(target)), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, index, targets]);

  const answer = (id: string) => {
    if (!active || paused || !target || feedback?.ok || stars != null) return;
    const tapped = byId(id);
    if (!tapped) return;
    if (id === target.id) {
      setFeedback({ id, ok: true });
      api.correct({ word: id, mode: "find" });
      timers.afterSpeech(speakParts(t.vocabFound(target)), () => {
        setFeedback(null);
        setMisses(0);
        const next = index + 1;
        if (next >= targets.length) {
          const s = findStars(mistakes);
          setStars(s);
          api.levelComplete(next);
          playSfx("tada");
          void speakParts(t.vocabFindDone);
        } else {
          setIndex(next);
        }
      }, 2400);
    } else {
      setFeedback({ id, ok: false });
      setMistakes((m) => m + 1);
      api.incorrect({ word: id, expected: target.id, mode: "find" });
      void speakParts(t.vocabNotThis(tapped));
      const m = misses + 1;
      setMisses(m);
      if (m >= HINT_AFTER) timers.schedule(() => onHint(target.id), 1400);
    }
  };

  return {
    target,
    index,
    total: targets.length,
    feedback,
    /** Set once the round is over. */
    stars,
    answer,
    prompt,
    again: () => {
      start();
      setRoundNo((n) => n + 1);
    },
  };
}
