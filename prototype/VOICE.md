# Voice

Lumen speaks with **Kokoro-82M**, voice `af_heart`, rendered offline to `public/voice/*.m4a`.

- Model: [hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache License 2.0. The rendered audio can be shipped in this repo.
- Phonemes: misaki (MIT), with espeak-ng (GPL 3.0) as a separate fallback program for unknown words. Only used at render time, not shipped.
- Re-render after editing `src/lines.json`: `scripts/render-voice.sh` (one command). Environment: `tools/.venv-tts`, weights in `tools/.hf-cache`, both gitignored.
- Fallback: `scripts/render-voice.sh --say` uses the macOS voice, which may not be redistributed. Keep it for local use only.
