"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "@/game-engine/types";
import { useFreePlay, useGameLifecycle } from "@/game-engine/lifecycle";
import { playSfx, speakParts } from "@/game-engine/audio";
import { useI18n } from "@/game-engine/settings";
import { LINE_WIDTH, TEMPLATES } from "./templates";
import { floodFill, hexToRgb } from "./floodFill";
import { addToGallery, getGallery, type SavedDrawing } from "./gallery";
import { Icon3D } from "@/components/kids-ui/Icon3D";

const PALETTE = ["#EF4444", "#FB923C", "#FACC15", "#22C55E", "#3B82F6", "#A855F7", "#F472B6", "#8B5E3C", "#1F2937"];
const STAMPS = ["⭐", "❤️", "🌸", "🦋", "🐟", "☁️"];
const SIZES = [6, 14, 26]; // CSS px
const BG = "#FFFFFF";

type Tool = "brush" | "rainbow" | "bucket" | "stamp" | "eraser";

interface Saved {
  v: 1;
  template: string;
  image: string;
}

function isSaved(x: unknown): x is Saved {
  return !!x && typeof x === "object" && (x as Saved).v === 1 && typeof (x as Saved).image === "string";
}

/** Maps the 100×100 template box onto the canvas like SVG "xMidYMid meet". */
function templateTransform(w: number, h: number) {
  const s = Math.min(w, h) / 100;
  return { s, ox: (w - 100 * s) / 2, oy: (h - 100 * s) / 2 };
}

function ToolBtn({
  active,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
  <button
    type="button"
    onClick={() => {
      playSfx("tap");
      onClick();
    }}
    aria-label={label}
    aria-pressed={active}
    className={`kid-btn grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl shadow sm:h-16 sm:w-16 sm:text-3xl short:h-11 short:w-11 short:text-2xl ${
      active ? "bg-violet-200 ring-4 ring-violet-400" : "bg-white"
    }`}
  >
    {children}
  </button>
);
}

/** Vector emoji for stamps where the browser can draw them (see globals.css), so a big stamp stays sharp. */
const STAMP_FONT = () =>
  `${typeof CSS !== "undefined" && CSS.supports?.("font-tech(color-COLRv1)") ? '"LW Pics", "LW Emoji", ' : ""}system-ui, "Apple Color Emoji", "Noto Color Emoji", sans-serif`;

export default function MagicDrawing({ paused, savedState, api }: GameProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const undoStack = useRef<ImageData[]>([]);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const hue = useRef(0);
  const dirty = useRef(false);
  const finished = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [template, setTemplate] = useState<string>(() => (isSaved(savedState) ? savedState.template : "blank"));
  const { t: say, lang } = useI18n();
  useFreePlay(api);
  const en = lang === "en";
  const L = (vi: string, english: string) => (en ? english : vi);
  const [tool, setTool] = useState<Tool>("brush");
  const [color, setColor] = useState(PALETTE[0]);
  const [size, setSize] = useState(1);
  const [stamp, setStamp] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const [panel, setPanel] = useState<null | "templates" | "gallery">(null);
  const [gallery, setGallery] = useState<SavedDrawing[]>([]);

  const tpl = TEMPLATES.find((t) => t.id === template) ?? TEMPLATES[0];
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  // --- mask of template lines, used to bound the paint bucket --------------
  const rebuildMask = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const m = maskRef.current ?? document.createElement("canvas");
    maskRef.current = m;
    m.width = c.width;
    m.height = c.height;
    const mctx = m.getContext("2d")!;
    mctx.clearRect(0, 0, m.width, m.height);
    if (!tpl.d) return;
    const { s, ox, oy } = templateTransform(m.width, m.height);
    mctx.setTransform(s, 0, 0, s, ox, oy);
    mctx.lineWidth = LINE_WIDTH;
    mctx.lineJoin = "round";
    mctx.lineCap = "round";
    mctx.strokeStyle = "#000";
    mctx.stroke(new Path2D(tpl.d));
    mctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [tpl.d]);

  // Template changed: rebuild the paint-bucket boundaries.
  const rebuildRef = useRef(rebuildMask);
  useEffect(() => {
    rebuildRef.current = rebuildMask;
    rebuildMask();
  }, [rebuildMask]);

  // --- size canvas to its container, keeping the drawing ---------------------
  useEffect(() => {
    const wrap = wrapRef.current;
    const c = canvasRef.current;
    if (!wrap || !c) return;
    let first = true;
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const ratio = dpr();
      const w = Math.max(1, Math.round(r.width * ratio));
      const h = Math.max(1, Math.round(r.height * ratio));
      if (c.width === w && c.height === h) return;
      const prev = document.createElement("canvas");
      prev.width = c.width;
      prev.height = c.height;
      if (!first) prev.getContext("2d")!.drawImage(c, 0, 0);
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      if (!first) ctx.drawImage(prev, 0, 0, w, h);
      if (first && isSaved(savedState)) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, w, h);
        img.src = savedState.image;
      }
      first = false;
      undoStack.current = [];
      rebuildRef.current();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
    // savedState is only used for the first fit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    const t = setTimeout(() => void speakParts(say.drawIntro), 400);
    return () => clearTimeout(t);
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- persistence ------------------------------------------------------------
  const persist = useCallback(() => {
    const c = canvasRef.current;
    if (!c || finished.current || !dirty.current) return;
    try {
      api.saveState({ v: 1, template, image: c.toDataURL("image/jpeg", 0.85) } satisfies Saved);
    } catch {
      /* ignore */
    }
  }, [api, template]);

  const scheduleSave = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persist, 1200);
  };

  useGameLifecycle({
    onPause: persist,
    onDestroy: () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      persist();
    },
  });

  // --- drawing ----------------------------------------------------------------
  const ctx2d = () => canvasRef.current!.getContext("2d", { willReadFrequently: true })!;
  const toCanvas = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const ratio = canvasRef.current!.width / r.width;
    return { x: (e.clientX - r.left) * ratio, y: (e.clientY - r.top) * ratio };
  };
  const pushUndo = () => {
    const c = canvasRef.current!;
    undoStack.current.push(ctx2d().getImageData(0, 0, c.width, c.height));
    if (undoStack.current.length > 12) undoStack.current.shift();
  };

  const strokeColor = () => {
    if (tool === "eraser") return BG;
    if (tool === "rainbow") {
      hue.current = (hue.current + 6) % 360;
      return `hsl(${hue.current} 90% 55%)`;
    }
    return color;
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (paused) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toCanvas(e);
    const c = canvasRef.current!;
    const ctx = ctx2d();
    if (pointers.current.size === 0) pushUndo();
    dirty.current = true;

    if (tool === "bucket") {
      const img = ctx.getImageData(0, 0, c.width, c.height);
      const mask = maskRef.current?.getContext("2d")!.getImageData(0, 0, c.width, c.height).data ?? null;
      if (floodFill(img, mask, Math.round(p.x), Math.round(p.y), hexToRgb(color))) {
        ctx.putImageData(img, 0, 0);
        playSfx("pop");
      }
      scheduleSave();
      return;
    }
    if (tool === "stamp") {
      const fontPx = SIZES[size] * 4 * dpr();
      ctx.font = `${fontPx}px ${STAMP_FONT()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(STAMPS[stamp], p.x, p.y);
      playSfx("pop");
      scheduleSave();
      return;
    }
    pointers.current.set(e.pointerId, p);
    // A dot for a single tap.
    ctx.fillStyle = strokeColor();
    ctx.beginPath();
    ctx.arc(p.x, p.y, (SIZES[size] * dpr() * (tool === "eraser" ? 2 : 1)) / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const last = pointers.current.get(e.pointerId);
    if (!last || paused) return;
    const p = toCanvas(e);
    const ctx = ctx2d();
    ctx.strokeStyle = strokeColor();
    ctx.lineWidth = SIZES[size] * dpr() * (tool === "eraser" ? 2 : 1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    pointers.current.set(e.pointerId, p);
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pointers.current.delete(e.pointerId)) scheduleSave();
  };

  const undo = () => {
    const prev = undoStack.current.pop();
    if (!prev) return;
    ctx2d().putImageData(prev, 0, 0);
    playSfx("whoosh");
    dirty.current = true;
    scheduleSave();
  };

  const clear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      void speakParts(say.drawClearConfirm);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setConfirmClear(false);
    pushUndo();
    const c = canvasRef.current!;
    const ctx = ctx2d();
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, c.width, c.height);
    playSfx("whoosh");
    api.clearState();
    dirty.current = false;
  };

  const finish = () => {
    const c = canvasRef.current!;
    // Compose paint + outline, scaled down to keep storage small.
    const scale = Math.min(1, 900 / c.width);
    const out = document.createElement("canvas");
    out.width = Math.round(c.width * scale);
    out.height = Math.round(c.height * scale);
    const o = out.getContext("2d")!;
    o.drawImage(c, 0, 0, out.width, out.height);
    if (tpl.d) {
      const { s, ox, oy } = templateTransform(out.width, out.height);
      o.setTransform(s, 0, 0, s, ox, oy);
      o.lineWidth = LINE_WIDTH;
      o.lineCap = "round";
      o.lineJoin = "round";
      o.strokeStyle = "#334155";
      o.stroke(new Path2D(tpl.d));
    }
    addToGallery(out.toDataURL("image/jpeg", 0.75));
    finished.current = true;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    api.levelComplete(1);
    api.complete({ stars: 3 });
  };

  return (
    <div className="flex h-full flex-col gap-2 px-3 pb-3 short:flex-row short:pb-2">
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden rounded-[1.5rem] border-4 border-white bg-white shadow-lg">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full touch-none"
          aria-label={L("Bảng vẽ", "Drawing board")}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        {tpl.d && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <path d={tpl.d} fill="none" stroke="#334155" strokeWidth={LINE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>

      {/* colours: under the canvas, or a column on its left when the phone is sideways */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-1 py-1 short:order-first short:grid short:grid-cols-2 short:content-start short:gap-1.5 short:overflow-y-auto short:px-0">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={en ? `Color ${c}` : `Màu ${c}`}
            onClick={() => {
              playSfx("tap");
              setColor(c);
              if (tool === "eraser" || tool === "rainbow" || tool === "stamp") setTool("brush");
            }}
            className={`kid-btn h-11 w-11 shrink-0 rounded-full border-4 shadow sm:h-14 sm:w-14 short:h-10 short:w-10 ${
              color === c && tool !== "eraser" && tool !== "rainbow" ? "border-slate-700" : "border-white"
            }`}
            style={{ background: c }}
          />
        ))}
        <span className="mx-1 h-10 w-px shrink-0 bg-slate-300 short:hidden" />
        {SIZES.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-label={(en ? ["Thin", "Medium", "Thick"] : ["Nét nhỏ", "Nét vừa", "Nét to"])[i]}
            onClick={() => {
              playSfx("tap");
              setSize(i);
            }}
            className={`kid-btn grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow sm:h-14 sm:w-14 short:h-10 short:w-10 ${
              size === i ? "ring-4 ring-violet-400" : ""
            }`}
          >
            <span className="rounded-full bg-slate-700" style={{ width: s * 0.9 + 4, height: s * 0.9 + 4 }} />
          </button>
        ))}
      </div>

      {/* tools: under the colours, or a column on the right when the phone is sideways */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-1 py-1 short:grid short:grid-cols-2 short:content-start short:gap-1.5 short:overflow-y-auto short:px-0">
        <ToolBtn label={L("Bút vẽ", "Brush")} active={tool === "brush"} onClick={() => setTool("brush")}><Icon3D e="🖌️" /></ToolBtn>
        <ToolBtn label={L("Bút cầu vồng", "Rainbow brush")} active={tool === "rainbow"} onClick={() => setTool("rainbow")}><Icon3D e="🌈" /></ToolBtn>
        <ToolBtn label={L("Đổ màu", "Paint bucket")} active={tool === "bucket"} onClick={() => setTool("bucket")}><Icon3D e="🪣" /></ToolBtn>
        <ToolBtn
          label={L("Con dấu", "Stamp")}
          active={tool === "stamp"}
          onClick={() => {
            if (tool === "stamp") setStamp((s) => (s + 1) % STAMPS.length);
            setTool("stamp");
          }}
        >
          {STAMPS[stamp]}
        </ToolBtn>
        <ToolBtn label={L("Cục tẩy", "Eraser")} active={tool === "eraser"} onClick={() => setTool("eraser")}><Icon3D e="🧽" /></ToolBtn>
        <ToolBtn label={L("Hoàn tác", "Undo")} onClick={undo}>↩️</ToolBtn>
        <ToolBtn label={confirmClear ? L("Chạm lần nữa để xóa", "Tap again to clear") : L("Xóa hết", "Clear all")} active={confirmClear} onClick={clear}>
          <Icon3D e="🗑️" />
        </ToolBtn>
        <span className="mx-1 h-10 w-px shrink-0 bg-slate-300 short:hidden" />
        <ToolBtn label={L("Chọn tranh tô màu", "Pick a picture to color")} onClick={() => setPanel("templates")}><Icon3D e={tpl.icon} /></ToolBtn>
        <ToolBtn
          label={L("Tủ tranh", "My pictures")}
          onClick={() => {
            setGallery(getGallery());
            setPanel("gallery");
          }}
        >
          <Icon3D e="🖼️" />
        </ToolBtn>
        <button
          type="button"
          onClick={finish}
          aria-label={en ? "Done" : "Xong"}
          className="kid-btn ml-auto grid h-12 shrink-0 place-items-center rounded-2xl bg-green-500 px-4 text-xl font-extrabold text-white shadow sm:h-16 sm:px-5 sm:text-2xl short:col-span-2 short:ml-0 short:h-11 short:px-2 short:text-lg"
        >
          ✓ {en ? "Done" : "Xong"}
        </button>
      </div>

      {panel && (
        <div className="absolute inset-0 z-20 flex flex-col gap-4 bg-white/90 p-4 backdrop-blur-sm sm:p-6 short:p-3" role="dialog">
          <div className="flex items-center justify-between">
            <p className="text-2xl font-extrabold text-slate-700">{panel === "templates" ? (en ? "Pick a picture" : "Chọn tranh") : en ? "My pictures" : "Tủ tranh của bé"}</p>
            <button
              type="button"
              aria-label={L("Đóng", "Close")}
              onClick={() => setPanel(null)}
              className="kid-btn grid h-16 w-16 place-items-center rounded-full bg-white text-3xl shadow"
            >
              <Icon3D e="✖️" />
            </button>
          </div>
          {panel === "templates" ? (
            <div className="grid grid-cols-3 gap-3 overflow-y-auto sm:gap-4 lg:grid-cols-4 short:grid-cols-5">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSfx("pop");
                    setTemplate(t.id);
                    setPanel(null);
                    void speakParts(say.templateName(t));
                    dirty.current = true;
                    scheduleSave();
                  }}
                  className={`kid-btn flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl bg-white shadow-md ${
                    t.id === template ? "ring-4 ring-violet-400" : ""
                  }`}
                >
                  {t.d ? (
                    <svg viewBox="0 0 100 100" className="h-3/5 w-3/5" aria-hidden>
                      <path d={t.d} fill="none" stroke="#334155" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span className="text-6xl"><Icon3D e={t.icon} /></span>
                  )}
                  <span className="text-lg font-bold text-slate-600">{en ? t.en : t.name}</span>
                </button>
              ))}
            </div>
          ) : gallery.length === 0 ? (
            <p className="text-xl text-slate-500">{en ? "No pictures yet. Tap ✓ when you finish a drawing to keep it here!" : "Chưa có tranh nào. Vẽ xong bấm ✓ để cất tranh vào đây nhé!"}</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4 short:grid-cols-4">
              {gallery.map((g) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={g.id} src={g.dataUrl} alt={L("Tranh của bé", "My picture")} className="w-full rounded-2xl border-4 border-white shadow-md" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
