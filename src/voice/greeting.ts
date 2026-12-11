import type { SpeechPart } from "@/game-engine/audio";
import type { NameRecording } from "@/services/storage/name-recording";
import { knownNickname, normalizeName } from "./names";
import { P } from "./phrases";

/** How the child's name will be spoken. */
export type NameVoice = "recording" | "builtin" | "none";

export function nameVoice(nickname: string, recording: NameRecording | null): NameVoice {
  if (recording && recording.name === normalizeName(nickname)) return "recording";
  if (knownNickname(nickname)) return "builtin";
  return "none";
}

/** "Chào <tên>! Hôm nay mình chơi gì nào?" with the best available name audio. */
export function greetingParts(nickname: string, recording: NameRecording | null): SpeechPart[] {
  switch (nameVoice(nickname, recording)) {
    case "recording":
      return [P.hello, recording!.blob, P.greetingRest];
    case "builtin":
      return [P.helloName(knownNickname(nickname)!)];
    default:
      return [P.greeting];
  }
}

