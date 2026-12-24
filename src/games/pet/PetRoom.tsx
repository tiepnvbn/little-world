"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playClip, playSfx, speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { stateOf, useMinuteClock, useSitting } from "@/game-engine/session";
import { useMarkVisit } from "@/game-engine/lastVisit";
import { dayKey } from "@/services/parent/activity";
import {
  GROW_AT,
  MAX_TREATS,
  MEALS_A_DAY,
  PETS,
  RAINBOW,
  careFor,
  choosePet,
  feedPet,
  finishTrip,
  growProgress,
  growStage,
  newTripReady,
  nextColour,
  petSize,
  strongEnough,
  tellStory,
  todayOf,
  useCompanion,
  useDay,
  visitPet,
  type Care,
  type RainbowColour,
} from "@/services/comeback/companion";
import { PET } from "@/services/comeback/lines";
import { usePlayClock } from "@/services/comeback/playClock";
import type { Line } from "@/voice/lines";
import { PageShell as Shell } from "@/components/kids-ui/PageShell";
import { Confetti } from "@/components/kids-ui/Confetti";
import { Goodbye } from "@/components/kids-ui/Goodbye";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { Bowl, PetFigure, type PetPose } from "./PetFigure";
import { PetIntro } from "./PetIntro";
import { TripMap } from "./TripMap";
import { TripPlay } from "./TripPlay";
import { YARD_BG, Yard } from "./Yard";
import { Bubble, useTimers } from "./kit";
import { Bath, Fetch, MudSpots, Nap, playJoy } from "./play";
import { tripOf } from "./trips";

type Effect = { id: number; icon: string; x: number };
/** What the child is doing with the pet; "yard" is just being together. */
type Mode = "yard" | "feed" | "bath" | "ball" | "nap" | "tricks" | "map" | "trip";
type Trick = { id: string; icon: string; vi: string; en: string; stage: number; move: string; ms: number };

/** Each scene gets its own number, so the end of an old one never stops a new one. */
let scenes = 0;
const nextScene = () => ++scenes;

/** Tricks come with growing up. */
const TRICKS: Trick[] = [
  { id: "spin", icon: "🌀", vi: "Xoay", en: "Spin", stage: 1, move: "pet-spin", ms: 1900 },
  { id: "dance", icon: "🎵", vi: "Nhảy múa", en: "Dance", stage: 2, move: "pet-dance", ms: 4800 },
  { id: "flip", icon: "⭐", vi: "Nhào lộn", en: "Flip", stage: 3, move: "pet-flip", ms: 2500 },
];

/**
 * The child's pet and its story (trips.ts): the rainbow over its house has
 * lost its colours. The child feeds, washes, plays with and rests the pet; it
 * grows a little each time, learns tricks, and goes on trips that bring the
 * colours and new friends home. It is never sad or sick, however long the
 * child stays away. Food comes from finishing games, gifts and trips.
 */
export function PetRoom() {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { t, lang, ui } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const c = useCompanion(childId);
  const sitting = useSitting(childId);
  const minute = useMinuteClock();
  useMarkVisit("pet");
  usePlayClock(childId, "pet");
  const after = useTimers();
  const [effects, setEffects] = useState<Effect[]>([]);
  const [mode, setMode] = useState<Mode>("yard");
  /** A short scene of the pet: eating what the child picked, a cuddle, a trick. */
  const [scene, setScene] = useState<{ id: number; pose: PetPose; move?: string; food?: string } | null>(null);
  const [bowlLeft, setBowlLeft] = useState(0);
  const [cheer, setCheer] = useState(false);
  const [said, setSaid] = useState<Line | null>(null);
  const [trip, setTrip] = useState<{ id: RainbowColour; isNew: boolean; result: { found: boolean; grew: boolean } | null } | null>(null);
  /** The colour being painted into the rainbow now. */
  const [fresh, setFresh] = useState<RainbowColour | null>(null);
  const [party, setParty] = useState(false);
  const day = useDay();
  const today = todayOf(c, day ?? "");
  const pet = c.pet ? PETS[c.pet] : null;
  const stage = growStage(c.growth);
  const ready = !!pet && c.storyTold;

  const say = (l: Line) => {
    setSaid(l);
    void speakParts(t.line(l));
  };

  const burst = (icon: string, n = 3) => {
    const base = Date.now();
    const add = Array.from({ length: n }, (_, i) => ({ id: base + i + Math.random(), icon, x: 15 + Math.random() * 70 }));
    setEffects((e) => [...e, ...add]);
    after(1600, () => setEffects((e) => e.filter((x) => !add.includes(x))));
  };

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => {
      const missed = visitPet(childId);
      if (missed) {
        // A warm welcome back, never "where have you been?": a missed day is not the child's fault.
        burst("❤️", 6);
        say(PET.pat);
      } else say(todayOf(c, dayKey()).fed < MEALS_A_DAY ? PET.hungry : PET.hello);
    }, 400);
    return () => clearTimeout(id);
    // Once, when the yard opens (after the story for a new pet).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!day) return null;
  if (!pet || !c.pet || !c.storyTold)
    return (
      <PetIntro
        pet={c.pet}
        reduce={reduce}
        onChoose={(k) => {
          choosePet(childId, k);
          visitPet(childId);
        }}
        onDone={() => {
          stopSpeech();
          tellStory(childId);
        }}
      />
    );
  // Time is up: the pet's yard closes like the home screen does, once nothing is going on.
  const sittingState = minute ? stateOf(sitting, settings.sessionLimit, minute * 60000) : "playing";
  if (sittingState !== "playing" && mode === "yard" && !scene && !fresh && !party) return <Goodbye state={sittingState} />;

  const kind = c.pet;
  const newTrip = newTripReady(c, day);
  const strong = strongEnough(c, day);
  const size = `min(${petSize(c.growth) * 66}vw, ${petSize(c.growth) * 42}vh, ${petSize(c.growth) * 25}rem)`;

  const play = (s: { pose: PetPose; move?: string; food?: string }, ms: number) => {
    const id = nextScene();
    setScene({ ...s, id });
    after(ms, () => setScene((cur) => (cur?.id === id ? null : cur)));
  };

  /** The pet reached a new stage: confetti and a jump. */
  const celebrate = () => {
    setCheer(true);
    playSfx("tada");
    say(PET.grew);
    play({ pose: "happy", move: "pet-jump" }, 2400);
    after(3500, () => setCheer(false));
  };

  const open = (m: Mode, l: Line) => {
    if (scene) return;
    unlockAudio();
    playSfx("pop");
    setMode(m);
    say(l);
  };
  const close = () => {
    playSfx("tap");
    stopSpeech();
    setSaid(null);
    setMode("yard");
  };

  /** Back in the yard after looking after the pet: it is happy, and a bit bigger the first time each day. */
  const cared = (what: Care, l: Line) => {
    const first = !today[what];
    const grew = careFor(childId, what);
    setMode("yard");
    burst(first ? "❤️" : "⭐", 4);
    if (grew) return celebrate();
    playSfx("correct");
    say(l);
    play({ pose: "happy", move: "pet-jump" }, 1600);
  };

  const feed = (food: string) => {
    if (scene) return;
    const r = feedPet(childId);
    if (!r.ok) {
      playSfx("tap");
      return say(c.treats <= 0 ? PET.noTreats : PET.full);
    }
    playSfx("pop");
    // Food drops into the bowl, then the pet eats it up, a bite at a time.
    setBowlLeft(3);
    play({ pose: "eat", food }, 3200);
    [900, 1600, 2300].forEach((ms, i) => after(ms, () => setBowlLeft(2 - i)));
    say(PET.yum);
    const full = today.fed + 1 >= MEALS_A_DAY;
    after(3200, () => {
      burst("❤️", food === pet.food ? 6 : 3);
      if (r.next.treats <= 0 || full) setMode("yard");
      if (r.grew) return celebrate();
      playSfx("correct");
      say(full && newTrip ? PET.tripReady : PET.bigger);
      play({ pose: "happy", move: "pet-jump" }, 1500);
    });
  };

  const trick = (k: Trick) => {
    if (scene) return;
    if (stage < k.stage) {
      playSfx("tap");
      return say(PET.trickLater);
    }
    stopSpeech();
    if (k.id === "dance") playJoy();
    else playSfx("whoosh");
    play({ pose: "happy", move: k.move }, k.ms);
    after(k.ms - 300, () => {
      void playClip(pet.sound);
      burst("⭐", 4);
    });
  };

  const pat = () => {
    if (scene) return;
    burst("❤️", 3);
    play({ pose: "happy", move: "pet-jump" }, 1500);
    void playClip(pet.sound);
    say(PET.pat);
  };

  const travel = () => {
    if (scene) return;
    if (!strong) {
      open("feed", PET.eatFirst);
      return;
    }
    open("map", newTrip || nextColour(c) == null ? PET.map : PET.tripTomorrow);
  };

  /** Home again: the colour is painted into the rainbow; after the seventh all the friends dance. */
  const home = () => {
    const done = trip?.result;
    setTrip(null);
    setMode("yard");
    setSaid(null);
    if (!done) return;
    if (done.found) {
      setFresh(trip!.id);
      playSfx("whoosh");
      after(2300, () => {
        setCheer(true);
        playSfx("tada");
        burst("⭐", 6);
        const whole = c.colours.length >= RAINBOW.length;
        if (whole) {
          setParty(true);
          say(PET.whole);
          after(6500, () => playJoy());
          after(12500, () => setParty(false));
        }
        after(whole ? 12500 : 1800, () => {
          setCheer(false);
          setFresh(null);
          if (done.grew) celebrate();
          else say(PET.pat);
        });
      });
    } else if (done.grew) celebrate();
  };

  const showFriend = (id: RainbowColour) => {
    playSfx("pop");
    burst(tripOf(id).icon, 2);
  };

  /** What the pet would like next, in a thought bubble: something to do for a child who does not know where to start. */
  const wants: { icon: string; go: () => void } | null =
    today.fed === 0 && c.treats > 0
      ? { icon: pet.food, go: () => open("feed", PET.menu) }
      : newTrip && strong && today.bathed
        ? { icon: "🌈", go: travel }
        : !today.bathed
          ? { icon: "🛁", go: () => open("bath", PET.scrub) }
          : !today.played
            ? { icon: "⚽", go: () => open("ball", PET.throwBall) }
            : !today.slept
              ? { icon: "💤", go: () => open("nap", PET.bedtime) }
              : null;

  const muddy = !today.bathed && mode !== "bath";
  const calm = mode === "yard" && !scene && !fresh && !party;

  return (
    <Shell
      bg={YARD_BG}
      title={lang === "en" ? pet.en : pet.vi}
      home={ui.home}
      scene={<Yard colours={c.colours} fresh={fresh} party={party} reduce={reduce} onFriend={showFriend} />}
      extra={
        <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xl font-extrabold text-slate-700 shadow-md sm:text-2xl" aria-label={`${c.treats}/${MAX_TREATS}`}>
          <Icon3D e={pet.food} /> {c.treats}
        </span>
      }
    >
      {cheer && !reduce && <Confetti />}
      <Growth kind={kind} growth={c.growth} label={lang === "en" ? "Growing up" : "Lớn lên"} />

      <div className="relative flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-end">
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center short:left-44">{said && <Bubble>{tx(said)}</Bubble>}</div>

        {mode === "ball" ? (
          <Fetch kind={kind} stage={stage} reduce={reduce} size={size} onCatch={() => void playClip(pet.sound)} onDone={() => cared("played", PET.play)} />
        ) : (
          <div className="relative aspect-square shrink-0 transition-[width] duration-700" style={{ width: size }}>
            {mode === "bath" && <Bath kind={kind} stage={stage} reduce={reduce} onDone={() => cared("bathed", PET.bath)} />}
            {mode === "nap" && <Nap kind={kind} stage={stage} reduce={reduce} onDone={() => cared("slept", PET.wake)} />}
            {mode !== "bath" && mode !== "nap" && (
              <>
                <button type="button" onClick={pat} aria-label={tx(PET.pat)} className="pointer-events-auto absolute inset-0">
                  <span key={scene?.id ?? 0} className={`relative block h-full w-full ${reduce ? "" : (scene?.move ?? (party ? "pet-dance" : ""))}`}>
                    <PetFigure kind={kind} stage={stage} pose={scene?.pose ?? (party ? "happy" : "idle")} className="h-full w-full" />
                    {muddy && scene?.pose !== "eat" && <MudSpots stage={stage} />}
                  </span>
                </button>
                {scene?.pose === "eat" && (
                  <>
                    <Bowl food={scene.food!} left={bowlLeft} className="absolute -bottom-[2%] left-1/2 w-[46%] -translate-x-1/2" />
                    {!reduce &&
                      (lang === "en" ? ["Yum", "yum!"] : ["Măm", "măm!"]).map((w, i) => (
                        <span key={i} className="pet-float-up absolute top-[8%] text-xl font-black text-amber-600 sm:text-2xl" style={{ left: `${18 + i * 52}%`, animationDelay: `${0.9 + i * 0.7}s` }} aria-hidden>
                          {w}
                        </span>
                      ))}
                  </>
                )}
                {calm && wants && (
                  <button type="button" onClick={wants.go} aria-label="💭" className="kid-btn pointer-events-auto absolute bottom-[78%] left-[78%] grid size-18 place-items-center rounded-full bg-white text-4xl shadow-lg sm:size-22 sm:text-5xl short:bottom-[50%] short:left-[100%] short:size-14 short:text-3xl">
                    <Icon3D e={wants.icon} />
                    <span className="absolute -bottom-1 left-0 size-4 rounded-full bg-white" />
                    <span className="absolute -bottom-4 -left-3 size-2.5 rounded-full bg-white" />
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {effects.map((e) => (
          <span key={e.id} className={`absolute top-1/3 text-4xl ${reduce ? "" : "animate-zzz"}`} style={{ left: `${e.x}%` }} aria-hidden>
            <Icon3D e={e.icon} />
          </span>
        ))}
      </div>

      <div className={`pointer-events-auto relative flex w-full shrink-0 flex-col items-center gap-2 sm:gap-3 short:flex-row short:justify-center short:gap-4 ${party || fresh ? "invisible" : ""}`}>
        {mode === "yard" ? (
          <>
            {c.treats <= 0 && today.fed < MEALS_A_DAY && !newTrip ? (
              <Link href="/" className="kid-btn flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-lg font-extrabold text-slate-700 shadow-lg" onClick={() => playSfx("tap")}>
                <Icon3D e="🎮" /> {lang === "en" ? "Play a game for more food" : "Chơi một trò để có thêm đồ ăn"}
              </Link>
            ) : (
              <button
                type="button"
                onClick={travel}
                className={`kid-btn flex items-center gap-2 rounded-full border-4 border-white px-5 py-1.5 text-xl font-extrabold shadow-lg sm:text-2xl short:px-3 short:text-base ${newTrip ? "bg-violet-500 text-white" : "bg-white text-slate-700"} ${newTrip && strong && calm && !reduce ? "pet-glow" : ""}`}
              >
                <span className="text-3xl sm:text-4xl short:text-2xl">
                  <Icon3D e="🗺️" />
                </span>
                {newTrip ? (lang === "en" ? "Find a colour" : "Đi tìm màu") : lang === "en" ? "Visit friends" : "Thăm bạn"}
              </button>
            )}
            <div className="flex justify-center gap-2 sm:gap-5">
              <Action icon={pet.food} label={lang === "en" ? "Feed" : "Cho ăn"} onClick={() => open("feed", today.fed >= MEALS_A_DAY ? PET.full : c.treats <= 0 ? PET.noTreats : PET.menu)} accent="#F59E0B" done={today.fed >= MEALS_A_DAY} />
              <Action icon="🛁" label={lang === "en" ? "Bath" : "Tắm"} onClick={() => open("bath", PET.scrub)} accent="#38BDF8" done={today.bathed} />
              <Action icon="⚽" label={lang === "en" ? "Ball" : "Chơi bóng"} onClick={() => open("ball", PET.throwBall)} accent="#22C55E" done={today.played} />
              <Action icon="💤" label={lang === "en" ? "Nap" : "Ngủ"} onClick={() => open("nap", PET.bedtime)} accent="#818CF8" done={today.slept} />
              <Action icon="🎩" label={lang === "en" ? "Tricks" : "Làm trò"} onClick={() => open("tricks", stage > 0 ? PET.tricks : PET.trickLater)} accent="#F472B6" />
            </div>
          </>
        ) : (
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            <Action icon="🏡" label={lang === "en" ? "Back" : "Xong"} onClick={close} accent="#FFFFFF" />
            {mode === "feed" && pet.menu.map((f) => <Action key={f} icon={f} label="" big onClick={() => feed(f)} accent="#FDE68A" off={c.treats <= 0 || today.fed >= MEALS_A_DAY} />)}
            {mode === "tricks" && TRICKS.map((k) => <Action key={k.id} icon={stage >= k.stage ? k.icon : "🔒"} label={k[lang]} onClick={() => trick(k)} accent={stage >= k.stage ? "#FBCFE8" : "#E2E8F0"} />)}
          </div>
        )}
      </div>

      {mode === "map" && (
        <div className="pointer-events-auto">
          <TripMap
            colours={c.colours}
            next={newTrip ? nextColour(c) : null}
            reduce={reduce}
            onClose={close}
            onLater={() => {
              playSfx("tap");
              say(newTrip ? PET.map : PET.tripTomorrow);
            }}
            onPick={(id) => {
              playSfx("pop");
              setTrip({ id, isNew: newTrip && nextColour(c) === id, result: null });
              setMode("trip");
            }}
          />
        </div>
      )}
      {mode === "trip" && trip && (
        <div className="pointer-events-auto">
          <TripPlay
            trip={tripOf(trip.id)}
            kind={kind}
            stage={stage}
            isNew={trip.isNew}
            reduce={reduce}
            onFound={() => {
              const r = finishTrip(childId, trip.id);
              setTrip({ ...trip, result: { found: r.found, grew: r.grew } });
            }}
            onHome={home}
          />
        </div>
      )}
    </Shell>
  );
}

/** How big the pet is now, the way to its next size, and what it will look like then. */
function Growth({ kind, growth, label }: { kind: Parameters<typeof PetFigure>[0]["kind"]; growth: number; label: string }) {
  const stage = growStage(growth);
  const last = stage === GROW_AT.length - 1;
  const share = growProgress(growth);
  return (
    <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/85 px-4 py-1 shadow-md short:absolute short:top-0 short:left-3 short:z-10" role="img" aria-label={`${label}: ${stage + 1}/${GROW_AT.length}`}>
      <PetFigure kind={kind} stage={stage} pose="idle" className="w-10 sm:w-13 short:w-8" />
      <span className="relative block h-5 w-32 rounded-full bg-slate-200 sm:h-6 sm:w-56 short:h-4 short:w-20">
        <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-300 to-rose-400 transition-[width] duration-700" style={{ width: `${Math.max(8, share * 100)}%` }} />
      </span>
      {last ? (
        <span className="text-3xl sm:text-4xl">
          <Icon3D e="👑" />
        </span>
      ) : (
        <span className="opacity-40 brightness-0">
          <PetFigure kind={kind} stage={stage + 1} pose="idle" className="w-12 sm:w-15 short:w-9" />
        </span>
      )}
    </div>
  );
}

function Action({ icon, label, onClick, accent, done, big, off }: { icon: string; label: string; onClick: () => void; accent: string; done?: boolean; big?: boolean; off?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label || icon} className={`kid-btn relative flex flex-col items-center gap-1 ${off ? "opacity-50" : ""}`}>
      <span className={`grid place-items-center rounded-full border-4 border-white shadow-lg ${big ? "size-20 text-5xl sm:size-28 sm:text-6xl" : "size-15 text-3xl sm:size-22 sm:text-5xl"} short:size-14 short:text-3xl`} style={{ background: accent }}>
        <Icon3D e={icon} />
      </span>
      {label && <span className="text-sm font-extrabold whitespace-nowrap text-slate-800 max-[380px]:text-xs sm:text-lg short:text-xs">{label}</span>}
      {done && (
        <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-white text-sm font-black text-emerald-600 shadow" aria-hidden>
          ✓
        </span>
      )}
    </button>
  );
}
