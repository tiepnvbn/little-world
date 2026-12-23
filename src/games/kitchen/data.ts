import { line, type Line } from "@/voice/lines";

/**
 * Bếp của bé: free pretend play, no right or wrong. Pick a pot, a pan, a
 * blender or a plate, put food in, cook, and serve a friend. Every tap says
 * the food's name in Vietnamese and English.
 */
export interface Food {
  id: string;
  emoji: string;
  name: Line;
}

const F = (id: string, emoji: string, vi: string, en: string): Food => ({ id, emoji, name: line(vi, en) });

export const FOODS: Food[] = [
  F("tomato", "🍅", "Quả cà chua", "Tomato"),
  F("carrot", "🥕", "Củ cà rốt", "Carrot"),
  F("broccoli", "🥦", "Súp lơ xanh", "Broccoli"),
  F("corn", "🌽", "Bắp ngô", "Corn"),
  F("egg", "🥚", "Quả trứng", "Egg"),
  F("meat", "🍗", "Đùi gà", "Chicken"),
  F("fish", "🐟", "Con cá", "Fish"),
  F("rice", "🍚", "Cơm trắng", "Rice"),
  F("bread", "🍞", "Bánh mì", "Bread"),
  F("cheese", "🧀", "Phô mai", "Cheese"),
  F("banana", "🍌", "Quả chuối", "Banana"),
  F("strawberry", "🍓", "Quả dâu tây", "Strawberry"),
  F("milk", "🥛", "Sữa", "Milk"),
  // The brown one: the red mushroom with white dots is poisonous, so no child should learn to cook it.
  F("mushroom", "🍄‍🟫", "Cây nấm", "Mushroom"),
];

export interface Tool {
  id: "pot" | "pan" | "blender" | "plate";
  emoji: string;
  name: Line;
  /** Said when the tool is picked. */
  pick: Line;
  /** What it makes, and the sound of making it. */
  dish: { emoji: string; name: Line };
  done: Line;
}

export const TOOLS: Tool[] = [
  {
    id: "pot",
    emoji: "🍲",
    name: line("Cái nồi", "Pot"),
    pick: line("Cái nồi! Mình nấu canh nhé.", "A pot! Let's make soup."),
    dish: { emoji: "🍜", name: line("canh", "soup") },
    done: line("Sùng sục, sùng sục! Nồi canh chín rồi!", "Bubble, bubble! The soup is ready!"),
  },
  {
    id: "pan",
    emoji: "🍳",
    name: line("Cái chảo", "Frying pan"),
    pick: line("Cái chảo! Mình rán đồ ăn nhé.", "A frying pan! Let's fry something."),
    dish: { emoji: "🥘", name: line("món xào", "stir-fry") },
    done: line("Xèo xèo! Món xào chín rồi!", "Sizzle, sizzle! The stir-fry is ready!"),
  },
  {
    id: "blender",
    emoji: "🥤",
    name: line("Máy xay", "Blender"),
    pick: line("Máy xay! Mình làm sinh tố nhé.", "A blender! Let's make a smoothie."),
    dish: { emoji: "🥤", name: line("sinh tố", "smoothie") },
    done: line("Rè rè rè! Cốc sinh tố xong rồi!", "Whirr, whirr! The smoothie is ready!"),
  },
  {
    id: "plate",
    emoji: "🍽️",
    name: line("Cái đĩa", "Plate"),
    pick: line("Cái đĩa! Mình bày món ăn nhé.", "A plate! Let's make a salad."),
    dish: { emoji: "🥗", name: line("sa lát", "salad") },
    done: line("Bày xong rồi! Đĩa sa lát thật đẹp!", "All done! What a pretty salad!"),
  },
];

export interface Guest {
  id: string;
  emoji: string;
  thanks: Line;
}

export const GUESTS: Guest[] = [
  { id: "bear", emoji: "🐻", thanks: line("Gấu Nhỏ nói: Ngon quá! Cảm ơn bé nhé!", "Little Bear says: Yummy! Thank you!") },
  { id: "rabbit", emoji: "🐰", thanks: line("Thỏ con nói: Ngon tuyệt! Cảm ơn bé!", "Rabbit says: Delicious! Thank you!") },
  { id: "cat", emoji: "🐱", thanks: line("Mèo con nói: Ngon ơi là ngon! Cảm ơn bé!", "Kitten says: So yummy! Thank you!") },
  { id: "panda", emoji: "🐼", thanks: line("Gấu trúc nói: Món này ngon quá! Cảm ơn bé!", "Panda says: This is so good! Thank you!") },
];

export const KITCHEN_TEXT = {
  intro: line("Bếp của bé đây! Chọn nồi, chảo, máy xay hay đĩa, rồi cho đồ ăn vào nhé!", "Welcome to your kitchen! Pick a pot, a pan, a blender or a plate, then add some food!"),
  empty: line("Bé cho đồ ăn vào trước nhé!", "Add some food first!"),
  serve: line("Bé mời bạn nào ăn nhỉ? Chạm vào một bạn nhé!", "Who will you share it with? Tap a friend!"),
  full: line("Đầy rồi! Mình nấu thôi!", "It's full! Let's cook!"),
};

/** Most foods a pot can hold before it is full. */
export const MAX_IN = 5;

export const foodById = (id: string) => FOODS.find((f) => f.id === id)!;
export const toolById = (id: string) => TOOLS.find((t) => t.id === id)!;

export function kitchenLines(): Line[] {
  return [
    ...Object.values(KITCHEN_TEXT),
    ...FOODS.map((f) => f.name),
    ...TOOLS.flatMap((t) => [t.pick, t.done]),
    ...GUESTS.map((g) => g.thanks),
  ];
}
