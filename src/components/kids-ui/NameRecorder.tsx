"use client";

import { useEffect, useRef, useState } from "react";
import { speakParts, stopSpeech, unlockAudio } from "@/game-engine/audio";
import { deleteNameRecording, saveNameRecording, useNameRecording } from "@/services/storage/name-recording";
import { greetingParts, nameVoice } from "@/voice/greeting";
import { knownNickname, normalizeName } from "@/voice/names";

const MAX_MS = 3000;

function pickMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find((t) =>
    MediaRecorder.isTypeSupported(t),
  );
}

/**
 * Lets a parent hear how the mascot greets the child, and record the child's
 * name in their own voice when the nickname has no built-in recording.
 */
export function NameRecorder({ childId, nickname }: { childId: string; nickname: string }) {
  const recording = useNameRecording(childId);
  const mode = nameVoice(nickname, recording);
  const [state, setState] = useState<"idle" | "recording" | "error">("idle");
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (rec.current?.state === "recording") rec.current.stop();
    },
    [],
  );

  const canRecord = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && !!pickMime();
  const trimmed = nickname.trim();

  const listen = () => {
    unlockAudio();
    void speakParts(greetingParts(nickname, recording));
  };

  const start = async () => {
    unlockAudio();
    stopSpeech();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mimeType = pickMime();
      const r = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        window.clearTimeout(timer.current);
        setState("idle");
        if (!chunks.length) return;
        const blob = new Blob(chunks, { type: r.mimeType || mimeType });
        const saved = { name: normalizeName(nickname), blob };
        await saveNameRecording(childId, saved);
        void speakParts(greetingParts(nickname, saved));
      };
      rec.current = r;
      r.start();
      setState("recording");
      timer.current = window.setTimeout(() => r.state === "recording" && r.stop(), MAX_MS);
    } catch {
      setState("error");
    }
  };

  const stop = () => {
    if (rec.current?.state === "recording") rec.current.stop();
  };

  const btn = "min-h-11 rounded-full px-4 py-2 text-sm font-bold";

  return (
    <div className="-mt-2 flex flex-col gap-2 border-b border-slate-100 pb-4 text-sm text-slate-600">
      <p>
        {mode === "recording" && "Gấu Nhỏ chào bé bằng giọng bố mẹ đã ghi âm."}
        {mode === "builtin" && `Gấu Nhỏ sẽ chào: “Chào ${knownNickname(nickname)}! Hôm nay mình chơi gì nào?”`}
        {mode === "none" &&
          (trimmed
            ? `Tên “${trimmed}” chưa có sẵn giọng đọc, Gấu Nhỏ đang chào “Chào bé!”. Bố mẹ ghi âm tên bé để Gấu Nhỏ gọi đúng tên nhé.`
            : "Nhập tên gọi để Gấu Nhỏ chào bé.")}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={listen} className={`${btn} bg-slate-100 text-slate-700`}>
          ▶ Nghe lời chào
        </button>
        {canRecord && trimmed && (
          state === "recording" ? (
            <button type="button" onClick={stop} className={`${btn} animate-pulse bg-rose-600 text-white`}>
              ⏹ Đang ghi... nói “{trimmed}” rồi bấm dừng
            </button>
          ) : (
            <button type="button" onClick={() => void start()} className={`${btn} bg-slate-800 text-white`}>
              🎙️ {mode === "recording" ? "Ghi âm lại" : "Ghi âm tên bé"}
            </button>
          )
        )}
        {recording && (
          <button type="button" onClick={() => void deleteNameRecording(childId)} className={`${btn} bg-rose-50 text-rose-700`}>
            Xóa ghi âm
          </button>
        )}
      </div>
      {state === "error" && <p className="text-amber-700">Không mở được micro. Hãy cho phép trình duyệt dùng micro rồi thử lại.</p>}
      {!canRecord && mode === "none" && trimmed && (
        <p className="text-amber-700">Trình duyệt này không hỗ trợ ghi âm. Hãy chọn một tên gọi có sẵn như Chip, Bin, Na, Mít...</p>
      )}
    </div>
  );
}
