import { SCHOOL } from "@/games/vocab/words";
import type { DayScript } from "../day/script";

/** "A Day at School": the teacher, from saying hello to going home. */
export const SCHOOL_DAY: DayScript = {
  id: "school",
  guide: "👩‍🏫",
  places: SCHOOL,
  steps: [
    { id: "bag", room: "classroom", word: "backpack", en: "Put your backpack away, please.", vi: "Bé cất cặp sách đi nào.", easy: true },
    { id: "board", room: "classroom", word: "board", en: "Look at the board! Let's learn our ABC.", vi: "Bé nhìn lên bảng nào! Mình học chữ cái nhé.", easy: false },
    { id: "colour", room: "classroom", word: "crayons", en: "Let's colour a picture! Get your crayons.", vi: "Mình tô màu nhé! Bé lấy bút sáp màu nào.", easy: true },
    { id: "paint", room: "art-music", word: "easel", en: "Let's paint a flower on the easel!", vi: "Mình vẽ bông hoa trên giá vẽ nhé!", easy: false },
    { id: "drum", room: "art-music", word: "drum", en: "Music time! Play the drum. Boom, boom!", vi: "Đến giờ âm nhạc! Bé đánh trống nào. Tùng tùng!", easy: true },
    { id: "slide", room: "playground", word: "slide", en: "Playtime! Go down the slide. Wheee!", vi: "Giờ ra chơi rồi! Bé chơi cầu trượt nào!", easy: true },
    { id: "swing", room: "playground", word: "swing", en: "Now have a go on the swing!", vi: "Giờ bé chơi xích đu nhé!", easy: false },
    { id: "home", room: "classroom", word: "backpack", en: "Time to go home! Take your backpack.", vi: "Đến giờ về rồi! Bé lấy cặp sách nào.", easy: true },
  ],
  hello: "Good morning, everyone!",
  bye: "Goodbye! See you tomorrow!",
  replies: {
    hello: [
      { id: "morningTeacher", text: "Good morning, teacher!", emoji: "🌞" },
      { id: "helloTeacher", text: "Hello, teacher!", emoji: "👋" },
    ],
    bye: [
      { id: "byeTeacher", text: "Goodbye, teacher!", emoji: "👋" },
      { id: "seeYouTomorrow", text: "See you tomorrow!", emoji: "😊" },
    ],
  },
};
