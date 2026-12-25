"use client";

import { useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { friendName, SHARE_TEXT, shareRounds, shareKeys, treatAsk, type ShareRound } from "./data";
import { useBox, type RoundProps } from "./shared";

const ACCENT = "#DB2777";

/** Chia đều cho bạn: hand the treats round until everyone has the same. */
export default function ShareGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => shareRounds(age, Math.random, asked), keysOf: shareKeys, savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={treatAsk(round.treat)} quiet={paused || done}>
      <Party key={index} round={round} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Party({ round, paused, still, api, onMiss, onDone }: RoundProps<ShareRound> & { api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const { ref, w, h } = useBox<HTMLDivElement>();
  const [plates, setPlates] = useState(() => round.friends.map(() => 0));
  const [warned, setWarned] = useState(false);
  const all = round.each * round.friends.length;
  const left = all - plates.reduce((a, b) => a + b, 0);
  const fair = left === 0 && plates.every((n) => n === round.each);

  const touch = (i: number) => {
    if (paused || fair) return;
    const change = (by: number) => plates.map((n, k) => (k === i ? n + by : n));
    if (left === 0) {
      // Everything is handed out but not evenly: a fuller plate gives one back.
      if (plates[i] <= round.each) return void speakParts(t.line(SHARE_TEXT.uneven));
      playSfx("pop");
      return setPlates(change(-1));
    }
    const now = change(1);
    setPlates(now);
    playSfx("snap");
    if (left > 1) return;
    if (now.every((n) => n === round.each)) {
      api.correct({ friends: round.friends.length, each: round.each });
      timers.afterSpeech(speakParts(t.line(SHARE_TEXT.each[round.each])), onDone, 2000);
      return;
    }
    if (!warned) onMiss();
    setWarned(true);
    api.incorrect({ friends: round.friends.length }, { explore: true });
    void speakParts(t.line(SHARE_TEXT.uneven));
  };

  const n = round.friends.length;
  const colW = Math.min((w - 10 * (n - 1)) / n, 220);
  const trayH = h * 0.24;
  const critterH = Math.min(h * 0.42, colW * 1.25);
  const bite = Math.min(colW * 0.3, h * 0.12, 60);
  const trayBite = Math.min((w * 0.9) / Math.min(all, 8) - 8, trayH / Math.ceil(all / 8) - 8, 72);

  return (
    <div ref={ref} className="flex h-full w-full flex-col items-center justify-between gap-2" style={{ visibility: w ? "visible" : "hidden" }}>
      <div className="flex w-fit max-w-full flex-wrap content-center items-center justify-center gap-1 rounded-[1.5rem] bg-pink-100 px-4" style={{ minHeight: trayH, minWidth: "50%" }} role="img" aria-label={`${left}`}>
        {Array.from({ length: left }, (_, i) => (
          <span key={i} className="leading-none" style={{ fontSize: trayBite * 0.85 }} aria-hidden>
            <Icon3D e={round.treat} />
          </span>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 items-end justify-center gap-2.5">
        {round.friends.map((id, i) => {
          const much = left === 0 && plates[i] > round.each;
          return (
            <button key={id} type="button" onClick={() => touch(i)} aria-label={`${lang === "en" ? friendName(id).en : friendName(id).vi}: ${plates[i]}`} className="kid-btn flex flex-col items-center" style={{ width: colW }}>
              <span style={{ height: critterH, width: critterH / 1.4 }}>
                <Critter species={id} pose={fair ? "dance" : "idle"} mood={fair ? "cheer" : "happy"} reducedMotion={still} />
              </span>
              <span
                className={`flex w-full flex-wrap content-center items-center justify-center rounded-[1.6rem] border-4 bg-white shadow-lg ${fair ? "border-green-400" : much ? "border-amber-400" : "border-pink-200"} ${much && !still ? "animate-wiggle" : ""}`}
                style={{ height: h * 0.29 }}
              >
                {Array.from({ length: plates[i] }, (_, k) => (
                  // The size steps down on a full plate, so nothing spills.
                  <span key={k} className="leading-none" style={{ fontSize: plates[i] > 6 ? bite * 0.62 : bite * 0.85 }} aria-hidden>
                    <Icon3D e={round.treat} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
