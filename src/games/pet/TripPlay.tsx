"use client";

import { useEffect, useRef, useState } from "react";
import { playSfx, stopSpeech } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import { Confetti } from "@/components/kids-ui/Confetti";
import type { PetKind } from "@/services/comeback/companion";
import type { Line } from "@/voice/lines";
import { Bubble, Friend, useTell, useTimers } from "./kit";
import { PetFigure } from "./PetFigure";
import { TripHelp } from "./TripHelp";
import { ROAD, type Trip } from "./trips";

/** Where the front ground starts, in % from the top: the beach and the pond need room to play on. */
const SHORE: Partial<Record<Trip["id"], number>> = { yellow: 46, green: 36 };

/** Sky and two hills of each place. */
const LOOK: Record<Trip["id"], { sky: string; far: string; near: string }> = {
  red: { sky: "linear-gradient(#BDE8FF, #F1FAFF)", far: "#B6E39F", near: "#86CC74" },
  orange: { sky: "linear-gradient(#FFE3B8, #FFF6E3)", far: "#F0B565", near: "#D98F45" },
  yellow: { sky: "linear-gradient(#9FE0FF, #E4F8FF)", far: "#57BDE8", near: "#F6D999" },
  green: { sky: "linear-gradient(#C6F0E4, #EFFBF4)", far: "#9AD8A0", near: "#6EC5DE" },
  blue: { sky: "linear-gradient(#79C7FA, #DDF3FF)", far: "#F2FAFF", near: "#FFFFFF" },
  indigo: { sky: "linear-gradient(#1C2560, #4650A5)", far: "#2E3A7C", near: "#263069" },
  violet: { sky: "linear-gradient(#FBD9EE, #FFF4FA)", far: "#CDB4F0", near: "#93CF86" },
};

const PUDDLES = 2;

function Place({ trip, road }: { trip: Trip; road: boolean }) {
  const l = LOOK[trip.id];
  // The orchard's trees stand behind the apples, so the fruit hangs in the leaves.
  const shore = road ? undefined : SHORE[trip.id];
  const orchard = trip.id === "red" && !road;
  return (
    <div className="absolute inset-0" style={{ background: l.sky }} aria-hidden>
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full" style={{ height: `${shore ? 114 - shore : 62}%` }}>
        <path d="M0 14 C14 2 28 4 42 12 C56 20 70 2 100 10 V60 H0 Z" fill={l.far} />
        {orchard && <path d="M22 0 H26 V44 H22 Z M50 0 H54 V44 H50 Z M75 0 H79 V44 H75 Z" fill="#9A6A3C" />}
        {!shore && <path d="M0 34 C20 26 44 32 60 33 C78 34 90 28 100 31 V60 H0 Z" fill={l.near} />}
      </svg>
      {shore && (
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full" style={{ height: `${100 - shore}%` }}>
          <path d="M0 6 C20 0 44 4 60 5 C78 6 90 1 100 3 V60 H0 Z" fill={l.near} />
        </svg>
      )}
      {orchard && (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-[14%] h-[42%] w-full">
          <g fill="#4FAE5B">
            <ellipse cx="22" cy="21" rx="21" ry="17" />
            <ellipse cx="51" cy="18" rx="22" ry="17" />
            <ellipse cx="79" cy="21" rx="20" ry="17" />
          </g>
          <g fill="#66C36E">
            <ellipse cx="18" cy="15" rx="12" ry="8" />
            <ellipse cx="47" cy="12" rx="13" ry="8" />
            <ellipse cx="75" cy="15" rx="12" ry="8" />
          </g>
        </svg>
      )}
      {trip.id === "indigo" && (
        <span className="absolute top-[12%] right-[8%] text-6xl opacity-80">
          <Icon3D e="🌙" />
        </span>
      )}
    </div>
  );
}

type Step = "road" | "meet" | "help" | "found";

/** One trip: jump the puddles on the way, meet the friend, help, and get a colour. */
export function TripPlay({ trip, kind, stage, isNew, reduce, onFound, onHome }: { trip: Trip; kind: PetKind; stage: number; isNew: boolean; reduce: boolean; onFound: () => void; onHome: () => void }) {
  const { lang } = useI18n();
  const tell = useTell();
  const after = useTimers();
  const [step, setStep] = useState<Step>("road");
  const [said, setSaid] = useState<Line>(ROAD.go);
  /** Puddles jumped, whether one is in front of the pet, and whether it is in the air. */
  const [road, setRoad] = useState({ jumped: 0, at: false, up: false });
  const open = useRef(true);

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
      stopSpeech();
    };
  }, []);

  const say = (l: Line, then?: () => void) => {
    setSaid(l);
    void tell(l).then(() => open.current && then?.());
  };

  useEffect(() => {
    void tell(ROAD.go);
    after(1500, () => setRoad((r) => ({ ...r, at: true })));
    // Once, when the trip starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const meet = () => {
    setStep("meet");
    playSfx("snap");
    // The child may start helping while the friend is still being introduced.
    after(900, () => setStep("help"));
    say(trip.ask);
  };

  const jump = () => {
    if (step !== "road" || !road.at || road.up) return;
    playSfx("whoosh");
    const jumped = road.jumped + 1;
    setRoad({ jumped, at: true, up: true });
    after(800, () => setRoad({ jumped, at: false, up: false }));
    if (jumped < PUDDLES) after(2100, () => setRoad({ jumped, at: true, up: false }));
    else after(1900, meet);
  };

  const helped = () => {
    setStep("found");
    onFound();
    playSfx("tada");
    say(trip.found);
  };

  const pet = (pose: "walk" | "idle" | "happy") => <PetFigure kind={kind} stage={stage} pose={pose} className="w-full" />;
  const walking = step === "road" && !road.at;
  const done = step === "found";

  return (
    <div className="fixed inset-0 z-40 overflow-hidden select-none" role="dialog" aria-label={lang === "en" ? trip.place.en : trip.place.vi}>
      <Place trip={trip} road={step === "road"} />

      {step === "road" && (
        <>
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[24%] w-full" aria-hidden>
            <path d="M0 4 Q50 0 100 4 V20 H0 Z" fill="#E8CFA0" />
          </svg>
          {/* The puddle slides in, waits, and slides away under the jumping pet. */}
          <svg
            key={road.jumped - (road.up ? 1 : 0)}
            viewBox="0 0 120 30"
            className="absolute bottom-[9%] w-[max(24cqmin,7rem)] transition-[left] ease-linear"
            style={{ left: road.up ? "12%" : road.at ? "52%" : "115%", transitionDuration: road.up ? "800ms" : "900ms" }}
            aria-hidden
          >
            <ellipse cx="60" cy="16" rx="58" ry="13" fill="#5DB7EA" />
            <ellipse cx="50" cy="12" rx="30" ry="5" fill="#A6DBF7" />
          </svg>
          <button type="button" onClick={jump} aria-label={lang === "en" ? "Jump" : "Nhảy"} className="absolute inset-0">
            <span className={`absolute bottom-[12%] left-[30%] block w-[max(30cqmin,8.5rem)] -translate-x-1/2 ${road.up ? "pet-hop-over" : walking ? "pet-trot" : ""}`}>
              {road.at && !road.up && <span className="pet-glow absolute -top-12 left-1/2 -ml-6 text-5xl"><Icon3D e="👆" /></span>}
              {pet(road.up ? "happy" : walking ? "walk" : "idle")}
            </span>
          </button>
        </>
      )}

      {step !== "road" && (
        <>
          {trip.id === "green" ? (
            // The far bank, where the frog waits, and the near one.
            <>
              <span className="absolute top-[45%] right-0 h-[17%] w-[36%] rounded-l-full bg-[#7CC46F]" aria-hidden />
              <span className="absolute -bottom-[8%] -left-[8%] h-[24%] w-[34%] rounded-full bg-[#7CC46F]" aria-hidden />
            </>
          ) : null}
          {step === "help" && <TripHelp help={trip.help} onDone={helped} pet={pet("idle")} />}
          {!(trip.help === "hop" && step === "help") && (
            <span className={`pointer-events-none absolute block ${trip.help === "hop" ? "bottom-[38%] left-[73%]" : "bottom-[3%] left-[18%]"} w-[max(24cqmin,6.5rem)] -translate-x-1/2 ${done && !reduce ? "pet-dance" : ""}`}>{pet(done ? "happy" : "idle")}</span>
          )}
          <Friend
            e={trip.friend}
            sad={!done}
            pose={done ? "dance" : "idle"}
            reduce={reduce}
            className={`pointer-events-none absolute w-[max(17cqmin,4.5rem)] -translate-x-1/2 ${trip.id === "green" ? "bottom-[46%] left-[88%] w-[max(14cqmin,3.8rem)]" : "bottom-[4%] left-[83%]"}`}
          />
        </>
      )}

      {done && (
        <>
          {!reduce && <Confetti count={24} />}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 pt-16 short:gap-3">
            <span className="pet-glow block size-[34cqmin] max-h-60 max-w-60 min-h-28 min-w-28" aria-hidden>
              <svg viewBox="0 0 100 100" className="drop-shadow-xl">
                <path d="M50 6 C60 26 84 40 84 62 A34 34 0 0 1 16 62 C16 40 40 26 50 6 Z" fill={trip.hex} stroke="#fff" strokeWidth="5" />
                <ellipse cx="36" cy="60" rx="6" ry="13" fill="#fff" opacity="0.55" transform="rotate(14 36 60)" />
              </svg>
            </span>
            <button
              type="button"
              onClick={() => {
                playSfx("pop");
                onHome();
              }}
              className="kid-btn flex items-center gap-3 rounded-full border-4 border-white bg-emerald-500 px-7 py-3 text-2xl font-extrabold text-white shadow-xl sm:text-3xl"
            >
              <Icon3D e={isNew ? "🌈" : "🏡"} />
              {isNew ? (lang === "en" ? "Paint the rainbow" : "Tô cầu vồng") : lang === "en" ? "Go home" : "Về nhà"}
            </button>
          </div>
        </>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-center gap-3 px-3 pt-3 pl-20 sm:pl-24">
        <Bubble>{lang === "en" ? said.en : said.vi}</Bubble>
      </div>
      <button
        type="button"
        onClick={() => {
          playSfx("tap");
          onHome();
        }}
        aria-label={lang === "en" ? "Go home" : "Về nhà"}
        className="kid-btn absolute top-3 left-3 grid size-14 place-items-center rounded-full bg-white text-2xl shadow-md sm:size-16 sm:text-3xl"
      >
        <Icon3D e="🏡" />
      </button>
    </div>
  );
}
