"use client";

import { Icon3D } from "./Icon3D";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DOMAINS, GAMES, domainGames, gameTitle, isBestAge, isRecommended } from "@/game-engine/registry";
import type { GameDefinition } from "@/game-engine/types";
import { useProgress } from "@/game-engine/progress";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { getGame } from "@/game-engine/registry";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { useNameRecording } from "@/services/storage/name-recording";
import { greetingParts } from "@/voice/greeting";
import { preloadAllGames } from "@/game-engine/loaders";
import { AvatarPicker } from "./AvatarPicker";
import { AvatarFace } from "./Avatar";
import { SoundToggle } from "./SoundToggle";
import { ParentCheck, ParentGate } from "./ParentGate";
import { SettingsSheet } from "./SettingsSheet";
import { Onboarding } from "./Onboarding";
import { WorldMap } from "./WorldMap";
import { WORLD_GAME_IDS, isGameFree } from "@/game-engine/world";
import { startTrial, usePremium } from "@/services/premium/premium";
import { VoiceStatus } from "./VoiceStatus";
import { TripCard } from "./TripCard";
import { RoadmapCard } from "./RoadmapCard";
import { roadmapShown, useRoadmap } from "@/services/parent/roadmap";
import { todaysTrip, useTrip } from "@/game-engine/trip";
import { NextUpCard } from "./NextUpCard";
import { nextUp } from "@/game-engine/nextUp";
import { useMastery } from "@/services/parent/mastery";
import { albumCount } from "./StickerAlbum";
import { SeasonDecor, SeasonGreeting, useAppTheme } from "./Seasonal";
import { ComebackRow } from "./ComebackRow";
import { TONE_COLOR, cardStatus } from "@/game-engine/cardStatus";
import { recentId, useLastVisit } from "@/game-engine/lastVisit";
import { isStaged } from "@/game-engine/stages";
import { Goodbye } from "./Goodbye";
import { stateOf, useMinuteClock, useSitting } from "@/game-engine/session";

/** The hello bubble shows once each time the app is opened, not on every return from a game. */
let helloShown = false;

/**
 * Whether this page load began on the home screen. When the app opened on a
 * game (a reload, a link, a tablet bringing the app back), tapping 🏠 must
 * stay home, not open a game again after the countdown.
 */
function openedOnHome() {
  if (typeof performance === "undefined" || !performance.getEntriesByType) return true;
  const nav = performance.getEntriesByType("navigation")[0];
  if (!nav) return true;
  try {
    return new URL(nav.name).pathname === "/";
  } catch {
    return true;
  }
}

export function KidsHome() {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const progress = useProgress(settings.child.id);
  const nameRecording = useNameRecording(settings.child.id);
  const [showSettings, setShowSettings] = useState(false);
  const [pickAvatar, setPickAvatar] = useState(false);
  // Little ones (2–3) see only the games made for their age; a grown-up can open the rest.
  const [showOlder, setShowOlder] = useState(false);
  const [askOlder, setAskOlder] = useState(false);
  const [hello, setHello] = useState<"on" | "leaving" | "off">(() => (helloShown ? "off" : "on"));
  // Only when the app has just opened on the home screen does the picked game start by itself,
  // and only once: after ✕ (or once it opened) a new pick later is a plain card.
  const [autoOpen, setAutoOpen] = useState(() => !helloShown && openedOnHome());
  const mastery = useMastery(settings.child.id);
  const { t, ui, lang, mode } = useI18n();
  const { theme } = useAppTheme();
  const age = settings.child.age;
  const premium = usePremium();
  const sitting = useSitting(settings.child.id);
  const storedTrip = useTrip(settings.child.id);
  const minute = useMinuteClock();
  const roadmap = useRoadmap(settings.child.id);
  const lastVisit = useLastVisit();
  // Lessons about a place live on the map; the rest are skill games, one row per development area.
  const corner = GAMES.filter((g) => !WORLD_GAME_IDS.has(g.id));
  // "Ready for school" leads the corner at five; younger children find it last.
  const domains = age >= 5 ? DOMAINS : [...DOMAINS.filter((d) => d.id !== "school"), ...DOMAINS.filter((d) => d.id === "school")];
  const trimForAge = age <= 3 && !settings.hideOutOfAge && !showOlder;
  const allRows = domains.map((d) => ({ domain: d, games: domainGames(corner, d.id, age, settings.hideOutOfAge) }));
  const olderCount = trimForAge ? allRows.reduce((n, r) => n + r.games.filter((g) => !isRecommended(g, age)).length, 0) : 0;
  const rows = allRows.map((r) => (trimForAge ? { ...r, games: r.games.filter((g) => isRecommended(g, age)) } : r)).filter((r) => r.games.length);

  useEffect(() => {
    if (hello === "off") return;
    helloShown = true;
    const t1 = setTimeout(() => setHello("leaving"), 6000);
    const t2 = setTimeout(() => setHello("off"), 6600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // Only on the first render of the home screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Warm game chunks so they are cached for offline play.
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(preloadAllGames) : window.setTimeout(preloadAllGames, 1500);
    return () => {
      if (!w.requestIdleCallback) clearTimeout(id);
    };
  }, []);

  // The free week of the full pack starts the first time the home screen opens.
  useEffect(() => {
    if (settings.onboarded) startTrial();
  }, [settings.onboarded]);

  if (!settings.onboarded) return <Onboarding />;
  // The sitting is over: Gấu Nhỏ says goodnight instead of the home screen (session.ts).
  const sittingState = minute ? stateOf(sitting, settings.sessionLimit, minute * 60000) : "playing";
  if (sittingState !== "playing") return <Goodbye state={sittingState} />;

  const greet = () => {
    unlockAudio();
    playSfx("pop");
    void speakParts(greetingParts(settings.child.nickname, nameRecording, mode));
  };

  // The game the child just came back from is marked, so they can tell it from the others.
  const justPlayed = recentId(lastVisit, minute * 60000);
  // The game to play next, from what the child played before (nextUp.ts).
  const upNext = minute ? nextUp(progress, mastery, age, (id) => isGameFree(id) || !!premium?.unlocked, minute * 60000, lang) : null;
  const ride = minute ? todaysTrip(storedTrip, new Date(minute * 60000)) : null;
  const rideDone = !!ride && ride.at >= ride.stops.length;
  const showPath = roadmapShown(roadmap, age, lang);
  const TONE_LABEL = lang === "en" ? { perfect: "Perfect", good: "Good", try: "Try again" } : { perfect: "Hoàn hảo", good: "Tốt", try: "Thử lại nhé" };

  const cardGrid = (list: GameDefinition[]) => (
      // 2 columns held upright, 3 sideways, 5 in one row on wide screens.
      <ul className="grid grid-cols-2 gap-3 sm:gap-6 landscape:grid-cols-3 lg:portrait:grid-cols-3 lg:landscape:grid-cols-5 short:gap-4">
        {list.map((g) => {
          const rec = isRecommended(g, age) && isBestAge(g, age);
          const outOfAge = !isRecommended(g, age);
          const inProgress = progress[g.id]?.savedState != null;
          const locked = premium != null && !premium.unlocked && !isGameFree(g.id);
          const status = cardStatus(progress[g.id], age, isStaged(g));
          const recent = justPlayed === g.id;
          const ring = status.tone ? TONE_COLOR[status.tone] : status.played ? "#64748B" : null;
          return (
            <li key={g.id}>
              <Link
                href={`/games/${g.id}`}
                onClick={() => {
                  unlockAudio();
                  playSfx("pop");
                  void speakParts(t.gameTitle(g));
                }}
                className={`kid-card theme-frame theme-border @container relative flex aspect-square flex-col items-center justify-center gap-1 rounded-[1.75rem] border-4 border-white px-2 pt-7 pb-3 shadow-lg sm:aspect-[5/4] sm:gap-2 sm:rounded-[2rem] lg:landscape:aspect-[4/5] short:aspect-[5/4] ${outOfAge && !status.played ? "opacity-60 saturate-50" : ""} ${recent && !reduce ? "animate-recent" : ""}`}
                style={{
                  background: g.theme.bg,
                  // Played games get a ring in the colour of the last result; the one just played, a thick one.
                  // Drawn as the card's own border, so it never reaches the next card.
                  ...(ring ? { borderColor: ring, borderWidth: recent ? 7 : 5 } : {}),
                  ...(recent ? { boxShadow: `0 0 0 3px #fff, 0 10px 28px -4px ${ring ?? "#64748B"}` } : {}),
                }}
                aria-label={[gameTitle(g, lang), status.percent != null ? `${status.percent}%` : "", status.tone ? TONE_LABEL[status.tone] : "", recent ? ui.justPlayed : ""].filter(Boolean).join(", ")}
              >
                <span className="text-[clamp(2.5rem,34cqw,7rem)] leading-none drop-shadow-sm" aria-hidden>
                  <Icon3D e={g.icon} />
                </span>
                <span className="text-center text-[clamp(1rem,9cqw,1.75rem)] leading-tight font-extrabold text-slate-700">
                  {gameTitle(g, lang)}
                </span>
                {mode === "bi" && (
                  <span className="-mt-1 text-center text-[clamp(0.75rem,6cqw,1.1rem)] leading-tight font-bold text-slate-500">
                    {g.en.title}
                  </span>
                )}
                {status.percent != null ? (
                  // How much of the game is done: stages cleared, in the colour of the last result.
                  <span className="flex w-4/5 items-center gap-1.5" aria-hidden>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/80 shadow-inner @[11rem]:h-3">
                      <span className="block h-full rounded-full" style={{ width: `${Math.max(status.percent, 6)}%`, background: ring ?? "#64748B" }} />
                    </span>
                    <span className="text-xs font-black text-slate-600 @[11rem]:text-sm">{status.percent}%</span>
                  </span>
                ) : null}
                {rec && (
                  <span
                    className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white @[13rem]:top-3 @[13rem]:left-3 @[13rem]:py-1 @[13rem]:text-sm"
                    style={{ background: g.theme.accent }}
                  >
                    ⭐<span className="hidden @[11rem]:inline"> {ui.recommended}</span>
                  </span>
                )}
                {locked && (
                  <span className="absolute right-2 bottom-2 text-2xl @[13rem]:right-3 @[13rem]:bottom-3" aria-hidden>
                    <Icon3D e="🔒" />
                  </span>
                )}
                {recent && (
                  // A ribbon over the top edge: the game the child just came back from.
                  <span
                    className="absolute -top-4 left-1/2 z-20 -translate-x-1/2 rounded-full border-[3px] border-white px-3 py-1 text-sm font-black whitespace-nowrap text-white shadow-md @[13rem]:text-base"
                    style={{ background: ring ?? "#64748B" }}
                  >
                    👋 {ui.justPlayed}
                  </span>
                )}
                {inProgress && (
                  <span className="absolute top-2 right-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold whitespace-nowrap text-slate-600 @[13rem]:top-3 @[13rem]:right-3 @[13rem]:py-1 @[13rem]:text-sm">
                    ▶<span className="hidden @[11rem]:inline"> {ui.continue}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
  );

  return (
    <div className="min-h-dvh" style={{ background: theme.bg }}>
      <SeasonDecor theme={theme} reducedMotion={reduce} />
      <header className="relative z-10 mx-auto flex max-w-7xl 2xl:max-w-[96rem] items-center gap-3 max-[400px]:flex-wrap px-4 pt-4 sm:px-8 sm:pt-6 short:pt-2">
        {/* The child's face opens the dress-up game; the small button changes the face. */}
        <div className="relative shrink-0">
          <Link
            href="/games/dress-up"
            onClick={() => {
              unlockAudio();
              playSfx("pop");
              const g = getGame("dress-up");
              if (g) void speakParts(t.gameTitle(g));
            }}
            aria-label={ui.dressUp}
            className="kid-btn block"
          >
            <AvatarFace avatar={settings.child.avatar} size={96} className={`h-18 w-18 sm:h-24 sm:w-24 short:h-16 short:w-16 ${reduce ? "" : "animate-bob"}`} />
          </Link>
          <button
            type="button"
            onClick={() => {
              playSfx("tap");
              setPickAvatar(true);
            }}
            aria-label={ui.pickAvatar}
            className="kid-btn absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-white text-base shadow-md sm:size-9"
          >
            <Icon3D e="🔄" />
          </button>
        </div>
        {hello === "off" ? (
          <span className="flex-1" />
        ) : (
          <button
            type="button"
            onClick={greet}
            className={`relative min-w-0 flex-1 transition-opacity duration-500 ${hello === "leaving" ? "opacity-0" : ""} rounded-3xl bg-white px-4 py-2.5 max-[400px]:order-last max-[400px]:basis-full max-[400px]:text-base text-left text-lg leading-snug font-extrabold text-slate-700 shadow-md sm:px-5 sm:py-3 sm:text-2xl short:py-2 short:text-xl`}
          >
            <span className="absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white max-[400px]:hidden" aria-hidden />
            {ui.hello(settings.child.nickname)}
          </button>
        )}
        <Link
          href="/album"
          onClick={() => playSfx("tap")}
          aria-label={`${ui.album}: ${ui.albumCount(albumCount(progress, age).got, albumCount(progress, age).total)}`}
          className="kid-btn relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-3xl shadow-md max-[400px]:ml-auto sm:h-16 sm:w-16"
        >
          <Icon3D e="📒" />
          <span className="absolute -right-1 -bottom-1 min-w-6 rounded-full bg-amber-400 px-1.5 text-center text-xs font-black text-white shadow" aria-hidden>
            {albumCount(progress, age).got}
          </span>
        </Link>
        <SoundToggle className="shrink-0" />
      </header>

      <main className="relative z-10 mx-auto flex max-w-7xl 2xl:max-w-[96rem] flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-8 sm:py-6 short:gap-3 short:py-3">
        <SeasonGreeting theme={theme} />
        {/* The path to first grade leads for families who have it; locked, it waits below the free ride. */}
        {showPath && premium?.unlocked && <RoadmapCard reducedMotion={reduce} />}
        <TripCard reducedMotion={reduce} />
        {showPath && premium != null && !premium.unlocked && <RoadmapCard reducedMotion={reduce} locked />}
        {/* Once today's ride is over, the game to go on with. */}
        {upNext && rideDone && (
          <NextUpCard
            key={upNext.game.id}
            pick={upNext}
            auto={autoOpen && settings.autoPlay && Object.keys(progress).length > 0}
            onAutoEnd={() => setAutoOpen(false)}
            reducedMotion={reduce}
          />
        )}
        <ComebackRow justPlayed={justPlayed} />
        <WorldMap reducedMotion={reduce} />
        <h2 className="theme-ink -mb-2 flex items-center gap-2 text-xl font-extrabold text-slate-600 sm:-mb-3 sm:text-2xl short:mb-0">
          <span aria-hidden><Icon3D e="🧩" /></span> {ui.skills}
        </h2>
        {justPlayed && (
          <p className="theme-ink-soft -mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-slate-500 sm:text-base" aria-hidden>
            {(["perfect", "good", "try"] as const).map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className="size-3.5 rounded-full" style={{ background: TONE_COLOR[k] }} /> {TONE_LABEL[k]}
              </span>
            ))}
          </p>
        )}
        {rows.map(({ domain, games }) => (
          <section key={domain.id} aria-label={lang === "en" ? domain.en : domain.vi} className="flex flex-col gap-2 sm:gap-3">
            <h3 className="theme-ink-soft flex items-center gap-2 text-lg font-extrabold text-slate-500 sm:text-xl">
              <span aria-hidden><Icon3D e={domain.icon} /></span> {lang === "en" ? domain.en : domain.vi}
            </h3>
            {cardGrid(games)}
          </section>
        ))}
        {olderCount > 0 && (
          <button
            type="button"
            onClick={() => setAskOlder(true)}
            className="mx-auto flex items-center gap-2 rounded-full bg-white/80 px-5 py-3 font-sans text-sm font-bold text-slate-500 shadow-sm"
          >
            🔒 {lang === "en" ? `Games for older children (${olderCount}) · for grown-ups` : `Trò cho bé lớn hơn (${olderCount}) · dành cho bố mẹ mở`}
          </button>
        )}
      </main>
      {askOlder && (
        <ParentCheck
          title={lang === "en" ? "Show the games for older children" : "Hiện các trò cho bé lớn hơn"}
          onPass={() => {
            setAskOlder(false);
            setShowOlder(true);
          }}
          onCancel={() => setAskOlder(false)}
        />
      )}

      <footer className="relative z-10 mx-auto flex max-w-7xl 2xl:max-w-[96rem] items-end justify-end gap-3 px-4 pb-6 sm:px-8 short:pb-3">
        <VoiceStatus className="mr-auto max-w-sm" />
        <ParentGate onOpen={() => setShowSettings(true)} />
      </footer>

      {showSettings && <SettingsSheet onClose={() => setShowSettings(false)} />}
      {pickAvatar && <AvatarPicker onClose={() => setPickAvatar(false)} />}
    </div>
  );
}
