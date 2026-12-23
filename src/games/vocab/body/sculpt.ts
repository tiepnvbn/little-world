import * as THREE from "three";

/**
 * A tiny sculpting kit: soft shapes are described by a distance function
 * (negative inside, positive outside), melted together, then turned into a
 * smooth mesh. No model files, so it works offline.
 */
export type Sdf = (x: number, y: number, z: number) => number;
export type V3 = [number, number, number];

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 at `a`, 1 at `b`, eased in between. */
export const ease = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Union of two shapes with a soft join of size `k`. */
export const melt = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** `a` with `b` removed, with a soft edge of size `k`. */
export const carve = (a: number, b: number, k: number) => -melt(-a, b, k);
/** Where both shapes overlap, with a soft edge of size `k`. */
export const overlap = (a: number, b: number, k: number) => -melt(-a, -b, k);

export function ball(x: number, y: number, z: number, c: V3, r: V3) {
  const px = x - c[0];
  const py = y - c[1];
  const pz = z - c[2];
  const k0 = Math.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2);
  const k1 = Math.sqrt((px / r[0] ** 2) ** 2 + (py / r[1] ** 2) ** 2 + (pz / r[2] ** 2) ** 2);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
}

/** A rod from a to b whose radius goes from ra to rb. */
export function rod(x: number, y: number, z: number, a: V3, b: V3, ra: number, rb: number) {
  const bx = b[0] - a[0];
  const by = b[1] - a[1];
  const bz = b[2] - a[2];
  const px = x - a[0];
  const py = y - a[1];
  const pz = z - a[2];
  const t = clamp01((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
}

const E = 0.003;
/** Direction pointing straight out of the shape. */
export function outward(f: Sdf, x: number, y: number, z: number): V3 {
  const a = f(x + E, y - E, z - E);
  const b = f(x - E, y - E, z + E);
  const c = f(x - E, y + E, z - E);
  const d = f(x + E, y + E, z + E);
  const nx = a - b - c + d;
  const ny = -a - b + c + d;
  const nz = -a + b - c + d;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}

/** Slides from `from` along `dir` until the shape's surface. */
export function landOn(f: Sdf, from: V3, dir: V3): V3 {
  const p: V3 = [...from];
  for (let i = 0; i < 48; i++) {
    const d = f(p[0], p[1], p[2]);
    if (Math.abs(d) < 0.0005) break;
    for (let k = 0; k < 3; k++) p[k] += dir[k] * d * 0.8;
  }
  return p;
}

/** Cells per block; blocks far from the surface are skipped. */
const BLOCK = 6;

/** Turns a shape into triangles ("surface nets"): points on the surface, their normals, and faces. */
export function meshOf(f: Sdf, min: V3, max: V3, cell: number) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell / BLOCK) * BLOCK + 1);
  const [nx, ny, nz] = n;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const val = new Float32Array(nx * ny * nz).fill(NaN);
  const reach = BLOCK * cell * 0.87 * 1.35;
  const blocks: V3[] = [];
  for (let k = 0; k < nz - 1; k += BLOCK)
    for (let j = 0; j < ny - 1; j += BLOCK)
      for (let i = 0; i < nx - 1; i += BLOCK) {
        const h = BLOCK / 2;
        if (Math.abs(f(min[0] + (i + h) * cell, min[1] + (j + h) * cell, min[2] + (k + h) * cell)) > reach) continue;
        blocks.push([i, j, k]);
        for (let c = k; c <= k + BLOCK; c++)
          for (let b = j; b <= j + BLOCK; b++)
            for (let a = i; a <= i + BLOCK; a++) {
              const id = at(a, b, c);
              if (Number.isNaN(val[id])) val[id] = f(min[0] + a * cell, min[1] + b * cell, min[2] + c * cell);
            }
      }

  const points: number[] = [];
  const normals: number[] = [];
  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const each = (go: (i: number, j: number, k: number) => void) => {
    for (const [i, j, k] of blocks)
      for (let c = k; c < k + BLOCK; c++) for (let b = j; b < j + BLOCK; b++) for (let a = i; a < i + BLOCK; a++) go(a, b, c);
  };
  each((i, j, k) => {
    let count = 0;
    let sx = 0;
    let sy = 0;
    let sz = 0;
    // The 12 edges of the cell: where each one crosses the surface.
    for (let axis = 0; axis < 3; axis++)
      for (let e = 0; e < 4; e++) {
        const u = e & 1;
        const v = e >> 1;
        const o = axis === 0 ? [0, u, v] : axis === 1 ? [u, 0, v] : [u, v, 0];
        const d0 = val[at(i + o[0], j + o[1], k + o[2])];
        const d1 = val[at(i + o[0] + (axis === 0 ? 1 : 0), j + o[1] + (axis === 1 ? 1 : 0), k + o[2] + (axis === 2 ? 1 : 0))];
        if (d0 < 0 === d1 < 0) continue;
        const t = d0 / (d0 - d1);
        sx += o[0] + (axis === 0 ? t : 0);
        sy += o[1] + (axis === 1 ? t : 0);
        sz += o[2] + (axis === 2 ? t : 0);
        count++;
      }
    if (!count) return;
    let x = min[0] + (i + sx / count) * cell;
    let y = min[1] + (j + sy / count) * cell;
    let z = min[2] + (k + sz / count) * cell;
    const m = outward(f, x, y, z);
    const d = Math.max(-cell / 2, Math.min(cell / 2, f(x, y, z)));
    x -= m[0] * d;
    y -= m[1] * d;
    z -= m[2] * d;
    vert[at(i, j, k)] = points.length / 3;
    points.push(x, y, z);
    normals.push(...m);
  });

  const faces: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) faces.push(a, c, b, a, d, c);
    else faces.push(a, b, c, a, c, d);
  };
  each((i, j, k) => {
    if (!i || !j || !k) return;
    const inside = val[at(i, j, k)] < 0;
    if (inside !== val[at(i + 1, j, k)] < 0) quad(vert[at(i, j - 1, k - 1)], vert[at(i, j, k - 1)], vert[at(i, j, k)], vert[at(i, j - 1, k)], !inside);
    if (inside !== val[at(i, j + 1, k)] < 0) quad(vert[at(i - 1, j, k - 1)], vert[at(i - 1, j, k)], vert[at(i, j, k)], vert[at(i, j, k - 1)], !inside);
    if (inside !== val[at(i, j, k + 1)] < 0) quad(vert[at(i - 1, j - 1, k)], vert[at(i, j - 1, k)], vert[at(i, j, k)], vert[at(i - 1, j, k)], !inside);
  });
  return { points, normals, faces };
}

/** One lock of hair: a flat leaf that follows `path`, pointed at the tip, with fine strands. */
export function lockGeometry(path: THREE.Vector3[], up: THREE.Vector3[], width: number, thick: number) {
  const AROUND = 14;
  const rings = path.length;
  const points: number[] = [];
  const faces: number[] = [];
  const along: number[] = [];
  const dir = new THREE.Vector3();
  const side = new THREE.Vector3();
  const top = new THREE.Vector3();
  for (let r = 0; r < rings; r++) {
    const t = r / (rings - 1);
    dir.subVectors(path[Math.min(rings - 1, r + 1)], path[Math.max(0, r - 1)]).normalize();
    side.crossVectors(dir, up[r]).normalize();
    top.crossVectors(side, dir);
    const w = r === 0 ? 0.02 : t < 0.42 ? 0.5 + 0.5 * Math.sin((t / 0.42) * (Math.PI / 2)) : Math.max(0.01, 1 - ((t - 0.42) / 0.58) ** 1.8);
    for (let i = 0; i < AROUND; i++) {
      const a = (i / AROUND) * Math.PI * 2;
      const strand = i % 2 ? 0.93 : 1.03;
      const c = Math.cos(a) * width * w * strand;
      const s = Math.sin(a) * thick * Math.sqrt(w) * w * strand;
      points.push(path[r].x + side.x * c + top.x * s, path[r].y + side.y * c + top.y * s, path[r].z + side.z * c + top.z * s);
      along.push(t);
      if (r) {
        const j = (i + 1) % AROUND;
        const a0 = (r - 1) * AROUND;
        const b0 = r * AROUND;
        faces.push(a0 + i, b0 + i, a0 + j, a0 + j, b0 + i, b0 + j);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return { geo, along };
}
