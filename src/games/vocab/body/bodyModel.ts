import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { ball, carve, clamp01, ease, landOn, lockGeometry, melt, meshOf, mix, outward, overlap, rod, type Sdf, type V3 } from "./sculpt";

/**
 * The "My Body" child: a soft, rounded cartoon boy with thick tousled hair, a
 * green T-shirt and denim shorts. He wears open sandals so the toes can be
 * tapped too. Everything is sculpted in code (see sculpt.ts). Each sculpted
 * piece is cut into the body parts it shows, so any part can be tapped and lit.
 */
export type BodyModel = TapModel;

const SKIN = 0xfdc79f;
const BLUSH = 0xf0826a;
const HAIR = 0x5e2e1a;
const SHIRT = 0x5cad2c;
const DENIM = 0x43536f;
const THREAD = 0xb98a52;
const SANDAL = 0xf59a1b;

// ---- Shapes (the child faces +z; left and right are mirror images) -----------

const EYE: V3 = [0.262, 1.49, 0.425];
const EYE_R: V3 = [0.165, 0.185, 0.13];
/** The eyes follow the curve of the face. */
const EYE_TURN = 0.34;

const skull: Sdf = (x, y, z) => {
  const top = ball(x, y, z, [0, 1.72, -0.06], [0.6, 0.58, 0.58]);
  const jaw = ball(x, y, z, [0, 1.38, 0.03], [0.6, 0.41, 0.52]);
  const cheeks = ball(Math.abs(x), y, z, [0.27, 1.26, 0.14], [0.27, 0.23, 0.3]);
  return melt(melt(melt(top, jaw, 0.25), cheeks, 0.12), ball(x, y, z, [0, 1.09, 0.2], [0.27, 0.14, 0.2]), 0.2);
};

/** How far a point is from the smile line (also gives the lips their colour). */
const smileY = (x: number) => 1.165 + x * x * 1.25;

const headSkin: Sdf = (x, y, z) => {
  const ax = Math.abs(x);
  let d = skull(x, y, z);
  if (z > 0.2) {
    // A button nose.
    d = melt(d, ball(x, y, z, [0, 1.315, 0.585], [0.066, 0.056, 0.064]), 0.07);
    d = melt(d, ball(ax, y, z, [0.05, 1.3, 0.55], [0.036, 0.036, 0.045]), 0.035);
    // A small lower lip, and the corners of the smile pushed in a little.
    d = melt(d, ball(x, y, z, [0, 1.115, 0.5], [0.1, 0.032, 0.035]), 0.09);
    d = carve(d, ball(ax, y, z, [0.2, 1.215, 0.56], [0.03, 0.03, 0.04]), 0.05);
  }
  // Ears that stick out a little.
  if (ax > 0.4) {
    const ez = z + (ax - 0.64) * 0.5;
    let ear = ball(ax, y, ez, [0.665, 1.37, -0.06], [0.1, 0.175, 0.125]);
    ear = carve(ear, ball(ax, y, ez, [0.735, 1.385, 0.0], [0.07, 0.115, 0.08]), 0.04);
    d = melt(d, ear, 0.05);
  }
  return melt(d, rod(x, y, z, [0, 0.72, -0.03], [0, 1.15, -0.02], 0.17, 0.155), 0.08);
};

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
  let d = melt(rod(x, y, z, SHOULDER, ELBOW, 0.1, 0.113), rod(x, y, z, ELBOW, WRIST, 0.115, 0.083), 0.06);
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
  d = melt(d, ball(x, y, z, [0.28, -1.13, -0.035], [0.145, 0.2, 0.14]), 0.08);
  return melt(d, ball(x, y, z, [0.272, -0.925, 0.095], [0.095, 0.09, 0.085]), 0.07);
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
const sandalSole = sole(-1.627, 0.032);
const sandalRim = sole(-1.672, 0.018);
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
  // Soft folds under the arms and a stitched hem.
  d += 0.007 * Math.sin(y * 26 + ax * 17) * ease(0.2, 0.42, ax) * ease(0.55, 0.3, y) * ease(-0.12, 0.05, y) * ease(0.52, 0.45, ax);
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
  // Gap between the legs, folds near the crotch.
  d = carve(d, Math.max(ax - 0.022, y + 0.475 + Math.abs(z) * 0.25), 0.03);
  d += 0.008 * Math.sin((y - ax * 0.9) * 38) * ease(0.3, 0.1, ax) * ease(-0.52, -0.44, y) * ease(-0.3, -0.36, y);
  return overlap(d, -0.745 - y, 0.03);
};

/** The scalp the hair grows from, and the lowest hair at each depth (forehead, sideburns, nape). */
const SCALP_C = new THREE.Vector3(0, 1.7, -0.075);
const SCALP_R = new THREE.Vector3(0.665, 0.65, 0.65);
const hairline = (x: number, z: number) => {
  const front = 1.97 - x * x * 0.5;
  const sideburn = mix(1.42, front, ease(0.1, 0.27, z));
  return mix(1.14 + x * x * 0.35, sideburn, ease(-0.24, -0.15, z));
};
const hairCap: Sdf = (x, y, z) => overlap(ball(x, y, z, [SCALP_C.x, SCALP_C.y, SCALP_C.z], [SCALP_R.x, SCALP_R.y, SCALP_R.z]), (hairline(x, z) - y) * 0.6, 0.07);

/** Rough outline of the hair, for the shade it casts on the face and neck. */
const hairLump: Sdf = (x, y, z) => Math.max(ball(x, y, z, [SCALP_C.x, SCALP_C.y, SCALP_C.z], [0.74, 0.73, 0.73]), hairline(x, z) - 0.02 - y);

/** Everything together; used to darken folds and creases. */
const whole: Sdf = (x, y, z) => {
  if (y > 1.0) return Math.min(headSkin(x, y, z), hairLump(x, y, z));
  let d = Math.min(headSkin(x, y, z), y > -0.5 ? shirt(x, y, z) : Infinity, y < 0.2 ? shorts(x, y, z) : Infinity, armSkin(x, y, z));
  if (y < -0.3) d = Math.min(d, legSkin(x, y, z));
  return y < -1.2 ? Math.min(d, sandalSole(x, y, z), y + 1.69) : d;
};
/** 1 in the open, darker in creases. */
function openness(x: number, y: number, z: number, n: V3) {
  let shade = 0;
  for (const [h, w] of [[0.035, 1.1], [0.09, 0.8], [0.2, 0.5]]) {
    shade += (w * Math.max(0, h - whole(x + n[0] * h, y + n[1] * h, z + n[2] * h))) / h;
  }
  return clamp01(1 - shade * 0.42);
}

// ---- What each tapped spot is called ------------------------------------------

const headPart: Sdf2Part = (x, y, z) => {
  const ax = Math.abs(x);
  if (y < 1.0 || (y < 1.1 && z < 0.1)) return "neck";
  if (ax > 0.585 && y < 1.6 && z < 0.12) return "ear";
  // Hair covers most of the head, so the forehead counts as head too.
  if (z < 0.12 || y > 1.72) return "head";
  if (((x / 0.1) ** 2 + ((y - 1.312) / 0.075) ** 2 < 1 && z > 0.5)) return "nose";
  if ((ax / 0.23) ** 2 + ((y - 1.16) / 0.07) ** 2 < 1) return "mouth";
  if (((ax - EYE[0]) / 0.18) ** 2 + ((y - EYE[1]) / 0.19) ** 2 < 1) return "eye";
  if (((ax - 0.39) / 0.13) ** 2 + ((y - 1.23) / 0.1) ** 2 < 1) return "cheek";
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
   * the half with x > 0 is worked out; the other half is its mirror image.
   */
  function sculpt(f: Sdf, [minY, minZ]: [number, number], max: V3, cell: number, color: number, partAt: Sdf2Part, roughness: number, paint?: Paint) {
    const { points, normals, faces } = meshOf(f, [-cell / 2, minY, minZ], max, cell);
    const half = points.length;
    const colors = new Float32Array(half * 2);
    const base = new THREE.Color(color);
    const c = new THREE.Color();
    for (let i = 0; i < half; i += 3) {
      if (points[i] < cell * 0.3) points[i] = 0; // the seam
      const [x, y, z] = [points[i], points[i + 1], points[i + 2]];
      paint?.(c.copy(base), x, y, z);
      if (!paint) c.copy(base);
      const o = openness(x, y, z, [normals[i], normals[i + 1], normals[i + 2]]);
      // Creases go warm and deep rather than grey.
      colors[i] = c.r * mix(0.42, 1, o);
      colors[i + 1] = c.g * mix(0.26, 1, o);
      colors[i + 2] = c.b * mix(0.24, 1, o);
    }
    colors.copyWithin(half, 0, half);
    for (let i = 0; i < half; i += 3) {
      points.push(-points[i], points[i + 1], points[i + 2]);
      normals.push(-normals[i], normals[i + 1], normals[i + 2]);
    }
    for (let i = 0, n = faces.length; i < n; i += 3) faces.push(faces[i] + half / 3, faces[i + 2] + half / 3, faces[i + 1] + half / 3);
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

  const blush = new THREE.Color(BLUSH);
  const lips = new THREE.Color(0xd9604f);
  const headPaint: Paint = (c, x, y, z) => {
    const ax = Math.abs(x);
    if (z > 0.15) {
      c.lerp(blush, 0.6 * Math.exp(-(((ax - 0.4) / 0.13) ** 2) - ((y - 1.24) / 0.1) ** 2));
      if (z > 0.5) c.lerp(blush, 0.38 * Math.exp(-((x / 0.09) ** 2) - ((y - 1.31) / 0.06) ** 2));
      const s = y - smileY(ax);
      if (ax < 0.2) {
        c.lerp(lips, 0.55 * ease(-0.06, -0.03, s) * ease(0.012, 0, s) * ease(0.13, 0.05, ax));
      }
    } else if (ax > 0.6 && y < 1.6) {
      c.lerp(blush, 0.45 * ease(0.04, 0, ball(ax, y, z + (ax - 0.64) * 0.5, [0.735, 1.385, 0.0], [0.07, 0.115, 0.08])));
    }
  };
  const limbPaint: Paint = (c, x, y, z) => {
    if (y < -0.3 && y > -0.6) c.lerp(blush, 0.22 * ease(-0.38, -0.47, y));
    c.lerp(blush, 0.2 * Math.exp(-(((y + 0.925) / 0.08) ** 2)) * ease(0.08, 0.16, z));
    if (y < -1.45) c.lerp(blush, 0.25 * ease(0.33, 0.4, z));
  };

  sculpt(headSkin, [0.66, -0.7], [0.84, 2.3, 0.72], 0.0245, SKIN, headPart, 0.55, headPaint);
  sculpt(armSkin, [-0.6, -0.2], [0.82, 0.5, 0.28], 0.0165, SKIN, armPart, 0.55, limbPaint);
  sculpt(legSkin, [-1.66, -0.24], [0.52, -0.56, 0.5], 0.0175, SKIN, legPart, 0.55, limbPaint);
  sculpt(shirt, [-0.24, -0.42], [0.8, 0.94, 0.44], 0.021, SHIRT, shirtPart, 0.85);
  sculpt(shorts, [-0.8, -0.42], [0.56, -0.02, 0.36], 0.021, DENIM, shortsPart, 0.9);
  sculpt(sandalSole, [-1.7, -0.24], [0.54, -1.56, 0.5], 0.018, 0xfaf7f2, () => "foot", 0.6);
  sculpt(sandalRim, [-1.72, -0.24], [0.54, -1.62, 0.5], 0.018, 0xe04438, () => "foot", 0.6);
  sculpt(sandalStrap, [-1.66, -0.22], [0.52, -1.28, 0.36], 0.0135, SANDAL, () => "foot", 0.5);

  // ---- Stitches on the shorts: fly, front pockets, back pockets.
  const stitch = (dir: number, line: [number, number][]) => {
    const curve = new THREE.CatmullRomCurve3(
      line.map(([x, y]) => {
        const p = landOn(shorts, [x, y, dir * 0.6], [0, 0, -dir]);
        return new THREE.Vector3(p[0], p[1], p[2] + dir * 0.001);
      }),
      false,
      "catmullrom",
      0.4,
    );
    add(new THREE.TubeGeometry(curve, 28, 0.0042, 5), dir > 0 ? "leg" : "bottom", { color: THREAD, roughness: 0.9 });
  };
  stitch(1, [[0, -0.2], [0, -0.28], [0, -0.36], [0, -0.45]]);
  stitch(1, [[0.055, -0.2], [0.055, -0.3], [0.04, -0.36], [0.005, -0.39]]);
  for (const s of [-1, 1]) {
    stitch(1, [[s * 0.25, -0.2], [s * 0.275, -0.27], [s * 0.33, -0.325], [s * 0.4, -0.345]]);
    stitch(-1, [[s * 0.09, -0.24], [s * 0.2, -0.24], [s * 0.31, -0.24], [s * 0.305, -0.34], [s * 0.295, -0.42], [s * 0.2, -0.465], [s * 0.105, -0.42], [s * 0.095, -0.34], [s * 0.09, -0.24]]);
  }

  // ---- Eyes and eyebrows.
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * EYE[0], EYE[1], EYE[2]);
    eye.rotation.y = s * EYE_TURN;
    eye.scale.set(...EYE_R);
    root.add(eye);
    add(new THREE.SphereGeometry(1, 36, 24), "eye", { color: 0xfffdfa, roughness: 0.25 }, eye);
    // Round caps lying on the eyeball: iris rim, iris, pupil, sparkles.
    const cap = (size: number, out: number, color: number, tiltX = 0, tiltY = 0, glowing = false) => {
      const geo = new THREE.SphereGeometry(out, 32, 8, 0, Math.PI * 2, 0, size).rotateX(Math.PI / 2);
      const mesh = add(geo, "eye", glowing ? { color, emissive: 0xffffff } : { color, roughness: 0.2 }, eye);
      mesh.rotation.set(tiltX, tiltY, 0);
      return mesh;
    };
    const inward = -s * (EYE_TURN - 0.02);
    cap(0.6, 1.008, 0x4a2412, 0, inward);
    cap(0.53, 1.016, 0x8a4a1f, 0, inward);
    cap(0.4, 1.022, 0x6b3515, 0, inward);
    cap(0.33, 1.03, 0x120a08, 0, inward);
    cap(0.12, 1.045, 0xffffff, -0.27, inward + 0.24);
    cap(0.055, 1.045, 0xffffff, 0.24, inward - 0.22);

    // Lash line where the upper lid meets the eye.
    const lash: THREE.Vector3[] = [];
    eye.updateMatrixWorld(true);
    const local = new THREE.Vector3();
    for (let i = 0; i <= 18; i++) {
      const a = mix(-0.02, 0.96, i / 18) * Math.PI;
      let p: V3 = [0, 0, 0];
      let near = 0.05;
      let far = 0.22;
      for (let k = 0; k < 14; k++) {
        const m = (near + far) / 2;
        p = landOn(headSkin, [s * (EYE[0] + Math.cos(a) * m), EYE[1] + Math.sin(a) * m, 0.8], [0, 0, -1]);
        if (eye.worldToLocal(local.set(...p)).length() < 1) near = m;
        else far = m;
      }
      lash.push(new THREE.Vector3(...p));
    }
    add(taper(lash, 0.011), "eye", { color: 0x2c1610 });

    const brow: THREE.Vector3[] = [];
    const browUp: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = s * mix(0.13, 0.43, t);
      const y = 1.79 + 0.055 * Math.sin(Math.PI * (0.15 + t * 0.85)) - t * 0.05;
      const p = landOn(skull, [x, y, 0.9], [0, 0, -1]);
      const n = outward(skull, ...p);
      browUp.push(new THREE.Vector3(...n));
      brow.push(new THREE.Vector3(...p).addScaledVector(browUp[i], 0.008));
    }
    add(lockGeometry(brow, browUp, 0.036, 0.024).geo, "eyebrow", { color: 0x4d2616, roughness: 0.7 });
  }

  const smile: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const x = mix(-0.185, 0.185, i / 16);
    smile.push(new THREE.Vector3(...landOn(headSkin, [x, smileY(x), 0.9], [0, 0, -1])));
  }
  add(taper(smile, 0.0115), "mouth", { color: 0x8f3a2c });

  // ---- Hair: a cap on the scalp, covered in thick locks.
  sculpt(hairCap, [1.02, -0.8], [0.76, 2.42, 0.66], 0.034, HAIR, () => "hair", 0.5, (c) => c.multiplyScalar(0.8));
  buildLocks(add);

  // Soft shadow on the floor (not tappable).
  const floor = new THREE.CircleGeometry(1, 40);
  geometries.add(floor);
  for (const [r, opacity] of [[0.62, 0.1], [0.76, 0.07], [0.9, 0.05]]) {
    const m = new THREE.MeshBasicMaterial({ color: 0x5a4a3a, transparent: true, opacity, depthWrite: false });
    materials.push(m);
    const shadow = new THREE.Mesh(floor, m);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(r, r * 0.62, 1);
    shadow.position.set(0, -1.7 - r * 0.01, 0.06);
    root.add(shadow);
  }

  const a = (x: number, y: number, z: number, yaw = 0) => ({ point: new THREE.Vector3(x, y, z), yaw });
  const anchors: BodyModel["anchors"] = {
    hair: a(0, 2.2, 0.62),
    head: a(0, 1.85, 0.5),
    face: a(0, 1.5, 0.52),
    eye: a(EYE[0], EYE[1], 0.55),
    eyebrow: a(0.28, 1.82, 0.47),
    ear: a(0.72, 1.38, 0.0, Math.PI / 4),
    nose: a(0, 1.315, 0.64),
    mouth: a(0, 1.16, 0.55),
    cheek: a(0.4, 1.23, 0.42),
    neck: a(0, 0.93, 0.15),
    shoulder: a(0.43, 0.69, 0.1),
    arm: a(0.62, 0.03, 0.1),
    elbow: a(ELBOW[0], ELBOW[1], 0.1),
    hand: a(PALM[0], PALM[1], 0.17),
    finger: a(0.65, -0.43, 0.13),
    chest: a(0, 0.52, 0.32),
    tummy: a(0, 0.08, 0.37),
    back: a(0, 0.4, -0.32, Math.PI),
    bottom: a(0, -0.35, -0.33, Math.PI),
    leg: a(0.28, -1.17, 0.12),
    knee: a(0.272, -0.925, 0.18),
    foot: a(0.31, -1.44, 0.2),
    toe: a(0.3, -1.55, 0.42),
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

/** Tousled hair: rows of locks falling from the crown, then big swept locks on top and over the forehead. */
function buildLocks(add: (geo: THREE.BufferGeometry, part: string, opts: THREE.MeshStandardMaterialParameters) => THREE.Mesh) {
  const points: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const faces: number[] = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const base = new THREE.Color(HAIR);

  const onScalp = (d: THREE.Vector3) => d.clone().normalize().multiply(SCALP_R).add(SCALP_C);
  /**
   * A lock growing at direction `d` of the scalp towards `flow`. The tip lifts
   * off by `lift`; `bend` curves it sideways.
   */
  const lock = (d: THREE.Vector3, flow: THREE.Vector3, len: number, width: number, lift: number, bend = 0, raise = 0.02) => {
    const from = onScalp(d);
    const n0 = d.clone().divide(SCALP_R).normalize();
    const f = flow.clone().addScaledVector(n0, -flow.dot(n0)).normalize();
    const side = new THREE.Vector3().crossVectors(n0, f);
    const path: THREE.Vector3[] = [];
    const up: THREE.Vector3[] = [];
    for (let i = 0; i <= 13; i++) {
      const t = i / 13;
      const q = from.clone().addScaledVector(f, len * t).addScaledVector(side, bend * len * t * t);
      const dir = q.sub(SCALP_C).divide(SCALP_R).normalize();
      const n = dir.clone().divide(SCALP_R).normalize();
      path.push(onScalp(dir).addScaledVector(n, raise * Math.min(1, t * 4) + lift * t * t));
      up.push(n);
    }
    const { geo, along } = lockGeometry(path, up, width, width * 0.5);
    const first = points.length / 3;
    const tint = 0.86 + rnd() * 0.3;
    points.push(...geo.getAttribute("position").array);
    normals.push(...geo.getAttribute("normal").array);
    along.forEach((t, i) => {
      // Dark at the root, lighter to the tip; every other strand is a touch darker.
      const k = tint * mix(0.5, 1.15, ease(0, 0.55, t)) * (i % 2 ? 0.78 : 1.08);
      colors.push(base.r * k, base.g * k, base.b * k);
    });
    for (const i of geo.index!.array) faces.push(first + i);
    geo.dispose();
  };

  // Rows around the crown, from the neck upwards so upper rows lie on lower ones.
  const crown = new THREE.Vector3(0.05, 1, -0.42).normalize();
  const e1 = new THREE.Vector3(1, 0, 0).addScaledVector(crown, -crown.x).normalize();
  const e2 = new THREE.Vector3().crossVectors(crown, e1);
  const ROWS = 9;
  for (let r = 0; r < ROWS; r++) {
    const polar = mix(2.08, 0.16, r / (ROWS - 1));
    const count = Math.max(6, Math.round(21 * Math.sin(polar)));
    for (let i = 0; i < count; i++) {
      const az = ((i + (r % 2) / 2 + (rnd() - 0.5) * 0.35) / count) * Math.PI * 2;
      const out = e1.clone().multiplyScalar(Math.cos(az)).addScaledVector(e2, Math.sin(az));
      const d = crown.clone().multiplyScalar(Math.cos(polar)).addScaledVector(out, Math.sin(polar));
      const flow = out.clone().multiplyScalar(Math.cos(polar)).addScaledVector(crown, -Math.sin(polar));
      let len = mix(0.42, 0.54, rnd());
      const tip = onScalp(d).addScaledVector(flow, len * 0.92);
      if (tip.y < hairline(tip.x, tip.z) - (tip.z < 0 ? 0.14 : 0.04)) continue;
      // Shorter over the ears, so they stay in view.
      if (Math.abs(tip.x) > 0.5 && tip.y < 1.62 && tip.z > -0.25) len *= 0.68;
      lock(d, flow, len, mix(0.095, 0.125, rnd()), mix(0.05, 0.12, rnd()), (rnd() - 0.5) * 0.5);
    }
  }

  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // Over the forehead, swept to one side.
  for (const [x, y, z, fx, fy, len, w, lift, bend] of [
    [0.86, 0.2, 0.28, 0, -1, 0.34, 0.09, 0.04, 0.1],
    [-0.86, 0.2, 0.28, 0, -1, 0.34, 0.09, 0.04, -0.1],
    [0.78, 0.45, 0.42, 0.1, -1, 0.44, 0.11, 0.05, 0.15],
    [-0.78, 0.45, 0.42, -0.1, -1, 0.44, 0.11, 0.06, -0.15],
    [0.6, 0.52, 0.62, 0.6, -1, 0.44, 0.12, 0.07, 0.2],
    [-0.62, 0.5, 0.62, -0.6, -0.9, 0.44, 0.11, 0.1, -0.2],
    [0.42, 0.52, 0.76, 1, -0.7, 0.42, 0.12, 0.07, 0.2],
    [-0.45, 0.48, 0.76, -1, -0.6, 0.46, 0.12, 0.11, -0.15],
    [-0.22, 0.47, 0.86, -1, -0.4, 0.5, 0.12, 0.1, -0.15],
    [0.02, 0.47, 0.88, -1, -0.3, 0.5, 0.12, 0.09, -0.15],
    [0.24, 0.49, 0.85, -1, -0.2, 0.46, 0.115, 0.08, -0.15],
    [0.1, 0.62, 0.78, -1, -0.3, 0.52, 0.13, 0.13, -0.15],
    [0.36, 0.64, 0.7, 1, -0.5, 0.44, 0.13, 0.11, 0.2],
    [-0.3, 0.64, 0.7, -1, -0.4, 0.52, 0.13, 0.16, -0.15],
  ]) lock(v(x, y, z), v(fx, fy, 0), len, w, lift, bend, 0.05);
  // Big locks on top, tips flicking up and out.
  for (const [x, y, z, fx, fy, fz, len, w, lift, bend] of [
    [-0.35, 0.9, 0.05, -1, 0, 0.1, 0.56, 0.15, 0.3, 0.2],
    [0.4, 0.88, 0.05, 0.9, 0, 0.2, 0.52, 0.15, 0.22, -0.2],
    [-0.45, 0.8, 0.35, -1, 0, 0.3, 0.52, 0.15, 0.26, 0.2],
    [0.5, 0.75, 0.4, 0.8, -0.2, 0.4, 0.48, 0.15, 0.15, -0.2],
    [-0.05, 0.97, -0.1, -0.6, 0, 0.35, 0.54, 0.15, 0.42, -0.2],
    [0.15, 0.97, -0.05, 0.3, 0, 0.4, 0.52, 0.15, 0.46, 0.3],
    [0.02, 0.98, 0.1, 0.35, 0, 0.1, 0.3, 0.13, 0.4, 0.2],
    [-0.12, 0.98, 0.12, -0.5, 0, 0.1, 0.3, 0.13, 0.36, 0.2],
    [-0.02, 0.98, 0.05, 0.3, 0, 0.12, 0.2, 0.16, 0.42, 0.2],
    [0.0, 0.96, 0.22, -0.4, 0, 0.3, 0.26, 0.16, 0.34, 0.2],
    [0.16, 0.96, 0.2, 0.3, 0, 0.3, 0.26, 0.15, 0.3, 0.2],
    [-0.25, 0.78, 0.55, -0.9, 0, 0.6, 0.5, 0.15, 0.26, 0.3],
    [0.25, 0.86, 0.3, -0.6, 0, 0.7, 0.54, 0.16, 0.34, 0.3],
    [0.3, 0.72, 0.58, 0.45, 0, 0.8, 0.42, 0.15, 0.22, -0.3],
    [0.06, 0.78, 0.55, 0.05, -0.1, 1, 0.4, 0.16, 0.24, -0.35],
  ]) lock(v(x, y, z), v(fx, fy, fz), len, w, lift, bend, 0.09);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(faces);
  add(geo, "hair", { vertexColors: true, roughness: 0.48 });
}
