import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { ball, box, cyl, DARK_WOOD, finish, GLASS, mat, shell, thing, WHITE, WOOD, type V3 } from "../shapes";
import { arc, cone } from "../market/market";

/**
 * Three corners of a kindergarten (see `SCHOOL` in words.ts): the classroom,
 * the art and music corner, and the playground. Built like the other
 * dollhouse scenes (see shapes.ts for the scene space); the playground has no
 * walls, just grass and a low fence.
 */

const SKIN = 0xffd2b0;

/** A crayon lying down or standing, pointing along +x before `rot`. */
function crayon(g: THREE.Object3D, color: number, pos: V3, rot: V3 = [0, 0, Math.PI / 2]) {
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 10), mat(color));
  body.position.set(...pos);
  body.rotation.set(...rot);
  g.add(body);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 10), mat(color));
  const dir = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(...rot));
  tip.position.copy(body.position).addScaledVector(dir, 0.18);
  tip.rotation.set(...rot);
  g.add(tip);
}

function smallChair(root: THREE.Object3D, color: number, at: V3, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = rotY;
  box(g, [0.36, 0.05, 0.36], color, [0, 0.3, 0]);
  box(g, [0.36, 0.35, 0.05], color, [0, 0.35, -0.16]);
  for (const x of [-0.15, 0.15]) for (const z of [-0.15, 0.15]) box(g, [0.04, 0.3, 0.04], 0x9e9e9e, [x, 0, z]);
  root.add(g);
}

export function buildClassroom(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xd7ccc8, 0xe3f2fd);

  thing(root, "board", (g) => {
    box(g, [2.6, 1.3, 0.06], 0x8d6e63, [0, 0, 0]);
    box(g, [2.4, 1.1, 0.07], 0x2e7d32, [0, 0.1, 0.01]);
    // Chalk drawings: a sun, a house and "ABC".
    ball(g, 0.14, 0xfff59d, [-0.75, 0.95, 0.05], [1, 1, 0.2]);
    box(g, [0.4, 0.3, 0.02], WHITE, [0.0, 0.35, 0.05]);
    cone(g, 0.3, 0.2, WHITE, [0.0, 0.75, 0.05], [0, Math.PI / 4, 0]);
    for (let i = 0; i < 3; i++) box(g, [0.14, 0.18, 0.02], [0xffcdd2, 0xbbdefb, 0xfff9c4][i], [0.55 + i * 0.2, 0.75, 0.05]);
    box(g, [2.5, 0.06, 0.14], 0x8d6e63, [0, -0.02, 0.08]); // chalk tray
  }, [0.4, 0.9, -2.47]);

  thing(root, "teacher", (g) => {
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.95, 20), mat(0x7e57c2));
    dress.position.set(0, 0.62, 0);
    g.add(dress);
    for (const s of [-1, 1]) cyl(g, 0.06, 0.06, 0.2, SKIN, [s * 0.12, 0, 0]);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.3, 6, 16), mat(0x7e57c2));
    torso.position.set(0, 1.2, 0);
    g.add(torso);
    ball(g, 0.24, SKIN, [0, 1.7, 0]);
    ball(g, 0.27, 0x3e2723, [0, 1.76, -0.06], [1, 0.85, 1]);
    ball(g, 0.14, 0x3e2723, [0, 1.75, -0.28]); // hair bun
    for (const s of [-1, 1]) {
      ball(g, 0.03, 0x222222, [s * 0.08, 1.72, 0.22]);
      ball(g, 0.04, 0xf48fb1, [s * 0.14, 1.64, 0.19], [1, 0.6, 0.5]);
    }
    arc(g, 0.07, 0.018, Math.PI, 0xc62828, [0, 1.63, 0.21], [0, 0, Math.PI]);
    // One arm points at the board.
    const arm = cyl(g, 0.06, 0.06, 0.55, 0x7e57c2, [0, 0, 0]);
    arm.position.set(-0.3, 1.35, 0);
    arm.rotation.z = 1.0;
    ball(g, 0.07, SKIN, [-0.55, 1.5, 0]);
    const arm2 = cyl(g, 0.06, 0.06, 0.5, 0x7e57c2, [0, 0, 0]);
    arm2.position.set(0.3, 1.1, 0);
    arm2.rotation.z = -0.2;
    ball(g, 0.07, SKIN, [0.35, 0.85, 0]);
  }, [2.2, 0, -1.6], -0.5);

  // Two little desks with chairs; things for school sit on them.
  thing(root, "desk", (g) => {
    for (const x of [-0.75, 0.75]) {
      box(g, [1.2, 0.07, 0.7], 0xffca28, [x, 0.55, 0]);
      for (const dx of [-0.52, 0.52]) for (const z of [-0.28, 0.28]) box(g, [0.06, 0.55, 0.06], 0x9e9e9e, [x + dx, 0, z]);
    }
  }, [0, 0, 0.1]);
  smallChair(root, 0x42a5f5, [-0.75, 0, 0.75], Math.PI);
  smallChair(root, 0xef5350, [0.75, 0, 0.75], Math.PI);

  thing(root, "pencil", (g) => {
    for (const [z, c] of [[-0.06, 0xffeb3b], [0.08, 0x66bb6a]] as const) {
      const stick = cyl(g, 0.03, 0.03, 0.5, c, [0, 0, 0]);
      stick.rotation.z = Math.PI / 2;
      stick.position.set(0, 0.03, z);
      cone(g, 0.03, 0.08, 0xffe0b2, [0.29, 0.03, z], [0, 0, -Math.PI / 2]);
      cone(g, 0.012, 0.03, 0x333333, [0.335, 0.03, z], [0, 0, -Math.PI / 2]);
      box(g, [0.04, 0.06, 0.06], 0xf48fb1, [-0.27, 0, z]);
    }
  }, [-0.95, 0.62, 0.15], 0.3);

  thing(root, "crayons", (g) => {
    box(g, [0.36, 0.22, 0.12], 0x43a047, [0, 0, 0]);
    box(g, [0.37, 0.06, 0.13], 0xffeb3b, [0, 0.1, 0]);
    [0xe53935, 0x1e88e5, 0xfdd835, 0x8e24aa, 0xfb8c00].forEach((c, i) => crayon(g, c, [-0.13 + i * 0.065, 0.3, 0], [0, 0, 0]));
    crayon(g, 0xe53935, [0.2, 0.035, 0.25]);
    crayon(g, 0x1e88e5, [0.05, 0.035, 0.32], [0, 0.6, Math.PI / 2]);
  }, [0.65, 0.62, -0.1]);

  thing(root, "scissors", (g) => {
    for (const s of [-1, 1]) {
      const blade = box(g, [0.36, 0.02, 0.05], 0xb0bec5, [0.12, 0, 0]);
      blade.rotation.y = s * 0.25;
      arc(g, 0.07, 0.022, Math.PI * 2, 0xff7043, [-0.12, 0.02, s * 0.07], [Math.PI / 2, 0, 0]);
    }
    ball(g, 0.025, 0x616161, [0, 0.03, 0]);
  }, [-0.35, 0.62, -0.05], -0.4);

  thing(root, "backpack", (g) => {
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.3, 6, 16), mat(0xec407a));
    bag.position.set(0, 0.42, 0);
    bag.scale.set(1, 1, 0.6);
    g.add(bag);
    box(g, [0.36, 0.25, 0.1], 0xf8bbd0, [0, 0.18, 0.14]); // front pocket
    for (const x of [-0.12, 0.12]) arc(g, 0.2, 0.025, Math.PI, 0x880e4f, [x, 0.55, -0.15], [0, Math.PI / 2, 0]);
    ball(g, 0.06, 0xfff176, [0.12, 0.62, 0.16]);
  }, [-2.4, 0, 1.4], 0.8);

  thing(root, "globe", (g) => {
    cyl(g, 0.16, 0.2, 0.06, DARK_WOOD, [0, 0, 0]);
    cyl(g, 0.025, 0.025, 0.22, DARK_WOOD, [0, 0.06, 0]);
    ball(g, 0.3, 0x29b6f6, [0, 0.58, 0]);
    for (const [x, y, z, sx] of [[0.12, 0.68, 0.22, 1.2], [-0.18, 0.5, 0.2, 0.8], [0.05, 0.42, -0.25, 1]] as const)
      ball(g, 0.12, 0x66bb6a, [x, y, z], [sx, 0.9, 0.5]);
    arc(g, 0.33, 0.015, Math.PI, 0x9e9e9e, [0, 0.58, 0], [0, 0, -Math.PI / 2]);
  }, [-2.5, 0.75, -1.6]);
  // Low shelf under the globe (not a word).
  box(root, [0.7, 0.75, 1.5], WOOD, [-2.6, 0, -1.3]);
  for (let i = 0; i < 3; i++) box(root, [0.1, 0.3, 0.25], [0xef5350, 0x42a5f5, 0x66bb6a][i], [-2.3, 0.4, -1.8 + i * 0.35]);

  // Window with the sun outside.
  box(root, [0.08, 1.2, 1.3], WHITE, [-2.98, 1.0, 0.6]);
  box(root, [0.1, 1.0, 1.1], GLASS, [-2.96, 1.1, 0.6]);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { pencil: 1.6, scissors: 1.6, crayons: 1.4, backpack: 1.3 });
}

export function buildArtMusic(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xffe0b2, 0xfce4ec);
  // Children's paintings on the back wall (not words).
  [0xfff176, 0x80deea, 0xc5e1a5].forEach((c, i) => {
    box(root, [0.6, 0.45, 0.03], c, [-1.9 + i * 0.75, 2.0, -2.48]);
    ball(root, 0.1, [0xe53935, 0x1e88e5, 0xfb8c00][i], [-1.9 + i * 0.75, 2.25, -2.45], [1, 1, 0.2]);
  });

  thing(root, "easel", (g) => {
    for (const s of [-1, 1]) {
      const leg = box(g, [0.06, 1.7, 0.06], WOOD, [0, 0, 0]);
      leg.position.set(s * 0.35, 0.85, 0);
      leg.rotation.z = s * -0.12;
    }
    const back = box(g, [0.06, 1.6, 0.06], WOOD, [0, 0, 0]);
    back.position.set(0, 0.8, -0.35);
    back.rotation.x = 0.25;
    box(g, [0.9, 0.05, 0.12], WOOD, [0, 0.62, 0.05]);
    // A painting of a flower on the canvas.
    box(g, [0.85, 0.7, 0.03], WHITE, [0, 0.68, 0.0]);
    ball(g, 0.1, 0xfdd835, [0, 1.1, 0.03], [1, 1, 0.2]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ball(g, 0.08, 0xec407a, [Math.cos(a) * 0.15, 1.1 + Math.sin(a) * 0.15, 0.025], [1, 1, 0.2]);
    }
    box(g, [0.03, 0.3, 0.02], 0x43a047, [0, 0.72, 0.03]);
  }, [-1.6, 0, -1.4], 0.35);

  // Art table (not a word) with paint, brushes, glue and paper.
  box(root, [1.8, 0.07, 1.0], 0x81d4fa, [-0.9, 0.55, 0.8]);
  for (const x of [-1.7, -0.1]) for (const z of [0.4, 1.2]) box(root, [0.06, 0.55, 0.06], 0x9e9e9e, [x, 0, z]);

  thing(root, "paint", (g) => {
    [0xe53935, 0xfdd835, 0x1e88e5, 0x43a047].forEach((c, i) => {
      cyl(g, 0.1, 0.1, 0.16, WHITE, [i * 0.24, 0, 0]);
      cyl(g, 0.085, 0.085, 0.02, c, [i * 0.24, 0.155, 0]);
    });
  }, [-1.55, 0.62, 0.6]);

  thing(root, "paintbrush", (g) => {
    for (const [z, c] of [[0, 0xe53935], [0.14, 0x1e88e5]] as const) {
      const h = cyl(g, 0.02, 0.025, 0.45, 0xffca28, [0, 0, 0]);
      h.rotation.z = Math.PI / 2;
      h.position.set(0, 0.03, z);
      const tip = cone(g, 0.035, 0.12, c, [-0.28, 0.03, z], [0, 0, Math.PI / 2]);
      tip.scale.set(1, 1, 0.7);
    }
  }, [-0.55, 0.62, 0.55], 0.5);

  thing(root, "paper", (g) => {
    for (let i = 0; i < 3; i++) box(g, [0.5, 0.01, 0.38], [WHITE, 0xfff9c4, 0xe1f5fe][i], [i * 0.04, i * 0.012, i * 0.03], i * 0.15);
    ball(g, 0.06, 0xef5350, [0.05, 0.04, 0.05], [1, 0.1, 1]);
  }, [-1.0, 0.62, 1.0]);

  thing(root, "glue", (g) => {
    cyl(g, 0.07, 0.07, 0.24, WHITE, [0, 0, 0]);
    cyl(g, 0.072, 0.072, 0.1, 0x1e88e5, [0, 0.07, 0]);
    cone(g, 0.05, 0.1, 0xff7043, [0, 0.29, 0]);
  }, [-0.3, 0.62, 1.05]);

  thing(root, "piano", (g) => {
    box(g, [1.5, 0.9, 0.55], 0x263238, [0, 0, 0]);
    box(g, [1.5, 0.55, 0.15], 0x263238, [0, 0.9, -0.2]);
    box(g, [1.4, 0.06, 0.3], WHITE, [0, 0.9, 0.14]);
    for (let i = 0; i < 9; i++) if (i % 3 !== 2) box(g, [0.06, 0.05, 0.17], 0x111111, [-0.6 + i * 0.15 + 0.075, 0.94, 0.07]);
    for (let i = 0; i < 10; i++) box(g, [0.01, 0.065, 0.3], 0xbdbdbd, [-0.675 + i * 0.15, 0.9, 0.14]);
  }, [1.4, 0, -2.0]);

  thing(root, "drum", (g) => {
    cyl(g, 0.38, 0.38, 0.45, 0xe53935, [0, 0, 0]);
    cyl(g, 0.39, 0.39, 0.05, 0xfdd835, [0, 0, 0]);
    cyl(g, 0.39, 0.39, 0.05, 0xfdd835, [0, 0.42, 0]);
    cyl(g, 0.36, 0.36, 0.02, 0xfff8e1, [0, 0.46, 0]);
    for (const s of [-1, 1]) {
      const stick = cyl(g, 0.02, 0.02, 0.5, WOOD, [0, 0, 0]);
      stick.position.set(s * 0.15, 0.52, 0.2);
      stick.rotation.set(1.3, 0, s * 0.3);
      ball(g, 0.04, WOOD, [s * 0.15, 0.55, 0.45]);
    }
  }, [2.2, 0, 0.3]);

  thing(root, "guitar", (g) => {
    ball(g, 0.3, 0xff8f00, [0, 0.3, 0], [1, 1, 0.3]);
    ball(g, 0.23, 0xff8f00, [0, 0.72, 0], [1, 1, 0.3]);
    const hole = cyl(g, 0.08, 0.08, 0.02, 0x3e2723, [0, 0, 0]);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, 0.5, 0.1);
    box(g, [0.1, 0.8, 0.05], DARK_WOOD, [0, 0.85, 0.06]);
    box(g, [0.16, 0.2, 0.05], DARK_WOOD, [0, 1.65, 0.06]);
  }, [0.3, 0, -2.3], 0);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { paint: 1.4, paintbrush: 1.6, paper: 1.3, glue: 1.8 });
}

export function buildPlayground(): TapModel {
  const root = new THREE.Group();
  box(root, [6, 0.15, 5], 0x8bc34a, [0, -0.15, 0]); // grass
  // Low fence along the back and left (not a word).
  for (let i = 0; i <= 12; i++) box(root, [0.1, 0.7, 0.06], WHITE, [-3 + i * 0.5, 0, -2.45]);
  for (let i = 0; i <= 10; i++) box(root, [0.06, 0.7, 0.1], WHITE, [-2.95, 0, -2.5 + i * 0.5]);
  box(root, [6, 0.08, 0.05], WHITE, [0, 0.5, -2.45]);
  box(root, [0.05, 0.08, 5], WHITE, [-2.95, 0.5, 0]);

  thing(root, "slide", (g) => {
    for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) box(g, [0.08, 1.3, 0.08], 0x1e88e5, [x, 0, z]);
    box(g, [0.7, 0.08, 0.7], 0xfdd835, [0, 1.3, 0]);
    // Ladder at the back.
    for (const x of [-0.25, 0.25]) {
      const rail = box(g, [0.05, 1.5, 0.05], 0xef5350, [0, 0, 0]);
      rail.position.set(x, 0.65, -0.65);
      rail.rotation.x = -0.3;
    }
    for (let i = 0; i < 4; i++) box(g, [0.5, 0.04, 0.05], 0xef5350, [0, 0.2 + i * 0.3, -0.75 + i * 0.09]);
    // The slide itself.
    const len = 2.0;
    const angle = Math.atan2(1.3, 1.5);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, len), mat(0xff7043));
    chute.position.set(0, 0.7, 0.35 + 0.75);
    chute.rotation.x = angle;
    g.add(chute);
    for (const s of [-1, 1]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, len), mat(0xff7043));
      edge.position.set(s * 0.3, 0.77, 1.1);
      edge.rotation.x = angle;
      g.add(edge);
    }
  }, [-1.7, 0, -1.4]);

  thing(root, "swing", (g) => {
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        const leg = box(g, [0.08, 2.0, 0.08], 0x6d4c41, [0, 0, 0]);
        leg.position.set(s * 0.8, 1.0, d * 0.25);
        leg.rotation.x = d * 0.12;
      }
    }
    const bar = cyl(g, 0.05, 0.05, 1.7, 0x6d4c41, [0, 0, 0]);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 2.0, 0);
    for (const x of [-0.2, 0.2]) cyl(g, 0.012, 0.012, 1.4, 0x424242, [x, 0.6, 0]);
    box(g, [0.45, 0.05, 0.22], 0xab47bc, [0, 0.58, 0]);
  }, [0.9, 0, -1.6]);

  thing(root, "seesaw", (g) => {
    cone(g, 0.2, 0.35, 0x757575, [0, 0.17, 0]);
    const plank = box(g, [2.0, 0.07, 0.3], 0x43a047, [0, 0, 0]);
    plank.position.set(0, 0.38, 0);
    plank.rotation.z = 0.18;
    for (const s of [-1, 1]) {
      const h = cyl(g, 0.03, 0.03, 0.25, 0xfdd835, [0, 0, 0]);
      h.position.set(s * 0.75, 0.38 + s * 0.75 * 0.18 + 0.15, 0);
    }
  }, [1.6, 0, 1.2]);

  thing(root, "sandbox", (g) => {
    box(g, [1.6, 0.2, 1.2], 0xffb74d, [0, 0, 0]);
    box(g, [1.45, 0.16, 1.05], 0xffe082, [0, 0.06, 0]);
    ball(g, 0.25, 0xffe082, [0.3, 0.22, -0.1], [1.4, 0.5, 1]);
  }, [-1.2, 0, 1.3]);

  thing(root, "bucket", (g) => {
    cyl(g, 0.16, 0.12, 0.26, 0xe53935, [0, 0, 0]);
    arc(g, 0.15, 0.012, Math.PI, 0x424242, [0, 0.26, 0], [0, 0, 0]);
  }, [-0.75, 0.22, 1.0]);

  thing(root, "shovel", (g) => {
    const h = cyl(g, 0.025, 0.025, 0.5, 0x1e88e5, [0, 0, 0]);
    h.rotation.z = Math.PI / 2;
    h.position.set(0, 0.05, 0);
    box(g, [0.18, 0.03, 0.16], 0xfdd835, [0.32, 0.03, 0]);
  }, [-1.5, 0.22, 1.6], 0.4);

  thing(root, "tree", (g) => {
    cyl(g, 0.14, 0.2, 1.2, 0x795548, [0, 0, 0]);
    ball(g, 0.6, 0x388e3c, [0, 1.6, 0]);
    ball(g, 0.45, 0x43a047, [0.35, 1.35, 0.15]);
    ball(g, 0.45, 0x2e7d32, [-0.35, 1.4, -0.1]);
  }, [-2.4, 0, -0.1]);

  thing(root, "bench", (g) => {
    box(g, [1.2, 0.08, 0.4], 0xa1887f, [0, 0.38, 0]);
    box(g, [1.2, 0.3, 0.06], 0xa1887f, [0, 0.5, -0.18]);
    for (const x of [-0.5, 0.5]) box(g, [0.1, 0.38, 0.35], 0x9e9e9e, [x, 0, 0]);
  }, [2.3, 0, -0.3], -Math.PI / 2);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { bucket: 1.7, shovel: 1.7 });
}

export const SCHOOL_BUILDERS: Record<string, () => TapModel> = {
  classroom: buildClassroom,
  "art-music": buildArtMusic,
  playground: buildPlayground,
};
