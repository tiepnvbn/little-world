"use client";

import { useState } from "react";

/** A multiplication a grown-up can do and a three- to five-year-old cannot. */
function newQuestion(): [number, number] {
  const n = () => 3 + Math.floor(Math.random() * 7);
  return [n(), n()];
}

/**
 * Asks a grown-up's question ("7 × 6 = ?", typed on a keypad) before
 * `onPass`. Children cannot read it or multiply; a wrong answer gives a new
 * question. Rendered as a dialog over whatever is on screen.
 */
export function ParentCheck({ title, onPass, onCancel }: { title: string; onPass: () => void; onCancel: () => void }) {
  const [q, setQ] = useState(newQuestion);
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);

  const submit = (value: string) => {
    if (Number(value) === q[0] * q[1]) {
      onPass();
      return;
    }
    setWrong(true);
    setTyped("");
    setQ(newQuestion());
  };

  const press = (k: string) => {
    if (k === "⌫") return setTyped((v) => v.slice(0, -1));
    const next = (typed + k).slice(0, 3);
    setTyped(next);
    setWrong(false);
    if (next.length >= `${q[0] * q[1]}`.length) submit(next);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal aria-label={title}>
      <div className="w-full max-w-xs rounded-3xl bg-white p-5 font-sans shadow-2xl">
        <p className="text-center text-sm font-semibold text-slate-500">{title}</p>
        <p className="mt-2 text-center text-3xl font-bold text-slate-800" aria-live="polite">
          {q[0]} × {q[1]} = <span className="inline-block min-w-12 border-b-2 border-slate-300">{typed || " "}</span>
        </p>
        <p className={`h-5 text-center text-sm ${wrong ? "text-rose-600" : "text-transparent"}`}>Chưa đúng, thử câu khác nhé.</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              className={`min-h-12 rounded-2xl bg-slate-100 text-xl font-bold text-slate-700 active:bg-slate-200 ${k === "0" ? "col-start-2" : ""}`}
            >
              {k}
            </button>
          ))}
        </div>
        <button type="button" onClick={onCancel} className="mt-3 min-h-11 w-full rounded-full bg-white text-sm font-bold text-slate-500">
          Đóng
        </button>
      </div>
    </div>
  );
}

/** Small "Bố mẹ" button; opens only after the grown-up's question in `ParentCheck`. */
export function ParentGate({ onOpen }: { onOpen: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Dành cho bố mẹ"
        onClick={() => setAsking(true)}
        className="flex h-12 items-center gap-2 rounded-full bg-white/80 px-4 text-sm font-bold text-slate-500 shadow-sm select-none"
      >
        ⚙️<span className="max-[400px]:hidden"> Bố mẹ</span>
      </button>
      {asking && (
        <ParentCheck
          title="Dành cho bố mẹ: trả lời để mở"
          onPass={() => {
            setAsking(false);
            onOpen();
          }}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  );
}
