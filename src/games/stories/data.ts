import { line, type Line } from "@/voice/lines";

/**
 * Truyện kể: short original picture stories read aloud, one sentence a page.
 * Each tells a little about a habit, a feeling or a place on the map, and
 * ends with one question to talk about together. Pictures are emoji scenes
 * (Unicode 11 or older).
 */
export interface Page {
  scene: string;
  say: Line;
}

export interface Story {
  id: string;
  icon: string;
  title: Line;
  pages: Page[];
  /** A question for the child (and parent) after the last page. */
  ask: Line;
}

const p = (scene: string, vi: string, en: string): Page => ({ scene, say: line(vi, en) });

export const STORIES: Story[] = [
  {
    id: "dark",
    icon: "🌙",
    title: line("Gấu Nhỏ không sợ tối", "Little Bear and the Dark"),
    pages: [
      p("🐻🛏️🌙", "Tối rồi, Gấu Nhỏ lên giường đi ngủ.", "It is night. Little Bear goes to bed."),
      p("🐻😟🌑", "Đèn tắt, phòng tối om. Gấu Nhỏ hơi sợ.", "The light goes off. It is dark. Little Bear feels scared."),
      p("🐻🤗🐼", "Mẹ đến ôm Gấu Nhỏ: Mẹ ở ngay đây mà.", "Mum gives him a hug: I am right here."),
      p("🐻🪟⭐", "Mẹ mở rèm. Ngoài trời có trăng và sao sáng.", "Mum opens the curtains. The moon and stars are shining."),
      p("🐻😊💤", "Gấu Nhỏ ôm gấu bông, mỉm cười và ngủ thật ngon.", "Little Bear hugs his teddy, smiles and falls asleep."),
    ],
    ask: line("Khi sợ, con có thể làm gì?", "What can you do when you feel scared?"),
  },
  {
    id: "share",
    icon: "🧸",
    title: line("Thỏ con biết chia sẻ", "Little Rabbit Shares"),
    pages: [
      p("🐰🚗", "Thỏ con có một chiếc ô tô đồ chơi màu đỏ.", "Little Rabbit has a red toy car."),
      p("🐰🚗🐿️😢", "Bạn Sóc đứng nhìn, buồn vì không có gì để chơi.", "Squirrel watches. He is sad, he has nothing to play with."),
      p("🐰🤝🐿️", "Thỏ con nói: Mình chơi chung nhé!", "Little Rabbit says: Let's play together!"),
      p("🐰🐿️🚗🛤️", "Hai bạn thay nhau đẩy xe, cười vang cả sân.", "They take turns with the car and laugh and laugh."),
      p("🐰❤️🐿️", "Chia sẻ thì bạn vui, mình cũng vui.", "Sharing makes everyone happy."),
    ],
    ask: line("Hôm nay con muốn chia sẻ gì với bạn?", "What would you like to share with a friend today?"),
  },
  {
    id: "hands",
    icon: "🧼",
    title: line("Mèo con rửa tay", "Kitten Washes Her Hands"),
    pages: [
      p("🐱⚽🌳", "Mèo con chơi bóng ngoài vườn, tay lấm lem.", "Kitten plays ball in the garden. Her paws get dirty."),
      p("🐱🍚", "Đến giờ ăn cơm, mèo con chạy vào bàn.", "It's mealtime. Kitten runs to the table."),
      p("🐱🙅🦠", "Bà nói: Khoan đã, tay còn nhiều vi khuẩn lắm!", "Grandma says: Wait! Your paws have germs!"),
      p("🐱🧼💦", "Mèo con xoa xà phòng, rửa sạch từng ngón tay.", "Kitten rubs on soap and washes every finger."),
      p("🐱😋🍚", "Tay sạch rồi, mèo con ăn thật ngon.", "Clean paws! Now dinner tastes yummy."),
    ],
    ask: line("Khi nào mình cần rửa tay?", "When do we wash our hands?"),
  },
  {
    id: "doctor",
    icon: "🩺",
    title: line("Gấu Nhỏ đi khám bệnh", "Little Bear Visits the Doctor"),
    pages: [
      p("🐻🤒", "Sáng nay Gấu Nhỏ bị ho, người hơi nóng.", "This morning Little Bear has a cough and feels warm."),
      p("🐻🐼🏥", "Mẹ đưa Gấu Nhỏ đến phòng khám.", "Mum takes him to the clinic."),
      p("🐻👩‍⚕️🩺", "Bác sĩ cười và nghe tim: thình thịch, thình thịch.", "The doctor smiles and listens to his heart: thump, thump."),
      p("🐻🌡️", "Bác sĩ đo nhiệt độ, không đau chút nào.", "She checks his temperature. It doesn't hurt at all."),
      p("🐻💊😊", "Gấu Nhỏ uống thuốc, nghỉ ngơi và mau khoẻ.", "Little Bear takes his medicine, rests and soon feels better."),
    ],
    ask: line("Ở phòng khám, bác sĩ làm gì để giúp mình?", "What does the doctor do to help us?"),
  },
  {
    id: "market",
    icon: "🛒",
    title: line("Đi siêu thị cùng bà", "Shopping with Grandma"),
    pages: [
      p("🐷👵🛒", "Heo con cùng bà đi siêu thị.", "Little Pig goes shopping with Grandma."),
      p("🐷📝", "Bà dặn: mình mua ba quả cam và một hộp sữa.", "Grandma says: we need three oranges and some milk."),
      p("🐷🍊🍊🍊", "Heo con đếm: một, hai, ba quả cam.", "Little Pig counts: one, two, three oranges."),
      p("🐷🍭🙅", "Heo con thấy kẹo, nhưng kẹo không có trong danh sách.", "He sees sweets, but sweets are not on the list."),
      p("🐷👵💰😊", "Hai bà cháu trả tiền, nói cảm ơn cô thu ngân.", "They pay and say thank you to the cashier."),
    ],
    ask: line("Đi siêu thị, con thích mua gì nhất?", "What do you like to buy at the shop?"),
  },
  {
    id: "seed",
    icon: "🌱",
    title: line("Hạt mầm bé xíu", "The Tiny Seed"),
    pages: [
      p("🧒🌰", "Bé gieo một hạt mầm nhỏ xuống đất.", "A child plants a tiny seed in the soil."),
      p("🧒💧🌰", "Ngày nào bé cũng tưới nước cho hạt.", "Every day she gives it water."),
      p("☀️🌱", "Ông mặt trời sưởi ấm, hạt nảy mầm xanh.", "The sun keeps it warm, and a green sprout pops up."),
      p("🌿🌿", "Mầm lớn dần thành cây có nhiều lá.", "The sprout grows into a plant with many leaves."),
      p("🌻🧒😊", "Một sáng, cây nở bông hoa thật to!", "One morning, a big flower opens!"),
    ],
    ask: line("Cây cần gì để lớn lên?", "What does a plant need to grow?"),
  },
  {
    id: "duckling",
    icon: "🦆",
    title: line("Vịt con đi lạc", "The Lost Duckling"),
    pages: [
      p("🦆🐥🐥🐥", "Vịt mẹ dẫn đàn con đi dạo bên hồ.", "Mother Duck takes her ducklings for a walk by the pond."),
      p("🐥🦋", "Vịt út mải đuổi bướm, đi lạc lúc nào không biết.", "The youngest chases a butterfly and gets lost."),
      p("🐥😢🌳", "Vịt út sợ quá, nhưng nhớ lời mẹ: đứng yên một chỗ.", "He is scared, but remembers: stay where you are."),
      p("🐥🐸", "Bác ếch hỏi: Con có cần giúp không? Mẹ con tên gì?", "Uncle Frog asks: Do you need help? What is your mum's name?"),
      p("🦆🤗🐥", "Vịt mẹ tìm đến, ôm vịt út thật chặt.", "Mother Duck finds him and gives him a big hug."),
    ],
    ask: line("Nếu bị lạc bố mẹ, con sẽ làm gì?", "If you get lost, what should you do?"),
  },
];

export const STORY_TEXT = {
  pick: line("Hôm nay mình đọc truyện nào?", "Which story shall we read today?"),
  end: line("Hết truyện rồi!", "The end!"),
};

export const storyById = (id: string) => STORIES.find((s) => s.id === id);

export function storyLines(): Line[] {
  return [...Object.values(STORY_TEXT), ...STORIES.flatMap((s) => [s.title, s.ask, ...s.pages.map((x) => x.say)])];
}
