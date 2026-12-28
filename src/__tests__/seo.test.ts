import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/app/site";
import { GAMES, getGame } from "@/game-engine/registry";

const paths = sitemap().map((entry) => new URL(entry.url).pathname);

describe("robots.txt and sitemap.xml", () => {
  it("lets crawlers in, keeps them out of the API and points to the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
    });
  });

  it("lists every game once, on the public address", () => {
    expect(new Set(paths).size).toBe(paths.length);
    for (const entry of sitemap()) expect(entry.url.startsWith(`${SITE_URL}/`), entry.url).toBe(true);
    for (const g of GAMES) expect(paths).toContain(`/games/${g.id}`);
  });

  it("lists only pages that exist", () => {
    for (const path of paths) {
      const game = path.match(/^\/games\/(.+)$/);
      if (game) expect(getGame(game[1]), path).toBeDefined();
      else expect(existsSync(fileURLToPath(new URL(`../app${path === "/" ? "" : path}/page.tsx`, import.meta.url))), path).toBe(true);
    }
  });
});
