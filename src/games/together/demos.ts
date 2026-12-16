/**
 * Little animated scenes that show each "Chơi cùng bố mẹ" challenge, so a
 * child who cannot read sees what to do: the frog jumps three times while
 * the count goes up, the socks slide into pairs, the toys fly into the box.
 *
 * A demo is a storyboard: actors (emoji, or a drawn shape when the id starts
 * with "#") and frames that move them. The player slides each actor to its
 * place in the next frame and loops. Emoji are Unicode 11 or older.
 */
export interface Pose {
  /** Centre, in % of the stage. */
  x: number;
  y: number;
  /** Size, in % of the stage width. */
  size?: number;
  r?: number;
  o?: number;
  /** Show another emoji from this frame on. */
  e?: string;
  /** CSS filter, e.g. to colour a sock. */
  f?: string;
}

export interface Frame {
  ms: number;
  at: Record<string, Partial<Pose>>;
  /** A big caption for this frame: a count ("1", "2") or a symbol. */
  label?: string;
}

export interface Demo {
  actors: Record<string, { e: string } & Pose>;
  frames: Frame[];
}

const GROUND = 72;

/** An animal hopping `times` times, counting each hop. */
function hops(e: string, times: number): Demo {
  const frames: Frame[] = [{ ms: 700, at: { a: { x: 18, y: GROUND, r: 0 } } }];
  for (let i = 1; i <= times; i++) {
    const x = 18 + i * (64 / times);
    frames.push({ ms: 380, at: { a: { x: x - 32 / times, y: GROUND - 34, r: -12 } }, label: String(i) });
    frames.push({ ms: 380, at: { a: { x, y: GROUND, r: 0, size: 20 } }, label: String(i) });
    frames.push({ ms: 160, at: { a: { size: 22 } }, label: String(i) });
  }
  frames.push({ ms: 1400, at: { a: { size: 22 } }, label: "🎉" });
  return { actors: { a: { e, x: 18, y: GROUND, size: 22 } }, frames };
}

/** A magnifier finds things one by one, counting them. */
function finds(items: string[]): Demo {
  const xs = items.map((_, i) => 15 + (i * 70) / Math.max(1, items.length - 1));
  const actors: Demo["actors"] = { lens: { e: "🔍", x: 8, y: 30, size: 16, r: -10 } };
  items.forEach((e, i) => (actors[`i${i}`] = { e, x: xs[i], y: 62, size: items.length > 3 ? 13 : 17, o: 0.15 }));
  const frames: Frame[] = [{ ms: 600, at: { lens: { x: 8, y: 30 }, ...Object.fromEntries(items.map((_, i) => [`i${i}`, { o: 0.15 }])) } }];
  items.forEach((_, i) => {
    frames.push({ ms: 700, at: { lens: { x: xs[i], y: 40 } } });
    frames.push({ ms: 600, at: { [`i${i}`]: { o: 1, size: items.length > 3 ? 16 : 21 } }, label: String(i + 1) });
  });
  frames.push({ ms: 1500, at: { lens: { x: 92, y: 26 } }, label: "✓" });
  return { actors, frames };
}

/** Things fly one by one from the left into a target. */
function intoTarget(target: string, items: string[], count: boolean): Demo {
  const actors: Demo["actors"] = { t: { e: target, x: 75, y: 62, size: 26 } };
  items.forEach((e, i) => (actors[`i${i}`] = { e, x: 12 + i * 12, y: 30 + (i % 2) * 34, size: 13 }));
  const reset = Object.fromEntries(items.map((e, i) => [`i${i}`, { x: 12 + i * 12, y: 30 + (i % 2) * 34, o: 1, size: 13 }]));
  const frames: Frame[] = [{ ms: 700, at: reset }];
  items.forEach((_, i) => {
    frames.push({ ms: 750, at: { [`i${i}`]: { x: 75, y: 50, r: 360 } }, label: count ? String(i + 1) : undefined });
    frames.push({ ms: 250, at: { [`i${i}`]: { o: 0, size: 6 }, t: { size: 29 } }, label: count ? String(i + 1) : undefined });
    frames.push({ ms: 200, at: { t: { size: 26 } } });
  });
  frames.push({ ms: 1400, at: { t: { size: 28 } }, label: "✓" });
  return { actors, frames };
}

/** Someone asks, the answer appears. */
function quiz(asker: string, question: string, answer: string, answerLabel?: string): Demo {
  return {
    actors: {
      kid: { e: asker, x: 25, y: 58, size: 26 },
      q: { e: question, x: 52, y: 30, size: 14, o: 0 },
      ans: { e: answer, x: 76, y: 56, size: 26, o: 0 },
    },
    frames: [
      { ms: 700, at: { q: { o: 0 }, ans: { o: 0, size: 10 }, kid: { r: 0 } } },
      { ms: 500, at: { q: { o: 1, size: 16 }, kid: { r: -8 } }, label: "?" },
      { ms: 500, at: { q: { size: 13 }, kid: { r: 8 } }, label: "?" },
      { ms: 500, at: { q: { size: 16 }, kid: { r: 0 } }, label: "?" },
      { ms: 600, at: { ans: { o: 1, size: 28 } }, label: answerLabel ?? "!" },
      { ms: 1500, at: { ans: { size: 26 } }, label: answerLabel ?? "!" },
    ],
  };
}

export const DEMOS: Record<string, Demo> = {
  red: finds(["🍎", "🚗", "🎈"]),
  round: finds(["⚽", "🍊", "🕐"]),
  soft: finds(["🧸", "🧦"]),
  blue: finds(["👕", "🚙", "🐳"]),
  "five-spoons": finds(["🥄", "🥄", "🥄", "🥄", "🥄"]),
  "letter-b": finds(["⚽", "🍌"]),
  frog: hops("🐸", 3),
  penguin: {
    actors: { a: { e: "🐧", x: 12, y: GROUND, size: 22 } },
    frames: [
      ...[12, 24, 36, 48, 60, 72, 84].map((x, i) => ({ ms: 360, at: { a: { x, r: i % 2 ? 14 : -14 } } })),
      ...[72, 60, 48, 36, 24, 12].map((x, i) => ({ ms: 360, at: { a: { x, r: i % 2 ? -14 : 14 } } })),
      { ms: 600, at: { a: { r: 0 } } },
    ],
  },
  elephant: {
    actors: {
      a: { e: "🐘", x: 35, y: 62, size: 32 },
      n1: { e: "🎵", x: 22, y: 40, size: 10, o: 0 },
      n2: { e: "🎶", x: 18, y: 30, size: 12, o: 0 },
      n3: { e: "💨", x: 14, y: 22, size: 12, o: 0 },
    },
    frames: [
      { ms: 700, at: { a: { r: 0 }, n1: { o: 0, y: 40 }, n2: { o: 0, y: 30 }, n3: { o: 0, y: 22 } } },
      { ms: 500, at: { a: { r: -12, size: 34 } } },
      { ms: 400, at: { n1: { o: 1, y: 30 } } },
      { ms: 400, at: { n2: { o: 1, y: 18 } } },
      { ms: 400, at: { n3: { o: 1, y: 10 } } },
      { ms: 700, at: { a: { r: 0, size: 32 }, n1: { o: 0 }, n2: { o: 0 }, n3: { o: 0 } } },
    ],
  },
  tree: {
    actors: { t: { e: "🌳", x: 28, y: 56, size: 30 }, k: { e: "🧒", x: 66, y: 50, size: 22 }, l: { e: "🦵", x: 70, y: 78, size: 10 } },
    frames: [
      { ms: 600, at: { t: { r: 0 }, k: { r: 0 } } },
      ...[1, 2, 3, 4, 5].map((n) => ({ ms: 700, at: { t: { r: n % 2 ? 6 : -6 }, k: { r: n % 2 ? -5 : 5 }, l: { r: n % 2 ? 10 : -10 } }, label: String(n) })),
      { ms: 1200, at: { t: { r: 0 }, k: { r: 0 }, l: { r: 0 } }, label: "🎉" },
    ],
  },
  mirror: {
    actors: { p: { e: "🙂", x: 28, y: 55, size: 26 }, k: { e: "😐", x: 72, y: 55, size: 26 }, m: { e: "↔️", x: 50, y: 55, size: 10 } },
    frames: [
      { ms: 700, at: { p: { e: "🙂" }, k: { e: "😐" } } },
      { ms: 700, at: { k: { e: "🙂", size: 28 } } },
      { ms: 600, at: { p: { e: "😢" }, k: { size: 26 } } },
      { ms: 700, at: { k: { e: "😢", size: 28 } } },
      { ms: 600, at: { p: { e: "😮" }, k: { size: 26 } } },
      { ms: 1200, at: { k: { e: "😮", size: 28 } }, label: "🎉" },
    ],
  },
  socks: {
    actors: {
      a1: { e: "🧦", x: 15, y: 35, size: 13, r: -20 },
      b1: { e: "🧦", x: 40, y: 70, size: 13, r: 25, f: "hue-rotate(140deg)" },
      a2: { e: "🧦", x: 62, y: 30, size: 13, r: 15 },
      b2: { e: "🧦", x: 85, y: 66, size: 13, r: -30, f: "hue-rotate(140deg)" },
    },
    frames: [
      { ms: 900, at: { a1: { x: 15, y: 35, r: -20 }, b1: { x: 40, y: 70, r: 25 }, a2: { x: 62, y: 30, r: 15 }, b2: { x: 85, y: 66, r: -30 } } },
      { ms: 800, at: { a1: { x: 30, y: 52, r: 0 }, a2: { x: 38, y: 52, r: 0 } }, label: "1" },
      { ms: 800, at: { b1: { x: 64, y: 52, r: 0 }, b2: { x: 72, y: 52, r: 0 } }, label: "2" },
      { ms: 1300, at: {}, label: "✓" },
    ],
  },
  table: {
    actors: {
      "#table": { e: "#table", x: 50, y: 74, size: 70 },
      b1: { e: "🍚", x: 32, y: 0, size: 13, o: 0 },
      b2: { e: "🍚", x: 62, y: 0, size: 13, o: 0 },
      c1: { e: "🥢", x: 44, y: 0, size: 12, o: 0 },
      c2: { e: "🥢", x: 74, y: 0, size: 12, o: 0 },
    },
    frames: [
      { ms: 600, at: { b1: { y: 0, o: 0 }, b2: { y: 0, o: 0 }, c1: { y: 0, o: 0 }, c2: { y: 0, o: 0 } } },
      { ms: 500, at: { b1: { y: 60, o: 1 } }, label: "1" },
      { ms: 500, at: { c1: { y: 61, o: 1 } }, label: "2" },
      { ms: 500, at: { b2: { y: 60, o: 1 } }, label: "3" },
      { ms: 500, at: { c2: { y: 61, o: 1 } }, label: "4" },
      { ms: 1400, at: {}, label: "✓" },
    ],
  },
  toys: intoTarget("📦", ["🧸", "🚗", "⚽"], true),
  plant: {
    actors: {
      p: { e: "🌱", x: 55, y: 66, size: 18 },
      d1: { e: "💧", x: 48, y: 10, size: 7, o: 0 },
      d2: { e: "💧", x: 56, y: 4, size: 7, o: 0 },
      d3: { e: "💧", x: 63, y: 12, size: 7, o: 0 },
      s: { e: "☀️", x: 86, y: 18, size: 13 },
    },
    frames: [
      { ms: 600, at: { p: { e: "🌱", size: 18 }, d1: { y: 10, o: 0 }, d2: { y: 4, o: 0 }, d3: { y: 12, o: 0 } } },
      { ms: 600, at: { d1: { y: 52, o: 1 } } },
      { ms: 600, at: { d2: { y: 52, o: 1 }, d1: { o: 0 } } },
      { ms: 600, at: { d3: { y: 52, o: 1 }, d2: { o: 0 } } },
      { ms: 700, at: { d3: { o: 0 }, p: { e: "🌿", size: 24 } } },
      { ms: 1500, at: { p: { e: "🌷", size: 28 } }, label: "🎉" },
    ],
  },
  hug: {
    actors: { k: { e: "🧒", x: 20, y: 58, size: 24 }, m: { e: "👩", x: 80, y: 54, size: 28 }, h: { e: "❤️", x: 50, y: 30, size: 6, o: 0 } },
    frames: [
      { ms: 700, at: { k: { x: 20, r: 0 }, m: { x: 80, r: 0 }, h: { o: 0, size: 6, y: 30 } } },
      { ms: 900, at: { k: { x: 42, r: 10 }, m: { x: 58, r: -10 } } },
      { ms: 600, at: { h: { o: 1, size: 18, y: 26 } } },
      { ms: 1300, at: { h: { size: 15, y: 20 } }, label: "❤️" },
    ],
  },
  "quiz-cat": quiz("🧒", "💬", "🐱", "🎵"),
  "quiz-fingers": {
    actors: { h: { e: "☝️", x: 50, y: 56, size: 28 } },
    frames: [
      { ms: 900, at: { h: { e: "☝️", r: 0 } }, label: "1" },
      { ms: 900, at: { h: { e: "✌️", r: -6 } }, label: "2" },
      { ms: 900, at: { h: { e: "🤟", r: 6 } }, label: "3" },
      { ms: 1100, at: { h: { e: "🖐️", r: 0 } }, label: "5" },
    ],
  },
  "quiz-colour": {
    actors: { k: { e: "👉", x: 22, y: 56, size: 20 }, b: { e: "🎈", x: 62, y: 50, size: 28 }, "#swatch": { e: "#swatch", x: 86, y: 24, size: 12, o: 0 } },
    frames: [
      { ms: 700, at: { k: { x: 22 }, "#swatch": { o: 0 } } },
      { ms: 600, at: { k: { x: 36 } }, label: "?" },
      { ms: 600, at: { k: { x: 32 } }, label: "?" },
      { ms: 1500, at: { "#swatch": { o: 1, size: 14 } }, label: "!" },
    ],
  },
  "quiz-animal": quiz("🧒", "❓", "🐘", "!"),
};
