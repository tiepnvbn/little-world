/**
 * Slows speech down without changing its pitch (WSOLA: waveform-similarity
 * overlap-add). Playing a buffer slower with `playbackRate` would make the
 * voice deeper, so the voice clips are stretched once per speed and cached.
 *
 * `rate` < 1 slows down (0.8 = 25% longer). Works on one channel.
 */
export function timeStretch(input: Float32Array, rate: number, sampleRate: number): Float32Array {
  if (rate >= 0.999 || rate <= 0 || input.length < sampleRate * 0.05) return input;
  // 30 ms frames, half overlap; search ±8 ms for the best-matching continuation.
  const frame = Math.round(sampleRate * 0.03) & ~1;
  const hop = frame / 2;
  const analysisHop = hop * rate;
  const search = Math.round(sampleRate * 0.008);
  const win = new Float32Array(frame);
  for (let i = 0; i < frame; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / frame);

  const last = input.length - frame;
  const frames = Math.floor(last / analysisHop) + 1;
  const out = new Float32Array(frames * hop + frame);
  const norm = new Float32Array(out.length);
  let prev = 0;

  for (let k = 0; k < frames; k++) {
    const nominal = Math.round(k * analysisHop);
    let best = Math.min(nominal, last);
    if (k > 0) {
      // Pick the input frame whose start best continues what was just played.
      const target = prev + hop;
      let bestScore = -Infinity;
      const lo = Math.max(0, nominal - search);
      const hi = Math.min(last, nominal + search);
      const len = Math.min(hop, input.length - target);
      for (let p = lo; p <= hi; p++) {
        let score = 0;
        for (let i = 0; i < len; i++) score += input[p + i] * input[target + i];
        if (score > bestScore) {
          bestScore = score;
          best = p;
        }
      }
    }
    const at = k * hop;
    for (let i = 0; i < frame; i++) {
      out[at + i] += input[best + i] * win[i];
      norm[at + i] += win[i];
    }
    prev = best;
  }
  for (let i = 0; i < out.length; i++) if (norm[i] > 1e-3) out[i] /= norm[i];
  return out.subarray(0, Math.min(out.length, Math.round(input.length / rate)));
}
