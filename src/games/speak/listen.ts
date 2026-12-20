"use client";

/**
 * Hears whether the child spoke, by loudness only (Web Audio, on the device).
 * Nothing is recorded, kept or sent anywhere: the stream only feeds a level meter.
 */
export interface Listener {
  /** Waits for speech: "heard" once the child spoke and stopped, "silent" after `timeoutMs` without it. */
  listen(onLevel: (level: number) => void, timeoutMs?: number): Promise<"heard" | "silent">;
  /** Stops waiting (the result is "silent"). */
  cancel(): void;
  close(): void;
}

/** Spoken for this long (ms, in total) counts as speech. */
const SPEECH_MS = 300;
/** Quiet for this long after speech ends the turn. */
const END_QUIET_MS = 600;

export async function openListener(): Promise<Listener | null> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return null;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch {
    return null;
  }
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  let stop: (() => void) | null = null;

  const rms = () => {
    analyser.getFloatTimeDomainData(buf);
    let s = 0;
    for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  };

  return {
    listen(onLevel, timeoutMs = 7000) {
      void ctx.resume();
      return new Promise((resolve) => {
        const start = performance.now();
        let floor = 0.01;
        let spoke = 0;
        let quietSince = 0;
        let last = start;
        const id = setInterval(() => {
          const now = performance.now();
          const dt = now - last;
          last = now;
          const level = rms();
          // The room's noise during the first moments sets the bar.
          if (now - start < 300) floor = Math.max(floor, level);
          const loud = level > Math.max(0.03, floor * 2.2);
          onLevel(Math.min(1, level / Math.max(0.12, floor * 6)));
          if (now - start < 300) return;
          if (loud) {
            spoke += dt;
            quietSince = 0;
          } else if (spoke >= SPEECH_MS) {
            quietSince = quietSince || now;
            if (now - quietSince >= END_QUIET_MS) return finish("heard");
          }
          if (now - start >= timeoutMs) finish(spoke >= SPEECH_MS ? "heard" : "silent");
        }, 50);
        const finish = (r: "heard" | "silent") => {
          clearInterval(id);
          stop = null;
          onLevel(0);
          resolve(r);
        };
        stop = () => finish("silent");
      });
    },
    cancel() {
      stop?.();
    },
    close() {
      stop?.();
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
    },
  };
}
