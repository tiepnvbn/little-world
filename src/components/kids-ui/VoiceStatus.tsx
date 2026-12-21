"use client";

import { useEffect, useState } from "react";
import { clipsMB, percent, useVoiceDownload } from "@/services/offline/voice-download";

/**
 * Small note for parents while the voice clips download for offline play,
 * then a short "ready offline" confirmation. Hidden when there is nothing to say.
 * The voice already works online meanwhile, and the note says so.
 */
export function VoiceStatus({ className = "" }: { className?: string }) {
  const d = useVoiceDownload();
  const complete = d != null && d.finished && d.done >= d.total;
  const [hideDone, setHideDone] = useState(false);
  // Only confirm "ready offline" after a download this session, not on every app start.
  const [sawDownload, setSawDownload] = useState(false);
  if (d && !complete && !sawDownload) setSawDownload(true);

  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(() => setHideDone(true), 5000);
    return () => clearTimeout(timer);
  }, [complete]);

  if (!d || d.total === 0) return null;
  if (complete && (hideDone || !sawDownload)) return null;

  const p = percent(d);
  let text: string;
  if (complete) text = "✓ Đã tải xong, chơi được khi không có mạng";
  else if (d.waitingWifi) text = `Giọng đọc (khoảng ${clipsMB(d.total - d.done)} MB) sẽ tải khi có Wi-Fi`;
  else if (d.finished) text = `Đã tải ${p}% giọng đọc. Sẽ tải tiếp khi có mạng`;
  else text = `Đang tải sẵn giọng đọc để chơi khi không có mạng · ${p}%`;

  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded-2xl bg-white/80 px-3 py-2 text-xs font-bold text-slate-500 shadow-sm sm:text-sm ${className}`} role="status">
      <span className="truncate">{text}</span>
      {!complete && <span className="truncate font-semibold text-slate-400">Có mạng thì bé vẫn nghe và chơi được ngay</span>}
      {!complete && (
        <span className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <span className="block h-full rounded-full bg-emerald-400 transition-[width]" style={{ width: `${p}%` }} />
        </span>
      )}
    </div>
  );
}
