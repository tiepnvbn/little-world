"use client";

import { useMemo, useState } from "react";
import type { GameProps, PlayLevel } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter, type Species } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { friendName, GIFT_IS, giftById, GIVE_TEXT, giveLine, giveRounds, type GiveRound } from "./data";
import { useBox, type RoundProps } from "./shared";

const ACCENT = "#D99A00";

/** Đưa giúp Gấu: listen, take the right thing, and give it to the right friend. */
export default function GiveGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { t } = useI18n();
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => giveRounds(age, Math.random, asked), keysOf: (r) => r.steps.map((s) => s.gift), savedState, api, starsFor });
  const ask = useMemo(() => round.steps.flatMap((s) => t.line(giveLine(s.gift, s.to))), [round, t]);
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={ask} quiet={paused || done}>
      <Table key={index} round={round} level={age} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Table({ round, level, paused, still, api, onMiss, onDone }: RoundProps<GiveRound> & { level: PlayLevel; api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const { ref, w, h } = useBox<HTMLDivElement>();
  const [held, setHeld] = useState<string | null>(null);
  const [given, setGiven] = useState<Record<string, Species>>({});
  const [no, setNo] = useState<string | null>(null);
  const left = round.steps.filter((s) => !given[s.gift]);

  const wrong = (gift: string, lines: Parameters<typeof speakParts>[0]) => {
    playSfx("wrong");
    setNo(gift);
    setHeld(null);
    timers.schedule(() => setNo(null), 700);
    onMiss();
    void speakParts(lines);
  };

  const give = (gift: string, to: Species) => {
    const step = left.find((s) => s.gift === gift);
    const again = t.line(giveLine(left[0].gift, left[0].to));
    if (!step) {
      api.incorrect({ gift, expected: left[0].gift });
      return wrong(gift, [...t.line(GIFT_IS[gift]), ...again]);
    }
    if (step.to !== to) {
      api.incorrect({ gift, to, expected: step.gift });
      return wrong(gift, t.line(GIVE_TEXT.notMine[to]));
    }
    setGiven({ ...given, [gift]: to });
    setHeld(null);
    api.correct({ gift, to });
    const thanks = speakParts(t.line(GIVE_TEXT.thanks[to]));
    if (left.length === 1) timers.afterSpeech(thanks, onDone, 1500);
  };

  const take = (gift: string) => {
    if (paused || !left.length || given[gift]) return;
    // With one friend there is nothing to choose: a touch hands it over.
    if (level <= 2) return give(gift, round.friends[0]);
    playSfx("pop");
    setHeld(gift);
    void speakParts(t.line(GIFT_IS[gift]));
  };
  const offer = (to: Species) => {
    if (paused || !left.length) return;
    if (held) return give(held, to);
    void speakParts(t.line(friendsTurn()));
  };
  /** A friend touched first: say again what to give. */
  const friendsTurn = () => giveLine(left[0].gift, left[0].to);

  const wide = w > h * 1.5;
  const friendH = Math.min(wide ? h * 0.8 : h * 0.5, ((w * (wide ? 0.5 : 0.92)) / round.friends.length) * 1.4, 300);
  const cols = wide ? 2 : round.gifts.length > 2 && w < 480 ? 2 : round.gifts.length;
  const rows = Math.ceil(round.gifts.length / cols);
  const tile = Math.min(((wide ? w * 0.45 : w) - 12 * (cols + 1)) / cols, (h * (wide ? 0.94 : 0.42)) / rows - 12, 170);

  return (
    <div ref={ref} className={`flex h-full w-full items-center justify-evenly gap-2 ${wide ? "flex-row" : "flex-col"}`} style={{ visibility: w ? "visible" : "hidden" }}>
      <div className="flex items-end justify-center gap-3">
        {round.friends.map((id) => {
          const gifts = Object.keys(given).filter((g) => given[g] === id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => offer(id)}
              aria-label={lang === "en" ? friendName(id).en : friendName(id).vi}
              className={`relative rounded-[2rem] ${held ? "bg-amber-100 ring-4 ring-amber-300" : "bg-white/50"}`}
              style={{ height: friendH, width: friendH / 1.4, paddingTop: friendH * 0.1 }}
            >
              <Critter species={id} mood={gifts.length ? "cheer" : "happy"} pose={gifts.length ? "dance" : held ? "wave" : "idle"} reducedMotion={still} />
              {gifts.map((g) => (
                <span key={g} className={`absolute bottom-[8%] left-1/2 -translate-x-1/2 leading-none ${still ? "" : "animate-bounce-in"}`} style={{ fontSize: friendH * 0.3 }} aria-hidden>
                  <Icon3D e={giftById(g).emoji} />
                </span>
              ))}
            </button>
          );
        })}
      </div>
      <div className="grid shrink-0 gap-3" style={{ gridTemplateColumns: `repeat(${cols}, ${tile}px)` }}>
        {round.gifts.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => take(id)}
            disabled={!!given[id]}
            aria-label={lang === "en" ? giftById(id).name.en : giftById(id).name.vi}
            className={`kid-btn flex items-center justify-center rounded-[1.8rem] border-4 bg-white leading-none shadow-lg ${held === id ? "-translate-y-1 scale-105 border-amber-400" : no === id ? "border-rose-300" : "border-white"} ${
              given[id] ? "opacity-0" : ""
            } ${!still && no === id ? "animate-wiggle" : ""}`}
            style={{ width: tile, height: tile, fontSize: tile * 0.6 }}
          >
            <Icon3D e={giftById(id).emoji} />
          </button>
        ))}
      </div>
    </div>
  );
}
