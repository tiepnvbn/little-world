import * as THREE from "three";
import { armSkin, chubby, chubbyAt, headSkin, legSkin } from "@/games/vocab/body/bodyModel";
import { ball, carve, cutMesh, landOn, type PartAt, type Sdf, type V3 } from "@/games/vocab/body/sculpt";

/**
 * Toolkit for the dress-up figures: adds sculpted shapes and small plain ones
 * to a group, each tagged with what it shows. Sculpted shapes are worked out
 * once and kept without their colour, so changing clothes is quick and every
 * friend can share them.
 */

export type { V3, Sdf };
export const SIDES = [-1, 1];
export const WHITE = 0xffffff;

export const lighter = (c: number, t = 0.4) => new THREE.Color(c).lerp(new THREE.Color(WHITE), t).getHex();
export const darker = (c: number, t = 0.25) => new THREE.Color(c).lerp(new THREE.Color(0x000000), t).getHex();

/** The bare child, so clothes get darker where they meet the body. */
const limbs = chubby((x, y, z) => Math.min(armSkin(x, y, z), y < -0.3 ? legSkin(x, y, z) : Infinity));
export const child: Sdf = (x, y, z) => Math.min(y > 0.3 ? headSkin(x, y, z) : Infinity, y < 0.7 ? limbs(x, y, z) : Infinity);

const cache = new Map<string, Map<string, THREE.BufferGeometry>>();

export interface ClayOpts {
  /** Lowest y and z of the box around the shape, in the shape's own sizes. */
  min: [number, number];
  max: V3;
  cell: number;
  /** Drawn on the slim body (see bodyModel) and made chubby with it. */
  slim?: boolean;
  /** Left and right are the same (default); turn off for lopsided shapes. */
  mirror?: boolean;
  partAt?: PartAt;
  /** Tints spots of the shape: multiplies its colour. */
  tint?: (x: number, y: number, z: number) => V3;
  roughness?: number;
  /** Clothes rest on the body; hats and bags may skip that to be quicker. */
  alone?: boolean;
}

export interface PlainOpts {
  scale?: V3;
  rot?: V3;
  shine?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

export class Clay {
  readonly group = new THREE.Group();
  private count = 0;
  /** `key` names the shapes in the cache; `tag` is what tapping them says. */
  constructor(private key: string, private tag = key) {}

  sculpt(f: Sdf, color: number, o: ClayOpts) {
    const key = `${this.key}/${this.count++}`;
    let cuts = cache.get(key);
    if (!cuts) {
      const shape = o.slim ? chubby(f) : f;
      const [, minY, minZ] = o.slim ? chubbyAt(0, ...o.min) : [0, ...o.min];
      const { partAt, tint } = o;
      const { points, normals, colors, cuts: faces } = cutMesh(shape, {
        min: [minY, minZ],
        max: o.slim ? chubbyAt(...o.max) : o.max,
        cell: o.cell,
        mirror: o.mirror,
        whole: o.alone ? shape : (x, y, z) => Math.min(shape(x, y, z), child(x, y, z)),
        partAt: partAt ? (o.slim ? chubby(partAt) : partAt) : () => "",
        colorAt: tint ? (o.slim ? chubby(tint) : tint) : () => [1, 1, 1],
      });
      const position = new THREE.Float32BufferAttribute(points, 3);
      const normal = new THREE.Float32BufferAttribute(normals, 3);
      const colour = new THREE.BufferAttribute(colors, 3);
      cuts = new Map();
      for (const [part, index] of faces) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", position);
        geo.setAttribute("normal", normal);
        geo.setAttribute("color", colour);
        geo.setIndex(index);
        cuts.set(part, geo);
      }
      cache.set(key, cuts);
    }
    for (const [part, geo] of cuts) this.mesh(geo, part || this.tag, { color, vertexColors: true, roughness: o.roughness ?? 0.75 });
  }

  mesh(geo: THREE.BufferGeometry, part: string, opts: THREE.MeshStandardMaterialParameters) {
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.6, ...opts }));
    mesh.userData.part = part;
    this.group.add(mesh);
    return mesh;
  }

  plain(geo: THREE.BufferGeometry, color: number, pos: V3 | THREE.Vector3, { scale, rot, shine, opacity, side }: PlainOpts = {}) {
    const mesh = this.mesh(geo, this.tag, {
      color,
      roughness: shine ? 0.22 : 0.65,
      side: side ?? THREE.FrontSide,
      ...(opacity === undefined ? {} : { transparent: true, opacity, depthWrite: false }),
    });
    if (Array.isArray(pos)) mesh.position.set(...pos);
    else mesh.position.copy(pos);
    if (scale) mesh.scale.set(...scale);
    if (rot) mesh.rotation.set(...rot);
    return mesh;
  }

  bead(r: number, color: number, pos: V3 | THREE.Vector3, opts: PlainOpts = {}) {
    return this.plain(new THREE.SphereGeometry(r, 18, 14), color, pos, opts);
  }

  /** A rounded cord through the points. */
  cord(path: V3[], r: number, color: number, closed = false, shine = false) {
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), closed);
    return this.plain(new THREE.TubeGeometry(curve, path.length * 6, r, 10, closed), color, [0, 0, 0], { shine });
  }
}

/** The spot on `f` hit when coming from far away along `dir`, then `out` back towards where it came from. */
export function touch(f: Sdf, [x, y, z]: V3, dir: V3, out = 0): V3 {
  const [px, py, pz] = landOn(f, [x - dir[0] * 3, y - dir[1] * 3, z - dir[2] * 3], dir);
  return [px - dir[0] * out, py - dir[1] * out, pz - dir[2] * out];
}

/** `f` cut by `hole`, for openings. */
export const opened = (f: Sdf, hole: Sdf, soft = 0.02): Sdf => (x, y, z) => carve(f(x, y, z), hole(x, y, z), soft);
export { ball };
