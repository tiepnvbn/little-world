"use client";

import { useEffect, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay, usePausableTimers } from "@/game-engine/lifecycle";
import { playNote, playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { BARS, SONGS, songById } from "./songs";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** How much of a song each age plays along to. */
const songLength = (age: number, full: number) => (age <= 2 ? 7 : age === 3 ? Math.ceil(full / 2) : full);

/** A rainbow xylophone: play freely, or pick a song and tap the glowing bar. */
export default function Xylophone({ age, paused, api, reducedMotion }: GameProps) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  useFreePlay(api);
  const [song, setSong] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [hit, setHit] = useState<{ bar: number; n: number } | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t1 = setTimeout(() => void speakParts(t.xyloIntro), 400);
    return () => clearTimeout(t1);
    // Only when the game opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notes = song ? songById(song).notes.slice(0, songLength(age, songById(song).notes.length)) : [];
  const want = song && !finished ? notes[step] : null;

  const tap = (bar: number) => {
    if (paused) return;
    playNote(BARS[bar].freq);
    setHit((h) => ({ bar, n: (h?.n ?? 0) + 1 }));
    if (want === null || bar !== want) return;
    const nextStep = step + 1;
    if (nextStep >= notes.length) {
      setFinished(true);
      api.correct({ song });
      // A cheer, then the bars are free to play again.
      timers.schedule(() => void speakParts([...t.gameDone, ...api.cheer()]), 900);
    } else setStep(nextStep);
  };

  const pickSong = (id: string | null) => {
    if (paused) return;
    playSfx("pop");
    setSong(id);
    setStep(0);
    setFinished(false);
  };

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 sm:gap-3">
        {[null, ...SONGS.map((s) => s.id)].map((id) => {
          const on = song === id;
          return (
            <button
              key={id ?? "free"}
              type="button"
              onClick={() => pickSong(id)}
              aria-pressed={on}
              aria-label={id ? `${lang === "en" ? "Song" : "Bài hát"} ${songById(id).emoji}` : lang === "en" ? "Free play" : "Chơi tự do"}
              className={`kid-btn flex h-14 min-w-14 items-center justify-center rounded-full border-4 px-3 text-3xl shadow-md sm:h-16 sm:min-w-16 ${
                on ? "border-violet-400 bg-violet-50" : "border-white bg-white"
              }`}
            >
              <Icon3D e={(id ? songById(id).emoji : "🎹") ?? ""} />
            </button>
          );
        })}
      </div>
      {song && (
        <div className="h-3 w-full max-w-md shrink-0 overflow-hidden rounded-full bg-white/70" aria-hidden>
          <div className="h-full rounded-full bg-violet-400 transition-[width] duration-300" style={{ width: `${(100 * (finished ? notes.length : step)) / notes.length}%` }} />
        </div>
      )}
      <div className="flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center gap-[1.5%] rounded-[2rem] bg-amber-800/80 px-[2%] py-[3%] shadow-xl">
        {BARS.map((b, i) => {
          const glow = want === i;
          const struck = hit?.bar === i;
          return (
            <button
              key={b.note}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                tap(i);
              }}
              aria-label={lang === "en" ? b.note.replace("'", "") : b.vi}
              className={`relative flex flex-1 touch-none select-none flex-col items-center justify-end rounded-2xl pb-2 shadow-md ${
                glow && !reducedMotion ? "animate-pulse" : ""
              } ${glow ? "ring-8 ring-white" : ""}`}
              style={{ height: `${100 - i * 5}%`, backgroundColor: b.color }}
            >
              <span className="absolute top-[8%] h-3 w-3 rounded-full bg-white/70" aria-hidden />
              <span className="absolute bottom-[22%] h-3 w-3 rounded-full bg-white/70" aria-hidden />
              {struck && !reducedMotion && (
                <span key={hit.n} className="pointer-events-none absolute inset-0 animate-ping rounded-2xl bg-white/40" style={{ animationIterationCount: 1 }} aria-hidden />
              )}
              <span className="font-bold text-white drop-shadow" style={{ fontSize: "clamp(12px, 2.4vmin, 22px)" }}>
                {lang === "en" ? b.note.replace("'", "") : b.vi}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
