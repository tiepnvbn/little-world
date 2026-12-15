/** The eight bars, C5 to C6, with their colours and names. */
export const BARS = [
  { note: "C", vi: "Đô", freq: 523.25, color: "#EF4444" },
  { note: "D", vi: "Rê", freq: 587.33, color: "#F97316" },
  { note: "E", vi: "Mi", freq: 659.25, color: "#FACC15" },
  { note: "F", vi: "Fa", freq: 698.46, color: "#22C55E" },
  { note: "G", vi: "Sol", freq: 783.99, color: "#14B8A6" },
  { note: "A", vi: "La", freq: 880.0, color: "#3B82F6" },
  { note: "B", vi: "Si", freq: 987.77, color: "#8B5CF6" },
  { note: "C'", vi: "Đố", freq: 1046.5, color: "#EC4899" },
] as const;

export interface Song {
  id: string;
  emoji: string;
  /** Bar indexes (0 = C5 … 7 = C6), in order. */
  notes: number[];
}

const n = (s: string) => s.split(" ").map((x) => "CDEFGAB".indexOf(x[0]) + (x.endsWith("'") ? 7 : 0));

/** Traditional tunes in the public domain, all inside one octave. */
export const SONGS: Song[] = [
  { id: "mary", emoji: "🐑", notes: n("E D C D E E E D D D E G G E D C D E E E E D D E D C") },
  { id: "twinkle", emoji: "⭐", notes: n("C C G G A A G F F E E D D C G G F F E E D G G F F E E D C C G G A A G F F E E D D C") },
  { id: "joy", emoji: "🎉", notes: n("E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C") },
];

export const songById = (id: string) => SONGS.find((s) => s.id === id)!;
