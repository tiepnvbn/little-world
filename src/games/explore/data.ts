import type { PlayLevel } from "@/game-engine/types";
import { deal, type Asked } from "@/game-engine/deck";
import { shuffle, type Rng } from "@/game-engine/random";
import { line, type Line } from "@/voice/lines";
import type { PickRound } from "@/games/shared/PickGame";

/**
 * Two new corners of knowledge: kind behaviour ("Bé sẽ làm gì?"), and the
 * world around us ("Chìm hay nổi?", "Ai làm nghề này?"). Kind choices are
 * drawn scenes (shared/ActionPic: a child pulling a friend up, knocking on a
 * door), since emoji could not show an action; the rest are our own icons
 * (kids-ui/Icon3D). A job without an emoji of its own is written as a person
 * joined to a thing ("👨‍🎣"): the icon is ours, no font draws it.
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
  S("trash", "@banana-done",
    line("Bé ăn chuối xong. Bé bỏ vỏ vào thùng rác, hay vứt xuống đất?", "You finished your banana. Do you put the peel in the bin, or drop it on the ground?"),
    [good("@use-bin"), bad("@drop-peel")],
    line("Đúng rồi! Bỏ rác vào thùng thì chỗ mình chơi luôn sạch.", "Yes! Rubbish in the bin keeps our place clean."),
    line("Vỏ chuối trơn lắm, ai giẫm phải sẽ ngã đấy. Thử lại nhé!", "A peel is slippery, and someone could fall. Try again!")),
  S("tidy", "@toys-out",
    line("Chơi xong, đồ chơi đầy sàn nhà. Bé cất vào hộp, hay để đó rồi đi?", "Playtime is over and toys are all over the floor. Do you put them away, or leave them?"),
    [good("@put-away"), bad("@leave-toys")],
    line("Đúng rồi! Cất đồ chơi gọn gàng thì lần sau tìm dễ lắm.", "Yes! Tidy toys are easy to find next time."),
    line("Đồ chơi đầy sàn, mọi người dễ vấp ngã. Thử lại nhé!", "People can trip over toys on the floor. Try again!")),
  S("cookies", "@two-cookies",
    line("Bé có hai cái bánh, bạn không có cái nào. Bé chia cho bạn, hay ăn hết một mình?", "You have two cookies and your friend has none. Do you share, or eat them all?"),
    [good("@share-cookie"), bad("@eat-all")],
    line("Đúng rồi! Chia cho bạn một cái, cả hai cùng vui.", "Yes! One each, and you are both happy."),
    line("Bạn cũng thèm bánh lắm đấy. Thử lại nhé!", "Your friend would love one too. Try again!")),
  S("greet", "@gran-door",
    line("Bà đến chơi nhà. Bé chạy ra chào bà, hay quay đi chỗ khác?", "Grandma comes to visit. Do you go and say hello, or turn away?"),
    [good("@say-hello"), bad("@turn-away")],
    line("Đúng rồi! Cháu chào bà ạ! Bà nghe là vui ngay.", "Yes! Hello, Grandma! That makes her happy."),
    line("Bà đang mong được gặp bé đấy. Thử lại nhé!", "Grandma can't wait to see you. Try again!")),
  S("baby", "@baby-asleep",
    line("Em bé đang ngủ. Bé đi thật nhẹ, hay đánh trống thật to?", "The baby is asleep. Do you tiptoe, or bang a drum?"),
    [good("@tiptoe"), bad("@bang-drum")],
    line("Đúng rồi! Mình đi thật nhẹ để em ngủ ngon.", "Yes! Tiptoe, so the baby sleeps well."),
    line("Tiếng to làm em bé giật mình đấy. Thử lại nhé!", "A loud noise will wake the baby. Try again!")),
  S("cat", "@cat-sitting",
    line("Mèo con đang ngồi chơi. Bé vuốt ve nhẹ nhàng, hay kéo đuôi mèo?", "A little cat is sitting here. Do you stroke it gently, or pull its tail?"),
    [good("@stroke-cat"), bad("@pull-tail")],
    line("Đúng rồi! Vuốt ve nhẹ nhàng, mèo con thích lắm.", "Yes! Gentle strokes make the cat happy."),
    line("Kéo đuôi làm mèo đau, mèo có thể cào đấy. Thử lại nhé!", "That hurts, and the cat may scratch. Try again!")),
  S("flowers", "@flower-bed",
    line("Hoa trong công viên nở rất đẹp. Bé đứng ngắm hoa, hay bẻ hoa?", "The park is full of pretty flowers. Do you look at them, or pick them?"),
    [good("@look-flowers"), bad("@pick-flowers")],
    line("Đúng rồi! Mình ngắm thôi, để ai đi qua cũng thấy hoa đẹp.", "Yes! We just look, so everyone can enjoy them."),
    line("Bẻ hoa thì hoa sẽ héo mất. Thử lại nhé!", "Picked flowers soon wilt. Try again!")),
  S("bag", "@gran-bags",
    line("Bà xách hai túi nặng. Bé xách giúp bà, hay chạy đi chơi?", "Grandma is carrying two heavy bags. Do you help her, or run off to play?"),
    [good("@help-bag"), bad("@run-past")],
    line("Đúng rồi! Bé xách giúp túi nhỏ, bà đỡ mệt hơn.", "Yes! You take the small bag, and Grandma feels better."),
    line("Bà đang mệt lắm đấy. Thử lại nhé!", "Grandma is tired. Try again!")),
  S("bump", "@bump",
    line("Bé chạy nhanh, lỡ va vào bạn. Bé xin lỗi bạn, hay chạy đi luôn?", "You run fast and bump into a friend. Do you say sorry, or keep running?"),
    [good("@sorry-friend"), bad("@run-from")],
    line("Đúng rồi! Nói xin lỗi, rồi hỏi xem bạn có đau không.", "Yes! Say sorry, and ask if your friend is hurt."),
    line("Bạn đang đau đấy, mình dừng lại nhé. Thử lại nào!", "Your friend is hurt, so let's stop. Try again!")),
  S("new-friend", "@new-friend",
    line("Có bạn mới đứng một mình. Bé rủ bạn cùng chơi, hay mặc kệ bạn?", "A new friend is standing alone. Do you ask them to play, or play by yourself?"),
    [good("@invite"), bad("@play-alone")],
    line("Đúng rồi! Bạn ơi, chơi cùng tớ nhé! Thế là có thêm bạn rồi.", "Yes! Come and play with me! Now you have a new friend."),
    line("Đứng một mình buồn lắm. Thử lại nhé!", "It's sad to be alone. Try again!")),
  S("tap", "@hands-clean",
    line("Bé rửa tay xong rồi. Bé khoá vòi nước, hay để nước chảy mãi?", "Your hands are clean. Do you turn off the tap, or let it run?"),
    [good("@tap-off"), bad("@tap-on")],
    line("Đúng rồi! Khoá vòi lại để tiết kiệm nước.", "Yes! Turn it off to save water."),
    line("Nước chảy mãi thì phí lắm. Thử lại nhé!", "That wastes a lot of water. Try again!")),
  S("phone", "@mum-phone",
    line("Mẹ đang nói chuyện điện thoại. Bé chờ mẹ nói xong, hay hét thật to?", "Mum is on the phone. Do you wait for her, or shout?"),
    [good("@wait-mum"), bad("@shout")],
    line("Đúng rồi! Chờ một chút, mẹ nói xong là nghe bé ngay.", "Yes! Wait a little, and mum will listen to you."),
    line("Hét to thì mẹ không nghe điện thoại được. Thử lại nhé!", "Mum can't hear the phone when you shout. Try again!")),
];

export const situationById = (id: string) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

export interface KindRound extends PickRound {
  situation: string;
}

/** Options in a random order: in a fixed one, tapping the first picture was right six times out of eight. */
export function kindRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): KindRound[] {
  return deal(SITUATIONS, level <= 3 ? 5 : 6, (s) => s.id, asked, rng).map((s) => ({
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
  T("orange", "🍊", "quả cam", "an orange", true),
  T("watermelon", "🍉", "quả dưa hấu", "a watermelon", true),
  T("banana", "🍌", "quả chuối", "a banana", true),
  T("balloon", "🎈", "quả bóng bay", "a balloon", true),
  T("cucumber", "🥒", "quả dưa chuột", "a cucumber", true),
  T("pumpkin", "🎃", "quả bí ngô", "a pumpkin", true),
  T("coconut", "🥥", "quả dừa", "a coconut", true),
  T("candle", "🕯️", "cây nến", "a candle", true),
  T("eggplant", "🍆", "quả cà tím", "an eggplant", true),
  T("carrot", "🥕", "củ cà rốt", "a carrot", false),
  T("potato", "🥔", "củ khoai tây", "a potato", false),
  T("grapes", "🍇", "chùm nho", "a bunch of grapes", false),
  T("hammer", "🔨", "cái búa", "a hammer", false),
  T("scissors", "✂️", "cái kéo", "a pair of scissors", false),
  T("bolt", "🔩", "con ốc vít", "a bolt", false),
  T("shell", "🐚", "vỏ sò", "a seashell", false),
  T("brick", "🧱", "viên gạch", "a brick", false),
  T("egg", "🥚", "quả trứng", "an egg", false),
];

export const thingById = (id: string) => THINGS.find((t) => t.id === id) ?? THINGS[0];
export const FLOAT = "float";
export const SINK = "sink";

export interface FloatRound extends PickRound {
  thing: string;
}

export function floatRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): FloatRound[] {
  return deal(THINGS, level <= 3 ? 6 : 8, (t) => t.id, asked, rng).map((t) => ({ thing: t.id, answer: t.floats ? FLOAT : SINK, options: [SINK, FLOAT] }));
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
  /** Jobs so close to this one that a child could rightly pick them: never offered as wrong. */
  near: string[];
}

const J = (id: string, person: string, tool: string, name: Line, ask: Line, right: Line, near: string[] = []): Job => ({ id, person, tool, name, ask, right, near });

export const JOBS: Job[] = [
  J("firefighter", "👨‍🚒", "🚒", line("chú lính cứu hoả", "a firefighter"), line("Ai lái xe cứu hoả?", "Who drives a fire engine?"), line("Đúng rồi! Chú lính cứu hoả dập lửa, cứu mọi người.", "Yes! Firefighters put out fires and keep us safe.")),
  J("cook", "👩‍🍳", "🍳", line("bác đầu bếp", "a cook"), line("Ai nấu món ăn ngon?", "Who cooks yummy food?"), line("Đúng rồi! Bác đầu bếp nấu món ăn ngon.", "Yes! Cooks make yummy food.")),
  J("doctor", "👩‍⚕️", "🩺", line("bác sĩ", "a doctor"), line("Ai dùng ống nghe để khám bệnh?", "Who uses a stethoscope?"), line("Đúng rồi! Bác sĩ khám bệnh giúp mình mau khoẻ.", "Yes! Doctors help us get well."), ["dentist", "vet"]),
  J("farmer", "👨‍🌾", "🌾", line("bác nông dân", "a farmer"), line("Ai trồng lúa trên cánh đồng?", "Who grows rice in the fields?"), line("Đúng rồi! Bác nông dân trồng lúa cho mình có cơm ăn.", "Yes! Farmers grow the rice we eat.")),
  J("teacher", "👩‍🏫", "📚", line("cô giáo", "a teacher"), line("Ai dạy các bạn học bài?", "Who helps children learn?"), line("Đúng rồi! Cô giáo dạy các bạn học và chơi.", "Yes! Teachers help children learn and play.")),
  J("police", "👮", "🚦", line("chú công an", "a police officer"), line("Ai giúp mọi người đi đường an toàn?", "Who keeps the roads safe?"), line("Đúng rồi! Chú công an giúp mọi người đi đường an toàn.", "Yes! Police officers keep the roads safe.")),
  J("builder", "👷", "🧱", line("chú thợ xây", "a builder"), line("Ai xây nhà bằng gạch?", "Who builds houses with bricks?"), line("Đúng rồi! Chú thợ xây xây nhà cho mình ở.", "Yes! Builders build our houses.")),
  J("pilot", "👨‍✈️", "✈️", line("chú phi công", "a pilot"), line("Ai lái máy bay?", "Who flies a plane?"), line("Đúng rồi! Chú phi công lái máy bay bay trên trời.", "Yes! Pilots fly planes in the sky.")),
  J("painter", "👩‍🎨", "🎨", line("cô hoạ sĩ", "a painter"), line("Ai vẽ những bức tranh thật đẹp?", "Who paints beautiful pictures?"), line("Đúng rồi! Cô hoạ sĩ vẽ tranh bằng nhiều màu.", "Yes! Painters make pictures with many colours.")),
  J("astronaut", "👨‍🚀", "🚀", line("chú phi hành gia", "an astronaut"), line("Ai bay vào vũ trụ?", "Who flies into space?"), line("Đúng rồi! Chú phi hành gia đi tàu vũ trụ, ngắm các vì sao.", "Yes! Astronauts ride a rocket up to the stars.")),
  J("mechanic", "👨‍🔧", "🔩", line("chú thợ sửa xe", "a mechanic"), line("Ai sửa xe bị hỏng?", "Who fixes broken cars?"), line("Đúng rồi! Chú thợ sửa xe làm cho xe chạy tốt.", "Yes! Mechanics make cars run well.")),
  J("singer", "👩‍🎤", "🎤", line("cô ca sĩ", "a singer"), line("Ai hát trên sân khấu?", "Who sings on a stage?"), line("Đúng rồi! Cô ca sĩ hát cho mọi người nghe.", "Yes! Singers sing songs for everyone.")),
  J("dentist", "👩‍🦷", "🦷", line("cô nha sĩ", "a dentist"), line("Ai khám răng cho bé?", "Who looks after your teeth?"), line("Đúng rồi! Cô nha sĩ giúp răng bé trắng và khoẻ.", "Yes! Dentists keep our teeth strong and white."), ["doctor", "vet"]),
  J("hairdresser", "👨‍✂️", "✂️", line("chú thợ cắt tóc", "a hairdresser"), line("Ai cắt tóc cho mình gọn gàng?", "Who cuts our hair?"), line("Đúng rồi! Chú thợ cắt tóc cắt cho bé kiểu tóc thật xinh.", "Yes! Hairdressers give us a nice haircut.")),
  J("postman", "👨‍📬", "📬", line("chú đưa thư", "a postman"), line("Ai mang thư đến từng nhà?", "Who brings letters to every house?"), line("Đúng rồi! Chú đưa thư mang thư và bưu phẩm đến nhà mình.", "Yes! Postmen bring letters and parcels to our homes.")),
  J("driver", "👨‍🚌", "🚌", line("bác tài xế", "a bus driver"), line("Ai lái xe buýt?", "Who drives the bus?"), line("Đúng rồi! Bác tài xế lái xe buýt đưa mọi người đi.", "Yes! Bus drivers take people where they want to go.")),
  J("fisherman", "👨‍🎣", "🎣", line("bác đánh cá", "a fisherman"), line("Ai ra biển bắt cá?", "Who goes to sea to catch fish?"), line("Đúng rồi! Bác đánh cá ra biển bắt cá về.", "Yes! Fishermen catch fish at sea.")),
  J("cleaner", "👩‍🧹", "🧹", line("cô lao công", "a street cleaner"), line("Ai quét đường phố sạch sẽ?", "Who sweeps the streets clean?"), line("Đúng rồi! Cô lao công quét dọn cho đường phố sạch đẹp.", "Yes! Street cleaners keep our city clean.")),
  J("footballer", "👨‍⚽", "⚽", line("chú cầu thủ", "a football player"), line("Ai đá bóng trên sân cỏ?", "Who plays football on the field?"), line("Đúng rồi! Chú cầu thủ đá bóng vào lưới.", "Yes! Football players kick the ball into the net.")),
  J("vet", "👩‍🐶", "🐶", line("bác sĩ thú y", "a vet"), line("Ai chữa bệnh cho cún con?", "Who helps a sick puppy?"), line("Đúng rồi! Bác sĩ thú y chữa bệnh cho các con vật.", "Yes! Vets help sick animals get well."), ["doctor", "dentist"]),
];

export const jobById = (id: string) => JOBS.find((j) => j.id === id) ?? JOBS[0];

export function jobRounds(level: PlayLevel, rng: Rng = Math.random, asked: Asked = []): PickRound[] {
  const n = level <= 2 ? 2 : level === 3 ? 3 : 4;
  return deal(JOBS, level <= 3 ? 5 : 6, (j) => j.id, asked, rng).map((j) => ({
    answer: j.id,
    options: shuffle([j.id, ...shuffle(JOBS.filter((x) => x.id !== j.id && !j.near.includes(x.id)), rng).slice(0, n - 1).map((x) => x.id)], rng),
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
