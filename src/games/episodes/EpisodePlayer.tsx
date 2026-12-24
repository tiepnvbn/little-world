"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { getSettings, useI18n, useSettings } from "@/game-engine/settings";
import { readKey, writeKey } from "@/services/storage/local-store";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import type { Line } from "@/voice/lines";
import { EPISODES, EP_TEXT, type Beat, type Episode } from "./data";
import { EpisodeStage, NOTHING, ScenePoster, type Log } from "./EpisodeStage";
import { EPISODE_FILMS } from "./film/films";
import type { Pt } from "./film/play";

const ACCENT = "#7C3AED";

/** What touching a spot once is worth, for a child who taps instead of rubbing. */
const RUB_TAP = 0.34;

const watchedKey = (childId: string) => `episodes:${childId}`;

/** The episode a ride (or "next") opens: the first one not watched yet, else the one after the last watched. */
export function nextEpisode(watched: string[]): Episode {
  const fresh = EPISODES.find((e) => !watched.includes(e.id));
  if (fresh) return fresh;
  const last = EPISODES.findIndex((e) => e.id === watched[watched.length - 1]);
  return EPISODES[(last + 1) % EPISODES.length];
}

/** In development only, `?ep=apples&beat=2` opens one scene (to check how it looks). */
function devScene(): { ep: Episode; beat: number } | null {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const ep = EPISODES.find((e) => e.id === q.get("ep"));
  return ep ? { ep, beat: Math.min(Number(q.get("beat")) || 0, ep.beats.length - 1) } : null;
}

/** `?ep=next` (from the train ride) opens an episode straight away. */
function startsWithNext(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("ep") === "next";
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** How far point `c` is from the stroke between `a` and `b`. */
function distance([ax, ay]: Pt, [bx, by]: Pt, [cx, cy]: Pt): number {
  const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const k = len2 ? Math.min(1, Math.max(0, ((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / len2)) : 0;
  return Math.hypot(ax + k * (bx - ax) - cx, ay + k * (by - ay) - cy);
}

/** Phim cùng Gấu: pick an episode, then watch and help; scenes move on by themselves. */
export default function EpisodePlayer({ paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  const settings = useSettings();
  const childId = settings.child.id;
  const [watched, setWatched] = useState<string[]>(() => readKey<string[]>(watchedKey(childId), []));
  const [episode, setEpisode] = useState<Episode | null>(
    () => devScene()?.ep ?? (startsWithNext() || playId > 0 ? nextEpisode(readKey<string[]>(watchedKey(childId), [])) : null),
  );
  const [beat, setBeat] = useState(() => devScene()?.beat ?? 0);
  /** What the child has done in this scene. */
  const [log, setLog] = useState<Log>(NOTHING);
  /** What was chosen in earlier scenes of the episode. */
  const [keep, setKeep] = useState<Record<string, number>>({});
  const clock = useRef(0);
  const busy = useRef(false);
  /** Goes up with every scene opened, so that something still talking knows it is late. */
  const turn = useRef(0);
  /** The same as `log.clean`, at hand between two pictures while the finger moves. */
  const clean = useRef<number[]>([]);
  const step = useRef(0);

  const fresh = () => {
    setLog(NOTHING);
    clock.current = 0;
    busy.current = false;
    clean.current = [];
    step.current = 0;
    turn.current += 1;
  };
  const open = (e: Episode) => {
    fresh();
    setKeep({});
    setBeat(0);
    setEpisode(e);
  };
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setEpisode(nextEpisode(watched));
    setBeat(0);
    setLog(NOTHING);
    setKeep({});
  }
  useEffect(() => {
    clock.current = 0;
    busy.current = false;
    clean.current = [];
    step.current = 0;
    turn.current += 1;
  }, [playId]);

  // Leaving the game: nothing that is still talking may go on to the next scene.
  useEffect(
    () => () => {
      turn.current += 1;
    },
    [],
  );

  const text = (l: Line) => (lang === "en" ? l.en : l.vi);
  const b: Beat | null = episode && beat < episode.beats.length ? episode.beats[beat] : null;
  const film = episode && EPISODE_FILMS[episode.id];
  const scene = film ? film.scenes[Math.min(beat, film.scenes.length - 1)] : null;

  const goOn = () => {
    if (!episode) return;
    const next = beat + 1;
    if (next >= episode.beats.length) {
      const list = [...watched.filter((id) => id !== episode.id), episode.id];
      setWatched(list);
      writeKey(watchedKey(childId), list);
      setBeat(next);
      void speakParts(t.line(EP_TEXT.end)).then(() => api.complete({ stars: 3 }));
      return;
    }
    fresh();
    setBeat(next);
  };

  // Read each scene when it shows (and again after resume); a plain scene moves on by
  // itself once the voice is done and the picture has told its part.
  useEffect(() => {
    if (paused) return;
    let live = true;
    const id = setTimeout(async () => {
      if (!episode) return void speakParts(t.line(EP_TEXT.pick));
      if (!b || !scene || busy.current) return;
      const started = Date.now();
      await speakParts([...(beat === 0 ? t.line(episode.title) : []), ...t.line(b.say)]);
      if (b.kind !== "say") return;
      // Without sound, give the parent time to read the line out.
      const least = getSettings().voice ? 2500 : 1500 + text(b.say).length * 70;
      while (live && (clock.current < scene.min || Date.now() - started < least)) await wait(100);
      await wait(700);
      if (live) goOn();
    }, 400);
    return () => {
      live = false;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode, beat, paused]);

  /** The moment something is done. The scene jumps ahead if its start was still playing. */
  const now = () => {
    clock.current = Math.max(clock.current, scene?.ready ?? 0);
    return clock.current;
  };

  /** Solved: says the closing line, lets the picture play out, then the next scene. */
  const finish = async (doneLine: Line) => {
    if (busy.current) return;
    busy.current = true;
    const at = clock.current;
    const mine = turn.current;
    playSfx("tada");
    api.correct({ episode: episode?.id, beat });
    setLog((l) => ({ ...l, over: at }));
    await speakParts(t.line(doneLine));
    while (turn.current === mine && clock.current - at < (scene?.hold ?? 2.2)) await wait(100);
    await wait(500);
    if (turn.current === mine) goOn();
  };

  const slip = (i: number, react: Line) => {
    const at = now();
    playSfx("wrong");
    setLog((l) => ({ ...l, wrong: { i, at } }));
    api.incorrect({ episode: episode?.id, beat });
    void speakParts(t.line(react));
  };

  const choose = (i: number) => {
    if (!b || b.kind !== "choose" || paused || busy.current) return;
    const o = b.options[i];
    stopSpeech();
    if (!o.ok) return slip(i, o.react);
    const at = now();
    setLog((l) => ({ ...l, wrong: null, pick: { i, at } }));
    const { keep: name } = b;
    if (name) setKeep((k) => ({ ...k, [name]: i }));
    void finish(o.react);
  };

  const tap = (i: number, where: Pt) => {
    if (!b || paused || busy.current) return;
    if (b.kind === "choose") return choose(i);
    if (b.kind === "find") {
      stopSpeech();
      if (i !== b.target) return slip(i, EP_TEXT.notThis);
      const at = now();
      setLog((l) => ({ ...l, wrong: null, done: [{ i, at }] }));
      return void finish(b.done);
    }
    if (b.kind === "count") {
      if (log.done.some((d) => d.i === i)) return;
      const at = now();
      const n = log.done.length + 1;
      const mine = turn.current;
      setLog((l) => (l.done.some((d) => d.i === i) ? l : { ...l, done: [...l.done, { i, at, where }] }));
      playSfx("pop");
      stopSpeech();
      return void speakParts(t.number(n)).then(() => {
        if (turn.current === mine && n === b.n) void finish(b.done);
      });
    }
    if (b.kind === "act") {
      const at = now();
      const n = log.done.length;
      if (n >= b.taps) return;
      setLog((l) => (l.done.length > n ? l : { ...l, done: [...l.done, { i: n, at, where }] }));
      playSfx(n + 1 < b.taps ? "pop" : "whoosh");
      if (n + 1 === b.taps) void finish(b.done);
    }
  };

  const rub = (from: Pt, to: Pt) => {
    if (!b || b.kind !== "rub" || !scene?.rubs || paused || busy.current) return;
    const moved = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const at = now();
    const next = scene.rubs.map((r, i) => {
      const was = clean.current[i] ?? 0;
      if (r.step !== step.current || distance(from, to, [r.x, r.y]) > r.r) return was;
      return Math.min(1, was + (moved ? moved / r.need : RUB_TAP));
    });
    clean.current = next;
    const stepDone = scene.rubs.every((r, i) => r.step !== step.current || next[i] >= 1);
    const n = step.current;
    if (stepDone) step.current += 1;
    setLog((l) => ({ ...l, clean: next, done: stepDone ? [...l.done, { i: n, at }] : l.done }));
    if (!stepDone) return;
    stopSpeech();
    const more = b.next?.[n];
    if (!more) return void finish(b.done);
    playSfx("correct");
    void speakParts(t.line(more));
  };

  if (!episode || !scene || !film) {
    return (
      <div className="flex h-full flex-col items-center gap-3 overflow-y-auto px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
        <SpeakerButton onClick={() => void speakParts(t.line(EP_TEXT.pick))} accent={ACCENT} label={ui.listen} />
        <ul className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:gap-5 landscape:max-w-[max(80vh,24rem)] short:max-w-none short:grid-cols-4">
          {EPISODES.map((e, i) => {
            const { scenes, poster } = EPISODE_FILMS[e.id];
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    playSfx("tap");
                    open(e);
                  }}
                  className="kid-btn relative flex w-full flex-col items-center gap-1 rounded-[1.75rem] border-4 border-white bg-white p-1.5 pb-3 shadow-lg"
                >
                  <span className="block aspect-[6/5] w-full overflow-hidden rounded-[1.25rem] sm:aspect-[3/2]">
                    <ScenePoster scene={scenes[poster[0]]} play={poster[1]} />
                  </span>
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 px-2.5 py-0.5 text-sm font-black text-violet-600">{lang === "en" ? `Ep. ${i + 1}` : `Tập ${i + 1}`}</span>
                  {!watched.includes(e.id) && (
                    <span className="absolute top-3.5 right-3.5 rounded-full bg-rose-500 px-2 py-0.5 text-xs font-black text-white">{lang === "en" ? "NEW" : "MỚI"}</span>
                  )}
                  <span className="flex min-h-[2.5em] items-center text-center text-[clamp(14px,2.4vw,20px)] leading-tight font-bold text-slate-700 sm:min-h-0">{text(e.title)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const answers = b?.kind === "choose" && scene.options ? b.options : [];
  return (
    <div className="flex h-full flex-col items-center gap-2 px-2 pb-2 sm:gap-3 sm:px-4 sm:pb-4 portrait:justify-center short:flex-row">
      {/* The stage: nothing lies over it, so the child sees all of what is asked about. */}
      <div className="relative flex min-h-0 w-full min-w-0 flex-1 items-center justify-center self-stretch portrait:flex-initial">
        <div className="relative aspect-[3/2] h-full max-h-full max-w-full overflow-hidden rounded-[2rem] border-4 border-white bg-slate-800 shadow-lg portrait:aspect-[6/5] portrait:h-auto portrait:w-full portrait:max-w-4xl">
          <EpisodeStage
            key={`${episode.id}-${playId}-${Math.min(beat, episode.beats.length - 1)}`}
            scene={scene}
            log={log}
            clock={clock}
            keep={keep}
            paused={paused}
            still={reducedMotion}
            counting={b?.kind === "count" || b?.kind === "act"}
            onTap={tap}
            onRub={rub}
          />
          {/* Progress through the episode. */}
          <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-1" aria-hidden>
            {episode.beats.map((_, i) => (
              <span key={i} className={`h-2 w-4 rounded-full shadow sm:w-6 ${i < beat ? "bg-white" : i === beat ? "bg-amber-300" : "bg-white/40"}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex w-full max-w-5xl shrink-0 items-center gap-3 rounded-3xl bg-white/90 px-3 py-2 shadow-md portrait:flex-col landscape:min-h-[clamp(88px,15vh,128px)] short:min-h-0 short:w-56 short:flex-col short:justify-center short:self-stretch">
        <div className="flex w-full min-w-0 flex-1 items-center gap-3 portrait:min-h-[5.5rem] short:flex-none short:flex-col">
          <SpeakerButton onClick={() => void speakParts(t.line(b ? b.say : EP_TEXT.end))} accent={ACCENT} label={ui.listen} />
          <p className="min-w-0 flex-1 text-[clamp(18px,2.4vw,24px)] leading-snug font-bold text-slate-700 short:w-full short:flex-none short:text-center short:text-sm">{text(b ? b.say : EP_TEXT.end)}</p>
        </div>
        {/* The answers; on an upright screen their place is kept, so the stage does not move. */}
        <div className={`flex shrink-0 items-center justify-center gap-3 sm:gap-4 short:gap-2.5 portrait:h-[clamp(88px,26vw,150px)] ${answers.length ? "" : "landscape:hidden"}`}>
          {answers.map((o, i) => (
            <button
              key={`${beat}-${i}`}
              type="button"
              onClick={() => choose(i)}
              aria-label={text(o.name)}
              className={`kid-btn size-[clamp(72px,13vh,112px)] overflow-hidden rounded-3xl border-4 bg-violet-50 shadow-lg portrait:size-[clamp(84px,25vw,144px)] ${answers.length > 2 ? "short:size-[58px]" : "short:size-[clamp(58px,20vh,84px)]"} ${
                log.pick?.i === i ? "border-green-400" : log.wrong?.i === i ? "border-rose-300" : "border-violet-200"
              } ${log.wrong?.i === i && !reducedMotion ? "animate-wiggle" : ""}`}
            >
              <svg viewBox="-50 -50 100 100" className="block h-full w-full" aria-hidden>
                {scene.options?.[i]}
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
