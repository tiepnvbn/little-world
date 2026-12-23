import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { ball, carve, clamp01, ease, landOn, melt, meshOf, mix, overlap, rod, type Sdf, type V3 } from "./sculpt";

/**
 * The "My Body" child: the boy from the app's pictures (CAST.boy in
 * shared/action-pic/people.tsx) as a soft toy: big round head, dot eyes, rosy
 * cheeks, a smooth crop with two loose strands, striped T-shirt. He wears open
 * sandals so the toes can be tapped too. Everything is sculpted in code (see
 * sculpt.ts). Each piece is cut into the body parts it shows, so any part can
 * be tapped and lit.
 */
export type BodyModel = TapModel;

const SKIN = 0xffd3ae;
const SKIN_DEEP = 0xf6b98e;
const CHEEK = 0xff9c9c;
const INK = 0x3f2a22;
const HAIR = 0x5a3524;
const SHIRT = 0x3fa9f5;
const SHORTS = 0x34589c;
const SANDAL = 0xff6b57;
const WHITE = 0xffffff;

// ---- Shapes (the child faces +z; left and right are mirror images) -----------

const HEAD: V3 = [0, 1.66, 0];
const HEAD_R: V3 = [1, 0.93, 0.9];
const EAR: V3 = [0.985, 1.5, -0.04];
/** Eyes, cheeks: x and y on the face. */
const EYE = [0.36, 1.54];
const CHEEK_AT = [0.63, 1.31];
const NOSE_Y = 1.4;

const headBall: Sdf = (x, y, z) => ball(x, y, z, HEAD, HEAD_R);
const headSkin: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  let d = headBall(x, y, z);
  if (z > 0.6) d = melt(d, ball(x, y, z, [0, NOSE_Y, 0.875], [0.075, 0.06, 0.06]), 0.05);
  if (ax > 0.7) {
    const ear = carve(ball(ax, y, z, EAR, [0.17, 0.19, 0.12]), ball(ax, y, z, [1.05, 1.5, 0.08], [0.09, 0.11, 0.08]), 0.05);
    d = melt(d, ear, 0.05);
  }
  return melt(d, rod(x, y, z, [0, 0.45, -0.02], [0, 0.95, -0.02], 0.2, 0.2), 0.06);
};

/** The body below is drawn slim, then made short and chubby: this maps a point back to the slim one. */
const WIDE = 1.2;
const DEEP = 1.14;
const TALL = 0.92;
const FLOOR = -1.69;
const slimY = (y: number) => (y - FLOOR) / TALL + FLOOR;
const chubby = <T>(f: (x: number, y: number, z: number) => T) => (x: number, y: number, z: number) => f(x / WIDE, slimY(y), z / DEEP);
const chubbyAt = (x: number, y: number, z: number): V3 => [x * WIDE, (y - FLOOR) * TALL + FLOOR, z * DEEP];

const SHOULDER: V3 = [0.38, 0.56, 0];
const ELBOW: V3 = [0.575, 0.2, -0.02];
const WRIST: V3 = [0.655, -0.16, 0.05];
const PALM: V3 = [0.672, -0.265, 0.075];
/** Finger roots go from the front (index) to the back (little finger). */
const FINGERS = [0, 1, 2, 3].map((i) => {
  const root: V3 = [0.628 + i * 0.034, -0.335 + (i === 3 ? 0.018 : 0), 0.13 - i * 0.05];
  const len = [0.085, 0.095, 0.088, 0.07][i];
  const mid: V3 = [root[0] + 0.004, root[1] - len, root[2] + 0.006];
  const tip: V3 = [mid[0] - 0.026, mid[1] - len * 0.72, mid[2] + 0.004];
  return { root, mid, tip, r: [0.037, 0.038, 0.037, 0.032][i] };
});
const THUMB: [V3, V3, V3] = [
  [0.625, -0.225, 0.12],
  [0.575, -0.3, 0.165],
  [0.565, -0.365, 0.175],
];

const armSkin: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  let d = melt(rod(x, y, z, SHOULDER, ELBOW, 0.1, 0.108), rod(x, y, z, ELBOW, WRIST, 0.108, 0.09), 0.06);
  if (y < 0.05) {
    d = melt(d, ball(x, y, z, PALM, [0.07, 0.115, 0.115]), 0.07);
    if (y < -0.1) {
      let f = Infinity;
      for (const { root, mid, tip, r } of FINGERS) {
        f = melt(f === Infinity ? 1 : f, melt(rod(x, y, z, root, mid, r, r), rod(x, y, z, mid, tip, r, r * 0.86), 0.01), 0.012);
      }
      d = melt(d, f, 0.035);
      d = melt(d, melt(rod(x, y, z, THUMB[0], THUMB[1], 0.046, 0.04), rod(x, y, z, THUMB[1], THUMB[2], 0.04, 0.034), 0.015), 0.035);
    }
  }
  return d;
};

const TOES = [0, 1, 2, 3, 4].map((i): { c: V3; r: V3 } => {
  const r = i ? 0.037 - i * 0.002 : 0.053;
  return { c: [[0.205, 0.292, 0.358, 0.418, 0.47][i], -1.585 + r * 0.55, [0.375, 0.385, 0.365, 0.335, 0.295][i]], r: [r, r * 0.95, r * 1.35] };
});
const footShape: Sdf = (x, y, z) => melt(ball(x, y, z, [0.31, -1.53, 0.17], [0.145, 0.1, 0.23]), ball(x, y, z, [0.295, -1.51, -0.04], [0.11, 0.125, 0.125]), 0.1);
const foot: Sdf = (x, y, z) => {
  let d = footShape(x, y, z);
  if (z > 0.15) for (const { c, r } of TOES) d = melt(d, ball(x, y, z, c, r), 0.007);
  return overlap(d, -1.606 - y, 0.03);
};
const legShape: Sdf = (x, y, z) => {
  let d = melt(rod(x, y, z, [0.25, -0.45, 0], [0.272, -0.93, 0.015], 0.19, 0.155), rod(x, y, z, [0.272, -0.93, 0.01], [0.29, -1.42, -0.03], 0.15, 0.1), 0.06);
  d = melt(d, ball(x, y, z, [0.28, -1.13, -0.035], [0.135, 0.2, 0.13]), 0.08);
  return melt(d, ball(x, y, z, [0.272, -0.925, 0.095], [0.09, 0.085, 0.07]), 0.08);
};
const legSkin: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  const d = legShape(x, y, z);
  return y < -1.2 ? melt(d, foot(x, y, z), 0.1) : d;
};

const sole = (cy: number, half: number): Sdf => (sx, y, z) => {
  const x = Math.abs(sx);
  const wide = mix(0.13, 0.185, ease(-0.1, 0.25, z));
  const cx = mix(0.295, 0.318, ease(-0.1, 0.25, z));
  const t = Math.max(-0.05, Math.min(0.265, z));
  const flat = Math.hypot(x - cx, z - t) - wide;
  return overlap(flat, Math.abs(y - cy) - half, 0.02);
};
const sandalSole = sole(-1.647, 0.044);
const sandalStrap: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  const shell = Math.abs(melt(legShape(x, y, z), footShape(x, y, z), 0.1) - 0.012) - 0.018;
  const front = Math.max(Math.abs(z - 0.2 + (y + 1.5) * 0.3) - 0.06, y + 1.405);
  const ankle = Math.abs(y + 1.345 + z * 0.1) - 0.03;
  const heel = Math.max(Math.abs(z + 0.045) - 0.04, y + 1.35);
  return overlap(shell, Math.max(Math.min(front, ankle, heel), -1.625 - y), 0.016);
};

/** Distance to an upright oval tube with half-widths a (sideways) and b (front to back). */
const oval = (x: number, z: number, a: number, b: number) => {
  const k = Math.hypot(x / a, z / b);
  const g = Math.hypot(x / (a * a), z / (b * b));
  return g < 1e-6 ? -b : (k * (k - 1)) / g;
};

const SLEEVE_END: V3 = [0.535, 0.31, -0.012];
const shirt: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  // Body of the shirt: a little wider at the hem, round tummy, sloping shoulders.
  const a = mix(0.462, 0.4, ease(-0.2, 0.6, y));
  const b = 0.315 + 0.035 * Math.exp(-(((y - 0.1) / 0.3) ** 2)) - 0.05 * ease(0.45, 0.85, y);
  let d = oval(x, z - 0.015, a, b);
  d = overlap(d, (y - 0.915 + Math.hypot(x, 0.08) * 0.45 + z * z * 0.6) * 0.9, 0.12);
  // Sleeves, cut straight at the end.
  const sx = SLEEVE_END[0] - 0.36;
  const sy = SLEEVE_END[1] - 0.64;
  const sl = Math.hypot(sx, sy);
  const far = ((ax - SLEEVE_END[0]) * sx + (y - SLEEVE_END[1]) * sy) / sl;
  const sleeveR = rod(ax, y, z, [0.29, 0.6, 0], [SLEEVE_END[0] + sx * 0.3, SLEEVE_END[1] + sy * 0.3, -0.012], 0.16, 0.176);
  const hemS = -0.009 * ease(-0.085, -0.04, far);
  d = melt(d, overlap(sleeveR + hemS, far, 0.025), 0.09);
  d -= 0.009 * ease(-0.085, -0.13, y);
  d = overlap(d, -0.185 - y, 0.03);
  // The neck opening with its ribbed collar.
  const cy = 0.79 - z * 0.1;
  const ring = Math.hypot(x, z + 0.012);
  d = carve(d, Math.max(ring - 0.195, cy - 0.12 - y), 0.02);
  return melt(d, Math.hypot(ring - 0.2, (y - cy) * 0.7) - 0.028, 0.015);
};

const shorts: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  const hips = Math.max(oval(x, z + 0.005, 0.425, 0.315), y + 0.08, -0.48 - y);
  const seat = ball(ax, y, z, [0.18, -0.34, -0.13], [0.21, 0.2, 0.21]);
  const cx = 0.262;
  const cuff = ease(-0.61, -0.65, y);
  const leg = oval(ax - cx + 0.01, z - 0.005, mix(0.215, 0.232, ease(-0.4, -0.7, y)) + cuff * 0.02, mix(0.27, 0.262, ease(-0.4, -0.7, y)) + cuff * 0.02);
  let d = melt(melt(hips, seat, 0.12), overlap(leg, y + 0.2, 0.12), 0.09);
  // Gap between the legs.
  d = carve(d, Math.max(ax - 0.022, y + 0.475 + Math.abs(z) * 0.25), 0.03);
  return overlap(d, -0.745 - y, 0.03);
};

/** A stripe is the shirt itself, a hair thicker, between two heights. */
const stripes: Sdf = (x, y, z) => {
  const dip = y + 0.03 * Math.cos(Math.min(1, Math.abs(x) / 0.45) * 1.5);
  const band = Math.min(Math.abs(dip - 0.235), Math.abs(dip - 0.045)) - 0.044;
  // Only round the body, not on the sleeves.
  const body = oval(x, z - 0.015, 0.53, 0.42);
  return overlap(shirt(x, y, z) - 0.013, Math.max(band, body), 0.008);
};

/** The edge of the fringe seen from the front: [x, height above the middle of the head]. */
const FRINGE = [[-1, -0.02], [-0.86, 0.12], [-0.6, 0.24], [-0.36, 0.38], [-0.22, 0.56], [-0.08, 0.42], [0.15, 0.33], [0.4, 0.32], [0.62, 0.38], [0.76, 0.42], [0.88, 0.22], [1, -0.02]];
const fringe = (x: number) => {
  if (x <= -1 || x >= 1) return -0.02;
  const i = FRINGE.findIndex(([fx]) => fx > x);
  const [x0, y0] = FRINGE[i - 1];
  const [x1, y1] = FRINGE[i];
  const t = (x - x0) / (x1 - x0);
  return mix(y0, y1, (t + ease(0, 1, t)) / 2);
};
/** Lowest hair at each place: the fringe in front, over the ears, down to the nape behind. */
const hairline = (x: number, z: number) => HEAD[1] + mix(-0.56 + x * x * 0.2, fringe(x), ease(-0.3, -0.08, z));
/** Two loose strands on top, each curling outwards. */
const TUFTS = [[0.27, 0.27], [-0.25, 0.19]].map(([dx, dy]) =>
  Array.from({ length: 8 }, (_, i): V3 => {
    const a = (i / 7) * 1.75;
    return [dx * 0.12 + dx * (1 - Math.cos(a)), 2.55 + dy * Math.sin(a), 0.05 + 0.05 * a];
  }),
);
const hair: Sdf = (x, y, z) => {
  const cap = ball(x, y, z, [0, HEAD[1] + 0.02, -0.025], [HEAD_R[0] + 0.055, HEAD_R[1] + 0.055, HEAD_R[2] + 0.055]);
  let d = overlap(cap, (hairline(x, z) - y) * 0.62, 0.07);
  if (y > 2.3) {
    for (const strand of TUFTS) {
      let t = Infinity;
      for (let i = 1; i < strand.length; i++) t = Math.min(t, rod(x, y, z, strand[i - 1], strand[i], 0.056, 0.056));
      d = melt(d, t, 0.06);
    }
  }
  return d;
};

/** Everything together; used to darken folds and creases. */
const slimBody: Sdf = (x, y, z) => {
  let d = Math.min(y > -0.5 ? shirt(x, y, z) : Infinity, y < 0.2 ? shorts(x, y, z) : Infinity, armSkin(x, y, z));
  if (y < -0.3) d = Math.min(d, legSkin(x, y, z));
  return y < -1.2 ? Math.min(d, sandalSole(x, y, z), y - FLOOR) : d;
};
const body = chubby(slimBody);
const whole: Sdf = (x, y, z) => Math.min(y > 0.3 ? headSkin(x, y, z) : Infinity, y < 1 ? body(x, y, z) : Infinity);
/** 1 in the open, darker in creases. */
function openness(x: number, y: number, z: number, n: V3) {
  let shade = 0;
  for (const [h, w] of [[0.035, 1.1], [0.09, 0.8], [0.2, 0.5]]) {
    shade += (w * Math.max(0, h - whole(x + n[0] * h, y + n[1] * h, z + n[2] * h))) / h;
  }
  return clamp01(1 - shade * 0.34);
}

// ---- What each tapped spot is called ------------------------------------------

const headPart: Sdf2Part = (x, y, z) => {
  const ax = Math.abs(x);
  if (y < 0.79 && Math.hypot(x, z) < 0.4) return "neck";
  if (ax > 0.93 && y < 1.72 && y > 1.28 && z < 0.2) return "ear";
  // Hair covers most of the head, so the forehead counts as head too.
  if (z < 0.25 || y > 1.83) return "head";
  const near = (cx: number, cy: number, rx: number, ry: number) => ((ax - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  if (near(0, NOSE_Y, 0.1, 0.08)) return "nose";
  if (near(0, 1.2, 0.27, 0.12)) return "mouth";
  if (near(EYE[0], EYE[1], 0.16, 0.18)) return "eye";
  if (near(CHEEK_AT[0], CHEEK_AT[1], 0.17, 0.13)) return "cheek";
  return "face";
};
type Sdf2Part = (x: number, y: number, z: number) => string;
const armPart: Sdf2Part = (sx, y, z) => {
  const x = Math.abs(sx);
  if (y < -0.315) return "finger";
  if (rod(x, y, z, THUMB[0], THUMB[2], 0.05, 0.05) < 0 && z > 0.12) return "finger";
  if (y < -0.17) return "hand";
  return Math.abs(y - ELBOW[1]) < 0.095 ? "elbow" : "arm";
};
const legPart: Sdf2Part = (_x, y, z) => {
  if (y < -1.36) return z > 0.305 && y < -1.48 ? "toe" : "foot";
  return Math.abs(y + 0.925) < 0.105 ? "knee" : "leg";
};
const shirtPart: Sdf2Part = (x, y, z) => {
  const ax = Math.abs(x);
  if (ax > 0.3 && y > 0.56) return "shoulder";
  if (ax > 0.4 + (0.56 - y) * 0.12 && y > 0.2) return "arm";
  return z < -0.06 ? "back" : y > 0.36 ? "chest" : "tummy";
};
const shortsPart: Sdf2Part = (_x, y, z) => (z < -0.04 && y > -0.56 ? "bottom" : "leg");

// ---- Building -------------------------------------------------------------------

const HEAD_PARTS = ["head", "face", "hair", "ear", "eyebrow", "nose", "mouth", "cheek"];

type Paint = (c: THREE.Color, x: number, y: number, z: number) => void;

export function buildBody(): BodyModel {
  const root = new THREE.Group();
  const targets: THREE.Mesh[] = [];
  const byPart = new Map<string, THREE.Mesh[]>();
  const geometries = new Set<THREE.BufferGeometry>();
  const materials: THREE.Material[] = [];

  function add(geo: THREE.BufferGeometry, part: string, opts: THREE.MeshStandardMaterialParameters, parent: THREE.Object3D = root) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.6, ...opts });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.part = part;
    geometries.add(geo);
    materials.push(mat);
    parent.add(mesh);
    targets.push(mesh);
    byPart.set(part, [...(byPart.get(part) ?? []), mesh]);
    return mesh;
  }

  /**
   * Meshes a shape, paints it, and cuts it into the parts `partAt` names. Only
   * the half with x > 0 is worked out and then mirrored, unless `mirror` is off.
   */
  function sculpt(f: Sdf, [minY, minZ]: [number, number], max: V3, cell: number, color: number, partAt: Sdf2Part, roughness: number, paint?: Paint, mirror = true) {
    const { points, normals, faces } = meshOf(f, [mirror ? -cell / 2 : -max[0], minY, minZ], max, cell);
    const half = points.length;
    const colors = new Float32Array(mirror ? half * 2 : half);
    const base = new THREE.Color(color);
    const c = new THREE.Color();
    for (let i = 0; i < half; i += 3) {
      if (mirror && points[i] < cell * 0.3) points[i] = 0; // the seam
      const [x, y, z] = [points[i], points[i + 1], points[i + 2]];
      paint?.(c.copy(base), x, y, z);
      if (!paint) c.copy(base);
      const o = openness(x, y, z, [normals[i], normals[i + 1], normals[i + 2]]);
      // Creases go warm and deep rather than grey.
      colors[i] = c.r * mix(0.42, 1, o);
      colors[i + 1] = c.g * mix(0.26, 1, o);
      colors[i + 2] = c.b * mix(0.24, 1, o);
    }
    if (mirror) {
      colors.copyWithin(half, 0, half);
      for (let i = 0; i < half; i += 3) {
        points.push(-points[i], points[i + 1], points[i + 2]);
        normals.push(-normals[i], normals[i + 1], normals[i + 2]);
      }
      for (let i = 0, n = faces.length; i < n; i += 3) faces.push(faces[i] + half / 3, faces[i + 2] + half / 3, faces[i + 1] + half / 3);
    }
    const position = new THREE.Float32BufferAttribute(points, 3);
    const normal = new THREE.Float32BufferAttribute(normals, 3);
    const colour = new THREE.BufferAttribute(colors, 3);
    const cuts = new Map<string, number[]>();
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, d] = [faces[i] * 3, faces[i + 1] * 3, faces[i + 2] * 3];
      const mid = (k: number) => (points[a + k] + points[b + k] + points[d + k]) / 3;
      const part = partAt(mid(0), mid(1), mid(2));
      let list = cuts.get(part);
      if (!list) cuts.set(part, (list = []));
      list.push(faces[i], faces[i + 1], faces[i + 2]);
    }
    for (const [part, index] of cuts) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", position);
      geo.setAttribute("normal", normal);
      geo.setAttribute("color", colour);
      geo.setIndex(index);
      add(geo, part, { vertexColors: true, roughness });
    }
  }

  const cheek = new THREE.Color(CHEEK);
  const deep = new THREE.Color(SKIN_DEEP);
  const headPaint: Paint = (c, x, y, z) => {
    const ax = Math.abs(x);
    if (z > 0.2) {
      c.lerp(cheek, 0.85 * ease(1.25, 0.6, Math.hypot((ax - CHEEK_AT[0]) / 0.15, (y - CHEEK_AT[1]) / 0.105)));
      c.lerp(deep, 0.7 * ease(1.3, 0.6, Math.hypot(x / 0.08, (y - NOSE_Y) / 0.065)));
    } else if (ax > 0.95) c.lerp(deep, ease(0.04, 0, ball(ax, y, z, [1.05, 1.5, 0.08], [0.09, 0.11, 0.08])));
  };
  const limbPaint: Paint = (c, x, y, z) => {
    if (z > 0) c.lerp(cheek, 0.3 * Math.exp(-(((slimY(y) + 0.925) / 0.08) ** 2)) * ease(0.08, 0.18, z));
  };
  /** A piece of the slim body, made chubby; bounds are given in slim sizes. */
  const chub = (f: Sdf, [y0, z0]: [number, number], max: V3, cell: number, color: number, part: Sdf2Part, paint?: Paint) => {
    const [, y, z] = chubbyAt(0, y0, z0);
    sculpt(chubby(f), [y, z], chubbyAt(...max), cell, color, chubby(part), 0.75, paint);
  };

  sculpt(headSkin, [0.5, -1], [1.2, 2.62, 1], 0.031, SKIN, headPart, 0.7, headPaint);
  chub(armSkin, [-0.62, -0.2], [0.82, 0.5, 0.28], 0.018, SKIN, armPart);
  chub(legSkin, [-1.66, -0.24], [0.52, -0.56, 0.5], 0.019, SKIN, legPart, limbPaint);
  chub(shirt, [-0.24, -0.42], [0.8, 0.94, 0.44], 0.024, SHIRT, shirtPart);
  chub(stripes, [-0.08, -0.44], [0.56, 0.4, 0.46], 0.0155, WHITE, shirtPart);
  chub(shorts, [-0.8, -0.42], [0.56, -0.02, 0.36], 0.024, SHORTS, shortsPart);
  chub(sandalSole, [-1.72, -0.24], [0.54, -1.56, 0.5], 0.021, WHITE, () => "foot");
  chub(sandalStrap, [-1.66, -0.22], [0.52, -1.28, 0.36], 0.0155, SANDAL, () => "foot");
  sculpt(hair, [1.0, -1.06], [1.14, 2.92, 1.02], 0.032, HAIR, () => "hair", 0.85, undefined, false);

  // ---- Eyes, eyebrows and an open smile, lying on the round face.
  const onFace = (x: number, y: number, out: number) => {
    const p = new THREE.Vector3(...landOn(headBall, [x, y, 1.2], [0, 0, -1]));
    return p.addScaledVector(p.clone().sub(new THREE.Vector3(...HEAD)).normalize(), out);
  };
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.copy(onFace(s * EYE[0], EYE[1], -0.012));
    eye.lookAt(eye.position.clone().multiplyScalar(2).sub(new THREE.Vector3(...HEAD)).setY(eye.position.y));
    root.add(eye);
    const dot = (rx: number, ry: number, x: number, y: number, z: number, color: number) => {
      const m = add(new THREE.SphereGeometry(1, 28, 18), "eye", color === WHITE ? { color, emissive: 0xffffff } : { color, roughness: 0.3 }, eye);
      m.scale.set(rx, ry, color === WHITE ? 0.02 : 0.055);
      m.position.set(x, y, z);
    };
    dot(0.125, 0.162, 0, 0, 0, INK);
    dot(0.047, 0.05, 0.038, 0.064, 0.047, WHITE);
    dot(0.02, 0.021, -0.04, -0.06, 0.047, WHITE);

    const brow = [0, 1, 2, 3, 4].map((i) => onFace(s * mix(0.25, 0.49, i / 4), 1.83 + 0.045 * Math.sin((Math.PI * (i + 1)) / 5.5), 0.004));
    add(taper(brow, 0.024), "eyebrow", { color: HAIR });
  }
  /** A patch on the face between two curves; u goes from -1 (left) to 1. */
  const patch = (half: number, top: (u: number) => number, bottom: (u: number) => number, out: number, color: number) => {
    const geo = new THREE.PlaneGeometry(1, 1, 24, 8);
    const pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const p = onFace(u * half, mix(bottom(u), top(u), pos.getY(i) + 0.5), out);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
    add(geo, "mouth", { color, roughness: 0.8 });
  };
  const round = (u: number) => Math.sqrt(Math.max(0, 1 - u * u));
  patch(0.215, (u) => 1.255 + 0.03 * u * u, (u) => 1.285 - 0.235 * round(u) ** 1.1, 0.008, 0xa8323e);
  patch(0.115, (u) => 1.075 + 0.05 * round(u), (u) => 1.09 - 0.022 * round(u), 0.013, 0xff8f8f);

  // Soft shadow on the floor (not tappable).
  const floor = new THREE.CircleGeometry(1, 40);
  geometries.add(floor);
  for (const [r, opacity] of [[0.72, 0.1], [0.86, 0.07], [1, 0.05]]) {
    const m = new THREE.MeshBasicMaterial({ color: 0x5a4a3a, transparent: true, opacity, depthWrite: false });
    materials.push(m);
    const shadow = new THREE.Mesh(floor, m);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(r, r * 0.62, 1);
    shadow.position.set(0, -1.7 - r * 0.01, 0.06);
    root.add(shadow);
  }

  const a = (x: number, y: number, z: number, yaw = 0) => ({ point: new THREE.Vector3(x, y, z), yaw });
  const b = (x: number, y: number, z: number, yaw = 0) => a(...chubbyAt(x, y, z), yaw);
  const anchors: BodyModel["anchors"] = {
    hair: a(0.2, 2.25, 0.75),
    head: a(-0.22, 1.98, 0.84),
    face: a(0, 1.62, 0.9),
    eye: a(EYE[0], EYE[1], 0.87),
    eyebrow: a(0.37, 1.87, 0.82),
    ear: a(1.08, 1.5, 0.0, Math.PI / 4),
    nose: a(0, NOSE_Y, 0.92),
    mouth: a(0, 1.18, 0.78),
    cheek: a(CHEEK_AT[0], CHEEK_AT[1], 0.65),
    neck: a(0, 0.66, 0.2),
    shoulder: b(0.43, 0.67, 0.1),
    arm: b(0.62, 0.03, 0.1),
    elbow: b(ELBOW[0], ELBOW[1], 0.1),
    hand: b(PALM[0], PALM[1], 0.17),
    finger: b(0.65, -0.43, 0.13),
    chest: b(0, 0.52, 0.32),
    tummy: b(0, 0.0, 0.37),
    back: b(0, 0.4, -0.32, Math.PI),
    bottom: b(0, -0.35, -0.33, Math.PI),
    leg: b(0.28, -1.17, 0.12),
    knee: b(0.272, -0.925, 0.18),
    foot: b(0.31, -1.44, 0.2),
    toe: b(0.3, -1.55, 0.42),
  };

  return {
    root,
    targets,
    anchors,
    partOf: (hit) => (hit.object.userData.part as string | undefined) ?? null,
    // The whole head lights up for "head", not just the skin that shows.
    meshesOf: (part) => (part === "head" ? HEAD_PARTS : [part]).flatMap((p) => byPart.get(p) ?? []),
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

/** A thin line through `path` that narrows at both ends. */
function taper(path: THREE.Vector3[], radius: number) {
  const curve = new THREE.CatmullRomCurve3(path);
  const RINGS = 40;
  const SIDES = 6;
  const geo = new THREE.TubeGeometry(curve, RINGS, radius, SIDES);
  const pos = geo.getAttribute("position");
  const p = new THREE.Vector3();
  for (let i = 0; i <= RINGS; i++) {
    const c = curve.getPointAt(i / RINGS);
    const k = 0.25 + 0.75 * Math.sqrt(Math.sin((Math.PI * i) / RINGS) + 1e-9);
    for (let j = 0; j <= SIDES; j++) {
      const n = i * (SIDES + 1) + j;
      p.fromBufferAttribute(pos, n).sub(c).multiplyScalar(k).add(c);
      pos.setXYZ(n, p.x, p.y, p.z);
    }
  }
  return geo;
}
