import voices from "./voices.json";
import voicesEn from "./voices-en.json";
import generated from "./phrases.generated.json";
import { clipId } from "./phrases-core";
import type { Lang } from "@/i18n/lang";

/** Which voice reads: a northern woman, a northern man, or a southern woman (English lines use the woman's voice). */
export type VoiceGender = "female" | "male" | "south";

export interface VoiceInfo {
  /** Folder under /public/voice. Change it when the speaker changes so caches refresh. */
  dir: string;
  /** TTS preset voice name (VieNeu-TTS for Vietnamese, Kokoro for English). */
  speaker: string;
  label: string;
}

/** Vietnamese voices. */
export const VOICES: Record<VoiceGender, VoiceInfo> = voices;
/** English voices, paired with the Vietnamese ones by gender. */
export const EN_VOICES: Record<VoiceGender, VoiceInfo> = voicesEn;

export const VOICES_BY_LANG: Record<Lang, Record<VoiceGender, VoiceInfo>> = { vi: VOICES, en: EN_VOICES };

/** Every phrase that has a recording (written by `npm run voice:phrases`). */
export const PHRASES: readonly string[] = generated.phrases;

/** Greeting clips for listed nicknames; downloaded only for the child's own name. */
export const NAME_PHRASES: readonly string[] = generated.names;

/** Every English phrase that has a recording. */
export const EN_PHRASES: readonly string[] = generated.en;
/** English lines of the English lessons (a subset of EN_PHRASES), kept offline in every mode. */
export const EN_LESSON_PHRASES: readonly string[] = generated.enLessons;
/** "Hi Chip!" greetings; downloaded only for the child's own name. */
export const EN_NAME_PHRASES: readonly string[] = generated.enNames;

export const KNOWN_CLIPS: ReadonlySet<string> = new Set([...PHRASES, ...NAME_PHRASES].map(clipId));
export const KNOWN_EN_CLIPS: ReadonlySet<string> = new Set([...EN_PHRASES, ...EN_NAME_PHRASES].map(clipId));

export function clipPath(gender: VoiceGender, text: string, lang: Lang = "vi"): string {
  return `/voice/${VOICES_BY_LANG[lang][gender].dir}/${clipId(text)}.mp3`;
}

/** Clips to keep offline: every instruction, plus the given extra lines (e.g. the child's name). */
export function voiceClipPaths(gender: VoiceGender, extra: string[] = []): string[] {
  return [...PHRASES, ...extra].map((p) => clipPath(gender, p));
}

/** English clips to keep offline: every line, or only the lessons' lines; plus extra lines (the child's name). */
export function englishClipPaths(gender: VoiceGender, { lessonsOnly = false, extra = [] as string[] } = {}): string[] {
  return [...(lessonsOnly ? EN_LESSON_PHRASES : EN_PHRASES), ...extra].map((p) => clipPath(gender, p, "en"));
}
