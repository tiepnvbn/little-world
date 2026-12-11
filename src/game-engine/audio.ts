"use client";

import { getSettings } from "./settings";
import type { VoiceGender } from "@/voice/catalog";
import { clipId } from "@/voice/phrases-core";
import { KNOWN_CLIPS, VOICES } from "@/voice/catalog";

/**
 * AudioManager: tiny synthesized sound effects (Web Audio, no asset files)
 * and Vietnamese voice prompts from pre-recorded clips in /public/voice
 * (generated with VieNeu-TTS, see scripts/voice/README.md).
 *
 * Browsers block audio until a user gesture, so the AudioContext is created
 * lazily and resumed on the first pointer event (see `unlockAudio`).
 *
 * Real animal recordings can be dropped into /public/sounds and played with
 * `playClip`.
 */

export type Sfx = "tap" | "pop" | "correct" | "wrong" | "tada" | "snap" | "whoosh";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let voiceGain: GainNode | null = null;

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
    voiceGain = ctx.createGain();
    voiceGain.gain.value = 0.9;
    voiceGain.connect(ctx.destination);
  }
  return ctx;
}

export function unlockAudio() {
  const c = audioCtx();
  if (c && c.state === "suspended") void c.resume();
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

/** URL of the recorded clip for `text` in the chosen voice, or null if none exists. */
export function voiceClipUrl(text: string, gender: VoiceGender = getSettings().voiceGender): string | null {
  const id = clipId(text);
  if (!KNOWN_CLIPS.has(id)) return null;
  return `/voice/${VOICES[gender].dir}/${id}.mp3`;
}

const buffers = new Map<string, Promise<AudioBuffer | null>>();

function loadBuffer(url: string): Promise<AudioBuffer | null> {
  let p = buffers.get(url);
  if (!p) {
    const c = audioCtx();
    p = !c
      ? Promise.resolve(null)
      : fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
          .then((data) => c.decodeAudioData(data))
          .catch(() => {
            buffers.delete(url); // allow a retry once back online
            return null;
          });
    buffers.set(url, p);
    // Keep memory bounded: decoded PCM is much larger than the mp3.
    if (buffers.size > 60) buffers.delete(buffers.keys().next().value as string);
  }
  return p;
}

/** Warm the decode cache for lines that are about to be spoken. */
export function preloadSpeech(texts: string[]) {
  const s = getSettings();
  if (!s.sound || !s.voice) return;
  for (const t of texts) {
    const url = voiceClipUrl(t);
    if (url) void loadBuffer(url);
  }
}

let current: { source: AudioBufferSourceNode; done: () => void } | null = null;
let speakToken = 0;

/**
 * Speak a Vietnamese line using the pre-recorded voice clip (female or male,
 * per settings). Resolves when finished, or right away if muted. Lines without
 * a recording are skipped silently (a test keeps the recordings complete).
 */
export async function speak(text: string): Promise<void> {
  const s = getSettings();
  if (!s.sound || !s.voice) return;
  stopSpeech();
  const url = voiceClipUrl(text, s.voiceGender);
  if (!url) {
    if (process.env.NODE_ENV !== "production") console.warn(`[voice] no recording for: "${text}"`);
    return;
  }
  const token = ++speakToken;
  const buf = await loadBuffer(url);
  const c = audioCtx();
  if (!buf || !c || !voiceGain || token !== speakToken) return;
  if (c.state === "suspended") await c.resume().catch(() => {});
  await new Promise<void>((resolve) => {
    const source = c.createBufferSource();
    source.buffer = buf;
    source.connect(voiceGain!);
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (current?.source === source) current = null;
      resolve();
    };
    source.onended = done;
    current = { source, done };
    source.start();
    // Safety net if the context gets suspended mid-line.
    setTimeout(done, buf.duration * 1000 + 1500);
  });
}

export function stopSpeech() {
  speakToken++;
  if (current) {
    const { source, done } = current;
    current = null;
    try {
      source.stop();
    } catch {
      /* already stopped */
    }
    done();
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
