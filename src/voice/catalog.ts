import voices from "./voices.json";
import generated from "./phrases.generated.json";
import { clipId } from "./phrases-core";

export type VoiceGender = "female" | "male";

export interface VoiceInfo {
  /** Folder under /public/voice. Change it when the speaker changes so caches refresh. */
  dir: string;
  /** VieNeu-TTS preset voice name. */
  speaker: string;
  label: string;
}

export const VOICES: Record<VoiceGender, VoiceInfo> = voices;

/** Every phrase that has a recording (written by `npm run voice:phrases`). */
export const PHRASES: readonly string[] = generated.phrases;

/** Greeting clips for listed nicknames; downloaded only for the child's own name. */
export const NAME_PHRASES: readonly string[] = generated.names;

export const KNOWN_CLIPS: ReadonlySet<string> = new Set([...PHRASES, ...NAME_PHRASES].map(clipId));

export function clipPath(gender: VoiceGender, text: string): string {
  return `/voice/${VOICES[gender].dir}/${clipId(text)}.mp3`;
}

/** Clips to keep offline: every instruction, plus the given extra lines (e.g. the child's name). */
export function voiceClipPaths(gender: VoiceGender, extra: string[] = []): string[] {
  return [...PHRASES, ...extra].map((p) => clipPath(gender, p));
}
