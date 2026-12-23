"use client";

import type { VocabWord } from "./words";
import { useI18n } from "@/game-engine/settings";
import { SpeakerIcon } from "@/components/kids-ui/SpeakerButton";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/**
 * Which name of a word leads: Vietnamese in "Tiếng Việt" mode (the English one under it, smaller),
 * English otherwise. Returns [big, small]; small is null when it should not show.
 */
function useNames() {
  const { mode } = useI18n();
  return (w: { en: string; vi: string }, showMeaning: boolean): [string, string | null] =>
    mode === "vi" ? [w.vi, w.en] : [w.en, showMeaning ? w.vi : null];
}

/**
 * Shared UI for the picture-word lessons: the card showing the word just heard
 * and the list of every word in the topic (tap one to hear and find it).
 */

/** The word in the 3D bubble: Vietnamese in "Tiếng Việt" mode, English in English and bilingual mode. */
export function bubble(w: { en: string; vi: string } | null | undefined, mode: string): string | null {
  return w ? (mode === "vi" ? w.vi : w.en) : null;
}
/** Words heard before the lesson offers the "find it" game. */
export const MORE_AFTER = 5;

export function WordCard({
  word,
  hint,
  count,
  total,
  showMeaning,
  more,
}: {
  word: VocabWord | null;
  hint: string;
  count: number;
  total: number;
  showMeaning: boolean;
  /** Once a few words were heard: a big button on to the "find it" game. */
  more?: { label: string; go(): void };
}) {
  const names = useNames();
  const [big, small] = word ? names(word, showMeaning) : ["", null];
  return (
    <div className="flex min-h-16 w-full max-w-4xl shrink-0 items-center justify-center gap-3 rounded-3xl bg-white px-4 py-2 shadow-md short:min-h-0 short:w-full short:max-w-40 short:flex-col short:py-3">
      {word ? (
        <span className="text-center" aria-live="polite">
          <span className="block text-3xl leading-tight font-extrabold text-slate-700 sm:text-4xl">{big}</span>
          {small && <span className="block text-base font-bold text-slate-500 sm:text-lg">{small}</span>}
        </span>
      ) : (
        <span className="text-center text-lg font-bold text-slate-500 sm:text-xl short:text-sm">{hint}</span>
      )}
      <span className="ml-auto text-sm font-bold whitespace-nowrap text-slate-400 short:mt-auto short:ml-0">
        ⭐ {count}/{total}
      </span>
      {more && count >= Math.min(MORE_AFTER, total) && (
        <button
          type="button"
          onClick={more.go}
          aria-label={more.label}
          className="kid-btn grid h-14 shrink-0 animate-bob place-items-center rounded-full bg-green-500 px-4 text-3xl text-white shadow-md sm:h-16"
        >
          <Icon3D e="🔎" />
        </button>
      )}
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
  const names = useNames();
  return (
    <div className="flex w-full max-w-4xl shrink-0 gap-2 overflow-x-auto pb-1 short:w-44 short:flex-col short:self-stretch short:overflow-x-hidden short:overflow-y-auto short:pb-0">
      {words.map((w) => {
        const active = current === w.id;
        const done = heard.includes(w.id);
        const [big, small] = names(w, showMeaning);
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
              {big}
              {done && <span className="ml-1 text-sm" aria-hidden><Icon3D e="⭐" /></span>}
            </span>
            {small && <span className="text-xs font-bold text-slate-400">{small}</span>}
          </button>
        );
      })}
    </div>
  );
}

export type LessonMode = "learn" | "find";

/** Switch between hearing words ("learn") and the "find it" game. Icons carry the meaning for non-readers. */
export function ModeTabs({
  mode,
  labels,
  onChange,
  hidden,
}: {
  mode: LessonMode;
  labels: { learnMode: string; findMode: string };
  onChange(m: LessonMode): void;
  /** Little ones (2–3) tapped it by mistake all the time: the lesson leads them on instead. */
  hidden?: boolean;
}) {
  if (hidden) return null;
  const tabs: { id: LessonMode; icon: string; label: string }[] = [
    { id: "learn", icon: "👂", label: labels.learnMode },
    { id: "find", icon: "🔎", label: labels.findMode },
  ];
  return (
    <div className="flex shrink-0 gap-1 rounded-full bg-white/80 p-1 shadow-sm" role="tablist">
      {tabs.map((tab) => {
        const on = tab.id === mode;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={tab.label}
            onClick={() => onChange(tab.id)}
            className={`kid-btn flex items-center gap-1 rounded-full px-3 py-1.5 text-base font-extrabold sm:px-4 sm:text-lg ${
              on ? "bg-amber-300 text-slate-800 shadow" : "text-slate-500"
            }`}
          >
            <span className="text-xl sm:text-2xl" aria-hidden>
              <Icon3D e={tab.icon} />
            </span>
            <span className="short:hidden">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Top card in "find it" mode: a speaker to hear the word again, progress dots,
 * the word once found, and the stars with a play-again button at the end.
 */
export function FindCard({
  found,
  ok,
  index,
  total,
  stars,
  hint,
  showMeaning,
  listenLabel,
  againLabel,
  onListen,
  onAgain,
  next,
  nextLabel,
}: {
  found: VocabWord | null;
  /** The tapped thing was the one asked for (green) or not (pink). */
  ok: boolean;
  index: number;
  total: number;
  stars: number | null;
  hint: string;
  showMeaning: boolean;
  listenLabel: string;
  againLabel: string;
  onListen(): void;
  onAgain(): void;
  /** The next game, shown as a big button once the round is over. */
  next?: { icon: string; title: string; go(): void };
  nextLabel?: string;
}) {
  const names = useNames();
  const [big, small] = found ? names(found, showMeaning) : ["", null];
  const btn = "kid-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-amber-400 text-2xl text-white shadow-md sm:h-14 sm:w-14 sm:text-3xl";
  return (
    <div
      className={`flex min-h-16 w-full max-w-4xl shrink-0 items-center gap-3 rounded-3xl border-4 bg-white px-3 py-2 shadow-md short:min-h-0 short:w-full short:max-w-40 short:flex-col short:py-3 ${
        found ? (ok ? "border-green-400" : "border-rose-300") : "border-white"
      }`}
    >
      {stars != null ? (
        <>
          <span className="flex-1 text-center text-3xl sm:text-4xl" aria-label={`${stars}/3`}>
            {"⭐".repeat(stars)}
          </span>
          <button type="button" onClick={onAgain} aria-label={againLabel} className={btn}>
            <Icon3D e="🔁" />
          </button>
          {next && (
            <button
              type="button"
              onClick={next.go}
              aria-label={`${nextLabel ?? ""}: ${next.title}`}
              className="kid-btn flex h-14 shrink-0 animate-bob items-center gap-1 rounded-full bg-green-500 px-4 text-3xl text-white shadow-md sm:h-16"
            >
              <span aria-hidden><Icon3D e={next.icon} /></span>
              <span aria-hidden className="text-xl"><Icon3D e="⏭" /></span>
            </button>
          )}
        </>
      ) : (
        <>
          <button type="button" onClick={onListen} aria-label={listenLabel} className={btn}>
            <SpeakerIcon />
          </button>
          <span className="min-w-0 flex-1 text-center" aria-live="polite">
            {found ? (
              <>
                <span className="block text-3xl leading-tight font-extrabold text-slate-700 sm:text-4xl">{big}</span>
                {small && <span className="block text-base font-bold text-slate-500 sm:text-lg">{small}</span>}
              </>
            ) : (
              <span className="text-lg font-bold text-slate-500 sm:text-xl short:text-sm">{hint}</span>
            )}
          </span>
          <span className="flex shrink-0 gap-1" aria-label={`${Math.min(index + 1, total)}/${total}`}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full ${i < index ? "bg-amber-400" : "bg-slate-200"}`} />
            ))}
          </span>
        </>
      )}
    </div>
  );
}
