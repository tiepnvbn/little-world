"use client";

import { useI18n } from "@/game-engine/settings";
import { Icon3D } from "@/components/kids-ui/Icon3D";
import type { RainbowColour } from "@/services/comeback/companion";
import { Friend } from "./kit";
import { TRIPS } from "./trips";

/** Where to go: the place of the next colour shines, places already visited show the friend who lives there. */
export function TripMap({ colours, next, reduce, onPick, onLater, onClose }: { colours: readonly RainbowColour[]; next: RainbowColour | null; reduce: boolean; onPick: (id: RainbowColour) => void; onLater: () => void; onClose: () => void }) {
  const { lang } = useI18n();
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#E8F7EC] to-[#FFF3D6] p-4 short:p-2" role="dialog" aria-label={lang === "en" ? "Where to go" : "Đi đâu nào"}>
      <button type="button" onClick={onClose} aria-label={lang === "en" ? "Go home" : "Về nhà"} className="kid-btn absolute top-3 left-3 grid size-14 place-items-center rounded-full bg-white text-2xl shadow-md sm:size-16 sm:text-3xl">
        <Icon3D e="🏡" />
      </button>
      <ol className="flex max-w-4xl flex-wrap items-start justify-center gap-x-4 gap-y-3 pt-12 sm:gap-x-8 sm:gap-y-8 short:max-w-[84vw] short:gap-x-5 short:gap-y-1 short:pt-0">
        {TRIPS.map((t) => {
          const been = colours.includes(t.id);
          const now = next === t.id;
          return (
            <li key={t.id}>
              <button type="button" onClick={() => (been || now ? onPick(t.id) : onLater())} className="kid-btn flex w-28 flex-col items-center gap-1 sm:w-44 short:w-28">
                <span
                  className={`relative grid size-24 place-items-center rounded-full border-[6px] bg-white shadow-lg sm:size-36 short:size-22 ${now && !reduce ? "pet-glow" : ""}`}
                  style={{ borderColor: been || now ? t.hex : "#CBD5E1", boxShadow: now ? `0 0 0 8px ${t.hex}55` : undefined }}
                >
                  <span className={`text-5xl sm:text-7xl short:text-4xl ${been || now ? "" : "opacity-35 grayscale"}`}>
                    <Icon3D e={t.icon} />
                  </span>
                  {been && <Friend e={t.friend} reduce={reduce} className="absolute -right-2 -bottom-1 w-10 sm:w-14 short:w-8" />}
                </span>
                <span className={`text-center text-base leading-tight font-extrabold sm:text-xl short:text-sm ${been || now ? "text-slate-700" : "text-slate-400"}`}>{lang === "en" ? t.place.en : t.place.vi}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
