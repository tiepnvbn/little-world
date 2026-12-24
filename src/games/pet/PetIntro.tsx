"use client";

import { useEffect, useRef, useState } from "react";
import { playClip, playSfx } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { PETS, type PetKind } from "@/services/comeback/companion";
import { PET } from "@/services/comeback/lines";
import type { Line } from "@/voice/lines";
import { Bubble, useTell } from "./kit";
import { PetFigure } from "./PetFigure";
import { Yard, YARD_BG } from "./Yard";
import { TRIPS } from "./trips";

type Page = "rainbow" | "wind" | "box" | "choose" | "promise";
const SAY: Record<Page, Line> = { rainbow: PET.story1, wind: PET.story2, box: PET.story3, choose: PET.choose, promise: PET.story4 };
const KNOCKS = 3;

/**
 * How it all began: the wind blew the rainbow's colours away, and a box with a
 * baby pet stands at the door. A child who already has a pet hears the story
 * without the box.
 */
export function PetIntro({ pet, reduce, onChoose, onDone }: { pet: PetKind | null; reduce: boolean; onChoose: (k: PetKind) => void; onDone: () => void }) {
  const { lang } = useI18n();
  const tell = useTell();
  // The box is skipped for a child who came in with a pet; the pet chosen here does not count.
  const [had] = useState(pet != null);
  const [page, setPage] = useState<Page>("rainbow");
  const [knocks, setKnocks] = useState(0);
  const live = useRef(page);

  const go = (p: Page) => {
    live.current = p;
    setPage(p);
  };
  const next = () => {
    if (page === "rainbow") go("wind");
    else if (page === "wind") go(had ? "promise" : "box");
    else if (page === "promise") onDone();
  };

  useEffect(() => {
    let here = true;
    const id = setTimeout(() => {
      if (page === "wind") playSfx("whoosh");
      void tell(SAY[page], 3200).then(() => {
        // The story turns its own pages; the box and the choice wait for the child.
        if (!here || live.current !== page) return;
        if (page === "rainbow") go("wind");
        else if (page === "wind") go(had ? "promise" : "box");
      });
    }, 350);
    return () => {
      here = false;
      clearTimeout(id);
    };
  }, [page, tell, had]);

  const knock = () => {
    const n = knocks + 1;
    setKnocks(n);
    playSfx(n < KNOCKS ? "pop" : "tada");
    if (n >= KNOCKS) go("choose");
  };

  const windy = page === "wind";
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center gap-4 overflow-hidden px-4 pt-4 pb-6" style={{ background: YARD_BG }}>
      <Yard colours={[]} whole={page === "rainbow"} party={false} reduce={reduce} onFriend={() => {}} />
      <Bubble>{lang === "en" ? SAY[page].en : SAY[page].vi}</Bubble>

      {windy &&
        TRIPS.map((t, i) => (
          <span
            key={t.id}
            className="pet-blown absolute top-[38%] block size-10 rounded-full rounded-tl-none sm:size-14"
            style={{ left: `${22 + i * 8}%`, background: t.hex, animationDelay: `${i * 0.18}s` }}
            aria-hidden
          />
        ))}

      {page === "box" && (
        <button type="button" onClick={knock} aria-label={lang === "en" ? "Open the box" : "Mở hộp"} className="absolute bottom-[14%] left-1/2 w-[max(46cqmin,12rem)] max-w-80 -translate-x-1/2">
          <span key={knocks} className={`block ${reduce ? "" : "animate-shake"}`}>
            <svg viewBox="0 0 160 140" className="w-full overflow-visible" aria-hidden>
              <rect x="18" y="46" width="124" height="88" rx="8" fill="#D9A566" />
              <rect x="18" y="46" width="124" height="88" rx="8" fill="none" stroke="#A8753A" strokeWidth="4" />
              <g style={{ transform: `rotate(${-knocks * 9}deg)`, transformOrigin: "16px 46px" }} className="transition-transform">
                <rect x="10" y="28" width="140" height="24" rx="7" fill="#EBC08A" stroke="#A8753A" strokeWidth="4" />
              </g>
              <circle cx="56" cy="88" r="9" fill="#4A2C12" />
              <circle cx="104" cy="88" r="9" fill="#4A2C12" />
              <circle cx="59" cy="85" r="3" fill="#fff" />
              <circle cx="107" cy="85" r="3" fill="#fff" />
              <path d="M80 122 c-14 -9 -12 -20 -5 -20 q4 0 5 5 q1 -5 5 -5 c7 0 9 11 -5 20" fill="#EF5A6F" />
            </svg>
          </span>
        </button>
      )}

      {page === "choose" && (
        <ul className="relative my-auto grid w-full max-w-3xl grid-cols-3 gap-3 sm:gap-6">
          {(Object.keys(PETS) as PetKind[]).map((k) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => {
                  playSfx("tada");
                  void playClip(PETS[k].sound);
                  onChoose(k);
                  go("promise");
                }}
                className="kid-btn flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-white bg-white/90 shadow-lg short:mx-auto short:h-44 short:w-auto"
              >
                <PetFigure kind={k} stage={0} pose="idle" className="w-4/5" />
                <span className="text-lg font-extrabold text-slate-700 sm:text-2xl">{lang === "en" ? PETS[k].en : PETS[k].vi}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {page === "promise" && pet && <PetFigure kind={pet} stage={0} pose="happy" className="absolute bottom-[14%] left-1/2 w-[max(44cqmin,11rem)] max-w-80 -translate-x-1/2" />}

      {(page === "rainbow" || windy || page === "promise") && (
        <button
          type="button"
          onClick={() => {
            playSfx("tap");
            next();
          }}
          aria-label={lang === "en" ? "Next" : "Tiếp"}
          className="kid-btn absolute right-4 bottom-4 grid size-18 place-items-center rounded-full border-4 border-white bg-emerald-500 shadow-xl sm:right-8 sm:bottom-8 sm:size-24"
        >
          <svg viewBox="0 0 24 24" className="w-1/2" aria-hidden>
            <path d="M7 4 L20 12 L7 20 Z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
