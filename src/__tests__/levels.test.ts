import { describe, expect, it } from "vitest";
import { findConfig } from "@/games/alphabet/logic";
import { animalConfig } from "@/games/animal-sounds/logic";
import { colorConfig } from "@/games/color-matching/logic";
import { countConfig } from "@/games/counting/logic";
import { patternConfig } from "@/games/pattern/logic";
import { shadowConfig } from "@/games/shadow/logic";
import { traceConfig } from "@/games/tracing/logic";
import { oddConfig } from "@/games/odd-one/logic";
import { compareConfig } from "@/games/compare/logic";
import { feelingsConfig } from "@/games/feelings/logic";
import { halvesConfig, pieceConfig, sliceConfig } from "@/games/picture-match/logic";
import { seqConfig } from "@/games/sequence/logic";
import { pairsConfig } from "@/games/pairs/logic";
import { weatherConfig } from "@/games/weather/logic";
import { positionConfig } from "@/games/position/logic";
import { riddleConfig } from "@/games/riddle/logic";
import { bearConfig } from "@/games/bear-says/logic";
import { dotsConfig } from "@/games/dots/logic";
import { sortConfig } from "@/games/sorting/logic";
import { safetyRounds } from "@/games/safety/logic";

const ROUND_CONFIGS = { findConfig, animalConfig, colorConfig, countConfig, patternConfig, shadowConfig, traceConfig, oddConfig, compareConfig, feelingsConfig, sliceConfig, halvesConfig, pieceConfig, seqConfig, pairsConfig, weatherConfig, positionConfig, riddleConfig, bearConfig, dotsConfig };

describe("5+ advanced level", () => {
  it("is at least as long as the 5-year-old level in every staged game", () => {
    for (const [name, cfg] of Object.entries(ROUND_CONFIGS)) {
      expect(cfg(6).rounds, name).toBeGreaterThanOrEqual(cfg(5).rounds);
      expect(JSON.stringify(cfg(6)), name).not.toBe(JSON.stringify(cfg(5)));
    }
    expect(sortConfig(6).items).toBeGreaterThan(sortConfig(5).items);
    expect(safetyRounds(6)).toBeGreaterThan(safetyRounds(5));
  });
});
