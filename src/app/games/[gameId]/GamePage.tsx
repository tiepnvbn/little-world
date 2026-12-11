"use client";

import { GameContainer } from "@/game-engine/GameContainer";

export function GamePage({ gameId }: { gameId: string }) {
  return <GameContainer gameId={gameId} />;
}
