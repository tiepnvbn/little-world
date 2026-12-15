/**
 * Strokes for tracing digits and upper-case letters, in a 100 × 120 box
 * (glyphs sit in x 18–82, y 12–108). Each stroke is a dense polyline in the
 * order a child should draw it; points are about 2 units apart.
 */

export type Pt = readonly [number, number];
export type Stroke = Pt[];

export interface Glyph {
  /** "0"–"9" or "A"–"Z". */
  id: string;
  kind: "digit" | "letter";
  strokes: Stroke[];
}

const STEP = 2;

/** A small pen: lines and elliptical arcs that join up into one stroke. */
class Pen {
  pts: Pt[];
  constructor(x: number, y: number) {
    this.pts = [[x, y]];
  }
  private get last(): Pt {
    return this.pts[this.pts.length - 1];
  }
  to(x: number, y: number): this {
    const [x0, y0] = this.last;
    const n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / STEP));
    for (let i = 1; i <= n; i++) this.pts.push([x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n]);
    return this;
  }
  /** Arc around (cx, cy) from angle a0 to a1 in degrees (0 = right, 90 = down). Joins from the pen with a line first. */
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): this {
    const at = (a: number): Pt => [cx + rx * Math.cos((a * Math.PI) / 180), cy + ry * Math.sin((a * Math.PI) / 180)];
    const [sx, sy] = at(a0);
    if (Math.hypot(sx - this.last[0], sy - this.last[1]) > 0.5) this.to(sx, sy);
    const len = (Math.abs(a1 - a0) * Math.PI * (rx + ry)) / 360;
    const n = Math.max(2, Math.ceil(len / STEP));
    for (let i = 1; i <= n; i++) this.pts.push(at(a0 + ((a1 - a0) * i) / n));
    return this;
  }
}

const pen = (x: number, y: number) => new Pen(x, y);
const arcFrom = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => {
  const r0 = (a0 * Math.PI) / 180;
  return new Pen(cx + rx * Math.cos(r0), cy + ry * Math.sin(r0)).arc(cx, cy, rx, ry, a0, a1);
};
const line = (x0: number, y0: number, x1: number, y1: number) => pen(x0, y0).to(x1, y1);

const DIGITS: Record<string, Pen[]> = {
  "0": [arcFrom(50, 60, 27, 47, -90, -450)],
  "1": [pen(34, 30).to(52, 12).to(52, 108)],
  "2": [arcFrom(50, 38, 25, 25, -165, 35).to(24, 108).to(78, 108)],
  "3": [arcFrom(50, 34, 23, 22, -160, 90).arc(50, 82, 26, 26, -90, 160)],
  "4": [pen(62, 12).to(22, 78).to(80, 78), line(62, 12, 62, 108)],
  "5": [pen(30, 12).to(29, 56).arc(50, 80, 26, 28, -135, 160), line(30, 12, 74, 12)],
  "6": [pen(66, 12).to(28, 72).arc(50, 82, 23, 26, 200, -160)],
  "7": [pen(22, 12).to(78, 12).to(42, 108)],
  "8": [arcFrom(50, 34, 20, 22, -90, -450), arcFrom(50, 83, 25, 25, -90, 270)],
  "9": [arcFrom(50, 36, 24, 24, 0, -360).to(70, 108)],
};

const LETTERS: Record<string, Pen[]> = {
  A: [line(50, 12, 22, 108), line(50, 12, 78, 108), line(33, 72, 67, 72)],
  B: [line(28, 12, 28, 108), pen(28, 12).to(54, 12).arc(54, 34, 20, 22, -90, 90).to(28, 56), pen(28, 56).to(56, 56).arc(56, 82, 22, 26, -90, 90).to(28, 108)],
  C: [arcFrom(52, 60, 30, 48, -40, -320)],
  D: [line(28, 12, 28, 108), pen(28, 12).to(42, 12).arc(42, 60, 36, 48, -90, 90).to(28, 108)],
  E: [line(28, 12, 28, 108), line(28, 12, 76, 12), line(28, 60, 68, 60), line(28, 108, 76, 108)],
  F: [line(28, 12, 28, 108), line(28, 12, 76, 12), line(28, 60, 68, 60)],
  G: [arcFrom(52, 60, 30, 48, -40, -340).to(80, 62).to(56, 62)],
  H: [line(26, 12, 26, 108), line(74, 12, 74, 108), line(26, 60, 74, 60)],
  I: [line(50, 12, 50, 108), line(34, 12, 66, 12), line(34, 108, 66, 108)],
  J: [pen(64, 12).to(64, 82).arc(46, 82, 18, 26, 0, 180)],
  K: [line(28, 12, 28, 108), line(74, 12, 28, 66), line(44, 50, 76, 108)],
  L: [pen(28, 12).to(28, 108).to(74, 108)],
  M: [line(22, 108, 22, 12), pen(22, 12).to(50, 72).to(78, 12).to(78, 108)],
  N: [line(26, 108, 26, 12), pen(26, 12).to(74, 108).to(74, 12)],
  O: [arcFrom(50, 60, 30, 47, -90, -450)],
  P: [line(28, 12, 28, 108), pen(28, 12).to(54, 12).arc(54, 36, 22, 24, -90, 90).to(28, 60)],
  Q: [arcFrom(50, 60, 30, 47, -90, -450), line(56, 84, 80, 112)],
  R: [line(28, 12, 28, 108), pen(28, 12).to(54, 12).arc(54, 36, 22, 24, -90, 90).to(28, 60), line(48, 60, 76, 108)],
  S: [arcFrom(50, 35, 24, 23, -20, -270).arc(50, 83, 26, 25, -90, 160)],
  T: [line(22, 12, 78, 12), line(50, 12, 50, 108)],
  U: [pen(26, 12).to(26, 78).arc(50, 78, 24, 30, 180, 0).to(74, 12)],
  V: [pen(22, 12).to(50, 108).to(78, 12)],
  W: [pen(18, 12).to(34, 108).to(50, 40).to(66, 108).to(82, 12)],
  X: [line(24, 12, 76, 108), line(76, 12, 24, 108)],
  Y: [line(24, 12, 50, 58), line(76, 12, 50, 58), line(50, 58, 50, 108)],
  Z: [pen(24, 12).to(76, 12).to(24, 108).to(76, 108)],
};

const build = (kind: Glyph["kind"], defs: Record<string, Pen[]>): Glyph[] =>
  Object.entries(defs).map(([id, pens]) => ({ id, kind, strokes: pens.map((p) => p.pts) }));

export const DIGIT_GLYPHS = build("digit", DIGITS);
export const LETTER_GLYPHS = build("letter", LETTERS);
export const GLYPHS: Glyph[] = [...DIGIT_GLYPHS, ...LETTER_GLYPHS];

export function glyphById(id: string): Glyph {
  const g = GLYPHS.find((x) => x.id === id);
  if (!g) throw new Error(`Unknown glyph ${id}`);
  return g;
}

/** SVG path data for a stroke. */
export const strokePath = (s: Stroke) => s.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
