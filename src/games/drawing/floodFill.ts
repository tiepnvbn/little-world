/**
 * Scanline flood fill on RGBA image data. Pixels are filled when they are
 * close to the seed colour and not blocked by the `mask` (template lines).
 */
export function floodFill(
  img: ImageData,
  mask: Uint8ClampedArray | null,
  x0: number,
  y0: number,
  fill: [number, number, number],
  tolerance = 60,
): boolean {
  const { width: w, height: h, data } = img;
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return false;
  const i0 = (y0 * w + x0) * 4;
  const sr = data[i0], sg = data[i0 + 1], sb = data[i0 + 2];
  if (Math.abs(sr - fill[0]) + Math.abs(sg - fill[1]) + Math.abs(sb - fill[2]) < 6) return false;
  if (mask && mask[i0 + 3] > 100) return false;

  const seen = new Uint8Array(w * h);
  const match = (p: number) => {
    if (seen[p]) return false;
    const i = p * 4;
    if (mask && mask[i + 3] > 100) return false;
    return Math.abs(data[i] - sr) + Math.abs(data[i + 1] - sg) + Math.abs(data[i + 2] - sb) <= tolerance;
  };
  const stack: number[] = [y0 * w + x0];
  while (stack.length) {
    const p = stack.pop()!;
    let x = p % w;
    const y = (p - x) / w;
    let left = p;
    while (x > 0 && match(left - 1)) {
      left--;
      x--;
    }
    let upOpen = false;
    let downOpen = false;
    for (let q = left; q < y * w + w && match(q); q++) {
      seen[q] = 1;
      const i = q * 4;
      data[i] = fill[0];
      data[i + 1] = fill[1];
      data[i + 2] = fill[2];
      data[i + 3] = 255;
      if (y > 0) {
        const up = match(q - w);
        if (up && !upOpen) stack.push(q - w);
        upOpen = up;
      }
      if (y < h - 1) {
        const down = match(q + w);
        if (down && !downOpen) stack.push(q + w);
        downOpen = down;
      }
    }
  }
  return true;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
