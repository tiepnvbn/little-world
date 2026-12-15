/** Something to sort, with its name in both languages. */
export interface SortItem {
  id: string;
  emoji: string;
  vi: string;
  en: string;
}

export interface SortGroup {
  id: string;
  emoji: string;
  /** Short label on the basket. */
  label: { vi: string; en: string };
  /** What is said once an item lands in it: "Con cá sống dưới nước!" / "Fish! It lives in the water!" */
  says: { vi: string; en: string };
  items: SortItem[];
}

export interface SortSet {
  id: string;
  intro: { vi: string; en: string };
  groups: [SortGroup, SortGroup];
}

const it = (id: string, emoji: string, vi: string, en: string): SortItem => ({ id, emoji, vi, en });

/** Emoji from Unicode 6–9 only, so older Android tablets show them all. */
export const SORT_SETS: SortSet[] = [
  {
    id: "water-land",
    intro: { vi: "Con nào sống dưới nước, con nào sống trên cạn? Bé xếp vào đúng chỗ nhé!", en: "Which animals live in the water, and which live on land? Sort them!" },
    groups: [
      {
        id: "water",
        emoji: "🌊",
        label: { vi: "Dưới nước", en: "In the water" },
        says: { vi: "sống dưới nước", en: "It lives in the water" },
        items: [it("fish", "🐟", "con cá", "fish"), it("octopus", "🐙", "con bạch tuộc", "octopus"), it("whale", "🐳", "cá voi", "whale"), it("crab", "🦀", "con cua", "crab"), it("dolphin", "🐬", "cá heo", "dolphin"), it("shrimp", "🦐", "con tôm", "shrimp")],
      },
      {
        id: "land",
        emoji: "🌳",
        label: { vi: "Trên cạn", en: "On land" },
        says: { vi: "sống trên cạn", en: "It lives on land" },
        items: [it("dog", "🐶", "con chó", "dog"), it("cat", "🐱", "con mèo", "cat"), it("elephant", "🐘", "con voi", "elephant"), it("horse", "🐴", "con ngựa", "horse"), it("rabbit", "🐰", "con thỏ", "rabbit"), it("lion", "🦁", "con sư tử", "lion")],
      },
    ],
  },
  {
    id: "fruit-veg",
    intro: { vi: "Đâu là hoa quả, đâu là rau củ? Bé xếp vào đúng giỏ nhé!", en: "Which are fruits, and which are vegetables? Sort them!" },
    groups: [
      {
        id: "fruit",
        emoji: "🍎",
        label: { vi: "Hoa quả", en: "Fruit" },
        says: { vi: "là hoa quả", en: "It's a fruit" },
        items: [it("apple", "🍎", "quả táo", "apple"), it("banana", "🍌", "quả chuối", "banana"), it("grapes", "🍇", "chùm nho", "grapes"), it("strawberry", "🍓", "quả dâu tây", "strawberry"), it("watermelon", "🍉", "quả dưa hấu", "watermelon"), it("orange", "🍊", "quả cam", "orange")],
      },
      {
        id: "veg",
        emoji: "🥕",
        label: { vi: "Rau củ", en: "Vegetables" },
        says: { vi: "là rau củ", en: "It's a vegetable" },
        items: [it("carrot", "🥕", "củ cà rốt", "carrot"), it("corn", "🌽", "bắp ngô", "corn"), it("eggplant", "🍆", "quả cà tím", "eggplant"), it("cucumber", "🥒", "quả dưa chuột", "cucumber"), it("potato", "🥔", "củ khoai tây", "potato"), it("pepper", "🌶️", "quả ớt", "pepper")],
      },
    ],
  },
  {
    id: "sky-road",
    intro: { vi: "Cái gì bay trên trời, cái gì chạy trên đường? Bé xếp vào đúng chỗ nhé!", en: "What goes in the sky, and what goes on the road? Sort them!" },
    groups: [
      {
        id: "sky",
        emoji: "☁️",
        label: { vi: "Trên trời", en: "In the sky" },
        says: { vi: "bay trên trời", en: "It goes in the sky" },
        items: [it("plane", "✈️", "máy bay", "plane"), it("helicopter", "🚁", "máy bay trực thăng", "helicopter"), it("balloon", "🎈", "quả bóng bay", "balloon"), it("bird", "🐦", "con chim", "bird"), it("rocket", "🚀", "tên lửa", "rocket"), it("butterfly", "🦋", "con bướm", "butterfly")],
      },
      {
        id: "road",
        emoji: "🛣️",
        label: { vi: "Trên đường", en: "On the road" },
        says: { vi: "chạy trên đường", en: "It goes on the road" },
        items: [it("car", "🚗", "ô tô", "car"), it("bus", "🚌", "xe buýt", "bus"), it("bicycle", "🚲", "xe đạp", "bicycle"), it("fire-engine", "🚒", "xe cứu hoả", "fire engine"), it("tractor", "🚜", "máy cày", "tractor"), it("scooter", "🛵", "xe máy", "scooter")],
      },
    ],
  },
];
