import type { VocabTopic, VocabWord } from "@/games/vocab/words";
import { readKey } from "@/services/storage/local-store";

/**
 * "Tủ đồ của bé" (dress-up): the friends the child can dress, and everything in
 * the wardrobe. Every item is an English word with its Vietnamese meaning, said
 * when the child puts it on. All characters are the app's own (no licensed
 * characters).
 */

export type Slot = "hair" | "top" | "dress" | "bottom" | "shoes" | "hat" | "glasses" | "bag" | "neck";

export interface WearItem extends VocabWord {
  slot: Slot;
  /** Main colour (a character may change it, see `Friend.palette`). */
  color: number;
  /** Turn the figure this far (radians) to show the item, e.g. a backpack on the back. */
  yaw?: number;
  /** Where the word bubble points, in model space. */
  anchor: [number, number, number];
}

const HEAD_Y = 1.85;
const it = (id: string, en: string, vi: string, slot: Slot, color: number, anchor: [number, number, number], yaw?: number): WearItem => ({ id, en, vi, slot, color, anchor, yaw });

export const WARDROBE: WearItem[] = [
  // Hairstyles (the colour comes from the friend).
  it("short-hair", "short hair", "tóc ngắn", "hair", 0, [0, HEAD_Y + 0.75, 0.2]),
  it("long-hair", "long hair", "tóc dài", "hair", 0, [0.6, HEAD_Y - 0.6, 0.2]),
  it("ponytail", "ponytail", "tóc đuôi ngựa", "hair", 0, [0, HEAD_Y - 0.1, -0.95], Math.PI),
  it("pigtails", "pigtails", "tóc buộc hai bên", "hair", 0, [0.95, HEAD_Y - 0.2, -0.1]),
  it("curly-hair", "curly hair", "tóc xoăn", "hair", 0, [0.5, HEAD_Y + 0.6, 0.3]),
  it("bun", "bun", "búi tóc", "hair", 0, [0, HEAD_Y + 0.95, -0.15]),
  // Tops.
  it("t-shirt", "T-shirt", "áo phông", "top", 0x4d8df7, [0, 0.55, 0.45]),
  it("shirt", "shirt", "áo sơ mi", "top", 0x9ccc65, [0, 0.55, 0.45]),
  it("sweater", "sweater", "áo len", "top", 0xef5350, [0, 0.55, 0.47]),
  it("jacket", "jacket", "áo khoác", "top", 0x26a69a, [0.3, 0.55, 0.48]),
  // Dresses (they take the place of both a top and a bottom).
  it("dress", "dress", "váy liền", "dress", 0xf06292, [0, -0.2, 0.7]),
  it("princess-dress", "princess dress", "váy công chúa", "dress", 0xce93d8, [0, -0.6, 0.85]),
  // Bottoms.
  it("shorts", "shorts", "quần đùi", "bottom", 0xf2b705, [0, -0.45, 0.46]),
  it("trousers", "trousers", "quần dài", "bottom", 0x3949ab, [0.27, -1.0, 0.22]),
  it("skirt", "skirt", "chân váy", "bottom", 0xff8a65, [0, -0.5, 0.62]),
  // Shoes.
  it("sneakers", "sneakers", "giày thể thao", "shoes", 0xef5350, [0.28, -1.5, 0.35]),
  it("sandals", "sandals", "dép quai hậu", "shoes", 0x8d6e63, [0.28, -1.58, 0.35]),
  it("boots", "boots", "đôi ủng", "shoes", 0xfdd835, [0.28, -1.3, 0.25]),
  it("flip-flops", "flip-flops", "dép tông", "shoes", 0x29b6f6, [0.28, -1.6, 0.35]),
  // On the head.
  it("cap", "cap", "mũ lưỡi trai", "hat", 0x1e88e5, [0, HEAD_Y + 0.5, 0.9]),
  it("sun-hat", "sun hat", "mũ rộng vành", "hat", 0xf6e3b4, [0.9, HEAD_Y + 0.45, 0.4]),
  it("woolly-hat", "woolly hat", "mũ len", "hat", 0xec407a, [0, HEAD_Y + 0.8, 0.45]),
  it("crown", "crown", "vương miện", "hat", 0xffd54f, [0, HEAD_Y + 0.95, 0.35]),
  it("bow", "bow", "cái nơ", "hat", 0xff6fa8, [0.45, HEAD_Y + 0.7, 0.3]),
  // Glasses.
  it("glasses", "glasses", "kính mắt", "glasses", 0x37474f, [0.27, HEAD_Y - 0.07, 0.85]),
  it("sunglasses", "sunglasses", "kính râm", "glasses", 0xe53935, [0.27, HEAD_Y - 0.07, 0.85]),
  // Bags.
  it("backpack", "backpack", "ba lô", "bag", 0x43a047, [0, 0.4, -0.85], Math.PI),
  it("handbag", "handbag", "túi xách", "bag", 0xd81b60, [-0.98, -0.1, 0.4]),
  // Round the neck.
  it("scarf", "scarf", "khăn quàng", "neck", 0xe53935, [0.17, 0.75, 0.5]),
  it("necklace", "necklace", "vòng cổ", "neck", 0xfdfdfd, [0, 0.8, 0.5]),
  // Earned by playing around the app (see rewards.ts).
  it("slippers", "slippers", "dép đi trong nhà", "shoes", 0x90caf9, [0.28, -1.45, 0.4]),
  it("tote-bag", "tote bag", "túi vải", "bag", 0xe8d5b0, [-0.98, -0.1, 0.4]),
  it("bow-tie", "bow tie", "nơ cổ", "neck", 0xe53935, [0, 0.95, 0.5]),
  it("helmet", "helmet", "mũ bảo hiểm", "hat", 0x43a047, [0, HEAD_Y + 0.95, 0.4]),
  it("stethoscope", "stethoscope", "ống nghe", "neck", 0x546e7a, [0.2, 0.25, 0.55]),
  it("chef-hat", "chef's hat", "mũ đầu bếp", "hat", 0xffffff, [0, HEAD_Y + 1.25, 0.3]),
  it("cape", "cape", "áo choàng", "neck", 0xe53935, [0, 0.1, -0.85], Math.PI),
];

export const ITEM_BY_ID = new Map(WARDROBE.map((i) => [i.id, i]));

export const CLOTHES: VocabTopic = { id: "clothes", words: WARDROBE.map(({ id, en, vi }) => ({ id, en, vi })) };

/** What a friend is wearing: one item per slot (hair is always set). */
export type Outfit = { hair: string } & Partial<Record<Exclude<Slot, "hair">, string>>;

export interface Friend extends VocabWord {
  skin: number;
  hairColor: number;
  /** Eyelashes on the face. */
  lashes: boolean;
  /** What the friend wears the first time. */
  starter: Outfit;
  /** Item colours that suit this friend (e.g. her own princess dress). */
  palette?: Record<string, number>;
}

export const FRIENDS: Friend[] = [
  {
    id: "snow-princess",
    en: "Snow Princess",
    vi: "công chúa Tuyết",
    skin: 0xffe3d3,
    hairColor: 0x2b2a3a,
    lashes: true,
    starter: { hair: "long-hair", dress: "princess-dress", hat: "crown", shoes: "sandals" },
    palette: { "princess-dress": 0xb39ddb, crown: 0xdfe6ee },
  },
  {
    id: "flower-princess",
    en: "Flower Princess",
    vi: "công chúa Hoa",
    skin: 0xf1c27d,
    hairColor: 0x8d4a1f,
    lashes: true,
    starter: { hair: "curly-hair", dress: "princess-dress", hat: "crown", shoes: "sandals", neck: "necklace" },
    palette: { "princess-dress": 0xffb74d },
  },
  {
    id: "prince",
    en: "prince",
    vi: "hoàng tử",
    skin: 0xffd2b0,
    hairColor: 0xd9a521,
    lashes: false,
    starter: { hair: "short-hair", top: "shirt", bottom: "trousers", shoes: "boots", hat: "crown" },
    palette: { shirt: 0x5c6bc0, boots: 0x6d4c41 },
  },
  {
    id: "girl",
    en: "girl",
    vi: "cô bé",
    skin: 0xffd2b0,
    hairColor: 0x3e2723,
    lashes: true,
    starter: { hair: "pigtails", dress: "dress", shoes: "sandals", hat: "bow" },
  },
  {
    id: "boy",
    en: "boy",
    vi: "cậu bé",
    skin: 0xc68642,
    hairColor: 0x1b1b1b,
    lashes: false,
    starter: { hair: "short-hair", top: "t-shirt", bottom: "shorts", shoes: "sneakers", hat: "cap" },
  },
];

export const FRIEND_NAMES: VocabTopic = { id: "dress-up-friends", words: FRIENDS.map(({ id, en, vi }) => ({ id, en, vi })) };

export const friendById = (id: string | undefined) => FRIENDS.find((f) => f.id === id) ?? FRIENDS[0];

export const itemColor = (friend: Friend, item: WearItem) => (item.slot === "hair" ? friend.hairColor : friend.palette?.[item.id] ?? item.color);

/**
 * Puts an item on (or takes it off when it is already worn). A dress replaces
 * the top and bottom, and the other way round. Hair can't be taken off.
 */
export function toggleItem(outfit: Outfit, item: WearItem): Outfit {
  const next: Outfit = { ...outfit };
  if (item.slot === "hair") return { ...next, hair: item.id };
  if (next[item.slot] === item.id) {
    delete next[item.slot];
    return next;
  }
  next[item.slot] = item.id;
  if (item.slot === "dress") {
    delete next.top;
    delete next.bottom;
  }
  if (item.slot === "top" || item.slot === "bottom") delete next.dress;
  return next;
}

export const isWorn = (outfit: Outfit, item: WearItem) => (item.slot === "hair" ? outfit.hair === item.id : outfit[item.slot] === item.id);

/** Tabs of the wardrobe panel. */
export const SHELVES: { id: string; icon: string; vi: string; en: string; slots: Slot[] }[] = [
  { id: "hair", icon: "💇", vi: "Kiểu tóc", en: "Hair", slots: ["hair"] },
  { id: "tops", icon: "👕", vi: "Áo và váy", en: "Tops", slots: ["top", "dress"] },
  { id: "bottoms", icon: "👖", vi: "Quần", en: "Bottoms", slots: ["bottom"] },
  { id: "shoes", icon: "👟", vi: "Giày dép", en: "Shoes", slots: ["shoes"] },
  { id: "hats", icon: "👑", vi: "Mũ và nơ", en: "Hats", slots: ["hat"] },
  { id: "more", icon: "🎒", vi: "Phụ kiện", en: "Extras", slots: ["glasses", "bag", "neck"] },
];

// ---- Saved on this device ---------------------------------------------------

export interface Closet {
  friend: string;
  outfits: Record<string, Outfit>;
}

/**
 * Each child keeps their own character: the first child (and older devices) under "lw-dress-up",
 * brothers and sisters added later under "lw-dress-up:<their id>".
 */
export function closetKey(): string {
  // Read straight from storage: importing the settings module here would make an import cycle.
  const id = readKey<{ child?: { id?: string } } | null>("settings", null)?.child?.id;
  return !id || id === "local-child" ? "lw-dress-up" : `lw-dress-up:${id}`;
}

function validOutfit(o: unknown): o is Outfit {
  if (!o || typeof o !== "object") return false;
  const rec = o as Record<string, unknown>;
  if (typeof rec.hair !== "string" || ITEM_BY_ID.get(rec.hair)?.slot !== "hair") return false;
  return Object.entries(rec).every(([slot, id]) => typeof id === "string" && ITEM_BY_ID.get(id)?.slot === slot);
}

export function loadCloset(): Closet {
  const closet: Closet = { friend: FRIENDS[0].id, outfits: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(closetKey()) ?? "null") as Partial<Closet> | null;
    if (raw && typeof raw.friend === "string" && FRIENDS.some((f) => f.id === raw.friend)) closet.friend = raw.friend;
    for (const f of FRIENDS) {
      const o = raw?.outfits?.[f.id];
      if (validOutfit(o)) closet.outfits[f.id] = o;
    }
  } catch {
    /* ignore */
  }
  return closet;
}

export function saveCloset(c: Closet) {
  try {
    localStorage.setItem(closetKey(), JSON.stringify(c));
    window.dispatchEvent(new Event("lw-dress-up"));
  } catch {
    /* private mode */
  }
}

export const outfitOf = (closet: Closet, friendId: string): Outfit => closet.outfits[friendId] ?? friendById(friendId).starter;
