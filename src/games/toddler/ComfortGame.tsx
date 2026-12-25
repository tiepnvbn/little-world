"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { Critter } from "@/games/episodes/Critter";
import { starsFor } from "@/games/animal-sounds/logic";
import { COMFORT_TEXT, comfortRounds, sorrowById, type ComfortRound } from "./data";
import { Shell } from "./Shell";

const ACCENT = "#EC4899";

/** Dỗ bạn nín khóc: a friend cries and says why; the child gives what helps. */
export default function ComfortGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => comfortRounds(age, Math.random, asked), keysOf: (r) => r.answer, savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={sorrowById(round.answer).ask} quiet={paused || done}>
      <Friend key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

/** What the place around the friend looks like before and after the help. */
const PLACE: Record<string, [string, string]> = {
  dark: ["#1E2A5A", "#FFF3C4"],
  rain: ["#A9C3DA", "#CFE6F7"],
  cold: ["#CFE4F5", "#FFE9D6"],
  sleepy: ["#D9D2F3", "#C9C0EE"],
};

function Friend({ round, paused, still, api, onMiss, onDone }: { round: ComfortRound; paused: boolean; still: boolean; api: GameProps["api"]; onMiss: () => void; onDone: () => void }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const [tried, setTried] = useState<string[]>([]);
  const [helped, setHelped] = useState(false);
  const s = sorrowById(round.answer);
  const [before, after] = PLACE[s.id] ?? ["#FDE2EC", "#FFF1C9"];

  const give = (id: string) => {
    if (paused || helped || tried.includes(id)) return;
    if (id === s.id) {
      setHelped(true);
      api.correct({ comfort: id });
      timers.afterSpeech(speakParts(t.line(s.better)), onDone, 2600);
      return;
    }
    // The thing that did not help steps aside, so the next try is easier.
    setTried([...tried, id]);
    playSfx("wrong");
    onMiss();
    api.incorrect({ comfort: id, expected: s.id });
    void speakParts(t.line(COMFORT_TEXT.still));
  };

  const asleep = helped && s.id === "sleepy";
  return (
    <div className="flex h-full w-full flex-col items-center gap-3 short:flex-row">
      <div className="relative flex min-h-0 w-full flex-1 items-end justify-center overflow-hidden rounded-[2rem] pb-3 transition-colors duration-700 short:h-full" style={{ background: helped ? after : before }}>
        {s.id === "rain" && !helped && (
          <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} className={still ? "" : "pet-drop"} style={{ animationDelay: `${-(i * 0.13) % 0.8}s`, transformBox: "fill-box" }} d={`M${8 + ((i * 37) % 186)} ${4 + ((i * 23) % 80)} v10`} stroke="#4C8FC4" strokeWidth="2.5" strokeLinecap="round" />
            ))}
          </svg>
        )}
        <div className={`relative h-[76%] max-h-[330px] ${!helped && s.id === "cold" && !still ? "td-shiver" : ""}`} style={{ aspectRatio: "100 / 140" }}>
          <Critter species={s.friend} mood={asleep ? "sleep" : helped ? "cheer" : "sad"} pose={asleep ? "breathe" : helped ? "dance" : "idle"} reducedMotion={still} />
          {helped && (
            <span className={`absolute text-[clamp(56px,13vh,110px)] leading-none ${s.id === "rain" ? "left-1/2 -top-[27%] -translate-x-1/2" : "-right-[22%] bottom-0"}`} aria-hidden>
              <span className={`block ${still ? "" : "animate-bounce-in"}`}>
                <Icon3D e={s.emoji} />
              </span>
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 justify-center gap-4 short:flex-wrap short:content-center" style={{ maxWidth: "100%" }}>
        {round.options.map((id) => {
          const o = sorrowById(id);
          const off = tried.includes(id) || (helped && id !== s.id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => give(id)}
              disabled={off}
              aria-label={lang === "en" ? o.label.en : o.label.vi}
              className={`kid-btn flex aspect-square items-center justify-center rounded-[2rem] border-4 bg-white shadow-lg transition-opacity duration-500 ${helped && id === s.id ? "border-green-400" : "border-white"} ${off ? "opacity-25" : ""}`}
              style={{ width: `min(${round.options.length > 3 ? 21 : round.options.length > 2 ? 28 : 38}vw, 24vh, 180px)` }}
            >
              <span className="text-[clamp(44px,min(15vw,13vh),104px)] leading-none" aria-hidden>
                <Icon3D e={o.emoji} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
