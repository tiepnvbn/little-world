// Draws the flat icons in scripts/art/icons: one SVG each under public/art/icons/
// (and the six map places under public/art/places/),
// the list of them in src/components/kids-ui/icons3d.ts, and a colour font with the
// same pictures, so an emoji inside a sentence matches the big ones.
// Usage: node scripts/art/build-icons.mjs [--font]
// --font needs nanoemoji on the PATH (pip install nanoemoji brotli) and takes about two minutes.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import icons from "./icons/index.mjs";
import { svg } from "./icons/lib.mjs";
import places from "./icons/map.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const out = join(root, "public", "art", "icons");
const points = (e) => [...e].map((c) => c.codePointAt(0));
const key = (e) => points(e).filter((c) => c !== 0xfe0f).map((c) => c.toString(16)).join("-");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// Two decimals are plenty in a 128 unit box and keep the files small.
const draw = (body) => svg(body).replace(/\d+\.\d{3,}/g, (n) => String(+(+n).toFixed(2)));
const files = Object.fromEntries(Object.entries(icons).map(([emoji, body]) => [key(emoji), draw(body)]));
const keys = Object.keys(files).sort();
for (const k of keys) writeFileSync(join(out, `${k}.svg`), files[k]);
for (const [id, body] of Object.entries(places)) writeFileSync(join(root, "public/art/places", `${id}.svg`), draw(body));
writeFileSync(
  join(root, "src/components/kids-ui/icons3d.ts"),
  `/**
 * Emoji that have a picture of our own in public/art/icons, named by code points.
 * Written by scripts/art/build-icons.mjs: draw a new one in scripts/art/icons and run it.
 */
export const ICONS_3D = new Set<string>(${JSON.stringify(keys)});
`,
);
console.log(`${keys.length} icons, ${Math.round(Object.values(files).join("").length / 1024)} KB`);

if (process.argv.includes("--font")) {
  const tmp = mkdtempSync(join(tmpdir(), "lw-icons-"));
  // The font tool reads the code points from the file name: emoji_u1f436.svg.
  const names = keys.map((k) => {
    const f = join(tmp, `emoji_u${k.replaceAll("-", "_")}.svg`);
    writeFileSync(f, files[k]);
    return f;
  });
  execFileSync("nanoemoji", ["--color_format=glyf_colr_1", "--family=LW Pics", "--output_file=LWPics.ttf", `--build_dir=${join(tmp, "build")}`, ...names], { cwd: tmp, stdio: "inherit" });
  mkdirSync(join(root, "public/fonts/lw-pics"), { recursive: true });
  execFileSync("fonttools", ["ttLib.woff2", "compress", "-o", join(root, "public/fonts/lw-pics/pics.woff2"), join(tmp, "build", "LWPics.ttf")]);
  rmSync(tmp, { recursive: true, force: true });

  // Only the emoji themselves (and the joiners between them) come from this font.
  const used = [...new Set([0x200d, 0xfe0f, ...Object.keys(icons).flatMap(points)])].sort((a, b) => a - b);
  const ranges = [];
  for (const c of used) {
    const last = ranges.at(-1);
    if (last && c === last[1] + 1) last[1] = c;
    else ranges.push([c, c]);
  }
  const hex = (c) => c.toString(16);
  writeFileSync(
    join(root, "src/app/lw-pics.css"),
    `/* Written by scripts/art/build-icons.mjs --font: our own icons (public/art/icons) as a colour font. */
@font-face {
  font-family: "LW Pics";
  font-display: swap;
  src: url("/fonts/lw-pics/pics.woff2") format("woff2");
  unicode-range: ${ranges.map(([a, b]) => `U+${hex(a)}${a === b ? "" : `-${hex(b)}`}`).join(", ")};
}
`,
  );
}
