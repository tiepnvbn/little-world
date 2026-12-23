import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import { weatherById } from "./data";
import { buildWeatherRounds, weatherConfig } from "./logic";

describe("weather and clothes", () => {
  it("only lets this weather's things be right", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const cfg = weatherConfig(age);
      const rounds = buildWeatherRounds(cfg, seeded(age + 9));
      expect(rounds).toHaveLength(cfg.rounds);
      for (const r of rounds) {
        const mine = weatherById(r.weather).items.map((i) => i.id);
        expect(r.options).toHaveLength(cfg.options);
        expect(new Set(r.options).size).toBe(cfg.options);
        expect(r.answers).toHaveLength(cfg.answers);
        for (const a of r.answers) expect(mine).toContain(a);
        // Wrong choices never belong to this weather.
        for (const o of r.options.filter((o) => !r.answers.includes(o))) expect(mine).not.toContain(o);
      }
    }
  });

  it("never calls something right wrong, and still fills the board", () => {
    for (let seed = 0; seed < 100; seed++) {
      const cfg = weatherConfig(6);
      for (const r of buildWeatherRounds(cfg, seeded(seed))) {
        expect(r.options).toHaveLength(cfg.options);
        expect(r.options.filter((o) => weatherById(r.weather).alsoFits.includes(o))).toEqual([]);
      }
    }
  });
});
