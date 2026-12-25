import { shuffle, type Rng } from "./random";

/**
 * Dealing questions so a replay is not the round the child just played. Every
 * question has a key; the keys already asked are kept per child and per game
 * (asked.ts). A deck deals questions never asked first, then ones not asked
 * for the longest time, so the whole pool comes by before anything returns.
 */

/** Keys of the questions asked before, the latest one last. */
export type Asked = readonly string[];

export interface Deck<T> {
  /**
   * The next card; with `ok`, the first one that passes (any card when none does).
   * Never the same card twice running while there is another one.
   */
  draw(ok?: (x: T) => boolean): T;
}

/** `n` is how many cards the play will take: it decides how far back a question must have been asked to return. */
export function deck<T>(pool: readonly T[], n: number, keyOf: (x: T) => string, asked: Asked, rng: Rng): Deck<T> {
  const lastAsked = new Map(asked.map((k, i) => [k, i]));
  const at = (x: T) => lastAsked.get(keyOf(x)) ?? -1;
  const mixed = shuffle(pool, rng);
  const fresh = mixed.filter((x) => at(x) < 0);
  const old = mixed.filter((x) => at(x) >= 0).sort((a, b) => at(a) - at(b));
  // Which old ones come back is mixed, or every second replay would be the same round again.
  const back = Math.max(0, Math.max(n, Math.ceil(pool.length / 2)) - fresh.length);
  const cards = [...fresh, ...shuffle(old.slice(0, back), rng), ...old.slice(back)];
  let last = asked.at(-1);
  return {
    draw(ok = () => true) {
      const find = () => cards.findIndex((x) => keyOf(x) !== last && ok(x));
      let i = find();
      if (i < 0) {
        // Used up, or nothing left that fits: put the whole pool back underneath.
        cards.push(...shuffle(pool, rng));
        i = find();
      }
      const [card] = cards.splice(Math.max(0, i), 1);
      last = keyOf(card);
      return card;
    },
  };
}

/** `n` different cards off a deck: one board, one list. */
export function hand<T>(d: Deck<T>, n: number): T[] {
  const cards: T[] = [];
  while (cards.length < n) cards.push(d.draw((x) => !cards.includes(x)));
  return cards;
}

/** `n` cards from the pool; none comes twice while the pool is big enough. */
export function deal<T>(pool: readonly T[], n: number, keyOf: (x: T) => string, asked: Asked, rng: Rng): T[] {
  const d = deck(pool, n, keyOf, asked, rng);
  return Array.from({ length: n }, () => d.draw());
}
