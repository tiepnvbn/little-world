import { line, type Line } from "@/voice/lines";
import type { Mood, Pose } from "./Critter";

/**
 * "Phim cùng Gấu": short episodes with Gấu Nhỏ, played like a cartoon (each
 * scene is read aloud and moves on by itself) but every 20–30 seconds the child
 * helps: picks the right thing, counts, finds something, or moves with the
 * bear. Each episode carries one idea (sharing, dressing for rain, feelings,
 * bedtime) and a little counting, colours and words on the way.
 * Animals (🐻 🐰 🐸 🐶 🐱 🐼) are drawn whole-body by Critter, so they walk,
 * jump and wave; other things are emoji (Unicode 12 or older) on a painted set.
 */

/** Where the scene happens: sets the stage colours (and rain or stars). */
export type Backdrop = "meadow" | "rain" | "rainbow" | "party" | "evening" | "night" | "room";

/** How an actor moves on the stage. */
export type Move = "in-left" | "in-right" | "bob" | "wiggle" | "hop" | "float" | "pop" | "none";

export interface Actor {
  e: string;
  /** Centre position on the stage, in % of its width and height. */
  x: number;
  y: number;
  /** Size, in % of the stage height. */
  s: number;
  move?: Move;
  /** Mirror (an animal walking the other way). */
  flip?: boolean;
  /** For animals: what the body does (else it follows `move`) and the face. */
  pose?: Pose;
  mood?: Mood;
}

export type Beat =
  /** A scene: read aloud, then the next one starts by itself. */
  | { kind: "say"; bg: Backdrop; actors: Actor[]; say: Line }
  /** Pick one. Every option says its line; a right one goes on. */
  | { kind: "choose"; bg: Backdrop; actors: Actor[]; say: Line; options: { e: string; ok: boolean; react: Line }[] }
  /**
   * Tap each thing once, counting aloud. `into`: a tapped thing flies into
   * that actor (apples into the basket). `light`: things start dim and light
   * up when tapped (candles, stars).
   */
  | { kind: "count"; bg: Backdrop; actors: Actor[]; say: Line; items: Actor[]; done: Line; into?: number; light?: boolean }
  /** Find the one thing asked for among the others. */
  | { kind: "find"; bg: Backdrop; actors: Actor[]; say: Line; items: Actor[]; target: number; done: Line }
  /**
   * Tap the first actor a few times: every animal does `tapPose` (a jump by
   * default; the child moves too). `step`: the first actor moves this far
   * right each tap (over the puddles). `off`: actors that go dark one per tap
   * (candles blown out). `fx`: a little picture that pops out on each tap.
   */
  | { kind: "act"; bg: Backdrop; actors: Actor[]; say: Line; taps: number; done: Line; tapPose?: Pose; step?: number; off?: number[]; fx?: string };

export interface Episode {
  id: string;
  icon: string;
  title: Line;
  beats: Beat[];
}

const bear = (x = 30, y = 66, move: Move = "bob"): Actor => ({ e: "🐻", x, y, s: 30, move });
const a = (e: string, x: number, y: number, s = 18, move: Move = "none", flip = false): Actor => ({ e, x, y, s, move, flip });
/** An animal with a pose or a feeling. */
const with_ = (actor: Actor, more: Partial<Actor>): Actor => ({ ...actor, ...more });

export const EPISODES: Episode[] = [
  {
    id: "apples",
    icon: "🍎",
    title: line("Gấu Nhỏ đi hái táo", "Little Bear Picks Apples"),
    beats: [
      {
        kind: "say",
        bg: "meadow",
        actors: [a("🌳", 72, 50, 55), bear(24, 66, "in-left"), a("🧺", 31, 70, 11, "in-left")],
        say: line("Sáng nay trời đẹp quá! Gấu Nhỏ xách giỏ đi hái táo.", "What a lovely morning! Little Bear takes his basket to pick apples."),
      },
      {
        kind: "say",
        bg: "meadow",
        actors: [a("🌳", 66, 48, 62), with_(bear(24, 66), { pose: "wave", mood: "cheer" }), a("🧺", 34, 80, 12), a("🍎", 58, 36, 10, "wiggle"), a("🍎", 72, 30, 10, "wiggle"), a("🍎", 78, 46, 10, "wiggle")],
        say: line("Ồ! Cây táo này có nhiều quả chín đỏ quá!", "Oh! This tree has lots of red, ripe apples!"),
      },
      {
        kind: "count",
        bg: "meadow",
        actors: [bear(18, 70), a("🌳", 64, 48, 62), a("🧺", 36, 82, 14)],
        into: 2,
        items: [a("🍎", 52, 34, 13), a("🍎", 66, 26, 13), a("🍎", 80, 36, 13)],
        say: line("Bé giúp Gấu hái táo nhé. Chạm vào từng quả và đếm cùng Gấu!", "Help Little Bear pick the apples. Tap each one and count with him!"),
        done: line("Bé đếm giỏi quá! Giỏ đầy táo rồi.", "Great counting! The basket is full."),
      },
      {
        kind: "choose",
        bg: "meadow",
        actors: [bear(25, 66), a("🧺", 48, 80, 14), a("🍎", 45, 74, 8), a("🍎", 51, 73, 8)],
        say: line("Quả táo nào đã chín? Bé chạm vào quả táo màu đỏ nhé!", "Which apple is ripe? Tap the red one!"),
        options: [
          { e: "🍏", ok: false, react: line("Quả này còn xanh, chưa ăn được đâu.", "This one is still green. It's not ready yet.") },
          { e: "🍎", ok: true, react: line("Đúng rồi! Quả táo đỏ đã chín.", "That's right! The red apple is ripe.") },
        ],
      },
      {
        kind: "say",
        bg: "meadow",
        actors: [bear(25, 66), a("🧺", 38, 80, 12), with_(a("🐰", 72, 66, 24, "in-right"), { mood: "sad" })],
        say: line("Ơ kìa, Thỏ con đang buồn. Cây cao quá, Thỏ con không hái được táo.", "Oh look, Little Rabbit is sad. The tree is too tall for her."),
      },
      {
        kind: "choose",
        bg: "meadow",
        actors: [bear(25, 66), with_(a("🐰", 72, 66, 24), { mood: "sad" }), a("🧺", 45, 80, 12)],
        say: line("Gấu Nhỏ nên làm gì nhỉ?", "What should Little Bear do?"),
        options: [
          { e: "🤝", ok: true, react: line("Đúng rồi! Gấu Nhỏ chia táo cho Thỏ con.", "Yes! Little Bear shares his apples with Little Rabbit.") },
          { e: "🏃", ok: false, react: line("Chạy đi thì Thỏ con vẫn buồn. Mình thử cách khác nhé.", "If he runs away, Little Rabbit stays sad. Let's try something else.") },
        ],
      },
      {
        kind: "say",
        bg: "meadow",
        actors: [with_(bear(32, 66, "hop"), { mood: "cheer" }), with_(a("🐰", 66, 66, 24, "hop"), { mood: "cheer" }), a("🍎", 49, 66, 10, "bob"), a("💕", 49, 28, 12, "float")],
        say: line("Thỏ con cười tươi: Cảm ơn Gấu Nhỏ! Hai bạn cùng ăn táo, ngọt ơi là ngọt.", "Little Rabbit smiles: Thank you! They eat the apples together. So sweet!"),
      },
      {
        kind: "act",
        bg: "meadow",
        actors: [bear(46, 64), a("🐰", 76, 66, 20)],
        fx: "⭐",
        say: line("Ăn táo xong, mình cùng nhảy lên thật cao nào! Bé chạm vào Gấu ba lần, và nhảy cùng Gấu nhé!", "Now let's jump up high! Tap Little Bear three times, and jump with him!"),
        taps: 3,
        done: line("Hay quá! Bé nhảy giỏi lắm!", "Wonderful! Great jumping!"),
      },
      {
        kind: "say",
        bg: "meadow",
        actors: [with_(bear(36, 66), { pose: "wave" }), with_(a("🐰", 64, 66, 24), { pose: "wave" })],
        say: line("Hôm nay Gấu Nhỏ biết thêm một điều: chia sẻ thì ai cũng vui. Hẹn gặp bé ở tập sau nhé!", "Today Little Bear learned that sharing makes everyone happy. See you next time!"),
      },
    ],
  },
  {
    id: "rain",
    icon: "☔",
    title: line("Trời mưa rồi!", "It's Raining!"),
    beats: [
      {
        kind: "say",
        bg: "meadow",
        actors: [with_(bear(35, 66, "hop"), { mood: "cheer" }), a("⚽", 60, 80, 10, "hop")],
        say: line("Gấu Nhỏ đang đá bóng ngoài sân thì...", "Little Bear is playing ball in the garden, when..."),
      },
      {
        kind: "say",
        bg: "rain",
        actors: [with_(bear(35, 66, "wiggle"), { pose: "wave" }), a("⚽", 60, 80, 10)],
        say: line("Ào ào! Trời đổ mưa rồi!", "Splash! Here comes the rain!"),
      },
      {
        kind: "choose",
        bg: "rain",
        actors: [with_(bear(30, 66), { mood: "sad" })],
        say: line("Đi dưới mưa, Gấu cần mang gì nhỉ?", "What does Little Bear need in the rain?"),
        options: [
          { e: "🕶️", ok: false, react: line("Kính râm để đeo khi trời nắng cơ.", "Sunglasses are for sunny days.") },
          { e: "☂️", ok: true, react: line("Đúng rồi! Cái ô che mưa cho Gấu.", "Yes! An umbrella keeps him dry.") },
        ],
      },
      {
        kind: "choose",
        bg: "rain",
        actors: [bear(30, 66), a("☂️", 32, 27, 22)],
        say: line("Còn chân thì đi gì cho khỏi ướt?", "And what keeps his feet dry?"),
        options: [
          { e: "👢", ok: true, react: line("Đôi ủng đi mưa! Bé giỏi quá!", "Rain boots! Well done!") },
          { e: "👡", ok: false, react: line("Đi dép thì chân ướt hết đó.", "In flip-flops his feet will get wet.") },
        ],
      },
      {
        kind: "say",
        bg: "rain",
        actors: [bear(28, 66), a("☂️", 30, 27, 22), a("👢", 36, 84, 7), a("🐸", 72, 74, 16, "hop")],
        say: line("Ộp ộp! Bạn Ếch rủ Gấu nhảy qua vũng nước.", "Ribbit! Frog asks Little Bear to jump over the puddles."),
      },
      {
        kind: "act",
        bg: "rain",
        actors: [{ ...bear(14, 68), s: 24 }, a("🐸", 92, 76, 11, "hop")],
        step: 22,
        fx: "💦",
        say: line("Bé chạm vào Gấu để nhảy qua vũng nước nhé! Nhảy ba lần nào!", "Tap Little Bear to jump over the puddles! Three jumps!"),
        taps: 3,
        done: line("Tõm tõm! Vui quá đi!", "Splish splash! What fun!"),
      },
      {
        kind: "count",
        bg: "rain",
        actors: [bear(14, 70)],
        items: [a("🐸", 36, 74, 13), a("🐸", 52, 62, 13), a("🐸", 68, 76, 13), a("🐸", 84, 64, 13)],
        say: line("Có bao nhiêu bạn ếch nhỉ? Chạm vào từng bạn và đếm cùng Gấu nhé!", "How many frogs are there? Tap each one and count with Little Bear!"),
        done: line("Đúng rồi! Có bốn bạn ếch.", "That's right! Four frogs."),
      },
      {
        kind: "find",
        bg: "rainbow",
        actors: [bear(22, 68, "bob")],
        items: [a("☁️", 40, 22, 16), a("☀️", 78, 20, 16), a("☁️", 58, 30, 14), a("🌈", 60, 52, 20)],
        target: 1,
        say: line("Mưa tạnh rồi! Bé tìm giúp Gấu ông mặt trời nhé!", "The rain has stopped! Can you find the sun?"),
        done: line("Ông mặt trời đây rồi! Kìa, có cả cầu vồng nữa.", "There's the sun! And look, a rainbow too!"),
      },
      {
        kind: "say",
        bg: "room",
        actors: [with_(bear(42, 66), { pose: "wave" }), a("🧼", 62, 76, 11, "wiggle"), a("🥛", 76, 76, 11, "bob"), a("👢", 82, 90, 8)],
        say: line("Về nhà, Gấu Nhỏ cởi ủng, rửa tay rồi uống một cốc sữa ấm. Hẹn gặp bé tập sau nhé!", "At home, Little Bear takes off his boots, washes his paws and drinks warm milk. See you next time!"),
      },
    ],
  },
  {
    id: "birthday",
    icon: "🎂",
    title: line("Sinh nhật Thỏ con", "Little Rabbit's Birthday"),
    beats: [
      {
        kind: "say",
        bg: "room",
        actors: [bear(34, 66, "in-left"), a("🎁", 64, 78, 16, "wiggle")],
        say: line("Hôm nay là sinh nhật Thỏ con. Gấu Nhỏ muốn tặng bạn một món quà.", "Today is Little Rabbit's birthday. Little Bear wants to give her a present."),
      },
      {
        kind: "choose",
        bg: "room",
        actors: [bear(25, 66), a("🎁", 60, 76, 18)],
        say: line("Mình gói quà bằng giấy màu gì nhỉ? Bé chọn màu bé thích nhé!", "What colour paper shall we wrap it in? Pick the one you like!"),
        options: [
          { e: "🟥", ok: true, react: line("Màu đỏ! Đẹp quá!", "Red! Beautiful!") },
          { e: "🟦", ok: true, react: line("Màu xanh dương! Đẹp quá!", "Blue! Beautiful!") },
          { e: "🟨", ok: true, react: line("Màu vàng! Đẹp quá!", "Yellow! Beautiful!") },
        ],
      },
      {
        kind: "choose",
        bg: "room",
        actors: [bear(25, 66)],
        say: line("Thỏ con thích ăn gì nhất nhỉ?", "What does Little Rabbit like to eat most?"),
        options: [
          { e: "🦴", ok: false, react: line("Khúc xương là đồ ăn bạn Cún thích cơ.", "Bones are what puppies like.") },
          { e: "🥕", ok: true, react: line("Đúng rồi! Thỏ con thích cà rốt nhất.", "Yes! Rabbits love carrots.") },
        ],
      },
      {
        kind: "say",
        bg: "party",
        actors: [with_(a("🐰", 48, 64, 26, "hop"), { mood: "cheer" }), with_(bear(20, 68), { pose: "wave" }), a("🐶", 72, 70, 18, "in-right"), a("🐱", 88, 70, 16, "in-right"), a("🎈", 10, 26, 14, "float"), a("🎈", 90, 26, 14, "float")],
        say: line("Các bạn đến dự tiệc: có Cún con và Mèo con.", "The friends arrive for the party: Puppy and Kitten."),
      },
      {
        kind: "count",
        bg: "party",
        actors: [a("🎂", 50, 66, 30), a("🐰", 84, 68, 20)],
        light: true,
        items: [a("🕯️", 38, 38, 11), a("🕯️", 46, 34, 11), a("🕯️", 54, 34, 11), a("🕯️", 62, 38, 11)],
        say: line("Thỏ con tròn bốn tuổi. Bé chạm để thắp từng ngọn nến nhé!", "Little Rabbit is four today. Tap to light each candle!"),
        done: line("Bốn ngọn nến sáng rồi!", "Four candles are lit!"),
      },
      {
        kind: "act",
        bg: "party",
        actors: [a("🎂", 50, 66, 30), a("🐰", 84, 68, 20), a("🕯️", 38, 38, 11), a("🕯️", 46, 34, 11), a("🕯️", 54, 34, 11), a("🕯️", 62, 38, 11)],
        off: [2, 3, 4, 5],
        fx: "💨",
        say: line("Mình cùng thổi nến nào! Bé chạm vào bánh và thổi phù phù phù nhé!", "Let's blow out the candles! Tap the cake and blow: whoo, whoo, whoo!"),
        taps: 4,
        done: line("Tắt hết rồi! Chúc mừng sinh nhật Thỏ con!", "All out! Happy birthday, Little Rabbit!"),
      },
      {
        kind: "choose",
        bg: "party",
        actors: [with_(a("🐶", 35, 64, 24), { mood: "sad" }), a("🥛", 55, 80, 9, "wiggle"), a("💦", 62, 84, 10, "wiggle")],
        say: line("Ối! Cún con làm đổ cốc nước. Cún đang thấy thế nào nhỉ?", "Oops! Puppy spilled the water. How does Puppy feel?"),
        options: [
          { e: "😂", ok: false, react: line("Cún không vui đâu. Bé nhìn mặt Cún kìa.", "Puppy isn't happy. Look at his face.") },
          { e: "😢", ok: true, react: line("Đúng rồi, Cún buồn và lo. Mình nói với Cún: Không sao đâu!", "Yes, Puppy feels sad and worried. Let's tell him: It's okay!") },
        ],
      },
      {
        kind: "find",
        bg: "party",
        actors: [with_(a("🐰", 20, 66, 22), { pose: "wave" })],
        items: [a("🎈", 40, 30, 14), a("🎈", 56, 22, 14), a("💖", 72, 34, 14), a("🎈", 86, 24, 14)],
        target: 2,
        say: line("Bé tìm giúp Thỏ con quả bóng hình trái tim nhé!", "Can you find the heart balloon for Little Rabbit?"),
        done: line("Đây rồi! Thỏ con cảm ơn bé.", "There it is! Little Rabbit says thank you."),
      },
      {
        kind: "say",
        bg: "party",
        actors: [with_(bear(22, 68, "hop"), { mood: "cheer" }), with_(a("🐰", 48, 64, 26), { pose: "dance", mood: "cheer" }), with_(a("🐶", 70, 68, 18, "hop"), { mood: "cheer" }), with_(a("🐱", 86, 68, 16), { pose: "dance", mood: "cheer" }), a("🎉", 50, 22, 16, "pop")],
        say: line("Cả nhà cùng hát chúc mừng sinh nhật. Thỏ con vui lắm! Hẹn gặp bé tập sau nhé!", "Everyone sings Happy Birthday. Little Rabbit is so happy! See you next time!"),
      },
    ],
  },
  {
    id: "bedtime",
    icon: "🌙",
    title: line("Gấu Nhỏ đi ngủ", "Little Bear's Bedtime"),
    beats: [
      {
        kind: "say",
        bg: "evening",
        actors: [with_(bear(35, 66, "in-left"), { mood: "sleep" })],
        say: line("Trời tối rồi. Gấu Nhỏ chơi cả ngày, giờ đã thấy mệt.", "It's getting dark. Little Bear played all day and now he's tired."),
      },
      {
        kind: "choose",
        bg: "room",
        actors: [bear(28, 66)],
        say: line("Trước khi đi ngủ, Gấu cần làm gì nhỉ?", "What should Little Bear do before bed?"),
        options: [
          { e: "🍭", ok: false, react: line("Ăn kẹo trước khi ngủ là sâu răng đó.", "Sweets before bed give you sore teeth.") },
          { e: "🦷", ok: true, react: line("Đúng rồi! Đánh răng cho sạch nào.", "Yes! Time to brush our teeth.") },
        ],
      },
      {
        kind: "act",
        bg: "room",
        actors: [bear(45, 64), a("🦷", 70, 46, 14, "wiggle")],
        tapPose: "wave",
        fx: "✨",
        say: line("Bé đánh răng cùng Gấu nhé! Chạm vào Gấu bốn lần: trên, dưới, trong, ngoài!", "Brush with Little Bear! Tap him four times: top, bottom, inside, outside!"),
        taps: 4,
        done: line("Răng sạch bóng rồi!", "Sparkly clean teeth!"),
      },
      {
        kind: "choose",
        bg: "night",
        actors: [a("🛏️", 68, 74, 30), bear(28, 66)],
        say: line("Gấu ôm bạn nào đi ngủ nhỉ?", "Who does Little Bear cuddle at bedtime?"),
        options: [
          { e: "⚽", ok: false, react: line("Quả bóng để mai mình chơi tiếp nhé.", "The ball can wait until tomorrow.") },
          { e: "🧸", ok: true, react: line("Bạn gấu bông! Ôm vào thật ấm.", "Teddy! Nice and cosy.") },
        ],
      },
      {
        kind: "say",
        bg: "night",
        actors: [bear(36, 68), a("📖", 56, 66, 13, "bob"), with_(a("🐼", 74, 64, 28), { pose: "wave" })],
        say: line("Mẹ đọc cho Gấu nghe một câu chuyện nhỏ.", "Mum reads Little Bear a little story."),
      },
      {
        kind: "count",
        bg: "night",
        actors: [bear(16, 72)],
        light: true,
        items: [a("⭐", 34, 22, 11), a("⭐", 50, 14, 11), a("⭐", 64, 28, 11), a("⭐", 80, 16, 11), a("⭐", 88, 36, 11)],
        say: line("Ngoài cửa sổ có những ngôi sao. Bé đếm sao cùng Gấu nhé!", "There are stars outside the window. Count them with Little Bear!"),
        done: line("Năm ngôi sao lấp lánh!", "Five twinkling stars!"),
      },
      {
        kind: "find",
        bg: "night",
        actors: [bear(18, 72)],
        items: [a("⭐", 40, 22, 12), a("☁️", 58, 30, 16), a("🌙", 78, 20, 16), a("⭐", 62, 12, 10)],
        target: 2,
        say: line("Bé tìm ông trăng giúp Gấu nhé!", "Can you find the moon?"),
        done: line("Ông trăng đây rồi! Chúc ông trăng ngủ ngon.", "There's the moon! Good night, moon."),
      },
      {
        kind: "act",
        bg: "night",
        actors: [bear(50, 66)],
        tapPose: "breathe",
        fx: "🌬️",
        say: line("Mình cùng hít thở thật chậm nào. Hít vào, rồi thở ra. Bé chạm vào Gấu mỗi lần thở ra nhé.", "Let's breathe slowly. Breathe in, and breathe out. Tap Little Bear each time you breathe out."),
        taps: 3,
        done: line("Bé thở thật đều và êm.", "Nice and calm."),
      },
      {
        kind: "say",
        bg: "night",
        actors: [a("🛏️", 50, 78, 44), with_(a("🐻", 46, 64, 26, "none"), { mood: "sleep", pose: "breathe" }), a("💤", 64, 30, 12, "float"), a("🌙", 82, 16, 14, "float")],
        say: line("Gấu Nhỏ nhắm mắt lại. Chúc Gấu ngủ ngon. Chúc bé ngủ ngon nhé!", "Little Bear closes his eyes. Good night, Little Bear. Good night to you too!"),
      },
    ],
  },
];

/** Words around the episodes. */
export const EP_TEXT = {
  pick: line("Bé muốn xem tập nào? Chạm vào một tập nhé!", "Which episode shall we watch? Tap one!"),
  notThis: line("Chưa đúng rồi. Bé tìm lại nhé!", "Not that one. Have another look!"),
  tapBear: line("Chạm vào Gấu nào!", "Tap Little Bear!"),
  end: line("Hết tập rồi! Bé thích nhất đoạn nào?", "The end! Which part did you like best?"),
};

export function episodeLines(): Line[] {
  return [
    ...Object.values(EP_TEXT),
    ...EPISODES.flatMap((ep) => [
      ep.title,
      ...ep.beats.flatMap((b) => [
        b.say,
        ...(b.kind === "choose" ? b.options.map((o) => o.react) : []),
        ...(b.kind === "count" || b.kind === "find" || b.kind === "act" ? [b.done] : []),
      ]),
    ]),
  ];
}
