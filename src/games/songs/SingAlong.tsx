"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay } from "@/game-engine/lifecycle";
import { audioNow, playMelody, playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { getSettings, useI18n } from "@/game-engine/settings";
import { Mascot } from "@/components/kids-ui/Mascot";
import { SONGS, schedule, songById, type Song } from "./songs";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#D94C8A";

/** Join syllables into words for display: "Twin-" + "kle" → "Twinkle". */
function words(line: Song["lines"][number]) {
  const out: { text: string; notes: number[] }[] = [];
  let open = false;
  line.forEach(([, , syl], i) => {
    const part = syl.endsWith("-") ? syl.slice(0, -1) : syl;
    if (open) {
      out[out.length - 1].text += part;
      out[out.length - 1].notes.push(i);
    } else out.push({ text: part, notes: [i] });
    open = syl.endsWith("-");
  });
  return out;
}

/**
 * Sing along: a music box plays a traditional song while each word lights up,
 * for the child and parent to sing together.
 */
export default function SingAlong({ paused, api, reducedMotion }: GameProps) {
  const { t, mode } = useI18n();
  useFreePlay(api);
  const [songId, setSongId] = useState<string | null>(null);
  const [pos, setPos] = useState<{ line: number; index: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<() => void>(() => {});
  const song = songId ? songById(songId) : undefined;

  const stop = () => {
    stopRef.current();
    stopRef.current = () => {};
    setPlaying(false);
  };

  const play = (s: Song) => {
    stop();
    stopSpeech();
    // Follow the parent's reading speed: slower speech, slower song.
    const bpm = s.bpm * Math.min(1, getSettings().voiceSpeed + 0.1);
    const { notes, length } = schedule(s, bpm);
    const melody = playMelody(notes);
    const t0 = melody.startAt ?? audioNow() ?? 0;
    const clockStart = performance.now();
    // Without audio (sound off) the words still light up in time, on the page clock.
    const now = () => (melody.startAt != null ? (audioNow() ?? 0) - t0 : (performance.now() - clockStart) / 1000);
    setPlaying(true);
    let raf = 0;
    const tick = () => {
      const time = now();
      if (time >= length + 0.3) {
        setPos(null);
        setPlaying(false);
        return;
      }
      const n = [...notes].reverse().find((x) => x.start <= time);
      setPos(n ? { line: n.line, index: n.index } : null);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    stopRef.current = () => {
      cancelAnimationFrame(raf);
      melody.stop();
    };
  };

  // Pausing the game (or the tablet sleeping) stops the music; the child taps ▶ to start again.
  const [wasPaused, setWasPaused] = useState(paused);
  if (paused !== wasPaused) {
    setWasPaused(paused);
    if (paused && playing) setPlaying(false);
  }
  useEffect(() => {
    if (paused) stopRef.current();
  }, [paused]);
  useEffect(() => () => stopRef.current(), []);

  useEffect(() => {
    const timer = setTimeout(() => void speakParts(t.songIntro), 400);
    return () => clearTimeout(timer);
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (s: Song) => {
    playSfx("pop");
    setSongId(s.id);
    setPos(null);
    void speakParts(t.songTitle(s));
  };

  if (!song) {
    return (
      <div className="flex h-full flex-col items-center gap-3 overflow-y-auto px-3 pb-4 sm:px-4">
        <ul className="grid w-full max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SONGS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => open(s)}
                className="kid-btn flex w-full items-center gap-4 rounded-3xl border-4 border-white bg-white p-4 text-left shadow-md"
              >
                <span className="text-5xl" aria-hidden>
                  <Icon3D e={s.icon} />
                </span>
                <span>
                  <span className="block text-xl font-extrabold text-slate-700">{s.title}</span>
                  {mode !== "en" && <span className="block text-base font-bold text-slate-500">{s.vi}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:px-4 short:flex-row short:gap-6">
      <div className="flex shrink-0 items-center gap-4 short:w-48 short:flex-col">
        <button
          type="button"
          aria-label={mode === "en" ? "Songs" : "Chọn bài khác"}
          onClick={() => {
            stop();
            playSfx("tap");
            setSongId(null);
          }}
          className="kid-btn grid h-14 w-14 place-items-center rounded-full bg-white text-2xl shadow-md"
        >
          <Icon3D e="🎶" />
        </button>
        <Mascot size={96} mood={playing ? "cheer" : undefined} className={`h-20 w-20 ${playing && !reducedMotion ? "animate-bob" : ""}`} />
        <button
          type="button"
          aria-label={playing ? (mode === "en" ? "Stop" : "Dừng") : mode === "en" ? "Play" : "Phát nhạc"}
          onClick={() => (playing ? stop() : play(song))}
          className="kid-btn grid h-20 w-20 place-items-center rounded-full text-4xl text-white shadow-lg"
          style={{ background: ACCENT }}
        >
          {playing ? "⏹" : "▶"}
        </button>
      </div>
      <div className="min-h-0 w-full max-w-4xl flex-1 overflow-y-auto rounded-[2rem] bg-white/80 p-4 shadow-inner sm:p-6">
        <h2 className="mb-3 text-center text-2xl font-extrabold text-slate-700 sm:text-3xl">
          <Icon3D e={song.icon} /> {song.title}
        </h2>
        {song.lines.map((line, li) => (
          <p key={li} className="text-center text-2xl leading-relaxed font-extrabold text-slate-400 sm:text-4xl short:text-2xl">
            {words(line).map((w, wi) => {
              const on = pos?.line === li && w.notes.includes(pos.index);
              const sung = pos != null && (li < pos.line || (li === pos.line && w.notes[0] < pos.index));
              return (
                <span key={wi} className={`mx-[0.2em] inline-block transition-transform ${on ? "scale-110" : ""}`} style={{ color: on ? ACCENT : sung ? "#334155" : undefined }}>
                  {w.text}
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </div>
  );
}
