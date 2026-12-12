"use client";

import Link from "next/link";
import { Mascot } from "./Mascot";
import { Confetti } from "./Confetti";
import type { UiStrings } from "@/i18n/ui";

export function Celebration({
  stars,
  accent,
  reducedMotion,
  onReplay,
  ui,
}: {
  stars: number;
  accent: string;
  reducedMotion: boolean;
  onReplay: () => void;
  ui: UiStrings;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-white/85 backdrop-blur-sm short:flex-row short:gap-10"
      role="dialog"
      aria-label={ui.great}
    >
      {!reducedMotion && <Confetti />}
      <Mascot size={150} mood="cheer" className={`short:h-28 short:w-28 ${reducedMotion ? "" : "animate-bob"}`} />
      <div className="flex flex-col items-center gap-5 short:gap-3">
      <p className="text-4xl font-extrabold text-slate-700">{ui.great}</p>
      <div className="flex gap-2 text-6xl short:text-5xl" aria-label={ui.stars(stars)}>
        {[1, 2, 3].map((i) => (
          <span key={i} className={i <= stars ? (reducedMotion ? "" : "animate-pop") : "opacity-25 grayscale"}>
            ⭐
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-6 short:mt-0">
        <button
          type="button"
          onClick={onReplay}
          aria-label={ui.replay}
          className="kid-btn grid h-28 w-28 place-items-center rounded-full text-5xl text-white shadow-lg short:h-20 short:w-20 short:text-4xl"
          style={{ background: accent }}
        >
          🔁
        </button>
        <Link
          href="/"
          aria-label={ui.home}
          className="kid-btn grid h-28 w-28 place-items-center rounded-full bg-white text-5xl shadow-lg short:h-20 short:w-20 short:text-4xl"
        >
          🏠
        </Link>
      </div>
      </div>
    </div>
  );
}
