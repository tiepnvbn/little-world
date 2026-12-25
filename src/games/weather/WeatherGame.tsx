"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { wearById, weatherById } from "./data";
import { buildWeatherRounds, weatherKeys, weatherConfig } from "./logic";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const ACCENT = "#0284C7";

/** Look at the weather, then pick what to wear or bring. */
export default function WeatherGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const cfg = useMemo(() => weatherConfig(age), [age]);
  const { t, lang, ui } = useI18n();
  const timers = usePausableTimers(paused);
  const { round, index, total, done, next, addMistake } = useRoundGame({
    build: (asked) => buildWeatherRounds(cfg, Math.random, asked),
    keysOf: weatherKeys,
    savedState,
    api,
    starsFor,
  });
  const weather = weatherById(round.weather);
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [shownFor, setShownFor] = useState(index);
  if (shownFor !== index) {
    setShownFor(index);
    setFound([]);
    setWrong(null);
  }
  const finished = found.length >= round.answers.length;

  const prompt = useCallback(() => speakParts(round.answers.length > 1 ? t.weatherAskAll(weather) : t.weatherAsk(weather)), [t, weather, round.answers.length]);
  useEffect(() => {
    if (paused || done) return;
    const t1 = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(t1);
  }, [index, paused, done, prompt]);

  const choose = (id: string) => {
    if (paused || finished || found.includes(id)) return;
    if (round.answers.includes(id)) {
      const now = [...found, id];
      setFound(now);
      api.correct({ weather: weather.id, item: id });
      playSfx(now.length >= round.answers.length ? "correct" : "pop");
      const said = speakParts(t.weatherRight(wearById(id)));
      if (now.length >= round.answers.length) timers.afterSpeech(said, next, 2600);
    } else {
      setWrong(id);
      playSfx("wrong");
      addMistake();
      api.incorrect({ weather: weather.id, item: id });
      void speakParts(t.weatherWrong);
      timers.schedule(() => setWrong(null), 700);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(round.options.length, { gap: 16, max: 190 });

  return (
    <div className="flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:gap-4 short:pb-3">
      <div className="flex shrink-0 flex-col items-center gap-3 short:w-56 short:justify-center">
        <RoundDots total={total} done={index} accent={ACCENT} />
        <div className="flex items-center gap-3 short:flex-col">
          <SpeakerButton onClick={() => void prompt()} accent={ACCENT} label={ui.listen} />
          <div
            key={index}
            className={`flex h-[clamp(110px,28vw,190px)] items-center gap-2 rounded-[2rem] px-5 shadow-inner short:h-32 ${reducedMotion ? "" : "animate-bounce-in"}`}
            style={{ background: weather.bg }}
            role="img"
            aria-label={lang === "en" ? weather.en : weather.vi}
          >
            <span className="text-[clamp(60px,16vw,120px)] leading-none short:text-[76px]" aria-hidden>
              <Icon3D e={weather.emoji} />
            </span>
            <span className="text-[clamp(50px,13vw,96px)] leading-none short:text-[60px]" aria-hidden>
              <Icon3D e="🧒" />
            </span>
            {found.length > 0 && (
              <span className="flex flex-col text-[clamp(28px,7vw,52px)] leading-none" aria-hidden>
                {found.map((id) => (
                  <span key={id} className={reducedMotion ? "" : "animate-bounce-in"}>
                    <Icon3D e={(wearById(id).emoji) ?? ""} />
                  </span>
                ))}
              </span>
            )}
          </div>
        </div>
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 place-items-center self-stretch">
        <div className="flex flex-wrap justify-center gap-4" style={{ width: cols * size + (cols - 1) * 16, visibility: size ? "visible" : "hidden" }}>
          {round.options.map((id) => {
            const item = wearById(id);
            const got = found.includes(id);
            return (
              <button
                key={`${index}-${id}`}
                type="button"
                onClick={() => choose(id)}
                aria-label={lang === "en" ? item.en : item.vi}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg transition-opacity ${
                  got ? "border-green-400 opacity-50" : wrong === id ? "border-rose-300" : "border-white"
                } ${!reducedMotion && wrong === id ? "animate-wiggle" : ""}`}
              >
                <span className="leading-none" style={{ fontSize: size * 0.58 }} aria-hidden>
                  <Icon3D e={item.emoji} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
