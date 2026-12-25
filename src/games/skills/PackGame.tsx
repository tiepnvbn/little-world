"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { speakParts, whenSpeechDone } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { starsFor } from "@/games/animal-sounds/logic";
import { Critter } from "@/games/episodes/Critter";
import { Shell } from "@/games/toddler/Shell";
import { PACK_SAY, PACK_TEXT, packRounds, packThing, type PackRound } from "./data";
import type { AgainHandle, RoundProps } from "./shared";

const ACCENT = "#E8508F";

/** Nhớ hộ Gấu: Bear names a few things, they go out of sight, and the child packs them from memory. */
export default function PackGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => packRounds(age, Math.random, asked), keysOf: (r) => r.need, savedState, api, starsFor });
  const [packFor, setPackFor] = useState(-1);
  const packing = packFor === index;
  const field = useRef<AgainHandle>(null);
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={packing ? PACK_TEXT.ask : round.heard ? PACK_TEXT.heard : PACK_TEXT.trip} quiet={paused || done} onAgain={() => field.current?.again()}>
      <Bag key={index} ref={field} round={round} packing={packing} onPack={() => setPackFor(index)} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

function Bag({ ref, round, packing, onPack, paused, still, api, onMiss, onDone }: RoundProps<PackRound> & { ref: Ref<AgainHandle>; packing: boolean; onPack: () => void; api: GameProps["api"] }) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  /** Things named so far; -1 before Bear starts. */
  const [named, setNamed] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const [no, setNo] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  /** After two misses Bear shows the list once more. */
  const [showing, setShowing] = useState(false);
  const { ref: grid, cols, size } = useFitGrid<HTMLDivElement>(round.tray.length, { gap: 10, max: 150 });

  const name = (i: number) => {
    if (i >= round.need.length) return timers.schedule(onPack, 1100);
    setNamed(i + 1);
    timers.afterSpeech(speakParts(t.line(PACK_SAY[round.need[i]])), () => name(i + 1), 1300, { gap: 250 });
  };

  useEffect(() => {
    timers.schedule(() => timers.afterSpeech(whenSpeechDone(), () => name(0), 0, { gap: 200 }), 700);
    // Once a round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The list once more: from the start while Bear is naming it, and only by ear what is still missing while packing. */
  useImperativeHandle(ref, () => ({
    again() {
      const left = round.need.filter((x) => !got.includes(x));
      if (paused || !left.length) return;
      if (packing) return void speakParts([...t.line(PACK_TEXT.trip), ...left.flatMap((x) => t.line(PACK_SAY[x]))]);
      timers.clearAll();
      setNamed(0);
      timers.afterSpeech(speakParts(t.line(round.heard ? PACK_TEXT.heard : PACK_TEXT.trip)), () => name(0), 0, { gap: 200 });
    },
  }));

  const put = (id: string) => {
    if (paused || !packing || showing || got.includes(id) || got.length === round.need.length) return;
    if (round.need.includes(id)) {
      const now = [...got, id];
      setGot(now);
      api.correct({ thing: id });
      const said = speakParts(t.line(PACK_SAY[id]));
      if (now.length === round.need.length) timers.afterSpeech(said, () => timers.afterSpeech(speakParts(t.line(PACK_TEXT.done)), onDone, 1600), 500, { gap: 150 });
      return;
    }
    setNo(id);
    timers.schedule(() => setNo(null), 700);
    onMiss();
    api.incorrect({ thing: id });
    const n = misses + 1;
    setMisses(n);
    if (n % 2) return void speakParts(t.line(PACK_TEXT.no));
    setShowing(true);
    timers.afterSpeech(speakParts([...t.line(PACK_TEXT.look), ...round.need.filter((x) => !got.includes(x)).flatMap((x) => t.line(PACK_SAY[x]))]), () => setShowing(false), 2600);
  };

  const label = (id: string) => (lang === "en" ? packThing(id).name.en : packThing(id).name.vi);
  const slot = "flex aspect-square items-center justify-center rounded-2xl border-4 bg-white leading-none w-[clamp(52px,min(16vw,12dvh),104px)] text-[clamp(32px,min(10vw,7.4dvh),64px)] short:w-[17vh] short:text-[10vh]";

  return (
    <div className="flex h-full w-full flex-col items-center gap-3 short:flex-row">
      <div className={`flex w-full items-center justify-center gap-3 rounded-[2rem] bg-pink-100 p-3 transition-[flex-grow] short:h-full short:w-auto short:min-w-[42%] short:flex-col ${packing ? "shrink-0" : "flex-1 flex-col short:flex-1"}`}>
        <span className={packing ? "h-[clamp(84px,15dvh,150px)] short:h-[38vh]" : "h-[min(36dvh,300px)] short:h-[40vh]"} style={{ aspectRatio: "100 / 140" }}>
          <Critter species="bear" pose={packing ? "idle" : "wave"} mood={got.length === round.need.length ? "cheer" : "happy"} reducedMotion={still} />
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2" aria-live="polite">
          {round.need.map((id, i) => {
            const inBag = got.includes(id);
            const seen = packing ? inBag || showing : i < named && !round.heard;
            return (
              <span key={id} className={`${slot} ${inBag ? "border-green-400" : seen ? "border-pink-300" : "border-dashed border-pink-300 bg-white/60"} ${seen && !still ? "animate-bounce-in" : ""}`} role="img" aria-label={seen ? label(id) : "?"}>
                {seen ? <Icon3D e={packThing(id).emoji} /> : <span className={i < named ? "opacity-100" : "opacity-20"}><Icon3D e={i < named && !packing ? "👂" : "❔"} /></span>}
              </span>
            );
          })}
        </div>
      </div>
      <div ref={grid} className={packing ? "grid min-h-0 w-full min-w-0 flex-1 place-items-center short:h-full short:w-auto" : "hidden"}>
        <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, visibility: size ? "visible" : "hidden" }}>
          {round.tray.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => put(id)}
              disabled={got.includes(id)}
              aria-label={label(id)}
              className={`kid-btn flex items-center justify-center rounded-[1.6rem] border-4 bg-white leading-none shadow-lg ${no === id ? "border-rose-300" : "border-white"} ${got.includes(id) ? "opacity-0" : ""} ${!still && no === id ? "animate-wiggle" : ""}`}
              style={{ width: size, height: size, fontSize: size * 0.6 }}
            >
              <Icon3D e={packThing(id).emoji} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
