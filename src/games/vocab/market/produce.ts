import * as THREE from "three";
import { mat, type V3 } from "../shapes";

/**
 * Fruit and vegetables drawn to be told apart at a glance by a toddler: each
 * one has the shape and the little details a picture book gives it (an
 * apple's dimple, stalk and leaf; a watermelon's stripes and its red slice
 * with black seeds; a tomato's green star). Each draws one piece around
 * `pos` (the bottom of the piece), `r` being its radius.
 */

function place(parent: THREE.Object3D, m: THREE.Mesh, pos: V3, rot: V3 = [0, 0, 0]) {
  m.position.set(...pos);
  m.rotation.set(...rot);
  parent.add(m);
  return m;
}

/** A round body from a side profile ([radius, height] pairs, bottom to top, in units of r). */
function lathe(parent: THREE.Object3D, profile: [number, number][], r: number, color: number, pos: V3, seg = 28) {
  const pts = profile.map(([x, y]) => new THREE.Vector2(x * r, y * r));
  return place(parent, new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat(color)), pos);
}

function leaf(parent: THREE.Object3D, len: number, color: number, pos: V3, rot: V3) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(len / 2, 12, 8), mat(color));
  m.scale.set(1, 0.18, 0.45);
  m.geometry.translate(len / 2, 0, 0);
  return place(parent, m, pos, rot);
}

function stalk(parent: THREE.Object3D, len: number, thick: number, color: number, pos: V3, tilt = 0.25) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(thick * 0.8, thick, len, 8), mat(color));
  m.geometry.translate(0, len / 2, 0);
  return place(parent, m, pos, [0, 0, tilt]);
}

// Apple: as tall as it is wide, broad shoulders narrowing to the bottom, a
// deep dimple on top with a long brown stalk and a big green leaf.
const APPLE: [number, number][] = [
  [0, 0.12], [0.22, 0.04], [0.45, 0.0], [0.68, 0.1], [0.86, 0.38], [0.98, 0.78], [1.0, 1.12], [0.94, 1.45], [0.76, 1.7], [0.5, 1.8], [0.28, 1.74], [0.1, 1.56], [0, 1.5],
];

export function apple(parent: THREE.Object3D, r: number, pos: V3, color = 0xe53935, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  lathe(g, APPLE, r, color, [0, 0, 0], 32);
  // A soft shine on the cheek, as in picture books.
  const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.25, 10, 8), mat(0xffffff, { transparent: true, opacity: 0.5 }));
  shine.scale.set(0.55, 1, 0.35);
  place(g, shine, [-r * 0.5, r * 1.2, r * 0.8]);
  shine.rotation.z = 0.4;
  stalk(g, r * 0.6, r * 0.09, 0x5d4037, [0, r * 1.5, 0], -0.25);
  leaf(g, r * 0.95, 0x43a047, [r * 0.1, r * 1.9, 0], [0, 0.5, 0.45]);
  parent.add(g);
  return g;
}

export function orange(parent: THREE.Object3D, r: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), mat(0xfb8c00, { flatShading: false }));
  body.scale.set(1, 0.94, 1);
  place(g, body, [0, r * 0.94, 0]);
  // Little green star where the stalk was, and a leaf.
  const star = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, r * 0.06, 5), mat(0x558b2f));
  place(g, star, [0, r * 1.86, 0]);
  leaf(g, r * 0.8, 0x43a047, [0, r * 1.86, 0], [0, -0.6, 0.35]);
  parent.add(g);
  return g;
}

export function tomato(parent: THREE.Object3D, r: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  const body = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat(0xe53935));
  body.scale.set(1.12, 0.82, 1.12);
  place(g, body, [0, r * 0.82, 0]);
  // The green star on top: five pointed leaves and a stub.
  for (let i = 0; i < 5; i++) leaf(g, r * 0.85, 0x1b5e20, [0, r * 1.62, 0], [0, (i * Math.PI * 2) / 5, 0.12]);
  stalk(g, r * 0.35, r * 0.1, 0x2e7d32, [0, r * 1.6, 0], 0.1);
  parent.add(g);
  return g;
}

/** Light green rind with the dark wavy stripes, running from end to end. */
let stripes: THREE.Texture | null = null;
function stripeTexture(): THREE.Texture | null {
  if (stripes) return stripes;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d");
  if (!x) return null;
  x.fillStyle = "#8bc34a";
  x.fillRect(0, 0, 256, 128);
  x.fillStyle = "#1b5e20";
  const bands = 9;
  for (let b = 0; b < bands; b++) {
    const cx = ((b + 0.5) * 256) / bands;
    x.beginPath();
    for (let v = 0; v <= 128; v += 4) x.lineTo(cx - 8 + Math.sin(v / 6 + b) * 4, v);
    for (let v = 128; v >= 0; v -= 4) x.lineTo(cx + 8 + Math.sin(v / 6 + b + 1) * 4, v);
    x.fill();
  }
  stripes = new THREE.CanvasTexture(c);
  stripes.colorSpace = THREE.SRGBColorSpace;
  return stripes;
}

/** A whole striped watermelon lying on its side, `r` its half-length. */
export function watermelon(parent: THREE.Object3D, r: number, pos: V3, turn = 0) {
  const tex = stripeTexture();
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), tex ? new THREE.MeshLambertMaterial({ map: tex }) : mat(0x2e7d32));
  // The texture's stripes run pole to pole: lay the poles along x.
  m.rotation.set(0, turn, Math.PI / 2);
  m.scale.set(0.78, 1, 0.78);
  m.position.set(pos[0], pos[1] + r * 0.74, pos[2]);
  parent.add(m);
  return m;
}

/**
 * Half a slice of watermelon standing on its cut edge, red side facing +z: green rind,
 * a white line, red flesh and black seeds, like the picture-book slice.
 */
export function melonSlice(parent: THREE.Object3D, r: number, pos: V3, turn = 0, thick = r * 0.35) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  // Half discs with the flat edge on top, the round rind at the bottom.
  const half = (rad: number, depth: number, color: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, depth, 32, 1, false, Math.PI / 2, Math.PI), mat(color));
    m.rotation.x = Math.PI / 2;
    g.add(m);
    return m;
  };
  half(r, thick, 0x2e7d32);
  half(r * 0.9, thick + 0.004, 0xf1f8e9);
  half(r * 0.82, thick + 0.008, 0xf44336);
  // Seeds on both faces, in a curved row.
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.2 + i * 0.15);
      const s = new THREE.Mesh(new THREE.SphereGeometry(r * 0.06, 8, 6), mat(0x212121));
      s.scale.set(0.7, 1.2, 0.4);
      s.position.set(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.5, side * (thick / 2 + 0.006));
      s.rotation.z = Math.cos(a) * 0.6;
      g.add(s);
    }
  parent.add(g);
  return g;
}

/** A bunch of bananas: curved fingers joined at a brown stalk. */
export function bananas(parent: THREE.Object3D, size: number, pos: V3, turn = 0, fingers = 4) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  for (let i = 0; i < fingers; i++) {
    const spread = (i - (fingers - 1) / 2) * 0.22;
    // A thick torus arc is a banana; pointy ends from scaling the tips.
    const b = new THREE.Mesh(new THREE.TorusGeometry(size, size * 0.2, 10, 20, 2.0), mat(i % 2 ? 0xffd54f : 0xffca28));
    b.rotation.set(Math.PI / 2 - 0.35, spread, -0.5);
    b.position.set(-size * 0.1, size * 0.25 + i * 0.012, size * 0.1);
    g.add(b);
    // Brown tip at the far end.
    const tip = new THREE.Mesh(new THREE.SphereGeometry(size * 0.12, 8, 6), mat(0x5d4037));
    const a = 2.0;
    const local = new THREE.Vector3(Math.cos(a) * size, Math.sin(a) * size, 0);
    tip.position.copy(local.applyEuler(b.rotation).add(b.position));
    g.add(tip);
  }
  // Stalk where the fingers meet.
  const st = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.12, size * 0.16, size * 0.4, 8), mat(0x8d6e63));
  const start = new THREE.Vector3(size, 0, 0).applyEuler(new THREE.Euler(Math.PI / 2 - 0.35, 0, -0.5));
  st.position.copy(start).add(new THREE.Vector3(-size * 0.1, size * 0.3, size * 0.1));
  st.rotation.z = 0.8;
  g.add(st);
  parent.add(g);
  return g;
}

/** A bunch of purple grapes hanging from a stalk, wide at the top. */
export function grapes(parent: THREE.Object3D, r: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  // Lying on its side: rows narrow from the stalk to the tip, along z.
  const rows = [4, 4, 3, 2, 1];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < (n > 1 ? 2 : 1); j++) {
        const x = (i - (n - 1) / 2) * r * 1.8;
        const y = r + j * r * 1.4;
        const z = (row - 2) * r * 1.6;
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(j ? 0x8e24aa : 0x6a1b9a));
        m.position.set(x + (j ? r * 0.5 : 0), y, z);
        g.add(m);
      }
  });
  stalk(g, r * 2.4, r * 0.25, 0x6d4c41, [0, r * 2.2, -r * 4.2], 0);
  g.children[g.children.length - 1].rotation.set(-1.0, 0, 0);
  leaf(g, r * 3, 0x43a047, [0, r * 2.6, -r * 4.4], [0, 1.2, 0.4]);
  parent.add(g);
  return g;
}

/** A wedge of cheese with holes, the cut face towards +z. */
export function cheeseWedge(parent: THREE.Object3D, size: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  const shape = new THREE.Shape();
  shape.moveTo(-size, 0);
  shape.lineTo(size, 0);
  shape.lineTo(size, size * 0.9);
  shape.lineTo(-size, 0);
  const holes: [number, number, number][] = [[0.45, 0.3, 0.16], [0.75, 0.62, 0.12], [0.1, 0.12, 0.08]];
  for (const [hx, hy, hr] of holes) {
    const h = new THREE.Path();
    h.absarc(hx * size, hy * size, hr * size, 0, Math.PI * 2, false);
    shape.holes.push(h);
  }
  const depth = size * 0.8;
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 16 });
  geo.translate(0, 0, -depth / 2);
  const body = new THREE.Mesh(geo, mat(0xffca28));
  g.add(body);
  // Darker insides of the holes, so they read as holes from any side.
  for (const [hx, hy, hr] of holes) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(hr * size, hr * size, depth * 0.98, 16, 1, true), mat(0xf9a825, { side: THREE.BackSide }));
    hole.rotation.x = Math.PI / 2;
    hole.position.set(hx * size, hy * size, 0);
    g.add(hole);
  }
  // Rind on the top slope.
  const len = Math.hypot(size * 2, size * 0.9);
  const rind = new THREE.Mesh(new THREE.BoxGeometry(len, size * 0.05, depth), mat(0xffb300));
  rind.position.set(0, size * 0.45 + size * 0.02, 0);
  rind.rotation.z = Math.atan2(size * 0.9, size * 2);
  g.add(rind);
  parent.add(g);
  return g;
}

/** A round green cabbage with leaves folding over it. */
export function cabbage(parent: THREE.Object3D, r: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  place(g, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(0xc5e1a5)), [0, r, 0]);
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 16, 10, 0, Math.PI * 0.75, 0, Math.PI * 0.75), mat(i % 2 ? 0x7cb342 : 0x8bc34a, { side: THREE.DoubleSide }));
    l.position.set(0, r * 0.95, 0);
    l.rotation.set(0.35, (i * Math.PI) / 3, 0);
    g.add(l);
  }
  parent.add(g);
  return g;
}

/** A carrot lying down: orange cone with rings and a green top, the tip towards +z. */
export function carrot(parent: THREE.Object3D, len: number, pos: V3, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = turn;
  const r = len * 0.16;
  const body = new THREE.Mesh(new THREE.ConeGeometry(r, len, 16), mat(0xff7043));
  body.rotation.x = Math.PI / 2;
  body.position.set(0, r, 0);
  g.add(body);
  for (let i = 1; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - i * 0.22), r * 0.04, 6, 16), mat(0xe64a19));
    ring.position.set(0, r, -len / 2 + i * len * 0.22);
    g.add(ring);
  }
  for (const a of [-0.5, 0, 0.5]) leaf(g, len * 0.5, 0x43a047, [0, r, -len / 2], [0, Math.PI / 2 + a, 0.3]);
  parent.add(g);
  return g;
}
