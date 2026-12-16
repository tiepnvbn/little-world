import { line, type Line } from "@/voice/lines";

/**
 * "Thói quen của bé": everyday routines (brushing teeth, washing hands, going
 * to bed...) told as a few pictures in order. The child picks the next step;
 * the bear says each step aloud. Each habit ends with an idea to do it for
 * real today, and parents can tick the days the child did it at home.
 * Emojis are Unicode 11 or older so they show on older Android tablets.
 */
export interface HabitStep {
  emoji: string;
  say: Line;
}

export interface Habit {
  id: string;
  icon: string;
  title: Line;
  /** Bear's opening line. */
  intro: Line;
  steps: HabitStep[];
  /** Said at the end: do it for real today. */
  real: Line;
}

const s = (emoji: string, vi: string, en: string): HabitStep => ({ emoji, say: line(vi, en) });

export const HABITS: Habit[] = [
  {
    id: "teeth",
    icon: "🦷",
    title: line("Đánh răng", "Brush your teeth"),
    intro: line("Mình cùng đánh răng nhé! Đầu tiên làm gì nào?", "Let's brush our teeth! What comes first?"),
    steps: [
      s("🧴", "Bóp một chút kem lên bàn chải.", "Put a little toothpaste on the brush."),
      s("🦷", "Chải răng trên, răng dưới thật kỹ.", "Brush the top teeth and the bottom teeth."),
      s("💦", "Súc miệng bằng nước sạch.", "Rinse with clean water."),
      s("😁", "Răng trắng tinh rồi!", "Shiny white teeth!"),
    ],
    real: line("Tối nay bé tự đánh răng cùng bố mẹ nhé!", "Tonight, brush your teeth with mum or dad!"),
  },
  {
    id: "hands",
    icon: "🧼",
    title: line("Rửa tay", "Wash your hands"),
    intro: line("Mình cùng rửa tay nhé! Đầu tiên làm gì nào?", "Let's wash our hands! What comes first?"),
    steps: [
      s("🚰", "Mở vòi, làm ướt tay.", "Turn on the tap and wet your hands."),
      s("🧼", "Xoa xà phòng cho nổi bọt.", "Rub the soap into bubbles."),
      s("👐", "Chà lòng bàn tay và từng ngón tay.", "Scrub your palms and every finger."),
      s("💦", "Rửa sạch xà phòng.", "Rinse the soap away."),
      s("🧻", "Lau tay thật khô.", "Dry your hands."),
    ],
    real: line("Trước bữa ăn hôm nay, bé tự rửa tay nhé!", "Before your next meal, wash your hands by yourself!"),
  },
  {
    id: "potty",
    icon: "🚽",
    title: line("Đi vệ sinh", "Use the toilet"),
    intro: line("Bé buồn đi vệ sinh rồi! Đầu tiên làm gì nào?", "Time to use the toilet! What comes first?"),
    steps: [
      s("🚽", "Ngồi lên bồn cầu.", "Sit on the toilet."),
      s("🧻", "Lau sạch bằng giấy.", "Wipe with toilet paper."),
      s("🌊", "Nhấn nút xả nước.", "Flush the toilet."),
      s("🧼", "Rửa tay với xà phòng.", "Wash your hands with soap."),
    ],
    real: line("Lần tới buồn đi vệ sinh, bé nói với bố mẹ nhé!", "Next time you need to go, tell mum or dad!"),
  },
  {
    id: "meal",
    icon: "🥦",
    title: line("Ăn cơm ngoan", "Eat your meal"),
    intro: line("Đến giờ ăn cơm rồi! Đầu tiên làm gì nào?", "It's mealtime! What comes first?"),
    steps: [
      s("🧼", "Rửa tay sạch sẽ.", "Wash your hands."),
      s("🍚", "Ngồi vào bàn, mời cả nhà ăn cơm.", "Sit at the table and say: let's eat!"),
      s("🥦", "Ăn cả rau xanh cho khoẻ.", "Eat your vegetables to grow strong."),
      s("🥛", "Uống một cốc nước.", "Drink a glass of water."),
      s("🍽️", "Mang bát đĩa ra bồn rửa.", "Take your plate to the sink."),
    ],
    real: line("Bữa tối nay, bé ăn thật nhiều rau nhé!", "At dinner tonight, eat lots of vegetables!"),
  },
  {
    id: "tidy",
    icon: "🧸",
    title: line("Cất đồ chơi", "Tidy up your toys"),
    intro: line("Chơi xong rồi, mình cùng dọn dẹp nhé! Đầu tiên làm gì nào?", "Playtime is over, let's tidy up! What comes first?"),
    steps: [
      s("🧩", "Chơi xong rồi.", "Playtime is over."),
      s("🧺", "Nhặt đồ chơi bỏ vào giỏ.", "Put the toys in the basket."),
      s("📦", "Cất giỏ vào đúng chỗ.", "Put the basket back in its place."),
      s("✨", "Phòng gọn gàng rồi!", "The room is tidy!"),
    ],
    real: line("Hôm nay chơi xong, bé tự cất đồ chơi nhé!", "Today, tidy up your toys after you play!"),
  },
  {
    id: "dress",
    icon: "👕",
    title: line("Tự mặc quần áo", "Get dressed"),
    intro: line("Mình cùng tự mặc quần áo nhé! Đầu tiên làm gì nào?", "Let's get dressed! What comes first?"),
    steps: [
      s("👕", "Mặc áo vào.", "Put on your shirt."),
      s("👖", "Mặc quần vào.", "Put on your trousers."),
      s("🧦", "Đi tất.", "Put on your socks."),
      s("👟", "Đi giày.", "Put on your shoes."),
    ],
    real: line("Sáng mai bé thử tự mặc áo nhé!", "Tomorrow morning, try to put on your shirt by yourself!"),
  },
  {
    id: "sleep",
    icon: "🌙",
    title: line("Đi ngủ", "Go to bed"),
    intro: line("Đến giờ đi ngủ rồi! Đầu tiên làm gì nào?", "It's bedtime! What comes first?"),
    steps: [
      s("🛁", "Tắm nước ấm.", "Have a warm bath."),
      s("👚", "Thay quần áo ngủ.", "Put on your pyjamas."),
      s("🦷", "Đánh răng.", "Brush your teeth."),
      s("📖", "Nghe bố mẹ kể chuyện.", "Listen to a story."),
      s("💡", "Tắt đèn, chúc cả nhà ngủ ngon.", "Lights off. Good night, everyone!"),
    ],
    real: line("Tối nay, bé lên giường đúng giờ nhé!", "Tonight, go to bed on time!"),
  },
];

export const HABIT_TEXT = {
  pick: line("Hôm nay bé muốn tập thói quen nào?", "Which habit shall we practise today?"),
  wrong: line("Chưa phải bước này. Tiếp theo là gì nhỉ?", "Not this one yet. What comes next?"),
  done: line("Giỏi quá! Bé làm đúng hết rồi!", "Great job! You did every step!"),
};

export const habitById = (id: string) => HABITS.find((h) => h.id === id);

export function habitLines(): Line[] {
  return [
    ...Object.values(HABIT_TEXT),
    ...HABITS.flatMap((h) => [h.title, h.intro, h.real, ...h.steps.map((x) => x.say)]),
  ];
}
