import { line, type Line } from "@/voice/lines";

/**
 * "Phim cùng Gấu": short cartoons with Gấu Nhỏ. Each scene is read aloud and
 * plays out by itself, and every 20 to 30 seconds the child helps: picks what
 * Little Bear needs (and he puts it on), counts, finds something, or rubs with a
 * finger to brush his teeth. Each episode carries one idea (sharing, dressing
 * for rain, feelings, bedtime).
 * This file is the script: the words and the rules. The pictures are in ./film,
 * one scene for each beat, in the same order.
 */
export interface Option {
  /** For screen readers; the button shows a picture. */
  name: Line;
  ok: boolean;
  react: Line;
}

export type Beat =
  /** A scene: read aloud, then the next one starts by itself. */
  | { kind: "say"; say: Line }
  /** Pick one. Every option says its line; a right one goes on. `keep` remembers which one for later scenes. */
  | { kind: "choose"; say: Line; options: Option[]; keep?: string }
  /** Tap each of `n` things once, in any order, counting aloud. */
  | { kind: "count"; say: Line; n: number; done: Line }
  /** Find the one thing asked for among the others. */
  | { kind: "find"; say: Line; target: number; done: Line }
  /** Tap again and again, `taps` times in all: jump, blow, breathe. */
  | { kind: "act"; say: Line; taps: number; done: Line }
  /** Rub with a finger. After each step but the last, `next` tells what to rub now. */
  | { kind: "rub"; say: Line; next?: Line[]; done: Line };

export interface Episode {
  id: string;
  title: Line;
  beats: Beat[];
}

const say = (vi: string, en: string): Beat => ({ kind: "say", say: line(vi, en) });
const right = (name: Line, react: Line): Option => ({ name, ok: true, react });
const wrong = (name: Line, react: Line): Option => ({ name, ok: false, react });

export const EPISODES: Episode[] = [
  {
    id: "apples",
    title: line("Gấu Nhỏ đi hái táo", "Little Bear Picks Apples"),
    beats: [
      say("Sáng nay trời đẹp quá! Gấu Nhỏ xách giỏ đi hái táo.", "What a lovely morning! Little Bear takes his basket to pick apples."),
      say("Ồ! Cây táo này có nhiều quả chín đỏ quá!", "Oh! This tree has lots of red, ripe apples!"),
      {
        kind: "count",
        n: 3,
        say: line("Bé giúp Gấu hái táo nhé. Chạm vào từng quả và đếm cùng Gấu!", "Help Little Bear pick the apples. Tap each one and count with him!"),
        done: line("Bé đếm giỏi quá! Giỏ đầy táo rồi.", "Great counting! The basket is full."),
      },
      {
        kind: "choose",
        say: line("Quả táo nào đã chín? Bé chạm vào quả táo màu đỏ nhé!", "Which apple is ripe? Tap the red one!"),
        options: [
          wrong(line("Táo xanh", "Green apple"), line("Quả này còn xanh, chưa ăn được đâu.", "This one is still green. It's not ready yet.")),
          right(line("Táo đỏ", "Red apple"), line("Đúng rồi! Quả táo đỏ đã chín.", "That's right! The red apple is ripe.")),
        ],
      },
      say("Ơ kìa, Thỏ con đang buồn. Cây cao quá, Thỏ con không hái được táo.", "Oh look, Little Rabbit is sad. The tree is too tall for her."),
      {
        kind: "choose",
        say: line("Gấu Nhỏ nên làm gì nhỉ?", "What should Little Bear do?"),
        options: [
          right(line("Chia táo cho bạn", "Share the apples"), line("Đúng rồi! Gấu Nhỏ chia táo cho Thỏ con.", "Yes! Little Bear shares his apples with Little Rabbit.")),
          wrong(line("Chạy đi", "Run away"), line("Chạy đi thì Thỏ con vẫn buồn. Mình thử cách khác nhé.", "If he runs away, Little Rabbit stays sad. Let's try something else.")),
        ],
      },
      say("Thỏ con cười tươi: Cảm ơn Gấu Nhỏ! Hai bạn cùng ăn táo, ngọt ơi là ngọt.", "Little Rabbit smiles: Thank you! They eat the apples together. So sweet!"),
      {
        kind: "act",
        taps: 3,
        say: line("Ăn táo xong, mình cùng nhảy lên thật cao nào! Bé chạm vào Gấu ba lần, và nhảy cùng Gấu nhé!", "Now let's jump up high! Tap Little Bear three times, and jump with him!"),
        done: line("Hay quá! Bé nhảy giỏi lắm!", "Wonderful! Great jumping!"),
      },
      say("Hôm nay Gấu Nhỏ biết thêm một điều: chia sẻ thì ai cũng vui. Hẹn gặp bé ở tập sau nhé!", "Today Little Bear learned that sharing makes everyone happy. See you next time!"),
    ],
  },
  {
    id: "rain",
    title: line("Trời mưa rồi!", "It's Raining!"),
    beats: [
      say("Gấu Nhỏ đang đá bóng ngoài sân thì...", "Little Bear is playing ball in the garden, when..."),
      say("Ào ào! Trời đổ mưa rồi!", "Splash! Here comes the rain!"),
      {
        kind: "choose",
        say: line("Đi dưới mưa, Gấu cần mang gì nhỉ?", "What does Little Bear need in the rain?"),
        options: [
          wrong(line("Kính râm", "Sunglasses"), line("Kính râm để đeo khi trời nắng cơ.", "Sunglasses are for sunny days.")),
          right(line("Cái ô", "Umbrella"), line("Đúng rồi! Cái ô che mưa cho Gấu.", "Yes! An umbrella keeps him dry.")),
        ],
      },
      {
        kind: "choose",
        say: line("Còn chân thì đi gì cho khỏi ướt?", "And what keeps his feet dry?"),
        options: [
          right(line("Đôi ủng", "Rain boots"), line("Đôi ủng đi mưa! Bé giỏi quá!", "Rain boots! Well done!")),
          wrong(line("Đôi dép", "Sandals"), line("Đi dép thì chân ướt hết đó.", "In flip-flops his feet will get wet.")),
        ],
      },
      say("Ộp ộp! Bạn Ếch rủ Gấu nhảy qua vũng nước.", "Ribbit! Frog asks Little Bear to jump over the puddles."),
      {
        kind: "act",
        taps: 3,
        say: line("Bé chạm vào Gấu để nhảy qua vũng nước nhé! Nhảy ba lần nào!", "Tap Little Bear to jump over the puddles! Three jumps!"),
        done: line("Tõm tõm! Vui quá đi!", "Splish splash! What fun!"),
      },
      {
        kind: "count",
        n: 4,
        say: line("Có bao nhiêu bạn ếch nhỉ? Chạm vào từng bạn và đếm cùng Gấu nhé!", "How many frogs are there? Tap each one and count with Little Bear!"),
        done: line("Đúng rồi! Có bốn bạn ếch.", "That's right! Four frogs."),
      },
      {
        kind: "find",
        target: 1,
        say: line("Mưa tạnh rồi! Bé tìm giúp Gấu ông mặt trời nhé!", "The rain has stopped! Can you find the sun?"),
        done: line("Ông mặt trời đây rồi! Kìa, có cả cầu vồng nữa.", "There's the sun! And look, a rainbow too!"),
      },
      say("Về nhà, Gấu Nhỏ cởi ủng, rửa tay rồi uống một cốc sữa ấm. Hẹn gặp bé tập sau nhé!", "At home, Little Bear takes off his boots, washes his paws and drinks warm milk. See you next time!"),
    ],
  },
  {
    id: "birthday",
    title: line("Sinh nhật Thỏ con", "Little Rabbit's Birthday"),
    beats: [
      say("Hôm nay là sinh nhật Thỏ con. Gấu Nhỏ muốn tặng bạn một món quà.", "Today is Little Rabbit's birthday. Little Bear wants to give her a present."),
      {
        kind: "choose",
        keep: "paper",
        say: line("Mình gói quà bằng giấy màu gì nhỉ? Bé chọn màu bé thích nhé!", "What colour paper shall we wrap it in? Pick the one you like!"),
        options: [
          right(line("Giấy đỏ", "Red paper"), line("Màu đỏ! Đẹp quá!", "Red! Beautiful!")),
          right(line("Giấy xanh dương", "Blue paper"), line("Màu xanh dương! Đẹp quá!", "Blue! Beautiful!")),
          right(line("Giấy vàng", "Yellow paper"), line("Màu vàng! Đẹp quá!", "Yellow! Beautiful!")),
        ],
      },
      {
        kind: "choose",
        say: line("Thỏ con thích ăn gì nhất nhỉ?", "What does Little Rabbit like to eat most?"),
        options: [
          wrong(line("Khúc xương", "Bone"), line("Khúc xương là đồ ăn bạn Cún thích cơ.", "Bones are what puppies like.")),
          right(line("Cà rốt", "Carrot"), line("Đúng rồi! Thỏ con thích cà rốt nhất.", "Yes! Rabbits love carrots.")),
        ],
      },
      say("Các bạn đến dự tiệc: có Cún con và Mèo con.", "The friends arrive for the party: Puppy and Kitten."),
      say("Gấu Nhỏ tặng quà và nói: Chúc mừng sinh nhật bạn! Thỏ con nói: Cảm ơn bạn nhiều nhé!", "Little Bear gives his present and says: Happy birthday! Little Rabbit says: Thank you so much!"),
      {
        kind: "count",
        n: 4,
        say: line("Thỏ con tròn bốn tuổi. Bé chạm vào từng ngọn nến để mẹ Thỏ thắp nến nhé!", "Little Rabbit is four today. Tap each candle, and her mum will light it!"),
        done: line("Bốn ngọn nến sáng rồi!", "Four candles are lit!"),
      },
      {
        kind: "act",
        taps: 4,
        say: line("Mình cùng thổi nến nào! Bé chạm vào bánh và thổi phù phù phù nhé!", "Let's blow out the candles! Tap the cake and blow: whoo, whoo, whoo!"),
        done: line("Tắt hết rồi! Chúc mừng sinh nhật Thỏ con!", "All out! Happy birthday, Little Rabbit!"),
      },
      {
        kind: "choose",
        say: line("Ối! Cún con làm đổ cốc nước. Cún đang thấy thế nào nhỉ?", "Oops! Puppy spilled the water. How does Puppy feel?"),
        options: [
          wrong(line("Vui", "Happy"), line("Cún không vui đâu. Bé nhìn mặt Cún kìa.", "Puppy isn't happy. Look at his face.")),
          right(line("Buồn", "Sad"), line("Đúng rồi, Cún buồn và lo. Mình nói với Cún: Không sao đâu!", "Yes, Puppy feels sad and worried. Let's tell him: It's okay!")),
        ],
      },
      {
        kind: "rub",
        say: line("Bé cầm khăn, lau nước giúp Cún nhé!", "Take the cloth and help Puppy wipe up the water!"),
        done: line("Bàn khô rồi! Cún con cảm ơn bé.", "The table is dry! Puppy says thank you."),
      },
      {
        kind: "find",
        target: 2,
        say: line("Bé tìm giúp Thỏ con quả bóng hình trái tim nhé!", "Can you find the heart balloon for Little Rabbit?"),
        done: line("Đây rồi! Thỏ con cảm ơn bé.", "There it is! Little Rabbit says thank you."),
      },
      say("Cả nhà cùng hát chúc mừng sinh nhật. Thỏ con vui lắm! Hẹn gặp bé tập sau nhé!", "Everyone sings Happy Birthday. Little Rabbit is so happy! See you next time!"),
    ],
  },
  {
    id: "bedtime",
    title: line("Gấu Nhỏ đi ngủ", "Little Bear's Bedtime"),
    beats: [
      say("Trời tối rồi. Gấu Nhỏ chơi cả ngày, giờ đã thấy mệt.", "It's getting dark. Little Bear played all day and now he's tired."),
      {
        kind: "choose",
        say: line("Trước khi đi ngủ, Gấu cần làm gì nhỉ?", "What should Little Bear do before bed?"),
        options: [
          wrong(line("Ăn kẹo", "Eat sweets"), line("Ăn kẹo trước khi ngủ là sâu răng đó.", "Sweets before bed give you sore teeth.")),
          right(line("Đánh răng", "Brush his teeth"), line("Đúng rồi! Đánh răng cho sạch nào.", "Yes! Time to brush our teeth.")),
        ],
      },
      {
        kind: "rub",
        say: line("Bé cầm bàn chải, chải răng cho Gấu nhé! Mình chải hàm trên trước nào.", "Take the toothbrush and brush Little Bear's teeth! Let's start with the top teeth."),
        next: [
          line("Giỏi quá! Bây giờ đến hàm dưới.", "Well done! Now the bottom teeth."),
          line("Gấu há miệng thật to. Mình chải cả bên trong nhé!", "Little Bear opens wide. Let's brush the inside too!"),
        ],
        done: line("Răng sạch bóng rồi!", "Sparkly clean teeth!"),
      },
      {
        kind: "choose",
        say: line("Gấu ôm bạn nào đi ngủ nhỉ?", "Who does Little Bear cuddle at bedtime?"),
        options: [
          wrong(line("Quả bóng", "Ball"), line("Quả bóng để mai mình chơi tiếp nhé.", "The ball can wait until tomorrow.")),
          right(line("Gấu bông", "Teddy"), line("Bạn gấu bông! Ôm vào thật ấm.", "Teddy! Nice and cosy.")),
        ],
      },
      say("Mẹ đọc cho Gấu nghe một câu chuyện nhỏ.", "Mum reads Little Bear a little story."),
      {
        kind: "count",
        n: 5,
        say: line("Ngoài cửa sổ có những ngôi sao. Bé đếm sao cùng Gấu nhé!", "There are stars outside the window. Count them with Little Bear!"),
        done: line("Năm ngôi sao lấp lánh!", "Five twinkling stars!"),
      },
      {
        kind: "find",
        target: 2,
        say: line("Bé tìm ông trăng giúp Gấu nhé!", "Can you find the moon?"),
        done: line("Ông trăng đây rồi! Chúc ông trăng ngủ ngon.", "There's the moon! Good night, moon."),
      },
      {
        kind: "rub",
        say: line("Gấu nằm xuống giường rồi. Bé kéo chăn lên đắp cho Gấu nhé!", "Little Bear is lying in bed. Pull up the blanket to cover him!"),
        done: line("Ấm quá! Gấu Nhỏ cảm ơn bé.", "So warm! Little Bear says thank you."),
      },
      {
        kind: "act",
        taps: 3,
        say: line("Mình cùng hít thở thật chậm nào. Hít vào, rồi thở ra. Bé chạm vào Gấu mỗi lần thở ra nhé.", "Let's breathe slowly. Breathe in, and breathe out. Tap Little Bear each time you breathe out."),
        done: line("Bé thở thật đều và êm.", "Nice and calm."),
      },
      say("Gấu Nhỏ nhắm mắt lại. Chúc Gấu ngủ ngon. Chúc bé ngủ ngon nhé!", "Little Bear closes his eyes. Good night, Little Bear. Good night to you too!"),
    ],
  },
];

/** Words around the episodes. */
export const EP_TEXT = {
  pick: line("Bé muốn xem tập nào? Chạm vào một tập nhé!", "Which episode shall we watch? Tap one!"),
  notThis: line("Chưa đúng rồi. Bé tìm lại nhé!", "Not that one. Have another look!"),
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
        ...(b.kind === "rub" ? (b.next ?? []) : []),
        ...(b.kind === "say" || b.kind === "choose" ? [] : [b.done]),
      ]),
    ]),
  ];
}
