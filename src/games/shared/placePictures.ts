/**
 * Things from the places on the map ("Thế giới của bé") that skill games can
 * show as pictures, so a word the child met at the supermarket or the park
 * comes back in Fun Counting and Memory Match. `word` is the vocabulary id
 * (see vocab/words.ts); `name` is how Vietnamese counts it ("quả trứng").
 * Emojis are Unicode 11 or older so they show on older Android tablets.
 */
export interface PlacePicture {
  word: string;
  emoji: string;
  name: string;
  en: string;
  enPlural: string;
  /** The word as the vocabulary lessons say it, when it differs from `en` ("eggs"). */
  say?: string;
}

const p = (word: string, emoji: string, name: string, en: string, enPlural: string, say?: string): PlacePicture =>
  say ? { word, emoji, name, en, enPlural, say } : { word, emoji, name, en, enPlural };

export const PLACE_PICTURES: PlacePicture[] = [
  // Supermarket
  p("orange", "🍊", "quả cam", "orange", "oranges"),
  p("carrot", "🥕", "củ cà rốt", "carrot", "carrots"),
  p("grapes", "🍇", "chùm nho", "bunch of grapes", "bunches of grapes", "grapes"),
  p("watermelon", "🍉", "quả dưa hấu", "watermelon", "watermelons"),
  p("eggs", "🥚", "quả trứng", "egg", "eggs", "eggs"),
  p("cookies", "🍪", "chiếc bánh quy", "cookie", "cookies", "cookies"),
  p("ice-cream", "🍦", "cây kem", "ice cream", "ice creams"),
  p("ball", "⚽", "quả bóng", "ball", "balls"),
  // Park
  p("duck", "🦆", "con vịt", "duck", "ducks"),
  p("frog", "🐸", "con ếch", "frog", "frogs"),
  p("turtle", "🐢", "con rùa", "turtle", "turtles"),
  p("bird", "🐦", "con chim", "bird", "birds"),
  p("bee", "🐝", "con ong", "bee", "bees"),
  // Kindergarten
  p("pencil", "✏️", "cái bút chì", "pencil", "pencils"),
  p("backpack", "🎒", "cái cặp sách", "backpack", "backpacks"),
  p("drum", "🥁", "cái trống", "drum", "drums"),
  // Home
  p("book", "📕", "quyển sách", "book", "books"),
  p("teddy-bear", "🧸", "con gấu bông", "teddy bear", "teddy bears"),
];

/** Pictures of the words the child has met, in the order of `words`. */
export function picturesFor(words: Iterable<string>): PlacePicture[] {
  const out: PlacePicture[] = [];
  for (const w of words) {
    const pic = PLACE_PICTURES.find((x) => x.word === w);
    if (pic && !out.includes(pic)) out.push(pic);
  }
  return out;
}
