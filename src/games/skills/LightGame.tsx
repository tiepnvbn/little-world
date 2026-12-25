"use client";

import { useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts, whenSpeechDone } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { LIGHT_GRACE_MS, LIGHT_TEXT, lightRounds, YELLOW_MS, type LightRound } from "./data";
import { useBox, type RoundProps } from "./shared";

const ACCENT = "#1E88E5";
type Lamp = "off" | "green" | "yellow" | "red";

/** Đèn xanh, đèn đỏ: tap to walk at green, keep the hand still at red. Nobody is in a hurry; only a tap at red counts. */
export default function LightGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => lightRounds(age, Math.random, asked), keysOf: (r) => [r.goal, r.who], savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={index === 0 ? LIGHT_TEXT.ask : LIGHT_TEXT.green} quiet={paused || done}>
      <Street key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Street({ round, paused, still, api, onMiss, onDone }: RoundProps<LightRound> & { api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const { ref, w, h } = useBox<HTMLDivElement>();
  const [lamp, setLamp] = useState<Lamp>("off");
  const [step, setStep] = useState(0);
  const [walking, setWalking] = useState(0);
  const [oops, setOops] = useState(false);
  /** Moment of the last change of light, and whether this red light was already tapped. */
  const since = useRef(0);
  const missed = useRef(false);
  const arrived = useRef(false);
  const home = step >= round.steps;

  useEffect(() => {
    const change = (l: Lamp) => {
      since.current = Date.now();
      setLamp(l);
    };
    const run = (k: number) => {
      if (arrived.current) return;
      const ms = round.lights[k % round.lights.length];
      if (k % 2 === 0) {
        change("green");
        // The words come with the first lights only; after that the eyes do it.
        if (k === 2 && !missed.current) void speakParts(t.line(LIGHT_TEXT.waited));
        else if (k > 0) playSfx("pop");
        missed.current = false;
        timers.schedule(() => {
          if (arrived.current) return;
          if (!round.yellow) return run(k + 1);
          change("yellow");
          timers.schedule(() => run(k + 1), YELLOW_MS);
        }, ms);
        return;
      }
      change("red");
      setWalking(0);
      if (k === 1) void speakParts(t.line(LIGHT_TEXT.red));
      timers.schedule(() => run(k + 1), k === 1 ? Math.max(ms, 2600) : ms);
    };
    timers.schedule(() => timers.afterSpeech(whenSpeechDone(), () => run(0), 0, { gap: 200 }), 700);
    // Once a round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const walk = () => {
    if (paused || home || lamp === "off") return;
    if (lamp === "red") {
      if (Date.now() - since.current < LIGHT_GRACE_MS || missed.current) return;
      missed.current = true;
      setOops(true);
      timers.schedule(() => setOops(false), 900);
      onMiss();
      api.incorrect({ light: "red" }, { explore: true });
      void speakParts(t.line(LIGHT_TEXT.oops));
      return;
    }
    const now = step + 1;
    setStep(now);
    setWalking((n) => n + 1);
    if (now < round.steps) return playSfx("tap");
    arrived.current = true;
    setLamp("green");
    api.correct({ light: "green", steps: round.steps });
    timers.afterSpeech(speakParts(t.line(LIGHT_TEXT.home)), onDone, 1800);
  };

  const friendH = Math.min(h * 0.6, w * 0.42, 300);
  const from = friendH * 0.4;
  const to = w - Math.min(h * 0.42, w * 0.3);
  const x = from + ((to - from) * step) / round.steps;
  const lights: Lamp[] = ["red", "yellow", "green"];
  const on: Record<string, string> = { red: "#EF4444", yellow: "#FACC15", green: "#22C55E" };

  return (
    <div className="flex h-full w-full flex-col items-center gap-3 short:flex-row">
      <div ref={ref} className="relative min-h-0 w-full flex-1 overflow-hidden rounded-[2rem] bg-gradient-to-b from-sky-200 to-sky-50 short:h-full">
        <div className="absolute inset-x-0 bottom-0 h-[34%] bg-lime-300" />
        <div className="absolute inset-x-0 bottom-0 h-[20%] bg-slate-400">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2" style={{ background: "repeating-linear-gradient(90deg, #fff 0 28px, transparent 28px 56px)" }} />
        </div>
        {w > 0 && (
          <>
            <span className="absolute right-[2%] bottom-[18%] leading-none" style={{ fontSize: Math.min(h * 0.36, w * 0.24) }} aria-hidden>
              <Icon3D e={round.goal} />
            </span>
            {/* The light hangs in the middle, big enough to see while tapping. */}
            <div className="absolute top-[5%] left-1/2 flex -translate-x-1/2 gap-[6px] rounded-full bg-slate-700 p-[6px]" role="img" aria-label={lamp}>
              {lights
                .filter((l) => l !== "yellow" || round.yellow)
                .map((l) => (
                  <span
                    key={l}
                    className="flex items-center justify-center rounded-full transition-colors"
                    style={{ width: Math.min(h * 0.26, w * 0.17, 92), aspectRatio: "1", background: lamp === l ? on[l] : "#475569", boxShadow: lamp === l ? `0 0 24px 6px ${on[l]}` : "none" }}
                  >
                    {/* A hand and an arrow, for a child who cannot tell red from green. */}
                    {lamp === l && l !== "yellow" && (
                      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d={l === "red" ? "M4 12 H20" : "M8 4 L17 12 L8 20"} />
                      </svg>
                    )}
                  </span>
                ))}
            </div>
            <div className="absolute bottom-[8%]" style={{ height: friendH, width: friendH / 1.4, left: 0, transform: `translateX(${x - friendH / 2.8}px)`, transition: still ? "none" : "transform 280ms ease-out" }}>
              <div className={`h-full w-full ${oops && !still ? "animate-wiggle" : ""}`}>
                <Critter species={round.who} pose={home ? "dance" : walking && lamp !== "red" ? "walk" : "idle"} mood={home ? "cheer" : oops ? "sad" : "happy"} reducedMotion={still} />
              </div>
            </div>
          </>
        )}
      </div>
      <button
        type="button"
        onPointerDown={walk}
        onClick={(e) => e.detail === 0 && walk()}
        aria-label={lang === "en" ? "Walk" : "Đi"}
        className={`kid-btn flex aspect-square w-[clamp(110px,min(34vw,22dvh),190px)] shrink-0 touch-none items-center justify-center rounded-full border-8 bg-white text-[clamp(56px,min(18vw,12dvh),100px)] leading-none shadow-lg select-none short:w-[34vh] ${
          lamp === "red" ? "border-red-400" : lamp === "yellow" ? "border-yellow-300" : lamp === "green" ? "border-green-400" : "border-slate-200"
        }`}
      >
        <Icon3D e="👣" />
      </button>
    </div>
  );
}
