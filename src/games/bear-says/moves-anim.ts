/**
 * Poses for the moving child in "Gấu bảo bé làm". Each move is a loop of key
 * poses; a pose says where the hands and feet go and how the body moves, and
 * the joint angles come from a two-bone solve. The result is plain CSS
 * keyframes, so the figure animates without any video or library.
 */

type Pt = [number, number];

export interface Pose {
  /** Whole figure: shift, tilt (degrees), horizontal squeeze for turning. */
  x?: number;
  y?: number;
  r?: number;
  sx?: number;
  /** Upper body: shift down, tilt and squash (bending over). */
  uy?: number;
  ur?: number;
  usy?: number;
  /** Hand and foot targets, in the figure's own coordinates. */
  hl?: Pt;
  hr?: Pt;
  fl?: Pt;
  fr?: Pt;
  /** Mouth wide open (roar). */
  open?: boolean;
  /** Hands over the eyes. */
  peek?: boolean;
}

export interface MoveAnim {
  secs: number;
  poses: Pose[];
}

// Skeleton, in a 200 × 240 box. Feet rest on y = 228.
export const SHOULDER_L: Pt = [84, 106];
export const SHOULDER_R: Pt = [116, 106];
export const HIP_L: Pt = [92, 160];
export const HIP_R: Pt = [108, 160];
export const UPPER_ARM = 30;
export const FOREARM = 28;
export const THIGH = 34;
export const SHIN = 34;
export const UPPER_ORIGIN: Pt = [100, 160];
export const FIG_ORIGIN: Pt = [100, 228];

const REST: Required<Pick<Pose, "hl" | "hr" | "fl" | "fr">> = {
  hl: [74, 160],
  hr: [126, 160],
  fl: [90, 228],
  fr: [110, 228],
};

const deg = (rad: number) => (rad * 180) / Math.PI;
/** Rotation that turns "straight down" into the direction (dx, dy); clockwise positive. */
const rotOf = (dx: number, dy: number) => deg(Math.atan2(-dx, dy));

/** Two-bone solve: angles of the first bone and of the second relative to it. `bend` picks the side the joint points to. */
export function solve(base: Pt, target: Pt, a: number, b: number, bend: 1 | -1): [number, number] {
  const dx = target[0] - base[0];
  const dy = target[1] - base[1];
  const d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.01, Math.hypot(dx, dy)));
  const dir = rotOf(dx, dy);
  const alpha = deg(Math.acos((a * a + d * d - b * b) / (2 * a * d)));
  const beta = deg(Math.acos((b * b + d * d - a * a) / (2 * b * d)));
  const first = dir + bend * alpha;
  const second = dir - bend * beta;
  return [round(first), round(second - first)];
}

const round = (n: number) => Math.round(n * 10) / 10;

/** Two-bone solve with the middle joint (elbow) pointing away from the body: `out` is -1 for the left side, 1 for the right. */
export function limb(base: Pt, target: Pt, a: number, b: number, out: 1 | -1): [number, number] {
  const tries = ([1, -1] as const).map((bend) => solve(base, target, a, b, bend));
  const midX = ([first]: [number, number]) => base[0] - a * Math.sin((first * Math.PI) / 180);
  return out * (midX(tries[0]) - midX(tries[1])) >= 0 ? tries[0] : tries[1];
}

/** Joint angles for a pose: elbows point out, knees point out. */
export function joints(p: Pose) {
  const hl = p.peek ? ([90, 66] as Pt) : (p.hl ?? REST.hl);
  const hr = p.peek ? ([110, 66] as Pt) : (p.hr ?? REST.hr);
  const [armL, foreL] = limb(SHOULDER_L, hl, UPPER_ARM, FOREARM, -1);
  const [armR, foreR] = limb(SHOULDER_R, hr, UPPER_ARM, FOREARM, 1);
  const [legL, shinL] = solve(HIP_L, p.fl ?? REST.fl, THIGH, SHIN, -1);
  const [legR, shinR] = solve(HIP_R, p.fr ?? REST.fr, THIGH, SHIN, 1);
  return { armL, foreL, armR, foreR, legL, shinL, legR, shinR };
}

const S: Pose = {};
const squat = (dy: number, spread = 14): Pose => ({ y: dy, fl: [100 - spread, 228 - dy], fr: [100 + spread, 228 - dy] });

export const MOVE_ANIMS: Record<string, MoveAnim> = {
  frog: {
    secs: 1.4,
    poses: [S, { ...squat(26, 20), hl: [92, 196], hr: [108, 196] }, { y: -34, hl: [70, 52], hr: [130, 52], fl: [92, 222], fr: [108, 222] }, { ...squat(26, 20), hl: [92, 196], hr: [108, 196] }, S],
  },
  clap: {
    secs: 1,
    poses: [{ hl: [66, 122], hr: [134, 122] }, { hl: [98, 124], hr: [102, 124] }, { hl: [66, 122], hr: [134, 122] }, { hl: [98, 124], hr: [102, 124] }, { hl: [66, 122], hr: [134, 122] }],
  },
  reach: {
    secs: 1.6,
    poses: [S, { y: -8, hl: [60, 50], hr: [140, 50] }, { y: -8, hl: [56, 54], hr: [144, 54] }, S],
  },
  spin: {
    secs: 1.6,
    poses: [1, 0.35, -0.35, -1, -0.35, 0.35, 1].map((sx) => ({ sx, hl: [58, 136] as Pt, hr: [142, 136] as Pt })),
  },
  penguin: {
    secs: 1,
    poses: [
      { r: -9, x: -4, hl: [66, 150], hr: [134, 150], fl: [92, 228], fr: [108, 228] },
      { r: 9, x: 4, hl: [66, 150], hr: [134, 150], fl: [92, 228], fr: [108, 228] },
      { r: -9, x: -4, hl: [66, 150], hr: [134, 150], fl: [92, 228], fr: [108, 228] },
    ],
  },
  bird: {
    secs: 0.7,
    poses: [{ hl: [36, 98], hr: [164, 98], y: -2 }, { hl: [44, 140], hr: [156, 140], y: 2 }, { hl: [36, 98], hr: [164, 98], y: -2 }],
  },
  elephant: {
    secs: 1.2,
    poses: [
      { fl: [90, 200], hr: [104, 170] },
      { fl: [90, 228], hr: [96, 176], y: 2 },
      { fr: [110, 200], hr: [104, 170] },
      { fr: [110, 228], hr: [96, 176], y: 2 },
      { fl: [90, 200], hr: [104, 170] },
    ],
  },
  leg: {
    secs: 2,
    poses: [
      { hl: [40, 112], hr: [160, 112], fr: [122, 196], r: -2 },
      { hl: [40, 108], hr: [160, 116], fr: [122, 196], r: 3 },
      { hl: [40, 112], hr: [160, 112], fr: [122, 196], r: -2 },
    ],
  },
  dance: {
    secs: 1.2,
    poses: [
      { ur: -10, x: -5, hl: [60, 60], hr: [134, 150] },
      { ur: 10, x: 5, hl: [66, 150], hr: [140, 60] },
      { ur: -10, x: -5, hl: [60, 60], hr: [134, 150] },
    ],
  },
  cat: {
    secs: 2.4,
    poses: [S, { y: -6, ur: -12, hl: [74, 44], hr: [100, 40] }, { y: -6, ur: 12, hl: [100, 40], hr: [126, 44] }, S],
  },
  nose: {
    secs: 1.6,
    poses: [S, { hr: [102, 78] }, { hr: [102, 78] }, S],
  },
  crab: {
    secs: 1.2,
    poses: [
      { ...squat(14, 26), x: -12, hl: [52, 84], hr: [148, 84] },
      { ...squat(14, 18), x: 12, hl: [52, 84], hr: [148, 84] },
      { ...squat(14, 26), x: -12, hl: [52, 84], hr: [148, 84] },
    ],
  },
  snake: {
    secs: 1.2,
    poses: [
      { ur: -14, r: 6, hl: [94, 132], hr: [106, 132] },
      { ur: 14, r: -6, hl: [94, 132], hr: [106, 132] },
      { ur: -14, r: 6, hl: [94, 132], hr: [106, 132] },
    ],
  },
  bunny: {
    secs: 0.9,
    poses: [{ ...squat(10, 12), hl: [92, 120], hr: [108, 120] }, { y: -26, hl: [92, 116], hr: [108, 116] }, { ...squat(10, 12), hl: [92, 120], hr: [108, 120] }],
  },
  monkey: {
    secs: 1,
    poses: [
      { hr: [114, 40], hl: [80, 150] },
      { hr: [104, 36], hl: [80, 146] },
      { hr: [114, 40], hl: [80, 150] },
    ],
  },
  giraffe: {
    secs: 2,
    poses: [S, { y: -12, hl: [60, 50], hr: [140, 50] }, { y: -12, hl: [60, 50], hr: [140, 50] }, S],
  },
  plane: {
    secs: 2,
    poses: [
      { r: -10, hl: [32, 112], hr: [168, 112] },
      { r: 10, hl: [32, 112], hr: [168, 112] },
      { r: -10, hl: [32, 112], hr: [168, 112] },
    ],
  },
  eyes: {
    secs: 2,
    poses: [S, { peek: true }, { peek: true }, S],
  },
  lion: {
    secs: 1.4,
    poses: [S, { open: true, y: -2, hl: [68, 86], hr: [132, 86] }, { open: true, y: -2, hl: [66, 82], hr: [134, 82] }, S],
  },
};

const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(1));

/** CSS keyframes and rules for every move, scoped under `.mover-<id>`. */
export function moveCss(): string {
  const out: string[] = [];
  for (const [id, anim] of Object.entries(MOVE_ANIMS)) {
    const n = anim.poses.length - 1;
    const tracks: Record<string, string[]> = { fig: [], upper: [], armL: [], foreL: [], armR: [], foreR: [], legL: [], shinL: [], legR: [], shinR: [], mouth: [] };
    anim.poses.forEach((p, i) => {
      const at = `${fmt((i / n) * 100)}%`;
      const j = joints(p);
      tracks.fig.push(`${at}{transform:translate(${p.x ?? 0}px,${p.y ?? 0}px) rotate(${p.r ?? 0}deg) scaleX(${p.sx ?? 1})}`);
      tracks.upper.push(`${at}{transform:translateY(${p.uy ?? 0}px) rotate(${p.ur ?? 0}deg) scaleY(${p.usy ?? 1})}`);
      for (const k of ["armL", "foreL", "armR", "foreR", "legL", "shinL", "legR", "shinR"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(j[k])}deg)}`);
      tracks.mouth.push(`${at}{transform:scale(${p.open ? 1 : 0})}`);
    });
    for (const [part, frames] of Object.entries(tracks)) {
      out.push(`@keyframes mv-${id}-${part}{${frames.join("")}}`);
      out.push(`.mover-${id} .mv-${part}{animation:mv-${id}-${part} ${anim.secs}s ease-in-out infinite;animation-delay:var(--mv-delay,0s);animation-play-state:var(--mv-state,running)}`);
    }
  }
  return out.join("\n");
}


/**
 * Side view (facing right), for moves that only make sense in profile: sitting
 * down like a puppy and bending to the toes. The hip moves, the body leans
 * forward by `lean` degrees, and hands and feet are targets in the box.
 */
export interface SidePose {
  hip: Pt;
  lean: number;
  foot: Pt;
  hand: Pt;
}

export const SIDE_HIP: Pt = [100, 160];
export const SIDE_SHOULDER = 52;

export const SIDE_ANIMS: Record<string, { secs: number; poses: SidePose[] }> = {
  puppy: {
    secs: 3.2,
    poses: [
      { hip: [100, 160], lean: 0, foot: [102, 228], hand: [104, 162] },
      { hip: [90, 192], lean: 28, foot: [104, 228], hand: [122, 198] },
      { hip: [80, 214], lean: 24, foot: [132, 228], hand: [116, 224] },
      { hip: [80, 214], lean: 18, foot: [132, 228], hand: [116, 224] },
      { hip: [80, 214], lean: 24, foot: [132, 228], hand: [116, 224] },
      { hip: [90, 192], lean: 28, foot: [104, 228], hand: [122, 198] },
      { hip: [100, 160], lean: 0, foot: [102, 228], hand: [104, 162] },
    ],
  },
  toes: {
    secs: 2.6,
    poses: [
      { hip: [100, 160], lean: 0, foot: [102, 228], hand: [104, 162] },
      { hip: [88, 166], lean: 70, foot: [104, 228], hand: [114, 214] },
      { hip: [86, 168], lean: 78, foot: [104, 228], hand: [112, 220] },
      { hip: [88, 166], lean: 70, foot: [104, 228], hand: [114, 214] },
      { hip: [100, 160], lean: 0, foot: [102, 228], hand: [104, 162] },
    ],
  },
};

/** Joint angles for a side pose: knees bend forward, elbows back; the arm is relative to the leaning body. */
export function sideJoints(p: SidePose) {
  const [thigh, shin] = limb(p.hip, p.foot, THIGH, SHIN, 1);
  const r = (p.lean * Math.PI) / 180;
  const shoulder: Pt = [p.hip[0] + SIDE_SHOULDER * Math.sin(r), p.hip[1] - SIDE_SHOULDER * Math.cos(r)];
  const [arm, fore] = limb(shoulder, p.hand, UPPER_ARM, FOREARM, -1);
  return { thigh, shin, arm: round(arm - p.lean), fore };
}

/** CSS keyframes for the side-view moves, scoped under `.mover-<id>`. */
export function sideCss(): string {
  const out: string[] = [];
  for (const [id, anim] of Object.entries(SIDE_ANIMS)) {
    const n = anim.poses.length - 1;
    const tracks: Record<string, string[]> = { hip: [], torso: [], thigh: [], shin: [], arm: [], fore: [] };
    anim.poses.forEach((p, i) => {
      const at = `${fmt((i / n) * 100)}%`;
      const j = sideJoints(p);
      tracks.hip.push(`${at}{transform:translate(${p.hip[0] - SIDE_HIP[0]}px,${p.hip[1] - SIDE_HIP[1]}px)}`);
      tracks.torso.push(`${at}{transform:rotate(${p.lean}deg)}`);
      for (const k of ["thigh", "shin", "arm", "fore"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(j[k])}deg)}`);
    });
    for (const [part, frames] of Object.entries(tracks)) {
      out.push(`@keyframes sv-${id}-${part}{${frames.join("")}}`);
      out.push(`.mover-${id} .sv-${part}{animation:sv-${id}-${part} ${anim.secs}s ease-in-out infinite;animation-delay:var(--mv-delay,0s);animation-play-state:var(--mv-state,running)}`);
    }
  }
  return out.join("\n");
}
