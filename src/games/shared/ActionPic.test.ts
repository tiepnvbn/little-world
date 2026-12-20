import { describe, expect, it } from "vitest";
import { ACTION_PICS, isActionPic } from "./ActionPic";
import { SITUATIONS } from "@/games/explore/data";
import { DEEDS } from "@/games/safety/data";

describe("drawn action pictures", () => {
  it("draws every scene the games ask for", () => {
    const used = [
      ...SITUATIONS.flatMap((s) => [s.scene, ...s.choices.map((c) => c.emoji)]),
      ...DEEDS.map((d) => d.emoji),
    ].filter(isActionPic);
    expect(used.length).toBeGreaterThan(20);
    for (const id of used) expect(ACTION_PICS).toContain(id);
  });

  it("shows each kind choice as a picture of the action, never a lone emoji", () => {
    for (const s of SITUATIONS) for (const c of s.choices) expect(isActionPic(c.emoji)).toBe(true);
  });
});
