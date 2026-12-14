import { ROOMS } from "@/games/vocab/words";
import type { DayScript } from "../day/script";

/** "A Day at Home": mum, from waking up to bedtime, room by room. */
export const HOME_DAY: DayScript = {
  id: "home",
  guide: "👩",
  places: ROOMS,
  steps: [
    { id: "hug", room: "bedroom", word: "teddy-bear", en: "Good morning! Give your teddy bear a big hug.", vi: "Chào buổi sáng! Bé ôm gấu bông một cái nào.", easy: true },
    { id: "bed", room: "bedroom", word: "blanket", en: "Let's make the bed. Fold the blanket!", vi: "Mình dọn giường nhé. Bé gấp chăn nào.", easy: false },
    { id: "teeth", room: "bathroom", word: "toothbrush", en: "Time to brush your teeth! Where is your toothbrush?", vi: "Đến giờ đánh răng rồi! Bàn chải của bé đâu nhỉ?", easy: true },
    { id: "face", room: "bathroom", word: "towel", en: "Wash your face, then dry it with the towel.", vi: "Rửa mặt xong, bé lau mặt bằng khăn nhé.", easy: false },
    { id: "milk", room: "kitchen", word: "cup", en: "Breakfast time! Get a cup for your milk.", vi: "Đến giờ ăn sáng! Bé lấy cái cốc để uống sữa nhé.", easy: true },
    { id: "spoon", room: "kitchen", word: "spoon", en: "And a spoon, please!", vi: "Bé lấy thêm cái thìa nữa nhé.", easy: false },
    { id: "plant", room: "living-room", word: "plant", en: "The plant is thirsty. Let's water the plant!", vi: "Cây khát nước rồi. Bé tưới cây nào!", easy: true },
    { id: "read", room: "living-room", word: "sofa", en: "Let's sit on the sofa and read a story.", vi: "Mình ngồi lên ghế sofa đọc truyện nhé.", easy: false },
    { id: "sleep", room: "bedroom", word: "bed", en: "It's bedtime. Hop into bed!", vi: "Đến giờ đi ngủ rồi. Bé lên giường nào!", easy: true },
  ],
  hello: "Good morning, sweetie!",
  bye: "Good night! Sweet dreams!",
  replies: {
    hello: [
      { id: "morningMum", text: "Good morning, Mum!", emoji: "🌞" },
      { id: "hello", text: "Hello, Mum!", emoji: "👋" },
    ],
    bye: [
      { id: "nightMum", text: "Good night, Mum!", emoji: "🌙" },
      { id: "loveYou", text: "I love you, Mum!", emoji: "❤️" },
    ],
  },
};
