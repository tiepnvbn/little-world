#!/usr/bin/env python3
"""Generate the app's voice clips with VieNeu-TTS.

Reads every phrase (and the per-nickname greetings) from src/voice/phrases.generated.json and the speakers from
src/voice/voices.json, then writes one small mp3 per phrase per voice to
public/voice/<dir>/<id>.mp3. Existing clips are kept unless --force is given,
so adding a phrase only records the new lines. Clips that no longer match any
phrase are deleted.

Usage (see scripts/voice/README.md):
    pip install vieneu soundfile "tokenizers<1"      # plus ffmpeg on PATH
    npm run voice:phrases             # refresh the phrase list
    npm run voice:generate            # or: python scripts/voice/generate.py --voice female --force
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PHRASES = ROOT / "src" / "voice" / "phrases.generated.json"
VOICES = ROOT / "src" / "voice" / "voices.json"
OUT = ROOT / "public" / "voice"

# Kids follow a slightly slower pace; 1.0 keeps the model's natural speed.
TEMPO = 0.92
BITRATE = "40k"
SAMPLE_RATE = 24000


# How the model must say some short words: it takes "on", "in" and "pin" for
# English. The lone letter "o" needs a stand-in as well, because the model's own
# text normaliser turns it into its name, "ô", before this table is looked up.
# Both would teach a child the wrong sound. (sea-g2p phonemes.)
O = "zoz"
READ_AS = {O: "ˈɔ", "on": "ˈɔn", "in": "ˈin", "pin": "pˈin"}


def normalize(text: str) -> str:
    return " ".join(unicodedata.normalize("NFC", text).split())


def spoken(text: str) -> str:
    """The text as handed to the model."""
    return re.sub(r"\bo\b", O, normalize(text), flags=re.IGNORECASE)


def clip_id(text: str) -> str:
    """FNV-1a 32-bit over UTF-8, identical to clipId() in src/voice/phrases-core.ts."""
    h = 0x811C9DC5
    for b in normalize(text).encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def encode(wav: Path, mp3: Path) -> None:
    filters = ",".join(
        [
            # Trim silence at both ends, then leave a short natural tail.
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05",
            "areverse",
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05",
            "areverse",
            f"atempo={TEMPO}",
            "loudnorm=I=-16:TP=-1.5:LRA=11",
            "apad=pad_dur=0.12",
        ]
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
            "-af", filters, "-ac", "1", "-ar", str(SAMPLE_RATE),
            "-codec:a", "libmp3lame", "-b:a", BITRATE, "-map_metadata", "-1", str(mp3),
        ],
        check=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice", choices=["female", "male", "south"], action="append", help="only this voice (repeatable)")
    ap.add_argument("--force", action="store_true", help="re-record clips that already exist")
    ap.add_argument("--list", help="file of phrases, one a line: record only these, again if they exist")
    ap.add_argument("--only", help="only phrases containing this text")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        print("ffmpeg is required (https://ffmpeg.org/download.html)", file=sys.stderr)
        return 1
    try:
        import soundfile as sf
        from vieneu import Vieneu
    except ImportError:
        print("Install VieNeu-TTS first: pip install vieneu soundfile", file=sys.stderr)
        return 1

    data = json.loads(PHRASES.read_text("utf-8"))
    phrases: list[str] = data["phrases"] + data["names"]
    voices: dict = json.loads(VOICES.read_text("utf-8"))
    selected = args.voice or list(voices)

    tts = Vieneu()
    presets = {name for _, name in tts.list_preset_voices()}

    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "clip.wav"
        for gender in selected:
            v = voices[gender]
            if v["speaker"] not in presets:
                print(f"Unknown VieNeu voice {v['speaker']!r}. Available: {sorted(presets)}", file=sys.stderr)
                return 1
            out_dir = OUT / v["dir"]
            out_dir.mkdir(parents=True, exist_ok=True)
            wanted = {clip_id(p) for p in phrases}
            for stale in out_dir.glob("*.mp3"):
                if stale.stem not in wanted:
                    stale.unlink()

            todo = [p for p in phrases if not args.only or args.only in p]
            if args.list:
                again = set(Path(args.list).read_text("utf-8").splitlines())
                todo = [p for p in todo if p in again]
            t0 = time.time()
            made = 0
            for i, text in enumerate(todo, 1):
                mp3 = out_dir / f"{clip_id(text)}.mp3"
                if mp3.exists() and not args.force and not args.list:
                    continue
                audio = tts.infer(spoken(text), voice=v["speaker"], show_progress=False, phoneme_dict=READ_AS)
                sf.write(wav, audio, tts.sample_rate)
                encode(wav, mp3)
                made += 1
                print(f"[{gender} {i}/{len(todo)}] {mp3.name}  {text}", flush=True)
            print(f"{gender}: {made} new clips in {time.time() - t0:.0f}s -> {out_dir.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
