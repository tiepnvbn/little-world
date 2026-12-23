"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GameContainer } from "@/game-engine/GameContainer";
import type { LessonStep } from "@/game-engine/types";
import { PATH_GAME_IDS, isGameFree } from "@/game-engine/world";
import { usePremium } from "@/services/premium/premium";
import { LockedPlace } from "@/components/kids-ui/LockedPlace";
import { LoadingBear } from "@/components/kids-ui/LoadingBear";

/** The lesson and step in the address, when the game is played as a step of the twelve-week path. */
function useLessonStep(): LessonStep | null {
  const q = useSearchParams();
  const lesson = Number(q.get("lesson"));
  const step = Number(q.get("step"));
  return q.has("lesson") && q.has("step") && Number.isInteger(lesson) && Number.isInteger(step) ? { lesson, step } : null;
}

export function GamePage({ gameId }: { gameId: string }) {
  return (
    <Suspense
      fallback={
        <div className="h-dvh">
          <LoadingBear />
        </div>
      }
    >
      <OpenGame gameId={gameId} />
    </Suspense>
  );
}

function OpenGame({ gameId }: { gameId: string }) {
  const premium = usePremium();
  const lesson = useLessonStep();
  const key = lesson ? `${gameId}:${lesson.lesson}:${lesson.step}` : gameId;
  if (isGameFree(gameId)) return <GameContainer key={key} gameId={gameId} lesson={lesson} />;
  // Unknown until the device's state is read (server render, first paint).
  if (premium == null)
    return (
      <div className="h-dvh">
        <LoadingBear />
      </div>
    );
  return premium.unlocked ? <GameContainer key={key} gameId={gameId} lesson={lesson} /> : <LockedPlace gameId={gameId} {...(PATH_GAME_IDS.includes(gameId) ? { title: "12 tuần vào lớp 1", icon: "🎒" } : {})} />;
}
