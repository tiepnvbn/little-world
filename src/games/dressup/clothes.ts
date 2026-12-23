import { ball, carve, ease, melt, mix, overlap, rod } from "@/games/vocab/body/sculpt";
import { chubbyAt, chubby, ELBOW, footShape, legShape, oval, sandalSole, sandalStrap, shirt, shorts, WRIST } from "@/games/vocab/body/bodyModel";
import { darker, lighter, SIDES, touch, WHITE, type Clay, type ClayOpts, type Sdf, type V3 } from "./clay";

/**
 * Tops, dresses, bottoms and shoes. Shapes are drawn on the slim body of
 * bodyModel.ts and made chubby with it (`slim`).
 */

// ---- Pieces --------------------------------------------------------------------

/** Neck to hem, `fat` thicker than the T-shirt. */
const trunk = (fat: number, hem: number, flare = 0.009): Sdf => (x, y, z) => {
  const a = mix(0.462, 0.4, ease(-0.2, 0.6, y)) + fat;
  const b = 0.315 + 0.035 * Math.exp(-(((y - 0.1) / 0.3) ** 2)) - 0.05 * ease(0.45, 0.85, y) + fat;
  let d = overlap(oval(x, z - 0.015, a, b), (y - 0.915 - fat + Math.hypot(x, 0.08) * 0.45 + z * z * 0.6) * 0.9, 0.12);
  d -= flare * ease(hem + 0.1, hem + 0.055, y);
  return overlap(d, hem - y, 0.03);
};
const neckHole = (r = 0.195): Sdf => (x, y, z) => Math.max(Math.hypot(x, z + 0.012) - r, 0.67 - z * 0.1 - y);
/** A soft ring round the neck. */
const collar = (r: number, thick: number, y0 = 0.79): Sdf => (x, y, z) => Math.hypot(Math.hypot(x, z + 0.012) - r, (y - y0 + z * 0.1) * 0.7) - thick;

const CUFF = 0.84;
const cuffAt = WRIST.map((w, i) => mix(ELBOW[i], w, CUFF)) as V3;
const armLen = Math.hypot(...WRIST.map((w, i) => w - ELBOW[i]));
const armDir = WRIST.map((w, i) => (w - ELBOW[i]) / armLen) as V3;
const past = (x: number, y: number, z: number) => (x - cuffAt[0]) * armDir[0] + (y - cuffAt[1]) * armDir[1] + (z - cuffAt[2]) * armDir[2];
const longSleeve = (fat: number): Sdf => (sx, y, z) => {
  const x = Math.abs(sx);
  let d = melt(rod(x, y, z, [0.3, 0.6, 0], ELBOW, 0.15 + fat, 0.137 + fat), rod(x, y, z, ELBOW, WRIST, 0.137 + fat, 0.122 + fat), 0.06);
  const p = past(x, y, z);
  d -= 0.012 * ease(-0.1, -0.075, p);
  return overlap(d, p, 0.03);
};
const puff: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  const d = ball(x, y, z, [0.475, 0.55, 0], [0.2, 0.175, 0.2]);
  return overlap(d, 0.43 - y - (x - 0.5) * 0.35, 0.05);
};
const long = (fat: number, hem = -0.2): Sdf => (x, y, z) => {
  const d = melt(trunk(fat, hem)(x, y, z), longSleeve(fat)(x, y, z), 0.06);
  return carve(d, neckHole()(x, y, z), 0.02);
};
/** `f` a hair thicker where `where` is negative: stripes, patches, plackets. */
const patch = (f: Sdf, where: Sdf, thick = 0.013, soft = 0.01): Sdf => (x, y, z) => overlap(f(x, y, z) - thick, where(x, y, z), soft);

const skirtShape = (top: number, hem: number, r0: number, r1: number, folds: number, deep: number, bow = 1): Sdf => (x, y, z) => {
  const t = Math.min(1.05, Math.max(0, (top - y) / (top - hem)));
  const r = mix(r0, r1, t ** bow);
  const fold = deep * t * Math.cos(Math.atan2(x, z / 0.84) * folds);
  const d = (oval(x, z, r, r * 0.84) - fold) * 0.8;
  const shell = overlap(d, Math.max(y - top, hem - y), 0.035);
  return carve(shell, Math.max(d + 0.05, y - hem - 0.1), 0.02);
};

const SHIRT_BOX: ClayOpts = { slim: true, min: [-0.26, -0.46], max: [0.86, 0.98, 0.48], cell: 0.028 };
/** Boxes for the parts that only lie on the front. */
const front = (x: number, y0: number, y1: number, cell = 0.017): ClayOpts => ({ slim: true, min: [y0, 0.12], max: [x, y1, 0.5], cell });

/** Distance to a five-pointed star of size r. */
export const star = (px: number, py: number, r: number) => {
  const [k1x, k1y] = [0.809016994, -0.587785252];
  let x = Math.abs(px);
  let y = py;
  let m = 2 * Math.max(k1x * x + k1y * y, 0);
  x -= m * k1x;
  y -= m * k1y;
  m = 2 * Math.max(-k1x * x + k1y * y, 0);
  x -= m * -k1x;
  y -= m * k1y;
  x = Math.abs(x);
  y -= r;
  const [bx, by] = [0.5 * -k1y, 0.5 * k1x - 1];
  const h = Math.min(r, Math.max(0, (x * bx + y * by) / (bx * bx + by * by)));
  return Math.hypot(x - bx * h, y - by * h) * Math.sign(y * bx - x * by);
};

/** Buttons down the front of `f`. */
const buttons = (k: Clay, f: Sdf, ys: number[], color: number, r = 0.034) => {
  for (const y of ys) k.bead(r, color, chubbyAt(...touch(f, [0, y, 0], [0, 0, -1], 0.012)), { scale: [1, 1, 0.55] });
};

// ---- What lies under the clothes --------------------------------------------------

export const VEST = 0xfbf7f0;
export const vest: Sdf = (x, y, z) => carve(trunk(-0.03, -0.2)(x, y, z), neckHole(0.2)(x, y, z), 0.02);
export const briefs: Sdf = (x, y, z) => {
  const d = melt(Math.max(oval(x, z + 0.005, 0.405, 0.3), y + 0.1, -0.5 - y), ball(Math.abs(x), y, z, [0.18, -0.34, -0.12], [0.2, 0.19, 0.2]), 0.12);
  return overlap(d, -0.56 + Math.abs(x) * 0.32 - y, 0.04);
};

// ---- Clothes ----------------------------------------------------------------------

const shirtLong = long(0.004);
const knit = long(0.03, -0.22);
const coat = long(0.045, -0.26);
const bodice: Sdf = (x, y, z) => carve(melt(trunk(0.004, 0.02)(x, y, z), puff(x, y, z), 0.04), neckHole()(x, y, z), 0.02);
const partySkirt = skirtShape(0.2, -0.74, 0.43, 0.74, 9, 0.035, 0.85);
const gown = skirtShape(0.2, -1.62, 0.42, 0.95, 11, 0.03, 0.72);
/** The lighter layer over the gown, with a scalloped edge. */
const SCALLOPS = 8;
const scallop = (x: number, z: number) => -0.62 - 0.13 * Math.abs(Math.sin((Math.atan2(x, z / 0.84) * SCALLOPS) / 2));
const overGown: Sdf = (x, y, z) => overlap(gown(x, y, z) - 0.03, (scallop(x, z) - y) * 0.75, 0.03);
const swing = skirtShape(-0.1, -0.76, 0.47, 0.7, 10, 0.04, 0.9);

const SHOE_BOX: ClayOpts = { slim: true, min: [-1.72, -0.28], max: [0.6, -1.2, 0.58], cell: 0.022 };
const shoe = (fat: number, top: number): Sdf => (sx, y, z) => {
  const x = Math.abs(sx);
  let d = melt(ball(x, y, z, [0.325, -1.52, 0.2], [0.185 + fat, 0.14 + fat, 0.29 + fat]), ball(x, y, z, [0.3, -1.49, -0.05], [0.15 + fat, 0.17 + fat, 0.17 + fat]), 0.12);
  d = overlap(d, -1.62 - y, 0.03);
  return overlap(d, y - top, 0.03);
};
const thickSole = (h: number, fat = 0.03): Sdf => (x, y, z) => sandalSole(x, (y + 1.647) / h - 1.647, z) * Math.min(1, h) - fat;
const sneaker = shoe(0, -1.36);
const slipper = shoe(0.03, -1.36);

export const CLOTHES: Record<string, (k: Clay, C: number, tucked: boolean) => void> = {
  "t-shirt"(k, C) {
    k.sculpt(shirt, C, SHIRT_BOX);
    k.sculpt(patch(shirt, (x, y) => star(x, y - 0.3, 0.17) - 0.012, 0.016), 0xffd23f, front(0.24, 0.06, 0.54, 0.014));
  },
  shirt(k, C) {
    k.sculpt(shirtLong, C, SHIRT_BOX);
    // Placket, buttons and a pointed collar.
    k.sculpt(patch(shirtLong, (x, y) => Math.max(Math.abs(x) - 0.05, y - 0.75), 0.01), lighter(C, 0.18), front(0.1, -0.24, 0.82));
    const flaps: Sdf = (x, y, z) => {
      const r = Math.hypot(x, z + 0.012);
      const cone = Math.abs((r - 0.215 - (0.84 - y) * 0.75) * 0.8) - 0.018;
      const point = 0.69 - z * (z > 0 ? 0.32 : 0.22) + Math.max(0, Math.abs(x) - 0.13) * 0.5;
      const notch = z > 0 ? (0.8 - y) * 0.5 - Math.abs(x) + 0.012 : -1;
      return overlap(cone, Math.max(y - 0.84, point - y, notch), 0.012);
    };
    k.sculpt(flaps, lighter(C, 0.75), { slim: true, min: [0.5, -0.4], max: [0.42, 0.9, 0.42], cell: 0.017 });
    buttons(k, shirtLong, [0.5, 0.31, 0.12, -0.07], WHITE);
  },
  sweater(k, C) {
    k.sculpt(knit, C, SHIRT_BOX);
    const body: Sdf = (x, _y, z) => oval(x, z - 0.015, 0.56, 0.46);
    k.sculpt(patch(knit, (x, y, z) => Math.max(Math.min(Math.abs(y - 0.24), Math.abs(y - 0.06)) - 0.045, body(x, y, z))), WHITE, { slim: true, min: [-0.06, -0.48], max: [0.62, 0.36, 0.5], cell: 0.018 });
    k.sculpt(patch(knit, (_x, y) => y + 0.14, 0.016), lighter(C, 0.35), { slim: true, min: [-0.28, -0.48], max: [0.62, -0.08, 0.5], cell: 0.022 });
    k.sculpt(collar(0.21, 0.062, 0.8), lighter(C, 0.35), { slim: true, min: [0.66, -0.34], max: [0.34, 0.94, 0.34], cell: 0.022 });
  },
  jacket(k, C) {
    k.sculpt(coat, C, SHIRT_BOX);
    k.sculpt(patch(coat, (x, y) => Math.max(Math.abs(x) - 0.03, y - 0.8), 0.012), WHITE, front(0.08, -0.3, 0.86, 0.015));
    // Pockets, warm cuffs and a hood lying on the back.
    k.sculpt(patch(coat, (x, y) => Math.max(Math.abs(Math.abs(x) - 0.25) - 0.1, Math.abs(y + 0.04) - 0.085) - 0.01, 0.018), darker(C, 0.14), front(0.42, -0.2, 0.12));
    const cuffs: Sdf = (sx, y, z) => {
      const x = Math.abs(sx);
      return overlap(longSleeve(0.066)(x, y, z), -0.09 - past(x, y, z), 0.02);
    };
    k.sculpt(cuffs, lighter(C, 0.55), { slim: true, min: [-0.34, -0.2], max: [0.88, 0.14, 0.28], cell: 0.022 });
    const hood: Sdf = (x, y, z) => {
      const d = melt(ball(x, y, z, [0, 0.72, -0.3], [0.33, 0.2, 0.17]), collar(0.235, 0.062, 0.79)(x, y, z), 0.08);
      return carve(d, ball(x, y, z, [0, 0.88, -0.24], [0.21, 0.16, 0.1]), 0.05);
    };
    k.sculpt(hood, lighter(C, 0.14), { slim: true, min: [0.46, -0.52], max: [0.4, 0.98, 0.36], cell: 0.026 });
    const pull = chubbyAt(...touch(coat, [0, 0.62, 0], [0, 0, -1], 0.02));
    k.bead(0.035, 0xffd23f, pull, { scale: [1, 1.5, 0.6], shine: true });
  },
  dress(k, C) {
    k.sculpt(bodice, C, { ...SHIRT_BOX, min: [-0.02, -0.46] });
    k.sculpt(partySkirt, C, { slim: true, min: [-0.8, -0.72], max: [0.86, 0.26, 0.72], cell: 0.031 });
    // A white hem, a ribbon at the waist and dots.
    k.sculpt(patch(partySkirt, (_x, y) => y + 0.675, 0.014), WHITE, { slim: true, min: [-0.8, -0.74], max: [0.86, -0.6, 0.74], cell: 0.022 });
    const waist: Sdf = (x, y, z) => overlap(oval(x, z - 0.005, 0.475, 0.385), Math.abs(y - 0.19) - 0.045, 0.03);
    k.sculpt(waist, WHITE, { slim: true, min: [0.12, -0.42], max: [0.52, 0.28, 0.43], cell: 0.022 });
    k.sculpt(collar(0.215, 0.04), WHITE, { slim: true, min: [0.66, -0.32], max: [0.32, 0.92, 0.32], cell: 0.018 });
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const a = ((i + (row % 2) / 2) / 10) * Math.PI * 2;
        const dir: V3 = [-Math.sin(a), 0, -Math.cos(a)];
        const at = chubbyAt(...touch(partySkirt, [0, 0.02 - row * 0.24, 0], dir, 0.0));
        k.bead(0.05, WHITE, at, { scale: [1, 1, 0.35], rot: [0, a, 0] });
      }
    }
  },
  "princess-dress"(k, C) {
    k.sculpt(bodice, C, { ...SHIRT_BOX, min: [-0.02, -0.46] });
    k.sculpt(gown, C, { slim: true, min: [-1.68, -0.9], max: [1.04, 0.26, 0.9], cell: 0.04 });
    k.sculpt(overGown, lighter(C, 0.45), { slim: true, min: [-0.84, -0.82], max: [0.94, 0.26, 0.82], cell: 0.031 });
    // Puffed sleeves with a pale band, long gloves, a sash with a jewel.
    const band: Sdf = (sx, y, z) => {
      const x = Math.abs(sx);
      return Math.max(rod(x, y, z, [0.44, 0.46, 0], [0.53, 0.32, -0.01], 0.135, 0.135), Math.abs((y - 0.41) * 0.86 + (x - 0.5) * 0.5) - 0.03) - 0.012;
    };
    k.sculpt(band, lighter(C, 0.6), { slim: true, min: [0.26, -0.2], max: [0.74, 0.56, 0.2], cell: 0.02 });
    const waist: Sdf = (x, y, z) => overlap(oval(x, z - 0.005, 0.475, 0.385), Math.abs(y - 0.19) - 0.05, 0.03);
    k.sculpt(waist, lighter(C, 0.75), { slim: true, min: [0.12, -0.42], max: [0.52, 0.28, 0.43], cell: 0.022 });
    k.bead(0.075, 0xff6fa8, chubbyAt(0, 0.19, 0.405), { shine: true, scale: [1, 1, 0.6] });
    for (let i = 0; i < SCALLOPS; i++) {
      const a = (i / SCALLOPS) * Math.PI * 2;
      const dir: V3 = [-Math.sin(a), 0, -Math.cos(a)];
      k.bead(0.055, WHITE, chubbyAt(...touch(gown, [0, -0.62, 0], dir, 0.045)), { shine: true });
    }
    const hem = 26;
    for (let i = 0; i < hem; i++) {
      const a = (i / hem) * Math.PI * 2;
      k.bead(0.05, WHITE, chubbyAt(...touch(gown, [0, -1.55, 0], [-Math.sin(a), 0, -Math.cos(a)], 0.01)), { shine: true });
    }
  },
  shorts(k, C) {
    k.sculpt(shorts, C, { slim: true, min: [-0.8, -0.42], max: [0.56, -0.02, 0.36], cell: 0.026 });
  },
  /** With boots the legs end inside them. */
  trousers(k, C, tucked) {
    const legs: Sdf = (sx, y, z) => {
      const x = Math.abs(sx);
      const hips = Math.max(oval(x, z + 0.005, 0.425, 0.315), y + 0.08, -0.48 - y);
      const seat = ball(x, y, z, [0.18, -0.34, -0.13], [0.21, 0.2, 0.21]);
      const cuff = 0.016 * ease(-1.28, -1.31, y);
      const leg = melt(rod(x, y, z, [0.245, -0.4, 0], [0.278, -0.95, 0.01], 0.225, 0.195), rod(x, y, z, [0.278, -0.95, 0.01], [0.292, -1.55, -0.02], 0.195, 0.172), 0.06) - cuff;
      let d = melt(melt(hips, seat, 0.12), leg, 0.09);
      d = carve(d, Math.max(x - 0.02, y + 0.5 + Math.abs(z) * 0.25), 0.03);
      return overlap(d, (tucked ? -1.12 : -1.41) - y, 0.03);
    };
    k.sculpt(legs, C, { slim: true, min: [-1.46, -0.42], max: [0.56, -0.02, 0.36], cell: 0.028 });
    if (!tucked) k.sculpt(patch(legs, (_x, y) => Math.abs(y + 1.365) - 0.05, 0.008), lighter(C, 0.3), { slim: true, min: [-1.46, -0.3], max: [0.56, -1.24, 0.3], cell: 0.022 });
  },
  skirt(k, C) {
    k.sculpt(swing, C, { slim: true, min: [-0.82, -0.7], max: [0.82, -0.04, 0.7], cell: 0.028 });
    k.sculpt(patch(swing, (_x, y) => y + 0.69, 0.014), lighter(C, 0.65), { slim: true, min: [-0.82, -0.72], max: [0.84, -0.62, 0.72], cell: 0.022 });
    const waist: Sdf = (x, y, z) => overlap(oval(x, z, 0.5, 0.405), Math.abs(y + 0.16) - 0.045, 0.03);
    k.sculpt(waist, lighter(C, 0.35), { slim: true, min: [-0.24, -0.45], max: [0.54, -0.08, 0.45], cell: 0.022 });
  },
  sneakers(k, C) {
    k.sculpt((x, y, z) => carve(sneaker(x, y, z), legShape(Math.abs(x), y, z) - 0.012, 0.02), C, SHOE_BOX);
    k.sculpt(thickSole(1.05), WHITE, { ...SHOE_BOX, max: [0.6, -1.54, 0.58] });
    // A white toe cap and laces.
    k.sculpt(patch(sneaker, (_x, y, z) => Math.max(0.37 - z, y + 1.48), 0.012), WHITE, { slim: true, min: [-1.66, 0.3], max: [0.58, -1.42, 0.56], cell: 0.02 });
    for (const s of SIDES)
      for (const z of [0.17, 0.25, 0.33]) {
        const path = [-0.075, 0, 0.075].map((dx): V3 => chubbyAt(...touch(sneaker, [s * 0.325 + dx, 0, z], [0, -1, 0], 0.008)));
        k.cord(path, 0.021, WHITE);
      }
  },
  sandals(k, C) {
    k.sculpt(sandalSole, lighter(C, 0.55), { ...SHOE_BOX, max: [0.54, -1.56, 0.5] });
    k.sculpt(sandalStrap, C, { slim: true, min: [-1.66, -0.22], max: [0.52, -1.28, 0.36], cell: 0.017 });
  },
  boots(k, C) {
    const boot: Sdf = (sx, y, z) => {
      const x = Math.abs(sx);
      const shaft = overlap(rod(x, y, z, [0.29, -1.5, -0.03], [0.284, -0.95, -0.01], 0.185, 0.215), y + 1.04, 0.03);
      const d = melt(shoe(0.015, 0)(x, y, z), shaft, 0.1);
      return carve(d, Math.max(legShape(x, y, z) - 0.02, -1.14 - y), 0.02);
    };
    k.sculpt(boot, C, { ...SHOE_BOX, max: [0.6, -0.98, 0.58], cell: 0.026 });
    const cuff: Sdf = (sx, y, z) => Math.hypot(Math.hypot(Math.abs(sx) - 0.285, z + 0.012) - 0.205, (y + 1.07) * 0.75) - 0.042;
    k.sculpt(cuff, lighter(C, 0.35), { slim: true, min: [-1.16, -0.3], max: [0.56, -0.98, 0.28], cell: 0.022 });
    k.sculpt(thickSole(1.05, 0.036), darker(C, 0.35), { ...SHOE_BOX, max: [0.6, -1.54, 0.58] });
  },
  "flip-flops"(k, C) {
    k.sculpt(sandalSole, C, { ...SHOE_BOX, max: [0.54, -1.56, 0.5] });
    for (const s of SIDES) {
      const top = (x: number, z: number): V3 => chubbyAt(...touch((a, b, c) => footShape(Math.abs(a), b, c), [s * x, 0, z], [0, -1, 0], 0.012));
      const toe = chubbyAt(s * 0.25, -1.6, 0.385);
      k.cord([toe, top(0.255, 0.31), top(0.215, 0.2), chubbyAt(s * 0.17, -1.6, 0.1)], 0.028, WHITE);
      k.cord([toe, top(0.265, 0.31), top(0.36, 0.2), chubbyAt(s * 0.46, -1.6, 0.1)], 0.028, WHITE);
    }
  },
  slippers(k, C) {
    k.sculpt((x, y, z) => overlap(carve(slipper(x, y, z), legShape(Math.abs(x), y, z) - 0.02, 0.02), 0.02 - z, 0.04), C, { ...SHOE_BOX, max: [0.62, -1.3, 0.62] });
    k.sculpt(thickSole(1.05, 0.036), WHITE, { ...SHOE_BOX, max: [0.6, -1.54, 0.58] });
    // Little bunny faces.
    for (const s of SIDES) {
      const at = (dx: number, z: number, out: number) => chubbyAt(...touch(slipper, [s * 0.325 + dx, 0, z], [0, -1, 0], out));
      for (const e of SIDES) {
        k.bead(0.055, WHITE, at(e * 0.075, 0.12, 0.05), { scale: [0.75, 1.9, 0.6], rot: [-0.5, 0, e * -0.25] });
        k.bead(0.02, 0x3f2a22, at(e * 0.06, 0.3, 0));
      }
      k.bead(0.026, 0xff8fa3, at(0, 0.35, 0));
    }
  },
};

/** Surfaces other things rest on (straps, beads), in final sizes. */
export const chest: Sdf = chubby(long(0.045, -0.26));
