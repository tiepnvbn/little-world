"use client";

import { useEffect, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { STORIES, STORY_TEXT, type Story } from "./data";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#C2410C";

/** The story read last, so the next round goes straight on to the one after it. */
let lastRead: string | null = null;
const after = (id: string | null) => {
  const i = STORIES.findIndex((s) => s.id === id);
  return i < 0 ? null : STORIES[(i + 1) % STORIES.length];
};

/** Truyện kể: pick a story, each page is read aloud; tap the arrow for the next page. */
export default function StoryBook({ paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  // The first round starts at the shelf; later rounds open the next story.
  const [story, setStory] = useState<Story | null>(() => (playId > 0 ? after(lastRead) : null));
  const [page, setPage] = useState(0);
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setStory(null);
  }
  const text = (l: { vi: string; en: string }) => (lang === "en" ? l.en : l.vi);
  const last = !!story && page === story.pages.length;

  // Read the current page (or the closing question) when it shows, and again after resume.
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      if (!story) void speakParts(t.line(STORY_TEXT.pick));
      else if (page < story.pages.length) void speakParts([...(page === 0 ? t.line(story.title) : []), ...t.line(story.pages[page].say)]);
      else void speakParts([...t.line(STORY_TEXT.end), ...t.line(story.ask)]);
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story, page, paused]);

  const turn = (d: number) => {
    if (!story || paused) return;
    const next = Math.max(0, Math.min(story.pages.length, page + d));
    if (next === page) return;
    playSfx("tap");
    setPage(next);
    if (next === story.pages.length) {
      lastRead = story.id;
      api.correct({ story: story.id });
    }
  };

  if (!story) {
    return (
      <div className="flex h-full flex-col items-center gap-3 overflow-y-auto px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
        <SpeakerButton onClick={() => void speakParts(t.line(STORY_TEXT.pick))} accent={ACCENT} label={ui.listen} />
        <ul className="grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {STORIES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => {
                  playSfx("tap");
                  setPage(0);
                  setStory(s);
                }}
                className="kid-btn flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-[1.75rem] border-4 border-white bg-white p-2 shadow-lg"
              >
                <span className="leading-none" style={{ fontSize: "min(14vw, 14vh, 90px)" }} aria-hidden>
                  <Icon3D e={s.icon} />
                </span>
                <span className="text-center text-[clamp(14px,2.4vw,20px)] leading-tight font-bold text-slate-700">{text(s.title)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const current = story.pages[Math.min(page, story.pages.length - 1)];
  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6">
      <div className="flex shrink-0 items-center gap-3">
        <SpeakerButton
          onClick={() => void speakParts(last ? t.line(story.ask) : t.line(current.say))}
          accent={ACCENT}
          label={ui.listen}
        />
        <span className="text-lg font-bold text-slate-700 sm:text-xl">
          <Icon3D e={story.icon} /> {text(story.title)}
        </span>
      </div>
      <div className="flex min-h-0 w-full max-w-5xl flex-1 items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => turn(-1)}
          disabled={page === 0}
          aria-label="Trang trước"
          className="kid-btn h-16 w-16 shrink-0 rounded-full bg-white text-3xl shadow-lg disabled:opacity-30 sm:h-20 sm:w-20"
        >
          ◀
        </button>
        <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-[2rem] bg-white/85 p-4 shadow-lg sm:p-8">
          {last ? (
            <>
              <span className="leading-none" style={{ fontSize: "min(16vw, 22vh, 140px)" }} aria-hidden>
                <Icon3D e="💬" />
              </span>
              <p className="text-center text-[clamp(20px,3.6vw,36px)] font-extrabold text-orange-800">{text(story.ask)}</p>
              <button
                type="button"
                onClick={() => api.complete({ stars: 3 })}
                className="kid-btn rounded-full bg-orange-500 px-8 py-3 text-xl font-bold text-white shadow-lg"
              >
                ✓ {text(STORY_TEXT.end)}
              </button>
            </>
          ) : (
            <>
              <span
                key={page}
                className={`leading-none tracking-widest ${reducedMotion ? "" : "animate-bounce-in"}`}
                style={{ fontSize: "min(14vw, 22vh, 150px)" }}
                aria-hidden
              >
                {current.scene}
              </span>
              <p className="text-center text-[clamp(18px,3.2vw,32px)] leading-snug font-bold text-slate-700">{text(current.say)}</p>
              <p className="text-sm font-bold text-slate-400">
                {page + 1} / {story.pages.length}
              </p>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => turn(1)}
          disabled={last}
          aria-label="Trang sau"
          className="kid-btn h-16 w-16 shrink-0 rounded-full bg-orange-500 text-3xl text-white shadow-lg disabled:opacity-30 sm:h-20 sm:w-20"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
