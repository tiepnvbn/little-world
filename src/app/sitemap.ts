import type { MetadataRoute } from "next";
import { GAMES } from "@/game-engine/registry";
import { SITE_URL } from "./site";

/**
 * Pages worth opening from a link. Screens that only make sense mid-play or show
 * what is saved on the device (album, pet, trip, roadmap/done, calm/bedtime) and
 * the PATH_GAMES lessons, which are opened from the path, are left out;
 * those pages also set noindex.
 */
const PAGES = ["/", "/play", "/together", "/calm", "/roadmap", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGES, ...GAMES.map((g) => `/games/${g.id}`)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
