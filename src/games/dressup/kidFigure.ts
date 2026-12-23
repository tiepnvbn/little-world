import * as THREE from "three";
import { FLOOR } from "@/games/vocab/body/bodyModel";
import { createDoll } from "./dollModel";
import { ITEM_BY_ID, itemColor, type Friend, type Outfit } from "./wardrobe";

/** The child's character as it goes out into the places. */
export interface KidLook {
  friend: Friend;
  outfit: Outfit;
}

/** Height of the doll's soles below its origin. */
const FOOT = -FLOOR;

/**
 * The dressed friend from Tủ đồ as a figure for another scene, with its feet
 * at y = 0 when `scale` is applied. Not tappable: the scene's own words stay
 * the things to tap.
 */
export function buildKidFigure(look: KidLook, scale: number): THREE.Group {
  const doll = createDoll();
  doll.wear(look.friend, look.outfit);
  doll.root.traverse((o) => {
    delete o.userData.part;
    delete o.userData.partAt;
  });
  const g = new THREE.Group();
  doll.root.scale.setScalar(scale);
  doll.root.position.y = FOOT * scale;
  g.add(doll.root);
  g.userData.dispose = () => doll.dispose();
  return g;
}

export function disposeKidFigure(g: THREE.Object3D) {
  (g.userData.dispose as (() => void) | undefined)?.();
}

/** The colour of the sleeves the child wears (top or dress), for hands seen up close. */
export function sleeveColor(look: KidLook): number {
  const id = look.outfit.top ?? look.outfit.dress;
  const item = id ? ITEM_BY_ID.get(id) : undefined;
  return item ? itemColor(look.friend, item) : 0xf4f1ec;
}

/**
 * A free spot on the floor of a scene for the child's figure, as near the
 * front as possible, so it stands in the room without hiding the things to
 * tap. Looks at the scene's objects that reach down near the floor (walls and
 * the floor itself are skipped because they span the room).
 */
export function freeSpot(root: THREE.Object3D, radius = 0.42, prefer: [number, number] = [1.3, 1.3]): THREE.Vector3 {
  root.updateMatrixWorld(true);
  const boxes: THREE.Box3[] = [];
  for (const child of root.children) {
    const b = new THREE.Box3().setFromObject(child);
    if (b.isEmpty()) continue;
    const size = b.getSize(new THREE.Vector3());
    if (size.x > 4.5 || size.z > 4) continue; // floor, walls, skirting
    if (b.min.y > 1.2) continue; // on the wall above the child's head
    boxes.push(b);
  }
  const blocked = (x: number, z: number) =>
    boxes.some((b) => x + radius > b.min.x && x - radius < b.max.x && z + radius > b.min.z && z - radius < b.max.z);
  const spots: [number, number][] = [];
  for (let z = 1.6; z >= -1.5; z -= 0.3) for (let x = -2.4; x <= 2.41; x += 0.3) spots.push([x, z]);
  spots.sort((a, b) => Math.hypot(a[0] - prefer[0], a[1] - prefer[1]) - Math.hypot(b[0] - prefer[0], b[1] - prefer[1]));
  const free = spots.find(([x, z]) => !blocked(x, z)) ?? prefer;
  return new THREE.Vector3(free[0], 0, free[1]);
}
