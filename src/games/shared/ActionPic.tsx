/**
 * Pictures of what someone DOES, drawn as small scenes (original inline SVG),
 * for the questions where an emoji was too vague: "đỡ bạn dậy" used to be 🤝,
 * which reads as a handshake. Here one child pulls the other up by the hand.
 * Vector, so they stay sharp at any size. The drawings live in ./action-pic:
 * the people, the places and things, and the scenes put together from them.
 *
 * Use as an option or picture id: "@help-up". `isActionPic` tells them apart
 * from emoji.
 */
import { SCENES } from "./action-pic/scenes";

export const isActionPic = (id: string) => id.startsWith("@");

/** Draws "@help-up" (or any emoji string, as text) at `size` pixels. */
export function Pic({ id, size, className }: { id: string; size: number; className?: string }) {
  if (!isActionPic(id)) {
    return (
      <span className={`leading-none ${className ?? ""}`} style={{ fontSize: size }} aria-hidden>
        {id}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} className={className} aria-hidden style={{ display: "block" }}>
      <Scene id={id} />
    </svg>
  );
}

/** Just the drawing, for an <svg viewBox="0 0 160 160"> sized by its parent. */
export function Scene({ id }: { id: string }) {
  const scene = SCENES[id.slice(1)];
  return scene ? <g transform="scale(0.5)">{scene()}</g> : null;
}

/** Every scene id, for tests. */
export const ACTION_PICS = Object.keys(SCENES).map((k) => `@${k}`);
