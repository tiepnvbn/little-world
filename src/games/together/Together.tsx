"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speakParts } from "@/game-engine/audio";
import { PETS, TREATS, finishTogether, useCompanion, useDay } from "@/services/comeback/companion";
import type { Line } from "@/voice/lines";
import { useMarkVisit } from "@/game-engine/lastVisit";
import { PageShell } from "@/components/kids-ui/PageShell";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { Confetti } from "@/components/kids-ui/Confetti";
import { Mascot } from "@/components/kids-ui/Mascot";
import { DEMOS } from "./demos";
import { DemoPlayer } from "./DemoPlayer";
import { KINDS, TOGETHER_TEXT, challengesFor, todayChallenge, type Challenge, type TogetherKind } from "./data";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#F59E0B";

/**
 * "Chơi cùng bố mẹ": one thing to do together away from the screen. The app
 * reads it out, lets the child tick what they found, and cheers at the end.
 */
export function Together() {
  const settings = useSettings();
  const childId = settings.child.id;
  const age = settings.child.age;
  const reduce = useReducedMotion();
  const { t, lang, ui } = useI18n();
  const tx = (l: Line) => (lang === "en" ? l.en : l.vi);
  const c = useCompanion(childId);
  useMarkVisit("together");
  const [kind, setKind] = useState<TogetherKind | null>(null);
  const day = useDay();
  const [picked, setCurrent] = useState<Challenge | null>(null);
  const current = picked ?? todayChallenge(age, day ?? "");
  const [found, setFound] = useState(0);
  const [done, setDone] = useState(false);
  const pet = c.pet ? PETS[c.pet] : PETS.dog;

  useEffect(() => {
    if (!day) return;
    const id = setTimeout(() => void speakParts([...t.line(TOGETHER_TEXT.intro), ...t.line(current.say)]), 450);
    return () => clearTimeout(id);
    // Only on open; changing the challenge reads the new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const show = (ch: Challenge) => {
    playSfx("pop");
    setCurrent(ch);
    setFound(0);
    setDone(false);
    void speakParts(t.line(ch.say));
  };
  const another = (k: TogetherKind | null = kind) => {
    const pool = challengesFor(age).filter((ch) => (!k || ch.kind === k) && ch.id !== current.id);
    // Ones not done yet come first.
    const fresh = pool.filter((ch) => !c.together.includes(ch.id));
    const from = fresh.length ? fresh : pool;
    if (from.length) show(from[Math.floor(Math.random() * from.length)]);
  };
  const tick = () => {
    if (!current.count || found >= current.count) return;
    playSfx("correct");
    setFound(found + 1);
    void speakParts(t.line(TOGETHER_TEXT.found));
  };
  const finish = () => {
    playSfx("tada");
    finishTogether(childId, current.id);
    setDone(true);
    void speakParts(t.line(TOGETHER_TEXT.done));
  };

  const ready = !current.count || found >= current.count;
  if (!day) return null;

  return (
    <PageShell bg="linear-gradient(#FFF4D6, #FFF8EE)" title={lang === "en" ? "Play with Mum & Dad" : "Chơi cùng bố mẹ"} home={ui.home}>
      <div className="flex flex-wrap justify-center gap-2">
        {(Object.keys(KINDS) as TogetherKind[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => {
              const next = kind === k ? null : k;
              setKind(next);
              const pool = challengesFor(age).filter((ch) => !next || ch.kind === next);
              if (next && current.kind !== next && pool.length) show(pool[0]);
            }}
            className={`kid-btn flex min-h-12 items-center gap-1 rounded-full px-4 text-lg font-extrabold shadow short:min-h-10 short:px-3 short:text-base ${kind === k ? "bg-amber-500 text-white" : "bg-white text-slate-700"}`}
          >
            <span aria-hidden><Icon3D e={KINDS[k].icon} /></span> {tx(KINDS[k].title)}
          </button>
        ))}
      </div>

      <div className="relative flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-center-safe gap-4 overflow-y-auto short:max-w-5xl short:flex-row rounded-[2rem] bg-white/90 p-5 pt-9 text-center shadow-lg sm:p-8 sm:pt-10 short:gap-2 short:p-3 short:pt-7">
        {done ? (
          <div className="flex flex-col items-center gap-3 short:gap-1">
            {!reduce && <Confetti />}
            <div className="flex items-end gap-2">
              <Mascot size={130} mood="cheer" className={`short:h-20 short:w-20 ${reduce ? "" : "animate-bob"}`} />
              <span className="text-6xl" aria-hidden>
                <Icon3D e="👨‍👩‍👧" />
              </span>
            </div>
            <p className="text-[clamp(20px,3.4vw,34px)] font-extrabold text-amber-700">{tx(TOGETHER_TEXT.done)}</p>
            <p className="text-3xl" aria-hidden>
              {pet.food} × {TREATS.together}
            </p>
            <div className="flex gap-4">
              <button type="button" onClick={() => another()} aria-label={lang === "en" ? "Another one" : "Thử thách khác"} className="kid-btn grid size-24 place-items-center rounded-full text-5xl text-white shadow-lg" style={{ background: ACCENT }}>
                <Icon3D e="🔀" />
              </button>
              <Link href={c.pet ? "/pet" : "/"} onClick={() => playSfx("tap")} aria-label={c.pet ? (lang === "en" ? pet.en : pet.vi) : ui.home} className="kid-btn grid size-24 place-items-center rounded-full bg-white text-5xl shadow-lg">
                {c.pet ? pet.stages[1] : "🏠"}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <span className="absolute top-3 left-4 text-sm font-extrabold tracking-wide text-amber-600 uppercase">
              <Icon3D e={KINDS[current.kind].icon} /> {tx(KINDS[current.kind].title)} {c.together.includes(current.id) ? "⭐" : ""}
            </span>
            {DEMOS[current.id] ? (
              <DemoPlayer key={current.id} demo={DEMOS[current.id]} reduce={reduce} className="max-w-[min(100%,calc(34vh*16/9),40rem)] shrink-0 short:max-w-[calc(42vh*16/9)]" />
            ) : (
              <span key={current.id} className={`leading-none tracking-widest ${reduce ? "" : "animate-bounce-in"}`} style={{ fontSize: "min(15vw, 15vh, 140px)" }} aria-hidden>
                {current.scene}
              </span>
            )}
            <div className="flex flex-col items-center gap-4 short:min-w-0 short:flex-1 short:gap-2">
            <div className="flex items-center gap-3">
              <SpeakerButton onClick={() => void speakParts(t.line(current.say))} accent={ACCENT} label={ui.listen} />
              <p className="text-left text-[clamp(17px,2.8vw,30px)] leading-snug font-extrabold text-slate-700">{tx(current.say)}</p>
            </div>
            {current.count && (
              <div className="flex flex-wrap justify-center gap-3" aria-label={`${found}/${current.count}`}>
                {Array.from({ length: current.count }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={tick}
                    disabled={i < found}
                    aria-label={tx(TOGETHER_TEXT.found)}
                    className={`kid-btn grid size-16 place-items-center rounded-full border-4 text-3xl shadow sm:size-20 short:size-12 short:text-2xl ${i < found ? "border-emerald-400 bg-emerald-100" : "border-dashed border-amber-300 bg-white"}`}
                  >
                    {i < found ? "✓" : "?"}
                  </button>
                ))}
              </div>
            )}
            </div>
          </>
        )}
      </div>

      {!done && (
        <div className="flex shrink-0 items-center gap-4">
          <button type="button" onClick={() => another()} aria-label={lang === "en" ? "Another one" : "Thử thách khác"} className="kid-btn grid size-20 place-items-center rounded-full bg-white text-4xl shadow-lg short:size-14 short:text-3xl">
            <Icon3D e="🔀" />
          </button>
          <button
            type="button"
            onClick={finish}
            disabled={!ready}
            className={`kid-btn flex h-20 items-center gap-2 rounded-full px-8 text-2xl short:h-14 font-extrabold text-white shadow-lg disabled:opacity-40 ${ready && !reduce ? "animate-bob" : ""}`}
            style={{ background: "#16A34A" }}
          >
            ✓ {lang === "en" ? "We did it!" : "Xong rồi!"}
          </button>
        </div>
      )}
    </PageShell>
  );
}
