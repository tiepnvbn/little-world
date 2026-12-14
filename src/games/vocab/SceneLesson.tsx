"use client";

import { useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import type { SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import type { SceneTopic, VocabWord } from "./words";
import { WordCard, WordChips } from "./WordPanel";
import { TapScene, type TapModel, type TapSceneHandle, type TapView } from "./TapScene";
import { useVocabLesson } from "./useVocabLesson";

/** Cut-away scenes only turn part way, so the open side always faces the child. */
export const DOLLHOUSE_VIEW: TapView = { fit: [6.6, 4.4], center: [0, 0.9, 0], elevation: 0.5, yawRange: [-0.75, 0.35], startYaw: -0.3, step: 0.35 };

/** Place the saved game was in, so "Chơi tiếp" reopens it. */
function placeFrom(saved: unknown, places: SceneTopic[]): SceneTopic {
  const id = (saved as { room?: unknown } | null)?.room;
  return places.find((r) => r.id === id) ?? places[0];
}

/**
 * A lesson made of several 3D places (rooms of a house, corners of a shop):
 * pick a place with the buttons (its name is spoken), tap a thing to hear its
 * English name, swipe to turn. Done once every thing in every place was heard.
 */
export function SceneLesson({
  places,
  builders,
  intro,
  done,
  hint,
  game: { paused, savedState, api, reducedMotion },
}: {
  places: SceneTopic[];
  /** One stable builder per place id. */
  builders: Record<string, () => TapModel>;
  intro: SpeechPart[];
  done: SpeechPart[];
  hint: string;
  game: GameProps;
}) {
  const { t, ui, mode } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const [allWords] = useState(() => places.flatMap((r) => r.words));
  const [place, setPlace] = useState<SceneTopic>(() => placeFrom(savedState, places));
  const { heard, current, learn } = useVocabLesson({
    words: allWords,
    savedState,
    api: { ...api, saveState: (s) => api.saveState({ ...(s as object), room: place.id }) },
    paused,
    intro,
    done,
  });
  const showMeaning = mode !== "en";

  const open = (r: SceneTopic) => {
    if (paused || r.id === place.id) return;
    playSfx("whoosh");
    setPlace(r);
    api.saveState({ heard, room: r.id });
    void speakParts(t.vocabTap(r.name));
  };

  const pickWord = (w: VocabWord) => {
    if (paused) return;
    scene.current?.show(w.id, true);
    learn(w.id);
  };

  const shown = current && place.words.some((w) => w.id === current.id) ? current : null;

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <div className="flex w-full max-w-4xl shrink-0 flex-col gap-2 short:w-36 short:self-stretch short:overflow-y-auto">
        <WordCard word={shown} hint={hint} count={heard.length} total={allWords.length} showMeaning={showMeaning} />
        <div className="grid grid-cols-4 gap-2 short:grid-cols-2">
          {places.map((r) => {
            const active = r.id === place.id;
            const complete = r.words.every((w) => heard.includes(w.id));
            const label = showMeaning ? r.name.vi : r.name.en;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => open(r)}
                aria-pressed={active}
                aria-label={label}
                className={`kid-btn relative flex flex-col items-center rounded-2xl border-4 px-1 py-1 shadow-sm ${
                  active ? "border-amber-300 bg-amber-50" : "border-white bg-white"
                }`}
              >
                <span className="text-2xl leading-none sm:text-3xl" aria-hidden>
                  {r.emoji}
                </span>
                <span className="text-center text-xs leading-tight font-extrabold text-slate-600 sm:text-sm short:hidden">{label}</span>
                {complete && (
                  <span className="absolute top-0 right-1 text-sm" aria-hidden>
                    ⭐
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <TapScene
        ref={scene}
        build={builders[place.id]}
        view={DOLLHOUSE_VIEW}
        word={shown?.en ?? null}
        paused={paused}
        reducedMotion={reducedMotion}
        labels={ui}
        onPart={learn}
      />
      <WordChips words={place.words} heard={heard} current={current?.id ?? null} showMeaning={showMeaning} onPick={pickWord} />
    </div>
  );
}
