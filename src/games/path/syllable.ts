import { VN_LETTERS } from "@/games/grade1/data";

/**
 * Taking a written Vietnamese syllable apart the way first grade does:
 * "bàn" → b + an + huyền, spelled "bờ an ban, huyền bàn".
 */
export type ToneId = "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang";

export const TONE_NAME: Record<ToneId, string> = { ngang: "", sac: "sắc", huyen: "huyền", hoi: "hỏi", nga: "ngã", nang: "nặng" };
/** The mark alone, for tiles (on a dotted circle so it can be seen). */
export const TONE_MARK: Record<ToneId, string> = { ngang: "", sac: "◌́", huyen: "◌̀", hoi: "◌̉", nga: "◌̃", nang: "◌̣" };

const COMBINING: Record<string, ToneId> = { "\u0300": "huyen", "\u0301": "sac", "\u0303": "nga", "\u0309": "hoi", "\u0323": "nang" };

/** Longest first, so "ngh" wins over "ng" and "n". */
const ONSETS = ["ngh", "ng", "nh", "ch", "th", "tr", "kh", "ph", "gh", "gi", "qu", "b", "c", "d", "đ", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t", "v", "x"];

const CLUSTER_NAME: Record<string, string> = {
  ph: "phờ", th: "thờ", nh: "nhờ", ch: "chờ", kh: "khờ", tr: "trờ", ng: "ngờ", ngh: "ngờ kép", gh: "gờ kép", gi: "giờ", qu: "quờ",
};

export interface Syllable {
  word: string;
  onset: string;
  rime: string;
  tone: ToneId;
  /** Without the tone mark: "ban". */
  base: string;
}

export function parseSyllable(word: string): Syllable {
  let tone: ToneId = "ngang";
  let bare = "";
  for (const ch of word.normalize("NFD")) {
    if (COMBINING[ch]) tone = COMBINING[ch];
    else bare += ch;
  }
  const base = bare.normalize("NFC");
  const onset = ONSETS.find((o) => base.startsWith(o) && base.length > o.length) ?? "";
  return { word, onset, rime: base.slice(onset.length), tone, base };
}

/** Rimes that end in a stop (at, oc, ich...) are always read with the sharp tone: "át". */
const STOP = /(?:ch|c|t|p)$/;
const SHARP: Record<string, string> = { a: "á", ă: "ắ", â: "ấ", e: "é", ê: "ế", i: "í", o: "ó", ô: "ố", ơ: "ớ", u: "ú", ư: "ứ" };
const sharp = (rime: string) => rime.replace(/^./, (c) => SHARP[c] ?? c);

/** How a letter, a cluster or a rime is said: "bờ", "thờ", "an", "át". */
export function soundName(g: string): string {
  if (CLUSTER_NAME[g]) return CLUSTER_NAME[g];
  const letter = VN_LETTERS.find((l) => l.id === g);
  if (letter) return letter.name;
  return STOP.test(g) ? sharp(g) : g;
}

/** Inside a syllable x is its sound, not its name: "xờ e xe". */
const SPELL_NAME: Record<string, string> = { x: "xờ", y: "i" };
const partName = (g: string) => SPELL_NAME[g] ?? soundName(g);

/** "bờ an ban, huyền bàn"; "ốc": "ốc". */
export function spellOut(word: string): string {
  const { onset, rime, tone, base } = parseSyllable(word);
  const stop = STOP.test(rime);
  const read = stop ? onset + sharp(rime) : base;
  const head = onset ? `${partName(onset)} ${partName(rime)} ${read}` : partName(rime);
  if (tone === "ngang") return head;
  if (!onset && read === word) return head;
  return `${head}, ${TONE_NAME[tone]} ${word}`;
}

/**
 * Syllables that sound the same in the North or in the South share a key, so
 * a "listen and pick" question never offers two right answers (da / gia, sa / xa, tre / che, bàn / bàng...).
 */
export function soundKey(word: string): string {
  const { onset, rime, tone } = parseSyllable(word);
  const o = ({ gi: "d", r: "d", v: "d", tr: "ch", x: "s", k: "c", ngh: "ng", gh: "g" } as Record<string, string>)[onset] ?? onset;
  const r = rime.replace(/^y$/, "i").replace(/nh$/, "n").replace(/ng$/, "n").replace(/ch$/, "t").replace(/c$/, "t").replace(/^ao$/, "au");
  return `${o}|${r}|${tone === "nga" ? "hoi" : tone}`;
}

/** The same for a lone sound: d / gi / r, ch / tr, i / y... */
export function graphemeKey(g: string): string {
  const same = [["d", "gi", "r", "v"], ["ch", "tr"], ["s", "x"], ["c", "k", "q", "qu"], ["ng", "ngh"], ["g", "gh"], ["i", "y"], ["p", "ph"], ["â", "ơ"], ["a", "ă"]];
  const hit = same.find((x) => x.includes(g));
  return hit ? hit[0] : g.replace(/nh$/, "n").replace(/ng$/, "n").replace(/ch$/, "t").replace(/c$/, "t").replace(/^ao$/, "au") || g;
}
