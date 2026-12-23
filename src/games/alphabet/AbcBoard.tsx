"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay, usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { getSettings, useI18n } from "@/game-engine/settings";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { LETTERS, TILE_COLORS, type Letter } from "./letters";
import { heardFrom } from "./logic";
import SONG from "./song.json";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const SONG_URL = "/sounds/abc-song.mp3";

/** The letter being sung at `time` seconds into the song, if any. */
export function songLetterAt(time: number): string | null {
  let cur: string | null = null;
  for (const l of SONG.letters) if (l.at <= time) cur = l.letter;
  const last = SONG.letters[SONG.letters.length - 1];
  return cur && time < last.at + 1.6 ? cur : null;
}

/**
 * ABC board: tap a letter to hear its name and a picture word ("A. apple!").
 * The music tile after Z plays the ABC song and lights up each letter as it
 * is sung. Every letter heard gets a cheer, and the child goes on as long as they like.
 */
export default function AbcBoard({ paused, savedState, api, reducedMotion }: GameProps) {
  const { t, ui, mode } = useI18n();
  const timers = usePausableTimers(paused);
  const [heard, setHeard] = useState<string[]>(() => heardFrom(savedState));
  const [current, setCurrent] = useState<Letter | null>(null);
  /** Goes up with every tap, so the cheer never talks over the next letter or the song. */
  const taps = useRef(0);
  useFreePlay(api);
  const [singing, setSinging] = useState<string | null | false>(false);
  const song = useRef<HTMLAudioElement | null>(null);

  const stopSong = () => {
    song.current?.pause();
    song.current = null;
    setSinging(false);
  };

  const toggleSong = () => {
    taps.current += 1;
    if (song.current) return stopSong();
    if (!getSettings().sound) return;
    stopSpeech();
    const a = new Audio(SONG_URL);
    a.volume = 0.9;
    a.ontimeupdate = () => setSinging(songLetterAt(a.currentTime));
    a.onended = stopSong;
    song.current = a;
    setSinging(null);
    a.play().catch(stopSong);
  };

  // Pause with the game; stop when leaving the board.
  useEffect(() => {
    const a = song.current;
    if (!a) return;
    if (paused) a.pause();
    else void a.play().catch(() => {});
  }, [paused]);
  useEffect(() => () => song.current?.pause(), []);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => void speakParts(t.abcIntro), 400);
    return () => clearTimeout(timer);
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const tap = (l: Letter) => {
    if (paused) return;
    const n = ++taps.current;
    if (song.current) stopSong();
    playSfx("pop");
    setCurrent(l);
    const fresh = !heard.includes(l.id);
    const next = fresh ? [...heard, l.id] : heard;
    setHeard(next);
    api.correct({ letter: l.id });
    const spoken = speakParts(t.letterTap(l));
    if (next.length < LETTERS.length) return api.saveState({ heard: next });
    if (!fresh) return;
    // Every letter heard: a cheer, and next time the stars start anew.
    api.clearState();
    const wear = api.cheer();
    void spoken.then(() =>
      timers.schedule(() => {
        if (n === taps.current) void speakParts([...t.abcDone, ...wear]);
      }, 300),
    );
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(LETTERS.length + 1, { gap: 10, max: 150 });

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-4">
      <div className="flex shrink-0 items-center gap-3 rounded-3xl bg-white px-4 py-2 shadow-md short:w-44 short:flex-col short:py-4">
        {current ? (
          <>
            <span className="text-5xl leading-none short:text-6xl" aria-hidden>
              <Icon3D e={current.emoji} />
            </span>
            <span className="text-center">
              <span className="block text-2xl font-extrabold text-slate-700 sm:text-3xl">
                {current.id}
                {current.id.toLowerCase()} · {current.word}
              </span>
              <span className="block text-base font-bold text-slate-500">
                {current.ipa}
                {mode !== "en" && ` · ${current.vi}`}
              </span>
            </span>
          </>
        ) : (
          <span className="text-lg font-bold text-slate-500 sm:text-xl">{ui.abcHint}</span>
        )}
        <span className="text-sm font-bold text-slate-400 short:mt-auto">
          {heard.length}/{LETTERS.length}
        </span>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 place-items-center self-stretch">
        <div
          className="grid gap-[10px]"
          style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}
        >
          {LETTERS.map((l, i) => {
            const done = heard.includes(l.id);
            const active = singing ? singing === l.id : singing === false && current?.id === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => tap(l)}
                aria-label={`${l.id}, ${l.word}`}
                style={{ width: size, height: size, background: TILE_COLORS[i % TILE_COLORS.length] }}
                className={`kid-btn relative flex flex-col items-center justify-center rounded-2xl border-4 text-white shadow-md ${
                  active ? "border-amber-300" : "border-white"
                } ${active && !reducedMotion ? "animate-bounce-in" : ""}`}
              >
                <span className="leading-none font-extrabold" style={{ fontSize: size * 0.5 }}>
                  {l.id}
                  <span style={{ fontSize: size * 0.32 }}>{l.id.toLowerCase()}</span>
                </span>
                {done && (
                  <span className="absolute top-0.5 right-1 leading-none" style={{ fontSize: Math.max(12, size * 0.16) }} aria-hidden>
                    <Icon3D e="⭐" />
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={toggleSong}
            aria-label={ui.abcSong}
            aria-pressed={singing !== false}
            style={{ width: size, height: size }}
            className={`kid-btn flex flex-col items-center justify-center gap-1 rounded-2xl border-4 bg-gradient-to-br from-rose-400 via-amber-300 to-sky-400 text-white shadow-md ${
              singing !== false ? "border-amber-300" : "border-white"
            }`}
          >
            <span className="leading-none" style={{ fontSize: size * 0.4 }} aria-hidden>
              {singing !== false ? "⏹️" : "🎵"}
            </span>
            <span className="font-extrabold leading-none drop-shadow" style={{ fontSize: Math.max(12, size * 0.14) }}>
              ABC
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
