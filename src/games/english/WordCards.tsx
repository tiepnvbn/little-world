"use client";

import { useEffect, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { TOPICS, topicById, type Word } from "./vocab";
import { WordArt } from "./WordArt";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#F08A24";

/** Picture cards by topic: tap a card to hear the English word (and its Vietnamese meaning). */
export default function WordCards({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, mode } = useI18n();
  useFreePlay(api);
  const [topicId, setTopicId] = useState<string>(() =>
    typeof (savedState as { topic?: unknown })?.topic === "string" ? topicById((savedState as { topic: string }).topic).id : TOPICS[0].id,
  );
  const [current, setCurrent] = useState<Word | null>(null);
  const topic = topicById(topicId);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => void speakParts(t.vocabIntro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const chooseTopic = (id: string) => {
    if (paused) return;
    playSfx("tap");
    setTopicId(id);
    setCurrent(null);
    api.saveState({ topic: id });
    void speakParts(t.topic(topicById(id)));
  };

  const tap = (w: Word) => {
    if (paused) return;
    playSfx("pop");
    setCurrent(w);
    api.correct({ word: w.id });
    void speakParts(t.wordTap(w));
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(topic.words.length, { gap: 12, max: 200 });

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4">
      <div className="flex max-w-full shrink-0 gap-2 overflow-x-auto pb-1" role="tablist">
        {TOPICS.map((tp) => (
          <button
            key={tp.id}
            type="button"
            role="tab"
            aria-selected={tp.id === topicId}
            onClick={() => chooseTopic(tp.id)}
            className={`kid-btn flex shrink-0 items-center gap-1 rounded-full border-4 px-3 py-1 text-base font-extrabold shadow sm:text-lg ${
              tp.id === topicId ? "border-white text-white" : "border-white bg-white text-slate-600"
            }`}
            style={tp.id === topicId ? { background: ACCENT } : undefined}
          >
            <span aria-hidden><Icon3D e={tp.icon} /></span>
            {mode === "en" ? tp.en : tp.vi}
          </button>
        ))}
      </div>
      <div className="flex min-h-10 shrink-0 items-center gap-2 rounded-3xl bg-white px-4 py-1 text-xl font-extrabold text-slate-700 shadow-md sm:text-2xl">
        {current ? (
          <>
            <span>{current.en}</span>
            {mode !== "en" && <span className="text-base font-bold text-slate-500 sm:text-lg">· {current.vi}</span>}
          </>
        ) : (
          <span className="text-base font-bold text-slate-500 sm:text-lg">{mode === "en" ? "Tap a picture" : "Chạm vào hình để nghe"}</span>
        )}
      </div>
      <div ref={ref} className="grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {topic.words.map((w) => {
            const active = current?.id === w.id;
            return (
              <button
                key={`${topic.id}-${w.id}`}
                type="button"
                onClick={() => tap(w)}
                aria-label={w.en}
                style={{ width: size, height: size }}
                className={`kid-btn flex flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white shadow-md ${
                  active ? "border-amber-300" : "border-white"
                } ${active && !reducedMotion ? "animate-bounce-in" : ""}`}
              >
                <WordArt word={w} size={size * 0.85} />
                <span className="font-extrabold text-slate-600" style={{ fontSize: Math.max(13, size * 0.13) }}>
                  {w.en}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
