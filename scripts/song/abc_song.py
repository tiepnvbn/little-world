#!/usr/bin/env python3
"""Make the ABC song for the alphabet board.

The tune is the traditional "Twinkle, Twinkle" / "Ah! vous dirai-je, maman"
melody and the words are the traditional alphabet song: both are in the public
domain. Each syllable is spoken by the app's female English voice (Kokoro),
then "sung" with the WORLD vocoder: its pitch is set to the melody note and
its vowel is stretched to the note's length. A soft music box and bass play
along.

Writes public/sounds/abc-song.mp3 and src/games/alphabet/song.json (when each
letter starts, so the board can light it up).

Usage: pip install kokoro-onnx pyworld soundfile numpy; python3 scripts/song/abc_song.py
(the Kokoro model is shared with scripts/voice/generate_en.py)
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pyworld as pw
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "voice"))
from generate_en import ensure_model, MODEL_FILES  # noqa: E402
from kokoro_onnx import Kokoro  # noqa: E402

SR = 24000
BPM = 92
BEAT = 60 / BPM
VOICE = "af_heart"
# --chant: speak each letter on the beat (clearer) instead of singing it.
CHANT = "--chant" in sys.argv
SPEAK_SPEED = 0.9
# The plain spoken syllable is layered quietly under the sung one: it carries
# the consonants, which the vocoder blurs, so every letter stays clear.
SPOKEN_LAYER = 0.3

NOTE = {"C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.00, "A4": 440.00}
# Chord per 2-beat bar.
CHORDS = {"C": ["C3", "E3", "G3"], "F": ["F2", "A3", "C3"], "G": ["G2", "B2", "D3"]}
LOW = {"C3": 130.81, "E3": 164.81, "G3": 196.00, "F2": 87.31, "A3": 220.00, "G2": 98.00, "B2": 123.47, "D3": 146.83}

# (syllable, letter or None, [(note, beats), ...]). A syllable over several
# notes glides between them ("dou-ble-u" on G G F).
L = lambda ch: (f"{{{ch}}}", ch)  # noqa: E731
SCORE = [
    [(*L("A"), [("C4", 1)]), (*L("B"), [("C4", 1)]), (*L("C"), [("G4", 1)]), (*L("D"), [("G4", 1)]),
     (*L("E"), [("A4", 1)]), (*L("F"), [("A4", 1)]), (*L("G"), [("G4", 2)])],
    [(*L("H"), [("F4", 1)]), (*L("I"), [("F4", 1)]), (*L("J"), [("E4", 1)]), (*L("K"), [("E4", 1)]),
     (*L("L"), [("D4", 0.5)]), (*L("M"), [("D4", 0.5)]), (*L("N"), [("D4", 0.5)]), (*L("O"), [("D4", 0.5)]),
     (*L("P"), [("C4", 2)])],
    [(*L("Q"), [("G4", 1)]), (*L("R"), [("G4", 1)]), (*L("S"), [("F4", 2)]),
     (*L("T"), [("E4", 1)]), (*L("U"), [("E4", 1)]), (*L("V"), [("D4", 2)])],
    [(*L("W"), [("G4", 1), ("G4", 1), ("F4", 1)]), (*L("X"), [("F4", 1)]),
     (*L("Y"), [("E4", 1)]), ("and", None, [("E4", 1)]), (*L("Z"), [("D4", 2)])],
    [("now", None, [("C4", 1)]), ("I", None, [("C4", 1)]), ("know", None, [("G4", 1)]), ("my", None, [("G4", 1)]),
     (*L("A"), [("A4", 1)]), (*L("B"), [("A4", 1)]), ("C's", None, [("G4", 2)])],
    [("next", None, [("F4", 1)]), ("time", None, [("F4", 1)]), ("won't", None, [("E4", 1)]), ("you", None, [("E4", 1)]),
     ("sing", None, [("D4", 1)]), ("with", None, [("D4", 1)]), ("me!", None, [("C4", 2)])],
]
LINE_CHORDS = [
    ["C", "C", "F", "C"],
    ["F", "C", "G", "C"],
    ["C", "G", "C", "G"],
    ["C", "G", "C", "G"],
    ["C", "C", "F", "C"],
    ["F", "C", "G", "C"],
]
INTRO_BARS = ["C", "G"]


def speak(tts: Kokoro, text: str) -> np.ndarray:
    if text.startswith("{"):
        letter = text[1]
        ph = tts.tokenizer.phonemize(f"{letter}.", "en-us").strip(" .")
        audio, sr = tts.create(ph, voice=VOICE, speed=SPEAK_SPEED, is_phonemes=True)
    else:
        audio, sr = tts.create(text, voice=VOICE, speed=SPEAK_SPEED, lang="en-us")
    assert sr == SR
    a = np.asarray(audio, dtype=np.float64)
    idx = np.where(np.abs(a) > 0.02)[0]
    return a[max(idx[0] - 240, 0) : idx[-1] + 480] if len(idx) else a


def chant(tts: Kokoro, text: str, notes: list[tuple[str, float]]) -> np.ndarray:
    """The syllable spoken naturally, squeezed only if longer than its notes."""
    x = speak(tts, text)
    room = sum(b for _, b in notes) * BEAT * 0.95
    if len(x) / SR > room:
        import librosa

        x = librosa.effects.time_stretch(x, rate=len(x) / SR / room)
    return x


def sing(tts: Kokoro, text: str, notes: list[tuple[str, float]]) -> np.ndarray:
    """The syllable at the notes' pitch, stretched to their total length."""
    if CHANT:
        return chant(tts, text, notes)
    x = speak(tts, text)
    period = 5.0  # ms per WORLD frame
    f0, t = pw.harvest(x, SR, frame_period=period, f0_floor=80, f0_ceil=600)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    voiced = np.where(f0 > 0)[0]
    total = sum(b for _, b in notes) * BEAT * 0.92  # small gap before the next note
    n_total = max(int(total * 1000 / period), len(f0))
    if len(voiced) == 0:
        idx = np.linspace(0, len(f0) - 1, n_total).astype(int)
    else:
        head, tail = voiced[0], len(f0) - 1 - voiced[-1]
        mid = max(n_total - head - tail, voiced[-1] - voiced[0] + 1)
        idx = np.concatenate([
            np.arange(head),
            np.linspace(voiced[0], voiced[-1], mid).astype(int),
            np.arange(voiced[-1] + 1, len(f0)),
        ])
    n = len(idx)
    # Target pitch: the notes in turn, with a short glide and gentle vibrato.
    target = np.empty(n)
    beats = np.cumsum([0] + [b for _, b in notes]) / sum(b for _, b in notes)
    pos = np.linspace(0, 1, n)
    for i, (note, _) in enumerate(notes):
        target[(pos >= beats[i]) & (pos <= beats[i + 1])] = NOTE[note]
    k = max(1, int(30 / period))
    target = np.convolve(np.pad(target, k, mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), mode="same")[k:-k]
    secs = np.arange(n) * period / 1000
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * secs) * np.clip((secs - 0.25) / 0.2, 0, 1)
    # Keep a little of the spoken intonation so the word still sounds like itself.
    src = f0[idx]
    mean = np.exp(np.mean(np.log(src[src > 0]))) if np.any(src > 0) else 1.0
    natural = np.where(src > 0, (src / mean) ** 0.1, 1.0)
    new_f0 = np.where(src > 0, target * vib * natural, 0.0)
    y = pw.synthesize(np.ascontiguousarray(new_f0), np.ascontiguousarray(sp[idx]), np.ascontiguousarray(ap[idx]), SR, period)
    fade = min(len(y), int(0.03 * SR))
    y[-fade:] *= np.linspace(1, 0, fade)
    return y


def tone(freq: float, dur: float, amp: float, decay: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t / decay) * np.clip(t / 0.005, 0, 1)
    wave = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) + 0.1 * np.sin(6 * np.pi * freq * t)
    return amp * env * wave


def add(buf: np.ndarray, x: np.ndarray, at: float) -> None:
    i = int(at * SR)
    end = min(len(buf), i + len(x))
    buf[i:end] += x[: end - i]


def main() -> int:
    tts = Kokoro(*(str(ensure_model() / f) for f in MODEL_FILES))
    length = (len(INTRO_BARS) * 2 + sum(sum(b for _, b in ns) for line in SCORE for _, _, ns in line) + 3) * BEAT
    voice = np.zeros(int(length * SR))
    music = np.zeros_like(voice)
    at = 0.0
    for chord in INTRO_BARS:
        for j, n in enumerate(CHORDS[chord]):
            add(music, tone(LOW[n], 2 * BEAT, 0.10, 0.9), at + j * BEAT * 0.33)
        at += 2 * BEAT
    letters: list[dict] = []
    for li, line in enumerate(SCORE):
        start = at
        for k, chord in enumerate(LINE_CHORDS[li]):
            bar = start + k * 2 * BEAT
            root, *rest = CHORDS[chord]
            add(music, tone(LOW[root], 2 * BEAT, 0.12, 0.7), bar)
            for n in rest:
                add(music, tone(LOW[n], BEAT, 0.05, 0.4), bar + BEAT)
        for text, letter, notes in line:
            add(voice, sing(tts, text, notes), at)
            if not CHANT:
                add(voice, SPOKEN_LAYER * chant(tts, text, notes), at)
            t = at
            for note, beats in notes:
                add(music, tone(NOTE[note] * 2, beats * BEAT, 0.06, 0.35), t)
                t += beats * BEAT
            if letter and li < 4:
                letters.append({"letter": letter, "at": round(at, 2)})
            at = t
    for n in CHORDS["C"]:
        add(music, tone(LOW[n], 3 * BEAT, 0.10, 1.2), at)
    mix = voice / (np.max(np.abs(voice)) + 1e-9) * 0.95 + music * 0.75
    mix = mix[: int((at + 3 * BEAT) * SR)]
    mix /= np.max(np.abs(mix)) / 0.89

    out = ROOT / "public" / "sounds" / "abc-song.mp3"
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "song.wav"
        sf.write(wav, mix.astype(np.float32), SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-b:a", "64k", str(out)], check=True)
    (ROOT / "src" / "games" / "alphabet" / "song.json").write_text(
        json.dumps({"duration": round(len(mix) / SR, 2), "letters": letters}, indent=1) + "\n"
    )
    print(f"{out.relative_to(ROOT)}: {len(mix) / SR:.1f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
