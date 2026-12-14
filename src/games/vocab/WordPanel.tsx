"use client";

import type { VocabWord } from "./words";

/**
 * Shared UI for the picture-word lessons: the card showing the word just heard
 * and the list of every word in the topic (tap one to hear and find it).
 */

export function WordCard({
  word,
  hint,
  count,
  total,
  showMeaning,
}: {
  word: VocabWord | null;
  hint: string;
  count: number;
  total: number;
  showMeaning: boolean;
}) {
  return (
    <div className="flex min-h-16 w-full max-w-4xl shrink-0 items-center justify-center gap-3 rounded-3xl bg-white px-4 py-2 shadow-md short:min-h-0 short:w-full short:max-w-40 short:flex-col short:py-3">
      {word ? (
        <span className="text-center" aria-live="polite">
          <span className="block text-3xl leading-tight font-extrabold text-slate-700 sm:text-4xl">{word.en}</span>
          {showMeaning && <span className="block text-base font-bold text-slate-500 sm:text-lg">{word.vi}</span>}
        </span>
      ) : (
        <span className="text-center text-lg font-bold text-slate-500 sm:text-xl short:text-sm">{hint}</span>
      )}
      <span className="ml-auto text-sm font-bold whitespace-nowrap text-slate-400 short:mt-auto short:ml-0">
        ⭐ {count}/{total}
      </span>
    </div>
  );
}

export function WordChips({
  words,
  heard,
  current,
  showMeaning,
  onPick,
}: {
  words: VocabWord[];
  heard: string[];
  current: string | null;
  showMeaning: boolean;
  onPick(w: VocabWord): void;
}) {
  return (
    <div className="flex w-full max-w-4xl shrink-0 gap-2 overflow-x-auto pb-1 short:w-44 short:flex-col short:self-stretch short:overflow-x-hidden short:overflow-y-auto short:pb-0">
      {words.map((w) => {
        const active = current === w.id;
        const done = heard.includes(w.id);
        return (
          <button
            key={w.id}
            type="button"
            onClick={() => onPick(w)}
            className={`kid-btn flex shrink-0 flex-col items-center rounded-2xl border-4 px-3 py-1 shadow-sm ${
              active ? "border-amber-300 bg-amber-50" : "border-white bg-white"
            }`}
          >
            <span className="text-lg leading-tight font-extrabold text-slate-700">
              {w.en}
              {done && <span className="ml-1 text-sm" aria-hidden>⭐</span>}
            </span>
            {showMeaning && <span className="text-xs font-bold text-slate-400">{w.vi}</span>}
          </button>
        );
      })}
    </div>
  );
}
