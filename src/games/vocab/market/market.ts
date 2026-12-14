import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { tagPart } from "../TapScene";
import { ball, box, cyl, DARK_WOOD, finish, mat, shell, thing, WHITE, WOOD, type V3 } from "../shapes";

/**
 * Four corners of a supermarket, cut away like a dollhouse (see shapes.ts for
 * the scene space): fruit and vegetables, food, toys and the checkout. Each
 * thing is a group tagged with its word id from `MARKET` in words.ts.
 */

const SKIN = 0xffd2b0;

/** Curved piece (banana, handle...) from a torus arc. */
export function arc(parent: THREE.Object3D, r: number, tube: number, angle: number, color: number, pos: V3, rot: V3 = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 18, angle), mat(color));
  m.position.set(...pos);
  m.rotation.set(...rot);
  parent.add(m);
  return m;
}

export function cone(parent: THREE.Object3D, r: number, h: number, color: number, pos: V3, rot: V3 = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 16), mat(color));
  m.position.set(...pos);
  m.rotation.set(...rot);
  parent.add(m);
  return m;
}

/** An open wooden crate (not a word) whose inside floor is at y + 0.08. */
export function crate(root: THREE.Object3D, size: [number, number], at: V3) {
  const [w, d] = size;
  box(root, [w, 0.08, d], WOOD, at);
  box(root, [w, 0.22, 0.05], DARK_WOOD, [at[0], at[1], at[2] - d / 2]);
  box(root, [w, 0.22, 0.05], DARK_WOOD, [at[0], at[1], at[2] + d / 2]);
  box(root, [0.05, 0.22, d], DARK_WOOD, [at[0] - w / 2, at[1], at[2]]);
  box(root, [0.05, 0.22, d], DARK_WOOD, [at[0] + w / 2, at[1], at[2]]);
}

/** Fills a crate-sized area with round fruit in two layers. */
function pile(g: THREE.Group, r: number, w: number, d: number, color: number, flat = 1, extra?: (p: V3) => void) {
  for (let layer = 0; layer < 2; layer++) {
    const step = r * 2.05;
    const nx = Math.max(1, Math.floor((w - (layer ? step : 0)) / step));
    const nz = Math.max(1, Math.floor((d - (layer ? step : 0)) / step));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const p: V3 = [(i - (nx - 1) / 2) * step, r * flat + layer * r * 1.5 * flat, (j - (nz - 1) / 2) * step];
        ball(g, r, color, p, [1, flat, 1]);
        extra?.(p);
      }
  }
}

/** Artwork of things also used by the role-play games, each drawn around its own origin. */
export const ART = {
  apple: (g) => pile(g, 0.13, 1.0, 0.7, 0xe53935, 1, (p) => cyl(g, 0.012, 0.012, 0.06, 0x6d4c41, [p[0], p[1] + 0.11, p[2]])),
  orange: (g) => pile(g, 0.14, 1.0, 0.7, 0xfb8c00),
  banana: (g) => {
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 4; k++) arc(g, 0.26, 0.045, 1.7, 0xffd54f, [-0.3 + i * 0.3, 0.12 + k * 0.035, -0.12 + k * 0.08], [Math.PI / 2, 0, 0.7 + k * 0.1]);
      box(g, [0.05, 0.05, 0.12], 0x6d4c41, [-0.3 + i * 0.3 + 0.08, 0.12, 0.12]);
    }
  },
  carrot: (g) => {
    for (let i = 0; i < 6; i++) {
      const x = -0.25 + (i % 3) * 0.25;
      const y = 0.08 + Math.floor(i / 3) * 0.09;
      const z = Math.floor(i / 3) * 0.05;
      cone(g, 0.065, 0.5, 0xff7043, [x, y, z + 0.05], [Math.PI / 2, 0, 0]);
      cone(g, 0.05, 0.16, 0x43a047, [x, y, z - 0.27], [-Math.PI / 2, 0, 0]);
    }
  },
  tomato: (g) =>
    pile(g, 0.11, 0.7, 1.0, 0xd32f2f, 0.8, (p) => ball(g, 0.04, 0x388e3c, [p[0], p[1] + 0.08, p[2]], [1, 0.3, 1])),
  watermelon: (g) => {
    for (const [x, z] of [[-0.3, -0.15], [0.32, 0.12]]) {
      ball(g, 0.33, 0x2e7d32, [x, 0.3, z], [1.25, 0.95, 1]);
      for (const s of [-0.12, 0.12]) ball(g, 0.335, 0x1b5e20, [x + s, 0.3, z], [0.12, 0.95, 1.01]);
    }
    const slice = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 24, 1, false, 0, Math.PI), mat(0xef5350));
    slice.rotation.set(Math.PI / 2, 0, 0);
    slice.position.set(0.05, 0.75, 0);
    g.add(slice);
  },
  milk: (g) => {
    for (let i = 0; i < 3; i++) {
      box(g, [0.22, 0.42, 0.2], WHITE, [i * 0.28, 0, 0]);
      box(g, [0.22, 0.1, 0.2], 0x1e88e5, [i * 0.28, 0.3, 0.005]);
      cone(g, 0.12, 0.1, WHITE, [i * 0.28, 0.47, 0], [0, Math.PI / 4, 0]);
    }
  },
  juice: (g) => {
    for (let i = 0; i < 3; i++) {
      cyl(g, 0.09, 0.1, 0.4, [0xffa726, 0x9ccc65, 0xab47bc][i], [i * 0.26, 0, 0]);
      cyl(g, 0.04, 0.06, 0.1, 0xffffff, [i * 0.26, 0.4, 0]);
    }
  },
  cheese: (g) => {
    for (let i = 0; i < 3; i++) {
      const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20, 1, false, 0, Math.PI / 3), mat(0xffca28));
      wedge.position.set(-0.4 + i * 0.4, 0.13, 0.15);
      wedge.rotation.y = Math.PI / 2 + i * 0.3;
      g.add(wedge);
      ball(g, 0.035, 0xf9a825, [-0.4 + i * 0.4 + 0.08, 0.2, 0.17]);
    }
  },
  eggs: (g) => {
    box(g, [0.75, 0.1, 0.36], 0xbcaaa4, [0, 0, 0]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ball(g, 0.07, 0xfff3e0, [-0.27 + i * 0.18, 0.15, -0.08 + j * 0.16], [1, 1.3, 1]);
  },
  bread: (g) => {
    for (let i = 0; i < 4; i++) {
      ball(g, 0.18, 0xd7a35f, [0, 0.12, -0.6 + i * 0.4], [1.2, 0.7, 1]);
      for (const k of [-0.07, 0, 0.07]) box(g, [0.25, 0.02, 0.02], 0xb07a3a, [0, 0.235, -0.6 + i * 0.4 + k]);
    }
    ball(g, 0.1, 0xd7a35f, [0, 0.1, 1.0], [1, 0.8, 4]); // a long baguette
  },
  cookies: (g) => {
    for (let i = 0; i < 4; i++) {
      box(g, [0.45, 0.4, 0.3], [0xe53935, 0x1e88e5, 0xe53935, 0x1e88e5][i], [0, 0, -0.9 + i * 0.4]);
      cyl(g, 0.09, 0.09, 0.02, 0x8d6e63, [0.23, 0.2, -0.9 + i * 0.4]).rotation.z = Math.PI / 2;
    }
    // A jar of cookies.
    const jar = cyl(g, 0.2, 0.2, 0.42, 0xe1f5fe, [0, 0, 0.85]);
    (jar.material as THREE.MeshLambertMaterial).transparent = true;
    (jar.material as THREE.MeshLambertMaterial).opacity = 0.6;
    for (let k = 0; k < 4; k++) cyl(g, 0.1, 0.1, 0.03, 0xa1887f, [0, 0.05 + k * 0.09, 0.85]);
  },
  cashRegister: (g) => {
    box(g, [0.6, 0.25, 0.5], 0x546e7a, [0, 0, 0]);
    box(g, [0.5, 0.06, 0.35], 0xcfd8dc, [0, 0.25, 0.05]);
    const screen = box(g, [0.45, 0.3, 0.05], 0x263238, [0, 0.3, -0.18]);
    screen.rotation.x = -0.3;
    const glow = box(g, [0.38, 0.22, 0.02], 0x80deea, [0, 0.34, -0.15]);
    glow.rotation.x = -0.3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(g, [0.08, 0.03, 0.07], 0xffffff, [-0.12 + i * 0.12, 0.31, 0.0 + j * 0.09]);
  },
  cashier: (g) => {
    cyl(g, 0.1, 0.1, 0.75, 0x37474f, [-0.12, 0, 0]);
    cyl(g, 0.1, 0.1, 0.75, 0x37474f, [0.12, 0, 0]);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.4, 6, 16), mat(0xe53935));
    torso.position.set(0, 1.05, 0);
    g.add(torso);
    box(g, [0.3, 0.3, 0.02], 0xffffff, [0, 0.85, 0.28]); // apron pocket
    ball(g, 0.25, SKIN, [0, 1.62, 0]);
    ball(g, 0.27, 0x5d4037, [0, 1.7, -0.05], [1, 0.8, 1]);
    cyl(g, 0.28, 0.28, 0.08, 0xe53935, [0, 1.8, 0]); // cap
    for (const s of [-1, 1]) {
      ball(g, 0.03, 0x222222, [s * 0.08, 1.65, 0.23]);
      const arm = cyl(g, 0.07, 0.07, 0.55, 0xe53935, [0, 0, 0]);
      arm.position.set(s * 0.34, 1.05, 0.08);
      arm.rotation.x = -0.5;
      ball(g, 0.08, SKIN, [s * 0.34, 0.82, 0.25]);
    }
    arc(g, 0.08, 0.02, Math.PI, 0xc62828, [0, 1.55, 0.22], [0, 0, Math.PI]);
  },
  shoppingCart: (g) => {
    const blue = 0x1e88e5;
    box(g, [0.7, 0.05, 1.1], blue, [0, 0.45, 0]);
    box(g, [0.7, 0.5, 0.04], blue, [0, 0.5, -0.53]);
    box(g, [0.7, 0.5, 0.04], blue, [0, 0.5, 0.53]);
    for (const x of [-0.35, 0.35]) box(g, [0.04, 0.5, 1.1], blue, [x, 0.5, 0]);
    const handle = cyl(g, 0.035, 0.035, 0.8, 0xe53935, [0, 0, 0]);
    handle.position.set(0, 1.08, 0.64);
    handle.rotation.z = Math.PI / 2;
    for (const x of [-0.3, 0.3]) box(g, [0.04, 0.6, 0.04], 0x90a4ae, [x, 0.5, 0.6]);
    for (const x of [-0.28, 0.28])
      for (const z of [-0.45, 0.45]) {
        box(g, [0.04, 0.4, 0.04], 0x90a4ae, [x, 0.06, z]);
        const w = cyl(g, 0.06, 0.06, 0.04, 0x212121, [0, 0, 0]);
        w.rotation.z = Math.PI / 2;
        w.position.set(x, 0.06, z);
      }
  },
} satisfies Record<string, (g: THREE.Group) => void>;

export function buildProduce(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xe8eee0, 0xfff3e0);
  box(root, [5.2, 0.12, 0.05], 0x66bb6a, [0.3, 2.2, -2.48]); // green stripe on the wall

  // Long stand along the back wall with four crates.
  box(root, [5.0, 0.75, 0.95], WOOD, [0.3, 0, -2.0]);
  const backCrates: [string, number][] = [["apple", -1.6], ["orange", -0.4], ["banana", 0.8], ["grapes", 2.0]];
  for (const [, x] of backCrates) crate(root, [1.1, 0.8], [x, 0.75, -2.0]);
  thing(root, "apple", ART.apple, [-1.6, 0.83, -2.0]);
  thing(root, "orange", ART.orange, [-0.4, 0.83, -2.0]);
  thing(root, "banana", ART.banana, [0.8, 0.83, -2.0]);
  thing(root, "grapes", (g) => {
    for (const cx of [-0.25, 0.25]) {
      for (let row = 0; row < 4; row++) {
        const n = 4 - row;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 2; j++) ball(g, 0.055, 0x7b1fa2, [cx + (i - (n - 1) / 2) * 0.1, 0.06 + j * 0.08, (row - 1.5) * 0.1 + j * 0.03]);
      }
      cyl(g, 0.012, 0.012, 0.1, 0x6d4c41, [cx, 0.12, -0.22]);
    }
  }, [2.0, 0.83, -2.0]);

  // Stand along the left wall: carrots, tomatoes, cabbages.
  box(root, [0.95, 0.75, 3.6], WOOD, [-2.45, 0, 0.1]);
  for (const z of [-1.0, 0.2, 1.4]) crate(root, [0.8, 1.1], [-2.45, 0.75, z]);
  thing(root, "carrot", ART.carrot, [-2.45, 0.83, -1.0]);
  thing(root, "tomato", ART.tomato, [-2.45, 0.83, 0.2]);
  thing(root, "cabbage", (g) => {
    for (const [x, z] of [[-0.18, -0.25], [0.18, 0.0], [-0.15, 0.28]]) {
      ball(g, 0.2, 0x9ccc65, [x, 0.2, z]);
      ball(g, 0.22, 0x7cb342, [x, 0.17, z], [1.05, 0.75, 1.05]);
    }
  }, [-2.45, 0.83, 1.4]);

  // Watermelons in a low crate on the floor.
  crate(root, [1.4, 1.0], [1.6, 0, 1.2]);
  thing(root, "watermelon", ART.watermelon, [1.6, 0.08, 1.2]);

  return finish(root);
}

export function buildFood(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xeceff1, 0xe3f2fd);

  // Fridge cabinet along the back wall (not a word): back, sides, shelves.
  const fx = 0.5;
  box(root, [3.6, 2.1, 0.06], 0xffffff, [fx, 0, -2.42]);
  for (const s of [-1.8, 1.8]) box(root, [0.08, 2.1, 0.8], 0xb0bec5, [fx + s, 0, -2.05]);
  box(root, [3.68, 0.15, 0.85], 0x90caf9, [fx, 2.1, -2.05]);
  box(root, [3.6, 0.55, 0.8], 0xb0bec5, [fx, 0, -2.05]);
  for (const y of [0.55, 1.25]) box(root, [3.6, 0.05, 0.75], 0xeceff1, [fx, y, -2.05]);

  thing(root, "milk", ART.milk, [fx - 1.45, 1.3, -2.0]);
  thing(root, "juice", ART.juice, [fx + 0.75, 1.3, -2.0]);
  thing(root, "cheese", ART.cheese, [fx - 1.1, 0.6, -2.05]);
  thing(root, "eggs", ART.eggs, [fx + 0.9, 0.6, -2.0]);

  // Bread and cookies on a wooden rack along the left wall.
  box(root, [0.7, 0.06, 3.2], WOOD, [-2.62, 0.5, 0.1]);
  box(root, [0.7, 0.06, 3.2], WOOD, [-2.62, 1.2, 0.1]);
  box(root, [0.7, 0.5, 3.2], DARK_WOOD, [-2.62, 0, 0.1]);
  for (const z of [-1.5, 1.7]) box(root, [0.7, 1.26, 0.06], DARK_WOOD, [-2.62, 0, z]);
  thing(root, "bread", ART.bread, [-2.6, 1.26, 0.1]);
  thing(root, "cookies", ART.cookies, [-2.55, 0.56, 0.1]);

  // Freezer chest with ice creams.
  box(root, [1.6, 0.8, 0.9], 0x81d4fa, [1.4, 0, 1.0]);
  box(root, [1.45, 0.02, 0.75], 0xe1f5fe, [1.4, 0.8, 1.0]);
  thing(root, "ice-cream", (g) => {
    const scoops = [0xf48fb1, 0x8d6e63, 0xfff59d, 0xa5d6a7];
    scoops.forEach((c, i) => {
      const x = -0.5 + i * 0.33;
      cone(g, 0.08, 0.3, 0xd7a35f, [x, 0.17, 0], [Math.PI, 0, 0]);
      ball(g, 0.1, c, [x, 0.36, 0]);
    });
    for (let i = 0; i < 3; i++) cyl(g, 0.13, 0.11, 0.16, WHITE, [-0.4 + i * 0.4, 0, 0.25]);
  }, [1.4, 0.82, 0.95]);

  // Fish on ice at the fish counter.
  box(root, [1.5, 0.75, 0.8], WHITE, [-0.6, 0, 1.4]);
  box(root, [1.4, 0.06, 0.7], 0xe1f5fe, [-0.6, 0.75, 1.4]);
  thing(root, "fish", (g) => {
    for (let i = 0; i < 3; i++) {
      const z = -0.2 + i * 0.2;
      ball(g, 0.12, [0x90a4ae, 0xff8a65, 0x78909c][i], [0, 0.08, z], [2.4, 0.7, 0.9]);
      cone(g, 0.1, 0.16, [0x90a4ae, 0xff8a65, 0x78909c][i], [0.34, 0.08, z], [0, 0, -Math.PI / 2]).scale.z = 0.3;
      ball(g, 0.022, 0x222222, [-0.2, 0.12, z + 0.06]);
    }
  }, [-0.6, 0.8, 1.4]);

  return finish(root);
}

export function buildToys(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xfff8e1, 0xe8eaf6);
  // Shelf unit along the back wall (not a word).
  box(root, [4.4, 0.06, 0.6], WOOD, [0.6, 0.0, -2.2]);
  for (const y of [0.7, 1.45]) box(root, [4.4, 0.06, 0.6], WOOD, [0.6, y, -2.2]);
  for (const x of [-1.6, 2.8]) box(root, [0.08, 2.1, 0.6], DARK_WOOD, [x, 0, -2.2]);
  box(root, [4.4, 0.06, 0.6], WOOD, [0.6, 2.1, -2.2]);

  thing(root, "doll", (g) => {
    cone(g, 0.22, 0.45, 0xf06292, [0, 0.27, 0]);
    ball(g, 0.15, SKIN, [0, 0.62, 0]);
    ball(g, 0.17, 0xfdd835, [0, 0.66, -0.03], [1, 1, 0.9]);
    for (const s of [-1, 1]) {
      ball(g, 0.025, 0x222222, [s * 0.05, 0.64, 0.13]);
      cyl(g, 0.03, 0.03, 0.25, SKIN, [s * 0.16, 0.25, 0]).rotation.z = s * 0.3;
      cyl(g, 0.035, 0.035, 0.1, SKIN, [s * 0.08, 0, 0]);
    }
    ball(g, 0.03, 0xe57373, [0, 0.57, 0.14], [1.4, 0.6, 1]);
  }, [-0.9, 1.51, -2.15]);
  thing(root, "robot", (g) => {
    box(g, [0.36, 0.38, 0.26], 0x90a4ae, [0, 0.18, 0]);
    box(g, [0.28, 0.24, 0.24], 0xb0bec5, [0, 0.6, 0]);
    for (const s of [-1, 1]) {
      ball(g, 0.04, 0x29b6f6, [s * 0.07, 0.74, 0.12]);
      box(g, [0.09, 0.3, 0.09], 0x78909c, [s * 0.24, 0.25, 0]);
      box(g, [0.1, 0.18, 0.1], 0x607d8b, [s * 0.09, 0, 0]);
    }
    box(g, [0.14, 0.03, 0.02], 0x263238, [0, 0.63, 0.12]);
    cyl(g, 0.01, 0.01, 0.12, 0x263238, [0, 0.84, 0]);
    ball(g, 0.04, 0xef5350, [0, 0.98, 0]);
    box(g, [0.14, 0.1, 0.02], 0xffca28, [0, 0.32, 0.13]);
  }, [1.6, 1.51, -2.15]);
  thing(root, "toy-car", (g) => {
    box(g, [0.75, 0.2, 0.36], 0xe53935, [0, 0.08, 0]);
    box(g, [0.4, 0.18, 0.32], 0xffcdd2, [-0.05, 0.28, 0]);
    for (const x of [-0.24, 0.24])
      for (const z of [-0.19, 0.19]) {
        const w = cyl(g, 0.09, 0.09, 0.06, 0x212121, [0, 0, 0]);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, 0.09, z);
      }
  }, [-0.7, 0.76, -2.15]);
  thing(root, "blocks", (g) => {
    const colors = [0xef5350, 0x42a5f5, 0x66bb6a, 0xffca28, 0xab47bc, 0xff7043];
    const spots: V3[] = [[-0.2, 0, 0], [0.05, 0, 0], [0.3, 0, 0], [-0.08, 0.24, 0], [0.17, 0.24, 0], [0.05, 0.48, 0]];
    spots.forEach((p, i) => box(g, [0.22, 0.22, 0.22], colors[i], p, (i % 3) * 0.15));
  }, [1.6, 0.76, -2.15]);

  // A kite on the left wall.
  thing(root, "kite", (g) => {
    const diamond = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), mat(0x26c6da, { side: THREE.DoubleSide }));
    diamond.rotation.z = Math.PI / 4;
    diamond.scale.set(0.8, 1.2, 1);
    g.add(diamond);
    box(g, [0.02, 1.2, 0.02], DARK_WOOD, [0, -0.6, 0.01]);
    box(g, [0.85, 0.02, 0.02], DARK_WOOD, [0, 0, 0.01]);
    for (let i = 0; i < 4; i++) {
      ball(g, 0.05, [0xef5350, 0xffca28, 0x66bb6a, 0xab47bc][i], [0.05 * (i % 2 ? 1 : -1), -0.75 - i * 0.2, 0.02], [1.6, 0.6, 0.4]);
    }
    cyl(g, 0.006, 0.006, 0.85, 0x555555, [0, -1.45, 0.01]);
  }, [-2.95, 1.9, -0.6], Math.PI / 2);

  // Balloons floating, tied to a little weight.
  thing(root, "balloon", (g) => {
    const colors = [0xef5350, 0x42a5f5, 0xffca28];
    const tops: V3[] = [[-0.25, 2.0, 0], [0.2, 2.2, -0.1], [0.05, 1.8, 0.25]];
    tops.forEach((p, i) => {
      ball(g, 0.24, colors[i], p, [1, 1.2, 1]);
      const from = new THREE.Vector3(...p).add(new THREE.Vector3(0, -0.29, 0));
      const to = new THREE.Vector3(0, 0.12, 0);
      const len = from.distanceTo(to);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 6), mat(0x666666));
      str.position.copy(from).add(to).multiplyScalar(0.5);
      str.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      g.add(str);
    });
    cyl(g, 0.1, 0.12, 0.12, 0xab47bc, [0, 0, 0]);
  }, [2.2, 0, 1.2]);

  thing(root, "ball", (g) => {
    ball(g, 0.38, 0x42a5f5, [0, 0.38, 0]);
    arc(g, 0.383, 0.05, Math.PI * 2, 0xffffff, [0, 0.38, 0], [0, 0, 0]);
    arc(g, 0.383, 0.05, Math.PI * 2, 0xffeb3b, [0, 0.38, 0], [0, Math.PI / 2, 0]);
  }, [0.2, 0, 1.0]);

  // Play mat.
  box(root, [2.0, 0.02, 1.4], 0xc5e1a5, [0.3, 0, 0.9]);

  return finish(root);
}

export function buildCheckout(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xf5f5f5, 0xfff8e1);
  box(root, [3.0, 0.5, 0.05], 0xef6c00, [1.2, 2.2, -2.48]); // shop sign

  // Checkout counter (not a word) with a moving belt.
  box(root, [1.0, 0.9, 2.8], 0x5c6bc0, [0.8, 0, -0.5]);
  box(root, [0.75, 0.04, 1.8], 0x37474f, [0.8, 0.9, -0.05]);

  thing(root, "cash-register", ART.cashRegister, [0.8, 0.9, -1.5]);

  thing(root, "cashier", ART.cashier, [1.75, 0, -1.2], -Math.PI / 3);

  thing(root, "money", (g) => {
    for (let i = 0; i < 3; i++) box(g, [0.36, 0.015, 0.18], 0x66bb6a, [0, i * 0.016, i * 0.03], i * 0.2);
    for (let i = 0; i < 4; i++) cyl(g, 0.06, 0.06, 0.025, 0xffca28, [0.05 + (i % 2) * 0.13, 0, 0.22 + Math.floor(i / 2) * 0.13]);
  }, [0.8, 0.94, -0.9]);

  thing(root, "shopping-bag", (g) => {
    box(g, [0.45, 0.5, 0.3], 0xd7b48a, [0, 0, 0]);
    for (const z of [-0.08, 0.08]) arc(g, 0.11, 0.015, Math.PI, 0x8d6e63, [0, 0.5, z], [0, Math.PI / 2, 0]);
    ball(g, 0.08, 0x66bb6a, [-0.1, 0.55, 0], [1, 1.5, 1]);
    ball(g, 0.05, 0xd7a35f, [0.1, 0.6, 0.05], [1, 3, 1]);
  }, [0.8, 0.94, 0.55]);

  // Shopping cart with some shopping inside.
  const cart = thing(root, "shopping-cart", ART.shoppingCart, [-0.6, 0, 0.8], 0.3);
  // Some shopping already in the cart.
  ball(cart, 0.15, 0xfb8c00, [-0.15, 0.62, -0.2]);
  box(cart, [0.22, 0.35, 0.18], WHITE, [0.15, 0.48, 0.1]);
  ball(cart, 0.12, 0xe53935, [-0.1, 0.6, 0.25]);
  tagPart(cart, "shopping-cart");

  thing(root, "basket", (g) => {
    box(g, [0.6, 0.32, 0.42], 0xe53935, [0, 0, 0]);
    box(g, [0.52, 0.02, 0.34], 0xb71c1c, [0, 0.3, 0]);
    arc(g, 0.27, 0.02, Math.PI, 0x424242, [0, 0.32, 0], [0, 0, 0]);
  }, [-0.9, 0, -1.1], 0.4);

  // Escalator going up along the left wall.
  thing(root, "escalator", (g) => {
    const rise = 2.3;
    const run = 3.4;
    const steps = 12;
    for (let i = 0; i < steps; i++) box(g, [0.9, 0.12, run / steps], 0x9e9e9e, [0, (i * rise) / steps, run / 2 - (i + 0.5) * (run / steps)]);
    const angle = Math.atan2(rise, run);
    const len = Math.hypot(rise, run);
    for (const s of [-0.5, 0.5]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, len), mat(0xb3e5fc, { transparent: true, opacity: 0.7 }));
      side.position.set(s, rise / 2 + 0.3, 0);
      side.rotation.x = angle;
      g.add(side);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, len), mat(0x212121));
      rail.position.set(s, rise / 2 + 0.58, 0);
      rail.rotation.x = angle;
      g.add(rail);
    }
    box(g, [1.0, 0.12, 0.8], 0x757575, [0, rise, -run / 2 - 0.3]);
  }, [-2.4, 0, 0.6]);

  return finish(root);
}

export const MARKET_BUILDERS: Record<string, () => TapModel> = {
  produce: buildProduce,
  food: buildFood,
  toys: buildToys,
  checkout: buildCheckout,
};
