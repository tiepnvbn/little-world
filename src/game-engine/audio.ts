"use client";

import { getSettings } from "./settings";

/**
 * AudioManager: tiny synthesized sound effects (Web Audio, no asset files)
 * and Vietnamese voice prompts (speechSynthesis, vi-VN).
 *
 * Browsers block audio until a user gesture, so the AudioContext is created
 * lazily and resumed on the first pointer event (see `unlockAudio`).
 *
 * These are legal placeholders. Real recorded voice lines and animal sounds
 * can be dropped into /public/sounds and played with `playClip`.
 */

export type Sfx = "tap" | "pop" | "correct" | "wrong" | "tada" | "snap" | "whoosh";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let viVoice: SpeechSynthesisVoice | null | undefined;

function audioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35; // keep it gentle for small ears
    master.connect(ctx.destination);
  }
  return ctx;
}

export function unlockAudio() {
  const c = audioCtx();
  if (c && c.state === "suspended") void c.resume();
  // Warm up voices list (async on Chrome).
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.5,
  slideTo?: number,
) {
  const c = audioCtx();
  if (!c || !master) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSfx(name: Sfx) {
  if (!getSettings().sound) return;
  const c = audioCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  switch (name) {
    case "tap":
      tone(660, 0, 0.08, "sine", 0.3);
      break;
    case "pop":
      tone(420, 0, 0.12, "triangle", 0.45, 900);
      break;
    case "snap":
      tone(880, 0, 0.07, "square", 0.15);
      tone(1320, 0.06, 0.1, "sine", 0.35);
      break;
    case "whoosh":
      tone(300, 0, 0.25, "sine", 0.2, 900);
      break;
    case "correct":
      tone(523.25, 0, 0.14, "triangle", 0.5);
      tone(659.25, 0.1, 0.14, "triangle", 0.5);
      tone(783.99, 0.2, 0.28, "triangle", 0.5);
      break;
    case "wrong":
      // Soft, non-scary "boop".
      tone(330, 0, 0.18, "sine", 0.35, 260);
      break;
    case "tada":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.45));
      tone(1046.5, 0.5, 0.6, "sine", 0.35);
      break;
  }
}

function pickViVoice(): SpeechSynthesisVoice | null {
  if (viVoice !== undefined && viVoice !== null) return viVoice;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null; // not loaded yet, try again next time
  viVoice =
    voices.find((v) => v.lang?.toLowerCase() === "vi-vn") ??
    voices.find((v) => v.lang?.toLowerCase().startsWith("vi")) ??
    null;
  return viVoice;
}

export function hasVietnameseVoice(): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return !!pickViVoice();
}

/** Speak Vietnamese text. Resolves when finished (or quickly if muted). */
export function speak(text: string, opts: { rate?: number; pitch?: number } = {}): Promise<void> {
  const s = getSettings();
  if (!s.sound || !s.voice) return Promise.resolve();
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN";
    const v = pickViVoice();
    if (v) u.voice = v;
    u.rate = opts.rate ?? 0.9;
    u.pitch = opts.pitch ?? 1.15;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    u.onend = finish;
    u.onerror = finish;
    // Safety net: some engines never fire onend.
    setTimeout(finish, 800 + text.length * 120);
    synth.speak(u);
  });
}

export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/** Play a recorded clip if one exists (for future real assets). */
export function playClip(src: string): Promise<boolean> {
  if (!getSettings().sound) return Promise.resolve(false);
  const a = new Audio(src);
  a.volume = 0.8;
  return a
    .play()
    .then(() => true)
    .catch(() => false);
}
