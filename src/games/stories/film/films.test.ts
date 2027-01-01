import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STORIES } from "../data";
import { FILMS } from "./films";

describe("story films", () => {
  it("has a shot for every page of every story", () => {
    expect(Object.keys(FILMS).sort()).toEqual(STORIES.map((s) => s.id).sort());
    for (const s of STORIES) {
      const { shots, poster } = FILMS[s.id];
      expect(shots, s.id).toHaveLength(s.pages.length);
      expect(shots[poster[0]], s.id).toBeDefined();
    }
  });

  // One test per story: rendering them all takes about as long as one test may.
  it.each(Object.entries(FILMS))("draws every moment of %s, also long after the voice is done", (id, { shots }) => {
    shots.forEach((shot, i) => {
      for (let t = 0; t < shot.min + 12; t += 0.31) {
        const svg = renderToStaticMarkup(createElement(Fragment, null, shot.draw(t)));
        expect(svg.length, `${id} ${i + 1} at ${t}`).toBeGreaterThan(500);
        expect(svg, `${id} ${i + 1} at ${t}`).not.toMatch(/NaN|undefined|Infinity/);
      }
    });
  });
});
