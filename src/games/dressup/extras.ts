import * as THREE from "three";
import { ball, carve, ease, melt, mix, overlap, rod } from "@/games/vocab/body/sculpt";
import { chubbyAt, oval, PALM } from "@/games/vocab/body/bodyModel";
import { EYE, onFace } from "@/games/vocab/body/kidFace";
import { hatRim } from "./hair";
import { chest, star } from "./clothes";
import { darker, lighter, SIDES, touch, WHITE, type Clay, type ClayOpts, type Sdf, type V3 } from "./clay";

/** Hats, glasses, bags and things round the neck, in final sizes. */

const TAU = Math.PI * 2;
const PINK = 0xff7eb3;
const GOLD = 0xffd54f;

/** A dome over the head and hair, cut at the rim. `tall` stretches it upwards. */
const DOME: V3 = [0, 1.72, -0.03];
const dome = (fat = 0, tall = 0): Sdf => (x, y, z) => overlap(ball(x, y, z, DOME, [1.15 + fat, 1.06 + tall, 1.06 + fat]), hatRim(z) - y, 0.05);
const HAT: ClayOpts = { min: [1.55, -1.3], max: [1.36, 2.96, 1.3], cell: 0.042, alone: true };
/** A band round the rim of the dome, `h` high and starting `up` above it. */
const rimBand = (fat: number, up: number, h: number): Sdf => (x, y, z) =>
  overlap(ball(x, y, z, DOME, [1.15 + fat, 1.06 + fat, 1.06 + fat]), Math.abs(y - hatRim(z) - up - h / 2) - h / 2, 0.03);

/** A soft bow: two loops and a knot, centred on 0 and lying in the x-y plane. */
const bowShape = (s: number): Sdf => (sx, y, z) => {
  const x = Math.abs(sx) / s;
  const py = y / s;
  const pz = z / s;
  const loop = melt(ball(x, py, pz, [0.3, 0.02, 0], [0.25, 0.22, 0.13]), rod(x, py, pz, [0, 0, 0], [0.3, 0.02, 0], 0.07, 0.14), 0.08);
  const d = carve(loop, ball(x, py, pz, [0.36, 0.02, 0.16], [0.12, 0.1, 0.05]), 0.05);
  return melt(d, ball(x, py, pz, [0, 0, 0.03], [0.095, 0.115, 0.13]), 0.015) * s;
};
/** Adds a bow at a spot, turned and tilted. */
function addBow(k: Clay, s: number, color: number, pos: V3, rot: V3) {
  const before = k.group.children.length;
  k.sculpt(bowShape(s), color, { min: [-0.3 * s, -0.22 * s], max: [0.62 * s, 0.3 * s, 0.24 * s], cell: 0.036 * s, alone: true });
  for (const m of k.group.children.slice(before)) {
    m.position.set(...pos);
    m.rotation.set(...rot);
  }
}

/** Turns everything added after `from` about a point. */
function swing(k: Clay, from: number, about: V3, angle: number) {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), angle);
  const c = new THREE.Vector3(...about);
  for (const m of k.group.children.slice(from)) {
    m.position.sub(c).applyQuaternion(q).add(c);
    m.quaternion.premultiply(q);
  }
}

const HAND = chubbyAt(-PALM[0], PALM[1] - 0.09, PALM[2] + 0.02);

const roundBox = (x: number, y: number, z: number, c: V3, half: V3, r: number) => {
  const qx = Math.abs(x - c[0]) - half[0] + r;
  const qy = Math.abs(y - c[1]) - half[1] + r;
  const qz = Math.abs(z - c[2]) - half[2] + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz)) - r;
};

/** A cord resting on the front (dir -1) or back (1) of the clothes through these [x, y] spots. */
const lying = (spots: [number, number][], dir: 1 | -1, out: number) => spots.map(([x, y]) => touch(chest, [x, y, 0], [0, 0, dir], out));

const glassesFrame = (k: Clay, C: number) => {
  const ring = (s: number, r: number, out: number) => Array.from({ length: 20 }, (_, i): V3 => {
    const a = (i / 20) * TAU;
    return onFace(s * (EYE[0] + 0.01) + Math.cos(a) * r, EYE[1] + Math.sin(a) * r * 0.98, out).toArray();
  });
  for (const s of SIDES) {
    k.cord(ring(s, 0.235, 0.075), 0.034, C, true);
    const p = onFace(s * 0.6, EYE[1] + 0.04, 0.075).toArray();
    k.cord([p, [s * 0.94, EYE[1] + 0.06, 0.42], [s * 1.06, EYE[1] + 0.07, 0.08]], 0.028, C);
  }
  k.cord([-0.13, 0, 0.13].map((x): V3 => onFace(x, EYE[1] + (x ? 0.05 : 0.075), 0.085).toArray()), 0.03, C);
};
/** The lens: a round patch that follows the face. */
const lens = (s: number, out: number) => {
  const geo = new THREE.CircleGeometry(0.225, 32);
  const inner = new THREE.RingGeometry(0.0001, 0.225, 32, 5);
  geo.dispose();
  const pos = inner.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const p = onFace(s * (EYE[0] + 0.01) + pos.getX(i), EYE[1] + pos.getY(i), out);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  inner.computeVertexNormals();
  return inner;
};

const crownWall: Sdf = (x, y, z) => {
  const a = Math.atan2(x, z);
  const r = Math.hypot(x, z);
  // Seven points; the one in front is the tallest.
  const wave = Math.abs(((((a / TAU) * 7) % 1) + 1.5) % 1 - 0.5) * 2;
  const top = 0.17 + 0.2 * (1 - wave) + 0.07 * Math.max(0, Math.cos(a)) * (1 - wave);
  const lean = 0.5 + y * 0.18;
  return overlap(Math.abs(r - lean) - 0.028, Math.max((y - top) * 0.62, -y), 0.025);
};

export const EXTRAS: Record<string, (k: Clay, C: number, on: { wide: boolean; curly: boolean }) => void> = {
  // ---- On the head ----
  cap(k, C) {
    const crownPart = dome();
    const f: Sdf = (x, y, z) => {
      // The peak: a flat, gently curved tongue in front.
      const py = y - (2.14 - x * x * 0.2 - Math.max(0, z - 0.85) ** 1.3 * 0.48);
      const tongue = overlap(Math.hypot(x / 0.88, (z - 0.72) / 0.92) * 0.88 - 0.88, Math.abs(py) * 0.8 - 0.042, 0.045);
      return melt(crownPart(x, y, z), overlap(tongue, 0.5 - z, 0.03), 0.05);
    };
    k.sculpt(f, C, { ...HAT, max: [1.24, 2.9, 1.7], cell: 0.036 });
    k.sculpt(rimBand(0.018, 0.01, 0.09), darker(C, 0.18), { ...HAT, max: [1.24, 2.3, 0.8], cell: 0.034 });
    k.bead(0.085, WHITE, [0, 2.8, -0.03], { scale: [1, 0.6, 1] });
    // A white star badge.
    const badge: Sdf = (x, y, z) => overlap(ball(x, y, z, DOME, [1.17, 1.08, 1.08]), star(x, y - 2.42, 0.2) - 0.012, 0.012);
    k.sculpt(badge, WHITE, { min: [2.15, 0.4], max: [0.26, 2.7, 1.1], cell: 0.022, alone: true });
  },
  "sun-hat"(k, C) {
    const f: Sdf = (x, y, z) => {
      const r = Math.hypot(x, z * 1.04);
      const droop = hatRim(z) + 0.06 - 0.16 * ease(1.0, 1.62, r) + 0.025 * Math.cos(Math.atan2(x, z) * 6) * ease(1.1, 1.6, r);
      const brim = overlap(r - 1.6, Math.abs(y - droop) - 0.046, 0.05) * 0.92;
      return melt(dome(0, -0.04)(x, y, z), brim, 0.1);
    };
    k.sculpt(f, C, { ...HAT, min: [1.45, -1.62], max: [1.7, 2.9, 1.66], cell: 0.04 });
    k.sculpt(rimBand(0.03, 0.12, 0.16), PINK, { ...HAT, max: [1.26, 2.5, 1.24], cell: 0.034 });
    // A flower on the ribbon.
    const c = new THREE.Vector3(0.62, 2.28, 0.86);
    const out = c.clone().sub(new THREE.Vector3(...DOME)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const p = new THREE.Vector3(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.06).applyQuaternion(q).add(c);
      k.bead(0.095, WHITE, p, { scale: [1, 1, 0.55] }).quaternion.copy(q);
    }
    k.bead(0.085, 0xffd23f, new THREE.Vector3(0, 0, 0.1).applyQuaternion(q).add(c));
  },
  "woolly-hat"(k, C) {
    const knit: Sdf = (x, y, z) => {
      const rib = 0.014 * Math.cos(Math.atan2(x, z) * 26) * ease(2.78, 2.4, y);
      return (dome(0.01, 0.06)(x, y, z) + rib) * 0.92;
    };
    k.sculpt(knit, C, { ...HAT, cell: 0.036 });
    const fold: Sdf = (x, y, z) => {
      const up = y - hatRim(z) - 0.12;
      const r = oval(x, z + 0.03, 1.2, 1.11) + 0.02 * Math.cos(Math.atan2(x, z) * 30);
      return (Math.hypot(Math.max(0, Math.abs(up) - 0.08), r) - 0.085) * 0.9;
    };
    k.sculpt(fold, lighter(C, 0.6), { ...HAT, max: [1.36, 2.46, 1.24], cell: 0.036 });
    const fluff: Sdf = (x, y, z) => Math.hypot(x, y - 2.9, z + 0.03) - 0.235 - 0.018 * Math.sin(x * 34) * Math.sin(y * 34 + 1) * Math.sin(z * 34);
    k.sculpt(fluff, WHITE, { min: [2.6, -0.34], max: [0.32, 3.2, 0.28], cell: 0.028, alone: true });
  },
  crown(k, C, { curly }) {
    const from = k.group.children.length;
    k.sculpt(crownWall, C, { min: [-0.06, -0.66], max: [0.66, 0.5, 0.68], cell: 0.026, alone: true, roughness: 0.32 });
    const at = (a: number, y: number, out: number): V3 => {
      const r = 0.5 + y * 0.18 + out;
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    };
    const n = 40;
    k.cord(Array.from({ length: n }, (_, i) => at((i / n) * TAU, 0.02, 0.01)), 0.045, darker(C, 0.08), true, true);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      k.bead(0.052, C, at(a, 0.37 + 0.07 * Math.max(0, Math.cos(a)) + 0.02, 0), { shine: true });
      k.bead(i ? 0.045 : 0.075, i ? [0x4fc3f7, 0xff8fc0, 0x81d98a][i % 3] : 0xf0476a, at(a, 0.15, 0.02), { shine: true, scale: [1, 1.1, 0.7], rot: [0, a, 0] });
    }
    for (const m of k.group.children.slice(from)) m.position.add(new THREE.Vector3(0, curly ? 2.62 : 2.44, 0.02));
  },
  bow: (k, C) => addBow(k, 0.86, C, [0.56, 2.52, 0.34], [-0.35, 0.35, -0.5]),
  helmet(k, C) {
    const f: Sdf = (x, y, z) => {
      let d = dome(0.05, 0.05)(x, y, z);
      // Air vents: long grooves over the top.
      for (const cx of [0, 0.42]) d = carve(d, Math.max(Math.hypot(Math.abs(x) - cx, y - (2.86 - cx * cx * 0.72 - z * z * 0.34)) - 0.06, Math.abs(z) - 0.55), 0.04);
      return d;
    };
    k.sculpt(f, C, { ...HAT, cell: 0.036, roughness: 0.35 });
    k.sculpt(rimBand(0.075, 0.0, 0.11), darker(C, 0.28), { ...HAT, max: [1.36, 2.4, 1.24], cell: 0.036 });
    for (const s of SIDES) k.cord([[s * 1.1, 1.9, 0.06], [s * 1.06, 1.3, 0.2], [s * 0.72, 0.92, 0.3], [0, 0.72, 0.36]], 0.032, 0x37474f);
    k.bead(0.07, 0x37474f, [0, 0.73, 0.36], { scale: [1.2, 0.7, 0.8] });
  },
  "chef-hat"(k, C) {
    const band: Sdf = (x, y, z) => {
      const up = y - hatRim(z);
      return overlap(oval(x, z + 0.03, 1.13, 1.05), Math.abs(up - 0.22) - 0.24, 0.05);
    };
    const top: Sdf = (x, y, z) => {
      const a = Math.atan2(x, z);
      const puffs = 0.06 * Math.cos(a * 9) * ease(0.3, 1.0, Math.hypot(x, z));
      return (ball(x, y, z, [0, 2.62, -0.03], [1.3, 0.52, 1.2]) - puffs) * 0.85;
    };
    k.sculpt((x, y, z) => melt(band(x, y, z), top(x, y, z), 0.05), C, { min: [1.6, -1.4], max: [1.46, 3.24, 1.4], cell: 0.044, alone: true });
    k.sculpt((x, y, z) => overlap(oval(x, z + 0.03, 1.15, 1.07), Math.abs(y - hatRim(z) - 0.05) - 0.04, 0.02), 0xffb3c7, { ...HAT, max: [1.36, 2.3, 1.2], cell: 0.034 });
  },
  // ---- Glasses ----
  glasses(k, C) {
    glassesFrame(k, C);
    for (const s of SIDES) k.plain(lens(s, 0.075), 0xe3f4ff, [0, 0, 0], { opacity: 0.22, shine: true });
  },
  sunglasses(k, C) {
    glassesFrame(k, C);
    for (const s of SIDES) {
      k.plain(lens(s, 0.075), 0x2c3550, [0, 0, 0], { shine: true });
      const glint = [[-0.11, 0.0], [-0.02, 0.12]].map(([x, y]): V3 => onFace(s * EYE[0] + x, EYE[1] + y, 0.082).toArray());
      k.cord([glint[0], glint[0].map((v, i) => (v + glint[1][i]) / 2) as V3, glint[1]], 0.016, 0xffffff);
    }
  },
  // ---- Bags ----
  backpack(k, C) {
    const z0 = -0.66;
    k.sculpt((x, y, z) => roundBox(x, y, z, [0, 0.16, z0], [0.42, 0.44, 0.23], 0.17), C, { min: [-0.36, -0.94], max: [0.5, 0.66, -0.36], cell: 0.03 });
    k.sculpt((x, y, z) => roundBox(x, y, z, [0, -0.04, z0 - 0.21], [0.29, 0.19, 0.11], 0.09), 0xffd23f, { min: [-0.28, -1.04], max: [0.36, 0.2, -0.7], cell: 0.024, alone: true });
    // The lid, its clasp and the loop on top.
    k.sculpt((x, y, z) => overlap(roundBox(x, y, z, [0, 0.16, z0], [0.44, 0.46, 0.25], 0.18), 0.34 - y - Math.abs(x) * 0.1, 0.02), darker(C, 0.14), { min: [0.24, -0.96], max: [0.52, 0.68, -0.34], cell: 0.026, alone: true });
    k.bead(0.05, WHITE, [0, 0.33, z0 - 0.26], { scale: [1, 1.2, 0.6] });
    k.cord([[-0.1, 0.58, z0], [-0.08, 0.7, z0], [0.08, 0.7, z0], [0.1, 0.58, z0]], 0.03, darker(C, 0.25));
    for (const s of SIDES) {
      const f = lying([[0.31, 0.32], [0.34, 0.12], [0.36, -0.1]], -1, 0.03);
      const top = touch(chest, [0.29, 0, -0.02], [0, -1, 0], 0.03);
      const path: V3[] = [[0.27, 0.42, z0 + 0.2], top, ...f, [0.54, -0.18, 0.05], [0.36, -0.14, z0 + 0.2]];
      k.cord(path.map(([x, y, z]): V3 => [s * x, y, z]), 0.05, darker(C, 0.2));
    }
  },
  handbag(k, C, { wide }) {
    const from = k.group.children.length;
    const [hx, hy, hz] = HAND;
    const c: V3 = [hx, hy - 0.42, hz];
    const half: V3 = [0.29, 0.2, 0.12];
    const body: Sdf = (x, y, z) => roundBox(x, y, z, c, [half[0] - (y - c[1]) * 0.2, half[1], half[2]], 0.09) * 0.95;
    const small = { min: [c[1] - 0.28, c[2] - 0.2] as [number, number], max: [1.3, c[1] + 0.28, c[2] + 0.2] as V3, cell: 0.024, alone: true, mirror: false };
    k.sculpt((x, y, z) => body(x, y, z), C, small);
    k.sculpt((x, y, z) => overlap(body(x, y, z) - 0.016, c[1] - 0.01 - y + Math.max(0, 0.13 - Math.abs(x - c[0])) * 0.5, 0.02), darker(C, 0.16), small);
    k.bead(0.045, GOLD, [c[0], c[1] - 0.06, c[2] + 0.145], { shine: true, scale: [1, 1, 0.6] });
    k.cord([[hx - 0.17, c[1] + 0.17, hz], [hx - 0.14, hy - 0.06, hz], [hx, hy + 0.02, hz], [hx + 0.14, hy - 0.06, hz], [hx + 0.17, c[1] + 0.17, hz]], 0.03, darker(C, 0.25));
    if (wide) swing(k, from, HAND, -0.62);
  },
  "tote-bag"(k, C, { wide }) {
    const from = k.group.children.length;
    const [hx, hy, hz] = HAND;
    const c: V3 = [hx, hy - 0.52, hz];
    const small = { min: [c[1] - 0.34, c[2] - 0.2] as [number, number], max: [1.3, c[1] + 0.34, c[2] + 0.2] as V3, cell: 0.026, alone: true, mirror: false };
    k.sculpt((x, y, z) => roundBox(x, y, z, c, [0.28, 0.28, 0.1], 0.07), C, small);
    // A heart on the front, a carrot and greens peeping out.
    for (const e of SIDES) k.bead(0.055, 0xff6fa8, [c[0] + e * 0.04, c[1] + 0.02, c[2] + 0.095], { scale: [0.9, 1.35, 0.4], rot: [0, 0, e * -0.6] });
    k.plain(new THREE.ConeGeometry(0.075, 0.3, 14), 0xff8a3d, [c[0] - 0.12, c[1] + 0.33, c[2]], { rot: [Math.PI, 0, 0.2] });
    for (const [x, y, r] of [[0.08, 0.3, 0.1], [0.17, 0.27, 0.08], [0.0, 0.29, 0.075]]) k.bead(r, 0x66bb6a, [c[0] + x, c[1] + y, c[2] - 0.01], { scale: [1, 1, 0.8] });
    for (const dz of [-0.07, 0.07])
      k.cord([[hx - 0.16, c[1] + 0.25, hz + dz], [hx - 0.12, hy - 0.08, hz + dz * 0.6], [hx, hy + 0.02, hz], [hx + 0.12, hy - 0.08, hz + dz * 0.6], [hx + 0.16, c[1] + 0.25, hz + dz]], 0.026, darker(C, 0.3));
    if (wide) swing(k, from, HAND, -0.62);
  },
  // ---- Round the neck ----
  scarf(k, C) {
    const wrap: Sdf = (x, y, z) => {
      const a = Math.atan2(x, z);
      const r = Math.hypot(x, z - 0.01);
      return Math.hypot((r - 0.33) * 0.95, (y - 0.6 + 0.025 * Math.cos(a)) * 1.05) - 0.135 + 0.01 * Math.cos(a * 12);
    };
    const tail: Sdf = (x, y, z) => {
      const [, , zz] = [0, 0, z - 0.43 - (0.55 - y) * 0.1];
      return roundBox(x, y, zz, [0.2 + (0.55 - y) * 0.06, 0.24, 0], [0.12, 0.34, 0.055], 0.05);
    };
    k.sculpt(wrap, C, { min: [0.42, -0.52], max: [0.52, 0.8, 0.54], cell: 0.03, mirror: false });
    k.sculpt(tail, C, { min: [-0.16, 0.3], max: [0.42, 0.66, 0.62], cell: 0.024, mirror: false });
    const bands: Sdf = (x, y, z) => overlap(tail(x, y, z) - 0.01, Math.min(Math.abs(y + 0.0), Math.abs(y - 0.13)) - 0.03, 0.01);
    k.sculpt(bands, WHITE, { min: [-0.06, 0.3], max: [0.42, 0.2, 0.62], cell: 0.018, mirror: false });
    for (let i = 0; i < 5; i++) {
      const x = 0.15 + i * 0.046;
      k.cord([[x, -0.09, 0.49], [x, -0.13, 0.5], [x, -0.18, 0.5]], 0.018, lighter(C, 0.35));
    }
  },
  necklace(k, C) {
    const n = 20;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const r = 0.29 + 0.06 * Math.max(0, Math.cos(a));
      const p = touch(chest, [Math.sin(a) * r, 0, Math.cos(a) * r], [0, -1, 0], 0.012);
      k.bead(0.045, C, p, { shine: true });
    }
    const [x, y, z] = touch(chest, [0, 0.33, 0], [0, 0, -1], 0.03);
    for (const e of SIDES) k.bead(0.055, 0xff5c8a, [x + e * 0.036, y, z], { scale: [0.9, 1.35, 0.6], rot: [0, 0, e * -0.6], shine: true });
  },
  "bow-tie"(k, C) {
    const [x, y, z] = touch(chest, [0, 0.45, 0], [0, 0, -1], 0.08);
    addBow(k, 0.62, C, [x, y, z], [-0.25, 0, 0]);
  },
  stethoscope(k, C) {
    const drop: [number, number][] = [[0.3, 0.42], [0.25, 0.2], [0.1, 0.02], [0, -0.06]];
    const f = lying(drop, -1, 0.035);
    const back: V3[] = [[0, 0.56, -0.34], [0.22, 0.58, -0.2], [0.31, 0.56, 0.05]];
    const right = [...back, ...f];
    k.cord([...right.map(([x, y, z]): V3 => [-x, y, z]).reverse(), ...right.slice(1)].slice(1, -1), 0.034, C);
    const tube = lying([[0, -0.06], [0.08, -0.16], [0.2, -0.17], [0.25, -0.05]], -1, 0.035);
    k.cord(tube, 0.034, C);
    const [x, y, z] = tube[3];
    k.plain(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 28), 0xdfe6ea, [x, y + 0.02, z + 0.02], { rot: [Math.PI / 2, 0, 0], shine: true });
    k.plain(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 28), WHITE, [x, y + 0.02, z + 0.025], { rot: [Math.PI / 2, 0, 0], shine: true });
  },
  cape(k, C) {
    const cloth: Sdf = (x, y, z) => {
      const t = ease(0.62, -1.25, y);
      const r = mix(0.52, 1.02, t);
      const a = Math.atan2(x, -z);
      const fold = 0.05 * t * Math.cos(a * 9);
      const wall = (Math.abs(oval(x, z + 0.02, r, r * 0.88) - fold) - 0.045) * 0.8;
      const hem = -1.18 + 0.03 * Math.cos(a * 9) - y;
      const shoulders = y - 0.5 + Math.max(0, Math.abs(x) - 0.25) * 0.75;
      return overlap(wall, Math.max(hem, shoulders, z + 0.02 + 0.12 * t), 0.03);
    };
    k.sculpt(cloth, C, { min: [-1.28, -1.02], max: [1.18, 0.62, 0.1], cell: 0.034 });
    k.sculpt((x, y, z) => Math.hypot(Math.hypot(x, z) - 0.32, (y - 0.56 + z * 0.1) * 0.8) - 0.08, darker(C, 0.1), { min: [0.4, -0.44], max: [0.44, 0.7, 0.44], cell: 0.026 });
    k.bead(0.08, GOLD, [0, 0.52, 0.41], { shine: true, scale: [1, 1, 0.6] });
  },
};

