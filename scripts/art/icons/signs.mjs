import { p, s, c, e, r, g, shine } from "./lib.mjs";

const Y = "#FFC22E", O = "#FF9F2E", R = "#FF5A52", B = "#54AEF5", B2 = "#3B8FD9", G = "#5CC45F", V = "#8F7BF0", DK = "#4A5377", W = "#FFFFFF";
const DARK = { [B]: B2, [V]: "#7561DC", [R]: "#E04740", [O]: "#E8851A", [G]: "#46A94C", [Y]: "#E8A01C" };
/** A rounded button with a lighter face; the mark on it is white. */
const tile = (f, ...k) => [r(6, 8, 116, 116, 30, DARK[f]), r(6, 4, 116, 114, 30, f), ...k];
const w = (d, q = 13) => s(d, W, q);
const solid = (d) => p(d, W, { stroke: W, "stroke-width": 8, "stroke-linejoin": "round" });
// Letters and figures are drawn, so they look the same on every device.
const GL = { A: "M0 24 L10 0 L20 24 M4 16 H16", B: "M2 0 V24 H11 Q19 24 19 17.5 Q19 11.5 11 11.5 H2 M2 0 H10 Q17 0 17 6 Q17 11.5 10 11.5", C: "M19 5 Q15 0 10 0 Q0 0 0 12 Q0 24 10 24 Q15 24 19 19", a: "M16 8 V24 M16 16 a7.5 8 0 1 0 -15 0 a7.5 8 0 1 0 15 0", b: "M2 0 V24 M2 16 a7.5 8 0 1 0 15 0 a7.5 8 0 1 0 -15 0", c: "M15 11 a7.5 8 0 1 0 0 10", 1: "M4 5 L11 0 V24", 2: "M2 6 Q3 0 9 0 Q17 0 17 7 Q17 12 2 24 H18", 3: "M2 3 Q5 0 9 0 Q16 0 16 6 Q16 11.5 9 11.5 Q18 11.5 18 18 Q18 24 9 24 Q4 24 1 20" };
const ch = (k, x, y, z = 1, q = 9, f = W) => g(`translate(${x} ${y}) scale(${z})`, s(GL[k], f, q / z));
const speaker = (...k) => [p("M8 48 H30 L60 22 V106 L30 80 H8 Q2 80 2 74 V54 Q2 48 8 48Z", DK), p("M8 48 H30 V80 H8 Q2 80 2 74 V54 Q2 48 8 48Z", "#657099"), ...k];
const w1 = s("M76 50 Q86 64 76 78", B, 9), w2 = s("M92 38 Q110 64 92 90", B, 9), w3 = s("M108 26 Q134 64 108 102", B, 9);
const block = (f, d) => [r(8, 10, 112, 110, 20, d), r(8, 6, 112, 108, 20, f), shine(28, 26, 6, 12, 45)];
const gem = (f, d) => [p("M64 6 L122 64 L64 122 L6 64Z", d, { stroke: d, "stroke-width": 8, "stroke-linejoin": "round" }), p("M64 6 L122 62 L64 114 L6 62Z", f, { stroke: f, "stroke-width": 8, "stroke-linejoin": "round" })];
const ask = (f) => [s("M40 40 Q42 12 66 12 Q92 12 92 38 Q92 54 76 62 Q64 68 64 82", f, 17), c(64, 110, 11, f)];

const icons = {
  "🅰️": tile(R, ch("A", 33, 25, 3.1, 14)), "🅱️": tile(B, ch("B", 34, 25, 3.1, 14)),
  "🔠": tile(B, ch("A", 17, 46, 1.25, 8), ch("B", 52, 46, 1.25, 8), ch("C", 85, 46, 1.25, 8)), "🔡": tile(V, ch("a", 18, 38, 1.55), ch("b", 52, 38, 1.55), ch("c", 86, 38, 1.55)), "🔤": tile(O, ch("a", 18, 38, 1.55), ch("b", 52, 38, 1.55), ch("c", 86, 38, 1.55)),
  "🔢": tile(G, ch(1, 14, 43, 1.5), ch(2, 47, 43, 1.5), ch(3, 86, 43, 1.5)),
  "▶️": tile(B, solid("M48 36 L90 61 L48 86Z")), "◀️": tile(B, solid("M80 36 L38 61 L80 86Z")), "⏸️": tile(B, r(38, 34, 18, 54, 6, W), r(72, 34, 18, 54, 6, W)), "⏹️": tile(B, r(38, 35, 52, 52, 10, W)),
  "⏭️": tile(B, solid("M30 40 L58 61 L30 82Z M62 40 L88 61 L62 82Z"), r(94, 34, 12, 54, 5, W)), "⏮️": tile(B, solid("M98 40 L70 61 L98 82Z M66 40 L40 61 L66 82Z"), r(22, 34, 12, 54, 5, W)),
  "⬆️": tile(B, w("M64 90 V34 M40 56 L64 32 L88 56")), "⬇️": tile(B, w("M64 32 V88 M40 66 L64 90 L88 66")),
  "↔️": tile(B, w("M28 61 H100 M46 41 L26 61 L46 81 M82 41 L102 61 L82 81", 12)), "↩️": tile(B, w("M36 52 H78 Q98 52 98 70 Q98 88 78 88 H54 M54 32 L33 52 L54 72", 12)),
  "🔁": tile(V, w("M28 58 V54 Q28 40 42 40 H92 M80 24 L97 40 L80 56 M100 64 V68 Q100 82 86 82 H36 M48 66 L31 82 L48 98", 10)), "🔀": tile(V, w("M24 40 H38 C62 40 62 82 88 82 H100 M24 82 H38 C62 82 62 40 88 40 H100 M90 26 L104 40 L90 54 M90 68 L104 82 L90 96", 10)),
  "🔄": tile(V, w("M32 58 A33 33 0 0 1 92 44 M96 64 A33 33 0 0 1 36 78 M94 24 V46 H72 M34 98 V76 H56", 11)),
  "✅": tile(G, w("M36 62 L56 82 L94 40", 16)), "✖️": s("M28 28 L100 100 M100 28 L28 100", R, 24), "➕": s("M64 20 V108 M20 64 H108", G, 24),
  "❓": ask(R), "❔": ask("#B9C4D8"),
  "🔈": speaker(w1), "🔉": speaker(w1, w2), "🔊": speaker(w1, w2, w3), "🔇": speaker(s("M80 48 L112 80 M112 48 L80 80", R, 12)),
  "🔟": tile(B, ch(1, 16, 28, 2.7, 13), e(86, 61, 17, 31, "none", 0, { stroke: W, "stroke-width": 13 })),
  "🟥": block("#FF5A52", "#E04740"), "🟦": block(B, B2), "🟨": block("#FFD23F", "#E8A81C"), "🔶": gem(O, "#E8851A"), "🔷": gem(B, B2),
};

export default icons;
