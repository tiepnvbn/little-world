/**
 * Traditional nursery songs (public domain: words and tunes are centuries
 * old). The app plays the tune on a soft music box and lights up each word,
 * so the child and parent can sing along. No recordings are copied.
 *
 * Each note is [pitch, beats, syllable]; a syllable ending in "-" joins the
 * next one into a word on screen.
 */
export type Note = [pitch: string, beats: number, syllable: string];

export interface Song {
  id: string;
  title: string;
  vi: string;
  icon: string;
  /** Beats per minute at normal speed. */
  bpm: number;
  lines: Note[][];
}

const twinkleTune = (words: string[][]): Note[][] => {
  const tune: [string, number][][] = [
    [["C4", 1], ["C4", 1], ["G4", 1], ["G4", 1], ["A4", 1], ["A4", 1], ["G4", 2]],
    [["F4", 1], ["F4", 1], ["E4", 1], ["E4", 1], ["D4", 1], ["D4", 1], ["C4", 2]],
    [["G4", 1], ["G4", 1], ["F4", 1], ["F4", 1], ["E4", 1], ["E4", 1], ["D4", 2]],
    [["G4", 1], ["G4", 1], ["F4", 1], ["F4", 1], ["E4", 1], ["E4", 1], ["D4", 2]],
    [["C4", 1], ["C4", 1], ["G4", 1], ["G4", 1], ["A4", 1], ["A4", 1], ["G4", 2]],
    [["F4", 1], ["F4", 1], ["E4", 1], ["E4", 1], ["D4", 1], ["D4", 1], ["C4", 2]],
  ];
  return tune.map((line, i) => line.map(([p, b], j) => [p, b, words[i][j]] as Note));
};

export const SONGS: Song[] = [
  {
    id: "twinkle",
    title: "Twinkle Twinkle Little Star",
    vi: "Ngôi sao lấp lánh",
    icon: "⭐",
    bpm: 96,
    lines: twinkleTune([
      ["Twin-", "kle", "twin-", "kle", "lit-", "tle", "star"],
      ["How", "I", "won-", "der", "what", "you", "are"],
      ["Up", "a-", "bove", "the", "world", "so", "high"],
      ["Like", "a", "dia-", "mond", "in", "the", "sky"],
      ["Twin-", "kle", "twin-", "kle", "lit-", "tle", "star"],
      ["How", "I", "won-", "der", "what", "you", "are"],
    ]),
  },
  {
    id: "abc",
    title: "The ABC Song",
    vi: "Bài hát chữ cái",
    icon: "🔤",
    bpm: 96,
    lines: [
      [["C4", 1, "A"], ["C4", 1, "B"], ["G4", 1, "C"], ["G4", 1, "D"], ["A4", 1, "E"], ["A4", 1, "F"], ["G4", 2, "G"]],
      [["F4", 1, "H"], ["F4", 1, "I"], ["E4", 1, "J"], ["E4", 1, "K"], ["D4", 0.5, "L"], ["D4", 0.5, "M"], ["D4", 0.5, "N"], ["D4", 0.5, "O"], ["C4", 2, "P"]],
      [["G4", 1, "Q"], ["G4", 1, "R"], ["F4", 2, "S"], ["E4", 1, "T"], ["E4", 1, "U"], ["D4", 2, "V"]],
      [["G4", 0.5, "Dou-"], ["G4", 0.5, "ble-"], ["G4", 1, "U"], ["F4", 2, "X"], ["E4", 1, "Y"], ["E4", 1, "and"], ["D4", 2, "Z"]],
      [["C4", 1, "Now"], ["C4", 1, "I"], ["G4", 1, "know"], ["G4", 1, "my"], ["A4", 1, "A"], ["A4", 1, "B"], ["G4", 2, "Cs"]],
      [["F4", 1, "Next"], ["F4", 1, "time"], ["E4", 1, "won't"], ["E4", 1, "you"], ["D4", 1, "sing"], ["D4", 1, "with"], ["C4", 2, "me?"]],
    ],
  },
  {
    id: "mary",
    title: "Mary Had a Little Lamb",
    vi: "Mary có chú cừu non",
    icon: "🐑",
    bpm: 108,
    lines: [
      [["E4", 1, "Ma-"], ["D4", 1, "ry"], ["C4", 1, "had"], ["D4", 1, "a"], ["E4", 1, "lit-"], ["E4", 1, "tle"], ["E4", 2, "lamb,"]],
      [["D4", 1, "lit-"], ["D4", 1, "tle"], ["D4", 2, "lamb,"], ["E4", 1, "lit-"], ["G4", 1, "tle"], ["G4", 2, "lamb,"]],
      [["E4", 1, "Ma-"], ["D4", 1, "ry"], ["C4", 1, "had"], ["D4", 1, "a"], ["E4", 1, "lit-"], ["E4", 1, "tle"], ["E4", 1, "lamb,"], ["E4", 1, "its"]],
      [["D4", 1, "fleece"], ["D4", 1, "was"], ["E4", 1, "white"], ["D4", 1, "as"], ["C4", 4, "snow."]],
    ],
  },
  {
    id: "row",
    title: "Row, Row, Row Your Boat",
    vi: "Chèo thuyền",
    icon: "🚣",
    bpm: 100,
    lines: [
      [["C4", 1.5, "Row,"], ["C4", 1.5, "row,"], ["C4", 1, "row"], ["D4", 0.5, "your"], ["E4", 1.5, "boat"]],
      [["E4", 1, "Gent-"], ["D4", 0.5, "ly"], ["E4", 1, "down"], ["F4", 0.5, "the"], ["G4", 3, "stream."]],
      [
        ["C5", 0.5, "Mer-"], ["C5", 0.5, "ri-"], ["C5", 0.5, "ly,"], ["G4", 0.5, "mer-"], ["G4", 0.5, "ri-"], ["G4", 0.5, "ly,"],
        ["E4", 0.5, "mer-"], ["E4", 0.5, "ri-"], ["E4", 0.5, "ly,"], ["C4", 0.5, "mer-"], ["C4", 0.5, "ri-"], ["C4", 0.5, "ly,"],
      ],
      [["G4", 1, "Life"], ["F4", 0.5, "is"], ["E4", 1, "but"], ["D4", 0.5, "a"], ["C4", 3, "dream."]],
    ],
  },
  {
    id: "macdonald",
    title: "Old MacDonald Had a Farm",
    vi: "Nông trại của ông MacDonald",
    icon: "🐮",
    bpm: 112,
    lines: [
      [["C4", 1, "Old"], ["C4", 1, "Mac-"], ["C4", 1, "Don-"], ["G3", 1, "ald"], ["A3", 1, "had"], ["A3", 1, "a"], ["G3", 2, "farm,"]],
      [["E4", 1, "E-"], ["E4", 1, "I-"], ["D4", 1, "E-"], ["D4", 1, "I-"], ["C4", 3, "O!"], ["G3", 1, "And"]],
      [["C4", 1, "on"], ["C4", 1, "his"], ["C4", 1, "farm"], ["G3", 1, "he"], ["A3", 1, "had"], ["A3", 1, "a"], ["G3", 2, "cow,"]],
      [["E4", 1, "E-"], ["E4", 1, "I-"], ["D4", 1, "E-"], ["D4", 1, "I-"], ["C4", 3, "O!"], ["G3", 0.5, "With"], ["G3", 0.5, "a"]],
      [["C4", 1, "moo"], ["C4", 1, "moo"], ["C4", 1, "here"], ["G3", 0.5, "and"], ["G3", 0.5, "a"], ["C4", 1, "moo"], ["C4", 1, "moo"], ["C4", 2, "there,"]],
      [
        ["C4", 0.5, "here"], ["C4", 0.5, "a"], ["C4", 1, "moo,"], ["C4", 0.5, "there"], ["C4", 0.5, "a"], ["C4", 1, "moo,"],
        ["C4", 0.5, "ev-"], ["C4", 0.5, "ery-"], ["C4", 0.5, "where"], ["C4", 0.5, "a"], ["C4", 1, "moo"], ["C4", 1, "moo."],
      ],
      [["C4", 1, "Old"], ["C4", 1, "Mac-"], ["C4", 1, "Don-"], ["G3", 1, "ald"], ["A3", 1, "had"], ["A3", 1, "a"], ["G3", 2, "farm,"]],
      [["E4", 1, "E-"], ["E4", 1, "I-"], ["D4", 1, "E-"], ["D4", 1, "I-"], ["C4", 4, "O!"]],
    ],
  },
];

const SEMITONES: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

/** Frequency of a pitch like "C4" or "F#4" (A4 = 440 Hz). */
export function noteFreq(pitch: string): number {
  const m = /^([A-G])(#|b)?(\d)$/.exec(pitch);
  if (!m) throw new Error(`Bad pitch ${pitch}`);
  const semis = SEMITONES[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semis / 12);
}

export interface TimedNote {
  line: number;
  index: number;
  freq: number;
  start: number;
  dur: number;
}

/** Note start times in seconds for a tempo. */
export function schedule(song: Song, bpm = song.bpm): { notes: TimedNote[]; length: number } {
  const beat = 60 / bpm;
  const notes: TimedNote[] = [];
  let t = 0;
  song.lines.forEach((line, li) =>
    line.forEach(([pitch, beats], i) => {
      notes.push({ line: li, index: i, freq: noteFreq(pitch), start: t, dur: beats * beat });
      t += beats * beat;
    }),
  );
  return { notes, length: t };
}

export const songById = (id: string) => SONGS.find((s) => s.id === id);
