"use client";

/** A loudspeaker in the text colour, for buttons with a coloured background (the 🔈 picture is dark). */
export function SpeakerIcon() {
  return (
    <svg viewBox="0 0 128 128" className="h-[1.1em] w-[1.1em]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 50 H38 L64 28 V100 L38 78 H20Z" fill="currentColor" strokeWidth={8} />
      <path d="M82 48 Q94 64 82 80 M97 34 Q120 64 97 94" strokeWidth={9} />
    </svg>
  );
}

export function SpeakerButton({ onClick, accent, label = "Nghe lại" }: { onClick: () => void; accent: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="kid-btn grid h-16 w-16 shrink-0 place-items-center rounded-full text-3xl text-white shadow-lg sm:h-24 sm:w-24 sm:text-5xl short:h-16 short:w-16 short:text-3xl"
      style={{ background: accent }}
    >
      <SpeakerIcon />
    </button>
  );
}
