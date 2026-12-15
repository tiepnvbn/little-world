"use client";

import { ThemeHat } from "./ThemeHat";
import { useAppTheme } from "./Seasonal";

type Mood = "happy" | "sleepy" | "cheer";

/** "Gấu Nhỏ", the Little World mascot. Original inline SVG, no assets. */
export function Mascot({
  size = 120,
  mood = "happy",
  className = "",
}: {
  size?: number;
  mood?: Mood;
  className?: string;
}) {
  const { theme } = useAppTheme();
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Gấu Nhỏ"
      overflow="visible"
    >
      {/* ears */}
      <circle cx="28" cy="30" r="17" fill="#C98B5B" />
      <circle cx="92" cy="30" r="17" fill="#C98B5B" />
      <circle cx="28" cy="30" r="9" fill="#F4C7A1" />
      <circle cx="92" cy="30" r="9" fill="#F4C7A1" />
      {/* head */}
      <circle cx="60" cy="64" r="44" fill="#D99A6C" />
      {/* muzzle */}
      <ellipse cx="60" cy="80" rx="22" ry="17" fill="#F6D7B8" />
      <ellipse cx="60" cy="72" rx="7" ry="5" fill="#5B3A29" />
      {/* cheeks */}
      <circle cx="30" cy="76" r="7" fill="#FF9AA2" opacity="0.7" />
      <circle cx="90" cy="76" r="7" fill="#FF9AA2" opacity="0.7" />
      {/* eyes */}
      {mood === "sleepy" ? (
        <>
          <path d="M37 58 q7 6 14 0" stroke="#3B2618" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M69 58 q7 6 14 0" stroke="#3B2618" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "cheer" ? (
        <>
          <path d="M37 60 q7 -8 14 0" stroke="#3B2618" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M69 60 q7 -8 14 0" stroke="#3B2618" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="44" cy="58" r="6" fill="#3B2618" />
          <circle cx="76" cy="58" r="6" fill="#3B2618" />
          <circle cx="46" cy="56" r="2" fill="#fff" />
          <circle cx="78" cy="56" r="2" fill="#fff" />
        </>
      )}
      {/* mouth */}
      {mood === "cheer" ? (
        <path d="M50 83 q10 12 20 0 z" fill="#B23A48" />
      ) : (
        <path d="M52 84 q8 7 16 0" stroke="#5B3A29" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      <ThemeHat id={theme.id} />
    </svg>
  );
}
