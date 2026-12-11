"use client";

import { useEffect } from "react";
import { unlockAudio } from "@/game-engine/audio";
import { useReducedMotion, useSettings } from "@/game-engine/settings";
import { VOICES, voiceClipPaths, type VoiceGender } from "@/voice/catalog";
import { knownNickname } from "@/voice/names";
import { P } from "@/voice/phrases";

/**
 * App-wide side effects: unlock audio on first touch, mirror the motion
 * preference onto <html>, register the service worker in production and
 * have it download the chosen voice for offline play.
 */
export function AppEffects() {
  const reduce = useReducedMotion();
  const { voice, voiceGender, child } = useSettings();
  const known = knownNickname(child.nickname);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduce ? "true" : "false";
  }, [reduce]);

  useEffect(() => {
    const onFirst = () => unlockAudio();
    window.addEventListener("pointerdown", onFirst, { passive: true });
    return () => window.removeEventListener("pointerdown", onFirst);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      /* offline support is best-effort */
    });
  }, []);

  useEffect(() => {
    // Download the chosen voice in the background so prompts work offline.
    if (process.env.NODE_ENV !== "production" || !voice || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    void navigator.serviceWorker.ready.then((reg) => {
      if (cancelled || !reg.active) return;
      // Also keep the greeting for the child's own name, if it is a listed nickname.
      const extra = known ? [P.helloName(known)] : [];
      const keep = (Object.keys(VOICES) as VoiceGender[]).flatMap((g) => voiceClipPaths(g, extra));
      reg.active.postMessage({ type: "warm-voice", urls: voiceClipPaths(voiceGender, extra), keep });
    });
    return () => {
      cancelled = true;
    };
  }, [voice, voiceGender, known]);

  return null;
}
