import { line, type Line } from "@/voice/lines";

/**
 * "Nói cùng Gấu": the child says a word (two-, three-year-olds) or a short
 * sentence (four and up) after the bear, out loud. The microphone only measures
 * how loud the room is, on the device: nothing is recorded or sent. When the
 * child speaks, the picture answers (the cat meows back), which is the reward.
 * Saying words aloud after an adult is how small children build their
 * vocabulary and clear speech, which tapping games alone do not train.
 */
export interface SpeakItem {
  id: string;
  e: string;
  /** The word to say (two and three). */
  word: Line;
  /** A short sentence to say (four and five). */
  phrase: Line;
  /** What the picture says back once it heard the child. */
  react: Line;
}

const it = (id: string, e: string, word: [string, string], phrase: [string, string], react: [string, string]): SpeakItem => ({
  id,
  e,
  word: line(...word),
  phrase: line(...phrase),
  react: line(...react),
});

export const SPEAK_ITEMS: SpeakItem[] = [
  it("cat", "🐱", ["Con mèo", "Cat"], ["Con mèo kêu meo meo.", "The cat says meow."], ["Meo meo! Mèo con nghe thấy bé rồi!", "Meow! Kitty heard you!"]),
  it("dog", "🐶", ["Con chó", "Dog"], ["Con chó kêu gâu gâu.", "The dog says woof."], ["Gâu gâu! Cún vẫy đuôi chào bé!", "Woof woof! Puppy wags his tail!"]),
  it("duck", "🦆", ["Con vịt", "Duck"], ["Con vịt bơi dưới ao.", "The duck swims in the pond."], ["Cạp cạp! Vịt con vui quá!", "Quack quack! The duck is happy!"]),
  it("chick", "🐥", ["Con gà", "Chick"], ["Gà con kêu chíp chíp.", "The chick says cheep."], ["Chíp chíp! Gà con cảm ơn bé!", "Cheep cheep! The chick says thank you!"]),
  it("cow", "🐮", ["Con bò", "Cow"], ["Con bò ăn cỏ.", "The cow eats grass."], ["Ò ò! Bò nghe thấy rồi!", "Moo! The cow heard you!"]),
  it("fish", "🐟", ["Con cá", "Fish"], ["Con cá bơi trong nước.", "The fish swims in the water."], ["Bì bõm! Cá con quẫy đuôi!", "Splash! The fish flips its tail!"]),
  it("ball", "⚽", ["Quả bóng", "Ball"], ["Bé đá quả bóng.", "I kick the ball."], ["Bóng nảy lên rồi! Tưng tưng!", "Boing boing! The ball bounces!"]),
  it("car", "🚗", ["Ô tô", "Car"], ["Ô tô chạy bon bon.", "The car goes fast."], ["Bim bim! Ô tô chạy rồi!", "Beep beep! Off goes the car!"]),
  it("apple", "🍎", ["Quả táo", "Apple"], ["Quả táo màu đỏ.", "The apple is red."], ["Giòn tan! Bé nói hay quá!", "Crunch! You said it so well!"]),
  it("banana", "🍌", ["Quả chuối", "Banana"], ["Quả chuối màu vàng.", "The banana is yellow."], ["Chuối ngọt lắm! Bé giỏi quá!", "Sweet banana! Well done!"]),
  it("milk", "🥛", ["Sữa", "Milk"], ["Bé uống sữa.", "I drink milk."], ["Ực ực! Sữa ngon quá!", "Gulp gulp! Yummy milk!"]),
  it("sun", "☀️", ["Mặt trời", "Sun"], ["Mặt trời chiếu sáng.", "The sun is shining."], ["Ông mặt trời mỉm cười với bé!", "The sun smiles at you!"]),
  it("moon", "🌙", ["Mặt trăng", "Moon"], ["Mặt trăng lên cao.", "The moon is up high."], ["Ông trăng nghe thấy bé rồi!", "The moon heard you!"]),
  it("flower", "🌸", ["Bông hoa", "Flower"], ["Bông hoa thơm quá.", "The flower smells nice."], ["Hoa nở rồi! Đẹp quá!", "The flower opens! So pretty!"]),
  it("tree", "🌳", ["Cái cây", "Tree"], ["Cái cây rất cao.", "The tree is very tall."], ["Lá cây rung rinh vẫy chào bé!", "The leaves wave hello!"]),
  it("shoe", "👟", ["Đôi giày", "Shoes"], ["Bé đi giày.", "I put on my shoes."], ["Lộp cộp! Bé nói rõ lắm!", "Tap tap! You said it clearly!"]),
  it("hand", "✋", ["Bàn tay", "Hand"], ["Bé vẫy tay chào.", "I wave my hand."], ["Chào bé! Gấu vẫy tay lại nè!", "Hello! Little Bear waves back!"]),
  it("hello", "👋", ["Xin chào", "Hello"], ["Con chào bố mẹ ạ.", "Hello, Mum and Dad."], ["Ngoan quá! Bố mẹ vui lắm đó!", "So polite! Mum and Dad will be happy!"]),
  it("thanks", "🙏", ["Cảm ơn", "Thank you"], ["Con cảm ơn ạ.", "Thank you very much."], ["Bé lễ phép quá!", "You are so polite!"]),
  it("love", "❤️", ["Con yêu mẹ", "I love you"], ["Con yêu bố mẹ nhiều lắm.", "I love you, Mum and Dad."], ["Gấu Nhỏ cũng yêu bé lắm!", "Little Bear loves you too!"]),
];

export const SPEAK_TEXT = {
  intro: line("Mình cùng nói to nào! Gấu nói trước, bé nói theo nhé.", "Let's say it out loud! Little Bear says it first, then you."),
  yourTurn: line("Bé nói theo Gấu nhé!", "Now you say it!"),
  louder: line("Gấu chưa nghe thấy. Bé nói to hơn một chút nhé!", "Little Bear didn't hear you. Say it a bit louder!"),
  great: line("Bé nói to và rõ quá!", "You said it loud and clear!"),
  micOff: line("Bé nói xong thì chạm vào micro nhé.", "When you've said it, tap the microphone."),
};

export function speakLines(): Line[] {
  return [...Object.values(SPEAK_TEXT), ...SPEAK_ITEMS.flatMap((i) => [i.word, i.phrase, i.react])];
}
