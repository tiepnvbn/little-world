import * as THREE from "three";
import type { TapModel } from "../TapScene";
import { ball, box, cyl, DARK_WOOD, finish, mat, thing, WHITE, WOOD, type V3 } from "../shapes";
import { arc, cone } from "../market/market";

/**
 * Three corners of a park (see `PARK` in words.ts): the pond, the flower
 * garden and a picnic on the grass. Open-air scenes: grass instead of a floor
 * and a few bushes along the back instead of walls (scene space: shapes.ts).
 */

function lawn(root: THREE.Object3D, grass = 0x9ccc65) {
  box(root, [6, 0.15, 5], grass, [0, -0.15, 0]);
  // Bushes along the back and the left side (not words).
  for (let i = 0; i < 7; i++) ball(root, 0.35 + (i % 2) * 0.08, 0x558b2f, [-2.7 + i * 0.9, 0.25, -2.3], [1.2, 0.9, 0.8]);
  for (let i = 0; i < 5; i++) ball(root, 0.33 + (i % 2) * 0.07, 0x689f38, [-2.75, 0.25, -1.4 + i * 0.9], [0.8, 0.9, 1.2]);
}

/** A flat disc lying on the ground. */
function disc(parent: THREE.Object3D, r: number, color: number, pos: V3, scaleZ = 1) {
  const m = cyl(parent, r, r, 0.02, color, pos, 40);
  m.scale.z = scaleZ;
  return m;
}

function wing(parent: THREE.Object3D, color: number, pos: V3, rotY: number, size: [number, number]) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mat(color, { side: THREE.DoubleSide }));
  m.scale.set(size[0], size[1], 1);
  m.rotation.set(-Math.PI / 2 + 0.3, rotY, 0);
  m.position.set(...pos);
  parent.add(m);
  return m;
}

export function buildPond(): TapModel {
  const root = new THREE.Group();
  lawn(root);
  // The water (not a word).
  disc(root, 1.9, 0x4fc3f7, [0.2, 0, -0.1], 0.75);
  disc(root, 1.7, 0x81d4fa, [0.2, 0.005, -0.1], 0.7);

  thing(root, "duck", (g) => {
    ball(g, 0.25, 0xfdd835, [0, 0.15, 0], [1.3, 0.8, 1]);
    ball(g, 0.16, 0xfdd835, [0.25, 0.42, 0]);
    cone(g, 0.06, 0.14, 0xff7043, [0.44, 0.4, 0], [0, 0, -Math.PI / 2]);
    for (const z of [-0.1, 0.1]) ball(g, 0.025, 0x212121, [0.33, 0.47, z]);
    ball(g, 0.12, 0xfbc02d, [-0.25, 0.25, 0], [1, 0.6, 0.8]); // tail
  }, [0.9, 0.02, 0.4], -0.6);

  thing(root, "boat", (g) => {
    box(g, [0.8, 0.22, 0.42], 0xef5350, [0, 0.1, 0]);
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.22, 3, 1, false, -Math.PI / 6, Math.PI * 2), mat(0xef5350));
    bow.position.set(0.4, 0.21, 0);
    bow.scale.set(1.4, 1, 1);
    g.add(bow);
    box(g, [0.82, 0.04, 0.44], WHITE, [0, 0.3, 0]);
    cyl(g, 0.02, 0.02, 0.8, DARK_WOOD, [0, 0.29, 0]);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 3), mat(WHITE));
    sail.position.set(0.12, 0.72, 0);
    sail.scale.set(0.8, 1, 0.1);
    g.add(sail);
  }, [-0.6, -0.05, -0.6], 0.3);

  thing(root, "bridge", (g) => {
    const deck = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 6, 20, Math.PI), mat(WOOD));
    deck.scale.set(1, 0.5, 6);
    g.add(deck);
    for (const z of [-0.35, 0.35]) {
      const rail = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 6, 20, Math.PI), mat(DARK_WOOD));
      rail.scale.set(1, 0.5, 1);
      rail.position.set(0, 0.3, z);
      g.add(rail);
      for (let i = 1; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        box(g, [0.04, 0.3, 0.04], DARK_WOOD, [Math.cos(a) * 0.9, Math.sin(a) * 0.45, z]);
      }
    }
  }, [1.1, 0, -1.5]);

  thing(root, "frog", (g) => {
    ball(g, 0.18, 0x43a047, [0, 0.14, 0], [1.1, 0.8, 1]);
    for (const z of [-0.08, 0.08]) {
      ball(g, 0.06, WHITE, [0.1, 0.3, z]);
      ball(g, 0.03, 0x212121, [0.15, 0.31, z]);
      ball(g, 0.07, 0x2e7d32, [0.05, 0.04, z * 2.4], [1.6, 0.5, 1]);
    }
    arc(g, 0.08, 0.012, Math.PI, 0x1b5e20, [0.17, 0.17, 0], [Math.PI / 2, Math.PI / 2, Math.PI]);
  }, [-1.3, 0.03, 0.6], 0.4);
  // The frog sits on a lily pad.
  disc(root, 0.32, 0x66bb6a, [-1.3, 0.012, 0.6]);

  thing(root, "lotus", (g) => {
    disc(g, 0.3, 0x388e3c, [0.25, 0, 0.1]);
    cyl(g, 0.015, 0.015, 0.4, 0x388e3c, [0, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const petal = ball(g, 0.1, i % 2 ? 0xf48fb1 : 0xf06292, [Math.cos(a) * 0.08, 0.5, Math.sin(a) * 0.08], [0.6, 1.3, 0.6]);
      petal.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
    ball(g, 0.05, 0xfdd835, [0, 0.52, 0]);
  }, [0.0, 0.01, 0.9]);

  thing(root, "turtle", (g) => {
    ball(g, 0.25, 0x6d4c41, [0, 0.12, 0], [1.2, 0.6, 1]);
    for (let i = 0; i < 5; i++) ball(g, 0.07, 0x8d6e63, [-0.12 + (i % 3) * 0.12, 0.25, (i < 3 ? -0.08 : 0.08)], [1, 0.4, 1]);
    ball(g, 0.09, 0x9ccc65, [0.33, 0.12, 0]);
    for (const z of [-0.06, 0.06]) ball(g, 0.015, 0x212121, [0.4, 0.15, z]);
    for (const x of [-0.18, 0.18]) for (const z of [-0.2, 0.2]) ball(g, 0.06, 0x9ccc65, [x, 0.04, z], [1.3, 0.6, 1]);
  }, [2.3, 0, 1.3], 0.8);

  thing(root, "rock", (g) => {
    ball(g, 0.3, 0x9e9e9e, [0, 0.12, 0], [1.3, 0.7, 1]);
    ball(g, 0.2, 0xbdbdbd, [0.35, 0.08, 0.2], [1.2, 0.7, 1]);
  }, [-1.9, 0, -0.9]);

  thing(root, "dragonfly", (g) => {
    const body = cyl(g, 0.02, 0.015, 0.5, 0x1e88e5, [0, 0, 0]);
    body.rotation.z = Math.PI / 2;
    body.position.set(0, 0, 0);
    ball(g, 0.05, 0x1565c0, [0.27, 0, 0]);
    for (const s of [-1, 1]) {
      wing(g, 0xb3e5fc, [0.1, 0.02, s * 0.2], 0, [0.07, 0.2]);
      wing(g, 0xb3e5fc, [0.0, 0.02, s * 0.18], 0, [0.06, 0.18]);
    }
  }, [-0.2, 1.0, 0.2], 0.5);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { frog: 1.6, dragonfly: 1.6, turtle: 1.3 });
}

export function buildGarden(): TapModel {
  const root = new THREE.Group();
  lawn(root, 0xaed581);
  // Paths (not words).
  box(root, [6, 0.02, 0.6], 0xe0c9a6, [0, 0, 0.3]);

  thing(root, "fountain", (g) => {
    cyl(g, 0.8, 0.85, 0.3, 0xcfd8dc, [0, 0, 0], 32);
    cyl(g, 0.7, 0.7, 0.02, 0x4fc3f7, [0, 0.28, 0], 32);
    cyl(g, 0.12, 0.15, 0.7, 0xb0bec5, [0, 0.3, 0]);
    cyl(g, 0.35, 0.2, 0.12, 0xcfd8dc, [0, 1.0, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const jet = arc(g, 0.25, 0.025, Math.PI / 2, 0x81d4fa, [Math.cos(a) * 0.25, 1.1, Math.sin(a) * 0.25], [0, -a, 0]);
      (jet.material as THREE.MeshLambertMaterial).transparent = true;
      (jet.material as THREE.MeshLambertMaterial).opacity = 0.8;
    }
    ball(g, 0.12, 0x81d4fa, [0, 1.25, 0]);
  }, [0.6, 0, -1.3]);

  thing(root, "flower", (g) => {
    const colors = [0xe53935, 0xfdd835, 0xab47bc, 0xff7043, 0xec407a];
    for (let k = 0; k < 5; k++) {
      const x = (k % 3) * 0.35 - 0.35;
      const z = Math.floor(k / 3) * 0.35;
      const h = 0.4 + (k % 2) * 0.15;
      cyl(g, 0.015, 0.015, h, 0x388e3c, [x, 0, z]);
      ball(g, 0.06, 0x43a047, [x + 0.06, h * 0.4, z], [1.4, 0.4, 0.8]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ball(g, 0.065, colors[k], [x + Math.cos(a) * 0.08, h, z + Math.sin(a) * 0.08], [1, 0.5, 1]);
      }
      ball(g, 0.04, k === 1 ? 0xff7043 : 0xfdd835, [x, h + 0.02, z]);
    }
  }, [-1.6, 0, -1.6]);

  // The butterfly and the bee fly in different parts of the garden, so each
  // is easy to see and tap on its own.
  thing(root, "butterfly", (g) => {
    ball(g, 0.17, 0x4e342e, [0, 0, 0], [0.32, 1, 0.32]);
    ball(g, 0.06, 0x4e342e, [0, 0.2, 0]);
    for (const s of [-1, 1]) {
      // Antennae with little knobs.
      const ant = cyl(g, 0.008, 0.008, 0.16, 0x4e342e, [0, 0, 0]);
      ant.position.set(s * 0.04, 0.3, 0);
      ant.rotation.z = -s * 0.45;
      ball(g, 0.022, 0x4e342e, [s * 0.08, 0.37, 0]);
      // Big upper wing and small lower wing, each with a lighter middle and a spot.
      const wingSet = (pos: V3, size: [number, number], tilt: number, outer: number, inner: number, spot: number) => {
        const w = new THREE.Group();
        w.position.set(...pos);
        w.rotation.set(0, s * 0.35, s * tilt);
        const layer = (r: [number, number], color: number, z: number, at: [number, number] = [0, 0]) => {
          const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mat(color, { side: THREE.DoubleSide }));
          m.scale.set(r[0], r[1], 1);
          m.position.set(at[0], at[1], z);
          w.add(m);
        };
        layer(size, outer, 0);
        layer([size[0] * 0.72, size[1] * 0.68], inner, 0.004);
        layer([size[0] * 0.28, size[1] * 0.28], spot, 0.008, [s * size[0] * 0.25, size[1] * 0.15]);
        g.add(w);
      };
      wingSet([s * 0.2, 0.09, 0], [0.22, 0.17], 0.45, 0x8e24aa, 0xce93d8, 0xfff176);
      wingSet([s * 0.14, -0.1, 0], [0.13, 0.11], -0.4, 0xd81b60, 0xf48fb1, 0xffffff);
    }
  }, [-1.5, 0.95, 1.5], 0.15);

  thing(root, "bee", (g) => {
    ball(g, 0.15, 0xffca28, [0, 0, 0], [1.35, 1, 1]);
    // Black stripes around the round yellow body.
    for (const [x, r] of [[0.02, 0.152], [-0.1, 0.132]] as const) {
      const stripe = cyl(g, r, r, 0.045, 0x212121, [0, 0, 0]);
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(x, 0, 0);
    }
    cone(g, 0.035, 0.09, 0x212121, [-0.24, 0, 0], [0, 0, Math.PI / 2]);
    // Head, big eyes and antennae, facing forward.
    ball(g, 0.1, 0x212121, [0.24, 0.03, 0]);
    for (const z of [-0.055, 0.055]) {
      ball(g, 0.035, WHITE, [0.3, 0.07, z]);
      ball(g, 0.018, 0x212121, [0.325, 0.075, z * 1.1]);
      const ant = cyl(g, 0.008, 0.008, 0.14, 0x212121, [0, 0, 0]);
      ant.position.set(0.27, 0.17, z);
      ant.rotation.z = -0.5;
      ball(g, 0.02, 0x212121, [0.31, 0.23, z]);
    }
    // Two clear wings standing up, with a blue rim so they show against the sky.
    for (const z of [-1, 1]) {
      const w = new THREE.Group();
      w.position.set(-0.02, 0.27, z * 0.07);
      w.rotation.set(-z * 0.45, 0, 0.25);
      const rim = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mat(0x64b5f6, { side: THREE.DoubleSide }));
      rim.scale.set(0.1, 0.17, 1);
      w.add(rim);
      const pane = new THREE.Mesh(new THREE.CircleGeometry(1, 28), mat(0xe3f2fd, { side: THREE.DoubleSide }));
      pane.scale.set(0.085, 0.15, 1);
      pane.position.z = z * 0.004;
      w.add(pane);
      g.add(w);
    }
  }, [0.3, 0.95, 0.9], -0.35);

  thing(root, "bird", (g) => {
    ball(g, 0.16, 0x42a5f5, [0, 0.16, 0], [1.3, 1, 1]);
    ball(g, 0.11, 0x42a5f5, [0.18, 0.32, 0]);
    cone(g, 0.03, 0.08, 0xffa000, [0.32, 0.32, 0], [0, 0, -Math.PI / 2]);
    for (const z of [-0.06, 0.06]) ball(g, 0.018, 0x212121, [0.25, 0.36, z]);
    ball(g, 0.12, 0x1e88e5, [-0.02, 0.2, 0], [1, 0.5, 1.3]);
    box(g, [0.18, 0.03, 0.1], 0x1e88e5, [-0.25, 0.2, 0], 0);
    for (const z of [-0.04, 0.04]) cyl(g, 0.008, 0.008, 0.08, 0xffa000, [0, 0, z]);
  }, [1.8, 0.31, -0.8], -0.6);
  // The bird stands on a little wooden post (not a word).
  cyl(root, 0.15, 0.15, 0.3, WOOD, [1.8, 0, -0.8]);

  thing(root, "snail", (g) => {
    ball(g, 0.08, 0xbcaaa4, [0, 0.05, 0], [3, 0.6, 1]);
    const shell = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.07, 10, 20), mat(0xa1887f));
    shell.position.set(-0.04, 0.2, 0);
    g.add(shell);
    ball(g, 0.07, 0x8d6e63, [-0.04, 0.2, 0]);
    for (const z of [-0.03, 0.03]) {
      cyl(g, 0.008, 0.008, 0.12, 0xbcaaa4, [0.2, 0.06, z]);
      ball(g, 0.018, 0x5d4037, [0.2, 0.19, z]);
    }
  }, [-0.4, 0.02, 1.2], 0.5);

  thing(root, "mushroom", (g) => {
    for (const [x, z, s] of [[0, 0, 1], [0.25, 0.15, 0.7]] as const) {
      cyl(g, 0.06 * s, 0.07 * s, 0.22 * s, 0xfff8e1, [x, 0, z]);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe53935));
      cap.position.set(x, 0.2 * s, z);
      g.add(cap);
      for (let i = 0; i < 3; i++) ball(g, 0.025 * s, WHITE, [x + (i - 1) * 0.07 * s, 0.33 * s, z + 0.06 * s]);
    }
  }, [-2.2, 0, 1.6]);

  thing(root, "watering-can", (g) => {
    cyl(g, 0.18, 0.2, 0.35, 0x26a69a, [0, 0, 0]);
    const spout = cyl(g, 0.03, 0.045, 0.45, 0x26a69a, [0, 0, 0]);
    spout.position.set(0.3, 0.32, 0);
    spout.rotation.z = -0.9;
    cyl(g, 0.06, 0.04, 0.05, 0x00897b, [0.47, 0.44, 0]).rotation.z = -0.9;
    arc(g, 0.15, 0.025, Math.PI, 0x00897b, [-0.05, 0.35, 0], [0, 0, 0]);
  }, [1.6, 0, 1.4], -0.4);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { butterfly: 1.8, bee: 2.0, bird: 1.5, snail: 1.7, mushroom: 1.6, flower: 1.3 });
}

export function buildPicnic(): TapModel {
  const root = new THREE.Group();
  lawn(root);

  // Picnic cloth with a checked pattern (not a word).
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(root, [0.45, 0.01, 0.45], (i + j) % 2 ? 0xef5350 : WHITE, [-1.0 + i * 0.45, 0, 0.1 + j * 0.45]);

  thing(root, "picnic-basket", (g) => {
    box(g, [0.6, 0.35, 0.4], 0xd7a35f, [0, 0, 0]);
    for (let i = 0; i < 4; i++) box(g, [0.61, 0.02, 0.41], 0xb07a3a, [0, 0.06 + i * 0.08, 0]);
    box(g, [0.62, 0.04, 0.42], 0xb07a3a, [0, 0.35, 0]);
    arc(g, 0.25, 0.025, Math.PI, 0x8d5a34, [0, 0.38, 0], [0, 0, 0]);
  }, [-0.9, 0.01, 0.3]);

  thing(root, "sandwich", (g) => {
    for (const [x, z] of [[0, 0], [0.3, 0.15]] as const) {
      const tri = (y: number, c: number, h: number) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, h, 3), mat(c));
        m.position.set(x, y, z);
        g.add(m);
      };
      tri(0.02, 0xf5deb3, 0.04);
      tri(0.055, 0x66bb6a, 0.02);
      tri(0.075, 0xffca28, 0.02);
      tri(0.105, 0xf5deb3, 0.04);
    }
  }, [-0.2, 0.01, 0.9]);

  thing(root, "dog", (g) => {
    const brown = 0xc68642;
    ball(g, 0.25, brown, [0, 0.4, 0], [1.4, 0.9, 0.9]);
    for (const x of [-0.2, 0.2]) for (const z of [-0.12, 0.12]) cyl(g, 0.06, 0.06, 0.3, brown, [x, 0, z]);
    ball(g, 0.2, brown, [0.38, 0.65, 0]);
    ball(g, 0.1, 0xf5d0a9, [0.54, 0.6, 0], [1.2, 0.8, 1]);
    ball(g, 0.04, 0x212121, [0.64, 0.63, 0]);
    for (const z of [-0.08, 0.08]) {
      ball(g, 0.03, 0x212121, [0.5, 0.72, z]);
      ball(g, 0.08, 0x8d5a34, [0.32, 0.72, z * 2.4], [0.5, 1.4, 0.6]);
    }
    const tail = cyl(g, 0.03, 0.04, 0.3, brown, [0, 0, 0]);
    tail.position.set(-0.38, 0.55, 0);
    tail.rotation.z = 0.7;
    cyl(g, 0.11, 0.11, 0.05, 0xe53935, [0.3, 0.52, 0]); // collar
  }, [1.3, 0, 1.0], -0.4);

  thing(root, "bicycle", (g) => {
    for (const x of [-0.45, 0.45]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24), mat(0x212121));
      w.position.set(x, 0.3, 0);
      g.add(w);
    }
    const frame = (a: V3, b: V3) => {
      const from = new THREE.Vector3(...a);
      const to = new THREE.Vector3(...b);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, from.distanceTo(to), 8), mat(0x1e88e5));
      m.position.copy(from).add(to).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      g.add(m);
    };
    frame([-0.45, 0.3, 0], [0, 0.3, 0]);
    frame([0, 0.3, 0], [-0.15, 0.65, 0]);
    frame([-0.45, 0.3, 0], [-0.15, 0.65, 0]);
    frame([-0.15, 0.65, 0], [0.35, 0.65, 0]);
    frame([0, 0.3, 0], [0.35, 0.65, 0]);
    frame([0.45, 0.3, 0], [0.35, 0.8, 0]);
    box(g, [0.25, 0.05, 0.12], 0x212121, [-0.15, 0.68, 0]);
    const bar = cyl(g, 0.025, 0.025, 0.4, 0x212121, [0, 0, 0]);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0.35, 0.82, 0);
    ball(g, 0.06, 0xbdbdbd, [0, 0.3, 0]);
  }, [1.2, 0, -1.4], -0.3);

  thing(root, "scooter", (g) => {
    box(g, [0.7, 0.05, 0.18], 0xec407a, [0, 0.08, 0]);
    for (const x of [-0.3, 0.3]) {
      const w = cyl(g, 0.07, 0.07, 0.05, 0x212121, [0, 0, 0]);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.07, 0);
    }
    const post = cyl(g, 0.025, 0.025, 0.8, 0xbdbdbd, [0, 0, 0]);
    post.position.set(0.33, 0.48, 0);
    post.rotation.z = 0.15;
    const bar = cyl(g, 0.025, 0.025, 0.4, 0xec407a, [0, 0, 0]);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0.27, 0.88, 0);
  }, [-0.2, 0, -1.4], 0.4);

  thing(root, "umbrella", (g) => {
    cyl(g, 0.025, 0.025, 1.7, WHITE, [0, 0, 0]);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 8), mat(0xffca28));
    top.position.set(0, 1.8, 0);
    g.add(top);
    for (let i = 0; i < 4; i++) {
      const stripe = new THREE.Mesh(new THREE.ConeGeometry(0.905, 0.405, 8, 1, true, (i * Math.PI) / 2, Math.PI / 4), mat(0x1e88e5, { side: THREE.DoubleSide }));
      stripe.position.set(0, 1.8, 0);
      g.add(stripe);
    }
  }, [-1.9, 0, 0.0]);

  thing(root, "sun", (g) => {
    const s = ball(g, 0.35, 0xffd54f, [0, 0, 0]);
    (s.material as THREE.MeshLambertMaterial).emissive.setHex(0x665500);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      cone(g, 0.07, 0.2, 0xffb300, [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], [0, 0, a - Math.PI / 2]);
    }
  }, [2.2, 2.2, -2.2]);

  thing(root, "cloud", (g) => {
    for (const [x, y, r] of [[-0.35, 0, 0.25], [0, 0.1, 0.32], [0.35, 0, 0.25], [0.15, -0.08, 0.22], [-0.15, -0.08, 0.22]] as const) ball(g, r, WHITE, [x, y, 0], [1, 0.8, 0.7]);
  }, [-0.6, 2.1, -2.2]);

  // Small things drawn bigger, so little ones can see and tap them.
  return finish(root, { sandwich: 1.6, "picnic-basket": 1.3 });
}

export const PARK_BUILDERS: Record<string, () => TapModel> = {
  pond: buildPond,
  garden: buildGarden,
  picnic: buildPicnic,
};
