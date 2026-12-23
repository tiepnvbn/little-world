import { ANIMALS, type Animal } from "@/games/animal-sounds/data";
import { COLORS, OBJECTS } from "@/games/color-matching/data";
import { ITEMS, NUMBER_WORDS } from "@/games/counting/logic";
import { SHAPES } from "@/games/puzzles/shapes";
import { TEMPLATES } from "@/games/drawing/templates";
import { LETTERS } from "@/games/alphabet/letters";
import { TOPICS } from "@/games/english/vocab";
import { BLEND_WORDS } from "@/games/english/blend";
import { SONGS } from "@/games/songs/songs";
import { VOCAB_TOPICS } from "@/games/vocab/words";
import { PLACE_PICTURES } from "@/games/shared/placePictures";
import { extraLines, extraViLines } from "./extra-lines";
import { DAY_SCRIPTS } from "@/games/roleplay/day/scripts";
import { GAMES } from "@/game-engine/registry";
import { PLACES } from "@/game-engine/world";
import { normalizePhrase } from "./phrases-core";
import { uniqueNicknames } from "./names";
import { FEELINGS, SITUATIONS, type Feeling, type Situation } from "@/games/feelings/data";
import { DOT_SHAPES, type DotShape } from "@/games/dots/shapes";
import { PAIRS, type Pair } from "@/games/pairs/data";
import { SEQ_STORIES, type SeqStory, type Step } from "@/games/sequence/data";
import { WEATHERS, type Weather, type WearItem } from "@/games/weather/data";
import { FRIENDS, SPOTS, type Spot, type Thing } from "@/games/position/data";
import { TOOLS, type Tool } from "@/games/riddle/data";
import { DEEDS, type Deed } from "@/games/safety/data";
import { MOVES, type Move } from "@/games/bear-says/data";
import { SORT_SETS, type SortGroup, type SortItem, type SortSet } from "@/games/sorting/data";

const capVi = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Every sentence the app says out loud.
 *
 * Voice lines are pre-recorded with VieNeu-TTS (see scripts/voice/), one file
 * per sentence per voice. To keep the recordings complete, games build their
 * sentences only through the functions below, and `allPhrases()` enumerates
 * every possible output. After adding or changing a phrase, run
 * `npm run voice:phrases` then `npm run voice:generate`.
 */

export const P = {
  greeting: "Chào bé! Hôm nay mình chơi gì nào?",
  /** Greeting split in parts so the child's name can go in the middle. */
  hello: "Chào",
  /** Whole greeting per listed nickname: the name sounds clearer inside a full sentence. */
  helloName: (name: string) => `Chào ${name}! Hôm nay mình chơi gì nào?`,
  greetingRest: "Hôm nay mình chơi gì nào?",
  sample: "Xin chào! Mình là Gấu Nhỏ.",
  gameDone: "Giỏi quá! Bé làm được rồi!",
  stageClear: "Giỏi quá! Bé qua chặng mới rồi, bé được thêm một hình dán!",
  stagesAll: "Tuyệt vời! Bé đã qua hết các chặng của trò này!",
  albumIntro: "Đây là album hình dán của bé. Qua mỗi chặng, bé được thêm một hình dán!",
  gameTitle: (title: string) => title,

  animalPrompt: (a: Pick<Animal, "name" | "sound">, nameHint: boolean) =>
    nameHint ? `${a.sound}! ${a.name} kêu ${a.sound}. ${a.name} đâu nhỉ?` : `${a.sound}! Con nào kêu ${a.sound}?`,
  animalCorrect: (a: Pick<Animal, "name" | "sound">) => `Đúng rồi! ${a.name} kêu ${a.sound}!`,
  animalWrong: (a: Pick<Animal, "name">) => `Đây là ${a.name}. Thử lại nhé!`,

  memoryIntro: "Lật thẻ, tìm hai hình giống nhau nhé!",
  patternIntro: "Nhìn hàng hình này. Tiếp theo là hình gì nhỉ?",
  patternRight: "Đúng rồi! Bé tìm ra quy luật rồi!",
  patternWrong: "Chưa đúng. Bé nhìn lại hàng hình nhé!",
  shadowIntro: "Cái bóng này là của con gì nhỉ?",
  shadowRight: (a: Pick<Animal, "name">) => `Đúng rồi! Đây là bóng của ${a.name}!`,
  shadowWrong: "Chưa đúng. Bé nhìn kỹ cái bóng nhé!",
  sortIntro: (s: Pick<SortSet, "intro">) => s.intro.vi,
  sortItem: (i: Pick<SortItem, "vi">) => `${capVi(i.vi)}!`,
  sortRight: (i: Pick<SortItem, "vi">, g: Pick<SortGroup, "says">) => `Đúng rồi! ${capVi(i.vi)} ${g.says.vi}!`,
  sortWrong: "Chưa đúng. Bé thử chỗ kia nhé!",
  oddIntro: "Hình nào không cùng nhóm với các hình còn lại?",
  oddWrong: "Chưa đúng. Bé nhìn kỹ lại nhé!",
  compareBig: "Bé chạm vào hình to nhất nhé!",
  compareSmall: "Bé chạm vào hình nhỏ nhất nhé!",
  compareOrder: "Bé chạm lần lượt từ nhỏ đến to nhé!",
  compareMore: "Bên nào nhiều hơn?",
  compareFewer: "Bên nào ít hơn?",
  feelFind: (f: Pick<Feeling, "vi">) => `Bé tìm bạn đang ${f.vi} nhé!`,
  feelRight: (f: Pick<Feeling, "vi" | "tip">) => `Đúng rồi! Bạn ấy đang ${f.vi}. ${f.tip.vi}`,
  feelWrong: (f: Pick<Feeling, "vi">) => `Bạn này đang ${f.vi}. Bé tìm lại nhé!`,
  feelStory: (s: Pick<Situation, "vi">) => s.vi,
  xyloIntro: "Bé gõ đàn nhé! Chọn một bài hát rồi gõ vào thanh đang sáng.",
  dotsIntro: "Bé nối các chấm theo thứ tự nhé! Bắt đầu từ chấm xanh.",
  dotsReveal: (s: Pick<DotShape, "vi">) => `Ồ! Là ${s.vi}!`,
  pairsAsk: (p: Pair) => `Cái gì đi cùng với ${p.a.vi}?`,
  pairsRight: (p: Pair) => `Đúng rồi! ${capVi(p.a.vi)} đi cùng với ${p.b.vi}!`,
  seqIntro: "Bé xếp tranh theo thứ tự nhé! Cái gì đến trước?",
  seqWrong: "Chưa đến lượt tranh này. Cái gì đến trước nhỉ?",
  seqStep: (s: Pick<Step, "vi">) => `${s.vi}.`,
  seqStory: (st: Pick<SeqStory, "steps">) => `Giỏi quá! ${st.steps.map((s) => `${s.vi}.`).join(" ")}`,
  weatherAsk: (w: Pick<Weather, "vi" | "inside">) => `${w.vi} ${w.inside ? "Bé cần gì nhỉ?" : "Bé cần mang gì nhỉ?"}`,
  weatherAskAll: (w: Pick<Weather, "vi" | "inside">) => `${w.vi} ${w.inside ? "Bé tìm hai thứ mình cần nhé!" : "Bé tìm hai thứ cần mang nhé!"}`,
  weatherRight: (i: Pick<WearItem, "say">) => `Đúng rồi! ${i.say.vi}`,
  weatherWrong: "Cái này chưa hợp với thời tiết. Bé chọn lại nhé!",
  posAsk: (t: Pick<Thing, "vi">, s: Pick<Spot, "vi">, h: Pick<Thing, "vi">) => `Bé tìm ${t.vi} ở ${s.vi} ${h.vi} nhé!`,
  posRight: (t: Pick<Thing, "vi">, s: Pick<Spot, "vi">, h: Pick<Thing, "vi">) => `Đúng rồi! ${capVi(t.vi)} ở ${s.vi} ${h.vi}.`,
  posWrong: "Chưa đúng chỗ rồi. Bé nhìn kỹ lại nhé!",
  riddleAsk: (t: Pick<Tool, "useVi">) => `Đố bé, cái gì dùng để ${t.useVi}?`,
  riddleRight: (t: Pick<Tool, "vi" | "useVi">) => `Đúng rồi! ${capVi(t.vi)} dùng để ${t.useVi}.`,
  riddleWrong: "Cái này không dùng để làm việc đó. Bé thử lại nhé!",
  safetyIntro: "Việc nào nên làm thì bé chạm nút xanh, việc nào không nên thì chạm nút đỏ nhé!",
  safetyAsk: (d: Pick<Deed, "vi">) => `Bé có nên ${d.vi} không?`,
  safetyRight: (d: Pick<Deed, "whyVi">) => `Đúng rồi! ${d.whyVi}`,
  safetyWrong: "Bé nghĩ lại nhé!",
  bearIntro: "Gấu bảo gì, bé làm theo nhé! Làm xong thì chạm nút xanh.",
  bearIntroTrick: "Gấu bảo gì, bé làm theo nhé! Nhưng nếu Thỏ bảo thì bé đứng yên và chạm nút đỏ.",
  bearSays: (m: Pick<Move, "vi">) => `Gấu bảo bé ${m.vi}!`,
  bunnySays: (m: Pick<Move, "vi">) => `Thỏ bảo bé ${m.vi}!`,
  bearGood: "Bé làm giỏi lắm!",
  bearTrickRight: "Đúng rồi! Thỏ bảo thì mình đứng yên.",
  bearTrickWrong: "Ồ, đó là Thỏ bảo mà! Lần sau bé đứng yên nhé.",
  bearNotTrick: "Gấu bảo thì bé làm theo nhé!",
  traceIntro: "Bé dùng ngón tay tô theo nét chấm nhé! Bắt đầu từ chấm xanh.",
  traceNumber: (n: number) => `Số ${NUMBER_WORDS[n]}.`,
  traceNumberDone: (n: number) => `Giỏi quá! Số ${NUMBER_WORDS[n]}!`,
  memoryMatch: (a: Pick<Animal, "name">) => `Giống nhau rồi! Hai ${a.name}!`,

  colorPrompt: (colorName: string, objectName: string | null) =>
    `${objectName ? `${objectName} màu ${colorName}` : `Quả bóng màu ${colorName}`}. Bỏ vào giỏ màu ${colorName} nhé!`,
  colorCorrect: (colorName: string) => `Đúng rồi! Màu ${colorName}!`,
  colorWrong: (colorName: string) => `Đây là màu ${colorName}. Thử lại nhé!`,

  countPrompt: (item: string) => `Có bao nhiêu ${item}? Chạm vào từng ${item} để đếm nhé!`,
  addPrompt: (item: string, a: number, b: number) =>
    `Có ${NUMBER_WORDS[a]} ${item}, thêm ${NUMBER_WORDS[b]} ${item}. Có tất cả bao nhiêu ${item}?`,
  number: (n: number) => NUMBER_WORDS[n] ?? String(n),
  countCorrect: (item: string, n: number) => `Đúng rồi! Có ${NUMBER_WORDS[n]} ${item}!`,
  countWrong: "Chưa đúng rồi. Mình cùng đếm lại nhé!",

  puzzleIntro: "Kéo các hình vào đúng chỗ nhé!",
  shapeName: (name: string) => `${name}!`,
  shapeLabel: (name: string) => name,
  puzzleDone: "Hoàn thành rồi! Giỏi quá!",
  puzzleWrong: (name: string) => `Chỗ này là ${name}. Thử chỗ khác nhé!`,

  drawIntro: "Chọn màu rồi vẽ thật đẹp nhé!",
  drawClearConfirm: "Chạm lần nữa để xóa hết nhé",
  templateName: (name: string) => name,

  partIntro: "Miếng nào còn thiếu? Chạm vào miếng vừa khít nhé!",
  halvesPrompt: (object: string) => `Tìm nửa còn lại của ${object} nhé!`,
  halvesCorrect: (object: string) => `Đúng rồi! Đây là ${object}!`,
  pieceIntro: "Mảnh ghép nào còn thiếu? Tìm mảnh vừa khít nhé!",
  fits: "Vừa khít rồi! Giỏi quá!",
  notFit: "Chưa vừa rồi. Thử lại nhé!",

  correct: "Đúng rồi!",
  tryAgain: "Thử lại nhé!",
  /** Vietnamese meaning of an English word (alphabet lessons). */
  meaning: (vi: string) => vi,
  abcIntro: "Chạm vào chữ cái để nghe nhé!",
  findPrompt: "Bé tìm chữ cái này nhé!",
  abcDone: "Bé thuộc bảng chữ cái rồi!",
  findLower: "Bé tìm chữ thường này nhé!",
  vocabIntro: "Chạm vào hình để nghe tiếng Anh nhé!",
  wordFind: "Bé hãy tìm",
  blendIntro: "Bé nghe ghép âm rồi chọn hình đúng nhé!",
  songIntro: "Mình cùng hát nào!",
  bodyIntro: "Chạm vào bạn nhỏ để nghe tên tiếng Anh nhé! Vuốt sang bên để xoay bạn ấy.",
  bodyDone: "Bé biết hết các bộ phận cơ thể rồi!",
  dressIntro: "Bé chọn một bạn nhỏ, rồi chọn đồ để mặc cho bạn ấy nhé! Vuốt sang bên để xoay bạn ấy.",
  dressDone: "Bé biết tên tất cả quần áo và đồ dùng rồi! Giỏi quá!",
  homeIntro: "Chạm vào đồ vật để nghe tên tiếng Anh nhé! Chọn phòng ở bên dưới.",
  homeDone: "Bé biết hết đồ vật trong nhà rồi!",
  marketIntro: "Mình cùng bố mẹ đi siêu thị nhé! Chạm vào đồ vật để nghe tên tiếng Anh.",
  marketDone: "Bé biết hết đồ trong siêu thị rồi!",
  schoolIntro: "Mình cùng đến trường mầm non nhé! Chạm vào đồ vật để nghe tên tiếng Anh.",
  schoolDone: "Bé biết hết đồ ở trường rồi!",
  parkIntro: "Mình cùng ra công viên chơi nhé! Chạm vào mọi thứ để nghe tên tiếng Anh.",
  parkDone: "Bé biết hết mọi thứ trong công viên rồi!",
  doctorIntro: "Mình cùng đi khám bác sĩ nhé! Bác sĩ rất hiền. Chạm vào đồ vật để nghe tên tiếng Anh.",
  doctorDone: "Bé biết hết đồ ở phòng khám rồi! Bé dũng cảm quá!",
  /** "Find it" game inside the picture-word lessons. */
  vocabFindIntro: "Mình chơi trò tìm đồ nhé! Nghe tên tiếng Anh rồi chạm vào đúng chỗ.",
  vocabFindLook: "Bé tìm xem ở đâu nhé:",
  vocabFindDone: "Bé tìm đúng hết rồi! Giỏi quá!",

  // Role-play days at home and at school (the grown-up's own words are English).
  restTime: "Hôm nay bé chơi đủ rồi! Mình cho mắt nghỉ nhé. Hẹn bé ngày mai!",
  placeSoon: "Nơi này sắp mở cửa rồi, bé chờ nhé!",
  placeLocked: "Nơi này cần bố mẹ mở khóa. Bé nhờ bố mẹ nhé!",
  dayIntro: "Mình cùng mẹ trải qua một ngày ở nhà nhé! Nghe mẹ nói rồi chạm vào đúng đồ vật.",
  parkDayIntro: "Mình cùng mẹ ra công viên chơi cả ngày nhé! Nghe mẹ nói rồi chạm vào đúng chỗ.",
  doctorDayIntro: "Mình cùng đi khám bác sĩ nhé! Bác sĩ rất hiền. Nghe bác sĩ nói rồi chạm vào đúng đồ vật.",
  schoolDayIntro: "Mình cùng đi học ở trường mầm non nhé! Nghe cô giáo nói rồi chạm vào đúng đồ vật.",
  /** One step of the day in Vietnamese (from the script). */
  dayLine: (vi: string) => vi,

  // Role-play: shopping with mum (the talk at the till is always English).
  shopPick: "Bé chọn bạn nhỏ của mình nhé!",
  shopIntro: "Mình cùng mẹ đi siêu thị nhé! Mẹ cần mua mấy món này.",
  shopWalk: "Bé chạm vào sàn để đi, chạm vào món đồ để bỏ vào xe nhé!",
  shopNotNeeded: "Mình không cần món này.",
  shopGotAll: "Đủ đồ rồi! Mình ra quầy thanh toán nhé!",
  shopReplyHint: "Bé chọn câu để trả lời nhé!",
  shopPayHint: "Bé chạm vào đồng xu để trả tiền nhé!",
  shopDone: "Giỏi quá! Bé đi siêu thị giỏi lắm!",
} as const;

/** Greeting for every listed nickname. Fetched on demand, not precached. */
export function allNamePhrases(): string[] {
  return [...new Set(uniqueNicknames().map((n) => normalizePhrase(P.helloName(n))))];
}

/** Largest addend used by the counting game (see buildCountRounds). */
const MAX_ADDEND = 5;
const MAX_COUNT = 10;

export function allPhrases(): string[] {
  const out: string[] = [P.greeting, P.hello, P.greetingRest, P.sample, P.gameDone, P.stageClear, P.stagesAll, P.albumIntro, P.countWrong, P.puzzleIntro, P.puzzleDone, P.drawIntro, P.drawClearConfirm, P.correct, P.tryAgain, P.abcIntro, P.memoryIntro, P.patternIntro, P.patternRight, P.patternWrong, P.shadowIntro, P.shadowWrong, P.sortWrong, P.traceIntro, P.posWrong, ...FRIENDS.flatMap((f) => SPOTS.flatMap((sp) => [P.posAsk(f.thing, sp, f.holder), P.posRight(f.thing, sp, f.holder)])), P.riddleWrong, ...TOOLS.flatMap((t) => [P.riddleAsk(t), P.riddleRight(t)]), P.safetyIntro, P.safetyWrong, ...DEEDS.flatMap((d) => [P.safetyAsk(d), P.safetyRight(d)]), P.bearIntro, P.bearIntroTrick, P.bearGood, P.bearTrickRight, P.bearTrickWrong, P.bearNotTrick, ...MOVES.flatMap((m) => [P.bearSays(m), P.bunnySays(m)]), P.weatherWrong, ...WEATHERS.flatMap((w) => [P.weatherAsk(w), P.weatherAskAll(w), ...w.items.map((i) => P.weatherRight(i))]), P.seqIntro, P.seqWrong, ...SEQ_STORIES.flatMap((st) => [P.seqStory(st), ...st.steps.map((s) => P.seqStep(s))]), ...PAIRS.flatMap((p) => [P.pairsAsk(p), P.pairsRight(p)]), P.dotsIntro, ...DOT_SHAPES.map((s) => P.dotsReveal(s)), P.xyloIntro, ...FEELINGS.flatMap((f) => [P.feelFind(f), P.feelRight(f), P.feelWrong(f)]), ...SITUATIONS.map((s) => P.feelStory(s)), P.compareBig, P.compareSmall, P.compareOrder, P.compareMore, P.compareFewer, P.oddIntro, P.oddWrong, ...NUMBER_WORDS.slice(0, 10).flatMap((_, n) => [P.traceNumber(n), P.traceNumberDone(n)]), ...SORT_SETS.flatMap((s) => [P.sortIntro(s), ...s.groups.flatMap((g) => g.items.flatMap((i) => [P.sortItem(i), P.sortRight(i, g)]))]), P.findPrompt, P.abcDone, P.partIntro, P.pieceIntro, P.fits, P.notFit, P.bodyIntro, P.bodyDone, P.dressIntro, P.dressDone, P.homeIntro, P.homeDone, P.marketIntro, P.marketDone, P.schoolIntro, P.schoolDone, P.parkIntro, P.parkDone, P.doctorIntro, P.doctorDone, P.vocabFindIntro, P.vocabFindLook, P.vocabFindDone, P.dayIntro, P.schoolDayIntro, P.parkDayIntro, P.doctorDayIntro, ...DAY_SCRIPTS.flatMap((s) => s.steps.map((d) => P.dayLine(d.vi))), P.shopPick, P.shopIntro, P.shopWalk, P.shopNotNeeded, P.shopGotAll, P.shopReplyHint, P.shopPayHint, P.shopDone, P.findLower, P.vocabIntro, P.wordFind, P.blendIntro, P.songIntro];
  for (const g of GAMES) out.push(P.gameTitle(g.title));
  for (const pl of PLACES) out.push(P.gameTitle(pl.title));
  out.push(P.placeSoon, P.placeLocked, P.restTime);
  for (const a of ANIMALS) {
    out.push(P.animalPrompt(a, true), P.animalPrompt(a, false), P.animalCorrect(a), P.animalWrong(a), P.memoryMatch(a), P.shadowRight(a));
  }
  for (const c of COLORS) {
    out.push(P.colorPrompt(c.name, null), P.colorCorrect(c.name), P.colorWrong(c.name));
  }
  for (const o of OBJECTS) {
    const c = COLORS.find((x) => x.id === o.color);
    if (c) out.push(P.colorPrompt(c.name, o.name));
    out.push(P.halvesPrompt(o.name), P.halvesCorrect(o.name));
  }
  for (let n = 1; n <= MAX_COUNT; n++) out.push(P.number(n));
  for (const { name } of ITEMS) {
    out.push(P.countPrompt(name));
    for (let n = 1; n <= MAX_COUNT; n++) out.push(P.countCorrect(name, n));
    for (let a = 1; a <= MAX_ADDEND; a++)
      for (let b = 1; b <= MAX_ADDEND && a + b <= MAX_COUNT; b++) out.push(P.addPrompt(name, a, b));
  }
  for (const l of extraLines()) out.push(l.vi);
  out.push(...extraViLines());
  // Place pictures: plain counting only (no addition), and Memory Match.
  for (const pic of PLACE_PICTURES) {
    out.push(P.countPrompt(pic.name), P.memoryMatch(pic));
    for (let n = 1; n <= MAX_COUNT; n++) out.push(P.countCorrect(pic.name, n));
  }
  for (const s of SHAPES) out.push(P.shapeName(s.name), P.shapeLabel(s.name), P.puzzleWrong(s.name));
  for (const t of TEMPLATES) out.push(P.templateName(t.name));
  for (const l of LETTERS) out.push(P.meaning(l.vi));
  for (const t of TOPICS) {
    out.push(P.meaning(t.vi));
    for (const w of t.words) out.push(P.meaning(w.vi));
  }
  for (const b of BLEND_WORDS) out.push(P.meaning(b.vi));
  for (const s of SONGS) out.push(P.meaning(s.vi));
  for (const topic of VOCAB_TOPICS) for (const w of topic.words) out.push(P.meaning(w.vi));
  return [...new Set(out.map(normalizePhrase))];
}

export { clipId, normalizePhrase } from "./phrases-core";
