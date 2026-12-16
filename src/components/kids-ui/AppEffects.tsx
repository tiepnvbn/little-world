"use client";

import { useEffect } from "react";
import { unlockAudio } from "@/game-engine/audio";
import { useReducedMotion, useSettings } from "@/game-engine/settings";
import { EN_VOICES, VOICES, englishClipPaths, voiceClipPaths, type VoiceGender } from "@/voice/catalog";
import { ENGLISH_NICKNAMES, knownNickname } from "@/voice/names";
import { E } from "@/voice/phrases-en";
import { P } from "@/voice/phrases";
import { dailyCheck } from "@/services/offline/app-update";
import { useAppTheme } from "./Seasonal";
import { flushFeedback } from "@/services/feedback/outbox";

/**
 * App-wide side effects: unlock audio on first touch, mirror the motion
 * preference onto <html>, register the service worker in production and
 * have it download the chosen voice for offline play.
 */
export function AppEffects() {
  const reduce = useReducedMotion();
  const { voice, voiceGender, child, language } = useSettings();
  const known = knownNickname(child.nickname);
  const { theme } = useAppTheme();

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduce ? "true" : "false";
  }, [reduce]);

  useEffect(() => {
    // The plain colour of the current look behind everything (overscroll, browser bars).
    // The current look for CSS: card frames (snow, flowers, lanterns), text and frame colours.
    const html = document.documentElement;
    html.dataset.theme = theme.id;
    html.style.setProperty("--app-bg", theme.base);
    html.style.setProperty("--lw-ink", theme.ink);
    html.style.setProperty("--lw-ink-soft", theme.inkSoft);
    html.style.setProperty("--lw-border", theme.border);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.base);
  }, [theme]);

  useEffect(() => {
    // Parents' notes written offline go out once there is a network.
    const send = () => void flushFeedback();
    send();
    window.addEventListener("online", send);
    return () => window.removeEventListener("online", send);
  }, []);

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
    // Apps left open for days still look for a new version once a day; it
    // downloads in the background and is used from the next start.
    const check = () => void dailyCheck();
    const onVisible = () => document.visibilityState === "visible" && check();
    check();
    const timer = setInterval(check, 60 * 60 * 1000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    // Download the chosen voice in the background so prompts work offline.
    if (process.env.NODE_ENV !== "production" || !voice || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    void navigator.serviceWorker.ready.then((reg) => {
      if (cancelled || !reg.active) return;
      // Also keep the greeting for the child's own name, if it is a listed nickname.
      const extra = known ? [P.helloName(known)] : [];
      const enExtra = known && ENGLISH_NICKNAMES.includes(known) ? [E.helloName(known)] : [];
      // English clips: the lessons use them in every mode, the games only in English / bilingual.
      const lessonsOnly = language === "vi";
      const genders = Object.keys(VOICES) as VoiceGender[];
      const keep = [
        ...genders.flatMap((g) => voiceClipPaths(g, extra)),
        ...(Object.keys(EN_VOICES) as VoiceGender[]).flatMap((g) => englishClipPaths(g, { extra: enExtra })),
      ];
      const urls = [
        ...(language === "en" ? [] : voiceClipPaths(voiceGender, extra)),
        ...englishClipPaths(voiceGender, { lessonsOnly, extra: enExtra }),
      ];
      reg.active.postMessage({ type: "warm-voice", urls, keep });
    });
    return () => {
      cancelled = true;
    };
  }, [voice, voiceGender, known, language]);

  return null;
}
