import { describe, expect, it } from "vitest";
import { seeded } from "@/game-engine/random";
import type { PlayLevel } from "@/game-engine/types";
import { pictureKeys } from "@/components/kids-ui/Icon3D";
import {
  basketFor, beatRounds, calmRounds, GIFTS, giveLine, giveRounds, hideRounds, lightRounds, MAX_SHARE, MIRROR_PICS, mirrorRounds, PACK_THINGS, packRounds, PADS, PAINTS, RHYMES, rhymeGroupOf, rhymeRounds,
  ruleRounds, shareRounds, SHARE_TEXT, TREATS, UPSETS, WAYS,
} from "./data";

const LEVELS: PlayLevel[] = [2, 3, 4, 5, 6];
const plays = <T,>(build: (l: PlayLevel, r: () => number) => T[], l: PlayLevel) => Array.from({ length: 80 }, (_, i) => build(l, seeded(i))).flat();

describe("skill games", () => {
  it("hides the friend once, and always leaves an empty bush", () => {
    for (const l of LEVELS)
      for (const r of plays(hideRounds, l)) {
        expect(r.bushes.filter((b) => b === r.who)).toHaveLength(1);
        expect(r.bushes).toContain(null);
        const there = r.bushes.filter(Boolean);
        expect(new Set(there).size).toBe(there.length);
      }
  });

  it("asks only for things on the tray, for friends who are there, with a recorded line", () => {
    for (const l of LEVELS)
      for (const r of plays(giveRounds, l)) {
        expect(new Set(r.gifts).size).toBe(r.gifts.length);
        expect(new Set(r.steps.map((s) => s.gift)).size).toBe(r.steps.length);
        for (const s of r.steps) {
          expect(r.gifts).toContain(s.gift);
          expect(r.friends).toContain(s.to);
          expect(giveLine(s.gift, s.to)).toBeTruthy();
        }
      }
  });

  it("gives enough green to arrive, and a red light on every walk", () => {
    for (const l of LEVELS)
      for (const r of plays(lightRounds, l)) {
        expect(r.lights.every((ms) => ms >= 1400)).toBe(true);
        // A steady walker (three steps a second) needs more than the first green.
        expect(r.steps * 330).toBeGreaterThan(l <= 2 ? 2000 : r.lights[0] / 2);
      }
  });

  it("puts everything Bear needs on the tray, once", () => {
    for (const l of LEVELS)
      for (const r of plays(packRounds, l)) {
        expect(new Set(r.tray).size).toBe(r.tray.length);
        for (const n of r.need) expect(r.tray).toContain(n);
        expect(r.tray.length).toBeGreaterThan(r.need.length);
      }
  });

  it("changes the rule, and every card goes to another basket under the other rule", () => {
    for (const l of LEVELS)
      for (let i = 0; i < 40; i++) {
        const rounds = ruleRounds(l, seeded(i));
        expect(rounds.some((r) => r.switched)).toBe(true);
        for (const r of rounds) expect(basketFor(r)).not.toBe(basketFor({ ...r, rule: r.rule === "color" ? "shape" : "color" }));
        for (let k = 3; k < rounds.length; k++) expect(new Set(rounds.slice(k - 3, k + 1).map((r) => r.card.color)).size).toBe(2);
      }
  });

  it("has one rhyme among the answers, and none that sounds close", () => {
    for (const lang of ["vi", "en"] as const) {
      const words = RHYMES[lang].flatMap((g) => g.words.map((w) => w.word));
      expect(new Set(words).size).toBe(words.length);
      for (const l of LEVELS)
        for (const r of plays((x, rng) => rhymeRounds(x, lang, rng), l)) {
          const g = rhymeGroupOf(lang, r.word);
          expect(r.word).not.toBe(r.answer);
          expect(new Set(r.options).size).toBe(r.options.length);
          expect(r.options.filter((o) => rhymeGroupOf(lang, o).id === g.id)).toEqual([r.answer]);
          for (const o of r.options) expect(g.near ?? []).not.toContain(rhymeGroupOf(lang, o).id);
        }
    }
  });

  it("shares out in amounts it can say", () => {
    for (const l of LEVELS)
      for (const r of plays(shareRounds, l)) {
        expect(new Set(r.friends).size).toBe(r.friends.length);
        expect(r.each).toBeLessThanOrEqual(MAX_SHARE);
        expect(SHARE_TEXT.each[r.each]).toBeTruthy();
      }
  });

  it("always offers a way that helps, and from age 4 one that does not", () => {
    for (const l of LEVELS)
      for (const r of plays(calmRounds, l)) {
        expect(r.ways.filter((w) => WAYS[w].helps).length).toBeGreaterThanOrEqual(2);
        expect(r.ways.some((w) => !WAYS[w].helps)).toBe(l >= 4);
      }
  });

  it("plays patterns on the pads there are, never one sound only", () => {
    for (const l of LEVELS)
      for (const r of plays(beatRounds, l)) {
        expect(r.pads).toBeLessThanOrEqual(PADS.length);
        expect(r.notes.every((n) => n < r.pads)).toBe(true);
        expect(new Set(r.notes).size).toBeGreaterThan(1);
      }
  });

  it("draws mirror pictures with even rows and known paints", () => {
    for (const p of MIRROR_PICS) {
      expect(new Set(p.half.map((r) => r.length)).size, p.id).toBe(1);
      for (const ch of p.half.join("")) if (ch !== ".") expect(PAINTS[ch], `${p.id} ${ch}`).toBeTruthy();
    }
    for (const l of LEVELS) expect(new Set(mirrorRounds(l, seeded(1)).map((r) => r.pic)).size).toBe(mirrorRounds(l).length);
  });

  it("is at least as long at 5+ as at 5", () => {
    for (const f of [lightRounds, packRounds, ruleRounds, shareRounds, calmRounds, beatRounds, mirrorRounds, (l: PlayLevel) => rhymeRounds(l, "vi")]) expect(f(6).length).toBeGreaterThanOrEqual(f(5).length);
  });

  it("has our own drawing for every picture", () => {
    const all = [...GIFTS, ...PACK_THINGS, ...TREATS, ...UPSETS, ...PADS, ...Object.values(WAYS), ...RHYMES.vi.flatMap((g) => g.words), ...RHYMES.en.flatMap((g) => g.words)].map((x) => x.emoji);
    expect(all.filter((e) => !pictureKeys(e))).toEqual([]);
  });
});
