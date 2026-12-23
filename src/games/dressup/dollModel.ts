import * as THREE from "three";
import type { TapModel } from "@/games/vocab/TapScene";
import { armPart, armSkin, FLOOR, footShape, headPart, headSkin, legPart, legShape, legSkin } from "@/games/vocab/body/bodyModel";
import { addFace, CHEEK_AT, NOSE_Y } from "@/games/vocab/body/kidFace";
import { ball, ease, melt, mix, overlap, type Sdf, type V3 } from "@/games/vocab/body/sculpt";
import { Clay, darker } from "./clay";
import { briefs, CLOTHES, VEST, vest } from "./clothes";
import { EXTRAS } from "./extras";
import { HAIR } from "./hair";
import { ITEM_BY_ID, itemColor, WARDROBE, type Friend, type Outfit, type WearItem } from "./wardrobe";

/**
 * The dress-up friend: the same soft toy child as in "Cơ thể của bé"
 * (bodyModel.ts), sculpted in code (no model files, works offline). The body
 * stays; clothes and hair are swapped in place when the outfit changes, so the
 * figure keeps facing the same way. Every mesh is tagged with what it shows: a
 * wardrobe item id ("crown") or a body part ("hand"), so tapping it says its name.
 */

/** Hats that cover the head: the hair is cut at their rim. */
const COVERS = new Set(["cap", "sun-hat", "woolly-hat", "helmet", "chef-hat"]);
/** Clothes that spread out, so a bag has to hang further from the body. */
const WIDE = new Set(["dress", "princess-dress", "skirt"]);

/** Shoes that hide the toes. */
const CLOSED = new Set(["sneakers", "boots", "slippers"]);
const noToes: Sdf = (sx, y, z) => {
  const x = Math.abs(sx);
  return overlap(melt(legShape(x, y, z), footShape(x, y, z), 0.1), -1.606 - y, 0.03);
};

/** Rosy cheeks and nose on any skin: takes green and blue out of it. */
const blush = (x: number, y: number, z: number): V3 => {
  const ax = Math.abs(x);
  if (z <= 0.2) {
    const k = ax > 0.95 ? ease(0.04, 0, ball(ax, y, z, [1.05, 1.5, 0.08], [0.09, 0.11, 0.08])) : 0;
    return [mix(1, 0.92, k), mix(1, 0.72, k), mix(1, 0.62, k)];
  }
  const cheek = 0.9 * ease(1.25, 0.6, Math.hypot((ax - CHEEK_AT[0]) / 0.15, (y - CHEEK_AT[1]) / 0.105));
  const nose = 0.7 * ease(1.3, 0.6, Math.hypot(x / 0.08, (y - NOSE_Y) / 0.065));
  return [mix(1, 0.93, nose), mix(1, 0.52, cheek) * mix(1, 0.72, nose), mix(1, 0.72, cheek) * mix(1, 0.62, nose)];
};

function sculptHead(f: Friend): THREE.Group {
  const k = new Clay("head");
  k.sculpt(headSkin, f.skin, { min: [0.5, -1], max: [1.2, 2.62, 1], cell: 0.036, partAt: headPart, tint: blush, roughness: 0.7 });
  addFace((geo, part, opts) => k.mesh(geo, part, opts), darker(f.hairColor, 0.1), f.lashes);
  return k.group;
}

function sculptBody(f: Friend, outfit: Outfit): THREE.Group {
  const k = new Clay("arms");
  k.sculpt(armSkin, f.skin, { slim: true, min: [-0.62, -0.2], max: [0.82, 0.68, 0.28], cell: 0.021, partAt: armPart });
  const closed = CLOSED.has(outfit.shoes ?? "");
  const legs = new Clay(closed ? "legs, no toes" : "legs");
  legs.sculpt(closed ? noToes : legSkin, f.skin, { slim: true, min: [-1.66, -0.24], max: [0.52, -0.24, 0.5], cell: 0.022, partAt: legPart });
  k.group.add(legs.group);
  // A plain vest and briefs under everything, left out where clothes hide them.
  if (!outfit.top && !outfit.dress) {
    const v = new Clay("vest");
    v.sculpt(vest, VEST, { slim: true, min: [-0.24, -0.42], max: [0.56, 0.94, 0.42], cell: 0.03, partAt: (_x, y, z) => (z < -0.06 ? "back" : y > 0.36 ? "chest" : "tummy") });
    k.group.add(v.group);
  }
  if (outfit.bottom !== "shorts" && outfit.bottom !== "trousers") {
    const b = new Clay("briefs");
    b.sculpt(briefs, VEST, { slim: true, min: [-0.62, -0.4], max: [0.52, -0.04, 0.36], cell: 0.03, partAt: (_x, _y, z) => (z < -0.04 ? "bottom" : "leg") });
    k.group.add(b.group);
  }
  return k.group;
}

/** One wardrobe item on its own (also used for the picture on its button). */
export function buildItem(item: WearItem, f: Friend, outfit?: Outfit): THREE.Group {
  const color = itemColor(f, item);
  if (item.slot === "hair") {
    const covered = COVERS.has(outfit?.hat ?? "");
    const k = new Clay(covered ? `${item.id}, under a hat` : item.id, item.id);
    HAIR[item.id]?.(k, color, covered);
    return k.group;
  }
  const tucked = item.id === "trousers" && outfit?.shoes === "boots";
  const k = new Clay(tucked ? "trousers, in boots" : item.id, item.id);
  CLOTHES[item.id]?.(k, color, tucked);
  EXTRAS[item.id]?.(k, color, { wide: WIDE.has(outfit?.dress ?? outfit?.bottom ?? ""), curly: outfit?.hair === "curly-hair" });
  return k.group;
}

/** A bare head, so hair, hats and glasses have something to sit on in their pictures. */
export const buildHead = sculptHead;

/**
 * Frees what a figure uses on the graphics card. Sculpted shapes stay in
 * memory (see Clay) and go back to the card when they are drawn again.
 */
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

/** Skin meshes that light up for "head", as in "Cơ thể của bé". */
const HEAD_PARTS = ["head", "face", "ear", "eyebrow", "nose", "mouth", "cheek"];

export function createDoll(): DollModel {
  const root = new THREE.Group();
  const content = new THREE.Group();
  root.add(content);
  // A soft shadow on the floor (not tappable).
  for (const [r, opacity] of [[0.78, 0.1], [0.94, 0.07], [1.1, 0.05]]) {
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0x5a4a3a, transparent: true, opacity, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.y = 0.7;
    shadow.position.set(0, FLOOR - 0.01 - r * 0.01, 0.06);
    root.add(shadow);
  }

  const targets: THREE.Object3D[] = [];
  const byPart = new Map<string, THREE.Mesh[]>();
  const anchors: TapModel["anchors"] = {};
  for (const i of WARDROBE) anchors[i.id] = { point: new THREE.Vector3(...i.anchor), yaw: i.yaw ?? 0 };

  return {
    root,
    targets,
    anchors,
    wear(f, outfit) {
      disposeTree(content);
      content.clear();
      content.add(sculptBody(f, outfit), sculptHead(f));
      for (const id of Object.values(outfit)) {
        const item = id ? ITEM_BY_ID.get(id) : undefined;
        if (item) content.add(buildItem(item, f, outfit));
      }
      targets.length = 0;
      byPart.clear();
      content.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || !o.userData.part) return;
        targets.push(o);
        byPart.set(o.userData.part, [...(byPart.get(o.userData.part) ?? []), o]);
      });
    },
    partOf: (hit) => (hit.object.userData.part as string | undefined) ?? null,
    meshesOf: (part) => (part === "head" ? HEAD_PARTS : [part]).flatMap((p) => byPart.get(p) ?? []),
    dispose() {
      disposeTree(root);
    },
  };
}
