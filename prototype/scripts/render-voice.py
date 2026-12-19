"""Renders every line Lumen speaks (src/lines.json) to public/voice/<id>.m4a with Kokoro-82M.

Run through render-voice.sh, which sets up the isolated environment in tools/.venv-tts.
Usage: render-voice.py [voice] [speed]   default af_heart, 1.0
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import truststore

truststore.inject_into_ssl()

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from kokoro import KPipeline  # noqa: E402

root = Path(__file__).resolve().parent.parent
voice = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
lines = json.loads((root / "src/lines.json").read_text())
out = root / "public/voice"
out.mkdir(parents=True, exist_ok=True)
for old in out.glob("*.m4a"):
    old.unlink()

pipe = KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M")
rate = 24000
with tempfile.TemporaryDirectory() as tmp:
    for key, text in lines.items():
        parts = [audio for _, _, audio in pipe(text, voice=voice, speed=speed)]
        pad = np.zeros(int(rate * 0.12), dtype=np.float32)
        wav = np.concatenate([pad, *[np.asarray(p, dtype=np.float32) for p in parts], pad])
        tmp_wav = Path(tmp) / f"{key}.wav"
        sf.write(tmp_wav, wav, rate)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", str(tmp_wav), str(out / f"{key}.m4a")], check=True)
        print(f"  {key}  {len(wav) / rate:.1f}s")

(out / "VOICE.txt").write_text(f"Kokoro-82M {voice} speed {speed}\n")
print(f"Rendered {len(lines)} lines with Kokoro {voice} into {out}")
