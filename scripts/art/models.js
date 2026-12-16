// 3D artwork for the home screen, in the same soft, rounded style as the
// lesson scenes. Rendered to PNG by render.mjs (plain browser ES module).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const mat = (color) => new THREE.MeshLambertMaterial({ color });
function add(g, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  g.add(m);
  return m;
}
const rbox = (g, size, color, pos, rot, r = 0.08) => add(g, new RoundedBoxGeometry(...size, 4, Math.min(r, ...size.map((s) => s / 2 - 0.001))), color, pos, rot);
const ball = (g, r, color, pos, scale) => add(g, new THREE.SphereGeometry(r, 32, 20), color, pos, [0, 0, 0], scale);
const cyl = (g, rt, rb, h, color, pos, rot) => add(g, new THREE.CylinderGeometry(rt, rb, h, 32), color, pos, rot);
const torus = (g, r, t, color, pos, rot, arc = Math.PI * 2) => add(g, new THREE.TorusGeometry(r, t, 12, 32, arc), color, pos, rot);
const SKIN = 0xffd2b0;
const WHITE = 0xfafafa;

/** Each model sits on y = 0 and fits roughly in a 2-unit cube. */
export const MODELS = {
  home(g) {
    rbox(g, [1.5, 1.05, 1.2], 0xfff3d6, [0, 0.52, 0]);
    // Roof: two rounded slabs.
    for (const s of [-1, 1]) rbox(g, [0.95, 0.12, 1.42], 0xe2574c, [s * 0.4, 1.33, 0], [0, 0, -s * 0.62], 0.05);
    rbox(g, [0.2, 0.42, 0.2], 0xb0473c, [0.45, 1.55, -0.25]);
    rbox(g, [0.36, 0.6, 0.06], 0x9c5b3b, [0, 0.3, 0.61], [0, 0, 0], 0.03);
    ball(g, 0.03, 0xffd54f, [0.1, 0.3, 0.65]);
    for (const x of [-0.5, 0.5]) {
      rbox(g, [0.32, 0.32, 0.06], 0x8fd3ff, [x, 0.65, 0.61], [0, 0, 0], 0.03);
      rbox(g, [0.36, 0.04, 0.08], WHITE, [x, 0.65, 0.62], [0, 0, 0], 0.02);
      rbox(g, [0.04, 0.36, 0.08], WHITE, [x, 0.65, 0.62], [0, 0, 0], 0.02);
    }
    for (const x of [-0.85, 0.85]) {
      ball(g, 0.2, 0x66bb6a, [x, 0.17, 0.35]);
      ball(g, 0.05, 0xff8a80, [x + 0.06, 0.32, 0.5]);
    }
  },
  market(g) {
    const blue = 0x1e88e5;
    rbox(g, [1.3, 0.75, 0.9], blue, [0, 0.95, 0], [0, 0, 0], 0.08);
    rbox(g, [1.18, 0.65, 0.78], 0xbbdefb, [0, 1.02, 0], [0, 0, 0], 0.06);
    // Shopping peeking out.
    ball(g, 0.22, 0xe53935, [-0.35, 1.42, 0.05]);
    ball(g, 0.2, 0xfb8c00, [0.05, 1.45, -0.1]);
    rbox(g, [0.26, 0.5, 0.22], WHITE, [0.4, 1.5, 0.05]);
    rbox(g, [0.27, 0.12, 0.23], blue, [0.4, 1.62, 0.05], [0, 0, 0], 0.04);
    ball(g, 0.12, 0x66bb6a, [0.05, 1.48, 0.25], [1, 1.4, 1]);
    cyl(g, 0.05, 0.05, 0.9, 0xe53935, [0.78, 1.45, 0], [Math.PI / 2, 0, 0]);
    for (const z of [-0.35, 0.35]) cyl(g, 0.035, 0.035, 0.6, 0x90a4ae, [0.72, 1.15, z], [0, 0, -0.3]);
    rbox(g, [1.2, 0.06, 0.8], 0x90a4ae, [0, 0.45, 0], [0, 0, 0], 0.03);
    for (const x of [-0.45, 0.45]) for (const z of [-0.32, 0.32]) {
      cyl(g, 0.03, 0.03, 0.4, 0x90a4ae, [x, 0.4, z]);
      cyl(g, 0.12, 0.12, 0.08, 0x37474f, [x, 0.12, z], [Math.PI / 2, 0, 0]);
    }
  },
  body(g) {
    // A whole child cheering with both arms up: head, arms, tummy, legs and
    // feet all show, and the wide pose fills the round tile.
    const shirt = 0xff8a65;
    const hair = 0x5d4037;
    for (const s of [-1, 1]) {
      rbox(g, [0.26, 0.14, 0.38], 0xe53935, [s * 0.2, 0.07, 0.05], [0, 0, 0], 0.06);
      cyl(g, 0.1, 0.1, 0.36, SKIN, [s * 0.18, 0.32, 0], [0, 0, s * 0.12]);
    }
    rbox(g, [0.66, 0.3, 0.4], 0x1e88e5, [0, 0.6, 0], [0, 0, 0], 0.12);
    rbox(g, [0.7, 0.5, 0.42], shirt, [0, 0.96, 0], [0, 0, 0], 0.18);
    ball(g, 0.1, 0xffeb3b, [0, 0.98, 0.21], [1, 1, 0.3]);
    // Arms up in a cheer.
    const arm = (shoulder, up) => {
      const t = Math.atan2(-up[0], up[1]);
      cyl(g, 0.085, 0.08, 0.42, SKIN, [shoulder[0] + up[0] * 0.24, shoulder[1] + up[1] * 0.24, 0], [0, 0, t]);
      ball(g, 0.12, shirt, [shoulder[0] + up[0] * 0.05, shoulder[1] + up[1] * 0.05, 0]);
      ball(g, 0.11, SKIN, [shoulder[0] + up[0] * 0.48, shoulder[1] + up[1] * 0.48, 0]);
    };
    arm([-0.36, 1.1], [-0.8, 0.6]);
    arm([0.36, 1.1], [0.8, 0.6]);
    // A big head, picture-book style.
    ball(g, 0.46, SKIN, [0, 1.62, 0]);
    ball(g, 0.48, hair, [0, 1.74, -0.09], [1, 0.82, 1]);
    ball(g, 0.15, hair, [-0.15, 2.0, 0.25], [1.3, 0.6, 1]);
    for (const s of [-1, 1]) {
      ball(g, 0.1, SKIN, [s * 0.46, 1.6, 0], [0.6, 1, 0.6]);
      ball(g, 0.06, 0x2b2b33, [s * 0.16, 1.64, 0.41]);
      ball(g, 0.02, WHITE, [s * 0.16 + 0.02, 1.67, 0.46]);
      ball(g, 0.075, 0xf48fb1, [s * 0.28, 1.51, 0.36], [1, 0.6, 0.5]);
    }
    torus(g, 0.11, 0.026, 0xc62828, [0, 1.5, 0.41], [0, 0, Math.PI], Math.PI);
    ball(g, 0.055, 0xf5b895, [0, 1.57, 0.46]);
  },
  school(g) {
    rbox(g, [1.7, 0.9, 0.9], 0xffe082, [0, 0.45, 0]);
    rbox(g, [0.7, 1.35, 0.95], 0xffca28, [0, 0.68, 0.03]);
    for (const s of [-1, 1]) rbox(g, [0.48, 0.1, 1.05], 0x1e88e5, [s * 0.2, 1.48, 0.03], [0, 0, -s * 0.6], 0.04);
    for (const s of [-1, 1]) rbox(g, [0.6, 0.1, 1.0], 0x42a5f5, [s * 0.62, 0.95, 0], [0, 0, 0], 0.04);
    cyl(g, 0.2, 0.2, 0.06, WHITE, [0, 1.05, 0.5], [Math.PI / 2, 0, 0]);
    rbox(g, [0.03, 0.14, 0.02], 0x37474f, [0, 1.09, 0.54], [0, 0, 0], 0.01);
    rbox(g, [0.11, 0.03, 0.02], 0x37474f, [0.04, 1.05, 0.54], [0, 0, 0], 0.01);
    rbox(g, [0.3, 0.45, 0.06], 0xe53935, [0, 0.23, 0.5], [0, 0, 0], 0.03);
    for (const x of [-0.6, 0.6]) rbox(g, [0.3, 0.28, 0.06], 0x8fd3ff, [x, 0.5, 0.46], [0, 0, 0], 0.03);
    cyl(g, 0.02, 0.02, 0.6, 0x9e9e9e, [0, 1.95, 0.03]);
    rbox(g, [0.3, 0.18, 0.03], 0xe53935, [0.16, 2.12, 0.03], [0, 0, 0], 0.02);
  },
  park(g) {
    // A little park: a big tree, a slide and a bench on an oval lawn.
    add(g, new THREE.CylinderGeometry(1, 1, 0.1, 48), 0x9ccc65, [0.05, 0.05, 0], [0, 0, 0], [1.1, 1, 0.85]);
    add(g, new THREE.CylinderGeometry(1, 1, 0.02, 32), 0xe8d3a9, [0.3, 0.1, 0.5], [0, 0, 0], [0.75, 1, 0.2]);
    // Tree.
    cyl(g, 0.12, 0.19, 1.1, 0x8d6e63, [-0.6, 0.6, -0.35]);
    ball(g, 0.58, 0x66bb6a, [-0.6, 1.5, -0.35]);
    ball(g, 0.42, 0x81c784, [-0.2, 1.32, -0.2]);
    ball(g, 0.44, 0x4caf50, [-1.0, 1.3, -0.35]);
    ball(g, 0.38, 0x81c784, [-0.58, 1.95, -0.3]);
    for (const [x, y, z, c] of [[-0.4, 1.55, 0.18, 0xe53935], [-0.85, 1.42, 0.05, 0xffca28], [-0.15, 1.28, 0.2, 0xe53935], [-0.65, 1.85, 0.02, 0xec407a]]) ball(g, 0.065, c, [x, y, z]);
    // Slide: ladder, platform and a yellow chute.
    const sx = 0.2, sz = -0.25;
    for (const x of [sx - 0.17, sx + 0.17]) for (const z of [sz - 0.17, sz + 0.17]) cyl(g, 0.035, 0.035, 0.95, 0x1e88e5, [x, 0.55, z]);
    rbox(g, [0.42, 0.08, 0.42], 0xe53935, [sx, 1.02, sz], [0, 0, 0], 0.03);
    for (const s of [-1, 1]) torus(g, 0.19, 0.03, 0xe53935, [sx, 1.06, sz + s * 0.2], [0, 0, 0], Math.PI);
    for (let i = 0; i < 4; i++) rbox(g, [0.05, 0.04, 0.36], 0x42a5f5, [sx - 0.19, 0.25 + i * 0.22, sz], [0, 0, 0], 0.02);
    const len = 1.05, ang = 0.8;
    const cx = sx + 0.2 + Math.cos(ang) * len * 0.5, cy = 1.02 - Math.sin(ang) * len * 0.5;
    rbox(g, [len, 0.06, 0.4], 0xffca28, [cx, cy, sz], [0, 0, -ang], 0.03);
    for (const s of [-1, 1]) rbox(g, [len, 0.12, 0.04], 0xffa000, [cx, cy + 0.04, sz + s * 0.2], [0, 0, -ang], 0.02);
    // Bench.
    const bx = -0.45, bz = 0.45;
    for (let i = 0; i < 3; i++) rbox(g, [0.75, 0.04, 0.09], 0xb5713c, [bx, 0.36, bz - 0.1 + i * 0.1], [0, 0, 0], 0.02);
    for (let i = 0; i < 2; i++) rbox(g, [0.75, 0.08, 0.04], 0xb5713c, [bx, 0.5 + i * 0.12, bz - 0.17], [0, 0, 0], 0.02);
    for (const x of [-0.3, 0.3]) for (const z of [-0.14, 0.12]) rbox(g, [0.05, 0.28, 0.05], 0x5d4037, [bx + x, 0.22, bz + z], [0, 0, 0], 0.015);
    for (const x of [-0.3, 0.3]) rbox(g, [0.05, 0.3, 0.04], 0x5d4037, [bx + x, 0.52, bz - 0.19], [0, 0, 0], 0.015);
    // Flowers.
    for (const [x, z, c] of [[1.05, 0.35, 0xff7043], [0.75, 0.6, 0xffeb3b], [-1.1, 0.35, 0xab47bc], [0.75, -0.6, 0xec407a]]) {
      cyl(g, 0.015, 0.015, 0.2, 0x388e3c, [x, 0.2, z]);
      ball(g, 0.07, c, [x, 0.32, z], [1, 0.6, 1]);
    }
  },
  doctor(g) {
    rbox(g, [1.5, 1.05, 0.6], WHITE, [0, 0.55, 0], [0, 0, 0], 0.14);
    rbox(g, [1.52, 0.1, 0.62], 0xe0e0e0, [0, 0.82, 0], [0, 0, 0], 0.04);
    rbox(g, [0.5, 0.14, 0.04], 0xe53935, [0, 0.5, 0.31], [0, 0, 0], 0.04);
    rbox(g, [0.14, 0.5, 0.04], 0xe53935, [0, 0.5, 0.31], [0, 0, 0], 0.04);
    torus(g, 0.22, 0.05, 0x90a4ae, [0, 1.1, 0], [0, 0, 0], Math.PI);
    // A stethoscope draped over the top.
    torus(g, 0.32, 0.025, 0x1e88e5, [0.25, 1.08, 0.12], [Math.PI / 2 - 0.2, 0, 0], Math.PI * 1.3);
    cyl(g, 0.09, 0.09, 0.05, 0xb0bec5, [0.6, 0.86, 0.35], [Math.PI / 2, 0, 0]);
  },
};
