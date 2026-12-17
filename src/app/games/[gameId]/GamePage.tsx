"use client";

import { GameContainer } from "@/game-engine/GameContainer";
import { isGameFree } from "@/game-engine/world";
import { usePremium } from "@/services/premium/premium";
import { LockedPlace } from "@/components/kids-ui/LockedPlace";
import { LoadingBear } from "@/components/kids-ui/LoadingBear";

export function GamePage({ gameId }: { gameId: string }) {
  const premium = usePremium();
  if (isGameFree(gameId)) return <GameContainer key={gameId} gameId={gameId} />;
  // Unknown until the device's state is read (server render, first paint).
  if (premium == null)
    return (
      <div className="h-dvh">
        <LoadingBear />
      </div>
    );
  return premium.unlocked ? <GameContainer key={gameId} gameId={gameId} /> : <LockedPlace gameId={gameId} />;
}
