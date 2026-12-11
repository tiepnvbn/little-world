import voices from "./voices.json";
import phrases from "./phrases.generated.json";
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
export const PHRASES: readonly string[] = phrases;

export const KNOWN_CLIPS: ReadonlySet<string> = new Set(PHRASES.map(clipId));

export function voiceClipPaths(gender: VoiceGender): string[] {
  return PHRASES.map((p) => `/voice/${VOICES[gender].dir}/${clipId(p)}.mp3`);
}
