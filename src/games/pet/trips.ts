import { line, type Line } from "@/voice/lines";
import type { RainbowColour } from "@/services/comeback/companion";

/**
 * The pet's story: a big wind blew the seven colours off the rainbow above its
 * house. Each trip goes to one place, where a small friend needs help; the
 * thanks is a colour, and the friend comes to live by the house. One new trip
 * a day (companion.ts), so the rainbow is whole after about a week.
 *
 * Every place has its own way to help (`help`), all played by touch with no
 * wrong answers: see TripHelp.tsx.
 */
export type Help = "pick" | "seek" | "rub" | "hop" | "sweep" | "light" | "bloom";

export interface Trip {
  id: RainbowColour;
  hex: string;
  /** Where. */
  place: Line;
  icon: string;
  /** The friend who needs help (emoji of its picture). */
  friend: string;
  help: Help;
  /** Said by Gấu Nhỏ: what is wrong and what to do. */
  ask: Line;
  /** Said when the colour is found. */
  found: Line;
}

export const TRIPS: Trip[] = [
  {
    id: "red",
    hex: "#F0483E",
    place: line("Vườn táo", "Apple orchard"),
    icon: "🍎",
    friend: "🐰",
    help: "pick",
    ask: line("Thỏ con đói bụng mà táo cao quá. Bé chạm vào táo cho rơi xuống nhé!", "Little Rabbit is hungry, but the apples are too high. Tap the apples to make them fall!"),
    found: line("Thỏ con cảm ơn bé! Mình tìm được màu đỏ rồi!", "Little Rabbit says thank you! We found red!"),
  },
  {
    id: "orange",
    hex: "#FB8C2B",
    place: line("Rừng lá thu", "Autumn forest"),
    icon: "🍂",
    friend: "🐿️",
    help: "seek",
    ask: line("Sóc con tìm hạt dẻ. Đống lá nào rung rinh thì bé chạm vào nhé!", "Little Squirrel is looking for chestnuts. Tap the pile of leaves that wiggles!"),
    found: line("Sóc con cảm ơn bé! Mình tìm được màu cam rồi!", "Little Squirrel says thank you! We found orange!"),
  },
  {
    id: "yellow",
    hex: "#FFD22E",
    place: line("Bãi biển", "The beach"),
    icon: "🐚",
    friend: "🐢",
    help: "rub",
    ask: line("Rùa con đánh rơi ngôi sao dưới cát. Bé xoa tay lên cát để tìm nhé!", "Little Turtle lost a star in the sand. Rub the sand to find it!"),
    found: line("Rùa con cảm ơn bé! Mình tìm được màu vàng rồi!", "Little Turtle says thank you! We found yellow!"),
  },
  {
    id: "green",
    hex: "#43B95B",
    place: line("Ao sen", "Lotus pond"),
    icon: "🌿",
    friend: "🐸",
    help: "hop",
    ask: line("Ếch con đợi ở bên kia ao. Bé chạm vào lá sen đang sáng để bạn nhỏ nhảy sang nhé!", "Little Frog is waiting across the pond. Tap the shining lily pad to hop over!"),
    found: line("Ếch con cảm ơn bé! Mình tìm được màu xanh lá rồi!", "Little Frog says thank you! We found green!"),
  },
  {
    id: "blue",
    hex: "#4FB3F6",
    place: line("Trên mây", "Up in the clouds"),
    icon: "☁️",
    friend: "🐦",
    help: "sweep",
    ask: line("Mây che mất tổ của chim con rồi. Bé vuốt cho mây bay đi nhé!", "The clouds are hiding Little Bird's nest. Swipe the clouds away!"),
    found: line("Chim con cảm ơn bé! Mình tìm được màu xanh da trời rồi!", "Little Bird says thank you! We found sky blue!"),
  },
  {
    id: "indigo",
    hex: "#3F51B5",
    place: line("Đêm đầy sao", "Starry night"),
    icon: "🌙",
    friend: "🦉",
    help: "light",
    ask: line("Cú con sợ tối. Bé chạm vào từng ngôi sao để thắp sáng bầu trời nhé!", "Little Owl is afraid of the dark. Tap each star to light up the sky!"),
    found: line("Cú con cảm ơn bé! Mình tìm được màu xanh đậm rồi!", "Little Owl says thank you! We found dark blue!"),
  },
  {
    id: "violet",
    hex: "#9B5DE5",
    place: line("Đồi hoa tím", "Purple flower hill"),
    icon: "🌸",
    friend: "🦋",
    help: "bloom",
    ask: line("Bướm con không thấy bông hoa nào. Bé chạm vào nụ cho hoa nở nhé!", "Little Butterfly can't find any flowers. Tap the buds to make them bloom!"),
    found: line("Bướm con cảm ơn bé! Mình tìm được màu tím rồi!", "Little Butterfly says thank you! We found purple!"),
  },
];

export const tripOf = (id: RainbowColour) => TRIPS.find((t) => t.id === id)!;

/** Said on the road, before each place. */
export const ROAD = {
  go: line("Lên đường thôi! Gặp vũng nước thì bé chạm vào bạn nhỏ để nhảy qua nhé!", "Off we go! When there is a puddle, tap your pet to jump over it!"),
  arrived: line("Đến nơi rồi!", "We are here!"),
};

export const tripLines = (): Line[] => [...TRIPS.flatMap((t) => [t.ask, t.found]), ...Object.values(ROAD)];
