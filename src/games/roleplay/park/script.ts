import { PARK } from "@/games/vocab/words";
import type { DayScript } from "../day/script";

/** "A Day at the Park": mum, from the pond to the picnic. */
export const PARK_DAY: DayScript = {
  id: "park",
  guide: "👩",
  places: PARK,
  steps: [
    { id: "duck", room: "pond", word: "duck", en: "Look, a duck! Say hello to the duck.", vi: "Nhìn kìa, con vịt! Bé chào bạn vịt nào.", easy: true },
    { id: "frog", room: "pond", word: "frog", en: "Can you find the frog? Ribbit, ribbit!", vi: "Con ếch đâu nhỉ? Ộp ộp!", easy: false },
    { id: "boat", room: "pond", word: "boat", en: "Let's sail the little boat.", vi: "Mình thả con thuyền nhỏ nhé.", easy: false },
    { id: "flowers", room: "garden", word: "flower", en: "Smell the pretty flowers!", vi: "Bé ngửi hoa thơm nào!", easy: true },
    { id: "butterfly", room: "garden", word: "butterfly", en: "Wow, a butterfly! Where is it?", vi: "Ồ, con bướm! Nó ở đâu nhỉ?", easy: true },
    { id: "water", room: "garden", word: "watering-can", en: "The flowers are thirsty. Get the watering can.", vi: "Hoa khát nước rồi. Bé lấy bình tưới nhé.", easy: false },
    { id: "lunch", room: "picnic", word: "picnic-basket", en: "Lunch time! Open the picnic basket.", vi: "Đến giờ ăn trưa! Bé mở giỏ dã ngoại nào.", easy: true },
    { id: "dog", room: "picnic", word: "dog", en: "The dog wants to play. Pat the dog!", vi: "Bạn chó muốn chơi. Bé vuốt ve bạn chó nào!", easy: false },
    { id: "bike", room: "picnic", word: "bicycle", en: "Time to go home. Get on your bicycle!", vi: "Đến giờ về rồi. Bé lên xe đạp nào!", easy: true },
  ],
  hello: "What a sunny day! Let's play in the park!",
  bye: "What a lovely day! Let's go home.",
  replies: {
    hello: [
      { id: "letsGo", text: "Yay, let's go!", emoji: "🎉" },
      { id: "lovePark", text: "I love the park!", emoji: "🌳" },
    ],
    bye: [
      { id: "byePark", text: "Bye bye, park!", emoji: "👋" },
      { id: "thanksMum", text: "Thank you, Mum!", emoji: "❤️" },
    ],
  },
};
