import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import type { Rng } from "@/game-engine/random";
import { MARKET, type VocabWord } from "@/games/vocab/words";

/**
 * "Shopping with Mum": the child's character walks round a small supermarket,
 * puts the things on mum's list in the cart, then talks to the cashier by
 * picking what to say and pays with coins. Pure data and rules, no React.
 */

/** Things on the shelves of the role-play shop, with a picture for the list. */
export const SHOP_ITEMS: { id: string; emoji: string }[] = [
  { id: "apple", emoji: "🍎" },
  { id: "banana", emoji: "🍌" },
  { id: "orange", emoji: "🍊" },
  { id: "carrot", emoji: "🥕" },
  { id: "tomato", emoji: "🍅" },
  { id: "watermelon", emoji: "🍉" },
  { id: "milk", emoji: "🥛" },
  { id: "juice", emoji: "🧃" },
  { id: "cheese", emoji: "🧀" },
  { id: "eggs", emoji: "🥚" },
  { id: "bread", emoji: "🍞" },
  { id: "cookies", emoji: "🍪" },
];

const MARKET_WORDS = MARKET.flatMap((p) => p.words);
export const shopWord = (id: string): VocabWord => MARKET_WORDS.find((w) => w.id === id)!;
export const shopEmoji = (id: string) => SHOP_ITEMS.find((i) => i.id === id)?.emoji ?? "🛍️";

/** Little ones fetch two things, older children three. The price is one coin per thing. */
export function listSize(age: PlayLevel): number {
  return age <= 3 ? 2 : 3;
}
export const MAX_LIST = 3;

export function buildShoppingList(age: PlayLevel, rng: Rng = Math.random, asked: Asked = []): string[] {
  return deal(SHOP_ITEMS, listSize(age), (i) => i.id, asked, rng).map((i) => i.id);
}

/** Coins shown at the till: always more than the price, so the child has to count. */
export const COINS_ON_HAND = 5;

/** What the child can answer; `id` names the reply line. */
export interface Reply {
  id: ReplyId;
  emoji: string;
}

export type ReplyId = "fine" | "happy" | "yes" | "no" | "bye" | "seeYou";
export type CashierLine = "hello" | "scan" | "bag" | "bagYes" | "bagNo" | "pay" | "thanks";

/** The talk at the till, in order. A step either waits for a reply or runs on by itself. */
export type TalkStep =
  | { cashier: CashierLine; replies: Reply[] }
  | { cashier: CashierLine; action: "scan" | "pay" | "next" };

export const TALK: TalkStep[] = [
  { cashier: "hello", replies: [{ id: "fine", emoji: "😊" }, { id: "happy", emoji: "😄" }] },
  { cashier: "scan", action: "scan" },
  { cashier: "bag", replies: [{ id: "yes", emoji: "👜" }, { id: "no", emoji: "🙅" }] },
  { cashier: "pay", action: "pay" },
  { cashier: "thanks", replies: [{ id: "bye", emoji: "👋" }, { id: "seeYou", emoji: "🙂" }] },
];

/** The cashier's answer to the bag question. */
export const bagAnswer = (reply: ReplyId): "bagYes" | "bagNo" => (reply === "yes" ? "bagYes" : "bagNo");

/** Vietnamese meaning of the talk, shown under the English outside English-only mode. */
export const TALK_VI: Record<CashierLine | ReplyId, string> = {
  hello: "Xin chào! Bé có khỏe không?",
  scan: "Để cô quét đồ của bé nhé.",
  bag: "Bé có cần túi không?",
  bagYes: "Của bé đây!",
  bagNo: "Được rồi!",
  pay: "", // depends on the price, see ShoppingTrip
  thanks: "Cảm ơn bé! Tạm biệt!",
  fine: "Con khỏe, cảm ơn cô!",
  happy: "Con đang vui lắm!",
  yes: "Có ạ, cảm ơn cô!",
  no: "Không ạ, cảm ơn cô!",
  bye: "Tạm biệt cô!",
  seeYou: "Hẹn gặp lại cô!",
};
