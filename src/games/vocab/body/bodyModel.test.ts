import { afterAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { BODY_PARTS } from "../words";
import { buildBody } from "./bodyModel";

const model = buildBody();
model.root.updateMatrixWorld(true);
afterAll(() => model.dispose());

describe("the My Body child", () => {
  it.each(BODY_PARTS.words.map((w) => w.id))("shows the %s where its marker is, and lights it up", (id) => {
    const { point, yaw = 0 } = model.anchors[id];
    const towards = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const ray = new THREE.Raycaster(point.clone().addScaledVector(towards, -5), towards);
    const hit = ray.intersectObjects(model.targets, false)[0];
    expect(hit && model.partOf(hit)).toBe(id);
    expect(hit.point.distanceTo(point)).toBeLessThan(0.15);
    expect(model.meshesOf(id).length).toBeGreaterThan(0);
  });

  it("has only clean geometry", () => {
    for (const t of model.targets) {
      const { position, normal } = (t as THREE.Mesh).geometry.attributes;
      for (const a of [position, normal]) expect((a.array as Float32Array).every(Number.isFinite)).toBe(true);
    }
  });
});
