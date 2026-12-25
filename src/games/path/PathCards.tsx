"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameApi, GameProps } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { preloadSpeech, playSfx, speakParts } from "@/game-engine/audio";
import { useI18n, useSettings } from "@/game-engine/settings";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { useFitGrid } from "@/components/kids-ui/useFitGrid";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { getGame } from "@/game-engine/registry";
import { getMastery } from "@/services/parent/mastery";
import { dayKey } from "@/services/parent/activity";
import { saveCheck, saveTest, type Score } from "@/services/parent/roadmap";
import { cardsFor, isVowel, type Area, type BuildCard, type Card, type PickCard, type SayCard, type StepId, type TeachCard } from "./cards";
import { lessonPlace } from "./plan";
import { testOf } from "./lesson";
import { T, cap } from "./text";
import { ShowView } from "./ShowView";

type CardStep = Exclude<StepId, "path-write">;

const INTRO: Record<CardStep, string> = {
  "path-review": T.reviewIntro,
  "path-sound": T.soundIntro,
  "path-build": T.buildIntro,
  "path-math": T.mathIntro,
  "path-story": T.storyIntro,
  "path-check": T.checkIntro,
  "path-test": T.testIntro,
};

type Result = [area: Area, ok: boolean];

const starsFor = (mistakes: number, rounds: number) => (mistakes <= rounds * 0.25 ? 3 : mistakes <= rounds * 0.6 ? 2 : 1);

function scoreOf(results: Result[]): Score {
  const areas: Score["areas"] = {};
  for (const [area, ok] of results) {
    const [r, n] = areas[area] ?? [0, 0];
    areas[area] = [r + (ok ? 1 : 0), n + 1];
  }
  return { day: dayKey(), right: results.filter(([, ok]) => ok).length, total: results.length, areas };
}

/** A step of a lesson: one card after another (something new, a question, a syllable to build, a line to read). */
export default function PathCards({ paused, savedState, api, reducedMotion, gameId, lesson = 1 }: GameProps) {
  const step = (gameId ?? "path-sound") as CardStep;
  const accent = getGame(step)?.theme.accent ?? "#0284C7";
  const childId = useSettings().child.id;
  const { ui } = useI18n();
  const timers = usePausableTimers(paused);
  // Only a state saved in this very lesson is picked up again.
  const [saved] = useState(() => {
    const s = savedState as { rounds?: Card[]; results?: Result[] } | undefined;
    return s?.rounds?.[0]?.lesson === lesson ? s : undefined;
  });
  const results = useRef<Result[]>(saved?.results ?? []);
  const keep = useMemo<GameApi>(() => ({ ...api, saveState: (s) => api.saveState({ ...(s as object), results: results.current }) }), [api]);
  const build = () => cardsFor(step, lesson, getMastery(childId));
  const { round: card, index, total, done, next, addMistake } = useRoundGame<Card>({ build, keysOf: () => [], savedState: saved, api: keep, starsFor: step === "path-test" ? () => 3 : starsFor });

  const intro = index === 0 ? [INTRO[step]] : [];
  const report = (area: Area, ok: boolean) => {
    results.current = [...results.current, [area, ok]];
    if (index + 1 < total) return;
    const test = testOf(lesson);
    if (step === "path-check") saveCheck(childId, lessonPlace(lesson).week, scoreOf(results.current));
    if (step === "path-test" && test) saveTest(childId, test, scoreOf(results.current));
  };

  const shared = { paused: paused || done, accent, reducedMotion, api, timers, next, addMistake, intro, listen: ui.listen, dots: <RoundDots total={total} done={index} accent={accent} /> };
  switch (card.k) {
    case "teach":
      return <Teach key={index} card={card} {...shared} />;
    case "build":
      return <Build key={index} card={card} {...shared} />;
    case "say":
      return <Say key={index} card={card} {...shared} />;
    default:
      return <Pick key={index} card={card} {...shared} once={step === "path-check" || step === "path-test"} report={report} />;
  }
}

interface Shared {
  paused: boolean;
  accent: string;
  reducedMotion: boolean;
  api: GameApi;
  timers: ReturnType<typeof usePausableTimers>;
  next: () => void;
  addMistake: () => void;
  /** Said before the first card of a step. */
  intro: string[];
  listen: string;
  dots: React.ReactNode;
}

/** Says the card's line when it opens and after a pause; returns a way to say it again. */
function usePrompt(lines: string[], intro: string[], paused: boolean, then?: () => void) {
  const key = lines.join("|");
  const first = useRef(true);
  const after = useRef(then);
  useEffect(() => {
    after.current = then;
  });
  const again = useCallback(() => speakParts(key.split("|")), [key]);
  const opening = intro.join("|");
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      const parts = [...(first.current && opening ? opening.split("|") : []), ...key.split("|")];
      first.current = false;
      void speakParts(parts).then(() => after.current?.());
    }, 350);
    return () => clearTimeout(id);
  }, [key, opening, paused]);
  return again;
}

const frame = "flex h-full flex-col items-center gap-3 px-3 pb-4 sm:gap-4 sm:px-4 sm:pb-6 short:flex-row short:pb-2";

function GoButton({ onClick, accent, reducedMotion, ready = true }: { onClick: () => void; accent: string; reducedMotion: boolean; ready?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Tiếp"
      className={`kid-btn grid h-20 w-20 shrink-0 place-items-center rounded-full text-4xl text-white shadow-lg transition-opacity sm:h-24 sm:w-24 short:h-16 short:w-16 ${ready ? "" : "opacity-40"} ${ready && !reducedMotion ? "animate-bob" : ""}`}
      style={{ background: accent }}
    >
      ▶
    </button>
  );
}

/** "b" + "a" + "◌̀" → "bà": how a syllable is put together, in the colours of the tiles. */
function Parts({ parts, word, reducedMotion }: { parts: string[]; word: string; reducedMotion: boolean }) {
  const size = "min(20vw, 18vh, 130px)";
  return (
    <span className="flex flex-col items-center gap-6 leading-none font-extrabold sm:gap-10 short:gap-4 short:py-3">
      <span className="flex items-center gap-2 sm:gap-4 short:gap-2">
        {parts.map((x, i) => (
          <span key={i} className="flex items-center gap-2 sm:gap-4 short:gap-2">
            {i > 0 && <span className="text-3xl text-slate-300 sm:text-5xl">+</span>}
            <span className="grid place-items-center rounded-3xl text-white shadow" style={{ background: pieceColor(x), width: size, height: size, fontSize: "min(11vw, 9vh, 66px)" }}>
              {x}
            </span>
          </span>
        ))}
      </span>
      <span className={`text-slate-700 ${reducedMotion ? "" : "animate-bounce-in"}`} style={{ fontSize: "min(30vw, 24vh, 190px)" }}>
        {word}
      </span>
    </span>
  );
}

// --- Something new --------------------------------------------------------------------------

function Teach({ card, paused, accent, reducedMotion, next, intro, listen, dots }: Shared & { card: TeachCard }) {
  const [heard, setHeard] = useState(false);
  const again = usePrompt(card.say, intro, paused, () => setHeard(true));
  useEffect(() => {
    // Never leaves the arrow faded if the voice is off or a clip does not end.
    const id = setTimeout(() => setHeard(true), 6000);
    return () => clearTimeout(id);
  }, []);
  const tone = card.big.includes("◌");
  const at = tone ? -1 : card.word.normalize("NFD").replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "").normalize("NFC").lastIndexOf(card.big);
  return (
    <div className={frame}>
      <div className="flex shrink-0 items-center gap-3 short:flex-col">
        <SpeakerButton onClick={() => void again()} accent={accent} label={listen} />
        {dots}
      </div>
      <button
        type="button"
        onClick={() => void again()}
        className={`kid-btn flex min-h-0 w-full min-w-0 max-w-3xl flex-1 items-center justify-center gap-6 rounded-[2.5rem] bg-white px-4 shadow-lg portrait:flex-col sm:gap-12 ${reducedMotion ? "" : "animate-bounce-in"}`}
        aria-label={card.word}
      >
        {card.parts && <Parts parts={card.parts} word={card.word} reducedMotion={reducedMotion} />}
        <span className={card.parts ? "hidden" : "flex items-baseline gap-4 leading-none font-extrabold"} style={{ color: accent, fontSize: "min(30vw, 26vh, 220px)" }}>
          {card.big}
          {!tone && card.big.length === 1 && <span className="text-[0.75em] text-slate-300">{card.big.toUpperCase()}</span>}
        </span>
        <span className={card.parts ? "hidden" : "flex flex-col items-center gap-2"}>
          {card.emoji && (
            <span className="leading-none" style={{ fontSize: "min(24vw, 18vh, 150px)" }} aria-hidden>
              <Icon3D e={card.emoji} />
            </span>
          )}
          <span className="font-extrabold text-slate-600" style={{ fontSize: "min(12vw, 9vh, 72px)" }}>
            {at < 0 ? (
              card.word
            ) : (
              <>
                {card.word.slice(0, at)}
                <span style={{ color: accent }}>{card.word.slice(at, at + card.big.length)}</span>
                {card.word.slice(at + card.big.length)}
              </>
            )}
          </span>
        </span>
      </button>
      <GoButton
        accent={accent}
        reducedMotion={reducedMotion}
        ready={heard}
        onClick={() => {
          if (paused) return;
          playSfx("pop");
          next();
        }}
      />
    </div>
  );
}

// --- A question ------------------------------------------------------------------------------

function Pick({ card, paused, accent, reducedMotion, api, timers, next, addMistake, intro, listen, dots, once, report }: Shared & { card: PickCard; once?: boolean; report: (area: Area, ok: boolean) => void }) {
  const again = usePrompt(card.say, intro, paused);
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(null);
  const [over, setOver] = useState(false);
  useEffect(() => preloadSpeech([...card.right, ...(once && card.here ? [T.notThis, card.here] : [])]), [card, once]);

  const choose = (id: string) => {
    if (paused || over) return;
    const ok = id === card.answer;
    setPicked({ id, ok });
    if (once) {
      // One try only, and that is what counts; after a miss the right answer lights up.
      setOver(true);
      if (ok) api.correct(card.detail);
      else {
        playSfx("wrong");
        addMistake();
      }
      report(card.area, ok);
      timers.afterSpeech(speakParts(ok ? card.right : [T.notThis, ...(card.here ? [card.here] : [])]), next, ok ? 900 : 1500);
      return;
    }
    if (ok) {
      setOver(true);
      api.correct(card.detail);
      timers.afterSpeech(speakParts(card.right), next, 900);
    } else {
      addMistake();
      api.incorrect(card.detail);
      void speakParts(card.wrong === T.again ? [T.again, ...card.say.slice(0, 1)] : [card.wrong]);
      timers.schedule(() => setPicked((p) => (p?.ok ? p : null)), 800);
    }
  };

  const { ref, cols, size } = useFitGrid<HTMLDivElement>(card.options.length, { gap: 16, max: card.show ? 190 : 260 });
  const longest = Math.max(...card.options.map((o) => o.length));
  return (
    <div className={frame}>
      <div className="flex shrink-0 flex-col items-center gap-3 sm:gap-4 short:max-w-[50%]">
        <div className="flex shrink-0 items-center gap-3">
          <SpeakerButton onClick={() => void again()} accent={accent} label={listen} />
          {dots}
        </div>
        {card.show && <ShowView show={card.show} solved={over && !!picked?.ok} accent={accent} />}
      </div>
      <div ref={ref} className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 place-items-center self-stretch">
        <div className="flex flex-wrap justify-center gap-4" style={{ width: cols * size + (cols - 1) * 16, visibility: size ? "visible" : "hidden" }}>
          {card.options.map((id) => {
            const mine = picked?.id === id;
            const right = mine ? picked.ok : !!once && over && id === card.answer;
            const border = right ? "border-green-400" : mine ? "border-rose-300" : "border-white";
            return (
              <button
                key={id}
                type="button"
                onClick={() => choose(id)}
                aria-label={id}
                style={{ width: size, height: size }}
                className={`kid-btn flex items-center justify-center rounded-[2rem] border-4 bg-white leading-none font-extrabold text-slate-700 shadow-lg ${border} ${
                  !reducedMotion && right ? "animate-bounce-in" : ""
                } ${!reducedMotion && mine && !picked.ok && !once ? "animate-wiggle" : ""}`}
              >
                <span style={{ fontSize: card.pics ? size * 0.58 : size * (longest <= 1 ? 0.6 : longest === 2 ? 0.46 : longest === 3 ? 0.36 : 0.29) }}>{card.pics ? <Icon3D e={id} /> : id}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- Putting a syllable together -------------------------------------------------------------

/** Blue starts a syllable, red is its rime, green is the tone mark. */
const pieceColor = (x: string) => (x.includes("◌") ? "#16A34A" : isVowel(x) ? "#E4572E" : "#2563EB");

function Build({ card, paused, accent, reducedMotion, api, timers, next, addMistake, intro, listen, dots }: Shared & { card: BuildCard }) {
  const again = usePrompt([T.hear(card.word)], intro, paused);
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const whole = at >= card.pieces.length;
  const toneLeft = !!card.addTone && at === card.pieces.length - 1;
  useEffect(() => preloadSpeech([T.spelled(card.word), ...(card.addTone ? [card.addTone] : [])]), [card]);

  const tap = (tile: string) => {
    if (paused || whole) return;
    // The tone mark goes on last, but a child who picks a right piece early is not told off: it waits its turn.
    if (tile !== card.pieces[at]) {
      if (card.pieces.includes(tile)) {
        playSfx("tap");
        setWrong(tile);
      } else {
        setWrong(tile);
        if (!misses) addMistake();
        setMisses(misses + 1);
        api.incorrect({ read: card.word });
        void speakParts([T.again, toneLeft ? card.addTone! : T.hear(card.word)]);
      }
      timers.schedule(() => setWrong(null), 700);
      return;
    }
    setAt(at + 1);
    if (at + 1 < card.pieces.length) {
      playSfx("snap");
      if (card.addTone && at + 2 === card.pieces.length) void speakParts([card.addTone]);
      return;
    }
    api.correct({ read: card.word });
    timers.afterSpeech(speakParts([T.spelled(card.word)]), next, 1200);
  };

  return (
    <div className={frame}>
      <div className="flex shrink-0 items-center gap-3 short:flex-col">
        <SpeakerButton onClick={() => void again()} accent={accent} label={listen} />
        {dots}
      </div>
      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-6 sm:gap-10 short:gap-4">
        <div className="flex items-center gap-3 sm:gap-5" aria-live="polite">
          {whole ? (
            <span className={`flex items-center gap-5 rounded-[2rem] bg-white px-8 py-4 leading-none font-extrabold text-slate-700 shadow-lg ${reducedMotion ? "" : "animate-bounce-in"}`} style={{ fontSize: "min(22vw, 17vh, 140px)" }}>
              {card.word}
              {card.emoji && <Icon3D e={card.emoji} />}
            </span>
          ) : (
            card.pieces.map((x, i) => (
              <span
                key={i}
                className={`grid place-items-center rounded-3xl border-4 border-dashed leading-none font-extrabold ${i < at ? "border-transparent bg-white shadow" : i === at ? "bg-white/60" : "border-slate-300 bg-white/30"}`}
                style={{ width: "min(26vw, 22vh, 150px)", height: "min(26vw, 22vh, 150px)", fontSize: x.length > 2 ? "min(9vw, 8vh, 54px)" : "min(13vw, 11vh, 78px)", color: pieceColor(x), borderColor: i === at ? pieceColor(x) : undefined }}
              >
                {i < at ? x : ""}
              </span>
            ))
          )}
        </div>
        <div className={`flex max-w-3xl flex-wrap justify-center gap-3 sm:gap-5 ${whole ? "invisible" : ""}`}>
          {card.tiles.map((x) => {
            const used = card.pieces.indexOf(x) >= 0 && card.pieces.indexOf(x) < at;
            return (
              <button
                key={x}
                type="button"
                disabled={used}
                onClick={() => tap(x)}
                aria-label={x}
                className={`kid-btn grid place-items-center rounded-3xl border-b-8 border-black/15 leading-none font-extrabold text-white shadow-lg ${used ? "opacity-20" : ""} ${misses > 1 && x === card.pieces[at] ? "ring-8 ring-amber-300" : ""} ${wrong === x && !reducedMotion ? "animate-wiggle" : ""}`}
                style={{ background: pieceColor(x), width: "min(23vw, 19vh, 128px)", height: "min(23vw, 19vh, 128px)", fontSize: x.length > 2 ? "min(8vw, 7vh, 46px)" : "min(12vw, 10vh, 70px)" }}
              >
                {x}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// --- Reading aloud -----------------------------------------------------------------------------

function Say({ card, paused, accent, reducedMotion, next, intro, listen, dots }: Shared & { card: SayCard }) {
  // The child reads first; the bear reads when the speaker is tapped.
  usePrompt(card.intro ? [T.sayIntro] : [], intro, paused);
  const [heard, setHeard] = useState(false);
  const [on, setOn] = useState(false);
  const read = () => {
    if (paused) return;
    setOn(true);
    void speakParts([T.text(card.text)]).then(() => {
      setOn(false);
      setHeard(true);
    });
  };
  useEffect(() => {
    const id = setTimeout(() => setHeard(true), 12000);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className={frame}>
      <div className="flex shrink-0 items-center gap-3 short:flex-col">
        <SpeakerButton onClick={read} accent={accent} label={listen} />
        {dots}
      </div>
      <div className="flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 rounded-[2.5rem] bg-white px-5 shadow-lg sm:gap-10 short:gap-3">
        {card.scene && (
          <span className="flex flex-wrap justify-center gap-3 leading-none" style={{ fontSize: "min(20vw, 17vh, 140px)" }} aria-hidden>
            {[...new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(card.scene)].map((g, i) => (
              <Icon3D key={i} e={g.segment} />
            ))}
          </span>
        )}
        <p className={`text-center leading-snug font-extrabold text-balance ${on ? "" : "text-slate-700"}`} style={{ fontSize: "min(10vw, 9vh, 68px)", color: on ? accent : undefined }}>
          {cap(card.text)}
        </p>
      </div>
      <GoButton
        accent={accent}
        reducedMotion={reducedMotion}
        ready={heard}
        onClick={() => {
          if (paused) return;
          playSfx("pop");
          next();
        }}
      />
    </div>
  );
}
