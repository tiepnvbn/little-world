"use client";

import { Icon3D } from "@/components/kids-ui/Icon3D";
import type { Show } from "./cards";

const box = "flex items-center justify-center rounded-3xl bg-white/90 px-4 py-3 shadow";
const BIG = "min(14vw, 11vh, 84px)";
const DOT = "min(6vw, 4.6vh, 34px)";

/** Dots in rows of five, so numbers are seen in fives and tens. */
function Dots({ n, color = "#F97316", ghost = 0, perRow = 5, crossed = 0 }: { n: number; color?: string; ghost?: number; perRow?: number; crossed?: number }) {
  return (
    <span className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(perRow, Math.max(1, n + ghost))}, ${DOT})` }} aria-hidden>
      {Array.from({ length: n + ghost }, (_, i) => {
        const off = i >= n - crossed && i < n;
        return (
          <span
            key={i}
            className="relative block rounded-full"
            style={{ width: DOT, height: DOT, background: i >= n ? "transparent" : color, border: i >= n ? "3px dashed #94A3B8" : undefined, opacity: off ? 0.25 : 1 }}
          />
        );
      })}
    </span>
  );
}

function Apples({ n, crossed = 0 }: { n: number; crossed?: number }) {
  return (
    <span className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(5, n)}, auto)`, fontSize: "min(7vw, 5vh, 38px)" }} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`leading-none ${i >= n - crossed ? "opacity-30 grayscale" : ""}`}>
          <Icon3D e="🍎" />
        </span>
      ))}
    </span>
  );
}

/** What a question shows above its answers. */
export function ShowView({ show, solved, accent }: { show: Show; solved: boolean; accent: string }) {
  switch (show.type) {
    case "text":
      return (
        <div className={`${box} px-8 leading-none font-extrabold text-slate-700`} style={{ fontSize: "min(20vw, 15vh, 120px)" }}>
          {show.text}
        </div>
      );
    case "pic":
      return (
        <div className={box} style={{ fontSize: "min(20vw, 15vh, 120px)" }}>
          <Icon3D e={show.emoji} />
        </div>
      );
    case "fill":
      return (
        <div className={`${box} px-8 leading-none font-extrabold text-slate-700`} style={{ fontSize: "min(20vw, 15vh, 120px)" }}>
          {solved ? (
            <span style={{ color: accent }}>{show.full}</span>
          ) : (
            <>
              {show.before}
              <span className="mx-1 inline-block h-[0.95em] w-[0.8em] rounded-2xl border-4 border-dashed border-slate-300 align-middle" />
              {show.after}
            </>
          )}
        </div>
      );
    case "dots":
      return (
        <div className={`${box} flex-col gap-3`} role="img" aria-label={`${show.n}`}>
          {show.n > 10 ? (
            <>
              <Dots n={10} perRow={10} />
              <span className="self-start">
                <Dots n={show.n - 10} color="#3B82F6" perRow={10} />
              </span>
            </>
          ) : (
            <Dots n={show.n} />
          )}
        </div>
      );
    case "split":
      return (
        <div className="flex flex-col items-center gap-1" role="img" aria-label={`${show.n} = ${show.a} + ?`}>
          <span className="grid place-items-center rounded-2xl bg-white px-5 py-1 leading-none font-extrabold text-slate-700 shadow" style={{ fontSize: "min(11vw, 8vh, 60px)" }}>
            {show.n}
          </span>
          <svg viewBox="0 0 100 14" className="h-4 w-40 sm:h-6 sm:w-60" aria-hidden>
            <path d="M50 0L22 14M50 0L78 14" stroke="#94A3B8" strokeWidth={3} strokeLinecap="round" />
          </svg>
          <div className="flex items-stretch gap-4">
            <span className={`${box} flex-col gap-2`}>
              <Dots n={show.a} />
              <b className="text-3xl text-orange-500">{show.a}</b>
            </span>
            <span className={`${box} flex-col gap-2`}>
              <Dots n={solved ? show.n - show.a : 0} ghost={solved ? 0 : show.n - show.a} color="#3B82F6" />
              <b className="text-3xl text-blue-500">{solved ? show.n - show.a : "?"}</b>
            </span>
          </div>
        </div>
      );
    case "sum": {
      const n = show.op === "+" ? show.a + show.b : show.a - show.b;
      return (
        <div className={`${box} flex-col gap-3`} role="img" aria-label={`${show.a} ${show.op} ${show.b}`}>
          <span className="flex items-center gap-4">
            {show.op === "+" ? (
              show.apples ? (
                <>
                  <Apples n={show.a} />
                  <b className="text-3xl text-slate-400">+</b>
                  <Apples n={show.b} />
                </>
              ) : (
                <>
                  <Dots n={show.a} />
                  <b className="text-3xl text-slate-400">+</b>
                  <Dots n={show.b} color="#3B82F6" />
                </>
              )
            ) : show.apples ? (
              <>
                <Apples n={show.a} crossed={show.b} />
                <span className="text-4xl">
                  <Icon3D e="🐻" />
                </span>
              </>
            ) : (
              <Dots n={show.a} crossed={show.b} />
            )}
          </span>
          <span className="leading-none font-extrabold whitespace-nowrap text-slate-700" style={{ fontSize: "min(11vw, 8vh, 60px)" }}>
            {show.a} {show.op === "-" ? "−" : "+"} {show.b} = <span style={{ color: accent }}>{solved ? n : "?"}</span>
          </span>
        </div>
      );
    }
    case "sign":
      return (
        <div className="flex items-center gap-3 sm:gap-5" role="img" aria-label={`${show.a} ? ${show.b}`}>
          {[show.a, show.b].map((n, i) => (
            <span key={i} className={`${box} flex-col gap-2 leading-none font-extrabold text-slate-700`} style={{ order: i * 2, fontSize: BIG }}>
              {n}
              <Dots n={n} color={i ? "#3B82F6" : "#F97316"} />
            </span>
          ))}
          <span className="grid place-items-center rounded-2xl border-4 border-dashed border-slate-400 font-extrabold" style={{ order: 1, width: BIG, height: BIG, fontSize: "min(10vw, 8vh, 56px)", color: accent }}>
            {solved ? (show.a > show.b ? ">" : show.a < show.b ? "<" : "=") : "?"}
          </span>
        </div>
      );
    case "row": {
      const cells = show.dir === 1 ? [show.n - 1, show.n, null] : [null, show.n, show.n + 1];
      return (
        <div className="flex gap-2 sm:gap-3" role="img" aria-label={`${show.n}`}>
          {cells.map((c, i) => (
            <span
              key={i}
              className={`grid place-items-center rounded-2xl leading-none font-extrabold shadow ${c == null ? "border-4 border-dashed border-slate-400 bg-white/50" : c === show.n ? "bg-white text-slate-700 ring-4 ring-amber-300" : "bg-white/80 text-slate-400"}`}
              style={{ width: "min(22vw, 17vh, 120px)", height: "min(22vw, 17vh, 120px)", fontSize: BIG, color: c == null ? accent : undefined }}
            >
              {c == null ? (solved ? show.n + show.dir : "?") : c}
            </span>
          ))}
        </div>
      );
    }
  }
}
