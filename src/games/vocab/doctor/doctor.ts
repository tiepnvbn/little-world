import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { ball, box, cyl, DARK_WOOD, finish, GLASS, mat, shell, thing, WHITE, WOOD, type V3 } from "../shapes";
import { arc, cone } from "../market/market";

/**
 * Three rooms of a friendly clinic (see `DOCTOR` in words.ts): the check-up
 * room, the waiting room and the pharmacy. Nothing scary: no needles, the
 * doctor and nurse smile. Scene space: shapes.ts.
 */

const SKIN = 0xffd2b0;

/** A standing grown-up in a long coat, drawn around their feet. */
function person(g: THREE.Object3D, coat: number, hair: number, opts: { cap?: number; pants?: number } = {}) {
  for (const s of [-1, 1]) cyl(g, 0.09, 0.09, 0.7, opts.pants ?? 0x455a64, [s * 0.12, 0, 0]);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.5, 6, 16), mat(coat));
  torso.position.set(0, 1.05, 0);
  g.add(torso);
  ball(g, 0.24, SKIN, [0, 1.68, 0]);
  ball(g, 0.26, hair, [0, 1.75, -0.06], [1, 0.8, 1]);
  if (opts.cap) cyl(g, 0.22, 0.24, 0.12, opts.cap, [0, 1.84, 0]);
  for (const s of [-1, 1]) {
    ball(g, 0.03, 0x222222, [s * 0.08, 1.7, 0.22]);
    ball(g, 0.04, 0xf48fb1, [s * 0.14, 1.62, 0.19], [1, 0.6, 0.5]);
    const arm = cyl(g, 0.07, 0.07, 0.55, coat, [0, 0, 0]);
    arm.position.set(s * 0.33, 1.0, 0.05);
    arm.rotation.z = s * 0.15;
    ball(g, 0.075, SKIN, [s * 0.37, 0.78, 0.05]);
  }
  arc(g, 0.07, 0.018, Math.PI, 0xc62828, [0, 1.61, 0.21], [0, 0, Math.PI]);
}

/** A red cross (sign, not a word). */
function redCross(parent: THREE.Object3D, pos: V3, size = 0.3, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = rotY;
  box(g, [size, size / 3, 0.03], 0xe53935, [0, size / 3, 0]);
  box(g, [size / 3, size, 0.03], 0xe53935, [0, 0, 0]);
  parent.add(g);
}

function bottle(g: THREE.Object3D, color: number, cap: number, pos: V3, h = 0.3, r = 0.08) {
  cyl(g, r, r, h, color, pos);
  cyl(g, r * 0.6, r * 0.6, 0.05, color, [pos[0], pos[1] + h, pos[2]]);
  cyl(g, r * 0.7, r * 0.7, 0.07, cap, [pos[0], pos[1] + h + 0.05, pos[2]]);
}

export function buildCheckup(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xe0f2f1, 0xe3f2fd);
  redCross(root, [-1.5, 2.3, -2.48]);

  // Examination couch (not a word).
  box(root, [1.8, 0.6, 0.8], WHITE, [-1.6, 0, -1.6]);
  box(root, [1.8, 0.12, 0.8], 0x80cbc4, [-1.6, 0.6, -1.6]);
  box(root, [0.5, 0.1, 0.6], WHITE, [-2.25, 0.72, -1.6]);

  thing(root, "doctor", (g) => {
    person(g, WHITE, 0x4e342e, { pants: 0x1e88e5 });
    // Stethoscope round the neck is part of the doctor's look.
    arc(g, 0.18, 0.02, Math.PI, 0x37474f, [0, 1.38, 0.12], [0, 0, Math.PI]);
    box(g, [0.12, 0.14, 0.02], 0x1e88e5, [0.12, 1.05, 0.27]); // pocket
  }, [0.2, 0, -1.6], 0.2);

  // Doctor's desk (not a word) with tools on it.
  box(root, [1.4, 0.07, 0.7], WOOD, [1.8, 0.72, -1.5]);
  for (const x of [1.2, 2.4]) for (const z of [-1.75, -1.25]) box(root, [0.06, 0.72, 0.06], DARK_WOOD, [x, 0, z]);

  thing(root, "stethoscope", (g) => {
    arc(g, 0.16, 0.018, Math.PI * 1.4, 0x37474f, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    const tube = cyl(g, 0.018, 0.018, 0.35, 0x37474f, [0, 0, 0]);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(0.32, 0.02, 0.05);
    cyl(g, 0.07, 0.07, 0.04, 0xb0bec5, [0.52, 0, 0.05]);
  }, [1.4, 0.79, -1.5]);

  thing(root, "thermometer", (g) => {
    box(g, [0.36, 0.05, 0.08], WHITE, [0, 0, 0]);
    box(g, [0.14, 0.055, 0.06], 0x26c6da, [-0.06, 0.002, 0]);
    ball(g, 0.03, 0xe53935, [0.19, 0.025, 0]);
  }, [2.2, 0.79, -1.3], 0.4);

  thing(root, "scale", (g) => {
    box(g, [0.6, 0.08, 0.5], 0xeceff1, [0, 0, 0]);
    box(g, [0.06, 1.3, 0.06], 0xb0bec5, [0, 0.08, -0.2]);
    const face = cyl(g, 0.15, 0.15, 0.04, WHITE, [0, 0, 0]);
    face.rotation.x = Math.PI / 2;
    face.position.set(0, 1.35, -0.16);
    box(g, [0.02, 0.1, 0.01], 0xe53935, [0.03, 1.33, -0.13]);
  }, [-2.4, 0, 0.6], Math.PI / 2);

  thing(root, "eye-chart", (g) => {
    box(g, [0.7, 1.1, 0.03], WHITE, [0, 0, 0]);
    const rows = [[0.25], [0.15, 0.15], [0.1, 0.1, 0.1], [0.07, 0.07, 0.07, 0.07]];
    rows.forEach((row, i) => {
      const y = 0.9 - i * 0.24;
      row.forEach((w, j) => box(g, [w, w, 0.02], 0x212121, [(j - (row.length - 1) / 2) * (w + 0.06), y - w / 2, 0.02]));
    });
  }, [0.9, 1.1, -2.47]);

  thing(root, "bandage", (g) => {
    for (let i = 0; i < 3; i++) {
      box(g, [0.3, 0.02, 0.1], 0xffcc80, [0, i * 0.022, i * 0.05], i * 0.3);
      box(g, [0.1, 0.025, 0.08], 0xfff3e0, [0, i * 0.022, i * 0.05], i * 0.3);
    }
    // A roll of gauze.
    const roll = cyl(g, 0.09, 0.09, 0.14, WHITE, [0, 0, 0]);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(0.35, 0.09, 0.05);
  }, [1.75, 0.79, -1.7]);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { stethoscope: 2.0, thermometer: 2.6, bandage: 2.0 });
}

export function buildWaiting(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xfff3e0, 0xfce4ec);
  redCross(root, [1.2, 2.3, -2.48], 0.35);

  // A row of chairs along the back wall (not a word).
  for (let i = 0; i < 3; i++) {
    const x = -1.9 + i * 0.6;
    box(root, [0.5, 0.06, 0.45], [0x4fc3f7, 0xffb74d, 0xaed581][i], [x, 0.42, -2.1]);
    box(root, [0.5, 0.45, 0.06], [0x4fc3f7, 0xffb74d, 0xaed581][i], [x, 0.48, -2.33]);
    box(root, [0.05, 0.42, 0.05], 0x9e9e9e, [x, 0, -2.1]);
  }

  thing(root, "nurse", (g) => {
    person(g, 0xf8bbd0, 0x212121, { cap: WHITE, pants: 0xf8bbd0 });
    // A little clipboard.
    box(g, [0.22, 0.3, 0.02], WOOD, [0.38, 0.8, 0.12]);
    box(g, [0.18, 0.22, 0.025], WHITE, [0.38, 0.82, 0.13]);
  }, [1.4, 0, -1.4], -0.4);

  thing(root, "wheelchair", (g) => {
    for (const z of [-0.28, 0.28]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24), mat(0x424242));
      w.position.set(-0.05, 0.3, z);
      g.add(w);
      ball(g, 0.06, 0x424242, [0.35, 0.06, z]);
    }
    box(g, [0.5, 0.06, 0.5], 0x1e88e5, [0.05, 0.45, 0]);
    box(g, [0.06, 0.5, 0.5], 0x1e88e5, [-0.2, 0.5, 0]);
    for (const z of [-0.26, 0.26]) box(g, [0.45, 0.04, 0.04], 0x9e9e9e, [0.05, 0.7, z]);
    box(g, [0.15, 0.03, 0.4], 0x9e9e9e, [0.38, 0.12, 0]);
  }, [-0.4, 0, 0.9], 0.6);

  thing(root, "first-aid-kit", (g) => {
    box(g, [0.55, 0.4, 0.15], WHITE, [0, 0, 0]);
    redCross(g, [0, 0.13, 0.08], 0.24);
    box(g, [0.2, 0.05, 0.05], 0x9e9e9e, [0, 0.4, 0]);
  }, [-2.95, 1.3, 0.2], Math.PI / 2);

  thing(root, "crutches", (g) => {
    for (const z of [-0.12, 0.12]) {
      const c = new THREE.Group();
      c.position.set(0, 0, z);
      c.rotation.z = -0.12;
      cyl(c, 0.025, 0.025, 1.2, 0xb0bec5, [0, 0, 0]);
      box(c, [0.25, 0.06, 0.06], 0x616161, [0, 1.2, 0]);
      box(c, [0.12, 0.04, 0.04], 0x616161, [0.04, 0.75, 0]);
      g.add(c);
    }
  }, [-2.75, 0, 1.3]);

  thing(root, "fish-tank", (g) => {
    box(g, [0.9, 0.55, 0.5], WOOD, [0, 0, 0]);
    const glass = box(g, [0.85, 0.55, 0.45], GLASS, [0, 0.55, 0]);
    (glass.material as THREE.MeshLambertMaterial).transparent = true;
    (glass.material as THREE.MeshLambertMaterial).opacity = 0.55;
    box(g, [0.8, 0.06, 0.4], 0xffe082, [0, 0.56, 0]);
    for (const [x, y, c] of [[-0.18, 0.82, 0xff7043], [0.15, 0.95, 0xfdd835], [0.05, 0.75, 0x29b6f6]] as const) {
      ball(g, 0.06, c, [x, y, 0], [1.4, 1, 0.6]);
      cone(g, 0.05, 0.08, c, [x - 0.1, y, 0], [0, 0, Math.PI / 2]);
    }
    for (const x of [-0.3, 0.3]) cone(g, 0.04, 0.3, 0x43a047, [x, 0.75, -0.1]);
  }, [2.2, 0, 0.8], -0.5);

  thing(root, "mask", (g) => {
    box(g, [0.3, 0.18, 0.04], 0x90caf9, [0, 0, 0]);
    for (let i = 0; i < 3; i++) box(g, [0.3, 0.008, 0.045], 0x64b5f6, [0, 0.04 + i * 0.05, 0]);
    for (const s of [-1, 1]) arc(g, 0.08, 0.01, Math.PI, WHITE, [s * 0.15, 0.09, 0], [0, 0, s * Math.PI / 2]);
  }, [0.6, 0.62, 0.0], 0.2);

  thing(root, "tissues", (g) => {
    box(g, [0.35, 0.18, 0.2], 0xce93d8, [0, 0, 0]);
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 4), mat(WHITE));
    t.position.set(0, 0.24, 0);
    g.add(t);
  }, [1.0, 0.62, 0.15]);
  // Low table (not a word) for the mask and tissues.
  box(root, [1.2, 0.07, 0.6], WOOD, [0.8, 0.55, 0.1]);
  for (const x of [0.3, 1.3]) box(root, [0.06, 0.55, 0.5], DARK_WOOD, [x, 0, 0.1]);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { "first-aid-kit": 1.6, mask: 2.0, tissues: 1.7, crutches: 1.2 });
}

export function buildPharmacy(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xeceff1, 0xe8f5e9);
  redCross(root, [-1.6, 2.4, -2.48], 0.35);
  box(root, [2.2, 0.4, 0.04], 0x43a047, [0.6, 2.25, -2.48]); // sign board

  // Shelves on the back wall (not a word).
  for (let i = 0; i < 3; i++) box(root, [2.6, 0.06, 0.4], WHITE, [-0.6, 0.6 + i * 0.55, -2.3]);

  thing(root, "medicine", (g) => {
    const cols = [0xef5350, 0x42a5f5, 0xffca28, 0xab47bc];
    for (let i = 0; i < 4; i++) box(g, [0.3, 0.38, 0.2], WHITE, [i * 0.42, 0, 0]);
    for (let i = 0; i < 4; i++) box(g, [0.31, 0.1, 0.21], cols[i], [i * 0.42, 0.22, 0]);
  }, [-1.6, 0.66, -2.3]);

  thing(root, "syrup", (g) => {
    for (let i = 0; i < 3; i++) bottle(g, [0xff8a65, 0xba68c8, 0x4db6ac][i], WHITE, [i * 0.3, 0, 0], 0.3, 0.09);
  }, [-1.4, 1.21, -2.3]);

  thing(root, "vitamins", (g) => {
    for (let i = 0; i < 3; i++) {
      bottle(g, [0xffb74d, 0x81c784, 0x64b5f6][i], 0xfafafa, [i * 0.3, 0, 0], 0.22, 0.1);
      ball(g, 0.05, [0xffb74d, 0x81c784, 0x64b5f6][i], [i * 0.3, 0.12, 0.11], [1, 1, 0.3]);
    }
  }, [0.0, 1.76, -2.3]);

  // Counter (not a word).
  box(root, [0.9, 0.9, 2.4], 0x66bb6a, [1.1, 0, -0.4]);
  box(root, [1.0, 0.06, 2.5], WHITE, [1.1, 0.9, -0.4]);

  thing(root, "pharmacist", (g) => {
    person(g, WHITE, 0x6d4c41, { pants: 0x2e7d32 });
    box(g, [0.15, 0.08, 0.02], 0x43a047, [0.12, 1.25, 0.27]); // name badge
  }, [2.0, 0, -1.0], -0.5);

  thing(root, "ice-pack", (g) => {
    ball(g, 0.18, 0x4fc3f7, [0, 0.06, 0], [1.3, 0.35, 1]);
    box(g, [0.1, 0.06, 0.08], 0x0288d1, [0.24, 0.03, 0]);
  }, [1.0, 0.96, 0.3]);

  thing(root, "ambulance", (g) => {
    box(g, [1.2, 0.6, 0.6], WHITE, [0, 0.12, 0]);
    box(g, [0.45, 0.45, 0.6], WHITE, [0.82, 0.12, 0]);
    box(g, [0.3, 0.25, 0.62], GLASS, [0.88, 0.32, 0]);
    box(g, [1.65, 0.1, 0.62], 0xe53935, [0.22, 0.35, 0]);
    redCross(g, [-0.1, 0.55, 0.31], 0.22);
    box(g, [0.25, 0.1, 0.18], 0x1e88e5, [0.3, 0.72, 0]); // light
    for (const x of [-0.35, 0.75])
      for (const z of [-0.3, 0.3]) {
        const w = cyl(g, 0.13, 0.13, 0.08, 0x212121, [0, 0, 0]);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, 0.13, z);
      }
  }, [-1.2, 0, 1.2], 0.3);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { syrup: 1.3, vitamins: 1.4, "ice-pack": 1.6, medicine: 1.2 });
}

export const DOCTOR_BUILDERS: Record<string, () => TapModel> = {
  checkup: buildCheckup,
  waiting: buildWaiting,
  pharmacy: buildPharmacy,
};
