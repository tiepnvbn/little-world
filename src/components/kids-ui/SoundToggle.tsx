"use client";

import { useEffect, useRef, useState } from "react";
import { playSfx, speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { updateSettings, useI18n, useSettings } from "@/game-engine/settings";

/**
 * Speaker button with a small panel to switch sound effects and the reading
 * voice on or off separately.
 */
export function SoundToggle({ className = "" }: { className?: string }) {
  const { sound, voice } = useSettings();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  const icon = sound && voice ? "🔊" : sound || voice ? "🔉" : "🔇";

  const toggleSfx = () => {
    unlockAudio();
    updateSettings({ sound: !sound });
    if (!sound) setTimeout(() => playSfx("pop"), 0);
  };
  const toggleVoice = () => {
    unlockAudio();
    if (voice) stopSpeech();
    updateSettings({ voice: !voice });
    if (!voice) setTimeout(() => void speakParts(t.sample), 0);
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Âm thanh và giọng đọc"
        onClick={() => {
          unlockAudio();
          setOpen((o) => !o);
        }}
        className="kid-btn grid h-14 w-14 place-items-center rounded-full bg-white text-2xl shadow-md sm:h-16 sm:w-16 sm:text-3xl short:h-12 short:w-12 short:text-2xl"
      >
        {icon}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-40 mt-2 flex gap-2 rounded-3xl bg-white p-2 shadow-xl">
          <PanelButton on={sound} onClick={toggleSfx} label="Âm thanh hiệu ứng" icon="🎵" />
          <PanelButton on={voice} onClick={toggleVoice} label="Giọng đọc" icon="🗣️" />
        </div>
      )}
    </div>
  );
}

function PanelButton({ on, onClick, label, icon }: { on: boolean; onClick: () => void; label: string; icon: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${label}: ${on ? "đang bật" : "đang tắt"}`}
      onClick={onClick}
      className={`kid-btn relative grid h-16 w-16 place-items-center rounded-2xl text-3xl ${on ? "bg-emerald-100" : "bg-slate-100 opacity-60"}`}
    >
      {icon}
      {!on && <span className="absolute h-1 w-12 rotate-45 rounded-full bg-rose-500" aria-hidden />}
      <span className={`absolute -right-1 -bottom-1 rounded-full px-1.5 text-xs font-bold text-white ${on ? "bg-emerald-500" : "bg-slate-400"}`}>
        {on ? "Bật" : "Tắt"}
      </span>
    </button>
  );
}
