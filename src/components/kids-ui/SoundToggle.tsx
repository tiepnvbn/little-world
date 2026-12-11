"use client";

import { playSfx, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { updateSettings, useSettings } from "@/game-engine/settings";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { sound } = useSettings();
  return (
    <button
      type="button"
      aria-pressed={sound}
      aria-label={sound ? "Tắt âm thanh" : "Bật âm thanh"}
      onClick={() => {
        unlockAudio();
        if (sound) stopSpeech();
        updateSettings({ sound: !sound });
        if (!sound) setTimeout(() => playSfx("pop"), 0);
      }}
      className={`kid-btn grid h-16 w-16 place-items-center rounded-full bg-white text-3xl shadow-md ${className}`}
    >
      {sound ? "🔊" : "🔇"}
    </button>
  );
}
