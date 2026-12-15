import { describe, expect, it } from "vitest";
import { AGE_GROUPS } from "@/game-engine/types";
import { buildShadowRounds, shadowConfig } from "./logic";

describe("shadow game", () => {
  it("always offers the right animal among distinct options", () => {
    for (const age of AGE_GROUPS) {
      const cfg = shadowConfig(age);
      for (const r of buildShadowRounds(cfg)) {
        expect(r.options).toHaveLength(cfg.options);
        expect(r.options).toContain(r.answer);
        expect(new Set(r.options).size).toBe(cfg.options);
        expect(r.options).not.toContain("chick");
      }
    }
  });
});
