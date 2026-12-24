/**
 * Small tools for the story films. A shot is a plain function of time: given the
 * seconds since it began it returns the picture at that moment, on a 480 × 320
 * stage. On an upright phone only the middle 384 shows, so what matters stays
 * between x = 50 and x = 430 after the camera. Feet stand at about y = 290.
 */
import type { ReactNode } from "react";
import { Person, type Leg, type Limb, type PersonProps } from "@/games/shared/action-pic/people";

export const W = 480;
export const H = 320;

export interface Shot {
  /** Seconds the picture needs to tell its part; the voice may take longer. */
  min: number;
  draw: (t: number) => ReactNode;
  /** The moment shown when motion is turned off (`min` if not given). */
  still?: number;
}

/** 0 before `a`, 1 after `b`, easing in and out between them. */
export function ease(t: number, a: number, b: number): number {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
}
/** Like `ease`, at a steady speed (for walking). */
export const steady = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const mix = (from: number, to: number, k: number) => from + (to - from) * k;
export const mixLimb = (from: Limb, to: Limb, k: number): Limb => [mix(from[0], to[0], k), mix(from[1], to[1], k), mix(from[2] ?? 0, to[2] ?? 0, k)];
/** A gentle swing between -1 and 1, one turn every `period` seconds. */
export const swing = (t: number, period: number, shift = 0) => Math.sin(((t + shift) / period) * Math.PI * 2);
/** Up and back down once between `a` and `b`: a hop. */
export const hop = (t: number, a: number, b: number) => Math.sin(steady(t, a, b) * Math.PI);
/** Eyes shut for a blink every few seconds. */
export const blink = (t: number, shift = 0) => (t + shift) % 3.1 > 2.97;
/** A mouth that talks between `a` and `b`. */
export const talking = (t: number, a: number, b: number) => (t < a || t > b ? 0 : 0.25 + 0.75 * Math.abs(Math.sin(t * 9) * Math.cos(t * 3.7)));

/** Where the camera moves the picture to look at (x, y) of the stage, `z` times closer, never past its edges. */
export function lookAt({ x = W / 2, y = H / 2, z = 1 }: { x?: number; y?: number; z?: number }): string {
  const tx = Math.min(0, Math.max(W - W * z, W / 2 - x * z));
  const ty = Math.min(0, Math.max(H - H * z, H / 2 - y * z));
  return `translate(${tx} ${ty}) scale(${z})`;
}
export const Camera = ({ children, ...at }: { x?: number; y?: number; z?: number; children: ReactNode }) => <g transform={lookAt(at)}>{children}</g>;

/** Legs, arms and bounce of someone walking; `step` turns once per two steps. */
export function walk(step: number, adult = false, armed = true): Pick<PersonProps, "legs" | "front" | "back"> & { bob: number } {
  const hip = adult ? 84 : 50;
  const top = 4 - hip;
  const a = step * Math.PI * 2;
  const leg = (side: number): Leg => {
    const s = Math.sin(a) * side;
    const lift = Math.max(0, Math.cos(a) * side) * (adult ? 12 : 9);
    const reach = adult ? 28 : 20;
    return [[side * 7, top], [side * 4 + s * reach * 0.5 + 5 + lift * 0.6, top / 2 - 4 - lift * 0.4], [s * reach, -8 - lift]];
  };
  const arm = Math.sin(a) * 14;
  return {
    legs: [leg(-1), leg(1)],
    bob: -Math.abs(Math.cos(a)) * 3,
    ...(armed ? { front: [16 - arm, 4 - hip, 6] as Limb, back: [-16 + arm, 4 - hip, 6] as Limb } : {}),
  };
}

/** Someone who walks from one place to another between `t0` and `t1`, then stands. */
export function Walker({ t, t0 = 0, t1, from, to, y, pace = 1.5, ...rest }: Omit<PersonProps, "x"> & { t: number; t0?: number; t1: number; from: number; to: number; pace?: number }) {
  const k = steady(t, t0, t1);
  const going = k > 0 && k < 1;
  const adult = rest.who.endsWith("Mum") || rest.who.endsWith("Gran") || rest.who === "frogUncle";
  const { bob, ...limbs } = walk((t - t0) * pace, adult);
  return <Person {...(going ? limbs : {})} {...rest} x={mix(from, to, k)} y={y + (going ? bob * (rest.s ?? 1) : 0)} />;
}

/** Someone in bed or behind a table: legs folded away under them. */
export const TUCKED: [Leg, Leg] = [[[-8, -46], [-8, -44], [-8, -42]], [[8, -46], [8, -44], [8, -42]]];

export const Star = ({ x, y, r = 5, fill = "#FFE58A", opacity = 1 }: { x: number; y: number; r?: number; fill?: string; opacity?: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${r / 10})`}
    d="M0 -10 L2.9 -3.6 L9.6 -3 L4.6 1.5 L6 8.2 L0 4.8 L-6 8.2 L-4.6 1.5 L-9.6 -3 L-2.9 -3.6Z"
    fill={fill}
    stroke={fill}
    strokeWidth={2}
    strokeLinejoin="round"
    opacity={opacity}
  />
);

/** Hearts drifting up from (x, y), a new one every so often. */
export function Hearts({ t, x, y, n = 3 }: { t: number; x: number; y: number; n?: number }) {
  if (t < 0) return null;
  return Array.from({ length: n }, (_, i) => {
    const k = (t / 3 + i / n) % 1;
    if (t / 3 < k - 0.001 && t < 3 && t / 3 + i / n < 1 && i > 0) return null;
    return (
      <path
        key={i}
        transform={`translate(${x + (i - (n - 1) / 2) * 24 + Math.sin(k * 7 + i) * 5} ${y - k * 48}) scale(${0.7 + k * 0.6})`}
        d="M0 9 C-16 -2 -9 -13 0 -5 C9 -13 16 -2 0 9Z"
        fill="#FF5C7A"
        opacity={Math.sin(k * Math.PI)}
      />
    );
  });
}

/** Night (or shade) laid over what has been drawn so far. */
export const Shade = ({ a, fill = "#1E2A80" }: { a: number; fill?: string }) => (a > 0.005 ? <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={fill} opacity={a} /> : null);
