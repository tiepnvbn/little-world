import { line, type Line } from "@/voice/lines";
import type { AgeGroup } from "@/game-engine/types";

/**
 * "Chơi cùng bố mẹ": small things to do away from the screen, with Mum or
 * Dad. The app only reads the challenge out and cheers at the end; the
 * play itself happens in the room. Small children like nothing better than
 * a parent who plays with them, and this ties what they learn in the app
 * (colours, counting, animals, habits) to their own home.
 */
export type TogetherKind = "find" | "act" | "help" | "quiz";

export interface Challenge {
  id: string;
  kind: TogetherKind;
  /** Emoji scene (Unicode 11 or older). */
  scene: string;
  say: Line;
  /** For "find": how many things to find; the child ticks one for each. */
  count?: number;
  minAge: AgeGroup;
}

export const KINDS: Record<TogetherKind, { icon: string; title: Line }> = {
  find: { icon: "🔎", title: line("Đi tìm", "Find it") },
  act: { icon: "🐒", title: line("Bắt chước", "Copy me") },
  help: { icon: "🤝", title: line("Cùng làm", "Help out") },
  quiz: { icon: "❓", title: line("Đố bố mẹ", "Quiz Mum and Dad") },
};

const c = (id: string, kind: TogetherKind, scene: string, vi: string, en: string, minAge: AgeGroup = 2, count?: number): Challenge => ({
  id,
  kind,
  scene,
  say: line(vi, en),
  minAge,
  ...(count ? { count } : {}),
});

export const CHALLENGES: Challenge[] = [
  c("red", "find", "🍎🚗❤️", "Bé cùng bố mẹ tìm ba thứ màu đỏ trong nhà nhé!", "Find three red things at home with Mum or Dad!", 2, 3),
  c("round", "find", "⚽🍊🕐", "Tìm ba thứ có hình tròn nhé!", "Find three round things!", 2, 3),
  c("soft", "find", "🧸🛏️🧦", "Tìm hai thứ sờ vào thấy mềm mềm nhé!", "Find two things that feel soft!", 2, 2),
  c("blue", "find", "💙👕🧢", "Tìm ba thứ màu xanh dương nhé!", "Find three blue things!", 3, 3),
  c("five-spoons", "find", "🥄🥄🥄🥄🥄", "Bé vào bếp cùng bố mẹ, đếm đủ năm cái thìa nhé!", "Go to the kitchen with Mum or Dad and count five spoons!", 3, 5),
  c("letter-b", "find", "🅱️🍌🛁", "Tìm hai đồ vật có tên bắt đầu bằng chữ B, như bóng, bát nhé!", "Find two things whose names start with B, like ball or banana!", 5, 2),
  c("frog", "act", "🐸⬆️", "Nhảy như con ếch ba lần nào! Ộp, ộp, ộp!", "Jump like a frog three times! Ribbit, ribbit, ribbit!", 2),
  c("penguin", "act", "🐧🚶", "Đi lạch bạch như chim cánh cụt quanh phòng nhé!", "Waddle like a penguin around the room!"),
  c("elephant", "act", "🐘💨", "Làm voi giơ vòi thật cao, rồi kêu thật to nào!", "Be an elephant: lift your trunk up high and trumpet!"),
  c("tree", "act", "🌳🦵", "Đứng một chân như cái cây, bố mẹ đếm đến năm nhé!", "Stand on one leg like a tree while Mum or Dad counts to five!", 3),
  c("mirror", "act", "🙂😢😮", "Bố mẹ làm mặt vui, mặt buồn, mặt ngạc nhiên. Bé bắt chước theo nhé!", "Mum or Dad makes a happy, a sad and a surprised face. Copy them!", 3),
  c("socks", "help", "🧦🧦", "Giúp bố mẹ tìm những chiếc tất giống nhau rồi xếp thành đôi nhé!", "Help Mum or Dad match the socks into pairs!", 3),
  c("table", "help", "🍽️🥢", "Giúp mẹ đặt bát đũa lên bàn trước bữa ăn nhé!", "Help set the bowls and chopsticks on the table before dinner!", 3),
  c("toys", "help", "🧸📦", "Cất đồ chơi vào hộp, bố mẹ đếm xem bé cất được bao nhiêu món nhé!", "Put the toys back in the box. Mum or Dad counts how many!"),
  c("plant", "help", "🌱💧", "Cùng bố mẹ tưới cây nhé. Cây cũng cần uống nước như bé đó!", "Water the plants with Mum or Dad. Plants need a drink too!"),
  c("hug", "help", "🤗❤️", "Ôm bố mẹ thật chặt và nói: Con thương bố mẹ!", "Give Mum and Dad a big hug and say: I love you!"),
  c("quiz-cat", "quiz", "🐱❓", "Bé đố bố mẹ: Con mèo kêu thế nào? Nếu bố mẹ nói sai, bé sửa giúp nhé!", "Ask Mum or Dad: What does a cat say? If they get it wrong, help them!"),
  c("quiz-fingers", "quiz", "✋❓", "Bé giơ ngón tay lên, đố bố mẹ đoán bé giơ mấy ngón!", "Hold up some fingers and ask Mum or Dad how many!", 3),
  c("quiz-colour", "quiz", "🎨❓", "Bé chỉ vào một đồ vật, đố bố mẹ nó màu gì!", "Point at something and ask Mum or Dad what colour it is!"),
  c("quiz-animal", "quiz", "🐘🦒❓", "Bé làm một con vật, không nói tên, đố bố mẹ đoán là con gì!", "Act out an animal without saying its name. Can Mum or Dad guess?", 3),
];

export const TOGETHER_TEXT = {
  intro: line("Mình chơi cùng bố mẹ nhé! Bé gọi bố mẹ lại đây nào.", "Let's play with Mum or Dad! Go and get them."),
  done: line("Tuyệt quá! Bé và bố mẹ làm được rồi! Bạn nhỏ có thêm đồ ăn nè.", "Brilliant! You did it together! Your pet gets more food."),
  found: line("Tìm thấy rồi!", "Found one!"),
};

export const challengeById = (id: string) => CHALLENGES.find((ch) => ch.id === id);

/** Challenges for the child's age. */
export const challengesFor = (age: AgeGroup) => CHALLENGES.filter((ch) => ch.minAge <= age);

/** One challenge for the day, the same all day (pure). */
export function todayChallenge(age: AgeGroup, day: string): Challenge {
  const list = challengesFor(age);
  let h = 7;
  for (const ch of day) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

export function togetherLines(): Line[] {
  return [...CHALLENGES.map((ch) => ch.say), ...Object.values(TOGETHER_TEXT), ...Object.values(KINDS).map((k) => k.title)];
}
