"use client";

import { useCallback, useEffect, type ReactNode } from "react";
import { speakParts, type SpeechPart } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { RoundDots } from "@/components/kids-ui/RoundDots";
import { SpeakerButton } from "@/components/kids-ui/SpeakerButton";
import type { Line } from "@/voice/lines";

/**
 * Dots and the "listen again" button above a field that fills the rest of the screen; says `ask` when a round starts.
 * Give `onAgain` when there is more to hear again than `ask` (a tune, a list): the button then does that instead.
 */
export function Shell({ total, index, accent, ask, quiet, onAgain, children }: { total: number; index: number; accent: string; ask: Line | SpeechPart[]; quiet: boolean; onAgain?: () => void; children: ReactNode }) {
  const { t, ui } = useI18n();
  const prompt = useCallback(() => speakParts("vi" in ask ? t.line(ask) : ask), [t, ask]);
  useEffect(() => {
    if (quiet) return;
    const id = setTimeout(() => void prompt(), 350);
    return () => clearTimeout(id);
  }, [index, quiet, prompt]);

  return (
    <div className="flex h-full flex-col items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-5">
      <div className="flex shrink-0 items-center gap-4">
        <SpeakerButton onClick={onAgain ?? (() => void prompt())} accent={accent} label={ui.listen} />
        <RoundDots total={total} done={index} accent={accent} />
      </div>
      <div className="relative min-h-0 w-full max-w-4xl flex-1 self-center">{children}</div>
    </div>
  );
}
