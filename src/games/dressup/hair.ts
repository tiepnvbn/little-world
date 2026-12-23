import * as THREE from "three";
import { ball, ease, melt, mix, overlap, rod } from "@/games/vocab/body/sculpt";
import { hair as boyHair } from "@/games/vocab/body/bodyModel";
import { HEAD, HEAD_R } from "@/games/vocab/body/kidFace";
import { SIDES, type Clay, type ClayOpts, type Sdf, type V3 } from "./clay";

/** Hairstyles. Under a hat that covers the head, the hair is cut at the rim and tied lower. */

const TIE = 0xff6fa8;

/** The rim of hats that cover the head: higher in front, so the face stays clear. */
export const hatRim = (z: number) => 1.9 + 0.17 * z;

const cap: Sdf = (x, y, z) => ball(x, y, z, [0, HEAD[1] + 0.02, -0.025], [HEAD_R[0] + 0.055, HEAD_R[1] + 0.055, HEAD_R[2] + 0.055]);
/** Hair over the head down to a fringe in front (heights above the middle of the head) and the nape behind. */
const crop = (fringe: (x: number) => number): Sdf => (x, y, z) =>
  overlap(cap(x, y, z), (HEAD[1] + mix(-0.56 + x * x * 0.2, fringe(x), ease(-0.3, -0.08, z)) - y) * 0.62, 0.07);

/** A lock that comes down in front of each ear. */
const lock = (ax: number, y: number) => mix(y, -0.3, ease(0.62, 0.94, ax));
/** Straight fringe of soft scallops. */
const bangs = (x: number) => lock(Math.abs(x), 0.27 + 0.09 * Math.abs(Math.sin(x * 5.2 + Math.PI / 2)) ** 0.8);
/** Parted in the middle, sweeping to both sides. */
const parted = (x: number) => {
  const ax = Math.abs(x);
  return lock(ax, mix(0.62, 0.2, ease(0, 0.78, ax) ** 0.8));
};
/** Swept over from one side. */
const swept = (x: number) => lock(Math.abs(x), x < -0.38 ? mix(0.52, 0.22, ease(-0.38, -0.85, x)) : mix(0.52, 0.24, ease(-0.38, 0.6, x)));

/** The same path with points in between, so bends and swellings are round. */
function rounded(knots: [number, number, number, number][]) {
  const [at, thick] = [[0, 1, 2], [3]].map((axes) => new THREE.CatmullRomCurve3(knots.map((k) => new THREE.Vector3(...axes.map((i) => k[i])))));
  const n = (knots.length - 1) * 3;
  return Array.from({ length: n + 1 }, (_, i): [number, number, number, number] => {
    const p = at.getPoint(i / n);
    return [p.x, p.y, p.z, Math.max(0.03, thick.getPoint(i / n).x)];
  });
}

/** Rods joined end to end: [x, y, z, radius]. */
const strand = (knots: [number, number, number, number][], soft = 0.05): Sdf => {
  const path = rounded(knots);
  return (x, y, z) => {
    let d = Infinity;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const r = rod(x, y, z, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3]);
      d = d === Infinity ? r : melt(d, r, soft);
    }
    return d;
  };
};
const mirrored = (f: Sdf): Sdf => (x, y, z) => f(Math.abs(x), y, z);

const curlBalls: V3[] = [];
for (let i = 0; i < 64; i++) {
  const h = 1 - (2 * (i + 0.5)) / 64;
  const a = i * 2.39996;
  const r = Math.sqrt(1 - h * h);
  const [x, y, z] = [Math.cos(a) * r, h, Math.sin(a) * r];
  if (z > 0.1 && y < 0.42) continue; // the face
  if (y < -0.45 || x < -0.02) continue; // the nape; the left side is a mirror image
  curlBalls.push([x * 1.02, HEAD[1] + 0.02 + y * 0.97, z * 0.93 - 0.02]);
}
for (const x of [0, 0.3, 0.58]) curlBalls.push([x, HEAD[1] + 0.52 - x * 0.2, 0.8 - x * 0.28]);

const curls: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  let d = crop(bangs)(x, y, z);
  for (const c of curlBalls) {
    if (Math.abs(x - c[0]) + Math.abs(y - c[1]) + Math.abs(z - c[2]) > 0.8) continue;
    d = melt(d, Math.hypot(x - c[0], y - c[1], z - c[2]) - 0.235, 0.035);
  }
  return d;
};

const curtain: Sdf = (x, y, z) => {
  const w = mix(0.86, 1.05, ease(0.3, 1.5, y));
  const dp = mix(0.4, 0.62, ease(0.3, 1.5, y));
  const k = Math.hypot(x / w, (z + 0.3) / dp);
  const side = (k - 1) * dp;
  const hem = 0.24 + 0.035 * Math.cos(x * 11);
  return overlap(overlap(side, Math.max(hem - y, y - 1.9), 0.12), z + 0.14 - 0.06 * Math.cos(x * 2) - 0.3 * ease(0.6, 1.2, y) * ease(0.7, 0.95, Math.abs(x)), 0.1);
};
const frontLocks = mirrored(strand([[0.96, 1.78, 0.1, 0.14], [1.03, 1.46, 0.02, 0.19], [1.0, 1.1, 0.14, 0.16], [0.86, 0.72, 0.22, 0.13], [0.74, 0.42, 0.33, 0.05]]));

const TAIL: [number, number, number, number][] = [[0, 2.4, -0.7, 0.12], [0, 2.55, -1.02, 0.18], [0, 2.22, -1.36, 0.26], [0, 1.68, -1.4, 0.21], [0, 1.25, -1.2, 0.05]];
const BUNCH: [number, number, number, number][] = [[1.02, 1.76, -0.2, 0.1], [1.22, 1.62, -0.2, 0.2], [1.33, 1.28, -0.18, 0.23], [1.26, 0.95, -0.14, 0.15], [1.14, 0.78, -0.1, 0.045]];

const box: ClayOpts = { min: [0.95, -1.1], max: [1.16, 2.72, 1.04], cell: 0.036, roughness: 0.85 };

const joined = (...parts: Sdf[]): Sdf => (x, y, z) => parts.reduce((d, f) => melt(d, f(x, y, z), 0.05), 1e3);

export const HAIR: Record<string, (k: Clay, H: number, covered: boolean) => void> = {
  "short-hair": (k, H, covered) => k.sculpt(under(boyHair, covered), H, { ...box, max: [1.16, 2.92, 1.04], mirror: false }),
  "long-hair": (k, H, covered) =>
    k.sculpt(under(joined(crop(parted), curtain, frontLocks), covered), H, { ...box, min: [0.12, -1.1], max: [1.24, 2.72, 1.04] }),
  ponytail(k, H, covered) {
    const drop = covered ? 0.9 : 0;
    const tail = strand(TAIL.map(([x, y, z, r]) => [x, y - drop, z - (covered ? 0.2 : 0), r]));
    k.sculpt(under(joined(crop(swept), tail), covered), H, { ...box, min: [0.2, -1.88], mirror: false });
    k.bead(0.15, TIE, [0, 2.48 - drop, -0.86 - (covered ? 0.2 : 0)], { scale: [1.35, 1.35, 0.6], rot: [0.4, 0, 0] });
  },
  pigtails(k, H, covered) {
    const drop = covered ? 0.16 : 0;
    const tails = mirrored(strand(BUNCH.map(([x, y, z, r]) => [x, y - drop, z, r])));
    k.sculpt(under(joined(crop(bangs), tails), covered), H, { ...box, min: [0.5, -1.1], max: [1.62, 2.72, 1.04] });
    for (const s of SIDES) k.bead(0.14, TIE, [s * 1.08, 1.73 - drop, -0.2], { scale: [0.6, 1.1, 1.1], rot: [0, 0, s * -0.5] });
  },
  "curly-hair": (k, H, covered) => k.sculpt(under(curls, covered), H, { ...box, min: [0.85, -1.24], max: [1.34, 2.98, 1.16], cell: 0.042 }),
  bun(k, H, covered) {
    const [y, z] = covered ? [1.45, -1.06] : [2.72, -0.12];
    const knot: Sdf = (x, py, pz) => ball(x, py, pz, [0, y, z], covered ? [0.33, 0.33, 0.28] : [0.36, 0.31, 0.36]);
    k.sculpt(under(joined(crop(parted), knot), covered), H, { ...box, min: [0.95, -1.42], max: [1.16, 3.1, 1.04] });
    const ring = Array.from({ length: 14 }, (_, i): V3 => {
      const a = (i / 14) * Math.PI * 2;
      return covered ? [Math.cos(a) * 0.27, y + Math.sin(a) * 0.27, z + 0.13] : [Math.cos(a) * 0.33, y - 0.13, z + Math.sin(a) * 0.33];
    });
    k.cord(ring, 0.05, TIE, true);
  },
};

function under(f: Sdf, covered: boolean): Sdf {
  return covered ? (x, y, z) => overlap(f(x, y, z), y - hatRim(z) - 0.02, 0.03) : f;
}
