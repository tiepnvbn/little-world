"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { starsFor } from "@/games/animal-sounds/logic";
import { buildSortRounds, sortKeys, findItem, setOfGroup, sortConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#3FB466";

/** Sorting: one picture at a time goes into the right one of two baskets. */
export default function SortingGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => sortConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildSortRounds(cfg, Math.random, asked),
    keysOf: sortKeys,
    savedState,
    api,
    starsFor,
  });
  const set = setOfGroup(round.group);
  const { item } = findItem(round.item);
  const [picked, setPicked] = useState<{ group: string; ok: boolean } | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setPicked(null);
  }

  const sayItem = useCallback(() => speakParts(t.sortItem(item)), [t, item]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void (index === 0 ? speakParts([...t.sortIntro(set), ...t.sortItem(item)]) : sayItem()), 350);
    return () => clearTimeout(t1);
    // Once per item (and again after resume).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, done]);

  const choose = (groupId: string) => {
    if (paused || picked?.ok) return;
    const g = set.groups.find((x) => x.id === groupId)!;
    if (groupId === round.group) {
      setPicked({ group: groupId, ok: true });
      playSfx("correct");
      api.correct({ item: item.id, word: item.en });
      timers.afterSpeech(speakParts(t.sortRight(item, g)), next, 2300);
    } else {
      setPicked({ group: groupId, ok: false });
      playSfx("wrong");
      addMistake();
      api.incorrect({ item: item.id, group: groupId });
      void speakParts(t.sortWrong);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 700);
    }
  };

  const landed = picked?.ok ? picked.group : null;

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton onClick={() => void sayItem()} accent={ACCENT} label={ui.listen} />
        <RoundDots total={total} done={index} accent={ACCENT} />
      </div>
      <div className="flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 sm:gap-10">
        <div
          key={index}
          className={`flex aspect-square w-[clamp(120px,34vw,210px)] items-center justify-center rounded-[2.5rem] bg-white shadow-xl ${
            !reducedMotion ? (landed ? "scale-75 opacity-0 transition duration-500" : "animate-bounce-in") : landed ? "opacity-30" : ""
          }`}
          role="img"
          aria-label={lang === "en" ? item.en : item.vi}
        >
          <span className="text-[clamp(80px,22vw,140px)] leading-none" aria-hidden>
            <Icon3D e={item.emoji} />
          </span>
        </div>
        <div className="grid w-full grid-cols-2 gap-3 sm:gap-6">
          {set.groups.map((g) => {
            const state = picked?.group === g.id ? (picked.ok ? "ok" : "no") : null;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => choose(g.id)}
                className={`kid-btn flex min-h-[clamp(130px,30vh,240px)] flex-col items-center justify-center gap-2 rounded-[2rem] border-4 bg-white/80 p-3 shadow-lg ${
                  state === "ok" ? "border-green-400 bg-green-50" : state === "no" ? "border-rose-300" : "border-white"
                } ${!reducedMotion && state === "no" ? "animate-wiggle" : ""}`}
              >
                <span className="text-[clamp(48px,12vw,88px)] leading-none" aria-hidden>
                  <Icon3D e={(landed === g.id ? item.emoji : g.emoji) ?? ""} />
                </span>
                <span className="text-center text-lg font-extrabold text-slate-700 sm:text-2xl">{lang === "en" ? g.label.en : g.label.vi}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
