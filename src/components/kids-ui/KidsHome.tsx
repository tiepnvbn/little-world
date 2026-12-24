"use client";

import { Icon3D } from "./Icon3D";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getGame } from "@/game-engine/registry";
import { useProgress } from "@/game-engine/progress";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { useNameRecording } from "@/services/storage/name-recording";
import { greetingParts } from "@/voice/greeting";
import { preloadAllGames } from "@/game-engine/loaders";
import { useJourney } from "@/game-engine/journey";
import { stateOf, useMinuteClock, useSitting } from "@/game-engine/session";
import { startTrial } from "@/services/premium/premium";
import { MEALS_A_DAY, PETS, giftOpened, growStage, todayOf, useCompanion, useDay, newTripReady, strongEnough } from "@/services/comeback/companion";
import { PetFigure } from "@/games/pet/PetFigure";
import { AvatarPicker } from "./AvatarPicker";
import { AvatarFace } from "./Avatar";
import { SoundToggle } from "./SoundToggle";
import { ParentGate } from "./ParentGate";
import { SettingsSheet } from "./SettingsSheet";
import { Onboarding } from "./Onboarding";
import { VoiceStatus } from "./VoiceStatus";
import { albumCount } from "./StickerAlbum";
import { SeasonDecor, useAppTheme } from "./Seasonal";
import { Goodbye } from "./Goodbye";
import { GiftSheet } from "./GiftSheet";
import { JourneyMap } from "./JourneyMap";

/** Whether the home screen has opened since the app started. */
let shown = false;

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

/**
 * The home screen: the map with one stop to play now (JourneyMap), and two doors under
 * it, the play corner and the pet. Everything else is behind those, so a small child has
 * very little to choose from here.
 */
export function KidsHome() {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const progress = useProgress(childId);
  const nameRecording = useNameRecording(childId);
  const [showSettings, setShowSettings] = useState(false);
  const [pickAvatar, setPickAvatar] = useState(false);
  const [gift, setGift] = useState(false);
  // Only when the app has just opened on the home screen can the shining stop start by itself, and only once.
  const [autoOpen, setAutoOpen] = useState(() => !shown && openedOnHome());
  const { t, ui, lang, mode } = useI18n();
  const { theme } = useAppTheme();
  const journey = useJourney(childId);
  const sitting = useSitting(childId);
  const minute = useMinuteClock();
  const today = useDay();
  const c = useCompanion(childId);

  useEffect(() => {
    shown = true;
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
  const album = albumCount(progress, settings.child.age);
  const pet = c.pet ? PETS[c.pet] : null;
  /** The pet has eaten and can go and find a colour today. */
  const tripReady = !!pet && !!today && newTripReady(c, today) && strongEnough(c, today);
  const hungry = !!pet && !!today && todayOf(c, today).fed < MEALS_A_DAY;
  const round = "kid-btn relative grid size-13 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-md sm:size-16 sm:text-3xl short:size-12";
  const door = "kid-card relative flex h-15 items-center gap-2 rounded-3xl border-4 border-white pr-4 pl-2 text-base font-extrabold whitespace-nowrap text-slate-700 shadow-lg max-[380px]:gap-1 max-[380px]:pr-2.5 max-[380px]:text-sm sm:h-20 sm:gap-3 sm:pr-6 sm:pl-3 sm:text-2xl short:h-13 short:text-lg";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden" style={{ background: theme.bg }}>
      <SeasonDecor theme={theme} reducedMotion={reduce} />
      <header className="relative z-20 mx-auto flex w-full max-w-[96rem] shrink-0 items-center gap-2 px-3 pt-3 sm:gap-3 sm:px-6 sm:pt-5 short:pt-2">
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
            <AvatarFace avatar={settings.child.avatar} size={96} className="size-15 sm:size-22 short:size-13" />
          </Link>
          <button
            type="button"
            onClick={() => {
              playSfx("tap");
              setPickAvatar(true);
            }}
            aria-label={ui.pickAvatar}
            className="kid-btn absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-white text-sm shadow-md sm:size-9 sm:text-base"
          >
            <Icon3D e="🔄" />
          </button>
        </div>
        <button type="button" onClick={greet} aria-label={ui.hello(settings.child.nickname)} className="theme-ink min-w-0 flex-1 text-left leading-tight font-extrabold text-slate-600">
          <span className="line-clamp-2 text-xs sm:text-lg short:line-clamp-1">{theme.greeting ? theme.greeting[lang] : lang === "en" ? `Hi ${settings.child.nickname}!` : `Chào ${settings.child.nickname}!`}</span>
          <span className="block truncate text-2xl sm:text-4xl short:text-2xl">{ui.leg(journey.done + 1)}</span>
        </button>
        {today && !giftOpened(c, today) && (
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playSfx("pop");
              setGift(true);
            }}
            aria-label={lang === "en" ? "Today's gift" : "Quà hôm nay"}
            className={`${round} bg-rose-100`}
          >
            <span className={reduce ? "" : "animate-shake"}>
              <Icon3D e="🎁" />
            </span>
            <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-rose-500 text-xs font-black text-white shadow" aria-hidden>
              1
            </span>
          </button>
        )}
        <Link href="/album" onClick={() => playSfx("tap")} aria-label={`${ui.album}: ${ui.albumCount(album.got, album.total)}`} className={round}>
          <Icon3D e="📒" />
          <span className="absolute -right-1 -bottom-1 min-w-6 rounded-full bg-amber-400 px-1.5 text-center text-xs font-black text-white shadow" aria-hidden>
            {album.got}
          </span>
        </Link>
        <SoundToggle className="shrink-0" />
      </header>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col">
        <JourneyMap key={childId} theme={theme.id} auto={autoOpen && settings.autoPlay && Object.keys(progress).length > 0} onAutoEnd={() => setAutoOpen(false)} />
      </main>

      <footer className="relative z-20 mx-auto flex w-full max-w-[96rem] shrink-0 flex-wrap items-center gap-2 px-3 pt-1 pb-3 sm:gap-4 sm:px-6 sm:pb-5 short:pb-2">
        <VoiceStatus className="basis-full short:order-1 short:basis-0 short:grow sm:basis-0 sm:grow sm:order-1 sm:max-w-sm" />
        <Link href="/play" onClick={() => playSfx("pop")} className={`${door} bg-violet-100`}>
          <span className="text-3xl sm:text-5xl short:text-3xl" aria-hidden>
            <Icon3D e="🧸" />
          </span>
          {ui.playCorner}
        </Link>
        <Link href="/pet" onClick={() => playSfx("pop")} className={`${door} bg-emerald-100`}>
          {c.pet ? (
            <PetFigure kind={c.pet} stage={growStage(c.growth)} pose="idle" className="w-9 sm:w-14 short:w-9" />
          ) : (
            <span className="text-3xl sm:text-5xl short:text-3xl" aria-hidden>
              <Icon3D e="🥚" />
            </span>
          )}
          {pet ? pet[lang] : lang === "en" ? "My pet" : "Thú cưng"}
          {(hungry || tripReady) && (
            <span className="absolute -top-2 -right-1 rounded-full bg-white px-1.5 text-lg shadow" aria-hidden>
              <Icon3D e={tripReady ? "🌈" : pet.food} />
            </span>
          )}
        </Link>
        <span className="order-2 ml-auto">
          <ParentGate onOpen={() => setShowSettings(true)} />
        </span>
      </footer>

      {showSettings && <SettingsSheet onClose={() => setShowSettings(false)} />}
      {pickAvatar && <AvatarPicker onClose={() => setPickAvatar(false)} />}
      {gift && today && <GiftSheet today={today} onClose={() => setGift(false)} />}
    </div>
  );
}
