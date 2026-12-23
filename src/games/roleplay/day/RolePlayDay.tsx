"use client";

import { buildKidFigure, freeSpot } from "@/games/dressup/kidFigure";
import { kidLook, myFriendId } from "../avatar";
import { MyFriendFace } from "@/components/kids-ui/Avatar";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { playSfx, speakParts, type SpeechPart } from "@/game-engine/audio";
import { getSettings, useI18n } from "@/game-engine/settings";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { DOLLHOUSE_VIEW } from "@/games/vocab/SceneLesson";
import { TapScene, type TapModel, type TapSceneHandle } from "@/games/vocab/TapScene";
import { HINT_AFTER } from "@/games/vocab/findLogic";
import { dayStars, scriptWord, stepsFor, type DayReply, type DayScript } from "./script";
import { Icon3D } from "@/components/kids-ui/Icon3D";

type Phase = "morning" | "steps" | "night" | "done";

interface Saved {
  v: 1;
  step: number;
  mistakes: number;
}

function savedStep(x: unknown, len: number): Saved | null {
  const s = x as Saved | null;
  return s && s.v === 1 && typeof s.step === "number" && s.step >= 0 && s.step < len ? s : null;
}


/** The child's figure in the rooms: about as tall as a door handle is high, turned towards the viewer. */
const KID_SCALE = 0.26;
const KID_FACING = -0.3;
/**
 * A role-play day (see day/script.ts): the grown-up (in English, a female
 * voice) talks the child through the day in the 3D places. Say hello, then
 * tap what is asked for, place by place, and say goodbye at the end.
 */
export function RolePlayDay({
  script,
  builders,
  intro,
  game: { age, paused, savedState, api, reducedMotion },
}: {
  script: DayScript;
  /** One stable scene builder per place id. */
  builders: Record<string, () => TapModel>;
  intro: SpeechPart[];
  game: GameProps;
}) {
  const { t, ui, mode } = useI18n();
  // The child's own dressed friend stands in every place of the day.
  const scenes = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(builders).map(([id, build]) => [
          id,
          () => {
            const model = build();
            const kid = buildKidFigure(kidLook(myFriendId()), KID_SCALE);
            kid.position.copy(freeSpot(model.root));
            kid.rotation.y = KID_FACING;
            model.root.add(kid);
            return model;
          },
        ]),
      ),
    [builders],
  );
  const steps = useMemo(() => stepsFor(script, age), [script, age]);
  const resume = useMemo(() => savedStep(savedState, steps.length), [savedState, steps.length]);
  const [phase, setPhase] = useState<Phase>(resume ? "steps" : "morning");
  const [index, setIndex] = useState(resume?.step ?? 0);
  const [mistakes, setMistakes] = useState(resume?.mistakes ?? 0);
  const [misses, setMisses] = useState(0);
  const [replies, setReplies] = useState<"morning" | "night" | null>(null);
  const [shown, setShown] = useState<{ word: string; ok: boolean } | null>(null);
  const [line, setLine] = useState<{ en: string; vi?: string } | null>(null);
  const scene = useRef<TapSceneHandle>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  const timers = usePausableTimers(paused);
  const step = steps[Math.min(index, steps.length - 1)];
  const room = script.places.find((r) => r.id === step.room)!;
  const showMeaning = mode !== "en";
  const kidVoice = () => getSettings().voiceGender;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /** Speaks, then tells whether the game is still open. Never waits more than 10 s (e.g. audio blocked). */
  const say = (parts: SpeechPart[]) =>
    Promise.race([speakParts(parts), new Promise<void>((r) => setTimeout(r, 10000))]).then(() => alive.current);

  const ask = (i: number) => {
    const s = steps[i];
    setLine({ en: s.en, vi: s.vi });
    // Paused: the line is asked again on resume.
    if (!pausedRef.current) void say(t.dayStep(s, scriptWord(script, s.word)));
  };

  // Opening, and again after a pause: say where we are.
  useEffect(() => {
    if (paused) return;
    let stopped = false;
    const timer = setTimeout(async () => {
      if (phase === "morning" && !replies) {
        if (!(await say(intro)) || stopped) return;
        setLine({ en: script.hello });
        if (!(await say(t.guide(script.hello))) || stopped) return;
        setReplies("morning");
      } else if (phase === "steps") {
        ask(index);
      }
    }, 400);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // Only when opened or resumed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const reply = async (r: DayReply) => {
    if (busy.current || paused || !replies) return;
    busy.current = true;
    playSfx("tap");
    const which = replies;
    setReplies(null);
    setLine({ en: r.text });
    api.correct({ reply: r.id });
    const ok = await say(t.kidSays(r.text, kidVoice()));
    busy.current = false;
    if (!ok) return;
    if (which === "morning") {
      setPhase("steps");
      setIndex(0);
      ask(0);
    } else {
      setPhase("done");
      api.clearState();
      api.complete({ stars: dayStars(mistakes) });
    }
  };

  const tap = (part: string) => {
    if (busy.current || paused || phase !== "steps") return;
    const tapped = room.words.find((w) => w.id === part);
    if (!tapped) return;
    if (part === step.word) {
      busy.current = true;
      setShown({ word: mode === "vi" ? tapped.vi : tapped.en, ok: true });
      api.correct({ word: part, step: step.id });
      void say(t.vocabFound(tapped)).then((ok) => {
        if (!ok) return;
        timers.schedule(async () => {
          busy.current = false;
          setShown(null);
          setMisses(0);
          const next = index + 1;
          api.levelComplete(next);
          if (next >= steps.length) {
            setPhase("night");
            setLine({ en: script.bye });
            playSfx("tada");
            if (!(await say(t.guide(script.bye)))) return;
            setReplies("night");
            return;
          }
          if (steps[next].room !== step.room) playSfx("whoosh");
          setIndex(next);
          api.saveState({ v: 1, step: next, mistakes } satisfies Saved);
          ask(next);
        }, 500);
      });
    } else {
      setShown({ word: mode === "vi" ? tapped.vi : tapped.en, ok: false });
      setMistakes((m) => m + 1);
      api.incorrect({ word: part, expected: step.word });
      void say(t.vocabNotThis(tapped));
      const m = misses + 1;
      setMisses(m);
      if (m >= HINT_AFTER) timers.schedule(() => scene.current?.show(step.word, true), 1400);
    }
  };

  const target = scriptWord(script, step.word);
  const dots = steps.length;
  const doneDots = phase === "morning" ? 0 : phase === "steps" ? index : dots;

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:gap-3 sm:px-4 sm:pb-4 short:flex-row short:gap-3">
      <div className="flex w-full max-w-4xl shrink-0 flex-col gap-2 short:w-48 short:self-stretch">
        <div className="flex min-h-16 items-center gap-3 rounded-3xl bg-white px-3 py-2 shadow-md short:flex-col short:py-3">
          <button
            type="button"
            aria-label={ui.listen}
            onClick={() => (phase === "steps" ? ask(index) : line && void say(t.guide(phase === "night" ? script.bye : script.hello)))}
            className="kid-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pink-100 text-3xl shadow-sm sm:h-14 sm:w-14"
          >
            {script.guide}
          </button>
          <span className="min-w-0 flex-1 text-center" aria-live="polite">
            {line && (
              <>
                <span className="block text-lg leading-tight font-extrabold text-slate-700 sm:text-2xl short:text-base">{line.en}</span>
                {showMeaning && line.vi && <span className="block text-sm font-bold text-slate-500 sm:text-base short:text-xs">{line.vi}</span>}
              </>
            )}
          </span>
          <span className="flex shrink-0 gap-1" aria-label={`${doneDots}/${dots}`}>
            {Array.from({ length: dots }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full ${i < doneDots ? "bg-pink-400" : "bg-slate-200"}`} />
            ))}
          </span>
        </div>
        <div className="flex items-center justify-center gap-2 text-base font-extrabold text-slate-600 sm:text-lg short:text-sm">
          <span aria-hidden><Icon3D e={room.emoji} /></span>
          <span>{showMeaning ? room.name.vi : room.name.en}</span>
          {phase === "steps" && shown?.ok && (
            <span className="rounded-full bg-green-100 px-3 py-0.5 text-green-700">
              ✓ {target.en}
            </span>
          )}
        </div>
      </div>
      <TapScene
          ref={scene}
          build={scenes[room.id]}
          view={DOLLHOUSE_VIEW}
          word={shown?.word ?? null}
          paused={paused}
          reducedMotion={reducedMotion}
          labels={ui}
          onPart={tap}
        >
          {replies && (
            <div className="absolute inset-x-0 bottom-16 z-10 flex flex-wrap items-center justify-center gap-3 px-3">
              <MyFriendFace size={64} className="size-14 drop-shadow sm:size-16" />
              {script.replies[replies === "morning" ? "hello" : "bye"].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => void reply(r)}
                  className={`kid-btn flex items-center gap-2 rounded-full border-4 border-white bg-pink-50 px-5 py-3 text-lg font-extrabold text-slate-700 shadow-lg sm:text-2xl ${
                    reducedMotion ? "" : "animate-bounce-in"
                  }`}
                >
                  <span aria-hidden><Icon3D e={r.emoji} /></span>
                  {r.text}
                </button>
              ))}
            </div>
          )}
        </TapScene>
    </div>
  );
}
