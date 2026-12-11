// Renders the mascot to PNG app icons. Run once after changing the mascot:
//   node scripts/generate-icons.mjs   (needs Playwright + Chromium available)
import { createRequire } from "node:module";
// Uses the globally installed Playwright if it is not a project dependency (set NODE_PATH).
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync } from "node:fs";

const bear = (scale) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#FFE9B8"/>
  <g transform="translate(60 62) scale(${scale}) translate(-60 -64)">
    <circle cx="28" cy="30" r="17" fill="#C98B5B"/><circle cx="92" cy="30" r="17" fill="#C98B5B"/>
    <circle cx="28" cy="30" r="9" fill="#F4C7A1"/><circle cx="92" cy="30" r="9" fill="#F4C7A1"/>
    <circle cx="60" cy="64" r="44" fill="#D99A6C"/>
    <ellipse cx="60" cy="80" rx="22" ry="17" fill="#F6D7B8"/><ellipse cx="60" cy="72" rx="7" ry="5" fill="#5B3A29"/>
    <circle cx="30" cy="76" r="7" fill="#FF9AA2" opacity="0.7"/><circle cx="90" cy="76" r="7" fill="#FF9AA2" opacity="0.7"/>
    <circle cx="44" cy="58" r="6" fill="#3B2618"/><circle cx="76" cy="58" r="6" fill="#3B2618"/>
    <circle cx="46" cy="56" r="2" fill="#fff"/><circle cx="78" cy="56" r="2" fill="#fff"/>
    <path d="M52 84 q8 7 16 0" stroke="#5B3A29" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

const targets = [
  ["icon-192.png", 192, 0.92],
  ["icon-512.png", 512, 0.92],
  ["icon-maskable-512.png", 512, 0.68],
  ["apple-touch-icon.png", 180, 0.85],
];

mkdirSync("public/icons", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, scale] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0">${bear(scale).replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: false });
  console.log("wrote", name);
}
await browser.close();
