// Generates public/sw.js with a fresh cache version and the list of pages to precache.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const registry = readFileSync(join(root, "src/game-engine/registry.ts"), "utf8");
const gamesBlock = registry.slice(registry.indexOf("export const GAMES"));
const ids = [...gamesBlock.matchAll(/^\s{4}id: "([^"]+)"/gm)].map((m) => m[1]);
if (ids.length === 0) throw new Error("No games found in registry");

const pages = ["/", ...ids.map((id) => `/games/${id}`)];
const version = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 8) || Date.now().toString(36);

const out = readFileSync(join(root, "scripts/sw.template.js"), "utf8")
  .replace("__VERSION__", version)
  .replace("__PAGES__", JSON.stringify(pages));
writeFileSync(join(root, "public/sw.js"), out);
console.log(`sw.js: version ${version}, ${pages.length} pages`);
