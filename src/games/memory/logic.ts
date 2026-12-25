import type { PlayLevel } from "@/game-engine/types";
import { deck, hand, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { ANIMALS, type Animal } from "@/games/animal-sounds/data";
import { PLACE_PICTURES, type PlacePicture } from "@/games/shared/placePictures";

/** Card ids: an animal id, or "w:<word>" for a picture of a place word. */
const WORD = "w:";

export type CardFace = { kind: "animal"; animal: Animal; emoji: string } | { kind: "word"; pic: PlacePicture; emoji: string };

export function cardFace(id: string): CardFace {
  if (id.startsWith(WORD)) {
    const pic = PLACE_PICTURES.find((p) => p.word === id.slice(WORD.length));
    if (pic) return { kind: "word", pic, emoji: pic.emoji };
  }
  const animal = ANIMALS.find((a) => a.id === id) ?? ANIMALS[0];
  return { kind: "animal", animal, emoji: animal.emoji };
}

export interface MemoryConfig {
  pairs: number;
  boards: number;
  /** Seconds every card is shown face up at the start (a peek for little ones). */
  peek: number;
}

export function memoryConfig(age: PlayLevel): MemoryConfig {
  switch (age) {
    case 2:
      return { pairs: 2, boards: 3, peek: 2 };
    case 3:
      return { pairs: 3, boards: 3, peek: 1.5 };
    case 4:
      return { pairs: 4, boards: 3, peek: 1 };
    case 5:
      return { pairs: 6, boards: 2, peek: 0 };
    default:
      return { pairs: 8, boards: 2, peek: 0 };
  }
}

/** One board: animal ids, each twice, in a random order. */
export interface MemoryBoard {
  cards: string[];
}

/**
 * `met`: pictures of place words the child has met. When there are enough,
 * the last board uses them, so words from the map come back here.
 */
export function buildBoards(cfg: MemoryConfig, rng: Rng = Math.random, met: PlacePicture[] = [], asked: Asked = []): MemoryBoard[] {
  // Boards of one play, and of the next, turn over other pictures while there are any.
  const cards = (ids: string[], boards: number) => deck(ids, cfg.pairs * boards, (id) => id, asked, rng);
  const animals = cards(ANIMALS.map((a) => a.id), cfg.boards);
  return Array.from({ length: cfg.boards }, (_, i) => {
    const words = i === cfg.boards - 1 && met.length >= cfg.pairs;
    const ids = hand(words ? cards(met.map((p) => WORD + p.word), 1) : animals, cfg.pairs);
    return { cards: shuffle([...ids, ...ids], rng) };
  });
}

/** Turning over two different cards is part of the game: be generous. */
export function memoryStars(misses: number, pairs: number): number {
  if (misses <= pairs * 1.5) return 3;
  if (misses <= pairs * 3) return 2;
  return 1;
}
