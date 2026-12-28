import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES, PATH_GAMES, getGame } from "@/game-engine/registry";
import { GamePage } from "./GamePage";

export function generateStaticParams() {
  return [...GAMES, ...PATH_GAMES].map((g) => ({ gameId: g.id }));
}

export async function generateMetadata({ params }: PageProps<"/games/[gameId]">): Promise<Metadata> {
  const { gameId } = await params;
  const game = getGame(gameId);
  return {
    title: game ? `${game.title} – Little World` : "Little World",
    // Path lessons only make sense when opened from the path, so search engines skip them.
    ...(PATH_GAMES.some((g) => g.id === gameId) && { robots: { index: false } }),
  };
}

export default async function Page({ params }: PageProps<"/games/[gameId]">) {
  const { gameId } = await params;
  if (!getGame(gameId)) notFound();
  return <GamePage gameId={gameId} />;
}
