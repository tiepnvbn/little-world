import { describe, expect, it } from "vitest";
import { COLORS, OBJECTS } from "./data";
import { OBJECT_ART_IDS } from "./ObjectArt";
import { buildColorRounds, colorConfig } from "./logic";
import { P } from "@/voice/phrases";
import { KNOWN_CLIPS } from "@/voice/catalog";
import { clipId } from "@/voice/phrases-core";

describe("colour matching content", () => {
  it("draws every object, in a palette colour", () => {
    for (const o of OBJECTS) {
      expect(OBJECT_ART_IDS).toContain(o.id);
      expect(COLORS.map((c) => c.id)).toContain(o.color);
    }
  });

  it("has a voice clip for every prompt, so picture and voice agree", () => {
    for (const o of OBJECTS) {
      const c = COLORS.find((x) => x.id === o.color)!;
      expect(KNOWN_CLIPS.has(clipId(P.colorPrompt(c.name, o.name)))).toBe(true);
    }
  });

  it("builds object rounds whose answer basket is the object's colour", () => {
    for (const r of buildColorRounds(colorConfig(5))) {
      const o = OBJECTS.find((x) => x.id === r.object?.id)!;
      expect(o.color).toBe(r.color);
      expect(r.baskets).toContain(r.color);
    }
  });
});
