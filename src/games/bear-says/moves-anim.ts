/**
 * Poses for the moving child in "Gấu bảo bé làm". Each move is a loop of key
 * poses; a pose says where the hands and feet go and how the body moves, and
 * the joint angles come from a two-bone solve. The result is plain CSS
 * keyframes, so the figure animates without any video or library.
 *
 * Children copy what they see, so every pose must be safe to copy: anything
 * that bends the knees (hops, squats, stomps, tiptoes) is drawn from the side,
 * where knees fold forward over the toes. From the front, legs stay straight.
 */

type Pt = [number, number];

export interface Pose {
  /** Whole figure: shift and tilt (degrees). */
  x?: number;
  y?: number;
  r?: number;
  /** Upper body tilt. */
  ur?: number;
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
  /** Which pose to freeze on when motion is reduced. */
  hold: number;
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

/** The same angle, written within half a turn of `around`, so a limb never swings the long way through the body. */
const near = (angle: number, around: number) => round(angle - 360 * Math.round((angle - around) / 360));

/** Joint angles for a pose: elbows and knees point out, and arms rise at the sides instead of across the body. */
export function joints(p: Pose) {
  const hl = p.peek ? ([90, 66] as Pt) : (p.hl ?? REST.hl);
  const hr = p.peek ? ([110, 66] as Pt) : (p.hr ?? REST.hr);
  const [armL, foreL] = limb(SHOULDER_L, hl, UPPER_ARM, FOREARM, -1);
  const [armR, foreR] = limb(SHOULDER_R, hr, UPPER_ARM, FOREARM, 1);
  const [legL, shinL] = limb(HIP_L, p.fl ?? REST.fl, THIGH, SHIN, -1);
  const [legR, shinR] = limb(HIP_R, p.fr ?? REST.fr, THIGH, SHIN, 1);
  return { armL: near(armL, 90), foreL: near(foreL, 0), armR: near(armR, -90), foreR: near(foreR, 0), legL, shinL: near(shinL, 0), legR, shinR: near(shinR, 0) };
}

const S: Pose = {};

// One side step of the crab: feet are placed on the floor, then the body follows. Legs stay straight.
const crab = (x: number, left: Pt, right: Pt): Pose => ({
  x,
  y: 1,
  fl: [left[0] - x, left[1] - 1],
  fr: [right[0] - x, right[1] - 1],
  hl: [52, 84],
  hr: [148, 84],
});

export const MOVE_ANIMS: Record<string, MoveAnim> = {
  clap: {
    secs: 1,
    hold: 1,
    poses: [{ hl: [44, 126], hr: [156, 126] }, { hl: [95, 126], hr: [105, 126] }, { hl: [44, 126], hr: [156, 126] }, { hl: [95, 126], hr: [105, 126] }, { hl: [44, 126], hr: [156, 126] }],
  },
  reach: {
    secs: 2,
    hold: 1,
    poses: [S, { hl: [64, 52], hr: [136, 52] }, { hl: [58, 55], hr: [142, 55] }, { hl: [64, 52], hr: [136, 52] }, S],
  },
  // The turn itself is TURN_CSS; the arms just hang a little away from the body.
  spin: {
    secs: 3.2,
    hold: 0,
    poses: [{ hl: [62, 150], hr: [138, 150] }, { hl: [62, 150], hr: [138, 150] }],
  },
  penguin: {
    secs: 1.2,
    hold: 1,
    poses: [
      { r: -8, x: -4, hl: [58, 150], hr: [142, 150] },
      { r: 8, x: 4, hl: [58, 150], hr: [142, 150] },
      { r: -8, x: -4, hl: [58, 150], hr: [142, 150] },
    ],
  },
  bird: {
    secs: 1,
    hold: 0,
    poses: [{ hl: [34, 84], hr: [166, 84] }, { hl: [44, 142], hr: [156, 142] }, { hl: [34, 84], hr: [166, 84] }],
  },
  dance: {
    secs: 1.2,
    hold: 1,
    poses: [
      { ur: -10, x: -5, hl: [54, 62], hr: [140, 148] },
      { ur: 10, x: 5, hl: [60, 148], hr: [146, 62] },
      { ur: -10, x: -5, hl: [54, 62], hr: [140, 148] },
    ],
  },
  cat: {
    secs: 3.6,
    hold: 2,
    poses: [S, { hl: [68, 52], hr: [132, 52] }, { ur: -12, hl: [68, 52], hr: [132, 52] }, { ur: 12, hl: [68, 52], hr: [132, 52] }, { hl: [68, 52], hr: [132, 52] }, S],
  },
  crab: {
    secs: 2.4,
    hold: 1,
    poses: [
      crab(-18, [74, 228], [92, 228]),
      crab(-8, [74, 228], [118, 228]),
      crab(18, [108, 228], [126, 228]),
      crab(8, [82, 228], [126, 228]),
      crab(-18, [74, 228], [92, 228]),
    ],
  },
  snake: {
    secs: 1.4,
    hold: 1,
    poses: [
      { ur: -12, r: 4, hl: [94, 132], hr: [106, 132] },
      { ur: 12, r: -4, hl: [94, 132], hr: [106, 132] },
      { ur: -12, r: 4, hl: [94, 132], hr: [106, 132] },
    ],
  },
  monkey: {
    secs: 0.8,
    hold: 0,
    poses: [
      { hr: [130, 54], hl: [74, 150] },
      { hr: [122, 48], hl: [74, 146] },
      { hr: [130, 54], hl: [74, 150] },
    ],
  },
  plane: {
    secs: 2.4,
    hold: 0,
    poses: [
      { r: -8, hl: [28, 108], hr: [172, 108] },
      { r: 8, hl: [28, 108], hr: [172, 108] },
      { r: -8, hl: [28, 108], hr: [172, 108] },
    ],
  },
  eyes: {
    secs: 2.4,
    hold: 1,
    poses: [S, { peek: true }, { peek: true }, S],
  },
  lion: {
    secs: 1.8,
    hold: 1,
    poses: [S, { open: true, hl: [58, 86], hr: [142, 86] }, { open: true, hl: [54, 82], hr: [146, 82] }, S],
  },
};

const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(1));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Small steps between two key poses. Baked, so the knees are solved on the way too and feet stay on the floor. */
const STEPS = 6;

/** Calls `frame` for each baked step with its time (as "12.5%"), the poses on both sides and the eased mix between them. */
function bake<P>(poses: P[], frame: (at: string, from: P, to: P, t: number) => void) {
  const n = poses.length - 1;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < STEPS; k++) frame(`${fmt(((i + k / STEPS) / n) * 100)}%`, poses[i], poses[i + 1], (1 - Math.cos((Math.PI * k) / STEPS)) / 2);
  frame("100%", poses[n], poses[n], 0);
}

/** Keyframes plus the rule that plays them on `.mover-<id> .<prefix>-<part>`. */
function trackCss(id: string, prefix: string, secs: number, tracks: Record<string, string[]>): string[] {
  return Object.entries(tracks).flatMap(([part, frames]) => [
    `@keyframes ${prefix}-${id}-${part}{${frames.join("")}}`,
    `.mover-${id} .${prefix}-${part}{animation:${prefix}-${id}-${part} ${secs}s linear infinite;animation-delay:var(--mv-delay,0s);animation-play-state:var(--mv-state,running)}`,
  ]);
}

function frontCss(id: string, anim: MoveAnim): string[] {
  const tracks: Record<string, string[]> = { fig: [], upper: [], armL: [], foreL: [], armR: [], foreR: [], legL: [], shinL: [], legR: [], shinR: [], mouth: [] };
  bake(anim.poses, (at, a, b, t) => {
    const mix = (k: "x" | "y" | "r" | "ur") => fmt(lerp(a[k] ?? 0, b[k] ?? 0, t));
    const ja = joints(a);
    const jb = joints(b);
    const legs = joints({ fl: lerpPt(a.fl ?? REST.fl, b.fl ?? REST.fl, t), fr: lerpPt(a.fr ?? REST.fr, b.fr ?? REST.fr, t) });
    tracks.fig.push(`${at}{transform:translate(${mix("x")}px,${mix("y")}px) rotate(${mix("r")}deg)}`);
    tracks.upper.push(`${at}{transform:rotate(${mix("ur")}deg)}`);
    for (const k of ["armL", "foreL", "armR", "foreR"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(lerp(ja[k], jb[k], t))}deg)}`);
    for (const k of ["legL", "shinL", "legR", "shinR"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(legs[k])}deg)}`);
    tracks.mouth.push(`${at}{transform:scale(${lerp(a.open ? 1 : 0, b.open ? 1 : 0, t).toFixed(2)})}`);
  });
  return trackCss(id, "mv", anim.secs, tracks);
}

/**
 * Side view (facing right). The hip moves, the body leans forward by `lean`
 * degrees, and hands and feet are targets in the box. Knees always fold
 * forward. The far arm and leg follow the near ones unless given their own.
 */
export interface SidePose {
  hip: Pt;
  lean: number;
  /** Ankle of the near leg, and of the far leg when it does something else. */
  foot: Pt;
  footB?: Pt;
  /** Degrees the toes point down; 0 is flat on the floor. */
  toe?: number;
  toeB?: number;
  hand: Pt;
  handB?: Pt;
  /** Elbow in front of the body instead of behind it (hand to the face). */
  elbowFront?: boolean;
}

export const SIDE_HIP: Pt = [100, 160];
export const SIDE_SHOULDER = 52;

const STAND: SidePose = { hip: [100, 160], lean: 0, foot: [100, 228], hand: [104, 164] };
const FROG_DOWN: SidePose = { hip: [84, 194], lean: 34, foot: [100, 228], hand: [132, 206] };
const BUNNY_DOWN: SidePose = { hip: [92, 172], lean: 12, foot: [100, 228], hand: [126, 122] };
const SIT: SidePose = { hip: [80, 214], lean: 12, foot: [128, 226], hand: [116, 222] };
const BEND: SidePose = { hip: [80, 168], lean: 96, foot: [100, 228], hand: [114, 222] };
const TIPTOE: SidePose = { hip: [100, 150], lean: 0, toe: 38, foot: [100, 218], hand: [106, 44] };
const NOSE: SidePose = { ...STAND, hand: [136, 80], handB: [100, 164], elbowFront: true };
const ON_ONE_LEG: SidePose = { hip: [100, 160], lean: 0, foot: [124, 196], toe: 12, footB: [100, 228], hand: [150, 124], handB: [50, 124], elbowFront: true };
const STOMP: SidePose = { ...STAND, footB: [100, 228], hand: [146, 140], handB: [92, 164], elbowFront: true };

export const SIDE_ANIMS: Record<string, { secs: number; hold: number; poses: SidePose[] }> = {
  frog: {
    secs: 2,
    hold: 1,
    poses: [STAND, FROG_DOWN, { hip: [102, 144], lean: 6, foot: [98, 210], toe: 30, hand: [156, 104] }, FROG_DOWN, STAND],
  },
  bunny: {
    secs: 1.1,
    hold: 0,
    poses: [BUNNY_DOWN, { hip: [101, 146], lean: 4, foot: [98, 212], toe: 30, hand: [130, 98] }, BUNNY_DOWN],
  },
  elephant: {
    secs: 2,
    hold: 0,
    poses: [
      { ...STOMP, foot: [126, 192], hand: [154, 112] },
      STOMP,
      { ...STOMP, footB: [126, 192], hand: [154, 112] },
      STOMP,
      { ...STOMP, foot: [126, 192], hand: [154, 112] },
    ],
  },
  leg: {
    secs: 3,
    hold: 1,
    poses: [{ ...ON_ONE_LEG, lean: -2 }, { ...ON_ONE_LEG, lean: 3, hand: [150, 130], handB: [50, 118] }, { ...ON_ONE_LEG, lean: -2 }],
  },
  giraffe: { secs: 2.6, hold: 1, poses: [STAND, TIPTOE, TIPTOE, STAND] },
  nose: { secs: 2.2, hold: 1, poses: [{ ...STAND, handB: [100, 164] }, NOSE, NOSE, { ...STAND, handB: [100, 164] }] },
  // Only the side views of the turn.
  spin: { secs: 3.2, hold: 0, poses: [STAND, STAND] },
  puppy: {
    secs: 3.6,
    hold: 2,
    poses: [STAND, { hip: [84, 192], lean: 30, foot: [104, 228], hand: [126, 196] }, SIT, { ...SIT, lean: 6 }, SIT, { hip: [84, 192], lean: 30, foot: [104, 228], hand: [126, 196] }, STAND],
  },
  toes: { secs: 3, hold: 1, poses: [STAND, BEND, { ...BEND, lean: 100 }, BEND, STAND] },
};

/** Angles of one side-view leg; the foot angle keeps the sole flat on the floor, whatever the knee does. */
function sideLeg(hip: Pt, ankle: Pt, toe: number) {
  const [thigh, shin] = limb(hip, ankle, THIGH, SHIN, 1);
  return { thigh, shin: near(shin, 0), foot: near(toe - thigh - shin, 0) };
}

/** Joint angles for a side pose; the arms are relative to the leaning body. */
export function sideJoints(p: SidePose) {
  const near1 = sideLeg(p.hip, p.foot, p.toe ?? 0);
  const far = sideLeg(p.hip, p.footB ?? p.foot, p.toeB ?? (p.footB ? 0 : (p.toe ?? 0)));
  const r = (p.lean * Math.PI) / 180;
  const shoulder: Pt = [p.hip[0] + SIDE_SHOULDER * Math.sin(r), p.hip[1] - SIDE_SHOULDER * Math.cos(r)];
  const arm = (hand: Pt, front?: boolean) => {
    const [upper, fore] = limb(shoulder, hand, UPPER_ARM, FOREARM, front ? 1 : -1);
    return { arm: near(near(upper, -90) - p.lean, -90), fore: near(fore, 0) };
  };
  const a = arm(p.hand, p.elbowFront);
  const b = p.handB ? arm(p.handB) : a;
  return { thigh: near1.thigh, shin: near1.shin, foot: near1.foot, thighB: far.thigh, shinB: far.shin, footB: far.foot, arm: a.arm, fore: a.fore, armB: b.arm, foreB: b.fore };
}

function sideCss(id: string, anim: { secs: number; poses: SidePose[] }): string[] {
  const tracks: Record<string, string[]> = { hip: [], torso: [], thigh: [], shin: [], foot: [], thighB: [], shinB: [], footB: [], arm: [], fore: [], armB: [], foreB: [] };
  bake(anim.poses, (at, a, b, t) => {
    const hip = lerpPt(a.hip, b.hip, t);
    const ja = sideJoints(a);
    const jb = sideJoints(b);
    const legs = sideJoints({
      ...a,
      hip,
      foot: lerpPt(a.foot, b.foot, t),
      footB: lerpPt(a.footB ?? a.foot, b.footB ?? b.foot, t),
      toe: lerp(a.toe ?? 0, b.toe ?? 0, t),
      toeB: lerp(a.toeB ?? (a.footB ? 0 : (a.toe ?? 0)), b.toeB ?? (b.footB ? 0 : (b.toe ?? 0)), t),
    });
    tracks.hip.push(`${at}{transform:translate(${fmt(hip[0] - SIDE_HIP[0])}px,${fmt(hip[1] - SIDE_HIP[1])}px)}`);
    tracks.torso.push(`${at}{transform:rotate(${fmt(lerp(a.lean, b.lean, t))}deg)}`);
    for (const k of ["thigh", "shin", "foot", "thighB", "shinB", "footB"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(legs[k])}deg)}`);
    for (const k of ["arm", "fore", "armB", "foreB"] as const) tracks[k].push(`${at}{transform:rotate(${fmt(lerp(ja[k], jb[k], t))}deg)}`);
  });
  return trackCss(id, "sv", anim.secs, tracks);
}

/**
 * A real turn on the spot: front, side, back, other side. Each view narrows a
 * little as it turns away, then the next one takes over.
 */
function turnCss(secs: number): string[] {
  const view = (shown: [number, number][], narrow: number, flip = 1) => {
    const frames: string[] = [];
    for (const [from, to] of shown) {
      const mid = from === 0 ? 0 : to === 100 ? 100 : (from + to) / 2;
      if (from > 0) frames.push(`${from - 0.01}%{opacity:0;transform:scaleX(${narrow * flip})}`);
      for (const at of [...new Set([from, mid, to])]) frames.push(`${at === 100 || at === 0 || at < to ? at : at - 0.02}%{opacity:1;transform:scaleX(${at === mid ? flip : narrow * flip})}`);
      if (to < 100) frames.push(`${to - 0.01}%{opacity:0;transform:scaleX(${narrow * flip})}`);
    }
    if (shown[0][0] > 0) frames.unshift(`0%{opacity:0;transform:scaleX(${narrow * flip})}`);
    if (shown[shown.length - 1][1] < 100) frames.push(`100%{opacity:0;transform:scaleX(${narrow * flip})}`);
    return frames;
  };
  return trackCss("spin", "tv", secs, {
    front: view([[0, 12.5], [87.5, 100]], 0.62),
    right: view([[12.5, 37.5]], 0.85),
    back: view([[37.5, 62.5]], 0.62),
    left: view([[62.5, 87.5]], 0.85, -1),
  });
}

/** CSS keyframes and rules for one move, scoped under `.mover-<id>`. */
export function moveCss(id: string): string {
  const front = MOVE_ANIMS[id];
  const side = SIDE_ANIMS[id];
  return [...(front ? frontCss(id, front) : []), ...(side ? sideCss(id, side) : []), ...(id === "spin" ? turnCss(front.secs) : [])].join("\n");
}
