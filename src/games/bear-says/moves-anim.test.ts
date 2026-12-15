import { describe, expect, it } from "vitest";
import { MOVES } from "./data";
import { FOREARM, MOVE_ANIMS, SHOULDER_L, SIDE_ANIMS, UPPER_ARM, joints, moveCss, sideCss, sideJoints, solve } from "./moves-anim";

describe("bear says demo figure", () => {
  it("has an animation for every move", () => {
    const ids = [...Object.keys(MOVE_ANIMS), ...Object.keys(SIDE_ANIMS)];
    expect(ids.sort()).toEqual(MOVES.map((m) => m.id).sort());
  });

  it("reaches a reachable hand target", () => {
    const target: [number, number] = [60, 140];
    const [a, b] = solve(SHOULDER_L, target, UPPER_ARM, FOREARM, 1);
    const rad = (d: number) => (d * Math.PI) / 180;
    const elbow = [SHOULDER_L[0] - UPPER_ARM * Math.sin(rad(a)), SHOULDER_L[1] + UPPER_ARM * Math.cos(rad(a))];
    const hand = [elbow[0] - FOREARM * Math.sin(rad(a + b)), elbow[1] + FOREARM * Math.cos(rad(a + b))];
    expect(hand[0]).toBeCloseTo(target[0], 0);
    expect(hand[1]).toBeCloseTo(target[1], 0);
  });

  it("produces finite angles and css for every pose", () => {
    for (const a of Object.values(MOVE_ANIMS)) for (const p of a.poses) for (const v of Object.values(joints(p))) expect(Number.isFinite(v)).toBe(true);
    for (const a of Object.values(SIDE_ANIMS)) for (const p of a.poses) for (const v of Object.values(sideJoints(p))) expect(Number.isFinite(v)).toBe(true);
    const css = `${moveCss()}\n${sideCss()}`;
    expect(css).not.toMatch(/NaN|undefined/);
    for (const m of MOVES) expect(css).toMatch(new RegExp(`\\.mover-${m.id} \\.(mv-armL|sv-arm)`));
  });
});
