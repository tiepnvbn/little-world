"use client";
import { Icon3D } from "./Icon3D";

export function SpeakerButton({ onClick, accent, label = "Nghe lại" }: { onClick: () => void; accent: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="kid-btn grid h-16 w-16 shrink-0 place-items-center rounded-full text-3xl text-white shadow-lg sm:h-24 sm:w-24 sm:text-5xl short:h-16 short:w-16 short:text-3xl"
      style={{ background: accent }}
    >
      <Icon3D e="🔈" />
    </button>
  );
}
