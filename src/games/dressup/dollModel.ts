import * as THREE from "three";
import type { TapModel } from "@/games/vocab/TapScene";
import { ITEM_BY_ID, itemColor, WARDROBE, type Friend, type Outfit, type Slot, type WearItem } from "./wardrobe";

/**
 * The dress-up friend, built from simple shapes like the "My Body" child (no
 * model files, works offline). The body stays; clothes and hair are rebuilt in
 * place when the outfit changes, so the figure keeps facing the same way.
 * Every mesh is tagged with what it shows: a wardrobe item id ("crown") or a
 * body part ("hand"), so tapping it says its name.
 */

const HEAD_Y = 1.85;
const HEAD_R = 0.75;
const WHITE = 0xffffff;
const VEST = 0xf4f1ec;

type V3 = [number, number, number];
interface AddOpts {
  scale?: V3;
  rot?: V3;
  side?: THREE.Side;
  shine?: boolean;
  opacity?: number;
}

/** Small toolkit that adds tagged meshes to one group. */
class Kit {
  readonly group = new THREE.Group();
  constructor(private tag: string) {}

  add(geo: THREE.BufferGeometry, color: number, pos: V3, opts: AddOpts = {}, part = this.tag) {
    const mat = opts.shine
      ? new THREE.MeshPhongMaterial({ color, shininess: 90, specular: 0xffffff, side: opts.side ?? THREE.FrontSide })
      : new THREE.MeshLambertMaterial({ color, side: opts.side ?? THREE.FrontSide });
    if (opts.opacity !== undefined) {
      mat.transparent = true;
      mat.opacity = opts.opacity;
      mat.depthWrite = false;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    if (opts.scale) mesh.scale.set(...opts.scale);
    if (opts.rot) mesh.rotation.set(...opts.rot);
    mesh.userData.part = part;
    this.group.add(mesh);
    return mesh;
  }

  /** A capsule from a to b. */
  limb(a: THREE.Vector3 | V3, b: THREE.Vector3 | V3, r: number, color: number, part = this.tag) {
    const va = Array.isArray(a) ? new THREE.Vector3(...a) : a;
    const vb = Array.isArray(b) ? new THREE.Vector3(...b) : b;
    const mesh = this.add(new THREE.CapsuleGeometry(r, va.distanceTo(vb), 6, 14), color, [0, 0, 0], {}, part);
    mesh.position.copy(va).add(vb).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return mesh;
  }

  sphere(r: number, color: number, pos: V3, opts: AddOpts = {}, part = this.tag) {
    return this.add(new THREE.SphereGeometry(r, 20, 14), color, pos, opts, part);
  }
}

/** Point on the head's surface seen from the front at (x, y), pushed out by `out`. */
function onHead(x: number, y: number, out = 0): THREE.Vector3 {
  const dy = y - HEAD_Y;
  const z = Math.sqrt(Math.max(0, HEAD_R * HEAD_R - x * x - dy * dy));
  const n = new THREE.Vector3(x, dy, z).normalize();
  return new THREE.Vector3(x, y, z).addScaledVector(n, out);
}
const faceOut = (mesh: THREE.Object3D) => {
  const n = mesh.position.clone().sub(new THREE.Vector3(0, HEAD_Y, 0)).normalize();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
};
const v = (p: THREE.Vector3) => p.toArray() as V3;

const SHOULDER = (s: number) => new THREE.Vector3(s * 0.55, 0.7, 0);
const ELBOW = (s: number) => new THREE.Vector3(s * 0.78, 0.18, 0.04);
const WRIST = (s: number) => new THREE.Vector3(s * 0.88, -0.3, 0.1);
const HIP = (s: number) => new THREE.Vector3(s * 0.25, -0.5, 0);
const KNEE = (s: number) => new THREE.Vector3(s * 0.26, -0.98, 0.02);
const ANKLE = (s: number) => new THREE.Vector3(s * 0.27, -1.45, 0);
const SIDES = [-1, 1];

// ---- The body ----------------------------------------------------------------

/**
 * A chibi look: the head (and everything worn on it) is drawn bigger around
 * the neck, and the body a little shorter and rounder. Shapes are made at the
 * plain sizes below, then placed with these two transforms.
 */
const NECK_Y = 1.1;
const HEAD_SCALE = 1.3;
const BODY_SCALE: V3 = [1.08, 0.84, 1.08];
const HEAD_SLOTS = new Set<Slot>(["hair", "hat", "glasses"]);

function toHead(o: THREE.Object3D) {
  o.scale.setScalar(HEAD_SCALE);
  o.position.set(0, NECK_Y * (1 - HEAD_SCALE), 0);
  return o;
}
function toBody(o: THREE.Object3D) {
  o.scale.set(...BODY_SCALE);
  o.position.set(0, NECK_Y * (1 - BODY_SCALE[1]), 0);
  return o;
}
/** Where a point of the plain-size shapes ends up on the figure. */
function placed(p: THREE.Vector3 | V3, onHead: boolean): THREE.Vector3 {
  const v0 = Array.isArray(p) ? new THREE.Vector3(...p) : p.clone();
  const scale = onHead ? new THREE.Vector3(HEAD_SCALE, HEAD_SCALE, HEAD_SCALE) : new THREE.Vector3(...BODY_SCALE);
  return v0.setY(v0.y - NECK_Y).multiply(scale).setY(v0.y + NECK_Y);
}

const EYE = 0x2b1d18;

function buildFace(k: Kit, f: Friend) {
  const S = f.skin;
  const head = k.add(new THREE.SphereGeometry(HEAD_R, 40, 28), S, [0, HEAD_Y, 0], {}, "head");
  head.userData.partAt = (p: THREE.Vector3) => (p.z > 0.32 && p.y < 0.38 ? "face" : "head");
  for (const s of SIDES) {
    k.add(new THREE.SphereGeometry(0.16, 16, 12), S, [s * 0.76, HEAD_Y - 0.06, 0.02], { scale: [0.55, 1, 0.8] }, "ear");
    // Big round eyes, set low on the face, each with two sparkles.
    const eye = k.add(new THREE.SphereGeometry(0.125, 22, 16), EYE, v(onHead(s * 0.27, HEAD_Y - 0.07, -0.035)), { scale: [1, 1.22, 0.5] }, "eye");
    faceOut(eye);
    for (const [r, x, y] of [
      [0.045, 0.035, 0.05],
      [0.022, -0.04, -0.055],
    ]) {
      const sparkle = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: WHITE }));
      sparkle.position.set(s * x, y, 0.11);
      sparkle.userData.part = "eye";
      eye.add(sparkle);
    }
    if (f.lashes) {
      for (const [dx, dy, len] of [
        [0.37, 0.03, 0.08],
        [0.35, 0.09, 0.07],
      ]) {
        const a = onHead(s * dx, HEAD_Y + dy - 0.07, -0.005);
        k.limb(a, onHead(s * (dx + len * 0.8), HEAD_Y + dy - 0.07 + len * 0.6, 0.0), 0.016, EYE, "eye");
      }
    }
    // Soft, thin brows that show the friend is happy.
    const browY = HEAD_Y + 0.17;
    k.limb(onHead(s * 0.37, browY - 0.01, 0.0), onHead(s * 0.27, browY + 0.025, 0.0), 0.018, darker(f.hairColor, 0.1), "eyebrow");
    k.limb(onHead(s * 0.27, browY + 0.025, 0.0), onHead(s * 0.17, browY + 0.0, 0.0), 0.018, darker(f.hairColor, 0.1), "eyebrow");
    const cheek = k.add(new THREE.CircleGeometry(0.13, 24), 0xff8fa3, v(onHead(s * 0.44, HEAD_Y - 0.23, 0.012)), { opacity: 0.5, scale: [1.15, 0.85, 1] }, "cheek");
    faceOut(cheek);
  }
  const nose = k.sphere(0.045, S, v(onHead(0, HEAD_Y - 0.18, -0.015)), { scale: [1.3, 0.9, 1] }, "nose");
  (nose.material as THREE.MeshLambertMaterial).color.setHex(S).multiplyScalar(0.9);
  // A small open smile with a pink tongue.
  const mouth = k.add(new THREE.CircleGeometry(0.095, 24, Math.PI, Math.PI), 0xa8323e, v(onHead(0, HEAD_Y - 0.27, 0.004)), { scale: [1, 0.85, 1] }, "mouth");
  faceOut(mouth);
  const tongue = k.add(new THREE.CircleGeometry(0.05, 16, Math.PI, Math.PI), 0xff8a95, v(onHead(0, HEAD_Y - 0.33, 0.007)), { scale: [1, 0.6, 1] }, "mouth");
  faceOut(tongue);
  tongue.rotateZ(Math.PI);
}

function buildBody(k: Kit, f: Friend) {
  const S = f.skin;
  k.add(new THREE.CylinderGeometry(0.17, 0.2, 0.35, 20), S, [0, 1.08, 0], {}, "neck");
  // A plain vest and briefs underneath everything.
  const vest = k.add(new THREE.CapsuleGeometry(0.5, 0.55, 8, 28), VEST, [0, 0.3, 0], { scale: [1, 1, 0.78] }, "tummy");
  vest.userData.partAt = (p: THREE.Vector3) => (p.z < -0.12 ? "back" : p.y > 0.12 ? "chest" : "tummy");
  const briefs = k.add(new THREE.CylinderGeometry(0.5, 0.52, 0.4, 28), VEST, [0, -0.37, 0], { scale: [1, 1, 0.8] }, "bottom");
  briefs.userData.partAt = (p: THREE.Vector3) => (p.z < -0.05 ? "bottom" : "leg");

  for (const s of SIDES) {
    k.sphere(0.19, S, v(SHOULDER(s)), {}, "shoulder");
    k.limb(SHOULDER(s), ELBOW(s), 0.15, S, "arm");
    k.limb(ELBOW(s), WRIST(s), 0.145, S, "arm");
    k.sphere(0.15, S, v(ELBOW(s)), {}, "elbow");
    // A round little hand with short, chubby fingers.
    const hand = WRIST(s).add(new THREE.Vector3(s * 0.02, -0.12, 0.02));
    k.sphere(0.17, S, v(hand), { scale: [0.8, 0.95, 0.62] }, "hand");
    for (let i = 0; i < 4; i++) {
      const a = hand.clone().add(new THREE.Vector3(s * 0.01, -0.08, 0.06 - i * 0.045));
      k.limb(a, a.clone().add(new THREE.Vector3(s * 0.005, -0.05 + Math.abs(i - 1.5) * 0.012, 0)), 0.034, S, "finger");
    }
    const t0 = hand.clone().add(new THREE.Vector3(-s * 0.05, -0.0, 0.08));
    k.limb(t0, t0.clone().add(new THREE.Vector3(-s * 0.03, -0.04, 0.04)), 0.036, S, "finger");

    k.limb(HIP(s), KNEE(s), 0.18, S, "leg");
    k.limb(KNEE(s), ANKLE(s), 0.165, S, "leg");
    k.sphere(0.18, S, v(KNEE(s).add(new THREE.Vector3(0, 0, 0.01))), {}, "knee");
    k.sphere(0.2, S, [s * 0.28, -1.58, 0.1], { scale: [0.9, 0.6, 1.45] }, "foot");
    for (let i = 0; i < 5; i++) k.sphere(i === 0 ? 0.048 : 0.038, S, [s * (0.19 + i * 0.045), -1.6, 0.37 - i * 0.015], {}, "toe");
  }
}

// ---- Hair -------------------------------------------------------------------

function hairCap(k: Kit, H: number, sideLocks = 0.35) {
  k.add(new THREE.SphereGeometry(HEAD_R + 0.06, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.36), H, [0, HEAD_Y + 0.02, 0], { side: THREE.DoubleSide, scale: [1.04, 1, 1] });
  k.add(new THREE.SphereGeometry(HEAD_R + 0.06, 40, 20, Math.PI, Math.PI, 0, Math.PI * 0.62), H, [0, HEAD_Y + 0.02, 0], { side: THREE.DoubleSide, scale: [1.04, 1, 1] });
  for (const s of SIDES) k.sphere(0.24, H, [s * 0.6, HEAD_Y + 0.4, 0.1], { scale: [1, 0.85, 1.15] });
  // A soft fringe of rounded locks over the forehead, so the face is framed.
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5; // -0.5..0.5
    const x = t * 1.05;
    const low = HEAD_Y + 0.3 + Math.abs(t) * 0.12 - (i % 2 ? 0.03 : 0);
    k.limb(onHead(x * 0.8, HEAD_Y + 0.58, 0.02), onHead(x, low, 0.03), 0.1, H);
  }
  // Locks in front of the ears, down the cheeks.
  for (const s of SIDES) k.limb(onHead(s * 0.6, HEAD_Y + 0.38, 0.04), onHead(s * 0.66, HEAD_Y + 0.35 - sideLocks, 0.04), 0.1, H);
}

const tie = (k: Kit, pos: V3) => k.sphere(0.08, 0xff6fa8, pos, { scale: [1.3, 1, 1.3] });

const HAIR: Record<string, (k: Kit, H: number) => void> = {
  "short-hair": (k, H) => hairCap(k, H, 0.18),
  "long-hair"(k, H) {
    hairCap(k, H);
    // A curtain of hair down the back, and a lock in front of each shoulder.
    k.add(new THREE.CylinderGeometry(0.8, 0.72, 1.25, 32, 1, true, Math.PI / 2, Math.PI), H, [0, HEAD_Y - 0.5, -0.02], { side: THREE.DoubleSide });
    for (const s of SIDES) {
      k.limb([s * 0.66, HEAD_Y + 0.2, 0.18], [s * 0.7, HEAD_Y - 0.55, 0.1], 0.15, H);
      k.limb([s * 0.7, HEAD_Y - 0.55, 0.1], [s * 0.6, HEAD_Y - 1.05, 0.22], 0.13, H);
    }
  },
  ponytail(k, H) {
    hairCap(k, H);
    tie(k, [0, HEAD_Y + 0.38, -0.74]);
    const chain: [V3, number][] = [
      [[0, HEAD_Y + 0.32, -0.88], 0.21],
      [[0, HEAD_Y + 0.02, -0.98], 0.19],
      [[0, HEAD_Y - 0.28, -0.94], 0.16],
      [[0, HEAD_Y - 0.52, -0.86], 0.12],
    ];
    for (const [p, r] of chain) k.sphere(r, H, p, { scale: [0.9, 1.3, 0.9] });
  },
  pigtails(k, H) {
    hairCap(k, H);
    for (const s of SIDES) {
      tie(k, [s * 0.76, HEAD_Y + 0.22, -0.18]);
      k.sphere(0.22, H, [s * 0.88, HEAD_Y + 0.0, -0.2], { scale: [0.85, 1.25, 0.85] });
      k.sphere(0.17, H, [s * 0.96, HEAD_Y - 0.3, -0.17], { scale: [0.85, 1.3, 0.85] });
      k.sphere(0.12, H, [s * 0.98, HEAD_Y - 0.53, -0.14], { scale: [0.85, 1.3, 0.85] });
    }
  },
  "curly-hair"(k, H) {
    hairCap(k, H, 0.4);
    // Little curls all over, leaving the face free.
    for (let lat = 0.15; lat < 2.1; lat += 0.32) {
      const n = Math.max(1, Math.round(Math.sin(lat) * 14));
      for (let i = 0; i < n; i++) {
        const lon = (i / n) * Math.PI * 2 + lat;
        const dir = new THREE.Vector3(Math.sin(lat) * Math.sin(lon), Math.cos(lat), Math.sin(lat) * Math.cos(lon));
        if (dir.z > 0.35 && dir.y < 0.55) continue;
        if (Math.abs(dir.x) > 0.9 && dir.y < 0.25 && dir.y > -0.25) continue; // ears
        k.sphere(0.2, H, v(dir.multiplyScalar(HEAD_R + 0.04).add(new THREE.Vector3(0, HEAD_Y, 0))));
      }
    }
  },
  bun(k, H) {
    hairCap(k, H);
    k.sphere(0.3, H, [0, HEAD_Y + 0.8, -0.18]);
    k.add(new THREE.TorusGeometry(0.22, 0.05, 10, 24), 0xff6fa8, [0, HEAD_Y + 0.64, -0.13], { rot: [Math.PI / 2 - 0.2, 0, 0] });
  },
};

// ---- Clothes ----------------------------------------------------------------

/** Sleeves from the shoulder to `to` (0..1 of the arm), and the cuff point. */
function sleeves(k: Kit, C: number, to: number, r = 0.175) {
  for (const s of SIDES) {
    k.sphere(r + 0.04, C, v(SHOULDER(s)));
    if (to <= 0.5) {
      k.limb(SHOULDER(s), SHOULDER(s).lerp(ELBOW(s), to * 2), r, C);
    } else {
      k.limb(SHOULDER(s), ELBOW(s), r, C);
      k.sphere(r, C, v(ELBOW(s)));
      k.limb(ELBOW(s), ELBOW(s).lerp(WRIST(s), (to - 0.5) * 2), r - 0.02, C);
    }
  }
}

function torso(k: Kit, C: number, r = 0.54) {
  k.add(new THREE.CapsuleGeometry(r, 0.5, 8, 28), C, [0, 0.36, 0], { scale: [1, 1, 0.8] });
}

const lighter = (c: number, t = 0.4) => new THREE.Color(c).lerp(new THREE.Color(WHITE), t).getHex();
const darker = (c: number, t = 0.25) => new THREE.Color(c).lerp(new THREE.Color(0x000000), t).getHex();

const ITEMS: Record<string, (k: Kit, C: number) => void> = {
  "t-shirt"(k, C) {
    torso(k, C);
    sleeves(k, C, 0.4);
    k.add(new THREE.TorusGeometry(0.2, 0.035, 8, 24), darker(C), [0, 1.0, 0.02], { rot: [Math.PI / 2, 0, 0] });
    // A star on the front.
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.07 : 0.16;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    k.add(new THREE.ShapeGeometry(star), 0xffd23f, [0, 0.5, 0.445]);
  },
  shirt(k, C) {
    torso(k, C);
    sleeves(k, C, 1);
    for (const s of SIDES) k.add(new THREE.BoxGeometry(0.22, 0.05, 0.16), WHITE, [s * 0.12, 0.98, 0.2], { rot: [0.5, 0, s * -0.5] });
    for (const y of [0.75, 0.5, 0.25, 0.0]) k.sphere(0.035, WHITE, [0, y, 0.44]);
  },
  sweater(k, C) {
    torso(k, C, 0.56);
    sleeves(k, C, 1, 0.19);
    k.add(new THREE.TorusGeometry(0.2, 0.06, 8, 24), lighter(C, 0.6), [0, 1.0, 0.02], { rot: [Math.PI / 2, 0, 0] });
    for (const y of [0.15, 0.45]) k.add(new THREE.CylinderGeometry(0.568, 0.568, 0.08, 32, 1, true), WHITE, [0, y, 0], { scale: [1, 1, 0.8], side: THREE.DoubleSide });
  },
  jacket(k, C) {
    torso(k, C, 0.57);
    sleeves(k, C, 1, 0.19);
    k.add(new THREE.BoxGeometry(0.04, 1.25, 0.02), 0xe0e0e0, [0, 0.33, 0.465]);
    k.sphere(0.36, C, [0, 1.18, -0.34], { scale: [1.15, 0.6, 0.75] }); // hood
    for (const s of SIDES) k.add(new THREE.BoxGeometry(0.22, 0.16, 0.04), darker(C), [s * 0.25, -0.05, 0.42], { rot: [0, s * 0.35, 0] });
  },
  dress(k, C) {
    k.add(new THREE.CapsuleGeometry(0.53, 0.25, 8, 28), C, [0, 0.55, 0], { scale: [1, 1, 0.8] });
    k.add(new THREE.CylinderGeometry(0.47, 0.88, 0.95, 32, 1, true), C, [0, -0.25, 0], { scale: [1, 1, 0.85], side: THREE.DoubleSide });
    k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 32), WHITE, [0, 0.25, 0], { scale: [1, 1, 0.85] });
    for (const s of SIDES) k.sphere(0.24, C, v(SHOULDER(s)), { scale: [1, 0.85, 1] });
    // White dots on the skirt.
    for (let row = 0; row < 3; row++) {
      const y = -0.55 + row * 0.28;
      const r = 0.88 - ((y + 0.725) / 0.95) * 0.41 + 0.01;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + row * 0.35;
        k.sphere(0.045, WHITE, [Math.sin(a) * r, y, Math.cos(a) * r * 0.85], { scale: [1, 1, 0.4] });
      }
    }
  },
  "princess-dress"(k, C) {
    k.add(new THREE.CapsuleGeometry(0.53, 0.25, 8, 28), C, [0, 0.55, 0], { scale: [1, 1, 0.8] });
    k.add(new THREE.CylinderGeometry(0.47, 1.08, 1.7, 40, 1, true), C, [0, -0.62, 0], { scale: [1, 1, 0.9], side: THREE.DoubleSide });
    k.add(new THREE.CylinderGeometry(0.49, 0.49, 0.12, 32), lighter(C, 0.5), [0, 0.25, 0], { scale: [1, 1, 0.85] });
    // A lighter layer over the skirt and a sparkly hem.
    k.add(new THREE.CylinderGeometry(0.5, 0.86, 0.9, 40, 1, true), lighter(C, 0.35), [0, -0.2, 0], { scale: [1, 1, 0.92], side: THREE.DoubleSide });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      k.sphere(0.05, WHITE, [Math.sin(a) * 1.07, -1.42, Math.cos(a) * 1.07 * 0.9], { shine: true });
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const y = -0.35 - (i % 3) * 0.3;
      const r = 0.47 + ((0.21 - y) / 1.7) * 0.61 + 0.01;
      k.sphere(0.035, WHITE, [Math.sin(a) * r, y, Math.cos(a) * r * 0.9], { shine: true });
    }
    for (const s of SIDES) {
      k.sphere(0.26, lighter(C, 0.35), v(SHOULDER(s)), { scale: [1, 0.85, 1] });
      k.limb(ELBOW(s), WRIST(s).lerp(ELBOW(s), 0.15), 0.135, lighter(C, 0.6)); // long gloves
    }
  },
  shorts(k, C) {
    k.add(new THREE.CylinderGeometry(0.53, 0.55, 0.42, 28), C, [0, -0.35, 0], { scale: [1, 1, 0.82] });
    for (const s of SIDES) k.limb(HIP(s), HIP(s).lerp(KNEE(s), 0.55), 0.2, C);
  },
  trousers(k, C) {
    k.add(new THREE.CylinderGeometry(0.53, 0.55, 0.42, 28), C, [0, -0.35, 0], { scale: [1, 1, 0.82] });
    k.add(new THREE.CylinderGeometry(0.535, 0.535, 0.07, 28), darker(C, 0.35), [0, -0.16, 0], { scale: [1, 1, 0.82] });
    for (const s of SIDES) {
      k.limb(HIP(s), KNEE(s), 0.2, C);
      k.sphere(0.195, C, v(KNEE(s)));
      k.limb(KNEE(s), ANKLE(s).add(new THREE.Vector3(0, 0.04, 0)), 0.18, C);
    }
  },
  skirt(k, C) {
    k.add(new THREE.CylinderGeometry(0.53, 0.82, 0.55, 32, 1, true), C, [0, -0.45, 0], { scale: [1, 1, 0.85], side: THREE.DoubleSide });
    k.add(new THREE.CylinderGeometry(0.535, 0.535, 0.08, 32), lighter(C), [0, -0.17, 0], { scale: [1, 1, 0.85] });
  },
  sneakers(k, C) {
    for (const s of SIDES) {
      k.sphere(0.2, C, [s * 0.28, -1.56, 0.12], { scale: [1.02, 0.66, 1.7] });
      k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), WHITE, [s * 0.28, -1.66, 0.12], { scale: [1.08, 1, 1.78] });
      for (const z of [0.22, 0.32]) k.add(new THREE.BoxGeometry(0.16, 0.025, 0.03), WHITE, [s * 0.28, -1.47, z], { rot: [-0.5, 0, 0] });
    }
  },
  sandals(k, C) {
    for (const s of SIDES) {
      k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), C, [s * 0.28, -1.665, 0.13], { scale: [1.0, 1, 1.75] });
      k.add(new THREE.TorusGeometry(0.17, 0.03, 8, 20, Math.PI), C, [s * 0.28, -1.62, 0.2], { scale: [1, 0.55, 1] });
      k.add(new THREE.TorusGeometry(0.15, 0.03, 8, 20, Math.PI), C, [s * 0.28, -1.52, -0.08], { rot: [0, 0, 0], scale: [1, 0.6, 1] });
    }
  },
  boots(k, C) {
    for (const s of SIDES) {
      k.sphere(0.21, C, [s * 0.28, -1.56, 0.12], { scale: [1.02, 0.66, 1.65] });
      k.add(new THREE.CylinderGeometry(0.21, 0.2, 0.5, 24), C, [s * 0.27, -1.32, 0]);
      k.add(new THREE.TorusGeometry(0.21, 0.035, 8, 24), darker(C, 0.15), [s * 0.27, -1.07, 0], { rot: [Math.PI / 2, 0, 0] });
      k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), darker(C, 0.4), [s * 0.28, -1.665, 0.12], { scale: [1.08, 1, 1.7] });
    }
  },
  "flip-flops"(k, C) {
    for (const s of SIDES) {
      k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), C, [s * 0.28, -1.665, 0.13], { scale: [1.0, 1, 1.75] });
      const toe = new THREE.Vector3(s * 0.24, -1.63, 0.36);
      k.limb(toe, [s * 0.12, -1.57, 0.12], 0.025, WHITE);
      k.limb(toe, [s * 0.44, -1.57, 0.12], 0.025, WHITE);
    }
  },
  cap(k, C) {
    // Big enough to cover the fringe.
    k.add(new THREE.SphereGeometry(HEAD_R + 0.17, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), C, [0, HEAD_Y + 0.2, 0], { side: THREE.DoubleSide, scale: [1, 0.92, 1] });
    k.add(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28, 1, false, -Math.PI / 2, Math.PI), C, [0, HEAD_Y + 0.22, 0.72], { scale: [1.05, 1, 1.2], rot: [0.32, 0, 0] });
    k.add(new THREE.CylinderGeometry(HEAD_R + 0.175, HEAD_R + 0.175, 0.07, 32, 1, true), darker(C, 0.15), [0, HEAD_Y + 0.24, 0], { side: THREE.DoubleSide });
    k.sphere(0.08, WHITE, [0, HEAD_Y + 1.03, 0]);
  },
  "sun-hat"(k, C) {
    k.add(new THREE.SphereGeometry(HEAD_R + 0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), C, [0, HEAD_Y + 0.26, 0], { side: THREE.DoubleSide, scale: [1, 0.85, 1] });
    k.add(new THREE.CylinderGeometry(1.4, 1.4, 0.03, 40), C, [0, HEAD_Y + 0.3, 0], { rot: [0.12, 0, 0] });
    k.add(new THREE.CylinderGeometry(0.91, 0.91, 0.14, 32, 1, true), 0xff7eb3, [0, HEAD_Y + 0.38, 0], { side: THREE.DoubleSide });
    k.sphere(0.12, 0xff7eb3, [0.66, HEAD_Y + 0.42, 0.6], { scale: [1.4, 1, 0.6] });
  },
  "woolly-hat"(k, C) {
    k.add(new THREE.SphereGeometry(HEAD_R + 0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), C, [0, HEAD_Y + 0.2, 0], { side: THREE.DoubleSide, scale: [1, 0.92, 1] });
    k.add(new THREE.TorusGeometry(0.9, 0.1, 10, 36), lighter(C, 0.5), [0, HEAD_Y + 0.25, 0], { rot: [Math.PI / 2 - 0.08, 0, 0] });
    k.sphere(0.17, WHITE, [0, HEAD_Y + 1.06, 0]);
  },
  crown(k, C) {
    const y = HEAD_Y + 0.74;
    k.add(new THREE.CylinderGeometry(0.42, 0.4, 0.22, 32, 1, true), C, [0, y, 0.04], { side: THREE.DoubleSide, shine: true, rot: [-0.12, 0, 0] });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      k.add(new THREE.ConeGeometry(0.08, 0.22, 10), C, [Math.sin(a) * 0.41, y + 0.2, 0.04 + Math.cos(a) * 0.41 - 0.05], { shine: true, rot: [-0.12, 0, 0] });
      k.sphere(0.035, C, [Math.sin(a) * 0.41, y + 0.32, 0.04 + Math.cos(a) * 0.41 - 0.06], { shine: true });
    }
    k.sphere(0.07, 0xe53950, [0, y, 0.47], { shine: true, scale: [1, 1, 0.6] });
    for (const s of SIDES) k.sphere(0.05, 0x42a5f5, [s * 0.26, y, 0.38], { shine: true, scale: [1, 1, 0.6] });
  },
  bow(k, C) {
    const c = new THREE.Vector3(0.42, HEAD_Y + 0.62, 0.2);
    for (const s of SIDES) k.add(new THREE.ConeGeometry(0.14, 0.3, 16), C, v(c.clone().add(new THREE.Vector3(s * 0.15, 0, 0))), { rot: [0, 0, s * Math.PI / 2 + 0.3], scale: [1, 1, 0.6] });
    k.sphere(0.07, darker(C, 0.15), v(c));
  },
  glasses(k, C) {
    for (const s of SIDES) {
      k.add(new THREE.TorusGeometry(0.17, 0.03, 8, 28), C, [s * 0.27, HEAD_Y - 0.07, 0.76]);
      k.limb([s * 0.44, HEAD_Y - 0.05, 0.72], [s * 0.74, HEAD_Y - 0.04, 0.08], 0.022, C);
    }
    k.limb([-0.1, HEAD_Y - 0.04, 0.79], [0.1, HEAD_Y - 0.04, 0.79], 0.024, C);
  },
  sunglasses(k, C) {
    ITEMS.glasses(k, C);
    for (const s of SIDES) k.add(new THREE.CircleGeometry(0.16, 24), 0x263238, [s * 0.27, HEAD_Y - 0.07, 0.765], { shine: true });
  },
  backpack(k, C) {
    k.add(new THREE.CapsuleGeometry(0.33, 0.35, 8, 20), C, [0, 0.38, -0.62], { scale: [1.15, 1, 0.55] });
    k.add(new THREE.CapsuleGeometry(0.18, 0.12, 8, 16), 0xffd23f, [0, 0.2, -0.82], { scale: [1.3, 1, 0.45] });
    for (const s of SIDES) {
      k.limb([s * 0.27, 0.75, -0.48], [s * 0.3, 1.0, -0.05], 0.045, darker(C));
      k.limb([s * 0.3, 1.0, -0.05], [s * 0.3, 0.45, 0.43], 0.045, darker(C));
    }
  },
  handbag(k, C) {
    // Worn across the body, hanging at the left hip, clear of a wide skirt.
    k.limb([0.32, 1.0, 0.25], [-0.9, 0.05, 0.42], 0.03, darker(C));
    k.limb([0.32, 1.0, -0.2], [-0.95, 0.05, 0.1], 0.03, darker(C));
    k.add(new THREE.BoxGeometry(0.5, 0.4, 0.16), C, [-0.98, -0.12, 0.28], { rot: [0, -0.6, 0] });
    k.add(new THREE.BoxGeometry(0.52, 0.16, 0.17), darker(C), [-0.98, 0.01, 0.29], { rot: [0, -0.6, 0] });
    k.sphere(0.045, 0xffd54f, [-0.9, -0.06, 0.38], { shine: true });
  },
  scarf(k, C) {
    k.add(new THREE.TorusGeometry(0.25, 0.11, 12, 28), C, [0, 1.0, 0.02], { rot: [Math.PI / 2, 0, 0] });
    k.add(new THREE.BoxGeometry(0.19, 0.55, 0.07), C, [0.17, 0.72, 0.47], { rot: [-0.1, 0, 0.05] });
    for (const y of [0.55, 0.85]) k.add(new THREE.BoxGeometry(0.2, 0.05, 0.075), WHITE, [0.17, y, 0.48], { rot: [-0.1, 0, 0.05] });
  },
  necklace(k, C) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const z = Math.cos(a) * 0.32 + 0.05;
      k.sphere(0.04, C, [Math.sin(a) * 0.32, 0.98 - Math.max(0, Math.cos(a)) * 0.15, z], { shine: true });
    }
    k.sphere(0.07, 0xff6fa8, [0, 0.78, 0.43], { shine: true, scale: [1, 1, 0.6] });
  },
  // ---- Earned items (rewards.ts) ----
  slippers(k, C) {
    for (const s of SIDES) {
      k.add(new THREE.CylinderGeometry(0.21, 0.21, 0.07, 24), 0xffffff, [s * 0.28, -1.66, 0.12], { scale: [1.0, 1, 1.75] });
      k.add(new THREE.SphereGeometry(0.23, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), C, [s * 0.28, -1.64, 0.2], { scale: [0.95, 0.7, 1.25], side: THREE.DoubleSide });
      k.sphere(0.07, 0xffffff, [s * 0.28, -1.5, 0.42]);
    }
  },
  "tote-bag"(k, C) {
    for (const x of [-0.08, 0.08]) k.limb([0.45 + x, 0.95, 0.05], [-0.85 + x * 0.6, 0.12, 0.3], 0.03, darker(C, 0.3));
    k.add(new THREE.BoxGeometry(0.55, 0.55, 0.12), C, [-0.98, -0.12, 0.28], { rot: [0, -0.6, 0] });
    // A carrot and some greens peeping out of the top.
    k.add(new THREE.ConeGeometry(0.06, 0.3, 10), 0xff8a3d, [-1.02, 0.18, 0.26], { rot: [0, 0, 0.3 + Math.PI] });
    k.sphere(0.1, 0x66bb6a, [-0.88, 0.22, 0.3], { scale: [1, 0.7, 0.8] });
  },
  "bow-tie"(k, C) {
    const c = new THREE.Vector3(0, 0.95, 0.42);
    for (const s of SIDES) k.add(new THREE.ConeGeometry(0.12, 0.24, 16), C, v(c.clone().add(new THREE.Vector3(s * 0.13, 0, 0))), { rot: [0, 0, s * Math.PI / 2], scale: [1, 1, 0.5] });
    k.sphere(0.06, darker(C, 0.15), v(c));
  },
  helmet(k, C) {
    k.add(new THREE.SphereGeometry(HEAD_R + 0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), C, [0, HEAD_Y + 0.2, -0.02], { side: THREE.DoubleSide, scale: [1, 0.95, 1.08], shine: true });
    k.add(new THREE.CylinderGeometry(HEAD_R + 0.21, HEAD_R + 0.21, 0.08, 32, 1, true), darker(C, 0.25), [0, HEAD_Y + 0.22, -0.02], { side: THREE.DoubleSide, scale: [1, 1, 1.08] });
    // Air vents along the top.
    for (const x of [-0.3, 0, 0.3]) k.add(new THREE.CapsuleGeometry(0.06, 0.6, 4, 8), WHITE, [x, HEAD_Y + 0.98 - Math.abs(x) * 0.35, -0.05], { rot: [Math.PI / 2, 0, 0] });
    for (const s of SIDES) k.limb([s * 0.78, HEAD_Y + 0.2, 0.05], [s * 0.35, HEAD_Y - 0.7, 0.35], 0.025, 0x37474f);
  },
  stethoscope(k, C) {
    k.add(new THREE.TorusGeometry(0.33, 0.035, 8, 28, Math.PI * 1.3), C, [0, 1.0, 0.02], { rot: [Math.PI / 2, 0, Math.PI * 0.85] });
    for (const s of SIDES) k.limb([s * 0.3, 0.98, 0.18], [s * 0.12, 0.45, 0.42], 0.03, C);
    k.limb([0.12, 0.45, 0.42], [0.2, 0.2, 0.43], 0.03, C);
    k.limb([-0.12, 0.45, 0.42], [0.2, 0.2, 0.43], 0.03, C);
    k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), 0xcfd8dc, [0.2, 0.15, 0.45], { rot: [Math.PI / 2, 0, 0], shine: true });
  },
  "chef-hat"(k, C) {
    k.add(new THREE.CylinderGeometry(HEAD_R + 0.06, HEAD_R + 0.08, 0.32, 32, 1, true), C, [0, HEAD_Y + 0.5, 0], { side: THREE.DoubleSide });
    k.sphere(0.48, C, [0, HEAD_Y + 0.92, 0], { scale: [1.15, 0.75, 1.1] });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      k.sphere(0.3, C, [Math.sin(a) * 0.42, HEAD_Y + 0.86, Math.cos(a) * 0.42]);
    }
  },
  cape(k, C) {
    k.add(new THREE.CylinderGeometry(0.42, 0.85, 1.75, 32, 1, true, Math.PI - 1.0, 2.0), C, [0, 0.12, -0.08], { side: THREE.DoubleSide });
    k.add(new THREE.TorusGeometry(0.24, 0.06, 10, 28), darker(C, 0.15), [0, 1.0, 0.02], { rot: [Math.PI / 2, 0, 0] });
    k.sphere(0.07, 0xffd54f, [0, 0.95, 0.27], { shine: true });
  },
};


/** One wardrobe item on its own (also used for the picture on its button). */
export function buildItem(item: WearItem, f: Friend): THREE.Group {
  const k = new Kit(item.id);
  (item.slot === "hair" ? HAIR[item.id] : ITEMS[item.id])?.(k, itemColor(f, item));
  return k.group;
}

/** A bare head, so hair, hats and glasses have something to sit on in their pictures. */
export function buildHead(f: Friend): THREE.Group {
  const k = new Kit("head");
  buildFace(k, f);
  return k.group;
}

export function disposeTree(obj: THREE.Object3D) {
  obj.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
  });
}

export interface DollModel extends TapModel {
  /** Puts this friend in this outfit (rebuilds in place, keeps the view). */
  wear(f: Friend, outfit: Outfit): void;
}

const BODY_ANCHORS: TapModel["anchors"] = {
  head: { point: placed([0.5, HEAD_Y + 0.35, -0.4], true), yaw: -Math.PI / 4 },
  face: { point: placed([0, HEAD_Y + 0.18, HEAD_R - 0.05], true), yaw: 0 },
  hand: { point: placed([0.92, -0.45, 0.15], false), yaw: 0 },
};

export function createDoll(): DollModel {
  const root = new THREE.Group();
  const content = new THREE.Group();
  root.add(content);
  // A soft shadow on the floor (not tappable).
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.12 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = placed([0, -1.7, 0], false).y;
  root.add(shadow);

  const targets: THREE.Object3D[] = [];
  const byPart = new Map<string, THREE.Mesh[]>();
  const anchors: TapModel["anchors"] = { ...BODY_ANCHORS };
  for (const i of WARDROBE) anchors[i.id] = { point: placed(i.anchor, HEAD_SLOTS.has(i.slot)), yaw: i.yaw ?? 0 };

  return {
    root,
    targets,
    anchors,
    wear(f, outfit) {
      disposeTree(content);
      content.clear();
      const body = new Kit("body");
      buildBody(body, f);
      content.add(toBody(body.group));
      const head = new Kit("head");
      buildFace(head, f);
      content.add(toHead(head.group));
      for (const id of Object.values(outfit)) {
        const item = id ? ITEM_BY_ID.get(id) : undefined;
        if (item) content.add((HEAD_SLOTS.has(item.slot) ? toHead : toBody)(buildItem(item, f)));
      }
      targets.length = 0;
      byPart.clear();
      content.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || !o.userData.part) return;
        targets.push(o);
        byPart.set(o.userData.part, [...(byPart.get(o.userData.part) ?? []), o]);
      });
    },
    partOf(hit) {
      let o: THREE.Object3D | null = hit.object;
      // The eye's sparkle is a child of the eye.
      while (o && !o.userData.part) o = o.parent;
      if (!o) return null;
      if (o.userData.partAt) return (o.userData.partAt as (p: THREE.Vector3) => string)(o.worldToLocal(hit.point.clone()));
      return o.userData.part as string;
    },
    meshesOf: (part) => byPart.get(part) ?? [],
    dispose() {
      disposeTree(root);
    },
  };
}
