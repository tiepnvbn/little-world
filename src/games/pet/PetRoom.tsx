"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playClip, playSfx, speakParts } from "@/game-engine/audio";
import { dayKey } from "@/services/parent/activity";
import {
  GROW_AT,
  GROW_SIZE,
  MAX_TREATS,
  MEALS_A_DAY,
  PETS,
  careFor,
  choosePet,
  daysToGrow,
  feedPet,
  growStage,
  todayOf,
  useCompanion,
  useDay,
  visitPet,
  type PetKind,
} from "@/services/comeback/companion";
import { PET } from "@/services/comeback/lines";
import type { Line } from "@/voice/lines";
import { useMarkVisit } from "@/game-engine/lastVisit";
import { PageShell as Shell } from "@/components/kids-ui/PageShell";
import { Confetti } from "@/components/kids-ui/Confetti";
import { Ball, BathTub, Bowl, PetFigure, Shower, type PetPose } from "./PetFigure";
import { Icon3D } from "@/components/kids-ui/Icon3D";

type Effect = { id: number; kind: "heart" | "food" | "bubble" | "star"; x: number };

/**
 * The child's pet. It waits for them, gets hungry each day, grows up over
 * the days the child feeds it, and is happy (never sad or sick) when they
 * come back after a while. Food comes from finishing games, today's gift
 * and doing things with Mum or Dad.
 */
export function PetRoom() {
  const settings = useSettings();
  const childId = settings.child.id;
  const reduce = useReducedMotion();
  const { t, lang, ui } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const c = useCompanion(childId);
  useMarkVisit("pet");
  const [effects, setEffects] = useState<Effect[]>([]);
  /** The little scene playing now: eating at the bowl, a bath, chasing the ball, a cuddle. */
  const [scene, setScene] = useState<{ pose: Exclude<PetPose, "idle">; id: number } | null>(null);
  const [bowlLeft, setBowlLeft] = useState(0);
  const [grew, setGrew] = useState(false);
  const [said, setSaid] = useState<Line | null>(null);
  const day = useDay();
  const today = todayOf(c, day ?? "");
  const pet = c.pet ? PETS[c.pet] : null;
  const stage = growStage(c.careDays);
  const toGrow = daysToGrow(c.careDays);

  const say = (l: Line) => {
    setSaid(l);
    void speakParts(t.line(l));
  };

  const burst = (kind: Effect["kind"], n = 3) => {
    const base = Date.now();
    const add = Array.from({ length: n }, (_, i) => ({ id: base + i + Math.random(), kind, x: 15 + Math.random() * 70 }));
    setEffects((e) => [...e, ...add]);
    setTimeout(() => setEffects((e) => e.filter((x) => !add.includes(x))), 1600);
  };

  useEffect(() => {
    const id = setTimeout(() => {
      const c0 = c;
      if (!c0.pet) return say(PET.choose);
      const missed = visitPet(childId);
      if (missed) {
        // A warm welcome back, never "where have you been?": a missed day is not the child's fault.
        burst("heart", 6);
        say(PET.pat);
      } else say(todayOf(c0, dayKey()).fed < MEALS_A_DAY ? PET.hungry : PET.hello);
    }, 400);
    return () => clearTimeout(id);
    // Once, when the room opens (and again once a pet is chosen).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.pet]);


  if (!day) return null;
  if (!pet) {
    return (
      <Shell bg="linear-gradient(#E8F7EC, #FFF8EE)" title={lang === "en" ? "My pet" : "Thú cưng của bé"} home={ui.home}>
        <p className="text-center text-2xl font-extrabold text-slate-700 sm:text-3xl">{tx(PET.choose)}</p>
        <ul className="grid w-full max-w-3xl grid-cols-3 gap-3 sm:gap-6">
          {(Object.keys(PETS) as PetKind[]).map((k) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => {
                  playSfx("tada");
                  void playClip(PETS[k].sound);
                  choosePet(childId, k);
                  visitPet(childId);
                }}
                className="kid-btn flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white bg-white shadow-lg"
              >
                <PetFigure kind={k} stage={1} pose="idle" className="w-3/4" />
                <span className="text-xl font-extrabold text-slate-700 sm:text-2xl">{lang === "en" ? PETS[k].en : PETS[k].vi}</span>
              </button>
            </li>
          ))}
        </ul>
      </Shell>
    );
  }

  const busy = scene != null;
  const play = (pose: Exclude<PetPose, "idle">, ms: number) => {
    const id = Date.now();
    setScene({ pose, id });
    setTimeout(() => setScene((cur) => (cur?.id === id ? null : cur)), ms);
  };

  const feed = () => {
    if (busy) return;
    const r = feedPet(childId);
    if (!r.ok) {
      playSfx("tap");
      return say(c.treats <= 0 ? PET.noTreats : PET.full);
    }
    playSfx("pop");
    // Food drops into the bowl, then the pet eats it up, a bite at a time.
    setBowlLeft(3);
    play("eat", 3200);
    [900, 1600, 2300].forEach((ms, i) => setTimeout(() => setBowlLeft(2 - i), ms));
    say(PET.yum);
    setTimeout(() => {
      playSfx("correct");
      burst("heart", 2);
      if (r.grew) {
        setGrew(true);
        playSfx("tada");
        say(PET.grew);
        play("happy", 2400);
        setTimeout(() => setGrew(false), 3500);
      }
    }, 3200);
  };
  const bath = () => {
    if (busy) return;
    playSfx("whoosh");
    careFor(childId, "bathed");
    play("bath", 4200);
    say(PET.bath);
    setTimeout(() => burst("star", 4), 3800);
  };
  const ball = () => {
    if (busy) return;
    playSfx("pop");
    careFor(childId, "played");
    play("play", 2200);
    setTimeout(() => {
      void playClip(pet.sound);
      burst("star", 3);
    }, 700);
    say(PET.play);
  };
  const pat = () => {
    if (busy) return;
    burst("heart", 3);
    play("happy", 1500);
    void playClip(pet.sound);
    say(PET.pat);
  };

  const ICON = { heart: "❤️", food: pet.food, bubble: "💧", star: "⭐" };

  return (
    <Shell
      bg="linear-gradient(#E8F7EC, #FFF8EE)"
      title={lang === "en" ? pet.en : pet.vi}
      home={ui.home}
      extra={
        <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xl font-extrabold text-slate-700 shadow-md sm:text-2xl" aria-label={`${c.treats}/${MAX_TREATS}`}>
          {pet.food} {c.treats}
        </span>
      }
    >
      {grew && !reduce && <Confetti />}
      {/* Grows over the days the child feeds it. */}
      <ol className="flex items-end gap-2 rounded-3xl bg-white/70 px-4 py-2 shadow-inner" aria-label={lang === "en" ? "Growing up" : "Lớn lên"}>
        {GROW_AT.map((_, i) => (
          <li key={i} className={`flex flex-col items-center ${i <= stage ? "" : "opacity-30 grayscale"}`} aria-hidden>
            <span className={`block rounded-full ${i === stage ? "bg-amber-100 p-1" : ""}`} style={{ width: `${1.6 + GROW_SIZE[i] * 1.6}rem` }}>
              <PetFigure kind={c.pet!} stage={i} pose="idle" className="w-full" />
            </span>
          </li>
        ))}
        {toGrow != null && (
          <li className="ml-2 flex items-center gap-0.5 self-center" aria-label={lang === "en" ? `${toGrow} more days` : `còn ${toGrow} ngày`}>
            {Array.from({ length: toGrow }, (_, i) => (
              <span key={i} className="size-2.5 rounded-full bg-amber-300" />
            ))}
          </li>
        )}
      </ol>

      <div className="relative flex min-h-0 w-full max-w-2xl flex-1 flex-col items-center justify-center">
        {said && (
          <p className="mb-6 max-w-md rounded-3xl bg-white px-4 py-2 text-center text-lg leading-snug font-extrabold text-slate-700 shadow-md sm:text-xl">{tx(said)}</p>
        )}
        <div className="relative aspect-square" style={{ width: `min(${GROW_SIZE[stage] * 70}vw, ${GROW_SIZE[stage] * 40}vh, ${GROW_SIZE[stage] * 24}rem)` }}>
          {scene?.pose === "bath" && <Shower reduce={reduce} />}
          <button type="button" onClick={pat} aria-label={tx(PET.pat)} className="absolute inset-0">
            <PetFigure
              key={scene?.id ?? 0}
              kind={c.pet!}
              stage={stage}
              pose={scene?.pose ?? "idle"}
              className={`h-full w-full ${scene && (scene.pose === "play" || scene.pose === "happy") && !reduce ? "pet-jump" : ""}`}
              style={scene?.pose === "play" ? { animationDelay: "0.55s" } : undefined}
            />
          </button>
          {scene?.pose === "eat" && (
            <>
              <Bowl food={pet.food} left={bowlLeft} className="absolute -bottom-[2%] left-1/2 w-[46%] -translate-x-1/2" />
              {!reduce &&
                ["Măm", "măm!"].map((w, i) => (
                  <span key={i} className="pet-float-up absolute top-[8%] text-xl font-black text-amber-600 sm:text-2xl" style={{ left: `${18 + i * 52}%`, animationDelay: `${0.9 + i * 0.7}s` }} aria-hidden>
                    {lang === "en" ? (i ? "yum!" : "Yum") : w}
                  </span>
                ))}
            </>
          )}
          {scene?.pose === "bath" && <BathTub reduce={reduce} />}
          {scene?.pose === "play" && (
            <Ball className={`absolute top-[30%] left-1/2 w-[18%] ${reduce ? "hidden" : "pet-ball"}`} />
          )}
        </div>
        {effects.map((e) => (
          <span key={e.id} className={`pointer-events-none absolute top-1/3 text-4xl ${reduce ? "" : "animate-zzz"}`} style={{ left: `${e.x}%` }} aria-hidden>
            {ICON[e.kind]}
          </span>
        ))}
        {/* Today's meals. */}
        <div className="mt-2 flex gap-2" aria-label={`${today.fed}/${MEALS_A_DAY}`}>
          {Array.from({ length: MEALS_A_DAY }, (_, i) => (
            <span key={i} className={`grid size-11 place-items-center rounded-full text-2xl shadow ${i < today.fed ? "bg-amber-200" : "bg-white/60 opacity-50 grayscale"}`} aria-hidden>
              {pet.food}
            </span>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 gap-4 sm:gap-6">
        <Action icon={pet.food} label={lang === "en" ? "Feed" : "Cho ăn"} onClick={feed} accent="#F59E0B" done={today.fed >= MEALS_A_DAY} />
        <Action icon="🛁" label={lang === "en" ? "Bath" : "Tắm"} onClick={bath} accent="#38BDF8" done={today.bathed} />
        <Action icon="⚽" label={lang === "en" ? "Play" : "Chơi"} onClick={ball} accent="#22C55E" done={today.played} />
      </div>
      {c.treats <= 0 && (
        <Link href="/" className="kid-btn rounded-full bg-white px-5 py-2 text-lg font-bold text-slate-600 shadow" onClick={() => playSfx("tap")}>
          🎮 {lang === "en" ? "Play a game for more food" : "Chơi một trò để có thêm đồ ăn"}
        </Link>
      )}
    </Shell>
  );
}

function Action({ icon, label, onClick, accent, done }: { icon: string; label: string; onClick: () => void; accent: string; done?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="kid-btn relative flex flex-col items-center gap-1">
      <span className="grid size-20 place-items-center rounded-full text-4xl text-white shadow-lg sm:size-24 sm:text-5xl short:size-16 short:text-3xl" style={{ background: accent }}>
        <Icon3D e={icon} />
      </span>
      <span className="text-base font-extrabold text-slate-700 sm:text-lg">{label}</span>
      {done && (
        <span className="absolute -top-1 -right-1 grid size-7 place-items-center rounded-full bg-white text-sm shadow" aria-hidden>
          ✓
        </span>
      )}
    </button>
  );
}
