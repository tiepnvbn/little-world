"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts, stopSpeech } from "@/game-engine/audio";
import { useI18n, useSettings } from "@/game-engine/settings";
import { readKey, writeKey } from "@/services/storage/local-store";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { EPISODES, EP_TEXT, type Actor, type Beat, type Episode } from "./data";
import { CRITTER_OF, Critter, type Pose } from "./Critter";
import { Scenery, sceneSky } from "./Scenery";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#7C3AED";

/** How an emoji moves (animals use poses instead, see `poseOf`). */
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

/** An animal's body: walking on, then what the scene asks (hop = jumping). */
const poseOf = (actor: Actor): Pose => actor.pose ?? (actor.move === "hop" ? "jump" : "idle");

/** How long walking on takes (matches .ep-in-left / .ep-in-right). */
const WALK_MS = 1800;

/** A one-off move on top of an animal's pose: a jump, a wave, a breath. */
interface Kick {
  n: number;
  pose: Pose;
  /** Which sprites: "a<i>" for actors, "i<i>" for items. */
  who: string[];
}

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

function Sprite({
  actor,
  onTap,
  done,
  reduce,
  big,
  kick,
  dim,
  glow,
  fly,
}: {
  actor: Actor;
  onTap?: () => void;
  done?: boolean;
  reduce: boolean;
  big?: boolean;
  /** A one-off pose (restarts when its number changes). */
  kick?: { n: number; pose: Pose };
  /** Not lit yet (candles, stars) or blown out. */
  dim?: boolean;
  glow?: boolean;
  /** Moves smoothly to a new place: "arc" flies up then down (into the basket), "hop" jumps forward. */
  fly?: "arc" | "hop";
}) {
  const species = CRITTER_OF[actor.e];
  const walkIn = actor.move === "in-left" || actor.move === "in-right";
  const [walking, setWalking] = useState(walkIn && !reduce);
  useEffect(() => {
    if (!walking) return;
    const id = setTimeout(() => setWalking(false), WALK_MS);
    return () => clearTimeout(id);
  }, [walking]);
  // A tapped animal does its move for a moment, then goes back.
  const [burst, setBurst] = useState<{ n: number; pose: Pose } | null>(null);
  const [seen, setSeen] = useState(kick?.n ?? 0);
  if (kick && kick.n !== seen) {
    setSeen(kick.n);
    setBurst(kick);
  }
  useEffect(() => {
    if (!burst) return;
    const id = setTimeout(() => setBurst(null), burst.pose === "breathe" ? 3200 : 800);
    return () => clearTimeout(id);
  }, [burst]);

  const move = reduce || (species && !walkIn && actor.move !== "wiggle" && actor.move !== "pop") ? "" : MOVE_CLASS[actor.move ?? "none"];
  const transition =
    fly === "arc"
      ? "left 0.8s linear, top 0.8s cubic-bezier(0.3, -0.9, 0.7, 1), font-size 0.8s ease-in"
      : fly === "hop"
        ? "left 0.7s ease-in-out"
        : undefined;
  const filter = dim ? "grayscale(1) brightness(0.75)" : glow ? "drop-shadow(0 0 2.5cqmin rgba(253,224,71,0.95))" : undefined;
  let style: CSSProperties;
  let cls: string;
  let body: ReactNode;
  if (species) {
    // Placed by the feet: the scene's y is about the chest, as the emoji's head was.
    const h = actor.s * 1.7;
    style = { left: `${actor.x}%`, top: `${actor.y + actor.s * 0.4}%`, height: `${h}cqmin`, width: `${(h * 100) / 140}cqmin`, transition, filter };
    cls = "absolute -translate-x-1/2 -translate-y-full select-none";
    const pose: Pose = walking ? "walk" : burst ? burst.pose : poseOf(actor);
    body = (
      <span className={`block h-full w-full ${move}`} style={actor.flip ? { transform: "scaleX(-1)" } : undefined}>
        <Critter key={burst ? `k${burst.n}` : pose} species={species} pose={pose} mood={actor.mood} reducedMotion={reduce} />
      </span>
    );
  } else {
    style = { left: `${actor.x}%`, top: `${actor.y}%`, fontSize: `${actor.s}cqmin`, transition, filter };
    cls = `absolute -translate-x-1/2 -translate-y-1/2 select-none ${big ? "drop-shadow-lg" : "drop-shadow"}`;
    body = (
      <span key={burst ? `k${burst.n}` : "e"} className={`block leading-none ${burst && !reduce ? "animate-pop" : move}`} style={actor.flip ? { transform: "scaleX(-1)" } : undefined}>
        <Icon3D e={actor.e} />
      </span>
    );
  }
  if (!onTap) {
    return (
      <span className={`pointer-events-none ${cls}`} style={style} aria-hidden>
        {body}
      </span>
    );
  }
  return (
    <button type="button" onClick={onTap} className={`${cls} kid-btn rounded-full`} style={style} aria-label={actor.e}>
      {body}
      {done && <span className="absolute -top-1 -right-1 text-[4cqmin] leading-none"><Icon3D e="✅" /></span>}
    </button>
  );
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
  // Taps in the current beat: counted things, a found thing, jumps.
  const [tapped, setTapped] = useState<number[]>([]);
  const [jumps, setJumps] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [cleared, setCleared] = useState(false);
  const [kick, setKick] = useState<Kick | null>(null);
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
    setKick(null);
    busy.current = false;
  };

  /** Makes some animals do a move once (a jump when picking, all jumping together...). */
  const doKick = (pose: Pose, who: string[]) => setKick((k) => ({ n: (k?.n ?? 0) + 1, pose, who }));
  /** All the animals on stage. */
  const animals = (beat: Beat) => beat.actors.flatMap((ac, i) => (CRITTER_OF[ac.e] ? [`a${i}`] : []));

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
    // The animal picking jumps up to reach; a counted animal hops.
    if (CRITTER_OF[b.items[i].e]) doKick("jump", [`i${i}`]);
    else if (b.into !== undefined) doKick("jump", animals(b).slice(0, 1));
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
    doKick(b.tapPose ?? "jump", animals(b));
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
                  <Icon3D e={e.icon} />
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
          style={{ background: sceneSky(shown.bg) }}
        >
          <Scenery bg={shown.bg} reduce={reducedMotion} />
          <div key={beat} className="absolute inset-0">
            {shown.actors.map((ac, i) => {
              const k = kick?.who.includes(`a${i}`) ? kick : undefined;
              if (shown.kind === "act" && i === 0) {
                // The one the child taps; with `step` it hops forward each time.
                const at = { ...ac, x: ac.x + (shown.step ?? 0) * jumps, move: "none" as const };
                return <Sprite key={i} actor={at} onTap={jump} reduce={reducedMotion} big kick={k} fly={shown.step ? "hop" : undefined} />;
              }
              const out = shown.kind === "act" && shown.off ? shown.off.indexOf(i) : -1;
              return <Sprite key={i} actor={ac} reduce={reducedMotion} kick={k} dim={out >= 0 && out < jumps} />;
            })}
            {items.map((it, i) => {
              const got = tapped.includes(i);
              const into = shown.kind === "count" && shown.into !== undefined ? shown.actors[shown.into] : undefined;
              // Picked things pile up in the basket, a little to each side.
              const order = tapped.indexOf(i);
              const at: Actor =
                into && got
                  ? { ...it, x: into.x + (order - 1) * into.s * 0.22, y: into.y - into.s * 0.32 - (order % 2) * 1.5, s: it.s * 0.62, move: "none" }
                  : { ...it, move: wrong === i ? "wiggle" : got && !CRITTER_OF[it.e] && !into ? "hop" : it.move, mood: got && CRITTER_OF[it.e] ? "cheer" : it.mood };
              const light = shown.kind === "count" && shown.light;
              return (
                <Sprite
                  key={`i${i}`}
                  actor={at}
                  onTap={into && got ? undefined : () => (shown.kind === "count" ? count(i) : find(i))}
                  done={shown.kind === "count" && got && !into && !light}
                  reduce={reducedMotion}
                  kick={kick?.who.includes(`i${i}`) ? kick : undefined}
                  dim={light && !got}
                  glow={light && got}
                  fly={into ? "arc" : undefined}
                />
              );
            })}
            {shown.kind === "act" && (
              <>
                {/* A puff, a splash or a sparkle with each tap. */}
                {shown.fx && jumps > 0 && (
                  <span
                    key={`fx${jumps}`}
                    aria-hidden
                    className={`pointer-events-none absolute text-[9cqmin] leading-none ${reducedMotion ? "" : "ep-fx"}`}
                    style={{ left: `${shown.actors[0].x + (shown.step ?? 0) * jumps + (shown.step ? -shown.step / 2 : 0)}%`, top: `${shown.actors[0].y - (CRITTER_OF[shown.actors[0].e] ? 0 : shown.actors[0].s * 0.6)}%` }}
                  >
                    {shown.fx}
                  </span>
                )}
                <span
                  key={jumps}
                  aria-hidden
                  className={`pointer-events-none absolute rounded-full bg-white/85 px-[1.5cqmin] text-[6cqmin] leading-tight font-black text-violet-600 ${jumps && !reducedMotion ? "animate-pop" : ""}`}
                  style={{ left: `${Math.min(88, shown.actors[0].x + (shown.step ?? 0) * jumps + 10)}%`, top: `${Math.max(4, shown.actors[0].y - shown.actors[0].s * 1.1)}%` }}
                >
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
                  <Icon3D e={o.e} />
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
