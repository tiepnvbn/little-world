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
  return { title: game ? `${game.title} – Little World` : "Little World" };
}

export default async function Page({ params }: PageProps<"/games/[gameId]">) {
  const { gameId } = await params;
  if (!getGame(gameId)) notFound();
  return <GamePage gameId={gameId} />;
}
