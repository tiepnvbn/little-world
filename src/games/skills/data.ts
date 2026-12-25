import type { Species } from "@/games/episodes/Critter";
import type { PlayLevel } from "@/game-engine/types";
import { deal, deck, hand, type Asked } from "@/game-engine/deck";
import { pick, randInt, sample, shuffle, type Rng } from "@/game-engine/random";
import { line, type Line } from "@/voice/lines";

/**
 * Games for what the app did not train yet: finding what is hidden and doing what
 * is asked (2–3), stopping in time (3–4), keeping a list in mind, following a
 * rule that changes, hearing a rhyme, sharing out evenly, calming down, and for the
 * oldest a drum to copy and a picture to finish (4–5). See docs/AGE-GUIDE.md.
 *
 * The rules and words live here, the screens beside it.
 */

// --- The friends -------------------------------------------------------------------------

interface Friend {
  id: Species;
  vi: string;
  en: string;
}
export const FRIENDS: Friend[] = [
  { id: "bear", vi: "Gấu", en: "Bear" },
  { id: "rabbit", vi: "Thỏ", en: "Bunny" },
  { id: "cat", vi: "Mèo", en: "Kitty" },
  { id: "dog", vi: "Cún", en: "Puppy" },
  { id: "frog", vi: "Ếch", en: "Froggy" },
  { id: "panda", vi: "Gấu Trúc", en: "Panda" },
];
export const friendName = (id: Species): Line => {
  const f = FRIENDS.find((x) => x.id === id)!;
  return { vi: f.vi, en: f.en };
};
const perFriend = (ids: Species[], make: (f: Friend) => Line) => Object.fromEntries(ids.map((id) => [id, make(FRIENDS.find((f) => f.id === id)!)])) as Record<Species, Line>;
const ALL: Species[] = FRIENDS.map((f) => f.id);

// --- Ú òa, ai trốn đấy? ------------------------------------------------------------------

export const HIDE_TEXT = {
  hide: perFriend(ALL, (f) => line(`${f.vi} đi trốn đây! Bé nhìn kỹ nhé!`, `${f.en} is going to hide! Watch closely!`)),
  ask: perFriend(ALL, (f) => line(`${f.vi} trốn ở đâu rồi nhỉ?`, `Where is ${f.en} hiding?`)),
  found: perFriend(ALL, (f) => line(`Ú òa! ${f.vi} đây rồi!`, `Peekaboo! Here is ${f.en}!`)),
  empty: line("Không có ai ở đây cả. Bé tìm tiếp nhé!", "Nobody is here. Keep looking!"),
  other: line("Ô, đây là bạn khác. Bé tìm tiếp nhé!", "Oh, that is another friend. Keep looking!"),
};

export interface HideRound {
  /** Who is behind each bush, or null. */
  bushes: (Species | null)[];
  who: Species;
  /** Ears show above the bush. */
  peek: boolean;
}

export function hideRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): HideRound[] {
  const sizes = level <= 2 ? [2, 2, 3, 3] : level === 3 ? [3, 3, 4, 4] : [4, 4, 5, 5, 6];
  const who = deal(ALL, sizes.length, (id) => id, asked, rng);
  return sizes.map((n, i) => {
    // From age 3 a second friend hides as well, later in the game.
    const others = level <= 2 ? 0 : level === 3 ? (i >= 2 ? 1 : 0) : i >= 2 ? 2 : 1;
    const hidden: (Species | null)[] = [who[i], ...sample(ALL.filter((x) => x !== who[i]), others, rng)];
    return { who: who[i], peek: level <= 2, bushes: shuffle([...hidden, ...Array<null>(n - hidden.length).fill(null)], rng) };
  });
}

// --- Đưa giúp Gấu ------------------------------------------------------------------------

export interface Thing {
  id: string;
  emoji: string;
  name: Line;
}
const T = (id: string, emoji: string, vi: string, en: string): Thing => ({ id, emoji, name: line(vi, en) });

export const GIFTS: Thing[] = [
  T("apple", "🍎", "quả táo", "the apple"),
  T("banana", "🍌", "quả chuối", "the banana"),
  T("milk", "🥛", "cốc sữa", "the milk"),
  T("cookie", "🍪", "cái bánh quy", "the cookie"),
  T("ball", "⚽", "quả bóng", "the ball"),
  T("book", "📖", "quyển sách", "the book"),
  T("hat", "👒", "cái mũ", "the hat"),
  T("flower", "🌷", "bông hoa", "the flower"),
  T("cake", "🍰", "miếng bánh kem", "the cake"),
  T("car", "🚗", "ô tô đồ chơi", "the toy car"),
  T("teddy", "🧸", "con gấu bông", "the teddy bear"),
  T("carrot", "🥕", "củ cà rốt", "the carrot"),
  T("spoon", "🥄", "cái thìa", "the spoon"),
  T("umbrella", "☂️", "cái ô", "the umbrella"),
  T("crayon", "🖍️", "cái bút màu", "the crayon"),
  T("drum", "🥁", "cái trống", "the drum"),
];
export const giftById = (id: string) => GIFTS.find((g) => g.id === id) ?? GIFTS[0];
/** Friends who ask for something. */
export const TAKERS: Species[] = ["bear", "rabbit", "cat"];

const giveKey = (gift: string, to: Species) => `${gift}>${to}`;
const GIVE: Record<string, Line> = Object.fromEntries(
  GIFTS.flatMap((g) => TAKERS.map((to) => [giveKey(g.id, to), line(`Bé đưa ${g.name.vi} cho ${friendName(to).vi} nhé!`, `Give ${g.name.en} to ${friendName(to).en}!`)])),
);
export const giveLine = (gift: string, to: Species) => GIVE[giveKey(gift, to)];
const isThing = (g: Thing) => line(`Đây là ${g.name.vi}.`, `This is ${g.name.en}.`);
export const GIFT_IS: Record<string, Line> = Object.fromEntries(GIFTS.map((g) => [g.id, isThing(g)]));
export const GIVE_TEXT = {
  thanks: perFriend(TAKERS, (f) => line(`${f.vi} cảm ơn bé nhé!`, `${f.en} says thank you!`)),
  notMine: perFriend(TAKERS, (f) => line(`Đây là ${f.vi}. Bé nghe lại nhé!`, `This is ${f.en}. Listen again!`)),
  who: line("Bé đưa cho bạn nào nhỉ?", "Who is it for?"),
};

export interface GiveRound {
  friends: Species[];
  gifts: string[];
  /** What to give to whom, in the order asked. */
  steps: { gift: string; to: Species }[];
}

export function giveRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): GiveRound[] {
  const plan = level <= 2 ? [[1, 2, 1], [1, 2, 1], [1, 3, 1], [1, 3, 1]] : level === 3 ? [[2, 2, 1], [2, 3, 1], [2, 3, 1], [2, 3, 1], [2, 4, 1]] : [[2, 3, 1], [3, 4, 1], [2, 4, 2], [3, 4, 2], [3, 4, 2]];
  // Never asked to bring the same thing until the others had their turn.
  const things = deck(GIFTS.map((g) => g.id), plan.reduce((n, [, , steps]) => n + steps, 0), (id) => id, asked, rng);
  return plan.map(([nFriends, nGifts, nSteps], i) => {
    const friends = level <= 2 ? [TAKERS[i % TAKERS.length]] : shuffle(sample(TAKERS, nFriends, rng), rng);
    const wanted = hand(things, nSteps);
    const others = sample(GIFTS.filter((g) => !wanted.includes(g.id)), nGifts - nSteps, rng).map((g) => g.id);
    const gifts = shuffle([...wanted, ...others], rng);
    const to = nSteps === 1 ? [pick(friends, rng)] : sample(friends, nSteps, rng);
    return { friends, gifts, steps: wanted.map((gift, k) => ({ gift, to: to[k] })) };
  });
}

// --- Đèn xanh, đèn đỏ --------------------------------------------------------------------

export const LIGHT_TEXT = {
  ask: line("Đèn xanh, bé bấm bàn chân cho bạn đi. Đèn đỏ thì dừng tay lại nhé!", "Green light: tap the foot to walk. Red light: hands off!"),
  red: line("Đèn đỏ! Dừng lại nào!", "Red light! Stop!"),
  green: line("Đèn xanh rồi! Đi thôi!", "Green light! Go!"),
  oops: line("Đèn đỏ thì mình đứng yên. Chờ đèn xanh nhé!", "We stand still at the red light. Wait for green!"),
  waited: line("Giỏi quá! Bé biết chờ đèn xanh!", "Well done! You waited for the green light!"),
  home: line("Đến nơi rồi! Bạn đi đường an toàn quá!", "We made it! What a safe walk!"),
};

export interface LightRound {
  who: Species;
  /** Where the walk ends. */
  goal: string;
  steps: number;
  /** Lengths of the lights in ms: green, red, green, red... The last one repeats. */
  lights: number[];
  /** A yellow light warns before the red one. */
  yellow: boolean;
}

export function lightRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): LightRound[] {
  const rounds = level <= 3 ? 3 : level <= 5 ? 4 : 5;
  // How many steps, how long green and red last.
  const [steps, green, red] = level <= 2 ? [7, [4200, 5200], [2200, 2800]] : level === 3 ? [9, [3400, 4600], [2600, 3400]] : level === 4 ? [11, [2600, 4000], [2600, 4200]] : level === 5 ? [13, [1900, 3600], [2400, 4800]] : [15, [1500, 3200], [2200, 5200]];
  const who = deal(ALL, rounds, (id) => id, asked, rng);
  const goals = deal(["🏠", "🏫", "🏞️", "🏥", "🏖️"], rounds, (id) => id, asked, rng);
  return who.map((w, i) => ({
    who: w,
    goal: goals[i],
    steps,
    yellow: level >= 4,
    lights: Array.from({ length: 24 }, (_, k) => (k % 2 ? randInt(red[0], red[1], rng) : randInt(green[0], green[1], rng))),
  }));
}
/** A finger already on its way when the light changes is no mistake. */
export const LIGHT_GRACE_MS = 550;
export const YELLOW_MS = 1000;

// --- Nhớ hộ Gấu --------------------------------------------------------------------------

export const PACK_THINGS: Thing[] = [
  T("hat", "👒", "cái mũ", "a hat"),
  T("ball", "⚽", "quả bóng", "a ball"),
  T("bread", "🍞", "bánh mì", "bread"),
  T("water", "🥤", "cốc nước", "a drink"),
  T("banana", "🍌", "quả chuối", "a banana"),
  T("umbrella", "☂️", "cái ô", "an umbrella"),
  T("book", "📖", "quyển sách", "a book"),
  T("torch", "🔦", "cái đèn pin", "a torch"),
  T("teddy", "🧸", "con gấu bông", "a teddy bear"),
  T("camera", "📷", "cái máy ảnh", "a camera"),
  T("socks", "🧦", "đôi tất", "socks"),
  T("kite", "🪁", "cái diều", "a kite"),
  T("apple", "🍎", "quả táo", "an apple"),
  T("scarf", "🧣", "cái khăn", "a scarf"),
  T("sunglasses", "🕶️", "cái kính râm", "sunglasses"),
  T("gloves", "🧤", "đôi găng tay", "gloves"),
  T("shoes", "👟", "đôi giày", "shoes"),
  T("coat", "🧥", "cái áo khoác", "a coat"),
  T("map", "🗺️", "tấm bản đồ", "a map"),
  T("tent", "⛺", "cái lều", "a tent"),
  T("key", "🔑", "cái chìa khoá", "a key"),
  T("soap", "🧼", "bánh xà phòng", "soap"),
  T("clock", "⏰", "cái đồng hồ", "a clock"),
  T("bucket", "🪣", "cái xô", "a bucket"),
  T("spoon", "🥄", "cái thìa", "a spoon"),
  T("drum", "🥁", "cái trống", "a drum"),
  T("guitar", "🎸", "cây đàn", "a guitar"),
  T("crayon", "🖍️", "cái bút màu", "a crayon"),
  T("puzzle", "🧩", "bộ xếp hình", "a puzzle"),
  T("car", "🚗", "ô tô đồ chơi", "a toy car"),
  T("carrot", "🥕", "củ cà rốt", "a carrot"),
  T("grapes", "🍇", "chùm nho", "grapes"),
  T("orange", "🍊", "quả cam", "an orange"),
  T("corn", "🌽", "bắp ngô", "corn"),
  T("egg", "🥚", "quả trứng", "an egg"),
  T("milk", "🥛", "cốc sữa", "milk"),
  T("cookie", "🍪", "cái bánh quy", "a cookie"),
  T("candy", "🍬", "cái kẹo", "candy"),
];
export const packThing = (id: string) => PACK_THINGS.find((x) => x.id === id) ?? PACK_THINGS[0];
export const PACK_SAY: Record<string, Line> = Object.fromEntries(PACK_THINGS.map((x) => [x.id, line(`${cap(x.name.vi)}.`, `${cap(x.name.en)}.`)]));
export const PACK_TEXT = {
  trip: line("Gấu đi chơi. Bé nhớ hộ Gấu những món này nhé!", "Bear is going on a trip. Remember these things for Bear!"),
  heard: line("Lần này chỉ nghe thôi nhé! Gấu cần mang theo:", "Just listen this time! Bear needs:"),
  ask: line("Gấu cần mang những gì nhỉ? Bé bỏ vào ba lô nhé!", "What does Bear need? Put it in the backpack!"),
  no: line("Món này Gấu không cần. Bé nhớ lại xem!", "Bear doesn't need this one. Think back!"),
  look: line("Bé nhìn lại một lần nữa nhé!", "Have one more look!"),
  done: line("Đủ hết rồi! Bé nhớ giỏi quá!", "That's everything! What a good memory!"),
};

export interface PackRound {
  need: string[];
  tray: string[];
  /** Only heard, not shown. */
  heard: boolean;
}

export function packRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): PackRound[] {
  const [sizes, tray, heardFrom] = level <= 2 ? [[1, 1, 2], 3, 9] : level === 3 ? [[1, 2, 2, 2], 4, 9] : level === 4 ? [[2, 2, 3, 3], 6, 9] : level === 5 ? [[2, 3, 3, 3, 4], 8, 3] : [[3, 3, 4, 4, 5], 9, 2];
  const things = deck(PACK_THINGS.map((x) => x.id), sizes.reduce((a, b) => a + b, 0), (id) => id, asked, rng);
  return sizes.map((n, i) => {
    const need = hand(things, n);
    const more = sample(PACK_THINGS.filter((x) => !need.includes(x.id)), tray - n, rng).map((x) => x.id);
    return { need, tray: shuffle([...need, ...more], rng), heard: i >= heardFrom };
  });
}

// --- Đổi luật rồi! -----------------------------------------------------------------------

export type Rule = "color" | "shape";
export const RULE_COLORS = { red: "#EF4444", blue: "#3B82F6", yellow: "#FACC15", green: "#22C55E" } as const;
export type RuleColor = keyof typeof RULE_COLORS;
export const RULE_SHAPES = ["star", "heart", "flower", "moon"] as const;
export type RuleShape = (typeof RULE_SHAPES)[number];
export interface RuleCard {
  color: RuleColor;
  shape: RuleShape;
}

export const RULE_TEXT = {
  color: line("Bé xếp theo màu nhé! Cùng màu thì vào cùng giỏ.", "Sort by colour! The same colour goes in the same basket."),
  shape: line("Bé xếp theo hình nhé! Cùng hình thì vào cùng giỏ.", "Sort by shape! The same shape goes in the same basket."),
  toColor: line("Đổi luật rồi! Bây giờ xếp theo màu nhé!", "New rule! Now sort by colour!"),
  toShape: line("Đổi luật rồi! Bây giờ xếp theo hình nhé!", "New rule! Now sort by shape!"),
  notColor: line("Luật bây giờ là màu. Bé nhìn màu nhé!", "The rule is colour now. Look at the colour!"),
  notShape: line("Luật bây giờ là hình. Bé nhìn hình nhé!", "The rule is shape now. Look at the shape!"),
};

export interface RuleRound {
  rule: Rule;
  /** The rule is another one than for the card before. */
  switched: boolean;
  card: RuleCard;
  baskets: [RuleCard, RuleCard];
}

/** What a round is remembered by: the colours and shapes on the baskets. */
export const ruleKeys = (r: RuleRound) => r.baskets.flatMap((b) => [b.color, b.shape]);

/** The basket a card belongs in: 0 or 1. */
export const basketFor = (r: Pick<RuleRound, "rule" | "card" | "baskets">) => (r.baskets[0][r.rule] === r.card[r.rule] ? 0 : 1);

export function ruleRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): RuleRound[] {
  const first: Rule = pick(["color", "shape"] as const, rng);
  const second: Rule = first === "color" ? "shape" : "color";
  const run = (rule: Rule, n: number) => Array<Rule>(n).fill(rule);
  const rules =
    level <= 3 ? [...run(first, 3), ...run(second, 3)]
    : level === 4 ? [...run(first, 4), ...run(second, 4)]
    : level === 5 ? [...run(first, 3), ...run(second, 3), ...run(first, 2), ...run(second, 2)]
    : [...run(first, 2), ...run(second, 2), ...run(first, 2), ...run(second, 1), ...run(first, 1), ...run(second, 2), ...run(first, 1), ...run(second, 1)];
  const [c1, c2] = deal(Object.keys(RULE_COLORS) as RuleColor[], 2, (c) => c, asked, rng);
  const [s1, s2] = deal(RULE_SHAPES, 2, (s) => s, asked, rng);
  // One basket shows a red star, the other a blue heart; every card is a blue star or a red heart, so only the rule can tell.
  const baskets: [RuleCard, RuleCard] = [{ color: c1, shape: s1 }, { color: c2, shape: s2 }];
  const cards: RuleCard[] = [{ color: c1, shape: s2 }, { color: c2, shape: s1 }];
  let same = 0;
  let prev = -1;
  return rules.map((rule, i) => {
    let k = rng() < 0.5 ? 0 : 1;
    // Never three alike in a row.
    if (k === prev && ++same >= 2) k = 1 - k;
    if (k !== prev) same = 0;
    prev = k;
    return { rule, switched: i > 0 && rules[i - 1] !== rule, card: cards[k], baskets };
  });
}

// --- Nghe vần ----------------------------------------------------------------------------

export interface RhymeWord {
  word: string;
  emoji: string;
  /** What is said for it. */
  say: string;
}
/** Words that end alike. Words of groups that sound close ("tay", "cây") are never set against each other. */
export interface RhymeGroup {
  id: string;
  words: RhymeWord[];
  near?: string[];
}
/** Written "con_mèo:🐱" when the word is said with the little word that goes before it. */
const R = (id: string, words: string, near: string[] = []): RhymeGroup => ({
  id,
  near,
  words: words.split(" ").map((w) => {
    const [name, emoji] = w.split(":");
    const word = name.split("_").at(-1)!;
    return { word, emoji, say: word === name ? `${cap(word)}. ${cap(word)}!` : `${cap(name.replace("_", " "))}.` };
  }),
});

export const RHYMES: Record<"vi" | "en", RhymeGroup[]> = {
  vi: [
    R("eo", "con_mèo:🐱 cái_kẹo:🍬", ["ao"]),
    R("ao", "ngôi_sao:⭐ quả_táo:🍎 con_cáo:🦊", ["eo", "a"]),
    R("a", "con_cá:🐟 chiếc_lá:🍃 con_gà:🐔 ngôi_nhà:🏠", ["ao", "ua"]),
    R("o", "con_bò:🐮 con_thỏ:🐰 con_chó:🐶 quả_nho:🍇"),
    R("ong", "con_ong:🐝 quả_bóng:⚽"),
    R("ua", "con_rùa:🐢 con_cua:🦀", ["ưa", "a"]),
    R("ưa", "quả_dưa:🍉 cơn_mưa:🌧️", ["ua"]),
    R("ay", "bàn_tay:✋ cái_váy:👗 đôi_giày:👟", ["ây"]),
    R("ây", "cái_cây:🌳 đám_mây:☁️", ["ay"]),
    R("im", "con_chim:🐦 trái_tim:❤️"),
    R("ăng", "mặt_trăng:🌙 cái_răng:🦷"),
    R("en", "cái_đèn:💡 cái_kèn:🎺"),
    R("u", "cái_mũ:👒 con_cú:🦉"),
    R("ê", "con_dê:🐐 quả_lê:🍐"),
    R("âu", "con_trâu:🐃 quả_dâu:🍓", ["ây", "ao"]),
    R("ân", "bàn_chân:🦶 cái_cân:⚖️", ["ăng", "en"]),
  ],
  en: [
    R("at", "cat:🐱 hat:👒"),
    R("ee", "bee:🐝 tree:🌳 key:🔑"),
    R("ar", "car:🚗 star:⭐"),
    R("og", "dog:🐶 frog:🐸", ["ock"]),
    R("oon", "moon:🌙 spoon:🥄"),
    R("air", "bear:🐻 pear:🍐 chair:🪑"),
    R("oat", "goat:🐐 boat:⛵ coat:🧥"),
    R("ouse", "house:🏠 mouse:🐭"),
    R("uck", "duck:🦆 truck:🚚"),
    R("ain", "rain:🌧️ train:🚂", ["ake"]),
    R("ock", "clock:⏰ sock:🧦", ["og"]),
    R("ake", "cake:🎂 snake:🐍", ["ain"]),
    R("ell", "bell:🔔 shell:🐚", ["en"]),
    R("en", "hen:🐔 pen:🖊️"),
    R("ish", "fish:🐟 dish:🍽️"),
    R("ook", "book:📖 cook:👩‍🍳"),
  ],
};
export const rhymeGroupOf = (lang: "vi" | "en", word: string) => RHYMES[lang].find((g) => g.words.some((w) => w.word === word))!;
export const rhymeWord = (lang: "vi" | "en", word: string) => rhymeGroupOf(lang, word).words.find((w) => w.word === word)!;
/**
 * English words are said twice, as one short syllable is easy to miss. The Vietnamese voice
 * stumbles over a lone syllable, so there the word comes with its classifier ("Con mèo.").
 */
export const sayRhyme = (lang: "vi" | "en", word: string) => rhymeWord(lang, word).say;

export const RHYME_TEXT = {
  ask: line("Tiếng nào nghe giống tiếng này? Bé nghe nhé:", "Which word sounds like this one? Listen:"),
  right: line("Đúng rồi! Hai tiếng này cùng vần với nhau!", "Yes! These two words rhyme!"),
  wrong: line("Hai tiếng này nghe khác nhau. Bé nghe lại nhé!", "These two sound different. Listen again!"),
};

export interface RhymeRound {
  lang: "vi" | "en";
  word: string;
  answer: string;
  options: string[];
}

const rhymeKey = (lang: "vi" | "en", group: string) => `${lang}:${group}`;
/** What a round is remembered by: the rhyme, then its two words. */
export const rhymeKeys = (r: RhymeRound) => [rhymeKey(r.lang, rhymeGroupOf(r.lang, r.word).id), r.word, r.answer];

export function rhymeRounds(level: PlayLevel, lang: "vi" | "en", rng: Rng = Math.random, asked: Asked = []): RhymeRound[] {
  const [rounds, options] = level <= 3 ? [4, 2] : level === 4 ? [5, 2] : level === 5 ? [6, 3] : [8, 4];
  return deal(RHYMES[lang], rounds, (g) => rhymeKey(lang, g.id), asked, rng).map((g) => {
    const [word, answer] = deal(g.words, 2, (w) => w.word, asked, rng).map((w) => w.word);
    const far = RHYMES[lang].filter((x) => x.id !== g.id && !g.near?.includes(x.id) && !x.near?.includes(g.id));
    const others = sample(far, options - 1, rng).map((x) => pick(x.words, rng).word);
    return { lang, word, answer, options: shuffle([answer, ...others], rng) };
  });
}
/** The words of the rhyme game are a list of their own in each language. */
export const rhymeWords = (lang: "vi" | "en"): string[] => RHYMES[lang].flatMap((g) => g.words.map((w) => w.say));

// --- Chia đều cho bạn --------------------------------------------------------------------

export const TREATS: { emoji: string; ask: Line }[] = [
  { emoji: "🍪", ask: line("Bé chia bánh quy cho các bạn thật đều nhé!", "Share the cookies so everyone gets the same!") },
  { emoji: "🍓", ask: line("Bé chia dâu tây cho các bạn thật đều nhé!", "Share the strawberries so everyone gets the same!") },
  { emoji: "🍬", ask: line("Bé chia kẹo cho các bạn thật đều nhé!", "Share the sweets so everyone gets the same!") },
  { emoji: "🧁", ask: line("Bé chia bánh ngọt cho các bạn thật đều nhé!", "Share the cupcakes so everyone gets the same!") },
];
export const MAX_SHARE = 5;
export const SHARE_TEXT = {
  uneven: line("Chưa đều rồi! Bé chạm vào đĩa nhiều hơn để lấy bớt lại nhé!", "Not the same yet! Touch the fuller plate to take one back!"),
  each: Object.fromEntries(
    ["một", "hai", "ba", "bốn", "năm"].map((n, i) => [i + 1, line(`Mỗi bạn được ${n} cái. Đều nhau rồi!`, `${["One", "Two", "Three", "Four", "Five"][i]} each. That's fair!`)]),
  ) as Record<number, Line>,
};
export interface ShareRound {
  friends: Species[];
  treat: string;
  each: number;
}
const shareKey = (friends: number, each: number) => `${friends}x${each}`;
/** What a round is remembered by: the sum, then the treat. */
export const shareKeys = (r: ShareRound) => [shareKey(r.friends.length, r.each), r.treat];

export function shareRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): ShareRound[] {
  // [friends, each]: more sums than a play has rounds, so a replay brings others; the small ones come first.
  const [rounds, sums] =
    level <= 3 ? [3, [[2, 1], [2, 2], [3, 1], [2, 3]]]
    : level === 4 ? [4, [[2, 2], [3, 1], [2, 3], [3, 2], [2, 4], [4, 1]]]
    : level === 5 ? [4, [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [2, 5]]]
    : [5, [[4, 2], [3, 3], [2, 5], [3, 4], [4, 3], [3, 5], [4, 4]]];
  const plan = deal(sums, rounds, ([n, each]) => shareKey(n, each), asked, rng).sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  const treats = deal(TREATS.map((x) => x.emoji), plan.length, (e) => e, asked, rng);
  return plan.map(([n, each], i) => ({ friends: sample(ALL, n, rng), treat: treats[i], each }));
}
export const treatAsk = (emoji: string) => TREATS.find((x) => x.emoji === emoji)!.ask;

// --- Giúp bạn bình tĩnh ------------------------------------------------------------------

export interface Upset {
  id: string;
  friend: Species;
  /** What happened. */
  emoji: string;
  ask: Line;
  better: Line;
}
const U = (id: string, friend: Species, emoji: string, vi: string, en: string): Upset => {
  const f = friendName(friend);
  return { id, friend, emoji, ask: line(vi, en), better: line(`${f.vi} hết giận rồi! Cảm ơn bé đã giúp ${f.vi}!`, `${f.en} feels calm again! Thank you for helping!`) };
};
export const UPSETS: Upset[] = [
  U("tower", "bear", "🧱", "Tháp của Gấu bị đổ, Gấu tức quá! Bé giúp Gấu bình tĩnh nhé!", "Bear's tower fell down and Bear is so angry! Help Bear calm down!"),
  U("toy", "rabbit", "🧸", "Bạn lấy mất đồ chơi của Thỏ, Thỏ giận lắm! Bé giúp Thỏ bình tĩnh nhé!", "Someone took Bunny's toy and Bunny is cross! Help Bunny calm down!"),
  U("lose", "dog", "🏆", "Cún chơi thua, Cún bực mình quá! Bé giúp Cún bình tĩnh nhé!", "Puppy lost the game and is upset! Help Puppy calm down!"),
  U("home", "frog", "🎠", "Ếch chưa muốn về nhà, Ếch giậm chân rồi! Bé giúp Ếch bình tĩnh nhé!", "Froggy doesn't want to go home and stamps a foot! Help Froggy calm down!"),
  U("wait", "cat", "🍦", "Mèo phải chờ kem lâu quá, Mèo sốt ruột rồi! Bé giúp Mèo bình tĩnh nhé!", "Kitty has to wait for ice cream and is getting cross! Help Kitty calm down!"),
  U("rain", "panda", "🌧️", "Trời mưa, Gấu Trúc không được đi chơi, bực quá! Bé giúp bạn bình tĩnh nhé!", "It's raining, Panda can't go out and is grumpy! Help Panda calm down!"),
  U("drawing", "bear", "🖍️", "Tranh của Gấu bị rách, Gấu tức quá! Bé giúp Gấu bình tĩnh nhé!", "Bear's drawing got torn and Bear is so angry! Help Bear calm down!"),
  U("balloon", "rabbit", "🎈", "Bóng bay của Thỏ bị nổ, Thỏ bực quá! Bé giúp Thỏ bình tĩnh nhé!", "Bunny's balloon popped and Bunny is so upset! Help Bunny calm down!"),
  U("spill", "dog", "🥛", "Cún làm đổ cốc sữa, Cún cáu quá! Bé giúp Cún bình tĩnh nhé!", "Puppy spilled the milk and is so cross! Help Puppy calm down!"),
  U("noise", "frog", "🥁", "Ồn quá, Ếch không ngủ được, Ếch cáu rồi! Bé giúp Ếch bình tĩnh nhé!", "It's too noisy, Froggy can't sleep and is getting cross! Help Froggy calm down!"),
  U("puzzle", "cat", "🧩", "Mèo ghép hình mãi không xong, Mèo bực quá! Bé giúp Mèo bình tĩnh nhé!", "Kitty can't finish the puzzle and is so cross! Help Kitty calm down!"),
  U("shoe", "panda", "👟", "Gấu Trúc đi giày mãi không được, bực quá! Bé giúp bạn bình tĩnh nhé!", "Panda can't get the shoes on and is so grumpy! Help Panda calm down!"),
];
export const upsetById = (id: string) => UPSETS.find((u) => u.id === id) ?? UPSETS[0];

export type Way = "breathe" | "count" | "hug" | "shout" | "throw";
export const WAYS: Record<Way, { emoji: string; helps: boolean; name: Line; say: Line }> = {
  breathe: { emoji: "🎈", helps: true, name: line("Hít thở", "Breathe"), say: line("Mình cùng hít thở với bạn nhé! Bé chạm vào quả bóng.", "Let's breathe together! Touch the balloon.") },
  count: { emoji: "✋", helps: true, name: line("Đếm đến năm", "Count to five"), say: line("Mình đếm thật chậm đến năm nhé! Bé chạm từng ngôi sao.", "Let's count slowly to five! Touch the stars one by one.") },
  hug: { emoji: "🤗", helps: true, name: line("Ôm bạn", "Hug"), say: line("Mình ôm bạn thật lâu nhé! Bé chạm vào trái tim.", "Let's give a long hug! Touch the heart.") },
  shout: { emoji: "🗣️", helps: false, name: line("Hét to", "Shout"), say: line("Hét to thì bạn càng bực hơn. Mình thử cách khác nhé!", "Shouting makes it worse. Let's try another way!") },
  throw: { emoji: "💥", helps: false, name: line("Ném đồ", "Throw things"), say: line("Ném đồ có thể làm bạn đau. Mình thử cách khác nhé!", "Throwing things can hurt someone. Let's try another way!") },
};
export const CALM_TEXT = {
  in: line("Hít vào thật sâu.", "Breathe in."),
  out: line("Thở ra từ từ.", "Breathe out slowly."),
};
export interface CalmRound {
  upset: string;
  ways: Way[];
}
export function calmRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): CalmRound[] {
  const rounds = level <= 4 ? 3 : level === 5 ? 4 : 5;
  const help: Way[] = ["breathe", "count", "hug"];
  return deal(UPSETS, rounds, (u) => u.id, asked, rng).map((u, i) => {
    // From age 4 one way that does not help is among them; every helping way gets its turn.
    const good = level <= 3 ? help : [help[i % 3], help[(i + 1) % 3]];
    return { upset: u.id, ways: shuffle<Way>(level <= 3 ? good : [...good, pick(["shout", "throw"] as const, rng)], rng) };
  });
}

// --- Gõ theo Gấu -------------------------------------------------------------------------

export const PADS = [
  { id: "drum", emoji: "🥁", color: "#F97316", freq: 130.81, name: line("cái trống", "drum") },
  { id: "bell", emoji: "🔔", color: "#EAB308", freq: 1046.5, name: line("cái chuông", "bell") },
  { id: "piano", emoji: "🎹", color: "#3B82F6", freq: 392, name: line("cây đàn", "piano") },
  { id: "horn", emoji: "🎺", color: "#A855F7", freq: 261.63, name: line("cái kèn", "trumpet") },
] as const;
export const BEAT_TEXT = {
  listen: line("Bé nghe Gấu gõ trước nhé!", "Listen to Bear first!"),
  turn: line("Đến lượt bé! Gõ giống Gấu nhé!", "Your turn! Play it like Bear!"),
  right: line("Đúng nhịp rồi! Hay quá!", "That's it! Lovely!"),
  again: line("Gần đúng rồi! Bé nghe lại nhé!", "Almost! Listen again!"),
};
export interface BeatRound {
  pads: number;
  notes: number[];
}
/** What a round is remembered by: the tune. */
export const beatKey = (r: BeatRound) => r.notes.join("-");

export function beatRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): BeatRound[] {
  const [pads, sizes] = level <= 3 ? [2, [2, 2, 3, 3]] : level === 4 ? [2, [2, 3, 3, 4]] : level === 5 ? [3, [3, 3, 4, 4, 5]] : [4, [3, 4, 5, 5, 6]];
  const before = [...asked];
  const tune = (n: number) => {
    const notes = Array.from({ length: n }, () => randInt(0, pads - 1, rng));
    // Never one sound only.
    if (new Set(notes).size === 1) notes[n - 1] = (notes[0] + 1) % pads;
    return { pads, notes };
  };
  return sizes.map((n) => {
    // Another tune than the ones played lately (short ones on two pads are few).
    const lately = before.slice(-sizes.length);
    let round = tune(n);
    for (let guard = 0; guard < 20 && lately.includes(beatKey(round)); guard++) round = tune(n);
    before.push(beatKey(round));
    return round;
  });
}

// --- Tô nửa còn lại ----------------------------------------------------------------------

export const PAINTS: Record<string, string> = { R: "#EF4444", Y: "#FACC15", G: "#22C55E", B: "#3B82F6", V: "#A855F7", O: "#FB923C", K: "#475569", N: "#A16207" };
export interface MirrorPic {
  id: string;
  /** The left half, row by row; "." is empty paper. The fold is at the right end. */
  half: string[];
  big: boolean;
  done: Line;
}
const M = (id: string, big: boolean, vi: string, en: string, half: string[]): MirrorPic => ({ id, big, half, done: line(`${vi}! Hai bên giống hệt nhau!`, `${en}! Both sides are the same!`) });
export const MIRROR_PICS: MirrorPic[] = [
  M("tree", false, "Cái cây", "A tree", ["..G", ".GG", "GGG", "..N"]),
  M("heart", false, "Trái tim", "A heart", ["RR.", "RRR", ".RR", "..R"]),
  M("house", false, "Ngôi nhà", "A house", ["..R", ".RR", "YYY", "YYB"]),
  M("mushroom", false, "Cây nấm", "A mushroom", [".RR", "RYR", "..O", "..O"]),
  M("butterfly", true, "Con bướm", "A butterfly", ["VV.K", "VOVK", ".VVK", "VOVK", "VV.K"]),
  M("rocket", true, "Tên lửa", "A rocket", ["..R", ".RR", ".BY", ".BB", "RBB", "R.O"]),
  M("frog", true, "Con ếch", "A frog", ["GG..", "GKG.", "GGGG", "GRRR", ".GGG"]),
  M("cat", true, "Con mèo", "A cat", ["O...", "OO..", "OOOO", "OKOO", "OOOR", ".OOO"]),
  M("robot", true, "Người máy", "A robot", ["...R", ".BBB", ".BYB", ".BBR", "BB.B"]),
  M("owl", true, "Con cú", "An owl", ["N...", "NNNN", "NYKN", "NYYO", ".NNN", "..O."]),
  M("crab", true, "Con cua", "A crab", ["RR..", "R.K.", ".RRR", "RRRR", ".RRR", "R.R."]),
  M("flower", true, "Bông hoa", "A flower", ["..VV", ".VVY", ".VVY", "..VV", "G..G", ".GGG"]),
  M("crown", true, "Vương miện", "A crown", ["Y..Y", "YY.Y", "YYYY", "YRYB", "YYYY"]),
];
export const mirrorById = (id: string) => MIRROR_PICS.find((x) => x.id === id) ?? MIRROR_PICS[0];
export const MIRROR_TEXT = {
  ask: line("Bé tô nửa bên kia cho giống như soi gương nhé!", "Paint the other half, like in a mirror!"),
  wrong: line("Bé nhìn ô ở bên kia nhé!", "Look at the square on the other side!"),
};
export interface MirrorRound {
  pic: string;
}
export function mirrorRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): MirrorRound[] {
  const [nSmall, nBig] = level <= 4 ? [2, 0] : level === 5 ? [1, 2] : [0, 4];
  const some = (big: boolean, n: number) => deal(MIRROR_PICS.filter((x) => x.big === big), n, (x) => x.id, asked, rng);
  return [...some(false, nSmall), ...some(true, nBig)].map((x) => ({ pic: x.id }));
}

// --- For the voice scripts ----------------------------------------------------------------

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const linesOf = (o: Record<string, Line | Record<string, Line>>): Line[] => Object.values(o).flatMap((x) => (typeof (x as Line).vi === "string" ? [x as Line] : Object.values(x as Record<string, Line>)));

/** Every two-language line of these games. */
export function skillLines(): Line[] {
  return [
    ...linesOf(HIDE_TEXT), ...Object.values(GIVE), ...Object.values(GIFT_IS), ...linesOf(GIVE_TEXT), ...linesOf(LIGHT_TEXT), ...linesOf(PACK_TEXT), ...Object.values(PACK_SAY), ...linesOf(RULE_TEXT),
    ...linesOf(RHYME_TEXT), ...TREATS.map((x) => x.ask), ...linesOf(SHARE_TEXT), ...UPSETS.flatMap((u) => [u.ask, u.better]), ...Object.values(WAYS).map((w) => w.say), ...linesOf(CALM_TEXT),
    ...linesOf(BEAT_TEXT), ...linesOf(MIRROR_TEXT), ...MIRROR_PICS.map((p) => p.done),
  ];
}
