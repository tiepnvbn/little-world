// Renders the 3D artwork in models.js to PNG files under public/art/.
// Usage: node scripts/art/render.mjs   (uses the pre-installed Playwright Chromium)
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { createRequire } from "node:module";

// Playwright is pre-installed globally in the dev container (not a project dependency).
const { chromium } = createRequire(import.meta.url)("playwright");

const root = resolve(import.meta.dirname, "..", "..");
const OUT = join(root, "public", "art", "places");
const SIZE = 384;

const page = `<!doctype html><html><body style="margin:0;background:transparent">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/examples/jsm/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { MODELS } from "/scripts/art/models.js";
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(${SIZE}, ${SIZE});
document.body.appendChild(renderer.domElement);
window.renderArt = (name) => {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(2, 4, 5); scene.add(sun);
  const back = new THREE.DirectionalLight(0xffffff, 0.6); back.position.set(-3, 2, -4); scene.add(back);
  const g = new THREE.Group(); MODELS[name](g); g.rotation.y = -0.45; scene.add(g);
  const box = new THREE.Box3().setFromObject(g); const c = box.getCenter(new THREE.Vector3()); const s = box.getSize(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const dist = Math.max(s.x, s.y, s.z) * 2.35;
  cam.position.set(c.x, c.y + dist * 0.38, c.z + dist); cam.lookAt(c);
  renderer.setClearColor(0x000000, 0); renderer.render(scene, cam);
  return renderer.domElement.toDataURL("image/png");
};
window.names = Object.keys(MODELS);
</script></body></html>`;

const types = { ".js": "text/javascript", ".mjs": "text/javascript" };
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(page);
  try {
    const file = resolve(root, "." + url);
    if (!file.startsWith(root)) throw new Error("outside");
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const tab = await browser.newPage();
tab.on("pageerror", (e) => console.error(e));
await tab.goto(`http://localhost:${port}/`);
await tab.waitForFunction(() => window.renderArt);
await mkdir(OUT, { recursive: true });
for (const name of await tab.evaluate(() => window.names)) {
  const data = await tab.evaluate((n) => window.renderArt(n), name);
  await writeFile(join(OUT, `${name}.png`), Buffer.from(data.split(",")[1], "base64"));
  console.log(`public/art/places/${name}.png`);
}
await browser.close();
server.close();
