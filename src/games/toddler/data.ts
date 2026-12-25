import type { Species } from "@/games/episodes/Critter";
import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { pick, sample, shuffle, type Rng } from "@/game-engine/random";
import { line, type Line } from "@/voice/lines";

/**
 * Four small games made for 2-year-olds: every touch does something, nothing is
 * timed, and a miss is only another try. Big targets, one thing to do at a time.
 */

// --- Chạm vỡ bong bóng ----------------------------------------------------------------

export interface BubbleColor {
  id: string;
  hex: string;
  ask: Line;
  /** Said when the child pops at another colour. */
  name: Line;
}

const B = (id: string, hex: string, vi: string, en: string): BubbleColor => ({
  id,
  hex,
  ask: line(`Bé chạm bong bóng màu ${vi} nhé!`, `Pop the ${en} bubbles!`),
  name: line(`Đây là màu ${vi}.`, `This one is ${en}.`),
});

/** Four colours no child mixes up. */
export const BUBBLES: BubbleColor[] = [B("red", "#EF4444", "đỏ", "red"), B("yellow", "#FACC15", "vàng", "yellow"), B("blue", "#3B82F6", "xanh dương", "blue"), B("green", "#22C55E", "xanh lá", "green")];
export const bubbleById = (id: string) => BUBBLES.find((b) => b.id === id) ?? BUBBLES[0];

export const POP_TEXT = {
  all: line("Bong bóng bay kìa! Bé chạm cho vỡ hết nhé!", "Look, bubbles! Pop them all!"),
  done: line("Bốp bốp! Vỡ hết rồi!", "Pop, pop! All gone!"),
};

export interface PopRound {
  bubbles: string[];
  /** Only this colour, or every bubble. */
  color?: string;
}

export function popRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): PopRound[] {
  const sizes = level <= 2 ? [3, 4, 5] : level === 3 ? [4, 6, 6, 6] : [6, 8, 8, 9];
  const free = level <= 2 ? 3 : 1;
  const targets = deal(BUBBLES.map((b) => b.id), BUBBLES.length, (id) => id, asked, rng);
  return sizes.map((n, i) => {
    if (i < free) return { bubbles: Array.from({ length: n }, () => pick(BUBBLES, rng).id) };
    const color = targets[i % targets.length];
    const others = targets.filter((c) => c !== color);
    const mine = Math.ceil(n / 2);
    return { color, bubbles: shuffle([...Array.from({ length: mine }, () => color), ...Array.from({ length: n - mine }, () => pick(others, rng))], rng) };
  });
}

// --- Tưới hoa cho nở ------------------------------------------------------------------

export interface FlowerKind {
  id: string;
  emoji: string;
  open: Line;
}

const F = (id: string, emoji: string, vi: string, en: string): FlowerKind => ({ id, emoji, open: line(`Hoa ${vi} nở rồi!`, `The ${en} is open!`) });

export const FLOWERS: FlowerKind[] = [F("sunflower", "🌻", "hướng dương", "sunflower"), F("tulip", "🌷", "tu líp", "tulip"), F("daisy", "🌼", "cúc", "daisy"), F("blossom", "🌸", "đào", "peach blossom")];
export const flowerById = (id: string) => FLOWERS.find((f) => f.id === id) ?? FLOWERS[0];

export const WATER_TEXT = {
  ask: line("Hoa khát nước rồi! Bé chạm vào từng chậu để tưới nhé!", "The flowers are thirsty! Touch each pot to water it!"),
  done: line("Vườn hoa đẹp quá! Bướm đến chơi rồi!", "What a pretty garden! Here comes a butterfly!"),
};

export interface WaterRound {
  flowers: string[];
  /** Drops of water a flower needs to open. */
  drops: number;
}

export function waterRounds(level: PlayLevel, rng: Rng = Math.random): WaterRound[] {
  const sizes = level <= 2 ? [2, 3, 3] : level === 3 ? [3, 4, 4] : [4, 4, 6];
  return sizes.map((n) => ({ drops: level <= 2 ? 2 : 3, flowers: Array.from({ length: Math.ceil(n / FLOWERS.length) }, () => shuffle(FLOWERS.map((f) => f.id), rng)).flat().slice(0, n) }));
}

// --- Lăn bóng cho bạn -----------------------------------------------------------------

export interface BallFriend {
  id: Species;
  name: Line;
  ask: Line;
  caught: Line;
}

const P = (id: Species, vi: string, en: string): BallFriend => ({
  id,
  name: line(vi, en),
  ask: line(`Bé lăn bóng cho ${vi} nhé!`, `Roll the ball to ${en}!`),
  caught: line(`${vi} bắt được bóng rồi!`, `${en} caught the ball!`),
});

export const BALL_FRIENDS: BallFriend[] = [P("bear", "Gấu", "Bear"), P("rabbit", "Thỏ", "Bunny"), P("cat", "Mèo", "Kitty"), P("dog", "Cún", "Puppy"), P("frog", "Ếch", "Froggy")];
export const ballFriend = (id: string) => BALL_FRIENDS.find((f) => f.id === id) ?? BALL_FRIENDS[0];

export const BALL_TEXT = {
  how: line("Bé đặt tay lên quả bóng, rồi đẩy lên nhé!", "Put your finger on the ball and push it up!"),
  missed: line("Suýt trúng rồi! Bé lăn lại nhé!", "So close! Roll it again!"),
  other: line("Bạn này chưa đến lượt. Bé lăn cho đúng bạn nhé!", "It's not this friend's turn. Try the other one!"),
};

export interface BallRound {
  friend: Species;
  /** Everyone standing there, with where: 0 left, 1 middle, 2 right. */
  stand: { id: Species; at: 0 | 1 | 2 }[];
}

export function ballRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): BallRound[] {
  const friends = deal(BALL_FRIENDS, level <= 2 ? 4 : 5, (f) => f.id, asked, rng).map((f) => f.id);
  return friends.map((friend) => {
    if (level <= 2) return { friend, stand: [{ id: friend, at: 1 }] };
    if (level === 3) return { friend, stand: [{ id: friend, at: pick([0, 1, 2] as const, rng) }] };
    const other = pick(BALL_FRIENDS.filter((f) => f.id !== friend), rng).id;
    const [a, b] = shuffle([0, 2] as const, rng);
    return { friend, stand: [{ id: friend, at: a }, { id: other, at: b }] };
  });
}

/** How far from a friend's middle a ball still counts as caught, as a part of the field's width; at age 2 every push up is a good one. */
export const catchReach = (level: PlayLevel) => (level <= 2 ? Infinity : level === 3 ? 0.24 : 0.2);

/** Which friend a push from (0, 0) by (dx, dy) reaches; `far` is the way up to the friends, `width` the field's. */
export function ballLands(push: { dx: number; dy: number }, far: number, width: number, stand: BallRound["stand"], reach: number): Species | null {
  if (push.dy >= 0) return null;
  const x = 0.5 + (push.dx / -push.dy) * (far / width);
  const near = stand.map((s) => ({ id: s.id, d: Math.abs(x - standX(s.at)) })).sort((a, b) => a.d - b.d)[0];
  return near && near.d <= reach ? near.id : null;
}

/** Where a spot is across the field, 0 to 1. */
export const standX = (at: 0 | 1 | 2) => [0.2, 0.5, 0.8][at];

// --- Dỗ bạn nín khóc ------------------------------------------------------------------

export interface Sorrow {
  id: string;
  friend: Species;
  /** What helps. */
  emoji: string;
  label: Line;
  /** Things that would help here too: never offered beside it. */
  also: string[];
  ask: Line;
  better: Line;
}

const C = (id: string, friend: Species, emoji: string, label: Line, also: string[], ask: Line, better: Line): Sorrow => ({ id, friend, emoji, label, also, ask, better });

export const SORROWS: Sorrow[] = [
  C("hungry", "bear", "🍲", line("bát súp", "soup"), ["thirsty"], line("Gấu đói bụng, Gấu khóc rồi. Bé cho Gấu ăn nhé!", "Bear is hungry and crying. Give Bear some food!"), line("Gấu no bụng, hết khóc rồi! Cảm ơn bé!", "Bear is full and happy now! Thank you!")),
  C("thirsty", "rabbit", "🥤", line("cốc nước", "a drink"), ["hungry"], line("Thỏ khát nước quá. Bé cho Thỏ uống nước nhé!", "Bunny is so thirsty. Give Bunny a drink!"), line("Thỏ hết khát, Thỏ cười rồi!", "Bunny feels better and smiles!")),
  C("cold", "cat", "🧣", line("khăn quàng", "a scarf"), ["sleepy", "wet", "lonely", "hungry"], line("Mèo lạnh quá, Mèo run rồi. Bé quàng khăn cho Mèo nhé!", "Kitty is cold and shivering. Give Kitty a scarf!"), line("Mèo ấm rồi, Mèo vui lắm!", "Kitty is warm and happy!")),
  C("sleepy", "panda", "🛏️", line("cái giường", "a bed"), ["lonely"], line("Gấu Trúc buồn ngủ, mếu máo rồi. Bé cho bạn đi ngủ nhé!", "Panda is sleepy and grumpy. Help Panda go to bed!"), line("Gấu Trúc được nằm nghỉ, dễ chịu quá!", "Panda can rest now. That feels good!")),
  C("dark", "frog", "🔦", line("đèn pin", "a torch"), ["lonely"], line("Trời tối, Ếch sợ quá. Bé bật đèn cho Ếch nhé!", "It's dark and Froggy is scared. Turn on a light!"), line("Sáng rồi! Ếch không sợ nữa!", "It's bright now! Froggy isn't scared any more!")),
  C("wet", "dog", "🧻‍💧", line("khăn khô", "a dry towel"), ["cold", "rain"], line("Cún bị ướt hết rồi. Bé lau khô cho Cún nhé!", "Puppy is all wet. Dry Puppy with a towel!"), line("Cún khô rồi, Cún vẫy đuôi kìa!", "Puppy is dry and wags its tail!")),
  C("hurt", "rabbit", "🩹", line("băng dán", "a plaster"), ["lonely"], line("Thỏ bị ngã, đau chân quá. Bé dán băng cho Thỏ nhé!", "Bunny fell and hurt a leg. Put a plaster on it!"), line("Thỏ đỡ đau rồi! Cảm ơn bé!", "It doesn't hurt so much now! Thank you!")),
  C("ball", "cat", "🏀", line("quả bóng", "a ball"), ["lonely"], line("Mèo mất quả bóng, Mèo buồn lắm. Bé tìm bóng cho Mèo nhé!", "Kitty lost a ball and is sad. Find Kitty's ball!"), line("Bóng đây rồi! Mèo cười thật tươi!", "Here's the ball! Kitty has a big smile!")),
  C("rain", "frog", "☂️", line("cái ô", "an umbrella"), ["wet"], line("Mưa rơi trúng Ếch con rồi. Bé che ô cho Ếch nhé!", "It's raining on Froggy. Hold up an umbrella!"), line("Ếch không bị ướt nữa, Ếch vui quá!", "Froggy stays dry and happy!")),
  C("lonely", "bear", "🤗", line("cái ôm", "a hug"), ["cold", "sleepy", "dark", "hurt", "ball"], line("Gấu chơi một mình, Gấu buồn. Bé ôm Gấu một cái nhé!", "Bear is all alone and sad. Give Bear a hug!"), line("Ôm một cái, Gấu hết buồn liền!", "One hug, and Bear feels better!")),
];
export const sorrowById = (id: string) => SORROWS.find((s) => s.id === id) ?? SORROWS[0];

export const COMFORT_TEXT = { still: line("Bạn vẫn còn khóc. Mình thử cái khác nhé!", "Your friend is still crying. Let's try something else!") };

export interface ComfortRound {
  answer: string;
  options: string[];
}

export function comfortRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): ComfortRound[] {
  const n = level <= 2 ? 2 : level === 3 ? 3 : 4;
  return deal(SORROWS, level <= 2 ? 4 : 5, (s) => s.id, asked, rng).map((s) => ({
    answer: s.id,
    options: shuffle([s.id, ...sample(SORROWS.filter((x) => x.id !== s.id && !s.also.includes(x.id) && !x.also.includes(s.id)), n - 1, rng).map((x) => x.id)], rng),
  }));
}

/** Every line of the four games, for the voice scripts. */
export function toddlerLines(): Line[] {
  return [
    ...Object.values(POP_TEXT),
    ...BUBBLES.flatMap((b) => [b.ask, b.name]),
    ...Object.values(WATER_TEXT),
    ...FLOWERS.map((f) => f.open),
    ...Object.values(BALL_TEXT),
    ...BALL_FRIENDS.flatMap((f) => [f.ask, f.caught]),
    ...Object.values(COMFORT_TEXT),
    ...SORROWS.flatMap((s) => [s.ask, s.better]),
  ];
}
