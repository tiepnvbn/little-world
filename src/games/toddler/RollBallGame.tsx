"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { GameProps, PlayLevel } from "@/game-engine/types";
import { usePausableTimers } from "@/game-engine/lifecycle";
import { useRoundGame } from "@/game-engine/useRoundGame";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Critter, type Species } from "@/games/episodes/Critter";
import { starsFor } from "@/games/animal-sounds/logic";
import { ballFriend, ballLands, ballRounds, BALL_TEXT, catchReach, standX, type BallRound } from "./data";
import { Shell } from "./Shell";

const ACCENT = "#F97316";
const ROLL_MS = 750;
/** A push shorter than this is a tap. */
const PUSH_PX = 14;

/** Lăn bóng cho bạn: push the ball up the grass to a friend, who rolls it back. */
export default function RollBallGame({ age, paused, savedState, api, reducedMotion }: GameProps) {
  const { round, index, total, done, next, addMistake } = useRoundGame({ build: (asked) => ballRounds(age, Math.random, asked), keysOf: (r) => r.friend, savedState, api, starsFor });
  return (
    <Shell total={total} index={index} accent={ACCENT} ask={ballFriend(round.friend).ask} quiet={paused || done}>
      <Field key={index} round={round} level={age} paused={paused} still={reducedMotion} api={api} onMiss={addMistake} onDone={next} />
    </Shell>
  );
}

interface FieldProps {
  round: BallRound;
  level: PlayLevel;
  paused: boolean;
  still: boolean;
  api: GameProps["api"];
  onMiss: () => void;
  onDone: () => void;
}

function Field({ round, level, paused, still, api, onMiss, onDone }: FieldProps) {
  const { t, lang } = useI18n();
  const timers = usePausableTimers(paused);
  const box = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 0, h: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0, turn: 0, slide: false });
  const [rolling, setRolling] = useState(false);
  const [caught, setCaught] = useState<Species | null>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setDim({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ball = Math.max(76, Math.min(130, dim.w * 0.26, dim.h * 0.26));
  const friendH = Math.min(dim.h * 0.46, 250, (dim.w * 0.34 * 140) / 100);
  /** How far the ball travels up to the friends' feet. */
  const far = Math.max(1, dim.h - ball - friendH * 0.8);

  const roll = (push: { dx: number; dy: number }, to?: Species) => {
    if (paused || rolling) return;
    const got = to ?? ballLands(push, far, dim.w, round.stand, catchReach(level));
    const spot = round.stand.find((s) => s.id === got);
    const edge = dim.w / 2 - ball / 2;
    const x = spot ? (standX(spot.at) - 0.5) * dim.w : Math.max(-edge, Math.min(edge, (push.dx / -push.dy) * far));
    setRolling(true);
    setPos({ x, y: -far, turn: 540, slide: true });
    playSfx("whoosh");
    const back = () => setPos({ x: 0, y: 0, turn: 0, slide: true });
    timers.schedule(() => {
      if (got === round.friend) {
        setCaught(got);
        api.correct({ friend: got });
        timers.afterSpeech(
          speakParts(t.line(ballFriend(got).caught)),
          () => {
            back();
            playSfx("whoosh");
            timers.schedule(onDone, ROLL_MS + 150);
          },
          1400,
        );
        return;
      }
      onMiss();
      api.incorrect({ friend: got, expected: round.friend });
      const said = speakParts(t.line(got ? BALL_TEXT.other : BALL_TEXT.missed));
      back();
      timers.afterSpeech(said, () => setRolling(false), ROLL_MS, { gap: 0 });
    }, ROLL_MS);
  };

  const up = (e: PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    const push = { dx: e.clientX - s.x, dy: e.clientY - s.y };
    if (push.dy < -PUSH_PX) return roll(push);
    setPos({ x: 0, y: 0, turn: 0, slide: true });
    // The youngest may simply touch the ball; later a child aims it.
    if (level <= 2 && !paused && !rolling) return roll({ dx: 0, dy: -1 });
    if (!paused && !rolling) void speakParts(t.line(BALL_TEXT.how));
  };

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden rounded-[2rem] bg-gradient-to-b from-lime-200 to-green-400">
      {dim.w > 0 && (
        <>
          {round.stand.map(({ id, at }) => (
            <button
              key={id}
              type="button"
              onClick={() => roll({ dx: 0, dy: -1 }, id)}
              aria-label={lang === "en" ? ballFriend(id).name.en : ballFriend(id).name.vi}
              className="absolute -translate-x-1/2"
              // Room above for the rabbit's ears.
              style={{ top: friendH * 0.09, left: `${standX(at) * 100}%`, height: friendH, width: (friendH * 100) / 140 }}
            >
              <Critter species={id} pose={caught === id ? "dance" : id === round.friend ? "wave" : "idle"} mood={caught === id ? "cheer" : "happy"} reducedMotion={still} />
            </button>
          ))}
          <div
            role="button"
            tabIndex={0}
            aria-label={lang === "en" ? "Ball" : "Quả bóng"}
            className="absolute bottom-3 left-1/2 cursor-grab touch-none select-none"
            style={{
              width: ball,
              height: ball,
              marginLeft: -ball / 2,
              transform: `translate(${pos.x}px, ${pos.y}px)`,
              transition: pos.slide ? `transform ${ROLL_MS}ms ease-out` : "none",
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              roll({ dx: 0, dy: -1 }, round.friend);
            }}
            onPointerDown={(e) => {
              if (paused || rolling) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
              playSfx("tap");
            }}
            onPointerMove={(e) => {
              const s = start.current;
              if (s?.id === e.pointerId) setPos({ x: e.clientX - s.x, y: Math.min(0, e.clientY - s.y), turn: 0, slide: false });
            }}
            onPointerUp={up}
            onPointerCancel={() => {
              start.current = null;
              setPos({ x: 0, y: 0, turn: 0, slide: true });
            }}
          >
            <svg viewBox="0 0 100 100" className="block h-full w-full" style={{ transform: `rotate(${pos.turn}deg)`, transition: pos.slide ? `transform ${ROLL_MS}ms ease-out` : "none" }} aria-hidden>
              <circle cx="50" cy="50" r="47" fill="#FF5A5F" />
              <path d="M50 3 A47 47 0 0 1 97 50 Q66 58 50 50 Q42 30 50 3 Z" fill="#FFD23F" />
              <path d="M50 97 A47 47 0 0 1 3 50 Q34 42 50 50 Q58 70 50 97 Z" fill="#4FB3FF" />
              <circle cx="50" cy="50" r="10" fill="#fff" />
              <circle cx="50" cy="50" r="47" fill="none" stroke="#00000022" strokeWidth="3" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
