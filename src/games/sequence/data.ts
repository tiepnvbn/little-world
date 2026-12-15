export interface Step {
  emoji: string;
  vi: string;
  en: string;
}

export interface SeqStory {
  id: string;
  steps: Step[];
}

const s = (emoji: string, vi: string, en: string): Step => ({ emoji, vi, en });

/** Little stories told in 3–4 pictures, in the order they happen. */
export const SEQ_STORIES: SeqStory[] = [
  { id: "apple", steps: [s("🌸", "Cây ra hoa", "The tree has flowers"), s("🍏", "Hoa thành quả xanh", "A green apple grows"), s("🍎", "Quả chín đỏ", "The apple turns red")] },
  { id: "rain", steps: [s("☁️", "Mây kéo đến", "Clouds come"), s("🌧️", "Trời đổ mưa", "It rains"), s("🌈", "Cầu vồng hiện ra", "A rainbow comes out")] },
  { id: "snow", steps: [s("🌨️", "Tuyết rơi", "Snow falls"), s("⛄", "Bé đắp người tuyết", "We build a snowman"), s("💧", "Nắng lên, người tuyết tan", "The sun melts the snowman")] },
  { id: "cake", steps: [s("🥚", "Đập trứng", "Crack the eggs"), s("🥣", "Trộn bột", "Mix the batter"), s("🎂", "Bánh chín rồi", "The cake is ready")] },
  { id: "plant", steps: [s("🌰", "Gieo hạt", "Plant a seed"), s("🌱", "Hạt nảy mầm", "The seed sprouts"), s("🌿", "Cây lớn lên", "The plant grows"), s("🌻", "Cây ra hoa", "It blooms")] },
  { id: "chick", steps: [s("🥚", "Quả trứng", "An egg"), s("🐣", "Gà con nở ra", "A chick hatches"), s("🐥", "Gà con lớn dần", "The chick grows"), s("🐔", "Thành con gà", "It becomes a hen")] },
  { id: "day", steps: [s("🌅", "Buổi sáng", "Morning"), s("☀️", "Buổi trưa", "Noon"), s("🌇", "Buổi chiều", "Evening"), s("🌙", "Buổi tối", "Night")] },
  { id: "moon", steps: [s("🌒", "Trăng khuyết", "A thin moon"), s("🌓", "Nửa vầng trăng", "Half a moon"), s("🌔", "Trăng gần tròn", "Almost full"), s("🌕", "Trăng tròn", "A full moon")] },
  { id: "butterfly", steps: [s("🥚", "Trứng nhỏ trên lá", "A tiny egg on a leaf"), s("🐛", "Sâu con bò ra", "A caterpillar comes out"), s("🦋", "Thành con bướm", "It becomes a butterfly")] },
  { id: "morning", steps: [s("⏰", "Chuông reo, bé thức dậy", "The alarm rings, we wake up"), s("🍳", "Bé ăn sáng", "We eat breakfast"), s("🎒", "Bé đi học", "We go to school")] },
  { id: "handwash", steps: [s("🚰", "Mở vòi nước", "Turn on the tap"), s("🧼", "Xoa xà phòng", "Rub on the soap"), s("👐", "Tay sạch rồi", "Clean hands")] },
  { id: "letter", steps: [s("✉️", "Viết một lá thư", "Write a letter"), s("📮", "Bỏ thư vào hòm", "Put it in the mailbox"), s("📬", "Thư đến nhà bạn", "The letter arrives")] },
  { id: "build", steps: [s("🧱", "Chở gạch đến", "Bring the bricks"), s("🏗️", "Xây nhà", "Build the house"), s("🏠", "Ngôi nhà xong rồi", "The house is done")] },
  { id: "bedtime", steps: [s("🛁", "Bé đi tắm", "Take a bath"), s("📖", "Nghe kể chuyện", "Read a story"), s("🛌", "Bé đi ngủ", "Go to sleep")] },
  { id: "trip", steps: [s("🧳", "Xếp đồ vào vali", "Pack the suitcase"), s("🚗", "Lên xe đi chơi", "Drive away"), s("🏖️", "Đến bãi biển", "Arrive at the beach")] },
  { id: "grow", steps: [s("👶", "Em bé", "A baby"), s("🧒", "Bạn nhỏ", "A child"), s("🧑", "Người lớn", "A grown-up"), s("👴", "Ông cụ", "A grandpa")] },
];

export const storyById = (id: string) => SEQ_STORIES.find((x) => x.id === id)!;
