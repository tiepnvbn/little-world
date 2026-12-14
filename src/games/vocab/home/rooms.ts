import * as THREE from "three";
import { tagPart, taggedModel, type TapModel } from "../TapScene";

/**
 * Four cut-away rooms (a floor and two walls, like a dollhouse) built from
 * simple shapes, so they load instantly and work offline. Every object is a
 * group tagged with its word id (see `ROOMS` in words.ts).
 *
 * Room space: the floor is 6 wide (x -3..3) and 5 deep (z -2.5..2.5), its top
 * at y = 0; the back wall stands at z = -2.5 and the left wall at x = -3.
 */

type V3 = [number, number, number];

const mat = (color: number, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color, ...extra });

/** Box sitting on `pos` (pos is the centre of its bottom face). */
function box(parent: THREE.Object3D, size: V3, color: number, pos: V3, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat(color));
  m.position.set(pos[0], pos[1] + size[1] / 2, pos[2]);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

/** Upright cylinder sitting on `pos`. */
function cyl(parent: THREE.Object3D, rTop: number, rBottom: number, h: number, color: number, pos: V3, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat(color));
  m.position.set(pos[0], pos[1] + h / 2, pos[2]);
  parent.add(m);
  return m;
}

function ball(parent: THREE.Object3D, r: number, color: number, pos: V3, scale: V3 = [1, 1, 1]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color));
  m.position.set(...pos);
  m.scale.set(...scale);
  parent.add(m);
  return m;
}

/** A new group for one object, tagged once it is filled. */
function thing(root: THREE.Object3D, part: string, fill: (g: THREE.Group) => void, at: V3 = [0, 0, 0], rotY = 0) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = rotY;
  fill(g);
  root.add(tagPart(g, part));
  return g;
}

function shell(root: THREE.Object3D, floor: number, wall: number, trim = 0xffffff) {
  box(root, [6, 0.15, 5], floor, [0, -0.15, 0]);
  box(root, [6, 3.2, 0.12], wall, [0, -0.15, -2.56]);
  box(root, [0.12, 3.2, 5.12], wall, [-3.06, -0.15, -0.06]);
  // Skirting boards make the corners readable.
  box(root, [6, 0.14, 0.04], trim, [0, 0, -2.48]);
  box(root, [0.04, 0.14, 5], trim, [-2.98, 0, 0]);
}

/** Marker spot for each part: just above the top of its object. */
function finish(root: THREE.Group): TapModel {
  root.updateMatrixWorld(true);
  const boxes = new Map<string, THREE.Box3>();
  root.traverse((o) => {
    const part = o.userData.part as string | undefined;
    if (!part || !(o instanceof THREE.Mesh)) return;
    const b = new THREE.Box3().setFromObject(o);
    boxes.set(part, boxes.has(part) ? boxes.get(part)!.union(b) : b);
  });
  const anchors: TapModel["anchors"] = {};
  for (const [part, b] of boxes) {
    const c = b.getCenter(new THREE.Vector3());
    anchors[part] = { point: new THREE.Vector3(c.x, b.max.y + 0.05, c.z) };
  }
  return taggedModel(root, anchors);
}

// ---------------------------------------------------------------------------

const WOOD = 0xc58b4e;
const DARK_WOOD = 0x8d5a34;
const WHITE = 0xfafafa;
const GLASS = 0xbfe6ff;

function windowOnLeftWall(root: THREE.Group, z: number) {
  thing(root, "window", (g) => {
    box(g, [0.08, 1.3, 1.4], WHITE, [0, 0, 0]);
    box(g, [0.1, 1.1, 1.2], GLASS, [0.02, 0.1, 0]);
    box(g, [0.12, 1.1, 0.06], WHITE, [0.03, 0.1, 0]);
    box(g, [0.12, 0.06, 1.2], WHITE, [0.03, 0.62, 0]);
  }, [-2.98, 1.0, z]);
}

export function buildLivingRoom(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xe9c79a, 0xfff1d6);

  thing(root, "rug", (g) => {
    const m = cyl(g, 1.3, 1.3, 0.03, 0xf28c8c, [0, 0, 0], 40);
    m.scale.z = 0.7;
    const inner = cyl(g, 0.9, 0.9, 0.035, 0xffd1a6, [0, 0, 0], 40);
    inner.scale.z = 0.7;
  }, [0.3, 0, 0.3]);

  thing(root, "sofa", (g) => {
    const blue = 0x5aa9e6;
    box(g, [2.6, 0.45, 0.95], blue, [0, 0.05, 0]);
    box(g, [2.6, 0.75, 0.25], blue, [0, 0.4, -0.38]);
    box(g, [0.25, 0.7, 0.95], 0x4a95d0, [-1.3, 0.05, 0]);
    box(g, [0.25, 0.7, 0.95], 0x4a95d0, [1.3, 0.05, 0]);
    box(g, [1.15, 0.14, 0.7], 0x8cc6f2, [-0.6, 0.5, 0.08]);
    box(g, [1.15, 0.14, 0.7], 0x8cc6f2, [0.6, 0.5, 0.08]);
    for (const x of [-1.2, 1.2]) box(g, [0.12, 0.08, 0.12], DARK_WOOD, [x, -0.03, 0.35]);
  }, [0.4, 0.03, -1.9]);

  thing(root, "table", (g) => {
    box(g, [1.4, 0.1, 0.8], WOOD, [0, 0.42, 0]);
    for (const x of [-0.6, 0.6]) for (const z of [-0.32, 0.32]) box(g, [0.08, 0.42, 0.08], DARK_WOOD, [x, 0, z]);
  }, [0.4, 0.03, 0.3]);

  // TV cabinet (not a word) with the TV on top, against the left wall.
  box(root, [0.6, 0.5, 1.6], WOOD, [-2.6, 0, 1.0]);
  thing(root, "tv", (g) => {
    box(g, [0.12, 0.85, 1.45], 0x2b2b33, [0, 0.12, 0]);
    box(g, [0.13, 0.7, 1.3], 0x3f6fb5, [0.01, 0.2, 0]);
    box(g, [0.3, 0.12, 0.3], 0x2b2b33, [-0.05, 0, 0]);
  }, [-2.55, 0.5, 1.0]);

  thing(root, "lamp", (g) => {
    cyl(g, 0.25, 0.28, 0.06, 0x555555, [0, 0, 0]);
    cyl(g, 0.04, 0.04, 1.5, 0x777777, [0, 0.06, 0]);
    const shade = cyl(g, 0.22, 0.42, 0.5, 0xffd54f, [0, 1.45, 0]);
    (shade.material as THREE.MeshLambertMaterial).emissive.setHex(0x332200);
  }, [2.45, 0, -1.95]);

  thing(root, "clock", (g) => {
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 32), mat(0xff8a5b));
    face.rotation.x = Math.PI / 2;
    g.add(face);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.09, 32), mat(WHITE));
    dial.rotation.x = Math.PI / 2;
    g.add(dial);
    const hand1 = box(g, [0.04, 0.22, 0.02], 0x333333, [0, 0, 0.05]);
    hand1.position.y = 0.1;
    const hand2 = box(g, [0.17, 0.04, 0.02], 0x333333, [0, 0, 0.05]);
    hand2.position.set(0.08, 0, 0.05);
  }, [0.4, 2.3, -2.45]);

  windowOnLeftWall(root, -1.2);

  thing(root, "door", (g) => {
    box(g, [1.0, 2.15, 0.08], DARK_WOOD, [0, 0, 0]);
    box(g, [0.8, 0.8, 0.1], WOOD, [0, 1.15, 0]);
    box(g, [0.8, 0.8, 0.1], WOOD, [0, 0.2, 0]);
    ball(g, 0.06, 0xffc83d, [0.38, 1.05, 0.08]);
  }, [-1.95, 0, -2.45]);

  thing(root, "plant", (g) => {
    cyl(g, 0.3, 0.22, 0.5, 0xd9734e, [0, 0, 0]);
    cyl(g, 0.04, 0.04, 0.4, 0x4e7d3a, [0, 0.45, 0]);
    ball(g, 0.3, 0x58b368, [0, 1.0, 0]);
    ball(g, 0.24, 0x4ca25c, [-0.22, 0.85, 0.08]);
    ball(g, 0.24, 0x6cc47a, [0.2, 0.88, -0.05]);
  }, [2.4, 0, 1.6]);

  return finish(root);
}

export function buildBedroom(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xd9b48c, 0xe6e0ff);

  // Bed along the left wall: frame, mattress, headboard.
  thing(root, "bed", (g) => {
    box(g, [1.7, 0.35, 2.6], WOOD, [0, 0, 0]);
    box(g, [1.6, 0.22, 2.5], WHITE, [0, 0.35, 0]);
    box(g, [1.7, 1.2, 0.12], DARK_WOOD, [0, 0, -1.3]);
    box(g, [1.7, 0.6, 0.1], DARK_WOOD, [0, 0, 1.3]);
  }, [-2.05, 0, -1.1]);
  thing(root, "pillow", (g) => {
    ball(g, 0.4, 0xfff3b0, [0, 0, 0], [1.6, 0.4, 0.8]);
  }, [-2.05, 0.7, -2.0]);
  thing(root, "blanket", (g) => {
    box(g, [1.68, 0.1, 1.7], 0x9b7be5, [0, 0, 0]);
    box(g, [1.68, 0.12, 0.2], 0xb9a0f0, [0, 0, -0.85]);
    for (const x of [-0.86, 0.86]) box(g, [0.04, 0.4, 1.7], 0x9b7be5, [x, -0.3, 0]);
  }, [-2.05, 0.57, -0.5]);

  thing(root, "wardrobe", (g) => {
    box(g, [1.5, 2.4, 0.7], 0xe8a87c, [0, 0, 0]);
    box(g, [0.02, 2.2, 0.72], 0xb87c54, [0, 0.1, 0]);
    ball(g, 0.05, 0xffc83d, [-0.1, 1.2, 0.36]);
    ball(g, 0.05, 0xffc83d, [0.1, 1.2, 0.36]);
  }, [2.1, 0, -2.1]);

  thing(root, "bookshelf", (g) => {
    box(g, [1.3, 0.06, 0.4], WOOD, [0, 0, 0]);
    box(g, [1.3, 0.06, 0.4], WOOD, [0, 0.55, 0]);
    box(g, [1.3, 0.06, 0.4], WOOD, [0, 1.1, 0]);
    box(g, [1.3, 0.06, 0.4], WOOD, [0, 1.6, 0]);
    for (const x of [-0.65, 0.65]) box(g, [0.06, 1.66, 0.4], DARK_WOOD, [x, 0, 0]);
    box(g, [1.3, 1.66, 0.04], DARK_WOOD, [0, 0, -0.2]);
  }, [0.25, 0, -2.25]);
  thing(root, "book", (g) => {
    const colors = [0xe25555, 0x4d8df7, 0x3fb466, 0xf2b705, 0x9b5de5];
    colors.forEach((c, i) => box(g, [0.1, 0.42 - (i % 2) * 0.06, 0.3], c, [-0.5 + i * 0.12, 0.06, 0]));
    colors.slice(0, 4).forEach((c, i) => box(g, [0.1, 0.4 - (i % 3) * 0.05, 0.3], c, [0.15 + i * 0.12, 0.61, 0]));
  }, [0.25, 0, -2.25]);

  thing(root, "teddy-bear", (g) => {
    const brown = 0xb07a4f;
    ball(g, 0.32, brown, [0, 0.32, 0], [1, 1.1, 0.9]);
    ball(g, 0.18, 0xe8c39e, [0, 0.3, 0.24], [1, 1.2, 0.5]);
    ball(g, 0.26, brown, [0, 0.85, 0]);
    ball(g, 0.1, brown, [-0.2, 1.06, 0]);
    ball(g, 0.1, brown, [0.2, 1.06, 0]);
    ball(g, 0.1, 0xe8c39e, [0, 0.8, 0.22], [1, 0.8, 0.7]);
    ball(g, 0.035, 0x222222, [0, 0.84, 0.3]);
    ball(g, 0.03, 0x222222, [-0.09, 0.92, 0.23]);
    ball(g, 0.03, 0x222222, [0.09, 0.92, 0.23]);
    for (const s of [-1, 1]) {
      ball(g, 0.11, brown, [s * 0.32, 0.4, 0.06], [0.9, 1.4, 0.9]);
      ball(g, 0.12, brown, [s * 0.18, 0.08, 0.22], [1, 0.8, 1.3]);
    }
  }, [0.6, 0, 0.7], -0.3);

  thing(root, "toy-box", (g) => {
    box(g, [1.0, 0.6, 0.7], 0xe25555, [0, 0, 0]);
    box(g, [1.05, 0.55, 0.08], 0xf2b705, [0, 0.6, -0.37]).rotation.x = -0.25;
    ball(g, 0.18, 0x4d8df7, [-0.2, 0.7, 0.05]);
    box(g, [0.22, 0.22, 0.22], 0x3fb466, [0.25, 0.55, 0.05]);
  }, [2.1, 0, 1.3]);

  windowOnLeftWall(root, 1.3);

  return finish(root);
}

export function buildKitchen(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xf0f0f0, 0xd8f3e7);
  // Checkered tiles on the floor.
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) box(root, [1, 0.005, 1], 0xd6dde3, [-2.5 + i, 0, -2 + j]);

  thing(root, "fridge", (g) => {
    box(g, [1.0, 2.3, 0.85], 0xe3f2fd, [0, 0, 0]);
    box(g, [1.02, 0.03, 0.87], 0x9fb8c8, [0, 1.45, 0]);
    box(g, [0.05, 0.5, 0.06], 0x90a4ae, [0.38, 1.6, 0.44]);
    box(g, [0.05, 0.7, 0.06], 0x90a4ae, [0.38, 0.6, 0.44]);
  }, [-2.35, 0, -1.95]);

  // Kitchen counter (not a word) along the back wall.
  box(root, [3.9, 0.95, 0.85], 0xf6c28b, [0.65, 0, -2.05]);
  box(root, [3.95, 0.06, 0.9], 0xfafafa, [0.65, 0.95, -2.05]);
  thing(root, "sink", (g) => {
    box(g, [0.9, 0.06, 0.6], 0xb0bec5, [0, 0, 0]);
    box(g, [0.75, 0.04, 0.45], 0x78909c, [0, 0.03, 0]);
    cyl(g, 0.04, 0.04, 0.45, 0xb0bec5, [0, 0, -0.26]);
    const spout = box(g, [0.06, 0.06, 0.25], 0xb0bec5, [0, 0.42, -0.15]);
    spout.position.y = 0.45;
  }, [-0.4, 0.98, -2.05]);
  thing(root, "stove", (g) => {
    box(g, [1.1, 0.05, 0.75], 0x37474f, [0, 0, 0]);
    for (const x of [-0.26, 0.26]) for (const z of [-0.17, 0.17]) cyl(g, 0.14, 0.14, 0.02, 0x263238, [x, 0.05, z]);
    box(g, [1.0, 0.65, 0.04], 0x455a64, [0, -0.85, 0.44]);
    box(g, [0.7, 0.3, 0.05], 0x90a4ae, [0, -0.7, 0.45]);
  }, [1.6, 0.98, -2.05]);
  thing(root, "pot", (g) => {
    cyl(g, 0.24, 0.22, 0.3, 0xe57373, [0, 0, 0]);
    cyl(g, 0.25, 0.25, 0.03, 0xc75b5b, [0, 0.3, 0]);
    ball(g, 0.05, 0x333333, [0, 0.36, 0]);
    for (const s of [-1, 1]) box(g, [0.12, 0.05, 0.06], 0x333333, [s * 0.3, 0.2, 0]);
  }, [1.34, 1.05, -2.22]);

  // Round table with a plate, cup and spoon.
  const top = cyl(root, 0.85, 0.85, 0.08, WOOD, [0.3, 0.72, 0.7], 32);
  void top;
  cyl(root, 0.08, 0.1, 0.72, DARK_WOOD, [0.3, 0, 0.7]);
  cyl(root, 0.4, 0.4, 0.04, DARK_WOOD, [0.3, 0, 0.7]);
  thing(root, "plate", (g) => {
    cyl(g, 0.28, 0.2, 0.04, WHITE, [0, 0, 0], 32);
    cyl(g, 0.18, 0.18, 0.045, 0xe3f2fd, [0, 0, 0], 32);
  }, [0.1, 0.8, 0.75]);
  thing(root, "cup", (g) => {
    cyl(g, 0.1, 0.08, 0.22, 0x4d8df7, [0, 0, 0]);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 16), mat(0x4d8df7));
    handle.position.set(0.12, 0.11, 0);
    g.add(handle);
  }, [0.65, 0.8, 0.45]);
  thing(root, "spoon", (g) => {
    box(g, [0.04, 0.02, 0.3], 0xb0bec5, [0, 0, 0]);
    ball(g, 0.06, 0xb0bec5, [0, 0.02, -0.18], [0.9, 0.35, 1.3]);
  }, [0.5, 0.8, 0.95], 0.5);

  thing(root, "chair", (g) => {
    const c = 0x66bb6a;
    for (const ch of [
      { x: -0.9, z: 0.7, r: Math.PI / 2 },
      { x: 1.5, z: 0.7, r: -Math.PI / 2 },
    ]) {
      const one = new THREE.Group();
      one.position.set(ch.x, 0, ch.z);
      one.rotation.y = ch.r;
      box(one, [0.6, 0.08, 0.6], c, [0, 0.45, 0]);
      box(one, [0.6, 0.7, 0.08], c, [0, 0.5, -0.28]);
      for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) box(one, [0.06, 0.45, 0.06], 0x43a047, [x, 0, z]);
      g.add(one);
    }
  });

  windowOnLeftWall(root, 0.6);

  return finish(root);
}

export function buildBathroom(): TapModel {
  const root = new THREE.Group();
  shell(root, 0xcfe8f5, 0xfdf6e3);

  thing(root, "bathtub", (g) => {
    box(g, [1.5, 0.3, 2.4], WHITE, [0, 0, 0]);
    for (const x of [-0.68, 0.68]) box(g, [0.14, 0.75, 2.4], WHITE, [x, 0, 0]);
    for (const z of [-1.13, 1.13]) box(g, [1.5, 0.75, 0.14], WHITE, [0, 0, z]);
    box(g, [1.22, 0.25, 2.12], 0x81d4fa, [0, 0.3, 0]);
    cyl(g, 0.04, 0.04, 0.45, 0xb0bec5, [0, 0.75, -1.12]);
    box(g, [0.06, 0.06, 0.25], 0xb0bec5, [0, 1.17, -1.0]);
  }, [-2.2, 0, -1.2]);
  thing(root, "rubber-duck", (g) => {
    ball(g, 0.18, 0xffd54f, [0, 0.12, 0], [1.2, 0.8, 1]);
    ball(g, 0.12, 0xffd54f, [0.12, 0.3, 0]);
    ball(g, 0.05, 0xff9800, [0.24, 0.29, 0], [1.4, 0.6, 1]);
    ball(g, 0.02, 0x222222, [0.19, 0.35, 0.07]);
  }, [-2.1, 0.5, -0.6], -0.6).scale.setScalar(1.4);

  thing(root, "toilet", (g) => {
    box(g, [0.6, 0.7, 0.25], WHITE, [0, 0.4, -0.35]);
    cyl(g, 0.22, 0.18, 0.42, WHITE, [0, 0, 0.05]);
    const seat = cyl(g, 0.28, 0.28, 0.05, 0xe0e0e0, [0, 0.42, 0.08], 32);
    seat.scale.z = 1.2;
    box(g, [0.15, 0.04, 0.06], 0xb0bec5, [0.15, 1.1, -0.35]);
  }, [0.6, 0, -2.0]).scale.setScalar(1.3);

  // Washbasin (not a word) with the mirror, soap and toothbrush.
  cyl(root, 0.12, 0.16, 0.8, WHITE, [2.1, 0, -2.2]);
  box(root, [0.9, 0.18, 0.55], WHITE, [2.1, 0.8, -2.2]);
  thing(root, "mirror", (g) => {
    box(g, [0.85, 1.0, 0.06], 0xffb74d, [0, 0, 0]);
    const glass = box(g, [0.72, 0.87, 0.07], 0xd6f0ff, [0, 0.065, 0]);
    (glass.material as THREE.MeshLambertMaterial).emissive.setHex(0x1a2a33);
  }, [2.1, 1.35, -2.46]);
  thing(root, "soap", (g) => {
    ball(g, 0.12, 0xf48fb1, [0, 0.05, 0], [1.2, 0.5, 0.8]);
  }, [1.85, 0.98, -2.1]).scale.setScalar(1.4);
  thing(root, "toothbrush", (g) => {
    cyl(g, 0.07, 0.06, 0.18, 0x80cbc4, [0, 0, 0]);
    const handle = cyl(g, 0.02, 0.02, 0.36, 0x4d8df7, [0.02, 0.05, 0]);
    handle.rotation.z = -0.2;
    box(g, [0.05, 0.08, 0.05], WHITE, [0.06, 0.38, 0]);
  }, [2.4, 0.98, -2.15]).scale.setScalar(1.5);

  thing(root, "towel", (g) => {
    cyl(g, 0.03, 0.03, 0.9, 0xb0bec5, [0, 0, 0]).rotation.z = Math.PI / 2;
    box(g, [0.75, 0.95, 0.05], 0x66bb6a, [0, -0.95, 0.03]);
    box(g, [0.75, 0.08, 0.06], 0x43a047, [0, -0.85, 0.03]);
  }, [-0.6, 1.45, -2.44]);

  // Bath mat.
  box(root, [1.0, 0.02, 0.6], 0xffcc80, [-1.0, 0, 0.6]);

  return finish(root);
}

export const ROOM_BUILDERS: Record<string, () => TapModel> = {
  "living-room": buildLivingRoom,
  bedroom: buildBedroom,
  kitchen: buildKitchen,
  bathroom: buildBathroom,
};
