import * as THREE from "three";
import { tagPart, taggedModel, type TapModel } from "./TapScene";

/**
 * Building blocks for the 3D scenes (rooms, supermarket...): simple shapes,
 * a tagged group per word, and a cut-away "dollhouse" shell.
 *
 * Scene space: the floor is 6 wide (x -3..3) and 5 deep (z -2.5..2.5), its top
 * at y = 0; the back wall stands at z = -2.5 and the left wall at x = -3.
 */

export type V3 = [number, number, number];

export const mat = (color: number, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color, ...extra });

/** Box sitting on `pos` (pos is the centre of its bottom face). */
export function box(parent: THREE.Object3D, size: V3, color: number, pos: V3, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat(color));
  m.position.set(pos[0], pos[1] + size[1] / 2, pos[2]);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

/** Upright cylinder sitting on `pos`. */
export function cyl(parent: THREE.Object3D, rTop: number, rBottom: number, h: number, color: number, pos: V3, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat(color));
  m.position.set(pos[0], pos[1] + h / 2, pos[2]);
  parent.add(m);
  return m;
}

export function ball(parent: THREE.Object3D, r: number, color: number, pos: V3, scale: V3 = [1, 1, 1]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color));
  m.position.set(...pos);
  m.scale.set(...scale);
  parent.add(m);
  return m;
}

/** A new group for one object, tagged once it is filled. */
export function thing(root: THREE.Object3D, part: string, fill: (g: THREE.Group) => void, at: V3 = [0, 0, 0], rotY = 0) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = rotY;
  fill(g);
  root.add(tagPart(g, part));
  return g;
}

export function shell(root: THREE.Object3D, floor: number, wall: number, trim = 0xffffff) {
  box(root, [6, 0.15, 5], floor, [0, -0.15, 0]);
  box(root, [6, 3.2, 0.12], wall, [0, -0.15, -2.56]);
  box(root, [0.12, 3.2, 5.12], wall, [-3.06, -0.15, -0.06]);
  // Skirting boards make the corners readable.
  box(root, [6, 0.14, 0.04], trim, [0, 0, -2.48]);
  box(root, [0.04, 0.14, 5], trim, [-2.98, 0, 0]);
}

/**
 * Things smaller than this (model units) on at least two sides get an invisible,
 * bigger box around them, so a small finger still hits them.
 */
export const MIN_TAP: V3 = [0.75, 0.6, 0.75];

/**
 * Marker spot for each part: just above the top of its object. `grow` makes
 * small things bigger (scaled around where they stand, so they stay on their
 * shelf or table), so little children can see what they are.
 */
export function finish(root: THREE.Group, grow: Record<string, number> = {}): TapModel {
  for (const child of root.children) {
    const k = grow[child.userData.part as string];
    if (k) child.scale.multiplyScalar(k);
  }
  root.updateMatrixWorld(true);
  const boxes = new Map<string, THREE.Box3>();
  root.traverse((o) => {
    const part = o.userData.part as string | undefined;
    if (!part || !(o instanceof THREE.Mesh)) return;
    const b = new THREE.Box3().setFromObject(o);
    boxes.set(part, boxes.has(part) ? boxes.get(part)!.union(b) : b);
  });
  const anchors: TapModel["anchors"] = {};
  const volume = (b: THREE.Box3) => {
    const v = b.getSize(new THREE.Vector3());
    return v.x * v.y * v.z;
  };
  // How big each thing is, so a tap can tell a cup from the table under it (see pickHit).
  root.traverse((o) => {
    const b = boxes.get(o.userData.part as string);
    if (b) o.userData.size = volume(b);
  });
  for (const [part, b] of boxes) {
    const c = b.getCenter(new THREE.Vector3());
    anchors[part] = { point: new THREE.Vector3(c.x, b.max.y + 0.05, c.z) };
    const size = b.getSize(new THREE.Vector3());
    const big = [size.x >= MIN_TAP[0], size.y >= MIN_TAP[1], size.z >= MIN_TAP[2]].filter(Boolean).length;
    if (big >= 2) continue;
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(size.x + 0.1, MIN_TAP[0]), Math.max(size.y + 0.1, MIN_TAP[1]), Math.max(size.z + 0.1, MIN_TAP[2])),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.copy(c);
    hit.userData = { part, hitbox: true, size: volume(b) };
    root.add(hit);
  }
  return taggedModel(root, anchors);
}

export const WOOD = 0xc58b4e;
export const DARK_WOOD = 0x8d5a34;
export const WHITE = 0xfafafa;
export const GLASS = 0xbfe6ff;
