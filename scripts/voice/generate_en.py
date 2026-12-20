#!/usr/bin/env python3
"""Generate the app's English voice clips with Kokoro TTS (kokoro-onnx).

Reads the English phrases ("en") from src/voice/phrases.generated.json and the
speakers from src/voice/voices-en.json, then writes one small mp3 per phrase
per voice to public/voice/<dir>/<id>.mp3, with the same encoding as the
Vietnamese clips (see generate.py). Existing clips are kept unless --force.

Letters are written as `{name:A}` (the letter's name, "ay") and `{sound:A}`
(its phonics sound, /æ/). They are turned into exact phonemes here, because
the TTS would read a lone "A" as the article "uh".

Usage (see scripts/voice/README.md):
    pip install kokoro-onnx soundfile          # plus ffmpeg on PATH
    npm run voice:phrases                      # refresh the phrase list
    npm run voice:generate:en                  # or: python scripts/voice/generate_en.py --voice male --force

The model (kokoro-v1.0.onnx, ~310 MB, and voices-v1.0.bin) is downloaded once
into ~/.cache/little-world/kokoro from the kokoro-onnx GitHub release.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate import OUT, PHRASES, ROOT, clip_id, encode, normalize  # noqa: E402

VOICES = ROOT / "src" / "voice" / "voices-en.json"
MODEL_DIR = Path.home() / ".cache" / "little-world" / "kokoro"
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
MODEL_FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]

# Kokoro speed; 0.9 is a touch slower for small children (encode() slows by 8% more).
SPEED = 0.95

# Phonics sounds (US English, "short" vowels). Continuous consonants are held
# ("mmm"), stop consonants get a light vowel ("buh"), as in phonics videos.
SOUNDS = {
    "A": "ˈæ", "B": "bə", "C": "kə", "D": "də", "E": "ˈɛ", "F": "fːː", "G": "ɡə", "H": "hə",
    "I": "ˈɪ", "J": "dʒə", "K": "kə", "L": "lːː", "M": "mːː", "N": "nːː", "O": "ˈɑː", "P": "pə",
    "Q": "kwə", "R": "ɹːː", "S": "sːː", "T": "tə", "U": "ˈʌ", "V": "vːː", "W": "wə", "X": "ks",
    "Y": "jə", "Z": "zːː",
}

TOKEN = re.compile(r"\{(name|sound):([A-Z])\}")


def ensure_model() -> Path:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for name in MODEL_FILES:
        f = MODEL_DIR / name
        if not f.exists():
            print(f"Downloading {name}...", flush=True)
            tmp = f.with_suffix(".part")
            urllib.request.urlretrieve(f"{RELEASE}/{name}", tmp)
            tmp.rename(f)
    return MODEL_DIR


def to_phonemes(tts, text: str) -> str | None:
    """Phonemes for a line with letter markers, or None when it has none."""
    if not TOKEN.search(text):
        return None
    out: list[str] = []
    pos = 0
    for m in TOKEN.finditer(text):
        out.append(plain(tts, text[pos : m.start()]))
        kind, letter = m.groups()
        if kind == "name":
            out.append(re.sub(r"[^\wɐ-˿ːː]", "", tts.tokenizer.phonemize(f"{letter}.", "en-us")))
        else:
            out.append(SOUNDS[letter])
        pos = m.end()
    out.append(plain(tts, text[pos:]))
    return re.sub(r"\s+", " ", "".join(out)).strip()


def plain(tts, chunk: str) -> str:
    """Phonemes for ordinary words, keeping punctuation and the spaces around it."""
    if not re.search(r"[A-Za-z]", chunk):
        return chunk
    lead = chunk[: len(chunk) - len(chunk.lstrip())]
    trail = chunk[len(chunk.rstrip()) :]
    # Keep a punctuation mark that starts the chunk (". a, a, apple!" after a letter).
    head = re.match(r"^\s*([.,!?;:]*)\s*", chunk)
    prefix = head.group(1) if head else ""
    body = chunk[head.end() if head else 0 :].strip()
    ph = tts.tokenizer.phonemize(body, "en-us")
    return f"{prefix}{' ' if prefix or lead else ''}{ph}{trail}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice", choices=["female", "male", "south"], action="append", help="only this voice (repeatable)")
    ap.add_argument("--force", action="store_true", help="re-record clips that already exist")
    ap.add_argument("--only", help="only phrases containing this text")
    ap.add_argument("--model-dir", type=Path, help="folder with kokoro-v1.0.onnx and voices-v1.0.bin")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        print("ffmpeg is required (https://ffmpeg.org/download.html)", file=sys.stderr)
        return 1
    try:
        import soundfile as sf
        from kokoro_onnx import Kokoro
    except ImportError:
        print("Install Kokoro first: pip install kokoro-onnx soundfile", file=sys.stderr)
        return 1

    data = json.loads(PHRASES.read_text("utf-8"))
    phrases: list[str] = data["en"] + data.get("enNames", [])
    voices: dict = json.loads(VOICES.read_text("utf-8"))
    selected = args.voice or list(voices)

    model_dir = args.model_dir or ensure_model()
    tts = Kokoro(str(model_dir / MODEL_FILES[0]), str(model_dir / MODEL_FILES[1]))
    presets = set(tts.get_voices())

    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "clip.wav"
        for gender in selected:
            v = voices[gender]
            if v["speaker"] not in presets:
                print(f"Unknown Kokoro voice {v['speaker']!r}. Available: {sorted(presets)}", file=sys.stderr)
                return 1
            out_dir = OUT / v["dir"]
            out_dir.mkdir(parents=True, exist_ok=True)
            wanted = {clip_id(p) for p in phrases}
            for stale in out_dir.glob("*.mp3"):
                if stale.stem not in wanted:
                    stale.unlink()

            todo = [p for p in phrases if not args.only or args.only in p]
            t0 = time.time()
            made = 0
            for i, text in enumerate(todo, 1):
                mp3 = out_dir / f"{clip_id(text)}.mp3"
                if mp3.exists() and not args.force:
                    continue
                phonemes = to_phonemes(tts, normalize(text))
                if phonemes is None:
                    audio, sr = tts.create(normalize(text), voice=v["speaker"], speed=SPEED, lang="en-us")
                else:
                    audio, sr = tts.create(phonemes, voice=v["speaker"], speed=SPEED, is_phonemes=True)
                sf.write(wav, audio, sr)
                encode(wav, mp3)
                made += 1
                print(f"[{gender} {i}/{len(todo)}] {mp3.name}  {text}" + (f"  /{phonemes}/" if phonemes else ""), flush=True)
            print(f"{gender}: {made} new clips in {time.time() - t0:.0f}s -> {out_dir.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
