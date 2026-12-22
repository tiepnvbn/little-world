import { INK, p, s, c, e, r, g, both, shine, eyes, cheeks, smile, star, heart, drop, edged } from "./lib.mjs";

const SK = "#FFD3AE", SK2 = "#F0B283", Y = "#FFC22E", Y2 = "#FFD85C", R = "#FF6B57", B = "#54AEF5", B2 = "#3B8FD9", G = "#4CC38A", V = "#8F7BF0", PK = "#FF8FB3", DK = "#4A5377", RED = "#F04F4F", W = "#FFFFFF";

// --- Heads, the same as the children in the action pictures ------------------------------
const FRINGE = "M-41 4 C-46 -32 -22 -45 0 -45 C24 -45 46 -32 41 4 C38 -8 32 -16 23 -23 C8 -10 -22 -8 -41 4Z";
const CROP = "M-41 3 C-46 -30 -22 -46 2 -45 C30 -45 46 -26 41 4 C39 -5 36 -11 30 -16 C17 -9 0 -11 -9 -20 C-14 -11 -27 -7 -33 -6 C-37 -4 -39 0 -41 3Z";
const mouthOpen = p("M-9 14 q9 3 18 0 q-1 12 -9 12 q-8 0 -9 -12z", "#A8323E") + p("M-5 23.5 q5 -4 10 0 q-2 2.5 -5 2.5 q-3 0 -5 -2.5z", "#FF8F8F");
const head = (o = {}) => {
  const h = o.hc ?? "#5A3524";
  const back = { bob: p("M-45 0 C-50 -62 50 -62 45 0 C49 24 46 38 34 39 L-34 39 C-46 38 -49 24 -45 0Z", h), bun: c(0, -50, 16, h) + p("M-44 0 C-50 -62 50 -62 44 0 C45 14 41 24 34 27 L-34 27 C-41 24 -45 14 -44 0Z", h) }[o.hair] ?? "";
  const top = { crop: p(CROP, h), none: "", baby: s("M0 -38 C-2 -50 12 -52 10 -42", h, 5), bald: p("M-41 6 C-46 -8 -42 -20 -36 -24 C-34 -14 -35 -4 -34 4Z M41 6 C46 -8 42 -20 36 -24 C34 -14 35 -4 34 4Z", h) }[o.hair] ?? p(FRINGE, h);
  return [back, [-39, 39].map((x) => c(x, 7, 7.5, SK) + c(x, 7, 3.5, SK2)), e(0, 0, 40, 37, SK), top,
    s("M-20 -9 q5 -4 10 -2 M20 -9 q-5 -4 -10 -2", o.brow ?? INK, 2.6), o.closed ? s("M-19 4 q5 5 10 0 M9 4 q5 5 10 0", INK, 3.4) : eyes(0, 4, 14, 1), cheeks(0, 15, 25), o.closed || o.soft ? smile(0, 15, 8) : mouthOpen,
    o.glasses ? s("M-24 4 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M4 4 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M-4 3 q4 -3 8 0", V, 2.6) : "", o.beard ? p("M0 11 q-7 -5 -13 2 q7 3 13 0 q6 3 13 0 q-6 -7 -13 -2z", o.beard) : "", o.hat ?? ""].flat(9).join("");
};
/** Head and shoulders. */
const bust = (o) => [p("M12 128 C12 104 34 94 64 94 C94 94 116 104 116 128Z", o.shirt ?? B), p("M52 84 H76 V96 Q64 108 52 96Z", SK2), o.wear ?? "", g(`translate(64 ${o.hat || o.hair === "bun" ? 62 : 54}) scale(${o.hat || o.hair === "bun" ? 0.92 : 1.05})`, head(o)), o.over ?? ""];
const shoulder = (x, f = Y) => r(x, 104, 16, 6, 3, f);
const cap = (f, d, badge) => p("M-42 -18 C-46 -50 46 -50 42 -18 Q0 -34 -42 -18Z", f) + p("M-38 -20 Q0 -36 38 -20 Q44 -8 36 -8 Q0 -22 -36 -8 Q-44 -8 -38 -20Z", d) + (badge ?? "");

/** The first part (0..t) of a curved limb, for a sleeve or a trouser leg. */
const part = (x0, y0, [a, b, d], t) => {
  const m = (u, v) => +(u + (v - u) * t).toFixed(1);
  const ax = m(x0, a), ay = m(y0, b), bx = m(a, d[0]), by = m(b, d[1]);
  return `M${x0} ${y0} Q${ax} ${ay} ${m(ax, bx)} ${m(ay, by)}`;
};
/** A small whole person; limbs are [hand] and [knee, foot] points. */
export const body = ({ x = 64, y = 40, k = 0.56, shirt = B, shade = B2, pants = "#34589C", shoe = R, dress, arms, legs, hip = [64, 88], neck = [64, 60], head: h = {}, behind = "", tilt = 0 }) => {
  const leg = ([a, b, d], i) => s(`M${hip[0] + (i ? 5 : -5)} ${hip[1]} Q${a} ${b} ${d[0]} ${d[1]}`, SK, 8) + s(part(hip[0] + (i ? 5 : -5), hip[1], [a, b, d], dress ? 0.08 : 0.52), pants, 11) + e(d[0] + 3, d[1] + 2, 8.5, 5, shoe, d[2] ?? 0);
  const arm = ([a, b, d], i) => { const q = `M${neck[0] + (i ? 9 : -9)} ${neck[1] + 7} Q${a} ${b} ${d[0]} ${d[1]}`; return s(q, SK, 7.5) + s(part(neck[0] + (i ? 9 : -9), neck[1] + 7, [a, b, d], 0.46), shade, 10) + c(d[0], d[1], 5, SK) + c(neck[0] + (i ? 9 : -9), neck[1] + 7, 5, shade); };
  const [hx, hy] = hip, [nx, ny] = neck;
  return [behind, legs.map(leg), arm(arms[0], 0), dress ? p(`M${nx - 10} ${ny} H${nx + 10} L${hx + 22} ${hy + 10} Q${hx} ${hy + 17} ${hx - 22} ${hy + 10}Z`, shirt, { stroke: shirt, "stroke-width": 4, "stroke-linejoin": "round" }) : s(`M${nx} ${ny + 8} L${hx} ${hy - 9}`, shirt, 24) + s(`M${hx - 6} ${hy} H${hx + 6}`, pants, 11), arm(arms[1], 1), g(`translate(${x} ${y}) rotate(${tilt}) scale(${k})`, head(h))];
};

// --- Yellow feeling faces ----------------------------------------------------------------
const face = (...k) => [c(64, 64, 56, Y), c(64, 61, 52, Y2), ...k];
const blush = cheeks(64, 76, 36, 1.5);
const E = (dy = 0, k = 1.9) => eyes(64, 54 + dy, 20, k);
const happy = s("M34 56 q10 -14 20 0 M74 56 q10 -14 20 0", INK, 6);
const grin = (y = 70, w = 26, h = 28) => p(`M${64 - w} ${y} Q64 ${y + 8} ${64 + w} ${y} Q${64 + w - 3} ${y + h} 64 ${y + h} Q${64 - w + 3} ${y + h} ${64 - w} ${y}Z`, "#A8323E") + p(`M${64 - w * 0.55} ${y + h - 5} q${w * 0.55} -12 ${w * 1.1} 0 q-${w * 0.55} 9 -${w * 1.1} 0z`, "#FF8F8F");
const sadBrow = s("M30 40 q8 -8 16 -9 M98 40 q-8 -8 -16 -9", INK, 5);
const frown = (y = 90, w = 14) => s(`M${64 - w} ${y} q${w} -${w} ${w * 2} 0`, INK, 6);

// --- Hands: fingers are thick strokes with a darker edge -----------------------------------
const fin = (pts, w = 17) => pts.map(([a, b, x, y, q]) => s(`M${a} ${b} L${x} ${y}`, SK2, (q ?? w) + 5) + s(`M${a} ${b} L${x} ${y}`, SK, q ?? w)).join("");
const palm = (x, y, w, h, rx = 22) => r(x, y, w, h, rx, SK, 0, { stroke: SK2, "stroke-width": 5 }) + r(x, y, w, h, rx, SK);
const cuff = (f = B, d = B2) => r(36, 108, 56, 22, 6, f) + r(32, 102, 64, 13, 6, d);
const open = () => [cuff(), fin([[38, 74, 26, 34], [54, 66, 48, 16], [72, 66, 76, 14], [90, 74, 102, 32]]), palm(32, 58, 64, 50), r(35, 50, 58, 30, 14, SK), fin([[88, 92, 112, 70]]), r(40, 66, 50, 38, 16, SK), s("M46 84 Q62 74 78 86", SK2, 3.5)];
/** Four fingers held together with the thumb out, for clapping and praying. */
const flat = (f = B, d = B2) => [cuff(f, d), fin([[42, 78, 38, 26], [57, 74, 55, 16], [73, 74, 73, 18], [88, 80, 90, 32]], 15), palm(33, 62, 62, 46, 18), r(36, 56, 56, 30, 10, SK), fin([[38, 92, 18, 66]], 15), r(38, 68, 48, 34, 14, SK)];
const point = [r(2, 48, 20, 56, 6, B), r(16, 44, 13, 64, 6, B2), fin([[52, 58, 112, 58, 19]]), palm(28, 48, 52, 56, 18), r(34, 51, 44, 15, 6, SK), fin([[62, 78, 74, 78], [60, 93, 70, 93]], 14), fin([[42, 62, 60, 40]], 16), r(34, 58, 22, 36, 10, SK)];
const fistUp = (extra) => [cuff(), extra, palm(34, 60, 60, 48, 18), fin([[46, 70, 46, 80], [60, 70, 60, 82], [74, 70, 74, 82], [87, 72, 87, 80]], 12), fin([[38, 92, 66, 92]], 15), r(36, 92, 40, 14, 7, SK)];
const swish = s("M14 40 Q8 28 14 16 M114 40 Q120 28 114 16", B, 5);

const icons = {
  "⛑️": [p("M14 84 C8 8 120 8 114 84Z", RED), p("M52 27 Q64 22 76 27 V84 H52Z", "#FF8573"), c(64, 58, 18, W), r(60, 47, 8, 22, 2, RED), r(53, 54, 22, 8, 2, RED), r(4, 78, 120, 17, 8.5, "#D43D3D"), s("M24 96 C28 118 100 118 104 96", DK, 5)],
  "👨": bust({ hair: "crop", hc: "#4A2C20", beard: "#4A2C20", shirt: "#2BB7A9" }), "👩": bust({ hair: "bun", hc: "#7A4630", shirt: PK }),
  "👧": bust({ hair: "bob", hc: "#6B3D26", shirt: PK }), "🧑": bust({ hair: "bob", hc: "#A9683F", shirt: Y }), "🧒": bust({ hair: "crop", shirt: B, wear: s("M20 112 Q64 98 108 112", W, 6) }),
  "👶": [p("M24 128 C24 106 44 98 64 98 C84 98 104 106 104 128Z", "#8FD8F7"), g("translate(64 60) scale(1.18)", head({ hair: "baby" })), p("M44 100 Q64 92 84 100 Q82 122 64 122 Q46 122 44 100Z", W), heart(64, 109, 0.2, PK)],
  "👴": bust({ hair: "bald", hc: "#D9DCE6", beard: W, brow: "#AEB4C4", glasses: true, shirt: "#A9683F" }), "👵": bust({ hair: "bun", hc: "#D9DCE6", glasses: true, shirt: "#A77BDB" }),
  "👨‍🌾": bust({ hair: "crop", hc: "#6B3D26", shirt: R, wear: s("M42 128 V100 M86 128 V100", B2, 11) + r(42, 116, 44, 14, 0, B2), hat: e(0, -22, 60, 12, "#F3CB75") + p("M-30 -22 C-28 -58 28 -58 30 -22 Q0 -12 -30 -22Z", "#FFE3A3") + p("M-30 -30 Q0 -18 30 -30 V-21 Q0 -11 -30 -21Z", R) }),
  "👨‍🚒": bust({ hair: "crop", shirt: "#E8923F", wear: s("M20 116 H108", Y2, 8), hat: p("M-40 -16 C-44 -60 44 -60 40 -16Z", "#F04F4F") + r(-52, -24, 104, 12, 6, "#D43D3D") + p("M0 -50 L13 -44 V-32 Q9 -24 0 -21 Q-9 -24 -13 -32 V-44Z", Y) }),
  "👨‍✈️": bust({ hair: "crop", shirt: DK, wear: p("M50 98 L64 118 L78 98 L72 128 H56Z", W) + p("M60 104 h8 l4 20 l-8 6 l-8 -6z", INK) + shoulder(20) + shoulder(92), hat: cap(DK, INK, star(0, -36, 7, Y)) }),
  "👮": bust({ hair: "crop", shirt: B2, wear: p("M50 98 L64 114 L78 98 L84 104 L64 126 L44 104Z", "#2B6FB5") + star(92, 114, 6, Y) + shoulder(18), hat: cap(B2, "#2B4E86", star(0, -36, 7, Y)) }),
  "👷": bust({ hair: "crop", shirt: "#FF9F2E", wear: s("M40 128 V102 M88 128 V102", Y2, 9), hat: p("M-40 -16 C-44 -58 44 -58 40 -16Z", Y) + p("M-9 -50 H9 V-20 H-9Z", "#E8A01C") + r(-48, -24, 96, 11, 5.5, "#E8A01C") }),
  "👩‍🍳": bust({ hair: "bob", hc: "#6B3D26", shirt: W, wear: s("M12 128 C12 104 34 94 64 94 C94 94 116 104 116 128", "#CFC7DC", 4) + p("M44 98 Q64 116 84 98 L74 116 H54Z", R) + c(64, 122, 3, DK), hat: edged(p("M-30 -22 V-36 C-56 -40 -44 -68 -24 -60 C-14 -76 14 -76 24 -60 C44 -68 56 -40 30 -36 V-22 Q0 -30 -30 -22Z", W)) }),
  "👩‍🏫": [r(2, 4, 124, 84, 8, "#B98056"), r(9, 11, 110, 70, 4, "#3E8F72"), s("M16 24 h12 M22 18 v12 M100 22 h12", W, 4), bust({ hair: "bun", hc: "#7A4630", glasses: true, shirt: V })],
  "👩‍⚕️": bust({ hair: "bob", hc: "#6B3D26", shirt: "#F4F8FC", wear: s("M12 128 C12 104 34 94 64 94 C94 94 116 104 116 128", "#C3D0E3", 4) + p("M48 97 L64 118 L80 97 L76 128 H52Z", "#8FD8F7") + s("M44 98 C40 116 48 122 54 120 M84 98 C88 110 88 114 86 118", DK, 4) + c(86, 121, 5, DK) }),
  "🧑‍💼": bust({ hair: "bob", hc: "#4A2C20", shirt: DK, wear: p("M48 97 L64 120 L80 97 L76 128 H52Z", W) + p("M60 106 h8 l3 16 l-7 6 l-7 -6z", R) }),
  "👸": bust({ hair: "bob", hc: "#8F5A38", shirt: PK, wear: s("M34 108 Q64 124 94 108", W, 5), hat: p("M-28 -26 L-34 -54 L-16 -42 L0 -62 L16 -42 L34 -54 L28 -26 Q0 -34 -28 -26Z", Y, { stroke: Y, "stroke-width": 4, "stroke-linejoin": "round" }) + c(0, -42, 4, R) + c(-18, -36, 3, B) + c(18, -36, 3, B) }),
  "💇": [bust({ hair: "bob", hc: "#A9683F", closed: true, shirt: "#8FD8F7" }), g("translate(76 4) rotate(20 26 26) scale(.42)", s("M44 84 L92 12 M84 84 L36 12", DK, 11), c(34, 98, 17, "none", { stroke: R, "stroke-width": 13 }), c(94, 98, 17, "none", { stroke: R, "stroke-width": 13 }))],
  "👨‍👩‍👧": [g("translate(-6 -4) scale(.66)", bust({ hair: "crop", hc: "#4A2C20", beard: "#4A2C20", shirt: "#2BB7A9" })), g("translate(50 -4) scale(.66)", bust({ hair: "bun", hc: "#7A4630", shirt: PK })), g("translate(28 52) scale(.6)", bust({ hair: "bob", shirt: Y }))],
  "🏃": body({ x: 74, y: 34, neck: [70, 56], hip: [58, 82], arms: [[42, 74, [34, 58]], [90, 82, [102, 66]]], legs: [[40, 98, [18, 96, 50]], [88, 86, [82, 114]]], head: { hair: "crop" }, tilt: 8, behind: s("M8 50 H22 M4 66 H18 M10 80 H20", "#B9C8DD", 5) }),
  "🚶": body({ x: 64, y: 34, neck: [64, 56], hip: [64, 84], arms: [[46, 78, [42, 88]], [82, 78, [86, 88]]], legs: [[54, 100, [42, 114, 14]], [76, 98, [82, 116]]], shirt: G, shade: "#34A872", head: { hair: "crop" } }),
  "💃": body({ x: 62, y: 36, neck: [62, 58], hip: [62, 84], dress: true, shirt: R, shade: "#E85240", arms: [[34, 62, [26, 34]], [92, 72, [104, 54]]], legs: [[50, 106, [48, 118]], [84, 100, [92, 112, -20]]], pants: R, head: { hair: "bun", hc: "#4A2C20" }, tilt: -8 }),
  "🦸": body({ x: 64, y: 36, neck: [64, 58], hip: [64, 86], arms: [[38, 78, [48, 90]], [94, 60, [100, 24]]], legs: [[54, 102, [50, 116]], [74, 102, [78, 116]]], shirt: B, pants: B2, head: { hair: "crop" }, behind: p("M52 60 H76 L108 112 Q64 126 20 112Z", "#F04F4F") }).concat(star(64, 74, 7, Y)),
  "🙅": [bust({ hair: "bob", shirt: PK, soft: true }), s("M22 126 L88 92 M106 126 L40 92", "#E8608F", 19), s("M22 126 L88 92 M106 126 L40 92", PK, 14), c(38, 90, 9, SK), c(90, 90, 9, SK)],
  "🚣": [g("translate(12 -2) scale(.8)", bust({ hair: "crop", shirt: R })), s("M20 54 L98 112", "#B98056", 6), e(104, 114, 6, 14, "#8F5A38", -52), p("M6 82 H122 C116 104 100 112 84 112 H44 C28 112 12 104 6 82Z", "#C98545"), r(4, 78, 120, 9, 4, "#E3A35C"), s("M44 74 L56 82", SK, 9), s("M2 116 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0", B, 7)],
  "🛌": [r(2, 28, 12, 92, 5, "#A9683F"), r(116, 64, 12, 56, 5, "#A9683F"), r(8, 92, 112, 18, 4, "#C98A58"), r(12, 62, 52, 26, 11, W, 0, { stroke: "#C3CBD9", "stroke-width": 3 }), g("translate(40 56) rotate(-14) scale(.62)", head({ hair: "crop", closed: true })), p("M50 78 C60 60 104 62 120 74 V100 H44 Z", V), star(78, 84, 6, Y2), star(102, 86, 6, Y2), s("M88 34 h12 l-12 14 h12 M108 12 h10 l-10 12 h10", B, 5)],
  "👣": [[40, 30, -8, 1], [88, 68, 8, -1]].map(([x, y, a, m]) => g(`translate(${x} ${y}) rotate(${a}) scale(${m} 1)`, p("M-14 -2 C-16 -22 16 -24 16 0 C16 14 10 18 10 32 C10 48 -12 48 -10 32 C-9 18 -13 12 -14 -2Z", SK, { stroke: SK2, "stroke-width": 4 }), [[10, -21, 6], [0, -25, 4.4], [-8, -22, 4], [-15, -16, 3.6]].map(([a, b, q]) => c(a, b, q, SK, { stroke: SK2, "stroke-width": 3 })))),
  "👀": [0, 56].map((x) => g(`translate(${x} 0)`, edged(e(36, 64, 28, 36, W)), e(42, 68, 14, 18, INK), c(47, 60, 5.5, W))),
  "👂": [p("M40 60 C28 20 58 4 78 10 C108 18 108 58 90 78 C80 90 82 118 60 120 C40 120 40 100 44 88 C46 78 42 70 40 60Z", SK), s("M54 52 C50 28 70 22 80 30 C92 42 84 60 76 68 M62 54 C74 50 78 64 68 70 C62 76 66 86 60 94", SK2, 7)],
  "👃": [p("M54 14 C62 6 72 10 74 20 C76 48 92 66 102 82 C110 98 98 112 84 106 C76 116 58 116 50 106 C34 112 20 98 28 84 C40 66 50 44 54 14Z", SK), s("M38 90 q4 10 14 8 M92 90 q-4 10 -14 8", SK2, 6), e(52, 101, 6, 4, "#C97F52"), e(78, 101, 6, 4, "#C97F52"), shine(62, 60, 4, 14, 8)],
  "👄": [p("M4 62 C22 36 44 22 64 36 C84 22 106 36 124 62 C106 96 84 106 64 106 C44 106 22 96 4 62Z", "#FF6B7F"), p("M16 62 Q40 52 64 58 Q88 52 112 62 Q92 82 64 82 Q36 82 16 62Z", "#8F2B3C"), p("M28 59 Q46 54 64 59 Q82 54 100 59 Q84 69 64 69 Q44 69 28 59Z", W), shine(48, 94, 5, 11, 80)],
  "💪": [p("M14 124 C2 96 14 40 30 18 C38 6 62 8 64 22 C66 34 56 42 46 40 C44 52 42 62 44 70 C58 50 92 46 108 68 C122 90 112 124 84 126Z", SK), s("M46 40 C44 52 42 62 44 72 C50 80 58 80 62 76 M86 62 Q100 68 100 84 M46 24 h16 M46 32 h14", SK2, 5)],
  "🦵": [p("M36 6 H78 C82 30 82 44 78 58 C76 76 82 90 100 96 C114 102 112 118 100 118 H54 C44 118 46 104 48 92 C50 78 46 70 40 58 C32 40 32 24 36 6Z", SK), p("M33 2 H81 L81 28 H34Z", B), s("M58 58 q8 6 15 0", SK2, 5), p("M46 100 L106 98 Q114 118 100 120 H54 Q44 118 46 100Z", R), r(46, 114, 64, 9, 4, W, 0, { stroke: "#CFC7DC", "stroke-width": 2 })],
  "🦶": [p("M30 8 H72 C72 36 74 58 92 72 C112 82 120 90 118 104 C116 116 104 116 94 116 H42 C26 116 24 100 28 84 C34 60 30 36 30 8Z", SK), p("M28 4 H74 V22 H28Z", B), [[116, 98, 7], [108, 106, 7], [98, 110, 7]].map(([x, y, q]) => c(x, y, q, SK, { stroke: SK2, "stroke-width": 3 })), s("M40 92 q-4 10 4 14", SK2, 5)],

  "🙂": face(E(), blush, s("M44 80 q20 18 40 0", INK, 6)), "😊": face(happy, blush, s("M44 78 q20 20 40 0", INK, 6)), "😄": face(happy, blush, grin()),
  "😁": face(happy, blush, p("M36 70 Q64 78 92 70 Q90 98 64 98 Q38 98 36 70Z", W, { stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }), s("M42 84 H86 M54 75 V95 M74 75 V95", "#CFC7DC", 3)),
  "😂": face(happy, grin(66, 28, 34), both(g("rotate(24 20 66)", drop(16, 66, 1.35)))), "😋": face(happy, blush, s("M42 76 q22 18 44 0", INK, 6), p("M66 86 q18 -2 18 -8 q8 22 -6 24 q-14 0 -12 -16z", "#FF7F8F")),
  "😐": face(E(), blush, s("M46 86 H82", INK, 6)), "😟": face(E(), sadBrow, blush, frown(94)), "😢": face(E(), sadBrow, blush, frown(94), drop(94, 82, 1.7)),
  "😠": [c(64, 64, 56, "#F0592E"), c(64, 61, 52, "#FF8450"), s("M28 38 L52 48 M100 38 L76 48", INK, 7), eyes(64, 60, 20, 1.6), frown(94, 15)],
  "😨": [face(edged(e(42, 54, 14, 17, W), e(86, 54, 14, 17, W)), e(42, 56, 5.5, 7, INK), e(86, 56, 5.5, 7, INK), s("M28 30 q8 -8 18 -6 M100 30 q-8 -8 -18 -6", INK, 5), e(64, 94, 14, 15, "#A8323E")), p("M12 42 A56 56 0 0 1 116 42 Q64 20 12 42Z", "#8FD3F7", { opacity: 0.85 })],
  "😮": face(eyes(64, 52, 20, 2), s("M30 32 q8 -9 18 -6 M98 32 q-8 -9 -18 -6", INK, 5), blush, e(64, 90, 13, 17, "#A8323E")),
  "😴": [face(s("M32 58 q10 9 20 0 M76 58 q10 9 20 0", INK, 6), blush, e(64, 88, 9, 10, "#A8323E")), s("M92 10 h16 l-16 18 h16 M114 34 h10 l-10 12 h10", B2, 6)],
  "🤒": [face(E(6, 1.6), sadBrow.replace("M30 40", "M30 48").replace("M98 40", "M98 48"), blush, s("M44 94 q12 -10 24 -4", INK, 6)), p("M14 40 C24 16 104 16 114 40 Q64 24 14 40Z", W), s("M16 41 Q64 24 112 41", "#C3D0E3", 3), g("rotate(-24 88 86)", r(62, 80, 54, 11, 5.5, W, 0, { stroke: "#C3CBD9", "stroke-width": 3 }), r(62, 83, 30, 5, 2.5, R))],
  "🤗": [face(happy, blush, s("M44 74 q20 18 40 0", INK, 6)), both(e(36, 108, 18, 13, "#FFB52E", 20), s("M26 100 l-6 -8 M34 97 l-3 -9 M43 98 l1 -9", "#FFB52E", 7))],
  "🥶": [c(64, 64, 56, "#3FA9F5"), c(64, 61, 52, "#8FD3F7"), E(), sadBrow, p("M38 78 H90 V96 H38Z", W, { stroke: INK, "stroke-width": 5, "stroke-linejoin": "round" }), s("M51 80 V94 M64 80 V94 M77 80 V94", INK, 3), p("M10 46 L20 72 L28 40 L38 58 L46 26 L58 40 L66 14 L80 34 L88 18 L100 48 L108 34 L118 60 A56 56 0 0 0 10 50Z", "#E4F5FD")],
  "🧐": face(e(42, 56, 7.5, 9.5, INK), c(45, 52, 3, W), c(86, 56, 19, "#E4F5FD", { stroke: "#E08A1C", "stroke-width": 5 }), e(86, 56, 7.5, 9.5, INK), c(89, 52, 3, W), s("M104 66 C112 86 108 100 104 112", "#E08A1C", 3.5), s("M30 38 q10 -8 20 -2 M74 28 q12 -8 24 0", INK, 5), blush, s("M50 88 q12 6 24 -2", INK, 6)),
  "🗣️": [p("M14 126 V104 C-2 84 0 24 46 18 C78 16 88 36 86 52 L96 70 Q96 76 88 76 V88 Q88 98 76 98 H62 V126Z", SK), p("M14 104 C-2 84 0 24 46 18 C78 16 88 36 86 48 C70 48 62 40 56 36 C50 60 40 66 34 66 C28 82 24 96 14 104Z", "#5A3524"), e(72, 56, 4.4, 5.6, INK), e(62, 74, 7, 5, "#FF8D8D", 0, { opacity: 0.6 }), p("M90 78 L72 84 Q78 92 88 88Z", "#A8323E"), p("M8 126 Q14 108 38 110 Q62 108 66 126Z", B), s("M102 62 L118 52 M106 80 H124 M102 96 L116 106", "#FF9F2E", 6)],

  "✋": open(), "🖐️": g("rotate(-8 64 90)", open()), "👋": [g("rotate(-18 64 80) translate(6 6) scale(.92)", open()), swish],
  "👍": [r(2, 58, 22, 56, 6, B), r(18, 54, 13, 64, 6, B2), fin([[54, 70, 66, 22, 22]]), palm(32, 56, 48, 56, 18), fin([[72, 62, 96, 62], [74, 77, 100, 77], [72, 92, 97, 92], [70, 106, 90, 106]], 14), r(36, 58, 36, 50, 14, SK)],
  "👉": point, "👆": g("rotate(-90 64 64) translate(0 -8)", point), "☝️": fistUp(fin([[52, 74, 52, 16, 18]])),
  "✌️": fistUp(fin([[48, 74, 32, 20, 18], [70, 74, 86, 18, 18]])), "🤟": [fistUp(fin([[44, 74, 34, 18, 17], [88, 78, 98, 28, 16]])), fin([[92, 98, 116, 80]], 15)],
  "👏": [g("translate(34 4) rotate(12 64 64) scale(.82)", flat(Y, "#E8A01C")), g("translate(-6 18) rotate(20 64 64) scale(.82)", flat()), s("M14 30 L6 20 M32 20 L28 6 M52 18 L54 4", "#FF9F2E", 6)],
  "👐": both(g("translate(-8 30) rotate(-14 40 60) scale(.62)", g("translate(128 0) scale(-1 1)", flat()))),
  "🙌": [both(g("translate(-8 30) rotate(-10 40 60) scale(.62)", flat(Y, "#E8A01C"))), s("M64 6 V24 M46 10 L52 26 M82 10 L76 26", "#FF9F2E", 6)],
  "🙏": [both(p("M12 126 L36 88 L62 108 V128Z", B), p("M22 108 L38 86 L60 104 L50 120Z", B2), p("M64 10 C54 10 52 20 50 34 L42 62 C34 74 32 88 42 98 L56 108 H64Z", SK), s("M64 10 C54 10 52 20 50 34 L42 62 C34 74 32 88 42 98", SK2, 4)), s("M64 14 V106", SK2, 4), s("M20 40 L10 34 M24 22 L16 12 M108 40 L118 34 M104 22 L112 12", Y, 6)],
  "🤝": [s("M4 74 L40 66", B, 34), s("M124 74 L88 66", Y, 34), r(28, 46, 13, 42, 6, B2, -10), r(87, 46, 13, 42, 6, "#E8A01C", 10), palm(40, 48, 48, 34, 15), fin([[60, 60, 78, 74], [54, 66, 70, 84], [48, 72, 60, 88]], 13), palm(42, 50, 26, 22, 11), fin([[74, 58, 54, 56]], 13), s("M64 18 V32 M44 24 L50 35 M84 24 L78 35", "#FF9F2E", 6)],
  "✍️": [g("translate(-14 -28) rotate(12 64 64) scale(.95)", g("rotate(35 50 90)", r(43, 26, 14, 72, 4, Y), p("M43 98 H57 L50 114Z", "#FFE3BD"), p("M47 107 H53 L50 114Z", INK), r(43, 20, 14, 10, 4, PK))), s("M124 104 L96 84", B, 34), r(80, 56, 14, 48, 6, B2, -35), palm(46, 54, 42, 38, 17), fin([[60, 60, 38, 66], [60, 72, 38, 78], [62, 84, 44, 90]], 13), s("M8 118 q10 -8 20 0 t20 0", B2, 5)],
};

export default icons;
