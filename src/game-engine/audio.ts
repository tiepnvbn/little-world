"use client";

import { getSettings } from "./settings";
import type { VoiceGender } from "@/voice/catalog";
import { clipId } from "@/voice/phrases-core";
import { KNOWN_CLIPS, KNOWN_EN_CLIPS, VOICES_BY_LANG } from "@/voice/catalog";
import type { Lang } from "@/i18n/lang";
import { timeStretch } from "./timeStretch";

/**
 * AudioManager: tiny synthesized sound effects (Web Audio, no asset files)
 * and Vietnamese voice prompts from pre-recorded clips in /public/voice
 * (generated with VieNeu-TTS, see scripts/voice/README.md).
 *
 * Browsers block audio until a user gesture, so the AudioContext is created
 * lazily and resumed on taps (see `unlockAudio`).
 *
 * iPhone notes (Safari, Edge and every iOS browser are WebKit):
 * - Web Audio is muted by the ring/silent switch unless the page asks for the
 *   "playback" audio session, so we do (iOS 16.4+).
 * - The context only starts from a finished tap, and goes "interrupted" (not
 *   "suspended") after a call, the lock screen or switching apps; we resume it
 *   from the next tap in any state but "running".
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
    // Play through the silent switch like a video app, instead of being muted with the ringer.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) {
      try {
        session.type = "playback";
      } catch {
        /* not supported */
      }
    }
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

let primed = false;

/** Call from a tap: starts (or restarts) audio. Safe to call often. */
export function unlockAudio() {
  const c = audioCtx();
  if (!c) return;
  if (c.state !== "running") void c.resume().catch(() => {});
  if (!primed) {
    // Older iPhones only unlock once something actually plays during the tap.
    primed = true;
    try {
      const src = c.createBufferSource();
      src.buffer = c.createBuffer(1, 1, 22050);
      src.connect(c.destination);
      src.start(0);
    } catch {
      /* ignore */
    }
  }
}

/** Resume the context if a call, the lock screen or another app paused it. */
function wake(c: AudioContext) {
  if (c.state !== "running") void c.resume().catch(() => {});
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
  wake(c);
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

/**
 * A music-box melody for the sing-along songs: notes are scheduled ahead on
 * the audio clock. Silent when sound effects are off. Returns the clock time
 * the first note starts at (or null without audio) and a stop function.
 */
export function playMelody(notes: { freq: number; start: number; dur: number }[]): { startAt: number | null; stop: () => void } {
  const c = audioCtx();
  if (!c || !master || !getSettings().sound) return { startAt: null, stop: () => {} };
  wake(c);
  const startAt = c.currentTime + 0.15;
  const oscs: OscillatorNode[] = [];
  for (const n of notes) {
    const t0 = startAt + n.start;
    const len = Math.max(0.12, n.dur * 0.92);
    // A soft plucked tone: a triangle with a sine an octave up, quick attack, gentle decay.
    for (const [type, mult, vol] of [["triangle", 1, 0.5], ["sine", 2, 0.12]] as const) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(n.freq * mult, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(vol * 0.35, t0 + len * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + len + 0.05);
      oscs.push(osc);
    }
  }
  return {
    startAt,
    stop: () => {
      for (const o of oscs) {
        try {
          o.stop();
        } catch {
          /* already stopped */
        }
      }
    },
  };
}

/** Current time of the audio clock, for syncing pictures with music. */
export function audioNow(): number | null {
  return ctx ? ctx.currentTime : null;
}

/** A mallet note, like a wooden xylophone bar: a quick bright attack that rings out. */
export function playNote(freq: number) {
  if (!getSettings().sound) return;
  const c = audioCtx();
  if (!c) return;
  wake(c);
  tone(freq, 0, 0.9, "sine", 0.6);
  tone(freq * 4, 0, 0.12, "sine", 0.12);
  tone(freq * 2, 0, 0.35, "triangle", 0.1);
}

/** URL of the recorded clip for `text` in the chosen voice, or null if none exists. */
export function voiceClipUrl(
  text: string,
  gender: VoiceGender = getSettings().voiceGender,
  lang: Lang = "vi",
): string | null {
  const id = clipId(text);
  if (!(lang === "en" ? KNOWN_EN_CLIPS : KNOWN_CLIPS).has(id)) return null;
  return `/voice/${VOICES_BY_LANG[lang][gender].dir}/${id}.mp3`;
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
export function preloadSpeech(parts: SpeechPart[]) {
  const s = getSettings();
  if (!s.voice) return;
  for (const p of parts) {
    if (p instanceof Blob) continue;
    const url = typeof p === "string" ? voiceClipUrl(p, s.voiceGender) : voiceClipUrl(p.text, p.voice ?? s.voiceGender, p.lang);
    if (url) void loadBuffer(url);
  }
}

const slowed = new WeakMap<AudioBuffer, Map<number, AudioBuffer>>();

/** The clip at the parent's chosen reading speed (stretched once, then cached). */
function atSpeed(c: AudioContext, buf: AudioBuffer, rate: number): AudioBuffer {
  if (rate >= 0.999) return buf;
  let byRate = slowed.get(buf);
  if (!byRate) slowed.set(buf, (byRate = new Map()));
  let out = byRate.get(rate);
  if (!out) {
    const data = timeStretch(buf.getChannelData(0), rate, buf.sampleRate);
    out = c.createBuffer(1, data.length, buf.sampleRate);
    out.getChannelData(0).set(data);
    byRate.set(rate, out);
  }
  return out;
}

let current: { source: AudioBufferSourceNode; done: () => void } | null = null;
let speakToken = 0;

/**
 * Speakers, Bluetooth headphones and laptop sound chips fall asleep in silence
 * and swallow the first fraction of a second when sound comes back, which cut
 * the first word off a line ("Về nhà" was heard as "nhà"). So a hiss far too
 * quiet to hear runs under the voice and between lines, and a line waits a
 * moment before its first word, longer when the speaker may have been asleep.
 */
const HISS_LEVEL = 0.0015; // about -56 dB
const HISS_LINGER_MS = 30_000;
const LEAD_ASLEEP = 0.45;
const LEAD_AWAKE = 0.15;

let hiss: AudioBufferSourceNode | null = null;
let hissTimer: ReturnType<typeof setTimeout> | undefined;

/** Keeps the speaker awake; returns how many seconds to wait before the first word. */
function wakeSpeaker(c: AudioContext): number {
  clearTimeout(hissTimer);
  if (hiss) return LEAD_AWAKE;
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * HISS_LEVEL;
  hiss = c.createBufferSource();
  hiss.buffer = buf;
  hiss.loop = true;
  hiss.connect(c.destination);
  hiss.start();
  return LEAD_ASLEEP;
}

/** Lets the speaker sleep again once nothing has been said for a while. */
function restSpeaker() {
  clearTimeout(hissTimer);
  hissTimer = setTimeout(() => {
    hiss?.stop();
    hiss?.disconnect();
    hiss = null;
  }, HISS_LINGER_MS);
}

function playBuffer(c: AudioContext, buf: AudioBuffer, lead: number): Promise<void> {
  return new Promise<void>((resolve) => {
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
    source.start(c.currentTime + lead);
    // Safety net if the context gets suspended mid-line.
    setTimeout(done, (lead + buf.duration) * 1000 + 1500);
  });
}

const blobBuffers = new WeakMap<Blob, Promise<AudioBuffer | null>>();

/** Decode a home recording, trim the silence around it and even out its loudness. */
function decodeBlob(blob: Blob): Promise<AudioBuffer | null> {
  let p = blobBuffers.get(blob);
  if (!p) {
    const c = audioCtx();
    p = !c
      ? Promise.resolve(null)
      : blob
          .arrayBuffer()
          .then((data) => c.decodeAudioData(data))
          .then((buf) => trimAndNormalize(c, buf))
          .catch(() => null);
    blobBuffers.set(blob, p);
  }
  return p;
}

function trimAndNormalize(c: AudioContext, buf: AudioBuffer): AudioBuffer {
  const data = buf.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  if (peak < 0.01) return buf;
  const threshold = peak * 0.08;
  let start = 0;
  let end = data.length - 1;
  while (start < end && Math.abs(data[start]) < threshold) start++;
  while (end > start && Math.abs(data[end]) < threshold) end--;
  const pad = Math.floor(buf.sampleRate * 0.06);
  start = Math.max(0, start - pad);
  end = Math.min(data.length, end + pad);
  const out = c.createBuffer(1, end - start, buf.sampleRate);
  const gain = Math.min(4, 0.85 / peak);
  const dst = out.getChannelData(0);
  for (let i = 0; i < dst.length; i++) dst[i] = data[start + i] * gain;
  return out;
}

/** An English (or explicitly Vietnamese) line: `{ lang: "en", text: "Dog!" }`. */
export interface Say {
  lang: Lang;
  text: string;
  /** Speak in this voice instead of the parent's choice (e.g. a character in a role-play). */
  voice?: VoiceGender;
}

/**
 * A line to speak: a Vietnamese phrase with a recording, a line tagged with its
 * language, or raw audio (e.g. a parent's recording).
 */
export type SpeechPart = string | Say | Blob;

/**
 * Speak using the pre-recorded voice clips (Vietnamese or English) (female or male, per
 * settings), one part after another. Resolves when finished, or right away if
 * the voice is off. Phrases without a recording are skipped (a test keeps the
 * recordings complete).
 */
export function speakParts(parts: SpeechPart[]): Promise<void> {
  const run = speakNow(parts);
  speaking = run;
  void run.then(() => {
    if (speaking === run) speaking = null;
  });
  return run;
}

let speaking: Promise<void> | null = null;

/**
 * Resolves once the line being spoken now has finished (right away when
 * nothing is speaking), so a countdown can wait for the last word.
 */
export function whenSpeechDone(maxMs = 15000): Promise<void> {
  if (!speaking) return Promise.resolve();
  return Promise.race([speaking, new Promise<void>((r) => setTimeout(r, maxMs))]);
}

async function speakNow(parts: SpeechPart[]): Promise<void> {
  const s = getSettings();
  if (!s.voice) return;
  stopSpeech();
  // Still inside the tap that asked for this line: start audio now, before waiting for the clip.
  unlockAudio();
  const token = ++speakToken;
  const loads = parts.map((part) => {
    if (part instanceof Blob) return decodeBlob(part);
    const { text, lang, voice } = typeof part === "string" ? { text: part, lang: "vi" as const, voice: undefined } : part;
    const url = voiceClipUrl(text, voice ?? s.voiceGender, lang);
    if (!url) {
      if (process.env.NODE_ENV !== "production") console.warn(`[voice] no ${lang} recording for: "${text}"`);
      return Promise.resolve(null);
    }
    return loadBuffer(url);
  });
  const c = audioCtx();
  if (!c || !voiceGain) return;
  let first = true;
  for (const load of loads) {
    const buf = await load;
    if (token !== speakToken) return;
    if (!buf) continue;
    if (c.state !== "running") await Promise.race([c.resume().catch(() => {}), new Promise((r) => setTimeout(r, 800))]);
    if (token !== speakToken) return;
    const line = atSpeed(c, buf, s.voiceSpeed);
    const lead = wakeSpeaker(c);
    await playBuffer(c, line, first ? lead : 0);
    restSpeaker();
    first = false;
    if (token !== speakToken) return;
  }
}

export function speak(text: string): Promise<void> {
  return speakParts([text]);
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
/** Plays a recording and resolves when it ends (false if it could not play). */
export function playClipToEnd(src: string, maxMs = 4000): Promise<boolean> {
  if (!getSettings().sound) return Promise.resolve(false);
  const a = new Audio(src);
  a.volume = 0.8;
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = setTimeout(() => done(true), maxMs);
    a.onended = () => done(true);
    a.onerror = () => done(false);
    a.play().catch(() => done(false));
  });
}

export function playClip(src: string): Promise<boolean> {
  if (!getSettings().sound) return Promise.resolve(false);
  const a = new Audio(src);
  a.volume = 0.8;
  return a
    .play()
    .then(() => true)
    .catch(() => false);
}
