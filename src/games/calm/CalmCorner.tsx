"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n, useReducedMotion, useSettings, getSettings } from "@/game-engine/settings";
import { audioNow, playMelody, playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { getAsked, markAsked } from "@/game-engine/asked";
import { deal } from "@/game-engine/deck";
import { endSitting, getSitting, stateOf } from "@/game-engine/session";
import { usePremium } from "@/services/premium/premium";
import { usePlayClock } from "@/services/comeback/playClock";
import { sayGoodnight } from "@/services/comeback/companion";
import { BYE, CALM } from "@/services/comeback/lines";
import { STORIES, type Story } from "@/games/stories/data";
import { SONGS, schedule, type Song } from "@/games/songs/songs";
import { getGallery, type SavedDrawing } from "@/games/drawing/gallery";
import { StoryStage, pageSeen } from "@/games/stories/film/StoryStage";
import type { Line } from "@/voice/lines";
import { useMarkVisit } from "@/game-engine/lastVisit";
import { PageShell } from "@/components/kids-ui/PageShell";
import { Mascot } from "@/components/kids-ui/Mascot";
import { Icon3D } from "@/components/kids-ui/Icon3D";

type Show = "stories" | "songs" | "pictures";

/** Stories free without the full pack. */
const FREE_STORIES = ["dark", "share"];
/** A show plays this many items, then stops: unlike video apps, it always ends. */
const PER_SHOW = 3;
const BEDTIME_STORY = "dark";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * "Xem cùng Gấu": something to watch when the child is tired, so resting
 * does not have to mean leaving for videos. Stories read themselves page by
 * page, songs play on the music box with the words lighting up, and the
 * child's own drawings come back as a slideshow. Each show plays a few items
 * and then ends by itself; there is no endless next video.
 *
 * With `bedtime`, one calm story plays at night colours, then the bear says goodnight.
 */
export function CalmCorner({ bedtime = false }: { bedtime?: boolean }) {
  const settings = useSettings();
  const childId = settings.child.id;
  const { t, lang, ui } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const premium = usePremium();
  const router = useRouter();
  const [show, setShow] = useState<Show | null>(bedtime ? "stories" : null);
  usePlayClock(childId, "calm");
  useMarkVisit("calm");

  useEffect(() => {
    const id = setTimeout(() => void speakParts(t.line(bedtime ? BYE.storyFirst : CALM.intro)), 400);
    return () => clearTimeout(id);
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stories = bedtime
    ? STORIES.filter((s) => s.id === BEDTIME_STORY)
    : STORIES.filter((s) => premium?.unlocked || FREE_STORIES.includes(s.id));

  /** A show ended: back to the menu, or home if the sitting is over (the bear says goodnight there). */
  const ended = () => {
    if (bedtime) {
      sayGoodnight(childId);
      endSitting(childId);
      void speakParts(t.line(BYE.goodnight));
      setTimeout(() => router.push("/"), 2500);
      return;
    }
    if (stateOf(getSitting(childId), getSettings().sessionLimit, Date.now()) !== "playing") return router.push("/");
    setShow(null);
  };

  const bg = bedtime ? "linear-gradient(180deg, #1e1b4b, #4c1d95)" : "linear-gradient(#E6EEFF, #FFF8EE)";
  const title = bedtime ? (lang === "en" ? "Bedtime story" : "Truyện trước khi ngủ") : lang === "en" ? "Watch with Bear" : "Xem cùng Gấu";

  return (
    <PageShell bg={bg} title={title} home={ui.home}>
      {show === "stories" ? (
        <StoryShow stories={stories} night={bedtime} onEnd={ended} />
      ) : show === "songs" ? (
        <SongShow onEnd={ended} />
      ) : show === "pictures" ? (
        <PictureShow onEnd={ended} />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Mascot size={90} className="h-20 w-20 shrink-0" />
            <p className="max-w-xl rounded-3xl bg-white px-4 py-2 text-lg leading-snug font-extrabold text-slate-700 shadow-md sm:text-xl">{tx(CALM.intro)}</p>
          </div>
          <ul className="grid w-full max-w-4xl flex-1 grid-cols-3 content-center gap-3 sm:gap-6">
            {(
              [
                ["stories", "📖", lang === "en" ? "Stories" : "Truyện kể", "#FFE8D6"],
                ["songs", "🎵", lang === "en" ? "Songs" : "Bài hát", "#FCE7F3"],
                ["pictures", "🖼️", lang === "en" ? "My pictures" : "Tranh của bé", "#E0F2FE"],
              ] as const
            ).map(([id, icon, label, color]) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    playSfx("pop");
                    setShow(id);
                  }}
                  className="kid-btn flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white shadow-lg short:aspect-[4/3]"
                  style={{ background: color }}
                >
                  <span className="text-[clamp(3rem,12vw,7rem)] leading-none" aria-hidden>
                    <Icon3D e={icon} />
                  </span>
                  <span className="text-center text-[clamp(1rem,2.6vw,1.6rem)] font-extrabold text-slate-700">{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </PageShell>
  );
}

/** Runs an async show once; `alive()` turns false when the show is left. */
function useShow(run: (alive: () => boolean) => Promise<void>) {
  useEffect(() => {
    const state = { on: true };
    void run(() => state.on);
    return () => {
      state.on = false;
      stopSpeech();
    };
    // Once per show.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Voice off: still give each page time to be looked at. */
const dwell = (ms: number) => (getSettings().voice ? ms : ms + 3500);

function StoryShow({ stories, night, onEnd }: { stories: Story[]; night: boolean; onEnd: () => void }) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const [at, setAt] = useState<{ story: number; page: number } | null>(null);
  const [done, setDone] = useState(false);
  const clock = useRef(0);
  const list = stories.slice(0, PER_SHOW);

  useShow(async (alive) => {
    await wait(night ? 2500 : 600);
    for (let s = 0; s < list.length; s++) {
      for (let p = 0; p < list[s].pages.length; p++) {
        if (!alive()) return;
        setAt({ story: s, page: p });
        const { id, title, pages } = list[s];
        clock.current = 0;
        const spoken = speakParts([...(p === 0 ? t.line(title) : []), ...t.line(pages[p].say)]);
        await pageSeen({ id, page: p, text: tx(pages[p].say), spoken, clock, still: reduce, alive });
      }
      if (!alive()) return;
      await wait(1000);
    }
    if (!alive()) return;
    setDone(true);
    if (!night) await speakParts(t.line(CALM.storiesDone));
    await wait(1500);
    if (alive()) onEnd();
  });

  const story = at ? list[at.story] : null;
  const page = story && at ? story.pages[at.page] : null;
  return (
    <div className={`flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 rounded-[2rem] p-5 text-center shadow-lg ${night ? "bg-indigo-950/40" : "bg-white/85"}`}>
      {done ? (
        <span className="text-8xl" aria-hidden>
          {night ? "🌙" : "📚"}
        </span>
      ) : story && page ? (
        <>
          <p className={`shrink-0 text-lg font-bold ${night ? "text-indigo-200" : "text-slate-500"}`}>
            <Icon3D e={story.icon} /> {tx(story.title)}
          </p>
          <div className="flex min-h-0 w-full flex-1 items-center justify-center portrait:flex-initial">
            <div className="aspect-[3/2] h-full max-h-full max-w-full overflow-hidden rounded-[1.5rem] bg-slate-800 shadow-lg portrait:aspect-[6/5] portrait:h-auto portrait:w-full">
              <StoryStage key={`${story.id}-${at?.page}`} id={story.id} page={at!.page} still={reduce} clock={clock} />
            </div>
          </div>
          <p className={`text-[clamp(18px,3.2vw,32px)] leading-snug font-bold ${night ? "text-white" : "text-slate-700"}`}>{tx(page.say)}</p>
        </>
      ) : (
        <Mascot size={140} mood={night ? "sleepy" : "happy"} className={reduce ? "" : "animate-breathe"} />
      )}
    </div>
  );
}

const lineText = (line: Song["lines"][number]) =>
  line.map(([, , syl]) => (syl.endsWith("-") ? syl.slice(0, -1) : `${syl} `)).join("").trim();

function SongShow({ onEnd }: { onEnd: () => void }) {
  const { t, mode } = useI18n();
  const reduce = useReducedMotion();
  const [at, setAt] = useState<{ song: number; line: number } | null>(null);
  const stopRef = useRef<() => void>(() => {});
  // A different set each time, still only a few.
  const childId = useSettings().child.id;
  const [list] = useState(() => deal(SONGS, PER_SHOW, (s) => s.id, getAsked(childId, "calm-songs"), Math.random));
  useEffect(() => markAsked(childId, "calm-songs", list.map((s) => s.id)), [childId, list]);

  useEffect(() => () => stopRef.current(), []);
  useShow(async (alive) => {
    await wait(500);
    for (let i = 0; i < list.length; i++) {
      if (!alive()) return;
      const s = list[i];
      setAt({ song: i, line: 0 });
      await speakParts(t.songTitle(s));
      if (!alive()) return;
      const bpm = s.bpm * Math.min(1, getSettings().voiceSpeed + 0.1);
      const { notes, length } = schedule(s, bpm);
      const melody = playMelody(notes);
      stopRef.current = melody.stop;
      const t0 = melody.startAt ?? audioNow() ?? 0;
      const clock = performance.now();
      const now = () => (melody.startAt != null ? (audioNow() ?? 0) - t0 : (performance.now() - clock) / 1000);
      while (alive() && now() < length + 0.3) {
        const n = [...notes].reverse().find((x) => x.start <= now());
        if (n) setAt({ song: i, line: n.line });
        await wait(120);
      }
      melody.stop();
      await wait(1200);
    }
    if (!alive()) return;
    setAt(null);
    await speakParts(t.line(CALM.songsDone));
    await wait(1200);
    if (alive()) onEnd();
  });

  const song = at ? list[at.song] : null;
  return (
    <div className="flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 rounded-[2rem] bg-white/85 p-5 text-center shadow-lg">
      {song ? (
        <>
          <p className="text-xl font-extrabold text-slate-600">
            {song.title}
            {mode !== "en" && <span className="block text-base text-slate-400">{song.vi}</span>}
          </p>
          <div className="flex items-end gap-4">
            <Mascot size={130} mood="cheer" className={reduce ? "" : "animate-bob"} />
            <span className={`text-[clamp(4rem,14vw,8rem)] leading-none ${reduce ? "" : "animate-wiggle"}`} aria-hidden>
              <Icon3D e={song.icon} />
            </span>
          </div>
          <p className="text-[clamp(22px,4vw,40px)] font-extrabold text-pink-600">{lineText(song.lines[at!.line])}</p>
          <p className="flex gap-2 text-2xl" aria-hidden>
            {["🎵", "🎶", "🎵"].map((n, i) => (
              <span key={i} className={reduce ? "" : "animate-twinkle"} style={{ animationDelay: `${i * 0.4}s` }}>
                {n}
              </span>
            ))}
          </p>
        </>
      ) : (
        <Mascot size={140} mood="cheer" />
      )}
    </div>
  );
}

function PictureShow({ onEnd }: { onEnd: () => void }) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const [pics] = useState<SavedDrawing[]>(() => getGallery());
  const [i, setI] = useState(0);

  useShow(async (alive) => {
    await wait(500);
    if (!pics.length) {
      await speakParts(t.line(CALM.noPictures));
      return;
    }
    for (let k = 0; k < pics.length; k++) {
      if (!alive()) return;
      setI(k);
      if (k === 0) await speakParts(t.line(CALM.pictureNice));
      await wait(dwell(4500));
    }
    if (!alive()) return;
    await speakParts(t.line(CALM.picturesDone));
    await wait(1200);
    if (alive()) onEnd();
  });

  if (!pics.length) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <Mascot size={140} />
        <p className="max-w-md text-2xl font-extrabold text-slate-700">{lang === "en" ? CALM.noPictures.en : CALM.noPictures.vi}</p>
        <Link href="/games/drawing" onClick={() => playSfx("pop")} className="kid-btn grid size-24 place-items-center rounded-full bg-sky-400 text-5xl shadow-lg">
          <Icon3D e="🎨" />
        </Link>
      </div>
    );
  }
  return (
    <div className="flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-center gap-3">
      <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-[2rem] border-8 border-amber-200 bg-white shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the device */}
        <img key={pics[i].id} src={pics[i].dataUrl} alt="" className={`h-full w-full object-contain ${reduce ? "" : "animate-drift"}`} />
      </div>
      <p className="flex gap-1.5" aria-label={`${i + 1}/${pics.length}`}>
        {pics.map((p, k) => (
          <span key={p.id} className={`size-3 rounded-full ${k === i ? "bg-amber-500" : "bg-amber-200"}`} />
        ))}
      </p>
    </div>
  );
}
