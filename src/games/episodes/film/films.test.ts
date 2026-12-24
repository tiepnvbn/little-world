import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EPISODES, type Beat } from "../data";
import { EPISODE_FILMS } from "./films";
import { REST, type Play, type Scene } from "./play";

/** Moments of a scene as a child could reach them: untouched, half way, a slip, and solved. */
function moments(b: Beat, scene: Scene): Play[] {
  const all: Play[] = [];
  const at = (p: Partial<Play>) => all.push({ ...REST, ...p });
  for (let t = 0; t < scene.min + 10; t += 0.47) at({ t });
  const seconds = [0, 0.2, 0.5, 0.9, 1.4, 2.1, 2.9, 5, 99];
  const things = b.kind === "count" ? b.n : b.kind === "act" ? b.taps : b.kind === "rub" ? (b.next?.length ?? 0) + 1 : 0;
  for (const s of seconds) {
    if (b.kind === "choose")
      b.options.forEach((o, i) => {
        if (o.ok) at({ t: 3 + s, pick: i, picked: s, over: s, keep: { paper: i } });
        else if (s < 3) at({ t: 3 + s, wrong: i, oops: s });
      });
    if (b.kind === "find") {
      at({ t: 3 + s, n: 1, done: [b.target], last: s, over: s });
      if (s < 3) at({ t: 3 + s, wrong: 0, oops: s });
    }
    for (let n = 1; n <= things; n++) {
      const done = Array.from({ length: n }, (_, i) => i);
      const clean = scene.rubs?.map((r) => (r.step < n ? 1 : 0.4)) ?? [];
      at({ t: 3 + s, n, done, last: s, clean, at: [240, 200], ago: (i) => (i < n ? s + (n - 1 - i) : -1), over: n === things ? s : -1 });
    }
  }
  return all;
}

describe("episode films", () => {
  it("has a scene for every beat, with something to touch wherever the child helps", () => {
    expect(Object.keys(EPISODE_FILMS).sort()).toEqual(EPISODES.map((e) => e.id).sort());
    for (const e of EPISODES) {
      const { scenes, poster } = EPISODE_FILMS[e.id];
      expect(scenes, e.id).toHaveLength(e.beats.length);
      expect(scenes[poster[0]], e.id).toBeDefined();
      e.beats.forEach((b, i) => {
        const s = scenes[i];
        const name = `${e.id} ${i}`;
        const spots = s.spots?.(REST).length ?? 0;
        if (b.kind === "choose") expect(s.options?.length ?? spots, name).toBe(b.options.length);
        if (b.kind === "count") expect(spots, name).toBe(b.n);
        if (b.kind === "find") expect(spots, name).toBeGreaterThan(b.target);
        if (b.kind === "act") expect(spots, name).toBeGreaterThan(0);
        if (b.kind === "rub") expect(new Set(s.rubs?.map((r) => r.step)).size, name).toBe((b.next?.length ?? 0) + 1);
      });
    }
  });

  it("keeps everything to touch in sight on an upright phone, and big enough", () => {
    for (const e of EPISODES)
      EPISODE_FILMS[e.id].scenes.forEach((s, i) => {
        const cam = s.cam?.({ ...REST, t: 9 }) ?? {};
        const z = cam.z ?? 1;
        const tx = Math.min(0, Math.max(480 - 480 * z, 240 - (cam.x ?? 240) * z));
        for (const spot of [...(s.spots?.(REST) ?? []), ...(s.rubs ?? [])]) {
          const x = spot.x * z + tx;
          expect(x, `${e.id} ${i}`).toBeGreaterThan(55);
          expect(x, `${e.id} ${i}`).toBeLessThan(425);
          expect(spot.r * z, `${e.id} ${i}`).toBeGreaterThanOrEqual(32);
        }
      });
  });

  it("draws every moment a child can reach", () => {
    for (const e of EPISODES)
      e.beats.forEach((b, i) => {
        const scene = EPISODE_FILMS[e.id].scenes[i];
        for (const p of moments(b, scene)) {
          const svg = renderToStaticMarkup(createElement(Fragment, null, scene.draw(p)));
          expect(svg.length, `${e.id} ${i}`).toBeGreaterThan(500);
          expect(svg, `${e.id} ${i} at ${p.t}`).not.toMatch(/NaN|undefined|Infinity/);
        }
      });
  });
});
