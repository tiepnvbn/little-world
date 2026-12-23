import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createDoll } from "./dollModel";
import { FRIENDS, toggleItem, WARDROBE, type Outfit } from "./wardrobe";

const PLAIN: Outfit = { hair: "short-hair", top: "t-shirt", bottom: "shorts", shoes: "sandals" };
const doll = createDoll();

describe("the dress-up friend", () => {
  it.each(WARDROBE.map((i) => i.id))("shows the %s where its marker is, and lights it up", (id) => {
    const item = WARDROBE.find((i) => i.id === id)!;
    const worn = PLAIN[item.slot] === id ? PLAIN : toggleItem(PLAIN, item);
    doll.wear(FRIENDS[3], worn);
    doll.root.updateMatrixWorld(true);
    const { point, yaw = 0 } = doll.anchors[id];
    const towards = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const hit = new THREE.Raycaster(point.clone().addScaledVector(towards, -5), towards).intersectObjects(doll.targets, false)[0];
    expect(hit && doll.partOf(hit)).toBe(id);
    expect(hit.point.distanceTo(point)).toBeLessThan(0.2);
    expect(doll.meshesOf(id).length).toBeGreaterThan(0);
    for (const t of doll.targets) {
      const { position, normal } = (t as THREE.Mesh).geometry.attributes;
      for (const a of [position, normal]) expect((a.array as Float32Array).every(Number.isFinite)).toBe(true);
    }
  });
});
