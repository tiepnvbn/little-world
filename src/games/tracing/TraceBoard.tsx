"use client";

import { useRef, useState, type PointerEvent } from "react";
import { playSfx } from "@/game-engine/audio";
import { strokePath, type Stroke } from "./glyphs";
import { advance, canStart, strokeDone } from "./logic";

/**
 * The board where a finger traces one glyph, stroke by stroke, from the green
 * dot. Used by "Tô nét chữ số" and by the writing step of the path to first
 * grade. Give it a new `key` for each glyph.
 */
export function TraceBoard({
  glyph,
  guides,
  tolerance,
  paused,
  accent,
  reducedMotion,
  label,
  onDone,
  onNext,
}: {
  glyph: { strokes: Stroke[] };
  /** Heights of writing lines to draw behind the glyph. */
  guides?: number[];
  /** How far (in board units) the finger may stray from the line. */
  tolerance: number;
  paused: boolean;
  accent: string;
  reducedMotion: boolean;
  label: string;
  /** The last stroke is done. */
  onDone: () => void;
  /** The finished board was tapped. */
  onNext: () => void;
}) {
  // Which stroke is being traced and how far along it the finger got.
  const [pos, setPos] = useState({ stroke: 0, at: 0 });
  const finished = pos.stroke >= glyph.strokes.length;
  const svgRef = useRef<SVGSVGElement>(null);
  const tracing = useRef(false);
  const pressed = useRef(false);

  const toBox = (e: PointerEvent<SVGSVGElement>): [number, number] | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (paused || finished || !pressed.current) return;
    const p = toBox(e);
    if (!p) return;
    const stroke = glyph.strokes[pos.stroke];
    // A finger still down can slide straight on into the next stroke.
    if (!tracing.current) {
      if (!canStart(stroke, pos.at, p[0], p[1], tolerance)) return;
      tracing.current = true;
    }
    const at = advance(stroke, pos.at, p[0], p[1], tolerance);
    if (at === pos.at) return;
    if (strokeDone(stroke, at)) {
      tracing.current = false;
      const nextStroke = pos.stroke + 1;
      setPos({ stroke: nextStroke, at: 0 });
      if (nextStroke >= glyph.strokes.length) onDone();
      else playSfx("pop");
    } else {
      setPos({ stroke: pos.stroke, at });
    }
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (paused) return;
    if (finished) {
      onNext();
      return;
    }
    const p = toBox(e);
    if (!p) return;
    pressed.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!canStart(glyph.strokes[pos.stroke], pos.at, p[0], p[1], tolerance)) {
      playSfx("tap");
      return;
    }
    tracing.current = true;
    move(e);
  };

  const up = () => {
    pressed.current = false;
    tracing.current = false;
  };

  const current: Stroke | undefined = glyph.strokes[pos.stroke];
  const head = current?.[Math.min(pos.at, current.length - 1)];
  const ahead = current?.[Math.min(pos.at + 5, current.length - 1)];
  const angle = head && ahead ? (Math.atan2(ahead[1] - head[1], ahead[0] - head[0]) * 180) / Math.PI : 0;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 100 120"
      role="img"
      aria-label={label}
      className="absolute inset-0 h-full w-full touch-none select-none drop-shadow-lg"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <rect x={1} y={1} width={98} height={118} rx={12} fill="white" />
      {guides?.map((y) => <path key={y} d={`M4 ${y}H96`} stroke="#BFDBFE" strokeWidth={0.8} />)}
      {glyph.strokes.map((s, i) => (
        <path key={`lane-${i}`} d={strokePath(s)} fill="none" stroke="#F4EBDD" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {glyph.strokes.map((s, i) => (
        <path
          key={`dots-${i}`}
          d={strokePath(s)}
          fill="none"
          stroke={i === pos.stroke ? "#C9A97C" : "#E2D3BC"}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray="0.1 5"
        />
      ))}
      {glyph.strokes.map((s, i) => {
        const shown = i < pos.stroke ? s : i === pos.stroke ? s.slice(0, pos.at + 1) : null;
        return shown && shown.length > 1 ? (
          <path
            key={`ink-${i}`}
            d={strokePath(shown)}
            fill="none"
            stroke={accent}
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null;
      })}
      {!finished && head && (
        <g>
          <circle cx={head[0]} cy={head[1]} r={7} fill="#22C55E" className={reducedMotion ? "" : "animate-pulse"} />
          <g transform={`translate(${head[0]} ${head[1]}) rotate(${angle})`}>
            <path d="M-2.5 -3 L3.5 0 L-2.5 3 Z" fill="white" />
          </g>
        </g>
      )}
    </svg>
  );
}
