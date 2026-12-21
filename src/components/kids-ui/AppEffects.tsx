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
import { downloadVoice, network, stopVoiceDownload } from "@/services/offline/voice-download";

/**
 * App-wide side effects: unlock audio on first touch, mirror the motion
 * preference onto <html>, register the service worker in production and
 * download the chosen voice for offline play in the background.
 */
export function AppEffects() {
  const reduce = useReducedMotion();
  const { voice, voiceGender, child, language, voiceOnData } = useSettings();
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
    // iPhone browsers only start audio from a finished tap (touchend / click), not
    // from pointerdown, so listen to all of them. Each call is cheap once running.
    const onTouch = () => unlockAudio();
    const events = ["pointerdown", "touchend", "click", "keydown"] as const;
    for (const e of events) window.addEventListener(e, onTouch, { passive: true, capture: true });
    return () => {
      for (const e of events) window.removeEventListener(e, onTouch, { capture: true });
    };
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
    // Download the chosen voice in the background so prompts also work offline.
    // Until a clip is downloaded it plays from the network, so the app works right away.
    if (process.env.NODE_ENV !== "production" || !voice) return;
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
    const start = () => void downloadVoice(urls, keep, { onData: voiceOnData });
    // A short wait first, so the first lines the child hears are not queued behind it.
    const timer = setTimeout(start, 4000);
    window.addEventListener("online", start);
    // Moving from mobile data to Wi-Fi starts a download that was held back.
    const net = network();
    net?.addEventListener("change", start);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", start);
      net?.removeEventListener("change", start);
      stopVoiceDownload();
    };
  }, [voice, voiceGender, known, language, voiceOnData]);

  return null;
}
