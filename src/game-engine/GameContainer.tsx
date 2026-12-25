"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gameTitle, getGame } from "./registry";
import { GAME_COMPONENTS } from "./loaders";
import { LifecycleContext, createLifecycleBus } from "./lifecycle";
import { useI18n, useReducedMotion, useSettings } from "./settings";
import { getProgress, updateGameProgress, useProgress } from "./progress";
import { afterStage, currentStage, isStaged, stageLevel, stagePath, stickerFor } from "./stages";
import { afterGame, playAge } from "./adaptive";
import { getAsked, markAsked } from "./asked";
import { trackEvent } from "./events";
import { getActivity, giveBonus, recordLearned, recordPlayTime, secondsLeft } from "@/services/parent/activity";
import { recordAnswer } from "@/services/parent/mastery";
import { getHabitLog } from "@/services/parent/habits";
import { NEW_ITEM_LINE, syncRewards } from "@/games/dressup/rewards";
import { ITEM_BY_ID } from "@/games/dressup/wardrobe";
import { ParentCheck } from "@/components/kids-ui/ParentGate";
import { playSfx, speak, speakParts, stopSpeech, unlockAudio } from "./audio";
import type { CompleteResult, GameApi, GameEventType, LessonStep } from "./types";
import { Celebration } from "@/components/kids-ui/Celebration";
import { SoundToggle } from "@/components/kids-ui/SoundToggle";
import { Mascot } from "@/components/kids-ui/Mascot";
import { LessonIntro, lessonLabel } from "@/components/kids-ui/LessonIntro";
import { TripStrip } from "@/components/kids-ui/TripStrip";
import { FreeNav, FreeNavButton, type FreeNavLink } from "@/components/kids-ui/FreeNav";
import { GRACE_SECONDS, getSitting, overBy, recordSittingTime, stateOf } from "./session";
import { treatForGame } from "@/services/comeback/companion";
import { useMarkVisit } from "./lastVisit";
import { askChoice, cornerGames, getCameFrom, leaveStop, useJourney } from "./journey";
import { useLegContext } from "./useLeg";
import { neighbour, type Step } from "./flow";
import { startsInFind } from "./world";
import { usePremium } from "@/services/premium/premium";
import { FLOW, TRIP } from "@/services/comeback/lines";
import { advanceTrip, getTrip, isBreakStop, lessonStopIndex, stopIndex, tripStars, useTrip, type Lane } from "./trip";
import { markLessonDone } from "@/services/parent/roadmap";
import { T as PATH_TEXT } from "@/games/path/text";
import { PATH_GAME_IDS } from "./world";
import { BYE } from "@/services/comeback/lines";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** The ride's last "next stop": the finish line. */
const TRIP_END = "__trip-end";
/** The next stop has two games: the map asks which one. */
const TRIP_CHOICE = "__trip-choice";
/** A stop without an end (songs, a place to explore) counts as played after this long, even if the child leaves it. */
const ENOUGH_MS = 60_000;

/** Rounds in a row of a game with nothing left to clear before the next game opens by itself. */
const ROUNDS_IN_A_ROW = 3;
/** On the ride: right answers after which a stop that never ends by itself is done. */
export const STOP_ANSWERS = 8;
/** Wrong answers in a row before the game waits a moment and asks the child to listen. */
export const WRONG_STREAK = 3;
/** How long the board ignores taps then. */
export const CALM_MS = 3000;
/** On the ride: playing time after which a stop with questions is done (a 2-year-old can't find ⏭). Never in free play. */
export const STOP_MAX_MS = 150_000;
/** A step made for a lesson ends by itself; this only frees a child who got stuck. */
export const STEP_MAX_MS = 480_000;
/** When ⏭ shows in a step made for a lesson (sooner in other stops, see TripStrip). */
const STEP_SKIP_MS = 200_000;

/**
 * Hosts one game: owns the session (start/pause/resume/destroy), tracks
 * active play time, persists progress and shows pause / celebration screens.
 */
export function GameContainer({ gameId, lesson = null }: { gameId: string; lesson?: LessonStep | null }) {
  const game = getGame(gameId)!;
  const Game = GAME_COMPONENTS[gameId];
  const settings = useSettings();
  const reducedMotion = useReducedMotion();
  const { t, ui, lang } = useI18n();
  const childId = settings.child.id;
  const adaptive = settings.adaptive;
  const baseAge = settings.child.age;

  useMarkVisit(gameId);
  // Played as a stop of the leg on the map (journey.ts): fixed when the game opens.
  // Or as a step of the day's lesson on the way to first grade (its own ride, beside the leg).
  const [lane] = useState<Lane>(() => (lessonStopIndex(getTrip(childId, "lesson"), gameId, lesson) >= 0 ? "lesson" : "trip"));
  const [tripAt] = useState(() =>
    lane === "lesson" ? lessonStopIndex(getTrip(childId, "lesson"), gameId, lesson) : lesson ? -1 : stopIndex(getTrip(childId), gameId, startsInFind()),
  );
  const inTrip = tripAt >= 0;
  // A lesson opens with its week, day and topic.
  const [opening, setOpening] = useState(lane === "lesson" && tripAt === 0);
  const trip = useTrip(childId, lane);
  const pathStep = PATH_GAME_IDS.includes(gameId);
  const [paused, setPaused] = useState(false);
  const [playId, setPlayId] = useState(0);
  // Skills games are played in stages (stages.ts): the stage sets the level.
  const staged = isStaged(game);
  const path = stagePath(baseAge);
  const cleared = useProgress(childId)[gameId]?.stagesCleared ?? 0;
  const [stage, setStage] = useState(() => currentStage(getProgress(childId)[gameId]?.stagesCleared ?? 0, baseAge));
  // The level this play runs at: the stage's level (or the child's age), a step
  // easier or harder with their results (adaptive.ts). Fixed for the whole
  // play; a replay picks it up anew.
  const ageFor = () => {
    const p = getProgress(childId)[gameId];
    return { playId, baseAge, adaptive, stage, age: staged ? stageLevel(baseAge, stage, p?.ageStep ?? 0, adaptive) : playAge(baseAge, p, adaptive) };
  };
  const [played, setPlayed] = useState(ageFor);
  if (played.playId !== playId || played.baseAge !== baseAge || played.adaptive !== adaptive || played.stage !== stage) setPlayed(ageFor());
  const age = played.age;
  const rounds = useRef(0);
  const [result, setResult] = useState<(CompleteResult & { sticker?: string; next?: boolean; newItem?: string; finished?: boolean }) | null>(null);
  // Saved state is read once, on first mount, so a resumed game continues.
  const [initialSaved] = useState<unknown>(() => getProgress(childId)[gameId]?.savedState);

  // What the game's complete() needs about the current play.
  const stageInfo = useRef({ staged, stage: played.stage, baseAge });
  useEffect(() => {
    stageInfo.current = { staged, stage: played.stage, baseAge };
  }, [staged, played.stage, baseAge]);

  const completed = useRef(false);
  const stopAnswers = useRef(0);
  // Tapping at random must not carry a stop: only answers right at the first try count
  // towards it, and a run of wrong taps makes the board wait a moment (calm).
  const wrongStreak = useRef(0);
  const firstTry = useRef(true);
  const [calm, setCalm] = useState(false);
  // Free play (GameApi.setFreePlay): the child decides when to go on.
  const [free, setFree] = useState(false);
  const freeRef = useRef(false);
  /** Things tapped in free play, and whether this play was already counted as finished. */
  const explored = useRef(0);
  const cheered = useRef(false);
  const tripRef = useRef<{ at: number; last: boolean; beforeLast: boolean; lesson?: number }>({ at: tripAt, last: false, beforeLast: false });
  const bus = useMemo(() => createLifecycleBus(), []);
  const activeSince = useRef<number | null>(null);
  const level = useRef(1);

  const track = useCallback(
    (event: GameEventType, extra: { level?: number; durationSeconds?: number; detail?: Record<string, unknown> } = {}) =>
      trackEvent({ childId, gameId, event, ...extra }),
    [childId, gameId],
  );

  /** Moves accumulated active seconds into progress. */
  const flushTime = useCallback(() => {
    if (activeSince.current == null) return 0;
    const secs = Math.round((Date.now() - activeSince.current) / 1000);
    activeSince.current = null;
    if (secs > 0) {
      updateGameProgress(childId, gameId, (p) => ({ ...p, activeSeconds: p.activeSeconds + secs }));
      recordPlayTime(childId, gameId, secs);
      recordSittingTime(childId, secs);
    }
    return secs;
  }, [childId, gameId]);

  // --- Session: start on mount / replay, destroy on unmount -----------------
  useEffect(() => {
    activeSince.current = Date.now();
    level.current = 1;
    explored.current = 0;
    cheered.current = false;
    updateGameProgress(childId, gameId, (p) => ({
      ...p,
      plays: p.plays + 1,
      lastPlayedAt: new Date().toISOString(),
    }));
    track("game_started");
    bus.emit("onStart");
    return () => {
      const secs = flushTime();
      track("game_exited", { durationSeconds: secs });
      bus.emit("onDestroy");
      stopSpeech();
    };
  }, [playId, bus, childId, gameId, flushTime, track]);

  const pause = useCallback(() => {
    setPaused((was) => {
      if (was) return was;
      flushTime();
      track("game_paused");
      bus.emit("onPause");
      stopSpeech();
      return true;
    });
  }, [bus, flushTime, track]);

  const resume = useCallback(() => {
    unlockAudio();
    setPaused((was) => {
      if (!was) return was;
      activeSince.current = Date.now();
      track("game_resumed");
      bus.emit("onResume");
      return false;
    });
  }, [bus, track]);

  // Auto-pause when the tablet sleeps or the app goes to background.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") pause();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", pause);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", pause);
    };
  }, [pause]);

  // A run of wrong taps: the board waits a moment and Little Bear asks the child to listen.
  useEffect(() => {
    if (!calm) return;
    const say = setTimeout(() => void speakParts(t.line(FLOW.slowDown)), 900);
    const end = setTimeout(() => setCalm(false), CALM_MS);
    return () => {
      clearTimeout(say);
      clearTimeout(end);
    };
  }, [calm, t]);

  /** Counts a finished play: progress, a treat for the pet, stars on the ride, a new thing to wear. */
  const bookPlay = useCallback(
    (stars: number) => {
      const { staged, stage, baseAge } = stageInfo.current;
      let before = 0;
      let after = 0;
      updateGameProgress(childId, gameId, (p) => {
        before = p.stagesCleared ?? 0;
        after = staged ? afterStage(before, stage, stars, baseAge) : before;
        return {
          ...p,
          completions: p.completions + 1,
          bestStars: Math.max(p.bestStars, stars),
          lastStars: stars,
          ...afterGame(p, stars, staged ? 0 : 1),
          ...(staged ? { stagesCleared: after } : {}),
        };
      });
      // Learning feeds the child's pet.
      treatForGame(childId);
      // A place played for the first time can give a new thing to wear.
      const newItem = syncRewards(childId, getProgress(childId), getHabitLog(childId))[0];
      // On a leg every stop is one round: the next stop opens after it.
      const trip = tripRef.current;
      if (trip.at >= 0) tripStars(childId, trip.at, stars, lane);
      return { before, after, newItem };
    },
    [childId, gameId, lane],
  );

  const api: GameApi = useMemo(() => {
    const itemLine = (id: string | undefined) => {
      const item = id ? ITEM_BY_ID.get(id) : undefined;
      return item ? [...t.line(NEW_ITEM_LINE), ...t.vocabTap(item)] : [];
    };
    const self: GameApi = {
      correct(detail) {
        playSfx("correct");
        track("answer_correct", { level: level.current, detail });
        recordLearned(childId, detail);
        recordAnswer(childId, gameId, true, detail);
        // Looking round is not answering: it never ends the stop.
        if (freeRef.current) {
          explored.current += 1;
          return;
        }
        // On the ride, a stop that never ends by itself (the "find it" game of a place) ends after enough right answers.
        const counts = firstTry.current;
        firstTry.current = true;
        wrongStreak.current = 0;
        if (counts) stopAnswers.current += 1;
        if (counts && !pathStep && tripRef.current.at >= 0 && stopAnswers.current === STOP_ANSWERS) setTimeout(() => self.complete({ stars: 3 }), 1500);
      },
      incorrect(detail, opts) {
        playSfx("wrong");
        track("answer_incorrect", { level: level.current, detail });
        recordAnswer(childId, gameId, false, detail);
        firstTry.current = false;
        if (opts?.explore) return;
        wrongStreak.current += 1;
        if (wrongStreak.current >= WRONG_STREAK) {
          wrongStreak.current = 0;
          setCalm(true);
        }
      },
      levelComplete(l) {
        level.current = l + 1;
        track("level_completed", { level: l });
      },
      complete(r) {
        // Once per play: a game may report twice (React runs state updaters twice in development).
        if (completed.current) return;
        completed.current = true;
        const secs = flushTime();
        const stars = Math.max(1, Math.min(3, Math.round(r.stars)));
        const { staged, stage, baseAge } = stageInfo.current;
        const { before, after, newItem } = bookPlay(stars);
        updateGameProgress(childId, gameId, (p) => ({ ...p, savedState: undefined }));
        track("game_completed", { level: level.current, durationSeconds: secs });
        playSfx("tada");
        const newStage = after > before;
        const allDone = newStage && after >= stagePath(baseAge).length;
        const len = stagePath(baseAge).length;
        // The next stage is open once this one is cleared (or was cleared before).
        const next = staged && stage + 1 < len && stage + 1 <= after;
        // Rounds played in a row here: after a few the next game is offered by itself.
        rounds.current += 1;
        // Move on to the next game once every stage was just cleared, or after a
        // few rounds of a game with nothing left to clear; else the next round starts.
        // Free play (a drawing put away, a story read) never moves on by itself.
        const trip = tripRef.current;
        // The last step played: the lesson counts even if the child closes the app on the stars.
        if (lane === "lesson" && trip.last && trip.lesson) markLessonDone(childId, trip.lesson);
        const finished = trip.at >= 0 || allDone || (!freeRef.current && rounds.current >= ROUNDS_IN_A_ROW && (!staged || after >= len));
        setResult({ stars, sticker: newStage ? stickerFor(gameId, before) : undefined, next, newItem, finished });
        const following = nextRef.current;
        void speakParts([
          ...(allDone ? t.stagesAll : newStage ? t.stageClear : t.gameDone),
          ...itemLine(newItem),
          ...(trip.at >= 0
            ? lane === "lesson"
              ? trip.last
                ? []
                : [trip.beforeLast ? PATH_TEXT.lastStep : following && isBreakStop(following.id) ? PATH_TEXT.breakStep : PATH_TEXT.nextStep]
              : t.line(trip.last ? TRIP.last : TRIP.next)
            : finished && following && getGame(following.id)
              ? [...t.line(FLOW.nextGame), ...t.gameTitle(getGame(following.id)!)]
              : []),
        ]);
      },
      setFreePlay(on) {
        freeRef.current = on;
        setFree(on);
      },
      cheer() {
        cheered.current = true;
        track("game_completed", { level: level.current });
        playSfx("tada");
        return itemLine(bookPlay(3).newItem);
      },
      saveState(state) {
        updateGameProgress(childId, gameId, (p) => ({ ...p, savedState: state }));
      },
      clearState() {
        updateGameProgress(childId, gameId, (p) => ({ ...p, savedState: undefined }));
      },
      speak: (text: string) => speak(text),
      asked: () => getAsked(childId, gameId),
      markAsked: (keys) => markAsked(childId, gameId, keys),
    };
    return self;
  }, [childId, gameId, flushTime, track, t, lane, pathStep, bookPlay]);

  // On the ride, a stop with questions closes by itself after a while; free play goes on as long as the child likes.
  useEffect(() => {
    if (tripAt < 0 || free || paused || result) return;
    const id = setTimeout(() => api.complete({ stars: pathStep ? 1 : 3 }), pathStep ? STEP_MAX_MS : STOP_MAX_MS);
    return () => clearTimeout(id);
  }, [tripAt, free, paused, result, api, pathStep]);

  // --- Daily play limit: when today's time is up, the bear says it is time to rest.
  const [resting, setResting] = useState(false);
  const [askParent, setAskParent] = useState(false);
  const limit = settings.dailyLimit;
  useEffect(() => {
    if (!limit || paused || resting || result) return;
    const check = () => {
      const live = activeSince.current == null ? 0 : (Date.now() - activeSince.current) / 1000;
      if (secondsLeft(getActivity(childId), limit, new Date()) - live > 0) return;
      flushTime();
      bus.emit("onPause");
      stopSpeech();
      setResting(true);
      void speakParts(t.restTime);
    };
    const first = setTimeout(check, 500);
    const every = setInterval(check, 10000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [limit, paused, resting, result, childId, bus, flushTime, t]);

  // --- Sitting length (session.ts): once time is up the game may finish, then the bear says goodnight.
  const [bedtime, setBedtime] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const sessionLimit = settings.sessionLimit;
  useEffect(() => {
    if (!sessionLimit || sleepy || resting) return;
    const check = () => {
      const live = activeSince.current == null ? 0 : (Date.now() - activeSince.current) / 1000;
      const now = Date.now();
      const state = stateOf(getSitting(childId), sessionLimit, now, live);
      if (state === "playing") return setBedtime(false);
      setBedtime(true);
      // A finished game shows its stars with a goodnight button; a game still going gets a few more minutes.
      if (result || paused) return;
      if (state === "sleeping" || overBy(getSitting(childId), sessionLimit, now, live) >= GRACE_SECONDS) {
        flushTime();
        bus.emit("onPause");
        stopSpeech();
        setSleepy(true);
        void speakParts(t.line(BYE.finishUp));
      }
    };
    const first = setTimeout(check, 500);
    const every = setInterval(check, 10000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [sessionLimit, sleepy, resting, result, paused, childId, bus, flushTime, t]);

  const moreTime = () => {
    giveBonus(childId, 10 * 60);
    setAskParent(false);
    setResting(false);
    activeSince.current = Date.now();
    bus.emit("onResume");
  };

  const replay = () => {
    unlockAudio();
    playSfx("pop");
    setResult(null);
    setPaused(false);
    completed.current = false;
    setPlayId((n) => n + 1);
  };
  const nextStage = () => {
    setStage((s) => Math.min(s + 1, path.length - 1));
    replay();
  };
  const prevStage = () => {
    setStage((s) => Math.max(s - 1, 0));
    replay();
  };

  // --- Going straight to the game before or after (flow.ts), without the home screen.
  const router = useRouter();
  const premium = usePremium();
  const [findMode] = useState(startsInFind);
  // Off the ride, "next game" stays among the games in the child's play corner.
  const journey = useJourney(childId);
  const legContext = useLegContext();
  const only = useMemo(
    () => (settings.showAllGames || !legContext ? undefined : new Set(cornerGames(journey, legContext).games.map((g) => g.id))),
    [settings.showAllGames, legContext, journey],
  );
  const flowOpts = { age: baseAge, hideOutOfAge: settings.hideOutOfAge || baseAge <= 3, unlocked: !!premium?.unlocked, only };
  const stopAfter = inTrip ? trip?.stops[tripAt + 1] : undefined;
  const tripNext: Step | null =
    inTrip && trip ? (stopAfter?.alt ? { id: TRIP_CHOICE, href: "/" } : (stopAfter ?? { id: TRIP_END, href: lane === "lesson" ? "/roadmap/done" : "/trip" })) : null;
  const nextStep = tripNext ?? neighbour(gameId, findMode, 1, flowOpts);
  const prevStep = inTrip ? null : neighbour(gameId, findMode, -1, flowOpts);
  useEffect(() => {
    const len = trip?.stops.length ?? 0;
    // On the train, "last" is said when the stop to come is the last one; a lesson is done with its last step.
    tripRef.current = { at: tripAt, last: lane === "lesson" ? tripAt + 1 === len : tripAt + 2 === len, beforeLast: tripAt + 2 === len, lesson: trip?.lesson };
  });
  const nextRef = useRef<Step | null>(null);
  useEffect(() => {
    nextRef.current = nextStep;
  });
  const goTo = useCallback(
    (step: Step) => {
      playSfx("whoosh");
      stopSpeech();
      // The same lesson in another layer (learn → find) needs a fresh page to start in that mode.
      if (step.id === gameId) window.location.assign(step.href);
      else router.push(step.href);
    },
    [gameId, router],
  );
  const opened = useRef(0);
  useEffect(() => {
    opened.current = Date.now();
  }, []);
  /** Leaving a stop after looking round in it for a while: it is done, with its stars, not left half way. */
  const countFreePlay = () => {
    if (!inTrip || !freeRef.current || cheered.current || completed.current) return;
    if (explored.current < STOP_ANSWERS && Date.now() - opened.current < ENOUGH_MS) return;
    cheered.current = true;
    bookPlay(3);
  };
  const link = (step: Step | null) => {
    if (!step) return undefined;
    // On the ride, going on moves the train first.
    const go = () => {
      if (inTrip) advanceTrip(childId, tripAt, lane);
      if (lane === "lesson" && step.id === TRIP_END && trip?.lesson) markLessonDone(childId, trip.lesson);
      goTo(step);
    };
    if (step.id === TRIP_CHOICE)
      return {
        icon: "🗺️",
        title: ui.nextStop,
        go: () => {
          askChoice();
          go();
        },
      };
    if (step.id === TRIP_END) return { icon: "🏁", title: lang === "en" ? "Finish" : "Về đích", go };
    const g = getGame(step.id);
    return g ? { icon: g.icon, title: gameTitle(g, lang), go } : undefined;
  };
  // 🏠 goes back to the map or the play corner, wherever the game was opened.
  const [homeHref] = useState(() => (inTrip ? "/" : getCameFrom()));
  /** Leaving a stop, done or not, opens the one after it (journey.ts). */
  const leave = () => {
    countFreePlay();
    if (inTrip && lane === "trip") leaveStop(childId, tripAt, !staged && Date.now() - opened.current > ENOUGH_MS);
  };
  const goHome = () => {
    playSfx("tap");
    leave();
  };
  const nextLink = link(nextStep);
  const prevLink = link(prevStep);
  const skipStop = () => {
    if (!nextLink) return;
    void speakParts(t.line(TRIP.skip));
    leave();
    nextLink.go();
  };
  // Free play has no end, so its ways out always show: back (to the map on the ride) and on.
  const freeNav = free && !result && !bedtime;
  const freeBack: FreeNavLink | undefined = !freeNav
    ? undefined
    : inTrip
      ? { icon: "🗺️", label: lang === "en" ? "Back to the map" : "Về bản đồ" }
      : prevLink && { icon: prevLink.icon, label: `${ui.prevGame}: ${prevLink.title}` };
  const freeNext: FreeNavLink | undefined = freeNav && nextLink ? { icon: nextLink.icon, label: `${inTrip ? ui.nextStop : ui.nextGame}: ${nextLink.title}` } : undefined;
  const goBack = () => {
    if (!inTrip) return prevLink?.go();
    goHome();
    router.push(homeHref);
  };
  const goOn = () => (inTrip ? skipStop() : nextLink?.go());

  return (
    <div className="flex h-dvh flex-col overflow-hidden" style={{ background: game.theme.bg }}>
      <header className="flex shrink-0 items-center gap-2 px-3 py-2 sm:gap-3 sm:px-5 sm:py-3 short:py-1.5">
        <Link
          href={homeHref}
          aria-label={ui.home}
          onClick={goHome}
          className="kid-btn grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl short:h-12 short:w-12 short:text-2xl"
        >
          <Icon3D e="🏠" />
        </Link>
        {freeBack && <FreeNavButton dir="back" {...freeBack} onClick={goBack} className="max-sm:hidden" />}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          {/* Two short lines on a narrow phone rather than a cut-off name. */}
          {lane === "lesson" && inTrip && lesson && <p className="text-xs leading-none font-extrabold text-violet-600 sm:text-base">{lessonLabel(lesson.lesson)}</p>}
          <h1 className="line-clamp-2 w-full text-center text-base leading-tight font-extrabold text-balance text-slate-700 min-[400px]:text-xl sm:truncate sm:text-3xl short:truncate short:text-2xl">
            {lane === "lesson" && inTrip && isBreakStop(gameId) ? `Giải lao: ${gameTitle(game, lang)}` : gameTitle(game, lang)}
          </h1>
          {staged && (
            <ol className="flex items-center gap-1.5" aria-label={ui.stage(Math.min(stage, path.length - 1) + 1, path.length)}>
              {path.map((_, i) =>
                i < cleared ? (
                  // A cleared stage shows the sticker it gave.
                  <li key={i} className={`text-base leading-none sm:text-lg ${i === stage ? "rounded-full bg-white px-0.5 shadow" : ""}`} aria-hidden>
                    {stickerFor(gameId, i)}
                  </li>
                ) : (
                  <li
                    key={i}
                    className={`grid h-5 w-5 place-items-center rounded-md text-[11px] leading-none font-black sm:h-6 sm:w-6 sm:text-xs ${
                      i === stage ? "bg-white shadow" : "bg-white/50 text-slate-400"
                    }`}
                    style={i === stage ? { color: game.theme.accent, outline: `2px solid ${game.theme.accent}` } : undefined}
                    aria-hidden
                  >
                    {i + 1}
                  </li>
                ),
              )}
            </ol>
          )}
          {inTrip && trip && (
            <TripStrip
              trip={trip}
              at={tripAt}
              label={lang === "en" ? "Next stop" : "Trạm tiếp"}
              reducedMotion={reducedMotion}
              icon={lane === "lesson" ? "🎒" : "🚂"}
              skipAfter={pathStep ? STEP_SKIP_MS : undefined}
              onSkip={result || !nextLink || freeNav ? undefined : skipStop}
            />
          )}
        </div>
        {freeNext && <FreeNavButton dir="next" {...freeNext} onClick={goOn} className="max-sm:hidden" />}
        <SoundToggle />
        <button
          type="button"
          aria-label={ui.pause}
          onClick={() => {
            playSfx("tap");
            pause();
          }}
          className="kid-btn grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl short:h-12 short:w-12 short:text-2xl"
        >
          <Icon3D e="⏸️" />
        </button>
      </header>

      <FreeNav back={freeBack} next={freeNext} onBack={goBack} onNext={goOn} className="sm:hidden" />

      <main className="relative min-h-0 flex-1">
        <LifecycleContext.Provider value={bus}>
          <Game
            key={playId}
            age={age}
            paused={paused || resting || sleepy || opening || result != null}
            reducedMotion={reducedMotion}
            playId={playId}
            savedState={playId === 0 ? initialSaved : undefined}
            api={api}
            gameId={gameId}
            lesson={lesson?.lesson}
            next={bedtime ? undefined : nextLink}
          />
        </LifecycleContext.Provider>

        {opening && lesson && (
          <LessonIntro
            lesson={lesson.lesson}
            accent={game.theme.accent}
            reducedMotion={reducedMotion}
            onStart={() => {
              playSfx("whoosh");
              stopSpeech();
              setOpening(false);
            }}
          />
        )}
        {calm && !paused && !resting && result == null && (
          <div className="absolute inset-0 z-20 flex items-end justify-center bg-white/40 px-4 pb-6" aria-live="polite">
            <div className="flex max-w-full items-center gap-3 rounded-3xl bg-white/95 px-4 py-3 shadow-lg sm:px-5">
              <Mascot size={56} className="shrink-0" />
              <p className="min-w-0 text-lg leading-snug font-extrabold text-slate-700 sm:text-2xl">{lang === "en" ? FLOW.slowDown.en : FLOW.slowDown.vi}</p>
            </div>
          </div>
        )}
        {resting && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-white/90 px-6 text-center backdrop-blur-sm short:gap-3">
            <Mascot size={150} mood="sleepy" className="short:h-24 short:w-24" />
            <p className="max-w-md text-2xl font-extrabold text-slate-700 sm:text-3xl">{ui.restTitle}</p>
            <Link
              href="/"
              aria-label={ui.home}
              className="kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg"
            >
              <Icon3D e="🏠" />
            </Link>
            <button type="button" onClick={() => setAskParent(true)} className="min-h-11 rounded-full bg-white/80 px-4 text-sm font-bold text-slate-500 shadow-sm">
              ⚙️ Bố mẹ: cho thêm 10 phút
            </button>
          </div>
        )}
        {sleepy && !resting && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 px-6 text-center short:gap-3" style={{ background: "linear-gradient(#1e1b4b, #4338ca)" }}>
            <span className="text-6xl" aria-hidden>
              <Icon3D e="🌙" />
            </span>
            <Mascot size={150} mood="sleepy" className={`short:h-24 short:w-24 ${reducedMotion ? "" : "animate-bob"}`} />
            <p className="max-w-md text-2xl font-extrabold text-white sm:text-3xl">{lang === "en" ? BYE.finishUp.en : BYE.finishUp.vi}</p>
            <Link href="/" aria-label={ui.home} className="kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg">
              <Icon3D e="🌙" />
            </Link>
          </div>
        )}
        {askParent && <ParentCheck title="Cho bé chơi thêm 10 phút?" onPass={moreTime} onCancel={() => setAskParent(false)} />}

        {paused && !resting && result == null && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-white/80 backdrop-blur-sm short:flex-row short:gap-10">
            <div className="flex flex-col items-center gap-4 short:gap-2">
              <Mascot size={140} mood="sleepy" className="short:h-24 short:w-24" />
              <p className="text-3xl font-extrabold text-slate-700">{ui.paused}</p>
            </div>
            <div className="flex gap-6">
              <button
                type="button"
                onClick={resume}
                aria-label={ui.continue}
                className="kid-btn grid h-28 w-28 place-items-center rounded-full text-5xl text-white shadow-lg short:h-24 short:w-24"
                style={{ background: game.theme.accent }}
              >
                ▶
              </button>
              <Link
                href={homeHref}
                aria-label={ui.home}
                onClick={goHome}
                className="kid-btn grid h-28 w-28 place-items-center rounded-full bg-white text-5xl shadow-lg short:h-24 short:w-24"
              >
                <Icon3D e="🏠" />
              </Link>
            </div>
            {/* Or straight to another game. */}
            <div className="flex gap-4">
              {[prevLink && { ...prevLink, sign: "⏮", label: ui.prevGame }, nextLink && { ...nextLink, sign: "⏭", label: ui.nextGame }].map(
                (l) =>
                  l && (
                    <button
                      key={l.sign}
                      type="button"
                      onClick={() => {
                        countFreePlay();
                        l.go();
                      }}
                      aria-label={`${l.label}: ${l.title}`}
                      className="kid-btn flex h-16 items-center gap-2 rounded-full bg-white px-4 text-3xl shadow-md short:h-14"
                    >
                      {l.sign === "⏮" && <span className="text-xl text-slate-500"><Icon3D e="⏮" /></span>}
                      <span aria-hidden><Icon3D e={l.icon} /></span>
                      {l.sign === "⏭" && <span className="text-xl text-slate-500"><Icon3D e="⏭" /></span>}
                    </button>
                  ),
              )}
            </div>
          </div>
        )}

        {result && (
          <Celebration
            stars={result.stars}
            accent={game.theme.accent}
            reducedMotion={reducedMotion}
            onReplay={replay}
            sticker={result.sticker}
            newItem={result.newItem}
            onNext={bedtime || inTrip ? undefined : result.next ? nextStage : replay}
            nextAuto={settings.autoPlay && !(result.finished && nextLink)}
            onPrevStage={staged && played.stage > 0 && !bedtime && !inTrip ? prevStage : undefined}
            nextGame={nextLink && !bedtime ? { ...nextLink, auto: inTrip || (settings.autoPlay && !!result.finished) } : undefined}
            prevGame={prevLink}
            simple={baseAge <= 3}
            bedtime={bedtime}
            ui={ui}
          />
        )}
      </main>
    </div>
  );
}
