"use client";

import { useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useI18n } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { ROOMS, type RoomTopic, type VocabWord } from "../words";
import { WordCard, WordChips } from "../WordPanel";
import { TapScene, type TapSceneHandle, type TapView } from "../TapScene";
import { useVocabLesson } from "../useVocabLesson";
import { ROOM_BUILDERS } from "./rooms";

const ALL_WORDS = ROOMS.flatMap((r) => r.words);
/** Cut-away rooms only turn part way, so the open side always faces the child. */
const VIEW: TapView = { fit: [6.6, 4.4], center: [0, 0.9, 0], elevation: 0.5, yawRange: [-0.75, 0.35], startYaw: -0.3, step: 0.35 };

/** Room the saved game was in, so "Chơi tiếp" reopens it. */
function roomFrom(saved: unknown): RoomTopic {
  const id = (saved as { room?: unknown } | null)?.room;
  return ROOMS.find((r) => r.id === id) ?? ROOMS[0];
}

/**
 * "My Home": four 3D rooms (living room, bedroom, kitchen, bathroom). Tap a
 * thing to hear its English name, pick a room with the buttons, swipe to turn
 * the room a little. Done once every thing in every room was heard.
 */
export default function HomeRooms({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const scene = useRef<TapSceneHandle>(null);
  const [room, setRoom] = useState<RoomTopic>(() => roomFrom(savedState));
  const lesson = useVocabLesson({
    words: ALL_WORDS,
    savedState,
    api: { ...api, saveState: (s) => api.saveState({ ...(s as object), room: room.id }) },
    paused,
    intro: t.homeIntro,
    done: t.homeDone,
  });
  const { heard, current, learn } = lesson;
  const showMeaning = mode !== "en";

  const openRoom = (r: RoomTopic) => {
    if (paused || r.id === room.id) return;
    playSfx("whoosh");
    setRoom(r);
    api.saveState({ heard, room: r.id });
    void speakParts(t.vocabTap(r.name));
  };

  const pickWord = (w: VocabWord) => {
    if (paused) return;
    scene.current?.show(w.id, true);
    learn(w.id);
  };

  const shown = current && room.words.some((w) => w.id === current.id) ? current : null;

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <div className="flex w-full max-w-4xl shrink-0 flex-col gap-2 short:w-36 short:self-stretch short:overflow-y-auto">
        <WordCard word={shown} hint={ui.homeHint} count={heard.length} total={ALL_WORDS.length} showMeaning={showMeaning} />
        <div className="grid grid-cols-4 gap-2 short:grid-cols-2">
          {ROOMS.map((r) => {
            const active = r.id === room.id;
            const done = r.words.every((w) => heard.includes(w.id));
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => openRoom(r)}
                aria-pressed={active}
                aria-label={showMeaning ? r.name.vi : r.name.en}
                className={`kid-btn relative flex flex-col items-center rounded-2xl border-4 px-1 py-1 shadow-sm ${
                  active ? "border-amber-300 bg-amber-50" : "border-white bg-white"
                }`}
              >
                <span className="text-2xl leading-none sm:text-3xl" aria-hidden>
                  {r.emoji}
                </span>
                <span className="text-xs font-extrabold text-slate-600 sm:text-sm short:hidden">{showMeaning ? r.name.vi : r.name.en}</span>
                {done && (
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
        build={ROOM_BUILDERS[room.id]}
        view={VIEW}
        word={shown?.en ?? null}
        paused={paused}
        reducedMotion={reducedMotion}
        labels={ui}
        onPart={learn}
      />
      <WordChips words={room.words} heard={heard} current={current?.id ?? null} showMeaning={showMeaning} onPick={pickWord} />
    </div>
  );
}
