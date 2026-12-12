export interface Letter {
  /** Upper-case letter, e.g. "A". */
  id: string;
  /** Example word the child knows, e.g. "apple". */
  word: string;
  emoji: string;
  /** How the letter's sound is written for parents, e.g. "/æ/". */
  ipa: string;
  /** Vietnamese meaning of the word, shown to parents and spoken in bilingual mode. */
  vi: string;
}

/**
 * The English alphabet with one picture word per letter (sounds are US English
 * "short" sounds, as taught in phonics). Emojis are from Unicode 6–9 so they
 * show on older Android tablets too.
 *
 * In voice lines, `{name:A}` means "say the letter name" and `{sound:A}` means
 * "say the letter's sound"; scripts/voice/generate_en.py turns both into exact
 * phonemes, because the TTS would read a lone "A" as the article "uh".
 */
export const LETTERS: Letter[] = [
  { id: "A", word: "apple", emoji: "🍎", ipa: "/æ/", vi: "quả táo" },
  { id: "B", word: "ball", emoji: "⚽", ipa: "/b/", vi: "quả bóng" },
  { id: "C", word: "cat", emoji: "🐱", ipa: "/k/", vi: "con mèo" },
  { id: "D", word: "dog", emoji: "🐶", ipa: "/d/", vi: "con chó" },
  { id: "E", word: "egg", emoji: "🥚", ipa: "/ɛ/", vi: "quả trứng" },
  { id: "F", word: "fish", emoji: "🐟", ipa: "/f/", vi: "con cá" },
  { id: "G", word: "grapes", emoji: "🍇", ipa: "/g/", vi: "chùm nho" },
  { id: "H", word: "hat", emoji: "🎩", ipa: "/h/", vi: "cái mũ" },
  { id: "I", word: "insect", emoji: "🐛", ipa: "/ɪ/", vi: "con sâu" },
  { id: "J", word: "jeans", emoji: "👖", ipa: "/dʒ/", vi: "quần bò" },
  { id: "K", word: "key", emoji: "🔑", ipa: "/k/", vi: "chìa khóa" },
  { id: "L", word: "lion", emoji: "🦁", ipa: "/l/", vi: "con sư tử" },
  { id: "M", word: "moon", emoji: "🌙", ipa: "/m/", vi: "mặt trăng" },
  { id: "N", word: "nose", emoji: "👃", ipa: "/n/", vi: "cái mũi" },
  { id: "O", word: "octopus", emoji: "🐙", ipa: "/ɑ/", vi: "con bạch tuộc" },
  { id: "P", word: "pig", emoji: "🐷", ipa: "/p/", vi: "con lợn" },
  { id: "Q", word: "queen", emoji: "👸", ipa: "/kw/", vi: "nữ hoàng" },
  { id: "R", word: "rabbit", emoji: "🐰", ipa: "/r/", vi: "con thỏ" },
  { id: "S", word: "sun", emoji: "☀️", ipa: "/s/", vi: "mặt trời" },
  { id: "T", word: "tree", emoji: "🌳", ipa: "/t/", vi: "cái cây" },
  { id: "U", word: "umbrella", emoji: "☂️", ipa: "/ʌ/", vi: "cái ô" },
  { id: "V", word: "van", emoji: "🚐", ipa: "/v/", vi: "xe tải nhỏ" },
  { id: "W", word: "whale", emoji: "🐳", ipa: "/w/", vi: "cá voi" },
  { id: "X", word: "fox", emoji: "🦊", ipa: "/ks/", vi: "con cáo" },
  { id: "Y", word: "yellow", emoji: "💛", ipa: "/j/", vi: "màu vàng" },
  { id: "Z", word: "zebra", emoji: "🦓", ipa: "/z/", vi: "ngựa vằn" },
];

export const letterById = (id: string) => LETTERS.find((l) => l.id === id)!;

/** Pastel tile colours, cycled across the board. */
export const TILE_COLORS = ["#FF8A5B", "#4D8DF7", "#F2B705", "#3FB466", "#9B5DE5", "#F472B6", "#14B8A6"];
