import { RAINBOW, type RainbowColour } from "@/services/comeback/companion";
import { tripOf } from "./trips";

/** The rainbow over the pet's house: lost colours are pale dashed bands, a colour just found is painted in. */
export function Rainbow({ colours, fresh, className = "" }: { colours: readonly RainbowColour[]; fresh?: RainbowColour | null; className?: string }) {
  return (
    <svg viewBox="0 0 200 104" className={className} aria-hidden>
      {RAINBOW.map((id, i) => {
        const r = 92 - i * 8;
        const d = `M${100 - r} 104 A${r} ${r} 0 0 1 ${100 + r} 104`;
        const got = colours.includes(id);
        return (
          <g key={id} fill="none">
            {(!got || fresh === id) && <path d={d} stroke="#fff" strokeOpacity="0.8" strokeWidth="3.5" strokeDasharray="5 7" strokeLinecap="round" />}
            {got && <path d={d} pathLength={100} stroke={tripOf(id).hex} strokeWidth="8.4" className={fresh === id ? "pet-arc" : ""} />}
          </g>
        );
      })}
    </svg>
  );
}
