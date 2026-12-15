export interface Move {
  id: string;
  emoji: string;
  /** Said after "Gấu bảo bé …" / "Bear says: …". */
  vi: string;
  en: string;
}

const m = (id: string, emoji: string, vi: string, en: string): Move => ({ id, emoji, vi, en });

/** Whole-body moves a 2-year-old can do in a living room. Unicode 6–11 emojis. */
export const MOVES: Move[] = [
  m("frog", "🐸", "nhảy như con ếch", "hop like a frog"),
  m("clap", "👏", "vỗ tay ba cái", "clap three times"),
  m("reach", "🙌", "giơ hai tay lên thật cao", "reach up high"),
  m("spin", "🌀", "xoay một vòng", "spin around"),
  m("toes", "🦶", "cúi xuống chạm ngón chân", "touch your toes"),
  m("penguin", "🐧", "đi lạch bạch như chim cánh cụt", "waddle like a penguin"),
  m("bird", "🐦", "vẫy cánh bay như chim", "flap like a bird"),
  m("elephant", "🐘", "dậm chân như chú voi", "stomp like an elephant"),
  m("leg", "🦵", "đứng bằng một chân", "stand on one leg"),
  m("puppy", "🐶", "ngồi xuống như cún con", "sit down like a puppy"),
  m("dance", "💃", "lắc lư nhảy múa", "wiggle and dance"),
  m("cat", "🐱", "vươn vai như chú mèo", "stretch like a cat"),
  m("nose", "👃", "chạm tay vào mũi", "touch your nose"),
];

export const moveById = (id: string) => MOVES.find((x) => x.id === id)!;
