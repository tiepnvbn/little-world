// The six places on the home map, by place id; public/art/places/<id>.svg.
import { p, s, c, e, r, g, both, spin, cute, edged } from "./lib.mjs";
import food from "./food.mjs";
import buildings from "./places.mjs";
import { body } from "./people.mjs";

const Y = "#FFC22E", R = "#FF6B57", R2 = "#E85240", RED = "#F04F4F", B = "#54AEF5", B2 = "#3B8FD9", G = "#6CC961", G2 = "#4AA853", BR = "#C98A58", BR2 = "#A9683F", GR = "#C3CBD9", GR2 = "#9AA5B8", DK = "#4A5377", W = "#FFFFFF";
const small = (x, y, k, art) => g(`translate(${x} ${y}) scale(${k})`, art);
const flower = (x, y, f) => s(`M${x} ${y} V${y + 11}`, G2, 2.5) + spin(5, () => c(x, y - 3.4, 2.7, f), x, y) + c(x, y, 2, W);
const bush = (x, y) => c(x - 8, y + 3, 8, G2) + c(x + 8, y + 3, 8, G2) + c(x, y - 2, 11, G) + c(x - 3, y - 3, 2.4, "#FF8FB3") + c(x + 6, y + 3, 2.4, "#FF8FB3");
const wheel = (x, y) => c(x, y, 9, DK) + c(x, y, 4, GR);

const places = {
  home: [buildings["🏠"], bush(17, 110), bush(111, 110)],
  market: [
    small(50, -2, 0.42, food["🥦"]), small(17, 3, 0.36, food["🍎"]), small(84, 3, 0.36, food["🍊"]),
    s("M4 26 H16 L34 92 H106", GR2, 8), p("M20 42 H122 L110 86 H32Z", B), p("M20 42 H122 L119 52 H23Z", B2),
    cute(70, 66, 1.05), wheel(46, 110), wheel(98, 110),
  ],
  body: g("translate(-14 -11) scale(1.22)", body({
    x: 64, y: 38, k: 0.58, neck: [64, 61], hip: [64, 84], shirt: R, shade: R2, pants: B2, head: { hair: "crop" },
    arms: [[40, 66, [27, 46]], [88, 66, [101, 46]]], legs: [[56, 94, [53, 104]], [72, 94, [75, 104]]],
  }), c(64, 74, 5, Y)),
  school: [buildings["🏫"]],
  park: [
    e(64, 110, 62, 16, G), e(74, 114, 34, 6, "#F3DFB0"),
    r(30, 62, 12, 46, 4, BR2), c(20, 48, 18, G2), c(54, 48, 18, G2), c(37, 30, 23, "#5BBF63"), c(37, 52, 19, "#5BBF63"),
    [[13, 50], [61, 52], [44, 18], [26, 22], [37, 64]].map(([x, y]) => c(x, y, 4, R)), cute(37, 42, 0.85),
    s("M80 42 V104 M94 42 V104 M80 56 H94 M80 70 H94 M80 84 H94", B2, 5), p("M92 44 H100 C112 50 106 96 124 98 V108 H116 C98 106 104 62 92 56Z", Y), s("M80 42 V30 H94 V42", R, 5),
    s("M10 96 V108 M34 96 V108", DK, 4), r(5, 90, 34, 6, 3, BR), r(5, 80, 34, 6, 3, BR), flower(56, 104, "#FF8FB3"), flower(108, 114, W), flower(46, 116, Y),
  ],
  doctor: [
    s("M44 36 V24 Q44 12 56 12 H72 Q84 12 84 24 V36", GR2, 10), edged(r(8, 34, 112, 82, 16, W)), p("M8 60 V50 Q8 34 24 34 H104 Q120 34 120 50 V60Z", "#8FD8F7"),
    both(r(24, 54, 12, 14, 4, Y)), r(57, 44, 14, 38, 3, RED), r(45, 56, 38, 14, 3, RED), cute(64, 93, 1),
  ],
};

export default places;
