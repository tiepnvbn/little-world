"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gameTitle, getGame } from "@/game-engine/registry";
import { useI18n, useReducedMotion, useSettings } from "@/game-engine/settings";
import { playSfx, speak, speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { useMinuteClock } from "@/game-engine/session";
import { pickAlt, useTrip, type TripStop } from "@/game-engine/trip";
import { legOnMap, openMap, setCameFrom, takeChoice, useJourney } from "@/game-engine/journey";
import { useLegContext } from "@/game-engine/useLeg";
import { lessonState, openLesson, useRoadmap } from "@/services/parent/roadmap";
import { dayKey } from "@/services/parent/activity";
import { LESSON_COUNT, lessonPlace, lessonTopic } from "@/games/path/plan";
import { T } from "@/games/path/text";
import { JOURNEY, TRIP } from "@/services/comeback/lines";
import type { ThemeId } from "@/game-engine/themes";
import { AUTO_SECONDS, useCountdown } from "./countdown";
import { MyFriendFace } from "./Avatar";
import { Icon3D } from "./Icon3D";

type Point = readonly [x: number, y: number];

/** Where the stops stand, in % of the map: left to right on a wide screen, bottom to top on a tall one. */
export function layout(n: number, wide: boolean): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const along = n === 1 ? 0.5 : i / (n - 1);
    return wide ? [10.5 + along * 78.5, i % 2 ? 66 : 30] : [i % 2 ? 72 : 28, 88 - along * 80];
  });
}

/** A smooth road through the stops, coming in from one edge and leaving by the other. */
export function road(points: readonly Point[], wide: boolean): string {
  const a = points[0];
  const z = points[points.length - 1];
  const all: Point[] = wide ? [[-8, 45], ...points, [108, 50]] : [[50, 106], ...points, [50, -8]];
  let d = `M${all[0].join(" ")}`;
  for (let i = 1; i < all.length; i++) {
    const [px, py] = all[i - 1];
    const [x, y] = all[i];
    // Level at each stop: along the way on a wide map, upright on a tall one.
    d += wide ? ` C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}` : ` C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}`;
  }
  return a && z ? d : "";
}

/** The hills under the road, in the colours of the look that is on. */
const HILLS: Partial<Record<ThemeId, [string, string, string]>> = {
  space: ["#3A3D82", "#2E2F6B", "#8C8FD6"],
  christmas: ["#E3F1F6", "#D2E7EF", "#F3D9A6"],
  ocean: ["#BFE9E4", "#9ADBD6", "#F6E0B0"],
  tet: ["#D9EDB4", "#C4E29A", "#F6D9A8"],
};
const GREEN: [string, string, string] = ["#CDEBB8", "#B4DF9A", "#F6D9A8"];

function Land({ points, wide, colors, className }: { points: readonly Point[]; wide: boolean; colors: [string, string, string]; className: string }) {
  const d = road(points, wide);
  const line = { fill: "none", vectorEffect: "non-scaling-stroke", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 h-full w-full overflow-visible ${className}`} aria-hidden>
      <path d="M-20 14 Q20 -4 50 10 T120 6 V160 H-20 Z" fill={colors[0]} />
      <path d="M-20 70 Q26 54 56 72 T120 64 V160 H-20 Z" fill={colors[1]} />
      <path d={d} {...line} stroke="#fff" className="[stroke-width:38px] sm:[stroke-width:56px] short:[stroke-width:34px]" />
      <path d={d} {...line} stroke={colors[2]} className="[stroke-width:28px] sm:[stroke-width:44px] short:[stroke-width:25px]" />
      <path d={d} {...line} stroke="#fff" strokeWidth={4} strokeDasharray="4 16" />
    </svg>
  );
}

interface Spot {
  key: string;
  icon: string;
  label: string;
  state: "done" | "left" | "now" | "open" | "later";
  onTap: () => void;
}

/** One stop on the road. The one to play now is bigger, ringed and has the ▶. */
function Stop({ spot, wide, tall, badge, still }: { spot: Spot; wide: Point; tall: Point; badge: ReactNode; still: boolean }) {
  const { state } = spot;
  const now = state === "now";
  return (
    <li
      className="absolute top-(--ty) left-(--tx) w-0 landscape:top-(--wy) landscape:left-(--wx)"
      style={{ "--tx": `${tall[0]}%`, "--ty": `${tall[1]}%`, "--wx": `${wide[0]}%`, "--wy": `${wide[1]}%`, zIndex: now ? 10 : 1 } as CSSProperties}
    >
      <button
        type="button"
        onClick={spot.onTap}
        aria-current={now ? "step" : undefined}
        aria-label={spot.label}
        className={`kid-btn absolute grid -translate-1/2 place-items-center rounded-full shadow-lg [--d:min(10.5cqh,22cqw)] landscape:[--d:min(27cqh,12cqw)] ${
          now ? "size-[calc(var(--d)*1.3)] border-[6px] border-orange-400 bg-white sm:border-[9px]" : "size-(--d) border-4 border-white sm:border-[6px]"
        } ${state === "done" ? "bg-amber-200" : "bg-white"} ${now && !still ? "animate-glow" : ""}`}
      >
        <span className={`text-[calc(var(--d)*0.52)] leading-none ${now ? "scale-125" : state === "later" ? "opacity-50" : ""}`} aria-hidden>
          <Icon3D e={spot.icon} />
        </span>
        {(state === "done" || state === "left") && (
          <span className="absolute -right-[12%] -bottom-[8%] text-[calc(var(--d)*0.34)] leading-none drop-shadow" aria-hidden>
            <Icon3D e={state === "done" ? "⭐" : "👣"} />
          </span>
        )}
        {badge}
      </button>
      <span
        className={`map-label pointer-events-none absolute w-[42cqw] -translate-x-1/2 text-center leading-[1.05] font-extrabold [--d:min(10.5cqh,22cqw)] landscape:w-[17cqw] landscape:[--d:min(27cqh,12cqw)] ${
          now ? "top-[calc(var(--d)*0.65+10px)] text-[clamp(0.95rem,4.4cqw,1.7rem)] landscape:text-[clamp(0.9rem,2cqw,1.7rem)]" : "top-[calc(var(--d)*0.5+2px)] text-[clamp(0.8rem,3.6cqw,1.35rem)] landscape:text-[clamp(0.78rem,1.6cqw,1.35rem)]"
        }`}
        aria-hidden
      >
        {spot.label}
      </span>
    </li>
  );
}

/**
 * The home screen: one leg of the journey (journey.ts) as a road with stops. Only one
 * stop shines; tapping it shows its two games to choose from. For a child on the
 * twelve-week path the day's lesson is the first stop, on the same road.
 */
export function JourneyMap({ theme, auto, onAutoEnd }: { theme: ThemeId; auto: boolean; onAutoEnd: () => void }) {
  const childId = useSettings().child.id;
  const reduce = useReducedMotion();
  const router = useRouter();
  const { t, ui, lang } = useI18n();
  const context = useLegContext();
  const journey = useJourney(childId);
  const trip = legOnMap(useTrip(childId), journey);
  const roadmap = useRoadmap(childId);
  const minute = useMinuteClock();
  const [choice, setChoice] = useState(false);

  // Each time the map shows: a leg to walk, and past the stops already played.
  const latest = useRef(context);
  useEffect(() => {
    latest.current = context;
  });
  const ready = context != null;
  useEffect(() => {
    if (!latest.current) return;
    openMap(childId, latest.current);
    // The map is seen first, with the next stop shining; then its two games.
    const id = setTimeout(() => takeChoice() && setChoice(true), 700);
    return () => clearTimeout(id);
  }, [ready, childId, context?.age, context?.pack, context?.lang, journey.done]);

  const at = trip?.at ?? 0;
  const stop = trip?.stops[at];
  const finished = !!trip && at >= trip.stops.length;

  const lessonOn = !!context?.lesson && !!minute && roadmap.next <= LESSON_COUNT;
  const today = dayKey(new Date(minute * 60000));
  const lessonOpen = lessonOn && lessonState(roadmap, roadmap.next, today) === "open";
  const lesson = lessonOpen ? roadmap.next : Math.max(1, roadmap.next - 1);

  const play = (s: TripStop) => {
    unlockAudio();
    playSfx("whoosh");
    setCameFrom("/");
    setChoice(false);
    const g = getGame(s.id);
    if (g) void speakParts([...(at === 0 ? t.line(TRIP.start) : []), ...t.gameTitle(g)]);
    router.push(s.href);
  };
  const openStop = () => {
    if (!stop) return;
    if (!stop.alt) return play(stop);
    unlockAudio();
    playSfx("pop");
    setChoice(true);
  };
  const openGift = () => {
    unlockAudio();
    playSfx("tada");
    router.push("/trip");
  };
  const startLesson = () => {
    unlockAudio();
    if (!lessonOpen) {
      playSfx("tap");
      return router.push("/roadmap");
    }
    playSfx("whoosh");
    const step = openLesson(childId, lesson);
    // The first step opens with the lesson's own line.
    if (!step.href.includes("step=0")) void speak(T.start);
    router.push(step.href);
  };

  // Play-on (a parent's choice): the shining stop opens by itself when the app has just opened.
  const [left] = useCountdown(auto ? AUTO_SECONDS.open : null, () => {
    onAutoEnd();
    if (choice) return;
    if (lessonOpen) startLesson();
    else if (finished) openGift();
    else if (stop) play(stop);
  }, { holdWhileBusy: true });

  if (!trip || !minute) return <div className="flex-1" />;

  const spots: Spot[] = [];
  if (lessonOn) {
    const { week, day } = lessonPlace(lesson);
    spots.push({ key: "lesson", icon: "🎒", label: lessonOpen ? `Bài học: ${lessonTopic(lesson)}` : `Tuần ${week} · Ngày ${day}`, state: lessonOpen ? "now" : "done", onTap: startLesson });
  }
  trip.stops.forEach((s, i) => {
    const g = getGame(s.id)!;
    const past = i < at;
    spots.push({
      key: `${i}`,
      icon: g.icon,
      label: gameTitle(g, lang),
      // The lesson shines first, but the leg stays open: a child who does not feel like it plays on.
      state: past ? (trip.stars[i] > 0 ? "done" : "left") : i === at ? (lessonOpen ? "open" : "now") : "later",
      onTap: () => {
        if (i === at) return openStop();
        unlockAudio();
        if (past) return play(s);
        playSfx("tap");
        void speakParts(t.line(JOURNEY.wait));
      },
    });
  });
  spots.push({
    key: "gift",
    icon: "🎁",
    label: ui.gift,
    state: finished ? "now" : "later",
    onTap: () => {
      if (finished) return openGift();
      unlockAudio();
      playSfx("tap");
      void speakParts(t.line(JOURNEY.wait));
    },
  });

  const wide = layout(spots.length, true);
  const tall = layout(spots.length, false);
  const colors = HILLS[theme] ?? GREEN;
  return (
    <section aria-label={ui.leg(journey.done + 1)} className="relative min-h-0 flex-1 [container-type:size]">
      <Land points={tall} wide={false} colors={colors} className="landscape:hidden" />
      <Land points={wide} wide colors={colors} className="portrait:hidden" />
      <ol className="absolute inset-0">
        {spots.map((s, i) => (
          <Stop
            key={s.key}
            spot={s}
            wide={wide[i]}
            tall={tall[i]}
            still={reduce}
            badge={
              s.state === "now" && (
                <>
                  <span className="absolute -right-[18%] -bottom-[8%] grid size-[46%] place-items-center rounded-full border-4 border-white bg-orange-400 text-[calc(var(--d)*0.28)] leading-none font-black text-white shadow-md" aria-hidden>
                    {left ?? "▶"}
                  </span>
                  <span className="absolute -top-[22%] -left-[22%] size-[52%] drop-shadow-md" aria-hidden>
                    <MyFriendFace size={64} className="h-full w-full" />
                  </span>
                </>
              )
            }
          />
        ))}
      </ol>
      {choice && stop?.alt && (
        <Choice
          stop={stop}
          onPick={(other) => {
            if (other) pickAlt(childId, at);
            play(other ? { ...stop.alt! } : stop);
          }}
          onClose={() => setChoice(false)}
        />
      )}
    </section>
  );
}

/** The two games of a stop, big enough for any finger. Their names are read out. */
function Choice({ stop, onPick, onClose }: { stop: TripStop; onPick: (other: boolean) => void; onClose: () => void }) {
  const { t, ui, lang } = useI18n();
  const reduce = useReducedMotion();
  const games = [getGame(stop.id)!, getGame(stop.alt!.id)!];
  useEffect(() => {
    void speakParts([...t.line(JOURNEY.choose), ...games.flatMap((g) => t.gameTitle(g))]);
    // Once, when the choice opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal
      aria-label={ui.chooseGame}
      onClick={onClose}
    >
      <div className={`relative flex w-full max-w-3xl flex-col gap-4 rounded-[2rem] bg-white p-4 shadow-2xl sm:gap-6 sm:p-7 short:gap-3 ${reduce ? "" : "animate-bounce-in"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <h2 className="flex-1 text-2xl font-extrabold text-slate-700 sm:text-4xl">{ui.chooseGame}</h2>
          <button
            type="button"
            aria-label={ui.close}
            onClick={() => {
              playSfx("tap");
              stopSpeech();
              onClose();
            }}
            className="kid-btn grid size-12 shrink-0 place-items-center rounded-full bg-slate-100 text-2xl"
          >
            <Icon3D e="✖️" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-6">
          {games.map((g, i) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onPick(i === 1)}
              className="kid-card @container flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-[1.75rem] border-4 border-white px-2 shadow-lg ring-4 ring-slate-100 sm:aspect-square short:aspect-[2/1] short:flex-row"
              style={{ background: g.theme.bg }}
            >
              <span className="text-[45cqw] leading-none drop-shadow-sm short:text-[25cqw]" aria-hidden>
                <Icon3D e={g.icon} />
              </span>
              <span className="text-center text-[clamp(1.1rem,11cqw,2rem)] leading-tight font-extrabold text-slate-700 short:text-xl">{gameTitle(g, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
