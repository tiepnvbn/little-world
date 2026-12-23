import * as THREE from "three";
import { ball, landOn, mix, type Sdf, type V3 } from "./sculpt";

/**
 * The face the app's 3D children share ("Cơ thể của bé" and "Tủ đồ của bé"):
 * dot eyes with two sparkles, soft brows and an open smile, lying on the round
 * head. The child faces +z.
 */

export const HEAD: V3 = [0, 1.66, 0];
export const HEAD_R: V3 = [1, 0.93, 0.9];
/** Eyes, cheeks: x and y on the face. */
export const EYE = [0.36, 1.54];
export const CHEEK_AT = [0.63, 1.31];
export const NOSE_Y = 1.4;

const INK = 0x3f2a22;
const WHITE = 0xffffff;

export const headBall: Sdf = (x, y, z) => ball(x, y, z, HEAD, HEAD_R);

/** The spot on the face seen from the front at (x, y), pushed out by `out`. */
export function onFace(x: number, y: number, out: number) {
  const p = new THREE.Vector3(...landOn(headBall, [x, y, 1.2], [0, 0, -1]));
  return p.addScaledVector(p.clone().sub(new THREE.Vector3(...HEAD)).normalize(), out);
}

/** Adds one mesh to the figure and tags it with the part it shows. */
export type AddMesh = (geo: THREE.BufferGeometry, part: string, opts: THREE.MeshStandardMaterialParameters) => THREE.Mesh;

export function addFace(add: AddMesh, browColor: number, lashes = false) {
  for (const s of [-1, 1]) {
    const at = onFace(s * EYE[0], EYE[1], -0.012);
    const eye = new THREE.Object3D();
    eye.position.copy(at);
    eye.lookAt(at.clone().multiplyScalar(2).sub(new THREE.Vector3(...HEAD)).setY(at.y));
    const dot = (rx: number, ry: number, x: number, y: number, z: number, color: number) => {
      const m = add(new THREE.SphereGeometry(1, 28, 18), "eye", color === WHITE ? { color, emissive: 0xffffff } : { color, roughness: 0.3 });
      m.scale.set(rx, ry, color === WHITE ? 0.02 : 0.055);
      m.position.set(x, y, z).applyQuaternion(eye.quaternion).add(at);
      m.quaternion.copy(eye.quaternion);
    };
    dot(0.125, 0.162, 0, 0, 0, INK);
    dot(0.047, 0.05, 0.038, 0.064, 0.047, WHITE);
    dot(0.02, 0.021, -0.04, -0.06, 0.047, WHITE);

    if (lashes) {
      for (const [x0, y0, x1, y1] of [[0.455, 1.625, 0.545, 1.7], [0.475, 1.575, 0.58, 1.61]]) {
        const path = [0, 0.5, 1].map((t) => onFace(s * mix(x0, x1, t), mix(y0, y1, t) - 0.012 * Math.sin(Math.PI * t), 0.008));
        add(taper(path, 0.02, 12), "eye", { color: INK });
      }
    }

    const brow = [0, 1, 2, 3, 4].map((i) => onFace(s * mix(0.25, 0.49, i / 4), 1.83 + 0.045 * Math.sin((Math.PI * (i + 1)) / 5.5), 0.004));
    add(taper(brow, 0.024), "eyebrow", { color: browColor });
  }
  /** A patch on the face between two curves; u goes from -1 (left) to 1. */
  const patch = (half: number, top: (u: number) => number, bottom: (u: number) => number, out: number, color: number) => {
    const geo = new THREE.PlaneGeometry(1, 1, 24, 8);
    const pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const p = onFace(u * half, mix(bottom(u), top(u), pos.getY(i) + 0.5), out);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
    add(geo, "mouth", { color, roughness: 0.8 });
  };
  const round = (u: number) => Math.sqrt(Math.max(0, 1 - u * u));
  patch(0.215, (u) => 1.255 + 0.03 * u * u, (u) => 1.285 - 0.235 * round(u) ** 1.1, 0.008, 0xa8323e);
  patch(0.115, (u) => 1.075 + 0.05 * round(u), (u) => 1.09 - 0.022 * round(u), 0.013, 0xff8f8f);
}

/** A thin line through `path` that narrows at both ends. */
export function taper(path: THREE.Vector3[], radius: number, RINGS = 40) {
  const curve = new THREE.CatmullRomCurve3(path);
  const SIDES = 6;
  const geo = new THREE.TubeGeometry(curve, RINGS, radius, SIDES);
  const pos = geo.getAttribute("position");
  const p = new THREE.Vector3();
  for (let i = 0; i <= RINGS; i++) {
    const c = curve.getPointAt(i / RINGS);
    const k = 0.25 + 0.75 * Math.sqrt(Math.sin((Math.PI * i) / RINGS) + 1e-9);
    for (let j = 0; j <= SIDES; j++) {
      const n = i * (SIDES + 1) + j;
      p.fromBufferAttribute(pos, n).sub(c).multiplyScalar(k).add(c);
      pos.setXYZ(n, p.x, p.y, p.z);
    }
  }
  return geo;
}
