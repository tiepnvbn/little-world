"use client";

import { Suspense, useLayoutEffect, useState } from "react";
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

/**
 * Next.js keeps the last few pages alive when the child leaves them. A game must not be: opened
 * again it is another play, maybe at another stop of the map, not the stars of the last one.
 * So it is taken down when its page is hidden and built anew when it shows.
 */
function useVisit() {
  const [visit, setVisit] = useState({ n: 0, shown: true });
  useLayoutEffect(() => {
    // Runs again each time the page shows; its cleanup each time it hides.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisit((v) => ({ ...v, shown: true }));
    return () => setVisit((v) => ({ n: v.n + 1, shown: false }));
  }, []);
  return visit;
}

function OpenGame({ gameId }: { gameId: string }) {
  const visit = useVisit();
  const premium = usePremium();
  const lesson = useLessonStep();
  const key = `${visit.n}:${lesson ? `${gameId}:${lesson.lesson}:${lesson.step}` : gameId}`;
  if (!visit.shown) return null;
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
