"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { useI18n, useSettings } from "@/game-engine/settings";
import { readKey, writeKey } from "@/services/storage/local-store";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { EPISODES, EP_TEXT, type Actor, type Backdrop, type Beat, type Episode } from "./data";

const ACCENT = "#7C3AED";

const BACKDROP: Record<Backdrop, string> = {
  meadow: "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 55%, #86efac 56%, #4ade80 100%)",
  rain: "linear-gradient(180deg, #94a3b8 0%, #cbd5e1 55%, #6ee7b7 56%, #34d399 100%)",
  rainbow: "linear-gradient(180deg, #fde68a 0%, #e0f2fe 55%, #86efac 56%, #4ade80 100%)",
  party: "linear-gradient(180deg, #fce7f3 0%, #fef3c7 62%, #fbcfe8 63%, #f9a8d4 100%)",
  evening: "linear-gradient(180deg, #fb923c 0%, #fdba74 45%, #a78bfa 56%, #7c3aed 100%)",
  night: "linear-gradient(180deg, #1e1b4b 0%, #312e81 62%, #4c1d95 63%, #3b0764 100%)",
  room: "linear-gradient(180deg, #fef3c7 0%, #fde68a 62%, #d6a77a 63%, #b7845a 100%)",
};

const MOVE_CLASS: Record<string, string> = {
  "in-left": "ep-in-left",
  "in-right": "ep-in-right",
  bob: "animate-bob",
  wiggle: "animate-wiggle",
  hop: "animate-hop",
  float: "ep-float",
  pop: "animate-pop",
  none: "",
};

const watchedKey = (childId: string) => `episodes:${childId}`;

/** The episode a ride (or "next") opens: the first one not watched yet, else the one after the last watched. */
export function nextEpisode(watched: string[]): Episode {
  const fresh = EPISODES.find((e) => !watched.includes(e.id));
  if (fresh) return fresh;
  const last = EPISODES.findIndex((e) => e.id === watched[watched.length - 1]);
  return EPISODES[(last + 1) % EPISODES.length];
}

/** `?ep=next` (from the train ride) opens an episode straight away. */
function startsWithNext(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("ep") === "next";
}

function Sprite({ actor, onTap, done, reduce, big, flip }: { actor: Actor; onTap?: () => void; done?: boolean; reduce: boolean; big?: boolean; flip?: boolean }) {
  const move = reduce ? "" : MOVE_CLASS[actor.move ?? "none"];
  const style = {
    left: `${actor.x}%`,
    top: `${actor.y}%`,
    fontSize: `${actor.s}cqmin`,
  };
  const face = (
    <span className={`block leading-none ${move}`} style={actor.flip || flip ? { transform: "scaleX(-1)" } : undefined}>
      {actor.e}
    </span>
  );
  const cls = `absolute -translate-x-1/2 -translate-y-1/2 select-none ${big ? "drop-shadow-lg" : "drop-shadow"}`;
  if (!onTap) {
    return (
      <span className={cls} style={style} aria-hidden>
        {face}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onTap}
      className={`${cls} kid-btn rounded-full ${done ? "opacity-60" : ""}`}
      style={style}
      aria-label={actor.e}
    >
      {face}
      {done && <span className="absolute -top-1 -right-1 text-[0.35em]">✅</span>}
    </button>
  );
}

/** Phim cùng Gấu: pick an episode, then watch and help; scenes move on by themselves. */
export default function EpisodePlayer({ paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  const settings = useSettings();
  const childId = settings.child.id;
  const [watched, setWatched] = useState<string[]>(() => readKey<string[]>(watchedKey(childId), []));
  const [episode, setEpisode] = useState<Episode | null>(() => (startsWithNext() || playId > 0 ? nextEpisode(readKey<string[]>(watchedKey(childId), [])) : null));
  const [beat, setBeat] = useState(0);
  // Taps in the current beat: counted things, a found thing, jumps.
  const [tapped, setTapped] = useState<number[]>([]);
  const [jumps, setJumps] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [cleared, setCleared] = useState(false);
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setEpisode(nextEpisode(watched));
    setBeat(0);
  }
  const text = (l: { vi: string; en: string }) => (lang === "en" ? l.en : l.vi);
  const b: Beat | null = episode && beat < episode.beats.length ? episode.beats[beat] : null;
  const busy = useRef(false);

  const reset = () => {
    setTapped([]);
    setJumps(0);
    setWrong(null);
    setCleared(false);
    busy.current = false;
  };

  const goOn = () => {
    if (!episode) return;
    reset();
    const next = beat + 1;
    if (next >= episode.beats.length) {
      const list = [...watched.filter((id) => id !== episode.id), episode.id];
      setWatched(list);
      writeKey(watchedKey(childId), list);
      setBeat(next);
      void speakParts(t.line(EP_TEXT.end)).then(() => api.complete({ stars: 3 }));
      return;
    }
    setBeat(next);
  };

  // Read each scene when it shows (and again after resume); a plain scene moves on by itself.
  useEffect(() => {
    if (paused) return;
    let live = true;
    const id = setTimeout(() => {
      if (!episode) {
        void speakParts(t.line(EP_TEXT.pick));
        return;
      }
      if (!b) return;
      const started = Date.now();
      void speakParts([...(beat === 0 ? t.line(episode.title) : []), ...t.line(b.say)]).then(() => {
        if (!live || b.kind !== "say") return;
        // Without sound, give the parent time to read the line out.
        const min = Math.max(0, text(b.say).length * 55 - (Date.now() - started));
        setTimeout(() => live && goOn(), 900 + min);
      });
    }, 400);
    return () => {
      live = false;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode, beat, paused]);

  /** Says the beat's closing line, then the next scene. */
  const finish = (doneLine: { vi: string; en: string }) => {
    if (busy.current) return;
    busy.current = true;
    setCleared(true);
    playSfx("tada");
    api.correct({ episode: episode?.id, beat });
    void speakParts(t.line(doneLine)).then(() => setTimeout(goOn, 600));
  };

  const choose = (i: number) => {
    if (!b || b.kind !== "choose" || paused || busy.current) return;
    const o = b.options[i];
    stopSpeech();
    if (o.ok) {
      setTapped([i]);
      finish(o.react);
    } else {
      playSfx("wrong");
      setWrong(i);
      api.incorrect({ episode: episode?.id, beat });
      void speakParts(t.line(o.react));
    }
  };

  const count = (i: number) => {
    if (!b || b.kind !== "count" || paused || busy.current || tapped.includes(i)) return;
    const list = [...tapped, i];
    setTapped(list);
    playSfx("pop");
    stopSpeech();
    void speakParts(t.number(list.length)).then(() => {
      if (list.length === b.items.length) finish(b.done);
    });
  };

  const find = (i: number) => {
    if (!b || b.kind !== "find" || paused || busy.current) return;
    stopSpeech();
    if (i === b.target) {
      setTapped([i]);
      finish(b.done);
    } else {
      playSfx("wrong");
      setWrong(i);
      void speakParts(t.line(EP_TEXT.notThis));
    }
  };

  const jump = () => {
    if (!b || b.kind !== "act" || paused || busy.current) return;
    const n = jumps + 1;
    setJumps(n);
    playSfx("pop");
    if (n >= b.taps) finish(b.done);
  };

  if (!episode) {
    return (
      <div className="flex h-full flex-col items-center gap-3 overflow-y-auto px-3 pb-4 sm:gap-5 sm:px-4 sm:pb-6">
        <SpeakerButton onClick={() => void speakParts(t.line(EP_TEXT.pick))} accent={ACCENT} label={ui.listen} />
        <ul className="grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {EPISODES.map((e, i) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => {
                  playSfx("tap");
                  reset();
                  setBeat(0);
                  setEpisode(e);
                }}
                className="kid-btn relative flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-[1.75rem] border-4 border-white bg-white p-2 shadow-lg"
              >
                <span className="absolute top-2 left-3 text-sm font-black text-violet-500">{lang === "en" ? `Ep. ${i + 1}` : `Tập ${i + 1}`}</span>
                {!watched.includes(e.id) && (
                  <span className="absolute top-2 right-2 rounded-full bg-rose-500 px-2 py-0.5 text-xs font-black text-white">{lang === "en" ? "NEW" : "MỚI"}</span>
                )}
                <span className="leading-none" style={{ fontSize: "min(14vw, 14vh, 90px)" }} aria-hidden>
                  {e.icon}
                </span>
                <span className="text-center text-[clamp(14px,2.4vw,20px)] leading-tight font-bold text-slate-700">{text(e.title)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const shown = b ?? episode.beats[episode.beats.length - 1];
  const items = shown.kind === "count" || shown.kind === "find" ? shown.items : [];
  return (
    <div className="flex h-full flex-col items-center gap-2 px-2 pb-2 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row">
      {/* The stage: a fixed shape so the scene looks the same on every screen. */}
      <div className="relative flex min-h-0 w-full min-w-0 flex-1 items-center justify-center self-stretch">
        <div
          className="relative aspect-[16/10] h-full max-h-full max-w-full portrait:aspect-[4/5] portrait:h-auto portrait:w-full portrait:max-w-5xl overflow-hidden rounded-[2rem] border-4 border-white shadow-lg [container-type:size]"
          style={{ background: BACKDROP[shown.bg] }}
        >
          {shown.bg === "rain" && !reducedMotion && (
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} className="ep-rain absolute text-[5cqmin]" style={{ left: `${(i * 7.3) % 100}%`, animationDelay: `${(i % 5) * 0.23}s` }}>
                  💧
                </span>
              ))}
            </div>
          )}
          {shown.bg === "night" && (
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className={`absolute text-[3cqmin] ${reducedMotion ? "" : "animate-twinkle"}`} style={{ left: `${(i * 11 + 5) % 96}%`, top: `${(i * 17) % 45}%` }}>
                  ✨
                </span>
              ))}
            </div>
          )}
          <div key={beat} className="absolute inset-0">
            {shown.actors.map((ac, i) =>
              shown.kind === "act" && i === 0 ? (
                <Sprite key={i} actor={{ ...ac, move: "none" }} onTap={jump} reduce={reducedMotion} big />
              ) : (
                <Sprite key={i} actor={ac} reduce={reducedMotion} />
              ),
            )}
            {items.map((it, i) => (
              <Sprite
                key={`i${i}`}
                actor={{ ...it, move: wrong === i ? "wiggle" : tapped.includes(i) ? "hop" : it.move }}
                onTap={() => (shown.kind === "count" ? count(i) : find(i))}
                done={shown.kind === "count" && tapped.includes(i)}
                reduce={reducedMotion}
              />
            ))}
            {shown.kind === "act" && (
              <>
                {/* The bear jumps with each tap. */}
                <span key={jumps} aria-hidden className={`pointer-events-none absolute text-[8cqmin] ${jumps && !reducedMotion ? "animate-pop" : ""}`} style={{ left: `${shown.actors[0].x + 12}%`, top: `${shown.actors[0].y - 26}%` }}>
                  {cleared ? "🎉" : jumps ? `${jumps}/${shown.taps}` : "👆"}
                </span>
              </>
            )}
          </div>
          {shown.kind === "choose" && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-4 sm:gap-8">
              {shown.options.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  aria-label={o.e}
                  className={`kid-btn grid size-[24cqmin] place-items-center rounded-full border-4 bg-white/95 text-[15cqmin] leading-none shadow-lg ${
                    tapped.includes(i) ? "border-green-400" : wrong === i ? "border-rose-300" : "border-white"
                  } ${wrong === i && !reducedMotion ? "animate-wiggle" : ""}`}
                >
                  {o.e}
                </button>
              ))}
            </div>
          )}
          {/* Progress through the episode. */}
          <div className="absolute top-2 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden>
            {episode.beats.map((_, i) => (
              <span key={i} className={`h-2 w-4 rounded-full sm:w-6 ${i < beat ? "bg-white" : i === beat ? "bg-amber-300" : "bg-white/40"}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex w-full max-w-5xl shrink-0 items-center gap-3 rounded-3xl bg-white/90 px-3 py-2 shadow-md short:w-52 short:flex-col short:self-stretch short:justify-center">
        <SpeakerButton onClick={() => void speakParts(t.line(b ? b.say : EP_TEXT.end))} accent={ACCENT} label={ui.listen} />
        <p className="flex-1 text-[clamp(15px,2.4vw,24px)] leading-snug short:text-sm font-bold text-slate-700">{text(b ? b.say : EP_TEXT.end)}</p>
      </div>
    </div>
  );
}
