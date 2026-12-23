import { DIGIT_GLYPHS, type Glyph, type Pt, type Stroke } from "@/games/tracing/glyphs";

/**
 * Handwritten lower-case letters as taught in first grade (nét cong, móc,
 * khuyết), and the basic strokes they are made of. Drawn in "ô li" units:
 * the writing line is y = 0, small letters are 2 units tall, loops reach 5 up
 * or 3 down. Each glyph is then fitted to the tracing board (100 × 120), so
 * small letters are as easy to trace as tall ones.
 */
export interface PathGlyph {
  id: string;
  strokes: Stroke[];
  /** Board heights of the writing line and of the top of small letters; none for digits. */
  guides: number[];
}

type XY = [number, number];
class Pen {
  pts: XY[];
  constructor(x: number, y: number) {
    this.pts = [[x, y]];
  }
  to(x: number, y: number) {
    const [a, b] = this.pts[this.pts.length - 1];
    for (let i = 1; i <= 40; i++) this.pts.push([a + ((x - a) * i) / 40, b + ((y - b) * i) / 40]);
    return this;
  }
  /** Cubic curve through two control points. */
  c(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    const [a, b] = this.pts[this.pts.length - 1];
    for (let i = 1; i <= 60; i++) {
      const t = i / 60;
      const u = 1 - t;
      this.pts.push([u ** 3 * a + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x, u ** 3 * b + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y]);
    }
    return this;
  }
}
const p = (x: number, y: number) => new Pen(x, y);

// Parts that many letters share.
/** Nét cong kín: from the upper right, round to the left, closed. */
const oval = () => p(1.4, 1.45).c(1.2, 2.15, 0.05, 2.25, 0.05, 1).c(0.05, -0.2, 1.45, -0.2, 1.47, 1).c(1.47, 1.2, 1.45, 1.35, 1.4, 1.45);
/** Nét móc ngược at x, from height `top`. */
const hook = (x: number, top = 2) => p(x, top).to(x, 0.55).c(x, -0.12, x + 0.5, -0.12, x + 0.8, 0.6);
/** Hất, then móc ngược. */
const liftHook = (top = 2) => p(0, 0.9).to(0.55, top).to(0.55, 0.55).c(0.55, -0.12, 1.05, -0.12, 1.35, 0.6);
/** Nét khuyết trên down to height `end`. */
const loopUp = (end: number) => p(0, 0.7).c(0.95, 1.6, 1.25, 3, 1.2, 4.2).c(1.15, 5.1, 0.55, 5.1, 0.5, 4.1).to(0.5, end);
/** Nét móc xuôi from the stem at x to x + 1. */
const arch = (x: number) => p(x, 1.1).c(x + 0.2, 2.2, x + 1, 2.3, x + 1, 1.35).to(x + 1, 0);
const archHook = (x: number) => p(x, 1.1).c(x + 0.2, 2.2, x + 1, 2.3, x + 1, 1.35).to(x + 1, 0.55).c(x + 1, -0.12, x + 1.5, -0.12, x + 1.8, 0.6);
const firstArch = () => p(0, 1.2).c(0.1, 2.15, 0.65, 2.2, 0.65, 1.45).to(0.65, 0);
const loopDown = (x: number) => p(x, 2).to(x, -1.9).c(x, -3.15, x - 1, -3.15, x - 1, -2.1).c(x - 1, -1.2, x + 0.2, -0.5, x + 0.7, 0.5);
const hat = (x: number, y = 2.4) => p(x - 0.45, y).to(x, y + 0.6).to(x + 0.45, y);
const breve = (x: number) => p(x - 0.45, 2.95).c(x - 0.35, 2.4, x + 0.35, 2.4, x + 0.45, 2.95);
const horn = (x: number, y: number) => p(x, y).c(x + 0.4, y + 0.1, x + 0.55, y + 0.4, x + 0.35, y + 0.75);
const dot = (x: number, y: number) => p(x, y + 0.2).to(x, y - 0.2);
const bar = (x0: number, x1: number, y: number) => p(x0, y).to(x1, y);

const DEFS: Record<string, () => Pen[]> = {
  a: () => [oval(), hook(1.47)],
  ă: () => [oval(), hook(1.47), breve(0.8)],
  â: () => [oval(), hook(1.47), hat(0.8)],
  b: () => [p(0, 0.7).c(0.95, 1.6, 1.25, 3, 1.2, 4.2).c(1.15, 5.1, 0.55, 5.1, 0.5, 4.1).to(0.5, 0.8).c(0.5, -0.2, 1.75, -0.25, 1.75, 0.95).c(1.75, 1.6, 1.55, 1.95, 1.2, 1.95)],
  c: () => [p(1.35, 1.5).c(1.1, 2.2, 0.05, 2.25, 0.05, 1).c(0.05, -0.2, 1.15, -0.2, 1.45, 0.55)],
  d: () => [oval(), hook(1.47, 4)],
  đ: () => [oval(), hook(1.47, 4), bar(0.95, 2, 3.2)],
  e: () => [p(0.08, 0.85).c(1, 0.95, 1.45, 1.4, 1.1, 1.8).c(0.75, 2.2, 0.05, 1.8, 0.05, 1).c(0.05, -0.2, 1.05, -0.2, 1.45, 0.55)],
  ê: () => [p(0.08, 0.85).c(1, 0.95, 1.45, 1.4, 1.1, 1.8).c(0.75, 2.2, 0.05, 1.8, 0.05, 1).c(0.05, -0.2, 1.05, -0.2, 1.45, 0.55), hat(0.75)],
  g: () => [oval(), loopDown(1.47)],
  h: () => [loopUp(0), archHook(0.5)],
  i: () => [liftHook(), dot(0.55, 2.75)],
  k: () => [loopUp(0), p(0.5, 1).c(0.8, 2.15, 1.75, 2.15, 1.55, 1.45).c(1.45, 1.1, 1.1, 1, 0.85, 1).c(1.4, 1, 1.5, 0.75, 1.5, 0.45).c(1.55, -0.12, 1.95, -0.1, 2.25, 0.6)],
  l: () => [p(0, 0.7).c(0.95, 1.6, 1.25, 3, 1.2, 4.2).c(1.15, 5.1, 0.55, 5.1, 0.5, 4.1).to(0.5, 0.6).c(0.5, -0.15, 1.1, -0.15, 1.45, 0.6)],
  m: () => [firstArch(), arch(0.65), archHook(1.65)],
  n: () => [firstArch(), archHook(0.65)],
  o: () => [oval()],
  ô: () => [oval(), hat(0.76)],
  ơ: () => [oval(), horn(1.25, 1.7)],
  p: () => [p(0, 0.9).to(0.55, 2).to(0.55, -2), archHook(0.55)],
  q: () => [oval(), p(1.47, 2).to(1.47, -2)],
  r: () => [p(0, 0.5).to(0.6, 2.25).c(0.75, 1.75, 1.15, 1.85, 1.35, 1.8).to(1.35, 0.55).c(1.35, -0.12, 1.85, -0.12, 2.15, 0.6)],
  s: () => [p(0, 0.5).to(0.75, 2.25).c(0.8, 1.7, 1.55, 1.3, 1.5, 0.6).c(1.4, -0.15, 0.45, -0.15, 0.35, 0.45)],
  t: () => [liftHook(3), bar(0.05, 1.1, 2)],
  u: () => [p(0, 0.9).to(0.5, 2).to(0.5, 0.65).c(0.5, -0.2, 1.6, -0.2, 1.6, 0.75), hook(1.6)],
  ư: () => [p(0, 0.9).to(0.5, 2).to(0.5, 0.65).c(0.5, -0.2, 1.6, -0.2, 1.6, 0.75), hook(1.6), horn(1.65, 1.8)],
  v: () => [p(0, 1.2).c(0.1, 2.15, 0.65, 2.2, 0.65, 1.45).c(0.65, 0.8, 0.65, 0, 1.15, 0).c(1.85, 0, 2, 1.5, 1.45, 2)],
  x: () => [p(0.1, 1.5).c(0.3, 2.2, 0.95, 2.1, 0.95, 1).c(0.95, -0.1, 0.3, -0.2, 0.05, 0.45), p(1.85, 1.5).c(1.6, 2.2, 1, 2.1, 1, 1).c(1, -0.1, 1.6, -0.2, 1.9, 0.5)],
  y: () => [p(0, 0.9).to(0.5, 2).to(0.5, 0.65).c(0.5, -0.2, 1.6, -0.2, 1.6, 0.75), loopDown(1.6)],

  "~ngang": () => [p(0, 1).to(3, 1)],
  "~so": () => [p(1, 2).to(1, 0)],
  "~xien-trai": () => [p(0, 2).to(1.3, 0)],
  "~xien-phai": () => [p(1.3, 2).to(0, 0)],
  "~cong": () => [p(1.35, 1.5).c(1.1, 2.2, 0.05, 2.25, 0.05, 1).c(0.05, -0.2, 1.15, -0.2, 1.45, 0.55)],
  "~cong-kin": () => [oval()],
  "~moc-xuoi": () => [firstArch()],
  "~moc-nguoc": () => [hook(0)],
  "~moc-hai-dau": () => [archHook(0)],
  "~khuyet-tren": () => [loopUp(0)],
  "~khuyet-duoi": () => [loopDown(1.3)],
};

export const PATH_GLYPH_IDS = Object.keys(DEFS);

/** Even steps of about 2 board units along a line. */
function even(pts: Pt[], step = 2): Stroke {
  const out: Pt[] = [pts[0]];
  let left = step;
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = pts[i - 1];
    const [x1, y1] = pts[i];
    let d = Math.hypot(x1 - x, y1 - y);
    while (d >= left && d > 0) {
      x += ((x1 - x) * left) / d;
      y += ((y1 - y) * left) / d;
      out.push([x, y]);
      d = Math.hypot(x1 - x, y1 - y);
      left = step;
    }
    left -= d;
  }
  const end = pts[pts.length - 1];
  if (Math.hypot(end[0] - out[out.length - 1][0], end[1] - out[out.length - 1][1]) > 0.4) out.push(end);
  return out;
}

const BOX = { x0: 16, x1: 84, y0: 13, y1: 106 };
/** Largest size of one ô li on the board. */
const MAX_UNIT = 33;

function fit(id: string): PathGlyph {
  const pens = DEFS[id]();
  const all = pens.flatMap((s) => s.pts);
  const xs = all.map((q) => q[0]);
  const ys = all.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys, 0), Math.max(...ys, 2)];
  const u = Math.min(MAX_UNIT, (BOX.x1 - BOX.x0) / Math.max(0.1, x1 - x0), (BOX.y1 - BOX.y0) / (y1 - y0));
  const cx = 50 - (u * (x0 + x1)) / 2;
  const base = (BOX.y0 + BOX.y1) / 2 + (u * (y0 + y1)) / 2;
  const at = ([x, y]: XY): Pt => [cx + x * u, base - y * u];
  return { id, strokes: pens.map((s) => even(s.pts.map(at), s.pts.length <= 41 && Math.hypot(s.pts[0][0] - s.pts[40][0], s.pts[0][1] - s.pts[40][1]) < 0.6 ? 1 : 2)), guides: [base, base - 2 * u] };
}

const made = new Map<string, PathGlyph>();

/** A letter, a digit or a stroke ("~ngang") to trace. */
export function pathGlyph(id: string): PathGlyph {
  let g = made.get(id);
  if (!g) {
    const digit = DIGIT_GLYPHS.find((d: Glyph) => d.id === id);
    g = digit ? { id, strokes: digit.strokes, guides: [] } : fit(id);
    made.set(id, g);
  }
  return g;
}
