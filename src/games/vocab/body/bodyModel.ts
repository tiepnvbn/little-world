import * as THREE from "three";
import type { TapModel } from "../TapScene";

/**
 * A friendly cartoon child built from simple shapes (no model file, so it
 * loads instantly and works offline). Every mesh is tagged with the body part
 * it shows; a few big meshes (head, shirt, shorts) decide the part from where
 * they were tapped, e.g. the front of the head is the face, the back of the
 * shirt is the back.
 */

/** Decides the part from the tapped point, in the mesh's own coordinates. */
type PartAt = (local: THREE.Vector3) => string;

export interface BodyPartMesh extends THREE.Mesh {
  userData: { part?: string; partAt?: PartAt; glow?: boolean };
}

export type BodyModel = TapModel;

const SKIN = 0xffd2b0;
const CHEEK = 0xff9aa8;
const HAIR_DEFAULT = 0x6b4226;
const SHIRT_DEFAULT = 0x4d8df7;
const SHORTS_DEFAULT = 0xf2b705;
const DARK = 0x3a2a22;
const LIPS = 0xe2595f;

const HEAD_Y = 1.85;
const HEAD_R = 0.75;

/** How the child's character looks (role-play games); the body lesson uses the defaults. */
export interface BodyLook {
  shirt?: number;
  hair?: number;
  shorts?: number;
  /** Adds pigtails with bows. */
  pigtails?: boolean;
}

export function buildBody(look: BodyLook = {}): BodyModel {
  const SHIRT = look.shirt ?? SHIRT_DEFAULT;
  const HAIR = look.hair ?? HAIR_DEFAULT;
  const SHORTS = look.shorts ?? SHORTS_DEFAULT;
  const root = new THREE.Group();
  const targets: THREE.Mesh[] = [];
  const byPart = new Map<string, THREE.Mesh[]>();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const mat = (color: number, opts: THREE.MeshLambertMaterialParameters = {}) => {
    const m = new THREE.MeshLambertMaterial({ color, ...opts });
    materials.push(m);
    return m;
  };

  function add(
    geo: THREE.BufferGeometry,
    color: number,
    part: string | PartAt,
    pos: [number, number, number],
    opts: { scale?: [number, number, number]; rot?: [number, number, number]; side?: THREE.Side; parent?: THREE.Object3D } = {},
  ) {
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat(color, opts.side ? { side: opts.side } : {})) as BodyPartMesh;
    mesh.position.set(...pos);
    if (opts.scale) mesh.scale.set(...opts.scale);
    if (opts.rot) mesh.rotation.set(...opts.rot);
    if (typeof part === "string") {
      mesh.userData.part = part;
      byPart.set(part, [...(byPart.get(part) ?? []), mesh]);
    } else {
      mesh.userData.partAt = part;
    }
    (opts.parent ?? root).add(mesh);
    targets.push(mesh);
    return mesh;
  }

  /** A capsule from a to b (used for limbs, fingers, eyebrows). */
  function limb(a: THREE.Vector3, b: THREE.Vector3, r: number, color: number, part: string) {
    const len = a.distanceTo(b);
    const mesh = add(new THREE.CapsuleGeometry(r, len, 6, 14), color, part, [0, 0, 0]);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return mesh;
  }

  /** Point on the head's surface seen from the front at (x, y), pushed out by `out`. */
  const onHead = (x: number, y: number, out = 0) => {
    const dy = y - HEAD_Y;
    const z = Math.sqrt(Math.max(0, HEAD_R * HEAD_R - x * x - dy * dy));
    const n = new THREE.Vector3(x, dy, z).normalize();
    return new THREE.Vector3(x, y, z).addScaledVector(n, out);
  };
  /** Turns a flat feature so it lies on the head's surface. */
  const faceOut = (mesh: THREE.Mesh) => {
    const n = mesh.position.clone().sub(new THREE.Vector3(0, HEAD_Y, 0)).normalize();
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  };

  // ---- Head ----------------------------------------------------------------
  add(new THREE.SphereGeometry(HEAD_R, 40, 28), SKIN, (p) => (p.z > 0.32 && p.y < 0.38 ? "face" : "head"), [0, HEAD_Y, 0]);
  // Hair: a cap over the top and front fringe, and a longer piece over the back.
  add(new THREE.SphereGeometry(HEAD_R + 0.05, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.33), HAIR, "hair", [0, HEAD_Y + 0.02, 0], { side: THREE.DoubleSide });
  add(new THREE.SphereGeometry(HEAD_R + 0.05, 40, 20, Math.PI, Math.PI, 0, Math.PI * 0.62), HAIR, "hair", [0, HEAD_Y + 0.02, 0], { side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    // Side tufts over the temples so the hair reads as one shape.
    add(new THREE.SphereGeometry(0.22, 16, 12), HAIR, "hair", [s * 0.58, HEAD_Y + 0.42, 0.12], { scale: [1, 0.8, 1.1] });
    // Ears.
    add(new THREE.SphereGeometry(0.17, 16, 12), SKIN, "ear", [s * 0.74, HEAD_Y - 0.02, 0.02], { scale: [0.55, 1, 0.8] });
    // Eyes, with a white sparkle.
    const eye = add(new THREE.SphereGeometry(0.1, 18, 14), DARK, "eye", onHead(s * 0.26, HEAD_Y + 0.05, -0.02).toArray() as [number, number, number], { scale: [1, 1.25, 0.6] });
    faceOut(eye);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0xffffff));
    geometries.push(sparkle.geometry);
    sparkle.position.set(0.035, 0.04, 0.09);
    eye.add(sparkle);
    // Eyebrows.
    const browY = HEAD_Y + 0.27;
    limb(onHead(s * 0.36, browY - 0.03, 0.01), onHead(s * 0.16, browY, 0.01), 0.035, HAIR, "eyebrow");
    // Cheeks.
    const cheek = add(new THREE.CircleGeometry(0.12, 20), CHEEK, "cheek", onHead(s * 0.43, HEAD_Y - 0.2, 0.004).toArray() as [number, number, number]);
    faceOut(cheek);
  }
  if (look.pigtails) {
    for (const s of [-1, 1]) {
      add(new THREE.SphereGeometry(0.24, 16, 12), HAIR, "hair", [s * 0.82, HEAD_Y + 0.05, -0.25], { scale: [0.8, 1.2, 0.8] });
      add(new THREE.SphereGeometry(0.1, 12, 10), 0xff6fa8, "hair", [s * 0.72, HEAD_Y + 0.32, -0.2], { scale: [1.4, 0.8, 0.8] });
    }
  }
  const nose = add(new THREE.SphereGeometry(0.08, 16, 12), 0xffb892, "nose", onHead(0, HEAD_Y - 0.1, -0.02).toArray() as [number, number, number]);
  nose.scale.set(1.1, 0.9, 1);
  const mouth = add(new THREE.TorusGeometry(0.13, 0.035, 10, 24, Math.PI), LIPS, "mouth", onHead(0, HEAD_Y - 0.28, -0.01).toArray() as [number, number, number]);
  faceOut(mouth);
  mouth.rotateZ(Math.PI); // a smile

  // ---- Neck and body -------------------------------------------------------
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.35, 20), SKIN, "neck", [0, 1.08, 0]);
  // Shirt: front-top is the chest, front-bottom the tummy, the whole back is the back.
  add(new THREE.CapsuleGeometry(0.52, 0.55, 8, 28), SHIRT, (p) => (p.z < -0.12 ? "back" : p.y > 0.12 ? "chest" : "tummy"), [0, 0.3, 0], { scale: [1, 1, 0.78] });
  // Shorts: the back is the bottom, the front covers the top of the legs.
  add(new THREE.CylinderGeometry(0.5, 0.52, 0.45, 28), SHORTS, (p) => (p.z < -0.05 ? "bottom" : "leg"), [0, -0.35, 0], { scale: [1, 1, 0.8] });

  // ---- Arms ----------------------------------------------------------------
  for (const s of [-1, 1]) {
    const shoulder = new THREE.Vector3(s * 0.55, 0.7, 0);
    const elbow = new THREE.Vector3(s * 0.78, 0.18, 0.04);
    const wrist = new THREE.Vector3(s * 0.88, -0.3, 0.1);
    add(new THREE.SphereGeometry(0.2, 18, 14), SHIRT, "shoulder", shoulder.toArray() as [number, number, number]);
    limb(shoulder, elbow, 0.16, SHIRT, "arm"); // short sleeve
    limb(elbow, wrist, 0.13, SKIN, "arm");
    add(new THREE.SphereGeometry(0.15, 16, 12), SKIN, "elbow", elbow.toArray() as [number, number, number]);
    const hand = wrist.clone().add(new THREE.Vector3(s * 0.03, -0.13, 0.02));
    add(new THREE.SphereGeometry(0.16, 18, 14), SKIN, "hand", hand.toArray() as [number, number, number], { scale: [0.75, 1, 0.55] });
    // Four fingers pointing down, and a thumb to the front.
    for (let i = 0; i < 4; i++) {
      const z = 0.07 - i * 0.045;
      const a = hand.clone().add(new THREE.Vector3(s * 0.02, -0.1, z - 0.01));
      limb(a, a.clone().add(new THREE.Vector3(s * 0.01, -0.11 + Math.abs(i - 1.5) * 0.02, 0)), 0.024, SKIN, "finger");
    }
    const t0 = hand.clone().add(new THREE.Vector3(-s * 0.04, -0.02, 0.07));
    limb(t0, t0.clone().add(new THREE.Vector3(-s * 0.03, -0.07, 0.05)), 0.03, SKIN, "finger");
  }

  // ---- Legs ----------------------------------------------------------------
  for (const s of [-1, 1]) {
    const hip = new THREE.Vector3(s * 0.25, -0.5, 0);
    const knee = new THREE.Vector3(s * 0.26, -0.98, 0.02);
    const ankle = new THREE.Vector3(s * 0.27, -1.45, 0);
    limb(hip, knee, 0.17, SKIN, "leg");
    limb(knee, ankle, 0.15, SKIN, "leg");
    add(new THREE.SphereGeometry(0.18, 18, 14), SKIN, "knee", knee.clone().add(new THREE.Vector3(0, 0, 0.02)).toArray() as [number, number, number], { scale: [1, 1, 0.95] });
    add(new THREE.SphereGeometry(0.2, 20, 14), SKIN, "foot", [s * 0.28, -1.58, 0.1], { scale: [0.85, 0.55, 1.5] });
    // Five toes, the big toe on the inside.
    for (let i = 0; i < 5; i++) {
      const r = i === 0 ? 0.05 : 0.038;
      add(new THREE.SphereGeometry(r, 10, 8), SKIN, "toe", [s * (0.18 + i * 0.05), -1.6, 0.39 - i * 0.015]);
    }
  }

  // Soft shadow on the floor (not tappable).
  const shadowGeo = new THREE.CircleGeometry(0.9, 32);
  geometries.push(shadowGeo);
  const shadow = new THREE.Mesh(shadowGeo, mat(0x000000, { transparent: true, opacity: 0.12 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.69;
  root.add(shadow);

  const a = (x: number, y: number, z: number, yaw = 0) => ({ point: new THREE.Vector3(x, y, z), yaw });
  const anchors: BodyModel["anchors"] = {
    hair: a(0, HEAD_Y + 0.75, 0.1),
    head: a(0.5, HEAD_Y + 0.35, -0.4, -Math.PI / 4),
    face: a(0, HEAD_Y + 0.18, HEAD_R - 0.05),
    eye: a(0.26, HEAD_Y + 0.05, 0.7),
    eyebrow: a(0.26, HEAD_Y + 0.27, 0.68),
    ear: a(0.78, HEAD_Y, 0.02, Math.PI / 4),
    nose: a(0, HEAD_Y - 0.1, 0.8),
    mouth: a(0, HEAD_Y - 0.3, 0.7),
    cheek: a(0.43, HEAD_Y - 0.2, 0.6),
    neck: a(0, 1.05, 0.2),
    shoulder: a(0.6, 0.8, 0.1),
    arm: a(0.84, -0.05, 0.2),
    elbow: a(0.78, 0.18, 0.18),
    hand: a(0.92, -0.45, 0.15),
    finger: a(0.93, -0.62, 0.1),
    chest: a(0, 0.55, 0.42),
    tummy: a(0, 0.0, 0.42),
    back: a(0, 0.4, -0.42, Math.PI),
    bottom: a(0, -0.38, -0.43, Math.PI),
    leg: a(0.26, -1.2, 0.17),
    knee: a(0.26, -0.98, 0.2),
    foot: a(0.28, -1.55, 0.25),
    toe: a(0.3, -1.58, 0.42),
  };

  return {
    root,
    targets,
    anchors,
    partOf(hit) {
      const m = hit.object as BodyPartMesh;
      if (m.userData.part) return m.userData.part;
      if (m.userData.partAt) return m.userData.partAt(m.worldToLocal(hit.point.clone()));
      return null;
    },
    meshesOf: (part) => byPart.get(part) ?? [],
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
