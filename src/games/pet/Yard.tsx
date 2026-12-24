"use client";

import { Icon3D } from "@/components/kids-ui/Icon3D";
import { RAINBOW, type RainbowColour } from "@/services/comeback/companion";
import { Friend } from "./kit";
import { Rainbow } from "./Rainbow";
import { tripOf } from "./trips";

/** Sky above, grass below: the page's own background, so the yard has no edges. */
export const YARD_BG = "linear-gradient(#BDE8FF 0%, #E3F6FF 48%, #8ED081 48%, #7CC46F 100%)";

/** Where each friend lives, in % of the page: around the edges, clear of the pet in the middle. */
const HOMES: Record<RainbowColour, { x: number; y: number }> = {
  red: { x: 25, y: 68 },
  orange: { x: 82, y: 63 },
  yellow: { x: 12, y: 79 },
  green: { x: 92, y: 79 },
  blue: { x: 34, y: 33 },
  indigo: { x: 92, y: 44 },
  violet: { x: 68, y: 31 },
};

/** The pet's home: hills, its house, the rainbow and the friends who came to live there. `whole`: the rainbow as it was before the wind. */
export function Yard({ colours, fresh, whole, party, reduce, onFriend }: { colours: readonly RainbowColour[]; fresh?: RainbowColour | null; whole?: boolean; party: boolean; reduce: boolean; onFriend: (id: RainbowColour) => void }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Rainbow colours={whole ? RAINBOW : colours} fresh={fresh} className="absolute bottom-[44%] left-1/2 h-[40%] max-h-[70vw] w-full -translate-x-1/2" />
      <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[50%] w-full" aria-hidden>
        <path d="M0 8 C16 -2 30 2 44 8 C60 14 76 0 100 6 V50 H0 Z" fill="#A9DD94" />
        <path d="M0 14 C22 6 44 12 60 13 C78 14 90 8 100 11 V50 H0 Z" fill="#8ED081" />
      </svg>
      <span className="absolute bottom-[38%] left-[3%] text-[max(16cqmin,4.5rem)] leading-none short:text-[4rem]" aria-hidden>
        <Icon3D e="🏡" />
      </span>
      {(["🌷", "🌼"] as const).map((f, i) => (
        <span key={i} className="absolute text-2xl leading-none sm:text-3xl" style={{ left: `${[27, 74][i]}%`, bottom: `${[27, 25][i]}%` }} aria-hidden>
          <Icon3D e={f} />
        </span>
      ))}
      {colours.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onFriend(id)}
          aria-label={tripOf(id).place.vi}
          className="absolute w-[max(11cqmin,3rem)] -translate-x-1/2 -translate-y-full"
          style={{ left: `${HOMES[id].x}%`, top: `${HOMES[id].y}%` }}
        >
          <Friend e={tripOf(id).friend} pose={party ? "dance" : "idle"} reduce={reduce} className="w-full" />
        </button>
      ))}
    </div>
  );
}
