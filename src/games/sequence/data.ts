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
];

export const storyById = (id: string) => SEQ_STORIES.find((x) => x.id === id)!;
