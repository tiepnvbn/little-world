import { line, type Line } from "@/voice/lines";

/** What Gấu Nhỏ and the pet say around the comeback features (recorded, see voice/extra-lines.ts). */
export const BYE = {
  /** Time is up: the bear gets sleepy. */
  sleepy: line(
    "Hôm nay bé chơi giỏi lắm! Gấu Nhỏ buồn ngủ rồi. Mình chúc nhau ngủ ngon nhé!",
    "You played so well today! Little Bear is sleepy now. Let's say good night!",
  ),
  /** Teases tomorrow's gift. */
  tomorrow: line("Ngày mai Gấu có quà bất ngờ cho bé đó. Hẹn gặp lại bé nhé!", "Little Bear has a surprise gift for you tomorrow. See you then!"),
  /** After goodnight. */
  goodnight: line("Chúc bé ngủ ngon! Gấu Nhỏ đi ngủ đây.", "Good night! Little Bear is going to sleep."),
  /** Tapping the app while the bear sleeps. */
  sleeping: line("Suỵt! Gấu Nhỏ đang ngủ. Bé đi chơi với bố mẹ rồi lát nữa quay lại nhé!", "Shh! Little Bear is sleeping. Go and play with Mum or Dad, and come back later!"),
  /** Bedtime story before goodnight. */
  storyFirst: line("Mình nghe một truyện trước khi ngủ nhé!", "Let's listen to one story before bed!"),
  /** The game's time ran out mid-play. */
  finishUp: line("Hết giờ chơi rồi! Mình cùng Gấu đi ngủ nhé.", "Playtime is over! Let's go to sleep with Little Bear."),
};

export const PET = {
  choose: line("Bé muốn nuôi bạn nào? Chạm vào một bạn nhé!", "Which pet would you like? Tap one!"),
  hello: line("Bạn nhỏ chờ bé nãy giờ đó! Bé chăm bạn ấy nhé.", "Your pet was waiting for you! Let's look after it."),
  hungry: line("Bạn nhỏ đói bụng rồi. Bé cho bạn ấy ăn nhé!", "Your pet is hungry. Let's feed it!"),
  yum: line("Ngon quá! Cảm ơn bé!", "Yummy! Thank you!"),
  full: line("Bạn nhỏ no rồi! Mai bé lại cho ăn nhé.", "Your pet is full! Feed it again tomorrow."),
  noTreats: line("Hết đồ ăn rồi! Bé chơi xong một trò là có thêm đồ ăn cho bạn nhỏ.", "No food left! Finish a game to get more food for your pet."),
  bath: line("Tắm xong thơm phức rồi!", "All clean and fresh!"),
  play: line("Hihi, vui quá! Bạn nhỏ thích chơi với bé lắm.", "Yay, that was fun! Your pet loves playing with you."),
  grew: line("Ồ! Bạn nhỏ lớn lên rồi! Nhờ bé chăm ngoan đó.", "Wow! Your pet has grown! Because you took such good care of it."),
  pat: line("Bạn nhỏ thương bé lắm!", "Your pet loves you!"),
};

export const GIFT = {
  ready: line("Có quà cho bé nè! Chạm vào hộp quà để mở nhé.", "There's a gift for you! Tap the box to open it."),
  got: line("Oa! Một hình dán mới, và thêm đồ ăn cho bạn nhỏ nữa!", "Wow! A new sticker, and more food for your pet!"),
  done: line("Hôm nay bé mở quà rồi. Mai lại có quà mới nhé!", "You opened today's gift. Come back tomorrow for a new one!"),
};

export const CALM = {
  intro: line("Bé mệt rồi thì ngồi xem với Gấu nhé. Bé chọn truyện, bài hát hay tranh của bé?", "Tired? Let's watch together. Stories, songs or your pictures?"),
  storiesDone: line("Hết truyện rồi! Bé thích truyện nào nhất?", "That's all the stories! Which one did you like best?"),
  songsDone: line("Hát hay quá! Bé hát lại cho bố mẹ nghe nhé.", "Great singing! Sing it again for Mum and Dad."),
  pictureNice: line("Tranh này bé vẽ đẹp quá!", "You drew this one so nicely!"),
  noPictures: line("Bé chưa có tranh nào. Mình đi vẽ một bức nhé!", "You have no pictures yet. Let's draw one!"),
  picturesDone: line("Bé vẽ giỏi thật! Bé vẽ thêm tranh tặng bố mẹ nhé.", "You are a great artist! Draw another one for Mum and Dad."),
};

export const FLOW = {
  /** Said with the next game's title when a game is finished. */
  nextGame: line("Mình sang trò tiếp theo nhé!", "Let's go on to the next game!"),
  /** Said after several wrong taps in a row, while the game waits a moment. */
  slowDown: line("Từ từ nào! Bé nghe kỹ rồi hãy chọn nhé.", "Slow down! Listen carefully, then choose."),
};

/** Riding through a leg of the journey (journey.ts). */
export const TRIP = {
  start: line("Lên tàu nào! Mình cùng đi chuyến tàu hôm nay nhé!", "All aboard! Let's go on today's train ride!"),
  next: line("Tút tút! Tàu đến trạm tiếp theo rồi!", "Toot toot! Here comes the next stop!"),
  last: line("Trạm cuối cùng rồi đó!", "This is the last stop!"),
  done: line("Về đích rồi! Hôm nay bé học được thật nhiều điều hay. Gấu Nhỏ thương bé lắm!", "We made it! You learned so many new things today. Little Bear is so proud of you!"),
  skip: line("Mình đi tiếp nhé!", "Let's go on!"),
};

/** The map on the home screen and the play corner. */
export const JOURNEY = {
  /** Two games at a stop. */
  choose: line("Bé thích trò nào? Chạm vào một trò nhé!", "Which game do you like? Tap one!"),
  /** Tapping a stop further on. */
  wait: line("Mình chơi ở trạm đang sáng trước nhé!", "Let's play at the shining stop first!"),
  corner: line("Góc chơi của bé đây! Bé thích chơi gì nào?", "Here is your play corner! What would you like to play?"),
  /** At the end of a leg that put a new game in the play corner. */
  opened: line("Góc chơi có trò mới rồi đó!", "There is a new game in your play corner!"),
};

export function comebackLines(): Line[] {
  return [...Object.values(BYE), ...Object.values(PET), ...Object.values(GIFT), ...Object.values(CALM), ...Object.values(FLOW), ...Object.values(TRIP), ...Object.values(JOURNEY)];
}
