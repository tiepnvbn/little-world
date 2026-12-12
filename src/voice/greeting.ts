import type { SpeechPart } from "@/game-engine/audio";
import type { NameRecording } from "@/services/storage/name-recording";
import type { LangMode } from "@/i18n/lang";
import { knownNickname, normalizeName } from "./names";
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
 * English: "Hi <recording>! What shall we play today?" (built-in names are
 * Vietnamese recordings, so English mode only uses a parent's recording).
 * Bilingual: the Vietnamese greeting, then "Hello!".
 */
export function greetingParts(nickname: string, recording: NameRecording | null, mode: LangMode = "vi"): SpeechPart[] {
  const voice = nameVoice(nickname, recording);
  if (mode === "en") {
    return voice === "recording" ? [en(E.hello), recording!.blob, en(E.greetingRest)] : [en(E.greeting)];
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
