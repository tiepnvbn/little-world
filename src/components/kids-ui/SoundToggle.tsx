"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { playSfx, speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { updateSettings, useI18n, useSettings } from "@/game-engine/settings";

/**
 * Speaker button with a small panel to switch sound effects and the reading
 * voice on or off separately. The panel is drawn on top of everything (games,
 * pictures, popups), so it is never hidden under a game's items.
 */
export function SoundToggle({ className = "" }: { className?: string }) {
  const { sound, voice } = useSettings();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  // Keep the panel under the button, measured on screen (it lives outside the header).
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r) setPos({ top: r.bottom + 8, right: Math.max(8, window.innerWidth - r.right) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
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
      {open &&
        pos &&
        createPortal(
          <div
            ref={panelRef}
            className="fixed z-[1000] flex gap-2 rounded-3xl bg-white p-2 shadow-xl"
            style={{ top: pos.top, right: pos.right }}
          >
            <PanelButton on={sound} onClick={toggleSfx} label="Âm thanh hiệu ứng" icon="🎵" />
            <PanelButton on={voice} onClick={toggleVoice} label="Giọng đọc" icon="🗣️" />
          </div>,
          document.body,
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
