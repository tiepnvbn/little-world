"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay } from "@/game-engine/lifecycle";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { STORIES, STORY_TEXT, type Story } from "./data";
import { StoryPoster, StoryStage, pageSeen } from "./film/StoryStage";

const ACCENT = "#C2410C";

/** The story read last, so the next round goes straight on to the one after it. */
let lastRead: string | null = null;
const after = (id: string | null) => {
  const i = STORIES.findIndex((s) => s.id === id);
  return i < 0 ? null : STORIES[(i + 1) % STORIES.length];
};

/** In development only, `?story=dark&page=2` opens one page (to check how it looks). */
function devPage(): { story: Story; page: number } | null {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const story = STORIES.find((s) => s.id === q.get("story"));
  return story ? { story, page: Math.min(Number(q.get("page")) || 0, story.pages.length) } : null;
}

/**
 * Truyện kể: pick a story and watch it as a short cartoon. Each page is one shot,
 * read aloud, and the next one starts by itself; the arrows go back and forth.
 */
export default function StoryBook({ paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  useFreePlay(api);
  // The first round starts at the shelf; later rounds open the next story.
  const [story, setStory] = useState<Story | null>(() => devPage()?.story ?? (playId > 0 ? after(lastRead) : null));
  const [page, setPage] = useState(() => devPage()?.page ?? 0);
  /** Goes up when the same page is played again from its start. */
  const [again, setAgain] = useState(0);
  const clock = useRef(0);
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setStory(null);
  }
  const text = (l: { vi: string; en: string }) => (lang === "en" ? l.en : l.vi);
  const last = !!story && page === story.pages.length;

  const show = (next: number) => {
    if (!story) return;
    clock.current = 0;
    setPage(next);
    if (next === story.pages.length) {
      lastRead = story.id;
      api.correct({ story: story.id });
    }
  };

  // Read the current page (or the closing question) when it shows, and again after
  // resume; once it has been read and seen, the film goes on.
  useEffect(() => {
    if (paused) return;
    let live = true;
    const id = setTimeout(async () => {
      if (!story) return void speakParts(t.line(STORY_TEXT.pick));
      if (page >= story.pages.length) return void speakParts([...t.line(STORY_TEXT.end), ...t.line(story.ask)]);
      const say = story.pages[page].say;
      const spoken = speakParts([...(page === 0 ? t.line(story.title) : []), ...t.line(say)]);
      await pageSeen({ id: story.id, page, text: text(say), spoken, clock, still: reducedMotion, alive: () => live });
      if (live) show(page + 1);
    }, 350);
    return () => {
      live = false;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story, page, paused, again]);

  const turn = (d: number) => {
    if (!story || paused) return;
    const next = Math.max(0, Math.min(story.pages.length, page + d));
    if (next === page) return;
    stopSpeech();
    playSfx("tap");
    show(next);
  };

  const replay = () => {
    if (paused) return;
    stopSpeech();
    clock.current = 0;
    setAgain((n) => n + 1);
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
                  clock.current = 0;
                  setPage(0);
                  setStory(s);
                }}
                className="kid-btn flex w-full flex-col items-center gap-2 rounded-[1.75rem] border-4 border-white bg-white p-1.5 pb-3 shadow-lg"
              >
                <span className="block aspect-[6/5] w-full overflow-hidden rounded-[1.25rem]">
                  <StoryPoster id={s.id} />
                </span>
                <span className="flex min-h-[2.5em] items-center text-center text-[clamp(14px,2.4vw,20px)] leading-tight font-bold text-slate-700">{text(s.title)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const shot = Math.min(page, story.pages.length - 1);
  const line = last ? story.ask : story.pages[shot].say;
  const arrow = "kid-btn grid size-14 shrink-0 place-items-center rounded-full text-2xl shadow-lg disabled:opacity-30 sm:size-20 sm:text-3xl short:size-14 short:text-2xl";
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-2 pb-3 sm:px-4 sm:pb-4 short:flex-row">
      <div className="relative flex min-h-0 w-full min-w-0 flex-1 items-center justify-center self-stretch portrait:flex-initial">
        <div className="relative aspect-[3/2] h-full max-h-full max-w-full overflow-hidden rounded-[2rem] border-4 border-white bg-slate-800 shadow-lg portrait:aspect-[6/5] portrait:h-auto portrait:w-full portrait:max-w-4xl">
          <StoryStage key={`${story.id}-${shot}-${again}`} id={story.id} page={shot} paused={paused} still={reducedMotion} clock={clock} />
          {page === 0 && (
            <p key={again} className={`${reducedMotion ? "" : "story-title "}pointer-events-none absolute inset-x-4 top-[8%] text-center`} aria-hidden>
              <span className="inline-block rounded-full bg-white/95 px-6 py-2 text-[clamp(20px,4vw,38px)] leading-tight font-extrabold text-orange-700 shadow-lg">{text(story.title)}</span>
            </p>
          )}
          {last && (
            <div className="absolute inset-x-0 bottom-7 flex justify-center">
              <button type="button" onClick={() => api.complete({ stars: 3 })} className="kid-btn rounded-full border-4 border-white bg-orange-500 px-8 py-3 text-2xl font-bold text-white shadow-lg">
                ✓ {text(STORY_TEXT.end)}
              </button>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5" aria-hidden>
            {story.pages.map((_, i) => (
              <span key={i} className={`h-2 w-6 rounded-full shadow ${i < page ? "bg-white" : i === page ? "bg-amber-300" : "bg-white/40"}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex w-full max-w-5xl shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <p className="flex min-h-[4.6em] w-full items-center justify-center rounded-3xl bg-white/90 px-4 py-2 text-center text-[clamp(18px,3vw,28px)] leading-snug font-bold text-slate-700 shadow-md lg:min-h-0 short:min-h-0 short:text-base">
          {text(line)}
        </p>
        <div className="flex items-center gap-6">
          <button type="button" onClick={() => turn(-1)} disabled={page === 0} aria-label={lang === "en" ? "Back" : "Trang trước"} className={`${arrow} bg-white text-orange-600`}>
            ◀
          </button>
          <SpeakerButton onClick={last ? () => void speakParts(t.line(story.ask)) : replay} accent={ACCENT} label={ui.listen} />
          <button type="button" onClick={() => turn(1)} disabled={last} aria-label={lang === "en" ? "Next" : "Trang sau"} className={`${arrow} bg-orange-500 text-white`}>
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
