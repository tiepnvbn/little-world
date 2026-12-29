import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Metadata } from "next";
import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/app/site";
import { GAMES, PATH_GAMES, getGame } from "@/game-engine/registry";

// next/font only works inside the Next.js compiler; the layout is imported for its metadata.
vi.mock("next/font/google", () => ({ Baloo_2: () => ({ variable: "" }) }));

/** Screens that only make sense mid-play; the sitemap leaves them out too. */
const HIDDEN = ["/album", "/pet", "/trip", "/roadmap/done", "/calm/bedtime"];

/** The robots value a page ends up with: its own, or else the one from the root layout. */
async function robotsOf(path: string): Promise<Metadata["robots"]> {
  const layout: { metadata: Metadata } = await import("@/app/layout");
  const game = path.match(/^\/games\/(.+)$/);
  let page: Metadata;
  if (game) {
    const { generateMetadata } = await import("@/app/games/[gameId]/page");
    page = await generateMetadata({ params: Promise.resolve({ gameId: game[1] }), searchParams: Promise.resolve({}) });
  } else {
    const file = `../app${path === "/" ? "" : path}/page.tsx`;
    page = ((await import(/* @vite-ignore */ file)) as { metadata?: Metadata }).metadata ?? {};
  }
  return { ...layout.metadata, ...page }.robots;
}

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

describe("noindex", () => {
  it("is absent from every page in the sitemap", async () => {
    for (const path of paths) expect(await robotsOf(path), path).toBeUndefined();
  });

  it("stays on the screens that only make sense mid-play", async () => {
    for (const path of [...HIDDEN, ...PATH_GAMES.map((g) => `/games/${g.id}`)]) {
      expect(await robotsOf(path), path).toEqual({ index: false });
      expect(paths).not.toContain(path);
    }
  });
});
