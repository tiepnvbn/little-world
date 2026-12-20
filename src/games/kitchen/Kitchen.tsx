"use client";

import { useEffect, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { FOODS, GUESTS, KITCHEN_TEXT, MAX_IN, TOOLS, foodById, type Guest, type Tool } from "./data";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#EA580C";

type Phase = "fill" | "cooking" | "ready" | "eating";

/**
 * Bếp của bé: free pretend play. Pick a pot, pan, blender or plate, tap food
 * to put it in, cook, then serve a friend. Nothing is wrong; every tap is
 * named aloud. Each dish served counts as a finished play.
 */
export default function Kitchen({ paused, api, reducedMotion, playId }: GameProps) {
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const [tool, setTool] = useState<Tool>(TOOLS[0]);
  const [inside, setInside] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("fill");
  const [guest, setGuest] = useState<Guest | null>(null);
  const [served, setServed] = useState(0);
  const [play, setPlay] = useState(playId);
  if (play !== playId) {
    setPlay(playId);
    setInside([]);
    setPhase("fill");
    setGuest(null);
  }
  const text = (l: { vi: string; en: string }) => (lang === "en" ? l.en : l.vi);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => void speakParts(t.line(KITCHEN_TEXT.intro)), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId, paused]);

  const pickTool = (x: Tool) => {
    if (paused || phase !== "fill") return;
    playSfx("tap");
    setTool(x);
    void speakParts(t.line(x.pick));
  };

  const addFood = (id: string) => {
    if (paused || phase !== "fill") return;
    if (inside.length >= MAX_IN) {
      void speakParts(t.line(KITCHEN_TEXT.full));
      return;
    }
    playSfx("pop");
    setInside((xs) => [...xs, id]);
    void speakParts(t.line(foodById(id).name));
  };

  const cook = () => {
    if (paused || phase !== "fill") return;
    if (!inside.length) {
      void speakParts(t.line(KITCHEN_TEXT.empty));
      return;
    }
    setPhase("cooking");
    timers.schedule(() => {
      playSfx("correct");
      setPhase("ready");
      void speakParts([...t.line(tool.done), ...t.line(KITCHEN_TEXT.serve)]);
    }, 1800);
  };

  const serve = (g: Guest) => {
    if (paused || phase !== "ready") return;
    setGuest(g);
    setPhase("eating");
    playSfx("tada");
    api.correct({ dish: tool.id });
    void speakParts(t.line(g.thanks)).then(() =>
      timers.schedule(() => {
        const n = served + 1;
        setServed(n);
        setInside([]);
        setGuest(null);
        setPhase("fill");
        // After three dishes, celebrate; the child can keep cooking with "Chơi lại".
        if (n % 3 === 0) api.complete({ stars: 3 });
      }, 700),
    );
  };

  const dish = phase === "ready" || phase === "eating";
  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-4 sm:px-4 sm:pb-5">
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 sm:gap-3">
        <SpeakerButton onClick={() => void speakParts(t.line(KITCHEN_TEXT.intro))} accent={ACCENT} label={ui.listen} />
        {TOOLS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pickTool(x)}
            aria-label={text(x.name)}
            aria-pressed={tool.id === x.id}
            className={`kid-btn flex h-16 w-16 items-center justify-center rounded-2xl border-4 bg-white text-4xl shadow sm:h-20 sm:w-20 sm:text-5xl ${
              tool.id === x.id ? "border-orange-400" : "border-white"
            }`}
          >
            <span aria-hidden><Icon3D e={x.emoji} /></span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 sm:flex-row sm:gap-5">
        {/* The fridge: tap food to add it. */}
        <div className="grid min-h-0 flex-1 grid-cols-5 content-center gap-2 rounded-[1.75rem] bg-sky-50 p-3 shadow-inner sm:grid-cols-4 sm:gap-3">
          {FOODS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => addFood(f.id)}
              aria-label={text(f.name)}
              className="kid-btn flex aspect-square items-center justify-center rounded-2xl bg-white shadow"
            >
              <span className="leading-none" style={{ fontSize: "min(8vw, 7vh, 56px)" }} aria-hidden>
                <Icon3D e={f.emoji} />
              </span>
            </button>
          ))}
        </div>

        {/* The stove: what is cooking, and the friends to serve. */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-[1.75rem] bg-orange-50 p-3 shadow-inner">
          <div className="relative flex h-[min(26vh,200px)] w-[min(70vw,300px)] items-center justify-center rounded-full bg-white shadow-lg">
            <span
              className={`leading-none ${phase === "cooking" && !reducedMotion ? "animate-wiggle" : ""}`}
              style={{ fontSize: "min(18vw, 16vh, 130px)" }}
              aria-hidden
            >
              <Icon3D e={(dish ? tool.dish.emoji : tool.emoji) ?? ""} />
            </span>
            {!dish && inside.length > 0 && (
              <div className="absolute -top-3 flex gap-0.5 text-3xl sm:text-4xl" aria-hidden>
                {inside.map((id, i) => (
                  <span key={i} className={reducedMotion ? "" : "animate-bounce-in"}>
                    <Icon3D e={(foodById(id).emoji) ?? ""} />
                  </span>
                ))}
              </div>
            )}
            {phase === "cooking" && (
              <span className="absolute -bottom-2 text-4xl" aria-hidden>
                {tool.id === "blender" ? "🌀" : tool.id === "plate" ? "✨" : "🔥"}
              </span>
            )}
          </div>
          {phase === "fill" && (
            <button
              type="button"
              onClick={cook}
              className="kid-btn rounded-full bg-orange-500 px-8 py-3 text-2xl font-extrabold text-white shadow-lg"
            >
              {tool.id === "blender" ? "🌀" : tool.id === "plate" ? "✨" : "🔥"} {lang === "en" ? "Go!" : "Nấu!"}
            </button>
          )}
          {dish && (
            <div className="flex gap-2 sm:gap-3">
              {GUESTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => serve(g)}
                  aria-label={g.id}
                  className={`kid-btn flex h-16 w-16 items-center justify-center rounded-full border-4 bg-white text-4xl shadow sm:h-20 sm:w-20 sm:text-5xl ${
                    guest?.id === g.id ? "border-green-400" : "border-white"
                  } ${guest?.id === g.id && !reducedMotion ? "animate-bounce-in" : ""}`}
                >
                  <span aria-hidden>{guest?.id === g.id ? "😋" : g.emoji}</span>
                </button>
              ))}
            </div>
          )}
          <p className="text-sm font-bold text-orange-700" aria-live="polite">
            {served > 0 ? `${lang === "en" ? "Dishes served" : "Đã mời"}: ${"🍽️".repeat(Math.min(served, 6))}` : " "}
          </p>
        </div>
      </div>
    </div>
  );
}
