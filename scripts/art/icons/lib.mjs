/**
 * Drawing helpers for the app's flat cartoon icons. Every icon is drawn on a
 * 128 × 128 board: solid colours, no outlines, one darker tone for shade.
 */
export const INK = "#4A2C20";
const at = (o = {}) => Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join("");
/** Path, stroke, circle, ellipse (with rotation), rounded rectangle, group. */
export const p = (d, fill, o) => `<path d="${d}" fill="${fill}"${at(o)}/>`;
export const s = (d, stroke, w = 5, o) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${at({ "stroke-linecap": "round", "stroke-linejoin": "round", ...o })}/>`;
export const c = (cx, cy, r, fill, o) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${at(o)}/>`;
export const e = (cx, cy, rx, ry, fill, rot = 0, o) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}${at(o)}/>`;
export const r = (x, y, w, h, rx, fill, rot = 0, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ""}${at(o)}/>`;
export const g = (t, ...k) => `<g transform="${t}">${k.flat(9).join("")}</g>`;
export const op = (o, ...k) => `<g opacity="${o}">${k.flat(9).join("")}</g>`;
/** The same drawing on the left and mirrored on the right. */
export const both = (...k) => k.flat(9).join("") + g("translate(128 0) scale(-1 1)", ...k);
export const spin = (n, f, cx = 64, cy = 64) => Array.from({ length: n }, (_, i) => g(`rotate(${(360 / n) * i} ${cx} ${cy})`, f(i))).join("");
export const shine = (x, y, rx = 5, ry = 9, rot = 25) => e(x, y, rx, ry, "#FFFFFF", rot, { opacity: 0.45 });

export const eyes = (x, y, gap, k = 1) =>
  [-gap, gap].map((d) => e(x + d, y, 4.2 * k, 5.2 * k, INK) + c(x + d + 1.4 * k, y - 2 * k, 1.6 * k, "#FFFFFF")).join("");
export const cheeks = (x, y, gap, k = 1) => [-gap, gap].map((d) => e(x + d, y, 6 * k, 4.2 * k, "#FF8D8D", 0, { opacity: 0.6 })).join("");
export const smile = (x, y, w = 7, sw = 3) => s(`M${x - w} ${y} q${w} ${w} ${w * 2} 0`, INK, sw);
/** Eyes, cheeks and a smile, for anything that gets a little face. */
export const cute = (x, y, k = 1) => eyes(x, y, 11 * k, k) + cheeks(x, y + 8 * k, 19 * k, k) + smile(x, y + 7 * k, 5.5 * k, 2.8 * k);
export const star = (cx, cy, R, fill, ri = 0.5, o = {}) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? R * ri : R;
    return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`;
  });
  return `<path d="M${pts.join("L")}Z" fill="${fill}" stroke="${fill}" stroke-width="${R * 0.22}" stroke-linejoin="round"${at(o)}/>`;
};
export const heart = (x, y, k, fill) => g(`translate(${x} ${y}) scale(${k})`, p("M0 34 C-52 2 -34 -36 -10 -30 Q-3 -28 0 -20 Q3 -28 10 -30 C34 -36 52 2 0 34Z", fill));
export const cloud = (x, y, k, fill = "#FFFFFF", low = "#DCE8F5") =>
  g(`translate(${x} ${y}) scale(${k})`, p("M-34 22 C-54 22 -54 -6 -34 -7 C-32 -30 2 -36 10 -16 C26 -26 44 -12 38 0 C54 2 52 22 36 22Z", low), p("M-34 16 C-50 14 -50 -6 -34 -7 C-32 -30 2 -36 10 -16 C26 -26 44 -12 38 0 C48 2 48 14 36 16Z", fill));
export const drop = (x, y, k, fill = "#4DB8F0") => g(`translate(${x} ${y}) scale(${k})`, p("M0 -12 C8 -2 9 2 9 5 A9 9 0 0 1 -9 5 C-9 2 -8 -2 0 -12Z", fill));
export const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${[body].flat(9).join("")}</svg>\n`;
/** White things get a thin soft edge, so they still show on a white card. */
export const edged = (...k) => {
  const body = k.flat(9).join("");
  return `<g stroke="#CFC7DC" stroke-width="5" stroke-linejoin="round">${body}</g>${body}`;
};
