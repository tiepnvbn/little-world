"use client";

export function SpeakerButton({ onClick, accent, label = "Nghe lại" }: { onClick: () => void; accent: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="kid-btn grid h-20 w-20 shrink-0 place-items-center rounded-full text-4xl text-white shadow-lg sm:h-24 sm:w-24 sm:text-5xl"
      style={{ background: accent }}
    >
      🔈
    </button>
  );
}
