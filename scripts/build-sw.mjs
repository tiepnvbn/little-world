// Generates public/sw.js with a fresh cache version and the list of pages to precache.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const registry = readFileSync(join(root, "src/game-engine/registry.ts"), "utf8");
const gamesBlock = registry.slice(registry.indexOf("export const GAMES"));
const ids = [...gamesBlock.matchAll(/^\s{4}id: "([^"]+)"/gm)].map((m) => m[1]);
if (ids.length === 0) throw new Error("No games found in registry");

const pages = ["/", "/play", "/album", "/pet", "/together", "/calm", "/calm/bedtime", "/trip", "/roadmap", "/roadmap/done", ...ids.map((id) => `/games/${id}`)];
// Real sound effects are small: precache them so they play offline from the start.
const sounds = ["", "animals/"].flatMap((dir) =>
  readdirSync(join(root, "public/sounds", dir))
    .filter((f) => f.endsWith(".mp3"))
    .map((f) => `/sounds/${dir}${f}`),
);
// Pictures used by the home screen and the world map (a few small files).
const art = readdirSync(join(root, "public/art"), { recursive: true })
  .map((f) => String(f).split("\\").join("/"))
  .filter((f) => /\.(?:png|jpe?g|webp|svg)$/.test(f))
  .map((f) => `/art/${f}`);
// Clips recorded again under the same name: phones drop their saved copy once.
const retaken = JSON.parse(readFileSync(join(root, "scripts/voice/retaken.json"), "utf8"));
const version = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 8) || Date.now().toString(36);

const out = readFileSync(join(root, "scripts/sw.template.js"), "utf8")
  .replace("__VERSION__", version)
  .replace("__PAGES__", JSON.stringify(pages))
  .replace("__SOUNDS__", JSON.stringify(sounds))
  .replace("__RETAKEN__", JSON.stringify(retaken))
  .replace("__ART__", JSON.stringify(art));
writeFileSync(join(root, "public/sw.js"), out);
// The same version for the page (read by next.config) and for update checks.
writeFileSync(join(root, "public/version.json"), JSON.stringify({ version, builtAt: new Date().toISOString() }));
console.log(`sw.js: version ${version}, ${pages.length} pages, ${sounds.length} sounds, ${art.length} pictures`);
