import type { SpeechPart } from "@/game-engine/audio";
import type { NameRecording } from "@/services/storage/name-recording";
import type { LangMode } from "@/i18n/lang";
import { ENGLISH_NICKNAMES, knownNickname, normalizeName } from "./names";
import { P } from "./phrases";
import { E } from "./phrases-en";
import { en } from "./speech";

/** How the child's name will be spoken. */
export type NameVoice = "recording" | "builtin" | "none";

export function nameVoice(nickname: string, recording: NameRecording | null): NameVoice {
  if (recording && recording.name === normalizeName(nickname)) return "recording";
  if (knownNickname(nickname)) return "builtin";
  return "none";
}

/**
 * "Chào <tên>! Hôm nay mình chơi gì nào?" with the best available name audio.
 * English: "Hi <recording>! What shall we play today?", or "Hi Chip! ..." for
 * nicknames that read naturally in English (see ENGLISH_NICKNAMES).
 * Bilingual: the Vietnamese greeting, then "Hello!".
 */
export function greetingParts(nickname: string, recording: NameRecording | null, mode: LangMode = "vi"): SpeechPart[] {
  const voice = nameVoice(nickname, recording);
  if (mode === "en") {
    if (voice === "recording") return [en(E.hello), recording!.blob, en(E.greetingRest)];
    const known = knownNickname(nickname);
    return known && ENGLISH_NICKNAMES.includes(known) ? [en(E.helloName(known))] : [en(E.greeting)];
  }
  let parts: SpeechPart[];
  switch (voice) {
    case "recording":
      parts = [P.hello, recording!.blob, P.greetingRest];
      break;
    case "builtin":
      parts = [P.helloName(knownNickname(nickname)!)];
      break;
    default:
      parts = [P.greeting];
  }
  return mode === "bi" ? [...parts, en(E.word("hello"))] : parts;
}
