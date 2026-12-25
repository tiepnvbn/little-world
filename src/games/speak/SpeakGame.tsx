"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { deal } from "@/game-engine/deck";
import { Mascot } from "@/components/kids-ui/Mascot";
import { SPEAK_ITEMS, SPEAK_TEXT, type SpeakItem } from "./data";
import { openListener, type Listener } from "./listen";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** Words (or sentences) in one round. */
const ROUND = 5;

type Phase = "start" | "bear" | "listen" | "react" | "tap";

/**
 * Nói cùng Gấu: the bear says a word, the child says it back out loud, and the
 * picture answers. Without a microphone (or if the parent says no), the child
 * says it and taps the mic instead.
 */
export default function SpeakGame({ age, paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  const [items] = useState<SpeakItem[]>(() => deal(SPEAK_ITEMS, ROUND, (x) => x.id, api.asked(), Math.random));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("start");
  const [level, setLevel] = useState(0);
  const [noMic, setNoMic] = useState(false);
  const mic = useRef<Listener | null>(null);
  const tries = useRef(0);
  const live = useRef(true);
  const item = items[Math.min(index, items.length - 1)];
  useEffect(() => api.markAsked([item.id]), [api, item.id]);
  const say = age >= 4 ? item.phrase : item.word;
  const text = (l: { vi: string; en: string }) => (lang === "en" ? l.en : l.vi);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      mic.current?.close();
      mic.current = null;
    };
  }, [playId]);

  // Paused in the middle of a turn: what to go on with once the child is back.
  const pausedRef = useRef(paused);
  const later = useRef<(() => void) | null>(null);
  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      mic.current?.cancel();
      return;
    }
    const go = later.current;
    later.current = null;
    go?.();
  }, [paused]);
  /** While paused, keeps `go` for later instead of talking on under the pause screen. */
  const held = (go: () => void) => {
    if (!pausedRef.current) return false;
    later.current = go;
    return true;
  };

  const turn = async (i: number, first: boolean) => {
    if (!live.current) return;
    const it = items[i];
    const words = age >= 4 ? it.phrase : it.word;
    setPhase("bear");
    await speakParts([...(first ? t.line(SPEAK_TEXT.intro) : []), ...t.line(words), ...t.line(SPEAK_TEXT.yourTurn)]);
    if (!live.current || held(() => void turn(i, first))) return;
    if (!mic.current) {
      setPhase("tap");
      void speakParts(t.line(SPEAK_TEXT.micOff));
      return;
    }
    setPhase("listen");
    const heard = await mic.current.listen(setLevel);
    if (!live.current || held(() => void turn(i, false))) return;
    if (heard === "heard" || tries.current >= 1) {
      tries.current = 0;
      react(i, heard === "heard");
    } else {
      tries.current += 1;
      await speakParts(t.line(SPEAK_TEXT.louder));
      if (live.current && !held(() => void turn(i, false))) void turn(i, false);
    }
  };

  const react = (i: number, heard: boolean) => {
    setPhase("react");
    playSfx(heard ? "correct" : "pop");
    if (heard) api.correct({ word: items[i].id, mode: "speak" });
    void speakParts([...t.line(items[i].react), ...(heard ? t.line(SPEAK_TEXT.great) : [])]).then(() => {
      const goOn = () => {
        const next = i + 1;
        if (next >= items.length) {
          api.complete({ stars: 3 });
          return;
        }
        setIndex(next);
        void turn(next, false);
      };
      if (live.current && !held(goOn)) goOn();
    });
  };

  const begin = async (withMic: boolean) => {
    playSfx("tap");
    if (withMic) {
      mic.current = await openListener();
      if (!mic.current) setNoMic(true);
    } else setNoMic(true);
    void turn(0, true);
  };

  if (phase === "start") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 px-4 text-center">
        <Mascot size={150} mood="happy" className={reducedMotion ? "" : "animate-bob"} />
        <button
          type="button"
          onClick={() => void begin(true)}
          aria-label={lang === "en" ? "Start with the microphone" : "Bắt đầu với micro"}
          className={`kid-btn grid size-32 place-items-center rounded-full bg-rose-500 text-6xl text-white shadow-lg ${reducedMotion ? "" : "animate-bob"}`}
        >
          <Icon3D e="🎤" />
        </button>
        <p className="max-w-md text-sm font-bold text-slate-500">
          {lang === "en"
            ? "For grown-ups: the microphone only measures how loud your child speaks, on this device. Nothing is recorded or sent."
            : "Dành cho bố mẹ: micro chỉ đo độ to giọng bé ngay trên máy, không ghi âm và không gửi đi đâu."}
        </p>
        <button type="button" onClick={() => void begin(false)} className="text-sm font-bold text-slate-400 underline">
          {lang === "en" ? "Play without the microphone" : "Chơi không dùng micro"}
        </button>
      </div>
    );
  }

  const ring = phase === "listen" ? 1 + level * 0.6 : 1;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-4 pb-4 short:flex-row short:gap-8">
      <div className="flex items-end gap-2">
        <Mascot size={110} mood={phase === "react" ? "cheer" : "happy"} className={`short:h-20 short:w-20 ${reducedMotion ? "" : "animate-bob"}`} />
        <span className="mb-6 text-4xl" aria-hidden>
          {phase === "bear" ? "💬" : phase === "listen" ? "👂" : ""}
        </span>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div
          className={`grid size-[min(52vw,40vh)] place-items-center rounded-[2.5rem] border-8 bg-white shadow-xl ${phase === "react" ? "border-green-400" : "border-white"}`}
        >
          <span
            key={`${index}-${phase === "react"}`}
            className={`leading-none ${phase === "react" && !reducedMotion ? "animate-hop" : ""}`}
            style={{ fontSize: "min(34vw, 26vh)" }}
            aria-hidden
          >
            <Icon3D e={item.e} />
          </span>
        </div>
        <p className="text-center text-[clamp(22px,4vw,40px)] font-extrabold text-slate-700">{text(say)}</p>
        <div className="flex items-center gap-4">
          {/* The mic: grows with the child's voice while the bear listens. */}
          <button
            type="button"
            disabled={phase !== "tap" && phase !== "listen"}
            onClick={() => {
              stopSpeech();
              if (phase === "listen") mic.current?.cancel();
              else react(index, true);
            }}
            aria-label={ui.listen}
            className={`kid-btn grid size-20 place-items-center rounded-full text-4xl text-white shadow-lg transition-transform ${
              phase === "listen" || phase === "tap" ? "bg-rose-500" : "bg-slate-300"
            }`}
            style={{ transform: `scale(${ring})` }}
          >
            <Icon3D e="🎤" />
          </button>
          <ol className="flex gap-1.5" aria-label={`${index + 1}/${items.length}`}>
            {items.map((_, i) => (
              <li key={i} className={`size-3 rounded-full ${i < index ? "bg-amber-400" : i === index ? "bg-rose-400" : "bg-slate-200"}`} />
            ))}
          </ol>
        </div>
        {noMic && <p className="text-xs font-bold text-slate-400">{lang === "en" ? "Say it, then tap 🎤" : "Bé nói xong thì chạm 🎤"}</p>}
      </div>
    </div>
  );
}
