import type { PlayLevel } from "@/game-engine/types";
import { sample, shuffle, type Rng } from "@/game-engine/random";
import { line, type Line } from "@/voice/lines";
import type { PickRound } from "@/games/shared/PickGame";

/**
 * Two new corners of knowledge: kind behaviour ("Bé sẽ làm gì?"), and the
 * world around us ("Chìm hay nổi?", "Ai làm nghề này?"). Kind choices are
 * drawn scenes (shared/ActionPic: a child pulling a friend up, knocking on a
 * door), since emoji could not show an action; the rest are emoji, Unicode 11
 * or older.
 */

// --- What would you do? --------------------------------------------------------------

export interface Choice {
  emoji: string;
  good: boolean;
}

export interface Situation {
  id: string;
  scene: string;
  /** The situation and the choices, read in the order shown. */
  ask: Line;
  choices: Choice[];
  /** Why the kind choice is right. */
  why: Line;
  /** Said after a tap on the other choice. */
  oops: Line;
}

const S = (id: string, scene: string, ask: Line, choices: Choice[], why: Line, oops: Line): Situation => ({ id, scene, ask, choices, why, oops });
const good = (emoji: string): Choice => ({ emoji, good: true });
const bad = (emoji: string): Choice => ({ emoji, good: false });

export const SITUATIONS: Situation[] = [
  S("fall", "@fall",
    line("Bạn bị ngã. Bé đỡ bạn dậy, hay đứng cười bạn?", "Your friend falls over. Do you help them up, or laugh?"),
    [good("@help-up"), bad("@laugh-at")],
    line("Đúng rồi! Đỡ bạn dậy và hỏi: Bạn có đau không?", "Yes! Help them up and ask: are you okay?"),
    line("Bị cười, bạn sẽ buồn lắm. Thử lại nhé!", "Being laughed at makes your friend sad. Try again!")),
  S("broke", "@broke",
    line("Bé làm vỡ cốc. Bé nói xin lỗi mẹ, hay giấu đi?", "You broke a cup. Do you say sorry to mum, or hide it?"),
    [good("@say-sorry"), bad("@hide-it")],
    line("Đúng rồi! Nói xin lỗi và nhờ mẹ dọn, mảnh vỡ sắc lắm.", "Yes! Say sorry and ask mum to clean up. Broken glass is sharp."),
    line("Giấu đi thì mẹ không biết để giúp bé. Thử lại nhé!", "If you hide it, mum can't help. Try again!")),
  S("turn", "@slide",
    line("Bạn đang chơi cầu trượt. Bé xếp hàng chờ, hay đẩy bạn ra?", "A friend is on the slide. Do you wait your turn, or push?"),
    [good("@wait-turn"), bad("@push")],
    line("Đúng rồi! Chờ đến lượt thì ai cũng được chơi an toàn.", "Yes! Taking turns keeps everyone safe."),
    line("Đẩy bạn thì bạn có thể bị ngã đấy. Thử lại nhé!", "Pushing can make your friend fall. Try again!")),
  S("toy", "@teddy",
    line("Bé muốn chơi gấu bông của bạn. Bé hỏi mượn, hay giật lấy?", "You want your friend's teddy. Do you ask, or grab it?"),
    [bad("@grab"), good("@ask-borrow")],
    line("Đúng rồi! Hỏi: Cho tớ mượn được không? rồi chờ bạn trả lời.", "Yes! Ask: May I play with it? Then wait for the answer."),
    line("Bị giật đồ, bạn sẽ buồn đấy. Thử lại nhé!", "Grabbing makes your friend sad. Try again!")),
  S("sad", "@crying",
    line("Bạn đang khóc. Bé ôm bạn, hay bỏ đi chỗ khác?", "Your friend is crying. Do you give a hug, or walk away?"),
    [good("@hug"), bad("@walk-away")],
    line("Đúng rồi! Một cái ôm làm bạn thấy đỡ buồn.", "Yes! A hug helps a sad friend."),
    line("Bạn đang cần có người bên cạnh. Thử lại nhé!", "Your friend needs someone. Try again!")),
  S("door", "@dad-working",
    line("Bố đang làm việc trong phòng. Bé gõ cửa, hay xông vào?", "Dad is working in his room. Do you knock, or run in?"),
    [bad("@run-in"), good("@knock")],
    line("Đúng rồi! Gõ cửa và chờ bố nói: Vào đi con.", "Yes! Knock and wait for dad to say: come in."),
    line("Mình nên gõ cửa trước nhé. Thử lại nào!", "Let's knock first. Try again!")),
  S("gift", "@gran-gift",
    line("Bà tặng bé một món quà. Bé nói cảm ơn, hay im lặng?", "Grandma gives you a present. Do you say thank you, or nothing?"),
    [good("@say-thanks"), bad("@say-nothing")],
    line("Đúng rồi! Cảm ơn bà ạ! Bà sẽ rất vui.", "Yes! Thank you, Grandma! She will be so happy."),
    line("Mình nói cảm ơn để bà biết mình vui nhé. Thử lại!", "Saying thank you shows you are happy. Try again!")),
  S("mess", "@wall-mess",
    line("Bé vẽ lên tường. Bé lau sạch cùng mẹ, hay chạy đi chơi?", "You drew on the wall. Do you help clean it, or run off?"),
    [good("@wipe-wall"), bad("@run-off")],
    line("Đúng rồi! Mình làm bẩn thì mình giúp lau sạch.", "Yes! If we make a mess, we help clean up."),
    line("Mình làm bẩn thì mình cùng dọn nhé. Thử lại!", "We help clean our own mess. Try again!")),
];

export const situationById = (id: string) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

export interface KindRound extends PickRound {
  situation: string;
}

/** Options in a random order: in a fixed one, tapping the first picture was right six times out of eight. */
export function kindRounds(level: PlayLevel, rng: Rng = Math.random): KindRound[] {
  return sample(SITUATIONS, level <= 3 ? 5 : 6, rng).map((s) => ({
    situation: s.id,
    answer: s.choices.find((c) => c.good)!.emoji,
    options: shuffle(s.choices, rng).map((c) => c.emoji),
  }));
}

// --- Sink or float ------------------------------------------------------------------

export interface Thing {
  id: string;
  emoji: string;
  vi: string;
  en: string;
  floats: boolean;
}

const T = (id: string, emoji: string, vi: string, en: string, floats: boolean): Thing => ({ id, emoji, vi, en, floats });

export const THINGS: Thing[] = [
  T("leaf", "🍃", "chiếc lá", "a leaf", true),
  T("key", "🔑", "chiếc chìa khoá", "a key", false),
  T("ball", "🏀", "quả bóng", "a ball", true),
  T("spoon", "🥄", "cái thìa", "a spoon", false),
  T("duck", "🦆", "con vịt", "a duck", true),
  T("anchor", "⚓", "mỏ neo", "an anchor", false),
  T("boat", "⛵", "con thuyền", "a boat", true),
  T("ring", "💍", "chiếc nhẫn", "a ring", false),
  T("sponge", "🧽", "miếng bọt biển", "a sponge", true),
  T("pencil", "✏️", "cái bút chì", "a pencil", true),
  T("coin", "💰", "túi tiền xu", "a bag of coins", false),
  T("apple", "🍎", "quả táo", "an apple", true),
];

export const thingById = (id: string) => THINGS.find((t) => t.id === id) ?? THINGS[0];
export const FLOAT = "float";
export const SINK = "sink";

export interface FloatRound extends PickRound {
  thing: string;
}

export function floatRounds(level: PlayLevel, rng: Rng = Math.random): FloatRound[] {
  return sample(THINGS, level <= 3 ? 6 : 8, rng).map((t) => ({ thing: t.id, answer: t.floats ? FLOAT : SINK, options: [SINK, FLOAT] }));
}

export const floatAsk = (t: Thing) => line(`Thả ${t.vi} vào nước. Chìm hay nổi?`, `Drop ${t.en} in the water. Sink or float?`);
export const floatRight = (t: Thing) =>
  t.floats ? line(`Đúng rồi! ${cap(t.vi)} nổi trên mặt nước!`, `Yes! ${cap(t.en)} floats!`) : line(`Đúng rồi! ${cap(t.vi)} chìm xuống đáy!`, `Yes! ${cap(t.en)} sinks!`);
export const FLOAT_TEXT = {
  wrong: line("Mình thử lại xem nào!", "Let's try again!"),
  sink: line("Chìm", "Sink"),
  float: line("Nổi", "Float"),
};

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// --- Jobs ----------------------------------------------------------------------------

export interface Job {
  id: string;
  person: string;
  tool: string;
  name: Line;
  ask: Line;
  right: Line;
}

const J = (id: string, person: string, tool: string, name: Line, ask: Line, right: Line): Job => ({ id, person, tool, name, ask, right });

export const JOBS: Job[] = [
  J("firefighter", "👨‍🚒", "🚒", line("chú lính cứu hoả", "a firefighter"), line("Ai lái xe cứu hoả?", "Who drives a fire engine?"), line("Đúng rồi! Chú lính cứu hoả dập lửa, cứu mọi người.", "Yes! Firefighters put out fires and keep us safe.")),
  J("cook", "👩‍🍳", "🍳", line("bác đầu bếp", "a cook"), line("Ai nấu món ăn ngon?", "Who cooks yummy food?"), line("Đúng rồi! Bác đầu bếp nấu món ăn ngon.", "Yes! Cooks make yummy food.")),
  J("doctor", "👩‍⚕️", "🩺", line("bác sĩ", "a doctor"), line("Ai dùng ống nghe để khám bệnh?", "Who uses a stethoscope?"), line("Đúng rồi! Bác sĩ khám bệnh giúp mình mau khoẻ.", "Yes! Doctors help us get well.")),
  J("farmer", "👨‍🌾", "🌾", line("bác nông dân", "a farmer"), line("Ai trồng lúa trên cánh đồng?", "Who grows rice in the fields?"), line("Đúng rồi! Bác nông dân trồng lúa cho mình có cơm ăn.", "Yes! Farmers grow the rice we eat.")),
  J("teacher", "👩‍🏫", "📚", line("cô giáo", "a teacher"), line("Ai dạy các bạn học bài?", "Who helps children learn?"), line("Đúng rồi! Cô giáo dạy các bạn học và chơi.", "Yes! Teachers help children learn and play.")),
  J("police", "👮", "🚦", line("chú công an", "a police officer"), line("Ai giúp mọi người đi đường an toàn?", "Who keeps the roads safe?"), line("Đúng rồi! Chú công an giúp mọi người đi đường an toàn.", "Yes! Police officers keep the roads safe.")),
  J("builder", "👷", "🧱", line("chú thợ xây", "a builder"), line("Ai xây nhà bằng gạch?", "Who builds houses with bricks?"), line("Đúng rồi! Chú thợ xây xây nhà cho mình ở.", "Yes! Builders build our houses.")),
  J("pilot", "👨‍✈️", "✈️", line("chú phi công", "a pilot"), line("Ai lái máy bay?", "Who flies a plane?"), line("Đúng rồi! Chú phi công lái máy bay bay trên trời.", "Yes! Pilots fly planes in the sky.")),
];

export const jobById = (id: string) => JOBS.find((j) => j.id === id) ?? JOBS[0];

export function jobRounds(level: PlayLevel, rng: Rng = Math.random): PickRound[] {
  const n = level <= 2 ? 2 : level === 3 ? 3 : 4;
  return sample(JOBS, level <= 3 ? 5 : 6, rng).map((j) => ({
    answer: j.id,
    options: shuffle([j.id, ...shuffle(JOBS.filter((x) => x.id !== j.id), rng).slice(0, n - 1).map((x) => x.id)], rng),
  }));
}

export const JOB_TEXT = {
  wrong: (j: Job) => line(`Đây là ${j.name.vi}. Thử lại nhé!`, `That's ${j.name.en}. Try again!`),
};

export function exploreLines(): Line[] {
  return [
    ...SITUATIONS.flatMap((s) => [s.ask, s.why, s.oops]),
    ...THINGS.flatMap((t) => [floatAsk(t), floatRight(t)]),
    ...Object.values(FLOAT_TEXT),
    ...JOBS.flatMap((j) => [j.ask, j.right, JOB_TEXT.wrong(j)]),
  ];
}
